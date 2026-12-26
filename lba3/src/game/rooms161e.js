// ROOMS-161e (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the School
// of Magic's entrance hall, Chez Luc and the School's study hall at LBA2's size and layout, from REF-160's plans
// (captures/ref-160/plan_N.png, a grid square 0.87 m, Twinsen 2.1 m). Our own geometry, each room's own kit (the School's
// grey stone, Chez Luc's pale blocks, props.js and roomdress.js pieces); nothing of LBA2's meshes, pictures, sounds or
// words.
//   schoolfoyer   the entrance hall (S28), 18.0 × 18.0 m (FIXES-1712: was 15.6 deep) and its 4.4 m way in (ours was 11 × 8): the raised floor along
//                 the back wall with the study hall's door, its broad stair down; the higher dais in the north-west
//                 corner up its own wide stair, a stone balustrade between the two; the waiting bench along the west
//                 wall broken by the practice room's door; the way in from the face's chin as a walled passage in the
//                 south wall, as S28's is
//   school        the School's study hall (S27), 36.5 x 34.7 m (25.8 x 24.6): the old hall on LBA2's cell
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
//   buildSchool161(scene, physics, K) → the study hall   (wizards.js buildSchoolRoom; K: its textures and pieces, the flags)
//     R.npcSpots magus, keraooc; the giver 'sm_remedies'; exit room 'schoolfoyer' (DP1) or 'school-out'; R.entries.schoolfoyer
//   R161E: each room's frame and doors in its own (local) metres, for the tests
//
// SCHOOL-1912 (the owner, 19.12: "Rebuild like the original"; Desert Island identical to LBA2): the School's three rooms
// in LBA2's chain, the mask → S28 (the entrance hall) → S27 (the study hall) → S33 (the practice room). Each door at the
// original's door zone, each arrival at its arrival spot (a step short of it: he takes a step in), facing as there:
//   S28  the hall 15.6 m deep (S28's 14.7 m inside, its walls; with the 4.3 m way in 20.6 m, 99 % of S28's 20.8 m box:
//        FIXES-1712's 18 m hall had measured the hall alone against that box); the way in on S28's cells 52–55; the
//        study hall's door at S28's zone, cells 56–59 of its back wall; no door in the west wall (S28 has none: its
//        notice board is there, and ours now); the one candle stand west of the door (S28's candle)
//   S27  the door to the practice room in the classroom's west wall (S27's cells 21, 9–12), the arch behind the rector
//        made its doorway; the entrance hall's door as before, the arrival from it at S27's (57, 41)
//   S33  the door to the study hall at S33's zone (cells 15, 8–11 of its east wall); the arrival at (14, 8)
// Frames: S28 → ours x = (i − 41) × 0.867 − 9.6, z = j × 0.867 − 8.6; S27 → buildSchool161's X(i), Z(j) (its own cell
// numbers); S33 → x = i × 0.867 − 6.95, z = (j − 3) × 0.867 − 8.25 (rooms161d.js). `?school1912=old`: as before
export const SCHOOL1912 = typeof location === 'undefined' || !/[?&]school1912=old\b/.test(location.search);
export const S28 = (i, j) => [(i - 41) * 0.867 - 9.6, j * 0.867 - 8.6];
// (an old foyer spot, FIXES-1712's 18 m hall, in the 15.6 m one: the back wall's things kept their distance from it,
//  the way in's theirs from the south wall; the middle as it was. story/life165c.js's crate and people)
export const foyer1912 = (x, z) => (SCHOOL1912 ? [x, z >= 3 ? z - 1.2 : z <= -3 ? z + 1.2 : z] : [x, z]);
// S28-HEIGHTS-2012 (the cloud's order, 20.12; SCHOOL-1912 left it open): S28's raised floor and dais at LBA2's heights.
// S28's grid (the private study's dump): the hall's floor at layer 4, the raised floor at 8 (the study hall's arrival
// stands there, 8.0), the dais at 13; a layer is 256 of LBA2's units, half a 512-unit cell: 0.867 / 2 = 0.4335 m. So the
// raised floor 4 layers up, 1.73 m (ours was 0.8), the dais 9 up, 3.90 m (ours 1.6). Their stairs where S28's are: the
// raised floor's broad stair down to the hall over its cells 54–61, rows 7–9 (the foot at row 10); the dais's climbing
// west from the raised floor, not from the hall, over cells 50–53, rows 1–5 (S28's dais is the raised floor's upper
// step). Steps the game's: 9 risers of 0.19 m and 11 of 0.20 m (S28's 0.43 m bricks would be knee-high), each tread
// 0.33–0.35 m. A stone cheek with a straight coping on each open side (STAIR-1812's), a newel at each end.
// `?s28heights=old` (or ?school1912=old): today's 0.8 m and 1.6 m and their stairs exactly
export const S28HEIGHTS = SCHOOL1912 && (typeof location === 'undefined' || !/[?&]s28heights=old\b/.test(location.search));
export const S28LAYER = 0.867 / 2;
export const S28LV = { hall: 4, raised: 8, dais: 13 };   // (S28's levels in layers)
import { wayOnWall } from './fardoors2312.js';   // (DOORS-2312)
import * as THREE from 'three';
import { stepMat } from '../engine/textures.js';
import { MAT, rbox, slab, plane, cyl, sphere, lathe, torus, canvasTex, bench, candle, rug, railing, pottedPlant, noticeBoard, jar, table, chair, plate, counter, barrel, crate, coatStand, bookStack, bookcase, ledger, M, TEX } from './props.js';
import { hanging, sackPile } from './roomdress.js';
import { wears, doorSill } from './roomkinds2312.js';   // (TEXROUND-2312: each kind of place its own wall and floor)
import { RoomBuilder, glowSprite } from './interiors.js';
import { PLACES } from './places2512.js';   // (PLACES-2512; ?places2512=old)

