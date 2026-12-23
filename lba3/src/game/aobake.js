// DESERTAO-2212 (docs/lba-maturity/DESERTAO-2212.md): soft ambient occlusion for what is built in code. The shade is baked in
// Blender (tools/blender/desertao2212_bake.py, Cycles) from the very geometry the game builds, and shipped as a few
// points a face, each with its factor (desertao2212data.js); here it is laid into the vertex colours, over the piece's own texture and colour.
//   const A = new AoSet(B, 'hacienda');              a set of pieces that shade each other, over the island's batch B
//   A.add(geo, mat, x, y, z, rx, ry, rz, { key, shade, cuts, fine })   as B.add; without `key` the piece is not baked
//       shade  true: it takes shade (its material's twin with vertex colours, one a batch); else it only shades the others
//       cuts   { x: [], y: [], z: [] }: planes (the area's metres) the tool cuts the piece's triangles along, so that a big
//              flat face has points where the shade falls; it then takes out every point the shade does not need
//       alt    a function: the same surface in other triangles, for the shade only (a ring round an opening)
//       fine   shaded by what is within 0.5 m (a small piece), not 0.8 m
//       flip   the side one sees is the one its normals turn away from
//       zone   a name for the part of a wide set it stands in (each its own mesh)
//       whole  its triangles kept as built, each with its own points (the texture pass may lay two of them apart)
//   A.cast(geo, key)                                 drawn by somebody else where it stands (the ring's rocks): it only casts shade
//   A.block({ x0, x1, y0, y1, z0, z1 })              what only casts shade (a house, the floor)
//   A.ground(H, x0, x1, z0, z1)                      the ground there (H its height), on its 1 m points: it only casts shade
//   A.done()                                         lays them all in the batch, as built; returns { on, why, ... }
//   shadeState()                                     every baked area, on or off and why (tests/aoalive2212.mjs, feedback-guard.mjs SHADE)
//   layShades(group)                                 once the batch is built and its textures settled: the shade
// THE CHECK: the data carries a print of every piece and block it was baked from (the counts and weighted sums of the
// points). One of them changed by more than a couple of millimetres, added or taken away, and the whole set is built as
// without the bake: never a wrong shade. Then bake again: the tool's first lines say how.
import * as THREE from 'three';
import { AO2212 } from './desertao2212data.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const DAO = Q.get('desertao2212') !== 'old', HOUSES = DAO && Q.get('hachouse2212') !== 'old';   // (?hachouse2212=old: the Hacienda's two houses unshaded, the rest as it is)
export const HARBOUR = DAO && Q.get('harbourao2212') !== 'old', TOWN = DAO && Q.get('townao2212') !== 'old', DECKAO = DAO && Q.get('deckao2212') !== 'old';   // (Desert Island's quay ring; its town's walls and lanes; the bell's deck)

