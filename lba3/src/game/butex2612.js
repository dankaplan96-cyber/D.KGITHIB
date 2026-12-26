// TEX-2612, the Temple of Bù (row 548; the owner, 24.12: "the Temple of Bù has no texture ... a bit of colour and that's
// it"): real stone on the temple's front and in its halls. The stones are reliefs of our own, modelled and rendered in
// Blender (tools/tex2612/bu_tiles.py), small WebP tiles through the shared shelf (engine/tex2612.js), grey, coloured by
// the piece they lie on; the carved band alone has its own colours. No shape, door, opening or collider is touched here,
// only UVs, shades and materials, and nothing is drawn in more pieces than before:
//   - the halls: the same meshes (the floors' sides ride with the walls, whose tile and cut they share);
//   - the front, its railings and posts: 256 px tiles, layers of the array the plain pieces are drawn from already.
//   bu-block  the halls' dressed wall: four courses of two great blocks      bu-frieze  the band of arches, carved
//   bu-flags  the halls' floor: four squares, laid in any order (LAID)       bu-pale    smooth stone: copings, posts, rails
//   bu-wall-a, -b, bu-slab-a, -b   the front's blocks and slabs: each of the kit's stones takes a whole one
// `?tex2612=old` (engine/tex2612.js): none of it, as before. `?dusk2612=0.6`: the halls' light, 0 to 1 (below).
import * as THREE from 'three';
import { TEX2612, add2612, area2612, tile2612, mat2612, up2612 } from '../engine/tex2612.js';
import { Batch } from './kit.js';
import { TEX } from './props.js';

const HALL = ['bu-block', 'bu-flags', 'bu-frieze'], FRONT = ['bu-wall-a', 'bu-wall-b', 'bu-slab-a', 'bu-slab-b'];
for (const n of [...HALL, ...FRONT, 'bu-pale']) add2612(n, `assets/tex2612/${n}.webp`, HALL.includes(n) ? 512 : 256);
for (const g of ['butemple', 'bu161']) area2612(g, [...HALL, 'bu-pale']);
area2612('desert', [...FRONT, 'bu-pale']);

export const BU2612 = { ms: {} };   // (what the laying costs, ms: the hand checks)
const timed = (n, f) => { const t = performance.now(), r = f(); BU2612.ms[n] = +((BU2612.ms[n] || 0) + performance.now() - t).toFixed(1); return r; };
const hash = (...v) => { let h = 2166136261; for (const x of v) h = Math.imul(h ^ (Math.round(x * 8) | 0), 16777619); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
const near = (a, b) => Math.max(1, Math.round(a / b));

// ================================================================ the halls (temple161.js gridRoom)
// How dark the halls are: 0 the stone in its full colour, 1 as dark as the old bricks were. One number for walls and floor.
const DUSK = (() => { const v = parseFloat(new URLSearchParams(globalThis.location?.search || '').get('dusk2612')); return v >= 0 && v <= 1 ? v : 0.34; })();
const CELL = 0.8672, SPAN = 4 * CELL;   // (the grid's cell; a tile is four cells wide and eight layers high, its courses and joints on the grid's lines)
const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k), LIT = 1 - 0.68 * DUSK;   // (the old floor and walls had 0.32 of the light: measured)
const WALL = C('#858c99', LIT), FLOOR = C('#b3a68e', LIT), PLINTH = C('#7a7f8a', LIT), POST = C('#c3ab82'), GREY = C('#8d8a86', LIT);
// the floor's four squares of the tile, how often each is laid: whole slabs most, the cracked one seldom
const LAID = [[0, 0], [0, 0], [0, 0], [2, 0], [2, 0], [2, 0], [0, 2], [0, 2], [2, 2]];
const STONE = new Set(['buhall', 'butemple', 'bu_ship', 'bu_well', 'bu_cata', 'bu_old']);   // (the halls cut in stone; bu_craft is metal and keeps its plates)
const MARK = (m, k) => { m = m.clone(); m.userData = { ...m.userData, bu26: k }; return m; };

