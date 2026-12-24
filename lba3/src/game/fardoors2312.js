// DOORS-2312: what stands behind the doorway of a room's far wall.
//
// A room's two far walls are seen from inside, so their doorways are looked THROUGH. In 113 of them there was nothing
// there: the black behind the world, or one flat dark plane. Now each shows where it leads: outside, the doorstep and the
// ground of that place by the hour; into another room, a short return of its wall and its floor in lamplight.
//
// The rooms' camera never turns (yaw 45°, pitch 0.58) and stands 90 m off, so through a doorway the eye goes out and
// DOWN: a step out of the wall takes it a step sideways and 0.93 of a step lower. It meets the ground within 2.6 m and
// never sees a horizon. So the ground is a slanted strip, cut along the eye's own line: seen through the doorway only,
// never past the wall's end or over its top. Nothing here is a view that is not there: just the ground one would tread.
//
// Drawn: one unlit material for outside (it darkens with the night), one for indoors; a room adds one draw for each kind
// it has. No light, no shadow, no collider, no floor (roomfloor and exits as before). ?doors=old: as before.
import * as THREE from 'three';
import { M, canvasTex } from './props.js';
import { LSKY } from '../engine/lightsky.js';

// (doors2312.js's switch, read here: that file imports interiors.js, which imports this one)
export const FARDOORS2312 = typeof location === 'undefined' ? !globalThis.__doorsOld : !/[?&]doors=old\b/.test(location.search);
const DROP = Math.tan(0.58) / Math.cos(Math.PI / 4);   // the eye's fall for each metre out of the wall

