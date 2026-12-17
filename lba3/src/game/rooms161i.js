// ROOMS-161i (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160's second
// table): Otringal's rooms at LBA2's size. REF-160 has no plan picture for Zeelich (its crawl did not run there), so
// each room keeps the structure ZEELICH-1 drew from its study of the original (the room's own file says it) and takes
// the original's wall-to-wall size from REF-160. Our own geometry, each room's own kit (its walls' colours, its pieces
// handed over by its file); nothing of LBA2's meshes, pictures, sounds or words.
//   otrhotel   the Imperial Hotel's lobby (S81), 35.6 × 33.0 m (ours was 22 × 16): the raised floor along the back and
//              the left, 0.9 m up, with the members' desks, the key rack and the coin machines between the two tall
//              doorways to the hotel; the lounge below it, the pool at the front right, the door from the plaza in the
//              left wall
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (otrhotel.js)
//
// CONTRACT
//   buildHotel161(scene, physics, K) → { otrhotel }   (otrhotel.js buildOtrHotelRoom; K: { at, HOTEL, pieces })
//     exit 'otrhotel-out' (the left wall's door); HOTEL as otrhotel.js's (desk, register, machines, npcSpots) and
//     HOTEL.deckChair (the far deck chair by the pool: story/npcs179.js sits Johnny there)
//   HOTEL161_LIFE, relayRoom(room, life)   the lobby's floors and its people's stops (islandlife.js OTRHOTEL_ROOM)
//   R161I: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { stepMat } from '../engine/textures.js';
import { MAT, M, TEX, CANV, rbox, plane, cyl, sphere, lathe, torus, canvasTex, rug, pottedPlant, bookcase, jar, counter, railing, table, chair, crate } from './props.js';
import { RoomBuilder } from './interiors.js';

export const R161I = {
  otrhotel: { W: 35.6, D: 33.0, H: 7.0, UH: 0.9, door: { side: 'left', at: 10.4 } },
  otrbar: { W: 29.0, D: 28.4, H: 6.4, UH: 0.6, door: { side: 'left', at: 12.0 } },   // (S136 32.1 × 31.3: 90 % and 91 %)
};

// ---------------------------------------------------------------- shared
// a raised floor: its body, a cap course proud of its faces, a brass band under the cap, a dark plinth at its foot,
// the room's floor on top
function deck(B, x0, z0, x1, z1, h, { body, cap, band = null, pave = null, plinth = null }) {
  const k = B.k, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  k.add(rbox(w, h - 0.03, d, 0.02), body, cx, (h - 0.03) / 2, cz);
  k.add(rbox(w + 0.08, 0.1, d + 0.08, 0.035), cap, cx, h - 0.05, cz);
  if (band) k.add(rbox(w + 0.03, 0.05, d + 0.03, 0.01), band, cx, h - 0.16, cz);
  if (pave) k.add(rbox(w - 0.1, 0.02, d - 0.1, 0.005), pave, cx, h + 0.008, cz);
  if (plinth) k.add(rbox(w + 0.05, 0.14, d + 0.05, 0.02), plinth, cx, 0.07, cz);
  return B.col(cx, cz, w / 2 + 0.04, d / 2 + 0.04, h);
}
// a flight of n steps over the box (x0, z0)–(x1, z1), rising toward `up` ('-x', '+x', '-z', '+z') to y1
function flight(B, x0, z0, x1, z1, up, y1, n, { body, cap }) {
  const k = B.k, alongX = up.endsWith('x'), sgn = up[0] === '+' ? 1 : -1;
  const L = alongX ? x1 - x0 : z1 - z0, run = L / n, rise = y1 / n;
  for (let i = 0; i < n; i++) {
    const top = rise * (i + 1), a = sgn > 0 ? (alongX ? x0 : z0) + i * run : (alongX ? x1 : z1) - (i + 1) * run, c = a + run / 2;
    const [cx, cz, w, d] = alongX ? [c, (z0 + z1) / 2, run, z1 - z0] : [(x0 + x1) / 2, c, x1 - x0, run];
    k.add(rbox(w + (alongX ? 0.02 : 0), top - 0.03, d + (alongX ? 0 : 0.02), 0.015), stepMat(body), cx, (top - 0.03) / 2, cz);
    k.add(rbox(w + 0.04, 0.06, d + 0.04, 0.012), stepMat(cap), cx, top - 0.03, cz);
    B.col(cx, cz, alongX ? run / 2 + 0.12 : w / 2, alongX ? d / 2 : run / 2 + 0.12, top, { stair: true });   // (+0.12: the steps overlap: no seam)
  }
}
// brass posts with a rope between them along a raised floor's edge, from (x0, z0) to (x1, z1) (one axis), on top of it at y;
// an unseen fence under them (no jump off the edge; the camera and the ball pass)
function ropes(B, x0, z0, x1, z1, y, { post, rope }) {
  const k = B.k, L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.1)), ux = (x1 - x0) / L, uz = (z1 - z0) / L;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ux * L * i / n, z = z0 + uz * L * i / n;
    k.add(cyl(0.12, 0.14, 0.06, 12), post, x, y + 0.03, z);
    k.add(cyl(0.035, 0.045, 0.9, 8), post, x, y + 0.48, z);
    k.add(sphere(0.07, 10, 8), post, x, y + 0.96, z);
  }
  for (let i = 0; i < n; i++) {
    const xa = x0 + ux * L * i / n, za = z0 + uz * L * i / n, seg = L / n;
    // (a rope that sags: three pieces, the middle lower)
    for (const [f0, f1, dy0, dy1] of [[0, 0.35, 0, -0.08], [0.35, 0.65, -0.08, -0.08], [0.65, 1, -0.08, 0]]) {
      const a = { x: xa + ux * seg * f0, y: y + 0.86 + dy0, z: za + uz * seg * f0 }, b = { x: xa + ux * seg * f1, y: y + 0.86 + dy1, z: za + uz * seg * f1 };
      const l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), tilt = Math.atan2(b.y - a.y, seg * (f1 - f0));
      k.add(cyl(0.022, 0.022, l, 6), rope, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, 0, Math.abs(ux) > 0.5 ? { rz: Math.PI / 2 + tilt * Math.sign(ux) } : { rx: Math.PI / 2 - tilt * Math.sign(uz) });
    }
  }
  return B.col((x0 + x1) / 2, (z0 + z1) / 2, Math.abs(x1 - x0) / 2 + 0.06, Math.abs(z1 - z0) / 2 + 0.06, y + 1.0, { bottom: y - 0.05, seeThrough: true, noStand: true, noBall: true });
}
// an unseen wall over a low one (no jump over it); the camera and the ball pass
const fence = (B, x, z, hw, hd, from, to = 4.2) => B.col(x, z, hw, hd, to, { bottom: from, seeThrough: true, noStand: true, noBall: true, camSkip: true, noCamOcc: true });

// ================================================================ the Imperial Hotel's lobby (S81)
const HT = { teal: '#2a5a62', deep: '#16323a', gold: '#c89a4a', cream: '#ecd6b8' };
// the lobby's wall: teal plaster, faintly mottled, lit a little from within (tiles every 2 m)
const hotelWall = () => M('h161_wall', () => {
  const t = TEX.plaster('#2c5c64'), m = new THREE.MeshStandardMaterial({ map: t, color: '#7fb4b8', roughness: 0.85, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.1 });
  m.userData.tile = 2; return m;
});
// the frieze under the cornice: dark teal with gold squares (a 2 m piece)
const friezeTex = () => canvasTex(512, 64, (x, W, H) => {
  x.fillStyle = HT.deep; x.fillRect(0, 0, W, H);
  x.fillStyle = HT.gold; x.fillRect(0, 4, W, 4); x.fillRect(0, H - 8, W, 4);
  for (let i = 0; i < 16; i++) { x.fillRect(i * 32 + 9, 20, 14, 14); x.fillRect(i * 32 + 13, 24, 6, 6); }
  x.fillStyle = '#16323a'; for (let i = 0; i < 16; i++) x.fillRect(i * 32 + 13, 24, 6, 6);
});
// a gilded scroll for the wall (two curls), on clear ground
const scrollTex = () => canvasTex(256, 128, (x, W, H) => {
  x.clearRect(0, 0, W, H); x.strokeStyle = HT.gold; x.lineCap = 'round';
  x.lineWidth = 9; x.beginPath(); x.arc(84, 64, 40, Math.PI * 0.25, Math.PI * 1.7); x.stroke();
  x.beginPath(); x.arc(84, 64, 18, Math.PI * 1.2, Math.PI * 2.4); x.stroke();
  x.beginPath(); x.arc(172, 64, 40, Math.PI * 1.25, Math.PI * 2.7); x.stroke();
  x.beginPath(); x.arc(172, 64, 18, Math.PI * 0.2, Math.PI * 1.4); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(110, 30); x.quadraticCurveTo(128, 64, 146, 98); x.stroke();
});
// the timetable by the door (ours: twelve years on, the spaceship to Twinsun; the island shuttles)
const timetableTex = () => canvasTex(256, 320, (x, W, H) => {
  x.fillStyle = '#16323a'; x.fillRect(0, 0, W, H); x.strokeStyle = HT.gold; x.lineWidth = 8; x.strokeRect(6, 6, W - 12, H - 12);
  x.fillStyle = HT.gold; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('DEPARTURES', W / 2, 52);
  x.fillRect(30, 66, W - 60, 3);
  x.font = 'bold 22px sans-serif'; x.fillStyle = '#bfe9ff';
  [['SPACESHIP', '#f0c040'], ['TWINSUN · CITADEL', '#bfe9ff'], ['', ''], ['SHUTTLES', '#f0c040'], ['THE ISLANDS', '#bfe9ff'], ['EVERY HOUR', '#bfe9ff']].forEach(([s, c], i) => { x.fillStyle = c; x.fillText(s, W / 2, 110 + i * 34); });
});
// a luggage label (Citadel's ferry star on a cream tag; ours)
const labelTex = () => canvasTex(64, 48, (x, W, H) => {
  x.fillStyle = '#f2ead6'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8452f'; x.fillRect(0, 0, W, 10);
  x.fillStyle = '#2a5a7a'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; x.lineTo(W / 2 + Math.cos(a) * r, 29 + Math.sin(a) * r); } x.fill();
});

