// TEMPLE-163 (ORDER-163 phase 1; docs/lba-maturity/TEMPLE-163-brief.he.md, TEMPLE-163.md): "the last tour" in the Temple
// of Bù, the places. Twelve years after LBA2 the temple was a tour site for years, then shut eleven years ago; now the
// Project's drill bores near it and every few seconds its three kicks shake the old stones: the tour cart's bell rings by
// itself, dust falls from the arches. Our own art only (LBA2's plans give the layout; nothing of its bricks or pictures).
//
// In butemple (S11, the grid of temple161plan.js with TEMPLE-163's patch: the ramp to the east floor fallen in):
//   א the tour station at the west end of the great hall's trench: the cart (its brake on, the switch's lever wedged
//     under its front wheel), the buffer, the boarding deck, the bell on its bracket, the tour map with the Project's
//     sticker, a ticket on the cart's seat, the call post
//   ב the line: out along the trench past the split stop to the split (its box, the lever's socket, the mechanical arrow,
//     the big round plate on a gantry over the main line: struck, the blades throw to the main line for a few seconds);
//     the main line under the fallen lintel (duck), over the landing's lip and down the Project's trestle to the far
//     platform on the east floor; the loop north, west and south back to the station (the souvenir kiosk ahead of it);
//     the Project's ladder from the east floor up to the landing (rolled up until the first arrival)
//   ג on the east floor: the route board (the painted tour over the old line) with the ticket frame on its string; the
//     wheel, the jar and the arch behind it (the service door into the catacombs) in a line south of it; two other arches,
//     another wheel and another jar; the hatch of the Project's ladder down into the catacombs (shut until opened below)
//   ו the snakes' court: the stone guardian kneeling at its crack, the two buttresses on the east rim with the drill pipe
//     between them and its clamp ring, the cracked arch at the court's north (rubble under it until the guardian holds it)
//   ז the relief model beside the great relief: Twinsun in section, five vents, the vanes, the crystals, the fault, a lever
// bu_cata (C163): the catacombs (ד); bu_old (O163): the tour's old last room (ה).
// CONTRACT (story/temple163.js reads): R.t163 of each room; the ball targets in R.ballTargets (the story sets onHit)
import { HOLES, opening, rect, inPit } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)
import { DOORS2312, SHAFTS2312, hatch2312, mouth2312 } from './doors2312.js';
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex } from './props.js';
import { glowSprite } from './interiors.js';
import { CELL, TEMPLE163, TLEVER, MAZESHUT, NOLENS } from './temple161plan.js';
import { TEMPLE163B, old163b, cata163b } from './temple163b.js';   // (phase 2: the end bells in the last room)
const GUARDTALL = typeof location === 'undefined' || !/[?&]guardian=old\b/.test(location.search);   // (story/guardian2312.js GUARDIAN)
export { TEMPLE163 };

// ---------------------------------------------------------------- the places, in butemple's cells (i east, j south)
export const P163 = {
  S0: [10.5, 14.5], cart0: [14.5, 14.5], J: [19.5, 14.5], SS: [23.5, 14.5], SP: [27.5, 14.5], FP: [53.5, 14.5],
  deck: [11.5, 16.25], fdeck: [53.5, 15.95], callS: [13.6, 16.3], callF: [55.2, 15.8], bell: [9.3, 15.9],
  box: [26.6, 16.25], gantry: [30.6, 14.5], lintel: [35.4, 14.5], lip: [37.5, 14.5], trestleEnd: [49.5, 14.5],
  ladderTop: [36.6, 17.5], ladderFoot: [38.9, 17.5], kiosk: [32.2, 5.0],
  // (three narrow arches against the floor's west wall, which faces the play camera; the row east to west along row 33: the
  //  wheel, the jar, the middle arch with the door; the decoys: a jar before the north arch, a wheel before the south one)
  board: [51.5, 16.95], wheel: [52.0, 33.3], jar: [45.0, 33.3], door: [39.0, 33.3], wheel2: [41.0, 35.7], jar2: [41.0, 30.9], arches: [30.9, 33.3, 35.7],
  hatch: [56.6, 31.2],
  // (FIX-163: the guardian half as big again: its post a little south, off the north rim; it holds the arch from the
  //  court's side, east of the way through, its hands under the lintel)
  post: [38.6, 47.2], A: [42.45, 48.4], B: [42.45, 53.1], pipe: [42.72, 50.75], arch: [41.0, 44.5], holdAt: [42.15, 46.1],
  model: [24.6, 2.9], modelLever: [26.5, 3.5], relief: [18.5, 2.3],
};
const rnd = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// a canvas texture painted once
const tex = (w, h, draw) => canvasTex(w, h, draw);
// the tour map at the station: the route over the old temple, the Project's sticker across it
function tourMapTex() {
  return tex(512, 320, (x, w, h) => {
    x.fillStyle = '#e2d2b0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(110,80,50,${(i % 5) * 0.025})`; x.fillRect((i * 89) % w, (i * 53) % h, 7, 3); }
    x.fillStyle = '#5a3a2a'; x.font = 'bold 30px serif'; x.fillText('THE TOUR · DOWNSTAIRS', 24, 40);
    x.strokeStyle = '#6a4a3a'; x.lineWidth = 6; x.strokeRect(30, 70, 300, 190); x.strokeRect(330, 110, 150, 150);
    x.setLineDash([14, 9]); x.strokeStyle = '#b8402a'; x.lineWidth = 6; x.beginPath(); x.moveTo(60, 230); x.lineTo(250, 230); x.lineTo(300, 140); x.lineTo(400, 140); x.lineTo(420, 240); x.stroke(); x.setLineDash([]);
    for (const [cx, cy] of [[60, 230], [250, 230], [420, 240]]) { x.fillStyle = '#b8402a'; x.beginPath(); x.arc(cx, cy, 10, 0, 7); x.fill(); }
    x.fillStyle = '#5a3a2a'; x.font = '18px serif'; x.fillText('station', 40, 260); x.fillText('the switch', 210, 258); x.fillText('the east floor', 360, 275);
    // the Project's sticker, slapped on crooked: the drill's site over the east floor
    x.save(); x.translate(380, 105); x.rotate(-0.18);
    x.fillStyle = '#e8762a'; x.fillRect(-90, -34, 180, 68); x.strokeStyle = '#2a1a10'; x.lineWidth = 4; x.strokeRect(-86, -30, 172, 60);
    x.fillStyle = '#2a1a10'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText('PROJECT · BORE 3', 0, -4); x.font = 'bold 15px sans-serif'; x.fillText('KEEP OUT', 0, 18);
    x.restore();
  });
}
// the route board's face: two layers, the painted tour on top, the old line under it where the paint has flaked
export function boardTex() {
  return tex(512, 384, (x, w, h) => paintBoard(x, w, h));
}
// (also the close-up's picture: story/temple163.js)
export function paintBoard(x, w, h) {
  x.fillStyle = '#5a4a3a'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#d8c8a2'; x.fillRect(12, 12, w - 24, h - 24);
  // the old line: carved signs along a stone route, older than the paint (the wheel, the jar, the arch, and others)
  x.strokeStyle = 'rgba(70,52,36,0.75)'; x.lineWidth = 4; x.beginPath(); x.moveTo(40, 340); x.bezierCurveTo(140, 300, 120, 120, 260, 110); x.bezierCurveTo(400, 100, 380, 300, 470, 320); x.stroke();
  for (const [s, cx, cy] of OLD_SIGNS) drawSign(x, s, cx * w, cy * h, 15, 'rgba(70,52,36,0.85)');
  // the tour's paint over it: a bright red dashed route, numbered stops, flaking
  x.setLineDash([16, 10]); x.strokeStyle = 'rgba(190,60,40,0.9)'; x.lineWidth = 7; x.beginPath(); x.moveTo(30, 60); x.lineTo(200, 200); x.lineTo(330, 70); x.lineTo(480, 200); x.stroke(); x.setLineDash([]);
  [[30, 60], [200, 200], [330, 70], [480, 200]].forEach(([cx, cy], n) => { x.fillStyle = '#c83a2a'; x.beginPath(); x.arc(cx, cy, 15, 0, 7); x.fill(); x.fillStyle = '#f4ead6'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n + 1), cx, cy + 1); });
  for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(216,200,162,0.92)'; x.beginPath(); x.ellipse(40 + rnd(i) * 440, 40 + rnd(i + 50) * 300, 8 + rnd(i + 9) * 16, 5 + rnd(i + 3) * 10, rnd(i + 7) * 3, 0, 7); x.fill(); }
  x.fillStyle = '#5a3a2a'; x.font = 'bold 20px serif'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; x.fillText('ROUTE OF THE TOUR', 160, 36);
}
// the old line's signs on the board: [kind, u, v] (u, v of the board's face, 0..1). The ticket's three holes, turned the
// right way, show the wheel, the jar and the arch, one after the other (story/temple163.js HOLES)
export const OLD_SIGNS = [
  ['wheel', 0.25, 0.62], ['jar', 0.5, 0.401], ['arch', 0.75, 0.62],   // (the ticket the right way: the three in a row, in the room's order)
  ['sun', 0.41, 0.167], ['eye', 0.574, 0.5], ['snake', 0.41, 0.833],    // (a quarter turned)
  ['jar', 0.75, 0.38], ['wheel', 0.5, 0.599], ['arch', 0.25, 0.38],     // (upside down: the same three, the wrong way round)
  ['snake', 0.59, 0.833], ['sun', 0.426, 0.5], ['eye', 0.59, 0.167],    // (three quarters)
];
export function drawSign(x, kind, cx, cy, r, ink) {
  x.save(); x.translate(cx, cy); x.strokeStyle = ink; x.fillStyle = ink; x.lineWidth = Math.max(2, r * 0.18);
  if (kind === 'wheel') { x.beginPath(); x.arc(0, 0, r, 0, 7); x.stroke(); for (let n = 0; n < 6; n++) { const a = n * Math.PI / 3; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); } }
  else if (kind === 'jar') { x.beginPath(); x.moveTo(-r * 0.35, -r); x.lineTo(r * 0.35, -r); x.quadraticCurveTo(r * 1.1, -r * 0.2, r * 0.5, r); x.lineTo(-r * 0.5, r); x.quadraticCurveTo(-r * 1.1, -r * 0.2, -r * 0.35, -r); x.stroke(); }
  else if (kind === 'arch') { x.beginPath(); x.moveTo(-r, r); x.lineTo(-r, -r * 0.1); x.arc(0, -r * 0.1, r, Math.PI, 0); x.lineTo(r, r); x.stroke(); x.fillRect(-r * 0.35, r * 0.1, r * 0.7, r * 0.9); }
  else if (kind === 'eye') { x.beginPath(); x.ellipse(0, 0, r, r * 0.5, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(0, 0, r * 0.25, 0, 7); x.fill(); }
  else if (kind === 'snake') { x.beginPath(); x.moveTo(-r, r * 0.4); x.bezierCurveTo(-r * 0.4, -r, r * 0.2, r, r, -r * 0.4); x.stroke(); }
  else if (kind === 'sun') { x.beginPath(); x.arc(0, 0, r * 0.5, 0, 7); x.stroke(); for (let n = 0; n < 8; n++) { const a = n * Math.PI / 4; x.beginPath(); x.moveTo(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); x.stroke(); } }
  x.restore();
}
// the drill's warning and the tour's boards, small signs
export function plate2(text, bg, ink, w = 256, h = 96) {
  return MAT.map(tex(w, h, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 5; x.strokeRect(5, 5, W - 10, H - 10); x.fillStyle = ink; let fs = 34; do { x.font = `bold ${fs}px sans-serif`; fs -= 2; } while (x.measureText(text).width > W - 26 && fs > 12); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, H / 2 + 2); }), 0.85);
}

