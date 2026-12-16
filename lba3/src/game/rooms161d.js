// ROOMS-161d (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the next
// batch of LBA2's rooms at their size and layout, from REF-160's plans (captures/ref-160/plan_N.png, a grid square 0.87 m,
// Twinsen 2.1 m). Our own geometry, each room's own kit (props.js, roomdress.js, the rooms' own materials); nothing of
// LBA2's meshes, pictures, sounds or words.
//   nbrhouse  the neighbour's house (S9), 11.3 × 13.0 m (ours was 9.0 × 10.3): Hedda's. The bed in S9's raised corner
//             (north-west), the writing desk and the map on the north wall, the bookcases on the west wall with the
//             paper rolls south of them, the table in the south-east of the middle, the kitchen on S9's block by the east
//             wall (twelve years on: the stove, the kettle, the basin and its tap), the door in the east wall as in S9
//   nellhouse Paul's house (S7), 11.3 × 13.0 m (9.0 × 10.3): Nell's home and workshop. S7's tall block and long piece
//             on the north wall (the dresser, Paul's sideboard with his model boat), her workbench between them, S7's
//             band along the east wall her parts ledge, the table in the middle, the bed on S7's big block in the
//             south-west, the door in the south wall as in S7
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (nbrhouse.js, …)
//
// CONTRACT
//   buildNbrHouse161(scene, physics, K) → { nbrhouse }   (nbrhouse.js buildNbrHouseRoom; K.at: where it stands)
//   buildNellHouse161(scene, physics, K) → { nellhouse }   (nellhouse.js buildNellHouseRoom; K: its pieces)
//   NBRHOUSE161, NELLHOUSE161: the rooms' layouts in its own frame (roomlife.js places Hedda and Wim from them, as from the *_PLANs)
//   R161D: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex, table, chair, armchair, bed, bookcase, wardrobe, nightstand, dresser,
  counter, desk, deskLamp, floorLamp, stove, kettle, rug, candle, frame, jar, plate, pot, hangingLamp, wallShelf, wallSconce,
  bookStack, chest, pottedPlant, coatStand, bench, papers, ledger, sideTable, crate, toolBoard, potStove } from './props.js';
import { RoomBuilder } from './interiors.js';
import { basket, hanging, shelfGoods, sack, goodsShelf, boxStack } from './roomdress.js';

export const R161D = {
  nbrhouse: { W: 11.3, D: 13.0, H: 3.4, door: { side: 'east', at: 0.1, w: 1.4 } },
  nellhouse: { W: 11.3, D: 13.0, H: 3.4, door: { side: 'south', at: 2.3, w: 1.4 } },
};

// ---------------------------------------------------------------- shared
// a room's shell (rooms161c.js shellOf): the two far walls with their openings, the floor, and the two near rims drawn
// with gaps for the near doors, a stone sill and two capped posts at each, so the gap reads as a way out
function shellOf(B, { W, D, H, t = 0.4, floor, body, dado, cap, back = [], left = [], south = [], east = [], rimH = 0.45, slab = MAT.rubble('grey'), beam = MAT.wood('dark'), rail = MAT.wood('dark'), posts = null, postsAt = null, post = body }) {
  B.shell({ W, D, H, t, floor, slab, body, low: dado, dado: 0.95, rail, cap, beam, rimH: 0, back, left, posts, postsAt });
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
  for (const g of south) { k.add(rbox(g.w + 0.1, 0.04, t + 0.1, 0.01), sill, g.at, 0.012, D / 2 + t / 2); for (const s of [-1, 1]) { k.add(rbox(0.32, 0.95, t + 0.06, 0.04), post, g.at + s * (g.w / 2 + 0.16), 0.475, D / 2 + t / 2); k.add(rbox(0.4, 0.1, t + 0.14, 0.04), cap, g.at + s * (g.w / 2 + 0.16), 0.99, D / 2 + t / 2); } }
  for (const g of east) { k.add(rbox(t + 0.1, 0.04, g.w + 0.1, 0.01), sill, W / 2 + t / 2, 0.012, g.at); for (const s of [-1, 1]) { k.add(rbox(t + 0.06, 0.95, 0.32, 0.04), post, W / 2 + t / 2, 0.475, g.at + s * (g.w / 2 + 0.16)); k.add(rbox(t + 0.14, 0.1, 0.4, 0.04), cap, W / 2 + t / 2, 0.996, g.at + s * (g.w / 2 + 0.16)); } }
}
// a picture drawn on a canvas (our own; props.js frame's texture): w × h metres, `draw(x, W, H)` paints it
const pic = (w, h, draw, px = 160) => canvasTex(px, Math.round(px * h / w), draw);
// a map of the islands as a neighbour keeps it (drawn: two islands, the harbour's route, a few pins; no words)
const islandsMap = () => pic(1.1, 0.8, (x, W, H) => {
  x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, W, H); x.fillStyle = '#9cc0cc'; x.fillRect(6, 6, W - 12, H - 12);
  x.fillStyle = '#d8c08a'; x.beginPath(); x.ellipse(W * 0.34, H * 0.48, W * 0.2, H * 0.26, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(W * 0.76, H * 0.66, W * 0.12, H * 0.16, -0.4, 0, 7); x.fill();
  x.fillStyle = '#7aa064'; x.beginPath(); x.ellipse(W * 0.32, H * 0.44, W * 0.09, H * 0.12, 0.3, 0, 7); x.fill();
  x.strokeStyle = '#6a4a2a'; x.lineWidth = 2; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(W * 0.5, H * 0.55); x.quadraticCurveTo(W * 0.62, H * 0.8, W * 0.7, H * 0.66); x.stroke(); x.setLineDash([]);
  for (const [a, b, c] of [[0.3, 0.4, '#c0302a'], [0.4, 0.56, '#2a5a9a'], [0.74, 0.64, '#c0302a']]) { x.fillStyle = c; x.beginPath(); x.arc(W * a, H * b, 4, 0, 7); x.fill(); }
});

