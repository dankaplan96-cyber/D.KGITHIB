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
//   buildBar161(scene, physics, K) → { otrbar }       (otrbar.js; BAR's handles as there; BAR161_LIFE for islandlife.js)
//   buildTemple161(scene, physics, K) → { celtemple } (celtemple.js; TEMPLE's handles as there, the sealed door facing +x)
//   buildTerminal161(scene, physics, K) → { terminal }, TERMINAL161_PLAN (terminal.js TERMINAL_PLAN under ORDER-161:
//     the same fields, roomlife.js places the terminal's people from it)
//   R161I: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { stepMat } from '../engine/textures.js';
import { MAT, M, TEX, CANV, rbox, plane, cyl, sphere, lathe, torus, canvasTex, rug, pottedPlant, bookcase, jar, counter, railing, table, chair, crate, luggageTrolley, Kit } from './props.js';
import { RoomBuilder } from './interiors.js';
import { wears } from './roomkinds2312.js';   // (TEXROUND-2312)
import { W1812, stillWater, stillDisc, stillRect } from './oldwater.js';   // (WATER-1812: the lobby's basin and pool; ?water1812=old)

export const R161I = {
  otrhotel: { W: 35.6, D: 33.0, H: 7.0, UH: 0.9, door: { side: 'left', at: 10.4 } },
  otrbar: { W: 29.0, D: 28.4, H: 6.4, UH: 0.6, door: { side: 'left', at: 12.0 } },   // (S136 32.1 × 31.3: 90 % and 91 %)
  celtemple: { W: 19.0, D: 19.0, H: 7.0, UH: 1.2, door: { side: 'left', at: 6.4 } },   // (S93 20.0 × 20.0: 95 % and 95 %)
  terminal: { W: 33.0, D: 14.0, H: 6.0, door: { side: 'near', at: 10.6 } },              // (S78 34.7 × 14.8, its long back wall along x: 95 % and 95 %)
};

// Citadel Spaceport's terminal at S78's size: the same plan's fields as terminal.js TERMINAL_PLAN (roomlife.js places
// the terminal's people from it), its numbers for the long hall
export const TERMINAL161_PLAN = (() => {
  const { W, D, H } = R161I.terminal, LX = -W / 2, BZ = -D / 2, DOORX = R161I.terminal.door.at, GATEX = -13.6, BRDZ = -0.2;
  const GATEZ = BZ + 0.6;
  const PX0 = 6.0, PX1 = W / 2 - 0.3, PZ1 = BZ + 4.0, PH = 0.36, CX = DOORX, CZ = PZ1 - 0.6;
  const KX = -6.0, KZ = BZ + 1.4;
  const ROWS = [-11.0, -8.8, -6.6], ROWZ = 0.0, ROWN = 5, TX = KX - 2.0, TZ = BZ + 3.1;
  return { W, D, H, LX, BZ, DOORX, GATEX, GATEZ, BRDZ, PX0, PX1, PZ1, PH, CX, CZ, KX, KZ, ROWS, ROWZ, ROWN,
    counterW: 7.0, counterD: 0.62, cafeW: 2.4,
    printer: { x: CX - 0.8, z: CZ }, cabinet: { x: CX + 1.2, z: BZ + 0.55, w: 1.6, d: 0.45 },
    scale: { x: PX1 - 0.9, z: PZ1 + 0.95 }, notice: { x: LX + 0.04, z: BRDZ + 2.9 },
    seats: ROWS.flatMap((x) => Array.from({ length: ROWN }, (_, i) => ({ x: x - 0.02, z: ROWZ - 0.6 * (ROWN - 1) / 2 + i * 0.6, a: -Math.PI / 2 }))),
    seatDepth: 0.3,
    plants: [[-9.9, -2.75], [-9.9, 2.75], [-7.7, -2.75], [-7.7, 2.75], [-2.9, BZ + 0.6], [4.6, BZ + 0.6], [3.2, 2.6]], trolley: { x: 6.4, z: 3.8, ry: 0.3 },
    machine: { x: KX - 0.7, z: KZ }, shelf: { x: KX, z: BZ + 0.15, w: 1.8 },
    stools: [-0.8, 0, 0.8].map((dx) => ({ x: KX + dx, z: KZ + 0.75 })),
    table: { x: TX, z: TZ }, chairs: [-1.2, 1.9].map((a) => ({ x: TX + Math.sin(a) * 0.75, z: TZ + Math.cos(a) * 0.75, a: a + Math.PI })),
    clerk: { x: CX, z: CZ - 0.75, a: 0 }, guard: { x: GATEX + 1.6, z: BZ + 1.3, a: -Math.PI / 4 }, cafe: { x: KX, z: KZ - 0.55, a: 0 },
  };
})();

