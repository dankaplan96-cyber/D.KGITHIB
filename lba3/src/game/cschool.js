// CITADEL-72 (#72, P180: "the school is missing despite many kids"): Citadel's school, back. In LBA2 its door (scene
// 37) is on the upper terrace where our 'stone' house stands (town.js: LBA2's hip roof of brown tiles with a teal
// coping, CITADEL-85); the house was Tibbo's, shut. Behind ?citadel72=new (citadel72.js): with the switch the house's
// door leads in (story/index.js schoolDoors), without it the house stays as it was. The room is registered either way,
// so a save made inside loads (and walks out) with the switch off too.
// No study of the original's classroom is in the repository (scene 37 was never rendered), so this is ours, "rebuilt":
//   - a classroom of 8.8 × 7 m, 3.4 m high: the pale rounded blocks of Citadel's interiors over a honey wainscot, new
//     honey floorboards, teal window frames (the outside's teal)
//   - as the game's camera sees it: the blackboard on the left wall with the teacher's desk before it; two rows of
//     pupils' desks and benches facing it; on the back wall two windows and, between them, the children's drawings round
//     two class pictures; a globe and a low bookcase in the back right corner, a basket of balls and a coat stand at the
//     front right, a plant in the back left corner; the arched door at the front of the left wall
// Twelve years on (ours): the school stood empty after LBA2's class was taken by the Esmers' ship (they came back);
// the town rebuilt it and the Sunbridge Project paid for the roof. The teacher is LBA2's own (docs/lba-maturity/
// LBA2-NPCS.md "The school teacher"); her old class's picture hangs beside the new one's.
//
// CONTRACT
//   CSCHOOL_AT                 where the room stands (regions.js)
//   buildCSchoolRoom(scene, physics) → { cschool }   (regions.js group 'cschool')
//   schoolDoors(W) / schoolExit(to, W)   the 'stone' house's door leads in (with the switch); 'cschool-out' back out
//   R.npcSpots.teacher         behind her desk
//   CSCHOOL_PLAN               the layout in the room's frame: roomlife.js places the teacher and the pupils from it
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { Kit, MAT, M, rbox, plane, cyl, sphere, lathe, table, bench, chair, chalkboard, bookcase, pottedPlant, hangingLamp, ledger, deskBell, coatStand, canvasTex } from './props.js';
import { basket } from './roomdress.js';
import { C72, paleStone, archDoor } from './citadel72.js';
import { SWEEP318 } from '../engine/sweep318.js';
import { ROOMS161 } from './rooms161.js';
import { buildCSchool161 } from './rooms161c.js';   // (ROOMS-161c: the school at LBA2's size)

export const CSCHOOL_AT = { x: 7400, z: 0 };
export const CSCHOOL_PLAN = (() => {
  const W = 8.8, D = 7.0, LX = -W / 2, BZ = -D / 2, DOORZ = 2.1;
  const desk = { x: LX + 1.55, z: -0.9 };                       // (the teacher's desk, its long side along the blackboard)
  const cols = [-1.3, 1.2], rows = [-1.7, 0.9];                 // (the pupils' desks: their middles' x, the rows' z)
  const bx = (c) => cols[c] + 0.62;                              // (each desk's bench behind it, the pupils facing the board)
  return { W, D, LX, BZ, DOORZ, desk, cols, rows, bx,
    spot: { x: LX + 0.75, z: desk.z, a: Math.PI / 2 },           // (the teacher behind her desk, facing the class)
    board: { z: -0.9, w: 2.4 },                                   // (the blackboard on the left wall)
    chair: { x: LX + 1.35, z: -2.6, a: Math.PI / 2 + 0.4 },     // (her chair pushed aside, by the window: she teaches standing)
    globe: { x: 3.4, z: -2.2 }, books: { x: 3.55, z: BZ + 0.2 }, balls: { x: 3.7, z: 2.7 }, coats: { x: 4.0, z: 1.3 },
    drawings: { x: 0.3 }, windows: [-2.2, 2.6] };
})();