// ================================================================ the neighbour's house (S9): Hedda's
// plan → ours: x = plan x − 6.55, z = plan z − 7.4 (the wall-to-wall box 0.9…12.2 × 0.9…13.9). nbrhouse.js's own
// materials (Twinsen's house's: the teal paper, the terracotta tiles, the dark wood)
export const NBRHOUSE161 = (() => {
  const W = 11.3, D = 13.0, LX = -W / 2, BZ = -D / 2, RX = W / 2, stoveZ = -3.5;
  const table = { x: 1.7, z: 2.6 };
  return { W, D, LX, BZ, RX, DOORZ: R161D.nbrhouse.door.at,
    stove: { x: RX - 0.5, z: stoveZ }, basin: { x: RX - 0.45, z: stoveZ + 1.25 },   // (the kitchen on S9's block by the east wall, plan z 3.5–5.2)
    spot: { x: RX - 1.45, z: stoveZ, a: Math.PI / 2 },                             // (Hedda's spot: at the stove)
    table, chairs: [{ x: table.x - 1.0, z: table.z, a: Math.PI / 2 }, { x: table.x, z: table.z - 1.25, a: 0 }, { x: table.x, z: table.z + 1.25, a: Math.PI }],
    desk: { x: -0.05, z: BZ + 0.42 }, deskChair: { x: -0.05, z: BZ + 1.2, a: Math.PI },   // (S9's desk on the north wall, plan x 5.2–7.8)
    bed: { x: LX + 1.17, z: -4.35 } };                                                   // (S9's raised block in the north-west, plan x 0.9–3.5, z 1.7–4.4)
})();
export function buildNbrHouse161(scene, physics, K) {
  const P = NBRHOUSE161, { W, D, LX, BZ, RX } = P, FZ = D / 2, H = R161D.nbrhouse.H, DZ = P.DOORZ;
  const B = new RoomBuilder(scene, physics, 'nbrhouse', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 12; R.follow = 0.6; R.music = 'home';
  const paper = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond'), dark = MAT.wood('dark'), honey = MAT.wood('honey');
  shellOf(B, { W, D, H, t: 0.4, floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4), slab: MAT.rubble('grey'), body: paper, dado: MAT.wainscot('honey'), rail: dark, cap: dark, beam: dark,
    posts: dark, postsAt: (L) => [0.48, L / 3, 2 * L / 3, L - 0.48], post: honey,
    back: [{ kind: 'window', at: 2.1, w: 1.0, h: 1.15, y0: 1.35, curtain: '#e8dcc0' }, { kind: 'window', at: -4.0, w: 0.9, h: 1.0, y0: 1.5, curtain: '#e8dcc0' }],
    left: [{ kind: 'window', at: 3.7, w: 1.0, h: 1.15, y0: 1.2, curtain: '#e8dcc0' }],
    east: [{ at: DZ, w: R161D.nbrhouse.door.w }] });
  // ---- the door (S9's way out, the east wall at plan z 6.5–8.5, where Twinsen comes in): out to the lane
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + DZ, r: 0.8, to: 'nbrhouse-out' });
  R.spawn = { x: B.cx + RX - 1.4, z: B.cz + DZ, a: -Math.PI / 2 };
  k.add(rbox(1.0, 0.02, 1.6, 0.01), MAT.cloth('#7a3a2a', '#e8c088'), RX - 0.75, 0.012, DZ);   // (the mat inside the door)
  // ---- the north-west: S9's raised corner as the bed, head to the west wall, a nightstand and the wardrobe (S9's dark
  //      block at plan x 2.6–3.5), the portrait over it
  B.put(P.bed.x, P.bed.z, Math.PI / 2, (kk) => bed(kk, { w: 1.6, l: 2.2, pal: 'honey', quilt: ['#2f6f78', '#e8dcc0', '#2f6f78', '#e8dcc0', '#3f8a8a'] }));
  B.put(LX + 0.32, BZ + 0.45, 0, (kk) => nightstand(kk, { pal: 'honey' }));
  k.at(LX + 0.32, 0.62, BZ + 0.45, 0, () => { k.add(cyl(0.06, 0.08, 0.2, 10), MAT.paint('#3f8a8a', 0.5), 0, 0.1, 0); k.add(lathe([[0.05, 0], [0.13, 0], [0.09, 0.16], [0.04, 0.16]], 12), MAT.glow('#f8e8c8', '#ffd890', 0.9), 0, 0.2, 0); });
  B.put(-3.45, BZ + 0.36, 0, (kk) => wardrobe(kk, { w: 1.2, d: 0.6, h: 2.1, pal: 'honey' }));
  k.at(LX + 0.03, 2.05, P.bed.z, Math.PI / 2, () => frame(k, 0.75, 0.9, pic(0.75, 0.9, (x, w, h) => { x.fillStyle = '#d8c8a0'; x.fillRect(0, 0, w, h); x.fillStyle = '#6a8aa0'; x.fillRect(10, 10, w - 20, h * 0.55); x.fillStyle = '#c8a070'; x.beginPath(); x.ellipse(w / 2, h * 0.62, w * 0.22, h * 0.26, 0, 0, 7); x.fill(); x.fillStyle = '#5a4030'; x.beginPath(); x.arc(w / 2, h * 0.36, w * 0.13, 0, 7); x.fill(); }), { mat: MAT.brass() }));
  k.at(P.bed.x + 0.35, 0.01, P.bed.z + 1.35, 0, () => rug(k, 1.8, 0.9, ['#b0302c', '#e8dcc0', '#2f6f78', '#7a2a22', '#f2ead6'], 6));
  B.put(LX + 2.6, P.bed.z + 0.35, 0, (kk) => chest(kk, { w: 0.5, d: 0.9, h: 0.42, pal: 'honey' }));   // (a blanket chest at the bed's foot)
  // ---- the north wall: the writing desk (S9's desk, plan x 5.2–7.8) with the islands' map over it (S9's Map at plan
  //      (7.4, 1.6)), its lamp and chair; the low sideboard (plan x 7.8–9.5) under the window; the kitchen dresser
  B.put(P.desk.x, P.desk.z, 0, (kk) => desk(kk, { w: 1.6, d: 0.72, pal: 'honey', leather: '#2f6f78' }));
  k.at(P.desk.x - 0.55, 0.78, P.desk.z - 0.12, 0, () => deskLamp(k, { shade: '#3f8a8a' }));
  papers(k, P.desk.x + 0.15, 0.78, P.desk.z + 0.05, 3, 4); bookStack(k, P.desk.x + 0.55, 0.78, P.desk.z - 0.05, 3, 4);
  B.put(P.deskChair.x, P.deskChair.z, P.deskChair.a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f6f78' }));
  k.at(P.desk.x, 1.95, BZ + 0.04, 0, () => frame(k, 1.1, 0.8, islandsMap(), { mat: dark }));
  B.put(2.1, BZ + 0.3, 0, (kk) => dresser(kk, { w: 1.5, pal: 'honey', rack: false }));
  for (let i = 0; i < 3; i++) jar(k, 1.6 + i * 0.42, 0.92, BZ + 0.3, i % 2 ? 'vase' : 'crock', ['#3f8a9a', '#c8a050', '#c8452f'][i], 0.85);
  B.put(4.35, BZ + 0.3, 0, (kk) => dresser(kk, { w: 1.4, pal: 'honey', rack: true }));
  for (let i = 0; i < 4; i++) plate(k, 3.85 + i * 0.33, 1.32, BZ + 0.12, 0, ['#f2ead6', '#3f8a8a', '#f2ead6', '#c8a050'][i], 0.12, true);
  B.put(RX - 0.4, BZ + 0.4, 0, (kk) => pottedPlant(kk, { kind: 'leafy', s: 1.15, potColor: '#b8623a' }));
  // ---- the kitchen (S9's block by the east wall, plan x 10.4–12.2, z 3.5–5.2): twelve years on, the stove with the
  //      kettle Zoé asks about, the basin and its tap, a worktable between them and the window side
  B.put(P.stove.x, P.stove.z, -Math.PI / 2, (kk) => { const r = stove(kk); return r || { hw: 0.65, hd: 0.36, top: 0.9 }; });
  kettle(k, P.stove.x, 0.86, P.stove.z + 0.25);
  pot(k, P.stove.x, 0.86, P.stove.z - 0.28, { r: 0.13, h: 0.14 });
  B.put(P.basin.x, P.basin.z, -Math.PI / 2, (kk) => {
    kk.add(rbox(0.9, 0.85, 0.55, 0.02), honey, 0, 0.425, 0);
    kk.add(rbox(0.96, 0.05, 0.6, 0.02), dark, 0, 0.87, 0);
    kk.add(rbox(0.6, 0.06, 0.38, 0.04), MAT.paint('#e8e8e4', 0.3), 0, 0.9, 0.02);
    kk.add(cyl(0.02, 0.02, 0.32, 8), MAT.copper(), 0, 1.06, -0.2); kk.add(cyl(0.015, 0.015, 0.16, 8), MAT.copper(), 0, 1.2, -0.13, 0, { rx: Math.PI / 2 });
    kk.add(torus(0.05, 0.012, 5, 12), MAT.paint('#c0302a', 0.45), 0, 1.24, -0.2, 0, { rx: Math.PI / 2 });
    return { hw: 0.48, hd: 0.3, top: 0.92 };
  });
  for (let i = 0; i < 3; i++) jar(k, P.basin.x - 0.05, 0.92, P.basin.z + 0.34 + i * 0.1, 'crock', ['#c8a050', '#3f8a8a', '#c8452f'][i], 0.7);
  B.put(P.basin.x - 0.1, P.basin.z + 1.0, 0, (kk) => basket(kk, { r: 0.22, fill: '#c8602a' }));
  B.put(P.stove.x - 0.05, P.stove.z - 1.2, 0.3, (kk) => sack(kk, { s: 0.9, c: '#e8dcc0' }));
  // ---- the west wall: S9's bookcases (its dark band, plan z 5.2–8.7), the reading chair and lamp before them (its
  //      library spot), the paper rolls south of them (plan z 7.8–10.4) in a plan chest and a basket; the radiator
  //      under the window (the project's heat, twelve years on)
  for (const [z, sd] of [[-1.65, 9], [-0.5, 14], [0.65, 21]]) B.put(LX + 0.22, z, Math.PI / 2, (kk) => bookcase(kk, { w: 1.1, h: 2.1, d: 0.34, pal: 'dark', seed: sd, shelves: 4 }));
  B.put(-3.5, 0.55, -Math.PI / 2 - 0.5, (kk) => armchair(kk, { fabric: '#2f6f78', pal: 'honey' }));
  B.put(-3.75, -0.85, 0, (kk) => floorLamp(kk, { shade: '#e8c88a' }));
  B.put(LX + 0.32, 2.25, Math.PI / 2, (kk) => { kk.add(rbox(1.2, 0.7, 0.56, 0.02), dark, 0, 0.35, 0); for (let i = 0; i < 3; i++) kk.add(rbox(1.1, 0.16, 0.02, 0.01), honey, 0, 0.14 + i * 0.2, 0.285); for (let i = 0; i < 3; i++) kk.add(sphere(0.025, 8, 6), MAT.brass(), 0, 0.14 + i * 0.2, 0.3); kk.add(rbox(1.26, 0.04, 0.62, 0.015), honey, 0, 0.72, 0); for (let i = 0; i < 5; i++) kk.add(cyl(0.04, 0.04, 0.9, 8), MAT.paper('#efe2c0', '#6a4a2a', 'leaf'), -0.1 + (i % 3) * 0.1, 0.78 + Math.floor(i / 3) * 0.08, -0.1 + (i % 2) * 0.12, 0, { rz: Math.PI / 2 }); return { hw: 0.6, hd: 0.3, top: 0.75 }; });
  B.put(LX + 0.4, 3.0, 0, (kk) => { kk.add(cyl(0.2, 0.17, 0.4, 12, true), honey, 0, 0.2, 0); for (let i = 0; i < 6; i++) kk.add(cyl(0.035, 0.035, 0.75, 8), MAT.paper('#efe2c0', '#6a4a2a', 'leaf'), Math.sin(i * 1.3) * 0.08, 0.5, Math.cos(i * 1.3) * 0.08, 0, { rz: (i - 2.5) * 0.07 }); return { r: 0.22, top: 0.85 }; });
  k.add(rbox(0.12, 0.55, 1.3, 0.03), MAT.copper(), LX + 0.1, 0.42, 4.0);
  for (let i = 0; i < 6; i++) k.add(rbox(0.14, 0.5, 0.05, 0.01), MAT.copper(), LX + 0.11, 0.42, 3.45 + i * 0.22);
  k.at(LX + 0.04, 1.9, -3.0, Math.PI / 2, () => hanging(k, { w: 0.8, h: 1.0, bands: ['#2f6f78', '#e8dcc0', '#c8a050', '#e8dcc0', '#2f6f78'] }));
  // ---- the middle south-east: S9's table (plan x 7–9.5, z 8.7–11.3) with its chairs, a candle and plates, the lamp
  //      over it, a rug
  const { x: TX, z: TZ } = P.table;
  k.at(TX, 0.01, TZ, 0, () => rug(k, 2.6, 3.2, ['#2f6f78', '#e8dcc0', '#c8a050', '#1f4a50', '#f2ead6'], 4));
  B.put(TX, TZ, Math.PI / 2, (kk) => table(kk, { w: 1.6, d: 1.0, pal: 'honey' }));
  candle(k, TX, 0.78, TZ);
  for (const s of [-1, 1]) plate(k, TX, 0.78, TZ + s * 0.45, 0, '#f2ead6', 0.11, false);
  jar(k, TX + 0.25, 0.78, TZ - 0.1, 'vase', '#3f8a9a', 0.6);
  for (const c of P.chairs) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f6f78' }));
  k.at(TX, 0, TZ, 0, () => hangingLamp(k, 2.3, H, { shade: '#2f6f78' }));
  // ---- the south: S9's block before the south wall (plan x 3.5–5.2) as Hedda's sewing corner: a chest, a basket of
  //      wool, a stool; S9's corner block (south-west) a plant; the settle along the east wall's south end (plan
  //      x 11.3–12.2, z 9.6–13.9), the coat stand by the door
  B.put(-1.2, FZ - 0.4, 0, (kk) => chest(kk, { w: 1.1, d: 0.52, h: 0.45, pal: 'red' }));
  B.put(-0.15, FZ - 0.45, 0, (kk) => basket(kk, { r: 0.24, fill: '#c8452f' }));
  B.put(-1.9, FZ - 1.2, 0, (kk) => { kk.add(cyl(0.2, 0.2, 0.06, 12), honey, 0, 0.44, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09; kk.add(cyl(0.025, 0.03, 0.44, 6), dark, Math.sin(a) * 0.14, 0.22, Math.cos(a) * 0.14); } return { r: 0.22, top: 0.47 }; });
  B.put(LX + 0.45, FZ - 0.45, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.15, potColor: '#3f8a8a' }));
  // the sitting corner between the paper rolls and the south wall: a round rug, a side table with her sewing, two chairs
  k.at(-3.4, 0.01, 3.9, 0, () => rug(k, 2.4, 2.0, ['#c8a050', '#2f6f78', '#e8dcc0', '#7a2a22', '#f2ead6'], 11));
  B.put(-3.4, 3.9, 0, (kk) => sideTable(kk, { pal: 'honey' }));
  k.add(rbox(0.3, 0.06, 0.22, 0.02), MAT.cloth('#c8452f', '#f2e6d0'), -3.45, 0.65, 3.85, 0.3); k.add(cyl(0.05, 0.05, 0.06, 10), MAT.paint('#2f6f78', 0.6), -3.25, 0.65, 4.0);
  B.put(-4.4, 3.5, Math.PI / 2 + 0.4, (kk) => armchair(kk, { fabric: '#c8a050', pal: 'honey' }));
  B.put(-2.6, 4.75, Math.PI + 0.5, (kk) => chair(kk, { pal: 'honey', cushion: '#c8452f' }));
  B.put(RX - 0.3, 4.3, -Math.PI / 2, (kk) => bench(kk, { w: 2.0, pal: 'honey' }));
  for (let i = 0; i < 2; i++) k.add(rbox(0.36, 0.1, 0.4, 0.05), MAT.cloth(['#2f6f78', '#c8a050'][i], '#f2e6d0'), RX - 0.3, 0.52, 3.8 + i * 0.9, i * 0.2);
  B.put(RX - 0.4, DZ + 1.45, 0, (kk) => { coatStand(kk); return { r: 0.25, top: 1.8 }; });
  // ---- lamps on the far walls, the lights
  for (const [x, z, ry] of [[-1.6, BZ + 0.03, 0], [3.25, BZ + 0.03, 0], [LX + 0.03, -4.0, Math.PI / 2], [LX + 0.03, 1.8, Math.PI / 2]]) k.at(x, 2.25, z, ry, () => wallSconce(k));
  R.npcSpots = { neighbour: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  B.light('#ffe2b8', 4.5, 13, -2.0, 2.9, -2.6); B.light('#ffd8a0', 2.5, 6, TX, 1.4, TZ); B.light('#ffe8c8', 3.5, 10, 2.8, 2.8, -3.6); B.light('#ffe2b8', 2.5, 9, -2.6, 2.6, 3.6);
  return { nbrhouse: B.finish() };
}

