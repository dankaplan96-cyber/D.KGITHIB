// ROOMS-161c (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): Citadel's
// small rooms and two of Port Ludo's houses at LBA2's size and layout, from REF-160's plans (captures/ref-160/plan_N.png,
// a grid square 0.87 m, Twinsen 2.1 m). Our own geometry, each room's own kit (props.js, roomdress.js, the Citadel stone,
// the Kesh plaster); nothing of LBA2's meshes, pictures, sounds or words.
//   ih_kesh_house4  Leone's house (S35), 8.7 × 7.8 m (ours was 4.2 × 4.9): Old Hanna's lodging. The raised ledge along
//                   the north wall is the sleepers' now (two mats), the stone bench and its two candle plinths on the west
//                   wall, the water jars in the south-west corner (S35's golden pot), Hesk's harness rail; the door in the
//                   east wall as in S35
//   ih_house_s40    the desert ticket office (S40), 9.6 × 7.8 (6.9 × 5.4): Bashir's home. The ticket booth along the north
//                   wall (its counter, the pigeon-holes of old tickets) where Leya plays clerk; Bashir's sleeping platform
//                   on S40's raised block; the long table where the queue's counter stood; the door in the east wall
// Twelve years on: Port Ludo's ferry stopped (BOAT-BYE): the ticket office is a home, Leone's house lets beds.
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (ihomes.js's planner, bazoo.js, …)
//
// CONTRACT
//   buildKesh4(scene, physics, { at, reg, pieces }) → { ih_kesh_house4: R }   (ihomes.js buildIHome; reg: IH, pieces: its P)
//   buildHouseS40(scene, physics, { at, reg, pieces }) → { ih_house_s40: R }
//   reg[id] = { looks [{x, z, r, key, at}], npcSpots.keeper, placed, pieces, frame }: story/ihomes.js offers the looks,
//   stands the keeper
//   R161C: each room's frame and doors in its own (local) metres, for the tests
import { nearGap } from './fardoors2312.js';   // (DOORS-2312: the floor and the day past a near door)
import * as THREE from 'three';
import { MAT, M, rbox, plane, cyl, sphere, torus, lathe, canvasTex, table, chair, chest, jar, rug, candle, wallShelf, pottedPlant,
  waitingBench, wallClock, desk, deskLamp, ledger, papers, filingCabinet, barrel, crate, toyBoat, disc, softMat, Kit,
  hangingLamp, noticeBoard, coatStand, CANV, chalkboard, bench, bookcase, books, deskBell, plate } from './props.js';
import { RoomBuilder, blueRocks } from './interiors.js';
import { basket, hanging, goodsShelf, sack, boxStack, sackPile, shelfGoods } from './roomdress.js';
import { wears, ROOMS2312, doorSill } from './roomkinds2312.js';   // (TEXROUND-2312: each kind of place its own wall and floor)
import { lampJoists } from './rooms161.js';   // (ROOMS-161 fixes 17.12: the hanging lamps' joists)

export const R161C = {
  ih_kesh_house4: { W: 8.7, D: 7.8, H: 3.2, door: { z: 2.3 } },
  ih_house_s40: { W: 9.6, D: 7.8, H: 3.3, door: { z: 2.25 } },
  sewervault: { W: 6.9, D: 10.4, H: 3.4, door: { z: 2.15 } },
};

// ---------------------------------------------------------------- shared
const KESH = { wall: '#ecd0a8', dado: '#2f7a9a', cap: '#e0bc90', frame: '#7a5a3a', floor: ['#d89a6a', '#c88a5a', '#8a5a3a'] };
const sign = (lines, bg = '#7a3a2a', ink = '#f2e6c8', w = 256, h = 96) => canvasTex(w, h, (x, W, H) => {
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 5; x.strokeRect(5, 5, W - 10, H - 10);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => { x.font = `bold ${i ? 18 : 32}px sans-serif`; x.fillText(l, W / 2, H * (lines.length > 1 ? 0.38 + i * 0.32 : 0.52)); });
});
// a room's shell (rooms161.js shellOf): the two far walls with their openings, the floor, and the two near rims drawn
// with gaps for the near doors, a stone sill and two capped posts at each, so the gap reads as a way out
function shellOf(B, { W, D, H, t = 0.4, floor, body, dado, cap, back = [], left = [], south = [], east = [], rimH = 0.45, slab = MAT.rubble('grey'), beam = MAT.wood('dark'), rail = MAT.wood('dark'), sill = doorSill(B.room.id) }) {
  B.shell({ W, D, H, t, floor, slab, body, low: dado, dado: 0.95, rail, cap, beam, rimH: 0, back, left });
  const k = B.k;
  const runs = (a0, a1, gaps) => { const out = []; let a = a0; for (const [g0, g1] of [...gaps.map((g) => [g.at - g.w / 2, g.at + g.w / 2]).sort((p, q) => p[0] - q[0]), [a1, a1]]) { if (g0 - a > 0.02) out.push([a, g0]); a = g1; } return out; };
  for (const [a, b] of runs(-W / 2 - t, W / 2 + t, south)) {
    k.add(new THREE.BoxGeometry(b - a, rimH, t), slab, (a + b) / 2, rimH / 2, D / 2 + t / 2);
    k.add(rbox(b - a, 0.12, t + 0.1, 0.055), cap, (a + b) / 2, rimH + 0.04, D / 2 + t / 2);
  }
  for (const [a, b] of runs(-D / 2 - t, D / 2, east)) {
    k.add(new THREE.BoxGeometry(t, rimH, b - a), slab, W / 2 + t / 2, rimH / 2, (a + b) / 2);
    k.add(rbox(t + 0.1, 0.12, b - a, 0.055), cap, W / 2 + t / 2, rimH + 0.046, (a + b) / 2);
  }
  for (const g of south) nearGap(B, g.at, D / 2 + t, 0, g.w); for (const g of east) nearGap(B, W / 2 + t, g.at, Math.PI / 2, g.w);
  for (const g of south) { k.add(rbox(g.w + 0.1, 0.04, t + 0.1, 0.01), sill, g.at, 0.012, D / 2 + t / 2); for (const s of [-1, 1]) { k.add(rbox(0.32, 0.95, t + 0.06, 0.04), body, g.at + s * (g.w / 2 + 0.16), 0.475, D / 2 + t / 2); k.add(rbox(0.4, 0.1, t + 0.14, 0.04), cap, g.at + s * (g.w / 2 + 0.16), 0.99, D / 2 + t / 2); } }
  for (const g of east) { k.add(rbox(t + 0.1, 0.04, g.w + 0.1, 0.01), sill, W / 2 + t / 2, 0.012, g.at); for (const s of [-1, 1]) { k.add(rbox(t + 0.06, 0.95, 0.32, 0.04), body, W / 2 + t / 2, 0.475, g.at + s * (g.w / 2 + 0.16)); k.add(rbox(t + 0.14, 0.1, 0.4, 0.04), cap, W / 2 + t / 2, 0.996, g.at + s * (g.w / 2 + 0.16)); } }
}
const reg0 = (reg, id) => (reg[id] = { looks: [], npcSpots: {}, placed: [], pieces: [], extras: [], front: {} });
// a look: stand at (sx, sz), the thing at (ax, az), r its reach (story/ihomes.js interactables)
const lookOf = (B, reg, id, key, ax, az, sx, sz, r = 1.4) => reg[id].looks.push({ x: B.cx + sx, z: B.cz + sz, r, key, at: { x: B.cx + ax, z: B.cz + az } });
// a piece the room's people keep clear of (ihomes.js ihClear reads `placed`)
const keep = (B, reg, id, name, x, z, hx, hz) => reg[id].placed.push({ name, x: B.cx + x, z: B.cz + z, ry: 0, hx, hz, fd: hz * 2 });
const sconce = (k, x, z, ry, y = 2.2) => k.at(x, y, z, ry, () => { k.add(rbox(0.16, 0.24, 0.05, 0.02), MAT.paint(KESH.frame, 0.6), 0, 0, 0.02); k.add(lathe([[0.001, 0], [0.08, 0.02], [0.1, 0.14], [0.001, 0.16]], 10), MAT.glow('#fff0c8', '#ffc060', 1.4), 0, 0.02, 0.13); });
// a stone block (a ledge, a bench, a plinth) on the floor: a cap course on top; solid, stood on only if `stand`
function block(B, x, z, w, d, h, { body = MAT.plaster(KESH.wall), cap = MAT.paint(KESH.cap, 0.6), stand = false } = {}) {
  const k = B.k;
  k.add(rbox(w, h - 0.06, d, 0.03), body, x, (h - 0.06) / 2, z);
  k.add(rbox(w + 0.06, 0.07, d + 0.06, 0.025), cap, x, h - 0.035, z);
  B.col(x, z, w / 2, d / 2, h, stand ? {} : { noStand: true });
}
// a water jar: a tall clay vase, a cloth over its mouth
function waterJar(k, color = '#c86a3a', s = 1) {
  k.add(lathe([[0.001, 0], [0.14, 0], [0.26, 0.22], [0.28, 0.45], [0.2, 0.7], [0.12, 0.8], [0.14, 0.86], [0.001, 0.86]].map(([r, y]) => [r * s, y * s]), 16), MAT.paint(color, 0.85), 0, 0, 0);
  k.add(cyl(0.16 * s, 0.16 * s, 0.02, 12), MAT.cloth('#f2e6d0', '#e8d8b8'), 0, 0.87 * s, 0);
  return { r: 0.28 * s, top: 0.88 * s };
}