// the back wall's pin board: the children's drawings (a ship, two suns, a house, a smiling ferry, a Grobo) round two
// class pictures, the old class of LBA2's day (faded) and this year's. Our own drawing, no words
const pinBoard = () => M('cs_board', () => MAT.map(canvasTex(512, 256, (x, W, H) => {
  x.fillStyle = '#c8a878'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { x.fillStyle = i % 2 ? 'rgba(90,60,30,0.12)' : 'rgba(255,240,210,0.1)'; x.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  const sheet = (sx, sy, w, h, a, draw) => { x.save(); x.translate(sx, sy); x.rotate(a); x.fillStyle = '#f6f2e6'; x.fillRect(-w / 2, -h / 2, w, h); draw(w, h); x.fillStyle = '#c83a3a'; x.beginPath(); x.arc(0, -h / 2 + 6, 4, 0, 7); x.fill(); x.restore(); };
  const crayon = (c, wd = 4) => { x.strokeStyle = c; x.lineWidth = wd; x.lineCap = 'round'; };
  sheet(60, 64, 90, 70, -0.08, () => { crayon('#3a6ac8'); x.beginPath(); x.moveTo(-34, 14); x.lineTo(34, 14); x.lineTo(24, 26); x.lineTo(-24, 26); x.closePath(); x.stroke(); crayon('#c83a3a'); x.strokeRect(-8, -2, 16, 16); crayon('#e8b830', 5); x.beginPath(); x.arc(-26, -18, 8, 0, 7); x.stroke(); x.beginPath(); x.arc(-6, -22, 6, 0, 7); x.stroke(); });
  sheet(60, 186, 90, 80, 0.06, () => { crayon('#8a5a2a'); x.strokeRect(-24, -6, 48, 32); crayon('#c83a3a'); x.beginPath(); x.moveTo(-30, -6); x.lineTo(0, -30); x.lineTo(30, -6); x.stroke(); crayon('#3a9a5a'); x.beginPath(); x.moveTo(-40, 30); x.lineTo(40, 30); x.stroke(); });
  sheet(452, 70, 90, 76, 0.07, () => { crayon('#7a8aa8', 5); x.beginPath(); x.ellipse(0, 4, 26, 22, 0, 0, 7); x.stroke(); crayon('#2a2a2a', 3); x.beginPath(); x.arc(-8, 0, 2, 0, 7); x.arc(8, 0, 2, 0, 7); x.stroke(); x.beginPath(); x.moveTo(0, 6); x.quadraticCurveTo(4, 24, -4, 28); x.stroke(); });
  sheet(452, 190, 90, 70, -0.05, () => { crayon('#f4f4f0', 6); x.beginPath(); x.moveTo(-34, 6); x.lineTo(34, 6); x.lineTo(24, 20); x.lineTo(-24, 20); x.closePath(); x.stroke(); crayon('#2a2a2a', 3); x.beginPath(); x.arc(0, 12, 8, 0.2, Math.PI - 0.2); x.stroke(); crayon('#3a9ad8'); x.beginPath(); x.moveTo(-40, 28); x.quadraticCurveTo(-20, 22, 0, 28); x.quadraticCurveTo(20, 34, 40, 28); x.stroke(); });
  // the two class pictures in thin frames: a row of small figures before the school's door; the old one sepia and faded
  const photo = (cx, cy, old) => {
    x.fillStyle = '#5a3a20'; x.fillRect(cx - 74, cy - 52, 148, 104);
    x.fillStyle = old ? '#d8c8a0' : '#cfe4f0'; x.fillRect(cx - 66, cy - 44, 132, 88);
    x.fillStyle = old ? '#b8a07a' : '#9a8a78'; x.fillRect(cx - 66, cy - 44, 132, 40);
    x.fillStyle = old ? '#8a7656' : '#5a4a3a'; x.fillRect(cx - 12, cy - 30, 24, 26);
    for (let i = 0; i < 7; i++) { const fx = cx - 54 + i * 18, h = 20 + (i % 3) * 3; x.fillStyle = old ? '#8a7050' : ['#e0b03a', '#e05a9a', '#3a6ac8', '#3a9a5a', '#c83a3a', '#8a5ac0', '#e88a3a'][i]; x.fillRect(fx - 5, cy + 30 - h, 10, h); x.fillStyle = old ? '#a08a66' : '#f2c49a'; x.beginPath(); x.arc(fx, cy + 30 - h - 6, 6, 0, 7); x.fill(); }
    x.fillStyle = old ? '#9a8462' : '#c8a07a'; x.fillRect(cx + 44, cy - 2, 9, 32); x.beginPath(); x.arc(cx + 48, cy - 9, 7, 0, 7); x.fill();   // (the teacher, at the row's end)
    if (old) { x.fillStyle = 'rgba(240,228,200,0.35)'; x.fillRect(cx - 66, cy - 44, 132, 88); }
  };
  photo(186, 128, true); photo(330, 128, false);
}), 0.9));

export function buildCSchoolRoom(scene, physics) {
  // (ROOMS-161c: LBA2's scene 37 at its size, rooms161c.js, in this room's kit; ?rooms161=old: the room below)
  if (ROOMS161) return buildCSchool161(scene, physics, { at: CSCHOOL_AT, stone: paleStone(), pinBoard });
  const B =new RoomBuilder(scene, physics, 'cschool', CSCHOOL_AT.x, CSCHOOL_AT.z);
  const R = B.room, k = B.k;
  const P = CSCHOOL_PLAN, { W, D, LX, BZ, DOORZ } = P, H = 3.4, t = 0.45;
  R.view = 10; R.follow = 0.6; R.music = 'village'; R.surface = 'wood';   // (the town heard through the windows; steps on the new boards)
  const body = paleStone(), cap = MAT.wood('dark'), teal = MAT.paint('#3f9a94', 0.5), floor = MAT.planks('honey');
  B.shell({ W, D, H, t, floor, slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4), body, low: MAT.wainscot('honey'), dado: 1.0, rail: cap, cap, beam: cap,
    back: P.windows.map((x) => ({ kind: 'window', at: x, w: 1.1, h: 1.25, y0: 1.25, frame: teal, sill: cap })),
    left: [{ at: DOORZ, w: 1.3, h: 2.2 + 0.65, y0: 0, kind: 'arch' }] });
  archDoor(B, { LX, z: DOORZ, w: 1.3, hs: 2.2, t, body, ring: MAT.stone('sand', 1.4), sill: MAT.stone('sand', 1.4) });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.75, to: 'cschool-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };

  // --- the left wall: the blackboard, the teacher's desk before it (her register, a bell, an apple), her chair aside
  k.at(LX + 0.02, 1.6, P.board.z, Math.PI / 2, () => chalkboard(k, P.board.w, 1.1));
  B.put(P.desk.x, P.desk.z, Math.PI / 2, (kk) => table(kk, { w: 1.3, d: 0.7, h: 0.76, pal: 'dark' }));
  ledger(k, P.desk.x - 0.05, 0.78, P.desk.z + 0.25, Math.PI / 2 + 0.1, '#2f6f74');
  deskBell(k, P.desk.x + 0.1, 0.78, P.desk.z - 0.45);
  k.add(sphere(0.045, 10, 8), MAT.flat('#c8302a', 0.4), P.desk.x + 0.15, 0.82, P.desk.z - 0.1);
  for (let i = 0; i < 4; i++) k.add(rbox(0.26, 0.012, 0.18, 0.004), MAT.paint('#3a3a40', 0.6), P.desk.x - 0.1, 0.785 + i * 0.013, P.desk.z + 0.5);   // (a pile of slates)
  B.put(P.chair.x, P.chair.z, P.chair.a, (kk) => chair(kk, { pal: 'dark', cushion: '#3f9a94' }));
  // --- the pupils' desks and benches: two columns, two rows, facing the board
  for (let c = 0; c < 2; c++) for (const z of P.rows) {
    B.put(P.cols[c], z, Math.PI / 2, (kk) => table(kk, { w: 1.6, d: 0.48, h: 0.62, pal: 'honey' }));
    B.put(P.bx(c), z, Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'honey' }));
    for (const dz of [-0.4, 0.4]) { k.add(rbox(0.2, 0.012, 0.15, 0.004), MAT.paint('#3a3a40', 0.6), P.cols[c] + 0.05, 0.635, z + dz); k.add(cyl(0.01, 0.01, 0.14, 5), MAT.flat('#e8b830', 0.8), P.cols[c] + 0.12, 0.64, z + dz + 0.1, 0.4, { rz: Math.PI / 2 }); }
  }
  // --- the back wall: the drawings and the two class pictures between the windows; the left corner's plant
  k.at(P.drawings.x, 2.0, BZ + 0.02, 0, () => { k.add(rbox(2.3, 1.18, 0.03, 0.01), cap, 0, 0, 0.015); k.add(plane(2.2, 1.1), pinBoard(), 0, 0, SWEEP318 ? 0.04 : 0.035); });   // (SWEEP-318: the drawings 1 cm off the frame, as FLICKER-142's boards; was 5 mm)
  k.at(LX + 0.5, 0, BZ + 0.5, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.3, potColor: '#3f9a94' }));
  B.ccol(LX + 0.5, BZ + 0.5, 0.42, 1.1);
  // --- the back right corner: a low bookcase, the globe on its stand (Twinsun, its two suns on wires)
  B.put(P.books.x, P.books.z, 0, (kk) => bookcase(kk, { w: 1.3, h: 1.3, d: 0.34, pal: 'honey', seed: 72, shelves: 3 }));
  B.put(P.globe.x, P.globe.z, 0, (kk) => {
    kk.add(cyl(0.2, 0.24, 0.05, 12), MAT.wood('dark'), 0, 0.025, 0);
    kk.add(cyl(0.025, 0.03, 0.8, 8), MAT.wood('dark'), 0, 0.42, 0);
    kk.add(new THREE.TorusGeometry(0.27, 0.012, 5, 24, Math.PI), MAT.brass(), 0, 1.06, 0, 0, { rz: -Math.PI / 2 });
    kk.add(sphere(0.25, 16, 12), MAT.flat('#3a8ac8', 0.5), 0, 1.06, 0);
    for (const [a, b] of [[0.4, 0.3], [2.2, -0.2], [4.0, 0.5]]) kk.add(sphere(0.1, 8, 6), MAT.flat('#5aa04a', 0.6), Math.sin(a) * 0.2, 1.06 + b * 0.25, Math.cos(a) * 0.2, 0, { sy: 0.5 });
    for (const s of [-1, 1]) { kk.add(cyl(0.006, 0.006, 0.3, 4), MAT.brass(), s * 0.3, 1.3, 0, 0, { rz: s * 0.6 }); kk.add(sphere(0.05, 8, 6), MAT.glow('#fff0b0', '#ffc040', 0.9), s * 0.4, 1.42, 0); }
    return { r: 0.3, top: 1.35 };
  });
  // --- the front right: the basket of balls, the coat stand with the children's coats
  B.put(P.balls.x, P.balls.z, 0, (kk) => { const f = basket(kk, { r: 0.3, fill: '#e8a030' }); for (let i = 0; i < 4; i++) kk.add(sphere(0.1, 10, 8), MAT.flat(['#c83a3a', '#3a6ac8', '#e8b830', '#3a9a5a'][i], 0.5), Math.sin(i * 1.7) * 0.12, 0.3 + (i % 2) * 0.06, Math.cos(i * 1.7) * 0.12); return f || { r: 0.32, top: 0.45 }; });
  B.put(P.coats.x, P.coats.z, 0, (kk) => { coatStand(kk); for (let i = 0; i < 3; i++) { const a = i * 2.1; kk.add(rbox(0.22, 0.45, 0.08, 0.03), MAT.paint(['#c83a3a', '#e0b03a', '#3a6ac8'][i], 0.7), Math.sin(a) * 0.14, 1.25, Math.cos(a) * 0.14, a); } return { r: 0.28, top: 1.8 }; });
  R.npcSpots = { teacher: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  for (const z of P.rows) k.at((P.cols[0] + P.cols[1]) / 2 + 0.3, 0, z, 0, () => hangingLamp(k, 2.5, H, { shade: '#3f9a94' }));
  B.light('#fff2dc', 5, 13, -1.0, 3.2, -0.6); B.light('#fff2dc', 4, 11, 2.4, 3.2, 1.0);
  return { cschool: B.finish() };
}