// ---------------------------------------------------------------- shared
// a raised floor: its body, a cap course proud of its faces, a brass band under the cap, a dark plinth at its foot,
// the room's floor on top
// (edge: the paving's insets [x0, z0, x1, z1] from the deck's sides; a negative one runs it on over a neighbour's cap,
//  so two decks that meet show one floor, no dark seam: REVIEW-3)
function deck(B, x0, z0, x1, z1, h, { body, cap, band = null, pave = null, plinth = null, edge = [0.05, 0.05, 0.05, 0.05] }) {
  const k = B.k, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  k.add(rbox(w, h - 0.03, d, 0.02), body, cx, (h - 0.03) / 2, cz);
  k.add(rbox(w + 0.08, 0.1, d + 0.08, 0.035), cap, cx, h - 0.05, cz);
  if (band) k.add(rbox(w + 0.03, 0.05, d + 0.03, 0.01), band, cx, h - 0.16, cz);
  if (pave) k.add(rbox(w - edge[0] - edge[2], 0.02, d - edge[1] - edge[3], 0.005), pave, cx + (edge[0] - edge[2]) / 2, h + 0.008, cz + (edge[1] - edge[3]) / 2);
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
function dressDoor(B, k, { x, z, ry = Math.PI / 2, w, h, frame, pil, sign, view, lamp = '#ffe2a8', y0 = 0 }) {
  k.at(x, y0, z, ry, () => {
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
  for (const sx of [-1, 1]) { const lx = sx * (w / 2 + 0.28), lz = 0.12; B.col(x + lx * c + lz * s, z - lx * s + lz * c, side ? 0.1 : 0.2, side ? 0.2 : 0.1, y0 + h + 0.3, { noStand: true }); }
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
  deck(B, LX - t + 0.02, UZ1, UX1, UZ2, UH, { body, cap, band: gold, pave: floor, plinth: cap, edge: [0.05, -0.05, 0.05, 0.05] });   // (its paving meets the back strip's: REVIEW-3, the hairline across the floor)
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
    // (WATER-1812, the owner 18.12, "the water is also in chapter 3": the basin's and the pool's water were see-through blue
    //  glass over the tiles; now Citadel's still water over the tiles' colour, one material for both. `?water1812=old`: the glass)
    if (W1812) k.add(stillDisc(r0, 32), stillWater('pool'), fx, 0.53, fz);
    else k.add(new THREE.CircleGeometry(r0, 32), MAT.glass('#3a8ab0', 0.6), fx, 0.53, fz, 0, { rx: -Math.PI / 2 });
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
  if (W1812) k.add(stillRect(pw, pd), stillWater('pool'), pcx, KH - 0.12, pcz);   // (WATER-1812: as the basin's)
  else k.add(plane(pw, pd), MAT.glass('#3a8ab0', 0.72), pcx, KH - 0.12, pcz, 0, { rx: -Math.PI / 2 });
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

  // (PLACES-164 §12 in the new lobby: otrhotel.js hotelCrisis161 hangs the FULL card over the key rack, fills its empty
  //  holes and sets the waiting family's cases inside the door, all shown only in the island's crisis)
  if (K.crisis) K.crisis(B, { x: 4.1, y: UH + 1.0, w: 1.8, BZ, sx: LX + 3.0, sz: DOORZ + 3.0 });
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
  // (BEHIND-2412: a side's ten folds are one mesh, drawn and gathered: a draw and a shadow for ten of each)
  const folds = (sp) => { const g = new THREE.Group(), kk = new Kit(g); for (let i = 0; i < N; i++) kk.add(cyl(0.1, 0.1, 3.3, 8), curtain, (i - (N - 1) / 2) * sp, 0, Math.sin(i) * 0.05); kk.flush(); return g; };
  for (const sx of [-1, 1]) {
    const side = new THREE.Group(); side.position.set(MID + sx * CC, GH + 1.65, CZ); Object.assign(side.userData, { x0: side.position.x, sx, keep: true });
    side.add(folds(SP), folds(0.07)); side.children[1].visible = false; B.group.add(side); sides.push(side);
  }
  const gather = (GX1 - GX0) / 2 - CC - 0.75;
  // (BEHIND-2412: while a curtain hides him behind it, its folds are cut to their hems; its box goes with it)
  // (drawn, the two are one box and go as one; gathered, each its own)
  const drops = sides.map(() => B.behind(() => {}, 'curtain')), dropBox = (open) => sides.forEach((side, i) => {
    const x = B.cx + (open ? side.position.x : MID), w = open ? 0.42 : CC + 1.09, z = B.cz + CZ;
    if (drops[i]) Object.assign(drops[i], { x0: x - w, x1: x + w - 0.3, z0: z - 0.15, z1: z - 0.15, y0: GH, top: GH + 3.3, look: (cut) => { side.scale.y = cut ? 0.1 : 1; side.position.y = GH + (cut ? 0.165 : 1.65); } });
  });
  dropBox(false);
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
  // with a star at its heart, a brass edge; a glitter ball over it on a short chain from a lighting truss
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
    // (REVIEW-3, 17.12: the ball hung on a hairline cord from nothing and its round shadow read as a hole in the parquet:
    //  now a lighting truss on two lattice towers spans the dance floor, the ball on a 0.3 m chain under its middle, two
    //  stage lamps clamped on it; the ball casts no shadow)
    const TR = MAT.paint('#2a2a30', 0.45), TY = 4.0, TH = 0.36, TX0 = DX0 - 0.45, TX1 = DX1 + 0.45, TL = TX1 - TX0;
    const lace = M('b161_lace', () => { const m = MAT.steel().clone(); m.userData = { ...m.userData, noShadow: true }; return m; });   // (the lattice: no striped shadow on the parquet)
    for (const tx of [TX0, TX1]) {
      k.add(rbox(0.7, 0.06, 0.7, 0.02), TR, tx, 0.03, gz);
      for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(cyl(0.025, 0.025, TY + TH, 6), MAT.steel(), tx + sx * 0.16, (TY + TH) / 2, gz + sz * 0.16);
      for (let y = 0.4; y < TY; y += 0.55) for (const s of [-1, 1]) { k.add(cyl(0.012, 0.012, 0.32, 4), lace, tx + s * 0.16, y, gz, 0, { rx: Math.PI / 2 }); k.add(cyl(0.012, 0.012, 0.32, 4), lace, tx, y, gz + s * 0.16, 0, { rz: Math.PI / 2 }); }
      B.col(tx, gz, 0.22, 0.22, TY + TH, { noStand: true });
    }
    for (const y of [TY, TY + TH]) for (const s of [-1, 1]) k.add(cyl(0.025, 0.025, TL, 6), MAT.steel(), (TX0 + TX1) / 2, y, gz + s * 0.16, 0, { rz: Math.PI / 2 });
    for (let x = TX0 + 0.3; x < TX1 - 0.2; x += 0.6) for (const s of [-1, 1]) k.add(cyl(0.012, 0.012, Math.hypot(0.6, TH), 4), lace, x, TY + TH / 2, gz + s * 0.16, 0, { rz: Math.atan2(0.6, TH) * (Math.round((x - TX0) / 0.6) % 2 ? 1 : -1) });
    for (const x of [TX0, TX1]) k.add(rbox(0.4, TH + 0.06, 0.4, 0.02), TR, x, TY + TH / 2, gz);
    // (the chain: eight links from a shackle on the lower chords' cross-bar, the ball under it)
    k.add(rbox(0.06, 0.05, 0.36, 0.01), MAT.steel(), gx, TY - 0.02, gz);
    for (let i = 0; i < 8; i++) k.add(torus(0.022, 0.006, 4, 8), MAT.iron(), gx, TY - 0.07 - i * 0.036, gz, i % 2 ? Math.PI / 2 : 0);
    k.add(cyl(0.035, 0.05, 0.06, 8), MAT.brass(), gx, TY - 0.36, gz);
    const ball = M('b161_ball', () => { const m = new THREE.MeshStandardMaterial({ color: '#e8eef4', roughness: 0.22, metalness: 0.45, emissive: '#6a6a78', flatShading: true }); m.userData.noShadow = true; return m; });
    k.add(sphere(0.32, 14, 10), ball, gx, TY - 0.71, gz);
    // (the stage lamps: a can under the lower chords tilted toward the stage, its lens facing down and back)
    for (const dx of [-2.6, 2.6]) { k.add(cyl(0.1, 0.13, 0.26, 10), TR, gx + dx, TY - 0.16, gz - 0.1, 0, { rx: 0.6 }); k.add(new THREE.CircleGeometry(0.105, 12), MAT.glow('#fff4d8', '#ffd890', 1.1), gx + dx, TY - 0.27, gz - 0.18, 0, { rx: Math.PI - 0.97 }); }
    B.light('#ffe0f0', 3, 9, gx, 3.0, gz);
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
  B.col((BX0 + BX1) / 2, WZ0 + 0.12, (BX1 - BX0) / 2 + 0.2, 0.32, 2.6, { noStand: true });
  // (the back counter under the shelves: cupboard doors, a green top with the urns)
  k.add(rbox(BX1 - BX0, 0.95, 0.42, 0.02), WOOD, (BX0 + BX1) / 2, 0.475, WZ0 + 0.3);
  for (let i = 0; i < 8; i++) k.add(rbox((BX1 - BX0) / 8 - 0.12, 0.7, 0.03, 0.02), PANEL, BX0 + (i + 0.5) * (BX1 - BX0) / 8, 0.48, WZ0 + 0.52);
  k.add(rbox(BX1 - BX0 + 0.08, 0.05, 0.48, 0.02), GREEN, (BX0 + BX1) / 2, 0.97, WZ0 + 0.3);
  [[-10.4, 'urn', '#f2ead6'], [-9.0, 'bottle', '#c84a7a'], [-7.4, 'urn', '#e8b84a'], [-6.0, 'urn', '#f2ead6']].forEach(([x, kind, c]) => jar(k, x, 1.0, WZ0 + 0.3, kind, c, 1.0));
  // (BEHIND-2412: the wall over the back counter gives way while it hides him behind it; the counter stays)
  B.behind((k, cut) => {
  if (cut) return k.add(rbox(BX1 - BX0 + 0.4, 0.96, 0.18, 0.04), PANEL, (BX0 + BX1) / 2, 0.48, WZ0);
  k.add(rbox(BX1 - BX0 + 0.4, 2.6, 0.18, 0.04), PANEL, (BX0 + BX1) / 2, 1.3, WZ0);
  k.add(rbox(BX1 - BX0 + 0.5, 0.1, 0.26, 0.04), WOOD, (BX0 + BX1) / 2, 2.64, WZ0);
  for (const y of [1.5, 1.95, 2.4]) { k.add(rbox(SW, 0.05, 0.28, 0.01), WOOD, SX, y, WZ0 + 0.15); for (let i = 0; i < 10; i++) jar(k, BX0 + 0.35 + i * 0.52, y + 0.03, WZ0 + 0.15, i % 3 ? 'bottle' : 'urn', ['#3a7a8a', '#c84a7a', '#e8b84a', '#2f8a7a'][(i + Math.round(y * 2)) % 4], 0.85); }
  k.add(rbox(1.0, 0.76, 0.04, 0.02), MAT.map(drinksTex(), 0.7), BX1 - 0.65, 1.95, WZ0 + 0.11);   // (the slate of the night's drinks)
  // (the bottle wall's back, toward the booths: panelled, a picture)
  k.add(rbox(BX1 - BX0 - 0.4, 0.08, 0.04, 0.01), WOOD, (BX0 + BX1) / 2, 1.6, WZ0 - 0.1);
  k.add(rbox(0.9, 0.7, 0.04, 0.02), MAT.brass(), (BX0 + BX1) / 2, 2.0, WZ0 - 0.11); k.add(plane(0.8, 0.6), MAT.paper('#d8e4f0', '#2a3a5a', 'star'), (BX0 + BX1) / 2, 2.0, WZ0 - 0.135, Math.PI);
  }, 'bottles');

  // ---- light: warm over the booths and the bar, the stage lit, the aquarium's glow
  B.light('#fff0d8', 6, 18, -8.0, 4.6, -9.0); B.light('#ffe0c0', 6, 18, MID, 4.6, BZ + 5.0); B.light('#fff0d8', 5.5, 18, -4.0, 4.4, 1.0);
  B.light('#ffd8a0', 4, 12, -7.6, 3.0, BZB + 1.0); B.light('#bfe6ff', 2, 7, 7.0, 1.8, 2.0); B.light('#ffe0c0', 4.5, 16, 8.0, 4.4, 9.0);

  Object.assign(BAR, {
    setCurtain(open) {
      for (const sd of sides) { sd.position.x = sd.userData.x0 + (open ? sd.userData.sx * gather : 0); sd.children.forEach((g, i) => { g.visible = !!open === !!i; }); }
      dropBox(open);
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

// ================================================================ the Temple of the Dark Monk under Celebration (S93)
// a bronze brazier on three legs, embers glowing in its bowl (the hall's light hangs on something)
function brazier(k, h = 1.1) {
  const br = MAT.paint('#6a4a2a', 0.45), em = MAT.glow('#8a2a10', '#c8400c', 0.9), fl = MAT.glow('#ffd070', '#ff9a30', 1.4);
  for (let i = 0; i < 3; i++) { const a = i * Math.PI * 2 / 3; k.add(cyl(0.025, 0.035, h, 6), br, Math.sin(a) * 0.2, h / 2, Math.cos(a) * 0.2, 0, { rx: Math.cos(a) * 0.18, rz: -Math.sin(a) * 0.18 }); }
  k.add(torus(0.16, 0.02, 6, 16), br, 0, h * 0.4, 0, 0, { rx: Math.PI / 2 });
  k.add(lathe([[0.001, 0], [0.18, 0.02], [0.32, 0.16], [0.34, 0.2], [0.3, 0.2], [0.16, 0.06], [0.001, 0.06]], 16), br, 0, h - 0.04, 0);
  k.add(cyl(0.29, 0.29, 0.04, 14), em, 0, h + 0.12, 0);
  for (let i = 0; i < 5; i++) k.add(sphere(0.06, 6, 5), em, Math.sin(i * 1.3) * 0.15, h + 0.16, Math.cos(i * 1.3) * 0.15);
  for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.07 - i * 0.012, 0.28 - i * 0.06, 7), fl, Math.sin(i * 2.1) * 0.08, h + 0.28 - i * 0.03, Math.cos(i * 2.1) * 0.08);
  return { r: 0.36, top: h + 0.2 };
}
// the view up the portal's stair: grey steps rising to the plaza's daylight
const stairUpTex = () => canvasTex(96, 160, (x, W, H) => {
  x.fillStyle = '#1a1c20'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 10; i++) { const y = H - i * 14, l = 40 + i * 9; x.fillStyle = 'rgb(' + l + ',' + (l + 2) + ',' + (l + 6) + ')'; x.fillRect(0, y - 14, W, 10); x.fillStyle = 'rgb(' + (l - 18) + ',' + (l - 16) + ',' + (l - 12) + ')'; x.fillRect(0, y - 4, W, 4); }
  const g = x.createLinearGradient(0, 0, 0, 30); g.addColorStop(0, '#fff4dc'); g.addColorStop(1, '#a89a88'); x.fillStyle = g; x.fillRect(10, 0, W - 20, 26);
});
// a pilgrims' tray of candles on a stone foot, a bowl of flowers beside it (twelve years on: the hall is visited)
function votive(k, gold) {
  const st = MAT.paint('#5a6068', 0.6);
  k.add(rbox(0.9, 0.5, 0.5, 0.04), st, 0, 0.25, 0); k.add(rbox(0.98, 0.06, 0.58, 0.02), st, 0, 0.53, 0);
  k.add(rbox(0.8, 0.03, 0.4, 0.01), gold, 0, 0.575, 0);
  for (let i = 0; i < 9; i++) { const x = -0.3 + (i % 5) * 0.15, z = i < 5 ? -0.08 : 0.1, h = 0.08 + (i * 37 % 7) * 0.02;
    k.add(cyl(0.025, 0.025, h, 6), MAT.paint('#f4ecd8', 0.5), x, 0.59 + h / 2, z); k.add(sphere(0.018, 6, 4), MAT.glow('#fff0c0', '#ffb040', 1.6), x, 0.6 + h + 0.02, z); }
  return { hw: 0.5, hd: 0.3, top: 0.62 };
}
function flowerBowl(k) {
  k.add(lathe([[0.001, 0], [0.16, 0.01], [0.24, 0.12], [0.22, 0.16], [0.001, 0.12]], 14), MAT.paint('#8a6a5a', 0.5), 0, 0, 0);
  const cols = ['#e86a9a', '#f0d040', '#8a6ae8', '#f4f0e8', '#e8702a'];
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = (i % 3) * 0.06 + 0.04; k.add(sphere(0.05, 6, 5), MAT.flat(cols[i % 5], 0.6), Math.sin(a) * r, 0.17 + (i % 2) * 0.03, Math.cos(a) * r); }
  return { r: 0.25, top: 0.22 };
}

export function buildTemple161(scene, physics, K) {
  const id = 'celtemple', P = R161I[id], { W, D, H, UH } = P, t = 0.6;
  const B = new RoomBuilder(scene, physics, id, K.at.x, K.at.z), R = B.room, k = B.k, PC = K.pieces, TEMPLE = K.TEMPLE;
  R.view = 13; R.follow = 0.6; R.music = 'cave';
  const g = PC.GRANITE(), gold = MAT.brass(), dark = MAT.paint('#2a2c30', 0.5);
  const floor = MAT.tiles('#3e4044', '#34363a', '#22242a', false, 3);
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, DOORZ = P.door.at, SEALZ = -5.6;
  B.shell({ floor, slab: MAT.rubble('slate'), body: g, low: g, rail: dark, cap: g, H, t, dado: 1.2, rimH: 0.55, rimMat: g, W, D,
    left: [{ at: DOORZ, w: 1.6, h: 2.6, y0: UH, kind: 'door', frame: g, dressed: true }] });   // (dressed: its frame is dressDoor's, below)
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.8, to: 'celtemple-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };
  // a carved band under the wall's cap, pilasters dividing the far walls into bays
  for (const [x, z, ry, L] of [[0, BZ + 0.02, 0, W], [LX + 0.02, 0, Math.PI / 2, D]]) k.add(rbox(L, 0.3, 0.08, 0.02), MAT.paint('#8a6a5a', 0.6), x, H - 0.7, z, ry);
  for (const x of [-7.6, -3.8, 3.8, 7.6]) { k.add(rbox(0.5, H - 1.2, 0.18, 0.03), g, x, (H - 1.2) / 2 + 0.3, BZ + 0.09); k.add(rbox(0.66, 0.3, 0.28, 0.03), g, x, 0.15, BZ + 0.14); k.add(rbox(0.66, 0.22, 0.28, 0.03), g, x, H - 0.85, BZ + 0.14); }
  for (const z of [-7.6, -2.6, 2.6]) { k.add(rbox(0.18, H - 1.2, 0.5, 0.03), g, LX + 0.09, (H - 1.2) / 2 + 0.3, z); k.add(rbox(0.28, 0.3, 0.66, 0.03), g, LX + 0.14, 0.15, z); k.add(rbox(0.28, 0.22, 0.66, 0.03), g, LX + 0.14, H - 0.85, z); }

  // ---- the stair from the portal: a landing in the left wall at the front, 1.2 m up, six steps down into the hall,
  //      parapets either side of the landing
  const L1 = LX + 2.4, LZ0 = DOORZ - 1.3, LZ1 = DOORZ + 1.3;
  deck(B, LX - t + 0.02, LZ0, L1, LZ1, UH, { body: g, cap: g, pave: floor, plinth: dark });
  flight(B, L1, LZ0, L1 + 2.4, LZ1, '-x', UH, 6, { body: g, cap: g });
  for (const z of [LZ0, LZ1]) { k.add(rbox(L1 - LX, 0.55, 0.3, 0.04), g, (LX + L1) / 2, UH + 0.275, z); k.add(rbox(L1 - LX + 0.1, 0.08, 0.4, 0.03), dark, (LX + L1) / 2, UH + 0.59, z); B.col((LX + L1) / 2, z, (L1 - LX) / 2, 0.16, UH + 0.63, { noStand: true }); }
  for (const z of [LZ0, LZ1]) B.put(L1 + 2.7, z + (z < DOORZ ? -0.35 : 0.35), 0, (kk) => brazier(kk, 1.0));
  // the portal's door dressed: granite jambs, a lintel, a lamp each side; the stair up to the plaza's daylight beyond
  dressDoor(B, k, { x: LX, z: DOORZ, y0: UH, w: 1.6, h: 2.6, frame: dark, pil: g, lamp: '#ffb070', view: { id: 'celstair', tex: stairUpTex } });
  B.light('#ffb080', 2.5, 8, LX + 1.6, UH + 2.0, DOORZ);
  // (REVIEW-3, 17.12: the hall was very dark and its way in nearly invisible: a bronze torch on each parapet's end at
  //  the stair's top, their light down the steps; the hall's fill a little up, R.lsArea below)
  for (const z of [LZ0, LZ1]) k.at(L1 - 0.18, UH + 0.63, z, 0, () => {
    k.add(cyl(0.05, 0.08, 0.4, 8), MAT.paint('#6a4a2a', 0.45), 0, 0.2, 0);
    k.add(lathe([[0.001, 0], [0.1, 0.02], [0.16, 0.12], [0.14, 0.14], [0.001, 0.08]], 12), MAT.paint('#6a4a2a', 0.45), 0, 0.4, 0);
    k.add(cyl(0.12, 0.12, 0.03, 10), MAT.glow('#8a2a10', '#c8400c', 0.9), 0, 0.52, 0);
    for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.06 - i * 0.012, 0.26 - i * 0.06, 7), MAT.glow('#ffd070', '#ff9a30', 1.4), Math.sin(i * 2.1) * 0.05, 0.66 - i * 0.03, Math.cos(i * 2.1) * 0.05);
  });
  B.light('#ffb070', 3.2, 9, L1 + 1.0, UH + 1.6, DOORZ);
  // (each step's nosing a paler stone, so the flight reads from the hall)
  for (let i = 0; i < 6; i++) k.add(rbox(0.07, 0.035, LZ1 - LZ0 - 0.04, 0.01), MAT.paint('#8a8276', 0.7), L1 + 2.4 - i * 0.4 - 0.04, 0.2 * (i + 1) - 0.005, DOORZ);
  R.lsArea = { floor: 1.6 };   // (lightspec.js: the hall's floor of fill light over the temples' 1.2; their candle tint kept)

  // ---- the floor's rosettes
  for (const [x, z] of [[-4.2, 3.2], [4.2, 3.2], [0, -4.0], [0, 5.4], [-6.6, 0.6], [6.6, 0.6]]) {
    k.add(new THREE.CircleGeometry(1.4, 24).rotateX(-Math.PI / 2), MAT.paint('#2a2c32', 0.6), x, 0.012, z);
    k.add(new THREE.RingGeometry(1.25, 1.36, 32).rotateX(-Math.PI / 2), MAT.paint('#8a6a5a', 0.6), x, 0.016, z);
  }

  // ---- the stepped bench along the back wall, the prophecy murals above it, the Wannies' carving, the lectern
  const BW = 12.4;
  k.add(rbox(BW, 0.45, 1.3, 0.04), g, 0, 0.225, BZ + 0.65); k.add(rbox(BW - 0.4, 0.45, 0.65, 0.04), g, 0, 0.675, BZ + 0.33);
  k.add(rbox(BW + 0.1, 0.06, 1.36, 0.02), dark, 0, 0.47, BZ + 0.65);
  B.col(0, BZ + 0.65, BW / 2, 0.68, 0.45); B.col(0, BZ + 0.33, BW / 2 - 0.2, 0.33, 0.9);
  const murals = [];
  for (let i = 0; i < 4; i++) {
    const x = -5.7 + i * 3.8;
    k.add(rbox(1.9, 2.4, 0.12, 0.03), dark, x, 3.6, BZ + 0.08);
    k.add(rbox(2.04, 0.12, 0.2, 0.03), gold, x, 4.86, BZ + 0.12); k.add(rbox(2.04, 0.12, 0.2, 0.03), gold, x, 2.34, BZ + 0.12);
    k.add(plane(1.64, 2.12), MAT.map(PC.muralTex(i), 0.7), x, 3.6, BZ + 0.15);
    murals.push({ x: B.cx + x, z: B.cz + BZ + 2.0, a: Math.PI, look: { x: B.cx + x, y: 3.6, z: B.cz + BZ + 0.15 } });
  }
  const FX = 0, FY = 1.62, FW = 6.6, FHt = FW * 160 / 1024;
  k.add(rbox(FW + 0.16, FHt + 0.14, 0.1, 0.02), MAT.paint('#5a3a1e', 0.6), FX, FY, BZ + 0.06);
  k.add(plane(FW, FHt), MAT.map(PC.friezeTex(), 0.75), FX, FY, BZ + 0.12);
  const frieze = { x: B.cx + FX - 1.6, z: B.cz + BZ + 1.75, look: { x: B.cx + FX, y: FY, z: B.cz + BZ + 0.12 } };
  const LECX = 0, LECZ = BZ + 3.0;
  B.put(LECX, LECZ, Math.PI, (kk) => { kk.add(rbox(0.5, 0.1, 0.5, 0.02), g, 0, 0.05, 0); kk.add(cyl(0.08, 0.12, 1.0, 8), dark, 0, 0.5, 0); kk.add(rbox(0.6, 0.05, 0.45, 0.02), MAT.wood('dark'), 0, 1.05, 0, 0, { rx: -0.35 }); kk.add(rbox(0.5, 0.02, 0.36, 0.01), MAT.paper('#f2ead6', '#3a2a1a', 'leaf'), 0, 1.09, 0.02, 0, { rx: -0.35 }); return { r: 0.3, top: 1.15 }; });

  // ---- the columns: a nave of six down the middle, one by each back corner; the horned heads on the left wall
  for (const [x, z] of [[-4.2, -5.6], [4.2, -5.6], [-4.2, -1.2], [4.2, -1.2], [-4.2, 3.2], [4.2, 3.2], [RX - 1.0, BZ + 1.8], [RX - 1.0, 5.6]]) B.put(x, z, 0, (kk) => PC.globeColumn(kk, 4.4));
  for (const z of [0.4, 2.1]) k.at(LX + 0.35, 3.2, z, Math.PI / 2, () => PC.hornedHead(k));
  // ---- lava set in the floor by the walls: kerbed pools, two along the right wall, one under the horned heads
  // (REVIEW-3, 17.12: the three pools read as flat pink boards. Now each is a raised font: a kerb of granite 0.42 m high
  //  with a dark coping, the lava sunk in it a crust of dark rock with amber cracks glowing through (this room's own
  //  lava, not the old room's pink), pilgrims' candles on the coping's corners)
  const lavaM = M('t161_lava', () => { const t = canvasTex(128, 128, (c, Wd, Hh) => {
    c.fillStyle = '#e8700f'; c.fillRect(0, 0, Wd, Hh);
    const g = c.createRadialGradient(64, 64, 6, 64, 64, 90); g.addColorStop(0, 'rgba(255,196,80,0.85)'); g.addColorStop(1, 'rgba(180,50,8,0.6)'); c.fillStyle = g; c.fillRect(0, 0, Wd, Hh);
    let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const cx = r() * Wd, cy = r() * Hh, n = 5 + Math.floor(r() * 3), rad = 9 + r() * 10; c.fillStyle = i % 3 ? '#2e160c' : '#43200f'; c.beginPath();
      for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2 + r() * 0.5, q = rad * (0.7 + r() * 0.4); c.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } c.closePath(); c.fill(); } });
    return new THREE.MeshStandardMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.85, roughness: 0.85 }); });
  const KH = 0.42, candle = (x, y, z, h) => { k.add(cyl(0.028, 0.03, h, 6), MAT.paint('#f2e6cc', 0.5), x, y + h / 2, z); k.add(sphere(0.022, 6, 4), MAT.glow('#fff0c0', '#ffb040', 1.6), x, y + h + 0.025, z, 0, { sy: 1.5 }); };
  for (const [x, z, w, d] of [[LX + 1.5, 1.3, 1.0, 2.6], [RX - 1.6, -4.4, 1.0, 2.2], [RX - 1.6, 1.6, 1.0, 2.2]]) {
    for (const [cx, cz, ww, dd] of [[x, z - d / 2 - 0.11, w + 0.44, 0.22], [x, z + d / 2 + 0.11, w + 0.44, 0.22], [x - w / 2 - 0.11, z, 0.22, d], [x + w / 2 + 0.11, z, 0.22, d]]) { k.add(rbox(ww, KH, dd, 0.03), g, cx, KH / 2, cz); k.add(rbox(ww + 0.06, 0.05, dd + 0.06, 0.015), dark, cx, KH + 0.025, cz); }
    k.add(rbox(w + 0.5, 0.08, d + 0.5, 0.02), dark, x, 0.04, z);   // (a dark plinth round its foot)
    k.add(rbox(w, KH - 0.1, d, 0.01), MAT.paint('#2a140c', 0.8), x, (KH - 0.1) / 2, z);
    k.add(plane(w, d), lavaM, x, KH - 0.08, z, 0, { rx: -Math.PI / 2 });
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let i = 0; i < 2; i++) candle(x + sx * (w / 2 + 0.11) + i * 0.06 * -sx, KH + 0.05, z + sz * (d / 2 + 0.11) + (i ? 0.05 * -sz : 0), 0.09 + i * 0.05);
    B.col(x, z, (w + 0.44) / 2, (d + 0.44) / 2, 0.9, { seeThrough: true, noStand: true });
    B.light('#ff9a48', 2.4, 7, x, 1.0, z);
  }

  // ---- the altar of lava in the middle on a round dais, two white orbs; the Dark Monk's statue and the insect figure's
  const AZ = 0.8;
  k.add(cyl(2.2, 2.3, 0.2, 32), g, 0, 0.1, AZ); k.add(torus(2.25, 0.04, 6, 40), dark, 0, 0.2, AZ, 0, { rx: Math.PI / 2 });
  B.ccol(0, AZ, 2.3, 0.2, { stair: true });
  k.add(cyl(1.0, 1.15, 0.55, 20), g, 0, 0.475, AZ); k.add(cyl(0.75, 0.75, 0.04, 20), lavaM, 0, 0.77, AZ);   // (the same amber lava as the fonts: REVIEW-3)
  k.add(torus(1.02, 0.04, 6, 28), gold, 0, 0.75, AZ, 0, { rx: Math.PI / 2 });
  for (const sx of [-1, 1]) k.add(sphere(0.16, 12, 8), MAT.glow('#ffffff', '#e8f0ff', 0.9), sx * 0.55, 0.95, AZ);
  B.ccol(0, AZ, 1.1, 1.1, { noStand: true });
  B.put(-2.9, AZ - 0.4, 0.3, (kk) => PC.statue(kk, 'monk')); B.put(2.9, AZ - 0.4, -0.3, (kk) => PC.statue(kk, 'insect'));
  // (twelve years on: pilgrims' candles and flowers at the statues' feet)
  B.put(-2.9, AZ + 0.75, 0, (kk) => votive(kk, gold)); B.put(2.9, AZ + 0.75, 0, (kk) => votive(kk, gold));
  for (const [x, z] of [[-2.0, AZ + 1.6], [3.8, AZ + 0.4], [0.0, AZ + 2.6]]) B.put(x, z, 0, (kk) => flowerBowl(kk));
  for (const [x, z] of [[-6.6, -3.4], [6.4, -1.4], [-1.6, 6.8], [RX - 2.2, 7.6]]) B.put(x, z, 0, (kk) => brazier(kk, 1.1));

  // ---- the sealed door in the left wall at the back, up a short stair: four sockets in its lintel (TEMPLE-613)
  const SDX = LX + 0.3;
  for (let i = 0; i < 3; i++) { const top = 0.2 * (i + 1), x = LX + 1.6 - (i + 0.5) * 0.42; k.add(rbox(0.44, top, 2.0, 0.02), stepMat(g), x, top / 2, SEALZ); B.col(x, SEALZ, 0.22 + 0.12, 1.0, top, { stair: true }); }
  k.add(rbox(0.12, 3.0, 2.0, 0.03), MAT.flat('#0a0b0e', 0.95), SDX - 0.18, 0.6 + 1.5, SEALZ);
  for (const s of [-1, 1]) k.add(rbox(0.4, 3.4, 0.4, 0.04), g, SDX + 0.05, 0.6 + 1.7, SEALZ + s * 1.2);
  k.add(rbox(0.42, 0.4, 2.82, 0.04), g, SDX + 0.05, 0.6 + 3.4, SEALZ);
  k.add(rbox(0.5, 0.12, 3.0, 0.03), dark, SDX + 0.05, 0.6 + 3.66, SEALZ);
  for (let i = 0; i < 4; i++) k.add(cyl(0.12, 0.12, 0.05, 12), MAT.paint('#1a1c20', 0.5), SDX + 0.27, 0.6 + 3.4, SEALZ - 0.9 + i * 0.6, 0, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) B.put(LX + 2.1, SEALZ + s * 1.6, 0, (kk) => brazier(kk, 1.0));
  const sockets = [0, 1, 2, 3].map((i) => ({ x: B.cx + SDX + 0.3, y: 0.6 + 3.4, z: B.cz + SEALZ - 0.9 + i * 0.6 }));
  const leaf = k.mesh(new THREE.BoxGeometry(0.16, 3.0, 2.0), g, SDX + 0.02, 0.6 + 1.5, SEALZ);
  const sealCol = B.col(SDX + 0.3, SEALZ, 0.2, 1.0, 3.6, { noStand: true });
  const seal = { x: B.cx + SDX + 0.6, z: B.cz + SEALZ, open: true, t: 1, sockets, back: { x: B.cx + SDX - 0.11, y: 0.6 + 1.5, z: B.cz + SEALZ, w: 2.0, h: 3.0 },
    setOpen(b, instant) { this.open = !!b; if (instant) this.t = this.open ? 1 : 0; sealCol.enabled = !this.open; } };
  R.updaters.push((dt) => { seal.t += ((seal.open ? 1 : 0) - seal.t) * Math.min(1, dt * 2); leaf.position.y = 0.6 + 1.5 + seal.t * 3.1; leaf.visible = seal.t < 0.98; });
  seal.setOpen(true, true);

  B.light('#ff8a5a', 4, 14, 0, 1.8, AZ); B.light('#d8e4ff', 4.5, 20, 0, 5.6, -3.0); B.light('#ffb080', 3, 12, -5.0, 2.4, 6.0);
  B.light('#ffb080', 3, 12, 5.5, 2.4, -6.5); B.light('#ffb080', 2.5, 10, LX + 2.2, 2.4, SEALZ);

  Object.assign(TEMPLE, { murals, frieze, lectern: { x: B.cx + LECX, z: B.cz + LECZ + 0.7, r: 1.0 }, sealDoor: seal });
  R.templeMurals = murals;
  return { celtemple: B.finish() };
}

