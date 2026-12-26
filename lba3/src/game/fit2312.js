// CHARROUND-2312, what sinks into the thing it lies on (belts, aprons, pockets, glasses) and the light on the eyes (registry
// row 453; the owner, 23.12: numbers 5, 7, 9 and 1 of the round's list). Steps on the models as loaded (characters.js
// round2312), in the same geometry and material, as sleeve2312.js and caps2312.js: no triangle, bone, material or draw added,
// no file in assets/poly changed.
//   ?charround2312=old-belts    the belts as loaded         (old: every step of the round off)
//   ?charround2312=old-aprons   the aprons as loaded
//   ?charround2312=old-glasses  the glasses as loaded
//   ?charround2312=old-pockets  the skirts' pockets as loaded
//   ?charround2312=old-eyes     the eyes in the old light
//   ?charround2312=old-seams    the robes' side seams as loaded
import { BufferAttribute } from 'three';
import { S2312, sub, cross, norm, at, key, keyAt, aoKey } from './sleeve2312.js';
import { PEOPLE4 } from './people2412.js';

const off = (part) => new RegExp(`(^|,)old(-${part})?(,|$)`).test(S2312.q);
export const FIT2312 = { belts: !off('belts'), aprons: !off('aprons'), glasses: !off('glasses'), pockets: !off('pockets'), eyes: !off('eyes'), seams: !off('seams'), stats: {}, ms: 0 };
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
  const t0 = performance.now(), M = { P0, P: null, mine: () => (M.P ||= { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice(), col: P0.col.slice(), si: P0.si.slice(), sw: P0.sw.slice(), aoMap: P0.own ? P0.aoMap : P0.aoMap && new Map(P0.aoMap) }) };
  if (on.belts && !OVER.has(name)) belt(M, name, L);
  if (on.aprons && L.apron) apron(M, name, L);
  if (on.pockets) pockets(M, name, L);
  if (on.seams) seams(M, name);
  if (on.glasses && L.glasses && L.race === 'bunny') glasses(M, name);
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
  T.forEach((v, i) => { for (let k = 0; k < 3; k++) { const q = keyAt(P, v + k), o = K.get(q); if (o === undefined) K.set(q, i); else par[f(i)] = f(o); } });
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

// ---- The aprons. The face is a sheet of 5 by 5 corners laid 12 mm off a formula of the body: a belly's or a coat's corner between
// them stood through it (Pippa's red triangle). Its shoulder straps were straight sticks from the bib to the shoulder, inside
// the chest but for their two ends, and nothing down the back; the hem and the pocket were one flat board each on a curved
// face: only their corners came out, as splinters, and on a short apron the pocket hung below it. Now the face goes out
// until all of the cloth is behind it; the sticks' triangles are the straps, flat on the chest,
// over the shoulder and down to the belt behind (as the moles and the Grobos have had them), and the hem, in the face's bends.
// Its parts by colour: the face, straps, pocket and hem by colour (cast_poly.py: 0.9, 0.88 and 0.8 of the face's; Dusa's 0.85 and 0.75)
const shadeOf = (P, v, color, k) => [16, 8, 0].every((b, i) => Math.abs(P.col[v * 3 + i] - ((color >> b) & 255) * k) < 1.7);
// the front of some triangles at a spot (x, y): the nearest to the viewer, and the weights there
function frontAt(P, T) {
  const X = P.pos;
  return (x, y) => {
    let z = -Infinity, w = null;
    for (const v of T) {
      const i = v * 3, ay = X[i + 1], by = X[i + 4], cy = X[i + 7];
      if ((ay > y && by > y && cy > y) || (ay < y && by < y && cy < y)) continue;
      const ax = X[i], bx = X[i + 3], cx = X[i + 6], D = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(D) < 1e-10) continue;
      const a = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / D, b = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / D, c = 1 - a - b;
      if (a < -1e-6 || b < -1e-6 || c < -1e-6) continue;
      const q = a * X[i + 2] + b * X[i + 5] + c * X[i + 8]; if (q > z) { z = q; w = [[v, a], [v + 1, b], [v + 2, c]]; }
    }
    return w && { z, w };
  };
}
const aoAt = (P, w) => { let s = 0, n = 0; for (const [v, k] of w) { const f = P.aoMap?.get(aoKey(at(P, v))); if (f !== undefined) { s += f * k; n += k; } } return n ? s / n : undefined; };
const FACE = 0.010, ON = 0.005, PATCH = 0.014, PATCH_LONG = 0.024, HALF = 0.014, LAY = 0.006, HEM = 0.006, STRING = 0.004;   // (m: the face off the cloth, the hem and the pocket off the face, half a strap, a strap off the cloth, Dusa's hem off the face, her string off the belt)