// ================================================================ Leone's house (S35): Old Hanna's lodging
// plan → ours: x = plan x − 5.25, z = plan z − 4.8 (the wall-to-wall box 0.9…9.6 × 0.9…8.7)
export function buildKesh4(scene, physics, { at, reg, pieces: PC }) {
  const id = 'ih_kesh_house4', P = R161C[id], { W, D, H } = P;
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 10; R.follow = 0.65; R.music = 'desert_in';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, r = () => 0.3;
  const plaster = MAT.plaster(KESH.wall);
  shellOf(B, { W, D, H, floor: MAT.tiles(...KESH.floor, false, 5), body: plaster, dado: MAT.paint(KESH.dado, 0.55), cap: MAT.paint(KESH.cap, 0.6),
    back: [{ kind: 'window', at: -0.45, w: 1.0, h: 1.0, y0: 1.55, curtain: '#f2e2c8', frame: MAT.paint(KESH.frame, 0.5) }],
    east: [{ at: P.door.z, w: 1.6 }] });
  reg0(reg, id);
  // ---- the north ledge (S35's raised band, plan x 2.6–7): the sleepers' now, two mats end to end, a cushion each
  const LGx = -0.45, LGw = 4.4, LGd = 0.95, LGz = BZ + LGd / 2, LGh = 0.43;
  block(B, LGx, LGz, LGw, LGd, LGh);
  B.col(LGx, LGz, LGw / 2, LGd / 2, LGh + 0.25, { noStand: true });
  for (const x of [-1.55, 0.65]) k.at(x, LGh, LGz + 0.02, Math.PI / 2, () => PC.mats.draw(k, () => (x < 0 ? 0.1 : 0.5)));
  keep(B, reg, id, 'mats', LGx, LGz, LGw / 2, LGd / 2);
  // (Hesk's: a folded blanket at its foot, nobody else's; Hanna's line ih_hanna_after)
  k.add(rbox(0.5, 0.12, 0.4, 0.05), MAT.cloth('#2f7a9a', '#e8c088'), 1.45, LGh + 0.06, LGz);
  // ---- the west wall: the stone bench between two candle plinths (S35's candles at plan (1.4, 2.1) and (1.4, 6.4)),
  //      a shelf of jars over it (S35's shelf)
  block(B, LX + 0.4, -0.45, 0.8, 3.5, 0.45);
  for (const z of [-2.65, 1.75]) { block(B, LX + 0.4, z, 0.8, 0.85, 0.85, { body: MAT.stone('sand') }); candle(k, LX + 0.35, 0.85, z - 0.12); candle(k, LX + 0.5, 0.85, z + 0.14); }
  k.at(LX + 0.12, 1.55, -0.45, Math.PI / 2, () => { wallShelf(k, { w: 2.2, pal: 'dark' }); const C = ['#c86a3a', '#2f7a9a', '#e8c088', '#7a3a2a', '#4a8a6a']; for (let i = 0; i < 8; i++) jar(k, -0.95 + i * 0.27, 0.025, 0, ['jar', 'bottle', 'crock'][i % 3], C[(i * 3) % 5], 0.9); });
  for (let i = 0; i < 3; i++) k.add(rbox(0.36, 0.1, 0.5, 0.04), MAT.cloth(['#c8452f', '#e8b84a', '#2f7a9a'][i], '#f2e6d0'), LX + 0.4, 0.5, -1.6 + i * 1.05);   // (cushions on the bench)
  keep(B, reg, id, 'bench', LX + 0.4, -0.45, 0.4, 2.65);
  // ---- the south-west corner: the water jars (S35's golden pot), Hanna's work
  for (const [x, z, c, s] of [[LX + 0.45, FZ - 0.45, '#c86a3a', 1.1], [LX + 1.15, FZ - 0.4, '#d8a050', 0.95], [LX + 0.42, FZ - 1.15, '#a85030', 0.9], [LX + 1.8, FZ - 0.38, '#c87a4a', 0.8]]) B.put(x, z, 0, (kk) => waterJar(kk, c, s));
  keep(B, reg, id, 'jars', LX + 1.0, FZ - 0.7, 1.0, 0.7);
  k.add(cyl(0.11, 0.1, 0.12, 10), MAT.paint('#f2ead6', 0.5), LX + 1.5, 0.06, FZ - 1.05);   // (a dipper's cup)
  // ---- the north-east: Hesk's harness rail and the parts of a sand-yacht under it; his chest by the east rim
  B.put(3.2, BZ + 0.36, 0, (kk) => PC.harness.draw(kk, r));
  keep(B, reg, id, 'harness', 3.2, BZ + 0.36, 0.9, 0.36);
  k.at(3.2, 1.25, BZ + 0.05, 0, () => hanging(k, { w: 1.0, h: 0.5, bands: ['#e8b84a', '#7a3a2a', '#e8b84a'] }));
  B.put(RX - 0.38, -1.4, -Math.PI / 2, (kk) => PC.chest.draw(kk, () => 0.1));
  keep(B, reg, id, 'chest', RX - 0.38, -1.4, 0.3, 0.5);
  // (Hesk's boots by the door: Hanna's line ih_hanna_home)
  for (const s of [-1, 1]) { k.add(rbox(0.12, 0.26, 0.14, 0.04), MAT.leather ? MAT.leather('#5a3a22') : MAT.paint('#5a3a22', 0.8), RX - 0.45 + s * 0.09, 0.13, 0.95); k.add(rbox(0.13, 0.06, 0.3, 0.03), MAT.paint('#3a2414', 0.8), RX - 0.45 + s * 0.09, 0.03, 1.02); }
  // a laundry basket at the ledge's east end (Hanna's sheets, ih_hanna_wet)
  B.put(2.05, BZ + 0.45, 0, (kk) => { kk.add(lathe([[0.001, 0], [0.26, 0], [0.3, 0.32], [0.001, 0.32]], 14), MAT.flat('#b8884a', 0.95), 0, 0, 0); kk.add(rbox(0.46, 0.1, 0.4, 0.06), MAT.cloth('#f4f0e6', '#dfe8ee'), 0, 0.34, 0); return { r: 0.3, top: 0.4 }; });
  // ---- the middle (S35's room_center): a rug, a low table and cushions round it
  k.at(-0.45, 0, 1.55, 0, () => rug(k, 3.2, 2.4, ['#c8452f', '#e8c088', '#2f7a9a', '#7a3a2a', '#f2ead6'], 5));
  B.put(-0.45, 1.55, 0, (kk) => { table(kk, { w: 0.9, d: 0.9, h: 0.42, pal: 'dark', round: true }); kk.add(cyl(0.05, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), 0.15, 0.47, 0.05); kk.add(lathe([[0.001, 0], [0.08, 0], [0.1, 0.1], [0.05, 0.18], [0.001, 0.18]], 10), MAT.paint('#2f7a9a', 0.5), -0.15, 0.42, -0.05); return { r: 0.5, top: 0.45 }; });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; k.add(rbox(0.5, 0.12, 0.5, 0.06), MAT.cloth(['#2f7a9a', '#e8b84a', '#c8452f', '#4a8a6a'][i], '#f2e6d0'), -0.45 + Math.sin(a) * 0.85, 0.06, 1.55 + Math.cos(a) * 0.85, a); }
  keep(B, reg, id, 'table', -0.45, 1.55, 0.5, 0.5);
  // a plant by the south rim, the lamps
  B.put(1.9, FZ - 0.4, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.0, potColor: '#3a7a8a' }));
  sconce(k, -2.0, BZ, 0); sconce(k, 1.2, BZ, 0); sconce(k, LX, -2.0, Math.PI / 2); sconce(k, LX, 1.4, Math.PI / 2);
  B.light('#ffe0b0', 2.6, 9, -0.8, 2.6, -0.6); B.light('#ffd8a0', 1.8, 7, 2.4, 2.4, 1.6);
  // ---- Old Hanna where S35's housekeeper stands, in front of the ledge, facing the room
  reg[id].npcSpots.keeper = { x: B.cx + 0.95, z: B.cz - 2.15, a: 0.45 };
  // ---- the door (east, S35's "to S60"): out to Kesh
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.door.z, r: 0.8, to: id + '-out' });
  R.spawn = { x: B.cx + RX - 1.35, z: B.cz + P.door.z, a: -Math.PI / 2 };
  // the room's two looks: its own at Hesk's rail (text/ihomes.js ih_kesh_house4), the mats' at the ledge
  lookOf(B, reg, id, id, 3.2, BZ + 0.36, 3.0, BZ + 1.5, 1.4);
  lookOf(B, reg, id, 'ihk_mats', -1.55, LGz, -1.55, BZ + 1.7, 1.4);
  reg[id].pieces = ['harness', 'mats', 'chest', 'jars'];
  reg[id].frame = { LX, BZ, RX, FZ, doorZ: P.door.z, cx: B.cx, cz: B.cz };
  return { [id]: B.finish() };
}

