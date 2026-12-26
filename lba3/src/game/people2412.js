// PEOPLE4-2412 (registry row 507; `?people4=old`: as loaded; `old-nape` and so on: that part only). What still looked worst on the people
// of chapters 1 to 4 (the owner, 24.12). Steps on a model as loaded (characters.js round2312, the last one), as shape2312.js: corners of
// the same triangles laid anew; no triangle, bone, material, draw or byte added, no file in assets/poly changed. Twinsen and Zoé are
// never taken, and nobody gets another hairdo.
//
// NAPE. The hair of a man bald on top (the docker, Teo, Ludo, the clerk with the turquoise hat) was a strip a hand wide, level all round
// the back of the head, and Marlo's under his helmet the same: from behind a blindfold. Four of its ten columns lay inside the head. The
// hair goes down to the nape now, highest by the temples, in all its columns, and lies close to the head along its edges.
// And the slits of skin above the ears of the women with a bun or a long tail (Tarra first), and Lulu's on the right: the hair lies over that
// edge of the head.
//
// FRINGE. The cap of hair ended 2 cm before the forehead and 3 cm over it: under a short fringe one looked into it. Its front edge lies on
// the forehead now, the two middle locks on it, and the top of the scalp stays under the cap.
// SPIKES. shape2312.js laid the four spikes of the grown-ups' tufts down as short hair, and looked for them at a grown-up's height: the
// boys of the desert kept theirs. The same step, 35 cm lower.
// PLAITS. Lulu's and Tali's two plaits were a spindle with the point above, coming out of the ribbon, and a ball in the middle. Full
// high up now, then narrower to a tip, the two alike.
//
// GLASSES. The arms ran straight back from the frame, up to 3 cm off the head, and ended in the air; the Esmers' lay half under the skin.
// They go along the head and in behind the ear, or into the hair.
// STRAPS. Of the fourteen places along a bright waistcoat's strap the two topmost were joined straight through the shoulder, and the
// shirt came through. All fourteen go over it now. The canal people's leather waistcoats (the later chapters): no points of the undershirt's
// straps out of the shirt, no teeth where the waistcoat went into it on the shoulders, its front edge straight up to them.
// An apron's braces (Pippa's first): the shirt came out over them on the back when the arms turned in. And the strap across the chest of the
// reed people's children (later) went into it halfway.
// And the hooded Wannies (Garrick): the robe's collar and top came through the hood's cape in white shards.
//
// COLLAR. A ring of twelve squares whose lower edge lay in the shirt all round but in front: from the side and behind there was no collar,
// and the neck stood in a hole. It lies on the shirt all round now, its upper edge along the neck, and over the straps.
//
// CAPS (the later chapters: the canal people, the dockers). Their caps, hats and hair are shells of seventeen columns round the head whose
// last was never joined to the first: a slot down the front, a wedge of bald head through a cap and a bare stripe through the hair. The
// two columns beside it meet in the middle now. And where the head came through the hair behind, the hair goes over it. Where the hair
// came through a headband, its corners go under the band and the band over the rest; the ears under the straw brim end under it.
// TOPS (`old-sleevetop`). A sleeve's round top stood out behind the shoulder like a box, up to 6 cm. It is drawn in to the back, less toward the
// outside, fading out over a hand's breadth down the arm. It goes with the upper arm whole and lies near the joint, so no gap opens as
// the arm turns. A plain sleeve only: armour and pads stay.
//
// IRIS. The grey veil on the iris in the sun: a line in the eyes' light, fit2312.js shaderEyes.
import { hair2312 } from './shape2312.js';
import { sub, cross, norm, smooth, at, key, keyAt, aoKey, corners } from './sleeve2312.js';
import { hair2512, nape2512, PLAITS2512 } from './hair2512.js';   // (HAIR-2512, row 554: the hair; ?hair2512=old)
import { soft2512 } from './soft2512.js';   // (SOFTBODY-2512: noses and brows without square ends; ?soft2512=old)
const Q = typeof location === 'undefined' ? '' : (/[?&]people4=([^&#]*)/.exec(location.search || '') || [])[1] || '', off = (p) => new RegExp(`(^|,)old(-${p})?(,|$)`).test(Q);
export const PEOPLE4 = { nape: !off('nape'), fringe: !off('fringe'), spikes: !off('spikes'), plaits: !off('plaits'), glasses: !off('glasses'), straps: !off('straps'), collar: !off('collar'), caps: !off('caps'), tops: !off('sleevetop'), iris: !off('iris'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__people4 = PEOPLE4;
const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);

// One model, its other steps done. Returns a new one (the arrays it was given untouched), or the same if nothing here is for it.
export function people2412(P0, name, L, on = PEOPLE4) {
  if (!L || !P0?.si || PAIR.has(name)) return P0;
  const t0 = performance.now(), M = { P0, P: P0, name, L };
  if (on.nape && (NAPE[name] || name !== 'arthur' && nape2512(L))) nape(M); else if (on.nape && /^(bun|longtail|pigtails)$/.test(L.hairStyle) && !L.hat) slits(M);
  if (L.hairStyle === 'tuft' && !L.hat && !L.hardhat && !L.tuftSwept) { if (on.spikes) spikes(M); if (on.fringe) fringe(M); }
  if (on.plaits && L.hairStyle === 'pigtails') plaits(M);
  if (on.glasses && L.glasses) glasses(M);
  if (on.straps && L.vest) { straps(M); if (L.race === 'canal') undershirt(M); }
  if (on.straps && L.apron) braces(M);
  if (on.straps && L.race === 'reed') sling(M);
  if (on.collar && L.tunicTrim && !L.collar) collar(M);   // (over the straps)
  if (on.collar && L.race === 'mole' && L.hood) cowl(M);
  if (on.tops && name !== 'arthur' && /quetch|bunny|child|undefined/.test(String(L.race))) tops(M);   // (against the straps and the collar too)
  if (on.caps && L.race === 'canal') caps(M);
  hair2512(M, { open, put, pieces, inked, solid, far, num, ink, span, round, norm, clear });
  soft2512(M, { open, put, pieces, solid, far, ink, span, round, norm, at });
  PEOPLE4.ms += performance.now() - t0;
  return M.P;
}

// ---- what the parts share
const num = (h) => (typeof h === 'string' && h[0] === '#' ? parseInt(h.slice(1), 16) : -1);
const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
const inked = (P, c) => { const T = [], C = P.col, r = c >> 16, g = (c >> 8) & 255, b = c & 255; for (let i = 0, n = P.pos.length; i < n; i += 9) if (C[i] === r && C[i + 1] === g && C[i + 2] === b) T.push(i / 3); return T; };
// (the copy in the form characters.js typed2312 gives it)
const open = (M) => { if (M.P === M.P0) M.P = { ...M.P0, pos: new Float64Array(M.P0.pos), nrm: new Float64Array(M.P0.nrm) }; return M.P; };
// a corner to a new place; `f`: the baked occlusion there (without it, that of the place it leaves; with it, noted once for all the corners that go to the place q)
function put(M, v, q, f) {
  const P = open(M), a = P.aoMap, g = a && (f ?? a.get(aoKey(at(P, v)))), p = P.pos, i = v * 3; p[i] = Math.fround(q[0]); p[i + 1] = Math.fround(q[1]); p[i + 2] = Math.fround(q[2]);
  if (g === undefined || !a || (f !== undefined && M.put === q)) return; a.set(aoKey(at(P, v)), g); M.put = q;
}
// the first corners of the triangles T, by the piece they belong to (triangles that share a place), in the file's order
function pieces(P, T) {
  const up = T.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map(), G = new Map();
  T.forEach((t, i) => { for (let v = t; v < t + 3; v++) { const k = keyAt(P, v), o = seen.get(k); if (o !== undefined) up[root(i)] = root(o); else seen.set(k, i); } });
  T.forEach((t, i) => { const r = root(i); if (!G.has(r)) G.set(r, []); G.get(r).push(t); }); return [...G.values()];
}
const span = (P, T, i) => { let a = Infinity, b = -Infinity; for (const t of T) for (let v = t; v < t + 3; v++) { a = Math.min(a, P.pos[v * 3 + i]); b = Math.max(b, P.pos[v * 3 + i]); } return [a, b]; };
// how far along d from o the surface T is crossed last; none: undefined (nine numbers a triangle: a corner and the two edges from it)
const solid = (P, T) => { const S = new Float64Array(T.length * 9); T.forEach((t, n) => { for (let i = 0; i < 3; i++) { const a = P.pos[t * 3 + i]; S[n * 9 + i] = a; S[n * 9 + 3 + i] = P.pos[t * 3 + 3 + i] - a; S[n * 9 + 6 + i] = P.pos[t * 3 + 6 + i] - a; } }); return S; };
const out = (S, o, d) => { const r = far(S, o[0], o[1], o[2], d[0], d[1], d[2]); return r === -Infinity ? undefined : r; };
function far(S, ox, oy, oz, dx, dy, dz) {
  let far = -Infinity;
  for (let i = 0; i < S.length; i += 9) {
    const ex = S[i + 3], ey = S[i + 4], ez = S[i + 5], fx = S[i + 6], fy = S[i + 7], fz = S[i + 8], px = dy * fz - dz * fy, py = dz * fx - dx * fz, pz = dx * fy - dy * fx, det = ex * px + ey * py + ez * pz; if (det < 1e-12 && det > -1e-12) continue;
    const x = ox - S[i], y = oy - S[i + 1], z = oz - S[i + 2], u = (x * px + y * py + z * pz) / det; if (u < -1e-6 || u > 1.000001) continue;
    const qx = y * ez - z * ey, qy = z * ex - x * ez, qz = x * ey - y * ex, w = (dx * qx + dy * qy + dz * qz) / det; if (w < -1e-6 || u + w > 1.000001) continue;
    const r = (fx * qx + fy * qy + fz * qz) / det; if (r > far) far = r;
  }
  return far;
}
// a sheet of places G ({p, d: its way out}) with the triangles F ([g, g, g]) held `gap` clear of the surface T: whatever would come through pushes its corners out
const GRID = [[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [2, 2, 0], [0, 2, 2], [2, 0, 2], [3, 1, 0], [1, 3, 0], [0, 3, 1], [0, 1, 3], [3, 0, 1], [1, 0, 3]].map((s) => { const n = s[0] + s[1] + s[2]; return s.map((x) => x / n); });
function clear(F, T, gap, passes = 6) {
  // (each triangle against what lies within its reach only: the boxes of T's once for all)
  const m = T.length / 9, B = new Float64Array(m * 6), L = new Int32Array(m);
  for (let n = 0; n < m; n++) for (let i = 0; i < 3; i++) { const a = T[n * 9 + i], e = T[n * 9 + 3 + i], f = T[n * 9 + 6 + i]; B[n * 6 + i] = a + (e < f ? (e < 0 ? e : 0) : f < 0 ? f : 0); B[n * 6 + 3 + i] = a + (e > f ? (e > 0 ? e : 0) : f > 0 ? f : 0); }
  const near = F.map(([{ p: a }, { p: b }, { p: c }]) => {
    const x1 = Math.max(a[0], b[0], c[0]) + 0.06, y1 = Math.max(a[1], b[1], c[1]) + 0.06, z1 = Math.max(a[2], b[2], c[2]) + 0.06, x0 = Math.min(a[0], b[0], c[0]) - 0.06, y0 = Math.min(a[1], b[1], c[1]) - 0.06, z0 = Math.min(a[2], b[2], c[2]) - 0.06; let l = 0;
    for (let n = 0, i = 0; n < m; n++, i += 6) if (B[i + 1] < y1 && B[i + 4] > y0 && B[i] < x1 && B[i + 3] > x0 && B[i + 2] < z1 && B[i + 5] > z0) L[l++] = n;
    const S = new Float64Array(l * 9); for (let k = 0; k < l; k++) for (let i = 0, n = L[k] * 9; i < 9; i++) S[k * 9 + i] = T[n + i]; return S;
  });
  // (the way out at each of the thirteen places of a triangle, once for all the passes)
  const D = new Float64Array(F.length * 39); F.forEach(([{ d: a }, { d: b }, { d: c }], n) => GRID.forEach((s, k) => { const x = a[0] * s[0] + b[0] * s[1] + c[0] * s[2], y = a[1] * s[0] + b[1] * s[1] + c[1] * s[2], z = a[2] * s[0] + b[2] * s[1] + c[2] * s[2], l = Math.hypot(x, y, z) || 1, i = (n * 13 + k) * 3; D[i] = x / l; D[i + 1] = y / l; D[i + 2] = z / l; }));
  for (let pass = 0; pass < passes; pass++) {
    let more = 0;
    for (let n = 0; n < F.length; n++) for (let j = 0; j < 13; j++) {
      const g = F[n], s = GRID[j], a = g[0].p, b = g[1].p, c = g[2].p, i = (n * 13 + j) * 3, r = far(near[n], a[0] * s[0] + b[0] * s[1] + c[0] * s[2], a[1] * s[0] + b[1] * s[1] + c[1] * s[2], a[2] * s[0] + b[2] * s[1] + c[2] * s[2], D[i], D[i + 1], D[i + 2]); if (r + gap < 2e-4 || r > 0.05) continue;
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
  const { P0, L, name } = M, [count, cols] = NAPE[name] || nape2512(L), P = M.P, hair = pieces(P, inked(P, num(L.hair))).find((t) => t.length === count); if (!hair) return;
  const T = hair.slice(0, count === 40 ? 40 : 72), band = count === 40, [y0, y1] = span(P, T.slice(0, 2 * (cols - 1)), 1), s = (y1 - y0) / 0.0623, hb = P.bones.indexOf('head'), skin = num(L.skin), S = [], lean = span(P, hair, 2)[0] + 0.2 * s, dz = lean > 0.04 * s ? lean : 0;   // (dz: a stooped head stands ahead of the body's middle)
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (ink(P, v) === skin && P.si[v * 4] === hb && Math.min(P.pos[v * 3 + 2], P.pos[v * 3 + 5], P.pos[v * 3 + 8]) < 0.03 + dz && Math.max(P.pos[v * 3 + 1], P.pos[v * 3 + 4], P.pos[v * 3 + 7]) > y0 - 0.16 * s) S.push(v);
  const head = solid(P, S), old = [...new Map(T.flatMap((t) => [t, t + 1, t + 2]).map((v) => [key(at(P, v)), at(P, v)])).values()].filter((p) => p[2] - dz < -0.1 * s || Math.abs(p[0]) > 0.14 * s);
  const G = new Map(), place = (r, i) => {
    const k = r * 32 + (band ? i : i % (cols - 1)); if (G.has(k)) return G.get(k);
    // (u: -1 at one temple, 0 at the nape, 1 at the other; a cap's columns begin and end behind, and its middle ones stay in the head)
    const half = (cols - 5) / 2, u = band ? (2 * i) / (cols - 1) - 1 : i <= half ? i / half : i >= cols - 1 - half ? (i - cols + 1) / half : null, a = Math.abs(u ?? 0), g = { ink: r };
    if (u === null) { g.p = [(i - (cols - 1) / 2) * -0.06 * s, y0 + r * 0.06 * s, dz - 0.02]; g.d = null; G.set(k, g); return g; }
    const y = y0 + s * [low(a), 0.03 + 0.024 * a * a, 0.118 + (L.hat || L.hardhat ? 0.03 : 0)][r], th = u * [1.12 + 0.5 * (1 - a), 1.3, 1.42][r], d = [Math.sin(th), 0, -Math.cos(th)], o = [0, y, dz];
    g.d = d; g.p = o.map((q, j) => q + d[j] * ((out(head, o, d) ?? 0.17 * s) + s * [0.003, 0.011, band ? 0.004 : 0.011][r])); G.set(k, g); return g;
  };
  // (a cap's third row of squares, under the helmet: its upper corners stay where they are, but for one the skin came through)
  const kept = new Map(), stay = (p) => { const k = key(p); if (!kept.has(k)) kept.set(k, { p, was: p, stay: true, d: Math.hypot(p[0], p[2] - dz) > 0.1 * s ? norm([p[0], 0, p[2] - dz]) : null }); return kept.get(k); };
  const F = [];   // (its triangles as cast_poly.py wrote them, two to a square)
  T.forEach((t, k) => { const q = k >> 1, r = Math.floor(q / (cols - 1)), i = q % (cols - 1), c = r < 2 ? [place(r + 1, i), place(r + 1, i + 1)] : [stay(at(P, t)), k & 1 ? null : stay(at(P, t + 1))]; c.push(place(r, i + 1), place(r, i)); F.push({ t, g: k & 1 ? [c[0], c[2], c[3]] : [c[0], c[1], c[2]] }); });
  clear(F.filter((f) => f.g.every((g) => g.d)).map((f) => f.g), head, 0.0025);
  const ao = (p) => { let b, m = Infinity; for (const q of old) { const l = Math.hypot(...sub(p, q)); if (l < m && P0.aoMap?.has(aoKey(q))) { m = l; b = q; } } return b && P0.aoMap.get(aoKey(b)); };
  for (const { t, g } of F) g.forEach((q, i) => { if (!q.stay) put(M, t + i, q.p, (q.ao ??= ao(q.p))); });
  const moved = [...kept.values()].filter((q) => q.p !== q.was); if (moved.length) for (const t of hair) for (let v = t; v < t + 3; v++) { const g = kept.get(key(at(P, v))); if (g && g.p !== g.was) put(M, v, g.p); }
  round(M, F.map((f) => f.t)); PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], nape: F.length };
}

// ---- the hair in front
// (a child's head is the grown-ups' 34.8 cm lower)
const LOWER = 0.34783, lowered = (P) => (P.eyes?.[0]?.pivot[1] < 1.75 ? LOWER : 0);
function spikes(M) {
  const { P, name, L } = M, dy = lowered(P); if (!dy) return;
  const up = (a) => a.map((q, i) => (i % 3 === 1 ? q + dy : q)), H = { ...P, pos: up(P.pos), aoMap: null, eyes: P.eyes.map((e) => ({ ...e, pivot: up(e.pivot) })) }, R = hair2312(H, name, L); if (R === H) return;
  let n = 0; for (let v = 0, N = P.pos.length / 3; v < N; v++) { const p = at(R, v), q = at(H, v); if (p[0] !== q[0] || p[1] !== q[1] || p[2] !== q[2]) { put(M, v, [p[0], p[1] - dy, p[2]]); n++; } }
  const T = open(M).nrm; for (let i = 0; i < T.length; i++) T[i] = R.nrm[i];
  PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], spikes: n };
}
function fringe(M) {
  const { P, name, L } = M, dy = lowered(P), S = pieces(P, inked(P, num(L.hair))), cap = S.find((t) => t.length === 108), locks = S.filter((t) => t.length === 40 && span(P, t, 1)[0] > 1.95 - dy); if (!cap || !locks.length) return;
  // (the cap's front edge stood 2 cm before the forehead and 3 cm over it, and its underside was what one saw between the locks: down onto the forehead)
  const E = [[0, 2.014, 0.128], [0.062, 2.014, 0.12], [0.113, 2.012, 0.084]], F = [];
  for (const t of cap) { let near = false; for (let v = t; v < t + 3; v++) { const [x, y, z] = at(P, v); if (z < 0.03) continue; near = true; const e = E[Math.min(2, Math.round(Math.abs(x) / 0.06))]; if (y + dy > 2.05) put(M, v, [Math.sign(x) * e[0], e[1] - dy, e[2]]); else if (z > 0.06) put(M, v, [x, y, 0.05]); } if (near) F.push(t); }
  // (and the two locks in the middle lie on it)
  for (const t of locks) { const [a, b] = span(M.P, t, 0); if (Math.abs(a + b) / 2 > 0.1) continue; for (const c of t) for (let v = c; v < c + 3; v++) { const [x, y, z] = at(P, v), k = smooth(0.05, 0.17, z); put(M, v, [x, y - 0.05 * k, z - 0.02 * k]); } F.push(...t); }
  // (the top of the scalp down under the lower cap)
  const skin = num(L.skin), hb = P.bones.indexOf('head');
  for (let v = 0, n = P.pos.length / 3; v < n; v++) if (P.pos[v * 3 + 1] + dy > 2.021 && ink(P, v) === skin && P.si[v * 4] === hb) { const [x, y, z] = at(P, v); put(M, v, [x, 2.02 - dy + (y + dy - 2.02) * 0.35, z]); }
  flat(M, F); PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], fringe: F.length };
}
const flat = (M, T) => { const P = open(M); for (const t of T) { const n = norm(cross(sub(at(P, t + 1), at(P, t)), sub(at(P, t + 2), at(P, t)))); for (let v = t; v < t + 3; v++) for (let i = 0; i < 3; i++) P.nrm[v * 3 + i] = n[i]; } };

// ---- the girls' plaits: [height, out, back, half its width] of the four places down one: at the ribbon, where it is fullest, near the end, the tip
const PLAIT4 = [[1.588, 0.161, -0.179, 0.04], [1.38, 0.207, -0.202, 0.057], [1.03, 0.211, -0.206, 0.025], [0.945, 0.206, -0.203, 0.004]];
function plaits(M) {
  const { P, name, L } = M, PLAIT = PLAITS2512() || PLAIT4; let n = 0;
  for (const T of pieces(P, inked(P, num(L.hair)))) {
    if (T.length !== 72) continue;
    const s = Math.sign(span(P, T, 0)[0] + span(P, T, 0)[1]);
    // (the upper piece: ten squares and its two lids; the lower: eight, and its two)
    for (const [from, to, low] of [[0, 40, 0], [40, 72, 1]]) {
      const own = T.slice(from, to), [y0, y1] = span(P, own, 1), was = [0, 1].map((end) => { const l = []; for (const t of own) for (let v = t; v < t + 3; v++) if ((P.pos[v * 3 + 1] > (y0 + y1) / 2) === !end) l.push(at(P, v)); const b = [0, 1, 2].map((i) => l.map((q) => q[i])); return b.map((q) => (Math.min(...q) + Math.max(...q)) / 2); });
      own.forEach((t) => { for (let v = t; v < t + 3; v++) {
        const p = at(P, v), end = p[1] > (y0 + y1) / 2 ? 0 : 1, c = was[end], d = [p[0] - c[0], 0, p[2] - c[2]], r = Math.hypot(d[0], d[2]), ring = PLAIT[low + end], a = r > 0.008 ? [d[0] / r, 0, d[2] / r] : null;
        // (the lower one begins a little inside the upper; its last lid is the tip)
        const h = ring[0] + (low && !end ? 0.004 : 0), w = ring[3] * (low && !end ? 1.02 : 1);
        let q = a ? [s * ring[1] + a[0] * w, h, ring[2] + a[2] * w] : [s * ring[1], h, ring[2]], m = a ? norm([a[0], end || low ? (low && end ? -0.12 : 0) : 0.2, a[2]]) : [0, end ? -1 : 1, 0];
        if (!a && low && end) q = [s * PLAIT[3][1], PLAIT[3][0], PLAIT[3][2]];
        put(M, v, q); const N = open(M).nrm; for (let i = 0; i < 3; i++) N[v * 3 + i] = m[i];
      } });
    }
    n++;
  }
  if (n) PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], plaits: n };
}