export function bu2612(room, o, B, G) {
  if (!TEX2612 || !STONE.has(room)) return o;
  const wall = MARK(mat2612('bu-block', '#ffffff', 0.92, { vertexColors: true }), 'wall'), floor = MARK(mat2612('bu-flags', '#ffffff', 0.8, { vertexColors: true }), 'floor');
  const trim = MARK(mat2612('bu-pale', '#' + PLINTH.getHexString(), 0.95), 'cut'), post = MARK(mat2612('bu-pale', '#' + POST.getHexString(), 0.9), 'cut');
  wall.userData.tile = floor.userData.tile = SPAN; trim.userData.tile = post.userData.tile = 2;
  const k = B.k, flush = k.flush.bind(k);
  k.flush = (...a) => { timed(room, () => stones(k)); const r = flush(...a); k.flush = flush; B.group.traverse((m) => { if (m.isMesh && m.material.map === tile2612('bu-frieze')) m.userData.tex1712 = false; }); timed(room, () => masonry(B, G, o.tint)); return r; };
  return { ...o, wall, floor, trim, post, frieze: tile2612('bu-frieze') };
}
// the kit's pieces of dressed stone (plinths, posts, columns, quoins; the statue, the well's ring, the cores): each takes
// whole stones of the smooth tile, so no joint falls across one
function stones(k) {
  for (const [mat, list] of [...k.buckets]) {
    if (mat.map === tile2612('bu-frieze')) { for (const e of list) { const uv = e.geo.attributes.uv, W = Math.max(uv.getX(0), uv.getX(1), uv.getX(2) || 0, uv.getX(3) || 0); if (uv.count === 4 && Math.min(uv.getX(0), uv.getX(1)) === 0) for (let i = 0; i < 4; i++) uv.setX(i, uv.getX(i) / W * near(W, 0.25) / 4); } continue; }   // (a run of the band: whole arches)
    const old = !mat.map || mat.userData.bu26 ? null : mat.map === TEX.stone('sand') ? POST : mat.map === TEX.stone('grey') ? GREY : null;
    if (mat.userData.bu26 !== 'cut' && !old) continue;
    for (const e of list) e.geo = dressed(e.geo, e.s);
    if (old) { const m = mat2612('bu-pale', '#' + old.getHexString(), 0.9), had = k.buckets.get(m); k.buckets.delete(mat); k.buckets.set(m, had ? had.concat(list) : list); }   // (the shelf's own material, not a copy: the draw batches join it)
  }
  // the plinths and the corner stones differ by their colour alone: one draw, the colour in the vertices
  const cut = [...k.buckets].filter(([m]) => m.userData.bu26 === 'cut' && !m.userData.t161Mode && !m.vertexColors);
  if (cut.length < 2) return;
  const white = up2612('#ffffff'), all = [], one = cut[0][0];
  for (const [m, list] of cut) { const c = m.color.clone(); c.r /= white.r; c.g /= white.g; c.b /= white.b; for (const e of list) { e.c = c; all.push(e); } k.buckets.delete(m); }
  one.color.copy(white); one.vertexColors = true; one.needsUpdate = true; k.buckets.set(one, all);
}
const DRESSED = new Map();
function dressed(geo, [sx, sy, sz]) {
  const key = geo.uuid + [sx, sy, sz].join(); if (DRESSED.has(key)) return DRESSED.get(key);
  const g = geo.clone(), p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2); g.computeBoundingBox();
  const b = g.boundingBox, lo = [b.min.x * sx, b.min.y * sy, b.min.z * sz], hi = [b.max.x * sx, b.max.y * sy, b.max.z * sz], S = hi.map((v, i) => Math.max(1e-3, v - lo[i])), row = Math.floor(hash(...S) * 2) / 2;
  const round = geo.type === 'LatheGeometry' || geo.type === 'CylinderGeometry';
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i) * sx, p.getY(i) * sy, p.getZ(i) * sz], a = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))];
    if (round && a[1] < 0.75 && geo.attributes.uv) { uv[i * 2] = geo.attributes.uv.getX(i) * near(S[0] * 3.1, 1.9); uv[i * 2 + 1] = (v[1] - lo[1]) / S[1] * near(S[1], 0.8) / 2; continue; }   // (a column: drums)
    const [x, y] = a[1] >= a[0] && a[1] >= a[2] ? [0, 2] : a[0] >= a[2] ? [2, 1] : [0, 1], f = (q) => (v[q] - lo[q]) / S[q];
    if (S[y] > S[x] * 1.5) { uv[i * 2] = f(y) * near(S[y], 1.7); uv[i * 2 + 1] = row + f(x) / 2; } else { uv[i * 2] = f(x) * near(S[x], 1.7); uv[i * 2 + 1] = row + f(y) * near(S[y], 0.95) / 2; }   // (an upright's stones stand on end)
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.userData = { ...geo.userData, keepUV: true }; DRESSED.set(key, g); return g;
}
// the masonry's own meshes: the floor's slabs laid square by square, its sides given to the walls (wall blocks, never
// slabs on edge), and the shade: dusk at the walls' feet and in the corners, the ways across the floor rubbed paler
function masonry(B, { NI, NJ, isD }, tint) {
  const M = {};
  B.group.traverse((o) => { const u = o.isMesh && o.material.userData?.bu26; if ((u === 'wall' || u === 'floor') && o.geometry.attributes.aT161 && o.name !== 'bu2612') (M[u] ||= []).push(o); });
  const depth = (o) => (o.material.userData.t161Mode ?? 0);
  // a vertex of the floor: how near the walls stand (the cells within two of it)
  const open = new Map(), openAt = (x, z) => {
    const ci = Math.round(x / CELL + NI / 2), cj = Math.round(z / CELL + NJ / 2), key = cj * 1000 + ci; let v = open.get(key); if (v !== undefined) return v;
    let s = 0; for (let b = -2; b < 2; b++) for (let a = -2; a < 2; a++) if (isD(ci + a, cj + b)) s += (a === -1 || a === 0) && (b === -1 || b === 0) ? 2.2 : 0.5;
    open.set(key, (v = 1.06 - 0.34 * Math.min(1, s / 6))); return v;
  };
  // a cell of the floor: its slab's square of the tile and its colour
  const cells = new Map(), cell = (i, j) => {
    const key = j * 1000 + i; let v = cells.get(key); if (v) return v;
    const a = Math.floor((i - NI / 2) / 2), b = Math.floor((j - NJ / 2) / 2), L = LAID[Math.floor(hash(a, b, 5) * LAID.length)], k = 0.92 + 0.13 * hash(a, b, 3), w = (hash(a, b, 7) - 0.5) * 0.06, t = tint ? tint(i, j) : [1, 1, 1];
    cells.set(key, (v = [L[0] - 2 * a, L[1] + 2 + 2 * b, FLOOR.r * k * (1 + w) * t[0], FLOOR.g * k * t[1], FLOOR.b * k * (1 - w) * t[2]])); return v;
  };
  const foot = (y, y0, y1) => (y1 - y0 < 1e-3 || y > (y0 + y1) / 2 ? 1 : 1 - 0.34 * Math.min(1, (y1 - y0) / 1.8));
  const SIZE = { p: 3, n: 3, uv: 2, c: 3, t: 2 }, NAME = { p: 'position', n: 'normal', uv: 'uv', c: 'color', t: 'aT161' };
  const room = (n) => { const D = { at: 0 }; for (const k in SIZE) D[k] = new Float32Array(n * SIZE[k]); return D; };
  // the vertices v .. v + count of a mesh, copied to the end of D
  const copy = (D, A, v, count) => { for (const k of ['p', 'n', 'uv', 't']) { const z = SIZE[k]; D[k].set(A[NAME[k]].array.subarray(v * z, (v + count) * z), D.at * z); } };
  const shade = (D, C, k) => { for (let q = 0; q < D.n3; q += 3) { const i = (D.from + q) * 3, P = D.p, y0 = Math.min(P[i + 1], P[i + 4], P[i + 7]), y1 = Math.max(P[i + 1], P[i + 4], P[i + 7]); for (let v = 0; v < 9; v += 3) { const f = foot(P[i + v + 1], y0, y1) * k; D.c[i + v] = C.r * f; D.c[i + v + 1] = C.g * f; D.c[i + v + 2] = C.b * f; } } };
  const put = (o, D) => {
    const g = new THREE.BufferGeometry(); for (const k in SIZE) g.setAttribute(NAME[k], new THREE.BufferAttribute(D.at * SIZE[k] === D[k].length ? D[k] : D[k].slice(0, D.at * SIZE[k]), SIZE[k]));
    o.geometry.dispose(); o.geometry = g; o.userData.tex1712 = false; if (!D.at) o.removeFromParent();
  };
  const give = new Map();
  for (const o of M.floor || []) {
    const A = o.geometry.attributes, n = A.position.count, P = A.position.array, N = A.normal.array, T = A.aT161.array; let ups = 0;
    for (let q = 0; q < n; q += 3) if (N[q * 3 + 1] > 0.5) ups += 3;
    const top = room(ups), side = room(n - ups);
    for (let q = 0; q < n;) {   // (runs of one kind are copied whole)
      const up = N[q * 3 + 1] > 0.5; let e = q + 3; while (e < n && N[e * 3 + 1] > 0.5 === up) e += 3;
      const D = up ? top : side; copy(D, A, q, e - q);
      if (up) for (let v = q, w = D.at; v < e; v++, w++) {
        const x = P[v * 3], z = P[v * 3 + 2], L = cell(Math.round(T[v * 2]) - 1, Math.round(T[v * 2 + 1]) - 1), s = openAt(x, z);
        D.uv[w * 2] = (L[0] + x / CELL) / 4; D.uv[w * 2 + 1] = (L[1] - z / CELL) / 4; D.c[w * 3] = L[2] * s; D.c[w * 3 + 1] = L[3] * s; D.c[w * 3 + 2] = L[4] * s;
      }
      D.at += e - q; q = e;
    }
    side.from = 0; side.n3 = side.at; shade(side, FLOOR, 0.92);
    put(o, top); if (side.at) give.set(o, side);
  }
  for (const o of M.wall || []) {
    const A = o.geometry.attributes, n = A.position.count, mine = [...give].filter(([f]) => depth(f) === depth(o)), D = room(mine.reduce((s, [, S]) => s + S.at, n));
    copy(D, A, 0, n); D.from = 0; D.n3 = n; shade(D, WALL, 1); D.at = n;
    for (const [f, S] of mine) { for (const k in SIZE) D[k].set(S[k], D.at * SIZE[k]); D.at += S.at; give.delete(f); }
    put(o, D);
  }
  for (const [f, S] of give) { const o = f.clone(); o.geometry = new THREE.BufferGeometry(); o.material = f.material; f.parent.add(o); put(o, S); }   // (no wall mesh of its cut: a piece of its own; not met so far)
}