// ================================================================ the desert ticket office (S40): Bashir's home
// plan → ours: x = plan x − 5.65, z = plan z − 6.6 (the box 0.85…10.45 × 2.7…10.5; S40's clerk's booth, north of its
// floor, inside the box here along the north wall)
export function buildHouseS40(scene, physics, { at, reg, pieces: PC }) {
  const id = 'ih_house_s40', P = R161C[id], { W, D, H } = P;
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 10.5; R.follow = 0.65; R.music = 'desert_in';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, r = () => 0.3;
  const plaster = MAT.plaster('#f0d4b0');
  shellOf(B, { W, D, H, floor: MAT.tiles(...KESH.floor, false, 5), body: plaster, dado: MAT.paint(KESH.dado, 0.55), cap: MAT.paint(KESH.cap, 0.6),
    left: [{ kind: 'window', at: 1.0, w: 1.0, h: 1.1, y0: 1.45, curtain: '#f2e2c8', frame: MAT.paint(KESH.frame, 0.5) }],
    east: [{ at: P.door.z, w: 1.6 }] });
  reg0(reg, id);
  // ---- the ticket booth along the north wall's east half (S40's clerk at plan (7.2, 1.7)): its counter, a glazed
  //      screen on posts with the old TICKETS board, the pigeon-holes of tickets nobody bought, a filing cabinet
  const CZ = BZ + 1.4, CX0 = 1.75, CX1 = RX, cxm = (CX0 + CX1) / 2, cw = CX1 - CX0;
  B.put(cxm, CZ, 0, (kk) => { kk.add(rbox(cw, 1.0, 0.55, 0.03), MAT.wood('dark'), 0, 0.5, 0); kk.add(rbox(cw + 0.06, 0.06, 0.7, 0.02), MAT.wood('honey'), 0, 1.03, 0.05); for (let i = 0; i < 4; i++) kk.add(rbox(cw / 4 - 0.12, 0.6, 0.02, 0.02), MAT.paint(KESH.dado, 0.55), -cw / 2 + (i + 0.5) * cw / 4, 0.52, 0.28); return { hw: cw / 2, hd: 0.32, top: 1.06 }; });
  for (const x of [CX0 + 0.06, cxm, CX1 - 0.12]) k.add(rbox(0.07, 1.1, 0.07, 0.01), MAT.wood('dark'), x, 1.6, CZ - 0.18);
  k.add(rbox(cw - 0.1, 0.08, 0.09, 0.01), MAT.wood('dark'), cxm, 2.17, CZ - 0.18);
  for (const [x0, x1] of [[CX0 + 0.1, cxm - 0.04], [cxm + 0.04, CX1 - 0.16]]) k.add(plane(x1 - x0, 0.9), MAT.glass('#dff0f4', 0.22), (x0 + x1) / 2, 1.6, CZ - 0.18);
  k.add(rbox(0.5, 0.36, 0.02, 0.01), MAT.wood('honey'), cxm - 0.5, 1.25, CZ - 0.18);   // (the window's sliding hatch, up)
  // (ROOMS-161 fixes 17.12, review161 §10: the booth read as a working ticket office beside a bed. The board down to a
  //  small faded plaque; curtains on the glass, tied back so Leya's game of clerk still shows; a cloth over the counter,
  //  the family's things on it: it is Bashir's home, the booth a corner of it)
  const faded = canvasTex(256, 80, (x, w, h) => { x.fillStyle = '#8a9ca4'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8e0d0'; x.lineWidth = 4; x.strokeRect(5, 5, w - 10, h - 10); x.fillStyle = '#eee6d4'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 26px sans-serif'; x.fillText('TICKETS', w / 2, 30); x.font = '15px sans-serif'; x.fillText('Port Ludo ferry · no service', w / 2, 58); x.fillStyle = 'rgba(236,226,206,0.38)'; x.fillRect(0, 0, w, h); });
  k.add(rbox(1.0, 0.33, 0.03, 0.01), MAT.wood('dark'), cxm, 2.42, CZ - 0.16);
  k.add(plane(0.94, 0.29), MAT.map(faded, 0.9), cxm, 2.42, CZ - 0.14);
  k.add(cyl(0.012, 0.012, cw - 0.1, 6), MAT.brass(), cxm, 2.13, CZ - 0.12, 0, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) k.add(rbox(0.13, 0.86, 0.03, 0.012), MAT.cloth(i % 2 ? '#c8452f' : '#b03a28', '#e8c088'), (s < 0 ? CX0 + 0.14 : CX1 - 0.3) + s * -0.09 * i, 1.68, CZ - 0.1 + (i % 2) * 0.03, 0, { rz: s * (0.04 + i * 0.025) });
  for (const s of [-1, 1]) k.add(rbox(0.08, 0.06, 0.08, 0.02), MAT.cloth('#e8c088', '#c8452f'), s < 0 ? CX0 + 0.3 : CX1 - 0.46, 1.5, CZ - 0.08);
  k.add(rbox(cw - 0.2, 0.008, 0.24, 0.003), MAT.cloth('#2f7a9a', '#e8dcc0'), cxm + 0.1, 1.066, CZ + 0.31);
  k.add(rbox(cw - 0.2, 0.32, 0.01, 0.003), MAT.cloth('#2f7a9a', '#e8dcc0'), cxm + 0.1, 0.91, CZ + 0.425);
  keep(B, reg, id, 'counter', cxm, CZ, cw / 2, 0.32);
  B.put(3.4, BZ + 0.22, 0, (kk) => PC.pigeon.draw(kk, r));
  B.put(RX - 0.35, BZ + 0.38, 0, (kk) => filingCabinet(kk, { w: 0.5, d: 0.6, h: 1.3, n: 4, color: '#6a8a8a' }));
  k.at(RX - 0.35, 1.32, BZ + 0.38, 0, () => papers(k, 0, 0, 0, 3, 3, 'form'));
  keep(B, reg, id, 'filing', 3.8, BZ + 0.3, 1.0, 0.3);
  // on the counter: a ticket punch, a stack of blank tickets, the bell; Leya's slate
  k.add(rbox(0.16, 0.1, 0.08, 0.02), MAT.iron(), 3.9, 1.11, CZ + 0.1);
  papers(k, 2.9, 1.06, CZ + 0.12, 3, 5, 'form');
  k.add(rbox(0.3, 0.02, 0.22, 0.01), MAT.flat('#2a3a3a', 0.8), 2.3, 1.07, CZ + 0.08, 0.2);
  // the old poster of the Temple's excursions on the booth's back wall, faded; the clock stopped at the last ferry
  k.add(plane(0.7, 0.95), MAT.map(canvasTex(128, 176, (x, w, h) => { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(w / 2, 30); x.lineTo(w - 22, 120); x.lineTo(22, 120); x.closePath(); x.fill(); x.fillStyle = '#7a8aa0'; x.fillRect(0, 120, w, 22); x.fillStyle = '#5a4030'; x.font = 'bold 16px serif'; x.textAlign = 'center'; x.fillText('TEMPLE OF BU', w / 2, 158); x.font = '11px serif'; x.fillText('EXCURSIONS', w / 2, 172); x.fillStyle = 'rgba(240,230,210,0.35)'; x.fillRect(0, 0, w, h); }), 0.9), 1.05, 1.6, BZ + 0.03);
  k.at(1.05, 2.55, BZ + 0.02, 0, () => wallClock(k, 0.2));
  // ---- Bashir's sleeping platform on S40's raised block (plan x 1.7–4.4, z 3.6–6.1): mats, a basket of Lumi's threads
  const PX = -2.6, PW = 2.7, PZ0 = BZ, PZ1 = -0.6, PZ = (PZ0 + PZ1) / 2, PD = PZ1 - PZ0, PH = 0.45;
  block(B, PX, PZ, PW, PD, PH, { body: MAT.plaster('#e8c8a0') });
  B.col(PX, PZ, PW / 2, PD / 2, PH + 0.25, { noStand: true });
  for (const [x, rr] of [[-3.25, 0.1], [-2.05, 0.5]]) k.at(x, PH, PZ + 0.1, 0, () => PC.mats.draw(k, () => rr));
  k.at(-2.6, 0, PZ1 + 0.02, 0, () => k.add(rbox(PW - 0.2, 0.05, 0.02, 0.01), MAT.paint(KESH.dado, 0.55), 0, 0.3, 0));
  B.put(-1.05, BZ + 0.5, 0, (kk) => basket(kk, { r: 0.24, fill: '#c8452f' }));
  keep(B, reg, id, 'mats', PX, PZ, PW / 2, PD / 2);
  k.at(PX, 1.45, BZ + 0.05, 0, () => hanging(k, { w: 1.6, h: 1.0, bands: ['#c8452f', '#f2e6d0', '#2f7a9a', '#f2e6d0', '#c8452f'] }));
  // ---- the water jars (S40's golden pot) and the plant (its plant pot) by the north wall between platform and booth
  B.put(0.1, BZ + 0.45, 0, (kk) => pottedPlant(kk, { kind: 'leafy', s: 1.2, potColor: '#c86a3a' }));
  B.put(-0.75, -0.15, 0, (kk) => PC.jars.draw(kk, r));
  keep(B, reg, id, 'jars', -0.75, -0.15, 0.62, 0.28);
  // ---- the long table where S40's queue counter stood (plan x 3.5–5.2, z 7–9.5), a bench along it
  B.put(-1.3, 1.7, Math.PI / 2, (kk) => { table(kk, { w: 2.2, d: 0.9, pal: 'honey' }); kk.add(cyl(0.12, 0.1, 0.12, 10), MAT.paint('#c86a3a', 0.8), 0.5, 0.78, 0); kk.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), -0.3, 0.83, 0.15); kk.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), -0.5, 0.83, -0.2); return { hw: 1.1, hd: 0.45, top: 0.78 }; });
  for (const [z, a] of [[0.95, 0], [2.45, Math.PI]]) B.put(-1.3, z + (a ? 0.45 : -0.45), a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f7a9a' }));
  B.put(-2.25, 1.7, Math.PI / 2, (kk) => { kk.add(rbox(1.8, 0.06, 0.34, 0.02), MAT.wood('dark'), 0, 0.44, 0); for (const s of [-1, 1]) kk.add(rbox(0.3, 0.42, 0.06, 0.02), MAT.wood('dark'), s * 0.75, 0.21, 0, Math.PI / 2); return { hw: 0.9, hd: 0.17, top: 0.47 }; });
  keep(B, reg, id, 'table', -1.5, 1.7, 1.0, 1.5);
  // ---- the west wall: Bashir's desk of ledgers (DESERT-POLISH-4's), the chest in the south-west corner (S40's block)
  B.put(LX + 0.45, 0.6, Math.PI / 2, (kk) => desk(kk, { w: 1.3, d: 0.65, pal: 'dark', leather: '#2f5a6a' }));
  k.at(LX + 0.35, 0.78, 0.15, Math.PI / 2, () => deskLamp(k, { shade: KESH.dado }));
  ledger(k, LX + 0.45, 0.78, 0.85, Math.PI / 2 + 0.2, '#2a4a6a'); ledger(k, LX + 0.4, 0.82, 0.85, Math.PI / 2 - 0.1, '#7a2a22');
  keep(B, reg, id, 'desk', LX + 0.45, 0.6, 0.35, 0.7);
  B.put(LX + 0.45, FZ - 0.55, Math.PI / 2, (kk) => chest(kk, { w: 0.85, d: 0.48, h: 0.45, pal: 'red' }));
  keep(B, reg, id, 'chest', LX + 0.45, FZ - 0.55, 0.3, 0.45);
  // ---- the waiting bench by the east rim, north of the door: the ferry's passengers sat here; Bashir's visitors now
  B.put(RX - 0.4, -0.2, -Math.PI / 2, (kk) => waitingBench(kk, { w: 1.8, color: '#2f5a7a', pal: 'honey' }));
  keep(B, reg, id, 'bench', RX - 0.4, -0.2, 0.35, 0.9);
  k.at(0.9, 0, 1.8, 0, () => rug(k, 2.2, 3.0, ['#2f7a9a', '#e8dcc0', '#c8452f', '#1f4a5a', '#f2ead6'], 3));
  B.put(0.6, FZ - 0.4, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 0.9, potColor: '#3a7a8a' }));
  sconce(k, -3.6, BZ, 0); sconce(k, -0.6, BZ, 0); sconce(k, LX, -1.8, Math.PI / 2); sconce(k, LX, 2.4, Math.PI / 2);
  B.light('#ffe0b0', 2.6, 10, -1.6, 2.7, -0.6); B.light('#ffe8c8', 2.2, 9, 2.6, 2.6, 0.2);
  // ---- Leya behind the booth's counter (S40's clerk's place), facing the room
  reg[id].npcSpots.keeper = { x: B.cx + 2.55, z: B.cz + BZ + 0.72, a: 0 };
  // ---- the door (east, S40's "to S60"): out to Port Ludo
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.door.z, r: 0.8, to: id + '-out' });
  R.spawn = { x: B.cx + RX - 1.35, z: B.cz + P.door.z, a: -Math.PI / 2 };
  // the two looks: Bashir's own at his mats (text/desertlife.js ih_house_s40), the jars'
  // (the mats' own look at the platform's front edge: the mats lie 1.6 m back on it, out of reach from the floor)
  lookOf(B, reg, id, id, -2.05, PZ1 - 0.3, -2.05, PZ1 + 0.75, 1.5);
  lookOf(B, reg, id, 'ihk_jars', -0.75, -0.15, 0.1, 0.4, 1.1);
  reg[id].pieces = ['mats', 'jars', 'table', 'desk', 'filing', 'chest', 'counter'];
  reg[id].frame = { LX, BZ, RX, FZ, doorZ: P.door.z, cx: B.cx, cz: B.cz };
  return { [id]: B.finish() };
}

