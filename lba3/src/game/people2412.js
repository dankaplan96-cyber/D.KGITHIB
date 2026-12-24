// PEOPLE4-2412 (registry row 507; `?people4=old`: as loaded; `old-nape` and so on: that part only). What still looked worst on the people
// of chapters 1 to 4 (the owner, 24.12). Steps on a model as loaded (characters.js round2312, the last one), as shape2312.js: corners of
// the same triangles laid anew; no triangle, bone, material, draw or byte added, no file in assets/poly changed. Twinsen and Zoé are
// never taken, and nobody gets another hairdo.
//
// NAPE. The hair of a man bald on top (the docker, Teo, Ludo, the clerk with the turquoise hat) was a strip a hand wide, level all round
// the back of the head, and Marlo's under his helmet the same: from behind a blindfold. Four of its ten columns lay inside the head. The
// hair goes down to the nape now, highest by the temples, in all its columns, and lies close to the head along its edges.
import { sub, cross, norm, smooth, at, key, aoKey } from './sleeve2312.js';
const Q = typeof location === 'undefined' ? '' : (/[?&]people4=([^&#]*)/.exec(location.search || '') || [])[1] || '', off = (p) => new RegExp(`(^|,)old(-${p})?(,|$)`).test(Q);
export const PEOPLE4 = { nape: !off('nape'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__people4 = PEOPLE4;
const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);

// One model, its other steps done. Returns a new one (the arrays it was given untouched), or the same if nothing here is for it.
export function people2412(P0, name, L, on = PEOPLE4) {
  if (!L || !P0?.si || PAIR.has(name)) return P0;
  const t0 = performance.now(), M = { P0, P: P0, name, L };
  if (on.nape && NAPE[name]) nape(M);
  PEOPLE4.ms += performance.now() - t0;
  return M.P;
}

// ---- what the parts share
const num = (h) => (typeof h === 'string' && h[0] === '#' ? parseInt(h.slice(1), 16) : -1);
const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
const inked = (P, c) => { const T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (ink(P, v) === c) T.push(v); return T; };
const open = (M) => { if (M.P === M.P0) M.P = { ...M.P0, pos: M.P0.pos.slice(), nrm: M.P0.nrm.slice() }; return M.P; };
// a corner to a new place; `f`: the baked occlusion there (without it, that of the place it leaves)
function put(M, v, q, f) {
  const P = open(M), a = P.aoMap, g = a && (f ?? a.get(aoKey(at(P, v)))); for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = Math.fround(q[i]);
  if (g !== undefined && a) a.set(aoKey(at(P, v)), g);
}
// the first corners of the triangles T, by the piece they belong to (triangles that share a place), in the file's order
function pieces(P, T) {
  const up = T.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map(), G = new Map();
  T.forEach((t, i) => { for (let v = t; v < t + 3; v++) { const k = key(at(P, v)); if (seen.has(k)) up[root(i)] = root(seen.get(k)); else seen.set(k, i); } });
  T.forEach((t, i) => { const r = root(i); if (!G.has(r)) G.set(r, []); G.get(r).push(t); }); return [...G.values()];
}
const span = (P, T, i) => { let a = Infinity, b = -Infinity; for (const t of T) for (let v = t; v < t + 3; v++) { a = Math.min(a, P.pos[v * 3 + i]); b = Math.max(b, P.pos[v * 3 + i]); } return [a, b]; };
// how far along d from o the surface T is crossed last; none: undefined (nine numbers a triangle: a corner and the two edges from it)
const solid = (P, T) => { const S = new Float64Array(T.length * 9); T.forEach((t, n) => { for (let i = 0; i < 3; i++) { const a = P.pos[t * 3 + i]; S[n * 9 + i] = a; S[n * 9 + 3 + i] = P.pos[t * 3 + 3 + i] - a; S[n * 9 + 6 + i] = P.pos[t * 3 + 6 + i] - a; } }); return S; };
function out(S, o, d) {
  let far; const [ox, oy, oz] = o, [dx, dy, dz] = d;
  for (let i = 0; i < S.length; i += 9) {
    const ex = S[i + 3], ey = S[i + 4], ez = S[i + 5], fx = S[i + 6], fy = S[i + 7], fz = S[i + 8], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det < 1e-12 && det > -1e-12) continue;
    const x = ox - S[i], y = oy - S[i + 1], z = oz - S[i + 2], u = (x * px + y * py + z * pz) / det; if (u < -1e-6 || u > 1.000001) continue;
    const qx = y * ez - z * ey, qy = z * ex - x * ez, qz = x * ey - y * ex, w = (dx * qx + dy * qy + dz * qz) / det; if (w < -1e-6 || u + w > 1.000001) continue;
    const r = (fx * qx + fy * qy + fz * qz) / det; if (far === undefined || r > far) far = r;
  }
  return far;
}
// a sheet of places G ({p, d: its way out}) with the triangles F ([g, g, g]) held `gap` clear of the surface T: whatever would come through pushes its corners out
const GRID = [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [2, 2, 0], [0, 2, 2], [2, 0, 2], [3, 1, 0], [1, 3, 0], [0, 3, 1], [0, 1, 3], [3, 0, 1], [1, 0, 3]].map((s) => { const n = s[0] + s[1] + s[2]; return s.map((x) => x / n); });
function clear(F, T, gap, passes = 6) {
  // (each triangle against what lies within its reach only)
  const near = F.map((g) => { const L = []; for (let n = 0; n < T.length; n += 9) { let on = true; for (let i = 0; i < 3 && on; i++) { const a = T[n + i], e = T[n + 3 + i], f = T[n + 6 + i]; on = a + Math.min(0, e, f) < Math.max(g[0].p[i], g[1].p[i], g[2].p[i]) + 0.06 && a + Math.max(0, e, f) > Math.min(g[0].p[i], g[1].p[i], g[2].p[i]) - 0.06; } if (on) L.push(n); }
    const S = new Float64Array(L.length * 9); L.forEach((n, k) => S.set(T.subarray(n, n + 9), k * 9)); return S; });
  for (let pass = 0; pass < passes; pass++) {
    let more = 0;
    for (let n = 0; n < F.length; n++) for (const s of GRID) {
      const g = F[n], [a, b, c] = g, mix = (x, y, z) => [x[0] * s[0] + y[0] * s[1] + z[0] * s[2], x[1] * s[0] + y[1] * s[1] + z[1] * s[2], x[2] * s[0] + y[2] * s[1] + z[2] * s[2]], d = norm(mix(a.d, b.d, c.d)), r = out(near[n], mix(a.p, b.p, c.p), d); if (r === undefined || r + gap < 2e-4 || r > 0.05) continue;
      more = Math.max(more, r + gap); const q = s[0] * s[0] + s[1] * s[1] + s[2] * s[2]; g.forEach((x, k) => { const m = ((r + gap) * s[k]) / q; x.p = x.p.map((c, i) => c + x.d[i] * m); });
    }
    if (more < 5e-4) break;
  }
}
// triangles lit as one round surface: at each place the mean of its faces
function round(M, T) {
  const P = open(M), N = new Map(); for (const t of T) { const n = cross(sub(at(P, t + 1), at(P, t)), sub(at(P, t + 2), at(P, t))); for (let v = t; v < t + 3; v++) { const k = key(at(P, v)), q = N.get(k); if (q) for (let i = 0; i < 3; i++) q[i] += n[i]; else N.set(k, [...n]); } }
  for (const t of T) for (let v = t; v < t + 3; v++) { const n = norm(N.get(key(at(P, v)))); for (let i = 0; i < 3; i++) P.nrm[v * 3 + i] = n[i]; }
}

// ---- the hair at the back of the head
// (each: the triangles of its hair and its columns; a cap's third and higher rows stay, under the helmet)
const NAPE = { worker: [40, 11], lharMan_b: [40, 11], archivist_c: [40, 11], dallan: [108, 13] };
// (its lower edge: how far under the strip's, from the nape's middle (0) to the temple (1): the neck's width below, then up behind where an ear would be)
const LOW = [-0.104, -0.099, -0.094, -0.06, -0.03, -0.012], low = (a) => { const i = Math.min(4, Math.floor(a * 5)), t = a * 5 - i; return LOW[i] + (LOW[i + 1] - LOW[i]) * t; };
function nape(M) {
  const { P0, L, name } = M, [count, cols] = NAPE[name], P = M.P, hair = pieces(P, inked(P, num(L.hair))).find((t) => t.length === count); if (!hair) return;
  const T = hair.slice(0, count === 40 ? 40 : 72), band = count === 40, [y0, y1] = span(P, T.slice(0, 2 * (cols - 1)), 1), s = (y1 - y0) / 0.0623, hb = P.bones.indexOf('head'), skin = num(L.skin), S = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (ink(P, v) === skin && P.si[v * 4] === hb && Math.min(P.pos[v * 3 + 2], P.pos[v * 3 + 5], P.pos[v * 3 + 8]) < 0.03 && Math.max(P.pos[v * 3 + 1], P.pos[v * 3 + 4], P.pos[v * 3 + 7]) > y0 - 0.16 * s) S.push(v);
  const head = solid(P, S), old = [...new Map(T.flatMap((t) => [t, t + 1, t + 2]).map((v) => [key(at(P, v)), at(P, v)])).values()].filter((p) => p[2] < -0.1 * s || Math.abs(p[0]) > 0.14 * s);
  const G = new Map(), place = (r, i) => {
    const k = r * 32 + (band ? i : i % (cols - 1)); if (G.has(k)) return G.get(k);
    // (u: -1 at one temple, 0 at the nape, 1 at the other; a cap's columns begin and end behind, and its middle ones stay in the head)
    const half = (cols - 5) / 2, u = band ? (2 * i) / (cols - 1) - 1 : i <= half ? i / half : i >= cols - 1 - half ? (i - cols + 1) / half : null, a = Math.abs(u ?? 0), g = { ink: r };
    if (u === null) { g.p = [(i - (cols - 1) / 2) * -0.06 * s, y0 + r * 0.06 * s, -0.02]; g.d = null; G.set(k, g); return g; }
    const y = y0 + s * [low(a), 0.03 + 0.024 * a * a, 0.118 + (L.hat || L.hardhat ? 0.03 : 0)][r], th = u * [1.12 + 0.5 * (1 - a), 1.3, 1.42][r], d = [Math.sin(th), 0, -Math.cos(th)], o = [0, y, 0];
    g.d = d; g.p = o.map((q, j) => q + d[j] * ((out(head, o, d) ?? 0.17 * s) + s * [0.003, 0.011, band ? 0.004 : 0.011][r])); G.set(k, g); return g;
  };
  // (a cap's third row of squares, under the helmet: its upper corners stay where they are, but for one the skin came through)
  const kept = new Map(), stay = (p) => { const k = key(p); if (!kept.has(k)) kept.set(k, { p, was: p, stay: true, d: Math.hypot(p[0], p[2]) > 0.1 * s ? norm([p[0], 0, p[2]]) : null }); return kept.get(k); };
  const F = [];   // (its triangles as cast_poly.py wrote them, two to a square)
  T.forEach((t, k) => { const q = k >> 1, r = Math.floor(q / (cols - 1)), i = q % (cols - 1), c = r < 2 ? [place(r + 1, i), place(r + 1, i + 1)] : [stay(at(P, t)), k & 1 ? null : stay(at(P, t + 1))]; c.push(place(r, i + 1), place(r, i)); F.push({ t, g: k & 1 ? [c[0], c[2], c[3]] : [c[0], c[1], c[2]] }); });
  clear(F.filter((f) => f.g.every((g) => g.d)).map((f) => f.g), head, 0.0025);
  const ao = (p) => { let b, m = Infinity; for (const q of old) { const l = Math.hypot(...sub(p, q)); if (l < m && P0.aoMap?.has(aoKey(q))) { m = l; b = q; } } return b && P0.aoMap.get(aoKey(b)); };
  for (const { t, g } of F) g.forEach((q, i) => { if (!q.stay) put(M, t + i, q.p, (q.ao ??= ao(q.p))); });
  const moved = [...kept.values()].filter((q) => q.p !== q.was); if (moved.length) for (const t of hair) for (let v = t; v < t + 3; v++) { const g = kept.get(key(at(P, v))); if (g && g.p !== g.was) put(M, v, g.p); }
  round(M, F.map((f) => f.t)); PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], nape: F.length };
}
