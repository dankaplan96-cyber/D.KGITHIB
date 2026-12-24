// CHARROUND-2312, shapes the owner chose from trial pictures (registry row 453; 23.12: "as you recommend"). On by default;
// `?charround2312=old`, or `=old-hair`, `=old-beard`, `=old-robe`: the models as loaded. Steps on a model as loaded (characters.js round2312), as
// sleeve2312.js: the same triangles laid anew in the same skinned geometry, vertex colours and material; no bone, material,
// draw or byte added, no file in assets/poly changed. Twinsen's and Zoé's models are never taken.
//
// The hair (trial 2, B: "short with a fringe"). cast_poly.py gives everyone of the `tuft` style four cones standing on the crown
// (40 triangles each): a cartoon's shock of hair on a farmer, a clerk and a diver alike, and through Osk's helmet. The cones lie
// down forward now, as locks of short hair, and the cap of hair under them comes down to the hairline over the forehead.
//
// The beard (trial 4, A: "one long beard with three tips"), Bersimon's and the Magus's. It was a pipe under the snout, a cone in the
// pipe and two bent sticks beside it, each a piece of its own, with a gap to the whiskers on the cheeks. One body now: the pipe and
// the cone are its two parts, wider at the top, where it meets the whiskers; the sticks' ends are the two tips beside the middle one.
//
// The robe (trial 10, B: "a wider hem that goes with the legs part of the way"), every Esmer's. Its rows below the waist hung on the
// hips alone, a stiff barrel: at a stride a third of the leg stood outside it, at a run half, and seated both thighs. The rows go
// half the way with the legs now, each side with its own and the middle between them, and the hem is wider, so a stride has room; the
// front goes three quarters of the way: over the lap when they sit.
import { S2312, sub, cross, norm, dot, smooth, at, key, aoKey } from './sleeve2312.js';
const off = (part) => new RegExp(`(^|,)old(-${part})?(,|$)`).test(S2312.q);
export const SHAPE2312 = { hair: !off('hair'), beard: !off('beard'), robe: !off('robe'), stats: {}, ms: 0 };
if (typeof window !== 'undefined') window.__shape2312 = SHAPE2312;
const PAIR = new Set(['twinsen', 'twinsen_fig', 'zoe']);