function apron(M, name, L) {
  const P = M.mine(), color = num(L.apron), leg = P.bones.map((b) => /^(knee)/.test(b)), T = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) { let b = 0; for (let k = 1; k < 4; k++) if (P.sw[v * 4 + k] > P.sw[v * 4 + b]) b = k; if (leg[P.si[v * 4 + b]]) T.push(v); }
  const body = trunk(P), parts = { face: [], strap: [], pocket: [], hem: [], short: [] }, taken = new Set();
  const face = pieces(P, body.filter((v) => ink(P, v) === color)).filter((s) => s.x[0] < -0.05 && s.x[1] > 0.05 && s.z[1] > 0.05 && s.y[1] - s.y[0] > 0.3)[0];
  if (!face || (face.t.length !== 64 && face.t.length !== 16)) return;
  for (const s of pieces(P, body.filter((v) => ink(P, v) !== color && [0.9, 0.88, 0.85, 0.8, 0.75].some((k) => shadeOf(P, v, color, k))))) {
    const is = (k, n) => s.t.length === n && shadeOf(P, s.t[0], color, k), what = is(0.9, 20) ? 'strap' : is(0.88, 2) ? 'pocket' : is(0.8, 2) ? 'hem' : is(0.85, 2) ? (s.y[0] > face.y[1] - 0.02 ? 'short' : 'pocket') : is(0.75, 2) ? 'pocket' : null;   // (Dusa's hem is a board as wide as the face: laid on it as the pocket is)
    if (what) { parts[what].push(s); for (const v of s.t) taken.add(v); }
  }
  for (const v of face.t) taken.add(v);
  const small = pieces(P, body.filter((v) => !taken.has(v) && lo(P, v, 1) > face.y[0] && hi(P, v, 1) < face.y[1] && lo(P, v, 0) > -0.05 && hi(P, v, 0) < 0.05 && lo(P, v, 2) > 0)).filter((s) => s.y[1] - s.y[0] < 0.08 && s.t.length <= 36);
  const old = frontAt(M.P0, face.t.filter((v) => Math.abs(P.nrm[v * 3 + 2]) > 0.3)), on = small.filter((s) => { const f = old((s.x[0] + s.x[1]) / 2, (s.y[0] + s.y[1]) / 2); return f && s.z[1] > f.z; });
  for (const s of on) for (const v of s.t) taken.add(v);   // (a buckle worn over the apron stays over it)
  const wide = face.x[1] + 0.05,
    under = body.concat(T).filter((v) => !taken.has(v) && hi(P, v, 2) > 0 && hi(P, v, 1) > face.y[0] - 0.02 && lo(P, v, 1) < face.y[1] + 0.2 && lo(P, v, 0) < wide && hi(P, v, 0) > -wide), cloth = frontAt(P, under);

  // the face: each place (x, y) of it out over its cloth, then whole triangles till no cloth is before them. Its weights stay:
  // on a skirt they are drawn a little ahead of the cloth's, which keeps it in front on the walk. Dusa's hangs over trousers
  // on a skirt's weights, and the thighs came through it: that one goes with the legs.
  const legs = face.t.length === 16;
  const G = new Map(), gk = (v) => `${Math.round(P.pos[v * 3] * 2000)}_${Math.round(P.pos[v * 3 + 1] * 2000)}`;
  for (const t of face.t) for (let v = t; v < t + 3; v++) { const k = gk(v); let g = G.get(k); if (!g) G.set(k, (g = { x: P.pos[v * 3], y: P.pos[v * 3 + 1], z: -Infinity, v: [] })); g.z = Math.max(g.z, P.pos[v * 3 + 2]); g.v.push(v); }
  // (a short apron's foot spread by 7 cm in 3 cm of height, into two thin wings: no row wider than a long one's slope makes it)
  const rows = []; for (const g of [...G.values()].sort((a, b) => b.y - a.y)) { const l = rows[rows.length - 1]; if (l && l.y - g.y < 0.004) { l.g.push(g); l.half = Math.max(l.half, Math.abs(g.x)); } else rows.push({ y: g.y, g: [g], half: Math.abs(g.x) }); }
  if (face.t.length === 64) for (let i = 2; i < rows.length; i++) { const most = rows[i - 1].half + (rows[i - 1].y - rows[i].y) * 0.2, k = most / rows[i].half; if (k < 1) { for (const g of rows[i].g) g.x *= k; rows[i].half = most; } }
  const halfAt = (y) => { for (let i = 1; i < rows.length; i++) if (y >= rows[i].y) return rows[i].half + ((rows[i - 1].half - rows[i].half) * (y - rows[i].y)) / (rows[i - 1].y - rows[i].y); return rows[rows.length - 1].half; };
  // (more room below: for a knee, and because a sheet's middle moves up to 8 mm unlike the cloth's when the skirt swings)
  const low = legs ? face.y[0] + 0.2 : rows[3].y - face.y[0] > 0.05 ? rows[3].y + 0.004 : -1;
  for (const g of G.values()) {
    g.z0 = g.z; let c = cloth(g.x, g.y);
    if (!c) { const a = cloth(g.x - 0.04, g.y), b = cloth(g.x + 0.04, g.y); if (a && b) c = { z: Math.max(a.z, b.z), w: [...a.w.map(([v, k]) => [v, k / 2]), ...b.w.map(([v, k]) => [v, k / 2])] }; else c = a || b; }   // (between two legs: half of each)
    if (c) { g.z = Math.max(g.z, c.z + (g.y > low ? FACE : legs ? 0.03 : 0.02)); if (legs) g.w = blend(P, c.w); }
    // (at the hip the trousers' rim stood 2 mm before the line from its middle to its side when a leg went back)
    if (legs && Math.abs(g.x) > 0.05 && g.y > face.y[0] + 0.1 && g.y < face.y[0] + 0.3) g.z += 0.012;
    // (its middle hung half on each leg, so it stood still while a thigh swung out past it: half on the front skirt's bone,
    // which always goes with the leg in front)
    if (legs && g.w && Math.abs(g.x) < 0.01 && g.y < face.y[0] + 0.3) { const b = P.bones.indexOf('skirtF'); if (b >= 0) g.w = [[b, 0.5], [g.w[0][0], 0.25], [g.w[1][0], 0.25], [0, 0]]; }
  }
  const front = face.t.map((t) => [G.get(gk(t)), G.get(gk(t + 1)), G.get(gk(t + 2))]).filter(([a, b, c]) => a !== b && b !== c && a !== c && Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) > 1e-6);
  const N = 8, S = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) S.push([i / N, j / N, 1 - (i + j) / N]);
  const spots = front.map((g) => S.map((s) => { const c = cloth(g[0].x * s[0] + g[1].x * s[1] + g[2].x * s[2], g[0].y * s[0] + g[1].y * s[1] + g[2].y * s[2]); return c ? [s, c.z + FACE * 0.7] : null; }).filter(Boolean));
  for (let pass = 0; pass < 12; pass++) {
    let more = 0;
    front.forEach((g, i) => { for (const [s, z] of spots[i]) { const d = z - (g[0].z * s[0] + g[1].z * s[1] + g[2].z * s[2]); if (d < 1e-4) continue; more = Math.max(more, d); const q = s[0] * s[0] + s[1] * s[1] + s[2] * s[2]; for (let k = 0; k < 3; k++) g[k].z += (d * s[k]) / q; } });
    if (more < 5e-4) break;
  }
  // (over her belt a little more: for a twelfth of the step its rim grazed through by half a millimetre, three dark dots)
  if (legs) for (const g of G.values()) if (Math.abs(g.x) > 0.05 && g.y > face.y[0] + 0.3 && g.y < face.y[0] + 0.36) g.z += 0.004;
  for (const g of G.values()) for (const v of g.v) move(M, v, [g.x, g.y, P.pos[v * 3 + 2] + g.z - g.z0], g.w);
  const sheet = frontAt(P, face.t.filter((v, i) => front.length && Math.abs((P.pos[v * 3 + 3] - P.pos[v * 3]) * (P.pos[v * 3 + 7] - P.pos[v * 3 + 1]) - (P.pos[v * 3 + 6] - P.pos[v * 3]) * (P.pos[v * 3 + 4] - P.pos[v * 3 + 1])) > 1e-6));
  relight(P, face.t);

  // the pocket: inside the face, over the row where the face bends on the walk (it was laid across it, and sank in), and
  // clear of its bends from side to side
  const band = legs ? parts.pocket.find((s) => s.x[1] > 0.09) : null;
  for (const s of parts.pocket) {
    if (s === band) continue;
    const up = s.y[1] - s.y[0] < 0.03 ? 0 : legs ? 0 : Math.max(0, (rows[3].y - face.y[0] > 0.05 ? rows[3].y + 0.004 : face.y[0] + 0.05) - s.y[0]); let d = 0; const mid = [];
    const C = [[s.x[0], s.y[1] + up], [s.x[1], s.y[1] + up], [s.x[0], s.y[0] + up], [s.x[1], s.y[0] + up]].map(([x, y]) => ({ x, y, f: sheet(x, y) })); if (C.some((c) => !c.f)) continue;
    for (let i = 0; i <= 8; i++) for (let j = 0; j <= 4; j++) { const a = i / 8, b = j / 4, f = sheet(s.x[0] + (s.x[1] - s.x[0]) * a, s.y[1] + up + (s.y[0] - s.y[1]) * b); if (f) mid.push(f.z - ((C[0].f.z * (1 - a) + C[1].f.z * a) * (1 - b) + (C[2].f.z * (1 - a) + C[3].f.z * a) * b)); }
    d = Math.max(0, ...mid) + (!legs && rows[3].y - face.y[0] > 0.05 ? PATCH_LONG : legs ? 0.008 : PATCH);   // (a long apron's foot swings further)
    for (const t of s.t) for (let v = t; v < t + 3; v++) { const c = C[(P.pos[v * 3 + 1] > (s.y[0] + s.y[1]) / 2 ? 0 : 2) + (P.pos[v * 3] > 0 ? 1 : 0)]; move(M, v, [c.x, c.y, c.f.z + d], blend(P, (s.x[1] < 0.09 && sheet(0, c.y) || c.f).w)); }   // (a pocket goes with the face's middle, which swings furthest)
    relight(P, s.t);
  }
  // a buckle over it: out by as much as the face went there, and with it
  for (const s of on) { const x = (s.x[0] + s.x[1]) / 2, y = (s.y[0] + s.y[1]) / 2, a = old(x, y), b = sheet(x, y); if (!b) continue; const w = blend(P, b.w), d = Math.max(b.z - a.z, b.z + 0.004 - s.z[1]); for (const t of s.t) for (let v = t; v < t + 3; v++) move(M, v, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2] + d], w); }

  // Dusa's two straps, one board each: clear of the coat
  for (const s of parts.short) {
    const board = frontAt(P, s.t); let d = 0; for (let i = 0; i <= 4; i++) for (let j = 0; j <= 6; j++) { const x = s.x[0] + ((s.x[1] - s.x[0]) * i) / 4, y = s.y[0] + ((s.y[1] - s.y[0]) * j) / 6, c = cloth(x, y), m = board(x, y); if (c && m) d = Math.max(d, c.z + ON - m.z); }
    for (const t of s.t) for (let v = t; v < t + 3; v++) { const c = cloth(P.pos[v * 3], P.pos[v * 3 + 1]); move(M, v, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2] + d], c && blend(P, c.w)); }
  }
  // Dusa's apron string lay over the belt; the belt, out of the cloth now, stood before it but for a splinter or two: on the belt
  // again, with it
  if (legs) {
    const B = beltOf(P, num(L.belt))[0], zc = B && (B.z[0] + B.z[1]) / 2, out = B && clothAt(P, B.t, zc);
    if (B) for (const s of pieces(P, body.filter((v) => shadeOf(P, v, color, 0.85))).filter((s) => s.y[1] - s.y[0] < 0.03 && s.y[0] > B.y[0] && s.y[1] < B.y[1])) {
      for (const t of s.t) for (let v = t; v < t + 3; v++) { const x = P.pos[v * 3], y = P.pos[v * 3 + 1], z = P.pos[v * 3 + 2] - zc, a = Math.atan2(x, z), h = out(y, a); if (h) move(M, v, [Math.sin(a) * (h.r + STRING), y, zc + Math.cos(a) * (h.r + STRING)], blend(P, h.w)); }
      relight(P, s.t);
    }
  }
  // Dusa's hem was one flat board across an apron that folds down its middle: it stood 7 cm before the edges. A piece on each half
  // now, on the face and with it; the two triangles more come from the belt, where the bib hides it
  if (band) {
    const slots = [...band.t, ...body.filter((v) => !taken.has(v) && ink(P, v) === num(L.belt) && P.nrm[v * 3 + 2] > 0.5 && lo(P, v, 0) > -0.055 && hi(P, v, 0) < 0.055 && lo(P, v, 1) > face.y[0] + 0.2)].slice(0, 4), c = P.col.slice(band.t[0] * 3, band.t[0] * 3 + 3);
    const row = (y) => [-1, 0, 1].map((k) => { const x = k * halfAt(y), f = sheet(x * 0.995, Math.max(y, face.y[0] + 5e-4)); return f && { p: [x, y, f.z + HEM], w: blend(P, f.w), f: aoAt(P, f.w) }; }), a = row(face.y[0]), b = row(face.y[0] + 0.018);
    if (slots.length === 4 && a.every(Boolean) && b.every(Boolean)) for (const i of [0, 1]) { const q = [a[i], a[i + 1], b[i + 1], b[i]], n = norm(cross(sub(q[1].p, q[0].p), sub(q[2].p, q[0].p))); [[0, 1, 2], [0, 2, 3]].forEach((tri, j) => tri.forEach((k, e) => write(P, slots[i * 2 + j] + e, q[k], n, c))); }
  }
  if (parts.strap.length === 2) straps(P, L, parts, face, G, sheet, halfAt, body.filter((v) => !taken.has(v)));
  FIT2312.stats[name] = { ...FIT2312.stats[name], face: +Math.max(...[...G.values()].map((g) => g.z - g.z0)).toFixed(4), straps: parts.strap.length };
}

