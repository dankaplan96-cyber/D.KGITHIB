// CROWNS-2412 (row 536): the crowns of Citadel's round, fruit and tall trees and its bushes in soft tufts of leaves (the
// pines, the palms and every trunk stay; the other islands ask vegetation.js itself). The sculpted crowns (vegetation.js) are
// smooth lumps of one green, their fruit and blossoms a red or a pink blur. Here the same mesh is shaped once at the load: its
// leaf vertices are gathered round points spread evenly over the crown, each tuft's middle a few centimetres out and the line
// between two a few centimetres in and a little deeper in colour; every big lobe is lighter on top and deeper where it meets
// the next. The fruit and the blossoms are round, half sunk in the leaves, some by twos and threes. No draw and no texture more
// on any preset, and each tree has as many triangles as before: the fruit are paid for by a wider mesh under the ground and on
// the crown's underside. The colliders, the crowns' sight lines (camera.js) and the wind (the same material, `sway`) are not
// touched: the outline stays within 4 cm outside the old one. `?crowns=old`: the crowns as before.
import * as THREE from 'three';
import { treeGeometry, treePrims } from './vegetation.js';
import { rng } from '../engine/math.js';

export const CROWNS = typeof location === 'undefined' || !/[?&]crowns=old\b/.test(location.search);

