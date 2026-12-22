// DESERTROOMS-2112 (registry row 413; docs/lba-maturity/DESERTROOMS-2112.md): the pass over every Desert Island interior
// of chapter 4. The rooms already at LBA2's size and plan (ROOMS-161: S39, S35, S40, S28 and its halls, the Hacienda's
// five, the temple, the well, the monster room) are kept. This file holds what the pass changed.
//
//   ih_kesh_house2  Mother Tarra's house is LBA2's granite house S36 since DESERT-1812 D2 (its door on the original's
//                   spot). Inside it was still the small generic room (4.7 × 6.5 m). Now it is S36 at its size and plan
//                   (captures/ref-160/plan_36.png, the wall-to-wall box 0.9…12.9 × 0.9…12.9): 12.0 × 12.0 m. S36's
//                   counter ring in the middle (the shop's) is where Jorr keeps the water tally; the two raised corners
//                   by the back wall are a corner shrine with candles and the sleepers' platform; the bench along the
//                   west wall between its two pilasters; the raised block in the south-west corner the house's water
//                   store; the door in the south wall's east part, as S36's.
//                   Twelve years on: Port Ludo's shop shut with the ferry. Tarra's family lives in it, and the water the
//                   pump brings is measured out at the old counter.
//
// ?desertrooms2112=old: every room as before (ihomes.js's generic room for Tarra's house). Read once, at load.
// Our own geometry, from the Port Ludo rooms' own kit (rooms161c.js) and props.js; nothing of LBA2's meshes, pictures,
// sounds or words. No new text: the room's look is its old one (ih_kesh_house2), the jars' look the kind's (ihk_jars).
//
// CONTRACT
//   DESERTROOMS2112                         the switch (false with ?desertrooms2112=old)
//   buildTarra2112(scene, physics, { at, reg }) → { ih_kesh_house2: R }   (regions.js, in place of ihomes.js buildIHome)
//   DR2112.tarra                            its frame and door in its own metres, for the tests
import * as THREE from 'three';
import { MAT, rbox, cyl, lathe, rug, candle, ledger, pottedPlant } from './props.js';
import { RoomBuilder } from './interiors.js';
import { basket, hanging } from './roomdress.js';
import { shellOf161c as shellOf, block161c as block, waterJar161c as waterJar, sconce161c as sconce, reg0161c as reg0, lookOf161c as lookOf, keep161c as keep, KESH161c as KESH } from './rooms161c.js';

export const DESERTROOMS2112 = typeof location === 'undefined' || !/[?&]desertrooms2112=old\b/.test(location.search);

// S36's plan → ours: x = plan x − 6.9, z = plan z − 6.9
export const DR2112 = {
  tarra: {
    W: 12.0, D: 12.0, H: 3.4,
    door: { x: 3.55, w: 1.6 },                                          // the south wall, plan x 9.6–11.3
    ring: { x0: -2.5, x1: 2.7, z0: -2.4, z1: 2.9, band: 0.85, h: 1.0, gap: [-0.4, 0.6] },   // plan x 4.4–9.6, z 4.5–9.8; the flap in its north band
    shrine: { x: -5.15, z: -5.15, w: 1.7, d: 1.7, h: 0.6 },            // plan x 0.9–2.6, z 0.9–2.6 (the golden candle)
    beds: { x: 4.8, z: -5.15, w: 2.4, d: 1.7, h: 0.45 },               // plan x 10.5–12.9, z 0.9–2.6
    bench: { x: -5.6, z: 0.25, w: 0.8, d: 3.5, h: 0.45 },              // plan x 0.9–1.7, z 5.4–8.9
    store: { x: -5.15, z: 4.75, w: 1.7, d: 2.5, h: 0.6 },              // plan x 0.9–2.6, z 10.4–12.9
    pilasters: { back: [-2.0, 2.5], left: [-1.95, 2.45], w: 0.8, d: 0.55 },
    keeper: { x: 0.3, z: 1.45, a: 0 },                                  // Jorr behind the south band, facing the door's side
  },
};