// the sticks' and the hem's 42 triangles laid anew: 8 quads a strap, 4 along the hem, one to spare (shut, behind the face)
function straps(P, L, parts, face, G, sheet, halfAt, cloth) {
  const slots = [...parts.strap[0].t, ...parts.strap[1].t, ...(parts.hem[0]?.t || [])], sc = P.col.slice(parts.strap[0].t[0] * 3, parts.strap[0].t[0] * 3 + 3), hv = parts.hem[0]?.t[0], hc = hv != null ? P.col.slice(hv * 3, hv * 3 + 3) : null;
  let next = 0;
  const put = (q, c) => {   // (q: four corners { p, w, f }, round the quad as seen from outside)
    const n = norm(cross(sub(q[1].p, q[0].p), sub(q[2].p, q[0].p)));
    for (const tri of [[0, 1, 2], [0, 2, 3]]) { const t = slots[next++]; tri.forEach((k, i) => write(P, t + i, q[k], q[k].n || n, c)); }
  };
  const B = beltOf(P, num(L.belt))[0], foot = B ? B.y[1] - 0.005 : waistOf(P) + 0.03, topRow = [...G.values()].filter((g) => g.y > face.y[1] - 0.004), top = face.y[1], half = Math.max(...topRow.map((g) => g.x));
  for (const side of [1, -1]) {
    const xs = side * (half - HALF), T = [-1, 0, 1].map((e) => cut(P, cloth, xs + e * HALF)), cy = (top + foot) / 2, ray = (e, a) => T[e + 1](cy, a);
    // the way over the shoulder: from the bib's top to the belt behind, the outline at the strap's middle, and its 9 stations
    // where it bends most
    const way = []; for (let i = 0; i <= 90; i++) { const a = -Math.PI * 0.5 + (i / 90) * Math.PI * 2, h = ray(0, a); if (h) way.push({ a, r: h.r, z: h.r * Math.cos(a), y: cy + h.r * Math.sin(a) }); }
    const from = way.findIndex((p) => p.z > 0 && p.y >= top - 0.012), to = way.findIndex((p, i) => i > from && p.z < 0 && p.y <= foot); if (from < 0 || to < 0) return;
    const line = way.slice(from, to + 1), st = [0, line.length - 1];
    while (st.length < 9) {
      let worst = -1, wi = -1;
      for (let k = 0; k + 1 < st.length; k++) { const A = line[st[k]], C = line[st[k + 1]], l = Math.hypot(C.y - A.y, C.z - A.z) || 1; for (let i = st[k] + 1; i < st[k + 1]; i++) { const d = Math.abs((line[i].y - A.y) * (C.z - A.z) - (line[i].z - A.z) * (C.y - A.y)) / l + 1e-4 * Math.min(i - st[k], st[k + 1] - i); if (d > worst) { worst = d; wi = i; } } }
      if (wi < 0) break; st.push(wi); st.sort((a, b) => a - b);
    }
    const rows = st.map((i, k) => { const a = line[i].a, m = ray(0, a); return [-1, 1].map((e) => { const h = ray(e, a) || m, r = Math.max(h.r, m.r - 0.004) + LAY; return { p: [xs + e * HALF, cy + r * Math.sin(a), r * Math.cos(a)], w: blend(P, h.w), f: aoAt(P, h.w), r, a, e }; }); });
    // (between two stations the cloth may still stand out: both go out by that)
    for (let pass = 0; pass < 3; pass++) for (let k = 0; k + 1 < rows.length; k++) for (let i = 1; i < 8; i++) for (const e of [0, 1]) {
      const A = rows[k][e], C = rows[k + 1][e], t = i / 8, y = A.p[1] + (C.p[1] - A.p[1]) * t - cy, z = A.p[2] + (C.p[2] - A.p[2]) * t, h = ray(e ? 1 : -1, Math.atan2(y, z)); if (!h) continue;
      const d = h.r + LAY * 0.6 - Math.hypot(y, z); if (d > 0) for (const q of [A, C]) { q.r += d; q.p = [q.p[0], cy + q.r * Math.sin(q.a), q.r * Math.cos(q.a)]; }
    }
    const f0 = sheet(xs, top - 0.004); if (f0) for (const q of rows[0]) { q.p = [q.p[0], top - 0.006, Math.max(q.p[2], f0.z - 0.004)]; }   // (its foot tucked behind the bib's edge)
    for (let k = 0; k + 1 < rows.length; k++) put([rows[k][0], rows[k][1], rows[k + 1][1], rows[k + 1][0]], sc);
  }
  if (hc) {   // the hem: a band in each of the face's four columns
    const row = (y) => [-1, -0.5, 0, 0.5, 1].map((k) => { const x = k * halfAt(y), f = sheet(x * 0.995, Math.max(y, face.y[0] + 5e-4)); return f && { p: [x, y, f.z + ON], w: blend(P, f.w), f: aoAt(P, f.w) }; }), a = row(face.y[0]), b = row(face.y[0] + 0.025);
    if (a.every(Boolean) && b.every(Boolean)) for (let i = 0; i < 4 && next + 2 <= slots.length; i++) put([a[i], a[i + 1], b[i + 1], b[i]], hc);
  }
  for (const q = [...G.values()][0]; next < slots.length;) { const t = slots[next++]; for (let i = 0; i < 3; i++) write(P, t + i, { p: [q.x, q.y, q.z - 0.005], w: q.w || blend(P, [[q.v[0], 1]]) }, [0, 0, 1], sc); }
}
function write(P, v, q, n, c) {
  const p = q.p.map(Math.fround);
  for (let i = 0; i < 3; i++) { P.pos[v * 3 + i] = p[i]; P.nrm[v * 3 + i] = n[i]; P.col[v * 3 + i] = c[i]; }
  for (let i = 0; i < 4; i++) { P.si[v * 4 + i] = q.w[i][0]; P.sw[v * 4 + i] = q.w[i][1]; }
  if (P.aoMap && q.f !== undefined && !P.aoMap.has(aoKey(p))) P.aoMap.set(aoKey(p), q.f);
}
// the outline of some triangles in the plane at x: how far out it is from (y0, 0) at an angle (0 to the front, up a quarter turn)
function cut(P, T, x) {
  const X = P.pos, S = [];
  for (const v of T) {
    const q = [];
    for (let k = 0; k < 3 && q.length < 2; k++) { const i = v + k, j = v + ((k + 1) % 3), a = X[i * 3], b = X[j * 3]; if (a === b || (a - x) * (b - x) > 0) continue; const t = (x - a) / (b - a); q.push([X[i * 3 + 1] + (X[j * 3 + 1] - X[i * 3 + 1]) * t, X[i * 3 + 2] + (X[j * 3 + 2] - X[i * 3 + 2]) * t, i, j, t]); }
    if (q.length === 2) S.push(q);
  }
  return (y0, a) => {
    const sa = Math.sin(a), ca = Math.cos(a); let best = null;
    for (const [p, q] of S) {
      const py = p[0] - y0, dy = q[0] - p[0], dz = q[1] - p[1], det = sa * dz - ca * dy; if (Math.abs(det) < 1e-9) continue;
      const r = (py * dz - p[1] * dy) / det, s = (py * ca - p[1] * sa) / det;
      if (r > 0 && s >= -1e-6 && s <= 1 + 1e-6 && (!best || r > best.r)) best = { r, w: [[p[2], (1 - s) * (1 - p[4])], [p[3], (1 - s) * p[4]], [q[2], s * (1 - q[4])], [q[3], s * q[4]]] };
    }
    return best;
  };
}