export const R161E = {
  schoolfoyer: SCHOOL1912
    ? { W: 18.0, D: 15.6, H: 7.5, porch: { x0: S28(52, 0)[0], x1: S28(55, 0)[0], z1: S28(0, 23.5)[1] }, hall: { x: S28(57.5, 0)[0] }, prac: null, notice: 2.65, board: { x: 7.3 },
      ...(S28HEIGHTS ? { PH: +((S28LV.raised - S28LV.hall) * S28LAYER).toFixed(2), DH: +((S28LV.dais - S28LV.hall) * S28LAYER).toFixed(2), h28: true } : { PH: 0.8, DH: 1.6 }) }
    : { W: 18.0, D: 18.0, H: 7.5, porch: { x0: 0.6, x1: 3.3, z1: 13.4 }, hall: { x: 3.4 }, prac: { z: 1.8 }, board: { x: 6.6 }, PH: 0.8, DH: 1.6 },
  school: { s: 0.89, W: 41 * 0.89, D: 39 * 0.89 },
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
// (S28-HEIGHTS-2012: y0, the floor it starts from: the dais's flight climbs from the raised floor)
function flight(B, x0, z0, x1, z1, up, y1, n, { body, cap, y0 = 0 }) {
  const k = B.k, alongX = up.endsWith('x'), sgn = up[0] === '+' ? 1 : -1;
  const L = alongX ? x1 - x0 : z1 - z0, run = L / n, rise = (y1 - y0) / n;
  for (let i = 0; i < n; i++) {
    const top = y0 + rise * (i + 1), a = sgn > 0 ? (alongX ? x0 : z0) + i * run : (alongX ? x1 : z1) - (i + 1) * run, c = a + run / 2;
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
// FIXES-1712: a broken stone of the School's rock, unit size: an icosahedron whose corners are pushed in and out (the
// same corner moved the same way on every face that shares it), flat shaded: angular, never an egg. Six of them, shared
const stoneG = (() => { const G = []; return (i) => G[i % 6] ??= (() => {
  const g = new THREE.IcosahedronGeometry(0.5, 0), p = g.attributes.position, h = (x, y, z) => { const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + (i % 6) * 19.3) * 43758.5; return v - Math.floor(v); };
  for (let j = 0; j < p.count; j++) { const x = p.getX(j), y = p.getY(j), z = p.getZ(j), f = 0.72 + 0.5 * h(+x.toFixed(3), +y.toFixed(3), +z.toFixed(3)); p.setXYZ(j, x * f, y * f * (y < -0.2 ? 0.55 : 1), z * f); }
  g.computeVertexNormals(); return g; })(); })();
// FIXES-1712d (review 2, 17.12): a glass globe lamp on an iron bracket on a wall at (x, y, z), turned ry (its front +z
// off the wall): a wall plate, the arm and its brace, a brass cup, the globe, a soft glow round it
function globeBracket(B, x, y, z, ry, iron) {
  const k = B.k;
  k.at(x, y, z, ry, () => {
    k.add(rbox(0.2, 0.36, 0.04, 0.01), iron, 0, -0.06, 0.02);
    k.add(cyl(0.022, 0.022, 0.52, 6), iron, 0, 0.04, 0.28, 0, { rx: Math.PI / 2 });
    k.add(rbox(0.026, 0.42, 0.026, 0.006), iron, 0, -0.1, 0.19, 0, { rx: 0.94 });
    k.add(torus(0.05, 0.012, 5, 10), iron, 0, 0.04, 0.03, Math.PI / 2);
    k.add(cyl(0.12, 0.07, 0.09, 12), MAT.brass(), 0, 0.06, 0.52);
    k.add(sphere(0.21, 14, 10), MAT.glow('#ffe8c0', '#ffb860', 1.4), 0, 0.27, 0.52);
  });
  const s = glowSprite('#ffc880', 1.5, 0.45); s.position.set(x + Math.sin(ry) * 0.5, y + 0.27, z + Math.cos(ry) * 0.5); B.group.add(s);
}
// FIXES-1712d: a table lamp on a table top at y (Chez Luc's red-shaded lamps stood on 5 m cords from nothing): a brass
// foot and stem, the bulb, a cloth shade lit from inside, its glow
function tableLamp(B, x, y, z, { shade = '#b0302c', glow = '#ffb070' } = {}) {
  const k = B.k, br = MAT.brass();
  k.add(cyl(0.07, 0.085, 0.03, 14), br, x, y + 0.015, z);
  k.add(cyl(0.015, 0.018, 0.25, 8), br, x, y + 0.15, z);
  k.add(sphere(0.038, 10, 8), MAT.glow('#fff4d8', '#ffd890', 2.2), x, y + 0.28, z);
  k.add(lathe([[0.15, 0], [0.155, 0.012], [0.08, 0.18], [0.075, 0.186]], 18), MAT.flat(shade, 0.55, { emissive: '#ff6a30', emissiveIntensity: 0.5, side: THREE.DoubleSide }), x, y + 0.2, z);
  k.add(torus(0.152, 0.008, 5, 18), br, x, y + 0.2, z, 0, { rx: Math.PI / 2 });
  const s = glowSprite(glow, 0.85, 0.36); s.position.set(x, y + 0.3, z); B.group.add(s);
}
// FIXES-1712d: a dressed block of the wall's, unit size (two of every three stones in a heap: the heap is the wall's
// fallen masonry, the third a broken shard)
const blockG = (() => { let g = null; return () => (g ??= rbox(1, 1, 1, 0.07)); })();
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
  const stone = wears(id, 'wall', () => K.stone), cap = wears(id, 'cap', () => MAT.stone('grey', 1.2)), iron = MAT.iron(), rough = MAT.rubble('grey'), dark = MAT.stone('slate', 1.5);
  const flags = wears(id, 'floor', () => MAT.tiles('#8e8c88', '#827f7a', '#3a3a3c', false, 3)), pave = wears(id, 'pave', () => MAT.tiles('#9a968e', '#8a867e', '#3a3a3c', false, 2));
  const teal = MAT.glow('#9fe8e0', '#3fb8a8', 0.8), doorView = MAT.flat('#1a1816', 0.95);
  const PH = P.PH, DH = P.DH, H28 = !!P.h28;             // the raised floor (S28's light block in the north-east), the dais (its dark one in the north-west): 0.8 and 1.6 m; S28-HEIGHTS-2012: S28's 1.73 and 3.90 m
  const PO = P.porch, POX = (PO.x0 + PO.x1) / 2, POW = PO.x1 - PO.x0;
  const DOORX = P.hall.x, PRZ = P.prac?.z, N = SCHOOL1912;
  // (SCHOOL-1912: FIXES-1712's 18 m hall back to S28's depth: the back wall's things 1.2 m nearer the middle (sb), the
  //  way in's too (sf), as before FIXES-1712)
  const sb = N ? 1.2 : 0, sf = -sb, NOTICE = P.notice;
  const WINS = [-7.6, -2.0, 6.6];
  // (S28-HEIGHTS-2012: the back wall's windows over the dais's 3.9 m floor and the graduates' board's top, 3.7 + 0.9 m
  //  up: their sills at 4.85 m, 1.75 m tall, the round heads under the wall's 7.5 m top; the west wall's over the dais
  //  at 4.8 m, its head where the other's is)
  const winY = (x) => (H28 ? 4.85 : x > 5 ? 4.4 : 3.8), winH = H28 ? 1.75 : 2.4, lwY = (z) => (H28 && z < -3 ? 4.8 : 4.0), lwH = (z) => (H28 && z < -3 ? 1.4 : 2.2);
  B.shell({ floor: flags, slab: rough, body: stone, low: stone, rail: iron, cap, beam: cap, H, t, dado: 0.8, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: POX, w: POW }],
    back: [{ kind: 'door', at: DOORX, w: 1.8, h: PH + 3.0, y0: 0, frame: cap, view: doorView, sill: cap },
      ...WINS.map((x) => ({ kind: 'window', at: x, w: 1.2, h: winH, y0: winY(x), frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal }))],
    left: [...(N ? [] : [{ kind: 'door', at: PRZ, w: 1.6, h: 2.8, y0: 0, frame: cap, view: doorView, sill: cap }]),
      { kind: 'window', at: -6.8 + sb, w: 1.1, h: lwH(-6.8 + sb), y0: lwY(-6.8 + sb), frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal },
      { kind: 'window', at: 6.2 + sf, w: 1.1, h: 2.2, y0: 4.0, frame: cap, sill: cap, mullion: iron, lining: stone, glass: teal }] });
  // (the windows' round heads: teal glass in a stone arch, as the study hall's)
  for (const x of WINS) { const y = winY(x) + winH; k.add(new THREE.CircleGeometry(0.6, 16, 0, Math.PI), teal, x, y, BZ + 0.02); k.add(torus(0.66, 0.07, 5, 16, Math.PI), cap, x, y, BZ + 0.05); }
  for (const z of [-6.8 + sb, 6.2 + sf]) { k.add(new THREE.CircleGeometry(0.55, 16, 0, Math.PI), teal, LX + 0.02, 6.2, z, Math.PI / 2); k.add(torus(0.61, 0.07, 5, 16, Math.PI), cap, LX + 0.05, 6.2, z, Math.PI / 2); }
  // (the shell's south wall is solid across; the passage goes through it: its collider split round the way in)
  { const c = R.colliders.pop(); physics.remove(c);
    const zc = FZ + t / 2; for (const [a, b] of [[LX - t, PO.x0], [PO.x1, RX + t]]) B.col((a + b) / 2, zc, (b - a) / 2, t / 2, H); }

  // ---- the raised floor along the back wall's east part (S28's, plan x 11–18.6, z 0.8–6.5), the study hall's door in
  //      it (plan x 12.9–14.3); its broad stair down to the hall (plan z 6.5–8.7); cut at the east rim as the room is
  let NX0 = 1.4, NZ1 = -3.3 + sb;   // (FIXES-1712: the hall 2.4 m deeper, 18 m as the owner's 90 % rule asks: everything along
  //  the back wall kept its distance from it (z − 1.2), the things by the way in theirs from the south wall (z + 1.2))
  let DX1 = -2.6; const DZ1 = -4.5 + sb;
  if (H28) {
    // S28-HEIGHTS-2012: S28's cells (rooms161e S28()): the raised floor from cell 54 to the east wall, to row 7; its stair
    // over rows 7–9 to the hall at row 10, as wide as the raised floor; the dais from the west wall to cell 50, to row 6
    // (DZ1, as SCHOOL-1912's), up its stair from the raised floor at cell 54. The tread level with each floor lies on it
    NX0 = S28(54, 0)[0]; NZ1 = S28(0, 7)[1]; DX1 = S28(50, 0)[0];
    const FOOT = S28(0, 10)[1], hr = (FOOT - NZ1) / 8, dr = (NX0 - DX1) / 10, C = 0.9;   // (C: the cheeks' copings over the pitch line)
    deck(B, NX0, BZ - 0.3, RX + t - 0.02, NZ1, PH, { body: stone, cap, pave, plinth: dark });
    flight(B, 1.6, NZ1 - hr, RX + t - 0.02, FOOT, '-z', PH, 9, { body: stone, cap });
    deck(B, LX - 0.3, BZ - 0.3, DX1, DZ1, DH, { body: stone, cap, pave, plinth: dark });
    flight(B, DX1 - dr, BZ - 0.3, NX0, DZ1, '-x', DH, 11, { body: stone, cap, y0: PH });
    // the cheeks: solid stone from the hall's floor, a straight coping along each flight's pitch (STAIR-1812), C over it.
    // The dais flight's on its open south side (a drop of 1.7–3.9 m to the hall), on the flight's last 0.32 m; the hall
    // flight's on its west side (S28's wall at cell 53, rows 6–9), from the dais flight's foot to the hall's
    const cz = DZ1 - 0.14, cd = 0.32, hx = 1.46, hw = 0.42, z0 = cz - cd / 2;
    k.add(slab('s28h-dais', (sh) => { sh.moveTo(DX1, 0); sh.lineTo(NX0, 0); sh.lineTo(NX0, PH + C); sh.lineTo(DX1, DH + C); sh.closePath(); }, cd, 0.02), stone, 0, 0, cz);
    { const a = Math.atan2(DH - PH, NX0 - DX1), L = Math.hypot(DH - PH, NX0 - DX1);
      k.add(rbox(L + 0.1, 0.1, cd + 0.1, 0.03), cap, (NX0 + DX1) / 2, (PH + DH) / 2 + C + 0.03, cz, 0, { rz: -a }); }
    for (let i = 0; i < 11; i++) B.col(NX0 - (i + 0.5) * dr, cz, dr / 2 + 0.02, cd / 2, PH + (DH - PH) * (i + 1) / 11 + C + 0.05, { noStand: true, seeThrough: true });
    k.add(slab('s28h-hall', (sh) => { sh.moveTo(z0, 0); sh.lineTo(FOOT, 0); sh.lineTo(FOOT, C); sh.lineTo(NZ1, PH + C); sh.lineTo(z0, PH + C); sh.closePath(); }, hw, 0.02), stone, hx, 0, 0, -Math.PI / 2);
    { const a = Math.atan2(PH, FOOT - NZ1), L = Math.hypot(PH, FOOT - NZ1);
      k.at(hx, 0, 0, -Math.PI / 2, () => {
        k.add(rbox(NZ1 - z0, 0.1, hw + 0.1, 0.03), cap, (z0 + NZ1) / 2, PH + C + 0.03, 0);
        k.add(rbox(L + 0.05, 0.1, hw + 0.1, 0.03), cap, (NZ1 + FOOT) / 2, PH / 2 + C + 0.03, 0, 0, { rz: -a });
      }); }
    B.col(hx, (z0 + NZ1) / 2, hw / 2, (NZ1 - z0) / 2, PH + C + 0.05, { noStand: true, seeThrough: true });
    for (let i = 0; i < 8; i++) B.col(hx, FOOT - (i + 0.5) * hr, hw / 2, hr / 2 + 0.02, PH * (i + 1) / 9 + C + 0.05, { noStand: true, seeThrough: true });
    // newels with caps: where the cheeks meet (the old balustrade's globe on it), at the dais's rail, at the hall's foot
    for (const [x, z, top, globe] of [[hx, cz, PH + C + 0.15, true], [DX1, cz, DH + C + 0.15, false], [hx, FOOT + 0.12, C + 0.15, false]]) {
      k.add(rbox(0.5, top, 0.5, 0.03), stone, x, top / 2, z);
      k.add(rbox(0.6, 0.12, 0.6, 0.04), cap, x, top + 0.04, z);
      k.add(rbox(0.56, 0.16, 0.56, 0.02), dark, x, 0.08, z);
      B.col(x, z, 0.25, 0.25, top + 0.1, { noStand: true, seeThrough: true });
      if (globe) { k.add(rbox(0.4, 0.24, 0.4, 0.04), cap, x, top + 0.22, z); k.add(sphere(0.2, 14, 10), MAT.glow('#ffe8c0', '#ffb860', 1.3), x, top + 0.54, z); }
    }
    R.s28h = { NX0, NZ1, DX1, DZ1, FOOT, hr, dr, PH, DH };   // (tests/s28heights2012.mjs)
  } else {
    deck(B, NX0, BZ - 0.3, RX + t - 0.02, NZ1, PH, { body: stone, cap, pave, plinth: dark });
    flight(B, 1.8, NZ1, 7.0, -1.1 + sb, '-z', PH, 4, { body: stone, cap });
    // ---- the dais in the north-west corner (plan x 0.6–7, z 0.8–5.3), its wide stair climbing west (plan x 7–10.5)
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
  }
  // an iron rail along the dais's open edge (a 1.6 m drop to the planter)
  k.at(0, DH, 0, 0, () => railing(k, [[LX + 0.2, DZ1 - 0.06], [DX1 - 0.1, DZ1 - 0.06]], { h: 0.95, mat: iron, step: 0.4 }));
  B.col((LX + DX1) / 2, DZ1 - 0.06, (DX1 - LX) / 2 - 0.1, 0.06, DH + 0.95, { bottom: DH - 0.05, seeThrough: true, noStand: true });
  // the planter along the dais's face (S28's band at plan x 3.5–7, z 5.3–6.5): spiky desert plants in a stone trough
  { const x0 = -6.2, x1 = DX1 - (H28 ? 0.3 : 0.15), z0 = DZ1, z1 = DZ1 + 0.8, h = 0.6, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    k.add(rbox(x1 - x0, h, z1 - z0, 0.03), stone, cx, h / 2, cz); k.add(rbox(x1 - x0 + 0.08, 0.1, z1 - z0 + 0.08, 0.04), cap, cx, h + 0.02, cz);
    k.add(rbox(x1 - x0 - 0.2, 0.02, z1 - z0 - 0.2, 0.01), MAT.flat('#6a5440', 0.95), cx, h + 0.075, cz);
    B.col(cx, cz, (x1 - x0) / 2, (z1 - z0) / 2, h + 0.1, { noStand: true });
    for (const [x, s] of [[x0 + 0.55, 1.0], [cx, 1.25], [x1 - 0.55, 0.9]]) k.at(x, h - 0.25, cz, 0, () => pottedPlant(k, { kind: 'spiky', s, potColor: '#4a6a6a' })); }

  // ---- on the dais: LBA2's blowgun test retired (twelve years on the practice room throws the ball): the old blowgun in
  //      a glass case; the School's star on the back wall over it; the lectern the rector greets the new pupils from; two
  //      candle stands
  B.put(-7.4, BZ + 0.5, 0, (kk) => blowgunCase(kk, iron), { y: DH });
  const SY = DH + (H28 ? 2.2 : 2.6);   // (S28-HEIGHTS-2012: under the 7.5 m wall's top)
  k.add(rbox(1.7, 1.7, 0.08, 0.03), cap, -5.0, SY, BZ + 0.04);
  k.add(plane(1.5, 1.5), MAT.map(starDisc(), 0.5, { emissive: '#2a6a6a', emissiveIntensity: 0.5, transparent: true }), -5.0, SY, BZ + 0.09);
  B.put(-4.2, DZ1 - 0.8, Math.PI, (kk) => lectern(kk, cap), { y: DH });
  for (const [x, z] of [[LX + 0.5, DZ1 - 0.5], [-3.3, BZ + 0.45]]) B.put(x, z, 0, (kk) => candleStand(kk, iron), { y: DH });
  k.at(LX + 0.03, DH + 1.6, -5.8 + sb, Math.PI / 2, () => k.add(plane(0.9, 1.3), MAT.paper('#e8d6a8', '#2f5a8a', 'star'), 0, 0, 0));
  // ---- on the raised floor: tall candle stands either side of the study hall's door, the graduates' board on the back
  //      wall to the east (read from before it: story/desertpolish1.js), a candle shelf under it; a bench on the east rim
  //      side; plants in its corners
  // (SCHOOL-1912: one, west of the door, where S28's candle stands: the board and the arrival from the study hall have
  //  the door's east side and its west end)
  for (const x of N ? [S28(55.2, 0)[0]] : [DOORX - 1.3, DOORX + 1.3]) B.put(x, BZ + 0.4, 0, (kk) => candleStand(kk, iron), { y: PH });
  const board = { x: P.board.x, y: PH + 2.0, w: 2.8, h: 1.75 };   // (SCHOOL-1912: where S28's sign hangs, x 60–62)
  k.add(rbox(board.w + 0.2, board.h + 0.2, 0.1, 0.02), MAT.wood('dark'), board.x, board.y, BZ + 0.06);
  k.add(plane(board.w, board.h), MAT.map(K.boardTex(), 0.85), board.x, board.y, BZ + 0.12);
  k.add(rbox(board.w, 0.06, 0.26, 0.01), cap, board.x, PH + 0.9, BZ + 0.14);
  for (const dx of [-1.0, 0, 1.0]) candle(k, board.x + dx, PH + 0.93, BZ + 0.16);
  R.dp1Board = { x: B.cx + board.x, z: B.cz + BZ + 1.1, r: 1.3 };
  B.put(RX - 0.45, -5.9 + sb, -Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'dark' }), { y: PH });
  for (const [x, z] of [[RX - 0.5, BZ + 0.5], [RX - 0.5, NZ1 - (H28 ? 0.7 : 0.5)]]) { k.at(x, PH, z, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.2, potColor: '#2f5a6a' })); B.ccol(x, z, 0.35, PH + 1.0, { noStand: true }); }

  // ---- the west wall: the waiting bench (S28's ledge at plan x 0.6–1.5) either side of the practice room's door, the
  //      pupils' satchels on it; the term's notice board; the hat pegs
  // (SCHOOL-1912: one bench along the whole wall: no door in it, as in S28)
  for (const [z0, z1] of N ? [[DZ1 + 0.9, FZ - 0.8]] : [[DZ1 + 0.9, PRZ - 0.95], [PRZ + 0.95, FZ - 0.8]]) {
    const cz = (z0 + z1) / 2, d = z1 - z0;
    k.add(rbox(0.5, 0.42, d, 0.03), stone, LX + 0.25, 0.21, cz); k.add(rbox(0.6, 0.07, d + 0.06, 0.025), cap, LX + 0.3, 0.455, cz);
    B.col(LX + 0.27, cz, 0.3, d / 2, 0.49, { noStand: true });
  }
  for (const [z, c] of [[-1.4, '#7a4a2a'], [-0.7, '#3a4a6a'], [4.1, '#6a3a3a']]) { k.add(rbox(0.3, 0.26, 0.4, 0.04), MAT.paint(c, 0.7), LX + 0.3, 0.62, z, 0.2); k.add(rbox(0.31, 0.1, 0.3, 0.03), MAT.paint(c, 0.6), LX + 0.31, 0.72, z + 0.06, 0.2); }
  k.at(LX + 0.02, 1.75, N ? NOTICE : -1.0, Math.PI / 2, () => noticeBoard(k, 1.3, 0.85, 28));   // (SCHOOL-1912: at S28's notice board, cells 42, 12–14)
  k.add(rbox(0.08, 0.1, 2.4, 0.02), MAT.wood('dark'), LX + 0.06, 1.75, 5.2);
  for (let i = 0; i < 4; i++) { k.add(cyl(0.02, 0.02, 0.16, 6), iron, LX + 0.14, 1.75, 4.3 + i * 0.6, 0, { rz: Math.PI / 2 }); k.add(new THREE.ConeGeometry(0.17, 0.48, 8), MAT.flat(['#3a4a9a', '#7a3a8a', '#2a6a6a', '#7a3a8a'][i], 0.8), LX + 0.24, 1.9, 4.3 + i * 0.6, 0, { rz: -0.2 }); }
  // ---- the hall's floor: the star inlaid before the dais, a runner from the way in to the stair, a stone basin by the way
  //      in (the pupils wash the sand off), two benches along the east side, lamps
  k.add(plane(2.6, 2.6), MAT.map(K.starTex(), 0.8, { transparent: true }), -3.6, 0.015, 1.8, 0, { rx: -Math.PI / 2 });
  k.at(2.6, 0, 4.0, 0, () => rug(k, 1.5, N ? 7.2 : 9.4, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 3));
  k.add(lathe([[0.001, 0], [0.32, 0], [0.24, 0.5], [0.42, 0.8], [0.46, 0.9], [0.36, 0.92], [0.001, 0.78]], 12), cap, -1.6, 0, 7.6 + sf);
  k.add(new THREE.CircleGeometry(0.34, 16), MAT.flat('#4a9ab0', 0.2), -1.6, 0.86, 7.6 + sf, 0, { rx: -Math.PI / 2 });
  B.ccol(-1.6, 7.6 + sf, 0.46, 0.92, { noStand: true });
  for (const z of N ? [2.2, 5.4] : [2.4, 6.4]) B.put(RX - 0.45, z, -Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  { const pz = N ? 3.8 : 4.4; k.at(RX - 0.5, 0, pz, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.1, potColor: '#4a6a6a' })); B.ccol(RX - 0.5, pz, 0.3, 1.0, { noStand: true }); }
  k.at(LX + 0.6, 0, FZ - 0.5, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.3, potColor: '#2f5a6a' })); B.ccol(LX + 0.6, FZ - 0.5, 0.35, 1.0, { noStand: true });
  // (FIXES-1712d, review 2: the hall's globes on iron brackets on its far walls, two by the practice room's door, two on
  //  the back wall; they hung on 2 m cords from nothing, the rooms being open at the top)
  // (SCHOOL-1912: the west wall's two either side of the notice board; the back wall's east one west of the door, the
  //  board under its old place)
  const GZ = N ? NOTICE : PRZ;
  // (S28-HEIGHTS-2012: the back wall's two over the dais's flight and the raised floor, 2.4 m over their treads)
  for (const [x, y, z, ry] of [[LX + 0.02, 3.1, GZ - 1.55, Math.PI / 2], [LX + 0.02, 3.1, GZ + 1.55, Math.PI / 2], [-0.5, H28 ? 5.6 : 3.9, BZ + 0.02, 0], [N ? 2.3 : 8.6, H28 ? PH + 2.4 : 3.9, BZ + 0.02, 0]]) globeBracket(B, x, y, z, ry, iron);
  // S28's pillars in its south and east walls: low capped stubs where those walls are cut, a lamp on the way in's two
  stub(B, LX - t / 2, FZ + t / 2, 0.9, 0.9, 1.1, stone, cap);
  stub(B, RX + t / 2, FZ + t / 2, 0.9, 0.9, 1.1, stone, cap);
  stub(B, RX + t / 2, -1.5 + sb, 0.9, 0.9, 1.1, stone, cap);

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
  // (FIXES-1712: the long shadow over the hall's west half was the 7.5 m west wall's, cast by the island's sun from the
  //  north-west (environment.js SUN_BASE): the sun from overhead in this room, its walls throw no band across the floor)
  R.indoor = { sunDir: [-0.1, 1, -0.07] };
  B.light('#ffe0b0', 6, 20, 0, 5.2, 2.0); B.light('#ffe0b0', 3.5, 13, 5.0, 4.4, -6.4 + sb); B.light('#9ff0f0', 2.5, 12, -5.6, H28 ? DH + 2.3 : 4.6, -6.6 + sb); B.light('#ffd8a0', 2, 7, POX, 2.4, PO.z1 - 1.8); B.light('#ffe0b0', 3, 12, -5.8, 4.2, N ? 3.0 : 3.6); B.light('#ffe0b0', 3, 12, 2.0, 4.2, 7.2 + sf);
  // ways through
  if (N) {
    // (SCHOOL-1912: S28's two doors at its zones: out at (53.5, 22.5), a row short of the way in's end; the study hall's
    //  in the back wall at (57.5, 0.5), its trigger in the wall's thickness, reached as he walks against the doorway.
    //  Arrivals a step short of S28's spots (he takes a step in): from the valley (55, 21) facing north, from the study
    //  hall (56, 1) facing south)
    const [ox, oz] = S28(53.5, 22.5), [vx, vz] = S28(55, 21), [hx, hz] = S28(56, 1);
    R.exits.push({ x: B.cx + ox, z: B.cz + oz, r: 0.75, to: 'school-out' });
    R.exits.push({ x: B.cx + DOORX, z: B.cz + BZ - 0.4, r: 0.9, room: 'school' });
    R.spawn = { x: B.cx + Math.min(vx, PO.x1 - 0.35), z: B.cz + vz + 0.65, a: Math.PI };
    R.entries = { school: { x: B.cx + hx, z: B.cz + Math.max(hz, BZ + 0.33), a: 0 } };
  } else {
    R.exits.push({ x: B.cx + POX, z: B.cz + PO.z1 - 0.35, r: 0.9, to: 'school-out' });
    R.exits.push({ x: B.cx + DOORX, z: B.cz + BZ + 0.3, r: 0.8, room: 'school' });
    R.exits.push({ x: B.cx + LX + 0.3, z: B.cz + PRZ, r: 0.8, room: 'schoolpractice' });
    R.spawn = { x: B.cx + POX, z: B.cz + PO.z1 - 1.5, a: Math.PI };
    R.entries = { school: { x: B.cx + DOORX, z: B.cz + BZ + 1.5, a: 0 }, schoolpractice: { x: B.cx + LX + 1.5, z: B.cz + PRZ, a: Math.PI / 2 } };
  }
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
  const stone = wears('tavern', 'wall', () => K.stone), rough = MAT.rubble('grey'), cap = wears('tavern', 'cap', () => MAT.stone('grey', 1.4)), dark = MAT.stone('slate', 1.5);
  const floor = wears('tavern', 'floor', () => MAT.tiles('#a7a5a0', '#9a9893', '#3c3c40', false, 6));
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
  k.add(rbox(1.9, 0.04, t + 0.1, 0.01), doorSill('tavern'), DOORX, 0.012, FZ + t / 2);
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
    tableLamp(B, x - 0.14, GH + 0.95, z + 0.1);   // (FIXES-1712d: on the table; it hung on a cord from nothing)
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
  for (const s of [-1, 1]) wallLantern(B, AX + s * 1.05, 2.25, GZ1 + 0.02, 0, MAT.iron());   // (FIXES-1712d: the cellar door lit)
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
    tableLamp(B, x + 0.34, 0.8, z + 0.2);   // (FIXES-1712d: on the table; it hung on a 5 m cord from nothing)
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
  // (FIXES-1712: the gallery's back half lit: four lanterns on its walls and a light by the back wall; the island's sun
  //  from overhead, so the 7 m back and west walls no longer shade the gallery's floor)
  for (const [x, z, ry] of [[-1.8, BZ + 0.02, 0], [2.0, BZ + 0.02, 0], [LX + 0.02, -11.2, Math.PI / 2], [LX + 0.02, -6.4, Math.PI / 2]]) wallLantern(B, x, GH + 2.0, z, ry, MAT.iron());
  B.light('#ffe2b8', 4, 13, 0.5, GH + 2.4, BZ + 2.2);
  R.indoor = { sunDir: [-0.1, 1, -0.07] };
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