// ---------------------------------------------------------------- the grounds outside
// base: the ground; slab: the doorstep and the path; paved: from side to side; pebble, tuft: what lies beside the path; hour: it knows the night
const G = {
  desert: { base: '#cda468', slab: '#b99a70', pebble: '#a98a60', tuft: '#8f8a48', hour: true },
  snow: { base: '#d6dee6', slab: '#a3a5a8', pebble: '#8f959c', hour: true },
  town: { base: '#756f63', slab: '#a59d8d', paved: true, stone: [0.5, 0.36], hour: true },
  isle: { base: '#94806a', slab: '#a8957e', pebble: '#7f6f5c', tuft: '#6f7a4a' },
};
// ---------------------------------------------------------------- the rooms beyond
// floor, joint: its floor's tones; wall, foot: its wall and the band along its foot; tile: how its floor is laid (m), brick: row by row half a tile along
const I = {
  tiles: { floor: '#c9935f', joint: '#9c6c46', wall: '#e2cba0', foot: '#6b4a30', tile: [0.5, 0.5] },
  court: { floor: '#d4c3a0', joint: '#b09f7e', wall: '#e6d2ac', foot: '#8a5a3c', tile: [0.6, 0.6] },
  base: { floor: '#8d8577', joint: '#6c665a', wall: '#8f97a0', foot: '#3c6a72', tile: [0.9, 0.45], brick: true, spread: 0.22 },
  school: { floor: '#b9a788', joint: '#97886e', wall: '#d8ccb2', foot: '#5f6f74', tile: [0.7, 0.7] },
  planks: { floor: '#b07f4e', joint: '#6d4a2c', wall: '#dcc8a0', foot: '#6b4a30', tile: [1.6, 0.22], brick: true, spread: 0.2 },
  plates: { floor: '#7d878c', joint: '#5f696e', wall: '#8c979c', foot: '#4c5a60', tile: [0.8, 0.8] },
  hive: { floor: '#c8923c', joint: '#8a5a1c', wall: '#d8a850', foot: '#a87428', tile: [0.45, 0.4] },
  dunes: { floor: '#b8a078', joint: '#8a7452', wall: '#b39a72', foot: '#8c7650', tile: [0.7, 0.5] },
};
// where a doorway leads, by its exit: a room's id (`room`) or a landing's key (`to`). One not listed here is left as it
// was, and tests/fardoors2312.mjs says so
const TO = {
  // from room to room
  'R:esmerlobby': ['in', 'base'], 'R:esmerdorm': ['in', 'base'], 'R:school': ['in', 'school'], 'R:tavern': ['in', 'planks'],
  'R:mq_nest': ['in', 'hive'], 'R:hc_court': ['in', 'court'], 'R:hc_wbath': ['in', 'tiles'], 'R:hc_mbath': ['in', 'tiles'],
  'cond-a': ['in', 'plates'], 'cond-out': ['in', 'dunes'], 'valves-out': ['in', 'tiles'],
  'up-council': ['in', 'planks'], 'up-archive': ['in', 'planks'], 'council-out': ['in', 'planks'], 'archive-out': ['in', 'planks'],
  // to the open air
  'R:bl_arches': ['out', 'isle'], 'R:bl_gardens': ['out', 'isle'],
  'e202-out': ['out', 'desert'], 'obs-out': ['out', 'snow'], 'ham_hall-out': ['out', 'snow'], 'kc_goats-out': ['out', 'snow'],
  'bazoo-out': ['out', 'town'], 'pump-out': ['out', 'town'], 'baggage-out': ['out', 'town'], 'kc-fort-n': ['out', 'town'],
  'ticket-out': ['out', 'town'], 'pharmacy-out': ['out', 'town'], 'cschool-out': ['out', 'town'], 'tavern-out': ['out', 'town'], 'nbrhouse-out': ['out', 'town'], 'nellhouse-out': ['out', 'town'],
  'kc_pump-out': ['out', 'town'], 'kc_mill-out': ['out', 'town'], 'up-down': ['out', 'isle'], 'archive-gallery': ['out', 'isle'],
  'zcell-out': ['out', 'isle'], 
};
const HOMES = [[/^ih_ham_/, 'snow'], [/^ih_(kesh|post|house|s\d|hall|hacienda)/, 'desert'], [/^zh_/, 'isle'], [/^ih_/, 'isle']];
// the doorways left as they were, and why (room>exit)
export const LEFT = {
  'baggage>R:bagdown': 'the goods lift stands behind it', 'terminal>terminal-gate': 'its own daylight stands behind it', 'zterminal>zterminal-gate': 'its own painted landing pad',
  'otrhotel>otrhotel-out': 'its own painted plaza', 'otrbar>otrbar-out': 'its own painted harbour', 'celtemple>celtemple-out': 'its own painted stair up',
  'baggage>no exit': 'the back store: its own leaf stands in it', 'condA>no exit': 'the hangar door, shut until the steam runs',
  'kc_tunnel>no exit': 'the iron-framed side way: no way through', 'hc_secret>no exit': 'the passage of the plan: no way through', 'otrhotel>no exit': 'the two tall doors to the hotel: no way through',
};
export function leadsTo(e) {
  const key = e.room ? 'R:' + e.room : e.to;
  if (TO[key]) return TO[key];
  if (/-out$/.test(key || '')) for (const [re, g] of HOMES) if (re.test(key)) return ['out', g];
  return null;
}

// ---------------------------------------------------------------- the two materials
const DAY = new THREE.Color('#ffffff'), NIGHT = new THREE.Color('#4a5c92');
// (a fine grain, mirrored at its edges: a repeating picture would be laid out again by engine/tex1712.js)
const grain = () => canvasTex(128, 128, (x) => {
  x.fillStyle = '#f4f4f4'; x.fillRect(0, 0, 128, 128); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 90; i++) { const v = 205 + r() * 50 | 0; x.fillStyle = `rgba(${v},${v},${v},0.5)`; x.beginPath(); x.ellipse(r() * 128, r() * 128, 3 + r() * 12, 2 + r() * 7, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 700; i++) { const v = r() < 0.5 ? 170 : 255; x.fillStyle = `rgba(${v},${v},${v},0.35)`; x.fillRect(r() * 128, r() * 128, 1 + r(), 1 + r()); }
});
const unlit = (key) => M(key, () => { const t = grain(); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; const m = new THREE.MeshBasicMaterial({ map: t, vertexColors: true }); m.userData.noShadow = true; return m; });
const OUT = () => unlit('fardoor_out'), IN = () => unlit('fardoor_in');