export function shape2312(P0, name, L, on = SHAPE2312) {
  if (!L || !P0?.si || PAIR.has(name)) return P0;
  const t0 = performance.now();
  let P = P0;
  if (on.hair && L.hairStyle === 'tuft') P = hair2312(P, name, L);
  if (on.beard && BEARDED.has(name)) P = beard(P, name, L);
  if (on.robe && L.race === 'esmer') P = robe(P, name);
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
export function hair2312(P0, name, L) {
  const color = num(L.hair), T = [];
  let covered = false;   // (a hat or a helmet: something else over the crown's middle)
  for (let v = 0, n = P0.pos.length / 3; v < n; v += 3) {
    if (ink(P0, v) === color) T.push(v);
    else for (let c = v; c < v + 3; c++) if (P0.pos[c * 3 + 1] > 2.15 && Math.abs(P0.pos[c * 3]) < 0.1) covered = true;
  }
  const S = pieces(P0, T), locks = S.filter((s) => s.t.length === 40 && s.y[0] > 2), cap = S.find((s) => s.t.length === 108);
  if (!locks.length) return P0;
  const P = { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice() };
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

// ---- the wizards' beard
const BEARDED = new Set(['bersimon', 'magus']);
// (its rings: height, forward, half its width, half its depth; the two tips' way down: [out, height, forward] and the side of it by the whiskers)
const RING = { top: [1.652, 0.178, 0.112, 0.108], waist: [1.44, 0.222, 0.128, 0.07], end: [1.12, 0.262, 0.006, 0.006] }, TIP = { top: [0.055, 1.58, 0.2], waist: [0.098, 1.45, 0.222], end: [0.092, 1.24, 0.262] };
// (where cast_poly.py drew them: the pipe's and the cone's middles; the sticks' three rings)
const WAS = { top: [0.0626, 1.556, 0.264], waist: [0.1045, 1.41, 0.281], end: [0.075, 1.27, 0.284] };
function beard(P0, name, L) {
  const color = num(L.beard), head = P0.bones.indexOf('head'), T = [];
  for (let v = 0, n = P0.pos.length / 3; v < n; v += 3) if (ink(P0, v) === color) { let b = 0; for (let k = 1; k < 4; k++) if (P0.sw[v * 4 + k] > P0.sw[v * 4 + b]) b = k; if (P0.si[v * 4 + b] === head) T.push(v); }
  const S = pieces(P0, T); if (!S.some((s) => s.t.length === 80) || S.filter((s) => s.t.length === 64).length !== 2) return P0;
  const P = { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice() }, FIFTH = Math.PI / 5;
  for (const s of S) for (const v of s.v) {
    const [x, y, z] = at(P0, v), e = Math.sign(s.x[0] + s.x[1]);
    if (s.t.length === 80) {   // (the pipe and the cone in it: ten corners round, three rings)
      const k = y > 1.55 ? 'top' : y > 1.25 ? 'waist' : 'end', [h, f, w, d] = RING[k];
      if (k === 'end') { put(P, v, [(x * w) / 0.004, h, f]); continue; }
      const zc = k === 'top' ? 0.258 : 0.262, u = x / 0.1, q = (z - zc) / 0.055;
      if (Math.hypot(u, q) < 0.25) { put(P, v, [0, h, f]); continue; }
      const a = (Math.floor(Math.atan2(u, q) / FIFTH) + 0.5) * FIFTH;
      put(P, v, [Math.sin(a) * w, h - (k === 'top' ? 0.022 * Math.max(0, Math.cos(a)) : 0), f + Math.cos(a) * d]);
    } else if (s.t.length === 64) {   // (a stick: eight corners round, three rings)
      const k = y > 1.5 ? 'top' : y > 1.34 ? 'waist' : 'end', [o, h, f] = TIP[k], c = WAS[k];
      if (k === 'waist') {
        const dx = (-e * (x - e * 0.1076)) / 0.0292, dz = (z - 0.2935) / 0.0211;
        if (Math.hypot(dx, dz) < 0.4) { put(P, v, [e * o, h, f]); continue; }
        const a = (Math.round(Math.atan2(dz, dx) / (Math.PI / 4)) * Math.PI) / 4;
        put(P, v, [e * o - e * Math.cos(a) * 0.027, h, f + Math.sin(a) * 0.0211]);
      } else { const w = k === 'top' ? 0.5 : 1; put(P, v, [e * o + (x - e * c[0]) * w, h + (y - c[1]) * 0.5, f + (z - c[2]) * w]); }
    } else put(P, v, [Math.sign(x) * (0.082 + (Math.abs(x) - 0.09) * 0.72), 1.652 + (y - 1.668), 0.082 + (z - 0.074) * 1.15]);   // (the whiskers on the cheeks: down to the beard's edge)
  }
  soft(P, T, 0.5);
  SHAPE2312.stats[name] = { ...SHAPE2312.stats[name], beard: T.length };
  return P;
}
// faces that meet at a place within an angle (its cosine) are lit as one surface
function soft(P, T, cos) {
  const at2 = (v) => { const p = at(P, v); return key(p.map((q) => Math.round(q * 2000) / 2000)); }, N = new Map(), F = new Map();
  for (const t of T) { const n = faceN(P, t); F.set(t, n); for (let v = t; v < t + 3; v++) { const k = at2(v); if (!N.has(k)) N.set(k, []); N.get(k).push(n); } }
  for (const t of T) {
    const n = F.get(t), l = Math.hypot(...n) || 1;
    for (let v = t; v < t + 3; v++) {
      let q = [0, 0, 0];
      for (const m of N.get(at2(v))) if (dot(n, m) / (l * (Math.hypot(...m) || 1)) > cos) q = [q[0] + m[0], q[1] + m[1], q[2] + m[2]];
      q = norm(q); for (let i = 0; i < 3; i++) P.nrm[v * 3 + i] = q[i];
    }
  }
}

// ---- the Esmers' robe
const ROBE = { from: 1.0, whole: 0.6, back: 0.5, front: 0.75, wide: 0.14, deep: 0.7 };   // (m: where the rows begin to go with the legs, and do so fully; how much of the way; the hem, wider by, deeper by)
function robe(P0, name) {
  const hips = P0.bones.indexOf('hips'), left = P0.bones.indexOf('hipL'), right = P0.bones.indexOf('hipR');
  if (hips < 0 || left < 0 || right < 0) return P0;
  const P = { ...P0, pos: P0.pos.slice(), si: P0.si.slice(), sw: P0.sw.slice(), aoMap: P0.own ? P0.aoMap : P0.aoMap && new Map(P0.aoMap) };
  let n = 0;
  for (let v = 0, N = P0.pos.length / 3; v < N; v++) {
    let h = 0; for (let k = 0; k < 4; k++) if (P0.si[v * 4 + k] === hips) h += P0.sw[v * 4 + k];
    const [x, y, z] = at(P0, v); if (h < 0.99 || y > ROBE.from) continue;
    const go = smooth(ROBE.from, ROBE.whole, y) * (ROBE.back + (ROBE.front - ROBE.back) * smooth(0.06, 0.16, z)), l = smooth(-0.1, 0.1, x), u = smooth(0.9, 0.38, y);
    const i = v * 4; P.si[i] = hips; P.si[i + 1] = left; P.si[i + 2] = right; P.si[i + 3] = 0; P.sw[i] = 1 - go; P.sw[i + 1] = go * l; P.sw[i + 2] = go * (1 - l); P.sw[i + 3] = 0;
    put(P, v, [x * (1 + ROBE.wide * u), y, z * (1 + ROBE.deep * u)]);
    const f = P0.aoMap?.get(aoKey(at(P0, v))); if (f !== undefined) P.aoMap.set(aoKey(at(P, v)), f);   // (its baked shading along with it)
    n++;
  }
  SHAPE2312.stats[name] = { ...SHAPE2312.stats[name], robe: n };
  return P;
}