// ---- the glasses' arms
const WIRE = 0x2a2a30;
function glasses(M) {
  const { P, name, L } = M, hb = P.bones.indexOf('head'), hair = num(L.hair), S = pieces(P, inked(P, WIRE)); let n = 0;
  for (const T of S) {
    const X = span(P, T, 0), Z = span(P, T, 2); if ((T.length !== 30 && T.length !== 18) || Z[1] - Z[0] < 0.05 || X[0] * X[1] < 0) continue;
    // (its three rings and the middles of its two ends, by how far back they are)
    const G = new Map(), s = Math.sign(X[0]); for (const t of T) for (let v = t; v < t + 3; v++) { const p = at(P, v), k = key(p); if (!G.has(k)) G.set(k, { p, v: [] }); G.get(k).v.push(v); }
    const A = [...G.values()].sort((a, b) => b.p[2] - a.p[2]), gaps = A.slice(1).map((g, i) => [A[i].p[2] - g.p[2], i + 1]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((g) => g[1]).sort((a, b) => a - b);
    const R = [A.slice(0, gaps[0]), A.slice(gaps[0], gaps[1]), A.slice(gaps[1])], c = R.map((l) => [0, 1, 2].map((i) => l.reduce((q, g) => q + g.p[i], 0) / l.length)), o = c.map((q) => [...q]);
    const H = solid(P, headTris(P, hb, [WIRE, hair], L.race === 'esmer', (t) => { const y = [1, 4, 7].map((i) => P.pos[t * 3 + i]); return Math.max(P.pos[t * 3] * s, P.pos[t * 3 + 3] * s, P.pos[t * 3 + 6] * s) > 0.03 && Math.max(...y) > c[2][1] - 0.03 && Math.min(...y) < c[2][1] + 0.03; }));
    // (a man's go back under his hair; a rabbit's and an Esmer's along the head as far as they went)
    c[2][2] = L.race === 'quetch' || !L.race ? -0.088 : c[2][2] - 0.008; c[1][2] = (c[0][2] + c[2][2]) / 2 + 0.012;
    // (out from the head's middle beside the arm's end: how far the head reaches that way; the two straight pieces held a wire's width clear of it, the rim's end moved 4 mm at the most)
    const z = c[2][2], way = (q) => norm([q[0], 0, q[2] - z]), reach = (q, d) => out(H, [0, q[1], z], d), from = [...c[0]];
    for (const i of [1, 2]) { const d = way(c[i]), w = reach(c[i], d); if (w !== undefined) c[i] = [d[0] * (w + 0.0035), c[i][1], z + d[2] * (w + 0.0035)]; }
    for (let pass = 0; pass < 8; pass++) for (const [a, b] of [[0, 1], [1, 2]]) for (let k = 1; k <= 10; k++) {
      const t = k / 10, q = c[a].map((x, i) => x + (c[b][i] - x) * t), d = way(q), w = reach(q, d); if (w === undefined) continue; const need = w + 0.0024 - Math.hypot(q[0], q[2] - z); if (need < 2e-4) continue;
      const m = need / ((1 - t) * (1 - t) + t * t); for (const i of [0, 2]) { c[a][i] += d[i] * m * (1 - t); c[b][i] += d[i] * m * t; }
      const far = Math.hypot(...sub(c[0], from)); if (far > 0.004) c[0] = from.map((x, i) => x + ((c[0][i] - x) * 0.004) / far);
    }
    // (each ring whole to its new middle; the last end's middle point goes on into the head: no open end)
    R.forEach((l, i) => { const end = i === 2 && l.reduce((a, g) => { const e = (q) => Math.hypot(...sub(q.p, o[2])); return e(g) < e(a) ? g : a; });
      for (const g of l) { const q = g === end ? [c[2][0] - s * 0.012, c[2][1] - 0.002, c[2][2] - 0.012] : g.p.map((x, k) => x + c[i][k] - o[i][k]); for (const v of g.v) put(M, v, q); } });
    round(M, T); n++;
  }
  if (n) PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], glasses: n };
}
const headTris = (P, hb, not, whole, ok) => { const T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === hb && P.sw[v * 4] > 0.5 && !not.includes(ink(P, v)) && ok(v)) T.push(v); const deep = (l) => { const [a, b] = span(P, l, 2); return b - a; }; return whole ? pieces(P, T).sort((a, b) => deep(b) - deep(a))[0] : T; };   // (whole: the head's own shape, without the balls of its ears)