// a sleeping mat rolled up and tied, lying along x; a water jar by it
function rolledMat(k, x, y, z, color, ry = 0) {
  k.at(x, y, z, ry, () => {
    k.add(cyl(0.15, 0.15, 0.86, 14), MAT.cloth(color, '#f2e6d0'), 0, 0.15, 0, 0, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) k.add(cyl(0.155, 0.155, 0.04, 14), MAT.paint('#7a5a3a', 0.8), s * 0.25, 0.15, 0, 0, { rz: Math.PI / 2 });
  });
}

export function buildTarra2112(scene, physics, { at, reg }) {
  const id = 'ih_kesh_house2', T = DR2112.tarra, { W, D, H } = T;
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 13; R.follow = 0.7; R.music = 'desert_in';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const plaster = MAT.plaster('#e6d2b2'), cap = MAT.paint(KESH.cap, 0.6), top = MAT.wood('honey');
  const win = (at) => ({ kind: 'window', at, w: 1.0, h: 1.0, y0: 1.6, curtain: '#f2e2c8', frame: MAT.paint(KESH.frame, 0.5) });
  shellOf(B, { W, D, H, floor: MAT.tiles(...KESH.floor, false, 6), body: plaster, dado: MAT.paint(KESH.dado, 0.55), cap,
    back: [win(-3.4), win(0.25), win(4.8)], left: [win(0.25)], south: [{ at: T.door.x, w: T.door.w }] });
  reg0(reg, id);
  // ---- S36's pilasters: two in the back wall, two in the west wall
  const PL = T.pilasters;
  for (const x of PL.back) { k.add(rbox(PL.w, H, PL.d, 0.03), plaster, x, H / 2, BZ + PL.d / 2); k.add(rbox(PL.w + 0.08, 0.12, PL.d + 0.06, 0.03), cap, x, H - 0.06, BZ + PL.d / 2); B.col(x, BZ + PL.d / 2, PL.w / 2, PL.d / 2, H); }
  for (const z of PL.left) { k.add(rbox(PL.d, H, PL.w, 0.03), plaster, LX + PL.d / 2, H / 2, z); k.add(rbox(PL.d + 0.06, 0.12, PL.w + 0.08, 0.03), cap, LX + PL.d / 2, H - 0.06, z); B.col(LX + PL.d / 2, z, PL.d / 2, PL.w / 2, H); }
  // ---- the counter ring in the middle (S36's shop counter): Jorr's water tally now. A flap in its north band
  const G = T.ring, bands = [
    [G.x0, G.gap[0], G.z0, G.z0 + G.band], [G.gap[1], G.x1, G.z0, G.z0 + G.band],          // north, either side of the flap
    [G.x0, G.x1, G.z1 - G.band, G.z1],                                                       // south
    [G.x0, G.x0 + G.band, G.z0 + G.band, G.z1 - G.band], [G.x1 - G.band, G.x1, G.z0 + G.band, G.z1 - G.band],   // west, east
  ];
  for (const [x0, x1, z0, z1] of bands) {
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
    k.add(rbox(w - 0.08, G.h - 0.06, d - 0.08, 0.03), plaster, cx, (G.h - 0.06) / 2, cz);
    k.add(rbox(w - 0.08, 0.18, d - 0.08, 0.02), MAT.paint(KESH.dado, 0.55), cx, 0.09, cz);
    k.add(rbox(w + 0.04, 0.07, d + 0.04, 0.02), top, cx, G.h - 0.035, cz);
    B.col(cx, cz, w / 2, d / 2, G.h, { noStand: true });
  }
  keep(B, reg, id, 'counter', (G.x0 + G.x1) / 2, (G.z0 + G.z1) / 2, (G.x1 - G.x0) / 2, (G.z1 - G.z0) / 2);
  // on the south band: the tally book, the tally sticks in a cup, a brass measure; on the north band the two big jars
  // (where S36's machines stood); a basket of dates on the west band
  const sz = G.z1 - G.band / 2;
  ledger(k, -0.6, G.h, sz, 0.15, '#2a4a6a');
  k.add(cyl(0.07, 0.06, 0.16, 10), MAT.paint('#c86a3a', 0.8), 0.5, G.h + 0.08, sz - 0.1);
  for (let i = 0; i < 7; i++) k.add(rbox(0.018, 0.3, 0.018, 0.005), MAT.wood('dark'), 0.47 + (i % 3) * 0.03, G.h + 0.2, sz - 0.13 + Math.floor(i / 3) * 0.03, 0, { rz: (i - 3) * 0.06 });
  k.add(lathe([[0.001, 0], [0.07, 0], [0.08, 0.14], [0.09, 0.15], [0.001, 0.15]], 12), MAT.brass ? MAT.brass() : MAT.paint('#c8a050', 0.4), 1.4, G.h, sz);
  for (const x of [-1.5, 1.7]) k.at(x, G.h, G.z0 + G.band / 2, 0, () => waterJar(k, x < 0 ? '#c86a3a' : '#a85030', 0.8));
  k.at(G.x0 + G.band / 2, G.h, 0.3, 0, () => basket(k, { r: 0.22, fill: '#6a3a1a' }));
  // inside the ring: the house's three big jars and Jorr's stool
  for (const [x, z, c, s] of [[-1.2, -1.0, '#c86a3a', 1.05], [-0.55, -1.05, '#d8a050', 0.95], [1.4, -1.0, '#a85030', 1.0]]) B.put(x, z, 0, (kk) => waterJar(kk, c, s));
  B.put(1.3, 1.2, 0, (kk) => { kk.add(cyl(0.2, 0.18, 0.05, 12), MAT.wood('honey'), 0, 0.5, 0); for (let i = 0; i < 3; i++) { const a = i * 2.1; kk.add(cyl(0.025, 0.03, 0.5, 6), MAT.wood('dark'), Math.sin(a) * 0.13, 0.25, Math.cos(a) * 0.13); } return { r: 0.22, top: 0.52 }; });
  // ---- the corner shrine (S36's raised corner with the golden candle): candles and a bowl on a plinth, a cloth over it
  const S = T.shrine;
  block(B, S.x, S.z, S.w, S.d, S.h, { body: MAT.plaster('#dcc4a0') });
  for (const [dx, dz] of [[-0.4, -0.4], [-0.1, -0.5], [0.25, -0.45], [-0.5, -0.05], [-0.45, 0.3]]) candle(k, S.x + dx, S.h, S.z + dz);
  k.add(lathe([[0.001, 0], [0.12, 0], [0.18, 0.08], [0.2, 0.1], [0.001, 0.1]], 14), MAT.paint('#c8a050', 0.4), S.x + 0.25, S.h, S.z + 0.25);
  k.at(S.x, 1.5, BZ + 0.03, 0, () => hanging(k, { w: 1.2, h: 0.9, bands: ['#c8452f', '#e8c088', '#2f7a9a', '#e8c088', '#c8452f'] }));
  keep(B, reg, id, 'shrine', S.x, S.z, S.w / 2, S.d / 2);
  // ---- the sleepers' platform (S36's raised block in the north-east): mats rolled neat, a jar of water by each
  const Bd = T.beds;
  block(B, Bd.x, Bd.z, Bd.w, Bd.d, Bd.h, { body: MAT.plaster('#e8c8a0') });
  B.col(Bd.x, Bd.z, Bd.w / 2, Bd.d / 2, Bd.h + 0.25, { noStand: true });
  for (const [dx, c] of [[-0.55, '#c8452f'], [0.6, '#2f7a9a']]) { rolledMat(k, Bd.x + dx, Bd.h, Bd.z - 0.25, c); k.at(Bd.x + dx, Bd.h, Bd.z + 0.45, 0, () => waterJar(k, '#c87a4a', 0.55)); }
  keep(B, reg, id, 'mats', Bd.x, Bd.z, Bd.w / 2, Bd.d / 2);
  // ---- the bench along the west wall between its pilasters (S36's grey strip): one more mat and its jar, cushions
  const Bn = T.bench;
  block(B, Bn.x, Bn.z, Bn.w, Bn.d, Bn.h);
  rolledMat(k, Bn.x, Bn.h, Bn.z - 0.9, '#e8b84a', Math.PI / 2);
  k.at(Bn.x, Bn.h, Bn.z + 0.1, 0, () => waterJar(k, '#d8a050', 0.55));
  for (let i = 0; i < 2; i++) k.add(rbox(0.5, 0.1, 0.55, 0.04), MAT.cloth(['#c8452f', '#2f7a9a'][i], '#f2e6d0'), Bn.x + 0.02, Bn.h + 0.05, Bn.z + 0.8 + i * 0.6);
  keep(B, reg, id, 'bench', Bn.x, Bn.z, Bn.w / 2, Bn.d / 2);
  // ---- the water store on the raised block in the south-west corner: the big jars, a dipper
  const St = T.store;
  block(B, St.x, St.z, St.w, St.d, St.h, { body: MAT.stone ? MAT.stone('sand', 1) : plaster });
  for (const [dx, dz, c, s] of [[-0.3, -0.7, '#c86a3a', 1.0], [0.35, -0.55, '#d8a050', 0.9], [-0.3, 0.2, '#a85030', 1.05], [0.35, 0.65, '#c87a4a', 0.85]]) k.at(St.x + dx, St.h, St.z + dz, 0, () => waterJar(k, c, s));
  k.add(cyl(0.09, 0.08, 0.1, 10), MAT.paint('#f2ead6', 0.5), St.x + 0.45, St.h + 0.05, St.z + 0.05);
  keep(B, reg, id, 'jars', St.x, St.z, St.w / 2, St.d / 2);
  // ---- by the door: a rug, a plant in the south-east corner
  k.at(T.door.x - 0.4, 0, FZ - 1.9, 0, () => rug(k, 2.4, 1.8, ['#c8452f', '#e8c088', '#2f7a9a', '#7a3a2a', '#f2ead6'], 7));
  B.put(RX - 0.55, FZ - 0.55, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.0, potColor: '#3a7a8a' }));
  B.put(LX + 2.1, FZ - 0.45, 0, (kk) => pottedPlant(kk, { kind: 'leafy', s: 1.0, potColor: '#c86a3a' }));
  // ---- the lamps
  sconce(k, -4.6, BZ, 0); sconce(k, 1.0, BZ, 0); sconce(k, 3.6, BZ, 0); sconce(k, LX, -3.6, Math.PI / 2); sconce(k, LX, 3.4, Math.PI / 2);
  B.light('#ffe0b0', 2.8, 11, -2.8, 2.8, -2.4); B.light('#ffd8a0', 2.4, 10, 3.2, 2.7, -2.6); B.light('#ffe8c8', 2.2, 10, 0.4, 2.6, 3.4);
  // ---- Jorr behind the counter's south band, facing the room
  reg[id].npcSpots.keeper = { x: B.cx + T.keeper.x, z: B.cz + T.keeper.z, a: T.keeper.a };
  // ---- the door (south, S36's "to S60"): out to Port Ludo
  R.exits.push({ x: B.cx + T.door.x, z: B.cz + FZ - 0.45, r: 0.8, to: id + '-out' });
  R.spawn = { x: B.cx + T.door.x, z: B.cz + FZ - 1.35, a: Math.PI };
  // the looks: the room's own at the sleepers' mats (ih_kesh_house2), the jars' at the store
  lookOf(B, reg, id, id, Bd.x, Bd.z, Bd.x - 0.3, Bd.z + Bd.d / 2 + 0.75, 1.5);
  lookOf(B, reg, id, 'ihk_jars', St.x, St.z, St.x + St.w / 2 + 0.7, St.z - 0.3, 1.3);
  reg[id].pieces = ['counter', 'mats', 'jars', 'shrine', 'bench'];
  reg[id].frame = { LX, BZ, RX, FZ, doorX: T.door.x, cx: B.cx, cz: B.cz };
  return { [id]: B.finish() };
}
