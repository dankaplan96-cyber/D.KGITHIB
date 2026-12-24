// CHARROUND-2312, the caps (registry row 453; the owner, 23.12, sent back Rhun's picture with one word: "problem"). On by
// default; `?charround2312=old` or `?charround2312=old-caps`: the models as loaded. A step on the models that wear a cap
// over their eyes, as loaded (characters.js), in the same skinned geometry, vertex colours and material, as sleeve2312.js:
// no triangle, bone, material, draw or byte added, no file in assets/poly changed, every weight as it was.
//
// The cause. cast_poly.py lays a cap on the head's own sections from 0.9 of its height (hring_), but the eyes and brows
// reach 0.92: the knit cap's brim stood in front of both eyes and hid the brows (Rhun), the flat cap's peak and the
// Rabbibunny's hung over them (Tobin, Hedda), the headcloth cut the brows off (Oni), and the council guard's peak reached
// 15 cm out over his. The talk camera looks down 0.2-0.32 rad, the street's 0.42: from there the eyes were gone.
//
// The step: the cap pushed back on the head, as a hand does it: its front edge up over the brows, easing to nothing
// round the sides, so the back sits where it sat. Its crown keeps its top (a centimetre or two higher) and rounds off
// between the two. The skin that comes out from under it is lit as skin (its baked occlusion was the cap's own shadow).
import { S2312, sub, dot, cross, norm, smooth, at, key, aoKey } from './sleeve2312.js';
export const CAPS2312 = {
  on: !/(^|,)old(-caps)?(,|$)/.test(S2312.q),
  stats: {}, ms: 0,
};
if (typeof window !== 'undefined') window.__caps2312 = CAPS2312;

// per model: its colours as baked (cap: all that moves; peak: the part of it that stands out in front; skin, hair: the head
// under it), and
//   up     how far the front edge goes up (m)            top    how far the crown's top goes up
//   full   the lift is whole to this angle from the front, and nothing from `none` on (degrees)
//   round  the crown's profile in front (2 a ball, more: squarer)      gap    the edge's distance from the forehead
//   band   the part that lies round the crown's edge: a few millimetres clear of it (they cut in and out of each other)
//   len    the peak's length as a share of what it was    tip   how much the peak points up (m per m out)
const KNIT = { up: 0.112, top: 0.02, full: 45, none: 130, round: 2.3, gap: 0.02 };
const FLAT = { up: 0.084, top: 0.014, full: 45, none: 125, round: 2.9, gap: 0.016, len: 0.8, tip: 0.2 };
// KIRAHAT-2412 (registry row 495; `?kirahat=old`: as loaded): Kira's straw hat. Its crown was a whole ball with the brim a flat board
// through the middle: the lower half hung round her head to the brows like a bowl, and the ribbon's twelve corners sank into the ball.
// The half under the brim is gone (144 triangles fewer), the crown stands on the brim, and the hat sits tipped back on the hair, so the
// brows are free from the talk's camera (0.32 rad down) and the street's (0.42).
//   base   the height the ball was widest at, where the brim is     brim   the brim's middle now (m)     wide   its width as a share of what it was
//   tilt   the front edge up (rad)     back   how far back on the head     clear   the ribbon outside the crown
//   tail   the ponytail is tied under the brim (its root stood up through the crown and the ribbon): so far below it, and this much more
//          per metre out from the knot it swings on
const STRAW = { straw: true, base: 2.051, brim: 1.99, wide: 0.94, tilt: 0.26, back: 0.03, clear: 0.004, tail: [0.012, 0.35] };
// STRAWHATS-2412 (the owner's yes of 24.12, Odo's by name; `?strawhats=old`: as loaded): the same bowl on the farmer's hat (Odo wears it), the
// field archivist's and the desert child's (its head is 0.347 m lower): each on its own seat
const STRAWHATS = typeof location === 'undefined' || !/[?&]strawhats=old\b/.test(location.search);
const KIRAHAT = typeof location === 'undefined' || !/[?&]kirahat=old\b/.test(location.search);
const CLOTH = { up: 0.082, top: 0.012, full: 52, none: 115, round: 2.4, gap: 0.014 };
export const CAPPED = {
  worker_c: { ...KNIT, cap: ['b8442a', '963722'], band: '963722', skin: ['e8b88a'], hair: ['3a2a1a'] },
  lharWoman_d: { ...KNIT, cap: ['3a6a8a', '2f5671'], band: '2f5671', skin: ['e0b090'], hair: ['6a4a2a'] },
  farmerA_c: { ...FLAT, cap: ['7a6a52', '5f523f', '675a45'], band: '5f523f', peak: '675a45', skin: ['e0a878'], hair: ['8a5a2a'] },
  tim_c: { ...FLAT, cap: ['3a5a9a', '2d4678', '314c82'], band: '2d4678', peak: '314c82', skin: ['f2c49a'], hair: ['c06a2a'] },
  desertkid_c: { ...CLOTH, cap: ['ece4d0'], skin: ['d8a070'], hair: [] },
  lharWoman_c: { ...CLOTH, cap: ['c84a3a'], skin: ['e0b090'], hair: [] },
  // a Rabbibunny's cap is a piece of a ball round the ball of the head: it turns back round the head's middle, whole
  farmerB_c: { turn: 17, cap: ['8a6a4a', 'b88a10', '604a33'], band: 'b88a10', skin: ['e8d0b8'], hair: [] },
  // the council guard's helmet: its front edge a little up, the peak shorter and level
  keeper_b: { helmet: true, up: 0.082, full: 42, none: 95, len: 0.45, tip: 0.2, cap: ['4a6a5a', '354c40'], skin: ['f0903e'], hair: [] },
  ...(KIRAHAT && { kira: { ...STRAW, cap: ['e8d090', '7f724f'], band: '7f724f', skin: ['e0b090'], hair: ['5a3a1a', '8a5a2a'] } }),
  ...(STRAWHATS && {
    farmerA: { ...STRAW, cap: ['e8d090', '7f724f'], band: '7f724f', skin: ['e0a878', 'd49f72'], hair: ['8a5a2a'] },
    archivist_b: { ...STRAW, brim: 1.988, cap: ['d8c490', '766b4f'], band: '766b4f', skin: ['e0b090', 'd4a788'], hair: ['6a5a4a'] },
    desertkid_b: { ...STRAW, base: 2.051 - 0.347, brim: 1.984 - 0.347, cap: ['d8b860', '766534'], band: '766534', skin: ['d8a070', 'cd986a'], hair: ['2a1a10'] },
  }),
  // Dusa's headcloth covers nothing it should not, but the head came through it at the top's corners: the scalp goes in
  // under it (nobody sees it there), the cloth stays as it is
  ztri4: { sink: 0.02, cap: ['c84a3a', 'a03b2e'], skin: ['c6d2a2'], hair: [] },
};

