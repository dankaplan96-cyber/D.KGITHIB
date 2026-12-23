// CHARROUND-2312, what sinks into the thing it lies on (belts, aprons, pockets, glasses) and the light on the eyes (registry
// row 453; the owner, 23.12: numbers 5, 7, 9 and 1 of the round's list). Steps on the models as loaded (characters.js
// round2312), in the same geometry and material, as sleeve2312.js and caps2312.js: no triangle, bone, material or draw added,
// no file in assets/poly changed.
//   ?charround2312=old-belts    the belts as loaded         (old: every step of the round off)
import { S2312, sub, cross, norm, at, key, aoKey } from './sleeve2312.js';

const off = (part) => new RegExp(`(^|,)old(-${part})?(,|$)`).test(S2312.q);
export const FIT2312 = { belts: !off('belts'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__fit2312 = FIT2312;

const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);                         // (the approved pair: as they are)
const OVER = new Set(['docker2', 'docker1_b', 'docker3', 'canalW1', 'canalKid2']);   // (a waistcoat or an apron hangs over these belts: so they were drawn)
const GAP = 0.007;                                                                // (m the belt is clear of the cloth)
const CLEAR = 0.004;                                                              // (m that is clear enough already)
const num = (h) => (typeof h === 'string' && h[0] === '#' ? parseInt(h.slice(1), 16) : -1);
const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2];

// One model as loaded and its look (LOOKS). Returns a new model, the file's arrays untouched, or the same one.
export function fit2312(P0, name, L, on = FIT2312) {
  if (!P0?.si || !L || PAIR.has(name)) return P0;
  const t0 = performance.now(), M = { P0, P: null, mine: () => (M.P ||= { ...P0, pos: Array.from(P0.pos), nrm: Array.from(P0.nrm), col: Array.from(P0.col), si: Array.from(P0.si), sw: Array.from(P0.sw), aoMap: P0.aoMap && new Map(P0.aoMap) }) };
  if (on.belts && !OVER.has(name)) belt(M, name, L);
  FIT2312.ms += performance.now() - t0;
  return M.P || P0;
}