// ---------------------------------------------------------------- the cart (an animated group: the story moves it)
function cartGroup() {
  const g = new THREE.Group(), add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz; if (o.ry) me.rotation.y = o.ry; me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  const body = MAT.plates('#7a4a32', 1), trim = MAT.flat('#d8a040', 0.45), iron = MAT.iron(), seat = MAT.cloth('#8a2a22', '#d8a040');
  add(rbox(0.98, 0.5, 1.5, 0.06), body, 0, 0.55, 0);
  add(rbox(1.04, 0.08, 1.56, 0.03), trim, 0, 0.82, 0);
  add(rbox(0.86, 0.12, 0.5, 0.04), seat, 0, 0.86, -0.25);             // the bench, the back half
  add(rbox(0.86, 0.45, 0.1, 0.04), seat, 0, 1.06, -0.52);             // its back
  add(rbox(1.0, 0.36, 0.12, 0.04), body, 0, 0.98, 0.72);              // the front, higher
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.17, 0.17, 0.09, 14), iron, sx * 0.46, 0.2, sz * 0.48, { rz: Math.PI / 2 });
  for (const sx of [-1, 1]) add(cyl(0.025, 0.025, 1.1, 6), iron, sx * 0.46, 0.2, 0, { rx: Math.PI / 2 });
  // the tour's brass grab rail round the front, and the bell on its bracket at the front left
  add(torus(0.42, 0.025, 5, 16, Math.PI), MAT.brass(), 0, 1.12, 0.62, { rx: -Math.PI / 2 });
  add(cyl(0.02, 0.02, 0.5, 5), iron, -0.42, 1.3, 0.7);
  const bell = new THREE.Group(); bell.position.set(-0.42, 1.52, 0.7); g.add(bell);
  const bm = new THREE.Mesh(lathe([[0.001, 0.0], [0.11, -0.02], [0.13, -0.16], [0.09, -0.12], [0.06, -0.02], [0.001, 0.0]], 12), MAT.brass()); bm.castShadow = true; bell.add(bm);
  const cl = new THREE.Mesh(sphere(0.03, 6, 5), iron); cl.position.y = -0.15; bell.add(cl);
  // the brake: a long handle at the back right
  const brake = new THREE.Group(); brake.position.set(0.52, 0.55, -0.62); g.add(brake);
  const bh = new THREE.Mesh(cyl(0.025, 0.025, 0.8, 6), iron); bh.position.y = 0.4; brake.add(bh);
  const bk = new THREE.Mesh(sphere(0.05, 6, 5), MAT.flat('#c83a2a', 0.6)); bk.position.y = 0.8; brake.add(bk);
  // the ticket on the seat (optional: story/temple163.js hides it once taken)
  const ticket = new THREE.Mesh(rbox(0.16, 0.01, 0.08, 0.003), MAT.flat('#f2e8cc', 0.8)); ticket.position.set(0.2, 0.93, -0.2); ticket.rotation.y = 0.4; g.add(ticket);
  return { g, bell, brake, ticket };
}

// ---------------------------------------------------------------- a route through cells → local points
// pts: [[i, j, y?], …] (y given: a fixed height, the trestle's), r: corner rounding in cells. Resampled every 0.5 m;
// the heights from the grid smoothed so a step of a layer is a gentle ramp
export function route(T, pts, r = 1.4) {
  const { X, Z, Y } = T;
  // round the corners: each inner point replaced by an arc between the two lines
  const P = [];
  for (let n = 0; n < pts.length; n++) {
    const p = pts[n];
    if (n === 0 || n === pts.length - 1) { P.push(p); continue; }
    const a = pts[n - 1], b = pts[n + 1], d1 = Math.hypot(p[0] - a[0], p[1] - a[1]), d2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const rr = Math.min(r, d1 * 0.45, d2 * 0.45), u1 = [(p[0] - a[0]) / d1, (p[1] - a[1]) / d1], u2 = [(b[0] - p[0]) / d2, (b[1] - p[1]) / d2];
    const s = [p[0] - u1[0] * rr, p[1] - u1[1] * rr], e = [p[0] + u2[0] * rr, p[1] + u2[1] * rr];
    for (let k = 0; k <= 6; k++) { const t = k / 6, q = (1 - t) * (1 - t), w = 2 * t * (1 - t), z = t * t; P.push([q * s[0] + w * p[0] + z * e[0], q * s[1] + w * p[1] + z * e[1], p[2]]); }
  }
  // resample every 0.5 m (in local metres) along the rounded line
  const Q = P.map((p) => ({ x: X(p[0]), z: Z(p[1]), fy: p[2] ?? null })), cum = [0];
  for (let n = 1; n < Q.length; n++) cum.push(cum[n - 1] + Math.hypot(Q[n].x - Q[n - 1].x, Q[n].z - Q[n - 1].z));
  const total = cum[cum.length - 1], L = [];
  for (let s = 0, n = 1; ; s = Math.min(total, s + 0.5)) {
    while (n < Q.length - 1 && cum[n] < s) n++;
    const a = Q[n - 1], b = Q[n], d = cum[n] - cum[n - 1], t = d > 1e-6 ? Math.min(1, Math.max(0, (s - cum[n - 1]) / d)) : 1;
    L.push({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t, fy: a.fy != null && b.fy != null ? a.fy + (b.fy - a.fy) * t : null });
    if (s >= total) break;
  }
  // heights: the fixed ones as given, the rest from the floor under them, smoothed over ±1 m
  const g = L.map((p) => p.fy ?? Y((p.x / CELL) + T.G.NI / 2, (p.z / CELL) + T.G.NJ / 2));
  const out = L.map((p, n) => { if (p.fy != null) return { x: p.x, y: p.fy, z: p.z }; let s = 0, c = 0; for (let k = -2; k <= 2; k++) { const q = L[n + k]; if (!q) continue; s += q.fy ?? g[n + k]; c++; } return { x: p.x, y: s / c, z: p.z }; });
  // cumulative length
  let len = 0; out[0].s = 0; for (let n = 1; n < out.length; n++) { len += Math.hypot(out[n].x - out[n - 1].x, out[n].y - out[n - 1].y, out[n].z - out[n - 1].z); out[n].s = len; }
  return out;
}
// rails on sleepers along a route (local points), a short way from s0 to s1
export function rails(k, pts, rust, s0 = 0, s1 = 1e9) {
  const sl = MAT.wood('dark');
  for (let n = 1; n < pts.length; n++) {
    const a = pts[n - 1], b = pts[n]; if (b.s < s0 || a.s > s1) continue;
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, h = Math.hypot(dx, dz), len = Math.hypot(h, dy);
    const ry = Math.atan2(dx, dz), rx = -Math.atan2(dy, h), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, mz = (a.z + b.z) / 2;
    const px = Math.cos(ry), pz = -Math.sin(ry);
    for (const s of [-1, 1]) k.add(rbox(0.07, 0.07, len + 0.03, 0.01), rust, mx + px * s * 0.42, my + 0.1, mz + pz * s * 0.42, ry, { rx });
    k.add(rbox(1.15, 0.06, 0.18, 0.01), sl, mx, my + 0.03, mz, ry, { rx });
  }
}