// ---------------------------------------------------------------- the drawing
const c0 = new THREE.Color(), rnd = (n) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5; return s - Math.floor(s); };
// one flat sheet of quads in the wall's own frame, each cut to the strip the eye sees through the doorway
class Sheet {
  constructor(p, side, L) {
    this.s = side; this.y = p.y0; this.h = p.h; this.p = []; this.n = []; this.u = []; this.c = [];
    // the strip's two edges at the wall: a little behind the jambs, never past the wall's own ends
    this.a = Math.max(p.at - p.w / 2 - 0.14, 0.1); this.b = Math.min(p.at + p.w / 2 + 0.14, L - 0.1);
    this.wide = [Math.min(0.1, this.a / 3), Math.min(0.1, (L - this.b) / 3)];   // (how much each edge opens for each metre out: the long lens's spread)
  }
  tri(P, N, C) { for (let i = 1; i + 1 < P.length; i++) for (const q of [P[0], P[i], P[i + 1]]) { this.p.push(q[0], q[1], q[2]); this.n.push(...N); this.u.push(q[3], q[4]); const c = C(q); this.c.push(c.r, c.g, c.b); } }
  // the floor from x0..x1, d0..d1 (d: metres out of the wall), tone(d) a factor
  floor(x0, x1, d0, d1, dy, col, tone) {
    const s = this.s, [ea, eb] = this.wide;
    let P = [[x0, d0], [x1, d0], [x1, d1], [x0, d1]];
    P = cut(P, (q) => q[0] - s * q[1] - (this.a - ea * q[1])); P = cut(P, (q) => this.b + eb * q[1] - (q[0] - s * q[1]));
    if (P.length < 3) return;
    c0.set(col); const base = c0.clone();
    this.tri(P.map(([x, d]) => [x, this.y + dy, -d, x * 0.9, d * 0.9]), [0, 1, 0], (q) => base.clone().multiplyScalar(tone(-q[2])));
  }
  // the side wall one sees going in, at x, from d0 to d1, y0..y1, its top cut under the eye's line
  wall(x, d0, d1, y0, y1, col, tone) {
    const top = this.h + 0.12; let P = [[d0, y0], [d1, y0], [d1, y1], [d0, y1]];
    P = cut(P, (q) => top - (q[1] + DROP * q[0])); if (P.length < 3) return;
    c0.set(col); const base = c0.clone(), v = P.map(([d, y]) => [x, this.y + y, -d, d * 0.9, y * 0.9]);
    if (this.s > 0) v.reverse();
    this.tri(v, [-this.s, 0, 0], (q) => base.clone().multiplyScalar(tone(-q[2], q[1] - this.y)));
  }
  // a flat worn stone: eight uneven sides, its near edge lit; cut in two at the shadow's line
  slab(x, d, w, l, n, col, tone, line, far) {
    const P = []; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * Math.PI * 2, m = 0.92 + 0.12 * rnd(n * 17 + i), sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), q = 0.45 * sq + 0.55; P.push([x + Math.cos(a) * w / 2 * m * q, d + Math.sin(a) * l / 2 * m * q]); }
    c0.set(col); const base = c0.clone();
    for (const [dy, k, f] of [[-0.022, 0.62, 1], [-0.008, 1, 0.94]]) for (const near of [true, false]) {
      let Q = P.map(([a, b]) => [x + (a - x) * f, d + (b - d) * f + (f === 1 ? -0.012 : 0)]); Q = cut(Q, (q) => (near ? line - q[1] : q[1] - line)); Q = cut(Q, (q) => far - q[1]); Q = cut(Q, (q) => q[0] - this.s * q[1] - (this.a - this.wide[0] * q[1])); Q = cut(Q, (q) => this.b + this.wide[1] * q[1] - (q[0] - this.s * q[1]));
      if (Q.length < 3) continue; const t = near ? (q) => tone(Math.min(q, line - 1e-4)) : (q) => tone(Math.max(q, line + 1e-4));
      this.tri(Q.map(([a, b]) => [a, this.y + dy, -b, a * 0.9, b * 0.9]), [0, 1, 0], (q) => base.clone().multiplyScalar(k * t(-q[2])));
    }
  }
  // a pebble: a low six-sided mound, its light side and its dark one
  stone(x, d, r, col, k) {
    c0.set(col); const base = c0.clone(), P = []; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + d; P.push([x + Math.cos(a) * r * 1.2, this.y - 0.03, -d + Math.sin(a) * r, i * 0.2, d]); }
    for (let i = 0; i < 6; i++) { const q = P[(i + 1) % 6], m = 0.72 + 0.4 * (0.5 + 0.5 * Math.cos(i / 6 * Math.PI * 2 + d - 0.8)); this.tri([[x, this.y - 0.03 + r * 0.8, -d, 0.5, d], q, P[i]], [0, 1, 0], () => base.clone().multiplyScalar(m * k)); }
  }
  // a tuft of grass: five blades, each turned to the eye
  tuft(x, d, h, col, side, n) {
    c0.set(col); const base = c0.clone();
    for (let i = 0; i < 5; i++) {
      const a = (i - 2) * 0.34 + rnd(i + n) * 0.2, l = h * (0.7 + 0.5 * rnd(i * 3 + n)), bx = x + (i - 2) * 0.025, r = 0.016, ex = -side;   // (ex: the eye stands to +x of a back wall, to -x of a left one, and into the room)
      const A = [bx - r, this.y - 0.03, -d - ex * -r, i, 0], C = [bx + r, this.y - 0.03, -d - ex * r, i, 0], T = [bx + Math.sin(a) * l * 0.7, this.y - 0.03 + l * Math.cos(a), -d - ex * Math.sin(a) * l * 0.7, i, 1];
      this.tri([A, C, T], [0, 1, 0], (q) => base.clone().multiplyScalar(q[4] ? 1.15 : 0.62));
    }
  }
  geo() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.BufferAttribute(new Float32Array(a), n);
    g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('color', f(this.c, 3)); g.userData.keepUV = true;
    return g;
  }
}
function cut(P, f) {   // (the part of a flat shape where f ≥ 0)
  const out = [];
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b); if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const k = fa / (fa - fb); out.push(a.map((v, j) => v + (b[j] - v) * k)); } }
  return out;
}
const smooth = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
// paving laid in rows across the way out; brick: every other row half a stone along; each stone a shade of its own
function paving(S, x0, x1, d0, d1, w, l, gap, col, tone, spread, seed, brick = true) {
  let r = 0;
  for (let d = d0; d < d1 - 0.05; d += l, r++) {
    const off = brick ? (r % 2) * w * 0.5 : 0;
    for (let i = Math.floor((x0 - off) / w); i * w + off < x1; i++) {
      const j = rnd(i * 13 + r * 57 + seed); c0.set(col).multiplyScalar(1 - spread / 2 + spread * j);
      S.floor(Math.max(x0, i * w + off + gap), Math.min(x1, (i + 1) * w + off - gap), d + gap, Math.min(d1, d + l) - gap, -0.012, '#' + c0.getHexString(), tone);
    }
  }
}
// outside: the doorstep, the path that leads off from it, the ground on either side with its stones and grass. The wall
// keeps the first stride in its own shadow; past that line the place's daylight
function outside(S, p, t, side, g, far) {
  const x0 = p.at - 6, x1 = p.at + 6, step = t + 0.4, line = t + 0.95, sd = p.at * 7 + p.w;
  const shade = (q) => 0.52 + 0.1 * smooth((q - t) / 0.5), sun = (q) => 0.97 + 0.05 * Math.sin(q * 4 + sd);
  const lay = (fn) => { fn(0, line, shade); fn(line, far, sun); };   // (each piece in two: in the shadow, and out of it)
  lay((a, b, k) => S.floor(x0, x1, Math.max(t - 0.03, a), b, -0.03, g.base, k));
  S.floor(p.at - p.w / 2 - 0.3, p.at + p.w / 2 + 0.3, t - 0.02, step, 0, g.slab, (q) => shade(q) * 1.12);
  if (g.paved) {   // a town, a deck: laid from side to side
    const [w, l] = g.stone; let r = 0;
    for (let d = step + 0.03; d < far; d += l, r++) for (let i = Math.floor(x0 / w); i * w < x1; i++) {
      const j = rnd(i * 13 + r * 57 + sd), j2 = rnd(i * 31 + r * 17 + sd), a = i * w + (r % 2) * w * 0.5; c0.set(g.slab).multiplyScalar(0.88 + 0.2 * j); const col = '#' + c0.getHexString();
      lay((q0, q1, k) => { const u = Math.max(d + 0.015, q0), v = Math.min(d + l - 0.015, q1); if (v - u > 0.01) S.floor(a + 0.015 + 0.01 * j2, a + w - 0.015, u, v, -0.014, col, k); });
    }
    return;
  }
  // flat stones leading off from the step, along the way the eye goes: no two alike, bare ground between
  let d = step + 0.05;
  for (let i = 0; d < far + 0.2; i++) {
    const l = 0.34 + 0.16 * rnd(i * 5 + sd), w = p.w * (0.42 + 0.22 * rnd(i * 9 + sd)), u = p.at + p.w * (0.1 * (i % 2 ? 1 : -1)) + side * (0.95 * d - 0.05);
    c0.set(g.slab).multiplyScalar(0.9 + 0.2 * rnd(i * 3 + sd)); S.slab(u, d + l / 2, w, l, 0.02 + i, '#' + c0.getHexString(), (q) => (q < line ? shade(q) : sun(q)), line, far);
    d += l + 0.07;
  }
  // on the ground beside the path, where the eye goes out over it: u across the doorway (0..1), d metres out
  for (let i = 0; i < 9; i++) {
    const u = 0.06 + 0.5 * rnd(i * 7 + sd), d = Math.min(far - 0.25, t + p.w * (0.35 + u * 0.9) + 0.25 + rnd(i * 3 + sd) * 1.3), ue = side < 0 ? u : 1 - u, x = p.at - p.w / 2 + ue * p.w + side * d;
    if (i < 6) S.stone(x, d, 0.035 + 0.06 * rnd(i * 11 + sd), g.pebble, d < line ? 0.6 : 1); else if (g.tuft) S.tuft(x, d, 0.16 + 0.08 * rnd(i + sd), g.tuft, side, i);
  }
}
// indoors: a short return of the next room's wall with its skirting, and its floor in lamplight
function inside(S, p, t, side, g, far) {
  const x0 = p.at - 6, x1 = p.at + 6, end = t + 0.45, xw = p.at + side * p.w / 2;
  const tone = (q) => 0.46 + 0.54 * smooth((q - t + 0.05) / 1.1);   // (dim in the thickness of the wall, then the room's lamps)
  S.floor(x0, x1, t - 0.03, far, -0.024, g.joint, tone);
  paving(S, x0, x1, t - 0.02, far, g.tile[0], g.tile[1], 0.007, g.floor, tone, g.spread ?? 0.1, p.at * 5, !!g.brick);
  const wt = (q, y) => (0.5 + 0.28 * smooth((q - t) / 0.45)) * (0.84 + 0.16 * Math.min(1, y / 1.2));
  S.wall(xw, t, end, 0.16, p.h + 3, g.wall, wt); S.wall(xw, t, end, -0.02, 0.16, g.foot, wt);
}