// the normals as they were shared (corners at one place with one normal have one again), of the faces as they are now
function relight(P, T) {
  const g = new Map();
  for (const t of T) {
    const n = cross(sub(at(P, t + 1), at(P, t)), sub(at(P, t + 2), at(P, t)));
    for (let v = t; v < t + 3; v++) { const m = [P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2]], k = key(at(P, v)); let l = g.get(k); if (!l) g.set(k, (l = [])); let e = l.find((x) => x.m[0] * m[0] + x.m[1] * m[1] + x.m[2] * m[2] > 0.995); if (!e) l.push((e = { m, s: [0, 0, 0], v: [] })); for (let q = 0; q < 3; q++) e.s[q] += n[q]; e.v.push(v); }
  }
  for (const l of g.values()) for (const e of l) { if (Math.hypot(...e.s) < 1e-12) continue; const n = norm(e.s); for (const v of e.v) for (let q = 0; q < 3; q++) P.nrm[v * 3 + q] = n[q]; }
}

// ---- The pockets on a skirt's or a coat's front: one flat board each (and its flap), 4 mm off the cloth,
// so on the walk the skirt came through them in splinters. Now they follow its bends and lie clear of them; their weights stay
// (as the aprons': a little ahead of the cloth on purpose).
const POCKET = 0.014, FLAP = 0.013;   // (m off the cloth; a flap off its pocket)
function pockets(M, name, L0) {
  const P0 = M.P || M.P0, body = trunk(P0), all = pieces(P0, body), top = waistOf(P0) + 0.02;
  const board = all.filter((s) => s.t.length === 2 && s.y[1] < top && s.x[1] - s.x[0] < 0.17 && s.y[1] - s.y[0] < 0.17 && s.x[1] - s.x[0] > 0.02 && s.z[0] > 0 && s.t.every((v) => P0.nrm[v * 3 + 2] > 0.45));
  const own = num(L0.apron), flat = board.filter((s) => own < 0 || ![1, 0.9, 0.88, 0.85, 0.8, 0.75].some((k) => shadeOf(P0, s.t[0], own, k)));   // (an apron's pocket: laid with it)
  if (!flat.length) return;
  const cloth = frontAt(P0, all.filter((s) => s.t.length > 60).flatMap((s) => s.t).filter((v) => hi(P0, v, 2) > 0));
  const mid = (s) => [(s.x[0] + s.x[1]) / 2, (s.y[0] + s.y[1]) / 2], tall = (s) => s.y[1] - s.y[0], L = [];
  for (const s of flat) { const [x, y] = mid(s), c = cloth(x, y), f = frontAt(P0, s.t)(x, y); if (c && f && Math.abs(f.z - c.z) < 0.016) L.push(s); }   // (under an apron, or over a bag: left)
  // (a flap: the low board across a pocket's upper edge)
  const under = (s) => L.find((o) => o !== s && tall(s) < tall(o) * 0.5 && Math.abs(mid(s)[0] - mid(o)[0]) < 0.02 && s.y[0] < o.y[1] && s.y[1] > o.y[1] - 0.02);
  let most = 0, flaps = 0;
  const put = (e, z, w) => { most = Math.max(most, z - e.p[2]); move(M, e.v, [e.p[0], e.p[1], z], w); };
  for (const s of L.filter((q) => !under(q))) {
    const P = M.mine(), T = s.t.map((t) => [0, 1, 2].map((k) => { const p = at(P, t + k), c = cloth(p[0], p[1]); return c && { v: t + k, p, c }; }));
    if (T.some((q) => q.some((c) => !c))) continue;
    let d = 0; const N = 5;
    for (const q of T) for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) { const w = [i / N, j / N, 1 - (i + j) / N], g = (f) => w[0] * f(q[0]) + w[1] * f(q[1]) + w[2] * f(q[2]), c = cloth(g((e) => e.p[0]), g((e) => e.p[1])); if (c) d = Math.max(d, c.z - g((e) => e.c.z)); }
    for (const q of T) for (const e of q) put(e, e.c.z + d + POCKET);
    relight(M.P, s.t);
  }
  // the flap is a part of its pocket: it lies on the pocket's own face and goes with it, so neither can come through the other
  for (const s of L) {
    const o = under(s); if (!o) continue;
    const P = M.mine(), V = o.t.flatMap((t) => [t, t + 1, t + 2]), near = (x, y) => V.reduce((b, v) => (Math.hypot(P.pos[v * 3] - x, P.pos[v * 3 + 1] - y) < Math.hypot(P.pos[b * 3] - x, P.pos[b * 3 + 1] - y) ? v : b));
    const C = [near(o.x[0], o.y[0]), near(o.x[1], o.y[0]), near(o.x[0], o.y[1]), near(o.x[1], o.y[1])]; if (new Set(C.map((v) => key(at(P, v)))).size < 4) continue;
    for (const t of s.t) for (let v = t; v < t + 3; v++) {
      const p = at(P, v), a = (p[0] - o.x[0]) / (o.x[1] - o.x[0]), b = (p[1] - o.y[0]) / (o.y[1] - o.y[0]), four = (q, r) => [(1 - q) * (1 - r), q * (1 - r), (1 - q) * r, q * r], cut = (q) => Math.min(1, Math.max(0, q));
      put({ v, p }, four(a, b).reduce((z, w, i) => z + w * P.pos[C[i] * 3 + 2], 0) + FLAP, blend(P, four(cut(a), cut(b)).map((w, i) => [C[i], w])));
    }
    relight(M.P, s.t); flaps++;
  }
  if (L.length) FIT2312.stats[name] = { ...FIT2312.stats[name], pockets: L.length, flaps, pocketOut: +most.toFixed(4) };
}