// ================================================================ butemple: the stations (built inside buildDown)
// ctx: { B, T, k, R, pieces }
export function down163({ B, T, k, R, pieces }) {
  const { X, Z, Y, W } = T, P = P163, rust = T.rust;
  const at = (c) => ({ x: X(c[0]), z: Z(c[1]) });
  const yAt = (c) => Y(c[0], c[1]);
  const world = (c) => W(c[0], c[1]);
  const out = (R.t163 = { routes: {}, dust: [], marks: [], cx: B.cx, cz: B.cz });
  // (the dressing's lattice keeps off them)
  for (const c of [P.S0, P.cart0, P.J, P.SS, P.SP, P.FP, P.deck, P.box, P.gantry, P.lintel, P.kiosk, P.board, P.wheel, P.jar, P.door, P.wheel2, P.jar2, P.hatch, P.post, P.A, P.B, P.pipe, P.arch, P.model, P.modelLever]) T.reserve(c[0], c[1], 2);
  for (let i = 28; i <= 50; i++) T.reserve(i, 14.5, 1);   // (the main line and the trestle)
  for (let j = 12; j <= 15; j++) { T.reserve(28.6, j, 1); T.reserve(19.6, j, 1); }
  for (let i = 19; i <= 29; i++) T.reserve(i, 12, 1);   // (the loop)
  const yT = Y(P.S0[0], P.S0[1]);          // the trench's floor: the line's height in the great hall
  const yLow = Y(P.FP[0], P.FP[1]);        // the east floor
  // ---- the line's routes (local points; the story moves the cart along them)
  const spur = [[P.S0[0], P.S0[1], yT], [P.J[0], P.J[1], yT], [P.SS[0], P.SS[1], yT], [P.SP[0], P.SP[1], yT]];
  const main = [[P.SP[0], P.SP[1], yT], [33.5, 14.5, yT], [P.lip[0], P.lip[1], yT], [P.trestleEnd[0], P.trestleEnd[1], yLow], [P.FP[0], P.FP[1], yLow]];
  // (a balloon loop: north at the points, back west beside the trench (row 12 cut down for its bed), south, and into the spur again heading east at the
  //  split stop — the cart comes back to the split the right way round, to try the plate again)
  const loop = [[P.SP[0], P.SP[1], yT], [28.6, 13.4, yT], [28.6, 12.15, yT], [19.6, 12.15, yT], [19.6, 13.0, yT], [21.0, 14.5, yT], [P.SS[0], P.SS[1], yT]];
  const R0 = out.routes;
  R0.spur = route(T, spur, 0.01); R0.main = route(T, main, 1.2); R0.loop = route(T, loop, 1.3);
  rails(k, R0.spur, rust); rails(k, R0.main, rust); rails(k, R0.loop, rust, 0.8, R0.loop[R0.loop.length - 1].s - 2.4);   // (the loop's last stretch is the spur's)
  // the trestle under the main line's descent: timber bents every 1.3 m from the east floor up to the rails
  {
    const m = MAT.wood('pale'), d = MAT.wood('dark');
    for (const p of R0.main) {
      if (p.x < X(P.lip[0]) + 0.6 || p.x > X(P.trestleEnd[0]) || Math.round(p.s / 0.5) % 3) continue;
      const hgt = p.y - yLow; if (hgt < 0.4) continue;
      for (const s of [-1, 1]) k.add(rbox(0.16, hgt, 0.16, 0.01), m, p.x, yLow + hgt / 2, p.z + s * 0.62);
      k.add(rbox(0.12, 0.14, 1.5, 0.01), d, p.x, p.y - 0.06, p.z);
      if (hgt > 1.4) { k.add(rbox(0.1, 0.1, 1.4, 0.01), d, p.x, yLow + hgt * 0.45, p.z); k.add(cyl(0.04, 0.04, Math.hypot(1.24, hgt * 0.8), 5), m, p.x, yLow + hgt * 0.45, p.z, 0, { rx: Math.atan2(1.24, hgt * 0.8) }); }
    }
    // its head on the landing's lip: a timber sill bolted to the stone, two lamps
    k.add(rbox(1.4, 0.25, 1.8, 0.02), d, X(P.lip[0]) + 0.3, yT - 0.1, Z(P.lip[1]));
  }
  // ---- the cart and its stops
  const C = cartGroup(); B.group.add(C.g);
  out.cart = { ...C, set(x, y, z, yaw, pitch = 0) { C.g.position.set(x, y, z); C.g.rotation.set(0, 0, 0); C.g.rotation.order = 'YXZ'; C.g.rotation.y = yaw; C.g.rotation.x = pitch; } };
  // its collider where it stands (moved by the story with it): he walks round it, not through
  out.cart.col = B.col(X(P.cart0[0]), Z(P.cart0[1]), 0.55, 0.8, yT + 1.0, { noStand: true });
  out.cart.moveCol = (x, z, y, yaw) => { const c = out.cart.col; c.x = B.cx + x; c.z = B.cz + z; c.top = y + 1.0; c.rot = yaw; B.physics.update(c); };   // (local x, z)
  // the lever under its front wheel (shown until taken)
  const lv = k.pivot(X(P.cart0[0]) + 0.75, yT + 0.12, Z(P.cart0[1]) + 0.3, 0.3);
  { const m = new THREE.Mesh(cyl(0.035, 0.035, 0.95, 6), MAT.steel()); m.rotation.z = Math.PI / 2; lv.add(m); const kn = new THREE.Mesh(sphere(0.06, 6, 5), MAT.flat('#c83a2a', 0.6)); kn.position.x = 0.48; lv.add(kn); }
  if (TLEVER) {   // (TEMPLELEVER-2212: thin and dark between the sleepers, nobody saw it: half as big again, a painted grip, a glow once the cart is off it)
    lv.scale.setScalar(1.6); lv.position.y += 0.06;
    for (let n = 0; n < 4; n++) { const b = new THREE.Mesh(cyl(0.047, 0.047, 0.11, 8), MAT.flat(n % 2 ? '#f4ead6' : '#c83a2a', 0.5)); b.rotation.z = Math.PI / 2; b.position.x = 0.36 - n * 0.11; lv.add(b); }
    const gl = glowSprite('#ffd27a', 0.9, 0.55); gl.position.set(0.15, 0.12, 0); gl.visible = false; lv.add(gl); let gt = 0;
    out.leverGlow = gl;
    R.updaters.push((dt) => { if (!lv.visible || !gl.visible) return; gt += dt || 0; gl.material.opacity = 0.4 + 0.25 * Math.sin(gt * 3.2); });
  }
  out.leverLying = lv;
  // the buffer at the station's end, the boarding deck flush with the hall's floor, the far platform's deck and buffer
  const fdM = MAT.planks('honey'), dark = MAT.wood('dark');
  k.at(X(P.S0[0]) - 1.0, yT, Z(P.S0[1]), Math.PI / 2, () => { k.add(rbox(1.3, 0.7, 0.4, 0.04), dark, 0, 0.35, 0); for (const s of [-1, 1]) k.add(cyl(0.12, 0.12, 0.3, 10), MAT.iron(), s * 0.42, 0.55, 0.3, 0, { rx: Math.PI / 2 }); });
  B.col(X(P.S0[0]) - 1.0, Z(P.S0[1]), 0.22, 0.7, yT + 0.75, { noStand: true });
  const deck = (c, w, d, y0, y1) => { k.add(rbox(w, y1 - y0, d, 0.02), fdM, X(c[0]), (y0 + y1) / 2, Z(c[1])); for (const s of [-1, 1]) k.add(rbox(w, 0.08, 0.08, 0.01), dark, X(c[0]), y1 + 0.03, Z(c[1]) + s * (d / 2 - 0.04)); B.col(X(c[0]), Z(c[1]), w / 2, d / 2, y1, { seeThrough: true }); };
  deck(P.deck, 4.2, 1.1, yT, yT + 0.42);
  deck(P.fdeck, 4.0, 1.2, yLow, yLow + 0.32);
  k.at(X(P.FP[0]) + 2.4, yLow, Z(P.FP[1]), Math.PI / 2, () => { k.add(rbox(1.3, 0.7, 0.4, 0.04), dark, 0, 0.35, 0); for (const s of [-1, 1]) k.add(cyl(0.12, 0.12, 0.3, 10), MAT.iron(), s * 0.42, 0.55, -0.3, 0, { rx: Math.PI / 2 }); });
  B.col(X(P.FP[0]) + 2.4, Z(P.FP[1]), 0.25, 0.7, yLow + 0.75, { noStand: true });
  // the call posts (a bell-pull: the cart comes to this platform)
  const callPost = (c, y) => k.at(X(c[0]), y, Z(c[1]), 0, () => {
    k.add(cyl(0.06, 0.07, 1.8, 6), dark, 0, 0.9, 0); k.add(rbox(0.5, 0.06, 0.06, 0.01), dark, 0.2, 1.78, 0);
    k.add(cyl(0.012, 0.012, 0.8, 4), MAT.flat('#c8a878', 0.9), 0.42, 1.36, 0); k.add(cyl(0.04, 0.03, 0.12, 6), MAT.flat('#c83a2a', 0.6), 0.42, 0.92, 0);
    k.add(plane(0.5, 0.2), plate2('CALL CART', '#c83a2a', '#f4eadc', 256, 96), 0, 1.45, 0.075);
  });
  callPost(P.callS, yT + 0.42); callPost(P.callF, yLow);
  B.ccol(X(P.callS[0]), Z(P.callS[1]), 0.12, yT + 2.2, { noStand: true }); B.ccol(X(P.callF[0]), Z(P.callF[1]), 0.12, yLow + 2.0, { noStand: true });
  // the station's bell on its bracket over the buffer (it rings with every tremor, the cart's with it)
  const bb = k.pivot(X(P.bell[0]), yT + 0.42 + 2.1, Z(P.bell[1]), 0);
  k.at(X(P.bell[0]), yT + 0.42, Z(P.bell[1]), 0, () => { k.add(cyl(0.06, 0.07, 2.4, 6), dark, 0, 1.2, -0.25); k.add(rbox(0.06, 0.06, 0.4, 0.01), dark, 0, 2.3, -0.08); });
  { const m = new THREE.Mesh(lathe([[0.001, 0.0], [0.16, -0.02], [0.2, -0.26], [0.14, -0.2], [0.09, -0.02], [0.001, 0.0]], 14), MAT.brass()); m.castShadow = true; bb.add(m); }
  out.stationBell = bb;
  // the tour map on the trench's north wall (the drill's sticker across it), a lamp over it
  k.add(plane(2.6, 1.6), MAT.map(tourMapTex(), 0.95), X(12.6), yT + 1.75, Z(13) + 0.05);
  k.add(rbox(2.8, 1.8, 0.06, 0.02), dark, X(12.6), yT + 1.75, Z(13) + 0.01);
  T.lamp(12.0, 14.2, '#ffd8a0');
  out.map = world([12.6, 13.9]);
  // the old tour sign over the station
  k.add(plane(2.2, 0.45), plate2('TOUR STATION · DOWNSTAIRS', '#2f6a7a', '#f2e6c8', 512, 96), X(10.6), yT + 3.0, Z(13) + 0.05);
  out.dust.push({ ...world([12.6, 13.2]), y: yT + 3.2 }, { ...world([P.S0[0], 13.2]), y: yT + 3.0 });
  // ---- the split: its box with the lever's socket and the arrow, the blades, the plate on its gantry over the main line
  k.at(X(P.box[0]), yT, Z(P.box[1]), 0, () => { k.add(rbox(0.7, 0.9, 0.5, 0.04), MAT.plates('#5a5c64', 1), 0, 0.45, 0); k.add(rbox(0.76, 0.06, 0.56, 0.01), MAT.iron(), 0, 0.92, 0); k.add(cyl(0.06, 0.06, 0.12, 8), MAT.iron(), 0.22, 0.98, 0); });
  B.col(X(P.box[0]), Z(P.box[1]), 0.36, 0.26, yT + 0.95, { noStand: true });
  const arrow = k.pivot(X(P.box[0]) - 0.1, yT + 1.25, Z(P.box[1]), 0);
  { const s = new THREE.Shape(); s.moveTo(0, 0.28); s.lineTo(0.16, 0.06); s.lineTo(0.06, 0.06); s.lineTo(0.06, -0.24); s.lineTo(-0.06, -0.24); s.lineTo(-0.06, 0.06); s.lineTo(-0.16, 0.06); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), MAT.flat('#e8c040', 0.5, { side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; arrow.add(m); const p = new THREE.Mesh(cyl(0.02, 0.02, 0.3, 5), MAT.iron()); p.position.y = -0.15; arrow.add(p); }
  const fitted = k.pivot(X(P.box[0]) + 0.22, yT + 1.0, Z(P.box[1]), 0);
  { const m = new THREE.Mesh(cyl(0.035, 0.035, 0.95, 6), MAT.steel()); m.position.y = 0.45; fitted.add(m); const kn = new THREE.Mesh(sphere(0.06, 6, 5), MAT.flat('#c83a2a', 0.6)); kn.position.y = 0.93; fitted.add(kn); }
  fitted.visible = false;
  const blade = k.pivot(X(P.SP[0]) + 0.2, yT + 0.11, Z(P.SP[1]), 0);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(rbox(0.07, 0.07, 2.2, 0.01), MAT.steel()); m.position.set(s * 0.42, 0, 1.1); blade.add(m); }
  // the gantry: two posts beside the main line, a beam over it, the big round plate hanging under the beam, facing west
  {
    const gx = X(P.gantry[0]), gz = Z(P.gantry[1]);
    // (high enough that a seated rider's head passes under the plate: its rim at 1.9 m over the rails)
    for (const s of [-1, 1]) { k.add(rbox(0.2, 3.4, 0.2, 0.02), dark, gx, yT + 1.7, gz + s * 1.1); B.col(gx, gz + s * 1.1, 0.12, 0.12, yT + 3.4, { noStand: true }); }
    k.add(rbox(0.24, 0.24, 2.6, 0.02), dark, gx, yT + 3.4, gz);
    for (const s of [-1, 1]) k.add(cyl(0.015, 0.015, 0.36, 4), MAT.iron(), gx - 0.1, yT + 3.18, gz + s * 0.4);
  }
  const plate = k.pivot(X(P.gantry[0]) - 0.1, yT + 2.6, Z(P.gantry[1]), -Math.PI / 2);
  { const m = new THREE.Mesh(cyl(0.68, 0.68, 0.08, 28), MAT.plates('#b8bcc4', 1)); m.rotation.x = Math.PI / 2; plate.add(m);
    for (const s of [-1, 1]) { const r = new THREE.Mesh(torus(0.62, 0.04, 6, 28), MAT.flat('#c83a2a', 0.5)); r.position.z = s * 0.04; plate.add(r); const r2 = new THREE.Mesh(torus(0.32, 0.05, 6, 22), MAT.flat('#c83a2a', 0.5)); r2.position.z = s * 0.045; plate.add(r2); const d = new THREE.Mesh(cyl(0.11, 0.11, 0.1, 14), MAT.flat('#f4ead6', 0.5)); d.rotation.x = Math.PI / 2; d.position.z = s * 0.01; plate.add(d); } }
  out.split = { arrow, blade, fitted, plate, box: world(P.box), main: false,
    setMain(b) { this.main = !!b; blade.rotation.y = b ? 0 : -0.12; arrow.rotation.y = b ? -Math.PI / 2 : 0; },
    setFitted(b) { fitted.visible = !!b; } };
  out.split.setMain(false);
  out.plateTarget = { ...world([P.gantry[0] - 0.1, P.gantry[1]]), y: yT + 2.6, r: 1.0, material: 'machine', result: 'switch', t163: 'plate', done: false, onHit() {} };
  R.ballTargets.push(out.plateTarget);
  out.dust.push({ ...world([P.gantry[0], P.gantry[1]]), y: yT + 3.1 });
  // ---- the fallen lintel over the main line on the landing: under it only riding, ducked; on foot, too low
  {
    const lx = X(P.lintel[0]), lz = Z(P.lintel[1]), rub = MAT.rubble('slate');
    k.add(rbox(0.7, 0.5, 3.2, 0.06), MAT.stone('sand', 1), lx, yT + 1.6, lz, 0, { rx: 0.05 });
    for (const s of [-1, 1]) { k.add(sphere(0.6, 8, 6), rub, lx, yT + 0.4, lz + s * 1.15, s, { sy: 1.0, sx: 0.8 }); k.add(rbox(0.6, 1.0, 0.5, 0.05), rub, lx + 0.1, yT + 0.75, lz + s * 1.05, s * 0.3); }
    B.col(lx, lz, 0.35, 1.6, yT + 1.35, { noStand: true });
    out.lintel = { x: lx, z: lz, y: yT + 1.35 };
    out.dust.push({ x: B.cx + lx, z: B.cz + lz, y: yT + 2.2 });
  }
  // ---- the landing's lip: a rail along the drop (the ramp is gone), a gap for the Project's ladder
  {
    const x = X(38) - 0.12, br = MAT.brass(), rope = MAT.flat('#a83a2a', 0.75), z0 = Z(13), z1 = Z(19);
    for (let z = z0 + 0.3; z < z1; z += 1.2) { if (Math.abs(z - Z(P.ladderTop[1])) < 0.7) continue; k.add(cyl(0.04, 0.05, 1.1, 6), br, x, yT + 0.55, z); k.add(sphere(0.06, 6, 4), br, x, yT + 1.1, z); }
    for (const [a, b] of [[z0, Z(P.ladderTop[1]) - 0.6], [Z(P.ladderTop[1]) + 0.6, z1]]) { k.add(rbox(0.04, 0.04, b - a, 0.01), rope, x, yT + 0.95, (a + b) / 2); B.col(x, (a + b) / 2, 0.08, (b - a) / 2, yT + 1.7, { noStand: true }); }
    // the warning board, the Project's
    k.add(plane(1.4, 0.5), plate2('RAMP GONE · USE THE LINE', '#e8762a', '#2a1a10', 384, 128), X(36.2), yT + 1.5, Z(13) + 0.06);
  }
  // the fallen ramp: heaps of its stones on the east floor under the lip
  for (let n = 0; n < 9; n++) { const x = X(38.6 + n * 1.3), z = Z(13.4 + (n % 3) * 0.9); if (Math.abs(Z(14.5) - z) < 0.9 && n > 1) continue; k.add(sphere(0.55 + (n % 3) * 0.15, 8, 6), MAT.rubble('grey'), x, yLow, z, n, { sy: 0.5 }); k.add(rbox(0.7, 0.3, 0.5, 0.05), MAT.stone('sand', 1), x + 0.3, yLow + 0.2, z + 0.2, n * 0.7, { rz: 0.2 }); }
  // ---- the Project's ladder from the east floor up to the landing (rolled up at the top until the first arrival)
  {
    const x = X(38) + 0.15, z = Z(P.ladderTop[1]), lad = MAT.wood('pale'), hgt = yT - yLow + 0.9;
    const down = k.pivot(x, yLow, z, 0);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(rbox(0.07, hgt, 0.07, 0.01), lad); m.position.set(0.1, hgt / 2, s * 0.26); m.rotation.z = 0.08; down.add(m); }
    for (let y = 0.3; y < hgt - 0.2; y += 0.35) { const m = new THREE.Mesh(cyl(0.025, 0.025, 0.52, 5), lad); m.position.set(0.1 - y * 0.08, y, 0); m.rotation.x = Math.PI / 2; down.add(m); }
    const rolled = k.pivot(X(37.6), yT + 0.15, z, 0);
    { const m = new THREE.Mesh(cyl(0.22, 0.22, 0.65, 10), lad); m.rotation.x = Math.PI / 2; rolled.add(m); const t = new THREE.Mesh(torus(0.23, 0.02, 4, 12), MAT.flat('#a83a2a', 0.7)); t.rotation.y = Math.PI / 2; rolled.add(t); }
    // (the rail's gap over the ladder: a chain across it, and a bar he can't step through either way — the ladder is
    //  climbed by its prompt, never walked off)
    const chain = new THREE.Mesh(cyl(0.02, 0.02, 1.2, 4), MAT.iron()); chain.rotation.x = Math.PI / 2; chain.position.set(X(38) - 0.12, yT + 0.85, z); k.group.add(chain);
    B.col(X(38) - 0.12, z, 0.08, 0.62, yT + 1.7, { noStand: true });
    out.ladder = { top: world(P.ladderTop), foot: world(P.ladderFoot), yTop: yT, yFoot: yLow, open: false, setOpen(b) { this.open = !!b; down.visible = !!b; rolled.visible = !b; chain.visible = !b; } };
    out.ladder.setOpen(false);
  }
  // ---- the souvenir kiosk at the lane's head (the loop runs straight at it: the side reward)
  {
    const c = P.kiosk;   // (against the lane's east wall, its counter to the west)
    T.put(c[0], c[1], -Math.PI / 2, (kk) => {
      kk.add(rbox(1.7, 1.0, 0.7, 0.03), MAT.wood('honey'), 0, 0.5, 0); kk.add(rbox(1.8, 0.06, 0.8, 0.01), dark, 0, 1.03, 0);
      for (const s of [-1, 1]) kk.add(rbox(0.07, 1.3, 0.07, 0.01), dark, s * 0.82, 1.68, 0.3);
      kk.add(rbox(2.0, 0.08, 1.0, 0.02), MAT.cloth('#c8452f', '#f2e6c8'), 0, 2.36, 0.1, 0, { rx: 0.15 });
      kk.add(plane(1.4, 0.3), plate2('SOUVENIRS', '#2f6a7a', '#f2e6c8', 256, 64), 0, 2.15, 0.36);
      for (let n = 0; n < 4; n++) kk.add(sphere(0.08, 8, 6), MAT.glow('#9fd8ff', '#40a0ff', 0.6), -0.55 + n * 0.36, 1.13, 0.1);   // (little glass balls of the tours, Twinsen's, unsold)
      kk.add(rbox(0.5, 0.3, 0.35, 0.03), MAT.wood('dark'), 0.4, 1.21, -0.1);   // (the cash box)
    }, 0.95, 1.1);
    T.lamp(c[0] - 1.2, c[1], '#ffd8a0');
    B.giver('t163_kiosk', X(c[0] - 1.1), Z(c[1]), ['money', 'magic'], 5, { r: 1.0 });
    out.kiosk = world(c);
  }
  // ---- ג the east floor: the route board and the ticket frame; the wheel, the jar, the arches
  {
    const bx = X(P.board[0]), bz = Z(P.board[1]);
    k.at(bx, yLow, bz, 0, () => {   // (its face south, to the floor in front of it and the play camera)
      for (const s of [-1, 1]) k.add(rbox(0.12, 2.3, 0.12, 0.01), dark, s * 1.25, 1.15, 0);
      k.add(rbox(2.7, 1.95, 0.08, 0.02), dark, 0, 1.45, -0.02);
      k.add(plane(2.5, 1.8), MAT.map(boardTex(), 0.9), 0, 1.45, 0.03);
      k.add(rbox(2.8, 0.1, 0.2, 0.02), dark, 0, 2.4, 0.04);
    });
    B.col(bx, bz, 1.35, 0.12, yLow + 2.4, { noStand: true });
    // the frame on its string from the board's top: a little wooden square, the ticket in it (turned by the story)
    const fr = k.pivot(bx + 0.95, yLow + 1.3, bz + 0.2, 0);
    { const m = new THREE.Mesh(rbox(0.36, 0.36, 0.03, 0.01), dark); fr.add(m); const t = new THREE.Mesh(rbox(0.28, 0.16, 0.01, 0.003), MAT.flat('#f2e8cc', 0.8)); t.position.z = 0.02; fr.add(t); for (let n = 0; n < 3; n++) { const h = new THREE.Mesh(cyl(0.014, 0.014, 0.012, 8), MAT.flat('#1a1410')); h.rotation.x = Math.PI / 2; h.position.set(-0.08 + n * 0.08, (n - 1) * 0.03, 0.027); fr.add(h); } const s = new THREE.Mesh(cyl(0.006, 0.006, 0.9, 4), MAT.flat('#c8b08a', 0.9)); s.position.y = 0.6; fr.add(s); }
    out.frame = { g: fr, ...W(P.board[0] + 1.1, P.board[1] + 0.6), y: yLow, glintAt: { ...W(P.board[0] + 1.1, P.board[1] + 0.35), y: yLow + 0.8 }, quarter: 0, set(q) { this.quarter = q; fr.rotation.z = -q * Math.PI / 2; } };
    out.board = { ...W(P.board[0], P.board[1] + 0.9), y: yLow };
    T.lamp(P.board[0], P.board[1] + 1.0, '#ffd8a0');
    // the wheel (the tours' turnstile wheel, off its post), the jar, and the arches against the west wall
    const wheel = (c) => k.at(X(c[0]), yLow, Z(c[1]), 0.2, () => { k.add(torus(0.75, 0.09, 8, 24), MAT.wood('dark'), 0, 0.85, 0); for (let n = 0; n < 6; n++) k.add(cyl(0.04, 0.04, 1.5, 6), MAT.wood('dark'), 0, 0.85, 0, 0, { rz: n * Math.PI / 6 }); k.add(cyl(0.12, 0.12, 0.2, 10), MAT.iron(), 0, 0.85, 0, 0, { rx: Math.PI / 2 }); k.add(rbox(0.3, 0.12, 0.5, 0.02), MAT.stone('grey', 1), 0, 0.06, 0); });
    const jarAt = (c, s = 1) => k.at(X(c[0]), yLow, Z(c[1]), 0, () => k.add(lathe([[0.001, 0], [0.3, 0.02], [0.55, 0.5], [0.6, 0.95], [0.45, 1.4], [0.22, 1.6], [0.2, 1.75], [0.3, 1.82], [0.001, 1.82]].map(([a, b]) => [a * s, b * s]), 16), MAT.flat('#c87a4a', 0.75), 0, 0, 0));
    wheel(P.wheel); wheel(P.wheel2); jarAt(P.jar); jarAt(P.jar2, 0.85);
    B.ccol(X(P.wheel[0]), Z(P.wheel[1]), 0.3, yLow + 1.6, { noStand: true }); B.ccol(X(P.wheel2[0]), Z(P.wheel2[1]), 0.3, yLow + 1.6, { noStand: true });
    B.ccol(X(P.jar[0]), Z(P.jar[1]), 0.6, yLow + 1.8, { noStand: true }); B.ccol(X(P.jar2[0]), Z(P.jar2[1]), 0.5, yLow + 1.6, { noStand: true });
    // the three arches: thin stone frames on the west wall's face, each filled with a panel painted the stone's colour (the
    // tour's blind arches); the middle one's panel is the door, iron under the paint
    const AW = 1.0, AH = 2.1, paint = MAT.plates('#8a7a64', 1), hole = MAT.flat('#07060a'), frame = MAT.stone('grey', 1);
    for (const j of P.arches) k.at(X(P.door[0]), yLow, Z(j), Math.PI / 2, () => {
      for (const s of [-1, 1]) k.add(rbox(0.28, AH + 0.15, 0.3, 0.03), frame, s * (AW / 2 + 0.14), (AH + 0.15) / 2, 0.15);
      k.add(rbox(AW + 0.8, 0.32, 0.36, 0.04), frame, 0, AH + 0.31, 0.17); k.add(rbox(AW, 0.05, 0.3, 0.01), frame, 0, 0.025, 0.15);
      k.add(plane(AW, AH), hole, 0, AH / 2, 0.02);
      if (j !== P.door[1]) k.add(rbox(AW - 0.04, AH - 0.04, 0.06, 0.01), paint, 0, AH / 2, 0.1);
    });
    // the service door in the middle arch (behind the jar): an iron door, painted over the stone's colour
    const dx = X(P.door[0]) + 0.1, dz = Z(P.door[1]), door = k.pivot(dx, yLow, dz, Math.PI / 2);
    { const m = new THREE.Mesh(rbox(AW - 0.04, AH - 0.04, 0.06, 0.01), paint); m.position.y = AH / 2; door.add(m); const pl = new THREE.Mesh(plane(0.6, 0.16), plate2('SERVICE', '#5a5c64', '#e8e2d0', 192, 52)); pl.position.set(0, 1.6, -0.035); pl.rotation.y = Math.PI; door.add(pl); }   // (its plate on the inside: the paint hid it)
    const sExit = { ...W(P.door[0] + 0.45, P.door[1]), r: 0.7, y: yLow, room: 'bu_cata' };
    const sPlug = B.col(dx + 0.1, dz, 0.15, 0.55, yLow + 2.2, { noStand: true });
    out.service = { ...W(P.door[0] + 1.2, P.door[1]), y: yLow, glintAt: { ...W(P.door[0] + 0.52, P.door[1]), y: yLow + 1.35 }, open: false, door,   // (glintAt: the arch's top, seen over the lane's wall)
      setOpen(b) { this.open = !!b; door.rotation.y = Math.PI / 2 - (b ? 1.3 : 0); door.position.x = dx + (b ? 0.48 : 0); door.position.z = dz + (b ? 0.37 : 0); sPlug.enabled = !b; const i = R.exits.indexOf(sExit); if (b && i < 0) R.exits.push(sExit); else if (!b && i >= 0) R.exits.splice(i, 1); } };
    out.service.setOpen(false);
    R.entries.bu_cata = T.spot(P.door[0] + 2.2, P.door[1], Math.PI / 2);
    T.lamp(P.door[0] + 1.6, 32.1, '#ffb070');
    // the hatch of the Project's ladder down to the catacombs (bolted below until opened from there)
    const hc = P.hatch, hatch = k.pivot(X(hc[0]), yLow + 0.02, Z(hc[1]), 0);
    { const m = new THREE.Mesh(rbox(1.1, 0.06, 1.1, 0.01), MAT.planks('dark')); hatch.add(m); const r = new THREE.Mesh(torus(0.1, 0.02, 4, 10), MAT.iron()); r.rotation.x = Math.PI / 2; r.position.y = 0.05; hatch.add(r); }
    const head = SHAFTS2312 ? hatch2312(k, X(hc[0]), yLow, Z(hc[1])) : null;   // (DOORS-2312: a shaft, the ladder's head out of it when open)
    if (!head) k.add(rbox(1.3, 0.05, 1.3, 0.01), MAT.flat('#07060a'), X(hc[0]), yLow + 0.005, Z(hc[1]));
    out.hatch = { ...world(hc), y: yLow, open: false, g: hatch, setOpen(b) { this.open = !!b; if (head) head.visible = !!b; hatch.rotation.x = b ? -1.7 : 0; hatch.position.z = Z(hc[1]) + (b ? -0.55 : 0); hatch.position.y = yLow + (b ? 0.55 : 0.02); } };
    out.hatch.stand = T.spot(hc[0], hc[1] - 1.4, Math.PI);   // (where he comes up: story/temple163.js climbs it)
    out.dust.push({ ...world([P.jar[0] - 1.5, P.jar[1]]), y: yLow + 4.0 }, { ...world([P.wheel[0], 21]), y: yLow + 4.5 });
  }
  // ---- ו the snakes' court: the guardian's crack, the buttresses, the pipe and its ring, the cracked arch
  const yC = Y(P.post[0], P.post[1]);
  // (FIX-163: one glow for the court: the guardian's seams and eyes and the buttresses' cracks light together at each of
  //  the drill's kicks, so what it answers to reads at a glance; the story pulses it)
  const courtGlow = MAT.glow('#ffd8a0', '#ff9a40', 0.45).clone();
  {
    // the crack in the floor where it kneels, toward the pipe
    k.at(X(P.post[0]), yC + 0.012, Z(P.post[1]) + 0.6, 0.9, () => { for (let n = 0; n < 9; n++) k.add(rbox(0.06 + (n % 2) * 0.03, 0.01, 0.55, 0.003), MAT.flat('#15110e'), Math.sin(n * 1.7) * 0.12, 0, n * 0.5, n % 2 ? 0.4 : -0.35); });
    // the drill pipe, down out of the dark into the rim, its clamp ring between the two buttresses
    const px = X(P.pipe[0]), pz = Z(P.pipe[1]);
    k.add(cyl(0.22, 0.22, 9.0, 12), MAT.plates('#7a6a52', 1), px, yC + 4.5, pz);
    for (let y = 1.0; y < 9; y += 2.2) k.add(torus(0.24, 0.035, 5, 14), MAT.iron(), px, yC + y, pz, 0, { rx: Math.PI / 2 });
    const ring = k.pivot(px - 0.05, yC + 2.1, pz, 0);
    { const m = new THREE.Mesh(torus(0.38, 0.08, 8, 22), MAT.iron()); m.rotation.x = Math.PI / 2; ring.add(m); for (const s of [-1, 1]) { const a = new THREE.Mesh(rbox(0.12, 0.12, 1.4, 0.02), MAT.iron()); a.position.set(-0.1, 0, s * 1.0); ring.add(a); } }
    const latch = k.pivot(px - 0.5, yC + 2.1, pz, 0);
    { const m = new THREE.Mesh(rbox(0.12, 0.34, 0.22, 0.02), MAT.brass()); latch.add(m); const g2 = new THREE.Mesh(sphere(0.08, 8, 6), MAT.glow('#ffd890', '#ff9a30', 1.6)); g2.position.x = -0.07; latch.add(g2); }
    latch.visible = false;
    const buttress = (c, n) => {
      // (FIX-163: grey stone against the court's sand, so the two read as pieces propped against the rim, not more wall;
      //  their cracks on the south face, the one the play camera sees, lit with the guardian at each kick)
      const g = k.pivot(X(c[0]), yC, Z(c[1]), 0), m = MAT.stone('grey', 1);
      const whole = new THREE.Mesh(rbox(0.9, 3.6, 1.5, 0.08), m); whole.position.set(0.15, 1.8, 0); whole.castShadow = whole.receiveShadow = true; g.add(whole);
      const cap = new THREE.Mesh(rbox(1.05, 0.25, 1.7, 0.04), MAT.stone('slate', 1)); cap.position.set(0.12, 3.7, 0); g.add(cap);
      const cracks = new THREE.Group(); g.add(cracks);
      for (let q = 0; q < 5; q++) { const c2 = new THREE.Mesh(rbox(0.05, 0.7, 0.02, 0.005), courtGlow); c2.position.set(-0.12 + (q % 3) * 0.24, 0.6 + q * 0.55, 0.76); c2.rotation.z = (q % 2 ? 0.5 : -0.4); cracks.add(c2); }
      const broken = new THREE.Group(); g.add(broken); broken.visible = false;
      for (let q = 0; q < 6; q++) { const b2 = new THREE.Mesh(rbox(0.5, 0.35, 0.45, 0.06), m); b2.position.set(-0.6 - (q % 2) * 0.4, 0.18 + (q > 3 ? 0.3 : 0), -0.5 + q * 0.2); b2.rotation.y = q; b2.castShadow = true; broken.add(b2); }
      const col = B.col(X(c[0]) + 0.35, Z(c[1]), 0.25, 0.75, yC + 3.6, { noStand: true });   // (the core that stays: the charge stops at its face)
      return { g, whole, broken, cracks, col, ...world(c), y: yC, isBroken: false,
        // (GUARDIAN-2312: cracked by a first charge: it leans, its cap askew, the cracks wide)
        setHalf(b) { if (this.isBroken) return; whole.rotation.z = b ? 0.05 : 0; cap.rotation.set(0, b ? 0.16 : 0, b ? -0.09 : 0); cap.position.y = b ? 3.66 : 3.7; cracks.children.forEach((c2) => c2.scale.set(b ? 2.2 : 1, b ? 1.35 : 1, 1)); },
        setBroken(b) { if (b) { whole.rotation.z = 0; } this.isBroken = !!b; whole.scale.x = b ? 0.55 : 1; whole.position.x = b ? 0.35 : 0.15; broken.visible = !!b; cracks.visible = !b; } };
    };
    const A = buttress(P.A, 0), Bt = buttress(P.B, 1);
    // the tour's chime on top of the second buttress, on an iron post over its cap (a guide rang it to gather the group;
    // up there it shows over the court's walls): a bracket, a bronze bell
    k.add(cyl(0.045, 0.06, 0.9, 6), MAT.iron(), X(P.B[0]) + 0.42, yC + 4.27, Z(P.B[1]));
    const chime = k.pivot(X(P.B[0]) - 0.2, yC + 4.6, Z(P.B[1]), 0);
    { const br = MAT.brass(); const arm = new THREE.Mesh(rbox(0.36, 0.05, 0.05, 0.01), MAT.iron()); arm.position.set(0.155, 0.1, 0); chime.add(arm);
      const bell = new THREE.Mesh(lathe([[0.16, -0.27], [0.15, -0.2], [0.1, -0.08], [0.07, -0.02], [0.001, 0]], 14), br); bell.position.y = 0.08; chime.add(bell);
      const cl = new THREE.Mesh(sphere(0.035, 6, 5), MAT.iron()); cl.position.y = -0.14; chime.add(cl); }
    chime.scale.setScalar(2.0);   // (a tour bell, big enough to see across the court; FIX-163: bigger again)
    Bt.chime = chime;
    out.arena = { A, B: Bt, ring, latch, pipe: { x: B.cx + px, z: B.cz + pz, y: yC }, y: yC, post: world(P.post), hold: world(P.holdAt), open: false,
      setOpen(b) { this.open = !!b; ring.rotation.z = b ? 0.5 : 0; ring.position.y = yC + (b ? 1.6 : 2.1); latch.rotation.z = b ? -1.2 : 0; } };
    out.latchTarget = { x: B.cx + px - 0.5, z: B.cz + pz, y: yC + 2.1, r: 0.75, material: 'machine', result: 'switch', t163: 'latch', done: true, onHit() {} };
    R.ballTargets.push(out.latchTarget);
    // the cracked arch over the court's way north: its lintel split and sagging, rubble under it (the plug)
    // (FIX-163: a gate as tall as the guardian holding it: its piers 4.6 m, the split lintel on them; held, its two halves
    //  lift onto his hands)
    const ax = X(P.arch[0] + 0.5), az = Z(44.9), ay = Y(41.5, 45.5), PH = 4.6;
    k.at(ax, ay, az, 0, () => { for (const s of [-1, 1]) { k.add(rbox(0.55, PH, 0.75, 0.05), MAT.stone('sand', 1), s * 1.55, PH / 2, 0); k.add(rbox(0.75, 0.22, 0.9, 0.03), MAT.stone('grey', 1), s * 1.55, PH - 0.11, 0); } });
    const lintel = k.pivot(ax, ay + PH - 0.25, az, 0);
    for (const s of [-1, 1]) { const m = new THREE.Mesh(rbox(1.75, 0.5, 0.8, 0.05), MAT.stone('sand', 1)); m.position.set(s * 0.86, 0, 0); m.rotation.z = s * 0.12; m.castShadow = true; lintel.add(m); }
    const plug = T.plug(41.5, 44.6, 1.3, 0.7, ay, GUARDTALL);   // (GUARDIAN-2312: too high to jump over)
    out.archway = { lintel, plug, ...W(41.5, 45.8), y: ay, open: false, setOpen(b) { this.open = !!b; plug.set(!b); lintel.position.y = ay + (b ? PH + 0.2 : PH - 0.25); lintel.children.forEach((m, n) => { m.rotation.z = (n ? 1 : -1) * (b ? 0.02 : 0.12); }); } };
    out.archway.setOpen(false);
    out.dust.push({ ...W(41.5, 44.9), y: ay + PH + 0.4 }, { ...world(P.post), y: yC + 5.5 });
    T.lamp(P.post[0], P.post[1], '#ffd890'); T.lamp(P.A[0] - 1, P.A[1] + 2, '#ffb070');
    // the guardian: a figure of stone, its pieces moved by the story (story/temple163.js Guardian)
    out.guardian = guardianModel(B, X(P.post[0]), yC, Z(P.post[1]), courtGlow);
    out.guardianCol = B.ccol(X(P.post[0]), Z(P.post[1]), 0.85, yC + 4.0, { noStand: true });
    out.moveGuardCol = (x, z) => { const c = out.guardianCol; c.x = x; c.z = z; B.physics.update(c); };   // (world x, z)
    // the lens shows: the ring bound to the pipe (a line up it), the crack in the floor to the post
    out.marks.push({ id: 'ring', ...W(P.pipe[0] - 0.4, P.pipe[1]), y: yC + 2.1, to: { ...W(P.pipe[0], P.pipe[1]), y: yC + 7.5 }, room: 'butemple' });
  }
  // ---- ז the relief model beside the great relief: Twinsun in section, its five vents, vanes and crystals, the fault
  {
    const c = P.model, y0 = Y(c[0], c[1]);
    T.put(c[0], c[1], 0, (kk) => { kk.add(cyl(1.0, 1.1, 0.9, 16), MAT.stone('grey', 1), 0, 0.45, 0); kk.add(cyl(1.08, 1.08, 0.08, 16), MAT.stone('sand', 1), 0, 0.92, 0); }, 1.1, 0.95);
    const g = k.pivot(X(c[0]), y0 + 0.96, Z(c[1]), 0);
    const shell = new THREE.Mesh(sphere(0.78, 22, 12), MAT.flat('#8a7a6a', 0.7)); shell.scale.y = 0.55; g.add(shell);
    const sea = new THREE.Mesh(cyl(0.8, 0.8, 0.04, 22), MAT.flat('#3a7a9a', 0.3)); sea.position.y = 0.02; g.add(sea);
    const vents = [], vanes = [], crystals = [], crM = MAT.glow('#bff4ff', '#58c8ff', 0.2).clone(), faultM = MAT.glow('#ff9a60', '#ff5a20', 0.3).clone();   // (their own: the story lights them)
    for (let n = 0; n < 5; n++) {
      const a = -1.1 + n * 0.55, vx = Math.sin(a) * 0.62, vz = Math.cos(a) * 0.62 - 0.1, vy = 0.24;
      const v = new THREE.Mesh(cyl(0.09, 0.12, 0.14, 10), MAT.iron()); v.position.set(vx, vy, vz); g.add(v);
      const cap = new THREE.Mesh(cyl(0.11, 0.11, 0.03, 10), MAT.brass()); cap.position.set(vx, vy + 0.08, vz); g.add(cap); vents.push(cap);
      const vane = new THREE.Group(); vane.position.set(vx, vy + 0.22, vz); g.add(vane);
      for (let q = 0; q < 3; q++) { const b = new THREE.Mesh(rbox(0.2, 0.01, 0.05, 0.004), MAT.flat('#e8dcc0', 0.6)); b.rotation.y = q * 2.094; vane.add(b); }
      vanes.push(vane);
      const cr = new THREE.Mesh(cyl(0.001, 0.04, 0.12, 5), crM); cr.position.set(vx * 0.6, 0.12, vz * 0.6); g.add(cr); crystals.push(cr);
    }
    const fault = new THREE.Mesh(rbox(1.2, 0.02, 0.03, 0.005), faultM); fault.position.set(0, 0.36, 0.05); fault.rotation.y = 0.5; g.add(fault);
    const lev = k.pivot(X(P.modelLever[0]), y0, Z(P.modelLever[1]), 0);
    { const p = new THREE.Mesh(cyl(0.06, 0.07, 1.0, 6), MAT.iron()); p.position.y = 0.5; lev.add(p); }
    const arm = new THREE.Group(); arm.position.y = 1.0; lev.add(arm);
    { const m = new THREE.Mesh(cyl(0.025, 0.025, 0.6, 5), MAT.steel()); m.position.y = 0.3; arm.add(m); const kn = new THREE.Mesh(sphere(0.06, 6, 5), MAT.flat('#c83a2a', 0.6)); kn.position.y = 0.6; arm.add(kn); }
    arm.rotation.z = 0.5;
    B.ccol(X(P.modelLever[0]), Z(P.modelLever[1]), 0.12, y0 + 1.5, { noStand: true });
    k.add(plane(1.1, 0.3), plate2('THE SHELL · A MODEL', '#2f6a7a', '#f2e6c8', 384, 96), X(c[0]), y0 + 0.5, Z(c[1]) + 1.12);
    T.lamp(c[0], c[1] + 0.8, '#ffe0b0');
    out.model = { g, vents, vanes, crystals, fault, arm, crM, faultM, ...world(c), y: y0, lever: world(P.modelLever) };
    R.npcSpots.ilka = T.spot(24.8, 5.5, 2.6);   // (Ilka waits by her model, a hand's reach from it: dig.js place)
    out.dust.push({ ...world([18.5, 1.5]), y: y0 + 5 });
  }
}

