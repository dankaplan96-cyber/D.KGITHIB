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
import * as THREE from 'three';
import { MAT, M, rbox, plane, cyl, sphere, torus, lathe, canvasTex, table, chair, chest, jar, rug, candle, wallShelf, pottedPlant,
  waitingBench, wallClock, desk, deskLamp, ledger, papers, filingCabinet, barrel, crate, toyBoat, disc, softMat, Kit } from './props.js';
import { RoomBuilder, blueRocks } from './interiors.js';
import { basket, hanging, goodsShelf } from './roomdress.js';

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
function shellOf(B, { W, D, H, t = 0.4, floor, body, dado, cap, back = [], left = [], south = [], east = [], rimH = 0.45, slab = MAT.rubble('grey'), beam = MAT.wood('dark'), rail = MAT.wood('dark') }) {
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
  const sill = MAT.stone('sand', 1);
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
  k.add(plane(1.9, 0.5), MAT.map(sign(['TICKETS', 'PORT LUDO · FERRY'], '#2f5a7a', '#f2e6c8'), 0.8), cxm, 2.52, CZ - 0.14);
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