// ================================================================ Citadel Spaceport's terminal (after S78)
// the routes map: Twinsun and Zeelich, the ship's line between them, the island shuttles on Zeelich's side
const routesTex = () => canvasTex(384, 256, (x, W, H) => {
  x.fillStyle = '#18202c'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e8c040'; x.lineWidth = 8; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#e8c040'; x.font = 'bold 24px sans-serif'; x.textAlign = 'center'; x.fillText('OUR ROUTES', W / 2, 34);
  const g1 = x.createRadialGradient(90, 150, 6, 90, 150, 56); g1.addColorStop(0, '#9fd0ff'); g1.addColorStop(1, '#2f6a9a'); x.fillStyle = g1; x.beginPath(); x.arc(90, 150, 54, 0, 7); x.fill();
  const g2 = x.createRadialGradient(300, 130, 6, 300, 130, 50); g2.addColorStop(0, '#f0d8a0'); g2.addColorStop(1, '#a8603a'); x.fillStyle = g2; x.beginPath(); x.arc(300, 130, 48, 0, 7); x.fill();
  x.strokeStyle = '#ffd860'; x.lineWidth = 4; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(140, 140); x.quadraticCurveTo(195, 70, 252, 126); x.stroke(); x.setLineDash([]);
  x.fillStyle = '#f4efe2'; x.font = 'bold 16px sans-serif'; x.fillText('TWINSUN', 90, 226); x.fillText('ZEELICH', 300, 200); x.font = '13px sans-serif'; x.fillText('CITADEL', 90, 154);
  x.fillStyle = '#9fe0ff'; for (const [a, r] of [[0.4, 30], [2.0, 26], [3.6, 32], [5.0, 22]]) { x.beginPath(); x.arc(300 + Math.cos(a) * r, 130 + Math.sin(a) * r, 4, 0, 7); x.fill(); }
});
const padTex = () => canvasTex(128, 192, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H * 0.6); g.addColorStop(0, '#8ac8f0'); g.addColorStop(1, '#e0f0f8'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#ffffff'; for (const [cx, cy, r] of [[24, 34, 12], [36, 30, 10], [100, 50, 9]]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  x.fillStyle = '#c8c0b0'; x.fillRect(0, H * 0.62, W, H * 0.38); x.fillStyle = '#e8c040'; x.fillRect(0, H * 0.7, W, 4);
  x.fillStyle = '#e8e4f2'; x.beginPath(); x.ellipse(70, H * 0.52, 40, 14, 0, 0, 7); x.fill(); x.fillStyle = '#4a6ab0'; x.fillRect(36, H * 0.52 - 2, 68, 4);
  x.fillStyle = '#9fe0ff'; x.beginPath(); x.arc(70, H * 0.46, 12, Math.PI, 0); x.fill();
});
// the Esmers' ship as a model under glass (twelve years on: the ship that took LBA2's class to Zeelich flies the line now)
function shipCase(k) {
  const wood = MAT.wood('pale');
  k.add(rbox(1.6, 0.8, 1.0, 0.04), wood, 0, 0.4, 0); k.add(rbox(1.7, 0.06, 1.1, 0.02), MAT.paint('#2f6a9a', 0.5), 0, 0.83, 0);
  const hull = MAT.paint('#e8e4f2', 0.35), band = MAT.paint('#4a6ab0', 0.45);
  k.add(sphere(0.3, 16, 10), hull, 0, 1.18, 0, 0, { sx: 1.9, sy: 0.55, sz: 1.0 });
  k.add(torus(0.42, 0.03, 6, 24), band, 0, 1.18, 0, 0, { rx: Math.PI / 2, sx: 1.35 });
  k.add(sphere(0.13, 12, 8), MAT.glow('#9fe0ff', '#5fc0e8', 0.7), 0.05, 1.3, 0, 0, { sy: 0.8 });
  for (const sz of [-1, 1]) k.add(rbox(0.36, 0.03, 0.22, 0.01), band, -0.25, 1.12, sz * 0.36);
  k.add(cyl(0.02, 0.02, 0.24, 6), MAT.steel(), 0, 0.98, 0);
  k.add(rbox(1.5, 0.7, 0.9, 0.02), MAT.glass('#dff2ff', 0.18), 0, 1.21, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.03, 0.7, 0.03, 0.005), MAT.brass(), sx * 0.75, 1.21, sz * 0.45);
  k.add(plane(0.5, 0.14), MAT.map(K161.tSign('THE CLOUD', 'SINCE LBA2'), 0.6), 0, 0.55, 0.505);
  return { hw: 0.85, hd: 0.55, top: 1.6 };
}
const K161 = { tSign: null };
// an Esmer dome lamp on a brass bracket (faces +z)
function wallDome(k) {
  k.add(rbox(0.18, 0.3, 0.05, 0.02), MAT.brass(), 0, 0, 0.03); k.add(cyl(0.025, 0.025, 0.36, 6), MAT.brass(), 0, 0.05, 0.22, 0, { rx: Math.PI / 2 });
  k.add(new THREE.SphereGeometry(0.24, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.paint('#2f6a9a', 0.4), 0, 0.05, 0.42);
  k.add(new THREE.CircleGeometry(0.22, 16).rotateX(Math.PI / 2), MAT.glow('#fff4e0', '#ffe0a8', 1.2), 0, 0.045, 0.42);
}
// an Esmer dome lamp hanging from the ceiling on its cable
function domeLamp(k, H, drop = 1.4) {
  k.add(cyl(0.012, 0.012, drop, 4), MAT.steel(), 0, H - drop / 2, 0);
  k.add(cyl(0.12, 0.12, 0.06, 10), MAT.brass(), 0, H - 0.03, 0);
  k.add(new THREE.SphereGeometry(0.42, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.paint('#2f6a9a', 0.4), 0, H - drop - 0.02, 0);
  k.add(new THREE.CircleGeometry(0.4, 18).rotateX(Math.PI / 2), MAT.glow('#fff4e0', '#ffe0a8', 1.1), 0, H - drop - 0.03, 0);
}

export function buildTerminal161(scene, physics, K) {
  const B = new RoomBuilder(scene, physics, 'terminal', K.at.x, K.at.z);
  const R = B.room, k = B.k, PC = K.pieces, TERMINAL = K.TERMINAL, P = TERMINAL161_PLAN;
  const { W, D, H, LX, BZ, DOORX, GATEX, GATEZ, BRDZ, PX0, PX1, PZ1, PH, CX, CZ, KX, KZ } = P, RX = W / 2;
  K161.tSign = PC.signTex;
  R.view = 13; R.follow = 0.6; R.music = 'island';
  const stone = wears('terminal', 'wall', () => M('tm_stone', () => { const t = TEX.stone('sand'), m = new THREE.MeshStandardMaterial({ map: t, color: '#f2e8d8', roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.25 }); m.userData.tile = 2; return m; }));
  const cap = wears('terminal', 'cap', () => MAT.stone('sand', 1.2)), sill = wears('terminal', 'cap', () => MAT.stone('sand', 1.0)), floor = MAT.tiles('#d8d2c4', '#c8c0b0', '#5a7a9a', false, 5), ORANGE = PC.ORANGE, BLUE = PC.BLUE;
  B.shell({ floor, slab: MAT.rubble('grey'), body: stone, low: MAT.plaster('#f4efe2'), rail: BLUE(), cap, H, t: 0.5, dado: 1.1, rimH: 0.45, rimMat: cap, W, D,
    rimGaps: [{ x: DOORX, w: 1.5 }],
    back: [{ at: GATEX, w: 1.6, h: 2.5, y0: 0, kind: 'door', frame: BLUE() }] });
  // the band of glass blocks under the back wall's cornice, pilasters dividing the long wall into bays
  const blocks = MAT.map(PC.blocksTex(), 0.4, { emissive: '#ffffff', emissiveMap: PC.blocksTex(), emissiveIntensity: 0.55 });
  k.add(plane(W - 1.0, 1.0), blocks, 0, H - 1.0, BZ + 0.03);
  for (let x = LX + 0.5; x <= RX - 0.4; x += 3.75) { k.add(rbox(0.3, H - 0.4, 0.14, 0.05), cap, x, (H - 0.4) / 2, BZ + 0.07); k.add(rbox(0.42, 0.24, 0.22, 0.04), cap, x, 0.12, BZ + 0.1); }
  // the left wall's bays too (a pilaster each side of the board)
  for (const z of [BZ + 1.4, BRDZ - 2.6, BRDZ + 3.8]) { k.add(rbox(0.14, H - 0.4, 0.3, 0.05), cap, LX + 0.07, (H - 0.4) / 2, z); k.add(rbox(0.22, 0.24, 0.42, 0.04), cap, LX + 0.1, 0.12, z); }
  // the door from the footbridge (the near wall's, cut away) with daylight, as terminal.js
  for (const sx of [-1, 1]) { k.add(rbox(0.24, 0.66, 0.58, 0.04), BLUE(), DOORX + sx * 0.85, 0.33, D / 2 + 0.25); k.add(rbox(0.28, 0.1, 0.64, 0.045), cap, DOORX + sx * 0.86, 0.7, D / 2 + 0.25); }
  k.add(rbox(1.5, 0.06, 0.56, 0.02), sill, DOORX, 0.02, D / 2 + 0.25);
  k.add(rbox(1.7, 0.1, 0.5, 0.03), sill, DOORX, -0.06, D / 2 + 0.78);
  const day = M('tm_dayTex', () => canvasTex(64, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,214,0)'); g.addColorStop(0.5, 'rgba(255,240,214,0.4)'); g.addColorStop(1, 'rgba(255,244,222,1)');
    x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-in';
    const s2 = x.createLinearGradient(0, 0, w, 0); s2.addColorStop(0, 'rgba(0,0,0,0)'); s2.addColorStop(0.18, 'rgba(0,0,0,1)'); s2.addColorStop(0.82, 'rgba(0,0,0,1)'); s2.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = s2; x.fillRect(0, 0, w, h);
  }));
  const dayM = (o) => M('tm_day' + o, () => new THREE.MeshBasicMaterial({ map: day, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  k.add(plane(1.4, 3.6), dayM(0.7), DOORX, 0.03, D / 2 - 1.8, 0, { rx: -Math.PI / 2 });
  k.add(plane(1.5, 0.6), dayM(0.8), DOORX, 0.06, D / 2 + 0.25, 0, { rx: -Math.PI / 2 });
  // (REVIEW-3, 17.12: the way out was a bare notch in the front kerb onto black. Now a lit gate stands on the kerb's posts:
  //  two slim blue pillars, a lintel with the EXIT board lit both ways, a globe on each pillar; beyond the step the
  //  footbridge's first paving and its rails go out into the daylight)
  { const GH = 2.75, GX = 0.85, gz = D / 2 + 0.25, exitTex = PC.signTex('EXIT', 'FOOTBRIDGE · CITADEL');
    for (const sx of [-1, 1]) {
      k.add(rbox(0.16, GH - 0.7, 0.2, 0.03), BLUE(), DOORX + sx * GX, 0.7 + (GH - 0.7) / 2, gz);
      k.add(cyl(0.05, 0.07, 0.12, 10), MAT.brass(), DOORX + sx * GX, GH + 0.2, gz); k.add(sphere(0.12, 12, 8), MAT.glow('#fff4d8', '#ffd890', 1.1), DOORX + sx * GX, GH + 0.34, gz);
    }
    k.add(rbox(2 * GX + 0.3, 0.42, 0.16, 0.03), BLUE(), DOORX, GH - 0.02, gz);
    const exitM = MAT.map(exitTex, 0.6, { emissive: '#ffffff', emissiveMap: exitTex, emissiveIntensity: 0.6 });
    k.add(plane(1.5, 0.36), exitM, DOORX, GH - 0.02, gz + 0.085); k.add(plane(1.5, 0.36), exitM, DOORX, GH - 0.02, gz - 0.085, Math.PI);
    k.add(rbox(2.0, 0.1, 1.8, 0.03), sill, DOORX, -0.14, D / 2 + 1.93);
    for (const sx of [-1, 1]) { for (const dz of [0.4, 1.2, 2.0]) k.add(cyl(0.03, 0.03, 0.95, 6), BLUE(), DOORX + sx * 0.95, -0.09 + 0.475, D / 2 + 0.75 + dz); k.add(rbox(0.06, 0.05, 1.8, 0.01), MAT.steel(), DOORX + sx * 0.95, 0.84, D / 2 + 1.95); }
    B.light('#fff0d8', 2.2, 6, DOORX, GH - 0.4, D / 2 - 0.6); }
  R.exits.push({ x: B.cx + DOORX, z: B.cz + D / 2 - 0.15, r: 0.8, to: 'terminal-out' });
  R.exits.push({ x: B.cx + GATEX, z: B.cz + BZ + 0.45, r: 0.8, to: 'terminal-gate' });
  R.spawn = { x: B.cx + DOORX, z: B.cz + D / 2 - 1.6, a: Math.PI };
  R.entries = { gate: { x: B.cx + GATEX, z: B.cz + BZ + 1.6, a: 0 } };
  // the gate: its security pillars, its sign, the pad beyond in the doorway (the ship waiting), daylight on the floor
  for (const dx of [-1.15, 1.15]) B.put(GATEX + dx, GATEZ, Math.PI / 2, (kk) => PC.gatePillar(kk));
  k.add(rbox(1.5, 0.45, 0.06, 0.02), BLUE(), GATEX, 2.8, BZ + 0.04); k.add(plane(1.3, 0.36), MAT.map(PC.signTex('GATE · PAD 1'), 0.6, { emissive: '#ffffff', emissiveMap: PC.signTex('GATE · PAD 1'), emissiveIntensity: 0.3 }), GATEX, 2.8, BZ + 0.075);
  k.add(plane(1.8, 2.6), M('d161v_pad', () => new THREE.MeshBasicMaterial({ map: padTex(), toneMapped: false })), GATEX, 1.3, BZ - 0.7);
  k.add(plane(1.3, 2.4), dayM(0.45), GATEX, 0.03, BZ + 1.2, 0, { rx: -Math.PI / 2 });

  // ---- the ticket counter on its platform in the back right: two steps up, the counter across its front
  k.add(rbox(PX1 - PX0, PH, PZ1 - BZ - 0.3, 0.03), cap, (PX0 + PX1) / 2, PH / 2, (BZ + 0.3 + PZ1) / 2);
  k.add(rbox(PX1 - PX0 - 0.1, 0.02, PZ1 - BZ - 0.4, 0.01), MAT.tiles('#c8c0b0', '#b8b0a0', '#5a7a9a', true, 4), (PX0 + PX1) / 2, PH + 0.005, (BZ + 0.3 + PZ1) / 2);
  B.col((PX0 + PX1) / 2, (BZ + 0.3 + PZ1) / 2, (PX1 - PX0) / 2 + 0.06, (PZ1 - BZ - 0.3) / 2 + 0.06, PH);
  k.add(rbox(PX1 - PX0, PH / 2, 0.5, 0.02), cap, (PX0 + PX1) / 2, PH / 4, PZ1 + 0.25);
  B.col((PX0 + PX1) / 2, PZ1 + 0.25, (PX1 - PX0) / 2 + 0.06, 0.31, PH / 2);
  k.at(CX, PH, CZ, 0, () => counter(k, { w: P.counterW, d: P.counterD, h: 1.08, pal: 'pale', top: MAT.steel() }));
  B.col(CX, CZ, P.counterW / 2, 0.33, PH + 1.1, { noStand: true });
  k.add(rbox(P.counterW + 0.04, 0.12, 0.08, 0.02), ORANGE(), CX, PH + 0.6, CZ + 0.33);
  k.add(rbox(0.36, 0.22, 0.3, 0.04), MAT.paint('#3a3a40', 0.4), P.printer.x, PH + 1.19, P.printer.z);
  k.add(plane(0.2, 0.12), MAT.glow('#9fe0ff', '#5fc0e8', 0.8), P.printer.x, PH + 1.25, P.printer.z + 0.155);
  for (let i = 0; i < 4; i++) k.add(rbox(0.16, 0.01, 0.08, 0.003), MAT.paint(['#f2ead6', '#e8d8a8'][i % 2], 0.7), CX + 0.4 + (i % 2) * 0.02, PH + 1.09 + i * 0.01, CZ + 0.05);
  for (const dx of [-2.6, 1.4]) { k.add(cyl(0.07, 0.09, 0.1, 10), MAT.brass(), CX + dx, PH + 1.13, CZ); k.add(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glow('#ffe8c8', '#e8a060', 0.8), CX + dx, PH + 1.18, CZ); }
  k.add(rbox(P.cabinet.w, 1.3, P.cabinet.d, 0.04), MAT.wood('pale'), P.cabinet.x, PH + 0.65, P.cabinet.z);
  k.add(rbox(P.cabinet.w, 1.3, P.cabinet.d, 0.04), MAT.wood('pale'), P.cabinet.x - 4.0, PH + 0.65, P.cabinet.z);
  B.col(P.cabinet.x, P.cabinet.z, P.cabinet.w / 2, P.cabinet.d / 2, PH + 1.3, { noStand: true }); B.col(P.cabinet.x - 4.0, P.cabinet.z, P.cabinet.w / 2, P.cabinet.d / 2, PH + 1.3, { noStand: true });
  // (the TICKETS boards hang from two steel arms out of the back wall, a strut under each: REVIEW-3, their rods had run
  //  up to a ceiling the camera does not draw)
  const SY = H - 2.0, AY = H - 1.62, AL = CZ + 0.1 - BZ;   // (the board's middle; the arm, under the glass blocks' band)
  for (const dx of [-2.0, 2.0]) {
    for (const s of [-0.5, 0.5]) k.add(cyl(0.012, 0.012, AY - SY - 0.22, 4), MAT.steel(), CX + dx + s, (AY + SY + 0.22) / 2, CZ + 0.1);
    k.add(plane(1.4, 0.44), MAT.map(PC.signTex('TICKETS', dx < 0 ? 'CITADEL SPACEPORT' : 'TO ZEELICH'), 0.6, { side: THREE.DoubleSide }), CX + dx, SY, CZ + 0.1);
    k.add(rbox(1.2, 0.07, 0.07, 0.01), MAT.steel(), CX + dx, AY + 0.03, CZ + 0.1);
    k.add(rbox(0.07, 0.08, AL, 0.01), BLUE(), CX + dx, AY + 0.1, BZ + AL / 2);
    k.add(rbox(0.06, 0.06, Math.hypot(AL * 0.6, 1.0), 0.01), BLUE(), CX + dx, AY - 0.4, BZ + AL * 0.3, 0, { rx: -Math.atan2(1.0, AL * 0.6) });
    k.add(rbox(0.22, 0.3, 0.05, 0.02), MAT.brass(), CX + dx, AY + 0.05, BZ + 0.03); k.add(rbox(0.2, 0.2, 0.05, 0.02), MAT.brass(), CX + dx, AY - 0.9, BZ + 0.03);
  }
  B.put(P.scale.x, P.scale.z, 0, (kk) => PC.luggageScale(kk));
  for (const x of [PX0 + 0.15, PX1 - 0.15]) { k.add(cyl(0.05, 0.06, 1.0, 8), BLUE(), x, PH + 0.5, PZ1 - 0.15); k.add(sphere(0.16, 12, 8), MAT.glow('#fff4d8', '#ffd890', 1.0), x, PH + 1.12, PZ1 - 0.15); }
  for (const x of [PX0 + 0.6, PX1 - 0.7]) B.put(x, BZ + 0.9, 0, (kk) => PC.fountainPlant(kk), { y: PH });

  // ---- the departures board on the left wall, a lamp over it; the GROUNDED notice beside it; the routes map
  k.add(rbox(0.14, 2.2, 4.4, 0.03), MAT.paint('#2a2e36', 0.4), LX + 0.08, 2.6, BRDZ);
  k.add(plane(4.2, 2.0), MAT.map(PC.boardTex(), 0.7, { emissive: '#ffffff', emissiveMap: PC.boardTex(), emissiveIntensity: 0.35 }), LX + 0.16, 2.6, BRDZ, Math.PI / 2);
  for (const dz of [-1.2, 1.2]) { k.add(cyl(0.025, 0.025, 0.6, 6), MAT.steel(), LX + 0.35, 4.05, BRDZ + dz, 0, { rz: Math.PI / 2 }); k.add(cyl(0.16, 0.26, 0.22, 12, true), MAT.steel(), LX + 0.62, 3.95, BRDZ + dz, 0, { rz: -0.9 }); }
  const notice = k.mesh(plane(0.62, 0.78), MAT.map(PC.noticeTex(), 0.8), P.notice.x, 1.75, P.notice.z, Math.PI / 2);
  const sheet = k.mesh(plane(0.3, 0.45), MAT.map(PC.listSheetTex(), 0.8), GATEX + 1.15, 1.4, GATEZ + 0.222, 0);
  sheet.visible = false;
  const noticeMat = { grounded: notice.material, list: null };
  k.add(rbox(1.7, 1.2, 0.06, 0.02), MAT.brass(), 0.9, 2.6, BZ + 0.04); k.add(plane(1.6, 1.07), MAT.map(routesTex(), 0.6, { emissive: '#ffffff', emissiveMap: routesTex(), emissiveIntensity: 0.25 }), 0.9, 2.6, BZ + 0.075);

  // ---- the waiting seats: three rows of five facing the board, planters at their ends; a luggage trolley
  const seats = [];
  for (const x of P.ROWS) {
    B.put(x, P.ROWZ, -Math.PI / 2, (kk) => PC.seatRow(kk, P.ROWN));
    for (let i = 0; i < P.ROWN; i++) seats.push({ x: B.cx + x - 0.3, z: B.cz + P.ROWZ - 0.6 * (P.ROWN - 1) / 2 + i * 0.6, a: -Math.PI / 2 });
  }
  for (const [x, z] of P.plants) B.put(x, z, 0, (kk) => PC.fountainPlant(kk));
  B.put(P.trolley.x, P.trolley.z, P.trolley.ry, (kk) => luggageTrolley(kk, { seed: 4, load: 3 }));
  B.put(-13.4, 6.0, -0.4, (kk) => luggageTrolley(kk, { seed: 7, load: 2 }));
  k.at(RX - 0.6, 0, D / 2 - 0.6, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.3, potColor: '#2f6a9a' }));
  B.ccol(RX - 0.6, D / 2 - 0.6, 0.35, 1.0);
  // (twelve years on: the ship's model under glass in the middle of the hall; the Project's heat box by the seats)
  B.put(0.0, -3.0, 0, (kk) => shipCase(kk));
  B.put(-4.6, 2.2, -Math.PI / 2, (kk) => heatBox(kk));

  // ---- the café corner on the back wall: a counter with the coffee machine, stools, a round table before it
  k.at(KX, 0, KZ, 0, () => counter(k, { w: P.cafeW, d: 0.6, h: 1.02, pal: 'pale', top: MAT.paint('#d8682a', 0.4) }));
  B.col(KX, KZ, P.cafeW / 2, 0.32, 1.05, { noStand: true });
  k.add(rbox(0.4, 0.5, 0.36, 0.05), MAT.steel(), P.machine.x, 1.27, P.machine.z - 0.05);
  k.add(cyl(0.03, 0.03, 0.12, 6), MAT.brass(), P.machine.x, 1.08, P.machine.z + 0.16, 0, { rx: Math.PI / 2 });
  [-0.2, 0.15, 0.5].forEach((dx, i) => jar(k, KX + dx, 1.03, KZ, 'jar', ['#f2ead6', '#2f8a9a', '#c84a7a'][i], 0.7));
  k.add(rbox(P.shelf.w, 0.04, 0.26, 0.01), MAT.wood('pale'), P.shelf.x, 1.7, P.shelf.z); for (let i = 0; i < 5; i++) jar(k, P.shelf.x - 0.7 + i * 0.35, 1.72, P.shelf.z, 'bottle', ['#2f8a9a', '#c8a050', '#7a3a2a'][i % 3], 0.8);
  k.add(rbox(1.3, 0.45, 0.06, 0.02), MAT.paint('#d8682a', 0.45), KX, 2.4, BZ + 0.04); k.add(plane(1.2, 0.35), MAT.map(PC.signTex('CAFÉ'), 0.6), KX, 2.4, BZ + 0.075);
  for (const s of P.stools) B.put(s.x, s.z, 0, (kk) => { kk.add(cyl(0.18, 0.18, 0.06, 12), ORANGE(), 0, 0.72, 0); kk.add(cyl(0.035, 0.035, 0.7, 6), MAT.steel(), 0, 0.35, 0); kk.add(cyl(0.18, 0.2, 0.03, 12), MAT.steel(), 0, 0.015, 0); return { r: 0.2, top: 0.78 }; });
  B.put(P.table.x, P.table.z, 0, (kk) => table(kk, { w: 0.8, h: 0.76, round: true, pal: 'pale' }));
  for (const c of P.chairs) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'pale', cushion: '#d8682a' }));

  // ---- the hall's dome lamps on their cables, the light
  // (Esmer dome lamps on brass brackets on the back wall's pilasters and the left wall's; hanging ones read as standing
  //  on the floor from this camera)
  for (let x = LX + 0.5; x <= RX - 0.4; x += 3.75) if (Math.abs(x - GATEX) > 1.6) k.at(x, 3.3, BZ + 0.14, 0, () => wallDome(k));
  for (const z of [BZ + 1.4, BRDZ + 3.8]) k.at(LX + 0.14, 3.3, z, Math.PI / 2, () => wallDome(k));
  // a second island of seats back to back in the front of the hall, planters at its ends; a welcome stand by the door
  for (const [z, ry] of [[3.3, Math.PI], [4.5, 0]]) B.put(1.0, z, ry, (kk) => PC.seatRow(kk, 5));
  for (const x of [-1.2, 3.2]) B.put(x, 3.9, 0, (kk) => PC.fountainPlant(kk));
  B.put(DOORX + 2.4, D / 2 - 2.0, -0.5, (kk) => { kk.add(rbox(0.5, 0.06, 0.4, 0.02), MAT.steel(), 0, 0.03, 0); kk.add(cyl(0.03, 0.03, 1.3, 6), MAT.steel(), 0, 0.68, 0);
    kk.add(rbox(1.0, 0.7, 0.05, 0.02), BLUE(), 0, 1.6, 0); kk.add(plane(0.92, 0.6), MAT.map(PC.signTex('WELCOME', 'CITADEL SPACEPORT'), 0.6), 0, 1.6, 0.03); return { r: 0.3, top: 1.95 }; });
  // (REVIEW-3: the front's left third was ten metres of bare tile. Twelve years on the line is busy: two benches along
  //  the front kerb facing the hall with a planter between them, a bin, a second porters' trolley. Clear floor kept in
  //  front of them, x −12…−2, z 2.6…5.4, for the people the cloud places)
  B.put(-9.8, 6.3, Math.PI, (kk) => PC.seatRow(kk, 4));
  B.put(-7.4, 6.35, 0, (kk) => PC.fountainPlant(kk));
  B.put(-5.0, 6.3, Math.PI, (kk) => PC.seatRow(kk, 4));
  B.put(-11.55, 6.45, 0, (kk) => { kk.add(cyl(0.2, 0.18, 0.62, 12), BLUE(), 0, 0.31, 0); kk.add(cyl(0.22, 0.22, 0.05, 12), MAT.steel(), 0, 0.64, 0); kk.add(cyl(0.12, 0.12, 0.02, 10), MAT.flat('#1a1c20', 0.9), 0, 0.665, 0); return { r: 0.22, top: 0.67 }; });
  B.put(-2.5, 5.9, 0.5, (kk) => luggageTrolley(kk, { seed: 9, load: 2 }));
  B.light('#fff0d8', 6, 16, -10.0, 4.2, 0.5); B.light('#fff0d8', 5.5, 16, 0.0, 4.2, 0.5); B.light('#fff0d8', 5, 14, CX, 4.0, BZ + 2.5);
  B.light('#bfe6ff', 3, 14, -8, H - 1, BZ + 1); B.light('#bfe6ff', 3, 14, 8, H - 1, BZ + 1); B.light('#ffd8a0', 2.5, 7, KX, 2.4, KZ + 1); B.light('#fff0d8', 4, 14, 8.0, 3.6, 4.0);

  Object.assign(TERMINAL, {
    door: { x: B.cx + DOORX, z: B.cz + D / 2 - 0.15 },
    gate: { x: B.cx + GATEX, z: B.cz + BZ + 0.45 },
    counter: { x: B.cx + CX, z: B.cz + CZ + 0.85, r: 1.0 },
    board: { x: B.cx + LX + 1.8, z: B.cz + BRDZ, r: 1.2 },
    seats,
    npcSpots: Object.fromEntries(['clerk', 'guard', 'cafe'].map((n) => [n, { x: B.cx + P[n].x, z: B.cz + P[n].z, a: P[n].a }])),
    notice: {
      setKind(kind) {
        if (kind === 'list') notice.material = (noticeMat.list ||= MAT.map(PC.listNoticeTex(), 0.8));
        else if (kind) notice.material = noticeMat.grounded;
        notice.visible = !!kind; sheet.visible = kind === 'list'; this._kind = kind || null;
      },
      setVisible(b) { this.setKind(b ? 'grounded' : null); },
      get visible() { return notice.visible && this._kind === 'grounded'; },
      get kind() { return notice.visible ? this._kind : null; },
      _kind: 'grounded',
    },
  });
  R.npcSpots = TERMINAL.npcSpots;
  return { terminal: B.finish() };
}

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