// ================================================================ Paul's house (S7): Nell's home and workshop
// plan → ours: x = plan x − 6.55, z = plan z − 7.4 (the wall-to-wall box 0.9…12.2 × 0.9…13.9). nellhouse.js's own pieces
// handed over (`K`: the model sailboat, the wall lamp, Nell's workbench with the engine on it) and its materials
export const NELLHOUSE161 = (() => {
  const W = 11.3, D = 13.0, LX = -W / 2, BZ = -D / 2, RX = W / 2, FZ = D / 2;
  const bench = { x: -1.15, z: BZ + 0.45 }, table = { x: 1.25, z: -0.9 };
  return { W, D, LX, BZ, RX, FZ, DOORX: 2.3,
    bench, spot: { x: bench.x, z: bench.z + 1.0, a: Math.PI },          // (her workbench on the north wall between S7's two pieces, plan x 4.4–6.1)
    parts: { x: -0.1, z: -3.2, a: 0.2 },                                 // (the crate of spare parts before it)
    table, chairs: [{ x: table.x - 0.95, z: table.z, a: Math.PI / 2 }, { x: table.x + 0.95, z: table.z, a: -Math.PI / 2 }, { x: table.x, z: table.z - 1.25, a: 0 }],
    bed: { x: LX + 1.17, z: 3.5 }, ledge: { x: RX - 0.42, z0: -4.4, z1: 5.9, h: 0.55 } };   // (S7's band along the east wall, plan z 2.6–13.9)
})();
export function buildNellHouse161(scene, physics, K) {
  const P = NELLHOUSE161, { W, D, LX, BZ, RX, FZ } = P, H = 3.4, DX = P.DOORX;
  const B = new RoomBuilder(scene, physics, 'nellhouse', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 12; R.follow = 0.6; R.music = 'home';
  const paper = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond'), dark = MAT.wood('dark'), honey = MAT.wood('honey');
  shellOf(B, { W, D, H, t: 0.4, floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4), slab: MAT.rubble('grey'), body: paper, dado: MAT.wainscot('honey'), rail: dark, cap: dark, beam: dark,
    posts: dark, postsAt: (L) => [0.48, L / 3, 2 * L / 3, L - 0.48], post: honey,
    back: [{ kind: 'window', at: 3.4, w: 1.0, h: 1.15, y0: 1.35, curtain: '#e8dcc0' }, { kind: 'window', at: -4.55, w: 0.8, h: 1.0, y0: 1.5, curtain: '#e8dcc0' }],
    left: [{ kind: 'window', at: -3.5, w: 1.0, h: 1.15, y0: 1.2, curtain: '#e8dcc0' }],
    south: [{ at: DX, w: 1.4 }] });
  // ---- the door (S7's way out, the south wall at plan x 8.2–9.5, where its start square is): out to the harbour wing
  R.exits.push({ x: B.cx + DX, z: B.cz + FZ - 0.45, r: 0.8, to: 'nellhouse-out' });
  R.spawn = { x: B.cx + DX, z: B.cz + FZ - 1.4, a: Math.PI };
  k.add(rbox(1.6, 0.02, 1.0, 0.01), MAT.cloth('#2f6f78', '#e8c088'), DX, 0.012, FZ - 0.75);
  // ---- the north wall, west to east: S7's tall block (plan x 2.6–4.4) the dresser with Paul's plates; her workbench
  //      in the gap (plan x 4.4–6.1) with her tool board over it; S7's long piece (plan x 6.1–8.7) Paul's sideboard with
  //      his model sailboat between two candles and the painting over it; S7's corner block (north-east) the stove
  B.put(-3.05, BZ + 0.3, 0, (kk) => dresser(kk, { w: 1.6, pal: 'honey', rack: true }));
  for (let i = 0; i < 4; i++) plate(k, -3.6 + i * 0.36, 1.32, BZ + 0.12, 0, ['#2f6f78', '#f2ead6', '#c8a050', '#f2ead6'][i], 0.13, true);
  B.put(P.bench.x, P.bench.z, 0, (kk) => K.workbench(kk));
  k.at(P.bench.x, 1.75, BZ + 0.04, 0, () => toolBoard(k, 1.2, 0.7));
  for (let i = 0; i < 4; i++) k.add(new THREE.TorusGeometry(0.05, 0.012, 4, 10), MAT.brass(), P.bench.x - 0.5 + i * 0.35, 0.012, P.bench.z + 0.65 + (i % 2) * 0.12, 0, { rx: Math.PI / 2 });
  const SBX = 0.85;
  B.put(SBX, BZ + 0.32, 0, (kk) => counter(kk, { w: 2.4, d: 0.5, h: 0.85, pal: 'dark' }));
  k.at(SBX, 0.86, BZ + 0.32, 0, () => K.sailboat(k));
  candle(k, SBX - 0.85, 0.86, BZ + 0.3); candle(k, SBX + 0.85, 0.86, BZ + 0.3);
  k.at(SBX, 2.0, BZ + 0.03, 0, () => frame(k, 1.3, 0.85, pic(1.3, 0.85, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#7fb0d8'); g.addColorStop(1, '#e8eed8'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = '#3a6a9a'; x.fillRect(0, h * 0.62, w, h * 0.38); x.fillStyle = '#f2ead6'; x.beginPath(); x.moveTo(w * 0.45, h * 0.6); x.lineTo(w * 0.6, h * 0.6); x.lineTo(w * 0.52, h * 0.2); x.closePath(); x.fill(); x.fillStyle = '#6a4a2a'; x.fillRect(w * 0.38, h * 0.6, w * 0.3, h * 0.05); }), { mat: MAT.brass() }));
  B.put(RX - 0.55, BZ + 0.55, 0, (kk) => potStove(kk));
  k.add(cyl(0.07, 0.07, H - 1.15, 8), MAT.iron(), RX - 0.55, 1.15 + (H - 1.15) / 2, BZ + 0.55);   // (its flue up through the roof)
  B.put(RX - 1.45, BZ + 0.35, 0, (kk) => { kk.add(rbox(0.6, 0.5, 0.4, 0.03), honey, 0, 0.25, 0); for (let i = 0; i < 4; i++) kk.add(cyl(0.05, 0.05, 0.5, 8), MAT.wood('honey'), -0.2 + i * 0.13, 0.55, 0, 0, { rz: Math.PI / 2 }); return { hw: 0.3, hd: 0.2, top: 0.6 }; });   // (the log box)
  // ---- twelve years on, her trade: S7's band along the east wall (plan x 11.3–12.2, z 2.6–13.9) is her parts ledge:
  //      a long low bench of boxed parts, a vice, coils of wire, a lamp being rewired
  const L = P.ledge, lz = (L.z0 + L.z1) / 2, ll = L.z1 - L.z0;
  k.add(rbox(0.7, L.h - 0.06, ll, 0.03), MAT.rubble('grey'), L.x, (L.h - 0.06) / 2, lz);
  k.add(rbox(0.78, 0.07, ll + 0.06, 0.02), honey, L.x, L.h - 0.035, lz);
  B.col(L.x, lz, 0.39, ll / 2, L.h, { noStand: true });
  for (const [z, w, c] of [[-3.9, 0.5, '#8a6a3a'], [-3.2, 0.42, '#6a8a8a'], [-1.4, 0.55, '#8a6a3a'], [0.9, 0.45, '#a8502a'], [2.6, 0.5, '#6a8a8a'], [4.8, 0.55, '#8a6a3a']]) { k.add(rbox(0.5, 0.32, w, 0.02), MAT.paint(c, 0.8), L.x, L.h + 0.16, z); k.add(rbox(0.52, 0.03, w + 0.02, 0.01), dark, L.x, L.h + 0.33, z); }
  k.add(rbox(0.16, 0.14, 0.2, 0.02), MAT.iron(), L.x - 0.1, L.h + 0.07, -2.3); k.add(cyl(0.012, 0.012, 0.3, 6), MAT.steel(), L.x - 0.1, L.h + 0.16, -2.3, 0, { rx: Math.PI / 2 });   // (the vice)
  for (const z of [-0.3, 3.7]) k.add(torus(0.13, 0.035, 6, 14), MAT.copper(), L.x, L.h + 0.035, z, 0, { rx: Math.PI / 2 });
  k.at(L.x, L.h, 1.7, 0, () => { k.add(cyl(0.1, 0.12, 0.04, 10), MAT.brass(), 0, 0.02, 0); k.add(cyl(0.012, 0.012, 0.4, 6), MAT.brass(), 0, 0.22, 0); k.add(lathe([[0.04, 0], [0.16, 0], [0.12, 0.14], [0.05, 0.14]], 12), MAT.paint('#3f8a8a', 0.5), 0, 0.38, 0); });
  // ---- the middle: what she is building on its own floor, west of the table (an engine frame, a great brass cog, a
  //      boiler), the crate of spare parts before the bench; S7's table (plan x 6.9–8.7, z 5.2–7.8) with its flowers
  //      and chairs, the lamp over it, a rug
  B.put(-3.4, -2.6, 0.5, (kk) => {
    kk.add(rbox(0.9, 0.12, 0.6, 0.02), dark, 0, 0.06, 0);
    for (const sx of [-0.38, 0.38]) kk.add(rbox(0.06, 1.3, 0.06, 0.01), MAT.iron(), sx, 0.75, 0);
    kk.add(rbox(0.82, 0.06, 0.06, 0.01), MAT.iron(), 0, 1.38, 0);
    kk.add(new THREE.TorusGeometry(0.32, 0.045, 6, 20), MAT.brass(), 0, 0.8, 0.06);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; kk.add(rbox(0.07, 0.08, 0.06, 0.01), MAT.brass(), Math.sin(a) * 0.38, 0.8 + Math.cos(a) * 0.38, 0.06, 0, { rz: -a }); }
    kk.add(cyl(0.05, 0.05, 0.2, 8), MAT.iron(), 0, 0.8, 0.06, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.16, 0.16, 0.45, 12), MAT.copper(), 0.2, 0.35, -0.15);
    kk.add(cyl(0.03, 0.03, 0.5, 6), MAT.copper(), 0.2, 0.75, -0.15);
    return { hw: 0.48, hd: 0.32, top: 1.4 };
  });
  k.at(-3.4, 0.01, -2.6, 0.5, () => k.add(rbox(1.5, 0.012, 1.1, 0.005), MAT.cloth('#5a4a3a', '#7a6a5a'), 0, 0, 0));   // (the oil cloth under it)
  B.put(P.parts.x, P.parts.z, P.parts.a, (kk) => { kk.add(rbox(0.7, 0.45, 0.5, 0.03), honey, 0, 0.225, 0); for (let i = 0; i < 4; i++) kk.add(cyl(0.06, 0.06, 0.1, 10), [MAT.brass(), MAT.copper(), MAT.iron(), MAT.brass()][i], -0.2 + i * 0.13, 0.5, 0.05); return { hw: 0.35, hd: 0.25, top: 0.55 }; });
  const { x: TX, z: TZ } = P.table;
  k.at(TX, 0.01, TZ, 0, () => rug(k, 2.8, 2.6, ['#2f6f78', '#e8dcc0', '#c8a050', '#1f4a50', '#f2ead6'], 9));
  B.put(TX, TZ, Math.PI / 2, (kk) => table(kk, { w: 1.6, d: 1.0, pal: 'honey' }));
  jar(k, TX, 0.78, TZ, 'urn', '#3f8a9a', 0.7);
  for (let i = 0; i < 6; i++) k.add(sphere(0.045, 8, 6), MAT.flat(['#e8b830', '#e85a3a'][i % 2], 0.5), TX + Math.sin(i) * 0.1, 1.06 + (i % 3) * 0.03, TZ + Math.cos(i) * 0.1);
  for (const s of [-1, 1]) plate(k, TX, 0.78, TZ + s * 0.5, 0, '#f2ead6', 0.11, false);
  for (const c of P.chairs) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f6f78' }));
  k.at(TX, 0, TZ, 0, () => hangingLamp(k, 2.3, H, { shade: '#c8a050' }));
  // ---- the west wall: S7's two pieces (plan z 6.2–9.6) a sideboard with a bowl under the big painting and a shelf of
  //      her parts' tins; Paul's armchair and lamp north of them
  B.put(LX + 0.3, -0.35, Math.PI / 2, (kk) => dresser(kk, { w: 1.5, pal: 'dark', rack: false }));
  jar(k, LX + 0.3, 0.92, -0.35, 'vase', '#3f8a9a', 0.9);
  k.at(LX + 0.03, 1.95, -0.35, Math.PI / 2, () => frame(k, 1.2, 0.8, pic(1.2, 0.8, (x, w, h) => { x.fillStyle = '#4a7aa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8dcc0'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(w * (0.15 + i * 0.18), h * (0.4 + (i % 2) * 0.2), w * 0.08, h * 0.12, i, 0, 7); x.fill(); } x.fillStyle = '#c8a050'; x.fillRect(0, h * 0.82, w, h * 0.18); }), { mat: MAT.brass() }));
  B.put(LX + 0.22, 1.35, Math.PI / 2, (kk) => goodsShelf(kk, { w: 1.1, h: 1.9, d: 0.34, rows: 4, pal: 'dark', seed: 31 }));
  B.put(-4.4, -3.9, 0.6, (kk) => armchair(kk, { fabric: '#2f6f78', pal: 'honey' }));
  B.put(LX + 0.4, BZ + 0.45, 0, (kk) => floorLamp(kk, { shade: '#e8c88a' }));
  k.at(LX + 0.04, 1.8, -5.0, Math.PI / 2, () => hanging(k, { w: 0.8, h: 1.0 }));
  // ---- the south-west: S7's big block (plan x 0.9–4.4, z 9.6–12.2) her bed, head to the west wall, the nightstand in
  //      its dark corner, a chest at its foot; the south wall's blocks (low by the rim) her crates of scrap and boxed parts
  B.put(P.bed.x, P.bed.z, Math.PI / 2, (kk) => bed(kk, { w: 1.5, l: 2.1, pal: 'honey', quilt: ['#c8a050', '#e8dcc0', '#2f6f78', '#e8dcc0', '#c8452f'] }));
  B.put(LX + 0.3, 2.45, Math.PI / 2, (kk) => nightstand(kk, { pal: 'honey' }));
  candle(k, LX + 0.3, 0.62, 2.45);
  k.at(LX + 0.02, 1.95, 3.5, Math.PI / 2, () => K.wallLamp(k));
  B.put(LX + 2.55, P.bed.z, Math.PI / 2, (kk) => chest(kk, { w: 1.0, d: 0.5, h: 0.42, pal: 'honey' }));
  k.at(P.bed.x + 0.6, 0.01, P.bed.z + 1.5, 0, () => rug(k, 1.8, 0.9, ['#b0302c', '#e8dcc0', '#2f6f78', '#7a2a22', '#f2ead6'], 6));
  B.put(LX + 0.4, FZ - 0.4, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.1, potColor: '#b8623a' }));
  B.put(-3.2, FZ - 0.4, -0.2, (kk) => { const f = crate(kk, 0.55, { pal: 'pale', h: 0.42 }); for (let i = 0; i < 5; i++) kk.add(cyl(0.05, 0.05, 0.04, 8), MAT.iron(), -0.15 + (i % 3) * 0.15, 0.44, -0.1 + Math.floor(i / 3) * 0.2, 0, { rx: 0.4 * i }); return f; });
  B.put(-2.3, FZ - 0.42, 0.1, (kk) => boxStack(kk, { n: 2, seed: 13, w: 0.5 }));
  B.put(0.4, FZ - 0.4, 0, (kk) => basket(kk, { r: 0.24, fill: '#c8a050' }));
  B.put(DX + 1.3, FZ - 0.4, 0, (kk) => { coatStand(kk); return { r: 0.25, top: 1.8 }; });
  // ---- the east half of the floor (S7's open floor before the band): a dinghy she is caulking, keel up on two
  //      trestles (a harbour job for the money; her own idea, twelve years on, Paul built boats in miniature), a pot of
  //      pitch, planks leaning by, a stool
  B.put(2.9, 2.7, 0.35, (kk) => {
    for (const z of [-0.85, 0.85]) { kk.add(rbox(1.1, 0.08, 0.12, 0.02), honey, 0, 0.62, z); for (const sx of [-1, 1]) kk.add(rbox(0.07, 0.64, 0.07, 0.01), honey, sx * 0.46, 0.31, z, 0, { rz: sx * 0.18 }); }
    const hull = new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2); hull.scale(0.62, 0.42, 1.45);
    kk.add(hull, MAT.paint('#2f6f78', 0.7), 0, 0.66, 0);
    for (const y of [0.18, 0.3]) { const r = Math.sqrt(1 - (y / 0.42) ** 2); kk.add(new THREE.TorusGeometry(1, 0.012, 4, 28), MAT.paint('#e8dcc0', 0.6), 0, 0.66 + y, 0, 0, { rx: Math.PI / 2, sx: 0.62 * r + 0.004, sy: 1.45 * r + 0.004 }); }
    kk.add(rbox(0.06, 0.06, 2.6, 0.02), MAT.wood('dark'), 0, 1.09, 0);
    return { hw: 0.66, hd: 1.48, top: 1.1 };
  });
  B.put(4.25, 1.2, 0, (kk) => { kk.add(cyl(0.16, 0.14, 0.26, 12), MAT.iron(), 0, 0.13, 0); kk.add(cyl(0.14, 0.14, 0.02, 12), MAT.paint('#1a1714', 0.4), 0, 0.255, 0); kk.add(cyl(0.012, 0.012, 0.4, 6), MAT.wood('dark'), 0.05, 0.4, 0, 0, { rz: 0.4 }); return { r: 0.18, top: 0.27 }; });
  B.put(1.5, 3.9, 0.2, (kk) => { kk.add(cyl(0.18, 0.18, 0.05, 12), honey, 0, 0.45, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09; kk.add(rbox(0.04, 0.45, 0.04, 0.01), honey, Math.sin(a) * 0.13, 0.22, Math.cos(a) * 0.13); } return { r: 0.2, top: 0.48 }; });
  k.at(2.9, 0.01, 2.7, 0.35, () => k.add(rbox(1.8, 0.012, 3.4, 0.004), MAT.cloth('#8a7a5a', '#a8987a'), 0, 0, 0));   // (the drop cloth under it)
  // ---- the lamps, the lights
  for (const [x, z, ry] of [[2.6, BZ + 0.02, 0], [LX + 0.02, -1.8, Math.PI / 2]]) k.at(x, 1.95, z, ry, () => K.wallLamp(k));
  R.npcSpots = { nell: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  B.light('#ffe2b8', 4.5, 13, -1.6, 2.9, -2.4); B.light('#ffd8a0', 2.5, 6, TX, 1.4, TZ); B.light('#ffe8c8', 3.2, 10, 2.8, 2.8, 3.2); B.light('#ffe2b8', 2.5, 9, -3.4, 2.6, 3.4);
  return { nellhouse: B.finish() };
}