// The same behind a doorway whose wall is not cut (the School's great arch stands on a solid one): what the eye would see
// through it, drawn on the wall's own face. The rooms' camera never turns, so each corner is simply slid along the eye's
// line to the face. In the current frame of the kit: x along the wall, the face at z 0; arch: a round head on top of h
export function wayOnWall(k, { at = 0, w, h, t = 0.5, side, arch = false, place, reveal = '#8d8a84' }) {
  if (!FARDOORS2312) return false;
  const H = h + (arch ? w / 2 : 0), O = 100, p = { at: O, w, h: H, y0: 0 }, S = new Sheet(p, side, Infinity), far = (H + 0.12) / DROP, xw = O + side * w / 2;   // (O: well along a wall without ends)
  S.floor(O - 6, O + 6, 0, t, 0, reveal, (q) => 0.95 - 0.35 * q / t); S.wall(xw, 0, t, 0, H + 3, reveal, (q) => 0.8 - 0.3 * q / t);
  inside(S, p, t, side, I[place], far);
  const R = []; if (arch) for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI; R.push([O + Math.cos(a) * w / 2, h + Math.sin(a) * w / 2]); } else R.push([O + w / 2, h], [O - w / 2, h]);
  R.push([O - w / 2, 0], [O + w / 2, 0]);
  const out = new Sheet(p, side, Infinity), F = (a, b) => (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]);
  for (let i = 0; i < S.p.length; i += 9) {
    let P = [0, 3, 6].map((o) => { const j = i + o, v = j / 3, D = -S.p[j + 2]; return [S.p[j] - side * D, S.p[j + 1] + DROP * D, D, S.u[v * 2], S.u[v * 2 + 1], S.c[j], S.c[j + 1], S.c[j + 2]]; });
    for (let e = 0; e < R.length && P.length > 2; e++) P = cut(P, F(R[e], R[(e + 1) % R.length]));
    for (let e = 1; e + 1 < P.length; e++) { const T = [P[0], P[e], P[e + 1]], a = (T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]); if (Math.abs(a) < 1e-7) continue; if (a < 0) T.reverse();
      for (const q of T) { out.p.push(q[0] - O + at, q[1], 0.03 - q[2] * 0.004); out.n.push(0, 0, 1); out.u.push(q[3], q[4]); out.c.push(q[5], q[6], q[7]); } }
  }
  k.add(out.geo(), IN()); return true;
}