// the hotel's pieces (ours)
function marbleTable(k, gold) {
  k.add(cyl(0.72, 0.72, 0.05, 24), MAT.paint('#e8e0d2', 0.35), 0, 0.76, 0);
  k.add(torus(0.72, 0.025, 6, 28), gold, 0, 0.76, 0, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.07, 0.1, 0.72, 10), gold, 0, 0.37, 0);
  k.add(cyl(0.34, 0.38, 0.04, 16), gold, 0, 0.02, 0);
  k.add(cyl(0.025, 0.03, 0.2, 8), gold, 0, 0.88, 0);
  k.add(sphere(0.11, 12, 8), MAT.glow('#fbf6ee', '#ffe8c0', 0.9), 0, 1.02, 0);
  return { r: 0.74, top: 0.8 };
}
function stool(k, gold) {
  k.add(cyl(0.17, 0.17, 0.07, 12), MAT.paint('#3f8a8e', 0.5), 0, 0.66, 0);
  k.add(cyl(0.03, 0.03, 0.62, 6), gold, 0, 0.32, 0);
  k.add(cyl(0.14, 0.16, 0.03, 10), gold, 0, 0.015, 0);
  return { r: 0.18, top: 0.7 };
}
function sofa(k, w, cream, gold) {
  k.add(rbox(w, 0.42, 0.82, 0.14), cream, 0, 0.27, 0);
  k.add(rbox(w, 0.62, 0.24, 0.12), cream, 0, 0.72, -0.31);
  for (const sx of [-1, 1]) { k.add(rbox(0.22, 0.6, 0.84, 0.1), cream, sx * (w / 2 - 0.11), 0.38, 0); k.add(cyl(0.035, 0.035, 0.08, 8), gold, sx * (w / 2 - 0.12), 0.04, 0.3); k.add(cyl(0.035, 0.035, 0.08, 8), gold, sx * (w / 2 - 0.12), 0.04, -0.3); }
  for (let i = 0; i < Math.round(w / 0.8); i++) k.add(rbox(0.7, 0.14, 0.6, 0.07), MAT.cloth('#f4e2c8', '#dcc8a8'), -w / 2 + 0.5 + i * ((w - 1.0) / Math.max(1, Math.round(w / 0.8) - 1)), 0.5, 0.05);
  return { hw: w / 2, hd: 0.43, top: 1.0 };
}
function lowTable(k, w, d, gold) {
  k.add(rbox(w, 0.05, d, 0.02), MAT.paint('#e8e0d2', 0.35), 0, 0.44, 0);
  k.add(rbox(w + 0.03, 0.03, d + 0.03, 0.01), gold, 0, 0.41, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(cyl(0.03, 0.03, 0.4, 6), gold, sx * (w / 2 - 0.08), 0.2, sz * (d / 2 - 0.08));
  return { hw: w / 2, hd: d / 2, top: 0.47 };
}
// a palm in a brass urn on a dark foot
function palm(k, gold, s = 1.6) {
  k.add(cyl(0.3 * s / 1.6, 0.34 * s / 1.6, 0.08, 14), MAT.paint(HT.deep, 0.5), 0, 0.04, 0);
  k.add(lathe([[0.001, 0], [0.16, 0], [0.24, 0.16], [0.2, 0.36], [0.25, 0.44], [0.001, 0.44]].map(([r, y]) => [r * s / 1.6, y * s / 1.6]), 16), gold, 0, 0.08, 0);
  k.at(0, 0.08 + 0.1 * s / 1.6, 0, 0, () => pottedPlant(k, { kind: 'leafy', s: s * 0.8, potColor: '#c89a4a' }));
  return { r: 0.3 * s / 1.6 + 0.05, top: 1.2 * s / 1.6 + 0.3 };
}
// a standard lamp (ROOMS-161i: in place of the old room's lamp blocks): a marble foot, a fluted brass column with
// collars, a pleated cream shade lit from inside, a brass finial
function floorLamp(k, dark, gold) {
  k.add(cyl(0.26, 0.3, 0.08, 18), MAT.paint(HT.deep, 0.5), 0, 0.04, 0);
  k.add(lathe([[0.001, 0], [0.22, 0], [0.22, 0.04], [0.12, 0.1], [0.06, 0.14], [0.001, 0.14]], 18), MAT.paint('#e8e0d2', 0.35), 0, 0.08, 0);
  k.add(cyl(0.035, 0.045, 1.5, 10), gold, 0, 0.95, 0);
  for (const y of [0.3, 0.9, 1.6]) k.add(cyl(0.06, 0.06, 0.05, 12), gold, 0, y, 0);
  const shade = M('h161_shade', () => new THREE.MeshStandardMaterial({ color: '#f4e6c8', emissive: '#ffd890', emissiveIntensity: 0.55, roughness: 0.8, side: THREE.DoubleSide }));
  const sh = [];
  for (let i = 0; i <= 16; i++) { const a = i / 16; sh.push([0.34 - a * 0.16 + ((i % 2) ? 0.012 : 0), a * 0.36]); }
  k.add(lathe(sh, 24), shade, 0, 1.58, 0);
  k.add(torus(0.34, 0.012, 6, 24), gold, 0, 1.58, 0, 0, { rx: Math.PI / 2 });
  k.add(torus(0.18, 0.01, 6, 20), gold, 0, 1.94, 0, 0, { rx: Math.PI / 2 });
  k.add(sphere(0.035, 8, 6), gold, 0, 2.0, 0);
  return { r: 0.3, top: 2.0 };
}
// a doorway's dressing (ROOMS-161i: the doors were dark holes): pilasters either side with their caps, a lintel with a
// lit sign over it, a lamp each side, and a painted view of what lies outside in the opening
function dressDoor(B, k, { x, z, ry = Math.PI / 2, w, h, frame, pil, sign, view, lamp = '#ffe2a8' }) {
  k.at(x, 0, z, ry, () => {
    for (const sx of [-1, 1]) {
      k.add(rbox(0.34, h + 0.1, 0.16, 0.03), pil, sx * (w / 2 + 0.28), (h + 0.1) / 2, 0.1);
      k.add(rbox(0.44, 0.12, 0.22, 0.03), frame, sx * (w / 2 + 0.28), h + 0.16, 0.1);
      k.add(rbox(0.44, 0.14, 0.22, 0.03), frame, sx * (w / 2 + 0.28), 0.07, 0.1);
      k.add(rbox(0.1, 0.26, 0.06, 0.02), frame, sx * (w / 2 + 0.28), h - 0.4, 0.21);
      k.add(sphere(0.12, 12, 8), MAT.glow('#fff4e0', lamp, 1.1), sx * (w / 2 + 0.28), h - 0.18, 0.3);
    }
    k.add(rbox(w + 1.2, 0.14, 0.26, 0.03), frame, 0, h + 0.29, 0.12);
    if (sign) { k.add(rbox(Math.min(w + 0.4, 2.4), 0.5, 0.08, 0.03), frame, 0, h + 0.64, 0.1); k.add(plane(Math.min(w + 0.2, 2.2), 0.38), MAT.map(sign, 0.6, { emissive: '#ffffff', emissiveMap: sign, emissiveIntensity: 0.55 }), 0, h + 0.64, 0.145); }
    if (view) k.add(plane(w + 0.2, h + 0.1), M('d161v_' + view.id, () => new THREE.MeshBasicMaterial({ map: view.tex(), toneMapped: false })), 0, (h + 0.1) / 2, -0.75);
  });
  const c = Math.cos(ry), s = Math.sin(ry), side = Math.abs(s) > 0.5;
  for (const sx of [-1, 1]) { const lx = sx * (w / 2 + 0.28), lz = 0.12; B.col(x + lx * c + lz * s, z - lx * s + lz * c, side ? 0.1 : 0.2, side ? 0.2 : 0.1, h + 0.3, { noStand: true }); }
}
// the view through a door: sky, white Zeelich houses, a palm, the paving in sun
const plazaTex = (sea) => () => canvasTex(128, 192, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, '#7ec4ec'); g.addColorStop(1, '#d8eef8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffffff'; for (const [cx, cy, r] of [[30, 30, 14], [44, 26, 12], [96, 44, 10]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  if (sea) { x.fillStyle = '#3a8ab8'; x.fillRect(0, H * 0.5, W, H * 0.2); x.fillStyle = '#b07a40'; x.fillRect(0, H * 0.62, W, 6); x.fillStyle = '#f4f0e8'; x.fillRect(70, H * 0.38, 40, 32); x.fillStyle = '#e0703a'; x.beginPath(); x.moveTo(66, H * 0.38); x.lineTo(90, H * 0.3); x.lineTo(114, H * 0.38); x.fill(); }
  else { x.fillStyle = '#f2ece0'; x.fillRect(0, H * 0.34, 50, H * 0.4); x.fillRect(82, H * 0.3, 46, H * 0.44); x.fillStyle = '#c87a4a'; x.fillRect(0, H * 0.32, 52, 8); x.fillRect(80, H * 0.28, 48, 8);
    x.fillStyle = '#3a6a8a'; for (const wx of [12, 30, 94, 112]) x.fillRect(wx, H * 0.42, 10, 16);
    x.fillStyle = '#7a5a3a'; x.fillRect(62, H * 0.36, 5, H * 0.38); x.fillStyle = '#3a8a4a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(64 + Math.cos(i) * 14, H * 0.35 + Math.sin(i * 2) * 4, 16, 5, i * 0.6, 0, 7); x.fill(); } }
  x.fillStyle = '#e8d4b0'; x.fillRect(0, H * 0.72, W, H * 0.28); x.strokeStyle = 'rgba(160,120,80,0.5)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(0, H * 0.72 + i * 8); x.lineTo(W, H * 0.72 + i * 8); x.stroke(); }
});
const signTex = (text, bg, fg) => canvasTex(256, 48, (x, W, H) => { x.fillStyle = bg; x.fillRect(0, 0, W, H); x.fillStyle = fg; x.font = 'bold 26px serif'; x.textAlign = 'center'; x.fillText(text, W / 2, 33); });
// the porters' trolley by the door, with guests' cases (twelve years on: Twinsun's guests, Citadel's labels on them)
function trolley(k, gold, label) {
  k.add(rbox(1.3, 0.05, 0.7, 0.02), MAT.paint('#3a2a20', 0.5), 0, 0.3, 0);
  for (const sx of [-1, 1]) { k.add(cyl(0.025, 0.025, 1.6, 6), gold, sx * 0.6, 1.1, 0); for (const sz of [-1, 1]) k.add(cyl(0.09, 0.09, 0.05, 12), MAT.iron(), sx * 0.55, 0.09, sz * 0.3, 0, { rx: Math.PI / 2 }); }
  k.add(torus(0.6, 0.025, 6, 20, Math.PI), gold, 0, 1.9, 0);
  [[0.9, 0.45, 0.55, '#8a3a2a', -0.12], [0.75, 0.35, 0.5, '#2a5a7a', 0.0], [0.5, 0.3, 0.42, '#c8963a', 0.1]].reduce((y, [w, h, d, c, dx]) => {
    k.add(rbox(w, h, d, 0.05), MAT.paint(c, 0.6), dx, y + h / 2, 0);
    k.add(rbox(0.18, 0.04, 0.05, 0.01), MAT.paint('#2a1a10', 0.5), dx, y + h + 0.02, 0);
    k.add(plane(0.14, 0.1), label, dx + w / 2 - 0.15, y + h / 2, d / 2 + 0.012);
    return y + h;
  }, 0.33);
  return { hw: 0.66, hd: 0.36, top: 1.4 };
}
// the pool's heater (twelve years on: the Project's heat warms the pool): a teal box with its green lamp, a copper feed
function heatBox(k) {
  k.add(rbox(0.6, 0.8, 0.45, 0.06), MAT.paint('#2f7a7a', 0.5), 0, 0.4, 0);
  k.add(rbox(0.5, 0.06, 0.38, 0.02), MAT.copper(), 0, 0.83, 0);
  k.add(sphere(0.06, 10, 8), MAT.glow('#9fffa8', '#30d060', 1.2), 0.16, 0.62, 0.23);
  k.add(rbox(0.3, 0.12, 0.02, 0.01), MAT.paint('#f2ead6', 0.7), -0.1, 0.62, 0.23);
  k.add(cyl(0.045, 0.045, 0.7, 8), MAT.copper(), 0, 0.1, 0.55, 0, { rx: Math.PI / 2 });
  return { hw: 0.32, hd: 0.25, top: 0.9 };
}
// the round banquette round a planter column (the lobby's middle on the right)
function banquette(k, cream, gold, dark) {
  const R0 = 1.25;
  k.add(cyl(R0 + 0.5, R0 + 0.5, 0.42, 28), cream, 0, 0.27, 0);
  k.add(cyl(R0 + 0.52, R0 + 0.52, 0.06, 28), gold, 0, 0.04, 0);
  k.add(cyl(R0, R0, 0.95, 24), cream, 0, 0.6, 0);
  k.add(cyl(R0 - 0.2, R0 - 0.1, 1.2, 20), dark, 0, 0.6, 0);
  k.add(cyl(R0 - 0.12, R0 - 0.12, 0.05, 20), gold, 0, 1.2, 0);
  return { r: R0 + 0.52, top: 1.2 };
}
// a twisted column (the doorways'), copper and amber bands
function twisted(k, x, y, z, h) {
  const n = Math.round(h / 0.36);
  for (let i = 0; i < n; i++) k.add(cyl(0.17, 0.17, h / n, 8), MAT.paint(i % 2 ? '#c8864a' : '#e8a86a', 0.4), x, y + (i + 0.5) * h / n, z, i * 0.35);
  k.add(rbox(0.46, 0.14, 0.46, 0.03), MAT.brass(), x, y + 0.07, z); k.add(rbox(0.46, 0.14, 0.46, 0.03), MAT.brass(), x, y + h + 0.07, z);
}

export function buildHotel161(scene, physics, K) {
  const id = 'otrhotel', P = R161I[id], { W, D, H, UH } = P, t = 0.5;
  const B = new RoomBuilder(scene, physics, id, K.at.x, K.at.z), R = B.room, k = B.k, PC = K.pieces, HOTEL = K.HOTEL;
  R.view = 13; R.follow = 0.6; R.music = 'zeelich_in';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, DOORZ = P.door.at;
  const gold = MAT.brass(), cap = MAT.paint(HT.deep, 0.5), dark = MAT.stone('slate', 1.5), body = MAT.paint('#24525a', 0.6);
  const floor = MAT.tiles('#b8704a', '#a8643f', '#6a3a2a', false, 4), cream = MAT.cloth(HT.cream, '#d4bc9c'), teal = MAT.paint('#2f6a72', 0.5);
  const doorView = MAT.flat('#0e1416', 0.9), glass = MAT.glow('#e4f2f4', '#a8d4dc', 0.7);
  const UZ1 = BZ + 7.9, UX1 = LX + 9.4, UZ2 = 3.4;   // the back strip to z UZ1; the left strip to x UX1, as far as z UZ2
  const DOORS = [-12.4, 10.6], DY = 3.6;              // the two tall doorways to the hotel, in the back wall on the strip
  const WINS_L = [-13.0, -6.6, -2.6, 1.4], WINS_F = [6.4, 14.2];
  B.shell({ floor, slab: dark, body: hotelWall(), low: MAT.paint(HT.deep, 0.55), rail: gold, cap, H, t, dado: 1.2, rimH: 0.5, rimMat: cap, W, D,
    back: DOORS.map((x) => ({ kind: 'door', at: x, w: 2.0, h: DY, y0: UH, frame: gold, view: doorView, sill: cap })),
    left: [{ kind: 'door', at: DOORZ, w: 2.0, h: 3.2, y0: 0, frame: gold, sill: cap },
      ...WINS_L.map((z) => ({ kind: 'window', at: z, w: 1.3, h: 1.8, y0: UH + 1.0, frame: gold, sill: cap, mullion: gold, glass, lining: MAT.paint('#d8ccb8', 0.8) })),
      ...WINS_F.map((z) => ({ kind: 'window', at: z, w: 1.3, h: 1.8, y0: 1.1, frame: gold, sill: cap, mullion: gold, glass, lining: MAT.paint('#d8ccb8', 0.8) }))] });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.8, to: 'otrhotel-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };
  // the walls' dress: the frieze under the cornice, gilded scrolls between the openings, round heads over the windows
  const fz = M('h161_frieze', () => new THREE.MeshStandardMaterial({ map: friezeTex(), roughness: 0.6, emissive: '#ffffff', emissiveMap: friezeTex(), emissiveIntensity: 0.12 }));
  const sc = M('h161_scroll', () => new THREE.MeshStandardMaterial({ map: scrollTex(), transparent: true, alphaTest: 0.3, roughness: 0.4, metalness: 0.5, emissive: '#c89a4a', emissiveIntensity: 0.15 }));
  for (let x = LX + 1.0; x < RX - 0.9; x += 2.0) k.add(plane(2.0, 0.32), fz, x, H - 0.55, BZ + 0.02);
  for (let z = BZ + 1.0; z < FZ; z += 2.0) k.add(plane(2.0, 0.32), fz, LX + 0.02, H - 0.55, Math.min(z, FZ - 1.0), Math.PI / 2);
  k.add(rbox(W, 0.06, 0.06, 0.02), gold, 0, H - 0.75, BZ + 0.03); k.add(rbox(0.06, 0.06, D, 0.02), gold, LX + 0.03, H - 0.75, 0);
  for (const x of [-15.6, -8.6, 4.2, 14.6]) k.add(plane(1.6, 0.8), sc, x, 5.0, BZ + 0.03);
  for (const z of [-15.0, -9.8, -4.6, 0.0, 4.2, 8.2, 12.4]) k.add(plane(1.6, 0.8), sc, LX + 0.03, 5.0, z, Math.PI / 2);
  // the lobby's clock, high over the desks
  k.add(cyl(0.62, 0.62, 0.08, 28), gold, -3.0, 4.9, BZ + 0.05, 0, { rx: Math.PI / 2 });
  k.add(plane(1.0, 1.0), MAT.map(CANV.clock(), 0.5), -3.0, 4.9, BZ + 0.1);
  k.add(torus(0.56, 0.04, 6, 28), gold, -3.0, 4.9, BZ + 0.1);

  // ---- the raised floor: the back strip (full width) and the left strip, 0.9 m up, brass bands, ropes on brass posts
  deck(B, LX - t + 0.02, BZ - t + 0.02, RX + t - 0.02, UZ1, UH, { body, cap, band: gold, pave: floor, plinth: cap });
  deck(B, LX - t + 0.02, UZ1, UX1, UZ2, UH, { body, cap, band: gold, pave: floor, plinth: cap });
  const S1 = { x: 10.4, w: 2.6 }, S2 = { z: -0.2, w: 2.6 }, S3 = { x: -13.2, w: 2.6 };   // the three stairs down
  flight(B, S1.x - S1.w / 2, UZ1, S1.x + S1.w / 2, UZ1 + 1.5, '-z', UH, 3, { body, cap });
  flight(B, UX1, S2.z - S2.w / 2, UX1 + 1.5, S2.z + S2.w / 2, '-x', UH, 3, { body, cap });
  flight(B, S3.x - S3.w / 2, UZ2, S3.x + S3.w / 2, UZ2 + 1.5, '-z', UH, 3, { body, cap });
  const rp = { post: gold, rope: MAT.paint('#2f8a9a', 0.45) }, e = 0.06;
  ropes(B, UX1 + 0.1, UZ1 + e, S1.x - S1.w / 2 - 0.15, UZ1 + e, UH, rp);
  ropes(B, S1.x + S1.w / 2 + 0.15, UZ1 + e, RX - 0.25, UZ1 + e, UH, rp);
  ropes(B, UX1 + e, UZ1 + 0.1, UX1 + e, S2.z - S2.w / 2 - 0.15, UH, rp);
  ropes(B, UX1 + e, S2.z + S2.w / 2 + 0.15, UX1 + e, UZ2 - 0.1, UH, rp);
  ropes(B, LX + 0.3, UZ2 + e, S3.x - S3.w / 2 - 0.15, UZ2 + e, UH, rp);
  ropes(B, S3.x + S3.w / 2 + 0.15, UZ2 + e, UX1 - 0.1, UZ2 + e, UH, rp);

  // ---- on the back strip: the two doorways between twisted columns, the members' desks, the key rack, the vase shelves,
  //      the coin machines, a sitting corner on the right, the porters' trolley on the left
  for (const x of DOORS) for (const sx of [-1, 1]) twisted(k, x + sx * 1.25, UH, BZ + 0.24, DY + 0.1);
  const DX1 = -4.0, DX2 = 1.9, DZ = BZ + 2.2;
  const desk = (x, z) => {
    k.add(rbox(2.6, 0.96, 0.72, 0.16), teal, x, UH + 0.5, z);
    k.add(rbox(2.66, 0.05, 0.76, 0.01), gold, x, UH + 0.86, z);
    k.add(rbox(2.72, 0.06, 0.86, 0.03), MAT.wood('dark'), x, UH + 1.01, z);
    k.add(rbox(2.68, 0.12, 0.78, 0.02), cap, x, UH + 0.06, z);
    B.col(x, z, 1.36, 0.43, UH + 1.06, { noStand: true });
    for (const dx of [-0.85, 0, 0.85]) B.put(x + dx, z + 0.8, 0, (kk) => stool(kk, gold), { y: UH });
  };
  desk(DX1, DZ); desk(DX2, DZ);
  k.add(sphere(0.14, 12, 8), MAT.paint('#c83a3a', 0.4), DX1 - 0.6, UH + 1.12, DZ, 0, { sy: 0.6 });
  for (let i = 0; i < 4; i++) k.add(sphere(0.05, 8, 6), MAT.paint(['#e8b84a', '#c84a3a', '#e8d070', '#8ac04a'][i], 0.5), DX1 - 0.66 + (i % 2) * 0.1, UH + 1.17, DZ - 0.04 + (i > 1 ? 0.08 : 0));
  k.add(rbox(0.5, 0.06, 0.36, 0.02), MAT.paper('#f2ead6', '#3a2a1a', 'leaf'), DX2 + 0.5, UH + 1.07, DZ);   // the register
  k.add(cyl(0.06, 0.07, 0.08, 10), gold, DX2 - 0.7, UH + 1.08, DZ); k.add(sphere(0.035, 8, 6), gold, DX2 - 0.7, UH + 1.14, DZ);   // the desk's bell
  // the vase shelves (the third's free end: the fourth fragment's place, story/temple613.js, from the register)
  for (const c of [-5.5, -3.0, -0.5]) {
    k.add(rbox(1.8, 0.05, 0.3, 0.01), gold, c, UH + 1.6, BZ + 0.18);
    for (const sx of [-0.7, 0.7]) k.add(rbox(0.04, 0.18, 0.26, 0.01), gold, c + sx, UH + 1.5, BZ + 0.16);
    for (let j = 0; j < 3; j++) jar(k, c - 0.6 + j * 0.55, UH + 1.63, BZ + 0.18, 'vase', ['#b8bcc4', '#c83a3a', '#b8bcc4'][j], 1.6);
  }
  // the key rack behind the second desk: pigeonholes in a brass frame, a key in most
  { const x = 4.1, y = UH + 1.0, w = 1.8, h = 1.3;
    k.add(rbox(w, h, 0.24, 0.02), MAT.wood('dark'), x, y + h / 2, BZ + 0.13);
    k.add(rbox(w + 0.08, 0.06, 0.28, 0.01), gold, x, y + h + 0.03, BZ + 0.14); k.add(rbox(w + 0.08, 0.06, 0.28, 0.01), gold, x, y - 0.03, BZ + 0.14);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) {
      const cx = x - w / 2 + 0.15 + i * 0.3, cy = y + 0.17 + j * 0.31;
      k.add(plane(0.24, 0.25), MAT.flat('#1a120c', 0.9), cx, cy, BZ + 0.255);
      if ((i * 7 + j * 3) % 5) { k.add(rbox(0.03, 0.12, 0.02, 0.005), gold, cx, cy - 0.02, BZ + 0.27); k.add(torus(0.025, 0.008, 4, 10), gold, cx, cy + 0.06, BZ + 0.27); }
    } }
  const machines = [];
  for (const [x, kind] of [[7.4, 'life'], [6.4, 'magic']]) { B.put(x, BZ + 0.45, 0, (kk) => PC.coinMachine(kk, kind), { y: UH }); machines.push({ x: B.cx + x, z: B.cz + BZ + 1.2, a: Math.PI, kind }); }
  for (const [x, z] of [[-8.6, BZ + 1.0], [-6.4, UZ1 - 0.9], [5.2, UZ1 - 0.9]]) B.put(x, z, 0, (kk) => PC.tierLamp(kk, 1.3), { y: UH });
  for (const [x, z] of [[LX + 0.8, BZ + 0.8], [RX - 0.8, BZ + 0.8], [-14.6, BZ + 0.8], [12.8, BZ + 0.8], [-10.2, BZ + 0.8], [8.4, BZ + 0.8]]) B.put(x, z, 0, (kk) => palm(kk, gold, 1.7), { y: UH });
  // the sitting corner on the right: a sofa against the wall, two armchairs, a low table with the day's papers
  { const cx = 14.8;
    B.put(cx, BZ + 2.2, 0, (kk) => sofa(kk, 2.6, cream, gold), { y: UH });
    for (const dx of [-1.3, 1.3]) B.put(cx + dx, BZ + 5.6, Math.PI + dx * 0.15, (kk) => PC.armchair(kk), { y: UH });
    B.put(cx, BZ + 3.9, 0, (kk) => lowTable(kk, 1.6, 0.8, gold), { y: UH });
    k.add(rbox(0.42, 0.015, 0.3, 0.003), MAT.paper('#f0ead8', '#4a4a50', 'lines'), cx - 0.3, UH + 0.48, BZ + 3.85, 0.2);
    k.add(rbox(0.42, 0.015, 0.3, 0.003), MAT.paper('#f0ead8', '#4a4a50', 'lines'), cx + 0.25, UH + 0.48, BZ + 3.95, -0.3);
    k.at(cx, UH + 0.02, BZ + 3.9, 0, () => rug(k, 4.2, 4.6, ['#7a2a2a', '#c89a4a', '#2a5a62', '#e8d4b0', '#3a1414'], 4)); }
  // the porters' trolley by the left doorway (Twinsun's guests: the spaceship comes in at the island's port now)
  const label = MAT.map(labelTex(), 0.8);
  B.put(-15.4, BZ + 3.0, 0.3, (kk) => trolley(kk, gold, label), { y: UH });
  // a runner from the left stair to the desks
  k.at(DX1 + (DX2 - DX1) / 2, UH + 0.02, (DZ + UZ1) / 2 + 0.9, 0, () => rug(k, 7.6, 3.2, ['#2a5a62', '#c89a4a', '#7a2a2a', '#e8d4b0', '#16323a'], 2));

  // ---- the left strip: four marble tables with their stools, a bookcase between the windows, lamps and palms
  // (the stools turned a fifth: a gap toward the room, the manicurist's place)
  const TABLES = [[-15.0, -5.6], [-11.6, -4.0], [-15.0, -1.4], [-11.6, 0.6]];
  for (const [x, z] of TABLES) {
    B.put(x, z, 0, (kk) => marbleTable(kk, gold), { y: UH });
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 + Math.PI / 5; B.put(x + Math.sin(a) * 1.05, z + Math.cos(a) * 1.05, 0, (kk) => stool(kk, gold), { y: UH }); }
  }
  B.put(LX + 0.3, -4.6, Math.PI / 2, (kk) => bookcase(kk, { w: 1.6, h: 2.0, d: 0.36, pal: 'dark', seed: 8 }), { y: UH });
  for (const [x, z] of [[-9.2, -7.8], [LX + 0.8, -8.6]]) B.put(x, z, 0, (kk) => PC.tierLamp(kk, 1.3), { y: UH });
  for (const [x, z] of [[-9.2, 2.6], [LX + 0.8, 0.4], [-16.6, 2.6]]) B.put(x, z, 0, (kk) => palm(kk, gold, 1.5), { y: UH });

  // ---- the lounge below the strips: four armchairs facing the room (the explorer's is the second), low tables, lamp
  //      blocks, a rug; the round banquette on the right; the fountain by the way in
  const CH = [-3.0, -1.0, 1.0, 3.0], CZ = -4.6;
  k.at(0, 0, CZ + 1.0, 0, () => rug(k, 9.0, 4.4, ['#7a2a2a', '#c89a4a', '#2a5a62', '#e8d4b0', '#3a1414'], 3));
  CH.forEach((x, i) => B.put(x, CZ, [0.2, -0.08, 0.08, -0.2][i], (kk) => PC.armchair(kk)));
  for (const x of [-2.0, 2.0]) B.put(x, CZ + 1.6, 0, (kk) => lowTable(kk, 1.2, 0.7, gold));
  for (const [x, z] of [[-5.2, CZ], [5.2, CZ], [0.0, CZ - 2.6]]) B.put(x, z, 0, (kk) => floorLamp(kk, dark, gold));
  B.put(12.4, -2.0, 0, (kk) => banquette(kk, cream, gold, dark));
  k.add(cyl(1.08, 1.08, 0.02, 24), MAT.flat('#4a3220', 1), 12.4, 1.215, -2.0);
  for (const [dx, dz, s] of [[0, 0, 2.3], [0.55, 0.35, 1.5], [-0.5, 0.4, 1.6], [0.1, -0.6, 1.5]]) k.at(12.4 + dx, 1.1, -2.0 + dz, 0, () => pottedPlant(k, { kind: dx ? 'leafy' : 'spiky', s, potColor: '#16323a' }));
  for (const [x, z] of [[8.2, -6.6], [16.6, -6.6], [16.8, 2.6]]) B.put(x, z, 0, (kk) => palm(kk, gold, 1.6));
  // the fountain: a round basin with a brass cap and a lit jet (Esmer shapes: a ribbed dome on a stem)
  { const fx = -6.0, fz = 8.6, r0 = 1.5;
    k.add(cyl(r0 + 0.12, r0 + 0.18, 0.5, 32), dark, fx, 0.25, fz); k.add(torus(r0 + 0.12, 0.08, 6, 32), gold, fx, 0.52, fz, 0, { rx: Math.PI / 2 });
    k.add(new THREE.CircleGeometry(r0, 32), MAT.tiles('#5aa8c4', '#4a98b4', '#2a5a6a', false, 6), fx, 0.505, fz, 0, { rx: -Math.PI / 2 });
    k.add(new THREE.CircleGeometry(r0, 32), MAT.glass('#3a8ab0', 0.6), fx, 0.53, fz, 0, { rx: -Math.PI / 2 });
    k.add(cyl(0.12, 0.18, 1.2, 12), gold, fx, 0.6, fz);
    k.add(lathe([[0.001, 0], [0.5, 0], [0.46, 0.14], [0.3, 0.3], [0.001, 0.36]], 18), MAT.paint('#3f8a8e', 0.4), fx, 1.2, fz);
    k.add(sphere(0.13, 12, 8), MAT.glow('#e0f8ff', '#9fe0ff', 1.0), fx, 1.62, fz);
    B.ccol(fx, fz, r0 + 0.2, 0.6, { noStand: true }); }
  for (const [x, z] of [[-3.0, 3.0], [-10.8, 6.9]]) B.put(x, z, 0, (kk) => floorLamp(kk, dark, gold));
  // the way in: a runner from the door, the timetable on its stand, the porters' second trolley, two palms by the door
  k.at(-14.2, 0, DOORZ, Math.PI / 2, () => rug(k, 2.2, 6.8, ['#2a5a62', '#c89a4a', '#7a2a2a', '#e8d4b0', '#16323a'], 5));
  { const x = -14.4, z = DOORZ - 2.6;
    k.add(rbox(0.9, 1.2, 0.06, 0.02), MAT.map(timetableTex(), 0.6), x, 1.25, z, 0.3);
    k.add(rbox(1.0, 1.3, 0.04, 0.02), gold, x - Math.sin(0.3) * 0.03, 1.25, z - Math.cos(0.3) * 0.03, 0.3);
    k.add(cyl(0.04, 0.05, 0.7, 8), gold, x, 0.35, z - 0.05); k.add(cyl(0.3, 0.32, 0.04, 14), gold, x, 0.02, z - 0.05);
    B.ccol(x, z, 0.4, 1.9, { noStand: true }); }
  for (const z of [DOORZ - 1.7, DOORZ + 1.7]) B.put(LX + 0.7, z, 0, (kk) => palm(kk, gold, 1.5));
  // the waiting sofas in the front left, either side of a low table (kept low: they are nearer the camera than he is)
  B.put(-9.0, 13.2, Math.PI / 2, (kk) => sofa(kk, 2.4, cream, gold));
  B.put(-4.4, 13.2, -Math.PI / 2, (kk) => sofa(kk, 2.4, cream, gold));
  B.put(-6.7, 13.2, 0, (kk) => lowTable(kk, 1.4, 0.9, gold));
  k.at(-6.7, 0, 13.2, 0, () => rug(k, 6.0, 3.6, ['#2a5a62', '#c89a4a', '#7a2a2a', '#e8d4b0', '#16323a'], 6));

  // ---- the pool at the front right behind a low kerb; the deck chairs beside it; its heater
  const PX0 = 4.0, PX1 = RX + t - 0.02, PZ0 = 6.4, PZ1 = FZ + t - 0.02, KH = 0.45;
  k.add(rbox(PX1 - PX0, KH, 0.4, 0.03), cap, (PX0 + PX1) / 2, KH / 2, PZ0 + 0.2);
  k.add(rbox(0.4, KH + 0.006, PZ1 - PZ0, 0.03), cap, PX0 + 0.2, (KH + 0.006) / 2, (PZ0 + PZ1) / 2);
  k.add(rbox(PX1 - PX0 + 0.08, 0.06, 0.5, 0.02), MAT.paint('#e8e0d2', 0.4), (PX0 + PX1) / 2, KH + 0.02, PZ0 + 0.2);
  k.add(rbox(0.5, 0.066, PZ1 - PZ0 + 0.08, 0.02), MAT.paint('#e8e0d2', 0.4), PX0 + 0.2, KH + 0.026, (PZ0 + PZ1) / 2);
  const pw = PX1 - PX0 - 0.4, pd = PZ1 - PZ0 - 0.4, pcx = PX0 + 0.4 + pw / 2, pcz = PZ0 + 0.4 + pd / 2;
  k.add(plane(pw, pd), MAT.tiles('#5aa8c4', '#4a98b4', '#2a5a6a', false, 6), pcx, 0.02, pcz, 0, { rx: -Math.PI / 2 });
  k.add(plane(pw, pd), MAT.glass('#3a8ab0', 0.72), pcx, KH - 0.12, pcz, 0, { rx: -Math.PI / 2 });
  // (the water's inner faces: the kerbs' insides tiled under the water line)
  k.add(plane(pw, KH - 0.12), MAT.tiles('#5aa8c4', '#4a98b4', '#2a5a6a', false, 6), pcx, (KH - 0.12) / 2, PZ0 + 0.41);
  k.add(plane(pd, KH - 0.12), MAT.tiles('#5aa8c4', '#4a98b4', '#2a5a6a', false, 6), PX0 + 0.41, (KH - 0.12) / 2, pcz, Math.PI / 2);
  // a brass ladder over the left kerb
  for (const dz of [-0.3, 0.3]) k.add(torus(0.3, 0.03, 6, 14, Math.PI), gold, PX0 + 0.2, KH + 0.06, 9.1 + dz);
  B.col((PX0 + PX1) / 2, (PZ0 + PZ1) / 2, (PX1 - PX0) / 2, (PZ1 - PZ0) / 2, 1.0, { seeThrough: true, noStand: true });
  const CHAIRS = [[2.6, 7.6], [2.6, 10.6], [2.6, 13.6]];
  for (const [x, z] of CHAIRS) B.put(x, z, Math.PI / 2, (kk) => PC.deckChair(kk));
  for (const z of [9.1, 12.1]) B.put(2.6, z, 0, (kk) => { kk.add(cyl(0.26, 0.26, 0.04, 14), MAT.paint('#e8e0d2', 0.4), 0, 0.5, 0); kk.add(cyl(0.03, 0.03, 0.5, 6), gold, 0, 0.25, 0); kk.add(cyl(0.18, 0.2, 0.03, 12), gold, 0, 0.015, 0); return { r: 0.27, top: 0.55 }; });
  B.put(5.0, PZ0 - 0.5, 0, (kk) => heatBox(kk));
  // palms and a lamp along the pool's back kerb; two armchairs looking at the water from the middle of the room
  for (const x of [8.8, 14.6]) B.put(x, PZ0 - 0.6, 0, (kk) => palm(kk, gold, 1.6));
  B.put(11.7, PZ0 - 0.7, 0, (kk) => floorLamp(kk, dark, gold));
  for (const z of [9.0, 12.0]) B.put(-0.6, z, Math.PI / 2 + (z < 10 ? 0.25 : -0.25), (kk) => PC.armchair(kk));
  B.put(-0.4, 10.5, 0, (kk) => lowTable(kk, 0.7, 0.7, gold));
  // daylight in the plaza door (warm, fading up and to the sides)
  { const day = M('h161_day', () => new THREE.MeshBasicMaterial({ map: canvasTex(64, 128, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,214,0)'); g.addColorStop(0.5, 'rgba(255,240,214,0.4)'); g.addColorStop(1, 'rgba(255,244,222,1)');
      x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in';
      const s2 = x.createLinearGradient(0, 0, w, 0); s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(0.18, 'rgba(0,0,0,1)'); s2.addColorStop(0.82, 'rgba(0,0,0,1)'); s2.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = s2; x.fillRect(0, 0, w, h); }), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    k.add(plane(1.9, 3.1), day, LX - t - 0.05, 1.55, DOORZ, Math.PI / 2); }
  // the plaza door dressed: cream pilasters with gold caps, a gold lintel with the lit PLAZA sign, a lamp each side,
  // the plaza in sun beyond
  dressDoor(B, k, { x: LX, z: DOORZ, w: 2.0, h: 3.2, frame: gold, pil: MAT.paint(HT.cream, 0.45), sign: signTex('THE PLAZA', HT.deep, HT.gold), view: { id: 'plaza', tex: plazaTex(false) } });

  // ---- light: warm over the strips and the lounge, cool over the pool, the way in
  B.light('#fff0d8', 6, 20, -6.0, 5.4, -11.0); B.light('#fff0d8', 5.5, 18, 8.0, 5.4, -11.0); B.light('#ffe8c8', 5, 18, -12.5, 4.6, -2.0);
  B.light('#fff0d8', 6, 20, 2.0, 5.0, -2.0); B.light('#bfe6ff', 3.5, 16, 10.5, 3.2, 11.0); B.light('#ffe8c8', 5, 18, -7.0, 4.6, 10.0);

  Object.assign(HOTEL, {
    desk: { x: B.cx + (DX1 + DX2) / 2, z: B.cz + DZ + 1.0, r: 1.4 },
    register: { x: B.cx + DX2 + 0.5, z: B.cz + DZ + 0.8, r: 0.9 },
    machines,
    deckChair: { x: B.cx + CHAIRS[0][0], z: B.cz + CHAIRS[2][1] },
    npcSpots: {
      clerk: { x: B.cx + DX2, z: B.cz + DZ - 0.75, a: 0 },
      explorer: { x: B.cx + CH[1], z: B.cz + CZ, a: -0.08 },           // in the second armchair of the lounge
      manicurist: { x: B.cx - 11.6, z: B.cz - 2.75, a: Math.PI },               // by a marble table on the left strip
    },
  });
  R.npcSpots = HOTEL.npcSpots;
  return { otrhotel: B.finish() };
}

// ================================================================ Kingo's harbour bar (S136)
// the bar's walls above the dado: sky blue, a band of white clouds along their foot (2 m pieces, the same at any length)
const cloudTex = () => canvasTex(512, 128, (x, W, H) => {
  x.clearRect(0, 0, W, H);
  let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = '#f4f8fc';
  for (let i = -1; i < 9; i++) { const cx = i * 64 + 20, cy = H - 34; for (let j = 0; j < 4; j++) { const rr = 18 + ((i * 5 + j * 3) % 4) * 5; x.beginPath(); x.arc(((cx + j * 16) % (W + 64)) - 8, cy + (j % 2) * 10 - rr * 0.3, rr, 0, 7); x.fill(); } }
  x.fillRect(0, H - 22, W, 22);
  x.fillStyle = 'rgba(190,215,235,0.6)'; for (let i = 0; i < 60; i++) x.fillRect(r() * W, H - 22 - r() * 30, 3, 2);
});
const drinksTex = () => canvasTex(256, 192, (x, W, H) => {
  x.fillStyle = '#1e2a24'; x.fillRect(0, 0, W, H); x.strokeStyle = '#8a4a2a'; x.lineWidth = 12; x.strokeRect(6, 6, W - 12, H - 12);
  x.fillStyle = '#f0ead8'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.fillText('TONIGHT', W / 2, 42);
  x.font = '19px sans-serif'; x.textAlign = 'left';
  [['CLOUD FIZZ', '3'], ['NECTAR', '2'], ['CITADEL QUETCH', '5'], ['(by spaceship)', '']].forEach(([a, b], i) => { x.fillText(a, 22, 80 + i * 28); x.textAlign = 'right'; x.fillText(b, W - 22, 80 + i * 28); x.textAlign = 'left'; });
});
const stencilTex = () => canvasTex(128, 96, (x, W, H) => {
  x.fillStyle = '#b07a40'; x.fillRect(0, 0, W, H); x.fillStyle = 'rgba(40,24,10,0.85)'; x.font = 'bold 18px monospace'; x.textAlign = 'center';
  x.fillText('CITADEL', W / 2, 38); x.fillText('HARBOUR', W / 2, 60); x.font = 'bold 12px monospace'; x.fillText('THIS WAY UP', W / 2, 82);
});

export function buildBar161(scene, physics, K) {
  const id = 'otrbar', P = R161I[id], { W, D, H, UH } = P, t = 0.5;
  const B = new RoomBuilder(scene, physics, id, K.at.x, K.at.z), R = B.room, k = B.k, PC = K.pieces, BAR = K.BAR;
  R.view = 13; R.follow = 0.6; R.music = 'zeelich';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, DOORZ = P.door.at;
  const WOOD = MAT.paint('#8a4a2a', 0.5), GREEN = MAT.flat('#1f6a52', 0.45, { emissive: '#06140f' }), cap = MAT.paint('#3a3e44', 0.5), dark = MAT.stone('slate', 1.5);
  const floor = MAT.tiles('#c4c6c8', '#3a8a9a', '#5a5e64', true, 6);
  const sky = M('b161_sky', () => { const t2 = TEX.plaster('#5aa8dc'), m = new THREE.MeshStandardMaterial({ map: t2, color: '#9cd0f0', roughness: 0.85, emissive: '#ffffff', emissiveMap: t2, emissiveIntensity: 0.12 }); m.userData.tile = 2; return m; });
  const glass = MAT.glow('#e4f2f8', '#a8d4ec', 0.7);
  const WINS = [[-11.6, UH + 1.4], [-8.4, UH + 1.4], [1.6, 1.6], [5.4, 1.6]];
  B.shell({ floor, slab: dark, body: sky, low: dark, rail: WOOD, cap, H, t, dado: 1.6, rimH: 0.5, rimMat: cap, W, D,
    left: [{ kind: 'door', at: DOORZ, w: 1.8, h: 2.8, y0: 0, frame: WOOD, sill: cap }, ...WINS.map(([z, y0]) => ({ kind: 'window', at: z, w: 1.4, h: 1.3, y0, frame: WOOD, sill: cap, mullion: WOOD, glass }))] });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.8, to: 'otrbar-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };
  dressDoor(B, k, { x: LX, z: DOORZ, w: 1.8, h: 2.8, frame: WOOD, pil: MAT.wood('dark'), sign: signTex('THE HARBOUR', '#1f2a24', '#f0ead8'), view: { id: 'harbour', tex: plazaTex(true) } });
  // the band of clouds over the dado, the bar's name high on the back wall
  const cl = M('b161_cloud', () => new THREE.MeshStandardMaterial({ map: cloudTex(), transparent: true, alphaTest: 0.4, roughness: 0.9, emissive: '#ffffff', emissiveMap: cloudTex(), emissiveIntensity: 0.25 }));
  for (let x = LX + 1.0; x < RX - 0.9; x += 2.0) k.add(plane(2.0, 0.5), cl, x, 1.6 + 0.3, BZ + 0.02);
  for (let z = BZ + 1.0; z < FZ; z += 2.0) if ([DOORZ, ...WINS.map((w) => w[0])].every((q) => Math.abs(Math.min(z, FZ - 1.0) - q) > 1.75)) k.add(plane(2.0, 0.5), cl, LX + 0.02, 1.6 + 0.3, Math.min(z, FZ - 1.0), Math.PI / 2);
  k.add(plane(3.4, 1.07), MAT.map(K.sign(), 0.5, { transparent: true, emissive: '#f0b830', emissiveIntensity: 0.4 }), -3.4, H - 1.3, BZ + 0.03);
  // globe lamps on brass brackets along the walls
  const sconce = (x, z, ry) => k.at(x, 2.7, z, ry, () => { k.add(rbox(0.16, 0.3, 0.05, 0.02), MAT.brass(), 0, 0, 0.025); k.add(cyl(0.025, 0.025, 0.24, 6), MAT.brass(), 0, 0, 0.14, 0, { rx: Math.PI / 2 }); k.add(sphere(0.17, 14, 10), MAT.glow('#fff4e0', '#ffd890', 1.0), 0, 0.08, 0.3); });
  for (const z of [-4.6, 0.0, 3.6, 8.6]) sconce(LX, z, Math.PI / 2);
  for (const x of [-12.2, -7.0, 2.0]) sconce(x, BZ, 0);

  // ---- the raised floor at the back left with its booths, behind turned balusters; a stair down at its front and one
  //      on its right toward the back door
  const UX1 = -3.0, UZ1 = BZ + 7.6;
  deck(B, LX - t + 0.02, BZ - t + 0.02, UX1, UZ1, UH, { body: dark, cap, band: WOOD, pave: floor });
  for (const x of [-12.2, -8.8, -5.4]) { B.put(x, BZ + 0.6, 0, (kk) => PC.booth(kk, 1.8), { y: UH }); B.put(x, BZ + 1.75, 0, (kk) => PC.barTable(kk), { y: UH }); }
  for (const x of [-11.0, -7.6]) { B.put(x, BZ + 4.2, 0, (kk) => PC.booth(kk, 1.8), { y: UH }); B.put(x, BZ + 5.35, 0, (kk) => PC.barTable(kk), { y: UH }); }
  const S1 = { x0: -10.2, x1: -7.8 }, S2 = { z0: BZ + 2.6, z1: BZ + 4.8 };
  flight(B, S1.x0, UZ1, S1.x1, UZ1 + 1.3, '-z', UH, 3, { body: dark, cap });
  flight(B, UX1, S2.z0, UX1 + 1.3, S2.z1, '-x', UH, 3, { body: dark, cap });
  const bal = (pts) => k.at(0, UH, 0, 0, () => railing(k, pts, { h: 0.9, mat: WOOD, step: 0.22 }));
  bal([[LX + 0.2, UZ1 + 0.05], [S1.x0 - 0.05, UZ1 + 0.05]]); bal([[S1.x1 + 0.05, UZ1 + 0.05], [UX1 + 0.05, UZ1 + 0.05], [UX1 + 0.05, S2.z1 + 0.05]]); bal([[UX1 + 0.05, S2.z0 - 0.05], [UX1 + 0.05, BZ + 0.3]]);
  fence(B, (LX + S1.x0) / 2, UZ1 + 0.05, (S1.x0 - LX) / 2, 0.06, UH - 0.05, UH + 1.0);
  fence(B, (S1.x1 + UX1) / 2, UZ1 + 0.05, (UX1 - S1.x1) / 2, 0.06, UH - 0.05, UH + 1.0);
  fence(B, UX1 + 0.05, (S2.z1 + UZ1) / 2, 0.06, (UZ1 - S2.z1) / 2, UH - 0.05, UH + 1.0);
  fence(B, UX1 + 0.05, (BZ + S2.z0) / 2, 0.06, (S2.z0 - BZ) / 2, UH - 0.05, UH + 1.0);
  for (const z of [BZ + 3.0, BZ + 6.2]) B.put(LX + 0.45, z, Math.PI / 2, (kk) => PC.slotMachine(kk), { y: UH });
  for (const z of [UZ1 + 2.0]) B.put(LX + 0.45, z, Math.PI / 2, (kk) => PC.slotMachine(kk));
  B.put(LX + 0.6, BZ + 0.6, 0, (kk) => PC.leafPlant(kk), { y: UH });

  // ---- the stage at the back right: boards 0.9 m up, two orange curtains in its frame, footlights, the winch
  const GX0 = 4.0, GX1 = RX - 0.4, GZ1 = BZ + 7.6, GH = 0.9, CZ = BZ + 2.6;
  deck(B, GX0, BZ - t + 0.02, RX + t - 0.02, GZ1, GH, { body: MAT.wood('dark'), cap: WOOD, pave: MAT.planks('honey') });
  flight(B, GX0 + 1.0, GZ1, GX0 + 3.4, GZ1 + 1.3, '-z', GH, 3, { body: MAT.wood('dark'), cap: WOOD });
  const curtain = MAT.flat('#e0703a', 0.7, { emissive: '#3a1408' });
  const sides = [], N = 10, SP = 0.22, CC = 1.15, MID = (GX0 + GX1) / 2;
  for (const sx of [-1, 1]) {
    const side = new THREE.Group(); side.position.set(MID + sx * CC, GH + 1.65, CZ); side.userData.x0 = side.position.x; side.userData.sx = sx;
    for (let i = 0; i < N; i++) { const m = new THREE.Mesh(cyl(0.1, 0.1, 3.3, 8), curtain); m.position.set((i - (N - 1) / 2) * SP, 0, Math.sin(i) * 0.05); m.castShadow = true; m.receiveShadow = true; side.add(m); }
    B.group.add(side); sides.push(side);
  }
  const gather = (GX1 - GX0) / 2 - CC - 0.75;
  const FH = GH + 3.6;
  for (const x of [GX0 + 0.25, GX1 - 0.25]) { k.add(rbox(0.26, FH, 0.26, 0.03), MAT.paint('#2a2a30', 0.5), x, FH / 2, CZ); B.col(x, CZ, 0.13, 0.13, FH, { noStand: true }); }
  k.add(rbox(GX1 - GX0, 0.3, 0.26, 0.03), MAT.paint('#2a2a30', 0.5), MID, FH - 0.1, CZ);
  k.add(rbox(GX1 - GX0 - 0.4, 0.5, 0.06, 0.02), curtain, MID, FH - 0.45, CZ + 0.12);   // (the pelmet)
  // (the stage's backcloth: plum velvet in deep pleats, a gold fringe at its foot)
  const velvet = MAT.flat('#6a2a44', 0.8, { emissive: '#1a0810' });
  for (let x = GX0 + 0.55; x <= GX1 - 0.5; x += 0.3) k.add(cyl(0.16, 0.16, FH - GH - 0.4, 8), velvet, x, GH + (FH - GH - 0.4) / 2 + 0.1, BZ + 0.2);
  k.add(rbox(GX1 - GX0 - 0.8, 0.08, 0.06, 0.02), MAT.brass(), MID, GH + 0.12, BZ + 0.38);
  const WX = GX1 - 0.6, WY = FH - 0.5, WZ = CZ + 0.15;
  k.add(cyl(0.16, 0.16, 0.36, 12), MAT.iron(), WX, WY, WZ, 0, { rz: Math.PI / 2 });
  k.add(rbox(0.04, 0.3, 0.04, 0.01), MAT.brass(), WX + 0.22, WY - 0.1, WZ + 0.1);
  for (let i = 0; i < 6; i++) { const x = GX0 + 0.8 + i * ((GX1 - GX0 - 1.6) / 5); k.add(cyl(0.1, 0.13, 0.12, 10), MAT.iron(), x, GH + 0.06, GZ1 - 0.15); k.add(sphere(0.08, 8, 6), MAT.glow('#fff4d8', '#ffd890', 1.2), x, GH + 0.14, GZ1 - 0.12); }
  // the back door between the raised floor and the stage (staff only), crates from Twinsun stacked by it
  const OX = 0.5;
  // (the staff door itself: a panelled green leaf, shut, a brass plate and handle, a kick plate)
  k.add(rbox(1.3, 2.4, 0.08, 0.02), GREEN, OX, 1.2, BZ + 0.06);
  for (const [y, hh] of [[0.75, 0.9], [1.8, 0.85]]) for (const sx of [-1, 1]) k.add(rbox(0.46, hh, 0.03, 0.02), MAT.paint('#2a7a62', 0.45), OX + sx * 0.3, y, BZ + 0.11);
  k.add(rbox(1.1, 0.2, 0.02, 0.01), MAT.brass(), OX, 0.14, BZ + 0.11);
  k.add(rbox(0.05, 0.22, 0.06, 0.01), MAT.brass(), OX + 0.5, 1.05, BZ + 0.14);
  dressDoor(B, k, { x: OX, z: BZ, ry: 0, w: 1.3, h: 2.4, frame: WOOD, pil: MAT.wood('dark'), sign: signTex('STAFF ONLY', '#1f2a24', '#e8b84a') });
  K.quiet(R, 'otrbar_back', B.cx + OX, B.cz + BZ + 0.45);
  const stencil = MAT.map(stencilTex(), 0.8);
  for (const [x, z, y, s, ry] of [[2.9, BZ + 0.5, 0, 0.7, 0], [3.4, BZ + 1.3, 0, 0.6, 0.3], [2.9, BZ + 0.5, 0.7, 0.55, 0.15]]) {
    B.put(x, z, ry, (kk) => { const fp = crate(kk, s); kk.add(plane(s * 0.7, s * 0.5), stencil, 0, s / 2, s / 2 + 0.005); return fp; }, { y, noCol: y > 0 });
  }

  // ---- the middle: two rows of booths, the aquarium, plants
  for (const x of [-9.5, -6.0, -2.5, 1.5]) { B.put(x, -2.0, 0, (kk) => PC.booth(kk, 1.8)); B.put(x, -0.85, 0, (kk) => PC.barTable(kk)); }
  for (const x of [-10.5, -7.0, -3.5]) { B.put(x, 3.0, 0, (kk) => PC.booth(kk, 1.8)); B.put(x, 4.15, 0, (kk) => PC.barTable(kk)); }
  B.put(7.0, 2.0, 0, (kk) => PC.aquarium(kk));
  for (const [x, z] of [[LX + 0.6, 5.0], [-0.6, UZ1 + 0.7], [RX - 0.6, FZ - 0.8], [RX - 0.6, GZ1 + 1.4], [GX0 - 0.6, GZ1 + 0.6], [4.4, 2.0], [9.6, 2.0], [3.8, -0.4], [14.0, -0.4]]) B.put(x, z, 0, (kk) => PC.leafPlant(kk));
  // the right front: round tables with chairs (the harbour's crews)
  // the dance floor in front of the stage (the stage's stair comes down onto it): a parquet of honey and dark squares
  // with a star at its heart, a brass edge; a glitter ball over it on a chain from the ceiling
  { const DX0 = 4.6, DX1 = 13.4, DZ0 = -5.2, DZ1 = -0.6, dw = DX1 - DX0, dd = DZ1 - DZ0;
    const tex = canvasTex(512, 268, (x, W, H) => {
      const n = 16, sq = W / n;
      for (let i = 0; i < n; i++) for (let j = 0; j * sq < H; j++) { x.fillStyle = (i + j) % 2 ? '#b8823e' : '#6a3e1e'; x.fillRect(i * sq, j * sq, sq + 1, sq + 1); x.strokeStyle = 'rgba(30,16,6,0.35)'; x.strokeRect(i * sq, j * sq, sq, sq); }
      x.save(); x.translate(W / 2, H / 2); x.fillStyle = '#e8b84a'; x.beginPath();
      for (let i = 0; i < 16; i++) { const r = i % 2 ? 30 : 92, a = i * Math.PI / 8; x.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.95); } x.closePath(); x.fill();
      x.fillStyle = '#1f6a52'; x.beginPath(); x.arc(0, 0, 24, 0, 7); x.fill(); x.restore();
    });
    k.add(plane(dw, dd), MAT.map(tex, 0.35), (DX0 + DX1) / 2, 0.012, (DZ0 + DZ1) / 2, 0, { rx: -Math.PI / 2 });
    for (const [cx, cz, ww, dd2] of [[(DX0 + DX1) / 2, DZ1, dw + 0.08, 0.06], [DX0, (DZ0 + DZ1) / 2, 0.06, dd + 0.08], [DX1, (DZ0 + DZ1) / 2, 0.06, dd + 0.08]]) k.add(rbox(ww, 0.02, dd2, 0.005), MAT.brass(), cx, 0.012, cz);
    const gx = (DX0 + DX1) / 2, gz = (DZ0 + DZ1) / 2;
    k.add(cyl(0.012, 0.012, H - 4.1, 4), MAT.iron(), gx, 4.1 + (H - 4.1) / 2, gz);
    k.add(sphere(0.32, 14, 10), MAT.flat('#dfe6ee', 0.15, { metalness: 0.9, emissive: '#3a3a44' }), gx, 3.8, gz);
    B.light('#ffe0f0', 3, 9, gx, 3.2, gz);
  }
  // a pair more round tables where the booths end, a coat stand by the door
  for (const [x, z] of [[-2.4, 6.8], [4.6, 4.8]]) {
    B.put(x, z, 0, (kk) => table(kk, { w: 1.1, round: true, pal: 'dark' }));
    jar(k, x - 0.1, 0.78, z + 0.1, 'bottle', '#c84a7a', 0.6);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 1.2; B.put(x + Math.sin(a) * 0.85, z + Math.cos(a) * 0.85, a + Math.PI, (kk) => chair(kk, { pal: 'dark', cushion: '#1f6a52' })); }
  }
  for (const [x, z] of [[0.4, 7.6], [5.6, 8.4], [10.2, 7.0], [2.6, 11.4], [8.6, 11.6], [12.2, 10.6]]) {
    B.put(x, z, 0, (kk) => table(kk, { w: 1.1, round: true, pal: 'dark' }));
    jar(k, x + 0.15, 0.78, z - 0.1, 'bottle', '#3a7a8a', 0.6);
    for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3 + 0.5; B.put(x + Math.sin(a) * 0.85, z + Math.cos(a) * 0.85, a + Math.PI, (kk) => chair(kk, { pal: 'dark', cushion: '#1f6a52' })); }
  }

  // ---- the L-shaped bar at the front left: the green top, bottles and urns, stools; the bottle wall behind the keeper
  const BX0 = -11.0, BX1 = -4.4, BZB = 9.6;
  k.at((BX0 + BX1) / 2, 0, BZB, 0, () => counter(k, { w: BX1 - BX0, d: 0.7, h: 1.05, pal: 'dark', top: GREEN }));
  B.col((BX0 + BX1) / 2, BZB, (BX1 - BX0) / 2, 0.36, 1.08, { noStand: true });
  k.at(BX1 - 0.35, 0, BZB + 1.05, Math.PI / 2, () => counter(k, { w: 1.4, d: 0.7, h: 1.05, pal: 'dark', top: GREEN }));
  B.col(BX1 - 0.35, BZB + 1.05, 0.36, 0.7, 1.08, { noStand: true });
  [[-10.2, 'urn', '#f2ead6'], [-9.7, 'urn', '#f2ead6'], [-8.2, 'bottle', '#3a7a8a'], [-6.6, 'urn', '#f2ead6'], [-5.6, 'bottle', '#c84a7a'], [-5.2, 'bottle', '#e8b84a']].forEach(([x, kind, c]) => jar(k, x, 1.06, BZB, kind, c, 1.1));
  for (let i = 0; i < 6; i++) B.put(BX0 + 0.6 + i * 0.9, BZB + 0.8, 0, (kk) => { kk.add(cyl(0.18, 0.18, 0.06, 12), GREEN, 0, 0.66, 0); kk.add(cyl(0.035, 0.035, 0.64, 6), MAT.steel(), 0, 0.32, 0); kk.add(cyl(0.16, 0.18, 0.03, 10), MAT.steel(), 0, 0.015, 0); return { r: 0.2, top: 0.72 }; });
  const WZ0 = BZB - 1.75;
  const PANEL = MAT.wood('dark'), SW = BX1 - BX0 - 1.3, SX = BX0 + SW / 2 + 0.05;
  k.add(rbox(BX1 - BX0 + 0.4, 2.6, 0.18, 0.04), PANEL, (BX0 + BX1) / 2, 1.3, WZ0);
  k.add(rbox(BX1 - BX0 + 0.5, 0.1, 0.26, 0.04), WOOD, (BX0 + BX1) / 2, 2.64, WZ0);
  B.col((BX0 + BX1) / 2, WZ0 + 0.12, (BX1 - BX0) / 2 + 0.2, 0.32, 2.6, { noStand: true });
  // (the back counter under the shelves: cupboard doors, a green top with the urns)
  k.add(rbox(BX1 - BX0, 0.95, 0.42, 0.02), WOOD, (BX0 + BX1) / 2, 0.475, WZ0 + 0.3);
  for (let i = 0; i < 8; i++) k.add(rbox((BX1 - BX0) / 8 - 0.12, 0.7, 0.03, 0.02), PANEL, BX0 + (i + 0.5) * (BX1 - BX0) / 8, 0.48, WZ0 + 0.52);
  k.add(rbox(BX1 - BX0 + 0.08, 0.05, 0.48, 0.02), GREEN, (BX0 + BX1) / 2, 0.97, WZ0 + 0.3);
  [[-10.4, 'urn', '#f2ead6'], [-9.0, 'bottle', '#c84a7a'], [-7.4, 'urn', '#e8b84a'], [-6.0, 'urn', '#f2ead6']].forEach(([x, kind, c]) => jar(k, x, 1.0, WZ0 + 0.3, kind, c, 1.0));
  for (const y of [1.5, 1.95, 2.4]) { k.add(rbox(SW, 0.05, 0.28, 0.01), WOOD, SX, y, WZ0 + 0.15); for (let i = 0; i < 10; i++) jar(k, BX0 + 0.35 + i * 0.52, y + 0.03, WZ0 + 0.15, i % 3 ? 'bottle' : 'urn', ['#3a7a8a', '#c84a7a', '#e8b84a', '#2f8a7a'][(i + Math.round(y * 2)) % 4], 0.85); }
  k.add(rbox(1.0, 0.76, 0.04, 0.02), MAT.map(drinksTex(), 0.7), BX1 - 0.65, 1.95, WZ0 + 0.11);   // (the slate of the night's drinks)
  // (the bottle wall's back, toward the booths: panelled, a picture)
  k.add(rbox(BX1 - BX0 - 0.4, 0.08, 0.04, 0.01), WOOD, (BX0 + BX1) / 2, 1.6, WZ0 - 0.1);
  k.add(rbox(0.9, 0.7, 0.04, 0.02), MAT.brass(), (BX0 + BX1) / 2, 2.0, WZ0 - 0.11); k.add(plane(0.8, 0.6), MAT.paper('#d8e4f0', '#2a3a5a', 'star'), (BX0 + BX1) / 2, 2.0, WZ0 - 0.135, Math.PI);

  // ---- light: warm over the booths and the bar, the stage lit, the aquarium's glow
  B.light('#fff0d8', 6, 18, -8.0, 4.6, -9.0); B.light('#ffe0c0', 6, 18, MID, 4.6, BZ + 5.0); B.light('#fff0d8', 5.5, 18, -4.0, 4.4, 1.0);
  B.light('#ffd8a0', 4, 12, -7.6, 3.0, BZB + 1.0); B.light('#bfe6ff', 2, 7, 7.0, 1.8, 2.0); B.light('#ffe0c0', 4.5, 16, 8.0, 4.4, 9.0);

  Object.assign(BAR, {
    setCurtain(open) {
      for (const sd of sides) {
        sd.position.x = sd.userData.x0 + (open ? sd.userData.sx * gather : 0);
        sd.children.forEach((m, i) => { m.position.x = (i - (N - 1) / 2) * (open ? 0.07 : SP); });
        sd.scale.x = 1;
      }
    },
    stage: { x: B.cx + MID, z: B.cz + CZ + 1.4 },
    office: { x: B.cx + OX, z: B.cz + BZ + 0.45 },
    counter: { x: B.cx + (BX0 + BX1) / 2, z: B.cz + BZB - 0.9, r: 1.0 },
    winch: { x: B.cx + WX, y: WY, z: B.cz + WZ, r: 0.35 },
    npcSpots: {
      boss: { x: B.cx - 5.4, z: B.cz + BZ + 0.75, a: 0 },                      // in the raised floor's corner booth
      performer: { x: B.cx + MID, z: B.cz + CZ + 1.4, a: 0 },
      bouncer1: { x: B.cx + OX - 1.1, z: B.cz + BZ + 1.0, a: 0.4 },              // either side of the back door
      bouncer2: { x: B.cx + OX + 1.1, z: B.cz + BZ + 1.0, a: -0.4 },
      regular1: { x: B.cx + BX0 + 1.05, z: B.cz + BZB + 1.0, a: Math.PI },       // between the bar's stools
      regular2: { x: B.cx + BX0 + 2.85, z: B.cz + BZB + 1.0, a: Math.PI },
      regular3: { x: B.cx + 1.5, z: B.cz - 1.9, a: 0 },                          // in the middle row's last booth
    },
  });
  R.npcSpots = BAR.npcSpots;
  R.ballTargets = R.ballTargets || [];
  return { otrbar: B.finish() };
}
export const BAR161_LIFE = {
  floors: [{ x0: -14.2, x1: -3.1, z0: -13.9, z1: -6.7, y: 0.6 }, { x0: -14.2, x1: 14.2, z0: -13.9, z1: 13.9, y: 0 }],
  stops: { bk_counter: [-8.6, 8.8], bk_urns: [-5.3, 8.8], bo_rail: [-5.0, -7.3], bo_corner: [-12.6, -7.3] },
};

// the lobby's floors and its people's stops (its own frame): islandlife.js OTRHOTEL_ROOM takes them (relayRoom)
export const HOTEL161_LIFE = {
  floors: [{ x0: -17.5, x1: 17.5, z0: -16.2, z1: -8.65, y: 0.9 }, { x0: -17.5, x1: -8.45, z0: -8.65, z1: 3.35, y: 0.9 }, { x0: -17.5, x1: 17.5, z0: -16.2, z1: 16.2, y: 0 }],
  stops: { hc_desk: [1.9, -15.0], hc_desk2: [-4.0, -15.0], hg_pool: [6.0, 5.2], hg_lounge: [-2.0, -1.4] },
};
// a room's people walk the new floors to the new stops (their ids, their acts and waits kept)
export function relayRoom(room, life) {
  room.floors = life.floors.map((f) => ({ ...f }));
  for (const p of room.people || []) for (const s of p.stops || []) { const q = life.stops[s.id]; if (q) { s.x = q[0]; s.z = q[1]; } }
  return room;
}