// ------------------------------------------------------------------ cutting, for the bake's tool only: a list of triangles,
// eight numbers a corner (place, normal, uv), then where it lies in the uncut geometry: three weights and the triangle
const lerp = (a, b, t, k, v) => { const c = a.map((q, i) => (i === 11 ? q : q + (b[i] - q) * t)); c[k] = v; return c; };   // (11: the triangle, the same at both ends)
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
const soup = (geo, m) => {
  const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(m), p = new THREE.Vector3(), n = new THREE.Vector3(), I = geo.index, c = I ? I.count : P.count, T = [];
  const at = (i, k) => { p.fromBufferAttribute(P, i).applyMatrix4(m); n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); return [p.x, p.y, p.z, n.x, n.y, n.z, U ? U.getX(i) : 0, U ? U.getY(i) : 0, +(k === 0), +(k === 1), +(k === 2), i0]; };
  let i0 = 0;
  for (let i = 0; i < c; i += 3) { i0 = i / 3; T.push([0, 1, 2].map((k) => at(I ? I.getX(i + k) : i + k, k))); }
  return T;
};
// where the corners of `alt` lie in the uncut triangles: each in the one that holds it, in its triangle's plane
function onto(T, S) {
  const V = (i) => new THREE.Vector3(...i.slice(0, 3)), F = S.map((q) => { const [a, b, c] = q.map(V), w = new THREE.Triangle(a, b, c); return { a, w, n: w.getNormal(new THREE.Vector3()) }; }), v = new THREE.Vector3(), m = new THREE.Vector3(), t = new THREE.Triangle(), n = new THREE.Vector3();
  for (const x of T) {
    t.set(...x.map(V)).getNormal(n);
    for (const q of x) {
      let bs = -1e9; m.set(q[0], q[1], q[2]);
      F.forEach((f, k) => { if (f.n.dot(n) < 0.999 || Math.abs(m.dot(f.n) - f.a.dot(f.n)) > 1e-3) return; f.w.getBarycoord(m, v); const s = Math.min(v.x, v.y, v.z); if (s > bs) { bs = s; q.splice(8, 4, v.x, v.y, v.z, k); } });
    }
  }
  return T;
}
// a piece where it stands, cut, its equal corners one point; `from`: each point's triangle and weights in the uncut piece
export function cutGeo(geo, m, cuts = {}, alt = null, whole = false) {
  let T = soup(alt || geo, m);
  ['x', 'y', 'z'].forEach((a, k) => { for (const v of cuts[a] || []) T = cut(T, k, v); });
  if (alt) onto(T, soup(geo, m));
  const map = new Map(), V = [], from = [], idx = [];
  for (const t of T) {
    const q = t.map((v) => { const key = v.slice(0, 8).map((a, i) => Math.round(a * (i < 3 ? 5000 : i < 6 ? 100 : 2000))).join() + (whole ? '|' + v[11] : ''); let k = map.get(key); if (k === undefined) { k = V.length; map.set(key, k); V.push(v); from.push(v[11], v[8], v[9]); } return k; });
    if (q[0] !== q[1] && q[1] !== q[2] && q[0] !== q[2]) idx.push(...q);
  }
  const g = new THREE.BufferGeometry(), take = (a, b) => new THREE.Float32BufferAttribute(V.flatMap((v) => v.slice(a, b)), b - a);
  g.setAttribute('position', take(0, 3)); g.setAttribute('normal', take(3, 6)); g.setIndex(idx); g.userData.from = from;
  return g;
}

