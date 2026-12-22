// DESERTAO-2212 (docs/lba-maturity/DESERTAO-2212.md): soft ambient occlusion for what is built in code. The shade is baked in
// Blender (tools/blender/desertao2212_bake.py, Cycles) from the very geometry the game builds, and shipped as one factor a
// vertex (desertao2212data.js); here it is laid into the vertex colours, over the piece's own texture and colour.
//   const A = new AoSet(B, 'hacienda');              a set of pieces that shade each other, over the island's batch B
//   A.add(geo, mat, x, y, z, rx, ry, rz, { key, vc, cuts, fine })   as B.add; without `key` the piece is not baked
//       vc     the piece's material with vertex colours (a function: made only when used); none: it only shades the others
//       cuts   { x: [], y: [], z: [] }: planes (the area's metres) the piece's triangles are cut along, so that a big flat
//              face has points where the shade falls. The same surface: nothing moves
//       alt    a function: the same surface in other triangles, for the shade only (a ring round an opening)
//       fine   shaded by what is within 0.5 m (a small piece), not 0.8 m
//       flip   the side one sees is the one its normals turn away from
//   A.block({ x0, x1, y0, y1, z0, z1 })              what only casts shade (a house, the floor)
//   A.done()                                         lays them all in the batch; returns { on, why, ... }
// THE CHECK: the data carries a print of every piece and block it was baked from (the counts and weighted sums of the
// points). One of them changed by more than a couple of millimetres, added or taken away, and the whole set is built as
// without the bake: never a wrong shade. Then bake again: the tool's first lines say how.
import * as THREE from 'three';
import { AO2212 } from './desertao2212data.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const DAO = Q.get('desertao2212') !== 'old';

// ------------------------------------------------------------------ cutting: a list of triangles, eight numbers a corner
const lerp = (a, b, t, k, v) => { const c = a.map((q, i) => q + (b[i] - q) * t); c[k] = v; return c; };
function cut(tris, k, v) {
  const out = [];
  for (const t of tris) {
    const d = t.map((c) => { const q = c[k] - v; return Math.abs(q) < 1e-4 ? 0 : q; });
    if (!(d.some((q) => q > 0) && d.some((q) => q < 0))) { out.push(t); continue; }
    const side = [[], []];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3, a = t[i], b = t[j];
      if (d[i] >= 0) side[0].push(a); if (d[i] <= 0) side[1].push(a);
      if (d[i] * d[j] < 0) { const m = lerp(a, b, d[i] / (d[i] - d[j]), k, v); side[0].push(m); side[1].push(m); }
    }
    for (const p of side) for (let i = 1; i + 1 < p.length; i++) out.push([p[0], p[i], p[i + 1]]);
  }
  return out;
}
// a piece where it stands, cut, its equal corners one point
export function cutGeo(geo, m, cuts = {}) {
  const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), p = new THREE.Vector3(), n = new THREE.Vector3();
  const at = (i) => { p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); return [p.x, p.y, p.z, n.x, n.y, n.z, U ? U.getX(i) : 0, U ? U.getY(i) : 0]; };
  let T = []; const I = geo.index, c = I ? I.count : P.count;
  for (let i = 0; i < c; i += 3) T.push([0, 1, 2].map((k) => at(I ? I.getX(i + k) : i + k)));
  ['x', 'y', 'z'].forEach((a, k) => { for (const v of cuts[a] || []) T = cut(T, k, v); });
  const map = new Map(), V = [], idx = [];
  for (const t of T) {
    const q = t.map((v) => { const key = v.map((a, i) => Math.round(a * (i < 3 ? 5000 : i < 6 ? 100 : 2000))).join(); let k = map.get(key); if (k === undefined) { k = V.length; map.set(key, k); V.push(v); } return k; });
    if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) idx.push(...q);
  }
  const g = new THREE.BufferGeometry(), take = (a, b) => new THREE.Float32BufferAttribute(V.flatMap((v) => v.slice(a, b)), b - a);
  g.setAttribute('position', take(0, 3)); g.setAttribute('normal', take(3, 6)); g.setAttribute('uv', take(6, 8)); g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ the check
const W = (i) => 1 + (i * 0.6180339887) % 1;
export function print(g) { const a = g.attributes.position.array, s = [0, 0, 0]; for (let i = 0; i < a.length; i++) s[i % 3] += a[i] * W((i / 3) | 0); return [a.length / 3, g.index.count, ...s.map((v) => +v.toFixed(4))]; }
const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1] && [2, 3, 4].every((k) => Math.abs(a[k] - b[k]) < 2e-3);
const blockPrint = (B) => { const v = B.flatMap((b) => [b.x0, b.x1, b.y0, b.y1, b.z0, b.z1]); return [B.length, +v.reduce((s, q, i) => s + q * W(i), 0).toFixed(4)]; };
const LIN = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
const ONE = new THREE.Matrix4();

export class AoSet {
  constructor(B, id, data = AO2212[id]) { this.B = B; this.id = id; this.data = data; this.items = []; this.blocks = []; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = null) { if (!DAO || !o?.key) this.B.add(geo, mat, x, y, z, rx, ry, rz); else this.items.push({ geo, mat, at: [x, y, z, rx, ry, rz], o }); }
  block(b) { this.blocks.push(b); }
  done() {
    if (!DAO) return { on: false, why: 'old' };
    const { B, id, data: D, items } = this, r = { on: false, why: '', id, baked: 0, triangles: 0, before: 0 };
    for (const it of items) { const [x, y, z, rx, ry, rz] = it.at; it.m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)); it.g = cutGeo(it.o.alt ? it.o.alt() : it.geo, it.m, it.o.cuts); it.p = print(it.g); }
    const bp = blockPrint(this.blocks);
    globalThis.__AO_REC?.({ id, blocks: this.blocks, bp, items: items.map((it) => ({ key: it.o.key, plain: !it.o.vc, fine: !!it.o.fine, flip: !!it.o.flip, print: it.p, was: (it.geo.index || it.geo.attributes.position).count / 3, pos: Array.from(it.g.attributes.position.array), nor: Array.from(it.g.attributes.normal.array), idx: Array.from(it.g.index.array) })) });   // (the bake's tool)
    if (!D) r.why = 'no bake';
    else if (D.blocks[0] !== bp[0] || Math.abs(D.blocks[1] - bp[1]) > 2e-3) r.why = 'a block changed';
    else if (Object.keys(D.pieces).length !== items.length) r.why = 'pieces added or taken away';
    else { const q = items.find((it) => !same(D.pieces[it.o.key]?.p, it.p)); if (q) r.why = 'changed: ' + q.o.key; }
    r.on = !r.why;
    for (const it of items) {
      const f = r.on && it.o.vc && D.pieces[it.o.key].f, was = (it.geo.index || it.geo.attributes.position).count / 3; r.before += was;
      if (!f) { B.add(it.geo, it.mat, ...it.at); r.triangles += was; continue; }   // (no bake, or no shade on it worth writing)
      const s = atob(f), c = new Float32Array(s.length * 3); for (let i = 0; i < s.length; i++) c.fill(LIN[s.charCodeAt(i)], i * 3, i * 3 + 3);
      it.g.setAttribute('color', new THREE.BufferAttribute(c, 3)); B.addM(it.g, it.o.vc(), ONE.clone()); r.baked++; r.triangles += it.g.index.count / 3;
    }
    return r;
  }
}
