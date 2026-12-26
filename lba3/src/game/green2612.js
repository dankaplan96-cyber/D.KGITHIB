// TEX-2612 (row 548), what grows: leaves, bark, fronds and needles on the plants that had one plain colour. One picture for all
// of them (assets/tex2612/green.webp, modelled and rendered in Blender: tools/tex2612/green.py), laid over the colours the
// shapes have already, so the greens and the browns stay the game's own and the plants stay in the one batch they share: no
// draw, no triangle and no see-through part more. Every tuft of a crown (crowns2412.js) gets its own leaves, hanging down its
// own slope from its middle; two tufts' leaves part in the crease between them. The trunks: plates of bark, on a palm the feet
// of its old leaves. `?tex2612=old`: the plants as before.
import * as THREE from 'three';
import { TEX2612, add2612, area2612, tile2612, up2612 } from '../engine/tex2612.js';
import { crownGeometry, tuftsOf } from './crowns2412.js';
import { palmGeometry, grassClumpGeometry } from './vegetation.js';
import { rng } from '../engine/math.js';

add2612('green', 'assets/tex2612/green.webp', 512);
area2612('citadel', ['green']);
// the picture's parts, in its points from its lower left corner: x, y, w, h (green.py PART); bark and palm run its full height, 2.8 m
const N = 512, UP = 2.8;
const PART = { leaves: [0, 0, 256, 256], needles: [0, 256, 256, 256], bark: [256, 0, 112, 512], palm: [368, 0, 64, 512], frond: [432, 48, 80, 464], plain: [436, 4, 72, 36] };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const at = (part, u, v, whole = false) => { const [x, y, w, h] = PART[part], m = 1.5; return [(x + clamp(u * w, m, w - m)) / N, whole ? v : (y + clamp(v * h, m, h - m)) / N]; };
const PLAIN = at('plain', 0.5, 0.5);
// (sheet: a picture of parts, no repeating tile: tex1712.js, which lays squashed tiles anew in metres, leaves it alone)
const sheet = () => { const t = tile2612('green'); t.userData.sheet = true; return t; };
export const greenLook = () => (TEX2612 ? { map: sheet(), color: up2612('#ffffff') } : {});