// (a triangle that goes with the body, wholly or in part: the shoulders' go half with the arms)
const onBody = (P, t, tb) => { for (let v = t; v < t + 3; v++) for (let k = v * 4; k < v * 4 + 4; k++) if (P.si[k] === tb && P.sw[k] > 0.2) return true; return false; };

// ---- the straps of the bright waistcoats
function straps(M) {
  const { P, name, L } = M, tb = P.bones.indexOf('torso'), c = num(L.vest), trim = num(L.tunicTrim); let n = 0;
  for (const T of pieces(P, inked(P, c))) {
    if (T.length !== 26) continue; const [x0, x1] = span(P, T, 0), [y0, y1] = span(P, T, 1), U = [];
    for (let v = 0, N = P.pos.length / 3; v < N; v += 3) { if (Math.max(P.pos[v * 3 + 1], P.pos[v * 3 + 4], P.pos[v * 3 + 7]) <= y0 - 0.01 || ink(P, v) === c || ink(P, v) === trim || (P.si[v * 4] !== tb && P.si[v * 4 + 4] !== tb && P.si[v * 4 + 8] !== tb)) continue; const X = [0, 3, 6].map((i) => P.pos[v * 3 + i]); if (Math.max(...X) > x0 - 0.01 && Math.min(...X) < x1 + 0.01) U.push(v); }
    // (seven rows before and seven behind, the two topmost joined straight through the shoulder: all fourteen over it now, by the turn round the strap's foot; a little further out up there, beside the collar)
    const G = new Map(), B = solid(P, U), s = Math.sign(x0 + x1), Z = span(P, T, 2), z = (Z[0] + Z[1]) / 2, half = (x0 + x1) / 2;
    for (const t of T) for (let v = t; v < t + 3; v++) { const p = at(P, v), k = key(p); if (!G.has(k)) G.set(k, { p, f: p[2] > z }); }
    for (const f of [true, false]) for (const inner of [true, false]) [...G.values()].filter((g) => g.f === f && (Math.abs(g.p[0]) < Math.abs(half)) === inner).sort((a, b) => a.p[1] - b.p[1]).forEach((g, i) => {
      const a = (f ? i : 13 - i) * (Math.PI / 13), d = [0, Math.sin(a), Math.cos(a)], x = g.p[0] + s * 0.014 * d[1], r = i && out(B, [x, y0, z], d); g.d = d; if (r) g.p = [x, y0 + d[1] * (r + 0.004), z + d[2] * (r + 0.004)];
    });
    const F = T.map((t) => ({ t, g: [t, t + 1, t + 2].map((v) => G.get(key(at(P, v)))) })); clear(F.map((q) => q.g), B, 0.004);
    for (const { t, g } of F) g.forEach((q, i) => put(M, t + i, q.p)); round(M, T); n++;
  }
  if (n) PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], straps: n };
}

