// ROOMS-161e (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the School
// of Magic's entrance hall, Chez Luc and the School's study hall at LBA2's size and layout, from REF-160's plans
// (captures/ref-160/plan_N.png, a grid square 0.87 m, Twinsen 2.1 m). Our own geometry, each room's own kit (the School's
// grey stone, Chez Luc's pale blocks, props.js and roomdress.js pieces); nothing of LBA2's meshes, pictures, sounds or
// words.
//   schoolfoyer   the entrance hall (S28), 18.0 × 15.6 m and its 4.4 m way in (ours was 11 × 8): the raised floor along
//                 the back wall with the study hall's door, its broad stair down; the higher dais in the north-west
//                 corner up its own wide stair, a stone balustrade between the two; the waiting bench along the west
//                 wall broken by the practice room's door; the way in from the face's chin as a walled passage in the
//                 south wall, as S28's is
//   tavern        Chez Luc (S3), 17.4 × 26.1 m (12.5 × 18.8): the gallery along the back wall with its landing on the west
//                 and the straight stair climbing west against its face, the cellar's arched door and the jukebox in that
//                 face, the bar along the west wall's front half, the tables in front; the door in the south wall
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (schoolrooms.js, tavern.js, wizards.js)
//
// CONTRACT
//   buildFoyer161(scene, physics, K) → R   (schoolrooms.js buildSchoolFoyer; K: { at, stone, boardTex, starTex })
//     exits: 'school-out' (the passage's end), room 'school' (the back wall's door), room 'schoolpractice' (the west wall)
//     R.entries { school, schoolpractice }, R.dp1Board (story/desertpolish1.js reads it)
//   TAVERN161, buildTavern161(scene, physics, K) → { tavern }   (tavern.js; K: { at, stone, C72, crenels, stool, jukebox, sofa })
//     exits: 'tavern-out' (the south wall's door), room 'tavcellar' (the arched door); R.entries.tavcellar, R.npcSpots.luc,
//     R.jukebox as tavern.js's
//   R161E: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { stepMat } from '../engine/textures.js';
import { MAT, rbox, plane, cyl, sphere, lathe, torus, canvasTex, bench, candle, rug, railing, pottedPlant, noticeBoard, jar, table, chair, plate, counter, barrel, crate, hangingLamp, coatStand } from './props.js';
import { hanging, sackPile } from './roomdress.js';
import { RoomBuilder } from './interiors.js';

export const R161E = {
  schoolfoyer: { W: 18.0, D: 15.6, H: 7.5, porch: { x0: 0.6, x1: 3.3, z1: 12.2 }, hall: { x: 3.4 }, prac: { z: 1.8 } },
};

// ---------------------------------------------------------------- shared
// a raised floor of stone: its body, a cap course proud of its faces, paving on top, a darker plinth at its foot
function deck(B, x0, z0, x1, z1, h, { body, cap, pave = null, plinth = null, stand = true } = {}) {
  const k = B.k, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  k.add(rbox(w, h - 0.03, d, 0.02), body, cx, (h - 0.03) / 2, cz);
  k.add(rbox(w + 0.08, 0.12, d + 0.08, 0.04), cap, cx, h - 0.06, cz);
  if (pave) k.add(rbox(w - 0.12, 0.02, d - 0.12, 0.005), pave, cx, h + 0.008, cz);
  if (plinth) k.add(rbox(w + 0.05, 0.16, d + 0.05, 0.02), plinth, cx, 0.08, cz);
  return B.col(cx, cz, w / 2 + 0.04, d / 2 + 0.04, h, stand ? {} : { noStand: true });
}
// a flight of n steps over the box (x0, z0)–(x1, z1), rising toward `up` ('-x', '+x', '-z', '+z') from the floor to y1;
// its top tread is level with what it climbs to
function flight(B, x0, z0, x1, z1, up, y1, n, { body, cap }) {
  const k = B.k, alongX = up.endsWith('x'), sgn = up[0] === '+' ? 1 : -1;
  const L = alongX ? x1 - x0 : z1 - z0, run = L / n, rise = y1 / n;
  for (let i = 0; i < n; i++) {
    const top = rise * (i + 1), a = sgn > 0 ? (alongX ? x0 : z0) + i * run : (alongX ? x1 : z1) - (i + 1) * run, c = a + run / 2;
    const [cx, cz, w, d] = alongX ? [c, (z0 + z1) / 2, run, z1 - z0] : [(x0 + x1) / 2, c, x1 - x0, run];
    k.add(rbox(w + (alongX ? 0.02 : 0), top - 0.03, d + (alongX ? 0 : 0.02), 0.015), stepMat(body), cx, (top - 0.03) / 2, cz);
    k.add(rbox(w + 0.04, 0.07, d + 0.04, 0.012), stepMat(cap), cx, top - 0.035, cz);
    B.col(cx, cz, alongX ? run / 2 + 0.12 : w / 2, alongX ? d / 2 : run / 2 + 0.12, top, { stair: true });   // (+0.12: steps overlap under groundAt's 5 cm shrink, as tavern.js's)
  }
}
// an unseen wall over a low one (no jump over it into the dark); the camera and the ball pass
const fence = (B, x, z, hw, hd, from, to = 4.2) => B.col(x, z, hw, hd, to, { bottom: from, seeThrough: true, noStand: true, noBall: true, camSkip: true, noCamOcc: true });
// a low capped stone stub where a wall near the camera is cut (S28's pillars in the south and east walls)
function stub(B, x, z, w, d, h, body, cap) {
  B.k.add(rbox(w, h, d, 0.03), body, x, h / 2, z);
  B.k.add(rbox(w + 0.1, 0.12, d + 0.1, 0.04), cap, x, h + 0.04, z);
  B.col(x, z, w / 2, d / 2, h + 0.1, { noStand: true });
}
// a twisted iron candle stand
function candleStand(k, iron) {
  k.add(cyl(0.18, 0.2, 0.04, 10), iron, 0, 0.02, 0);
  for (let i = 0; i < 6; i++) k.add(rbox(0.03, 0.2, 0.03, 0.005), iron, 0, 0.12 + i * 0.2, 0, i * 0.5);
  k.add(cyl(0.11, 0.06, 0.06, 10), iron, 0, 1.3, 0);
  k.add(cyl(0.05, 0.05, 0.16, 8), MAT.flat('#f2e2c2', 0.6), 0, 1.41, 0);
  k.add(lathe([[0.001, 0], [0.018, 0.015], [0.001, 0.06]], 6), MAT.glow('#fff0b0', '#ffb030', 3), 0, 1.5, 0);
  return { r: 0.2, top: 1.4 };
}
// a star in a ring on a dark disc (the School's sign, ours)
const starDisc = (bg = '#1e3a4a', ink = '#bff4ff') => canvasTex(256, 256, (x, W) => {
  x.fillStyle = '#2a2622'; x.beginPath(); x.arc(W / 2, W / 2, W / 2, 0, 7); x.fill();
  x.fillStyle = bg; x.beginPath(); x.arc(W / 2, W / 2, W / 2 - 12, 0, 7); x.fill();
  x.strokeStyle = '#c8a050'; x.lineWidth = 5; x.beginPath(); x.arc(W / 2, W / 2, W / 2 - 26, 0, 7); x.stroke();
  x.fillStyle = ink; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 36 : 92; x.lineTo(W / 2 + Math.cos(a) * r, W / 2 + Math.sin(a) * r); }
  x.closePath(); x.fill();
});

