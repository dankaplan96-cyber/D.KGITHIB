// ORDER-122 (#68 stage 2's kit; docs/lba-maturity/P68-KIT-122.md): Principal Island's props, built in Blender
// (tools/blender/kit122_poly.py → assets/poly/kit122.json), for the cloud to place in stage 2. Nothing here places them:
// this module only reads the export and makes the pieces.
//   loadKit122()        fetch the export once (a promise of the data; nothing is fetched at the game's start)
//   kit122(name)        a THREE.Group of the piece: one mesh per material it uses (wood, stone, metal, cloth), each on
//                       the shared vertex-colour material of its kind (kit.js pm: four materials for the whole kit, so the
//                       pieces merge into a few batches). userData: { piece, colliders, spots, bounds, tris }
//   kit122Geometry(name, kind)   the slot's indexed BufferGeometry (position, normal, colour; cached), for a merge
//   kit122Material(kind)
//   KIT122_PIECES()     the names, by group (library, tavern, pier, hq)
// Colliders are boxes in the piece's frame: { type: 'box', x, y, z (the box's foot, middle), w, h, d, ry }. Spots are
// named points: { p: [x, y, z], ... } (a leaf's hinge, a valve wheel's centre, a gauge needle's pivot, a seat, a light).
// The frame: metres, +y up, +z the piece's front, the origin on the floor at its middle (a door or gate leaf: at its hinge).
import * as THREE from 'three';
import { pm } from './kit.js';

let DATA = null, LOADING = null;
export function loadKit122(url = 'assets/poly/kit122.json') {
  return (LOADING ||= fetch(url).then((r) => (r.ok ? r.json() : null)).then((d) => (DATA = d)));
}
export const KIT122_PIECES = () => (DATA ? DATA.groups : null);

const ROUGH = { wood: 0.85, stone: 0.78, metal: 0.5, cloth: 0.95 };
export const kit122Material = (kind) => pm('#ffffff', ROUGH[kind] ?? 0.85, { vertexColors: true, ...(kind === 'metal' ? { metalness: 0.35 } : {}) });

const unb64 = (s, T) => { const b = Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); return new T(b.buffer, b.byteOffset, b.byteLength / T.BYTES_PER_ELEMENT); };
const _c = new THREE.Color();
const GEO = new Map();
export function kit122Geometry(name, kind) {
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

export function kit122(name) {
  const E = DATA?.pieces?.[name];
  if (!E) return null;
  const root = new THREE.Group();
  root.name = 'kit122:' + name;
  for (const kind of Object.keys(E.slots)) {
    const m = new THREE.Mesh(kit122Geometry(name, kind), kit122Material(kind));
    m.name = name + '.' + kind; m.castShadow = true; m.receiveShadow = true;
    root.add(m);
  }
  root.userData = { piece: name, colliders: E.colliders, spots: E.spots || {}, bounds: E.bounds, tris: E.tris };
  return root;
}
