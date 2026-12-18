// ORDER-126: the reader of the packed kits built in Blender (tools/blender/kit122_poly.py run(): kit122.json for ORDER-122,
// kit126.json for ORDER-126), shared by kit122.js and kit126.js so both are read the same way. Nothing here places a piece.
//   makeKit(url, tag)   → { load(), groups(), geometry(name, kind), piece(name), data() }
//     load()            fetch the export once (a promise of the data; nothing is fetched at the game's start)
//     piece(name)       a THREE.Group of the piece: one mesh per material it uses (wood, stone, metal, cloth), each on the
//                       shared vertex-colour material of its kind (kit.js pm: four materials for every kit, so the pieces
//                       merge into a few batches). userData: { piece, colliders, spots, bounds, tris }
//     geometry(name, kind)   the slot's indexed BufferGeometry (position, normal, colour; cached), for a merge
//   kitMaterial(kind)
// Colliders are boxes in the piece's frame: { type: 'box', x, y, z (the box's foot, middle), w, h, d, ry }. Spots are named
// points: { p: [x, y, z], ... }. The frame: metres, +y up, +z the piece's front, the origin on the floor at its middle
// (a door or gate leaf at its hinge, a flag at its hoist, a pipe on its axis, a wall piece on the wall's face).
import * as THREE from 'three';
import { pm } from './kit.js';

const ROUGH = { wood: 0.85, stone: 0.78, metal: 0.5, cloth: 0.95, glass: 0.3 };
// DESERT-1812 kit (docs/lba-maturity/DESERT-1812-KIT.md): a fifth slot, `glass`, a lamp's glass (assets/poly/desert1812kit.json:
// the village lanterns, the street lamps, the lighthouses' lanterns, the torch chimneys). Its material glows warm and is
// named userData.lamp315, so lightlamps.js puts it out by day and lights it by the hour as the street lamps (no new
// lights). No kit before it has a glass slot: the four materials as before.
const GLASS_KIT = () => {
  const m = pm('#ffffff', ROUGH.glass, { vertexColors: true, emissive: '#ffd890', emissiveIntensity: 0.9 });
  m.userData.lamp315 = true;
  return m;
};
export const kitMaterial = (kind) => (kind === 'glass' ? GLASS_KIT() : pm('#ffffff', ROUGH[kind] ?? 0.85, { vertexColors: true, ...(kind === 'metal' ? { metalness: 0.35 } : {}) }));

const unb64 = (s, T) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const _c = new THREE.Color();

export function makeKit(url, tag) {
  let DATA = null, LOADING = null;
  const GEO = new Map();
  const load = (u = url) => (LOADING ||= fetch(u).then((r) => (r.ok ? r.json() : null)).then((d) => (DATA = d)));
  function geometry(name, kind) {
    const key = name + '/' + kind;
    if (GEO.has(key)) return GEO.get(key);
    const S = DATA?.pieces?.[name]?.slots?.[kind];
    if (!S) return null;
    const n = S.n, P = unb64(S.p, Int16Array), N = unb64(S.q, Int8Array), C8 = unb64(S.c, Uint8Array), I = unb64(S.i, Uint16Array);
    const pos = new Float32Array(n * 3), nrm = new Float32Array(n * 3), col = new Float32Array(n * 3);
    for (let k = 0; k < n * 3; k++) { pos[k] = P[k] / 2000; nrm[k] = N[k] / 127; }
    for (let k = 0; k < n; k++) { _c.setRGB(C8[3 * k] / 255, C8[3 * k + 1] / 255, C8[3 * k + 2] / 255, THREE.SRGBColorSpace); col[3 * k] = _c.r; col[3 * k + 1] = _c.g; col[3 * k + 2] = _c.b; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.setIndex(new THREE.BufferAttribute(I, 1));
    g.computeBoundingSphere();
    GEO.set(key, g);
    return g;
  }
  function piece(name) {
    const E = DATA?.pieces?.[name];
    if (!E) return null;
    const root = new THREE.Group();
    root.name = tag + ':' + name;
    for (const kind of Object.keys(E.slots)) {
      const m = new THREE.Mesh(geometry(name, kind), kitMaterial(kind));
      m.name = name + '.' + kind; m.castShadow = true; m.receiveShadow = true;
      root.add(m);
    }
    root.userData = { piece: name, colliders: E.colliders, spots: E.spots || {}, bounds: E.bounds, tris: E.tris };
    return root;
  }
  return { load, groups: () => (DATA ? DATA.groups : null), geometry, piece, data: () => DATA };
}