// ================================================================ the School's study hall (S27)
// wizards.js's own hall, drawn on LBA2's cell (0.87 m; ours 0.89, S27 36.5 x 34.7 m wall to wall; it was drawn on
// 0.63): every piece at the same cells as before, so the pupils' benches, Hougo's dais, Ker'aooc's corner and the
// remedies' giver move with it (storylife.js SCHOOL_ROOM scales with R161E.school.s); the heights (LBA2's layers, 0.4 m)
// kept. Its pieces handed over by wizards.js (K). New: a bench along each side of the long tables, three more lights;
// the star chest against the back wall at the new cell size (NOTCH-613's rule)
export function buildSchool161(scene, physics, K) {
  const { latticeTex, starFloorTex, gargoylePost, starChest, candleStand, boardTex, starPlaque, DP1, DP4, SCHOOLPIT613 } = K;
  const B = new RoomBuilder(scene, physics, 'school', K.at.x, K.at.z);
  const R = B.room, k = B.k;
  const s = R161E.school.s, L = 0.4, W = 41 * s, D = 39 * s, H = 9.5;   // (LBA2's cell 0.87 m: 0.89, S27's 36.5 x 34.7; the layers kept, 0.4 m)
  const X = (lx) => (lx - 22) * s - W / 2, Z = (lz) => (lz - 3) * s - D / 2;   // (the original's cell → the room's frame)
  const CL = 8 * L, CD = 10 * L, WK = 5 * L, DS = 3 * L;   // classroom, its dais, the walkway, the hall's dais
  R.view = 13.5; R.follow = 0.7; R.music = 'school';   // (MUSIC-BY-PLACE: its own piece, tools/music/tracks/school.py; it had the island through the walls, before that Twinsen's home theme)
  // (the original's walls are a light grey stone: the grey stone texture lightened toward it and lit a little from
  //  within, as Chez Luc's is, so the long wall reads as stone in the hall's dim light)
  const stone = wears('school', 'wall', () => M('sc_stone', () => { const t = TEX.stone('grey'), m = new THREE.MeshStandardMaterial({ map: t, color: '#dcdad6', roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.22 }); m.userData.tile = 2; return m; }));
  const rough = MAT.rubble('grey'), cap = wears('school', 'cap', () => MAT.stone('grey', 1.2)), iron = MAT.iron();
  const flags = wears('school', 'floor', () => MAT.tiles('#8e8c88', '#827f7a', '#3a3a3c', false, 3)), checks = wears('school', 'checks', () => MAT.tiles('#a29f9a', '#6f6d6a', '#3a3a3c', true, 4));
  // (REVIEW-DESERT-ART g: the heaps' stones matte and faceted in the island's own rock tones, three of them; the rubble
  //  texture on smooth balls read as piles of shiny black boulders)
  // (FIXES-1712d, review 2: the broken stones in the walls' own stone, its texture on each facet, darker than the standing
  //  walls (no glow from within): plain grey facets read as crude untextured low-poly heaps)
  const rockM = ['#b0aeaa', '#9c9a96', '#bcb8b2'].map((c, i) => M('sc_rubble161d' + i, () => { const m = new THREE.MeshStandardMaterial({ map: TEX.stone('grey'), color: c, roughness: 0.95, flatShading: true }); m.userData.tile = 2; return m; }));
  const ruin = M('sc_ruin161d', () => { const m = new THREE.MeshStandardMaterial({ map: TEX.stone('grey'), color: '#b4b0aa', roughness: 0.92 }); m.userData.tile = 2; return m; });
  const glass = MAT.map(latticeTex(), 0.3, { emissive: '#3fb8a8', emissiveIntensity: 0.8, emissiveMap: latticeTex() });
  const DOORX = (X(56) + X(61)) / 2, DOORW = X(61) - X(56);
  const WINS = [35, 39, 43, 47, 51, 55, 59];
  B.shell({ floor: flags, slab: rough, body: stone, low: stone, rail: iron, cap, H, t: 0.6, dado: 0.8, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: DOORX, w: DOORW }],
    back: WINS.map((lx) => ({ kind: 'window', at: X(lx), w: 1.4, h: 3.4, y0: 4.2, glass, frame: cap, sill: cap, mullion: iron, lining: stone })) });
  // (each window's round head: teal glass in a stone arch)
  for (const lx of WINS) {
    k.add(new THREE.CircleGeometry(0.7, 16, 0, Math.PI), glass, X(lx), 7.6, -D / 2 + 0.02);
    k.add(new THREE.TorusGeometry(0.76, 0.08, 5, 16, Math.PI), cap, X(lx), 7.6, -D / 2 + 0.05);
  }
  // a solid of cells [lx0, lx1) × [lz0, lz1) up to top, its top paved
  // (REVIEW-DESERT-ART d: a side against the room's left, right or back wall runs 0.3 m into the wall, so its face is
  //  not in the wall's own plane, where the two textures fought)
  const block = (lx0, lz0, lx1, lz1, top, face, pave, extra = {}) => {
    const x0 = X(lx0) - (lx0 === 22 ? 0.3 : 0), x1 = X(lx1) + (lx1 === 63 ? 0.3 : 0), z0 = Z(lz0) - (lz0 === 3 ? 0.3 : 0), z1 = Z(lz1), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    k.add(rbox(x1 - x0, top, z1 - z0, 0.03), face, cx, top / 2, cz);
    if (pave) k.add(rbox(x1 - x0 - 0.04, 0.02, z1 - z0 - 0.04, 0.005), pave, cx, top + 0.005, cz);
    return B.col(cx, cz, (x1 - x0) / 2 + 0.06, (z1 - z0) / 2 + 0.06, top, extra);   // (6 cm over each edge: abutting blocks shrink 5 cm each under groundAt and left a 10 cm seam to fall into)
  };
  // rough rock lumps over cells [lx0, lx1) × [lz0, lz1), from y0 up to about top: they stand as one solid
  const rocks = (lx0, lz0, lx1, lz1, y0, top, seed = 1, scree = '') => {
    let r = seed * 9301 + 49297; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const x0 = X(lx0), x1 = X(lx1), z0 = Z(lz0), z1 = Z(lz1);
    // (FIXES-1712: a heap of broken stone: the big blocks at its foot, smaller ones up it in courses drawn in from its
    //  edges, the top near `top`, scree round its foot; no stone taller than it is wide. Stretched balls up to 2 m tall
    //  stood here and read as eggs)
    // (FIXES-1712d: the stones at most 0.6 m, more of them: broken blocks of the wall, not boulders)
    const w = x1 - x0, d = z1 - z0, Ht = top - y0, layers = Math.max(1, Math.round(Ht / 0.4)), lh = Ht / layers, sz0 = Math.min(w * d > 60 ? 1 : 0.6, (Math.min(w, d) + 0.3) / 2);   // (the old pit's floor of rock, ?schoolpit613=old, keeps its big ones)
    for (let l = 0; l < layers; l++) {
      const inset = Math.max(0, Math.min(l * 0.28, Math.min(w, d) / 2 - 0.35)), y = y0 + l * lh;
      const ax = x0 + inset, aw = w - 2 * inset, az = z0 + inset, ad = d - 2 * inset;
      const cnt = Math.max(1, Math.round(aw * ad / (0.75 * sz0 * sz0)));
      for (let i = 0; i < cnt; i++) {
        const s0 = sz0 * (0.75 + rnd() * 0.55 - l * 0.05), sy = Math.min(s0 * (0.55 + rnd() * 0.3), lh * 1.7);
        const x = ax + Math.min(0.2, aw / 2) + rnd() * Math.max(0, aw - 0.4), z = az + Math.min(0.2, ad / 2) + rnd() * Math.max(0, ad - 0.4);
        k.add(i % 3 === 1 ? stoneG(i + l * 7 + seed) : blockG(), rockM[(i + l) % 3], x, y + sy * 0.32, z, rnd() * 6.28, { rx: (rnd() - 0.5) * 0.5, rz: (rnd() - 0.5) * 0.5, sx: s0 * (1 + rnd() * 0.3), sy, sz: s0 * (0.9 + rnd() * 0.3) });
      }
    }
    for (let i = 0, ns = Math.round((w + d) * 1.4); i < ns; i++) {   // (the scree, on the sides whose floor is at y0: `scree`)
      const t = rnd() * 2 * (w + d), o = -0.05 + rnd() * 0.3, s0 = 0.22 + rnd() * 0.2;
      const [x, z, side] = t < w ? [x0 + t, z0 - o, 'n'] : t < w + d ? [x1 + o, z0 + t - w, 'e'] : t < 2 * w + d ? [x1 - (t - w - d), z1 + o, 's'] : [x0 - o, z1 - (t - 2 * w - d), 'w'];
      if (!scree.includes(side)) continue;
      k.add(stoneG(i + 3), rockM[i % 3], x, y0 + s0 * 0.12, z, rnd() * 6.28, { sx: s0 * 1.2, sy: s0 * 0.6, sz: s0 });
    }
    B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, top, { noStand: true });
    // (SOFTLOCK-VK613: a heap is a solid he never stands on, so a jump that came down over it fell in, to the floor under
    //  it: from the classroom onto the heap by the back wall and onto the one by the stair, whose push out could put him
    //  over the edge into the pit. Over every heap an unseen block up to the pit wall's height: no jump comes down on
    //  one. ?schoolpit613=old)
    if (SCHOOLPIT613) B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 6.6, { bottom: top, seeThrough: true, noStand: true, noBall: true, camSkip: true, noCamOcc: true });
  };

  // --- the classroom, 2.2 m up in the back left corner; the pit of rock in front of it (out of reach)
  block(29, 3, 40, 18, CL, rough, checks);   // (from the dais's side on: under the dais its faces lay in the dais's own)
  if (!SCHOOLPIT613) {
    B.col((X(22) + X(40)) / 2, Z(18) + 0.04, (X(40) - X(22)) / 2, 0.05, CL + 1.1, { seeThrough: true, noStand: true });   // (its open edge: no fall into the pit)
    k.add(rbox(X(42) - X(22), 0.04, Z(42) - Z(18), 0.01), MAT.rubble('slate'), (X(22) + X(42)) / 2, 0.02, (Z(18) + Z(42)) / 2);
    rocks(22, 18, 42, 42, 0, 1.3, 3);
  } else {
    // (SOFTLOCK-VK613, the tester Vkurbs, v229: "after falling here, there is no way back ... I ended up clipping underneath
    //  the hallway". The unseen rail along the edge stood 1.1 m over the classroom's floor: 0.3 m over the teacher's dais
    //  beside it, so he walked off the dais into the pit, and a jump from the classroom or the stair's foot cleared it.
    //  Down there the rocks were one solid never stood on: its push and the classroom's held him, and took him in under
    //  the classroom's floor. Now:
    //  - the rail as it was, and over it an unseen wall to 6.6 m (over the dais's highest jump), along the whole edge from
    //    the left wall to the walkway's ridge, open only at a stair's head; the ball passes over the rail as before, and
    //    the camera does not see the wall (camSkip);
    //  - the pit's floor is the top of its rubble, 1.3 m up, as the rocks' top was, its boulders sunk into it;
    //  - a rough stair of four steps climbs from it to the classroom's edge, at the classroom's right end, 1.8 m wide (the
    //    wall's gap as wide: walked at from the classroom on a slant, he is not held at its side). ?schoolpit613=old)
    const PY = CL - 4 * 0.47, SX = X(38.5), TOPW = 6.6, HW = 0.9;
    const xL = X(22) - 0.3, xR = X(43), o0 = SX - HW, o1 = SX + HW;
    for (const [a, b] of [[xL, o0], [o1, xR]]) {
      B.col((a + b) / 2, Z(18) + 0.04, (b - a) / 2, 0.05, CL + 1.1, { seeThrough: true, noStand: true });
      B.col((a + b) / 2, Z(18) + 0.04, (b - a) / 2, 0.05, TOPW, { bottom: CL + 1.1, seeThrough: true, noStand: true, noBall: true, camSkip: true, noCamOcc: true });
    }
    // (ROOMS-161e: its top paved in big slate flags, not the rubble's dots: at this size the pit read as a smudge)
    k.add(rbox(X(42) - xL, PY, Z(42) - Z(18), 0.02), rough, (xL + X(42)) / 2, PY / 2, (Z(18) + Z(42)) / 2);
    k.add(rbox(X(42) - xL - 0.04, 0.02, Z(42) - Z(18) - 0.04, 0.005), MAT.stone('slate', 1.6), (xL + X(42)) / 2, PY + 0.008, (Z(18) + Z(42)) / 2);
    B.col((xL + X(42)) / 2, (Z(18) + Z(42)) / 2, (X(42) - xL) / 2 + 0.06, (Z(42) - Z(18)) / 2, PY);
    // FIXES-1712: twelve years on the old rock pit is the School's yard for its stores (it was an empty paved square
    //   with boulders on it): crates and barrels along the west wall, the spare desks and benches from the years it took
    //   more pupils under the classroom's face, the slates, the term's deliveries under roped tarps, a handcart, sacks,
    //   lantern posts and two lamps of its own. The stair's foot and a way from it kept clear
    yard(B, { PY, x0: X(22), z0: Z(18), x1: X(42), z1: Z(42), iron, rockM });
    // the stair: four rough steps of 0.47 m out from the classroom's face, its top step level with the classroom
    for (let i = 1; i <= 4; i++) {
      const top = PY + i * (CL - PY) / 4, z = Z(18) + (4 - i + 0.5) * 0.62;
      k.add(rbox(2 * HW, top, 0.64, 0.04), rough, SX, top / 2, z);
      k.add(rbox(2 * HW + 0.06, 0.06, 0.68, 0.02), cap, SX, top - 0.025, z);
      B.col(SX, z, HW, 0.31 + 0.06, top);
    }
    // (its sides closed by unseen walls as high as the edge's: the way in is down its steps, not off its side, 1.9 m from
    //  the top one; the way out is up them from the pit's floor)
    for (const sx of [-1, 1]) B.col(SX + sx * (HW + 0.05), Z(18) + 2 * 0.62, 0.05, 2 * 0.62, TOPW, { seeThrough: true, noStand: true, noBall: true, camSkip: true, noCamOcc: true });
  }
  // the teacher's dais along the left wall, one step up from the classroom in its middle
  block(22, 3, 29, 18, CD, cap, flags);
  block(29, 8, 30, 13, CL + L, cap, flags);
  k.add(plane(2.2, 2.2), MAT.map(starFloorTex(), 0.8, { transparent: true }), X(25.5), CD + 0.02, Z(13.5), 0, { rx: -Math.PI / 2 });
  B.put(X(27.5), Z(9), 0, (kk) => { table(kk, { w: 1.0, d: 0.9, h: 0.75, pal: 'dark' }); kk.add(rbox(1.1, 0.04, 1.0, 0.01), MAT.cloth('#a01818', '#7a1010'), 0, 0.76, 0); for (const sx of [-1, 1]) kk.add(rbox(0.04, 0.3, 1.0, 0.01), MAT.cloth('#a01818', '#7a1010'), sx * 0.55, 0.62, 0); return { hw: 0.55, hd: 0.5, top: 0.8 }; }, { y: CD });
  k.at(X(27.5), CD + 0.78, Z(9), 0, () => { jar(k, 0.1, 0, 0, 'bottle', '#3a3a5a', 1.2); candle(k, -0.25, 0, 0.15); });
  for (const lz of [5, 16]) B.put(X(22) + 0.3, Z(lz), Math.PI / 2, (kk) => bench(kk, { w: 1.3, pal: 'dark' }), { y: CD });
  // two rows of three benches facing the dais
  for (const lz of [5, 15.5]) for (const lx of [33.5, 35.5, 37.5]) B.put(X(lx), Z(lz), Math.PI / 2, (kk) => bench(kk, { w: 1.3, pal: 'dark' }), { y: CL });
  // (ROOMS-161e: a writing desk before each bench, a book and an ink bottle on it: Tabata's pupils write)
  for (const lz of [5, 15.5]) for (const [i, lx] of [33.5, 35.5, 37.5].entries()) {
    B.put(X(lx) - 0.68, Z(lz), Math.PI / 2, (kk) => table(kk, { w: 1.3, d: 0.42, h: 0.66, pal: 'dark' }), { y: CL });
    k.at(X(lx) - 0.68, CL + 0.66, Z(lz), Math.PI / 2, () => { bookStack(k, -0.3, 0, 0, 1, i * 3 + lz); jar(k, 0.25, 0, 0.05, 'bottle', '#2a3a5a', 0.6); });
  }
  // the blackboard on the back wall, over the dais's corner
  k.add(rbox(3.4, 1.8, 0.1, 0.02), MAT.wood('dark'), X(31), CL + 2.2, -D / 2 + 0.06);
  k.add(plane(3.2, 1.6), MAT.map(boardTex(), 0.9), X(31), CL + 2.2, -D / 2 + 0.12);
  // the arch between two columns in the left wall, two round star windows beside it
  // (SCHOOL-1912: the arch is S27's door to the practice room (its zone cells 21, 9–12; LBA2's two door leaves there):
  //  its columns a little apart, the doorway between them, his arrival from the practice room at its north end)
  const WEST = SCHOOL1912 && DP1, A0 = WEST ? 8.5 : 9, A1 = 12.5;
  const pillar = lathe([[0.001, 0], [0.32, 0], [0.3, 0.15], [0.24, 0.26], [0.24, 3.0], [0.31, 3.15], [0.32, 3.3], [0.001, 3.3]], 12);
  for (const lz of [A0, A1]) { k.add(pillar, cap, X(22) + 0.32, CD, Z(lz)); B.ccol(X(22) + 0.32, Z(lz), 0.3, CD + 3.3); }
  if (!k.at(X(22), CD, (Z(A0) + Z(A1)) / 2, Math.PI / 2, () => wayOnWall(k, { w: Z(A1) - Z(A0) - 0.36, h: 3.3, arch: true, t: 0.6, side: 1, place: 'school' })))   // (DOORS-2312: the practice room's floor in its lamplight, no flat dark sheet)
    k.add(plane(Z(A1) - Z(A0) - 0.5, 3.2), MAT.flat('#141618', 0.95), X(22) + 0.02, CD + 1.6, (Z(A0) + Z(A1)) / 2, Math.PI / 2);
  k.add(new THREE.TorusGeometry((Z(A1) - Z(A0)) / 2, 0.18, 6, 18, Math.PI), cap, X(22) + 0.24, CD + 3.3, (Z(A0) + Z(A1)) / 2, Math.PI / 2);
  if (WEST) k.add(rbox(0.6, 0.04, Z(A1) - Z(A0) - 0.6, 0.01), cap, X(22) + 0.3, CD + 0.02, (Z(A0) + Z(A1)) / 2);   // (its threshold)
  const plq = MAT.map(starPlaque('#1a6a6a'), 0.4, { transparent: true, emissive: '#2a8a8a', emissiveIntensity: 0.7 });
  for (const lz of [6.2, 15.3]) k.add(plane(1.4, 1.4), plq, X(22) + 0.03, CD + 2.6, Z(lz), Math.PI / 2);

  // --- the stair down to the walkway, the rocks either side of it
  for (let i = 0; i < 3; i++) {
    const top = CL - L * (i + 1), x = X(40 + i) + s / 2, z0 = Z(8), z1 = Z(13);
    k.add(rbox(s + 0.02, top, z1 - z0, 0.015), stepMat(cap), x, top / 2, (z0 + z1) / 2);
    B.col(x, (z0 + z1) / 2, s / 2 + 0.12, (z1 - z0) / 2, top, { stair: true });   // (+0.12: the steps overlap each other and the floor at their top under groundAt's 5 cm shrink)
  }
  rocks(40, 3, 47, 8, CL - 0.3, CL + 0.6, 5);
  rocks(40, 13, 43, 18, WK, CL + 0.6, 7, 'e');

  // --- the walkway along the ridge of rock, 1.35 m up, to the front; the stair down into the hall near its end
  block(43, 8, 46, 41, WK, stone, flags);
  block(43, 41, 47, 42, WK + 0.9, rough, null, { noStand: true });   // (its front parapet)
  const RIDGE = WK + 2.4;   // (the ridge of rock between the walkway and the pit)
  // (FIXES-1712d: the old wall between the walkway and the yard, broken down to this height: its face in the walls'
  //  stone (it was the black cobble), a course of dressed stones still along most of its top, the broken stones of the
  //  rest low on it: its top was a ragged row of boulders)
  k.add(rbox(X(43) - X(42) + 0.1, RIDGE, Z(42) - Z(18), 0.06), ruin, (X(42) + X(43)) / 2, RIDGE / 2, (Z(18) + Z(42)) / 2);
  for (const [a, b] of [[18.4, 23.5], [26.5, 31.2], [34.0, 41.6]]) k.add(rbox(X(43) - X(42) + 0.16, 0.16, Z(b) - Z(a), 0.03), cap, (X(42) + X(43)) / 2, RIDGE + 0.06, (Z(a) + Z(b)) / 2);
  B.col((X(42) + X(43)) / 2, (Z(18) + Z(42)) / 2, (X(43) - X(42)) / 2 + 0.05, (Z(42) - Z(18)) / 2, RIDGE, { noStand: true });
  rocks(42, 23.5, 43, 26.5, RIDGE - 0.3, RIDGE + 0.35, 11);
  rocks(42, 31.2, 43, 34.0, RIDGE - 0.3, RIDGE + 0.3, 17);
  // (the stones that fell from it, low along its foot on the walkway's side, as the wall's; the walkway kept clear)
  for (let i = 0; i < 9; i++) { const z = Z(19 + i * 2.6), s0 = 0.22 + (i % 3) * 0.06; k.add(stoneG(i + 2), rockM[i % 3], X(43) + 0.12, WK + s0 * 0.25, z, i * 1.7, { sx: s0 * 1.2, sy: s0 * 0.6, sz: s0 }); }
  // the iron fence on its open side, broken where the stair goes down
  const FX = X(46) - 0.04, SZ0 = Z(35), SZ1 = Z(39);
  for (const [z0, z1] of [[Z(8), SZ0], [SZ1, Z(41)]]) {
    k.at(0, WK, 0, 0, () => railing(k, [[FX, z0], [FX, z1]], { h: 1.0, mat: iron, step: 0.35 }));
    B.col(FX, (z0 + z1) / 2, 0.06, (z1 - z0) / 2, WK + 1.0, { seeThrough: true, noStand: true });
  }
  for (let i = 0; i < 4; i++) {
    const top = WK - L * (i + 1), x = X(46 + i) + s / 2;
    k.add(rbox(s + 0.02, top, SZ1 - SZ0, 0.015), stepMat(cap), x, top / 2, (SZ0 + SZ1) / 2);
    B.col(x, (SZ0 + SZ1) / 2, s / 2 + 0.12, (SZ1 - SZ0) / 2, top, { stair: true });
  }
  for (const z of [SZ0, SZ1]) {
    railing(k, [[X(46), z], [X(50), z]], { h: 0.9, mat: iron, step: 0.4 });
    B.col((X(46) + X(50)) / 2, z, (X(50) - X(46)) / 2, 0.05, WK + 0.9, { seeThrough: true, noStand: true });
  }
  // gargoyle posts at the stair's head, globe lamps at the walkway's front end
  for (const z of [SZ0, SZ1]) k.at(FX, WK, z, -Math.PI / 2, () => gargoylePost(k, cap, iron));
  for (const z of [Z(39.6), Z(40.6)]) {
    k.add(cyl(0.14, 0.18, 1.2, 10), stone, X(43) + 0.3, WK + 0.6, z);
    k.add(sphere(0.2, 14, 10), MAT.glow('#bff4ff', '#7fd8ff', 1.3), X(43) + 0.3, WK + 1.4, z);
    B.ccol(X(43) + 0.3, z, 0.18, WK + 1.6, { noStand: true });
  }
  B.put(X(44), Z(9.5), 0, (kk) => barrel(kk, { r: 0.32, h: 0.85, pal: 'dark' }), { y: WK });

  // --- the hall's dais at the back, the stepped pyramid up to it, the rocks where it meets the walkway
  block(47, 3, 63, 11, DS, stone, flags);
  block(50, 11, 60, 16, L, cap, flags); block(51, 11, 59, 15, 2 * L, cap, flags); block(52, 11, 58, 14, DS, cap, flags);
  rocks(47, 3, 50, 10, DS, WK + 1.4, 13, 'es');
  // (NOTCH-613: the star chest stood 0.69 m off the back wall: a slot narrower than him behind it, held at both its ends
  //  (5607.5, -11.9; 5608.9, -11.9). Against the wall now. ?notch613=old)
  B.put(X(55.5), Z(3) + 0.33, 0, (kk) => starChest(kk), { y: DS });
  for (const [lx, lz] of [[52, 5], [59.5, 5], [53, 10], [58, 10]]) B.put(X(lx), PLACES && lz === 5 ? Z(3) + 0.4 : Z(lz), 0, (kk) => candleStand(kk, iron), { y: DS });
  B.put(X(45.5), Z(8.7), 0, (kk) => candleStand(kk, iron), { y: WK });
  // (ROOMS-161e: the masters' table on the dais, where the dining hall's high table stood: four chairs behind it facing
  //  the hall, the term's registers, candles; off the pyramid's head and the way round to the star chest)
  B.put(X(55), Z(7.6), 0, (kk) => table(kk, { w: 3.4, d: 0.9, h: 0.8, pal: 'dark' }), { y: DS });
  k.add(rbox(3.5, 0.03, 1.0, 0.01), MAT.cloth('#2a4a6a', '#1a3050'), X(55), DS + 0.815, Z(7.6));
  for (const dx of [-1.2, -0.4, 0.4, 1.2]) B.put(X(55) + dx, Z(7.6) - 0.75, 0, (kk) => chair(kk, { pal: 'dark', cushion: '#2a4a6a' }), { y: DS });
  k.at(X(55), DS + 0.83, Z(7.6), 0, () => { ledger(k, -1.0, 0, 0.05, 0.1, '#7a2a22'); ledger(k, 0.6, 0, 0.0, -0.1, '#2a4a6a'); bookStack(k, 1.3, 0, -0.1, 3, 7); candle(k, -0.2, 0, -0.2); candle(k, 0.2, 0, -0.2); });   // (in the walkway's back corner, off the way to the stair)

  // --- the dining hall: eight long tables, two to a row, with bowls, bottles and candles (DESERT-POLISH-4: books, ledgers, ink, candles)
  const rows = [[19, [[48, 52], [54, 62]]], [23, [[48, 56], [58, 62]]], [27, [[48, 56], [58, 62]]], [31, [[48, 52], [54, 62]]]];
  let seed = 0;
  for (const [lz, runs] of rows) for (const [a, b] of runs) {
    const x = (X(a) + X(b)) / 2, z = Z(lz) + s, w = X(b) - X(a) - 0.2, sd = seed;
    B.put(x, z, 0, (kk) => table(kk, { w, d: 0.78, h: 0.8, pal: 'dark' }));
    // (ROOMS-161e: a bench along each side, short of the ends: the long tables are sat at)
    for (const sz of [-1, 1]) B.put(x, z + sz * 0.66, sz > 0 ? Math.PI : 0, (kk) => bench(kk, { w: w - 1.0, pal: 'dark' }));
    k.at(x, 0.8, z, 0, () => {
      for (let i = 0; i < Math.floor(w / 0.6); i++) {
        const px = -w / 2 + 0.35 + i * 0.6, kind = (i + sd) % 4;
        // (DESERT-POLISH-4: the hall the School studies in (the owner: the study hall), its long tables laid for study:
        //  books and open ledgers where bowls stood, the ink bottles and the candles kept. ?desertpolish4=old: bowls)
        if (kind === 0) { if (DP4) bookStack(k, px, 0, 0.1, 2 + (i % 2), sd * 5 + i); else plate(k, px, 0, 0.12, 0, '#c89a6a', 0.13, false); }
        else if (kind === 1) jar(k, px, 0, -0.1, 'bottle', ['#3a7a8a', '#6a8a9a', '#2f6f74'][sd % 3], 1.1);
        else if (kind === 2) { if (DP4) ledger(k, px, 0, -0.06, ((i + sd) % 3 - 1) * 0.12, ['#7a2a22', '#2a4a6a', '#4a5a2a'][(i + sd) % 3]); else plate(k, px, 0, -0.08, 0, '#a07a5a', 0.12, false); }
        else candle(k, px, 0, 0.1);
      }
    });
    seed++;
  }
  // Ker'aooc's corner by the door: a cot and her cabinet of remedies
  B.put(X(61.5), Z(37.5), 0, (kk) => { kk.add(rbox(0.95, 0.45, 2.0, 0.06), MAT.wood('honey'), 0, 0.22, 0); kk.add(rbox(0.9, 0.12, 1.9, 0.05), MAT.cloth('#e8e2d0', '#c8c0a8'), 0, 0.5, 0); kk.add(rbox(0.6, 0.1, 0.36, 0.05), MAT.cloth('#f4f0e4', '#d8d0c0'), 0, 0.6, -0.72); kk.add(rbox(0.94, 0.06, 0.6, 0.03), MAT.cloth('#3a6a8a', '#2a4a6a'), 0, 0.58, 0.6); return { hw: 0.48, hd: 1.0, top: 0.56 }; });
  // (PLACE-1: 0.3 m on along the wall: the long table's end stood 10 cm into the cabinet)
  B.put(X(62) - 0.25, Z(33.5) + 0.3, -Math.PI / 2, (kk) => {
    kk.add(rbox(1.6, 1.9, 0.4, 0.03), MAT.wood('dark'), 0, 0.95, 0);
    // (ROOMS-161e: its back to the room's open side: framed and panelled, a cornice and a plinth, as a cabinet's back is)
    kk.add(rbox(1.7, 0.1, 0.48, 0.02), MAT.wood('dark'), 0, 1.93, 0); kk.add(rbox(1.66, 0.12, 0.44, 0.02), MAT.wood('dark'), 0, 0.06, 0);
    for (const px of [-0.4, 0.4]) kk.add(rbox(0.66, 1.5, 0.03, 0.02), MAT.wood('honey'), px, 0.98, -0.205);
    for (const y of [0.6, 1.1, 1.6]) for (let i = 0; i < 4; i++) jar(kk, -0.55 + i * 0.37, y, 0.22, i % 2 ? 'jar' : 'bottle', ['#6ab84a', '#c8a050', '#3a7a8a', '#b85a8a'][i], 0.8);
    return { hw: 0.8, hd: 0.2, top: 1.9 };
  });
  B.giver('sm_remedies', X(61.2), Z(32), ['life', 'life', 'magic'], 1, { r: 1.1 });
  readingCorner(B, { cap, iron });
  // the door's stone frame in the front
  // (FLICKER-142: each side 1.5 cm wider into the doorway, past the rim's cut end: their faces stood 5 mm apart)
  // (ROOMS-161e: the near wall's door as its rim is cut: two capped posts 1.2 m high with a globe lamp each, no lintel;
  //  a frame 3.9 m high stood between the camera and him as he came in)
  for (const sx of [-1, 1]) {
    const x = DOORX + sx * (DOORW / 2 + 0.2625);
    k.add(rbox(0.565, 1.2, 0.75, 0.03), cap, x, 0.6, D / 2 + 0.3); k.add(rbox(0.68, 0.1, 0.86, 0.03), cap, x, 1.25, D / 2 + 0.3);
    k.add(cyl(0.05, 0.05, 0.25, 8), iron, x, 1.42, D / 2 + 0.3); k.add(sphere(0.16, 12, 8), MAT.glow('#bff4ff', '#7fd8ff', 1.3), x, 1.66, D / 2 + 0.3);
    B.col(DOORX + sx * (DOORW / 2 + 0.27), D / 2 + 0.3, 0.28, 0.38, 1.3);
  }
  k.add(rbox(DOORW, 0.04, 0.6, 0.01), cap, DOORX, 0.02, D / 2 + 0.3);
  if (WEST) {
    // (SCHOOL-1912: S27's doors at its zones, their triggers at the doorway's line: the entrance hall's (58.5, 42.5), the
    //  practice room's in the west wall (21.5, 10.5; at the wall's face, where he can reach), from the rector's dais only. Arrivals a step short of S27's: from
    //  the hall (57, 41) facing north, from the practice room (22, 9) facing east)
    R.exits.push({ x: B.cx + DOORX, z: B.cz + D / 2 + 0.1, r: 0.7, room: 'schoolfoyer' });
    R.exits.push({ x: B.cx + X(22) - 0.1, z: B.cz + Z(10.5), r: 0.9, y: CD, room: 'schoolpractice' });
    R.spawn = { x: B.cx + X(57), z: B.cz + D / 2 - 0.75, a: Math.PI };
    R.entries = { schoolfoyer: { ...R.spawn }, schoolpractice: { x: B.cx + X(22) + 0.35, z: B.cz + Z(9.2), a: Math.PI / 2 } };
  } else {
    R.exits.push(DP1 ? { x: B.cx + DOORX, z: B.cz + D / 2 - 0.3, r: 0.9, room: 'schoolfoyer' } : { x: B.cx + DOORX, z: B.cz + D / 2 - 0.3, r: 0.9, to: 'school-out' });   // (DESERT-POLISH-1: out into the entrance hall)
    R.spawn = { x: B.cx + DOORX, z: B.cz + D / 2 - 1.7, a: Math.PI };
    R.entries = { schoolfoyer: { ...R.spawn } };
  }

  B.light('#ffe0b0', 7, 24, X(55), 6.0, Z(24)); B.light('#ffe0b0', 4, 16, X(55), 5.0, Z(34)); B.light('#ffe0b0', 3, 14, X(44.5), WK + 3.0, Z(26)); B.light('#ffe0b0', 5, 16, X(31), CL + 3.2, Z(10)); B.light('#9ff0f0', 3, 18, X(48), 6.2, Z(6)); B.light('#ffd8a0', 3, 10, X(55), DS + 2.0, Z(6));
  // (FIXES-1712: the classroom as light as the study hall: four lanterns on its walls and a light over its benches; the
  //  island's sun from overhead, so the 9.5 m walls no longer throw the classroom and the yard into their shadow)
  for (const [x, z, y, ry] of [[-7.75, -D / 2 + 0.02, CL + 2.3, 0], [-4.9, -D / 2 + 0.02, CL + 2.3, 0], [-W / 2 + 0.02, Z(4.5), CD + 2.2, Math.PI / 2], [-W / 2 + 0.02, Z(17), CD + 2.2, Math.PI / 2]]) wallLantern(B, x, y, z, ry, iron);
  B.light('#ffe0b0', 4, 14, X(35), CL + 2.6, Z(13));
  R.indoor = { sunDir: [-0.1, 1, -0.07] };
  R.npcSpots = {
    magus: { x: B.cx + X(26), z: B.cz + Z(11), a: Math.PI / 2 },
    keraooc: { x: B.cx + X(60), z: B.cz + Z(35.5), a: -Math.PI / 2 },
  };
  return B.finish();
}
// ---------------------------------------------------------------- FIXES-1712: the study hall's yard and lamps
// the School's yard in the old rock pit (its floor at PY; the box x0…x1 × z0…z1, room metres): what each piece is and
// where it stands; every piece solid, none on the stair's foot (x −5.4…−1.7, z < 1.2) or the way south from it
function yard(B, { PY, x0, z0, x1, z1, iron, rockM }) {
  const k = B.k, at = { y: PY }, W0 = x0 + 0.75;
  const put = (x, z, ry, fn) => B.put(x, z, ry, fn, at);
  // along the west wall: crates, two high in places, and barrels
  for (const [z, n, s] of [[-2.4, 2, 0.75], [-1.1, 1, 0.6], [0.4, 2, 0.7], [9.4, 2, 0.75], [10.8, 1, 0.65], [12.0, 2, 0.6]]) put(W0, z, (z * 7) % 0.4 - 0.2, (kk) => { const f = crate(kk, s, { pal: 'honey' }); if (n > 1) kk.at(0.03, s, -0.02, 0.15, () => crate(kk, s * 0.85, { pal: 'pale' })); return f && { ...f, top: s * (n > 1 ? 1.85 : 1) }; });
  for (const z of [2.3, 3.1, 15.6, 16.4]) put(W0 - 0.1, z, 0, (kk) => barrel(kk, { r: 0.34, h: 0.9, pal: 'dark' }));
  // under the classroom's face: the spare pupils' desks, a bench upside down on each, and a stack of benches
  for (const x of [-16.0, -14.2, -12.4, -10.6]) put(x, z0 + 0.45, 0, (kk) => storedDesk(kk));
  put(-8.6, z0 + 0.4, 0, (kk) => { for (let i = 0; i < 4; i++) kk.at(0, i * 0.12, 0, (i % 2) * 0.06, () => { kk.add(rbox(1.4, 0.05, 0.3, 0.01), MAT.wood('dark'), 0, 0.035, 0); for (const sx of [-1, 1]) kk.add(rbox(0.05, 0.07, 0.28, 0.01), MAT.wood('dark'), sx * 0.58, 0.07, 0); }); return { hw: 0.72, hd: 0.18, top: 0.55 }; });
  // the term's deliveries under roped tarps, the slates on a pallet, sacks, a handcart
  put(-11.4, 3.6, 0.1, (kk) => tarpStack(kk, 3.2, 2.3, 1.3, '#7a7350'));
  put(-8.2, 10.4, -0.15, (kk) => tarpStack(kk, 2.6, 2.0, 1.1, '#5a6a62'));
  put(-14.6, 13.8, 0.2, (kk) => tarpStack(kk, 2.3, 1.9, 0.95, '#7a6a4a'));
  put(-14.4, 7.4, 0.15, (kk) => slateStack(kk));
  put(...(PLACES ? [-9.2, 3.9] : [-9.6, 6.9]), 0.4, (kk) => sackPile(kk, { seed: 9 }));   // (PLACES-2512: beside the deliveries, not alone in the yard's middle)
  put(-3.9, 12.2, -0.3, (kk) => sackPile(kk, { seed: 12 }));
  put(-6.4, 5.4, 0.45, (kk) => handcart(kk));
  for (const [x, z, s] of [[-5.2, 15.9, 0.7], [-11.2, 16.0, 0.65], [-2.0, 5.2, 0.6]]) put(x, z, 0.3, (kk) => crate(kk, s, { pal: 'honey' }));
  for (const z of [8.6, 9.4]) put(-1.5, z, 0, (kk) => barrel(kk, { r: 0.32, h: 0.85, pal: 'dark' }));
  // the pit's old boulders, broken and swept into a heap by the south rim; a stack of planks by the desks
  put(-8.4, 15.7, 0.2, (kk) => { for (let i = 0; i < 14; i++) { const a = i * 2.39, r = (i % 5) * 0.2, s = 0.62 - (i % 5) * 0.07; kk.add(stoneG(i), rockM[i % 3], Math.cos(a) * r * 1.4, (i % 5 === 0 ? 0.42 : 0.18) + (4 - i % 5) * 0.04, Math.sin(a) * r * 0.8, a, { sx: s * 1.2, sy: s * 0.7, sz: s }); } return { hw: 1.1, hd: 0.7, top: 0.8 }; });
  put(-13.0, 1.4, 0.1, (kk) => { for (let i = 0; i < 6; i++) kk.add(rbox(2.4, 0.06, 0.26, 0.01), MAT.wood(i % 2 ? 'honey' : 'pale'), 0, 0.12 + i * 0.065, (i % 3 - 1) * 0.27); for (const x of [-0.9, 0, 0.9]) kk.add(rbox(0.1, 0.09, 0.9, 0.01), MAT.wood('dark'), x, 0.045, 0); return { hw: 1.2, hd: 0.45, top: 0.5 }; });
  // its lamps: four lantern posts, two lights over it
  for (const [x, z] of [[-6.6, 1.8], PLACES ? [x0 + 0.6, 4.9] : [-15.4, 4.9], [-12.6, 10.6], [-6.0, 14.2]]) put(x, z, 0, (kk) => lanternPost(kk, iron));
  B.light('#ffd8a0', 4.5, 14, -10.5, PY + 3.4, 1.8); B.light('#ffd8a0', 4.5, 14, -9.5, PY + 3.4, 12.2);
}
// FIXES-1712d (review 2): the hall's south third was an empty grey floor between the door and the walkway's stair. Twelve
// years on, the School has more young pupils than benches in the classroom: the older ones read to them here, by the
// door. A rug, the reader's lectern, two benches facing it with books left on them, a low bookcase of the readers, the
// School's banner on its stand, an iron brazier for the winter evenings. Clear of the door, the stair's foot and the
// way between them (room metres)
function readingCorner(B, { cap, iron }) {
  const k = B.k, dark = MAT.wood('dark');
  k.at(10.5, 0.012, 15.4, 0, () => rug(k, 4.2, 2.3, ['#2a4a6a', '#c8a050', '#7a2a2a', '#e8d8b0', '#1a2a40'], 19));
  B.put(8.85, 15.4, Math.PI / 2, (kk) => lectern(kk, cap));
  for (const [x, sd] of [[10.2, 5], [11.6, 9]]) {
    B.put(x, 15.4, Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'dark' }));
    bookStack(k, x, 0.47, 15.0 + (sd % 3) * 0.2, 2, sd); bookStack(k, x + 0.02, 0.47, 15.9, 1, sd + 3);
  }
  B.put(10.9, 13.95, 0, (kk) => bookcase(kk, { w: 1.6, h: 1.25, d: 0.36, pal: 'dark', seed: 27, shelves: 3 }));
  k.at(10.9, 1.25, 13.95, 0, () => { bookStack(k, -0.5, 0, 0, 3, 41); candle(k, 0.55, 0, 0.02); });
  // the School's banner on an iron stand: teal cloth, the star in a ring, a gold fringe
  const ban = canvasTex(128, 224, (x, w, h) => {
    x.fillStyle = '#1e4a5a'; x.fillRect(0, 0, w, h - 18); x.fillStyle = '#c8a050'; x.fillRect(0, 6, w, 5); x.fillRect(0, h - 30, w, 5);
    for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * w / 8, h - 18); x.lineTo((i + 0.5) * w / 8, h); x.lineTo((i + 1) * w / 8, h - 18); x.fill(); }
    x.strokeStyle = '#c8a050'; x.lineWidth = 4; x.beginPath(); x.arc(w / 2, h * 0.45, 40, 0, 7); x.stroke();
    x.fillStyle = '#bff4ff'; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 12 : 32; x.lineTo(w / 2 + Math.cos(a) * r, h * 0.45 + Math.sin(a) * r); } x.closePath(); x.fill();
  });
  k.at(12.3, 0, 13.95, 0, () => {
    k.add(cyl(0.2, 0.24, 0.08, 10), iron, 0, 0.04, 0);
    k.add(cyl(0.025, 0.03, 2.7, 8), iron, 0, 1.39, 0);
    k.add(sphere(0.05, 8, 6), MAT.brass(), 0, 2.77, 0);
    k.add(cyl(0.018, 0.018, 0.9, 6), iron, 0, 2.55, 0.03, 0, { rz: Math.PI / 2 });
    k.add(plane(0.8, 1.4), MAT.map(ban, 0.85, { side: THREE.DoubleSide, transparent: true }), 0, 1.84, 0.04);
  });
  B.ccol(12.3, 13.95, 0.25, 2.8, { noStand: true });
  // the brazier: three iron legs, the bowl, its coals glowing
  k.at(9.7, 0, 13.6, 0, () => {
    for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(cyl(0.025, 0.03, 0.85, 6), iron, Math.sin(a) * 0.24, 0.42, Math.cos(a) * 0.24, 0, { rx: Math.cos(a) * 0.25, rz: -Math.sin(a) * 0.25 }); }
    k.add(lathe([[0.001, 0], [0.2, 0.0], [0.34, 0.16], [0.37, 0.2], [0.33, 0.2], [0.001, 0.06]], 14), iron, 0, 0.78, 0);
    k.add(torus(0.36, 0.02, 5, 16), MAT.brass(), 0, 0.98, 0, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 9; i++) k.add(new THREE.DodecahedronGeometry(0.07), i % 3 ? MAT.glow('#8a3010', '#ff5a00', 1.3) : MAT.flat('#2a2220', 0.9), Math.sin(i * 2.4) * (0.08 + (i % 3) * 0.06), 0.92 + (i % 2) * 0.03, Math.cos(i * 2.4) * (0.08 + (i % 3) * 0.06));
    for (let i = 0; i < 3; i++) k.add(new THREE.ConeGeometry(0.07 - i * 0.012, 0.3 - i * 0.06, 7), MAT.glow('#ffc060', '#ff9a20', 1.6), Math.sin(i * 2.1) * 0.07, 1.1 - i * 0.03, Math.cos(i * 2.1) * 0.07);
  });
  B.ccol(9.7, 13.6, 0.4, 1.0, { noStand: true });
  const fs = glowSprite('#ff8a30', 1.3, 0.45); fs.position.set(9.7, 1.2, 13.6); B.group.add(fs);
  const fire = B.light('#ff9a50', 2.4, 6, 9.7, 1.4, 13.6);
  B.room.updaters.push((dt, tt) => { if (fire) fire.intensity = 2.2 + Math.sin(tt * 7) * 0.25 + Math.sin(tt * 11.3) * 0.2; fs.material.opacity = 0.45 + Math.sin(tt * 5) * 0.06; });
}
// a pupils' desk put away, a bench upside down on it
function storedDesk(k) {
  table(k, { w: 1.3, d: 0.42, h: 0.66, pal: 'dark' });
  const w = MAT.wood('dark');
  k.add(rbox(1.3, 0.05, 0.3, 0.01), w, 0, 0.69, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.05, 0.38, 0.05, 0.01), w, sx * 0.55, 0.9, sz * 0.1);
  return { hw: 0.68, hd: 0.24, top: 1.1 };
}
// a stack under a tarp roped down, its skirt out at the foot, stones on its corners
function tarpStack(k, w, d, h, c) {
  const tarp = MAT.cloth(c, '#3a3a30'), rope = MAT.flat('#c8b488', 0.9);
  k.add(rbox(w, h - 0.1, d, 0.2), tarp, 0, (h - 0.1) / 2 + 0.1, 0);
  k.add(rbox(w + 0.16, 0.22, d + 0.16, 0.08), tarp, 0, 0.11, 0);
  for (const f of [-0.3, 0.3]) { k.add(rbox(0.035, 0.035, d + 0.04, 0.01), rope, f * w, h + 0.005, 0); for (const s of [-1, 1]) k.add(rbox(0.035, h, 0.035, 0.01), rope, f * w, h / 2, s * (d / 2 + 0.02)); }
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.26, 0.16, 0.22, 0.05), MAT.stone('grey', 1), sx * (w / 2 + 0.05), 0.08, sz * (d / 2 + 0.05));
  return { hw: w / 2 + 0.12, hd: d / 2 + 0.12, top: h };
}
// the School's slates on a pallet: six stacks in their wooden frames
function slateStack(k) {
  k.add(rbox(1.1, 0.12, 0.85, 0.01), MAT.wood('honey'), 0, 0.06, 0);
  const fr = MAT.wood('honey'), sl = MAT.flat('#2c2e30', 0.7);
  for (let s = 0; s < 6; s++) { const x = -0.36 + (s % 3) * 0.36, z = -0.18 + Math.floor(s / 3) * 0.36, n = 7 + (s * 5) % 5; for (let i = 0; i < n; i++) { const y = 0.13 + i * 0.03; k.add(rbox(0.34, 0.024, 0.26, 0.004), fr, x, y, z, ((i * 7) % 5 - 2) * 0.03); k.add(rbox(0.28, 0.026, 0.2, 0.003), sl, x, y + 0.001, z, ((i * 7) % 5 - 2) * 0.03); } }
  return { hw: 0.56, hd: 0.44, top: 0.5 };
}
// a handcart, a crate and a sack on it
function handcart(k) {
  const w = MAT.wood('honey'), d = MAT.wood('dark'), ir = MAT.iron();
  k.add(rbox(0.9, 0.07, 1.1, 0.01), w, 0, 0.5, 0);
  for (const s of [-1, 1]) { k.add(rbox(0.04, 0.22, 1.1, 0.01), w, s * 0.45, 0.63, 0); k.add(rbox(0.9, 0.22, 0.04, 0.01), w, 0, 0.63, s * 0.55); }
  for (const s of [-1, 1]) { k.add(cyl(0.34, 0.34, 0.06, 16), d, s * 0.52, 0.34, -0.05, 0, { rz: Math.PI / 2 }); k.add(torus(0.34, 0.025, 5, 18), ir, s * 0.55, 0.34, -0.05, Math.PI / 2); k.add(rbox(0.05, 0.05, 1.0, 0.01), d, s * 0.38, 0.55, 0.95, 0, { rx: 0.12 }); }
  k.add(cyl(0.03, 0.03, 1.1, 6), ir, 0, 0.34, -0.05, 0, { rz: Math.PI / 2 });
  k.at(-0.15, 0.54, -0.15, 0.2, () => crate(k, 0.45, { pal: 'pale' }));
  k.add(rbox(0.36, 0.28, 0.3, 0.1), MAT.cloth('#c8b890', '#a89870'), 0.22, 0.68, 0.25, 0.4);
  return { hw: 0.6, hd: 1.0, top: 1.0 };
}
// an iron post with a lantern on its arm
function lanternPost(k, iron) {
  k.add(cyl(0.2, 0.24, 0.1, 10), iron, 0, 0.05, 0);
  k.add(cyl(0.045, 0.055, 2.5, 8), iron, 0, 1.3, 0);
  k.add(rbox(0.5, 0.05, 0.05, 0.01), iron, 0.22, 2.48, 0);
  k.add(cyl(0.012, 0.012, 0.12, 4), iron, 0.42, 2.4, 0);
  k.add(cyl(0.12, 0.08, 0.08, 8), iron, 0.42, 2.31, 0);
  k.add(cyl(0.09, 0.09, 0.24, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), 0.42, 2.14, 0);
  k.add(cyl(0.1, 0.1, 0.03, 8), iron, 0.42, 2.0, 0);
  return { r: 0.24, top: 2.6 };
}
// an iron lantern on a bracket on a wall at (x, y, z), turned ry, and its warm glow on the wall
function wallLantern(B, x, y, z, ry, iron) {
  const k = B.k;
  k.at(x, y, z, ry, () => {
    k.add(rbox(0.12, 0.2, 0.03, 0.01), iron, 0, 0.12, 0.015);
    k.add(cyl(0.016, 0.016, 0.3, 6), iron, 0, 0.18, 0.16, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.11, 0.07, 0.08, 8), iron, 0, 0.06, 0.3);
    k.add(cyl(0.09, 0.09, 0.24, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), 0, -0.1, 0.3);
    k.add(cyl(0.1, 0.1, 0.03, 8), iron, 0, -0.23, 0.3);
  });
  const s = glowSprite('#ffc070', 1.3, 0.45); s.position.set(x + Math.sin(ry) * 0.3, y - 0.05, z + Math.cos(ry) * 0.3); B.group.add(s);
}