// ---- what lies round the trunk at some heights: the triangles of the hips, the torso and the skirt between y0 and y1
function trunk(P) {
  if (P._trunk2312) return P._trunk2312;
  const ok = P.bones.map((b) => /^(body|hips|torso|skirt|chest|spine|hipL|hipR)/.test(b)), out = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) {
    let b = 0; for (let k = 1; k < 4; k++) if (P.sw[v * 4 + k] > P.sw[v * 4 + b]) b = k;
    if (ok[P.si[v * 4 + b]]) out.push(v);
  }
  Object.defineProperty(P, '_trunk2312', { value: out, enumerable: false });
  return out;
}
const lo = (P, v, i) => Math.min(P.pos[v * 3 + i], P.pos[v * 3 + 3 + i], P.pos[v * 3 + 6 + i]), hi = (P, v, i) => Math.max(P.pos[v * 3 + i], P.pos[v * 3 + 3 + i], P.pos[v * 3 + 6 + i]);
const lohi = (P, v, i) => { const a = P.pos[v * 3 + i], b = P.pos[v * 3 + 3 + i], c = P.pos[v * 3 + 6 + i]; return [Math.min(a, b, c), Math.max(a, b, c)]; };
// triangles joined where they share a place: whole pieces, each with its box
function pieces(P, T) {
  const par = T.map((_, i) => i), f = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; }, K = new Map();
  T.forEach((v, i) => { for (let k = 0; k < 3; k++) { const q = key(at(P, v + k)), o = K.get(q); if (o === undefined) K.set(q, i); else par[f(i)] = f(o); } });
  const G = new Map(); T.forEach((v, i) => { const r = f(i); if (!G.has(r)) G.set(r, []); G.get(r).push(v); });
  return [...G.values()].map((t) => {
    const [x, y, z] = [0, 1, 2].map((i) => t.reduce((s, v) => { const q = lohi(P, v, i); return [Math.min(s[0], q[0]), Math.max(s[1], q[1])]; }, [Infinity, -Infinity]));
    return { t, x, y, z };
  });
}
// the waist: the mean height of what hangs on the hips and the torso both (none on a body whose two parts meet in a seam:
// there the seam, where the hips' cloth ends)
function waistOf(P) {
  const h = P.bones.indexOf('hips'), t = P.bones.indexOf('torso'); let s = 0, w = 0;
  for (const f of trunk(P)) for (let v = f; v < f + 3; v++) {
    let a = 0, b = 0;
    for (let k = 0; k < 4; k++) { if (P.si[v * 4 + k] === h) a += P.sw[v * 4 + k]; if (P.si[v * 4 + k] === t) b += P.sw[v * 4 + k]; }
    const m = Math.min(a, b); if (m > 0.2) { s += m * P.pos[v * 3 + 1]; w += m; }
  }
  if (w) return s / w;
  let y = -Infinity;
  for (const f of trunk(P)) if (P.si[f * 4] === h && P.sw[f * 4] > 0.9) y = Math.max(y, hi(P, f, 1));
  return y;
}
// the belt: the flat ring in its colour nearest the waist (a hem and a collar have the colour too: 16 cm off, or more)
function beltOf(P, color) {
  const T = trunk(P).filter((v) => ink(P, v) === color && hi(P, v, 1) - lo(P, v, 1) < 0.16);
  const out = pieces(P, T).filter((B) => B.t.length >= 20 && B.y[1] - B.y[0] < 0.16 && B.x[0] < -0.05 && B.x[1] > 0.05 && B.z[1] - B.z[0] > 0.1 && B.y[0] > 0.3);
  if (!out.length) return out;
  const w = waistOf(P), d = (B) => Math.abs((B.y[0] + B.y[1]) / 2 - w);
  return out.filter((B) => d(B) < 0.16).sort((A, B) => d(A) - d(B)).slice(0, 1);
}
// the cloth's outside at a height and an angle round (0, zc): how far out, and the weights there (the triangle's own, blended)
function clothAt(P, T, zc) {
  const X = P.pos, c = new Float64Array(6), e = new Int32Array(4);
  return (y, a, most = Infinity) => {
    const sa = Math.sin(a), ca = Math.cos(a); let best = 0, S = 0, K0 = 0, K1 = 0, I0 = 0, J0 = 0, I1 = 0, J1 = 0;
    for (const v of T) {
      // (the triangle's cut at this height, a line from p to q; where the ray at this angle crosses it)
      let n = 0;
      for (let k = 0; k < 3 && n < 2; k++) {
        const i = v + k, j = v + ((k + 1) % 3), yi = X[i * 3 + 1], yj = X[j * 3 + 1];
        if (yi === yj || (yi - y) * (yj - y) > 0) continue;
        const t = (y - yi) / (yj - yi);
        c[n * 3] = X[i * 3] + (X[j * 3] - X[i * 3]) * t; c[n * 3 + 1] = X[i * 3 + 2] + (X[j * 3 + 2] - X[i * 3 + 2]) * t - zc; c[n * 3 + 2] = t;
        e[n * 2] = i; e[n * 2 + 1] = j; n++;
      }
      if (n < 2) continue;
      const dx = c[3] - c[0], dz = c[4] - c[1], det = sa * dz - ca * dx; if (Math.abs(det) < 1e-9) continue;
      const r = (c[0] * dz - c[1] * dx) / det, s = (c[0] * ca - c[1] * sa) / det;
      if (r <= best || r > most || s < -1e-6 || s > 1 + 1e-6) continue;
      best = r; S = Math.min(1, Math.max(0, s)); K0 = c[2]; K1 = c[5]; I0 = e[0]; J0 = e[1]; I1 = e[2]; J1 = e[3];
    }
    return best ? { r: best, w: [[I0, (1 - S) * (1 - K0)], [J0, (1 - S) * K0], [I1, S * (1 - K1)], [J1, S * K1]] } : null;
  };
}
// the four strongest bones of a blend of vertices, summing to 1
function blend(P, w) {
  const m = new Map();
  for (const [v, k] of w) for (let i = 0; i < 4; i++) { const x = P.sw[v * 4 + i] * k; if (x > 0) m.set(P.si[v * 4 + i], (m.get(P.si[v * 4 + i]) || 0) + x); }
  const l = [...m].sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((t, [, x]) => t + x, 0) || 1;
  while (l.length < 4) l.push([0, 0]);
  return l.map(([b, x]) => [b, x / s]);
}
function move(M, v, q, w) {
  const P = M.mine(), p0 = at(P, v), f = P.aoMap?.get(aoKey(p0)), p = q.map(Math.fround);
  for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = p[i];
  if (f !== undefined) P.aoMap.set(aoKey(p), f);   // (its baked occlusion along with it)
  if (w) for (let i = 0; i < 4; i++) { P.si[v * 4 + i] = w[i][0]; P.sw[v * 4 + i] = w[i][1]; }
}