// ---- an apron's braces (fit2312.js laid them on the shirt, 6 mm clear of it, each corner with the share in the arm of the cloth under it). The
// shirt's great triangles go up to the shoulder, which goes half with the arm; the brace crosses them halfway, turned by the same share but from
// nearer by. So with an arm turned in the shirt came out over it. Its corners stand out by that share now: 1 mm for each hundredth
const LEVER = 0.1;
function braces(M) {
  const { P, name, L } = M, c = num(L.apron), of = [16, 8, 0].map((b) => ((c >> b) & 255) * 0.9), sh = [P.bones.indexOf('shL'), P.bones.indexOf('shR')], C = P.col, G = new Map(), mine = []; let lo = Infinity, hi = -Infinity;
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) { if (Math.abs(C[v * 3] - of[0]) > 1.7 || Math.abs(C[v * 3 + 1] - of[1]) > 1.7 || Math.abs(C[v * 3 + 2] - of[2]) > 1.7) continue; lo = Math.min(lo, P.pos[v * 3 + 1]); hi = Math.max(hi, P.pos[v * 3 + 1]); for (let k = v; k < v + 3; k++) { let w = 0; for (let i = k * 4; i < k * 4 + 4; i++) if (P.si[i] === sh[0] || P.si[i] === sh[1]) w += P.sw[i]; if (w > 0.002) mine.push([k, w]); } }
  if (!mine.length) return; const mid = (lo + hi) / 2;   // (out: from the middle of the loop they make round the body)
  for (const [v, w] of mine) { const p = at(P, v), k = key(p); let q = G.get(k); if (!q) { const d = norm([0, p[1] - mid, p[2]]), out = w * LEVER; G.set(k, (q = p.map((x, i) => x + d[i] * out))); } put(M, v, q); }
  PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], braces: G.size };
}