// One model as loaded. Returns a new model (the file's arrays untouched), or the same one if it is not one of these.
export function caps2312(P0, name, opt = CAPPED[name]) {
  if (!opt || !P0?.si || !P0.eyes?.length) return P0;
  const t0 = performance.now(), P = push(opt.straw ? halved(P0, opt) : P0, opt, name);
  CAPS2312.ms += performance.now() - t0;
  return P;
}
const ink = (P, v) => (P.col[v * 3] << 16) | (P.col[v * 3 + 1] << 8) | P.col[v * 3 + 2], num = (h) => (h == null ? -1 : parseInt(h, 16));
function push(P0, o0, name) {
  const o = { ...o0, cap: o0.cap.map(num), skin: o0.skin.map(num), hair: o0.hair.map(num), band: num(o0.band), peak: num(o0.peak) };
  const P = { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice(), aoMap: P0.own ? P0.aoMap : P0.aoMap && new Map(P0.aoMap) };
  const hb = P0.bones.indexOf('head'), eyeY = P0.eyes[0].pivot[1], cap = [], head = [];
  for (let v = 0, n = P0.pos.length / 3; v < n; v += 3) {
    if (P0.si[v * 4] !== hb || P0.sw[v * 4] < 0.5 || P0.pos[v * 3 + 1] < eyeY - 0.35) continue;
    const c = ink(P0, v);
    if (o.cap.includes(c)) cap.push(v, v + 1, v + 2); else if (o.skin.includes(c) || o.hair.includes(c)) head.push(v);
  }
  if (o.sink) { sunk(P0, P, o, cap, head, eyeY); CAPS2312.stats[name] = { corners: head.length * 3 }; return P; }
  const place = o.turn ? turned(P0, o, cap, head) : o.helmet ? helmet(P0, o, cap) : o.straw ? strawHat(P0, o, cap) : raised(P0, o, cap, head, eyeY);
  // (one place at a time: every corner there moves together, and takes its baked occlusion along)
  const seen = new Map();
  for (const v of cap) {
    const p = at(P0, v), c = ink(P0, v), k = key(p);
    let m = seen.get(c); if (!m) seen.set(c, (m = new Map()));   // (the band and the crown can share a place, and part)
    let q = m.get(k);
    if (!q) {
      m.set(k, (q = place(p, c).map(Math.fround)));
      const f = P0.aoMap?.get(aoKey(p));
      if (f !== undefined) P.aoMap.set(aoKey(q), f);
    }
    for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = q[i];
  }
  if (o.straw) { under(P0, P, o, cap, eyeY); tied(P0, P, o); P.straw = { brim: o.brim, tilt: o.tilt, back: o.back }; } else light(P0, P, cap, eyeY);
  shade(P0, P, cap);
  CAPS2312.stats[name] = { corners: cap.length };
  return P;
}