// ------------------------------------------------------------------ the check
const W = (i) => 1 + (i * 0.6180339887) % 1;
export function print(geo, m) {   // (every corner of a piece where it stands)
  const P = geo.attributes.position, I = geo.index, n = I ? I.count : P.count, p = new THREE.Vector3(), s = [0, 0, 0];
  for (let i = 0; i < n; i++) { p.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(m); const w = W(i); s[0] += p.x * w; s[1] += p.y * w; s[2] += p.z * w; }
  return [n, ...s.map((v) => +v.toFixed(4))];
}
const same = (a, b) => !!a && !!b && a[0] === b[0] && [1, 2, 3].every((k) => Math.abs(a[k] - b[k]) < 2e-3);
const blockPrint = (B) => { const v = B.flatMap((b) => [b.x0, b.x1, b.y0, b.y1, b.z0, b.z1]); return [B.length, +v.reduce((s, q, i) => s + q * W(i), 0).toFixed(4)]; };
const LIN = Array.from({ length: 256 }, (_, i) => { const c = i / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
// a material's shaded twin, one a set and zone of a batch: each a mesh of its own place, so the draw batches keep it in its
// cell (one mesh of pieces a hundred metres apart was drawn from everywhere). ordOf: the draw order's place of the material
// it stands for (engine/drawbatch.js): the same batches as before
const TWINS = new WeakMap(), LAY = new WeakMap();   // (batch → set, zone, material → twin; twin → its pieces, in the batch's order)
function twin(B, m, zone) {
  if (!TWINS.has(B)) TWINS.set(B, new Map());
  const T = TWINS.get(B), k = zone + m.uuid;
  if (!T.has(k)) { const q = m.clone(); q.name = m.name; q.vertexColors = true; q.userData.ordOf = m.id; T.set(k, q); }
  return T.get(k);
}

// what became of each baked area: an area that falls back looks only a little flatter, so it has to be asked for
const STATE = {}, AREAS = Object.keys(AO2212);
export const shadeState = () => AREAS.map((id) => { const r = STATE[id]; return r ? { id, on: r.on && r.laid === r.baked, why: r.why || (r.on && r.laid !== r.baked ? `${r.laid} of ${r.baked} pieces laid` : ''), baked: r.baked, laid: r.laid } : { id, on: false, why: 'never built', baked: 0, laid: 0 }; });

// the triangles of a geometry that come into a box on the ground, as they stand
export function crop(g, x0, x1, z0, z1) {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index, n = I ? I.count : P.count, p = [], q = [];
  for (let i = 0; i < n; i += 3) {
    const v = [0, 1, 2].map((k) => (I ? I.getX(i + k) : i + k)), X = v.map((k) => P.getX(k)), Z = v.map((k) => P.getZ(k));
    if (Math.max(...X) < x0 || Math.min(...X) > x1 || Math.max(...Z) < z0 || Math.min(...Z) > z1) continue;
    for (const k of v) { p.push(P.getX(k), P.getY(k), P.getZ(k)); q.push(N.getX(k), N.getY(k), N.getZ(k)); }
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(q, 3)); return o;
}

export class AoSet {
  constructor(B, id, data = AO2212[id]) { this.B = B; this.id = id; this.data = data; this.items = []; this.blocks = []; this.grounds = []; }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = null) { if (!DAO || !o?.key) this.B.add(geo, mat, x, y, z, rx, ry, rz); else this.items.push({ geo, mat, at: [x, y, z, rx, ry, rz], o }); }
  cast(geo, key) { if (DAO) this.items.push({ geo, mat: null, at: [0, 0, 0, 0, 0, 0], o: { key, cast: true } }); }
  block(b) { this.blocks.push(b); }
  ground(H, x0, x1, z0, z1) { const h = []; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) h.push(+H(x, z).toFixed(3)); this.grounds.push({ x0, x1, z0, z1, h }); }
  done() {
    if (!DAO) return { on: false, why: 'old' };
    const t0 = performance.now();
    const { B, id, data: D, items } = this, r = { on: false, why: '', id, baked: 0, laid: 0, triangles: 0, before: 0 };
    for (const it of items) { const [x, y, z, rx, ry, rz] = it.at; it.m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(1, 1, 1)); it.p = print(it.geo, it.m); }
    const bp = blockPrint([...this.blocks, ...this.grounds.map(({ x0, x1, z0, z1, h }) => ({ x0, x1, y0: h.reduce((s, v, i) => s + v * W(i), 0), y1: 0, z0, z1 }))]);
    if (globalThis.__AO_REC) globalThis.__AO_REC({ id, blocks: this.blocks, grounds: this.grounds, bp, items: items.map((it) => { const g = cutGeo(it.geo, it.m, it.o.cuts, it.o.alt?.(), it.o.whole); return { key: it.o.key, plain: !it.o.shade, fine: !!it.o.fine, whole: !!it.o.whole, flip: !!it.o.flip, print: it.p, was: it.o.cast ? 0 : it.p[0] / 3, pos: Array.from(g.attributes.position.array), nor: Array.from(g.attributes.normal.array), idx: Array.from(g.index.array), from: g.userData.from }; }) });   // (the bake's tool)
    if (!D) r.why = 'no bake';
    else if (D.blocks[0] !== bp[0] || Math.abs(D.blocks[1] - bp[1]) > 2e-3) r.why = 'a block changed';
    else if (Object.keys(D.pieces).length !== items.length) r.why = 'pieces added or taken away';
    else { const q = items.find((it) => !same(D.pieces[it.o.key]?.p, it.p)); if (q) r.why = 'changed: ' + q.o.key; }
    if (!r.why) try { for (const it of items) { const f = it.o.shade && D.pieces[it.o.key].f; it.L = f ? unpack(f) : null; } } catch { r.why = 'the data cannot be read'; }
    r.on = !r.why; STATE[id] = r; if (r.why) console.warn(`aobake: the shade of "${id}" is off (${r.why}): bake again, docs/lba-maturity/DESERTAO-2212.md`);
    for (const it of items) {
      if (it.o.cast) continue;
      const f = r.on && it.L, was = it.p[0] / 3; r.before += was;
      if (!f) { B.add(it.geo, it.mat, ...it.at); r.triangles += was; continue; }   // (no bake, or no shade on it worth writing)
      const vc = twin(B, it.mat, id + (it.o.zone || '')); if (!LAY.has(vc)) LAY.set(vc, []);
      LAY.get(vc).push({ n: was, L: f, r, key: it.o.key }); B.add(it.geo, vc, ...it.at); r.baked++; r.triangles += f.idx.length / 3;   // (as built: layShades below)
    }
    if (!globalThis.__AO_KEEP) AO2212[id] = null;   // (its text is not kept in memory; the tests build the set again)
    r.ms = Math.round((performance.now() - t0) * 10) / 10;
    return r;
  }
}