// the stone guardian: a kneeling figure of the temple's sandstone, its seams lit at each of the drill's kicks; pieces in a
// hierarchy the story poses (kneel, rise, charge, hold up the arch). FIX-163: half as big again (GUARD_S, the same
// pieces: no more meshes or materials), broad in the shoulders, heavy in the fists; its glow is the court's (the
// buttresses' cracks light with it)
export const GUARD_S = 1.5;
function guardianModel(B, x, y, z, glow) {
  let st = MAT.stone('sand', 1), dk = MAT.stone('grey', 1);   // (glow: the court's own; the story pulses it)
  // (TEMPLELEVER-2212: the walls' own stone, kneeling behind the pipe: the owner took it for rubble. Red stone, only his)
  if (TLEVER) { st = st.clone(); st.color.multiply(new THREE.Color('#e08a5c')); dk = dk.clone(); dk.color.multiply(new THREE.Color('#a8503a')); }
  const root = new THREE.Group(); root.position.set(x, y, z); root.scale.setScalar(GUARD_S); B.group.add(root);
  const mesh = (geo, m, px, py, pz, parent, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(px, py, pz); if (o.sx) me.scale.set(o.sx, o.sy ?? 1, o.sz ?? 1); me.castShadow = me.receiveShadow = true; parent.add(me); return me; };
  const hips = new THREE.Group(); hips.position.y = 1.0; root.add(hips);
  mesh(rbox(0.9, 0.4, 0.6, 0.08), st, 0, 0, 0, hips);
  const legs = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.28, -0.1, 0); hips.add(l); mesh(rbox(0.34, 0.95, 0.4, 0.06), dk, 0, -0.45, 0, l); mesh(rbox(0.38, 0.14, 0.6, 0.04), st, 0, -0.92, 0.08, l); legs.push(l); }
  const torso = new THREE.Group(); torso.position.y = 0.2; hips.add(torso);
  mesh(rbox(1.0, 1.0, 0.62, 0.1), st, 0, 0.5, 0, torso);
  mesh(rbox(1.45, 0.3, 0.76, 0.06), dk, 0, 1.0, 0, torso);   // (the shoulders: a broad yoke)
  const seams = []; for (const sy of [0.25, 0.6]) { const sm = mesh(rbox(1.02, 0.03, 0.64, 0.005), glow, 0, sy, 0, torso); seams.push(sm); }
  const head = new THREE.Group(); head.position.y = 1.15; head.position.z = 0.08; torso.add(head);   // (sunk a little between them, thrust forward)
  mesh(rbox(0.46, 0.46, 0.46, 0.1), st, 0, 0.23, 0, head);
  const eyes = []; for (const s of [-1, 1]) eyes.push(mesh(rbox(0.13, 0.05, 0.02, 0.01), glow, s * 0.11, 0.27, 0.235, head));
  const arms = [];
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(s * 0.78, 0.92, 0); torso.add(a); mesh(rbox(0.34, 0.95, 0.36, 0.06), dk, 0, -0.45, 0, a); mesh(rbox(0.46, 0.38, 0.5, 0.06), st, 0, -1.0, 0.04, a); arms.push(a); }
  return { root, hips, torso, head, legs, arms, seams, eyes, glow };
}