// ================================================================ the treasure room (S18), under Citadel
// plan → ours: x = plan x − 4.35, z = plan z − 6.1 (the box 0.9…7.8 × 0.9…11.3). The sewers' own kit, handed over by
// sewers.js buildVault (its stone, cap, floor, the chalk and the star box): `K`
export function buildVault161(scene, physics, K) {
  const id = 'sewervault', P = R161C[id], { W, D, H } = P, { x: CX, z: CZ } = K.at;
  const B = new RoomBuilder(scene, physics, id, CX, CZ), R = B.room, k = B.k;
  R.view = 11; R.follow = 0.45; R.cave = true; R.music = 'cave'; R.surface = 'stone';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2, DZ = P.door.z;
  shellOf(B, { W, D, H, t: 0.45, floor: K.vaultFloorM(), slab: K.rubbleM(), body: K.stoneM(), dado: K.stoneM(), rail: K.capM(), cap: K.capM(), beam: null, rimH: 0.75,
    east: [{ at: DZ, w: 1.3 }] });
  // ---- the way in: the east wall's door (S18's "to S17"), a candle on each post; back to the hall
  for (const s of [-1, 1]) candle(k, RX + 0.22, 0.99, DZ + s * 0.81);
  B.light('#ffd090', 1.6, 4, RX - 0.3, 1.6, DZ);
  R.exits.push({ ...B.world(RX - 0.35, DZ), r: 0.6, room: 'sewer' });
  R.spawn = { ...B.world(RX - 1.4, DZ), a: -Math.PI / 2 };
  R.entries = { sewer: R.spawn };
  // ---- the dais at the back (S18's raised floor, plan x 2.6–7.0, z 0.9–4.3; cut back on the west for the sluice's
  //      crank, SEWERS-231), the star chest on its high step (S18's Chest at plan (5.2, 2.5))
  const DA = { x0: -0.2, x1: 2.65, z0: BZ, z1: -1.8, h: 0.32 };
  const dx = (DA.x0 + DA.x1) / 2, dw = DA.x1 - DA.x0, dzc = (DA.z0 + DA.z1) / 2, dd = DA.z1 - DA.z0;
  k.add(rbox(dw, DA.h, dd, 0.04), K.capM(), dx, DA.h / 2, dzc);
  k.add(rbox(dw - 0.4, 0.16, 0.4, 0.03), K.capM(), dx, 0.08, DA.z1 + 0.2);
  B.col(dx, dzc, dw / 2, dd / 2, DA.h);
  // the high step the chest stands on (plan x 3.5–5.2, z 0.9–2.6): a second course against the back wall
  const HS = { x0: 0.1, x1: 1.65, z0: BZ, z1: -3.5, h: 0.62 };
  k.add(rbox(HS.x1 - HS.x0, HS.h, HS.z1 - HS.z0, 0.04), K.stoneM(), (HS.x0 + HS.x1) / 2, HS.h / 2, (HS.z0 + HS.z1) / 2);
  B.col((HS.x0 + HS.x1) / 2, (HS.z0 + HS.z1) / 2, (HS.x1 - HS.x0) / 2, (HS.z1 - HS.z0) / 2, HS.h, { noStand: true });
  const CH = { x: 0.88, z: -3.15, y: DA.h, w: 0.95, d: 0.6, h: 0.5 };
  const sm = M('sw_starbox', () => new THREE.MeshStandardMaterial({ map: K.starTex(), roughness: 0.6 }));
  k.add(rbox(CH.w, CH.h, CH.d, 0.02), sm, CH.x, CH.y + CH.h / 2, CH.z);
  for (const s of [-1, 1]) k.add(rbox(0.05, CH.h + 0.02, CH.d + 0.03, 0.01), MAT.brass(), CH.x + s * (CH.w / 2 - 0.05), CH.y + CH.h / 2, CH.z);
  k.add(rbox(CH.w + 0.03, 0.05, CH.d + 0.03, 0.01), MAT.brass(), CH.x, CH.y + CH.h - 0.02, CH.z);
  B.col(CH.x, CH.z, CH.w / 2, CH.d / 2, CH.y + CH.h + 0.1, { noStand: true });
  const lid = new THREE.Group(); lid.position.set(CH.x, CH.y + CH.h, CH.z - CH.d / 2); B.group.add(lid);
  { const lk = new Kit(lid); lk.add(rbox(CH.w, 0.08, CH.d, 0.02), sm, 0, 0.04, CH.d / 2); lk.add(rbox(CH.w + 0.03, 0.09, 0.05, 0.01), MAT.brass(), 0, 0.045, CH.d - 0.01); lk.add(rbox(0.1, 0.12, 0.03, 0.01), MAT.brass(), 0, -0.02, CH.d + 0.01); lk.flush(); }
  const inside = new THREE.Group(); B.group.add(inside);
  { const ik = new Kit(inside); ik.add(cyl(0.04, 0.04, 0.42, 8), MAT.flat('#e8dcc0', 0.8), CH.x - 0.1, CH.y + CH.h - 0.04, CH.z, 0.3, { rz: Math.PI / 2 }); for (let i = 0; i < 5; i++) ik.add(cyl(0.035, 0.035, 0.012, 10), MAT.brass(), CH.x + 0.22 + (i % 3) * 0.05, CH.y + CH.h - 0.07 + i * 0.012, CH.z + 0.08 - (i % 2) * 0.1); ik.flush(); }
  // Arthur's things on the dais: his toy boat, a candle stub, a blanket folded (twelve years under the town)
  k.at(2.0, DA.h, -2.4, 0.6, () => toyBoat(k));
  candle(k, 2.35, DA.h, BZ + 0.3);
  k.add(rbox(0.6, 0.1, 0.45, 0.04), MAT.cloth('#5a4a6a', '#c8b890'), -0.0 + 2.1, DA.h + 0.05, BZ + 0.45, 0.1);
  // ---- the lamp pillars in the back corners (S18's two blocks, plan (1.3, 1.3) and (7.4, 1.3)) and one by the door
  for (const [x, z] of [[LX + 0.45, BZ + 0.45], [RX - 0.45, BZ + 0.45], [RX - 0.5, -0.4]]) {
    k.add(cyl(0.24, 0.28, 1.5, 10), K.stoneM(), x, 0.75, z);
    k.add(cyl(0.3, 0.3, 0.1, 10), K.capM(), x, 1.55, z);
    k.add(sphere(0.17, 14, 10), K.glowM(), x, 1.8, z);
    for (const a of [0, Math.PI / 2]) k.add(torus(0.18, 0.012, 4, 16), K.ironM(), x, 1.8, z, a);
    B.ccol(x, z, 0.3, 2.0);
    B.light('#8fd0ff', 2.6, 6.5, x, 1.9, z);
  }
  // ---- the back wall west of the dais: Arthur's chalk over the sluice's crank (sewers231.js puts it at x −0.75)
  k.add(plane(1.1, 1.1), M('sw_chalk', () => { const m = new THREE.MeshBasicMaterial({ map: K.chalkTex(), transparent: true, depthWrite: false }); m.userData.noShadow = true; return m; }), -1.2, 1.35, BZ + 0.02);
  k.at(1.0, 2.25, BZ + 0.03, 0, () => { k.add(disc(0.36, 20), MAT.brass(), 0, 0, 0); k.add(torus(0.22, 0.05, 6, 20), MAT.copper(), 0, 0, 0.03); });
  // ---- the west wall: the star plaque, S18's step (plan x 0.9–1.7, z 2.6–3.5) under blue rocks, its block (plan
  //      z 7–8.7) with the sewer works' spare pipe sections on it, the barrels in the south-west block (plan x 0.9–2.6,
  //      z 9.6–11.3): the near one still gives
  k.at(LX + 0.03, 1.75, -1.5, Math.PI / 2, () => {
    k.add(disc(0.42, 24), MAT.flat('#1a2c3c', 0.6), 0, 0, 0.0);
    k.add(torus(0.43, 0.04, 6, 24), MAT.brass(), 0, 0, 0.01);
    k.add(plane(0.6, 0.6), M('sw_starP161', () => new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (x) => { x.fillStyle = '#bfe8ff'; x.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = i % 2 ? 18 : 56; x.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } x.closePath(); x.fill(); }), transparent: true, alphaTest: 0.1 })), 0, 0, 0.02);
  });
  block(B, LX + 0.4, -3.05, 0.8, 0.85, 0.43, { body: K.stoneM(), cap: K.capM() });
  for (const [x, z, s] of [[LX + 0.45, -3.05, 0.8], [LX + 0.7, -2.2, 0.6]]) { k.add(blueRocks(), softMat, x, z === -3.05 ? 0.43 : 0, z, x, { sx: s, sy: s, sz: s }); if (z !== -3.05) B.ccol(x, z, 0.42 * s, 0.6 * s); }
  block(B, LX + 0.4, 1.75, 0.8, 1.7, 0.85, { body: K.stoneM(), cap: K.capM() });
  for (let i = 0; i < 3; i++) k.add(cyl(0.16, 0.16, 1.5, 12, true), MAT.paint(['#5a6a6a', '#6e4532', '#4a5a5e'][i], 0.8), LX + 0.3 + (i % 2) * 0.32, 0.85 + 0.16 + (i > 1 ? 0.28 : 0), 1.75, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 3; i++) k.add(torus(0.16, 0.03, 4, 12), MAT.paint('#6e4532', 0.85), LX + 0.3 + (i % 2) * 0.32, 0.85 + 0.16 + (i > 1 ? 0.28 : 0), 1.0, 0);
  const SB = { x0: LX, x1: LX + 1.7, z0: 3.5, z1: FZ };
  block(B, (SB.x0 + SB.x1) / 2, (SB.z0 + SB.z1) / 2 + 0.25, SB.x1 - SB.x0, SB.z1 - SB.z0 - 0.5, 0.43, { body: K.stoneM(), cap: K.capM() });
  k.at(LX + 0.45, 0.43, 4.45, 0, () => barrel(k, { r: 0.3, h: 0.8, pal: 'dark' }));
  k.at(LX + 1.2, 0.43, 4.7, 0, () => crate(k, 0.55, { pal: 'honey' }));
  B.put(LX + 1.25, 3.25, 0, barrel, { r: 0.33, h: 0.86, pal: 'honey' });
  R.givers.push({ id: 'sw_vbarrel', ...B.world(LX + 1.25, 3.25), y: 0, r: 0.33 + 1.05, top: 0.9, kinds: ['money'], n: 3 });
  // ---- the middle (S18's open floor): a drain grate, a few spiked rings along the rims, a blue rock by the door
  { const g = MAT.iron(); k.add(rbox(1.0, 0.03, 1.0, 0.01), MAT.flat('#1a2226', 0.9), -0.2, 0.012, 1.6); for (let i = 0; i < 6; i++) k.add(rbox(0.05, 0.05, 0.96, 0.01), g, -0.6 + i * 0.16, 0.03, 1.6); k.add(rbox(1.04, 0.05, 0.06, 0.01), g, -0.2, 0.03, 1.1); k.add(rbox(1.04, 0.05, 0.06, 0.01), g, -0.2, 0.03, 2.1); }
  for (let x = LX + 2.1; x < RX - 0.3; x += 0.75) K.spikedRing(k, x, 0, FZ - 0.25, x);
  for (let z = -2.6; z < FZ - 0.4; z += 0.75) if (Math.abs(z - DZ) > 1.2) K.spikedRing(k, RX - 0.25, 0, z, z);
  k.add(blueRocks(), softMat, RX - 0.7, 0, FZ - 0.8, 1.3, { sx: 0.7, sy: 0.7, sz: 0.7 }); B.ccol(RX - 0.7, FZ - 0.8, 0.3, 0.45);
  B.light('#9aa8b4', 1.8, 12, -0.5, 2.8, 0.5); B.light('#9aa8b4', 1.4, 10, 0, 2.8, -3.2);
  if (K.S231) R.s231 = K.buildVault231({ B, R, BZ });   // (SEWERS-231: the sluice crank under Arthur's chalk)
  R.vault = {
    chest: { ...B.world(CH.x, CH.z + CH.d / 2 + 0.75), y: DA.h, face: Math.PI, at: B.world(CH.x, CH.z) },
    setChest(open) { lid.rotation.x = open ? -1.75 : 0; inside.visible = !open; },
  };
  return B.finish();
}