// round a trunk and back again (no seam): the bark's width goes half round it
const round = (part, x, z, y) => at(part, Math.abs(Math.atan2(z, x)) / Math.PI, y / UP, true);
const done = new Map();
// a copy of a shape with the picture laid on triangle by triangle: `put(a, b, c)` says whose a triangle is (a number) and `uv(who, i)`
// where its corner i lies in the picture; a corner two owners share is there twice
function laid(g, put, uv) {
  const I = g.index.array, n = g.attributes.position.count, who = new Map(), src = [], U = [], J = new Uint32Array(I.length);
  for (let t = 0; t < I.length; t += 3) { const o = put(I[t], I[t + 1], I[t + 2]); for (let k = 0; k < 3; k++) { const key = o * n + I[t + k]; let q = who.get(key); if (q === undefined) { who.set(key, (q = src.length)); src.push(I[t + k]); U.push(o); } J[t + k] = q; } }
  const o = new THREE.BufferGeometry(), T = new Float32Array(src.length * 2); src.forEach((i, q) => T.set(uv(U[q], i), q * 2));
  for (const [k, a] of Object.entries(g.attributes)) { if (k === 'uv') continue; const s = a.itemSize, A = new Float32Array(src.length * s); src.forEach((i, q) => { for (let e = 0; e < s; e++) A[q * s + e] = a.array[i * s + e]; }); o.setAttribute(k, new THREE.BufferAttribute(A, s)); }
  o.setAttribute('uv', new THREE.BufferAttribute(T, 2)); o.setIndex(new THREE.BufferAttribute(src.length < 65536 ? new Uint16Array(J) : J, 1)); o.computeBoundingSphere(); Object.assign(o.userData, g.userData); return o;
}
// how large a picture's leaf tuft lies on a plant (m across), and the tufts' spacing where the shape has none of its own
const SIZE = { round: 1.15, fruit: 1.15, tall: 1.0, bush: 0.7, pine: 1.3 };
export function greenTree(kind, seed = 1, lod = 0) {
  const g = crownGeometry(kind, seed, lod); if (!TEX2612) return g;
  const key = kind + seed + '-' + lod; if (done.has(key)) return done.get(key);
  const P = g.attributes.position.array, M = g.attributes.normal.array, C = g.attributes.color.array, n = P.length / 3, Z = tuftsOf(kind, seed), S = Z.length / 4, part = kind === 'pine' ? 'needles' : 'leaves', W = SIZE[kind], foot = kind === 'pine' ? 1.1 : 1.75;
  // each corner: 0 leaves, 1 wood, 2 a fruit or a blossom (by its colour)
  const what = new Uint8Array(n); for (let i = 0; i < n; i++) { const r = C[i * 3], q = C[i * 3 + 1]; what[i] = r <= q ? 0 : r > q * 2.8 && !lod ? 2 : kind !== 'bush' && P[i * 3 + 1] < foot ? 1 : 0; }
  const near = (x, y, z) => { let b = 1e9, s = 0; for (let q = 0; q < Z.length; q += 4) { const u = Z[q] - x, v = Z[q + 1] - y, w = Z[q + 2] - z, d = u * u + v * v + w * w; if (d < b) { b = d; s = q >> 2; } } return s; };
  const way = new Float64Array(S * 3), WOOD = S, FRUIT = S + 1;
  const put = (a, b, c) => { const w = what[a] + what[b] * 4 + what[c] * 16; if ((what[a] === 2) + (what[b] === 2) + (what[c] === 2) > 1) return FRUIT; if ((what[a] === 1) + (what[b] === 1) + (what[c] === 1) > (w ? 1 : 0)) return WOOD;
    const s = near((P[a * 3] + P[b * 3] + P[c * 3]) / 3, (P[a * 3 + 1] + P[b * 3 + 1] + P[c * 3 + 1]) / 3, (P[a * 3 + 2] + P[b * 3 + 2] + P[c * 3 + 2]) / 3); for (const i of [a, b, c]) for (let e = 0; e < 3; e++) way[s * 3 + e] += M[i * 3 + e]; return s; };
  let axes = null; const r = rng(seed * 53 + 11);
  const make = () => { axes = []; for (let s = 0; s < S; s++) {   // (a tuft's own axes: out, down its slope, across; turned a little, every other one mirrored)
    let [x, y, z] = [way[s * 3], way[s * 3 + 1], way[s * 3 + 2]]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const a = Math.abs(y) > 0.96 ? r() * 6.283 : null; let u = [-x * y, 1 - y * y, -z * y]; if (a !== null) { const d = Math.cos(a) * x + Math.sin(a) * z; u = [Math.cos(a) - x * d, -y * d, Math.sin(a) - z * d]; } const m = Math.hypot(...u) || 1; u = u.map((v) => v / m);
    const q = [u[1] * z - u[2] * y, u[2] * x - u[0] * z, u[0] * y - u[1] * x], t = (r() - 0.5) * 0.6, co = Math.cos(t), si = Math.sin(t), f = r() < 0.5 ? -1 : 1; axes.push([q.map((v, e) => (v * co + u[e] * si) * f), u.map((v, e) => v * co - q[e] * si)]); } };
  const o = laid(g, put, (s, i) => {
    if (s === FRUIT) return PLAIN; if (s === WOOD) return round('bark', P[i * 3], P[i * 3 + 2], P[i * 3 + 1]);
    if (!axes) make(); const x = P[i * 3] - Z[s * 4], y = P[i * 3 + 1] - Z[s * 4 + 1], z = P[i * 3 + 2] - Z[s * 4 + 2], [q, u] = axes[s];
    return at(part, 0.5 + (x * q[0] + y * q[1] + z * q[2]) / W, 0.5 + (x * u[0] + y * u[1] + z * u[2]) / W);
  });
  done.set(key, o); return o;
}
// the palm by the shore: its trunk leans (vegetation.js palmGeometry: the same first two draws), its fronds are strips of three
// corners a step, the front sides first, then the back ones
export function greenPalm(seed = 1, lod = 0) {
  const g = palmGeometry(seed, lod); if (!TEX2612) return g;
  const key = 'palm' + seed + '-' + lod; if (done.has(key)) return done.get(key);
  const r = rng(seed * 31 + 7), H = 4.2 + r() * 0.5, lean = 0.5 + r() * 0.4, P = g.attributes.position.array, C = g.attributes.color.array, n = P.length / 3, F = g.userData.fronds, K = F.steps + 1, U = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    let uv; const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    if (i >= F.from) { const k = (i - F.from) % (F.count * K * 3), s = k % 3, t = (Math.floor(k / 3) % K) / F.steps; uv = at('frond', s === 1 ? 0 : 1, 0.02 + t * 0.96); }
    else if (y > H - 0.42 || C[i * 3 + 1] > C[i * 3]) uv = PLAIN; else { const t = Math.max(0, y / H); uv = round('palm', x - lean * t * t, z, y); }
    U.set(uv, i * 2);
  }
  const o = g.clone(); o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); done.set(key, o); return o;
}
// a tuft of grass, by its corners' colours alone (no picture: it stands by the thousand): its foot in the colour of the ground it
// grows from, dark down between its blades, light at the tips; each blade a tone of its own, one side of it in its fold's shade
export function greenGrass(seed, blades, thin) {
  const g = grassClumpGeometry(seed, blades, thin); if (!TEX2612) return g;
  const A = g.attributes.color, r = rng(seed * 91 + 3), foot = new THREE.Color('#4a6b2a'), low = new THREE.Color('#5c8a34'), tips = ['#a4c65c', '#8fb84e', '#b9c96a'].map((c) => new THREE.Color(c)), c = new THREE.Color();
  for (let b = 0; b < A.count / 8; b++) { const tip = tips[Math.floor(r() * 3)], k = 0.82 + r() * 0.36, f = r() < 0.5 ? 0 : 1;
    for (let i = 0; i < 8; i++) { const t = (i >> 1) / 3; c.copy(foot).lerp(low, Math.min(1, t * 3)).lerp(tip, Math.max(0, t * 1.5 - 0.5)).multiplyScalar(k * ((i & 1) === f ? 1.12 : 0.78)); A.setXYZ(b * 8 + i, c.r, c.g, c.b); } }
  A.needsUpdate = true; return g;
}

