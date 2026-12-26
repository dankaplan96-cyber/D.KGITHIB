// CAMPAIGN-2 (the user's treatment of 11.11.2026, section 2 "Citadel — the wrong pipe"): the lane's pump room. Ours
// (the sequel's; LBA2 has no such room): a small stone pump house on the lane by Twinsen's home, where the project's
// copper pipe goes into the ground beside Bram's old hand pump (townlife.js), and the room under it.
//
// Above: a door, a sign (TOWN WATER · PUMP ROOM), the pipe's riser by the door (it knocks: story/hometap.js).
// Below: the fitters' workshop by the stairs (a bench with a vice, the tool board, a lamp, a stool, their lunch) under
// the town main's wall diagram (two pipes: the upper to the SQUARE, the lower to the HOUSES); three pipes come out of
// the back wall (the third is copper, new, not on the diagram: it shivers three beats and rests) and run behind a brick
// pier to the bypass: a cock on each old pipe, the booster pump the project set on the copper one (its maker's plate:
// IRSA'S PUMP WORKS · MILL LANE · ZEELICH · No. 14) and the pump's gauge with its paper strip.
//
// CONTRACT (story/pumpline.js)
//   PUMPROOM_AT, buildPumpRoom(scene, physics) → room 'pumproom' (regions.js)
//   R.pump {diagram, feel: {upper, lower, copper}, pier, alcoveX, cocks: {upper, lower} each {x, z, a, clip, front, tag, set(open, snap),
//           look() (P39: the hub and the wheel's edge, for the camera's sight of it)}, after(t, fn) (a room timer), shaking(which),
//           plate, gauge, strip (mesh), setState({bypass, wrong, strip}), shake(which, t), kick(), copper (the shaking run)}
//           points are world {x, z}; a thing he handles is a touch point (story/reach.js: where the hand goes, the way he
//           faces, the clip for its height, `front`: where he stands for the hand to meet it)
//   buildPumpKiosk(game) → W.pumpKiosk {x, z, door {x, z}, out {x, z, a}, pipe {x, y, z}, grp (the riser: it rattles)}
//   pumpDoors(W, flags) / pumpExit(to, W): the door leads down once the project's worker has unlocked it (chapter 2 with
//   the water back and Zoé's dry tap heard — pumpWaits(flags), PUMPROOM-277 —, and every later chapter); 'pump-out'
//   leads back up before it
import * as THREE from 'three';
import { W1812, stillWater, stillRect } from './oldwater.js';   // (WATER-1812: the sump's water; ?water1812=old)
import { RoomBuilder } from './interiors.js';
import { DOORSCIT2412, cutStone, doorCase } from './doorscit2412.js';
import { wears } from './roomkinds2312.js';   // (TEXROUND-2312)
import * as P from './props.js';
import { Kit, MAT, rbox, plane, cyl, torus, sphere, canvasTex } from './props.js';
import { mergeStatic } from '../engine/merge.js';
import { touch } from './story/reach.js';
import { PUMPFILL613C } from './px613c.js';
import { CRITIC } from './critic2412.js';
import { occOf } from '../engine/occlude.js';

export const PUMPROOM_AT = { x: 9700, z: 600 };
// PUMPROOM-277: the room lit by its lamps (below, by the caged lamp over the bypass); `?pump277=old` the light as it was
export const PUMP277 = !(typeof location !== 'undefined' && /[?&]pump277=old\b/.test(location.search));
const KIOSK = { x: -48.9, z: 65.6, w: 2.3, d: 2.1, h: 2.25 };   // on the grass west of the lane, its door toward the lane (east)

const signTex = (lines, { bg = '#e8dcc0', ink = '#2a1a10', w = 512, h = 128, size = 40 } = {}) => canvasTex(w, h, (x, W, H) => {
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 5; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = ink; x.textAlign = 'center'; x.font = `bold ${size}px sans-serif`;
  lines.forEach((l, i) => x.fillText(l, W / 2, H / 2 + size * 0.36 + (i - (lines.length - 1) / 2) * size * 1.1));
});
// the town main as the water office drew it: one pipe in, two out (no third)
const diagramTex = () => canvasTex(512, 320, (x, W, H) => {
  x.fillStyle = '#e4d8b8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#3a2a1a'; x.lineWidth = 5; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#2a1a10'; x.font = 'bold 30px serif'; x.textAlign = 'left'; x.fillText('TOWN MAIN · LANE JUNCTION', 26, 44);
  const line = (pts, col) => { x.strokeStyle = col; x.lineWidth = 14; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.stroke(); };
  line([[40, 190], [170, 190]], '#5a6068');
  line([[170, 190], [170, 110], [470, 110]], '#5a6068');
  line([[170, 190], [170, 250], [470, 250]], '#5a6068');
  x.fillStyle = '#8a2a1a'; for (const [a, b] of [[230, 110], [230, 250]]) { x.beginPath(); x.arc(a, b, 15, 0, 7); x.fill(); }
  x.fillStyle = '#2a1a10'; x.font = 'bold 26px sans-serif';
  x.fillText('FROM THE WELL', 30, 160); x.fillText('UPPER  →  SQUARE', 250, 90); x.fillText('LOWER  →  HOUSES', 250, 300);
});
const plateTex = () => signTex(["IRSA'S PUMP WORKS", 'MILL LANE · ZEELICH · No. 14'], { bg: '#c9a040', ink: '#2a1a08', w: 512, h: 160, size: 34 });
const stripTex = () => canvasTex(256, 64, (x, W, H) => {
  x.fillStyle = '#f2ecd8'; x.fillRect(0, 0, W, H); x.strokeStyle = '#8a2a1a'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 40);
  for (let i = 0; i < 4; i++) { const b = 8 + i * 62; for (let k = 0; k < 3; k++) { x.lineTo(b + k * 12, 40); x.lineTo(b + k * 12 + 4, 12); x.lineTo(b + k * 12 + 8, 40); } x.lineTo(b + 62, 40); }
  x.stroke();
});
const dialTex = () => canvasTex(128, 128, (x, W, H) => {
  x.fillStyle = '#f2ecdc'; x.beginPath(); x.arc(W / 2, H / 2, 60, 0, 7); x.fill(); x.strokeStyle = '#2a2a2a'; x.lineWidth = 3;
  for (let v = 0; v <= 6; v++) { const a = Math.PI * (1.15 + v * 0.117); x.beginPath(); x.moveTo(W / 2 + Math.cos(a) * 44, H / 2 + Math.sin(a) * 44); x.lineTo(W / 2 + Math.cos(a) * 56, H / 2 + Math.sin(a) * 56); x.stroke(); }
});