// ================================================================ bu_cata: the catacombs (ד)
// gridRoom from temple161.js (passed in: it lives there)
export function buildCata163(scene, physics, { gridRoom, RoomBuilder, T161_AT, pieces }) {
  const A = T161_AT.bu_cata, B = new RoomBuilder(scene, physics, 'bu_cata', A.x, A.z), R = B.room, k = B.k;
  R.view = 12; R.follow = 0.7;
  const T = gridRoom(B, 'bu_cata', { lights: 4, li: 4.2, ld: 10, wall: MAT.stone('slate', 2), floor: MAT.stone('grey', 3) }), { X, Z, Y, W } = T;
  const out = (R.t163 = { marks: [], dust: [], planks: [], sand: [] });
  const y0 = Y(4, 8);
  // in from the east floor by the service door (west); out to the old room (east)
  T.portal(0.05, 8.98, Math.PI / 2, 1.6, 2.4);
  T.exit(0.4, 9.0, 0.75, { room: 'butemple' });
  R.spawn = T.spot(2.6, 9.0, Math.PI / 2);
  R.entries = { butemple: { ...R.spawn } };
  T.portal(39.95, 8.98, -Math.PI / 2, 1.6, 2.4);
  T.exit(39.6, 9.0, 0.75, { room: 'bu_old' });
  R.entries.bu_old = T.spot(37.2, 9.0, -Math.PI / 2);
  // the entrance: the Project's lamp and a crate of their tools: safe, lit
  T.worklamp(3.0, 6.8, 0); T.near(5.5, 10.8, (i, j) => T.crates(i, j, 2, false), 2, 1);
  // the bone shelves: the wall between the two walks, niches cut in its faces with old jars and bones of the burials
  // (HOLES-2512: low in the wall, under the height the view cuts it at, each a hollow with its jar and skull; they were
  //  black boards facing into the wall, standing in the air over its cut top)
  if (HOLES) {
    const O = opening(B.group, { pts: rect(0.72, 0.29), depth: 0.42, dark: 1.3, floorLit: 0.8, wall: 'slate', rim: { mat: MAT.stone('sand', 1), w: 0.06, h: 0.13 }, name: 'niche' });
    O.inside.add(inPit([[cyl(0.06, 0.07, 0.17, 9), -0.17, -0.2, 0.06, -Math.PI / 2], [sphere(0.075, 9, 7), 0.15, -0.19, 0.07]], '#d8ccb0', 1.1));
    const at = []; for (let i = 11; i <= 21; i += 2) for (const [j, f] of [[7, -1], [10, 1]]) at.push(new THREE.Matrix4().makeRotationX(f * Math.PI / 2).setPosition(X(i + 0.5), y0 + 0.25, Z(j) + f * 0.12));
    O.g.updateMatrixWorld(true); const inv = O.g.matrixWorld.clone().invert(), ms = []; O.g.traverse((m) => { if (m.isMesh) ms.push(m); });
    for (const m of ms) { const I = new THREE.InstancedMesh(m.geometry, m.material, at.length), L = inv.clone().multiply(m.matrixWorld); at.forEach((a, n) => I.setMatrixAt(n, a.clone().multiply(L)));
      I.name = m.name; I.renderOrder = m.renderOrder; I.userData.keep = true; I.receiveShadow = m.receiveShadow; B.group.add(I); }
    B.group.remove(O.g);
  } else for (let i = 11; i <= 21; i += 2) for (const [j, f] of [[6.98, 1], [10.02, -1]]) k.at(X(i + 0.5), y0, Z(j), f > 0 ? 0 : Math.PI, () => { k.add(plane(0.7, 0.5), MAT.flat('#0e0b0a'), 0, 1.1, 0.01); k.add(rbox(0.8, 0.06, 0.16, 0.01), MAT.stone('sand', 1), 0, 0.84, 0.04); k.add(cyl(0.07, 0.08, 0.2, 7), MAT.flat('#c8b89a', 0.8), -0.15, 0.97, -0.04); k.add(sphere(0.08, 7, 5), MAT.flat('#e8dcc4', 0.8), 0.15, 0.95, -0.05); });
  // the north walk: sand drifted in (quiet underfoot); the south walk: the Project's planks over the old floor's pits (they rock)
  k.add(rbox(14 * CELL, 0.04, 5 * CELL - 0.2, 0.02), MAT.flat('#d8c08a', 0.95), X(16), y0 + 0.02, Z(4.5));
  for (let i = 9; i <= 22; i++) for (let j = 10; j <= 14; j += 2) {
    const m = k.pivot(X(i + 0.5), y0 + 0.07, Z(j + 1), (i * 7 + j) % 3 ? 0.04 : -0.06);
    const pl = new THREE.Mesh(rbox(CELL - 0.04, 0.06, 1.62, 0.01), MAT.planks(i % 3 ? 'honey' : 'dark')); pl.receiveShadow = pl.castShadow = true; m.add(pl);
    out.planks.push({ g: m, ...W(i + 0.5, j + 1), y: y0 });
  }
  k.add(rbox(14 * CELL, 0.02, 5 * CELL, 0.01), MAT.flat('#0a0807'), X(16), y0 + 0.01, Z(12.5));
  out.sandBox = { x0: B.cx + X(9), x1: B.cx + X(23), z0: B.cz + Z(2), z1: B.cz + Z(7) };
  out.plankBox = { x0: B.cx + X(9), x1: B.cx + X(23), z0: B.cz + Z(10), z1: B.cz + Z(15) };
  // where the stone falls as he first walks in (ceiling's dust and a block); the creatures' places
  out.fall = { ...W(14.5, 12.0), y: y0 };
  out.mites = [W(16.5, 12.4), W(27.6, 8.2)];
  out.mitesFace = [0.6, -Math.PI / 2];
  // the bell in the burial room's south-east corner, hung from a beam (the ball rings it: the creature goes to look)
  const bx = 27.2, bj = 13.6;
  k.add(rbox(0.12, 0.12, 1.6, 0.01), MAT.wood('dark'), X(bx), y0 + 2.6, Z(bj) - 0.1);
  const bell = k.pivot(X(bx), y0 + 2.5, Z(bj), 0);
  { const m = new THREE.Mesh(lathe([[0.001, 0.0], [0.2, -0.03], [0.25, -0.34], [0.17, -0.27], [0.11, -0.03], [0.001, 0.0]], 14), MAT.brass()); m.castShadow = true; bell.add(m); const c = new THREE.Mesh(sphere(0.05, 6, 5), MAT.iron()); c.position.y = -0.32; bell.add(c); }
  out.bell = { g: bell, ...W(bx, bj), y: y0 + 2.3 };
  out.bellTarget = { ...W(bx, bj), y: y0 + 2.25, r: 0.7, material: 'machine', result: 'switch', t163: 'bell', done: false, onHit() {} };
  R.ballTargets.push(out.bellTarget);
  T.lamp(26.5, 12.0, '#ffb070');
  // the burial room: sarcophagi of the old keepers along its walls
  for (const [i, j, a] of [[24.2, 7.0, 0], [24.2, 13.2, 0]]) T.put(i, j, a, (kk) => { kk.add(rbox(2.0, 0.8, 0.9, 0.06), MAT.stone('sand', 1), 0, 0.4, 0); kk.add(rbox(2.1, 0.14, 1.0, 0.05), MAT.stone('grey', 1), 0, 0.86, 0); }, 0.95, 0.95);
  // the landing: the Project's ladder up to the hatch on the east floor, out of the dark; the door east
  {
    // (FIX-163: the shaft's stone ring at the walls' top, where the room's ceiling would be: higher, it hung in the air
    //  over the cut-away room)
    const lx = X(35.5), lz = Z(3.2), lad = MAT.wood('pale'), LT = 2.75;
    for (const s of [-1, 1]) k.add(rbox(0.07, LT + 0.1, 0.07, 0.01), lad, lx + s * 0.26, y0 + (LT + 0.1) / 2, lz);
    for (let y = 0.3; y < LT; y += 0.34) k.add(cyl(0.025, 0.025, 0.52, 5), lad, lx, y0 + y, lz, 0, { rz: Math.PI / 2 });
    k.add(lathe([[0.62, LT - 0.2], [0.82, LT - 0.2], [0.86, LT], [0.62, LT]], 14), MAT.stone('sand', 1), lx, y0, lz);
    const light = k.pivot(lx, y0 + LT - 0.05, lz, 0); light.add(new THREE.Mesh(cyl(0.6, 0.6, 0.02, 14), MAT.glow('#fff2d8', '#ffe0a0', 0.9)));
    light.visible = false;
    const mouth = DOORS2312 ? mouth2312(k, lx, y0 + LT, lz) : null; mouth?.set(false);   // (DOORS-2312: a plank lid, or the ladder going on up into the light)
    const bolt = k.pivot(lx + 0.3, y0 + LT - 0.45, lz, 0); { const m = new THREE.Mesh(rbox(0.3, 0.08, 0.08, 0.01), MAT.iron()); bolt.add(m); }
    out.ladder = { ...W(35.5, 4.4), y: y0, light, bolt, open: false, setOpen(b) { this.open = !!b; light.visible = !!b && !mouth; mouth?.set(b); bolt.position.x = lx + (b ? 0.5 : 0.3); } };
    out.ladder.stand = T.spot(35.5, 5.0, 0);   // (where he comes down: story/temple163.js climbs it)
    T.lamp(35.5, 5.0, '#ffd8a0');
  }
  T.lamp(4.0, 8.5, '#ffd8a0'); T.lamp(16.0, 4.5, '#9fc8ff'); T.lamp(16.0, 12.5, '#ffb070'); T.lamp(30.5, 8.5, '#9fc8ff');
  out.dust.push({ ...W(14.5, 11.5), y: y0 + 3.4 }, { ...W(26.0, 8.5), y: y0 + 3.4 }, { ...W(35.0, 8.5), y: y0 + 3.4 });
  // the lens shows the drill's line through the rock: the burial room's east wall hums with it
  out.marks.push({ id: 'cata', ...W(31.0, 5.2), y: y0 + 1.6, room: 'bu_cata' });
  if (TEMPLE163B) cata163b({ B, T, k, R });
  T.years({ ropes: false, rubble: false, stakes: false });
  T.finish();
  return B.finish();
}