// ================================================================ the ticket office (S8), Citadel's harbour
// plan → ours: x = plan x − 5.65, z = plan z − 5.25 (the box 0.85…10.45 × 0.9…9.6). ticket.js's own pieces handed over
// by its buildTicketRoom (`K`: the posters, the post lamps, the stools, the luggage bench, the till, the umbrellas)
export const TICKET161 = (() => {
  const W = 9.6, D = 8.7, LX = -W / 2, BZ = -D / 2, CZ = -0.35, DOORZ = 0.3;
  return { W, D, H: 3.7, LX, BZ, DOORZ, CZ, CX0: LX + 0.9, CX1: 2.6, CHD: 0.32,   // (the counter across the room, S8's band at plan z 4.8–5.6)
    till: { x: 0.85, z: CZ }, tickets: { x: 1.8, z: CZ },
    clerk: { x: 0.85, z: CZ - 0.8, a: 0 },                                   // (S8's Clerk at plan (6.5, 3.8): behind the till)
    frontChairs: [-3.3, -2.5, -1.7].map((x) => ({ x, z: D / 2 - 0.45, a: Math.PI })),
    wallChairs: [1.2, 2.2].map((z) => ({ x: LX + 0.45, z, a: Math.PI / 2 })),
    board: { x: LX + 0.03, z: 0.9 } };                                       // (the ferry's timetable, on the public side)
})();
export function buildTicket161(scene, physics, K) {
  const P = TICKET161, { W, D, H, LX, BZ, CZ, CX0, CX1 } = P, RX = W / 2, FZ = D / 2;
  const B = new RoomBuilder(scene, physics, 'ticket', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 10.5; R.follow = 0.6; R.music = 'office';
  const stone = wears('ticket', 'wall', () => K.stone), rough = MAT.rubble('grey'), cap = wears('ticket', 'cap', () => MAT.stone('grey', 1.4));
  const RED = () => MAT.paint('#b0302c', 0.45), METAL = () => MAT.paint('#cfcdd6', 0.35), DARK = () => MAT.paint('#7c7a86', 0.4);
  // (ROOMS-161 fixes 17.12, review161 §11: the checker floor softened, a warm grey for its black)
  shellOf(B, { W, D, H, t: 0.5, floor: wears('ticket', 'floor', () => MAT.tiles('#e8e4dc', '#8a8690', '#6a6870', true, 8)), slab: rough, body: stone, dado: wears('ticket', 'dado', () => stone), rail: MAT.iron(), cap, beam: null,
    back: [{ kind: 'window', at: -2.4, w: 0.9, h: 1.0, y0: 1.6, curtain: '#b0302c' }, { kind: 'window', at: 3.3, w: 0.9, h: 1.0, y0: 1.6, curtain: '#b0302c' }],
    left: [{ kind: 'window', at: 2.6, w: 0.9, h: 1.0, y0: 1.6, curtain: '#b0302c' }],
    east: [{ at: P.DOORZ, w: 1.4 }] });
  // ---- the door (S8's "to S43", the east wall at the counter's line): out to the harbour
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.DOORZ, r: 0.8, to: 'ticket-out' });
  R.spawn = { x: B.cx + RX - 1.4, z: B.cz + P.DOORZ, a: -Math.PI / 2 };
  // ---- the counter across the room (S8's band, plan x 1.7–8.8), its tall middle with the till (plan x 6.1–6.9), the
  //      cabinet at its west end (S8's dark block at plan x 0.9–1.7); its east end open: the way behind it
  k.add(rbox(CX1 - CX0, 1.0, 0.6, 0.12), METAL(), (CX0 + CX1) / 2, 0.5, CZ);
  k.add(rbox(CX1 - CX0 + 0.08, 0.05, 0.66, 0.02), DARK(), (CX0 + CX1) / 2, 1.02, CZ);
  B.col((CX0 + CX1) / 2, CZ, (CX1 - CX0) / 2, P.CHD, 1.05, { noStand: true });
  // (ROOMS-161 fixes 17.12, review161 §11: the plain grey slab faced in wood on the public's side: framed panels, a
  //  kick rail, the top's edge in honey wood)
  { const cl = CX1 - CX0, cm = (CX0 + CX1) / 2, fz = CZ + 0.3, n = Math.max(3, Math.round(cl / 1.1)), pw = cl / n;
    k.add(rbox(cl + 0.02, 0.86, 0.03, 0.01), MAT.wood('dark'), cm, 0.5, fz + 0.016);
    for (let i = 0; i < n; i++) k.add(rbox(pw - 0.16, 0.58, 0.02, 0.01), MAT.wood('honey'), CX0 + (i + 0.5) * pw, 0.52, fz + 0.035);
    k.add(rbox(cl + 0.04, 0.08, 0.05, 0.01), MAT.wood('dark'), cm, 0.04, fz + 0.03);
    k.add(rbox(cl + 0.1, 0.035, 0.05, 0.01), MAT.wood('honey'), cm, 1.03, fz + 0.04); }
  k.add(rbox(0.75, 1.15, 0.6, 0.04), MAT.wood('honey'), LX + 0.45, 0.575, CZ);
  for (const y of [0.35, 0.85]) k.add(rbox(0.6, 0.02, 0.02, 0.005), MAT.brass(), LX + 0.45, y, CZ + 0.31);
  B.col(LX + 0.45, CZ, 0.4, 0.32, 1.2, { noStand: true });
  // the ticket window over the till: two posts, a glass, the board over it
  for (const s of [-1, 1]) k.add(rbox(0.06, 1.0, 0.06, 0.01), DARK(), P.till.x + s * 0.55, 1.55, CZ - 0.2);
  k.add(rbox(1.16, 0.08, 0.08, 0.01), DARK(), P.till.x, 2.08, CZ - 0.2);
  k.add(plane(1.04, 0.7), MAT.glass('#e4f0f4', 0.2), P.till.x, 1.6, CZ - 0.2);
  k.add(plane(1.3, 0.36), MAT.map(sign(['TICKETS', 'DESERT ISLAND FERRY'], '#b0302c', '#f2ead6'), 0.8), P.till.x, 2.35, CZ - 0.18);
  k.at(P.till.x, 1.045, P.till.z, 0, () => K.till(k));
  for (let i = 0; i < 4; i++) k.add(rbox(0.22, 0.012, 0.14, 0.004), MAT.paint(['#f2ead6', '#e8d8a8', '#f2ead6', '#d8e8f0'][i], 0.7), P.tickets.x + (i % 2) * 0.03, 1.05 + i * 0.012, P.tickets.z + 0.05);
  ledger(k, -2.2, 1.045, CZ + 0.02, -0.1); papers(k, -1.0, 1.045, CZ + 0.05, 3, 4);
  k.add(cyl(0.05, 0.06, 0.06, 10), MAT.brass(), 1.45, 1.075, CZ + 0.18);   // (the bell)
  for (const dx of [-2.2, 2.05]) k.at(dx, 0, CZ, 0, () => hangingLamp(k, 2.6, H, { shade: '#b0302c' }));
  lampJoists(k, [[-2.2, CZ], [2.05, CZ]], { top: H, BZ, LX, axis: 'w' });   // (one beam over the counter's line)   // (ROOMS-161 fixes 17.12, review161 §9)
  R.npcSpots = { clerk: { x: B.cx + P.clerk.x, z: B.cz + P.clerk.z, a: P.clerk.a } };
  // ---- the staff's side behind it: S8's boxes (plan x 4.2–5.8, z 0.9–3.5) as the parcels' shelf, a sack, the stack;
  //      the corner bench with the luggage (S8's raised blocks in the north-west), the clerk's stools and chair, the plant
  //      on its stand in the north-east (S8's block by the east wall), the Temple poster on the back wall (plan x 6–7.8)
  B.put(-0.6, BZ + 0.22, 0, (kk) => goodsShelf(kk, { w: 1.4, h: 1.9, d: 0.34, rows: 4, pal: 'honey', seed: 12 }));
  B.put(-1.6, BZ + 0.4, 0.4, (kk) => sack(kk, { s: 0.95, c: '#8a7a5a', tie: '#b0302c' }));
  B.put(-0.6, -2.4, 0.2, (kk) => boxStack(kk, { n: 3, seed: 9, w: 0.55 }));
  B.put(LX + 1.15, BZ + 0.4, 0, (kk) => K.luggageBench(kk));
  B.put(LX + 0.4, -2.25, Math.PI / 2, (kk) => { kk.add(rbox(1.0, 0.42, 0.5, 0.1), RED(), 0, 0.3, 0); return { hw: 0.5, hd: 0.27, top: 0.5 }; });
  for (const x of [-1.5, 2.0]) B.put(x, CZ - 1.25, 0, (kk) => K.stool(kk));
  B.put(3.2, -2.1, -0.6, (kk) => chair(kk, { pal: 'pale', cushion: '#b0302c' }));
  B.put(RX - 0.5, BZ + 0.55, 0, (kk) => { kk.add(cyl(0.4, 0.45, 0.25, 16), DARK(), 0, 0.125, 0); return { r: 0.45, top: 0.25 }; });
  k.at(RX - 0.5, 0.25, BZ + 0.55, 0, () => pottedPlant(k, { kind: 'spiky', s: 1.2, potColor: '#3a3a40' }));
  k.add(plane(0.75, 1.0), K.templePoster(), 1.3, 1.75, BZ + 0.03);
  k.add(plane(1.0, 0.72), K.shipPoster(), -2.4, 2.95, BZ + 0.03);
  k.add(cyl(0.24, 0.24, 0.05, 20), DARK(), 1.3, 3.0, BZ + 0.05, 0, { rx: Math.PI / 2 });
  k.add(new THREE.CircleGeometry(0.21, 20), MAT.map(CANV.clock(), 0.6), 1.3, 3.0, BZ + 0.085);
  // ---- the public's side in front: red chairs along the west wall and the front, the timetable, the globe lamps by the
  //      front (S8's light blocks along the south), a rug before the till (S8's cash_register), umbrellas and the coat
  //      stand by the door, a pile of luggage in the south-east
  for (const c of [...P.wallChairs, ...P.frontChairs]) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'pale', cushion: '#b0302c' }));
  k.at(P.board.x, 1.5, P.board.z, Math.PI / 2, () => noticeBoard(k, 0.8, 0.6, 13));
  // (ROOMS-161 fixes 17.12, review161 §11: the ferry's times on a painted board over the notices, read from the queue)
  { const tt = canvasTex(256, 176, (x, w, h) => { x.fillStyle = '#23303a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#e8dcc0'; x.lineWidth = 4; x.strokeRect(6, 6, w - 12, h - 12);
      x.fillStyle = '#b0302c'; x.fillRect(6, 6, w - 12, 34); x.fillStyle = '#f2ead6'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = 'bold 22px sans-serif'; x.fillText('FERRY TIMES', w / 2, 24);
      x.font = 'bold 17px sans-serif'; x.fillText('DESERT ISLAND', w / 2, 60); x.textAlign = 'left'; x.font = '16px monospace';
      [['08:00', 'daily'], ['12:30', 'daily'], ['17:00', 'daily']].forEach(([t, n], i) => { x.fillStyle = '#ffd860'; x.fillText(t, 40, 86 + i * 22); x.fillStyle = '#e8dcc0'; x.fillText(n, 130, 86 + i * 22); });
      x.textAlign = 'center'; x.fillStyle = '#c8a8a0'; x.font = 'italic 14px sans-serif'; x.fillText('Port Ludo: no service', w / 2, 152); });
    k.at(LX + 0.03, 2.55, P.board.z, Math.PI / 2, () => { k.add(rbox(1.16, 0.82, 0.04, 0.01), MAT.wood('dark'), 0, 0, 0.02); k.add(plane(1.08, 0.74), MAT.map(tt, 0.7), 0, 0, 0.042); }); }
  for (const [x, z] of [[1.6, FZ - 0.5], [3.55, FZ - 0.5], [LX + 0.5, 3.4]]) B.put(x, z, 0, (kk) => K.postLamp(kk));
  k.at(P.till.x, 0.01, 1.4, 0, () => rug(k, 1.3, 2.6, ['#b0302c', '#e8dcc0', '#2f6f74', '#7a2a22', '#f2ead6'], 3));
  B.put(RX - 0.4, 1.75, 0.3, (kk) => K.umbrellaStand(kk));
  B.put(RX - 0.4, 2.7, 0, (kk) => { coatStand(kk); return { r: 0.25, top: 1.8 }; });
  B.put(-0.3, FZ - 0.45, 0.2, (kk) => K.luggageBench(kk));
  k.at(-3.6, 2.3, BZ + 0.03, 0, () => hanging(k, { w: 0.8, h: 1.0, bands: ['#2f6f74', '#e8dcc0', '#b0302c', '#e8dcc0', '#2f6f74'] }));
  B.light('#ffe8c8', 4.5, 12, -0.8, 3.4, 1.6); B.light('#ffe8c8', 4, 10, 1.6, 3.4, -2.2); B.light('#ffe8c8', 2.5, 8, -3.4, 3.2, -2.6);
  return { ticket: B.finish() };
}