// a doorway of a far wall, met in opening(): kept until the room is finished, when its exits are known
export function farDoor(B, p, t, side, L) { (B.farDoors ||= []).push({ p, t, side, L, m: B.k.top.clone() }); }
// true: this doorway's flat plane (or its nothing) is what we replace; a painted view stays
export const plainView = (p) => !p.view || (!p.view.tile && !p.view.map);

const v3 = new THREE.Vector3();
// the room's exit a doorway belongs to: the nearest within a step of it
export function exitAt(B, d) {
  v3.set(d.p.at, 0, 0).applyMatrix4(d.m); let best = null, bd = 1.7;
  for (const e of B.room.exits || []) { const q = Math.hypot(e.x - B.cx - v3.x, e.z - B.cz - v3.z); if (q < bd) { bd = q; best = e; } }
  return best;
}
export function finishFarDoors(B) {
  let out = false, hour = false; const k = B.k;
  for (const d of B.farDoors || []) {
    const { p, t, side, L } = d, e = exitAt(B, d), to = e && leadsTo(e);
    k.stack.push(d.m);
    if (!to) { if (p.view) k.add(new THREE.PlaneGeometry(p.w + 0.3, p.h + 0.3), p.view, p.at, p.y0 + p.h / 2, -t - 0.05); k.pop(); continue; }   // (leads nowhere, or not ours: as it was)
    const S = new Sheet(p, side, L), far = (p.h + 0.12) / DROP;
    if (to[0] === 'out') { const g = G[to[1]]; out = true; hour ||= !!g.hour; outside(S, p, t, side, g, far); k.add(S.geo(), OUT()); }
    else { inside(S, p, t, side, I[to[1]], far); k.add(S.geo(), IN()); }
    d.sheets = [S.p];
    k.pop();
  }
  if (out) { const m = OUT(); B.room.updaters.push(() => { m.color.copy(DAY).lerp(NIGHT, hour ? LSKY.night || 0 : 0); }); }   // (the one material, so each room sets it as it is)
}