// ================================================================ the blowgun test (S33): the practice room
// plan → ours: x = plan x − 6.95, z = plan z − 8.25 (the wall-to-wall box 0…13.9 × 0.85…15.65). S33's shape: a stepped
// dais in the middle where one stands to throw, eight target posts in a ring round it, eight lamps at the dais's
// corners, stone blocks along the far walls (benches, the rack, the hourglass), the door in the east wall.
// schoolrooms.js's own pieces handed over (`K`: its stone, its chalk tallies)
export const PRACTICE161 = (() => {
  const W = 13.9, D = 14.8, LX = -W / 2, BZ = -D / 2, RX = W / 2, FZ = D / 2;
  return { W, D, LX, BZ, RX, FZ, DOORZ: -2.2,
    mark: { x: 0.3, z: -0.75 },                                         // (S33's centre: where one stands to throw)
    // the ring of S33's eight targets: the three to the north (Target7, Target4, Target8) carry clay; the others brass
    live: [[-3.65, -4.15], [0.05, -5.65], [3.65, -4.15]], plates: [[-5.15, -0.45], [5.15, -0.45], [-3.65, 3.25], [3.65, 3.25], [0.05, 4.85]],
    lamps: [[-2.15, -3.45], [2.15, -3.45], [-3.05, -2.55], [3.05, -2.55], [-3.05, 1.75], [3.05, 1.75], [-2.15, 2.65], [2.15, 2.65]],
    outer: { x0: -3.45, x1: 3.35, z0: -3.85, z1: 3.05, h: 0.2 }, inner: { x0: -1.95, x1: 2.55, z0: -2.85, z1: 1.35, h: 0.4 },
    lever: { x: 6.2, z: -0.3 }, tally: { x: LX + 1.0, z: -3.1 }, rack: { x: LX + 0.42, z: 2.9 },
    // (storylife.js PRACTICE_ROOM: the room's floor and the pupil's two stops: waiting his turn, the rack)
    floors: [{ x0: LX + 0.5, x1: RX - 0.5, z0: BZ + 0.5, z1: FZ - 0.5, y: 0 }],
    wait: { x: -4.3, z: 5.0, tx: 0.3, tz: -0.75 }, atRack: { x: LX + 1.35, z: 2.9, tx: LX + 0.3, tz: 2.9 } };
})();
export function buildSchoolPractice161(scene, physics, K) {
  const P = PRACTICE161, { W, D, LX, BZ, RX, FZ } = P, H = 6, DZ = P.DOORZ;
  const B = new RoomBuilder(scene, physics, 'schoolpractice', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 13.5; R.follow = 0.75; R.music = 'school';
  const stone = K.stone, cap = MAT.stone('grey', 1.2), iron = MAT.iron(), rough = MAT.rubble('grey'), dark = MAT.wood('dark');
  const glass = MAT.glow('#9fe8e0', '#3fb8a8', 0.8);
  const win = (at) => ({ kind: 'window', at, w: 1.1, h: 2.1, y0: 3.3, frame: cap, sill: cap, mullion: iron, lining: stone, glass });
  shellOf(B, { W, D, H, t: 0.6, floor: MAT.tiles('#9a958c', '#8a857c', '#3a3a3c', false, 2), slab: rough, body: stone, dado: stone, rail: iron, cap, beam: cap,
    back: [win(-4.6), win(-0.1), win(4.6)], left: [win(-4.6), win(4.1)], east: [{ at: DZ, w: 1.8 }], rimH: 0.5 });
  // ---- the door (S33's gap in the east wall, plan z 4.3–7.8): out to the foyer (the rim's posts mark it, low: they
  //      never hide him)
  R.exits.push({ x: B.cx + RX - 0.3, z: B.cz + DZ, r: 0.9, room: 'schoolfoyer' });
  R.spawn = { x: B.cx + RX - 1.5, z: B.cz + DZ, a: -Math.PI / 2 };
  R.entries = { schoolfoyer: { ...R.spawn } };
  k.at(RX - 1.0, 0.012, DZ, 0, () => rug(k, 1.4, 1.8, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 5));
  // ---- the dais (S33's middle, two steps): one stands on its star to throw
  for (const [b, top] of [[P.outer, P.outer.h], [P.inner, P.inner.h]]) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2;
    k.add(rbox(w, top - 0.05, d, 0.02), cap, x, (top - 0.05) / 2, z);
    k.add(rbox(w + 0.06, 0.07, d + 0.06, 0.025), MAT.stone('grey', 0.9), x, top - 0.035, z);
    B.col(x, z, w / 2, d / 2, top);
  }
  const star = canvasTex(256, 256, (x, S) => { x.clearRect(0, 0, S, S); x.strokeStyle = 'rgba(200,160,80,0.95)'; x.lineWidth = 8; x.beginPath(); x.arc(S / 2, S / 2, 112, 0, 7); x.stroke(); x.lineWidth = 6; x.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; x.lineTo(S / 2 + Math.cos(a) * 104, S / 2 + Math.sin(a) * 104); } x.stroke(); });
  k.add(plane(2.2, 2.2), MAT.map(star, 0.8, { transparent: true }), P.mark.x, P.inner.h + 0.006, P.mark.z, 0, { rx: -Math.PI / 2 });
  // ---- S33's ring of targets: the three to the north on stone posts with clay (the ball breaks them: the room's
  //      ballTargets, its puzzle); the five others the old brass plates on iron posts, dented, not set up any more
  const vaseG = lathe([[0.001, 0], [0.12, 0], [0.16, 0.08], [0.22, 0.24], [0.18, 0.4], [0.1, 0.48], [0.13, 0.54], [0.001, 0.54]], 14);
  const clay = MAT.flat('#c8703a', 0.8), clay2 = MAT.flat('#d89a50', 0.8), brass = MAT.brass();
  const targets = [];
  P.live.forEach(([tx, tz], i) => {
    const top = 1.05;
    k.add(rbox(0.6, top, 0.6, 0.04), cap, tx, top / 2, tz); k.add(rbox(0.7, 0.08, 0.7, 0.03), MAT.stone('grey', 0.9), tx, top - 0.04, tz); B.col(tx, tz, 0.34, 0.34, top, { noStand: true });
    const v = B.mesh(vaseG, i === 1 ? clay2 : clay, tx, top, tz);
    const shards = new THREE.Group();
    const toMark = Math.atan2(P.mark.x - tx, P.mark.z - tz);
    for (let s = 0; s < 5; s++) { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.07 + (s % 3) * 0.02), i === 1 ? clay2 : clay); const a = toMark + (s - 2) * 0.5; sh.position.set(tx + Math.sin(a) * (0.5 + (s % 2) * 0.2), 0.04, tz + Math.cos(a) * (0.5 + (s % 2) * 0.2)); sh.rotation.set(s, s * 2, 0); shards.add(sh); }
    shards.visible = false; B.group.add(shards);
    const T = { x: B.cx + tx, y: top + 0.3, z: B.cz + tz, r: 0.6, done: false, material: 'stone', result: 'break',
      onHit() { if (T.done) return; T.done = true; v.visible = false; shards.visible = true; R.practice.onBreak?.(i); },
      reset() { T.done = false; v.visible = true; shards.visible = false; } };
    targets.push(T); R.ballTargets.push(T);
  });
  for (const [tx, tz] of P.plates) {
    const ry = Math.atan2(P.mark.x - tx, P.mark.z - tz);
    k.at(tx, 0, tz, ry, () => {
      k.add(cyl(0.26, 0.3, 0.1, 12), cap, 0, 0.05, 0);
      k.add(cyl(0.04, 0.05, 1.25, 8), iron, 0, 0.68, 0);
      k.add(cyl(0.3, 0.3, 0.04, 20), brass, 0, 1.42, 0.03, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.2, 0.2, 0.045, 18), MAT.paint('#a8302a', 0.6), 0, 1.42, 0.035, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.08, 0.08, 0.05, 12), brass, 0, 1.42, 0.04, 0, { rx: Math.PI / 2 });
      for (let d = 0; d < 3; d++) k.add(sphere(0.035, 6, 4), MAT.iron(), -0.14 + d * 0.13, 1.36 + (d % 2) * 0.14, 0.06, 0, { sz: 0.4 });   // (the dents)
    });
    B.ccol(tx, tz, 0.3, 1.5, { noStand: true });
  }
  // ---- S33's eight lamps at the dais's corners: iron stands, a glass globe each
  const globe = MAT.glow('#ffe8c0', '#ffb860', 1.4);
  for (const [lx, lz] of P.lamps) {
    k.add(cyl(0.16, 0.2, 0.12, 10), iron, lx, P.outer.h + 0.06, lz);
    k.add(cyl(0.035, 0.045, 2.2, 8), iron, lx, P.outer.h + 1.2, lz);
    k.add(torus(0.13, 0.02, 5, 12), brass, lx, P.outer.h + 2.3, lz, 0, { rx: Math.PI / 2 });
    k.add(sphere(0.17, 12, 10), globe, lx, P.outer.h + 2.45, lz);
    B.ccol(lx, lz, 0.18, 2.6, { noStand: true });
  }
  // ---- the far walls' stone blocks (S33's): the corners plinths with urns and palms; on the north wall the pupils'
  //      bench (plan x 3.5–6), the examiner's table on its step (plan x 7–9), the rack of the old blowguns over a chest
  //      (plan x 9.5–12); on the west wall the bench under the chalk tallies (plan z 4–6.3), the hourglass (plan z
  //      7.3–9), the rack of spare clay targets (plan z 10.3–12)
  const plinth = (x, z, w, d, h) => { k.add(rbox(w, h, d, 0.03), cap, x, h / 2, z); k.add(rbox(w + 0.08, 0.08, d + 0.08, 0.03), MAT.stone('grey', 0.9), x, h - 0.04, z); B.col(x, z, w / 2 + 0.02, d / 2 + 0.02, h, { noStand: true }); };
  plinth(LX + 0.5, BZ + 1.05, 1.0, 2.1, 0.9);
  k.add(lathe([[0.001, 0], [0.2, 0], [0.3, 0.2], [0.32, 0.45], [0.22, 0.7], [0.25, 0.78], [0.001, 0.78]], 14), MAT.paint('#b8623a', 0.8), LX + 0.5, 0.9, BZ + 1.05);
  plinth(RX - 0.45, BZ + 1.05, 0.9, 2.1, 0.9);
  B.put(RX - 0.45, BZ + 1.05, 0, (kk) => pottedPlant(kk, { kind: 'palm', s: 1.2, potColor: '#b8623a' }), { y: 0.9 });
  plinth(LX + 0.5, FZ - 0.5, 1.0, 1.0, 0.6);
  B.put(LX + 0.5, FZ - 0.5, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.1, potColor: '#3f8a8a' }), { y: 0.6 });
  // the pupils' bench
  plinth(-2.2, BZ + 0.55, 2.5, 0.75, 0.45);
  for (const [x, c] of [[-3.0, '#7a2a2a'], [-2.2, '#2a5a6a'], [-1.4, '#c8a050']]) k.add(rbox(0.62, 0.08, 0.55, 0.03), MAT.cloth(c, '#e8d8b0'), x, 0.49, BZ + 0.58);
  // the examiner's table on its step, a stool, the ledger of marks
  k.add(rbox(2.0, 0.2, 2.0, 0.02), cap, 1.25, 0.1, BZ + 1.0); B.col(1.25, BZ + 1.0, 1.0, 1.0, 0.2);
  B.put(1.35, BZ + 0.75, 0, (kk) => desk(kk, { w: 1.4, pal: 'dark' }), { y: 0.2 });
  B.put(1.35, BZ + 1.55, Math.PI, (kk) => chair(kk, { pal: 'dark' }), { y: 0.2 });
  ledger(k, 1.15, 0.98, BZ + 0.72, 0.2);
  candle(k, 1.85, 0.98, BZ + 0.6);
  // the old blowguns on the wall, a chest under them
  k.add(rbox(2.3, 0.12, 0.12, 0.02), dark, 3.8, 2.35, BZ + 0.08);
  for (let i = 0; i < 6; i++) { k.add(cyl(0.025, 0.03, 1.9, 8), MAT.wood(i % 2 ? 'honey' : 'dark'), 2.9 + i * 0.36, 1.55, BZ + 0.16, 0, { rz: 0.05 }); k.add(cyl(0.035, 0.035, 0.06, 8), brass, 2.9 + i * 0.36 + 0.04, 2.45, BZ + 0.16); }
  B.put(3.8, BZ + 0.45, 0, (kk) => chest(kk, { w: 1.6, d: 0.6, h: 0.55, pal: 'dark' }));
  // the bench under the tallies on the west wall (the tallies: the pupils' marks, read from P.tally)
  plinth(LX + 0.42, -3.1, 0.75, 2.3, 0.45);
  k.add(plane(2.4, 1.2), MAT.map(K.tallyTex(), 0.9, { transparent: true }), LX + 0.03, 1.9, -3.1, Math.PI / 2);
  k.add(rbox(0.06, 1.4, 2.6, 0.02), dark, LX + 0.02, 1.9, -3.1);
  k.add(plane(2.4, 1.2), MAT.map(K.tallyTex(), 0.9, { transparent: true }), LX + 0.06, 1.9, -3.1, Math.PI / 2);
  // the hourglass on its block (S33's Hourglass): a brass frame, two glass bulbs, the sand
  plinth(LX + 0.5, -0.1, 1.0, 1.7, 0.9);
  k.at(LX + 0.5, 0.9, -0.1, 0, () => {
    for (const y of [0.03, 0.97]) k.add(cyl(0.3, 0.3, 0.06, 14), brass, 0, y, 0);
    for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(cyl(0.02, 0.02, 0.94, 6), brass, Math.sin(a) * 0.25, 0.5, Math.cos(a) * 0.25); }
    k.add(lathe([[0.001, 0.06], [0.2, 0.08], [0.22, 0.25], [0.05, 0.47], [0.05, 0.53], [0.22, 0.75], [0.2, 0.92], [0.001, 0.94]], 16), MAT.flat('#d8f0ec', 0.2, { transparent: true, opacity: 0.4 }), 0, 0, 0);
    k.add(lathe([[0.001, 0.07], [0.18, 0.09], [0.19, 0.2], [0.001, 0.32]], 14), MAT.flat('#e8c890', 0.9), 0, 0, 0);
    k.add(lathe([[0.001, 0.62], [0.12, 0.72], [0.15, 0.82], [0.001, 0.82]], 14), MAT.flat('#e8c890', 0.9), 0, 0, 0);
  });
  // the rack of spare clay targets (the pupil's errand)
  B.put(P.rack.x, P.rack.z, Math.PI / 2, (kk) => {   // (open: a back, two sides, the top, three shelves)
    kk.add(rbox(1.7, 1.5, 0.04, 0.01), dark, 0, 0.75, -0.23);
    for (const sx of [-1, 1]) kk.add(rbox(0.06, 1.5, 0.5, 0.01), dark, sx * 0.82, 0.75, 0);
    kk.add(rbox(1.72, 0.06, 0.54, 0.02), dark, 0, 1.5, 0);
    for (const y of [0.08, 0.5, 1.0]) kk.add(rbox(1.6, 0.04, 0.46, 0.01), MAT.wood('honey'), 0, y, 0.0);
    return { hw: 0.86, hd: 0.27, top: 1.5 };
  });
  for (let i = 0; i < 3; i++) for (const y of [0.52, 1.02]) k.add(vaseG, i % 2 ? clay2 : clay, P.rack.x + 0.02, y, P.rack.z - 0.52 + i * 0.52, 0, { sx: 0.62, sy: 0.62, sz: 0.62 });
  k.add(rbox(0.6, 0.4, 0.5, 0.03), dark, LX + 0.5, 0.2, P.rack.z + 1.35); for (let s = 0; s < 6; s++) k.add(new THREE.TetrahedronGeometry(0.06), clay, LX + 0.4 + (s % 3) * 0.1, 0.42, P.rack.z + 1.25 + Math.floor(s / 3) * 0.15, 0, { rx: s, ry: s * 2 });   // (a bin of shards)
  B.col(LX + 0.5, P.rack.z + 1.35, 0.3, 0.25, 0.42, { noStand: true });
  // ---- the lever by the door (S33's small block in the east wall, plan z 7.3–8.3): it stands the targets up again
  const L = P.lever;
  k.add(rbox(0.5, 1.0, 0.36, 0.03), cap, L.x, 0.5, L.z); B.col(L.x, L.z, 0.27, 0.2, 1.0, { noStand: true });
  const arm = new THREE.Group(); arm.position.set(L.x, 0.95, L.z);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), iron); rod.position.y = 0.33; arm.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), MAT.flat('#a01818', 0.6)); knob.position.y = 0.7; arm.add(knob);
  arm.rotation.z = -0.5; B.group.add(arm);
  // ---- under each clay target a tray of sand that takes the shards
  for (const [tx, tz] of P.live) { const a = Math.atan2(P.mark.x - tx, P.mark.z - tz); k.at(tx + Math.sin(a) * 0.55, 0, tz + Math.cos(a) * 0.55, a, () => { k.add(rbox(1.3, 0.08, 0.7, 0.02), dark, 0, 0.04, 0); k.add(rbox(1.2, 0.02, 0.6, 0.01), MAT.flat('#d8c090', 0.95), 0, 0.075, 0); }); }
  // ---- the south: where the pupils wait their turn (the pupil waits here): a bench, a low table with their slates on
  //      a rug and cushions; by the door a basket of wooden practice balls, the water jar
  B.put(-2.6, FZ - 0.55, 0, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  k.at(-3.2, 0.012, 4.6, 0, () => rug(k, 3.0, 2.0, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 8));
  B.put(-3.0, 4.5, 0, (kk) => { kk.add(rbox(1.4, 0.06, 0.7, 0.02), dark, 0, 0.36, 0); for (const sx of [-1, 1]) kk.add(rbox(0.08, 0.33, 0.6, 0.01), dark, sx * 0.62, 0.165, 0); for (let i = 0; i < 3; i++) { kk.add(rbox(0.3, 0.02, 0.22, 0.01), MAT.paint('#2a2a2c', 0.7), -0.42 + i * 0.42, 0.4, 0.05); kk.add(rbox(0.32, 0.015, 0.24, 0.005), MAT.wood('honey'), -0.42 + i * 0.42, 0.392, 0.05); } return { hw: 0.7, hd: 0.36, top: 0.4 }; });
  for (const [x, z, c] of [[-3.75, 3.9, '#2a5a6a'], [-2.25, 3.9, '#c8a050'], [-3.0, 5.25, '#7a2a2a']]) k.add(cyl(0.26, 0.28, 0.12, 12), MAT.cloth(c, '#e8d8b0'), x, 0.06, z);
  B.put(5.6, 1.4, 0, (kk) => { const f = basket(kk, { r: 0.28, fill: '#8a5a2a' }); for (let i = 0; i < 7; i++) kk.add(sphere(0.07, 8, 6), MAT.wood(i % 2 ? 'honey' : 'dark'), Math.sin(i * 2.4) * 0.13, 0.3 + (i % 3) * 0.04, Math.cos(i * 2.4) * 0.13); return f; });
  B.put(1.9, FZ - 0.5, 0, (kk) => { kk.add(lathe([[0.001, 0], [0.22, 0], [0.3, 0.3], [0.24, 0.62], [0.16, 0.7], [0.001, 0.7]], 12), MAT.paint('#c8a070', 0.8), 0, 0, 0); return { r: 0.3, top: 0.7 }; });   // (the water jar)
  // ---- lights: the hall, the dais, the windows' daylight
  B.light('#ffe0b0', 6, 16, 0, 4.6, -0.5); B.light('#ffd8a0', 3, 9, 0.3, 2.6, -0.75); B.light('#9ff0f0', 2.2, 12, -4.5, 3.6, -4.8);
  R.practice = { targets, lever: { x: B.cx + L.x, z: B.cz + L.z, r: 1.2, arm }, line: { x: B.cx + P.mark.x, z: B.cz + P.mark.z },
    tally: { x: B.cx + P.tally.x, z: B.cz + P.tally.z },
    broken() { return targets.filter((t) => t.done).length; },
    reset() { for (const t of targets) t.reset(); arm.rotation.z = -arm.rotation.z; } };
  return B.finish();
}
