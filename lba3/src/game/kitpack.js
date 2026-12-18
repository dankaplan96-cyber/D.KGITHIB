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
import { kitWater } from './oldwater.js';   // (WATER-1812: the pieces' basins laid as Citadel's still water; ?water1812=old as before)

const ROUGH = { wood: 0.85, stone: 0.78, metal: 0.5, cloth: 0.95 };
export const kitMaterial = (kind) => pm('#ffffff', ROUGH[kind] ?? 0.85, { vertexColors: true, ...(kind === 'metal' ? { metalness: 0.35 } : {}) });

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
  // (WATER-1812: a slot with water without the water's triangles (dropped from geometry()'s index as it is, order kept),
  //  to every caller: piece() lays the still surface itself; a caller of the kit's geometry alone lays its own —
  //  desertold.js's troughs. A piece that is all water (`piece` only) keeps its geometry for geometry()'s callers)
  const wet = (name, kind, all = false) => { const g = geometry(name, kind), kw = g && kitWater(tag, name); return kw && (all || !kw.pieceOnly) ? kw.slot(kind, g) : g; };
  function piece(name) {
    const E = DATA?.pieces?.[name];
    if (!E) return null;
    const root = new THREE.Group();
    root.name = tag + ':' + name;
    // (WATER-1812: a piece with water in a slot — kit126's fountain, kit146's fountain and well, the tap, props130's
    //  trough —: those triangles out of the slot (wet() above), a still surface of oldwater.js laid there, one
    //  material game-wide)
    const kw = kitWater(tag, name);
    for (const kind of Object.keys(E.slots)) {
      const m = new THREE.Mesh(wet(name, kind, true), kitMaterial(kind));
      m.name = name + '.' + kind; m.castShadow = true; m.receiveShadow = true;
      root.add(m);
    }
    if (kw) for (const w of kw.surfaces()) root.add(w);
    root.userData = { piece: name, colliders: E.colliders, spots: E.spots || {}, bounds: E.bounds, tris: E.tris };
    return root;
  }
  return { load, groups: () => (DATA ? DATA.groups : null), geometry: wet, piece, data: () => DATA };
}