// ------------------------------------------------------------------ the desert's palms (desertblend2212.js: made in Blender)
area2612('desert', ['green']);
let GM = null, LM = null;
// the shrubs' and the palms' one material there, and the fronds' own (the oasis's level turns its colour: greenTint)
export const greenMat = () => (GM ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, name: 'green2612', ...greenLook() }));
export const greenLeafMat = () => (LM ??= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, name: 'palm142leaf', ...greenLook() }));
export const greenTint = (m, c) => (m === LM ? m.color.copy(up2612(c)) : m.color.set(c));
// a shape that wears the picture's plain patch: as it was, in the plants' batch
export function greenPlain(g) {
  if (!TEX2612 || done.has(g)) return done.get(g) ?? g;
  const o = g.clone(), U = new Float32Array(g.attributes.position.count * 2); for (let i = 0; i < U.length; i += 2) { U[i] = PLAIN[0]; U[i + 1] = PLAIN[1]; }
  o.setAttribute('uv', new THREE.BufferAttribute(U, 2)); done.set(g, o); return o;
}
// the trunk: `sides` flat sides to the round (7 near, 4 far); each side wears one column of old leaf feet, so no side is smeared
export function greenTrunk(g, sides) {
  if (!TEX2612) return g;
  const P = g.attributes.position.array, n = P.length / 3, mid = new Map(), B = 0.42;
  for (let i = 0; i < n; i++) { const k = Math.round(P[i * 3 + 1] / B), m = mid.get(k) || [9e9, -9e9, 9e9, -9e9]; m[0] = Math.min(m[0], P[i * 3]); m[1] = Math.max(m[1], P[i * 3]); m[2] = Math.min(m[2], P[i * 3 + 2]); m[3] = Math.max(m[3], P[i * 3 + 2]); mid.set(k, m); }
  const K = [...mid].map(([k, m]) => [k * B, (m[0] + m[1]) / 2, (m[2] + m[3]) / 2]).sort((a, b) => a[0] - b[0]);
  const axis = (y) => { let j = 0; while (j < K.length - 2 && K[j + 1][0] < y) j++; const a = K[j], b = K[j + 1] || a, t = b[0] > a[0] ? clamp((y - a[0]) / (b[0] - a[0]), 0, 1) : 0; return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
  const step = 2 * Math.PI / sides, start = sides === 4 ? Math.PI / 4 : 0, turn = (i) => { const [x, z] = axis(P[i * 3 + 1]); return Math.atan2(P[i * 3 + 2] - z, P[i * 3] - x) - start; };
  const mean = (a, b, c) => { let s = 0, q = 0; for (const i of [a, b, c]) { const t = turn(i); s += Math.sin(t); q += Math.cos(t); } return Math.atan2(s, q); };
  return laid(g, (a, b, c) => ((Math.floor(mean(a, b, c) / step) % sides) + sides) % sides, (s, i) => {
    let d = turn(i) - s * step; d = ((d + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; const t = clamp(d / step, 0, 1);
    return at('palm', sides === 4 ? t : (s % 2) * 0.5 + t * 0.5, P[i * 3 + 1] / UP, true);
  });
}
// the fronds: each is one piece of triangles that hang together away from the head; its rib runs from the head along the middle
// between its two halves (a little to one side towards the tip), so each corner's place is how far along and how far out it is
export function greenFronds(g, head) {
  if (!TEX2612) return g;
  const P = g.attributes.position.array, I = g.index.array, n = P.length / 3, id = new Int32Array(n), at0 = new Map(), up = [];
  const root = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; };
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(P[i * 3 + q] * 500)).join(); if (!at0.has(k)) { at0.set(k, up.length); up.push(up.length); } id[i] = at0.get(k); }
  const dist = (i) => Math.hypot(P[i * 3] - head.x, P[i * 3 + 1] - head.y, P[i * 3 + 2] - head.z), off = Float32Array.from({ length: n }, (_, i) => dist(i));
  for (let t = 0; t < I.length; t += 3) { const L = [I[t], I[t + 1], I[t + 2]].filter((i) => off[i] > 0.17); for (let k = 1; k < L.length; k++) up[root(id[L[0]])] = root(id[L[k]]); }
  const F = new Map(), whose = (a, b, c) => { let m = a; for (const i of [b, c]) if (off[i] > off[m]) m = i; return root(id[m]); };
  for (let t = 0; t < I.length; t += 3) { const k = whose(I[t], I[t + 1], I[t + 2]); if (!F.has(k)) F.set(k, []); F.get(k).push(I[t], I[t + 1], I[t + 2]); }
  for (const [k, V] of F) {
    let x = 0, z = 0; for (const i of V) { x += P[i * 3] - head.x; z += P[i * 3 + 2] - head.z; } const l = Math.hypot(x, z) || 1; x /= l; z /= l;
    let far = 0, a = 0, b = 0, w = 0.05; for (const i of V) far = Math.max(far, off[i]);
    const out = (i) => (P[i * 3 + 2] - head.z) * x - (P[i * 3] - head.x) * z; for (const i of V) { const q = (off[i] / far) ** 2; a += q * out(i); b += q * q; }
    const c = b ? a / b : 0; for (const i of V) w = Math.max(w, Math.abs(out(i) - c * (off[i] / far) ** 2)); F.set(k, { far, c, w, out });
  }
  return laid(g, whose, (k, i) => { const f = F.get(k), t = off[i] / f.far; return at('frond', Math.abs(f.out(i) - f.c * t * t) / f.w, 0.02 + t * 0.96); });
}