// ---- the reed people's strap across the chest: two straight sticks of ten triangles. A child's chest is shorter, and the lower one went into it at
// the crease, but for its last corner, a brown shard on the belly. Its lower end comes out until all of it lies on the tunic (the grown-ups' does)
function sling(M) {
  const { P, name, L } = M, c = num(L.belt), tb = P.bones.indexOf('torso'), T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === tb && [16, 8, 0].every((b, i) => Math.abs(P.col[v * 3 + i] - ((c >> b) & 255) * 0.9) < 1.7)) T.push(v);
  const low = pieces(P, T).filter((t) => t.length === 10).sort((a, b) => span(P, a, 1)[0] - span(P, b, 1)[0])[0]; if (!low) return;
  const [y0, y1] = span(P, low, 1), cloth = solid(P, inked(P, num(L.tunic)).filter((v) => onBody(P, v, tb))), ends = [[0, 0, 0, 0], [0, 0, 0, 0]], foot = [];
  for (const t of low) for (let v = t; v < t + 3; v++) { const p = at(P, v), e = ends[+(p[1] < (y0 + y1) / 2)]; e[3]++; for (let i = 0; i < 3; i++) e[i] += p[i]; if (e === ends[1]) foot.push(v); }
  const [a, b] = ends.map((e) => e.slice(0, 3).map((x) => x / e[3])); let m = 0;
  for (let k = 2; k <= 20; k++) { const t = k / 20, q = a.map((x, i) => x + (b[i] - x) * t), z = far(cloth, q[0], q[1], 0, 0, 0, 1); if (z > 0) m = Math.max(m, (z + 0.003 - q[2]) / t); }
  if (m < 0.01) return; for (const v of foot) { const p = at(P, v); put(M, v, [p[0], p[1], p[2] + m]); } PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], sling: +m.toFixed(4) };
}

// ---- the hooded Wannies: the robe's own collar, a flat ring in the trim's colour, is still there under the hood's cape, 266 mm from the middle, and
// the cape lies closer than that between its corners: white shards behind the ear and at the throat, more of them bent forward. The robe's top lies
// just where the cape's does and came out at the hood's edge. Both go in by a fifth; the cape hides all of them
function cowl(M) {
  const { P, name, L } = M, tb = P.bones.indexOf('torso'), cloth = num(L.tunic), T = []; for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === tb && ink(P, v) !== cloth) T.push(v);
  const ring = pieces(P, T).find((t) => t.length === 40 && (([a, b]) => b - a < 0.1)(span(P, t, 1)) && [0, 2].every((i) => (([a, b]) => a < -0.2 && b > 0.2)(span(P, t, i)))); if (!ring) return;
  const y0 = span(P, ring, 1)[0] - 0.005, robe = inked(P, cloth), done = new Set(); let k = 0;
  for (const t of [...ring, ...robe]) for (let v = t; v < t + 3; v++) { const p = at(P, v); if (p[1] < y0 || done.has(v)) continue; done.add(v); put(M, v, [p[0] * 0.8, p[1], p[2] * 0.8]); k++; } PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], cowl: k };
}