// ================================================================ the front (desert1812.js, desert1812/parkd6.js: the kits' pieces)
// The kits' stones are faces of their own (a course's block, a flag, a tread). Each takes one whole block (slab) of a
// tile, so the joints and the worn edges fall where its stones meet; a long face takes stones in a row.
const UP = new THREE.Vector3(0, 1, 0), mapped = new Map();
function lay(geo) {
  if (mapped.has(geo)) return mapped.get(geo);
  const p = geo.attributes.position, nr = geo.attributes.normal, c = geo.attributes.color, n = p.count, I = geo.index.array, par = new Int32Array(n).map((_, i) => i);
  const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  for (let t = 0; t < I.length; t += 3) { const a = find(I[t]); par[find(I[t + 1])] = a; par[find(I[t + 2])] = a; }
  const parts = new Map(); for (let i = 0; i < n; i++) { const r = find(i); if (!parts.has(r)) parts.set(r, []); parts.get(r).push(i); }
  const uv = new Float32Array(n * 2), shade = new Float32Array(n).fill(1), of = new Array(n), N = new THREE.Vector3(), U = new THREE.Vector3(), V = new THREE.Vector3(), P = new THREE.Vector3();
  for (const vs of parts.values()) {
    N.set(0, 0, 0); for (const i of vs) { N.x += nr.getX(i); N.y += nr.getY(i); N.z += nr.getZ(i); }
    N.normalize(); const top = Math.abs(N.y) > 0.8;
    if (top) { U.set(1, 0, 0); V.set(0, 0, -1); } else { U.crossVectors(UP, N).normalize(); V.crossVectors(N, U).normalize(); }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const at = vs.map((i) => { P.fromBufferAttribute(p, i); const u = P.dot(U), v = P.dot(V); u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); return [u, v]; });
    const w = Math.max(1e-3, u1 - u0), h = Math.max(1e-3, v1 - v0), s = Math.min(w, h), r = hash(p.getX(vs[0]), p.getY(vs[0]), p.getZ(vs[0])), row = r * 8 % 1 < 0.5 ? 0 : 0.5;
    const paleC = c && c.getY(vs[0]) > 0.72;   // (the kits' pale stone: cornices, copings, posts, carved work)
    let square = vs.length >= 4; for (const [u, v] of at) if (Math.min(u - u0, u1 - u) > w * 0.12 && Math.min(v - v0, v1 - v) > h * 0.12) square = false; if (vs.length > 4) square = false;
    let tex, f;
    if (!square) { const k = Math.min(1 / 1.9, 0.7 / Math.max(w, 2 * h)), a = (u0 + u1) / 2, b = (v0 + v1) / 2; tex = 'bu-pale'; f = (u, v) => [0.5 + (u - a) * k, row + 0.25 + (v - b) * k]; }   // (a disc, a gable: the inside of one stone, whole)
    else if (top && s >= 0.7 && !(paleC && s < 1.2 && Math.max(w, h) > 2.4)) { const a = near(w, 1.9), b = near(h, 1.9); tex = r < 0.16 && a * b === 1 ? 'bu-slab-b' : 'bu-slab-a'; f = (u, v) => [(u - u0) / w * a, (v - v0) / h * b]; }
    else if (w < 0.9 && h > 1.3 && w < h * 0.5) { tex = paleC ? 'bu-pale' : 'bu-wall-a'; const b = near(h, 0.95), a = (u0 + u1) / 2; f = (u, v) => [0.5 + (u - a) / 1.9, (v - v0) / h * b / 2]; }   // (a shaft's side: its drums' joints)
    else if (paleC || top || h < 0.42 || w < 0.42) { tex = 'bu-pale'; const L = near(Math.max(w, h), 1.8), k = Math.max(w, h) < 0.9 ? 0.55 : 1; f = w >= h ? (u, v) => [(u - u0) / w * L * k, row + (v - v0) / h / 2] : (u, v) => [(v - v0) / h * L * k, row + (u - u0) / w / 2]; }
    else { const a = near(w, 1.9), b = near(h, 0.95), k = a === 1 && w < 1.1 ? 0.55 : 1, x = a === 1 && k < 1 && r * 16 % 1 < 0.5 ? 0.45 : 0; tex = r < 0.5 ? 'bu-wall-a' : 'bu-wall-b'; f = (u, v) => [x + (u - u0) / w * a * k, row + (v - v0) / h * b / 2]; }
    const sh = c && /slab|wall/.test(tex) ? 0.93 + 0.13 * hash(r * 97, w, h) : 1;   // (one stone a little darker than the next)
    vs.forEach((i, k) => { shade[i] = sh; const [a, b] = f(...at[k]); uv[i * 2] = a; uv[i * 2 + 1] = b; of[i] = tex; });
  }
  const g0 = geo.clone(); g0.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const by = {};
  if (c) { const q = g0.attributes.color; for (let i = 0; i < n; i++) q.setXYZ(i, q.getX(i) * shade[i], q.getY(i) * shade[i], q.getZ(i) * shade[i]); }
  for (let t = 0; t < I.length; t += 3) (by[of[I[t]]] ||= []).push(I[t], I[t + 1], I[t + 2]);
  const out = Object.entries(by).map(([k, idx]) => { const g = k === of[0] && Object.keys(by).length === 1 ? g0 : g0.clone(); g.setIndex(idx); return [k, g]; });
  mapped.set(geo, out); return out;
}
// a plain block built of stones: courses under a metre high, every other one moved by half a stone
function courses(w, h, d, color) {
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(color);
  const face = (o, U, V, n, W, H) => { const b = near(H, 0.95); for (let j = 0; j < b; j++) { const y0 = H * j / b, y1 = H * (j + 1) / b, a = near(W, 1.9), cuts = [0]; for (let i = 0; i <= a; i++) { const x = W * (i + (a > 1 && j % 2 ? 0.5 : 0)) / a; if (x > 0.3 && x < W - 0.3) cuts.push(x); } cuts.push(W);
    for (let i = 0; i + 1 < cuts.length; i++) { const v = pos.length / 3, k = 0.95 + 0.08 * hash(cuts[i], j, W); for (const [x, y] of [[cuts[i], y0], [cuts[i + 1], y0], [cuts[i + 1], y1], [cuts[i], y1]]) { pos.push(o[0] + U[0] * x + V[0] * y, o[1] + U[1] * x + V[1] * y, o[2] + U[2] * x + V[2] * y); nor.push(...n); col.push(c.r * k, c.g * k, c.b * k); } idx.push(v, v + 1, v + 2, v, v + 2, v + 3); } } };
  const x = w / 2, y = h / 2, z = d / 2;
  face([-x, -y, z], [1, 0, 0], [0, 1, 0], [0, 0, 1], w, h); face([x, -y, -z], [-1, 0, 0], [0, 1, 0], [0, 0, -1], w, h);
  face([x, -y, z], [0, 0, -1], [0, 1, 0], [1, 0, 0], d, h); face([-x, -y, -z], [0, 0, 1], [0, 1, 0], [-1, 0, 0], d, h); face([-x, y, z], [1, 0, 0], [0, 0, -1], [0, 1, 0], w, d);
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.setIndex(idx); return g;
}
// what a builder of the front draws with; null with the switch at old, and it lays its stones as before
export function buFront2612(group, name) {
  if (!TEX2612) return null;
  const F = new Batch(group), mat = (k) => mat2612(k, '#ffffff', 0.88, { vertexColors: true });
  return {
    add(kind, geo, ...at) { if (kind !== 'stone' || !geo) return false; for (const [k, g] of timed(name, () => lay(geo))) F.add(g, mat(k), ...at); return true; },
    box(w, h, d, color, ...at) { return this.add('stone', courses(w, h, d, color), ...at); },
    // the passage seen through the low door (waysin2312.js): the front's blocks and slabs, three courses to its height
    way: { wall: '#b88f77', floor: '#bdab8c', laid: { block: tile2612('bu-wall-a'), slab: tile2612('bu-slab-a'), lay: [1.24, 0.71, 0.8, 0.8] } },
    build() { for (const m of F.build()) { m.name = 'bu2612 ' + name; m.userData.tex1712 = false; m.userData.noBank = true; } },   // (the UVs are laid stone by stone: not the tile-size pass's to change)
  };
}