// the 'stone' house's door leads in with the switch; coming out, Twinsen stands 1.2 m before it, facing away
export function schoolDoors(W) {
  if (!C72) return [];
  const h = W?.houses?.find((x) => x.id === 'stone');
  return h?.door ? [{ house: 'stone', x: h.door.x, z: h.door.z, r: 0.9, room: 'cschool' }] : [];
}
export function schoolExit(to, W) {
  if (to !== 'cschool-out') return null;
  const h = W?.houses?.find((x) => x.id === 'stone'); if (!h?.door) return null;
  return { x: h.door.x + Math.sin(h.ry) * 1.2, z: h.door.z + Math.cos(h.ry) * 1.2, a: h.ry };
}

// outside, with the switch: the school's bell on a bracket beside the door and a slate by it with a chalk book on it
// (no words), on the 'stone' house's front (town.js: door at x 1.6, the front 2.5 m out, turned by ry). Once per world.
const dressed = new WeakSet();
export function dressSchoolOutside(game) {
  const W = game.world, P = game.physics, h = W?.houses?.find((x) => x.id === 'stone');
  if (!C72 || !W?.root || !h?.door || dressed.has(W)) return; dressed.add(W);
  const g = new THREE.Group(); g.name = 'cschool outside'; W.root.add(g);
  const k = new Kit(g), c = Math.cos(h.ry), s = Math.sin(h.ry), y = P.groundAt(h.door.x, h.door.z);
  const at = (lx, lz) => [h.x + c * lx + s * lz, h.z - s * lx + c * lz];
  const fz = h.d / 2;
  { const [x, z] = at(2.55, fz); k.at(x, y, z, h.ry, () => {
    k.add(rbox(0.06, 0.06, 0.34, 0.01), MAT.iron(), 0, 2.45, 0.17);
    k.add(rbox(0.04, 0.3, 0.04, 0.01), MAT.iron(), 0, 2.31, 0.03, 0, { rx: -0.6 });
    k.add(lathe([[0.001, 0], [0.13, 0], [0.12, 0.04], [0.08, 0.16], [0.05, 0.2], [0.001, 0.21]], 12), MAT.brass(), 0, 2.2, 0.32);
    k.add(sphere(0.03, 6, 4), MAT.iron(), 0, 2.18, 0.32);
  }); }
  { const [x, z] = at(0.15, fz); k.at(x, y, z, h.ry, () => {
    k.add(rbox(0.86, 0.62, 0.05, 0.015), MAT.wood('honey'), 0, 1.55, 0.04);
    k.add(rbox(0.76, 0.52, 0.02, 0.005), MAT.paint('#33363a', 0.7), 0, 1.55, 0.07);
    const chalk = MAT.flat('#f2f0e6', 0.9);
    for (const sx of [-1, 1]) { k.add(rbox(0.22, 0.012, 0.005, 0.002), chalk, sx * 0.12, 1.66, 0.083, 0, { rz: sx * 0.12 }); k.add(rbox(0.22, 0.012, 0.005, 0.002), chalk, sx * 0.12, 1.46, 0.083, 0, { rz: sx * 0.12 }); k.add(rbox(0.012, 0.2, 0.005, 0.002), chalk, sx * 0.23, 1.56, 0.083); }
    k.add(rbox(0.012, 0.22, 0.005, 0.002), chalk, 0, 1.55, 0.083);
  }); }
  k.flush();
}