// ---- the collar: a ring of twelve squares, its lower edge inside the shirt all round but in front
function collar(M) {
  const { P, name, L } = M, tb = P.bones.indexOf('torso'), T = pieces(P, inked(P, num(L.tunicTrim))).find((t) => (t.length === 24 || t.length === 28) && P.si[t[0] * 4] === tb && (([a, b]) => b - a > 0.035 && b - a < 0.048)(span(P, t, 1)) && span(P, t, 0)[1] < 0.17); if (!T) return;
  const [y0, y1] = span(P, T, 1), own = new Set(T), G = new Map(), U = [], X = span(P, T, 0)[1] + 0.03;
  const C = P.pos, yl = y0 - 0.06, nb = P.bones.indexOf('neck'), neck = [];
  for (let i = 0, n = C.length; i < n; i += 9) {
    if (!(C[i + 1] > yl || C[i + 4] > yl || C[i + 7] > yl)) continue; const v = i / 3; if (own.has(v)) continue;
    if (P.si[v * 4] === nb && (C[i + 1] > y1 || C[i + 4] > y1 || C[i + 7] > y1) && (C[i + 1] < y1 + 0.03 || C[i + 4] < y1 + 0.03 || C[i + 7] < y1 + 0.03)) neck.push(v);
    if (((C[i] < X && C[i] > -X) || (C[i + 3] < X && C[i + 3] > -X) || (C[i + 6] < X && C[i + 6] > -X)) && onBody(P, v, tb)) U.push(v);
  }
  const cloth = solid(P, U); let f; for (const t of T) for (let v = t; v < t + 3; v++) { const p = at(P, v), k = key(p); if (G.has(k)) continue; const a = P.aoMap?.get(aoKey(p)); if (a !== undefined) f = Math.max(f ?? 0, a); G.set(k, { p, up: p[1] > (y0 + y1) / 2 }); }
  const A = [...G.values()], top = A.filter((g) => g.up), z = (Math.min(...top.map((g) => g.p[2])) + Math.max(...top.map((g) => g.p[2]))) / 2, turn = (p) => Math.atan2(p[0], p[2] - z);
  // (its upper edge up along the neck; the lower one, narrower at the sides and behind, down on the shirt)
  const N = solid(P, neck), over = (x, w) => { const h = out(cloth, [x, y0 - 0.1, w], [0, 1, 0]); return h === undefined ? -1 : y0 - 0.1 + h; }, hem = Math.max(...top.map((g) => over(g.p[0], g.p[2])));
  for (const g of A) { g.a = turn(g.p); g.d = norm([Math.sin(g.a) * (g.up ? 0.1 : 0.5), 1, Math.cos(g.a) * (g.up ? 0.1 : 0.5)]); g.r = g.r0 = Math.hypot(g.p[0], g.p[2] - z); g.to = (r, y) => { g.r = r; g.q = [Math.sin(g.a) * r, y, z + Math.cos(g.a) * r]; }; }
  const Y = Math.max(y1, hem) + 0.007, ring = [...top].sort((a, b) => a.a - b.a), foot = [];
  // (how much the neck leans; its foot as wide as it is up at the edge)
  const ends = [[0, 0, 0], [0, 0, 0]]; for (const t of neck) for (let v = t; v < t + 3; v++) { const e = ends[+(P.pos[v * 3 + 1] > y1 + 0.03)]; e[0]++; e[1] += P.pos[v * 3 + 1]; e[2] += P.pos[v * 3 + 2]; }
  const [ea, eb] = ends.map((e) => [e[1] / e[0], e[2] / e[0]]), lean = ends[0][0] && ends[1][0] ? (eb[1] - ea[1]) / (eb[0] - ea[0]) : 0;
  for (const t of neck) for (let v = t; v < t + 3; v++) { const p = at(P, v); if (p[1] < y1 + 0.03) { p[2] += Math.max(0, Y - p[1]) * lean; foot.push([turn(p), Math.hypot(p[0], p[2] - z)]); } }
  for (const g of top) { const d = [Math.sin(g.a), 0, Math.cos(g.a)]; g.to((out(N, [0, Y, z], d) ?? g.r) + 0.003 + 0.004 * Math.abs(d[2]), Y); }
  // (twelve sides round the ten of the neck: out until none of its edges stands outside the collar)
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], turnB = b.a + (i === ring.length - 1 ? 2 * Math.PI : 0), wide = Math.sin(turnB - a.a);
    for (const [q, w] of foot) for (let e = q, k = 0; k < 2; k++, e = q + 2 * Math.PI) { if (e < a.a || e > turnB) continue; const r = (a.r * b.r * wide) / (a.r * Math.sin(e - a.a) + b.r * Math.sin(turnB - e)), m = (w + 0.003) / r; if (m > 1) for (const g of [a, b]) g.to(g.r * m, Y); } }
  for (const g of A) if (!g.up) { const e = top.reduce((b, c) => (Math.abs(c.a - g.a) < Math.abs(b.a - g.a) ? c : b)), r = Math.max(e.r0 + (g.r0 - e.r0) * (1 - 0.4 * smooth(0.5, 1.2, Math.abs(g.a))), e.r + 0.008); g.to(r, 0); g.q[1] = Math.max(g.p[1], Y - 0.05 + 0.02 * smooth(0.5, 1.2, Math.abs(g.a)), over(g.q[0], g.q[2]) + 0.003); }
  for (const g of A) g.p = g.q;
  const F = T.map((t) => ({ t, g: [t, t + 1, t + 2].map((v) => G.get(key(at(P, v)))) })); clear(F.map((q) => q.g), cloth, 0.003, 4);
  for (const { t, g } of F) g.forEach((q, i) => put(M, t + i, q.p, f)); round(M, T); PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], collar: T.length };
  // (the neck's foot, a hand under the shirt, came out through a slim one's back: up to just under the collar's edge, along its lean)
  for (let v = 0, n = P.pos.length / 3; v < n; v++) if (P.si[v * 4] === nb) { const [x, y, w] = at(P, v), up = y1 - 0.012 - y; if (up > 0) put(M, v, [x, y + up, w + up * lean]); }
}