// what stands on or beside a level floor or a ramp (F: rects, y(f, x, z) their height): the solids there when it is built,
// upright boxes square to it, as blocks [{ x0, x1, y0, y1, z0, z1 }]
const near = (f, b, d) => b.x1 > f.x0 - d && b.x0 < f.x1 + d && b.z1 > f.z0 - d && b.z0 < f.z1 + d;
export function standing(physics, W, F, y) {
  const o = W(0, 0), B = [];
  for (const c of physics.colliders) {
    if (c.type !== 'box' || c.enabled === false || c.hw * c.hd < 0.1) continue;
    const s = Math.abs(Math.sin(c.rot || 0)), k = Math.abs(Math.cos(c.rot || 0)); if (s * k > 0.1) continue;
    const hx = c.hw * k + c.hd * s, hz = c.hw * s + c.hd * k, x = c.x - o.x, z = c.z - o.z, b = { x0: x - hx, x1: x + hx, z0: z - hz, z1: z + hz }; if (Math.max(hx, hz) < 0.6) continue;
    const f = F.find((q) => near(q, b, 0.6)); if (!f) continue;
    const h = y(f, x, z); if (c.top > h + 0.15 && !(c.bottom > h + 0.5)) B.push({ ...b, y0: h - 0.6, y1: c.top });
  }
  return B.sort((p, q) => p.x0 - q.x0 || p.z0 - q.z0 || p.y1 - q.y1);
}
// the lines to cut those floors along: at each block's foot and half a metre off
export function footLines(F, B, y, d = 0.5) {
  const cuts = { x: [], z: [] };
  for (const r of B) for (const f of F) if (near(f, r, d) && r.y1 > Math.min(y(f, r.x0, r.z0), y(f, r.x1, r.z1)) + 0.15) for (const [a, p, q] of [['x', 'x0', 'x1'], ['z', 'z0', 'z1']]) for (const v of [r[p], r[p] - d, r[q], r[q] + d]) if (v > f[p] + 0.02 && v < f[q] - 0.02 && !cuts[a].some((e) => Math.abs(e - v) < 0.06)) cuts[a].push(v);
  return cuts;
}

// a piece's shaded triangles as the tool wrote them: a point is its triangle in the piece as built, two weights there and its
// factor (seven bytes); then the triangles' points
function unpack([v, t]) {
  const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), A = bytes(v), n = A.length / 7, D = new DataView(A.buffer), tri = new Uint16Array(n), w = new Float32Array(n * 3), f = new Uint8Array(n);
  for (let i = 0; i < n; i++) { const o = i * 7, a = D.getUint16(o + 2, true) / 65535, b = D.getUint16(o + 4, true) / 65535; tri[i] = D.getUint16(o, true); w[i * 3] = a; w[i * 3 + 1] = b; w[i * 3 + 2] = 1 - a - b; f[i] = A[o + 6]; }
  return { tri, w, f, idx: new Uint16Array(bytes(t).buffer) };
}

// the shade of the nearest laid face that looks the same way, within 0.4 m; none: 1
function shadeAt(P, N, C, I0) {
  const I = I0.slice(), t = new THREE.Triangle(), q = new THREE.Vector3(), p = new THREE.Vector3(), b = new THREE.Vector3();
  return (at, n) => {
    let best = 0.4, s = 1; p.fromArray(at);
    for (let i = 0; i < I.length; i += 3) {
      const [x, y, z] = [I[i], I[i + 1], I[i + 2]]; if (N[x * 3] * n[0] + N[x * 3 + 1] * n[1] + N[x * 3 + 2] * n[2] < 0.5) continue;
      t.a.fromArray(P, x * 3); t.b.fromArray(P, y * 3); t.c.fromArray(P, z * 3); t.closestPointToPoint(p, q); const d = q.distanceTo(p); if (d >= best || !t.getBarycoord(q, b)) continue;
      best = d; s = b.x * C[x * 3] + b.y * C[y * 3] + b.z * C[z * 3];
    }
    return s;
  };
}

