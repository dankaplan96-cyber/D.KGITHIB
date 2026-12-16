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
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (schoolrooms.js, tavern.js, wizards.js)
//
// CONTRACT
//   buildFoyer161(scene, physics, K) → R   (schoolrooms.js buildSchoolFoyer; K: { at, stone, boardTex, starTex })
//     exits: 'school-out' (the passage's end), room 'school' (the back wall's door), room 'schoolpractice' (the west wall)
//     R.entries { school, schoolpractice }, R.dp1Board (story/desertpolish1.js reads it)
//   R161E: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { stepMat } from '../engine/textures.js';
import { MAT, rbox, plane, cyl, sphere, lathe, torus, canvasTex, bench, candle, rug, railing, pottedPlant, noticeBoard, jar } from './props.js';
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
  deck(B, NX0, BZ - 0.3, RX + t, NZ1, PH, { body: stone, cap, pave, plinth: dark });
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