// ================================================================ bu_old: the tour's last room (ה)
export function buildOld163(scene, physics, { gridRoom, RoomBuilder, T161_AT, pieces }) {
  const A = T161_AT.bu_old, B = new RoomBuilder(scene, physics, 'bu_old', A.x, A.z), R = B.room, k = B.k;
  R.view = 11; R.follow = 0.6;
  const T = gridRoom(B, 'bu_old', { lights: 4, li: 4.2, ld: 10 }), { X, Z, Y, W } = T;
  const out = (R.t163 = { marks: [], dust: [] });
  const y0 = Y(9, 8);
  T.portal(0.05, 7.98, Math.PI / 2, 1.6, 2.4);
  T.exit(0.4, 8.0, 0.75, { room: 'bu_cata' });
  R.spawn = T.spot(2.4, 8.0, Math.PI / 2);
  R.entries = { bu_cata: { ...R.spawn } };
  // the stair up to the snakes' court (north): its steps going up into the dark
  T.portal(9.98, 0.05, 0, 1.8, 2.6);
  if (!DOORS2312) for (let n = 0; n < 4; n++) k.add(rbox(1.6, 0.18, 0.32, 0.02), MAT.stone('slate', 1), X(10), y0 + 0.09 + n * 0.18, Z(0.9) - n * 0.3);
  T.exit(10.0, 0.5, 0.75, { room: 'butemple' });
  // (OLDFACE-2312, the local agents, 23.12, row 450: he came down the stair facing it, so a held key took him straight back up)
  R.entries.butemple = T.spot(10.0, 2.6, typeof location !== 'undefined' && /[?&]oldface=old\b/.test(location.search) ? Math.PI : 0);
  // the old halls (the maze) through the east door
  // (NOLENS-2312: closed: the wall whole)
  if (!MAZESHUT) { T.portal(19.95, 7.98, -Math.PI / 2, 1.6, 2.4); T.exit(19.6, 8.0, 0.75, { room: 'bumaze' }); }
  R.entries.bumaze = T.spot(17.4, 8.0, -Math.PI / 2);
  // the visitors' height marks on the pillar: a painted scale, names and years scratched beside it (our own)
  const marksTex = canvasTex(128, 384, (x, w, h) => {
    x.fillStyle = '#cdb894'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#7a3a2a'; x.lineWidth = 3; x.beginPath(); x.moveTo(22, 20); x.lineTo(22, h - 10); x.stroke();
    for (let n = 0; n <= 16; n++) { const y = h - 10 - n * 22; x.beginPath(); x.moveTo(14, y); x.lineTo(n % 4 ? 28 : 36, y); x.stroke(); }
    x.fillStyle = '#4a2a1a'; x.font = 'bold 13px sans-serif';
    const names = [['TIKO', 120], ['NADA', 150], ['ILA & SEN', 185], ['BRUN', 205], ['ROSA', 230], ['PIM', 255], ['OLA', 280]];
    for (const [s, y] of names) { x.beginPath(); x.moveTo(30, y); x.lineTo(46, y); x.stroke(); x.fillText(s, 48, y + 4); }
    x.fillStyle = 'rgba(60,40,30,0.55)'; x.font = '11px sans-serif'; x.fillText('tour 112', 70, 140); x.fillText('tour 340', 66, 222);
  });
  T.put(13.0, 5.0, 0, (kk) => { kk.add(rbox(0.9, 3.0, 0.9, 0.06), MAT.stone('sand', 1), 0, 1.5, 0); kk.add(plane(0.5, 1.6), MAT.map(marksTex, 0.9), 0, 1.05, 0.46); kk.add(rbox(1.05, 0.25, 1.05, 0.04), MAT.stone('grey', 1), 0, 3.05, 0); }, 0.55, 3.1);
  out.marksPillar = W(13.0, 5.9);
  // the fallen shelf against the west wall, north of the door: older marks behind it, cut, not painted (the first
  // visitors'). (FIX-163: it stood against the south wall, which the camera cuts away; the marks hung in the air.) Its
  // local z is toward the wall (-x): it leans with its top on the wall, over the marks; moved, it slides south along it
  const shX = X(1) + 0.5, shZ = Z(3.2);
  const shelf = k.pivot(shX, y0, shZ, -Math.PI / 2);
  { const m = new THREE.Mesh(rbox(2.2, 1.6, 0.3, 0.03), MAT.wood('dark')); m.position.set(0, 0.78, 0.2); m.rotation.x = 0.3; m.castShadow = true; shelf.add(m); for (let n = 0; n < 3; n++) { const p = new THREE.Mesh(rbox(0.3, 0.2, 0.25, 0.02), MAT.paper('#f2ead2', '#4a4a5a', 'lines')); p.position.set(-0.7 + n * 0.6, 0.1, -0.3); p.rotation.y = n * 0.4 - 0.4; shelf.add(p); } }
  const older = canvasTex(256, 128, (x, w, h) => { x.fillStyle = '#bba684'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; for (let n = 0; n < 6; n++) { x.beginPath(); x.moveTo(20 + n * 38, 110); x.lineTo(20 + n * 38, 110 - (30 + (n * 37) % 50)); x.stroke(); x.beginPath(); x.moveTo(12 + n * 38, 110 - (30 + (n * 37) % 50)); x.lineTo(28 + n * 38, 110 - (30 + (n * 37) % 50)); x.stroke(); } x.font = 'bold 12px serif'; x.fillStyle = '#3a2a1a'; x.fillText('Ꮖ  ᛉ  ⊕', 90, 20); });
  k.add(plane(2.0, 1.0), MAT.map(older, 0.9), X(1) + 0.02, y0 + 0.9, shZ, Math.PI / 2);
  const shCol = B.col(X(1) + 0.3, shZ, 0.3, 1.1, y0 + 1.0, { noStand: true });
  out.shelf = { g: shelf, ...W(2.9, 3.2), y: y0, moved: false, setMoved(b) { this.moved = !!b; shelf.position.z = shZ + (b ? 2.0 : 0); shelf.rotation.y = -Math.PI / 2 + (b ? 0.25 : 0); shCol.z = B.cz + shZ + (b ? 2.0 : 0); B.physics.update(shCol); } };
  // the cracked wall: the north wall west of the stair, which faces the play camera (FIX-163: it was the south wall, cut
  // away by the camera, so the crack and the lens's mark hung in the air). Ilka's mount turned toward it to show it
  const CK = [6.5, 1];
  const crack = k.pivot(X(CK[0]), y0, Z(CK[1]) + 0.03, 0);
  // (CRACKGLOW-2312, the owner, 23.12, a photo of a blue rectangle on this wall: what the lens shows was a flat sheet of
  //  light, 2.2 × 2.8 m. Now the crack itself: one broken line with its branches, the light in it and a soft halo round it.
  //  ?crackglow=old)
  const CG = typeof location === 'undefined' || !/[?&]crackglow=old\b/.test(location.search);
  const crackPic = (light) => canvasTex(256, 320, (x, w, h) => {
    const main = [[34, 300], [62, 262], [54, 232], [92, 196], [86, 168], [128, 134], [120, 104], [164, 74], [176, 40], [214, 14]], arms = [[[62, 262], [100, 256], [118, 270]], [[92, 196], [56, 180], [40, 150]], [[128, 134], [170, 140], [196, 124], [228, 130]], [[120, 104], [90, 84], [84, 56]], [[164, 74], [200, 82]]];
    const line = (P, r, c) => { x.strokeStyle = c; x.lineWidth = r; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); };
    x.clearRect(0, 0, w, h); x.lineCap = x.lineJoin = 'round';
    if (light) { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'lighter'; for (const [r, a] of [[44, 0.05], [30, 0.07], [18, 0.12], [9, 0.25]]) { line(main, r, `rgba(70,190,255,${a})`); for (const P of arms) line(P, r * 0.6, `rgba(70,190,255,${a})`); } line(main, 3.5, '#d8f6ff'); for (const P of arms) line(P, 1.8, '#9fe0ff'); x.globalCompositeOperation = 'source-over'; } else { line(main.map(([a, b]) => [a + 2, b + 2]), 9, 'rgba(230,214,180,0.35)'); line(main, 8, '#100c0a'); for (const P of arms) line(P, 3.5, '#15110e'); }
  });
  if (CG) { const m = new THREE.Mesh(plane(2.24, 2.8), new THREE.MeshStandardMaterial({ map: crackPic(false), transparent: true, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set(0, 1.45, 0.012); crack.add(m); }
  else for (let n = 0; n < 8; n++) { const m = new THREE.Mesh(rbox(0.05, 0.5, 0.02, 0.005), MAT.flat('#15110e')); m.position.set(-0.8 + n * 0.22, 0.4 + n * 0.28, 0); m.rotation.z = n % 2 ? 0.6 : -0.5; crack.add(m); }
  const pulse = new THREE.Mesh(plane(2.2, 2.8), MAT.glow('#9fe8ff', '#40c8ff', 1.4)); pulse.position.set(0, 1.4, 0.01); pulse.material = pulse.material.clone(); pulse.material.transparent = true; pulse.material.opacity = 0; pulse.material.depthWrite = false; crack.add(pulse);
  if (CG) { pulse.geometry = plane(2.24, 2.8); pulse.material = new THREE.MeshBasicMaterial({ map: crackPic(true), color: '#bfe8ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }); pulse.position.set(0, 1.45, 0.03); }
  out.crack = { g: crack, pulse, ...W(CK[0], CK[1] + 0.6), y: y0 + 1.4 };
  out.marks.push({ id: 'crack', ...W(CK[0], CK[1] + 0.4), y: y0 + 1.4, room: 'bu_old' });
  // Ilka's research mount in the middle: a brass tripod, a ring holding the lens; at rest turned a little off the cracked
  // wall, the demo turns it on to it
  const mount = k.pivot(X(10.0), y0, Z(9.0), 0);
  for (let n = 0; n < 3; n++) { const a = n * 2.094, m = new THREE.Mesh(cyl(0.02, 0.02, 1.3, 5), MAT.brass()); m.position.set(Math.sin(a) * 0.2, 0.62, Math.cos(a) * 0.2); m.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); mount.add(m); }
  const head = new THREE.Group(); head.position.y = 1.3; mount.add(head);
  { const r = new THREE.Mesh(torus(0.16, 0.025, 6, 18), MAT.brass()); head.add(r); }
  const lens = new THREE.Mesh(cyl(0.14, 0.14, 0.02, 18), MAT.glass('#bff4ff', 0.55)); lens.rotation.x = Math.PI / 2; head.add(lens);
  const tag = new THREE.Mesh(plane(0.26, 0.12), MAT.paper('#f2ead2', '#4a4a5a', 'lines')); tag.position.set(0, -0.32, 0.02); head.add(tag);
  B.ccol(X(10.0), Z(9.0), 0.28, y0 + 1.4, { noStand: true });
  const demoYaw = Math.atan2(X(CK[0]) - X(10.0), Z(CK[1]) - Z(9.0)), restYaw = demoYaw + 0.8;
  head.rotation.y = restYaw;
  out.mount = { g: mount, head, lens, ...W(10.0, 9.9), y: y0, restYaw, demoYaw, setTaken(b) { lens.visible = !b; }, setDemo(b) { head.rotation.y = b ? demoYaw : restYaw; } };
  // the tour's last room: benches for the groups, the end board
  for (const [i, j] of [[5.0, 4.0], [5.0, 6.0]]) T.put(i, j, Math.PI / 2, (kk) => { kk.add(rbox(2.0, 0.08, 0.45, 0.02), MAT.wood('honey'), 0, 0.46, 0); for (const s of [-1, 1]) kk.add(rbox(0.08, 0.46, 0.4, 0.01), MAT.wood('dark'), s * 0.9, 0.23, 0); }, 0.3, 0.5);
  k.add(plane(1.6, 0.45), plate2('END OF THE TOUR · THANK YOU', '#2f6a7a', '#f2e6c8', 512, 128), X(10.0), y0 + (DOORS2312 ? 2.47 : 2.8), Z(1) + (DOORS2312 ? 0.36 : 0.04));   // (DOORS-2312: on the lintel, not over the opening)
  T.lamp(10.0, 8.0, '#ffd8a0'); T.lamp(14.0, 12.0, '#9fe8ff'); T.lamp(4.0, 8.0, '#ffb070');
  out.dust.push({ ...W(10, 6), y: y0 + 3.2 }, { ...W(16, 13), y: y0 + 3.2 });
  if (TEMPLE163B) old163b({ B, T, k, R });
  T.years({ ropes: false, rubble: false, stakes: false });
  T.finish();
  return B.finish();
}