// The second step, once the area's textures are settled (regions.js, after engine/tex1712.js: that pass measures by the
// triangle, so it has to see the pieces as built): each mesh of the set's own materials takes its pieces' shaded triangles,
// their places, normals and texture read from the ones it has. One mesh a material, as before
// a check for the tests: the laid triangles whose texture runs otherwise than on the faces they came from (a corner two faces
// shared when the piece was cut, which the texture pass then gave each its own place in the picture: o.whole keeps them apart)
function smears(L, S, I, t0) {
  const [P, , U] = S, V = (A, i) => new THREE.Vector3(A.getX(i), A.getY(i), A.itemSize > 2 ? A.getZ(i) : 0), bad = [];
  const at = (A, i) => { const t = (t0 + L.tri[i]) * 3, o = new THREE.Vector3(); for (let e = 0; e < 3; e++) o.addScaledVector(V(A, I.getX(t + e)), L.w[i * 3 + e]); return o; };
  for (let k = 0; k < L.idx.length; k += 3) {
    const c = [0, 1, 2].map((e) => L.idx[k + e]), p = c.map((i) => at(P, i)), u = c.map((i) => at(U, i)); let d = 0;
    for (const i of c) {
      const t = (t0 + L.tri[i]) * 3, q = [0, 1, 2].map((e) => V(P, I.getX(t + e))), w = [0, 1, 2].map((e) => V(U, I.getX(t + e))), b = new THREE.Vector3();
      for (let e = 0; e < 3; e++) if (THREE.Triangle.getBarycoord(p[e], ...q, b)) d = Math.max(d, new THREE.Vector3().addScaledVector(w[0], b.x).addScaledVector(w[1], b.y).addScaledVector(w[2], b.z).distanceTo(u[e]));
    }
    if (d > 0.03) bad.push({ d: +d.toFixed(2), m2: +new THREE.Triangle(...p).getArea().toFixed(4) });
  }
  return bad;
}

export function layShades(root) {
  const now = performance.now();
  root?.traverse((o) => {
    const Q = o.isMesh && !o.userData.aoLaid && LAY.get(o.material); if (!Q) return;
    const G = o.geometry, I = G.index, S = ['position', 'normal', 'uv'].map((k) => G.attributes[k]); let n = 0; for (const p of Q) n += p.n;
    if (I.count < n * 3) { console.warn('aobake: a mesh of other pieces', o.material.name); return; }   // (its area then counts fewer laid than baked: shadeState)
    const out = [[], [], []], col = [], idx = []; let t0 = 0, v0 = 0;
    for (const { n: tris, L, r, key } of Q) {
      r.laid++;
      const N = L.tri.length; globalThis.__AO_SMEAR?.push(...smears(L, S, I, t0).map((d) => ({ id: r.id, key, ...d })));   // (tests/desertao2212.mjs)
      for (let i = 0; i < N; i++) { const t = (t0 + L.tri[i]) * 3, c = LIN[L.f[i]]; S.forEach((A, k) => { for (let j = 0; j < A.itemSize; j++) { let s = 0; for (let e = 0; e < 3; e++) s += L.w[i * 3 + e] * A.array[I.getX(t + e) * A.itemSize + j]; out[k].push(s); } }); col.push(c, c, c); }
      for (const i of L.idx) idx.push(i + v0); t0 += tris; v0 += N;
    }
    // what a later pass put after the pieces (engine/bank512.js: a steep bank before a wall's foot, drawn as its masonry): kept
    // as it is, each corner with the shade of the wall it goes on from
    if (I.count > n * 3) { const at = shadeAt(out[0], out[1], col, idx); for (let i = n * 3; i < I.count; i++) { const k = I.getX(i), P = S.map((A) => Array.from(A.array.slice(k * A.itemSize, (k + 1) * A.itemSize))); idx.push(v0++); P.forEach((v, j) => out[j].push(...v)); const c = at(P[0], P[1]); col.push(c, c, c); } }
    const g = new THREE.BufferGeometry(); ['position', 'normal', 'uv'].forEach((k, i) => g.setAttribute(k, new THREE.Float32BufferAttribute(out[i], S[i].itemSize))); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeBoundingSphere(); o.geometry = g; G.dispose(); o.userData.aoLaid = true; o.userData.tex1712 = false; LAY.delete(o.material);   // (that pass is not to look at it again; nothing kept but the mesh it draws)
  });
  return Math.round((performance.now() - now) * 10) / 10;
}