// ================================================================ the School's entrance hall (S28)
// plan → ours: x = plan x − 9.6, z = plan z − 8.6 (the hall 0.6…18.6 × 0.8…16.4; its way in plan x 10.2…12.9 to z 20.8)
export function buildFoyer161(scene, physics, K) {
  const id = 'schoolfoyer', P = R161E[id], { W, D, H } = P, t = 0.6;
  const B = new RoomBuilder(scene, physics, id, K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 13; R.follow = 0.7; R.music = 'school';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const stone = K.stone, cap = MAT.stone('grey', 1.2), iron = MAT.iron(), rough = MAT.rubble('grey'), dark = MAT.stone('slate', 1.5);
  const flags = MAT.tiles('#8e8c88', '#827f7a', '#3a3a3c', false, 3), pave = MAT.tiles('#9a968e', '#8a867e', '#3a3a3c', false, 2);
  const teal = MAT.glow('#9fe8e0', '#3fb8a8', 0.8), doorView = MAT.flat('#1a1816', 0.95);
  const PH = 0.8, DH = 1.6;                              // the raised floor (S28's light block in the north-east), the dais (its dark one in the north-west)
  const PO = P.porch, POX = (PO.x0 + PO.x1) / 2, POW = PO.x1 - PO.x0;
  const DOORX = P.hall.x, PRZ = P.prac.z;
  const WINS = [-7.6, -2.0, 6.6];
  B.shell({ floor: flags, slab: rough, body: stone, low: stone, rail: iron, cap, beam: cap, H, t, dado: 0.8, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: POX, w: POW }],
    back: [{ kind: 'door', at: DOORX, w: 1.8, h: PH + 3.0, y0: 0, frame: cap, view: doorView, sill: cap },
      ...WINS.map((x) => ({ kind: 'window', at: x, w: 1.2, h: 2.4, y0: x > 5 ? 4.4 : 3.8, frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal }))],
    left: [{ kind: 'door', at: PRZ, w: 1.6, h: 2.8, y0: 0, frame: cap, view: doorView, sill: cap },
      { kind: 'window', at: -5.6, w: 1.1, h: 2.2, y0: 4.0, frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal },
      { kind: 'window', at: 5.0, w: 1.1, h: 2.2, y0: 4.0, frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal }] });
  // (the windows' round heads: teal glass in a stone arch, as the study hall's)
  for (const x of WINS) { const y = (x > 5 ? 4.4 : 3.8) + 2.4; k.add(new THREE.CircleGeometry(0.6, 16, 0, Math.PI), teal, x, y, BZ + 0.02); k.add(torus(0.66, 0.07, 5, 16, Math.PI), cap, x, y, BZ + 0.05); }
  for (const z of [-5.6, 5.0]) { k.add(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), teal, LX + 0.02, 6.2, z, Math.PI / 2); k.add(torus(0.61, 0.07, 5, 16, Math.PI), cap, LX + 0.05, 6.2, z, Math.PI / 2); }
  // (the shell's south wall is solid across; the passage goes through it: its collider split round the way in)
  { const c = R.colliders.pop(); physics.remove(c);
    const zc = FZ + t / 2; for (const [a, b] of [[LX - t, PO.x0], [PO.x1, RX + t]]) B.col((a + b) / 2, zc, (b - a) / 2, t / 2, H); }

  // ---- the raised floor along the back wall's east part (S28's, plan x 11–18.6, z 0.8–6.5), the study hall's door in
  //      it (plan x 12.9–14.3); its broad stair down to the hall (plan z 6.5–8.7); cut at the east rim as the room is
  const NX0 = 1.4, NZ1 = -2.1;
  deck(B, NX0, BZ - 0.3, RX + t - 0.02, NZ1, PH, { body: stone, cap, pave, plinth: dark });
  flight(B, 1.8, NZ1, 7.0, 0.1, '-z', PH, 4, { body: stone, cap });
  // ---- the dais in the north-west corner (plan x 0.6–7, z 0.8–5.3), its wide stair climbing west (plan x 7–10.5)
  const DX1 = -2.6, DZ1 = -3.3;
  deck(B, LX - 0.3, BZ - 0.3, DX1, DZ1, DH, { body: stone, cap, pave, plinth: dark });
  flight(B, DX1, BZ - 0.3, 1.0, DZ1, '-x', DH, 4, { body: stone, cap });
  // the stone balustrade between the stair and the raised floor (S28's strip at plan x 10.5–11), a globe on its newel
  { const bx = 1.2, z0 = BZ, z1 = NZ1 + 0.1, top = PH + 0.95;
    k.add(rbox(0.36, top, z1 - z0, 0.03), stone, bx, top / 2, (z0 + z1) / 2);
    k.add(rbox(0.48, 0.1, z1 - z0 + 0.06, 0.04), cap, bx, top + 0.03, (z0 + z1) / 2);
    k.add(rbox(0.44, 0.16, z1 - z0, 0.02), dark, bx, 0.08, (z0 + z1) / 2);
    B.col(bx, (z0 + z1) / 2, 0.2, (z1 - z0) / 2, top + 0.08, { noStand: true });
    k.add(rbox(0.5, 0.3, 0.5, 0.04), cap, bx, top + 0.2, z1 - 0.1);
    k.add(sphere(0.2, 14, 10), MAT.glow('#ffe8c0', '#ffb860', 1.3), bx, top + 0.55, z1 - 0.1); }
  // an iron rail along the dais's open edge (a 1.6 m drop to the planter)
  k.at(0, DH, 0, 0, () => railing(k, [[LX + 0.2, DZ1 - 0.06], [DX1 - 0.1, DZ1 - 0.06]], { h: 0.95, mat: iron, step: 0.4 }));
  B.col((LX + DX1) / 2, DZ1 - 0.06, (DX1 - LX) / 2 - 0.1, 0.06, DH + 0.95, { bottom: DH - 0.05, seeThrough: true, noStand: true });
  // the planter along the dais's face (S28's band at plan x 3.5–7, z 5.3–6.5): spiky desert plants in a stone trough
  { const x0 = -6.2, x1 = DX1 - 0.15, z0 = DZ1, z1 = DZ1 + 0.8, h = 0.6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    k.add(rbox(x1 - x0, h, z1 - z0, 0.03), stone, cx, h / 2, cz); k.add(rbox(x1 - x0 + 0.08, 0.1, z1 - z0 + 0.08, 0.04), cap, cx, h + 0.02, cz);
    k.add(rbox(x1 - x0 - 0.2, 0.02, z1 - z0 - 0.2, 0.01), MAT.flat('#6a5440', 0.95), cx, h + 0.075, cz);
    B.col(cx, cz, (x1 - x0) / 2, (z1 - z0) / 2, h + 0.1, { noStand: true });
    for (const [x, s] of [[x0 + 0.55, 1.0], [cx, 1.25], [x1 - 0.55, 0.9]]) k.at(x, h - 0.25, cz, 0, () => pottedPlant(k, { kind: 'spiky', s, potColor: '#4a6a6a' })); }

  // ---- on the dais: LBA2's blowgun test retired (twelve years on the practice room throws the ball): the old blowgun in
  //      a glass case; the School's star on the back wall over it; the lectern the rector greets the new pupils from; two
  //      candle stands
  B.put(-7.4, BZ + 0.5, 0, (kk) => blowgunCase(kk, iron), { y: DH });
  k.add(rbox(1.7, 1.7, 0.08, 0.03), cap, -5.0, DH + 2.6, BZ + 0.04);
  k.add(plane(1.5, 1.5), MAT.map(starDisc(), 0.5, { emissive: '#2a6a6a', emissiveIntensity: 0.5, transparent: true }), -5.0, DH + 2.6, BZ + 0.09);
  B.put(-4.2, DZ1 - 0.8, Math.PI, (kk) => lectern(kk, cap), { y: DH });
  for (const [x, z] of [[LX + 0.5, DZ1 - 0.5], [-3.3, BZ + 0.45]]) B.put(x, z, 0, (kk) => candleStand(kk, iron), { y: DH });
  k.at(LX + 0.03, DH + 1.6, -4.6, Math.PI / 2, () => k.add(plane(0.9, 1.3), MAT.paper('#e8d6a8', '#2f5a8a', 'star'), 0, 0, 0));
  // ---- on the raised floor: tall candle stands either side of the study hall's door, the graduates' board on the back
  //      wall to the east (read from before it: story/desertpolish1.js), a candle shelf under it; a bench on the east rim
  //      side; plants in its corners
  for (const x of [DOORX - 1.3, DOORX + 1.3]) B.put(x, BZ + 0.4, 0, (kk) => candleStand(kk, iron), { y: PH });
  const board = { x: 6.6, y: PH + 2.0, w: 2.8, h: 1.75 };
  k.add(rbox(board.w + 0.2, board.h + 0.2, 0.1, 0.02), MAT.wood('dark'), board.x, board.y, BZ + 0.06);
  k.add(plane(board.w, board.h), MAT.map(K.boardTex(), 0.85), board.x, board.y, BZ + 0.12);
  k.add(rbox(board.w, 0.06, 0.26, 0.01), cap, board.x, PH + 0.9, BZ + 0.14);
  for (const dx of [-1.0, 0, 1.0]) candle(k, board.x + dx, PH + 0.93, BZ + 0.16);
  R.dp1Board = { x: B.cx + board.x, z: B.cz + BZ + 1.1, r: 1.3 };
  B.put(RX - 0.45, -4.7, -Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'dark' }), { y: PH });
  for (const [x, z] of [[RX - 0.5, BZ + 0.5], [RX - 0.5, NZ1 - 0.5]]) { k.at(x, PH, z, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.2, potColor: '#2f5a6a' })); B.ccol(x, z, 0.35, PH + 1.0, { noStand: true }); }

  // ---- the west wall: the waiting bench (S28's ledge at plan x 0.6–1.5) either side of the practice room's door, the
  //      pupils' satchels on it; the term's notice board; the hat pegs
  for (const [z0, z1] of [[DZ1 + 0.9, PRZ - 0.95], [PRZ + 0.95, FZ - 0.8]]) {
    const cz = (z0 + z1) / 2, d = z1 - z0;
    k.add(rbox(0.5, 0.42, d, 0.03), stone, LX + 0.25, 0.21, cz); k.add(rbox(0.6, 0.07, d + 0.06, 0.025), cap, LX + 0.3, 0.455, cz);
    B.col(LX + 0.27, cz, 0.3, d / 2, 0.49, { noStand: true });
  }
  for (const [z, c] of [[-1.4, '#7a4a2a'], [-0.7, '#3a4a6a'], [4.1, '#6a3a3a']]) { k.add(rbox(0.3, 0.26, 0.4, 0.04), MAT.paint(c, 0.7), LX + 0.3, 0.62, z, 0.2); k.add(rbox(0.31, 0.1, 0.3, 0.03), MAT.paint(c, 0.6), LX + 0.31, 0.72, z + 0.06, 0.2); }
  k.at(LX + 0.02, 1.75, -1.0, Math.PI / 2, () => noticeBoard(k, 1.3, 0.85, 28));
  k.add(rbox(0.08, 0.1, 2.4, 0.02), MAT.wood('dark'), LX + 0.06, 1.75, 5.2);
  for (let i = 0; i < 4; i++) { k.add(cyl(0.02, 0.02, 0.16, 6), iron, LX + 0.14, 1.75, 4.3 + i * 0.6, 0, { rz: Math.PI / 2 }); k.add(new THREE.ConeGeometry(0.17, 0.48, 8), MAT.flat(['#3a4a9a', '#7a3a8a', '#2a6a6a', '#7a3a8a'][i], 0.8), LX + 0.24, 1.9, 4.3 + i * 0.6, 0, { rz: -0.2 }); }
  // ---- the hall's floor: the star inlaid before the dais, a runner from the way in to the stair, a stone basin by the way
  //      in (the pupils wash the sand off), two benches along the east side, lamps
  k.add(plane(2.6, 2.6), MAT.map(K.starTex(), 0.8, { transparent: true }), -3.6, 0.015, 1.8, 0, { rx: -Math.PI / 2 });
  k.at(2.6, 0, 4.0, 0, () => rug(k, 1.5, 7.2, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 3));
  k.add(lathe([[0.001, 0], [0.32, 0], [0.24, 0.5], [0.42, 0.8], [0.46, 0.9], [0.36, 0.92], [0.001, 0.78]], 12), cap, -1.6, 0, 6.4);
  k.add(new THREE.CircleGeometry(0.34, 16), MAT.flat('#4a9ab0', 0.2), -1.6, 0.86, 6.4, 0, { rx: -Math.PI / 2 });
  B.ccol(-1.6, 6.4, 0.46, 0.92, { noStand: true });
  for (const z of [2.2, 5.4]) B.put(RX - 0.45, z, -Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  k.at(RX - 0.5, 0, 3.8, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.1, potColor: '#4a6a6a' })); B.ccol(RX - 0.5, 3.8, 0.3, 1.0, { noStand: true });
  k.at(LX + 0.6, 0, FZ - 0.5, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.3, potColor: '#2f5a6a' })); B.ccol(LX + 0.6, FZ - 0.5, 0.35, 1.0, { noStand: true });
  for (const [x, z, y] of [[-3.0, 2.4, 5.0], [4.2, 3.6, 5.0], [-5.6, -5.6, 5.6], [5.0, -5.0, 5.4]]) { k.add(sphere(0.24, 14, 10), MAT.glow('#ffe8c0', '#ffb860', 1.4), x, y, z); k.add(cyl(0.015, 0.015, H - y - 0.2, 4), iron, x, (H + y) / 2, z); }
  // S28's pillars in its south and east walls: low capped stubs where those walls are cut, a lamp on the way in's two
  stub(B, LX - t / 2, FZ + t / 2, 0.9, 0.9, 1.1, stone, cap);
  stub(B, RX + t / 2, FZ + t / 2, 0.9, 0.9, 1.1, stone, cap);
  stub(B, RX + t / 2, -0.3, 0.9, 0.9, 1.1, stone, cap);

  // ---- the way in (S28's passage south, plan x 10.2–12.9, z 16.4–20.8): a paved passage between two low walls, out to the
  //      face's chin door at its end
  { const z0 = FZ, z1 = PO.z1, zc = (z0 + z1) / 2, L = z1 - z0, wt = 0.8;
    k.add(new THREE.BoxGeometry(POW, 0.1, L), flags, POX, -0.05, zc);
    const s0 = FZ + t, s1 = z1 + 0.4;   // (the slab under it, on from the hall's)
    k.add(new THREE.BoxGeometry(POW + 2 * wt, 0.7, s1 - s0), rough, POX, -0.45, (s0 + s1) / 2);
    k.add(rbox(POW + 2 * wt + 0.04, 0.08, 0.1, 0.03), cap, POX, -0.08, s1);
    for (const s of [-1, 1]) k.add(rbox(0.1, 0.08, s1 - s0, 0.03), cap, POX + s * (POW / 2 + wt), -0.08, (s0 + s1) / 2);
    B.col(POX, zc, POW / 2, L / 2, 0, { seeThrough: true, bottom: -1 });
    R.bounds.push({ x0: B.cx + PO.x0, x1: B.cx + PO.x1, z0: B.cz + z0, z1: B.cz + z1 });
    for (const s of [-1, 1]) {
      // (the east wall, between the camera and the passage, as low as the hall's rims: it never hides him)
      const x = POX + s * (POW / 2 - 0.01 + wt / 2), h = s > 0 ? 0.5 : 1.1;   // (its inner face 1 cm over the floor's edge, past the rim's cut end)
      k.add(rbox(wt, h, L, 0.03), stone, x, h / 2, zc); k.add(rbox(wt + 0.1, 0.12, L + 0.06, 0.04), cap, x, h + 0.04, zc);
      k.add(rbox(wt + 0.04, 0.16, L, 0.02), dark, x, 0.08, zc);
      B.col(x, zc, wt / 2, L / 2, h + 0.1, { noStand: true }); fence(B, x, zc, wt / 2, L / 2, h + 0.1);
      // the chin door's posts at its end, a lamp on each
      const ph = s > 0 ? 0.75 : 1.5;
      k.add(rbox(wt + 0.1, ph, 0.7, 0.03), cap, x, ph / 2, z1 - 0.2); B.col(x, z1 - 0.2, wt / 2 + 0.05, 0.35, ph, { noStand: true });
      k.add(cyl(0.05, 0.05, 0.3, 8), iron, x, ph + 0.15, z1 - 0.2); k.add(sphere(0.16, 12, 8), MAT.glow('#ffe8c0', '#ffb860', 1.3), x, ph + 0.42, z1 - 0.2);
    }
    k.add(rbox(POW + 0.06, 0.04, 0.5, 0.01), cap, POX, 0.012, z1 - 0.25);   // (the threshold)
    fence(B, POX, z1 + 0.2, POW / 2 + 0.1, 0.2, -1);
    k.at(POX, 0, zc - 0.4, 0, () => rug(k, 1.4, 2.6, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 5));
  }
  B.light('#ffe0b0', 6, 20, 0, 5.2, 2.0); B.light('#ffe0b0', 3.5, 13, 5.0, 4.4, -5.2); B.light('#9ff0f0', 2.5, 12, -5.6, 4.6, -5.4); B.light('#ffd8a0', 2, 7, POX, 2.4, 10.4); B.light('#ffe0b0', 3, 12, -5.8, 4.2, 3.0);
  // ways through
  R.exits.push({ x: B.cx + POX, z: B.cz + PO.z1 - 0.35, r: 0.9, to: 'school-out' });
  R.exits.push({ x: B.cx + DOORX, z: B.cz + BZ + 0.3, r: 0.8, room: 'school' });
  R.exits.push({ x: B.cx + LX + 0.3, z: B.cz + PRZ, r: 0.8, room: 'schoolpractice' });
  R.spawn = { x: B.cx + POX, z: B.cz + PO.z1 - 1.5, a: Math.PI };
  R.entries = { school: { x: B.cx + DOORX, z: B.cz + BZ + 1.5, a: 0 }, schoolpractice: { x: B.cx + LX + 1.5, z: B.cz + PRZ, a: Math.PI / 2 } };
  return B.finish();
}
// LBA2's blowgun, retired: a long tube on brackets in a glazed case on a cabinet, three darts and a brass plate
function blowgunCase(k, iron) {
  const wood = MAT.wood('dark'), br = MAT.brass();
  k.add(rbox(1.5, 0.85, 0.55, 0.03), wood, 0, 0.425, 0);
  for (const sx of [-1, 1]) k.add(rbox(0.6, 0.6, 0.02, 0.01), MAT.wood('honey'), sx * 0.37, 0.44, 0.28);
  k.add(rbox(1.56, 0.05, 0.6, 0.02), br, 0, 0.875, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.03, 0.52, 0.03, 0.008), br, sx * 0.72, 1.16, sz * 0.25);
  k.add(rbox(1.5, 0.04, 0.56, 0.01), wood, 0, 1.43, 0);
  for (const sx of [-1, 1]) k.add(rbox(0.04, 0.12, 0.04, 0.01), br, sx * 0.42, 0.96, 0);
  k.add(cyl(0.028, 0.034, 1.25, 10), MAT.wood('honey'), 0, 1.04, 0, 0, { rz: Math.PI / 2 });
  for (const x of [-0.56, -0.1, 0.38]) k.add(cyl(0.038, 0.038, 0.04, 10), br, x, 1.04, 0, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 3; i++) { k.add(cyl(0.006, 0.006, 0.26, 5), iron, -0.2 + i * 0.16, 0.91, 0.14, 0.3, { rz: Math.PI / 2 }); k.add(sphere(0.02, 6, 4), MAT.flat('#c8302a', 0.8), -0.07 + i * 0.16, 0.91, 0.14 + 0.04); }
  k.add(plane(1.46, 0.5), MAT.glass('#dff4f0', 0.16), 0, 1.16, 0.26); k.add(plane(1.46, 0.5), MAT.glass('#dff4f0', 0.16), 0, 1.16, -0.26, Math.PI);
  for (const sx of [-1, 1]) k.add(plane(0.5, 0.5), MAT.glass('#dff4f0', 0.16), sx * 0.74, 1.16, 0, sx * Math.PI / 2);
  k.add(rbox(0.3, 0.08, 0.02, 0.01), br, 0, 0.7, 0.285);
  return { hw: 0.78, hd: 0.3, top: 1.45 };
}
// the rector's lectern: a stone post, a sloped board, an open register
function lectern(k, stone) {
  k.add(cyl(0.22, 0.28, 0.08, 10), stone, 0, 0.04, 0);
  k.add(cyl(0.12, 0.15, 0.95, 10), stone, 0, 0.55, 0);
  k.add(rbox(0.7, 0.05, 0.5, 0.02), MAT.wood('dark'), 0, 1.1, 0, 0, { rx: -0.3 });
  k.add(rbox(0.56, 0.03, 0.38, 0.01), MAT.paint('#f2ead6', 0.8), 0, 1.14, 0.0, 0, { rx: -0.3 });
  k.add(rbox(0.015, 0.035, 0.38, 0.004), MAT.paint('#7a2a22', 0.6), 0, 1.15, 0.0, 0, { rx: -0.3 });
  return { r: 0.32, top: 1.2 };
}