// ================================================================ the school (S37), Citadel's upper terrace
// plan → ours: x = plan x − 6.55, z = plan z − 4.8 (the box 0.9…12.2 × 0.9…8.7). cschool.js's pin board handed over (`K`)
export const CSCHOOL161 = (() => {
  const W = 11.3, D = 7.8, LX = -W / 2, BZ = -D / 2, DOORX = 2.6;
  const desk = { x: LX + 1.55, z: 0 };                           // (the teacher's desk before the board: S37's Teacher at plan (1.7, 4.8))
  const cols = [-1.5, 0.9, 3.3], rows = [-2.0, 0.9];             // (the pupils' desks, three columns where S37's kids sit)
  const bx = (c) => cols[c] + 0.62;
  return { W, D, H: 3.5, LX, BZ, DOORX, desk, cols, rows, bx,
    spot: { x: LX + 0.75, z: desk.z, a: Math.PI / 2 },
    board: { z: 0, w: 2.6 },
    chair: { x: LX + 1.35, z: -2.4, a: Math.PI / 2 + 0.4 },
    globe: { x: 2.3, z: -3.3 }, books: { x: 4.35, z: BZ + 0.2 }, balls: { x: 5.1, z: 3.3 }, coats: { x: 4.1, z: 3.35 },
    drawings: { x: -0.6 }, windows: [-3.2, 1.6, 4.4], stage: { x0: LX, x1: -2.4, z0: 1.4, z1: D / 2, h: 0.3 } };
})();
export function buildCSchool161(scene, physics, K) {
  const P = CSCHOOL161, { W, D, H, LX, BZ, DOORX } = P, RX = W / 2, FZ = D / 2, t = 0.45;
  const B = new RoomBuilder(scene, physics, 'cschool', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 11; R.follow = 0.65; R.music = 'village'; R.surface = 'wood';
  const body = wears('cschool', 'wall', () => K.stone), cap = MAT.wood('dark'), teal = MAT.paint('#3f9a94', 0.5);
  shellOf(B, { W, D, H, t, floor: MAT.planks('honey'), slab: MAT.rubble('grey'), body, dado: MAT.wainscot('honey'), rail: cap, cap, beam: cap,
    back: P.windows.map((x) => ({ kind: 'window', at: x, w: 1.1, h: 1.25, y0: 1.25, frame: teal, sill: cap })),
    south: [{ at: DOORX, w: 1.4 }] });
  // ---- the door (S37's "to S48", the south wall right of the middle): out to the terrace
  R.exits.push({ x: B.cx + DOORX, z: B.cz + FZ - 0.45, r: 0.8, to: 'cschool-out' });
  R.spawn = { x: B.cx + DOORX, z: B.cz + FZ - 1.4, a: Math.PI };
  // ---- the west wall: the blackboard behind the teacher, her desk (register, bell, an apple, the slates), her chair
  //      aside; S37's Twinsun poster north of the board (plan z 1.7–2.6)
  k.at(LX + 0.02, 1.6, P.board.z, Math.PI / 2, () => chalkboard(k, P.board.w, 1.1));
  B.put(P.desk.x, P.desk.z, Math.PI / 2, (kk) => table(kk, { w: 1.3, d: 0.7, h: 0.76, pal: 'dark' }));
  ledger(k, P.desk.x - 0.05, 0.78, P.desk.z + 0.25, Math.PI / 2 + 0.1, '#2f6f74');
  k.add(cyl(0.05, 0.06, 0.06, 10), MAT.brass(), P.desk.x + 0.1, 0.81, P.desk.z - 0.45);
  k.add(sphere(0.045, 10, 8), MAT.flat('#c8302a', 0.4), P.desk.x + 0.15, 0.82, P.desk.z - 0.1);
  for (let i = 0; i < 4; i++) k.add(rbox(0.26, 0.012, 0.18, 0.004), MAT.paint('#3a3a40', 0.6), P.desk.x - 0.1, 0.785 + i * 0.013, P.desk.z + 0.5);
  B.put(P.chair.x, P.chair.z, P.chair.a, (kk) => chair(kk, { pal: 'dark', cushion: '#3f9a94' }));
  k.add(plane(1.3, 0.95), MAT.map(canvasTex(192, 140, (x, w, h) => { x.fillStyle = '#16304a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a050'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#3a7ac8'; x.beginPath(); x.ellipse(w / 2, h / 2 + 8, 58, 36, 0, 0, 7); x.fill(); x.fillStyle = '#5aa04a'; for (const [a, b, r] of [[-26, 4, 14], [18, 14, 18], [30, -8, 9], [-8, 24, 8]]) { x.beginPath(); x.arc(w / 2 + a, h / 2 + 8 + b, r, 0, 7); x.fill(); } x.fillStyle = '#ffd860'; x.beginPath(); x.arc(30, 26, 12, 0, 7); x.fill(); x.fillStyle = '#ff9a40'; x.beginPath(); x.arc(w - 30, 26, 9, 0, 7); x.fill(); }), 0.85), LX + 0.03, 1.85, -2.7, Math.PI / 2);
  // ---- the pupils' desks and benches, three columns, two rows, facing the board (S37's kids at their places)
  for (let c = 0; c < 3; c++) for (const z of P.rows) {
    B.put(P.cols[c], z, Math.PI / 2, (kk) => table(kk, { w: 1.6, d: 0.48, h: 0.62, pal: 'honey' }));
    B.put(P.bx(c), z, Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'honey' }));
    for (const dz of [-0.4, 0.4]) { k.add(rbox(0.2, 0.012, 0.15, 0.004), MAT.paint('#3a3a40', 0.6), P.cols[c] + 0.05, 0.635, z + dz); k.add(cyl(0.01, 0.01, 0.14, 5), MAT.flat('#e8b830', 0.8), P.cols[c] + 0.12, 0.64, z + dz + 0.1, 0.4, { rz: Math.PI / 2 }); }
  }
  // ---- the back wall: the drawings and the two class pictures between the windows; the plant in the north-west corner;
  //      the low bookcase under the east window (S37's band at plan x 9.6–12.2) and the globe
  k.at(P.drawings.x, 2.0, BZ + 0.02, 0, () => { k.add(rbox(2.3, 1.18, 0.03, 0.01), cap, 0, 0, 0.015); k.add(plane(2.2, 1.1), K.pinBoard(), 0, 0, 0.04); });
  k.at(LX + 0.5, 0, BZ + 0.5, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.3, potColor: '#3f9a94' }));
  B.ccol(LX + 0.5, BZ + 0.5, 0.42, 1.1);
  B.put(P.books.x, P.books.z, 0, (kk) => bookcase(kk, { w: 2.4, h: 1.1, d: 0.34, pal: 'honey', seed: 72, shelves: 2 }));
  B.put(P.globe.x, P.globe.z, 0, (kk) => {
    kk.add(cyl(0.2, 0.24, 0.05, 12), MAT.wood('dark'), 0, 0.025, 0);
    kk.add(cyl(0.025, 0.03, 0.8, 8), MAT.wood('dark'), 0, 0.42, 0);
    kk.add(torus(0.27, 0.012, 5, 24, Math.PI), MAT.brass(), 0, 1.06, 0, 0, { rz: -Math.PI / 2 });
    kk.add(sphere(0.25, 16, 12), MAT.flat('#3a8ac8', 0.5), 0, 1.06, 0);
    for (const [a, b] of [[0.4, 0.3], [2.2, -0.2], [4.0, 0.5]]) kk.add(sphere(0.1, 8, 6), MAT.flat('#5aa04a', 0.6), Math.sin(a) * 0.2, 1.06 + b * 0.25, Math.cos(a) * 0.2, 0, { sy: 0.5 });
    for (const s of [-1, 1]) { kk.add(cyl(0.006, 0.006, 0.3, 4), MAT.brass(), s * 0.3, 1.3, 0, 0, { rz: s * 0.6 }); kk.add(sphere(0.05, 8, 6), MAT.glow('#fff0b0', '#ffc040', 0.9), s * 0.4, 1.42, 0); }
    return { r: 0.3, top: 1.35 };
  });
  // ---- the south-west: S37's raised block (plan x 1.7–4.4, z 6.1–8.7), the reading corner on a low wooden stage: a rug,
  //      cushions, two crates of books
  const S = P.stage, sw = S.x1 - S.x0, sd = S.z1 - S.z0, sx = (S.x0 + S.x1) / 2, sz = (S.z0 + S.z1) / 2;
  k.add(rbox(sw, S.h, sd, 0.03), MAT.planks('dark'), sx, S.h / 2, sz);
  k.add(rbox(sw, 0.05, 0.08, 0.02), cap, sx, S.h - 0.02, S.z0 + 0.04);
  B.col(sx, sz, sw / 2, sd / 2, S.h);
  k.at(sx + 0.1, S.h + 0.005, sz + 0.1, 0, () => rug(k, sw - 0.6, sd - 0.6, ['#3f9a94', '#f2ead6', '#e8b830', '#c83a3a', '#f2ead6'], 7));
  for (let i = 0; i < 4; i++) k.add(rbox(0.45, 0.12, 0.45, 0.06), MAT.cloth(['#c83a3a', '#3a6ac8', '#e8b830', '#3a9a5a'][i], '#f2ead6'), S.x0 + 0.7 + i * 0.68, S.h + 0.06, sz - 0.2 + (i % 2) * 0.5, i * 0.4);
  for (const [x, z] of [[S.x0 + 0.45, S.z1 - 0.4], [S.x1 - 0.45, S.z1 - 0.4]]) { k.at(x, S.h, z, 0, () => crate(k, 0.5, { pal: 'honey' })); books(k, x - 0.18, x + 0.18, S.h + 0.5, z, 0.3, Math.round(x * 3)); }
  B.col(S.x0 + 0.45, S.z1 - 0.4, 0.25, 0.25, S.h + 0.5, { noStand: true }); B.col(S.x1 - 0.45, S.z1 - 0.4, 0.25, 0.25, S.h + 0.5, { noStand: true });
  // ---- by the door: the coat stand with the children's coats, the basket of balls (S37's block in the south-east), the
  //      paper rolls (S37's paper_rolls by its door) in a basket
  B.put(P.balls.x, P.balls.z, 0, (kk) => { const f = basket(kk, { r: 0.3, fill: '#e8a030' }); for (let i = 0; i < 4; i++) kk.add(sphere(0.1, 10, 8), MAT.flat(['#c83a3a', '#3a6ac8', '#e8b830', '#3a9a5a'][i], 0.5), Math.sin(i * 1.7) * 0.12, 0.3 + (i % 2) * 0.06, Math.cos(i * 1.7) * 0.12); return f || { r: 0.32, top: 0.45 }; });
  B.put(P.coats.x, P.coats.z, 0, (kk) => { coatStand(kk); for (let i = 0; i < 3; i++) { const a = i * 2.1; kk.add(rbox(0.22, 0.45, 0.08, 0.03), MAT.paint(['#c83a3a', '#e0b03a', '#3a6ac8'][i], 0.7), Math.sin(a) * 0.14, 1.25, Math.cos(a) * 0.14, a); } return { r: 0.28, top: 1.8 }; });
  B.put(1.2, FZ - 0.4, 0, (kk) => { kk.add(lathe([[0.001, 0], [0.22, 0], [0.26, 0.4], [0.001, 0.4]], 14), MAT.flat('#b8884a', 0.95), 0, 0, 0); for (let i = 0; i < 6; i++) kk.add(cyl(0.035, 0.035, 0.7, 8), MAT.flat(['#f2ead6', '#e8dcc0', '#dfe8ee'][i % 3], 0.9), Math.sin(i * 1.1) * 0.1, 0.55, Math.cos(i * 1.1) * 0.1, 0, { rx: 0.15 * Math.sin(i), rz: 0.15 * Math.cos(i) }); return { r: 0.27, top: 0.9 }; });
  R.npcSpots = { teacher: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  for (const z of P.rows) for (const x of [-0.3, 2.1]) k.at(x, 0, z, 0, () => hangingLamp(k, 2.6, H, { shade: '#3f9a94' }));
  lampJoists(k, P.rows.flatMap((z) => [[-0.3, z], [2.1, z]]), { top: H, BZ, LX });   // (ROOMS-161 fixes 17.12, review161 §9)
  B.light('#fff2dc', 5, 13, -1.6, 3.2, -0.6); B.light('#fff2dc', 4.5, 12, 2.6, 3.2, 1.0);
  return { cschool: B.finish() };
}

// ================================================================ the pharmacy (S22), Bug Street
// plan → ours: x = plan x − 6.05, z = plan z − 6.05 (the box 0.85…11.25 square). pharmacy.js's pieces handed over (`K`):
// the shelves of jars, the ladders, the lamps, the bauble trees, the till, the mortar, the scales, the herbs
export const PHARMACY161 = (() => {
  const W = 10.4, D = 10.4, LX = -W / 2, BZ = -D / 2, CX = 0.05, CZ = 0.3, CW = 7.0;
  return { F: 1, W, D, H: 3.7, LX, BZ, DOORX: 0.9, CX, CZ, CW,
    spot: { x: CX - 0.3, z: CZ - 0.85, a: 0 },                                  // (behind the counter, at the till: S22's cash register)
    wallX: LX + 0.2, wallShelves: [-1.5, 0.3, 3.4], wallShelfW: [1.6, 1.6, 1.6], ladderZ: 1.85,
    backZ: BZ + 0.2, backShelves: [-1.6, 0.2], honeyShelves: [2.65, 4.25], ladderX: 1.45,
    drawers: { x: W / 2 - 0.25, z: -2.6 } };
})();
export function buildPharmacy161(scene, physics, K) {
  const P = PHARMACY161, { W, D, H, LX, BZ, CX, CZ, CW } = P, RX = W / 2, FZ = D / 2;
  const B = new RoomBuilder(scene, physics, 'pharmacy', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 11; R.follow = 0.6; R.music = 'office';
  const stone = wears('pharmacy', 'wall', () => K.stone), rough = MAT.rubble('grey'), cap = wears('pharmacy', 'cap', () => MAT.stone('grey', 1.4));
  shellOf(B, { W, D, H, t: 0.5, floor: wears('pharmacy', 'floor', () => MAT.tiles('#b8b6b0', '#aeaca6', '#4a4a50', false, 6)), slab: rough, body: stone, dado: stone, rail: MAT.iron(), cap, beam: null,
    south: [{ at: P.DOORX, w: 1.4 }] });
  // ---- the door (S22's "to S8"… the street: the south wall, right of the middle)
  R.exits.push({ x: B.cx + P.DOORX, z: B.cz + FZ - 0.45, r: 0.8, to: 'pharmacy-out' });
  R.spawn = { x: B.cx + P.DOORX, z: B.cz + FZ - 1.4, a: Math.PI };
  const blk = MAT.paint('#26262c', 0.6);
  for (const [x, z] of [[-2.3, -1.6], [0.8, -2.8], [3.0, 0.8], [-0.5, 2.0], [2.0, 3.0], [-3.2, -0.3], [3.5, -2.3], [0.2, -0.1], [-4.0, 3.2], [4.2, -3.6], [-1.5, -3.5], [-2.6, 4.0], [1.6, 1.4]]) { const T = 1 / 3, on = (v) => (Math.floor(v / T) + 0.5) * T, s = ROOMS2312 ? T - 0.012 : 0.42; k.add(plane(s, s), blk, ROOMS2312 ? on(x) : x, 0.012, ROOMS2312 ? on(z) : z, 0, { rx: -Math.PI / 2 }); }   // (TEXROUND-2312: each black tile lies on a tile of the floor)
  // ---- the counter across the room (S22's row at plan z 5.8–6.9, x 2.6–9.6), open at both ends: the till in the middle,
  //      the blue bauble tree at its west end and the red one at its east (where S22's magic and life vendors stood)
  k.add(rbox(CW, 0.95, 0.75, 0.36), K.METAL(), CX, 0.475, CZ);
  k.add(rbox(CW + 0.06, 0.05, 0.81, 0.38), K.DARK(), CX, 0.97, CZ);
  B.col(CX, CZ, CW / 2, 0.4, 1.0, { noStand: true });
  k.at(CX, 0.995, CZ, 0, () => K.till(k));
  jar(k, CX - 0.9, 0.995, CZ + 0.05, 'bottle', '#3f9a5a', 1.2);
  for (const dx of [-1.3, -0.6]) jar(k, CX + dx, 0.995, CZ - 0.1, 'bottle', '#d8e8ec', 0.7);
  k.at(CX - CW / 2 + 0.35, 0.995, CZ, 0, () => K.baubleTree(k, '#2f6aa8'));
  k.at(CX + CW / 2 - 0.35, 0.995, CZ, 0, () => K.baubleTree(k, '#c83a3a'));
  K.mortar(k, CX - 2.0, 0.995, CZ + 0.1); K.scales(k, CX + 1.4, 0.995, CZ - 0.05);
  papers(k, CX + 0.8, 0.995, CZ + 0.15, 2, 9);
  k.at(CX + 2.3, 0.995, CZ - 0.05, 0, () => basket(k, { r: 0.13, fill: '#f2ead6' }));
  for (const dx of [-2.0, 2.0]) k.at(CX + dx, 0, CZ, 0, () => hangingLamp(k, 2.6, H, { shade: '#2f6f74' }));
  lampJoists(k, [[CX - 2.0, CZ], [CX + 2.0, CZ]], { top: H, BZ, LX, axis: 'w' });   // (one beam over the counter's line)   // (ROOMS-161 fixes 17.12, review161 §9)
  R.npcSpots = { pharmacist: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  // ---- the shelves of jars: the west wall (S22's dark band, plan x 0.9–1.7) and the back wall, a ladder on each; the
  //      Mosquibees' honey on the back wall's east shelves; the herb drawers on the east wall behind the counter
  const honey = (row, i) => (row === 1 ? ['jar', ['#e8a030', '#d88a20'][i % 2], 1.15] : K.apothecary(row, i));
  P.wallShelves.forEach((z, i) => B.put(P.wallX, z, Math.PI / 2, (kk) => K.shelves(kk, P.wallShelfW[i], K.apothecary)));
  B.put(LX + 0.22, P.ladderZ, Math.PI / 2, (kk) => K.ladder(kk));
  for (const x of P.backShelves) B.put(x, P.backZ, 0, (kk) => K.shelves(kk, 1.7, K.apothecary));
  B.put(P.ladderX, BZ + 0.22, 0, (kk) => K.ladder(kk));
  for (const x of P.honeyShelves) B.put(x, P.backZ, 0, (kk) => K.shelves(kk, 1.5, honey));
  for (const x of [...P.backShelves, ...P.honeyShelves]) for (let i = 0; i < 3; i++) K.herbs(k, x - 0.5 + i * 0.5, 2.85, P.backZ + 0.1);
  B.put(P.drawers.x, P.drawers.z, -Math.PI / 2, (kk) => {
    kk.add(rbox(1.4, 1.3, 0.45, 0.03), MAT.wood('dark'), 0, 0.65, 0);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { kk.add(rbox(0.24, 0.24, 0.02, 0.01), MAT.wood('honey'), -0.56 + j * 0.28, 0.22 + i * 0.29, 0.23); kk.add(sphere(0.018, 6, 4), MAT.brass(), -0.56 + j * 0.28, 0.22 + i * 0.29, 0.25); }
    K.mortar(kk, -0.35, 1.3, 0.0);
    return { hw: 0.7, hd: 0.23, top: 1.3 };
  });
  // ---- S22's two flower pots: the stone planters in the north-west and south-east corners, a great plant in each
  const planter = (x, z, w, d, s) => {
    k.add(rbox(w, 0.5, d, 0.05), cap, x, 0.25, z);
    k.add(rbox(w - 0.16, 0.04, d - 0.16, 0.02), MAT.flat('#4a3a2a', 0.95), x, 0.5, z);
    k.at(x, 0.5, z, 0, () => pottedPlant(k, { kind: 'leafy', s, potColor: '#5e5c66' }));
    B.col(x, z, w / 2, d / 2, 0.5, { noStand: true }); B.ccol(x, z, 0.4, 1.6);
  };
  planter(LX + 1.25, BZ + 1.25, 2.1, 2.1, 1.6);
  for (let i = 0; i < 5; i++) k.add(sphere(0.06, 8, 6), MAT.flat('#c8302a', 0.4), LX + 1.25 + Math.sin(i * 1.9) * 0.3, 1.6 + (i % 2) * 0.12, BZ + 1.25 + Math.cos(i * 1.9) * 0.25);
  planter(RX - 1.15, FZ - 1.1, 1.9, 1.8, 1.15);
  // ---- the public's side: the rug where customers wait, two red chairs by the south wall, the globe lamps, the
  //      umbrella stand by the east wall (S22's Umbrella), the sacks of dried leaves, two teal urns, the notice board
  k.at(CX - 0.4, 0.01, CZ + 1.7, 0, () => rug(k, 3.2, 1.3, ['#2f6f74', '#e8dcc0', '#b0302c', '#1f4a50', '#f2ead6'], 5));
  for (const x of [-2.2, -1.4]) B.put(x, FZ - 0.45, Math.PI, (kk) => chair(kk, { pal: 'pale', cushion: '#b0302c' }));
  for (const [x, z] of [[RX - 0.45, -0.4], [LX + 1.3, FZ - 0.45]]) B.put(x, z, 0, (kk) => K.postLamp(kk));
  B.put(RX - 0.4, 1.95, 0, (kk) => {
    kk.add(cyl(0.16, 0.14, 0.5, 12), K.DARK(), 0, 0.25, 0);
    for (let i = 0; i < 3; i++) { const a = i * 2.1; kk.add(cyl(0.012, 0.012, 0.85, 5), K.IRON(), Math.sin(a) * 0.06, 0.65, Math.cos(a) * 0.06, 0, { rz: Math.sin(a) * 0.08 }); kk.add(lathe([[0.001, 0.0], [0.07, 0.05], [0.03, 0.38], [0.001, 0.42]], 8), MAT.cloth(['#b0302c', '#2f6f74', '#e8b830'][i], '#1e1e26'), Math.sin(a) * 0.06, 0.55, Math.cos(a) * 0.06); }
    return { r: 0.2, top: 1.1 };
  });
  B.put(RX - 0.6, -1.45, -0.4, (kk) => sackPile(kk, { seed: 6 }));
  for (const [x, z] of [[LX + 0.5, 4.75], [LX + 1.05, 4.6]]) B.put(x, z, 0, (kk) => { jar(kk, 0, 0, 0, 'urn', '#3f9aa8', 1.9); return { r: 0.28, top: 0.8 }; });
  k.at(LX + 0.03, 1.6, 4.68, Math.PI / 2, () => noticeBoard(k, 0.6, 0.5, 17));
  k.at(LX + 0.04, 2.75, -4.15, Math.PI / 2, () => hanging(k, { w: 0.6, h: 0.5, bands: ['#2f6f74', '#e8dcc0', '#2f6f74'] }));
  B.light('#f0f4ff', 5, 14, -1.0, 3.4, 0.8); B.light('#f0f4ff', 4.5, 12, 2.6, 3.4, -2.2); B.light('#f0f4ff', 3, 9, -2.4, 3.2, 3.4);
  return { pharmacy: B.finish() };
}

// ================================================================ Mr Bazoo's shop (S14), by the harbour path
// plan → ours: x = plan x − 7.0, z = plan z − 5.25 (the box 0.9…13.1 × 0.9…9.6). bazoo.js's pieces handed over (`K`):
// the display tables, the bauble trees, the till, the rabbit and the figure, the stone; citadel72's arch and radiator.
// Miss Bloop's corner (npcs179world.js BLOOP: the case at (−2.2, 3.32), the bust at (−3.2, 3.4)) stays where it was:
// this plan keeps the south wall's west half free for it, and a screen stands behind the case for the tunic
export const BAZOO161 = (() => {
  const W = 12.2, D = 8.7, LX = -W / 2, BZ = -D / 2, CX = -0.7, CZ = 1.55, CW = 3.0, CD = 3.3;
  return { F: 1, W, D, H: 3.6, LX, BZ, DOORZ: 2.25, CX, CZ, CW, CD,
    VX: 0.5, VZ0: CZ - CD + 0.3,                                    // (the counter's long arm, north–south: S14's band at plan x 6.1–7.8)
    till: { x: CX, z: CZ - 0.6, a: 0 },                             // (Mr Bazoo inside the L, at the till: S14's cash register)
    front: CZ + 0.3,                                                // (the counter's front face, toward the door's side)
    tables: { rabbit: [LX + 0.45, -0.6, Math.PI / 2, 1.5], corner: [-2.35, BZ + 0.45, 0, 1.4], fruit: [0.35, BZ + 0.45, 0, 2.0],
      bottle: [4.0, BZ + 0.45, 0, 1.8], bowl: [W / 2 - 0.5, 0.3, -Math.PI / 2, 1.4], zeelich: [W / 2 - 0.5, -2.1, -Math.PI / 2, 1.2] } };
})();
export function buildBazoo161(scene, physics, K) {
  const P = BAZOO161, { W, D, H, LX, BZ, CX, CZ, CW, VX, VZ0, DOORZ } = P, RX = W / 2, FZ = D / 2;
  const B = new RoomBuilder(scene, physics, 'bazoo', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 11.5; R.follow = 0.65; R.music = 'office';
  const stone = wears('bazoo', 'wall', () => K.stone), rough = MAT.rubble('grey'), cap = wears('bazoo', 'cap', () => MAT.stone('grey', 1.4));
  shellOf(B, { W, D, H, t: 0.5, floor: wears('bazoo', 'floor', () => MAT.tiles('#a7a5a0', '#9a9893', '#3c3c40', false, 5)), slab: rough, body: stone, dado: stone, rail: MAT.iron(), cap, beam: null,
    left: [K.C72 ? { at: DOORZ, w: 1.4, h: 2.4 + 0.7, y0: 0, kind: 'arch' } : { at: DOORZ, w: 1.4, h: 2.4, y0: 0, kind: 'door' }] });
  if (K.C72) K.archDoor(B, { LX, z: DOORZ, w: 1.4, hs: 2.4, t: 0.5, body: stone, ring: cap, sill: doorSill('bazoo') });
  // ---- the door (S14's, the west wall's south end, as before): out to the harbour path
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.75, to: 'bazoo-out' });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };
  // ---- the counter: S14's L of pale metal, its long arm north–south (plan x 6.1–7.8, z 3.5–7) and its short arm west
  //      along the front with the till (S14's cash register); Mr Bazoo inside the L; the red bauble tree at the short
  //      arm's end, the teal one at the long arm's (S14's two vendors), the holomap on the long arm (S14's Holomap)
  const vz1 = CZ + 0.3, vd = vz1 - VZ0;
  k.add(rbox(CW, 0.95, 0.6, 0.2), K.METAL(), CX, 0.475, CZ);
  k.add(rbox(0.6, 0.94, vd - 0.04, 0.2), K.METAL(), VX, 0.47, VZ0 + vd / 2 - 0.02);
  k.add(rbox(CW + 0.08, 0.05, 0.66, 0.02), K.DARK(), CX, 0.97, CZ);
  k.add(rbox(0.66, 0.05, vd + 0.06, 0.02), K.DARK(), VX, 0.976, VZ0 + vd / 2);
  B.col(CX, CZ, CW / 2, 0.32, 1.0, { noStand: true });
  B.col(VX, VZ0 + vd / 2, 0.32, vd / 2, 1.0, { noStand: true });
  k.at(CX, 0.995, CZ, Math.PI, () => K.till(k));
  k.at(CX - CW / 2 + 0.25, 0.995, CZ, 0, () => K.baubleTree(k, '#c83a3a'));
  k.at(VX, 0.995, VZ0 + 0.25, 0, () => K.baubleTree(k, '#2f8a9a'));
  k.at(VX, 0.995, CZ - 0.6, 0, () => {   // (the holomap: a brass stand, a blue disc of glass with the islands on it)
    k.add(cyl(0.12, 0.15, 0.06, 14), MAT.brass(), 0, 0.03, 0);
    k.add(cyl(0.02, 0.02, 0.22, 6), MAT.brass(), 0, 0.16, 0);
    k.add(cyl(0.22, 0.22, 0.02, 24), MAT.glow('#9ad8f0', '#3a9ad8', 0.7), 0, 0.28, 0);
    for (const [a, r, s] of [[0.5, 0.1, 0.05], [2.4, 0.13, 0.035], [4.1, 0.08, 0.04]]) k.add(cyl(s, s, 0.025, 8), MAT.flat('#5aa04a', 0.6), Math.sin(a) * r, 0.29, Math.cos(a) * r);
  });
  ledger(k, CX + 0.85, 0.995, CZ, 0.1); deskBell(k, CX - 0.55, 0.995, CZ + 0.12); papers(k, VX, 0.995, CZ - 1.4, 3, 5);
  k.at(VX, 0.995, VZ0 + 1.05, 0, () => basket(k, { r: 0.15, fill: '#c8302a' }));
  for (const [x, z] of [[CX - 0.5, CZ - 0.1], [VX, VZ0 + 0.9]]) k.at(x, 0, z, 0, () => hangingLamp(k, 2.6, H, { shade: '#2f6f74' }));
  lampJoists(k, [[CX - 0.5, CZ - 0.1], [VX, VZ0 + 0.9]], { top: H, BZ, LX });   // (ROOMS-161 fixes 17.12, review161 §9)
  R.npcSpots = { bazoo: { x: B.cx + P.till.x, z: B.cz + P.till.z, a: P.till.a } };
  // inside the L, his side: a goods shelf facing the till, a stool, a crate of stock
  B.put(-1.3, VZ0 - 0.2, 0, (kk) => goodsShelf(kk, { w: 1.3, h: 1.8, pal: 'dark', seed: 5 }));
  B.put(-0.1, CZ - 1.3, 0.3, (kk) => crate(kk, 0.55, { pal: 'pale' }));
  // ---- the display tables along the walls, each with its goods (bazoo.js's), the wall shelves over the back ones
  const T = P.tables, tables = [
    [...T.rabbit, (kk) => { kk.at(-0.4, 0.76, 0, 0, () => K.rabbit(kk)); kk.at(0.35, 0.76, 0, 0, () => K.figure(kk)); }],
    [...T.corner, (kk) => { jar(kk, -0.4, 0.76, 0, 'vase', '#3f9a9a', 1.3); jar(kk, 0.1, 0.76, 0, 'urn', '#b83a2a', 0.9); jar(kk, 0.45, 0.76, 0.05, 'bottle', '#d8e8ec', 0.8); }],
    [...T.fruit, (kk) => { plate(kk, -0.45, 0.77, 0, 0, '#8a8a94', 0.18, false); for (let i = 0; i < 5; i++) kk.add(sphere(0.06, 8, 6), MAT.flat('#c8302a', 0.35), -0.45 + Math.sin(i * 1.3) * 0.09, 0.84, Math.cos(i * 1.3) * 0.08); plate(kk, 0.45, 0.77, 0, 0, '#3a3a40', 0.12, false); kk.add(cyl(0.05, 0.05, 0.36, 10), MAT.flat('#e8d870', 0.6), 0.45, 0.96, 0); kk.add(sphere(0.03, 6, 6), MAT.glow('#fff0b0', '#ffc040', 1.4), 0.45, 1.16, 0); }],
    [...T.bottle, (kk) => { jar(kk, -0.5, 0.76, 0, 'urn', '#3f8a6a', 1.5); jar(kk, 0.1, 0.76, 0, 'urn', '#a8683a', 0.95); kk.add(rbox(0.3, 0.16, 0.2, 0.02), MAT.paint('#a8302a', 0.5), 0.55, 0.84, 0); }],
    [...T.bowl, (kk) => { jar(kk, -0.3, 0.76, 0, 'bottle', '#2f8a9a', 1.3); plate(kk, 0.3, 0.77, 0, 0, '#c8a070', 0.16, false); }],
    [...T.zeelich, (kk) => { jar(kk, -0.35, 0.76, 0, 'jar', '#2f8a9a', 1.2); jar(kk, 0.0, 0.76, 0.05, 'jar', '#c84a7a', 1.1); kk.add(cyl(0.08, 0.1, 0.12, 10), MAT.brass(), 0.35, 0.82, 0); kk.add(new THREE.SphereGeometry(0.1, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), MAT.glow('#ffe8c8', '#e8a060', 0.8), 0.35, 0.88, 0); }],
  ];
  for (const [x, z, ry, w, goods] of tables) { B.put(x, z, ry, (kk) => K.displayTable(kk, w)); k.at(x, 0, z, ry, () => goods(k)); }
  for (const t of [T.corner, T.fruit, T.bottle]) for (const y of [1.55, 2.15]) k.at(t[0], y, BZ + 0.16, 0, () => { wallShelf(k, { w: t[3] - 0.1, pal: 'dark' }); shelfGoods(k, t[3] - 0.3, 0.022, Math.round(t[0] * 7 + y * 3), 0); });
  // ---- S14's flower pot: the great plant with red flowers on its stone planter in the north-west corner; S14's darts:
  //      a board of darts for sale on the back wall over the corner table
  k.add(rbox(1.9, 0.5, 1.9, 0.05), cap, LX + 1.05, 0.25, BZ + 1.05);
  k.add(rbox(1.74, 0.04, 1.74, 0.02), MAT.flat('#4a3a2a', 0.95), LX + 1.05, 0.5, BZ + 1.05);
  k.at(LX + 1.05, 0.5, BZ + 1.05, 0, () => pottedPlant(k, { kind: 'leafy', s: 1.6, potColor: '#5e5c66' }));
  for (let i = 0; i < 6; i++) k.add(sphere(0.06, 8, 6), MAT.flat('#c8302a', 0.4), LX + 1.05 + Math.sin(i * 1.9) * 0.32, 1.6 + (i % 2) * 0.12, BZ + 1.05 + Math.cos(i * 1.9) * 0.27);
  B.col(LX + 1.05, BZ + 1.05, 0.95, 0.95, 0.5, { noStand: true }); B.ccol(LX + 1.05, BZ + 1.05, 0.45, 1.6);
  k.at(-2.35, 2.75, BZ + 0.03, 0, () => {
    k.add(cyl(0.26, 0.26, 0.04, 24), MAT.wood('dark'), 0, 0, 0.02, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 4; i++) k.add(cyl(0.22 - i * 0.055, 0.22 - i * 0.055, 0.045, 24), MAT.paint(i % 2 ? '#f2ead6' : '#b0302c', 0.6), 0, 0, 0.025 + i * 0.002, 0, { rx: Math.PI / 2 });
    for (const [dx, dy] of [[0.08, 0.05], [-0.05, -0.1], [0.12, -0.06]]) k.add(cyl(0.008, 0.008, 0.12, 5), MAT.flat('#e8b830', 0.6), dx, dy, 0.1, 0, { rx: Math.PI / 2 });
  });
  // ---- the door's side: the prices on a board, the radiator under it, a clock; the rug where customers stand before
  //      the till; Miss Bloop's screen; the front's barrels, crate of goods and parcels; the south-east corner's stock
  //      (S14's raised blocks there): crates, sacks, a sack on its own
  k.at(LX + 0.03, 1.5, 0.95, Math.PI / 2, () => noticeBoard(k, 0.7, 0.5, 11));
  if (K.C72) { K.radiator(k, LX, 0.75, 0.9); B.col(LX + 0.08, 0.75, 0.1, 0.45, 0.75, { noStand: true }); }
  k.at(LX + 0.04, 2.55, T.rabbit[1], Math.PI / 2, () => wallClock(k, 0.22));
  k.at(CX - 0.6, 0.01, P.front + 0.6, 0, () => rug(k, 2.0, 0.9, ['#b0302c', '#e8dcc0', '#2f6f74', '#7a2a22', '#f2ead6'], 7));
  // (her hanging frame: two thin posts and a rail, the tunic hung from it, open so it hides no one behind it)
  for (const s of [-1, 1]) { k.add(cyl(0.035, 0.045, 2.5, 8), MAT.wood('dark'), -2.2 + s * 0.48, 1.25, 3.72); k.add(cyl(0.1, 0.12, 0.05, 10), MAT.wood('dark'), -2.2 + s * 0.48, 0.025, 3.72); }
  k.add(cyl(0.02, 0.02, 1.0, 6), MAT.brass(), -2.2, 2.42, 3.72, 0, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) k.add(cyl(0.006, 0.006, 0.12, 4), MAT.brass(), -2.2 + s * 0.2, 2.36, 3.72);
  for (const s of [-1, 1]) B.ccol(-2.2 + s * 0.48, 3.72, 0.08, 2.5);
  for (const x of [0.9, 1.8]) B.put(x, FZ - 0.55, 0, (kk) => barrel(kk, { r: 0.3, h: 0.7, pal: 'grey' }));
  B.put(2.95, FZ - 0.5, 0.1, (kk) => { kk.add(rbox(0.9, 0.42, 0.6, 0.03), MAT.wood('honey'), 0, 0.21, 0); for (const sx of [-0.2, 0.2]) kk.add(rbox(0.36, 0.06, 0.5, 0.01), MAT.paint('#2a6a8a', 0.6), sx, 0.45, 0); return { hw: 0.45, hd: 0.3, top: 0.48 }; });
  k.at(2.95, 0.48, FZ - 0.5, 0.1, () => basket(k, { r: 0.18, fill: '#e8a030' }));
  B.put(RX - 1.6, FZ - 0.5, 0.2, (kk) => boxStack(kk, { n: 3, seed: 4, w: 0.6 }));
  B.put(RX - 0.6, FZ - 0.6, 0.3, (kk) => sackPile(kk, { seed: 2 }));
  B.put(RX - 0.45, 2.0, 0.15, (kk) => { const f = crate(kk, 0.62, { pal: 'pale' }); kk.at(0, 0.62, 0, 0, () => basket(kk, { r: 0.2, fill: '#e8b84a' })); return f; });
  B.put(RX - 0.55, BZ + 0.38, 0, (kk) => sack(kk, { s: 1.0, c: '#c8b48a' }));
  k.at(1.6, 2.55, BZ + 0.02, 0, () => hanging(k, { w: 1.0, h: 0.9, bands: ['#2f6f74', '#e8dcc0', '#b0302c', '#e8dcc0', '#2f6f74'] }));
  B.light('#ffe8c8', 5.5, 14, -1.6, 3.4, 0.2); B.light('#ffe8c8', 5, 13, 3.0, 3.4, -0.8); B.light('#fff0d8', 3, 9, 4.2, 2.8, 2.6);
  return { bazoo: B.finish() };
}

// (DESERTROOMS-2112: the Port Ludo rooms' kit, shared with desertrooms2112.js's S36)
export { shellOf as shellOf161c, block as block161c, waterJar as waterJar161c, sconce as sconce161c, reg0 as reg0161c, lookOf as lookOf161c, keep as keep161c, KESH as KESH161c };
