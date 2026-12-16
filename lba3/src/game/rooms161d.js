// ROOMS-161d (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the next
// batch of LBA2's rooms at their size and layout, from REF-160's plans (captures/ref-160/plan_N.png, a grid square 0.87 m,
// Twinsen 2.1 m). Our own geometry, each room's own kit (props.js, roomdress.js, the rooms' own materials); nothing of
// LBA2's meshes, pictures, sounds or words.
//   nbrhouse  the neighbour's house (S9), 11.3 × 13.0 m (ours was 9.0 × 10.3): Hedda's. The bed in S9's raised corner
//             (north-west), the writing desk and the map on the north wall, the bookcases on the west wall with the
//             paper rolls south of them, the table in the south-east of the middle, the kitchen on S9's block by the east
//             wall (twelve years on: the stove, the kettle, the basin and its tap), the door in the east wall as in S9
//
// `?rooms161=old` (ORDER-161's one switch): every room here is the one it was (nbrhouse.js, …)
//
// CONTRACT
//   buildNbrHouse161(scene, physics, K) → { nbrhouse }   (nbrhouse.js buildNbrHouseRoom; K.at: where it stands)
//   NBRHOUSE161: the room's layout in its own frame (roomlife.js places Hedda from it, as from NBRHOUSE_PLAN)
//   R161D: each room's frame and doors in its own (local) metres, for the tests
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex, table, chair, armchair, bed, bookcase, wardrobe, nightstand, dresser,
  counter, desk, deskLamp, floorLamp, stove, kettle, rug, candle, frame, jar, plate, pot, hangingLamp, wallShelf, wallSconce,
  bookStack, chest, pottedPlant, coatStand, bench, papers, ledger, sideTable } from './props.js';
import { RoomBuilder } from './interiors.js';
import { basket, hanging, shelfGoods, sack } from './roomdress.js';

export const R161D = {
  nbrhouse: { W: 11.3, D: 13.0, H: 3.4, door: { side: 'east', at: 0.1, w: 1.4 } },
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