// tuft: the spacing of the tufts (m); out: from the line between two tufts to a tuft's middle (m); ball: a fruit's radius,
// seg: its corners round, rings: how far down from its top (rad), sets: how many sit together at each spot
const KIND = {
  round: { tuft: 0.5, out: 0.155 }, tall: { tuft: 0.5, out: 0.135 }, fruit: { tuft: 0.5, out: 0.155, ball: 0.105, seg: 10, rings: [0.52, 1.06, 1.62], sets: [3, 1, 2, 1, 2], color: '#d8402a' },
  bush: { tuft: 0.23, out: 0.08, ball: 0.042, seg: 8, rings: [0.84, 1.62], sets: [3, 1, 2], color: '#f08ab4' },
};
const IN = 0.75;   // the part of `out` that goes inwards: the crown's outer size stays
const clamp = (v) => Math.max(0, Math.min(1, v)), ss = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = (v) => { const l = Math.sqrt(dot(v, v)) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, at3 = (A, i) => [A[i * 3], A[i * 3 + 1], A[i * 3 + 2]];
const ellD = (p, x, y, z) => { const a = (x - p.c[0]) / p.r[0], b = (y - p.c[1]) / p.r[1], c = (z - p.c[2]) / p.r[2]; return (Math.sqrt(a * a + b * b + c * c) - 1) * Math.min(p.r[0], p.r[1], p.r[2]); };
const coneD = (p, x, y, z) => { const bx = p.b[0] - p.a[0], by = p.b[1] - p.a[1], bz = p.b[2] - p.a[2], vx = x - p.a[0], vy = y - p.a[1], vz = z - p.a[2], t = clamp((vx * bx + vy * by + vz * bz) / (bx * bx + by * by + bz * bz)), dx = vx - bx * t, dy = vy - by * t, dz = vz - bz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (p.r1 + (p.r2 - p.r1) * t); };

const spots = new Map(), done = new Map();
// what each vertex belongs to: a lobe of leaves (its number), the wood (-1) or something that stands out of the leaves and is
// taken back into them (-2: a fruit's bump, a branch's tip)
function owners(g, prims) {
  const P = g.attributes.position, L = prims.filter((p) => p.group === 'leaf'), W = prims.filter((p) => p.group === 'wood'), F = prims.filter((p) => p.group === 'fruit');
  const own = new Int8Array(P.count), gap = new Float32Array(P.count), foot = Math.min(...L.map((p) => p.c[1] - p.r[1])) + 0.2;
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let a = 9, b = 9, k = 0;
    for (let j = 0; j < L.length; j++) { const d = ellD(L[j], x, y, z); if (d < a) { b = a; a = d; k = j; } else if (d < b) b = d; }
    let w = 9, f = 9; for (let j = 0; j < W.length; j++) w = Math.min(w, coneD(W[j], x, y, z)); for (let j = 0; j < F.length; j++) f = Math.min(f, ellD(F[j], x, y, z));
    gap[i] = b - a; own[i] = f < 0.05 && f < a ? -2 : a > 0.1 && w < a - 0.01 ? (y > foot ? -2 : -1) : k;
  }
  return { own, gap, L, F };
}
const clear = (S, x, y, z, d2) => { for (let q = 0; q < S.length; q += 4) { const u = S[q] - x, v = S[q + 1] - y, w = S[q + 2] - z; if (u * u + v * v + w * w < d2) return false; } return true; };
// the tufts' middles, from the detailed shape (the coarse one, for the distance, takes the same): x y z and a shade each;
// O: what the detailed shape's vertices belong to
function tufts(kind, seed) {
  const key = kind + seed; if (spots.has(key)) return spots.get(key);
  const g = treeGeometry(kind, seed), P = g.attributes.position.array, O = owners(g, treePrims(kind, seed)), own = O.own, d2 = KIND[kind].tuft ** 2, r = rng(seed * 31 + 7), order = [], S = [];
  for (let i = 0; i < own.length; i++) if (own[i] >= 0) order.push([r(), i]);
  order.sort((a, b) => a[0] - b[0]);
  for (const [, i] of order) if (clear(S, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], d2)) S.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], r());
  const T = { Z: Float64Array.from(S), O }; spots.set(key, T); return T;
}
// (TEX-2612, green2612.js: the middles of the tufts, for the leaves' picture; a pine, whose shape has none, gets some of its own)
export function tuftsOf(kind, seed) {
  if (KIND[kind]) return tufts(kind, seed).Z;
  const key = kind + seed; if (spots.has(key)) return spots.get(key).Z;
  const g = treeGeometry(kind, seed, 1), P = g.attributes.position.array, C = g.attributes.color.array, r = rng(seed * 31 + 7), order = [], S = [];
  for (let i = 0; i < P.length / 3; i++) if (C[i * 3 + 1] > C[i * 3]) order.push([r(), i]);
  order.sort((a, b) => a[0] - b[0]); for (const [, i] of order) if (clear(S, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], 0.36)) S.push(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], r());
  const T = { Z: Float64Array.from(S) }; spots.set(key, T); return T.Z;
}
let N1 = 9, N2 = 9;   // (how far the nearest tuft and the next one are, squared)
function nearest(Z, x, y, z) { let a = 9, b = 9, s = 0; for (let q = 0; q < Z.length; q += 4) { const u = Z[q] - x, v = Z[q + 1] - y, w = Z[q + 2] - z, d = u * u + v * v + w * w; if (d < a) { b = a; a = d; s = q; } else if (d < b) b = d; } N1 = a; N2 = b; return s; }
// `need` triangles fewer where nobody looks: under the ground first, then on the crown's underside, two neighbours become one,
// never two such places side by side in one pass; the shape stays closed (on a slope its foot shows). D: the places, then
// what else each vertex has (three values each), averaged with them
function widen(I, own, D, N0, need) {
  const n = own.length, P = D[0], low = new Uint8Array(n), shut = new Uint8Array(n), to = new Int32Array(n), near = new Int32Array(n * RING), m = new Uint8Array(n);
  for (let pass = 0; pass < 5 && need > 0; pass++) {
    for (let i = 0; i < n; i++) low[i] = P[i * 3 + 1] < 0 ? 2 : own[i] >= 0 && N0[i * 3 + 1] < -0.3 ? 1 : 0;
    const [keys, A, B] = lowEdges(I, low, N0, near, m); shut.fill(0); to.fill(-1); let some = false;
    for (const key of keys) {
      if (need <= 0) break;
      const e = key % 16384, a = A[e], b = B[e]; if (!free(a, b, near, m, shut)) continue;
      for (const c of [a, b]) for (let k = 0; k < m[c]; k++) shut[near[c * RING + k]] = 1;
      for (const V of D) for (let q = 0; q < 3; q++) V[a * 3 + q] = (V[a * 3 + q] + V[b * 3 + q]) / 2;
      to[b] = a; some = true; need -= 2;
    }
    if (!some) break;
    I = joined(I, to);
  }
  return I;
}
const RING = 24;   // (neighbours a vertex may have: 15 at most in these shapes)
// near, m: the neighbours of every vertex low down (low: 2 under the ground, 1 on the underside) and how many; the edges
// between two of them, those that look down most first, under the ground before all (a number each: that, then the edge's own)
function lowEdges(I, low, N0, near, m) {
  const keys = [], A = [], B = []; m.fill(0);
  for (let t = 0; t < I.length; t += 3) {
    if (!low[I[t]] && !low[I[t + 1]] && !low[I[t + 2]]) continue;
    for (let k = 0; k < 3; k++) {
      const a = I[t + k], b = I[t + (k + 1) % 3]; if (low[a]) add(near, m, a, b); if (low[b]) add(near, m, b, a);
      if (low[a] && low[b] && a < b) { keys.push(Math.round((N0[a * 3 + 1] + N0[b * 3 + 1] + (low[a] + low[b] === 4 ? 4 : 8)) * 2 ** 34) * 16384 + A.length); A.push(a); B.push(b); }
    }
  }
  return [Float64Array.from(keys).sort(), A, B];
}
function add(near, m, a, b) { for (let k = 0; k < m[a]; k++) if (near[a * RING + k] === b) return; if (m[a] < RING) near[a * RING + m[a]++] = b; }
// may two neighbours become one: two others stand by both, and none of all these has been at it in this pass
function free(a, b, near, m, shut) {
  let both = 0; for (let k = 0; k < m[b]; k++) if (shut[near[b * RING + k]]) return false;
  for (let k = 0; k < m[a]; k++) { const c = near[a * RING + k]; if (shut[c]) return false; for (let j = 0; j < m[b]; j++) if (near[b * RING + j] === c) both++; }
  return both === 2;
}
function joined(I, to) { const J = []; for (let t = 0; t < I.length; t += 3) { const i = I[t], j = I[t + 1], k = I[t + 2], a = to[i] < 0 ? i : to[i], b = to[j] < 0 ? j : to[j], c = to[k] < 0 ? k : to[k]; if (a !== b && b !== c && a !== c) J.push(a, b, c); } return J; }
// c: the way the triangle at I[t] faces (as long as twice its area)
const c = new Float64Array(3);
function face(I, P, t) { const i = I[t] * 3, a = I[t + 1] * 3, b = I[t + 2] * 3, x = P[a] - P[i], y = P[a + 1] - P[i + 1], z = P[a + 2] - P[i + 2], u = P[b] - P[i], v = P[b + 1] - P[i + 1], w = P[b + 2] - P[i + 2]; c[0] = y * w - z * v; c[1] = z * u - x * w; c[2] = x * v - y * u; }
// a triangle folded over by the shaping: its corners back between their neighbours (after the first look only the triangles
// about a fold can change)
function unfold(I, own, P, N0) {
  const n = own.length, sum = new Float64Array(n * 3), m = new Uint8Array(n), bad = new Uint8Array(n); let look = null, list = [];
  for (let it = 0; it < 12; it++) {
    for (const i of list) bad[i] = 0; list = [];
    for (let h = 0, e = look ? look.length : I.length / 3; h < e; h++) { const t = look ? look[h] : h * 3, a = I[t], b = I[t + 1], d = I[t + 2]; if (own[a] < 0 || own[b] < 0 || own[d] < 0 || !folded(I, P, N0, t)) continue; for (let k = 0; k < 3; k++) { const i = I[t + k]; if (!bad[i]) { bad[i] = 1; list.push(i); sum[i * 3] = sum[i * 3 + 1] = sum[i * 3 + 2] = m[i] = 0; } } }
    if (!list.length) return;
    look = about(I, bad);
    for (const t of look) for (let k = 0; k < 3; k++) { const i = I[t + k], j = I[t + (k + 1) % 3]; if (bad[i]) { for (let q = 0; q < 3; q++) sum[i * 3 + q] += P[j * 3 + q]; m[i]++; } }
    for (const i of list) for (let q = 0; q < 3; q++) P[i * 3 + q] = sum[i * 3 + q] / m[i];
  }
}
function folded(I, P, N0, t) { const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3; face(I, P, t); return c[0] * (N0[a] + N0[b] + N0[d]) + c[1] * (N0[a + 1] + N0[b + 1] + N0[d + 1]) + c[2] * (N0[a + 2] + N0[b + 2] + N0[d + 2]) < 0; }
function about(I, bad) { const L = []; for (let t = 0; t < I.length; t += 3) if (bad[I[t]] || bad[I[t + 1]] || bad[I[t + 2]]) L.push(t); return L; }
function normals(I, own, P, N0) {
  const n = own.length, A = new Float32Array(n * 3); for (let t = 0; t < I.length; t += 3) { face(I, P, t); for (let k = 0; k < 3; k++) { const j = I[t + k] * 3; A[j] += c[0]; A[j + 1] += c[1]; A[j + 2] += c[2]; } }
  for (let i = 0; i < n; i++) { const j = i * 3, f = own[i] < 0 ? 1 : 0.3, l = Math.sqrt(A[j] * A[j] + A[j + 1] * A[j + 1] + A[j + 2] * A[j + 2]) || 1, x = A[j] / l * (1 - f) + N0[j] * f, y = A[j + 1] / l * (1 - f) + N0[j + 1] * f, z = A[j + 2] / l * (1 - f) + N0[j + 2] * f, m = Math.sqrt(x * x + y * y + z * z) || 1; A[j] = x / m; A[j + 1] = y / m; A[j + 2] = z / m; }
  return A;
}
// the leaves of each vertex: out in a tuft's middle, in between two, and the colour that goes with it
function leaves(P, C, N0, own, gap, Z, L, K, mean, lod, red) {
  const far = lod ? 0.45 : 1, wide = K.tuft * 0.62;
  for (let i = 0; i < own.length; i++) {
    if (own[i] < 0) continue;
    const j = i * 3, y = P[j + 1], p = L[own[i]], s = nearest(Z, P[j], y, P[j + 2]), t = ss((Math.sqrt(N2) - Math.sqrt(N1)) / wide), out = K.out * far * (t - IN);
    P[j] += N0[j] * out; P[j + 1] += N0[j + 1] * out; P[j + 2] += N0[j + 2] * out;
    const top = Math.max(-1, Math.min(1, (y - p.c[1]) / p.r[1])), k = (0.74 + 0.35 * (lod ? 0.25 + t * 0.5 : t)) * (0.96 + (Z[s + 3] - 0.5) * 0.1) * (0.8 + 0.2 * ss(0.25 + gap[i] / 0.22)) * (1 + 0.1 * top), up = Math.max(0, N0[j + 1]);
    // (the red or the brown that ran into the leaves' colour: their mean green there; a far fruit tree keeps its red)
    const keep = red || C[j + 1] > C[j] * 3.2 && C[j + 2] < C[j + 1] * 0.42;
    C[j] = (keep ? C[j] : mean[0]) * k * (1 + 0.1 * up * t); C[j + 1] = (keep ? C[j + 1] : mean[1]) * k; C[j + 2] = (keep ? C[j + 2] : mean[2]) * k * (1 - 0.06 * t);
  }
}
// each leaf vertex 0.4 of the way to the middle of its neighbours
function even(I, own, P) {
  const n = own.length, sum = new Float32Array(n * 3), m = new Uint8Array(n), Q = P.slice();
  for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) { const i = I[t + k] * 3, j = I[t + (k + 1) % 3] * 3; sum[i] += Q[j]; sum[i + 1] += Q[j + 1]; sum[i + 2] += Q[j + 2]; m[i / 3]++; }
  for (let i = 0; i < n; i++) if (own[i] >= 0 && m[i]) for (let q = 0; q < 3; q++) P[i * 3 + q] += (sum[i * 3 + q] / m[i] - Q[i * 3 + q]) * 0.4;
}
// the leaf vertex that lies most in the way d from mid; the one nearest to p
function ahead(P, own, mid, d) { let b = -9, k = 0; for (let i = 0; i < own.length; i++) { if (own[i] < 0) continue; const x = P[i * 3] - mid[0], y = P[i * 3 + 1] - mid[1], z = P[i * 3 + 2] - mid[2], m = (x * d[0] + y * d[1] + z * d[2]) / Math.sqrt(x * x + y * y + z * z); if (m > b) { b = m; k = i; } } return k; }
function closest(P, own, p, k) { let b = 9; for (let i = 0; i < own.length; i++) { const x = P[i * 3] - p[0], y = P[i * 3 + 1] - p[1], z = P[i * 3 + 2] - p[2], d = x * x + y * y + z * z; if (own[i] >= 0 && d < b) { b = d; k = i; } } return k; }
export function crownGeometry(kind, seed = 1, lod = 0) {
  if (!CROWNS || !KIND[kind]) return treeGeometry(kind, seed, lod);
  const key = kind + seed + '-' + lod; if (done.has(key)) return done.get(key);
  const src = treeGeometry(kind, seed, lod), K = KIND[kind], { Z, O } = tufts(kind, seed), { own, gap, L, F } = lod ? owners(src, treePrims(kind, seed)) : O;
  const n = src.attributes.position.count, P = src.attributes.position.array.slice(), N0 = src.attributes.normal.array, C = src.attributes.color.array.slice(), I0 = src.index.array;
  const mean = [0, 0, 0, 0]; for (let i = 0; i < n; i++) if (own[i] >= 0 && C[i * 3 + 1] > C[i * 3] * 3.2) { for (let q = 0; q < 3; q++) mean[q] += C[i * 3 + q]; mean[3]++; }
  for (let q = 0; q < 3; q++) mean[q] /= mean[3] || 1;
  // the fruit's bumps and the branches' tips taken back into the leaves
  const near = new Map(); for (let t = 0; t < I0.length; t += 3) for (let k = 0; k < 3; k++) { const i = I0[t + k]; if (own[i] === -2) { if (!near.has(i)) near.set(i, new Set()); near.get(i).add(I0[t + (k + 1) % 3]).add(I0[t + (k + 2) % 3]); } }
  for (let it = 0; it < 12; it++) for (const [i, A] of near) for (let q = 0; q < 3; q++) { let s = 0; for (const j of A) s += P[j * 3 + q]; P[i * 3 + q] = s / A.size; }
  for (const i of near.keys()) { let b = 9; L.forEach((p, j) => { const d = ellD(p, P[i * 3], P[i * 3 + 1], P[i * 3 + 2]); if (d < b) { b = d; own[i] = j; } }); }
  leaves(P, C, N0, own, gap, Z, L, K, mean, lod, lod && kind === 'fruit');
  // the sharp corners where tufts meet, evened out a little with their neighbours (the far shape has none to even out)
  if (!lod) even(I0, own, P);
  // the triangles: as many fewer under the ground and under the crown as the fruit take
  const sets = lod || !K.sets ? [] : K.sets.slice(0, F.length);
  const I = widen(I0, own, [P, C], N0, sets.reduce((a, b) => a + b, 0) * K.seg * (2 * (K.rings?.length ?? 0) - 1) || 0);
  if (!lod) unfold(I, own, P, N0);
  // the normals of the shape as it is now, softened by the smooth crown's
  const A = normals(I, own, P, N0);
  // the fruit and the blossoms: half balls, their middles a little under the leaves' face
  const V = { position: [], normal: [], color: [] }, X = [];
  if (sets.length) {
    const used = new Uint8Array(n); for (const i of I) used[i] = 1; for (let i = 0; i < n; i++) if (!used[i]) own[i] = -3;
    const r = rng(seed * 17 + 3), ink = new THREE.Color(K.color), mid = [0, 1, 2].map((q) => L.reduce((s, p) => s + p.c[q], 0) / L.length), T = [], put = [];
    const vert = (p, m, s) => { V.position.push(...p); V.normal.push(...m); V.color.push(ink.r * s, ink.g * s, ink.b * s); return V.position.length / 3 - 1; };
    for (const p of F) { const d = norm([p.c[0] - mid[0], (p.c[1] - mid[1]) * (kind === 'bush' ? 1.4 : 1) + 0.12, p.c[2] - mid[2]]); T.push(ahead(P, own, mid, d)); }
    const d2 = (a, b) => (P[a * 3] - P[b * 3]) ** 2 + (P[a * 3 + 1] - P[b * 3 + 1]) ** 2 + (P[a * 3 + 2] - P[b * 3 + 2]) ** 2;
    while (T.length && put.length < sets.length) { let b = -1, k = 0; T.forEach((q, j) => { const d = Math.min(9, ...put.map((u) => d2(u, q))); if (d > b) { b = d; k = j; } }); put.push(T.splice(k, 1)[0]); }   // (the spots farthest from each other)
    put.forEach((i0, m) => { const w = r() * 6.283; for (let j = 0; j < sets[m]; j++) {
      let q = at3(P, i0), o = at3(A, i0), s = norm(Math.abs(o[1]) > 0.9 ? [1, 0, 0] : [o[2], 0, -o[0]]), u = [o[1] * s[2] - o[2] * s[1], o[2] * s[0] - o[0] * s[2], o[0] * s[1] - o[1] * s[0]];
      if (j) { const g = w + j * 1.25, p = q.map((v, e) => v + (s[e] * Math.cos(g) + u[e] * Math.sin(g)) * K.ball * 1.75); const k = closest(P, own, p, i0); o = at3(A, k); const h = dot([p[0] - P[k * 3], p[1] - P[k * 3 + 1], p[2] - P[k * 3 + 2]], o); q = p.map((v, e) => v - o[e] * h); s = norm(Math.abs(o[1]) > 0.9 ? [1, 0, 0] : [o[2], 0, -o[0]]); u = [o[1] * s[2] - o[2] * s[1], o[2] * s[0] - o[0] * s[2], o[0] * s[1] - o[1] * s[0]]; }
      const R = K.ball * (0.88 + r() * 0.2), ring = [], turn = r() * 6.283, on = (th, f) => { const d = o.map((v, e) => v * Math.cos(th) + (s[e] * Math.cos(f) + u[e] * Math.sin(f)) * Math.sin(th)); return vert(q.map((v, e) => v - o[e] * R * 0.12 + d[e] * R), d, 0.62 + 0.42 * ss(0.5 + 0.5 * Math.cos(th))); }, pole = on(0, 0);
      K.rings.forEach((th, m) => { for (let k = 0; k < K.seg; k++) ring.push(on(th, turn + (k + m / 2) / K.seg * 6.2832)); });
      for (let k = 0; k < K.seg; k++) { const l = (k + 1) % K.seg; X.push(pole, ring[k], ring[l]); for (let m = K.seg; m < ring.length; m += K.seg) X.push(ring[m - K.seg + k], ring[m + k], ring[m - K.seg + l], ring[m - K.seg + l], ring[m + k], ring[m + l]); }
    } });
  }
  const at = new Int32Array(n).fill(-1), use = []; for (const i of I) if (at[i] < 0) { at[i] = use.length; use.push(i); }
  const g = new THREE.BufferGeometry(), m = use.length; for (const [k, D] of [['position', P], ['normal', A], ['color', C]]) { const B = new Float32Array(m * 3 + V[k].length); for (let i = 0; i < m; i++) for (let q = 0; q < 3; q++) B[i * 3 + q] = D[use[i] * 3 + q]; B.set(V[k], m * 3); g.setAttribute(k, new THREE.BufferAttribute(B, 3)); }
  const J = new Uint16Array(I.length + X.length); for (let i = 0; i < I.length; i++) J[i] = at[I[i]]; for (let i = 0; i < X.length; i++) J[I.length + i] = X[i] + m; g.setIndex(new THREE.BufferAttribute(J, 1));
  g.computeBoundingSphere(); done.set(key, g); return g;
}