// ------------------------------------------------------------------ the pump house on the lane (Citadel)
export function buildPumpKiosk(game) {
  const W = game.world, PH = game.physics;
  if (W.pumpKiosk) return W.pumpKiosk;
  const { x, z, w, d, h } = KIOSK, gy = PH.groundAt(x, z);
  const grp = new THREE.Group(); grp.position.set(x, gy, z); W.root.add(grp);
  const add = (geo, m, px, py, pz, ry = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.y = ry; o.castShadow = o.receiveShadow = true; grp.add(o); return o; };
  const stone = MAT.stone('sand', 1.4), slate = MAT.stone('slate', 1.2), wood = MAT.wood('dark');
  add(rbox(w, h, d, 0.05), stone, 0, h / 2, 0);
  add(rbox(w + 0.5, 0.16, d + 0.5, 0.04), slate, 0, h + 0.08, 0);
  add(rbox(w + 0.14, 0.3, d + 0.14, 0.04), slate, 0, 0.15, 0);
  // the door in the east face, two stone steps, the sign over it
  add(rbox(0.08, 1.85, 1.0, 0.02), wood, w / 2 + 0.02, 0.95, 0);
  add(rbox(0.05, 0.08, 0.5, 0.01), MAT.iron(), w / 2 + 0.07, 1.0, 0.3);
  add(rbox(0.5, 0.14, 1.3, 0.03), slate, w / 2 + 0.3, 0.07, 0);
  // (DOORS-2412: the bare board gets its stone frame; the sign hangs on the lintel)
  if (DOORSCIT2412) { const k = new Kit(grp); k.at(w / 2, 0, 0, Math.PI / 2, () => doorCase(k, cutStone(), { w: 1.0, h: 1.8, d: 0.13, ring: 0.16, arch: false, lintel: 0.4 })); k.flush(); }
  add(plane(1.5, 0.36), MAT.map(signTex(['TOWN WATER · PUMP ROOM'], { size: 34, h: 120 })), w / 2 + (DOORSCIT2412 ? 0.155 : 0.065), 2.0, 0, Math.PI / 2);
  mergeStatic(grp, { recolor: true, retex: true });
  PH.add({ type: 'box', x, z, hw: w / 2, hd: d / 2, rot: 0, top: gy + h + 0.16 });
  // (CRITIC-2412 E4: a talk at the landing was framed from half a metre over the slates, and they filled half the picture:
  //  the camera's own volume over the roof, two metres of it)
  if (CRITIC) occOf(W).add({ kind: 'box', camOnly: true, x, z, hw: w / 2 + 0.7, hd: d / 2 + 0.7, y0: gy + h - 0.1, y1: gy + h + 2.1, name: 'pump house roof' });
  // the copper riser by the door: up out of the ground and into the wall (it rattles: kept apart, one draw)
  const px = x + w / 2 + 0.1, pz = z + d / 2 - 0.25;
  const riser = new THREE.Group(); riser.position.set(px, gy, pz); riser.userData.keep = true; W.root.add(riser);
  const cu = MAT.copper();
  const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.25, 10), cu); r1.position.y = 0.625; riser.add(r1);
  const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 10), cu); r2.position.set(-0.1, 1.25, 0); r2.rotation.z = Math.PI / 2; riser.add(r2);
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 12), MAT.brass()); r3.position.y = 0.5; r3.rotation.x = Math.PI / 2; riser.add(r3);
  mergeStatic(riser, { recolor: false });
  PH.add({ type: 'cyl', x: px, z: pz, r: 0.12, top: gy + 1.3, noStand: true, seeThrough: true });
  W.pumpKiosk = { x, z, y: gy, door: { x: x + w / 2 + 0.35, z }, out: { x: x + w / 2 + 1.5, z, a: Math.PI / 2 }, pipe: { x: px, y: gy, z: pz }, grp: riser, t: null };
  return W.pumpKiosk;
}