// ---- a cap on a round head: the front edge up over the brows, the crown rounded between it and the top
function raised(P0, o, cap, head, eyeY) {
  const pts = cap.filter((v) => ink(P0, v) !== o.peak).map((v) => at(P0, v));
  const top = Math.max(...pts.map((p) => p[1])), low = Math.min(...pts.filter((p) => p[2] > 0).map((p) => p[1]));
  const ringZ = pts.filter((p) => p[1] < low + 0.03).map((p) => p[2]), zc = (Math.max(...ringZ) + Math.min(...ringZ)) / 2;
  const ang = (p) => Math.atan2(p[0], p[2] - zc), rad = (p) => Math.hypot(p[0], p[2] - zc);
  // the edge as it was, by angle: its height and its distance from the middle
  const N = 48, edge = Array.from({ length: N }, () => null);
  const byA = pts.map((p) => [ang(p), p]).sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < N; i++) {
    const a = -Math.PI + ((i + 0.5) * 2 * Math.PI) / N;
    for (const [b, p] of byA) { const d = Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); if (d < 0.26 && (!edge[i] || p[1] < edge[i][0] - 1e-4)) edge[i] = [p[1], rad(p)]; }
  }
  const was = (a) => { const x = ((a + Math.PI) / (2 * Math.PI)) * N - 0.5, i = Math.floor(x), t = x - i, A = edge[(i + N) % N], B = edge[(i + 1 + N) % N]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; };
  const skull = headAt(P0, head, zc, low - 0.05), D = Math.PI / 180, lift = (a) => 1 - smooth(o.full * D, o.none * D, Math.abs(a));
  const crown = Math.max(...head.map((v) => Math.max(P0.pos[v * 3 + 1], P0.pos[v * 3 + 4], P0.pos[v * 3 + 7]))) + 0.01;   // (over all of the hair)
  return (p, c) => {
    const a = ang(p), r = rad(p), f = lift(a), [y0, r0] = was(a), y1 = y0 + o.up * f, T = Math.max(crown, top + o.top * f);
    const R1 = Math.max(skull(y1, a), skull(y1 + 0.02, a)) + o.gap, sa = Math.sin(a), ca = Math.cos(a);
    if (c === o.peak) {   // (the peak: from under the edge out, as long as `len` says, its end a little up)
      const w = (r - r0) * (r > r0 ? o.len : 1), q = r0 + (R1 - r0) * f + w;
      return [sa * q, y1 + (p[1] - y0) + Math.max(0, w) * o.tip * f, zc + ca * q];
    }
    const u = Math.min(1, Math.max(0, (p[1] - y0) / (top - y0))), y = y1 + u * (T - y1);
    const out = Math.max(0, r - r0) + (c === o.band ? 0.005 : 0), dome = (R1 + out) * Math.pow(1 - Math.pow(u * 0.985, o.round), 1 / o.round);
    let q = r + (dome - r) * f;
    // (never nearer to the head than 8 mm: no scalp and no hair through it)
    const s = skull(y, a); if (s > 0) q = Math.max(q, s + 0.008);
    return [sa * q, y, zc + ca * q];
  };
}
// the head's own surface (skin and hair, above the eyes), by height and angle: how far out it is from the axis through zc
function headAt(P0, head, zc, from) {
  const T = [];
  for (const v of head) {
    const [A, B, C] = [at(P0, v), at(P0, v + 1), at(P0, v + 2)], hi = Math.max(A[1], B[1], C[1]);
    if (hi > from) T.push({ lo: Math.min(A[1], B[1], C[1]), hi, s: [[A, B], [B, C], [C, A]] });
  }
  return (y, a) => {
    const sa = Math.sin(a), ca = Math.cos(a);
    let best = 0;
    for (const t of T) {
      if (y < t.lo || y > t.hi) continue;
      // (the triangle's cut at this height, a line from p to q; where the ray at this angle crosses it)
      let px = 0, pz = 0, qx = 0, qz = 0, n = 0;
      for (const [A, B] of t.s) {
        if (n > 1 || (A[1] - y) * (B[1] - y) > 0 || A[1] === B[1]) continue;
        const k = (y - A[1]) / (B[1] - A[1]), x = A[0] + (B[0] - A[0]) * k, z = A[2] + (B[2] - A[2]) * k - zc;
        if (n++) { qx = x; qz = z; } else { px = x; pz = z; }
      }
      if (n < 2) continue;
      const dx = qx - px, dz = qz - pz, det = sa * dz - ca * dx;
      if (Math.abs(det) < 1e-9) continue;
      const r = (px * dz - pz * dx) / det, s = (px * ca - pz * sa) / det;
      if (r > best && s >= -1e-6 && s <= 1 + 1e-6) best = r;
    }
    return best;
  };
}
// ---- the head drawn in under what covers it, `sink` (m) clear of it; from the cloth's edge up it eases in over 5 cm
function sunk(P0, P, o, cap, head, eyeY) {
  const zs = cap.map((v) => P0.pos[v * 3 + 2]), zc = (Math.max(...zs) + Math.min(...zs)) / 2, top = Math.max(...cap.map((v) => P0.pos[v * 3 + 1]));
  const cloth = headAt(P0, cap.filter((_, i) => i % 3 === 0), zc, eyeY), seen = new Map();
  for (const t of head) for (let v = t; v < t + 3; v++) {
    const p = at(P0, v); if (p[1] < eyeY + 0.04) continue;
    const k = key(p); let q = seen.get(k);
    if (!q) {
      const a = Math.atan2(p[0], p[2] - zc), r = Math.hypot(p[0], p[2] - zc), y = Math.min(p[1], top - o.sink);
      let d = 0; while (d < 0.05 && cloth(p[1] - d - 0.01, a) > 0) d += 0.01;
      const f = smooth(0, 0.05, d), R = cloth(y, a), to = R > 0 ? Math.min(r, Math.max(0, R - o.sink)) : r, g = r > 1e-6 ? (r + (to - r) * f) / r : 1;
      seen.set(k, (q = [p[0] * g, p[1] + (y - p[1]) * f, zc + (p[2] - zc) * g].map(Math.fround)));
      const w = P0.aoMap?.get(aoKey(p)); if (w !== undefined) P.aoMap.set(aoKey(q), w);
    }
    for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = q[i];
  }
}
// ---- a Rabbibunny's: turned back round the middle of the ball it is a piece of
function turned(P0, o, cap, head) {
  const dome = cap.filter((v) => ink(P0, v) === o.cap[0]).map((v) => at(P0, v));
  const zs = dome.map((p) => p[2]), low = dome.filter((p) => p[1] < Math.min(...dome.map((q) => q[1])) + 0.002);
  // (the ball's middle: on the axis of the edge's ring, under its top by the radius that the ring gives)
  const cz = (Math.max(...zs) + Math.min(...zs)) / 2, top = Math.max(...dome.map((p) => p[1])), h = top - low[0][1], r = Math.max(...low.map((p) => Math.abs(p[0])));
  const R = (h * h + r * r) / (2 * h), cy = top - R, a = (o.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return (p, col) => {
    const k = col === o.band ? 1.045 : 1, y = p[1] - cy, z = (p[2] - cz) * k;   // (the gold band clear of the dome: it cut in and out of it)
    return [p[0] * k, cy + y * c + z * s, cz + z * c - y * s];
  };
}
// ---- the guard's helmet: the front edge up, the peak shorter
function helmet(P0, o, cap) {
  const pts = cap.map((v) => at(P0, v)), top = Math.max(...pts.map((p) => p[1])), D = Math.PI / 180;
  const rim = cap.filter((v) => ink(P0, v) === o.cap[1]).map((v) => at(P0, v)), R = Math.max(...rim.map((p) => Math.hypot(p[0], p[2])));
  const front = Math.max(...rim.map((p) => p[1]));
  return (p) => {
    const r = Math.hypot(p[0], p[2]), a = Math.atan2(p[0], p[2]), f = 1 - smooth(o.full * D, o.none * D, Math.abs(a));
    const u = smooth(0, 0.75, (p[1] - front) / (top - front)), w = r > R + 0.002 ? (r - R) * o.len : r - R, q = r > R + 0.002 ? (R + w) / r : 1;
    return [p[0] * q, p[1] + o.up * f * (1 - u) + (r > R + 0.002 ? w * o.tip : 0), p[2] * q];
  };
}

// ---- a straw hat that was a ball with a board through it: the ball's lower half away, then the rest set on the head as one piece
const BRIM_R = 0.3;   // (what is further out than this is the brim)
function halved(P0, o) {
  const hat = num(o.cap[0]), hb = P0.bones.indexOf('head'), n = P0.pos.length / 9, keep = [];
  for (let t = 0; t < n; t++) {
    const v = t * 3, q = [0, 1, 2].map((k) => at(P0, v + k));
    if (!(ink(P0, v) === hat && P0.si[v * 4] === hb && q.every((p) => p[1] < o.base + 1e-3 && Math.hypot(p[0], p[2]) < BRIM_R))) keep.push(t);
  }
  const P = { ...P0, tris: P0.tris - (n - keep.length) };
  for (const [k, w] of [['pos', 9], ['nrm', 9], ['col', 9], ['si', 12], ['sw', 12]]) { const A = P0[k], B = new A.constructor(keep.length * w); let i = 0; for (const t of keep) for (let j = t * w; j < (t + 1) * w; j++) B[i++] = A[j]; P[k] = B; }
  return P;
}
function strawHat(P0, o, cap) {
  const pts = cap.map((v) => [ink(P0, v), at(P0, v)]), ball = pts.filter(([c, p]) => c !== o.band && Math.hypot(p[0], p[2]) < BRIM_R).map((e) => e[1]), brim = pts.filter(([c, p]) => c !== o.band && Math.hypot(p[0], p[2]) >= BRIM_R).map((e) => e[1]), tie = pts.filter(([c]) => c === o.band).map((e) => e[1]);
  const mid = (A, i) => (Math.max(...A.map((p) => p[i])) + Math.min(...A.map((p) => p[i]))) / 2, yb = mid(brim, 1), zc = mid(brim, 2), half = Math.max(...brim.map((p) => p[1])) - yb, ty = mid(tie, 1), tz = mid(tie, 2);
  // the crown's outline (its corners), by height over its foot: across and along the head
  const rows0 = Math.min(...ball.map((p) => p[1]));
  const rows = [...new Set(ball.map((p) => p[1]))].sort((a, b) => a - b).map((y) => { const R = ball.filter((p) => p[1] === y); return [y - rows0, Math.max(...R.map((p) => Math.abs(p[0]))), Math.max(...R.map((p) => Math.abs(p[2] - zc)))]; });
  function wide(h) { for (let i = 1; i < rows.length; i++) if (h <= rows[i][0]) { const [a, b] = [rows[i - 1], rows[i]], t = Math.max(0, (h - a[0]) / (b[0] - a[0])); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } return [0, 0]; }
  const c = Math.cos(o.tilt), s = Math.sin(o.tilt), round = 1 / Math.cos(Math.PI / 12);   // (the ribbon has twelve corners: its sides clear the crown, not only they)
  return (p, col) => {
    let x = p[0], h = p[1] - yb, z = p[2] - zc;
    if (col === o.band) {
      const a = Math.atan2(p[0], p[2] - tz), up = p[1] > ty ? 0.045 : 0.002, [wx, wz] = wide(up); h = half + up;
      x = Math.sin(a) * (wx + o.clear) * round; z = Math.cos(a) * (wz + o.clear) * round;
    } else if (Math.hypot(p[0], p[2]) < BRIM_R) h = half - 0.002 + (p[1] - rows0);   // (the crown's foot in the brim)
    else { x *= o.wide; z *= o.wide; }
    return [x, o.brim + h * c + z * s, zc - o.back + z * c - h * s];
  };
}
// the ponytail's root, which stood up into the hat: its corners down to a plane under the brim, each straight along the hat's own axis
function tied(P0, P, o) {
  const T = ['tail0', 'tail1'].map((b) => P0.bones.indexOf(b)), c = Math.cos(o.tilt), s = Math.sin(o.tilt), A = [];
  for (let v = 0, n = P0.pos.length / 3; v < n; v++) if (T.includes(P0.si[v * 4])) A.push(v);
  let top = -1, z0 = 0; for (const v of A) if (P0.pos[v * 3 + 1] > top) { top = P0.pos[v * 3 + 1]; z0 = P0.pos[v * 3 + 2]; }   // (the knot: under its highest corner)
  for (const v of A) {
    const p = at(P0, v), y = p[1] - o.brim, z = p[2] + o.back, h = y * c - z * s, f = z * c + y * s, lim = -o.tail[0] - o.tail[1] * Math.max(0, z0 - p[2]);
    if (h <= lim) continue;
    const q = [p[0], o.brim + lim * c + f * s, -o.back + f * c - lim * s].map(Math.fround), w = P.aoMap?.get(aoKey(p));
    if (w !== undefined) P.aoMap.set(aoKey(q), w);
    for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = q[i];
  }
}
// the head that came out from under the ball, all round: its baked occlusion eased back to open air, a little dark by the brim
function under(P0, P, o, cap, eyeY) {
  if (!P.aoMap) return;
  const mine = new Set(cap), t = Math.tan(o.tilt);
  for (let v = 0, n = P0.pos.length / 3; v < n; v++) {
    const p = at(P0, v), d = o.brim + (p[2] + o.back) * t - p[1];
    if (mine.has(v) || p[1] < eyeY - 0.06 || d < 0) continue;
    const k = aoKey(p), f = P.aoMap.get(k); if (f !== undefined) P.aoMap.set(k, Math.max(f, 0.62 + 0.38 * smooth(0, 0.06, d)));
  }
}

// the skin that has come out from under the cap: its baked occlusion eased back to open air, still a little dark by the edge
function light(P0, P, cap, eyeY) {
  if (!P.aoMap) return;
  const rim = new Map();
  for (const v of cap) { const p = at(P, v); if (p[2] < 0) continue; const k = Math.round(p[0] * 40); if (!rim.has(k) || p[1] < rim.get(k)) rim.set(k, p[1]); }
  const edge = (x) => { let y = Infinity; for (let k = Math.round(x * 40) - 1; k <= Math.round(x * 40) + 1; k++) if (rim.has(k)) y = Math.min(y, rim.get(k)); return y; };
  const mine = new Set(cap);
  for (let v = 0, n = P0.pos.length / 3; v < n; v++) {
    if (mine.has(v)) continue;
    const p = at(P0, v);
    if (p[2] < 0.03 || p[1] < eyeY - 0.06) continue;
    const k = aoKey(p), f = P.aoMap.get(k), y = edge(p[0]);
    if (f === undefined || y === Infinity) continue;
    P.aoMap.set(k, Math.max(f, 0.62 + 0.38 * smooth(0, 0.05, y - p[1])));
  }
}
// the normals as they were shared: corners at one place that had one normal have one again, of the faces as they are now
function shade(P0, P, cap) {
  const g = new Map();
  for (let i = 0; i < cap.length; i += 3) {
    const v = cap[i], n = cross(sub(at(P, v + 1), at(P, v)), sub(at(P, v + 2), at(P, v)));
    for (let j = v; j < v + 3; j++) {
      const k = key(at(P, j));
      let l = g.get(k); if (!l) g.set(k, (l = []));
      const m = [P0.nrm[j * 3], P0.nrm[j * 3 + 1], P0.nrm[j * 3 + 2]];
      let e = l.find((x) => dot(x.m, m) > 0.995); if (!e) l.push((e = { m, s: [0, 0, 0], v: [] }));
      for (let q = 0; q < 3; q++) e.s[q] += n[q];
      e.v.push(j);
    }
  }
  for (const l of g.values()) for (const e of l) {
    if (Math.hypot(...e.s) < 1e-12) continue;
    const n = norm(e.s);
    for (const j of e.v) for (let q = 0; q < 3; q++) P.nrm[j * 3 + q] = n[q];
  }
}
