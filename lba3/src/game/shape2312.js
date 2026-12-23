// CHARROUND-2312, shapes the owner chose from trial pictures (registry row 453; 23.12: "as you recommend"). On by default;
// `?charround2312=old` or `=old-hair`: the models as loaded. Steps on a model as loaded (characters.js round2312), as
// sleeve2312.js: the same triangles laid anew in the same skinned geometry, vertex colours and material; no bone, material,
// draw or byte added, no file in assets/poly changed. Twinsen's and Zoé's models are never taken.
//
// The hair (trial 2, B: "short with a fringe"). cast_poly.py gives everyone of the `tuft` style four cones standing on the crown
// (40 triangles each): a cartoon's shock of hair on a farmer, a clerk and a diver alike, and through Osk's helmet. The cones lie
// down forward now, as locks of short hair, and the cap of hair under them comes down to the hairline over the forehead.
import { S2312, sub, cross, norm, dot, at, key } from './sleeve2312.js';
const off = (part) => new RegExp(`(^|,)old(-${part})?(,|$)`).test(S2312.q);
export const SHAPE2312 = { hair: !off('hair'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__shape2312 = SHAPE2312;
const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);

export function shape2312(P0, name, L, on = SHAPE2312) {
  if (!L || !P0?.si || PAIR.has(name)) return P0;
  const t0 = performance.now();
  let P = P0;
  if (on.hair && L.hairStyle === 'tuft') P = hair(P, name, L);
  if (P !== P0) SHAPE2312.ms += performance.now() - t0;
  return P;
}

const num = (h) => parseInt(h.slice(1), 16), ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];
const put = (P, v, q) => { for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = Math.fround(q[i]); };
// the first corners of the triangles T, by the piece they belong to (triangles that share a place)
function pieces(P, T) {
  const up = T.map((_, i) => i), root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, seen = new Map();
  T.forEach((t, i) => { for (let v = t; v < t + 3; v++) { const k = key(at(P, v)); if (seen.has(k)) up[root(i)] = root(seen.get(k)); else seen.set(k, i); } });
  const G = new Map();
  T.forEach((t, i) => { const r = root(i); if (!G.has(r)) G.set(r, []); G.get(r).push(t); });
  return [...G.values()].map((t) => {
    const v = t.flatMap((c) => [c, c + 1, c + 2]), span = (i) => { let a = Infinity, b = -Infinity; for (const q of v) { a = Math.min(a, P.pos[q * 3 + i]); b = Math.max(b, P.pos[q * 3 + i]); } return [a, b]; };
    return { t, v, x: span(0), y: span(1), z: span(2) };
  });
}
const faceN = (P, t) => cross(sub(at(P, t + 1), at(P, t)), sub(at(P, t + 2), at(P, t)));

// ---- the hair
const LOCK = { wide: 1.5, thick: 0.55, bend: 0.022 }, SCALP = 0.09;
function hair(P0, name, L) {
  const color = num(L.hair), T = [];
  let covered = false;   // (a hat or a helmet: something else over the crown's middle)
  for (let v = 0, n = P0.pos.length / 3; v < n; v += 3) {
    if (ink(P0, v) === color) T.push(v);
    else for (let c = v; c < v + 3; c++) if (P0.pos[c * 3 + 1] > 2.15 && Math.abs(P0.pos[c * 3]) < 0.1) covered = true;
  }
  const S = pieces(P0, T), locks = S.filter((s) => s.t.length === 40 && s.y[0] > 2), cap = S.find((s) => s.t.length === 108);
  if (!locks.length) return P0;
  const P = { ...P0, pos: Array.from(P0.pos), nrm: Array.from(P0.nrm) };
  for (const s of locks) {
    // (under a hat: small and flat on the crown, inside it)
    if (L.hat || covered) { for (const v of s.v) { const p = at(P0, v); put(P, v, [p[0] * 0.6, 2.03 + (p[1] - 2.01) * 0.15, p[2] * 0.6 - 0.02]); } continue; }
    const tip = at(P0, s.v.reduce((a, v) => (P0.pos[v * 3 + 1] > P0.pos[a * 3 + 1] ? v : a), s.v[0])), low = s.v.filter((v) => P0.pos[v * 3 + 1] < s.y[0] + 0.03);
    const foot = [0, 1, 2].map((i) => low.reduce((a, v) => a + P0.pos[v * 3 + i], 0) / low.length), axis = sub(tip, foot), l2 = dot(axis, axis);
    const mid = (s.x[0] + s.x[1]) / 2, front = s.z[1] > 0, side = !front && Math.abs(mid) > 0.03;
    // (from where on the crown, and which way it lies: the front one and the middle one over the forehead, the two at the sides down beside it)
    const from = [front ? -0.055 : side ? mid * 1.35 : 0.05, side ? 2.07 : 2.085, 0.045], way = side ? [mid * 0.55, -0.085, 0.075] : [front ? -0.02 : 0.03, -0.035, 0.125];
    let up = norm([0, -way[2], way[1]]); if (up[1] < 0) up = up.map((q) => -q);
    for (const v of new Set(s.v)) {
      const r = sub(at(P0, v), foot), t = Math.max(-0.1, Math.min(1, dot(r, axis) / l2)), o = r.map((q, i) => q - axis[i] * t);
      const lift = o[2] * LOCK.thick + Math.sin(Math.max(0, t) * Math.PI) * LOCK.bend;
      put(P, v, [from[0] + way[0] * t + o[0] * LOCK.wide, from[1] + way[1] * t + up[1] * lift, from[2] + way[2] * t + up[2] * lift]);
    }
  }
  // (the cap's front edge: 8 cm forward and a little in, to the hairline)
  if (cap) for (const v of cap.v) {
    const [x, y, z] = at(P0, v); if (z < -0.02 || y < 1.98) continue;
    const u = Math.min(1, (z + 0.02) / 0.083); put(P, v, [x * (1 - 0.06 * u), y - 0.012 * u, z + 0.085 * u]);
  }
  // (the top of the scalp in under the cap: its corner at the temple came through the new edge)
  if (cap && !covered && !L.hat) for (let v = 0, n = P0.pos.length / 3; v < n; v += 3) {
    if (ink(P0, v) === color || Math.max(P0.pos[v * 3 + 1], P0.pos[v * 3 + 4], P0.pos[v * 3 + 7]) < 2.02 || P0.eyes?.some((e) => Math.hypot(...sub(at(P0, v), e.pivot)) < 0.05)) continue;
    for (let c = v; c < v + 3; c++) { const [x, y, z] = at(P0, c), k = 1 - SCALP * Math.min(1, Math.max(0, (y - 2.0) / 0.029)); if (k < 1) put(P, c, [x * k, y - (1 - k) * 0.15, (z + 0.02) * k - 0.02]); }
  }
  for (const s of cap ? [...locks, cap] : locks) for (const t of s.t) { const n = norm(faceN(P, t)); for (let v = t; v < t + 3; v++) for (let i = 0; i < 3; i++) P.nrm[v * 3 + i] = n[i]; }
  SHAPE2312.stats[name] = { ...SHAPE2312.stats[name], hair: covered || L.hat ? 'under a hat' : 'short', locks: locks.length, cap: !!cap };
  return P;
}