// ---- The seam down a robe's front at one side: a narrow strip with a row of corners every 15 cm. Between two rows it is straight and
// the chest is not: it dipped up to 6 mm under the cloth, and its end came out again as a grey speck (old Tim's, under the bow
// tie). The corners beside a dip stand out by as much as it takes, 13 mm at most, and all
// of them bend with the cloth right under them (they had weights of their own: at a stride a third of the strip sank).
const SEAM = { wide: 0.03, tall: 0.3, clear: 0.003, dip: 0.015, most: 0.014 };
function seams(M, name) {
  const P0 = M.P || M.P0, all = pieces(P0, trunk(P0)), S = all.filter((s) => s.t.length >= 10 && s.t.length <= 40 && s.x[1] - s.x[0] < SEAM.wide && s.y[1] - s.y[0] > SEAM.tall && s.z[0] > 0.05);
  if (!S.length) return;
  const cloth = frontAt(P0, all.filter((s) => s.t.length >= 60).flatMap((s) => s.t).filter((v) => hi(P0, v, 2) > 0)), N = 8;
  for (const s of S) {
    // (the samples: a place on the strip, by its three corners, and how far short of clear it is)
    const Q = [], up = new Map(), k3 = (v) => key(at(P0, v)); let deep = 0;
    for (const t of s.t) for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) {
      const w = [i / N, j / N, 1 - (i + j) / N], g = (q) => w[0] * P0.pos[t * 3 + q] + w[1] * P0.pos[t * 3 + 3 + q] + w[2] * P0.pos[t * 3 + 6 + q], c = cloth(g(0), g(1));
      if (!c) continue; const d = c.z - g(2); deep = Math.max(deep, d); Q.push({ k: [k3(t), k3(t + 1), k3(t + 2)], w, d: d + SEAM.clear });
    }
    if (deep < 0.001 || deep > SEAM.dip) continue;   // (clear of the cloth; or something else hangs before it)
    for (let turn = 0; turn < 200; turn++) {
      let most = 1e-5; for (const q of Q) { const r = q.d - q.w.reduce((a, x, i) => a + x * (up.get(q.k[i]) || 0), 0); if (r > most) { most = r; const n = q.w.reduce((a, x) => a + x * x, 0); q.w.forEach((x, i) => { if (x) up.set(q.k[i], (up.get(q.k[i]) || 0) + r * x / n); }); } }
      if (most <= 1e-5) break;
    }
    const lift = Math.max(...up.values()); if (lift > SEAM.most) continue;
    M.mine();
    for (const t of s.t) for (let v = t; v < t + 3; v++) { const p = at(P0, v), c = cloth(p[0], p[1]); move(M, v, [p[0], p[1], p[2] + (up.get(key(p)) || 0)], c && blend(P0, c.w)); }
    relight(M.P, s.t);
    FIT2312.stats[name] = { ...FIT2312.stats[name], seam: +deep.toFixed(4), seamUp: +lift.toFixed(4) };
  }
}