// ================================================================ Chez Luc (S3), Citadel's tavern
// plan → ours: x = plan x − 9.15, z = plan z − 13.4 (the box 0.45…17.85 × 0.35…26.45). tavern.js's own pieces handed over
// (`K`: the stone, the stool, the jukebox, the sofa, the crenels). TAVERN161 is the layout in the room's frame: roomlife.js
// places Luc and the regulars from it (tavern.js TAVERN_PLAN is this plan with the rooms), wave4world.js the postcard
export const TAVERN161 = (() => {
  const W = 17.4, D = 26.1, LX = -W / 2, BZ = -D / 2, GZ1 = -4.7, SZ1 = -2.3, SX0 = 2.45, LX1 = -4.75;   // (the gallery's face at plan z 8.7, the stair's foot at plan x 11.6, its top at 4.4)
  const BARX = LX + 1.9, BZ0 = 2.2, BZ1 = 10.6;                     // (the bar along the west wall, plan z 15.6–24)
  return { F: 1, S: 1, W, D, H: 7.0, GH: 3.2, LX, BZ, GZ1, SZ1, SX0, LX1, BARX, BZ0, BZ1, DOORX: 2.0, AX: 4.65,
    tap: { x: BARX, z: BZ0 + 0.9 },
    stools: Array.from({ length: Math.floor((BZ1 - BZ0 - 0.5) / 0.9) + 1 }, (_, i) => ({ x: BARX + 0.8, z: BZ0 + 0.5 + i * 0.9 })),
    lone: { x: BARX + 1.6, z: BZ0 - 0.9 },
    luc: { x: LX + 0.9, z: 6.0, a: Math.PI / 2 },                     // (S3's Luc at plan (3.2, 21): behind the bar)
    shelfZ: [BZ0 + 0.3, BZ1 - 0.3],
    juke: { x: W / 2 - 0.5, z: GZ1 + 0.31, a: 0 },                    // (against the gallery's face by the east wall: S3's jukebox zone at plan x 12–14)
    sofa: { x: -1.2, z: SZ1 + 0.42, w: 2.4 },
    // the square tables in front (0 Sanna's, 1 by the front wall, 2 Kip's, 3 the far one: roomlife.js), two more
    tables: [[0.0, 3.4], [4.0, 10.6], [4.8, 3.4], [5.8, 7.4], [0.2, 7.6], [-2.8, 6.0]],
    chairs: [[0, -0.75, 0], [0, 0.75, Math.PI], [-0.85, 0, Math.PI / 2], [0.85, 0, -Math.PI / 2]],
    gallery: [[-5.5, -9.0], [-1.2, -10.6], [2.8, -8.4], [6.2, -10.6]] };
})();
export function buildTavern161(scene, physics, K) {
  const P = TAVERN161, { W, D, H, GH, LX, BZ, GZ1, SZ1, SX0, LX1, BARX, BZ0, BZ1, DOORX, AX } = P, RX = W / 2, FZ = D / 2, t = 0.6;
  const B = new RoomBuilder(scene, physics, 'tavern', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 13.5; R.follow = 0.65; R.music = 'village';
  const stone = K.stone, rough = MAT.rubble('grey'), cap = MAT.stone('grey', 1.4), dark = MAT.stone('slate', 1.5);
  const floor = MAT.tiles('#a7a5a0', '#9a9893', '#3c3c40', false, 6);
  const RED = () => MAT.paint('#b0302c', 0.45), TEAL = () => MAT.paint('#2f6f74', 0.5);
  B.shell({ floor, slab: rough, body: stone, low: stone, rail: MAT.iron(), cap, H, t, dado: 1.0, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: DOORX, w: 1.9 }],
    back: [-4.0, 3.6].map((at) => ({ kind: 'window', at, w: 1.2, h: 1.4, y0: GH + 1.3, curtain: '#b0302c' })),
    left: [-8.6, -0.4, 5.2, 10.2].map((at) => ({ kind: 'window', at, w: 0.9, h: 1.1, y0: 4.6 })) });
  if (K.C72) K.crenels(B, { W, D, H, t, body: stone, cap });
  // (the shell's south wall collider is solid across: split round the door)
  { const c = R.colliders.pop(); physics.remove(c);
    const zc = FZ + t / 2; for (const [a, b] of [[-RX - t, DOORX - 0.95], [DOORX + 0.95, RX + t]]) B.col((a + b) / 2, zc, (b - a) / 2, t / 2, H); }
  // ---- the door in the south wall (S3's start at plan (11.2, 25.8)): stone posts with a lamp, a mat; out to the square
  for (const s of [-1, 1]) { const x = DOORX + s * 1.25; k.add(rbox(0.6, 1.0, t + 0.12, 0.03), stone, x, 0.5, FZ + t / 2); k.add(rbox(0.7, 0.1, t + 0.22, 0.04), cap, x, 1.04, FZ + t / 2); B.col(x, FZ + t / 2, 0.3, t / 2 + 0.06, 1.1, { noStand: true }); k.add(sphere(0.15, 12, 8), MAT.glow('#fff8ee', '#ffe8c0', 1.2), x, 1.26, FZ + t / 2); }
  k.add(rbox(1.9, 0.04, t + 0.1, 0.01), MAT.stone('sand', 1), DOORX, 0.012, FZ + t / 2);
  k.at(DOORX, 0, FZ - 0.7, 0, () => rug(k, 1.6, 1.0, ['#b0302c', '#e8dcc0', '#2f6f74', '#7a2a22', '#f2ead6'], 9));
  R.exits.push({ x: B.cx + DOORX, z: B.cz + FZ - 0.3, r: 0.85, to: 'tavern-out' });
  R.spawn = { x: B.cx + DOORX, z: B.cz + FZ - 1.5, a: Math.PI };

  // ---- the gallery along the back wall (S3's upper floor, plan z 0.9–8.7), its landing on the west (plan x 0.9–4.4,
  //      to z 11.6), the straight stair climbing west against its face (plan x 4.4–11.6): a stone deck on a solid face
  //      with a cap course, a dark plinth and pilasters
  const GX0 = LX - 0.3, GX1 = RX + t - 0.02;   // (2 cm inside the east rim's outer face: in one plane the two flickered)   // (into the west wall, cut at the east rim as the room is)
  deck(B, GX0, BZ - 0.3, GX1, GZ1, GH, { body: stone, cap, pave: floor, plinth: dark });
  deck(B, GX0, GZ1 - 0.1, LX1, SZ1, GH, { body: stone, cap, pave: floor, plinth: dark });
  for (const x of [2.65, 7.45]) { k.add(rbox(0.42, GH - 0.2, 0.12, 0.02), stone, x, (GH - 0.2) / 2, GZ1 + 0.06); k.add(rbox(0.5, 0.16, 0.18, 0.02), dark, x, 0.08, GZ1 + 0.08); }
  // the stair: twelve steps from its foot (plan x 11.6) up to the landing
  { const N = 12, run = (SX0 - LX1) / N, rise = GH / N;
    for (let i = 0; i < N; i++) {
      const top = rise * (i + 1), x = SX0 - (i + 0.5) * run;
      k.add(rbox(run + 0.02, top - 0.02, SZ1 - GZ1, 0.015), stepMat(stone), x, (top - 0.02) / 2, (GZ1 + SZ1) / 2);
      k.add(rbox(run + 0.04, 0.06, SZ1 - GZ1 + 0.04, 0.01), stepMat(cap), x, top - 0.03, (GZ1 + SZ1) / 2);
      B.col(x, (GZ1 + SZ1) / 2, run / 2 + 0.12, (SZ1 - GZ1) / 2, top, { stair: true });
    }
    k.add(rbox(SX0 - LX1, 0.14, 0.05, 0.01), dark, (SX0 + LX1) / 2, 0.07, SZ1 + 0.02); }
  // teal iron railings: the stair's open side and the landing's, the gallery's edge over the stair and on east
  // (the stair's: a sloped teal handrail on a post at every other step; the landing's: a railing along its edge)
  { const N = 12, run = (SX0 - LX1) / N, rise = GH / N, L = Math.hypot(SX0 - LX1, GH), rz = -Math.atan2(GH, SX0 - LX1), z = SZ1 - 0.06;
    for (let i = 1; i < N; i += 2) k.add(cyl(0.025, 0.025, 0.95, 6), TEAL(), SX0 - (i + 0.5) * run, rise * (i + 1) + 0.475, z);
    k.add(rbox(L, 0.06, 0.07, 0.02), TEAL(), (SX0 + LX1) / 2, GH / 2 + 0.98, z, 0, { rz }); }
  k.at(0, GH, 0, 0, () => railing(k, [[LX1, SZ1 - 0.06], [GX0 + 0.3, SZ1 - 0.06]], { h: 0.95, mat: TEAL(), step: 0.5 }));
  k.at(0, GH, 0, 0, () => railing(k, [[LX1 + 0.1, GZ1 - 0.05], [RX - 0.05, GZ1 - 0.05]], { h: 0.95, mat: TEAL(), step: 0.45 }));
  B.col((SX0 + LX) / 2, SZ1, (SX0 - LX) / 2, 0.06, GH + 1.0, { seeThrough: true, noStand: true });
  B.col((LX1 + RX) / 2, GZ1 - 0.05, (RX - LX1) / 2, 0.06, GH + 1.0, { bottom: GH - 0.1, seeThrough: true, noStand: true });
  for (const [x, y, z] of [[SX0, 0, SZ1], [LX + 0.1, GH, SZ1], [RX - 0.05, GH, GZ1 - 0.05], [LX1 + 0.1, GH, GZ1 - 0.05]]) {
    k.add(cyl(0.05, 0.06, 1.1, 8), TEAL(), x, y + 0.55, z);
    k.add(sphere(0.17, 14, 10), MAT.glow('#fff8ee', '#ffe8c0', 1.2), x, y + 1.22, z);
  }
  // up there: round tables with red stools (S3's blocks on the upper floor), benches under the windows, the hero's poster
  // on the back wall (S3's twinsen_poster, plan x 8.7–10.3), plants in its corners and by the east windows
  for (const [x, z] of P.gallery) {
    B.put(x, z, 0, (kk) => table(kk, { w: 0.85, h: 0.95, round: true, pal: 'pale' }), { y: GH });
    for (let s = 0; s < 3; s++) { const a = s * 2.1 + 0.4; B.put(x + Math.sin(a) * 0.68, z + Math.cos(a) * 0.68, 0, (kk) => K.stool(kk, 0.62), { y: GH }); }
    k.at(x, 0, z, 0, () => hangingLamp(k, GH + 2.0, H, { shade: '#b0302c' }));
    k.add(cyl(0.045, 0.04, 0.11, 10), MAT.paint('#e8e4d8', 0.6), x + 0.15, GH + 1.005, z - 0.1);
  }
  for (const x of [-4.0, 3.6]) B.put(x, BZ + 0.3, 0, (kk) => sofaBench(kk, RED()), { y: GH });
  k.add(rbox(1.0, 1.36, 0.05, 0.02), MAT.wood('dark'), 0.45, GH + 1.9, BZ + 0.03);
  k.add(plane(0.88, 1.24), MAT.map(heroPoster(), 0.85), 0.45, GH + 1.9, BZ + 0.065);
  for (const [x, z] of [[LX + 0.45, BZ + 0.45], [RX - 0.5, BZ + 0.45], [LX + 0.45, SZ1 - 0.5]]) { k.at(x, GH, z, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.1, potColor: '#3a3a40' })); B.ccol(x, z, 0.3, GH + 1.0, { noStand: true }); }

  // ---- the arched door in the gallery's face down to the cellar (S3's CellarDoor at plan (13.8, 8.3): tavcellar.js)
  k.add(rbox(1.2, 1.7, 0.08, 0.02), MAT.wood('dark'), AX, 0.85, GZ1 + 0.04);
  k.add(cyl(0.6, 0.6, 0.06, 16), MAT.wood('dark'), AX, 1.7, GZ1 + 0.04, 0, { rx: Math.PI / 2 });
  k.add(rbox(1.5, 0.16, 0.14, 0.02), cap, AX, 2.38, GZ1 + 0.07);
  for (const sx of [-1, 1]) k.add(rbox(0.16, 2.3, 0.14, 0.02), cap, AX + sx * 0.68, 1.15, GZ1 + 0.07);
  k.add(cyl(0.04, 0.04, 0.03, 8), MAT.iron(), AX + 0.35, 1.0, GZ1 + 0.1, 0, { rx: Math.PI / 2 });
  R.exits.push({ x: B.cx + AX, z: B.cz + GZ1 + 0.45, r: 0.6, room: 'tavcellar' });
  R.entries = { tavcellar: { x: B.cx + AX, z: B.cz + GZ1 + 1.3, a: 0 } };
  // the jukebox against the face in the corner by the east wall (story/jukebox.js: E at its front picks a tune), the
  // ferry's timetable by the stair's foot, the sacks on the door's other side
  const J = P.juke;
  B.put(J.x, J.z, J.a, (kk) => K.jukebox(kk));
  const juke = B.light('#ffb060', 1.6, 3, J.x + Math.sin(J.a) * 0.6, 1.0, J.z + Math.cos(J.a) * 0.6);
  R.jukebox = { ...B.world(J.x, J.z), a: J.a, hd: 0.3, front: B.world(J.x + Math.sin(J.a) * 0.85, J.z + Math.cos(J.a) * 0.85) };
  R.updaters.push((dt, tt) => { if (juke) juke.intensity = 1.4 + Math.sin(tt * 6) * 0.25; });
  k.at(6.3, 1.55, GZ1 + 0.13, 0, () => noticeBoard(k, 0.9, 0.6, 7));
  B.put(AX - 1.3, GZ1 + 0.44, 0, (kk) => sackPile(kk, { seed: 4 }));
  // the red sofa against the stair's side
  B.put(P.sofa.x, P.sofa.z, 0, (kk) => K.sofa(kk, P.sofa.w));

  // ---- the bar along the west wall (S3's counter, plan x 3.5–4.4, z 15.6–24): turning into the room at its back end;
  //      the tap barrel and bottles on it, red stools along it, the bottle shelf on the wall behind, Luc's old drinks
  //      dispenser at its front end (S3's vending machines), the bar's name board
  k.at(BARX, 0, (BZ0 + BZ1) / 2, Math.PI / 2, () => counter(k, { w: BZ1 - BZ0, d: 0.7, h: 1.086, pal: 'grey', top: MAT.steel() }));
  B.col(BARX, (BZ0 + BZ1) / 2, 0.36, (BZ1 - BZ0) / 2, 1.1, { noStand: true });
  k.at(BARX + 0.65, 0, BZ0 - 0.1, 0, () => counter(k, { w: 1.6, d: 0.7, h: 1.08, pal: 'grey', top: MAT.steel() }));
  B.col(BARX + 0.65, BZ0 - 0.1, 0.8, 0.36, 1.1, { noStand: true });
  k.at(P.tap.x, 1.08, P.tap.z, 0, () => { barrel(k, { r: 0.26, h: 0.62, pal: 'dark' }); k.add(cyl(0.02, 0.02, 0.2, 6), MAT.brass(), 0.27, 0.35, 0, 0, { rz: Math.PI / 2 }); });
  for (const [z, c, kind] of [[1.6, '#2f8a7a', 'bottle'], [2.0, '#7a3a2a', 'bottle'], [2.6, '#2f6f74', 'bottle'], [3.3, '#c8a050', 'jar'], [4.4, '#2f8a7a', 'bottle'], [5.3, '#7a3a2a', 'bottle'], [6.4, '#c8a050', 'jar'], [7.6, '#2f6f74', 'bottle']]) jar(k, BARX - 0.05, 1.1, BZ0 + z, kind, c, 1.1);
  for (const [z, dz] of [[4.0, 0], [5.8, 0.2], [7.2, -0.1]]) { k.add(cyl(0.045, 0.04, 0.11, 10), MAT.paint('#e8e4d8', 0.6), BARX + 0.12, 1.14, BZ0 + z + dz); plate(k, BARX + 0.1, 1.09, BZ0 + z + 0.3, 0, '#f2ead6', 0.09, false); }
  for (const s of P.stools) B.put(s.x, s.z, 0, (kk) => K.stool(kk));
  B.put(P.lone.x, P.lone.z, 0, (kk) => K.stool(kk));
  const shL = P.shelfZ[1] - P.shelfZ[0], shZ = (P.shelfZ[0] + P.shelfZ[1]) / 2;
  for (const y of [1.6, 2.15, 2.7]) k.add(rbox(0.3, 0.05, shL, 0.01), MAT.wood('dark'), LX + 0.17, y, shZ);
  for (let i = 0; i < 16; i++) jar(k, LX + 0.17, 1.63, P.shelfZ[0] + 0.15 + i * ((shL - 0.3) / 15), i % 3 === 1 ? 'urn' : 'bottle', ['#2f8a9a', '#c84a7a', '#e8b84a', '#3a72c4', '#2f8a7a', '#7a3a2a', '#8a5ac0'][i % 7], i % 3 === 1 ? 0.8 : 1.0);
  for (let i = 0; i < 15; i++) jar(k, LX + 0.17, 2.18, P.shelfZ[0] + 0.25 + i * ((shL - 0.5) / 14), 'bottle', ['#2f6f74', '#c8a050', '#7a3a2a'][i % 3], 0.95);
  for (let i = 0; i < 12; i++) jar(k, LX + 0.17, 2.73, P.shelfZ[0] + 0.3 + i * ((shL - 0.6) / 11), i % 2 ? 'urn' : 'crock', ['#2f8a9a', '#e8b84a', '#c84a7a', '#3a72c4'][i % 4], 0.8);
  k.add(plane(2.2, 0.6), MAT.paper('#f2e6c8', '#b0302c', 'leaf'), LX + 0.03, 3.3, shZ, Math.PI / 2);
  B.put(BARX + 0.05, BZ1 + 0.75, 0, (kk) => dispenser(kk));
  R.npcSpots = { luc: { x: B.cx + P.luc.x, z: B.cz + P.luc.z, a: P.luc.a } };

  // ---- the floor: square tables with red chairs and a lamp over each, cups and plates; two barrels as standing tables
  //      by the east wall, the harbour's barrels and a crate of bottles, a coat stand by the door, plants
  P.tables.forEach(([x, z], i) => {
    B.put(x, z, 0, (kk) => table(kk, { w: 1.2, d: 0.9, h: 0.8, pal: 'pale' }));
    for (const [dx, dz, a] of P.chairs) B.put(x + dx, z + dz, a, (kk) => chair(kk, { pal: 'pale', cushion: '#b0302c' }));
    k.at(x, 0, z, 0, () => hangingLamp(k, 1.95, H, { shade: '#b0302c' }));
    plate(k, x - 0.25, 0.8, z + 0.15, 0, '#f2ead6', 0.11, false);
    for (const [dx, dz] of [[0.2, -0.15], [-0.05, 0.2 * (i % 2 ? 1 : -1)]]) k.add(cyl(0.045, 0.04, 0.11, 10), MAT.paint('#e8e4d8', 0.6), x + dx, 0.855, z + dz);
  });
  for (const [x, z] of [[7.6, 10.8], [7.6, 1.6]]) {
    B.put(x, z, 0, (kk) => { barrel(kk, { r: 0.36, h: 0.95, pal: 'dark' }); kk.add(cyl(0.48, 0.48, 0.05, 16), MAT.wood('pale'), 0, 0.97, 0); return { r: 0.48, top: 1.0 }; });
    for (const a of [-0.6, 2.4]) B.put(x + Math.sin(a) * 0.8, z + Math.cos(a) * 0.8, 0, (kk) => K.stool(kk));
    k.add(cyl(0.045, 0.04, 0.11, 10), MAT.paint('#e8e4d8', 0.6), x + 0.15, 1.05, z);
  }
  for (const z of [5.6, 6.3]) B.put(RX - 0.55, z, 0, (kk) => barrel(kk, { r: 0.3, h: 0.75, pal: 'dark' }));
  B.put(RX - 0.6, 4.8, 0.2, (kk) => { const f = crate(kk, 0.6, { pal: 'honey' }); for (let i = 0; i < 4; i++) jar(kk, -0.15 + (i % 2) * 0.3, 0.6, -0.12 + Math.floor(i / 2) * 0.24, 'bottle', ['#2f8a7a', '#7a3a2a'][i % 2], 0.9); return f; });
  B.put(DOORX - 1.9, FZ - 0.45, 0, (kk) => { coatStand(kk); return { r: 0.25, top: 1.8 }; });
  for (const [x, z] of [[LX + 0.5, FZ - 0.5], [RX - 0.6, FZ - 0.6], [RX - 0.5, SZ1 + 0.9], [LX + 0.5, -1.9]]) { k.at(x, 0, z, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.2, potColor: '#3a3a40' })); B.ccol(x, z, 0.3, 1.0, { noStand: true }); }
  // the west wall between the landing and the bar: a heat radiator (the Project's) under a striped cloth, a picture
  k.add(rbox(0.14, 0.6, 1.6, 0.03), MAT.copper(), LX + 0.12, 0.45, -0.4);
  for (let i = 0; i < 8; i++) k.add(rbox(0.16, 0.55, 0.05, 0.01), MAT.copper(), LX + 0.13, 0.45, -1.1 + i * 0.2);
  k.at(LX + 0.04, 2.1, -0.4, Math.PI / 2, () => hanging(k, { w: 1.4, h: 1.0 }));
  k.add(plane(0.9, 1.2), MAT.paper('#e8d6a8', '#2f6f74', 'star'), RX - 3.4, GH + 1.9, BZ + 0.03);
  B.light('#ffe2b8', 7, 20, -1.5, 5.6, 6.0); B.light('#ffe2b8', 6, 18, 4.5, 5.6, 2.0); B.light('#fff0d8', 4, 14, 0.0, GH + 2.6, -9.0); B.light('#ffd8a0', 3, 9, BARX + 0.6, 2.8, 6.0); B.light('#ffe2b8', 3.5, 12, 4.0, 4.6, 10.6);
  return { tavern: B.finish() };
}
// a padded red bench against a wall
function sofaBench(k, red) {
  k.add(rbox(1.8, 0.3, 0.5, 0.06), red, 0, 0.28, 0.02);
  k.add(rbox(1.8, 0.5, 0.16, 0.07), red, 0, 0.62, -0.17);
  for (const s of [-1, 1]) k.add(rbox(0.1, 0.4, 0.5, 0.03), MAT.wood('dark'), s * 0.92, 0.2, 0.02);
  return { hw: 0.95, hd: 0.27, top: 0.8 };
}
// Luc's old drinks dispenser (S3's vending machines), twelve years on his bottle cabinet: a tall cabinet with a glazed
// front, bottles behind it, a coin slot nobody feeds
function dispenser(k) {
  k.add(rbox(0.8, 1.75, 0.6, 0.06), MAT.paint('#b0302c', 0.45), 0, 0.875, 0);
  k.add(rbox(0.84, 0.1, 0.64, 0.04), MAT.paint('#2f6f74', 0.5), 0, 1.78, 0);
  k.add(plane(0.6, 0.9), MAT.flat('#2a2a30', 0.3), 0, 1.15, 0.302);
  for (const y of [0.85, 1.2, 1.5]) for (let i = 0; i < 4; i++) jar(k, -0.21 + i * 0.14, y, 0.22, 'bottle', ['#2f8a7a', '#c8a050', '#7a3a2a', '#3a72c4'][i], 0.7);
  k.add(plane(0.6, 0.9), MAT.glass('#e4f0f4', 0.2), 0, 1.15, 0.31);
  k.add(rbox(0.12, 0.06, 0.03, 0.01), MAT.steel(), 0.25, 0.55, 0.31);
  k.add(rbox(0.4, 0.12, 0.05, 0.02), MAT.steel(), 0, 0.3, 0.31);
  return { hw: 0.42, hd: 0.32, top: 1.85 };
}
// the hero's poster from LBA2's day, twelve years faded (ours: a ponytailed figure in blue under a star)
const heroPoster = () => canvasTex(176, 248, (x, w, h) => {
  x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h);
  x.fillStyle = '#c8a050'; x.fillRect(8, 8, w - 16, 6); x.fillRect(8, h - 14, w - 16, 6);
  x.fillStyle = '#f0c060'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; x.lineTo(w / 2 + Math.cos(a) * r, 44 + Math.sin(a) * r); } x.closePath(); x.fill();
  x.fillStyle = '#3a6ab0'; x.beginPath(); x.moveTo(w / 2 - 26, 210); x.lineTo(w / 2 - 16, 120); x.lineTo(w / 2 + 16, 120); x.lineTo(w / 2 + 26, 210); x.closePath(); x.fill();
  x.fillStyle = '#e8c49a'; x.beginPath(); x.arc(w / 2, 102, 16, 0, 7); x.fill();
  x.strokeStyle = '#8a5a2a'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2 + 6, 90); x.quadraticCurveTo(w / 2 + 30, 84, w / 2 + 24, 112); x.stroke();
  x.fillStyle = 'rgba(240,232,214,0.4)'; x.fillRect(0, 0, w, h);
});