// ---- the sleeves' tops
// (a plain sleeve: 176 triangles in one colour on the upper arm; armour and pads stay. Many looks wear the same sleeve on the same back: worked out
// once, the corners' new depths and their light by their number in the sleeve. In plain numbers: this runs once for each look, at the start)
const TOPS = new Map();
function tops(M) {
  const P = M.P, p = P.pos, si = P.si, sw = P.sw, col = P.col, n = si.length, l = P.bones.indexOf('shL'), r = P.bones.indexOf('shR'), tb = P.bones.indexOf('torso'), SL = [], SR = [], K = []; let moved = 0;
  // (one way through the model: the two sleeves, and what may be the back: some of it goes with the torso, and it is not all before the middle)
  for (let c = 0, i = 2; c < n; c += 12, i += 9) { const b = si[c]; if (b === l) SL.push(c / 4); else if (b === r) SR.push(c / 4); if ((b === tb || si[c + 1] === tb || si[c + 2] === tb || si[c + 3] === tb) && (p[i] <= 0.03 || p[i + 3] <= 0.03 || p[i + 6] <= 0.03)) K.push(c / 4); }
  for (const S of [SL, SR]) {
    if (S.length !== 176) continue; let top = -Infinity, sum = 0, h = 0; const sh = S === SL ? l : r, c0 = S[0] * 3; let plain = true;
    for (let j = 0; j < 176 && plain; j++) { const t = S[j]; if (col[t * 3] !== col[c0] || col[t * 3 + 1] !== col[c0 + 1] || col[t * 3 + 2] !== col[c0 + 2]) plain = false; for (let v = t; v < t + 3; v++) { const y = p[v * 3 + 1]; h = (h * 31 + p[v * 3] * 7 + y * 3 + p[v * 3 + 2]) % 65521; sum += p[v * 3]; if (y > top && si[v * 4] === sh && sw[v * 4] > 0.99) top = y; } }
    if (!plain) continue; const s = Math.sign(sum);
    // (the back beside it: what goes with the torso by a third or more)
    const T = []; for (const v of K) { const i = v * 3, c = v * 4;
      if ((p[i + 1] < top - 0.25 && p[i + 4] < top - 0.25 && p[i + 7] < top - 0.25) || (p[i] * s < 0.05 && p[i + 3] * s < 0.05 && p[i + 6] * s < 0.05)) continue;
      let w = 0; for (let k = c; k < c + 12; k++) if (si[k] === tb) w += sw[k]; if (w >= 0.9) { T.push(v); for (let k = i; k < i + 9; k++) h = (h * 31 + p[k]) % 65521; } }
    const k = h * s + T.length; let R = TOPS.get(k); if (R === undefined) TOPS.set(k, (R = topOf(P, S, sh, s, top, solid(P, T)))); if (!R) continue;
    const Q = open(M), nrm = Q.nrm; for (let j = 0; j < R.at.length; j++) { const v = S[R.at[j] / 3 | 0] + R.at[j] % 3; put(M, v, [p[v * 3], p[v * 3 + 1], R.z[j]]); }
    for (let j = 0; j < R.lit.length; j++) { const i = S[R.lit[j]] * 3; for (let e = 0; e < 9; e++) nrm[i + e] = R.n[j * 9 + e]; } moved += R.at.length;
  }
  if (moved) PEOPLE4.stats[M.name] = { ...PEOPLE4.stats[M.name], tops: moved };
}
// one sleeve S against the back B: which corners go where (at: the corner's number in the sleeve; z), and the light of the triangles they belong to (lit, n)
function topOf(P, S, sh, s, top, B) {
  const p = P.pos, back = (x, y) => -far(B, x * s, y, 0, 0, 0, -1), to = new Map(), q = new Float64Array(176 * 9), at = [], z = [], lit = [];   // (back: its depth there; past the body Infinity)
  for (let j = 0; j < 176; j++) { const t = S[j] * 3; let on = false; for (let e = 0; e < 9; e++) q[j * 9 + e] = p[t + e];
    for (let e = 0; e < 3; e++) {
      const v = S[j] + e, x = p[t + e * 3] * s, y = p[t + e * 3 + 1], z0 = p[t + e * 3 + 2]; if (z0 >= -0.004 || y <= top - 0.17 || P.si[v * 4] !== sh || P.sw[v * 4] <= 0.99) continue;
      const k = keyAt(P, v); let d = to.get(k);
      if (d === undefined) {
        // (beyond the shoulder's edge: as at the edge, rounded off outward)
        let X = x, b = back(X, y), i = 0; while (b === Infinity && i++ < 40) b = back((X -= 0.005), y); if (b === Infinity) b = back((X = Math.min(x, 0.17)), y - 0.03);
        const m = b === Infinity ? z0 : Math.min(-0.012, b) * (1 - 0.35 * smooth(0, 0.07, x - X)) - 0.007; to.set(k, (d = z0 < m ? Math.fround(z0 + Math.min(0.065, (m - z0) * smooth(top - 0.17, top - 0.05, y))) : null));
      }
      if (d !== null) { at.push(j * 3 + e); z.push(d); q[j * 9 + e * 3 + 2] = d; on = true; }
    }
    if (on) lit.push(j); }
  if (!at.length) return null;
  // (lit as one round surface: at each place the mean of its faces)
  const N = new Map(), kq = (i) => (Math.round(q[i] * 1e4) + 65536) * 68719476736 + (Math.round(q[i + 1] * 1e4) + 65536) * 262144 + Math.round(q[i + 2] * 1e4) + 65536, n = new Float64Array(lit.length * 9);
  for (let i = 0; i < 1584; i += 9) { const ax = q[i + 3] - q[i], ay = q[i + 4] - q[i + 1], az = q[i + 5] - q[i + 2], bx = q[i + 6] - q[i], by = q[i + 7] - q[i + 1], bz = q[i + 8] - q[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, w = ax * by - ay * bx; for (let e = i; e < i + 9; e += 3) { const k = kq(e), g = N.get(k); if (g) { g[0] += x; g[1] += y; g[2] += w; } else N.set(k, [x, y, w]); } }
  lit.forEach((j, i) => { for (let e = 0; e < 3; e++) { const g = N.get(kq(j * 9 + e * 3)), len = Math.hypot(g[0], g[1], g[2]) || 1; for (let c = 0; c < 3; c++) n[i * 9 + e * 3 + c] = g[c] / len; } });
  return { at, z, lit, n };
}

// ---- a slit of skin above the ear, where an edge of the head comes 1 to 3 mm through the hair: the hair out over it. Only in a triangle whose
// three corners all stand clear of the head and that the head comes through no further (by the ear and behind it to 12 mm: on the right it is
// 7.5): its hairline, where the hair goes into the head, stays
// (the brows and the shell, the last 108 on the head; only its upper part and the head's there; one head and one shell for all of them: worked out once, by the corners' numbers)
const SLITS = new Map();
function slits(M) {
  const { P, L } = M, p = P.pos, hb = P.bones.indexOf('head'), own = inked(P, num(L.hair)).filter((v) => P.si[v * 4] === hb), hair = L.hairStyle === 'pigtails' ? pieces(P, own).find((t) => t.length === 108) || [] : own.slice(-108); if (hair.length < 108) return;
  const [y0, y1] = span(P, hair, 1);
  const [z0, z1] = span(P, hair, 2), z = (z0 + z1) / 2, high = y0 + (y1 - y0) * 0.36, skin = num(L.skin), H = [];
  for (let v = 0, i = 0, n = p.length / 3; v < n; v += 3, i += 9) if (P.si[v * 4] === hb && (p[i + 1] > high || p[i + 4] > high || p[i + 7] > high) && (Math.abs(p[i]) > 0.06 || Math.abs(p[i + 3]) > 0.06) && ink(P, v) === skin) H.push(v);
  let h = H.length; for (const T of [hair, H]) for (const v of T) h = (h * 31 + Math.round(p[v * 3] * 1e4) + 7 * Math.round(p[v * 3 + 1] * 1e4) + 3 * Math.round((p[v * 3 + 2] - z) * 1e4)) % 1000003;
  let R = SLITS.get(h);
  if (!R) {
    const skull = solid(P, H), way = (q) => norm([q[0], 0, q[2] - z]), over = (q) => { const d = way(q); return far(skull, q[0], q[1], q[2], d[0], d[1], d[2]); }, clearOf = new Map();
    const T = hair.filter((t) => {
      const q = [t, t + 1, t + 2].map((v) => at(P, v)); if (q.some((a) => a[1] < high || Math.abs(a[0]) < 0.05) || !q.every((a) => { const k = key(a); if (!clearOf.has(k)) clearOf.set(k, over(a) < -0.003); return clearOf.get(k); })) return false;
      let most = -1; for (let g = 3; g < 13; g++) { const w = GRID[g]; most = Math.max(most, over([0, 1, 2].map((i) => q[0][i] * w[0] + q[1][i] * w[1] + q[2][i] * w[2]))); } return most > -5e-4 && most < ((q[0][2] + q[1][2] + q[2][2]) / 3 - z < 0.02 ? 0.012 : 0.003);
    });
    R = []; if (T.length) off2(M, T, skull, 0.003, way, hair, (v, q) => R.push([hair.indexOf(v - (v % 3)) * 3 + (v % 3), q[0], q[1], q[2] - z]), true); SLITS.set(h, R);
  }
  for (const [c, x, y, d] of R) put(M, hair[(c / 3) | 0] + (c % 3), [x, y, d + z]);
  if (R.length) PEOPLE4.stats[M.name] = { ...PEOPLE4.stats[M.name], slits: R.length };
}

// ---- the canal people's leather waistcoat over an undershirt. The shirt's flat shoulder straps lay at its very surface and stood out of it in points:
// under it now. And the waistcoat went in and out of the shirt on the shoulders, its edge in teeth: clear of it
function undershirt(M) {
  const { P, L } = M, tb = P.bones.indexOf('torso'), of = (c) => pieces(P, inked(P, num(c)).filter((v) => onBody(P, v, tb))).sort((a, b) => b.length - a.length), T = of(L.tunic), vest = of(L.vest)[0]; if (!vest || !T[0]) return;
  const [y0, y1] = span(P, T[0], 1), [z0, z1] = span(P, T[0], 2), s = (y1 - y0) / 0.437, z = (z0 + z1) / 2, up = (l, y) => l.filter((t) => Math.max(P.pos[t * 3 + 1], P.pos[t * 3 + 4], P.pos[t * 3 + 7]) > y), S = solid(P, up(T[0], y1 - 0.16 * s)); let n = 0;
  for (const t of T) if (t.length === 32) { const down = 0.02 * s + Math.max(0, span(P, t, 1)[1] - y1); for (const c of t) for (let v = c; v < c + 3; v++) { const p = at(P, v); put(M, v, [p[0], p[1] - down, z + (p[2] - z) * 0.8]); n++; } }
  // (its front edge, which turned in to the neck in a point at the last: on up to the shoulder)
  const top = span(P, vest, 1)[1], front = vest.flatMap((c) => [c, c + 1, c + 2]).filter((v) => P.pos[v * 3 + 1] > top - 0.002 && P.pos[v * 3 + 2] > z + 0.012 * s), X = [...new Set(front.map((v) => Math.abs(P.pos[v * 3])))].sort((a, b) => a - b), at2 = front.find((v) => Math.abs(P.pos[v * 3]) === X.at(-1));
  if (X.length > 1) for (const v of front) { const p = at(P, v), k = 0.65; if (Math.abs(p[0]) < X[0] + 1e-3) { put(M, v, [Math.sign(p[0]) * (Math.abs(p[0]) * (1 - k) + X.at(-1) * k), p[1], p[2] * (1 - k) + P.pos[at2 * 3 + 2] * k]); n++; } }
  n += off2(M, up(vest, top - 0.03 * s), S, 0.004, (p) => norm([p[0] * 0.6, Math.max(0, p[1] - y1 + 0.1 * s), p[2] - z]), vest);
  if (n) PEOPLE4.stats[M.name] = { ...PEOPLE4.stats[M.name], shirt: n };
}

// ---- the caps, hats and hair of the canal people: [triangles of a shell, how sharp an edge stays one]
const SHELL = { 176: 80, 112: 45, 80: 60 };
function caps(M) {
  const { P, name, L } = M, hb = P.bones.indexOf('head'), skin = num(L.skin), inks = [L.cap, L.sou, L.hair].map(num).filter((c) => c >= 0); let skull, joined = 0, over = 0;
  for (const c of new Set(inks)) for (const t of pieces(P, inked(P, c).filter((v) => P.si[v * 4] === hb))) {
    if (!SHELL[t.length]) continue;
    // (its places; the slot's two sides by the edges only one triangle has)
    const G = new Map(), g = (v) => { const p = at(P, v), k = key(p); let q = G.get(k); if (!q) G.set(k, (q = { p, was: p, k: G.size })); return q; }, F = t.map((v) => ({ t: v, g: [g(v), g(v + 1), g(v + 2)] })), E = new Map();
    for (const f of F) for (let i = 0; i < 3; i++) { const a = f.g[i], b = f.g[(i + 1) % 3], k = a.k < b.k ? a.k * 512 + b.k : b.k * 512 + a.k; E.set(k, E.has(k) ? null : [a, b]); }
    const X = span(P, t, 0)[1], slot = new Set(); for (const e of E.values()) if (e && Math.abs(e[0].p[1] - e[1].p[1]) > 0.004 && e.every((q) => Math.abs(q.p[0]) < X * 0.3)) for (const q of e) slot.add(q);
    if (slot.size && t.length > 80) {   // (the short hair under a cap has its slot under the cap's edge)
      // (row by row: the column beside the slot to the middle, the next one a little after it; both on the curve the four of them lay on)
      const next = new Map(), dy = (a, b) => (b ? Math.abs(a.p[1] - b.p[1]) : Infinity); for (const f of F) for (const a of f.g) if (slot.has(a) && Math.abs(a.p[0]) > 1e-4) for (const b of f.g) if (!slot.has(b) && a.p[0] * b.p[0] > 0 && dy(a, b) < dy(a, next.get(a))) next.set(a, b);
      for (const [a, b] of next) { const [x, y, z] = a.was, [u, v, w] = b.was, d = u * u - x * x, ky = (y - v) / d, kz = (z - w) / d, on = (q) => [q, y + ky * (x * x - q * q), z + kz * (x * x - q * q)]; a.p = on(0); b.p = on(u * 0.76); joined++; }
    }
    // (where the head comes through, out over it; not the lid's middle, which lies in the head under a cap; a cap or a hat stands well off it but where it was moved)
    skull ??= solid(P, inked(P, skin).filter((v) => P.si[v * 4] === hb)); const [y0, y1] = span(P, t, 1), z = (span(P, t, 2)[0] + span(P, t, 2)[1]) / 2, sides = F.filter((f) => !f.g.some((q) => Math.abs(q.was[0]) < 1e-4) && (c === num(L.hair) || f.g.some((q) => q.p !== q.was))).map((f) => f.g);
    for (const q of G.values()) { q.d = norm([q.p[0], Math.max(0, q.p[1] - (y0 + y1) / 2), q.p[2] - z]); q.from = q.p; }
    clear(sides, skull, 0, 1); const through = [...G.values()].some((q) => q.p !== q.from); if (through) clear(sides, skull, 0.0025); for (const q of G.values()) if (q.p !== q.from) over++;
    if (![...G.values()].some((q) => q.p !== q.was)) continue;
    open(M); const old = M.P.nrm.slice(), idle = F.filter((f) => f.g.every((q) => q.p === q.was));
    for (const f of F) f.g.forEach((q, i) => { if (q.p !== q.was) put(M, f.t + i, q.p); });
    corners(M.P, t.map((v) => v / 3), c === num(L.hair) ? 60 : SHELL[t.length]); for (const f of idle) for (let i = f.t * 3; i < f.t * 3 + 9; i++) M.P.nrm[i] = old[i];
  }
  // (the bands, rings of twenty squares: a corner of the hair that stood through one goes under it, and the band over whatever still comes through between)
  const C = M.P, all = []; for (let v = 0, n = C.pos.length / 3; v < n; v += 3) if (C.si[v * 4] === hb) all.push(v);
  const hair = all.filter((v) => ink(C, v) === num(L.hair)), rings = pieces(C, all.filter((v) => !inks.includes(ink(C, v)) && ink(C, v) !== skin)).filter((t) => t.length === 40 && span(C, t, 0)[1] > 0.1); let clad = 0;
  for (const t of rings) {
    const S = solid(C, t), [z0, z1] = span(C, t, 2), [y0, y1] = span(C, t, 1), z = (z0 + z1) / 2, way = (p) => norm([p[0], 0, p[2] - z]), to = new Map();
    for (const c of hair) for (let v = c; v < c + 3; v++) { const y = M.P.pos[v * 3 + 1]; if (y < y0 || y > y1) continue; const p = at(M.P, v), k = key(p); if (!to.has(k)) { const d = way(p), w = out(S, [0, y, z], d), o = Math.hypot(p[0], p[2] - z) - w; to.set(k, o > -0.0015 && o < 0.012 ? [d[0] * (w - 0.0015), y, z + d[2] * (w - 0.0015)] : null); } const q = to.get(k); if (q) put(M, v, q); }
    for (const q of to.values()) if (q) clad++; clad += off2(M, t, solid(M.P, hair), 0.0015, way);
  }
  // (the ears of a head under a straw hat: down until they are under the brim, and a little more, for they move)
  if (L.sou) { const brim = solid(C, pieces(C, all.filter((v) => !inks.slice(1).includes(ink(C, v)) || ink(C, v) === num(L.sou))).filter((t) => t.length === 48 && span(C, t, 0)[1] > 0.2).flat()); for (const s of ['L', 'R']) { const b = P.bones.indexOf('ear' + s), T = []; for (let v = 0, n = C.pos.length / 3; v < n; v += 3) if (C.si[v * 4] === b) T.push(v); clad += off2(M, T, brim, 0.006, () => [0, -1, 0]); } }
  if (joined || over || clad) PEOPLE4.stats[name] = { ...PEOPLE4.stats[name], caps: joined, over, clad };
}
// the triangles T held `gap` clear of the surface S, each place along way(p), where S comes through them; how many places moved
function off2(M, T, S, gap, way, all = T, lay = (v, p) => put(M, v, p), sure = false) {   // (all: the whole piece, whose other corners at those places go along; sure: T is known to need it)
  const P = M.P, to = [], G = new Map(), g = (v) => { const p = at(P, v), k = key(p); let q = G.get(k); if (!q) G.set(k, (q = { p, was: p, d: way(p) })); return q; }, F = T.map((t) => ({ t, g: [g(t), g(t + 1), g(t + 2)] })), moved = () => [...G.values()].filter((q) => q.p !== q.was).length;
  clear(F.map((f) => f.g), S, 0, 1); if (!sure && !moved()) return 0; clear(F.map((f) => f.g), S, gap);
  for (const t of all) for (let v = t; v < t + 3; v++) { const q = G.get(keyAt(P, v)); if (q && q.p !== q.was) to.push([v, q.p]); } for (const [v, p] of to) lay(v, p); return moved();
}