// ---- a Rabbibunny's glasses: the rims' inner thirds and the bridge ran inside the snout, so two open hooks stood by the eyes.
// Each place of them out on the snout where that covers it; a thin cord goes round its middle as one
const RIM = 0x2a2a30, WIRE = 0.003, REACH = 0.045;   // (m: a wire off the fur; how far forward a rim may go)
function glasses(M, name) {
  const P = M.P0, hb = P.bones.indexOf('head'), rim = [], head = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) { if (P.si[v * 4] !== hb || P.sw[v * 4] < 0.5) continue; if (ink(P, v) === RIM) rim.push(v); else head.push(v); }
  const G = new Map(); for (const t of rim) for (let v = t; v < t + 3; v++) { const p = at(P, v), k = key(p); if (!G.has(k)) G.set(k, { p, v: [] }); G.get(k).v.push(v); }
  const L = [...G.values()]; if (!L.length) return;
  const eyeZ = P.eyes[0].pivot[2], box = [0, 1].map((i) => [Math.min(...L.map((g) => g.p[i])) - 0.01, Math.max(...L.map((g) => g.p[i])) + 0.01]);
  const front = frontAt(P, head.filter((v) => hi(P, v, 2) > eyeZ - 0.06 && hi(P, v, 0) > box[0][0] && lo(P, v, 0) < box[0][1] && hi(P, v, 1) > box[1][0] && lo(P, v, 1) < box[1][1]));
  // (down the snout a rim would run nearly to the nose: past REACH it closes in toward its eye instead)
  const wire = L.filter((g) => g.p[2] > eyeZ - 0.05), eye = [-1, 1].map((s) => { const l = wire.filter((g) => g.p[0] * s > 0), m = (i) => (Math.min(...l.map((g) => g.p[i])) + Math.max(...l.map((g) => g.p[i]))) / 2; return l.length ? [m(0), m(1)] : null; });
  for (const g of wire) {
    const c = eye[g.p[0] > 0 ? 1 : 0], x = g.p[0], y = g.p[1], z = (k) => front(c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k)?.z ?? -1;
    if (!c || Math.abs(x) < 0.012 || z(1) + WIRE - g.p[2] <= REACH) continue;
    let k = 1; while (k > 0.6 && z(k) + WIRE - g.p[2] > REACH) k -= 0.02;
    g.q = [c[0] + (x - c[0]) * k, c[1] + (y - c[1]) * k, g.p[2]];
  }
  // (the bridge's ends go with the rim they are fixed to)
  const shut = wire.filter((g) => g.q);
  for (const g of wire) if (!g.q) { let n = null, d = 0.03; for (const h of wire) if (h !== g && Math.sign(h.p[0]) === Math.sign(g.p[0]) && Math.abs(h.p[0]) > Math.abs(g.p[0]) + 0.001) { const l = Math.hypot(h.p[0] - g.p[0], h.p[1] - g.p[1]); if (l < d) { d = l; n = h; } } if (n?.q && Math.abs(g.p[0]) < Math.min(...shut.map((h) => Math.abs(h.p[0]))) + 0.012) g.r = [g.p[0] + n.q[0] - n.p[0], g.p[1] + n.q[1] - n.p[1], g.p[2]]; }
  for (const g of wire) g.p = g.q || g.r || g.p;
  for (const g of L) { const f = g.p[2] > eyeZ - 0.05 && front(g.p[0], g.p[1]); g.d = f ? Math.max(0, f.z + WIRE - g.p[2]) : 0; }
  let most = 0;
  for (const g of L) { let d = g.d; for (const h of L) if (h.d > d && Math.hypot(h.p[0] - g.p[0], h.p[1] - g.p[1]) < 0.0062 && Math.abs(h.p[2] - g.p[2]) < 0.0062) d = h.d; most = Math.max(most, d); g.to = d; }
  // (Felix's and Tilde's are a flat ribbon with no more than 50 triangles: each of them out till the snout is behind all of it)
  if (rim.length <= 60) {
    const N = 6, S = [], of = (v) => G.get(key(at(P, v))); for (let i = 0; i <= N; i++) for (let j = 0; j <= N - i; j++) S.push([i / N, j / N, 1 - (i + j) / N]);
    const T = rim.map((t) => { const g = [of(t), of(t + 1), of(t + 2)]; return { g, s: S.map((s) => { const f = front(g[0].p[0] * s[0] + g[1].p[0] * s[1] + g[2].p[0] * s[2], g[0].p[1] * s[0] + g[1].p[1] * s[1] + g[2].p[1] * s[2]); return f && [s, f.z + WIRE * 0.7]; }).filter(Boolean) }; });
    for (let pass = 0; pass < 12; pass++) { let more = 0; for (const { g, s: l } of T) for (const [s, z] of l) { const d = z - g.reduce((q, x, k) => q + (x.p[2] + x.to) * s[k], 0); if (d < 1e-4) continue; more = Math.max(more, d); const q = s[0] * s[0] + s[1] * s[1] + s[2] * s[2]; g.forEach((x, k) => { x.to += (d * s[k]) / q; }); } if (more < 5e-4) break; }
    // (its bridge is one flat piece over the snout's ridge, so it stands further out than the rims: their inner corners come out to it)
    const B = new Set(rim.filter((t) => lo(P, t, 0) < 0 && hi(P, t, 0) > 0).flatMap((t) => [of(t), of(t + 1), of(t + 2)]));
    for (const e of B) { let n = null, d = 0.015; for (const g of L) if (!B.has(g) && g.p[0] * e.p[0] > 0) { const l = Math.hypot(g.p[0] - e.p[0], g.p[1] - e.p[1]); if (l < d) { d = l; n = g; } } if (!n) continue; e.p = [n.p[0], e.p[1], e.p[2]]; n.to = Math.max(n.to, e.p[2] + e.to - n.p[2]); }
    most = Math.max(...L.map((g) => g.to));
  }
  if (most < 0.0005) return;
  for (const g of L) if (g.to) for (const v of g.v) move(M, v, [g.p[0], g.p[1], g.p[2] + g.to]);
  FIT2312.stats[name] = { ...FIT2312.stats[name], glasses: +most.toFixed(4) };
}