// ---- The belts. cast_poly.py lays a belt 3-4 mm off the tunic's waist with weights of its own (its top edge 84 % the torso's),
// where the cloth right under that edge goes 53 % with the torso: every turn of the torso against the hips drew the cloth
// out through the belt in teeth, and a belly or a corner stood through it at rest. The belt now takes the weights of the very
// spot of cloth it lies on, a few millimetres clear of it; a buckle or a pouch on it goes along.
function belt(M, name, L) {
  const P = M.P0, color = num(L.belt); if (color < 0) return;
  for (const B of beltOf(P, color)) {
    const mine = new Set(B.t), zc = (B.z[0] + B.z[1]) / 2, near = trunk(P).filter((v) => hi(P, v, 1) > B.y[0] - 0.06 && lo(P, v, 1) < B.y[1] + 0.06 && !mine.has(v));
    // the cloth under it: the colours that go all round there (an apron, a placket, a buckle do not)
    const round = new Map();
    for (const v of near) { const c = ink(P, v); let s = round.get(c); if (!s) round.set(c, (s = new Set())); for (let k = 0; k < 3; k++) s.add(Math.floor(((Math.atan2(P.pos[(v + k) * 3], P.pos[(v + k) * 3 + 2] - zc) + Math.PI) / (2 * Math.PI)) * 11.999)); }
    const under = near.filter((v) => round.get(ink(P, v)).size >= 9), cloth = clothAt(P, under, zc), seen = new Map(), push = [];
    if (!under.length) continue;
    const lay = (p, gap, lift) => {
      const a = Math.atan2(p[0], p[2] - zc), r = Math.hypot(p[0], p[2] - zc);
      const c = cloth(lift == null ? p[1] : (B.y[0] + B.y[1]) / 2, a, r + 0.045); if (!c) return null;   // (a buckle is stiff: all of it goes with the belt's middle)
      const r1 = lift == null ? Math.max(r, c.r + gap) : r + lift;
      return { q: [Math.sin(a) * r1, p[1], zc + Math.cos(a) * r1], w: blend(P, c.w), a, d: r1 - r, r };
    };
    for (const t of B.t) for (let v = t; v < t + 3; v++) { const p = at(P, v), k = key(p); if (seen.has(k)) continue; const s = lay(p, GAP); seen.set(k, s); if (s) push.push(s); }
    // (an Esmer's band and a Grobo's belt stand 4 mm clear all round on their outside, and nothing bites them: as they are)
    if (!B.t.some((t) => [t, t + 1, t + 2].some((v) => { const s = seen.get(key(at(P, v))); return s && s.d > GAP - CLEAR && P.nrm[v * 3] * Math.sin(s.a) + P.nrm[v * 3 + 2] * Math.cos(s.a) > 0.35; }))) continue;
    for (const t of B.t) for (let v = t; v < t + 3; v++) { const s = seen.get(key(at(P, v))); if (s) move(M, v, s.q, s.w); }
    // what sits on it (a buckle, a loop): whole pieces of another colour, at its height, within 5 cm of its face: along with it
    const loose = near.filter((v) => !(round.get(ink(P, v)).size >= 9)), flat = (v) => lo(P, v, 1) > B.y[0] - 0.05 && hi(P, v, 1) < B.y[1] + 0.05, past = loose.filter((v) => !flat(v));
    // (a bag, a strap, a tool in it goes on past the belt: not one of these)
    const goesOn = (s) => past.some((v) => ink(P, v) === ink(P, s.t[0]) && [s.x, s.y, s.z].every((b, i) => hi(P, v, i) > b[0] - 0.003 && lo(P, v, i) < b[1] + 0.003));
    const small = pieces(P, loose.filter(flat)).filter((s) => s.y[1] > B.y[0] && s.y[0] < B.y[1] && !goesOn(s));
    const lift = (a) => { let d = 0, n = 0; for (const s of push) { const e = Math.abs(Math.atan2(Math.sin(s.a - a), Math.cos(s.a - a))); if (e < 0.5) { const w = 1 - e / 0.5; d += s.d * w; n += w; } } return n ? d / n : 0; };
    for (const l of small) for (const t of l.t) for (let v = t; v < t + 3; v++) {
      const p = at(P, v), a = Math.atan2(p[0], p[2] - zc), s = lay(p, 0, lift(a)); if (s) move(M, v, s.q, s.w);
    }
    FIT2312.stats[name] = { belt: seen.size, out: +Math.max(0, ...push.map((s) => s.d)).toFixed(4) };
  }
}