// the door: open from the moment the project's worker has unlocked it (chapter 2, the water back), and afterwards
// (PUMPROOM-277, a sequence break: with the water back the door stood open before Zoé had told him the tap was dry, so he
//  could set the bypass right down here with no reason to be there and no knock code — "Two knocks. Water!" from a Zoé
//  who had said nothing yet, and at home she then said the tap was dry with it running. In chapter 2's stretch, the
//  thread on and nothing mended, the worker unlocks it once Zoé has sent him (story/pumpline.js puts him at the door then);
//  `?pump277=old` as before)
export const pumpWaits = (f) => PUMP277 && !!f.ct_v && !f.ct_dry && !f.ct_bypass && (f.chapterKey ? f.chapterKey === 'project' : (f.chapter || 0) === 1);
const pumpOpen = (f) => { const k = f.chapterKey; return !pumpWaits(f) && (k ? k !== 'well' && (k !== 'project' || !!f.c1_water) : (f.chapter || 0) >= 2 || ((f.chapter || 0) === 1 && !!f.c1_water)); };
export function pumpDoors(W, f) { const K = W?.pumpKiosk; return K && pumpOpen(f || {}) ? [{ x: K.door.x, z: K.door.z, r: 0.75, room: 'pumproom' }] : []; }
export function pumpExit(to, W) { const K = W?.pumpKiosk; return to === 'pump-out' && K ? { ...K.out } : null; }