// ---- The eyes (number 1). They kept the oldest ramp of light (characters.js LbaMaterial): 30 % white mixed into whatever faces the
// sun, 12 % of its colour left to what does not, so the pupil on the sunny side went grey and milky and its fellow's white went
// black. Now they are lit as the skin round them is (chars168.js): no white mixed in, a softer shade, the light wrapped a
// little round. One mark of a byte on their corners, in the shader they had: no program, material or draw more. Whatever does
// not have it (Twinsen's and Zoé's eyes, a mouth, a dog, a held thing) goes the old way to the last bit.
// (PEOPLE4-2412, row 507, `?people4=old-iris`: in full sun the white of the eye came out at up to 1.36, over what the glow after the
// picture starts at, and the glow lay as a grey veil on the brown iris beside it. An eye is no lighter than 0.9 now, its colour kept.
// The same mark says it: 255 for this, 200 for the eyes that go on as they were: Arthur's.)
export function eyeMark(geo, name) {
  if (!FIT2312.eyes || PAIR.has(name)) return;
  geo.setAttribute('lbaEye', new BufferAttribute(new Uint8Array(geo.attributes.position.count).fill(PEOPLE4.iris && name === 'arthur' ? 200 : 255), 1, true));
}
export function shaderEyes(sh) {
  const F = 'vec3 lbaRamp(vec3 base, vec3 n) {';
  if (!FIT2312.eyes || !sh.fragmentShader.includes(F)) return;
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float lbaEye;\nvarying float vLbaEye;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvLbaEye = lbaEye;');
  sh.fragmentShader = sh.fragmentShader.replace(F, `varying float vLbaEye;
${F}
  if (vLbaEye > 0.5) {
    float w = clamp((dot(n, uLbaLight) + 0.2) / 1.2, 0.0, 1.0);
    vec3 c = mix(base * 0.32, base, smoothstep(0.0, 0.72, w));
    ${PEOPLE4.iris ? `vec3 e = mix(c, base * 1.36, smoothstep(0.6, 1.0, w)) * uLbaLevel;
    return vLbaEye > 0.9 ? e * min(1.0, 0.9 / max(max(e.r, max(e.g, e.b)), 1e-4)) : e;` : 'return mix(c, base * 1.36, smoothstep(0.6, 1.0, w)) * uLbaLevel;'}
  }`);
}