// ------------------------------------------------------------------ the room under it
export function buildPumpRoom(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'pumproom', PUMPROOM_AT.x, PUMPROOM_AT.z);
  const R = B.room, k = B.k;
  const W = 11, D = 8, H = 3.5, BZ = -D / 2, LX = -W / 2;
  R.view = 11.5; R.follow = 0.35; R.music = 'facility';
  B.shell({ floor: wears('pumproom', 'floor', () => MAT.stone('slate', 2.4)), slab: MAT.rubble('slate'), body: MAT.stone('sand', 1.7), low: MAT.stone('slate', 1.2), rail: MAT.wood('dark'), cap: wears('pumproom', 'cap', () => MAT.stone('slate', 1.4)), rimMat: MAT.rubble('slate'),
    W, D, H, t: 0.45, dado: 0.9, rimH: 0.5, left: [{ at: 2.3, w: 1.5, h: 2.5, y0: 0, kind: 'door' }] });
  R.exits.push({ x: B.cx + LX + 0.5, z: B.cz + 2.3, r: 0.75, to: 'pump-out' });
  R.spawn = { x: B.cx + LX + 1.8, z: B.cz + 2.3, a: Math.PI / 2 };
  const wpt = (x, z) => ({ x: B.cx + x, z: B.cz + z });
  const iron = MAT.iron(), brass = MAT.brass(), cu = MAT.copper(), old = MAT.paint('#56606a', 0.6), old2 = MAT.paint('#3f474f', 0.65);

  // ---- the fitters' workshop by the stairs: the bench under the tool board, a stool, their lunch, crates of fittings
  B.put(LX + 0.55, -0.9, Math.PI / 2, (kk) => P.workbench(kk, { w: 2.2 }));
  k.at(LX + 0.06, 1.55, -0.9, Math.PI / 2, () => P.toolBoard(k, 1.8, 0.75));
  P.oilCan(k, LX + 0.5, 0.9, -1.75, 0.6);
  k.add(rbox(0.26, 0.12, 0.18, 0.02), MAT.paint('#b8483b', 0.5), LX + 0.55, 0.96, -0.35, 0.3);            // a lunch tin
  k.add(cyl(0.04, 0.035, 0.09, 10), MAT.paint('#e8e0c8', 0.4), LX + 0.62, 0.945, -0.05);                   // and a mug
  k.at(LX + 1.5, 0, -0.6, 0.4, () => { k.add(cyl(0.2, 0.2, 0.05, 12), MAT.wood('honey'), 0, 0.5, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.02, 0.025, 0.5, 6), MAT.wood('dark'), Math.cos(i * 2.1) * 0.14, 0.25, Math.sin(i * 2.1) * 0.14); });
  B.ccol(LX + 1.5, -0.6, 0.22, 0.52, { noStand: true });
  for (const [x, z, ry] of [[LX + 0.6, 0.95, 0.1], [LX + 0.65, -3.2, 0.3]]) B.put(x, z, ry, (kk) => P.cargoCrate(kk, { color: '#6a5a44', w: 0.7, h: 0.6, d: 0.7 }));
  B.put(LX + 1.5, -3.3, -0.2, (kk) => P.barrel(kk, { pal: 'dark' }));
  // (P37: the lamp as props.js hangingLamp draws it, its shade lit from within and casting no shadow: the room has no roof,
  //  and the shade's shadow from above lay on the floor under it as a dark disc the user took for something there)
  k.at(-3.0, 0, -0.6, 0, () => {
    k.add(cyl(0.008, 0.008, H - 2.35 - 0.3, 4), MAT.iron(), 0, (H + 2.35 + 0.3) / 2, 0);
    k.add(P.lathe([[0.001, 0.26], [0.05, 0.24], [0.23, 0.04], [0.27, -0.01], [0.28, 0.0], [0.24, 0.06], [0.06, 0.25], [0.04, 0.29], [0.001, 0.3]], 18), MAT.glow('#8a5a2a', '#3a2410', 0.6), 0, 2.35, 0);
    k.add(P.lathe([[0.001, 0.3], [0.03, 0.3], [0.03, 0.36], [0.001, 0.36]], 8), MAT.brass(), 0, 2.35, 0);
    k.add(sphere(0.09, 12, 8), MAT.glow('#fff4d8', '#ffd890', 2.4), 0, 2.41, 0);
  });
  // (P37: the spare pipe lengths that lay by the front wall and the floor drain are gone: the user took the loose copper
  //  length and the grey disc for things to pick up or turn. The sump by the copper riser is the room's drain)
  k.add(torus(0.3, 0.04, 6, 16), MAT.paint('#4a3a2a', 0.8), LX + 0.1, 1.5, 0.9, Math.PI / 2);                 // a coil of hose on the wall
  k.add(torus(0.24, 0.04, 6, 16), MAT.paint('#4a3a2a', 0.8), LX + 0.14, 1.5, 0.9, Math.PI / 2);
  // the wall diagram over the pipes' way in
  k.add(rbox(2.16, 1.4, 0.05, 0.02), MAT.wood('dark'), -3.6, 2.05, BZ + 0.03);
  k.add(plane(2.0, 1.25), MAT.map(diagramTex()), -3.6, 2.05, BZ + 0.067);   // (FLICKER-142: 1.2 cm off its board, not 7 mm)

  // ---- three pipes out of the back wall: each a riser, an elbow and a run east along the wall, behind the pier
  const PZ = BZ + 0.42, RUN1 = 5.25;
  const riser = (x, y, m, r) => { k.add(cyl(r, r, y, 10), m, x, y / 2, PZ); k.add(sphere(r * 1.25, 10, 8), m, x, y, PZ); k.add(torus(r * 1.3, 0.02, 6, 12), brass, x, 0.4, PZ, 0, { rx: Math.PI / 2 }); B.ccol(x, PZ, r + 0.04, y, { noStand: true }); };
  const UP = { x: -1.7, y: 2.35, r: 0.11 }, LO = { x: -0.5, y: 1.6, r: 0.11 }, CU = { x: 0.7, y: 1.05, r: 0.085 };   // (the copper one at the height of a hand laid on it; the old ones are felt on their risers at 1.48 m: story/reach.js)
  riser(UP.x, UP.y, old, UP.r); riser(LO.x, LO.y, old2, LO.r);
  // (P39: the two cocks 0.75 m apart as they were (the pier on one side, the copper pipe along the east wall on the other), each with its own place to stand clear of the other's)
  const CKX = { upper: 4.25, lower: 5.0 };
  // (the lower run and the copper one move: Zoé's knocks, the copper's shiver — each its own mesh; P39: and the upper run,
  //  which roars while its cock is open)
  const mk = (geo, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; B.group.add(o); return o; };
  const upperRun = mk(new THREE.CylinderGeometry(UP.r, UP.r, CKX.upper - UP.x, 10), old, (CKX.upper + UP.x) / 2, UP.y, PZ, Math.PI / 2);
  const lowerRun = mk(new THREE.CylinderGeometry(LO.r, LO.r, 5.0 - LO.x, 10), old2, (5.0 + LO.x) / 2, LO.y, PZ, Math.PI / 2);
  const copper = new THREE.Group(); copper.userData.keep = true; B.group.add(copper);
  const cm = (geo, x, y, z, rz = 0, rx = 0) => { const o = new THREE.Mesh(geo, cu); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; copper.add(o); };
  cm(new THREE.CylinderGeometry(CU.r, CU.r, CU.y, 10), CU.x, CU.y / 2, PZ);
  cm(new THREE.SphereGeometry(CU.r * 1.25, 10, 8), CU.x, CU.y, PZ);
  cm(new THREE.CylinderGeometry(CU.r, CU.r, RUN1 - CU.x, 10), (RUN1 + CU.x) / 2, CU.y, PZ, Math.PI / 2);
  for (const x of [1.6, 2.6, 4.3]) cm(new THREE.TorusGeometry(CU.r * 1.35, 0.018, 6, 12), x, CU.y, PZ, 0, 0);
  copper.children.forEach((c) => { if (c.geometry.type === 'TorusGeometry') c.rotation.y = Math.PI / 2; });
  mergeStatic(copper, { recolor: false });
  B.col((RUN1 + CU.x) / 2, PZ, (RUN1 - CU.x) / 2, 0.14, CU.y + 0.1, { noStand: true });
  // the brick pier the runs pass behind
  // (P37, the user 15.11, two pictures: Twinsen at a cock stood half behind it from the room camera, which looks in from the
  //  south-east, and the cock with him. It stood 1.55 m out from the pipes, to z −1.7; it is a pilaster now, 0.5 m deep,
  //  its face 0.3 m in front of the pipes, and the alcove behind it is open to the camera)
  const pier = { x0: 3.0, x1: 3.55, z0: BZ + 0.55, z1: BZ + 1.05 };
  k.add(rbox(pier.x1 - pier.x0, H - 0.05, pier.z1 - pier.z0, 0.04), MAT.stone('sand', 1.7), (pier.x0 + pier.x1) / 2, H / 2, (pier.z1 + pier.z0) / 2);
  B.col((pier.x0 + pier.x1) / 2, (pier.z1 + BZ) / 2, (pier.x1 - pier.x0) / 2, (pier.z1 - BZ) / 2, H);

  // ---- the bypass in the alcove: each old pipe drops to a cock; the copper pipe is bolted onto the lower one's leg
  // (P37/P39, the user 15.11: "it's not clear that here you need to turn", "where is the bypass?", "I turned it several times
  //  and it did nothing". A cock was a short red bar 0.7 m from the other, with the same prompt, and nothing said which line
  //  it was. Now each is a red handwheel facing the room on a stem out of its brass body, with a
  //  stamped tag under it in the wall diagram's words — SQUARE on the upper pipe's, HOUSES on the lower's — and opening one
  //  spins its wheel. The choice stays the player's: the diagram and the tags say which line goes where)
  const cockSpin = [];
  const cock = (x, yTop, m, r, tag) => {
    k.add(cyl(r, r, yTop - 1.0, 10), m, x, (yTop + 1.0) / 2, PZ);
    k.add(sphere(r * 1.25, 10, 8), m, x, yTop, PZ);
    k.add(rbox(0.3, 0.3, 0.3, 0.04), brass, x, 1.2, PZ);
    k.add(cyl(r, r, 0.75, 10), m, x, 0.62, PZ);
    k.add(cyl(0.03, 0.03, 0.16, 8), brass, x, 1.2, PZ + 0.22, 0, { rx: Math.PI / 2 });                   // the stem
    const piv = new THREE.Group(); piv.position.set(x, 1.2, PZ + 0.31); B.group.add(piv);
    const red = MAT.paint('#c8302a', 0.4);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), red); rim.castShadow = true; piv.add(rim);
    for (let i = 0; i < 3; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.035, 0.03), red); sp.rotation.z = (i * Math.PI) / 3; piv.add(sp); }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 10), iron); hub.rotation.x = Math.PI / 2; piv.add(hub);
    // the stamped tag on the pipe's leg under it, in the diagram's words
    k.add(rbox(0.36, 0.13, 0.02, 0.01), brass, x, 0.86, PZ + r + 0.012);
    k.add(plane(0.32, 0.1), MAT.map(signTex([tag], { bg: '#c9a94e', ink: '#2a1a10', w: 256, h: 80, size: 46 })), x, 0.86, PZ + r + 0.034);   // (FLICKER-142: 1.2 cm off its plate, not 2 mm)
    B.ccol(x, PZ, 0.2, 1.4, { noStand: true });
    // (his hand on the wheel's rim at its right, at the hub's height; the wheel 0.4 m across, to read from the room camera)
    const S = { a: 0, to: 0, k: 6 }; cockSpin.push([piv, S]);
    const hy = 1.2, hz = B.cz + PZ + 0.31;
    return { ...touch(B.cx + x + 0.17, B.cz + PZ + 0.36, Math.PI, 'tinker'), tag, open: false, wheel: { x: B.cx + x, z: hz },
      // shut: as it is; open: two turns round; `snap`: it springs back fast (the copper pipe's push)
      set(b, snap = false) { this.open = !!b; S.to = b ? -Math.PI * 4 : 0; S.k = snap ? 14 : 5; },
      // where the camera should see it: the hub and eight points round the rim
      look() { const o = { hub: { x: B.cx + x, y: hy, z: hz } }; for (let i = 0; i < 8; i++) o['rim' + i] = { x: B.cx + x + Math.cos(i * Math.PI / 4) * 0.2, y: hy + Math.sin(i * Math.PI / 4) * 0.2, z: hz }; return o; } };
  };
  const cocks = { upper: cock(CKX.upper, UP.y, old, UP.r, 'SQUARE'), lower: cock(CKX.lower, LO.y, old2, LO.r, 'HOUSES') };
  // the copper pipe's own way: up from its run into the lower leg under the cock (a bolted tee), and on to the pump
  k.add(cyl(CU.r, CU.r, 0.5, 10), cu, 5.0, 0.84, PZ + 0.1, 0, { rx: 0.35 });
  k.add(rbox(0.26, 0.2, 0.26, 0.03), brass, 5.0, 0.72, PZ + 0.04);
  // the booster pump on its bed: a casing, a ribbed motor, a flywheel; the maker's plate on the casing's west end, its
  // gauge and paper strip on the east end
  const PX = 4.35, PZ2 = 0.75;
  k.add(rbox(1.9, 0.22, 0.9, 0.03), MAT.stone('slate', 1.2), PX, 0.11, PZ2);
  k.add(cyl(0.34, 0.34, 0.8, 16), MAT.paint('#2f6f74', 0.5), PX - 0.35, 0.58, PZ2, 0, { rz: Math.PI / 2 });
  k.add(cyl(0.26, 0.26, 0.7, 14), iron, PX + 0.45, 0.52, PZ2, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 5; i++) k.add(torus(0.27, 0.02, 5, 14), iron, PX + 0.2 + i * 0.12, 0.52, PZ2, Math.PI / 2);
  // (the copper pipe on from the tee: along the east wall and into the pump's casing)
  k.add(cyl(CU.r, CU.r, PZ2 - PZ + 0.1, 10), cu, W / 2 - 0.14, CU.y, (PZ2 + PZ) / 2, 0, { rx: Math.PI / 2 });
  k.add(cyl(CU.r, CU.r, 0.5, 10), cu, W / 2 - 0.36, CU.y - 0.11, PZ2, 0, { rz: Math.PI / 2 + 0.45 });
  B.col(W / 2 - 0.1, (PZ2 + PZ) / 2, 0.06, (PZ2 - PZ) / 2, CU.y + 0.1, { noStand: true });   // (a thin brick at the wall: the alcove keeps its width)
  k.add(plane(0.5, 0.16), MAT.map(plateTex()), PX - 0.35, 0.6, PZ2 + 0.345);
  // (P37: iron, not the red of the cocks' wheels: the user took it for the thing to turn)
  const fly = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 6, 20), MAT.paint('#4a4f55', 0.5)); fly.position.set(PX + 0.86, 0.52, PZ2); fly.rotation.y = Math.PI / 2; B.group.add(fly);
  for (let s = 0; s < 3; s++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.04, 0.04), iron); sp.rotation.z = (s * Math.PI) / 3; fly.add(sp); }
  B.col(PX, PZ2, 1.0, 0.48, 0.95, { noStand: true });
  // the gauge on a stem over the casing, the recorder's box beside it with the strip hanging out
  k.add(cyl(0.02, 0.02, 0.5, 6), brass, PX + 0.1, 1.15, PZ2);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.17, 20), MAT.map(dialTex())); face.position.set(PX + 0.1, 1.45, PZ2 + 0.03); B.group.add(face);
  k.add(torus(0.17, 0.02, 6, 20), brass, PX + 0.1, 1.45, PZ2 + 0.03);
  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.15, 0.01), MAT.flat('#1a1a1a', 0.5)); needle.geometry.translate(0, 0.065, 0); needle.position.set(PX + 0.1, 1.45, PZ2 + 0.045); B.group.add(needle);
  k.add(cyl(0.025, 0.03, 1.08, 6), brass, PX + 0.42, 0.76, PZ2 + 0.4);
  k.add(rbox(0.22, 0.16, 0.14, 0.02), MAT.wood('dark'), PX + 0.42, 1.36, PZ2 + 0.4);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.42), MAT.map(stripTex())); strip.position.set(PX + 0.42, 1.1, PZ2 + 0.48); strip.rotation.x = -0.1; B.group.add(strip);
  // ---- CAMPAIGN-6 (story/laneline.js): the culvert under the lane's mouth drains up here. Its cast-iron pipe climbs out of a
  // grated sump in the floor and drops into the copper pipe from above; a cock of its own on the riser (the third pipe's
  // cock). Shut, the culvert keeps its water; open, the project's pull on the copper pipe draws it off toward the fortress.
  // (GPU-V85 / WORKPLAN d6: at x 1.9 the brick pier stood between the room's camera and the cock, its handle and the man at
  //  it; at x 1.0, beside the copper pipe's riser, the camera's line to the handle's end passes the pier's front)
  const CV = { x: 1.0, z: PZ + 0.28, top: 1.36 }, SUMP = { x: 1.0, z: BZ + 1.12 };
  const ciron = MAT.paint('#3a3f45', 0.7);
  k.add(cyl(0.08, 0.08, CV.top, 10), ciron, CV.x, CV.top / 2, CV.z);
  k.add(sphere(0.1, 10, 8), ciron, CV.x, CV.top, CV.z);
  k.add(cyl(0.08, 0.08, CV.z - PZ, 10), ciron, CV.x, CV.top, (CV.z + PZ) / 2, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.08, 0.08, CV.top - CU.y, 10), ciron, CV.x, (CV.top + CU.y) / 2, PZ);
  k.add(rbox(0.22, 0.12, 0.22, 0.02), brass, CV.x, CU.y + 0.02, PZ);                  // (the collar where it meets the copper)
  k.add(rbox(0.26, 0.26, 0.26, 0.04), brass, CV.x, 1.2, CV.z);                        // the cock's body
  k.add(plane(0.34, 0.12), MAT.map(signTex(['CULVERT'], { bg: '#3a3f45', ink: '#e8e4d4', w: 256, h: 90, size: 46 })), CV.x, 0.62, CV.z + 0.085);
  B.ccol(CV.x, CV.z, 0.14, 1.4, { noStand: true });
  // the sump: a stone kerb and an iron grate flush with the floor; the culvert's water under the bars when it is full
  k.add(rbox(0.86, 0.04, 0.86, 0.01), MAT.stone('slate', 1.2), SUMP.x, 0.02, SUMP.z);
  k.add(plane(0.66, 0.66), MAT.flat('#101418', 1), SUMP.x, 0.043, SUMP.z, 0, { rx: -Math.PI / 2 });
  for (let i = 0; i < 7; i++) k.add(rbox(0.025, 0.03, 0.66, 0.005), iron, SUMP.x - 0.3 + i * 0.1, 0.055, SUMP.z);
  // (WATER-1812: the culvert's water Citadel's still water, a sump's dark kind; `?water1812=old`: the see-through plane)
  const sumpWater = W1812 ? new THREE.Mesh(stillRect(0.64, 0.64), stillWater('roomDark')) : new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.64), new THREE.MeshStandardMaterial({ color: '#5f93ad', roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.85 }));
  if (!W1812) sumpWater.rotation.x = -Math.PI / 2; sumpWater.position.set(SUMP.x, 0.048, SUMP.z); sumpWater.visible = false; B.group.add(sumpWater);
  const cvPiv = new THREE.Group(); cvPiv.position.set(CV.x, 1.2, CV.z + 0.16); B.group.add(cvPiv);
  { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.05), MAT.paint('#b8302a', 0.4)); bar.position.x = 0.19; bar.castShadow = true; cvPiv.add(bar);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 10), iron); hub.rotation.x = Math.PI / 2; cvPiv.add(hub); }
  let cvJolt = 0, cvOpen = false, sumpLv = 0, sumpDir = 0;
  const culvert = {
    ...touch(B.cx + CV.x + 0.15, B.cz + CV.z + 0.21, Math.PI, 'tinker'),
    look: { ...wpt(SUMP.x, SUMP.z), front: wpt(SUMP.x, SUMP.z + 0.9) },
    get open() { return cvOpen; },
    // (shut: across the pipe; open: along it, pointing down)
    set(b) { cvOpen = !!b; cvPiv.rotation.z = b ? -Math.PI / 2 : 0; },
    // the copper pipe kicks the handle back out of the hand: it swings part way and slams shut
    jolt() { cvJolt = 0.45; },
    // the water in the sump: full (b) or drained, at once or over ~2 s
    setFull(b, instant = false) { if (instant) { sumpLv = b ? 1 : 0; sumpDir = 0; } else sumpDir = b ? 1 : -1; },
    get full() { return sumpLv > 0.5; },
  };

  // (P37: under the hanging lamp's shade, where its bulb is: above it, the shade threw a dark disc on the floor that the
  //  user took for something lying there)
  const hang = B.light('#ffe8c0', 4.5, 11, -3.0, 2.25, -0.6);
  // P166 (the user, 28.11: "the room is too bright, it should be darker"): an old utility room under the lane, no window.
  // The island's daylight fill is cut (R.indoor, environment.js setInterior: about a quarter of the sun, 0.4 of the sky,
  // as the project office after hours), so the room is lit by its own lamps: the workshop's hanging lamp above, and a caged
  // bulkhead lamp on the back wall over the bypass (it was a light with no lamp: a pool of light from nothing) that keeps
  // the two handwheels, their tags, the pump's plate and its gauge readable; a little daylight down the stairs at the door
  R.indoor = { sun: 0.25, hemi: 0.4 };
  // PUMPROOM-277 (P166 again, PLAN-NEXT stage 6: "the room is too bright"; `?pump277=old` as above): the island's sun still
  // lit every wall and Twinsen evenly, as if the room had no roof, and VISUAL-266's lamp term drew its lamps' pools into
  // that. Now the daylight is a trace, the sky fill a dim cool dusk (the stone's shade blue-grey, the floor's bounce dark),
  // and the lamps are the light: the workshop's hanging lamp a warm pool on the bench and the diagram, the caged lamp over
  // the bypass, a little daylight down the stairs. People take the dark and the lamps as in Zoé's office after hours (the
  // lightspec profile, R.lsArea). The clues stay readable from the play camera: the diagram, the SQUARE and HOUSES tags,
  // the plate and the gauge each sit in a lamp's light
  if (PUMP277) {
    R.indoor = { sun: 0.03, hemi: 0.22 };
    R.lsArea = { hemiTo: new THREE.Color('#8592b4'), hemiMix: 0.5, groundTo: new THREE.Color('#1c1a18'), groundMix: 0.55, char: { level: 0.7, lamp: 0.34, sun2: 0 }, pools: 1 };
  }
  {
    const BX = 4.62, BY = 2.55, cage = MAT.iron(), glass = MAT.glow('#fff0c8', '#ffd890', 1.8);
    k.add(rbox(0.22, 0.26, 0.05, 0.015), cage, BX, BY, BZ + 0.03);                                       // the wall plate
    k.add(cyl(0.025, 0.025, 0.14, 6), cage, BX, BY, BZ + 0.1, 0, { rx: Math.PI / 2 });                   // its arm
    k.add(sphere(0.085, 12, 8), glass, BX, BY - 0.02, BZ + 0.2);                                         // the bulb's glass
    for (let i = 0; i < 4; i++) k.add(torus(0.095, 0.008, 4, 12), cage, BX, BY - 0.02, BZ + 0.2, (i * Math.PI) / 4);   // its cage
    k.add(cyl(0.11, 0.11, 0.03, 12), cage, BX, BY + 0.07, BZ + 0.2);                                     // and its hood
  }
  const bulk = B.light('#ffd8a0', 4.2, 7.5, 4.4, 2.25, BZ + 1.5);   // (in front of the lamp, clear of the upper pipe's run under it: a hot spot there)
  const stairs = B.light('#dfe8f2', 1.4, 3.2, LX + 0.6, 1.9, 2.3);   // (the stairs' daylight at the door)
  if (PUMP277) {
    // (the hanging lamp's light a pool, not the whole room: stronger at the bench, gone by the far wall; the stairs'
    //  daylight a cool patch at the door)
    hang.userData.base = 8; hang.distance = 6;
    stairs.userData.base = 2.0; stairs.distance = 4.0; bulk.userData.base = 5.2;
    // (PX-613C #14, PX-AUDIT-612: the front half of the floor, between the door, the bench's lamp and the work lamp, lay
    //  nearly black from the play camera. The stairs' cool daylight and the hanging lamp's pool reach further across it,
    //  and a soft, wide bounce (no lamp of its own: it is the lamps' light off the walls, 2.2 m over the floor's front,
    //  warm and low) fills the front. Point lights cast no shadow here; the light pool's size is fixed (lightpool.js), and
    //  with five lamps the room still fits Balanced's six: no light is added to any shader. ?pumpfill613c=old)
    if (PUMPFILL613C) { stairs.userData.base = 3.0; stairs.distance = 7.0; hang.distance = 7.5; B.light('#c9b9a2', 3.0, 7.5, -1.2, 2.2, 2.4); }
    // the fitters' work lamp on its stand by the pump, a caged bulb on a pole over three feet: the
    // booster pump stands out in the room, away from the wall lamps, and its plate and gauge face this way
    // (at its south-west corner: on Low the lamp's flat pool, 1.5 m round, stays on the floor; the plate and the gauge face it)
    const WL = { x: 3.15, z: 2.05, h: 1.25 }, iron2 = MAT.iron();
    k.add(cyl(0.018, 0.018, WL.h, 6), iron2, WL.x, WL.h / 2, WL.z);
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4; k.add(cyl(0.012, 0.012, 0.42, 5), iron2, WL.x + Math.sin(a) * 0.1, 0.19, WL.z + Math.cos(a) * 0.1, 0, { rx: -Math.cos(a) * 0.5, rz: Math.sin(a) * 0.5 }); }
    k.add(sphere(0.075, 12, 8), MAT.glow('#fff0c8', '#ffd890', 1.8), WL.x, WL.h + 0.06, WL.z);
    for (let i = 0; i < 3; i++) k.add(torus(0.085, 0.007, 4, 12), iron2, WL.x, WL.h + 0.06, WL.z, (i * Math.PI) / 3);
    k.add(cyl(0.1, 0.1, 0.025, 12), iron2, WL.x, WL.h + 0.16, WL.z);
    B.ccol(WL.x, WL.z, 0.22, WL.h + 0.2, { noStand: true });
    B.light('#ffd49a', 3.4, 4.5, WL.x + 0.1, WL.h + 0.04, WL.z - 0.1);
  }

  let kickT = null; const shakes = { copper: 0, lower: 0, upper: 0 }; const timers = [];
  R.pump = {
    diagram: { ...wpt(-3.6, BZ + 0.06), front: wpt(-3.6, BZ + 1.1) },
    // (the old pipes felt on their risers at an arm's height, the copper one with a hand laid on its elbow)
    feel: { upper: touch(B.cx + UP.x, B.cz + PZ + 0.06, Math.PI, 'reach'), lower: touch(B.cx + LO.x, B.cz + PZ + 0.06, Math.PI, 'reach'), copper: touch(B.cx + CU.x, B.cz + PZ + 0.04, Math.PI, 'setDown') },
    pier: wpt(2.6, BZ + 1.3), alcoveX: B.cx + 3.45, cocks,
    plate: { ...wpt(PX - 0.35, PZ2 + 0.35), front: wpt(PX - 0.35, PZ2 + 1.05) },
    gauge: touch(B.cx + PX + 0.42, B.cz + PZ2 + 0.48, Math.PI, 'setDown'),   // (the strip's end, in his hand as he tears it off)
    copperAt: (x) => ({ x: Math.max(B.cx + CU.x, Math.min(B.cx + RUN1, x)), y: CU.y, z: B.cz + PZ }),
    lowerAt: wpt(LO.x + 1.2, PZ), upperAt: wpt(UP.x + 2.5, PZ), upperY: UP.y,
    setState({ bypass = false, wrong = false, strip = true } = {}) { cocks.lower.set(bypass); cocks.upper.set(wrong); R.pump.bypass = bypass; strip_(strip); },
    shake(which, t = 0.6) { shakes[which] = Math.max(shakes[which], t); },
    shaking(which) { return shakes[which] > 0; },
    // (P39: a step a moment later, run by the room in every state: under a thought on screen too)
    after(t, fn) { timers.push({ t, fn }); },
    kick() { kickT = 0; },
    bypass: false, beat: 0,
    // CAMPAIGN-6: the culvert's pipe and its cock (above); surge: the copper pipe kicks in threes whatever the bypass
    // (chapter 8: every watt to the bore); kicking(): inside a kick now (the three beats and a little after them)
    culvert, sumpAt: wpt(SUMP.x, SUMP.z), surge: false,
    phase() { const G = globalThis.game; return G ? G.time % 2.4 : 0; },
    kicking() { return R.pump.phase() < 0.9; },
  };
  const strip_ = (b) => { strip.visible = !!b; };
  // the copper pipe shivers three beats and rests while it takes the lane's water; shut off, only the gauge kicks
  R.updaters.push((dt) => {
    const G = globalThis.game; if (!G || G.room !== R) return;
    const U = R.pump, tt = G.time, ph = tt % 2.4, beat = ph < 0.75 ? Math.floor(ph / 0.25) : -1, on = beat >= 0 && ph % 0.25 < 0.12;
    if (beat !== U.beat) { U.beat = beat; if (beat >= 0) { if (!U.bypass || U.surge) { shakes.copper = 0.16; G.audio.play('rattle', U.copperAt(G.hero.pos.x)); } if (U.bypass) { kickT = 0; G.audio.play('tick', U.gauge); } } }
    // (CAMPAIGN-6: the culvert's cock kicked back; the sump's water going down)
    if (cvJolt > 0) { cvJolt = Math.max(0, cvJolt - dt); cvPiv.rotation.z = cvOpen ? -Math.PI / 2 : -Math.sin((cvJolt / 0.45) * Math.PI) * 0.7; }
    if (sumpDir) { sumpLv = Math.min(1, Math.max(0, sumpLv + sumpDir * dt / 2.0)); if (sumpLv === 0 || sumpLv === 1) sumpDir = 0; }
    sumpWater.visible = sumpLv > 0.02; sumpWater.position.y = 0.012 + 0.036 * sumpLv;
    const sc = shakes.copper; if (sc > 0) shakes.copper = Math.max(0, sc - dt);
    copper.position.y = sc > 0 ? Math.sin(tt * 90) * 0.012 : 0; copper.position.z = sc > 0 ? Math.cos(tt * 77) * 0.008 : 0;
    const sl = shakes.lower; if (sl > 0) shakes.lower = Math.max(0, sl - dt); lowerRun.position.y = LO.y + (sl > 0 ? Math.sin(tt * 80) * 0.01 : 0);
    const su = shakes.upper; if (su > 0) shakes.upper = Math.max(0, su - dt); upperRun.position.y = UP.y + (su > 0 ? Math.sin(tt * 85) * 0.018 : 0); upperRun.position.z = PZ + (su > 0 ? Math.cos(tt * 71) * 0.012 : 0);
    for (const [piv, S] of cockSpin) { S.a += (S.to - S.a) * Math.min(1, dt * S.k); piv.rotation.z = S.a; }
    if (timers.length) { for (const q of timers) q.t -= dt; for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= 0) { const q = timers.splice(i, 1)[0]; q.fn(); } }
    if (kickT != null) { kickT += dt; needle.rotation.z = (U.bypass ? 0.9 : -0.9) * Math.exp(-kickT * 9) * Math.cos(kickT * 30) + (U.bypass ? 0.35 : -0.5); if (kickT > 0.5) kickT = null; }
    else needle.rotation.z = U.bypass ? 0.35 : -0.5 + (on ? -0.25 : 0);
    fly.rotation.x += dt * (U.bypass ? 0.4 : 5.5);
  });
  R.pump.setState({});
  return B.finish();
}
