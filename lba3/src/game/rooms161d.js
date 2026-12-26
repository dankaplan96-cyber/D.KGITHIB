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
import { DOORSCIT2412 } from './doorscit2412.js';
import { nearGap } from './fardoors2312.js';   // (DOORS-2312: the floor and the day past a near door)
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex, table, chair, armchair, bed, bookcase, wardrobe, nightstand, dresser,
  counter, desk, deskLamp, floorLamp, stove, kettle, rug, candle, frame, jar, plate, pot, wallShelf,
  bookStack, chest, pottedPlant, coatStand, bench, papers, ledger, sideTable, crate, toolBoard, potStove } from './props.js';
import * as PR from './props.js';
import { stepMat } from '../engine/textures.js';
import { RoomBuilder, glowSprite } from './interiors.js';
import { SCHOOL1912 } from './rooms161e.js';   // (SCHOOL-1912: the practice room opens on the study hall, at S33's door)
import { basket, hanging, shelfGoods, sack, goodsShelf, boxStack } from './roomdress.js';
import { wears, doorSill } from './roomkinds2312.js';   // (TEXROUND-2312: each kind of place its own wall and floor)
import { PLACES } from './places2512.js';   // (PLACES-2512; ?places2512=old)
import { HOLES, opening, rect } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)

export const R161D = {
  nbrhouse: { W: 11.3, D: 13.0, H: 3.4, door: { side: 'east', at: 0.1, w: 1.4 } },
  nellhouse: { W: 11.3, D: 13.0, H: 3.4, door: { side: 'south', at: 2.3, w: 1.4 } },
};

// ---------------------------------------------------------------- shared
// a room's shell (rooms161c.js shellOf): the two far walls with their openings, the floor, and the two near rims drawn
// with gaps for the near doors, a stone sill and two capped posts at each, so the gap reads as a way out
function shellOf(B, { W, D, H, t = 0.4, floor, body, dado, cap, back = [], left = [], south = [], east = [], rimH = 0.45, slab = MAT.rubble('grey'), beam = MAT.wood('dark'), rail = MAT.wood('dark'), posts = null, postsAt = null, post = body, sill = doorSill(B.room.id) }) {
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
  for (const g of south) nearGap(B, g.at, D / 2 + t, 0, g.w); for (const g of east) nearGap(B, W / 2 + t, g.at, Math.PI / 2, g.w);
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
// FIXES-1712 (the rooms' review, 17.12): a wall sconce that reads as a lamp from the play camera (the old ones were
// small white blobs): a brass plate on the wall, an arm, a warm cloth shade lit from inside with brass rims, its bulb,
// and a soft warm glow on the wall round it. At (x, y, z) on a wall, turned ry (its front +z off the wall)
const shadeM = () => MAT.flat('#f2d49c', 0.7, { emissive: '#ff9a3c', emissiveIntensity: 0.85, side: THREE.DoubleSide });
function sconce(B, x, y, z, ry, { plate = MAT.brass(), glow = '#ffc078' } = {}) {
  const k = B.k, br = MAT.brass();
  k.at(x, y, z, ry, () => {
    k.add(rbox(0.15, 0.3, 0.035, 0.015), plate, 0, -0.02, 0.018);
    k.add(cyl(0.045, 0.045, 0.02, 12), br, 0, -0.1, 0.04, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.017, 0.017, 0.2, 6), br, 0, -0.1, 0.14, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.05, 0.035, 0.06, 10), br, 0, -0.08, 0.24);
    k.add(sphere(0.045, 10, 8), MAT.glow('#fff4d8', '#ffd890', 2.2), 0, 0.0, 0.24);
    k.add(lathe([[0.155, 0], [0.16, 0.01], [0.105, 0.24], [0.1, 0.245]], 16), shadeM(), 0, -0.07, 0.24);
    k.add(torus(0.158, 0.01, 5, 18), br, 0, -0.07, 0.24, 0, { rx: Math.PI / 2 });
    k.add(torus(0.102, 0.008, 5, 16), br, 0, 0.172, 0.24, 0, { rx: Math.PI / 2 });
  });
  const s = glowSprite(glow, 1.0, 0.42); s.position.set(x + Math.sin(ry) * 0.2, y + 0.05, z + Math.cos(ry) * 0.2); B.group.add(s);
}
// FIXES-1712d (review 2, 17.12): a table lamp standing on a table top at y (the hanging lamp over the table and the
// beam it hung from are gone: in the cutaway the beam ran diagonally across the room and ended in mid air): a brass
// foot and stem, the bulb, a cloth shade lit from inside, a soft glow round it
function tableLamp(B, x, y, z, { shade = '#2f6f78', glow = '#ffc078' } = {}) {
  const k = B.k, br = MAT.brass();
  k.add(cyl(0.075, 0.09, 0.03, 14), br, x, y + 0.015, z);
  k.add(cyl(0.016, 0.02, 0.27, 8), br, x, y + 0.16, z);
  k.add(sphere(0.04, 10, 8), MAT.glow('#fff4d8', '#ffd890', 2.2), x, y + 0.3, z);
  k.add(lathe([[0.16, 0], [0.165, 0.012], [0.085, 0.19], [0.08, 0.196]], 18), MAT.flat(shade, 0.6, { emissive: '#ff9a3c', emissiveIntensity: 0.55, side: THREE.DoubleSide }), x, y + 0.22, z);
  k.add(torus(0.162, 0.009, 5, 18), br, x, y + 0.22, z, 0, { rx: Math.PI / 2 });
  const s = glowSprite(glow, 0.9, 0.38); s.position.set(x, y + 0.32, z); B.group.add(s);
}
// FIXES-1712d: a near wall's door (a gap in its low rim, its two low capped posts) given a frame so it reads as a door
// from the play camera: slim jambs up from the posts, a lintel with a moulding, an iron lantern on the lintel's outer
// face, and (`sign`) a small painted board over it. `side` 'east' or 'south', `at` along that wall, `w` the gap
function nearDoor(B, { side, at, w, W, D, t, jamb, cap, h = 2.35, sign = null }) {
  const k = B.k, iron = MAT.iron(), [cx, cz, ry] = side === 'east' ? [W / 2 + t / 2, at, Math.PI / 2] : [at, D / 2 + t / 2, 0];
  k.at(cx, 0, cz, ry, () => {   // (local x along the wall, local +z out of the room, toward the camera)
    for (const s of [-1, 1]) k.add(rbox(0.15, h, 0.24, 0.02), jamb, s * (w / 2 + 0.085), h / 2, 0);
    k.add(rbox(w + 0.5, 0.2, 0.3, 0.03), jamb, 0, h + 0.1, 0);
    k.add(rbox(w + 0.62, 0.07, 0.36, 0.02), cap, 0, h + 0.235, 0);
    // the lantern on a bracket on the lintel's outer face, off the doorway's middle
    k.at(w / 2 - 0.05, h + 0.06, 0.15, 0, () => {
      k.add(rbox(0.1, 0.14, 0.02, 0.006), iron, 0, 0.02, 0.01);
      k.add(cyl(0.013, 0.013, 0.2, 6), iron, 0, 0.04, 0.11, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.09, 0.06, 0.07, 8), iron, 0, -0.01, 0.22);
      k.add(cyl(0.07, 0.07, 0.18, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), 0, -0.14, 0.22);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; k.add(rbox(0.014, 0.2, 0.014, 0.004), iron, Math.sin(a) * 0.075, -0.14, 0.22 + Math.cos(a) * 0.075); }
      k.add(cyl(0.08, 0.085, 0.025, 8), iron, 0, -0.245, 0.22);
    });
    if (sign) {
      for (const s of [-1, 1]) k.add(cyl(0.012, 0.012, 0.16, 4), iron, s * 0.55, h + 0.33, 0.12);
      k.add(rbox(1.42, 0.46, 0.05, 0.015), MAT.wood('dark'), 0, h + 0.62, 0.12);
      k.add(plane(1.32, 0.37), MAT.map(sign, 0.8), 0, h + 0.62, 0.148);
    }
  });
  const o = side === 'east' ? [1, 0] : [0, 1], lx = side === 'east' ? [0, -1] : [1, 0];
  const s = glowSprite('#ffc070', 1.2, 0.45); s.position.set(cx + o[0] * 0.38 + lx[0] * (w / 2 - 0.05), h - 0.05, cz + o[1] * 0.38 + lx[1] * (w / 2 - 0.05)); B.group.add(s);
}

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
  const paper = wears('nbrhouse', 'wall', () => MAT.paper('#4f6b6b', '#9cc4bc', 'diamond')), dark = MAT.wood('dark'), honey = MAT.wood('honey');
  shellOf(B, { W, D, H, t: 0.4, floor: wears('nbrhouse', 'floor', () => MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4)), slab: MAT.rubble('grey'), body: paper, dado: MAT.wainscot('honey'), rail: dark, cap: dark, beam: dark,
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
  candle(k, TX + 0.1, 0.78, TZ + 0.2);
  for (const s of [-1, 1]) plate(k, TX, 0.78, TZ + s * 0.45, 0, '#f2ead6', 0.11, false);
  jar(k, TX + 0.25, 0.78, TZ - 0.1, 'vase', '#3f8a9a', 0.6);
  for (const c of P.chairs) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f6f78' }));
  tableLamp(B, TX - 0.2, 0.78, TZ - 0.05, { shade: '#3f8a8a' });   // (FIXES-1712d: the hanging lamp and its diagonal beam gone)
  nearDoor(B, { side: 'east', at: DZ, w: R161D.nbrhouse.door.w, W, D, t: 0.4, jamb: honey, cap: dark });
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
  for (const [x, z, ry] of [[-1.6, BZ + 0.03, 0], [3.25, BZ + 0.03, 0], [LX + 0.03, -5.6, Math.PI / 2], [LX + 0.03, 1.8, Math.PI / 2]]) sconce(B, x, 2.2, z, ry);   // (the west one off the portrait it stood on)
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
  const paper = wears('nellhouse', 'wall', () => MAT.paper('#4f6b6b', '#9cc4bc', 'diamond')), dark = MAT.wood('dark'), honey = MAT.wood('honey');
  shellOf(B, { W, D, H, t: 0.4, floor: wears('nellhouse', 'floor', () => MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4)), slab: MAT.rubble('grey'), body: paper, dado: MAT.wainscot('honey'), rail: dark, cap: dark, beam: dark,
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
  // (its flue: FIXES-1712d, up to 2.6 m, then back into the north wall through a brass collar: it stood up into the open
  //  top of the room and ended in the air)
  k.add(cyl(0.07, 0.07, 2.6 - 1.15, 8), MAT.iron(), RX - 0.55, 1.15 + (2.6 - 1.15) / 2, BZ + 0.55);
  k.add(sphere(0.085, 10, 8), MAT.iron(), RX - 0.55, 2.6, BZ + 0.55);
  k.add(cyl(0.07, 0.07, 0.55, 8), MAT.iron(), RX - 0.55, 2.6, BZ + 0.275, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.12, 0.12, 0.04, 12), MAT.brass(), RX - 0.55, 2.6, BZ + 0.02, 0, { rx: Math.PI / 2 });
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
  tableLamp(B, TX + 0.28, 0.78, TZ + 0.12, { shade: '#c8a050' });   // (FIXES-1712d: the hanging lamp and its diagonal beam gone)
  nearDoor(B, { side: 'south', at: DX, w: 1.4, W, D, t: 0.4, jamb: honey, cap: dark });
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
  sconce(B, LX + 0.02, 1.95, 3.5, Math.PI / 2);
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
  // (FIXES-1712: right way up on the trestles now, so the boat reads from the play camera: before, a plain teal
  //  half-shell keel up; nellDinghy below)
  B.put(2.9, 2.7, 0.35, (kk) => {
    for (const z of [-0.85, 0.85]) { kk.add(rbox(1.1, 0.08, 0.12, 0.02), honey, 0, 0.62, z); for (const sx of [-1, 1]) kk.add(rbox(0.07, 0.64, 0.07, 0.01), honey, sx * 0.46, 0.31, z, 0, { rz: sx * 0.18 }); }
    nellDinghy(kk, 0.98);
    return { hw: 0.66, hd: 1.48, top: 1.1 };
  });
  B.put(4.25, 1.2, 0, (kk) => { kk.add(cyl(0.16, 0.14, 0.26, 12), MAT.iron(), 0, 0.13, 0); kk.add(cyl(0.14, 0.14, 0.02, 12), MAT.paint('#1a1714', 0.4), 0, 0.255, 0); kk.add(cyl(0.012, 0.012, 0.4, 6), MAT.wood('dark'), 0.05, 0.4, 0, 0, { rz: 0.4 }); return { r: 0.18, top: 0.27 }; });
  B.put(1.5, 3.9, 0.2, (kk) => { kk.add(cyl(0.18, 0.18, 0.05, 12), honey, 0, 0.45, 0); for (let i = 0; i < 3; i++) { const a = i * 2.09; kk.add(rbox(0.04, 0.45, 0.04, 0.01), honey, Math.sin(a) * 0.13, 0.22, Math.cos(a) * 0.13); } return { r: 0.2, top: 0.48 }; });
  k.at(2.9, 0.01, 2.7, 0.35, () => k.add(rbox(1.8, 0.012, 3.4, 0.004), MAT.cloth('#8a7a5a', '#a8987a'), 0, 0, 0));   // (the drop cloth under it)
  // ---- the lamps, the lights
  for (const [x, z, ry] of [[2.6, BZ + 0.02, 0], [LX + 0.02, -1.8, Math.PI / 2]]) sconce(B, x, 2.05, z, ry);
  R.npcSpots = { nell: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };
  B.light('#ffe2b8', 4.5, 13, -1.6, 2.9, -2.4); B.light('#ffd8a0', 2.5, 6, TX, 1.4, TZ); B.light('#ffe8c8', 3.2, 10, 2.8, 2.8, 3.2); B.light('#ffe2b8', 2.5, 9, -3.4, 2.6, 3.4);
  return { nellhouse: B.finish() };
}
// FIXES-1712: the harbour dinghy Nell is caulking, right way up, its gunwale at y: a clinker hull of six strakes (teal
// paint, the two new planks she fitted bare wood, the seams black with fresh pitch), inside the ribs and two thwarts,
// the gunwale, the stem post and the transom; her mallet, caulking iron and a hank of oakum on the aft thwart. Our own
// geometry: a half ellipsoid whose bow is fined and whose stern is cut square
const DGY = { a: 0.62, b: 0.42, L: 1.45 };
const dgyFine = (u) => (u > 0 ? 1 - 0.5 * u * u : 1);
const dgyCut = (u) => (u < -0.82 ? -0.82 + (u + 0.82) * 0.25 : u);
function dgyHull(s = 1) {
  const g = new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getZ(i); p.setXYZ(i, p.getX(i) * dgyFine(u) * DGY.a * s, p.getY(i) * DGY.b * s, dgyCut(u) * DGY.L); }
  g.computeVertexNormals();
  return g;
}
const strakes = (paint, bare, seam) => canvasTex(256, 192, (x, W, H) => {
  const n = 6, h = H / n;
  for (let i = 0; i < n; i++) {
    x.fillStyle = paint; x.fillRect(0, i * h, W, h);
    x.fillStyle = 'rgba(255,255,255,0.07)'; x.fillRect(0, i * h, W, h * 0.35);   // (each plank's lapped edge catches the light)
    if (bare) for (const [b, x0, x1] of [[2, 0.06, 0.4], [3, 0.56, 0.9]]) if (i === b) { x.fillStyle = bare; x.fillRect(W * x0, i * h, W * (x1 - x0), h); x.fillStyle = 'rgba(90,60,30,0.35)'; for (let j = 0; j < 7; j++) x.fillRect(W * x0, i * h + 4 + j * (h - 6) / 7, W * (x1 - x0), 1); }
    x.fillStyle = seam; x.fillRect(0, (i + 1) * h - 3, W, 3);
  }
});
function nellDinghy(k, y) {
  const { a, b, L } = DGY, ribM = MAT.wood('honey'), dark = MAT.wood('dark');
  k.add(dgyHull(1), MAT.map(strakes('#2f6f78', '#c8955a', '#141210'), 0.7), 0, y, 0);
  k.add(dgyHull(0.955), MAT.map(strakes('#b07a46', null, '#6a4626'), 0.8, { side: THREE.BackSide }), 0, y, 0);
  // the ribs across the inside, the gunwale round the top
  const tube = (pts, r, closed = false) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), closed ? 56 : 12, r, 5, closed);
  for (const u of [-0.66, -0.42, -0.18, 0.06, 0.3, 0.52]) {
    const r = Math.sqrt(1 - u * u), pts = [];
    for (let i = 0; i <= 10; i++) { const t = (i / 10) * Math.PI; pts.push(new THREE.Vector3(r * Math.cos(t) * dgyFine(u) * a * 0.935, -r * Math.sin(t) * b * 0.935 + 0.005, dgyCut(u) * L)); }
    k.add(tube(pts, 0.022), ribM, 0, y, 0);
  }
  const rim = []; for (let i = 0; i < 40; i++) { const ph = (i / 40) * Math.PI * 2, u = Math.sin(ph); rim.push(new THREE.Vector3(-Math.cos(ph) * dgyFine(u) * a, 0, dgyCut(u) * L)); }
  k.add(tube(rim, 0.032, true), dark, 0, y, 0);
  // two thwarts, the stem post, the transom's cap, two oarlocks
  for (const [u, w] of [[0.18, 0.2], [-0.5, 0.24]]) { const hw = Math.sqrt(1 - u * u - 0.04) * dgyFine(u) * a * 0.95; k.add(rbox(2 * hw, 0.045, w, 0.01), ribM, 0, y - 0.085, u * L); }
  k.add(rbox(0.07, 0.24, 0.09, 0.02), dark, 0, y + 0.01, L * 0.985, 0, { rx: 0.3 });
  k.add(rbox(0.72, 0.05, 0.07, 0.01), dark, 0, y + 0.005, dgyCut(-1) * L + 0.03);
  for (const sx of [-1, 1]) k.add(torus(0.035, 0.008, 4, 10), MAT.brass(), sx * a * 0.97, y + 0.05, 0.05 * L, Math.PI / 2);
  // her tools on the aft thwart: the mallet, the iron, a hank of oakum
  const tz = -0.5 * L, ty = y - 0.06;
  k.add(cyl(0.05, 0.05, 0.2, 10), MAT.wood('pale'), -0.12, ty + 0.05, tz, 0, { rz: Math.PI / 2 });
  k.add(cyl(0.014, 0.016, 0.28, 6), dark, -0.12, ty + 0.05, tz + 0.16, 0, { rx: Math.PI / 2 });
  k.add(rbox(0.03, 0.012, 0.22, 0.004), MAT.steel(), 0.12, ty + 0.01, tz - 0.02, 0.3);
  k.add(torus(0.07, 0.03, 6, 12), MAT.cloth('#c8b48a', '#a8946a'), 0.3, ty + 0.03, tz + 0.02, 0, { rx: Math.PI / 2 });
}

// ================================================================ the blowgun test (S33): the practice room
// plan → ours: x = plan x − 6.95, z = plan z − 8.25 (the wall-to-wall box 0…13.9 × 0.85…15.65). S33's shape: a stepped
// dais in the middle where one stands to throw, eight target posts in a ring round it, eight lamps at the dais's
// corners, stone blocks along the far walls (benches, the rack, the hourglass), the door in the east wall.
// schoolrooms.js's own pieces handed over (`K`: its stone, its chalk tallies)
// BANK-1812 (LIFE-165 B4's bank shot): the five brass plates throw the magic ball back off their flat face, angle in =
// angle out about the face's normal (MagicBall.substep reads the collider's `mirror`), and the room lists where each
// face is (R.bankPlates: life165c.js offers them to the aim during the examiner's fight). Their round collider stays as
// it was for him and the camera. `?bank1812=old`: the old round post that throws the ball straight back.
export const BANK1812 = typeof location === 'undefined' || !/[?&]bank1812=old\b/.test(location.search);
export const PRACTICE161 = (() => {
  const W = 13.9, D = 14.8, LX = -W / 2, BZ = -D / 2, RX = W / 2, FZ = D / 2;
  // (SCHOOL-1912: S33's door zone, cells 15, 8–11 of its east wall, x = i × 0.867 − 6.95, z = (j − 3) × 0.867 − 8.25:
  //  the door 2.6 m wide round z −2.6; the arrival from the study hall at S33's (14, 8), its north end)
  const S33 = (i, j) => [i * 0.867 - 6.95, (j - 3) * 0.867 - 8.25];
  return { W, D, LX, BZ, RX, FZ, DOORZ: SCHOOL1912 ? S33(15.5, 9.5)[1] : -2.2, DOORW: SCHOOL1912 ? 2.2 : 1.8, S33,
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
  const P = PRACTICE161, { W, D, LX, BZ, RX, FZ } = P, H = 6, DZ = P.DOORZ, DW = P.DOORW;
  const B = new RoomBuilder(scene, physics, 'schoolpractice', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 13.5; R.follow = 0.75; R.music = 'school';
  const stone = wears('schoolpractice', 'wall', () => K.stone), cap = wears('schoolpractice', 'cap', () => MAT.stone('grey', 1.2)), capTop = wears('schoolpractice', 'cap', () => MAT.stone('grey', 0.9)), iron = MAT.iron(), rough = MAT.rubble('grey'), dark = MAT.wood('dark');
  const glass = MAT.glow('#9fe8e0', '#3fb8a8', 0.8);
  const win = (at) => ({ kind: 'window', at, w: 1.1, h: 2.1, y0: 3.3, frame: cap, sill: cap, mullion: iron, lining: stone, glass });
  shellOf(B, { W, D, H, t: 0.6, floor: wears('schoolpractice', 'floor', () => MAT.tiles('#9a958c', '#8a857c', '#3a3a3c', false, 2)), slab: rough, body: stone, dado: stone, rail: iron, cap, beam: cap,
    back: [win(-4.6), win(-0.1), win(4.6)], left: [win(-4.6), win(4.1)], east: [{ at: DZ, w: DW }], rimH: 0.5 });
  // ---- the door (S33's gap in the east wall, plan z 4.3–7.8): out to the foyer (the rim's posts mark it, low: they
  //      never hide him)
  if (SCHOOL1912) {
    // (SCHOOL-1912: out to the study hall's classroom at S33's zone (15.5, 9.5); in from it a step short of (14, 8),
    //  facing west)
    const [ex, ez] = P.S33(15.5, 9.5), [ax, az] = P.S33(14, 8);
    R.exits.push({ x: B.cx + ex, z: B.cz + ez, r: 0.8, room: 'school' });
    R.spawn = { x: B.cx + ax + 0.7, z: B.cz + az + 0.07, a: -Math.PI / 2 };
    R.entries = { school: { ...R.spawn }, schoolfoyer: { ...R.spawn } };
  } else {
    R.exits.push({ x: B.cx + RX - 0.3, z: B.cz + DZ, r: 0.9, room: 'schoolfoyer' });
    R.spawn = { x: B.cx + RX - 1.5, z: B.cz + DZ, a: -Math.PI / 2 };
    R.entries = { schoolfoyer: { ...R.spawn } };
  }
  k.at(RX - 1.0, 0.012, DZ, 0, () => rug(k, 1.4, 1.8, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 5));
  // (FIXES-1712d: a stone frame on the door's posts, its lantern, and the hall's board over it: the way out read only by
  //  the rug and two stubs)
  nearDoor(B, { side: 'east', at: DZ, w: DW, W, D, t: 0.6, jamb: cap, cap: capTop, h: 2.45, sign: canvasTex(256, 72, (x, w, h) => {
    x.fillStyle = '#2a3a4a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a050'; x.lineWidth = 3; x.strokeRect(5, 5, w - 10, h - 10);
    x.fillStyle = '#f2e2b0'; x.font = 'bold 26px serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PRACTICE HALL', w / 2, h / 2 + 1);
    x.fillStyle = '#c8a050'; for (const px of [16, w - 16]) { x.beginPath(); x.arc(px, h / 2, 4, 0, 7); x.fill(); }
  }) });
  // ---- the dais (S33's middle, two steps): one stands on its star to throw
  for (const [b, top] of [[P.outer, P.outer.h], [P.inner, P.inner.h]]) {
    const w = b.x1 - b.x0, d = b.z1 - b.z0, x = (b.x0 + b.x1) / 2, z = (b.z0 + b.z1) / 2;
    k.add(rbox(w, top - 0.05, d, 0.02), cap, x, (top - 0.05) / 2, z);
    k.add(rbox(w + 0.06, 0.07, d + 0.06, 0.025), capTop, x, top - 0.035, z);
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
    k.add(rbox(0.6, top, 0.6, 0.04), cap, tx, top / 2, tz); k.add(rbox(0.7, 0.08, 0.7, 0.03), capTop, tx, top - 0.04, tz); B.col(tx, tz, 0.34, 0.34, top, { noStand: true });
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
    // (FIXES-1712: each plate on a framed backing board on a timber stand, its strut behind: from the play camera a plate
    //  seen edge-on was a thin stick on a pole)
    k.at(tx, 0, tz, ry, () => {
      k.add(rbox(0.95, 0.12, 0.75, 0.03), cap, 0, 0.06, -0.12);
      for (const sx of [-1, 1]) {
        k.add(rbox(0.1, 1.85, 0.1, 0.015), dark, sx * 0.4, 0.12 + 0.925, -0.02);
        k.add(rbox(0.09, 1.64, 0.09, 0.015), dark, sx * 0.4, 0.91, -0.3, 0, { rx: 0.27 });
      }
      k.add(rbox(0.86, 0.08, 0.08, 0.01), dark, 0, 0.45, -0.02);
      k.add(rbox(0.9, 0.9, 0.08, 0.015), MAT.wood('honey'), 0, 1.4, 0.06);
      for (const [w, h, x, y] of [[0.98, 0.08, 0, 0.45], [0.98, 0.08, 0, -0.45], [0.08, 0.98, 0.45, 0], [0.08, 0.98, -0.45, 0]]) k.add(rbox(w, h, 0.13, 0.015), dark, x, 1.4 + y, 0.07);
      k.add(cyl(0.3, 0.3, 0.04, 20), brass, 0, 1.4, 0.12, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.2, 0.2, 0.045, 18), MAT.paint('#a8302a', 0.6), 0, 1.4, 0.125, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.08, 0.08, 0.05, 12), brass, 0, 1.4, 0.13, 0, { rx: Math.PI / 2 });
      for (let d = 0; d < 3; d++) k.add(sphere(0.035, 6, 4), MAT.iron(), -0.14 + d * 0.13, 1.34 + (d % 2) * 0.14, 0.15, 0, { sz: 0.4 });   // (the dents)
    });
    // (BANK-1812: the face's plane 0.16 m in front of the post's middle, the brass boss's front; 0.49 m to each side)
    const n = { x: Math.sin(ry), z: Math.cos(ry) };
    B.ccol(tx, tz, 0.45, 1.9, BANK1812 ? { noStand: true, mat: 'metal', mirror: { nx: n.x, nz: n.z, d: 0.16 } } : { noStand: true });
    if (BANK1812) (R.bankPlates ??= []).push({ x: B.cx + tx + n.x * 0.16, y: 1.4, z: B.cz + tz + n.z * 0.16, nx: n.x, nz: n.z });
  }
  // ---- S33's eight lamps at the dais's corners: iron stands, a glass globe each
  // (FIXES-1712d: low stands now, the globe at 1.2 m over the step, under his shoulders: at 2.45 m the white globes stood
  //  over his head and crossed him wherever he walked round the dais)
  const globe = MAT.glow('#ffe8c0', '#ffb860', 1.4);
  for (const [lx, lz] of P.lamps) {
    k.add(cyl(0.16, 0.2, 0.12, 10), iron, lx, P.outer.h + 0.06, lz);
    k.add(cyl(0.035, 0.045, 0.95, 8), iron, lx, P.outer.h + 0.58, lz);
    k.add(cyl(0.1, 0.06, 0.08, 10), iron, lx, P.outer.h + 1.07, lz);
    k.add(torus(0.12, 0.018, 5, 12), brass, lx, P.outer.h + 1.11, lz, 0, { rx: Math.PI / 2 });
    k.add(sphere(0.15, 12, 10), globe, lx, P.outer.h + 1.24, lz);
    B.ccol(lx, lz, 0.18, P.outer.h + 1.4, { noStand: true });
  }
  // ---- the far walls' stone blocks (S33's): the corners plinths with urns and palms; on the north wall the pupils'
  //      bench (plan x 3.5–6), the examiner's table on its step (plan x 7–9), the rack of the old blowguns over a chest
  //      (plan x 9.5–12); on the west wall the bench under the chalk tallies (plan z 4–6.3), the hourglass (plan z
  //      7.3–9), the rack of spare clay targets (plan z 10.3–12)
  const plinth = (x, z, w, d, h) => { k.add(rbox(w, h, d, 0.03), cap, x, h / 2, z); k.add(rbox(w + 0.08, 0.08, d + 0.08, 0.03), capTop, x, h - 0.04, z); B.col(x, z, w / 2 + 0.02, d / 2 + 0.02, h, { noStand: true }); };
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
  if (K.draught) R.p164 = K.draught(B, R, { W, D, iron, cap, wx: -4.6, top: 5.4 });   // (PLACES-164 §8: the shutter on the west back window, the pennants, the sheet)
  return B.finish();
}

// ================================================================ the cellar (S1): Twinsen's cellar under the house
// plan → ours: x = plan x − 9.15, z = plan z − 10.45. S1 is an L: a band along the north wall (plan z 0.9–7) the whole
// width, and the west part going on south (plan x 0.9–10.4) to the south wall. Far walls north and west (full); low
// rims on the south, the east and round the L's inner corner. The stairs up to the house where S1's "to S0" is (the
// west wall's south end); the training target where S1's Target is, on the west wall; the radio where S1's radio
// zone is; the old coal chute in the north wall where S1's holomap zone is (the story's boards); the gap in the old
// foundations in the west wall by S1's Holomap (the story's nook); Funfrock's statue, a dust sheet over it, by the stairs.
export const CELLAR161 = (() => {
  const W = 16.5, D = 19.1, LX = -W / 2, BZ = -D / 2, RX = W / 2, FZ = D / 2;
  const CZ = -3.45, CX = 1.25;   // (the L's inner corner: the band south to CZ; the west part east to CX)
  return { W, D, LX, BZ, RX, FZ, CZ, CX,
    // the story's places in the cellar (story/arsenal.js, story/kit2.js read R.spots161 before their own)
    spots: { cellarNook: { x: LX + 0.08, z: -1.3, a: Math.PI / 2 }, boards: { x: -0.05, z: BZ + 0.08, a: 0 }, tin: { x: 0.45, z: 8.85 } },
    stairs: { z: 6.45, w: 1.25, N: 6, run: 0.4 },
    target: { z: 3.0, y: 1.55 }, dummy: { x: -5.9, z: 3.0 } };
})();
export function buildCellar161(scene, physics, K) {
  const P = CELLAR161, { W, D, LX, BZ, RX, FZ, CZ, CX } = P, H = 2.8, t = 0.4, E = 0.01;
  const B = new RoomBuilder(scene, physics, 'cellar', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 13.5; R.follow = 0.75;
  const floor = wears('cellar', 'floor', () => MAT.tiles('#b8784a', '#a86a40', '#5a3a28', true, 6)), slab = MAT.rubble('grey'), rim = wears('cellar', 'rim', () => MAT.stone('grey', 1.4));
  const body = MAT.rubble('grey'), cap = MAT.wood('honey'), rail = MAT.wood('dark'), dark = MAT.wood('dark'), honey = MAT.wood('honey');
  // ---- the L's floor, its slab, its walls and rims (RoomBuilder.shell draws one box: an L is drawn here the same way)
  const parts = [[LX, BZ, RX, CZ], [LX, CZ, CX, FZ]];
  (R.bounds ??= []);
  for (const [x0, z0, x1, z1] of parts) {
    R.bounds.push({ x0: B.cx + x0, x1: B.cx + x1, z0: B.cz + z0, z1: B.cz + z1 });
    k.add(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), floor, (x0 + x1) / 2, -0.05, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, { seeThrough: true, bottom: -1 });
  }
  for (const [x0, z0, x1, z1] of [[LX - t, BZ - t, RX + t, CZ + t], [LX - t, CZ + t, CX + t, FZ + t]]) k.add(new THREE.BoxGeometry(x1 - x0, 0.7, z1 - z0), slab, (x0 + x1) / 2, -0.45, (z0 + z1) / 2);
  const o = { H, t, body, low: null, dado: 1.0, rail, cap, beam: dark, posts: dark, postsAt: (L) => Array.from({ length: Math.floor(L / 3.4) }, (_, i) => (i + 1) * L / (Math.floor(L / 3.4) + 1)) };
  B.W = W; B.D = D; B.H = H; B.t = t;
  // the north wall, and its window (a cellar light at the yard's ground level)
  k.at(LX - t, 0, BZ, 0, () => B.wallRun(W + 2 * t - E, o, [{ kind: 'window', at: 3.1 + W / 2 + t, w: 1.1, h: 0.75, y0: 1.65, view: { tile: 'yard' }, mullion: MAT.paint('#e8dcc0', 0.5) }], t, t - E, -1));
  // the west wall, the whole length
  k.at(LX, 0, FZ + t - E, Math.PI / 2, () => B.wallRun(D + t - E, o, [], t - E, 0, 1));
  B.col(0, BZ - t / 2, W / 2 + t, t / 2, H); B.col(LX - t / 2, 0, t / 2, D / 2 + t, H);
  // the near rims: the south one, the west part's east one, the band's south one east of the corner, the band's east one
  const rh = 0.45;
  const rimRun = (x0, z0, x1, z1, lift = 0) => {
    const w = x1 - x0, d = z1 - z0;
    k.add(new THREE.BoxGeometry(w, rh, d), rim, (x0 + x1) / 2, rh / 2, (z0 + z1) / 2);
    k.add(rbox(w + 0.1, 0.12, d + 0.1, 0.055), cap, (x0 + x1) / 2, rh + 0.04 + lift, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, w / 2, d / 2, H);
  };
  rimRun(LX - t, FZ, CX + t, FZ + t);
  rimRun(CX, CZ + t, CX + t, FZ, 0.006);
  rimRun(CX, CZ, RX + t, CZ + t);
  rimRun(RX, BZ, RX + t, CZ, 0.006);
  // the slab's edge trim along the near sides
  k.add(rbox(CX - LX + 2 * t, 0.08, 0.1, 0.03), cap, (LX + CX) / 2, -0.08, FZ + t);
  k.add(rbox(0.1, 0.08, FZ - CZ, 0.03), cap, CX + t, -0.08, (CZ + t + FZ + t) / 2);
  k.add(rbox(RX - CX, 0.08, 0.1, 0.03), cap, (CX + t + RX + t) / 2, -0.08, CZ + t);
  k.add(rbox(0.1, 0.08, CZ - BZ + 2 * t, 0.03), cap, RX + t, -0.08, (BZ - t + CZ + t) / 2);
  // ---- the stairs up to the house (S1's "to S0"): along the west wall's south end, climbing west to the wall
  const S = P.stairs;
  for (let i = 0; i < S.N; i++) {
    const hgt = 0.2 * (i + 1), x = LX + 0.4 + (S.N - 1 - i) * S.run + S.run / 2;
    k.add(rbox(S.run + 0.02, hgt, S.w, 0.015), stepMat(honey), x, hgt / 2, S.z);
    B.col(x, S.z, S.run / 2 + 0.06, S.w / 2, hgt, { stair: true });
  }
  k.add(rbox(0.42, 1.2, S.w, 0.015), stepMat(honey), LX + 0.2, 0.6, S.z);
  const sx0 = LX + 0.4 + S.N * S.run;
  // (FIXES-1712d: its open side closed by a sloped stringer board 0.3 m over the treads and a newel post at its foot, in
  //  place of the posts and the handrail at 1 m that crossed him all the way up)
  { const run = S.N * S.run, len = Math.hypot(run, 1.2), a = Math.atan2(1.2, run), g = new THREE.Group();
    const m = new THREE.Mesh(rbox(len + 0.3, 0.34, 0.07, 0.02), dark); g.add(m);
    g.position.set(sx0 - run / 2 - 0.05, 0.6 + 0.12, S.z + S.w / 2 + 0.035); g.rotation.z = -a; B.group.add(g);
    k.add(rbox(0.12, 0.62, 0.12, 0.02), dark, sx0 - 0.02, 0.31, S.z + S.w / 2 + 0.02);
    k.add(rbox(0.16, 0.05, 0.16, 0.015), honey, sx0 - 0.02, 0.645, S.z + S.w / 2 + 0.02);
    k.add(sphere(0.06, 8, 6), honey, sx0 - 0.02, 0.71, S.z + S.w / 2 + 0.02); }
  B.col(sx0 - S.N * S.run / 2, S.z + S.w / 2 + 0.02, S.N * S.run / 2, 0.05, 1.3, { noStand: true });
  // (FIXES-1712d: the stairs ended in the bare wall: at their top now the door up into the house, open, the house's lamp
  //  light in it, a timber frame and a step-stone, an iron lantern on the wall beside it)
  { const dw = 1.05, y0 = 1.2, dh = 1.42, z = S.z, x = LX + 0.012, ironM = MAT.iron();
    const lit = canvasTex(64, 96, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#6a4a2c'); g.addColorStop(0.55, '#c08a50'); g.addColorStop(1, '#f2c888'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(60,36,20,0.55)'; for (let i = 0; i < 3; i++) c.fillRect(0, h * (0.62 + i * 0.13), w, 3); });
    k.add(plane(dw, dh), MAT.map(lit, 0.9, { emissive: '#ffffff', emissiveMap: lit, emissiveIntensity: 0.75 }), x, y0 + dh / 2, z, Math.PI / 2);
    for (const s2 of [-1, 1]) k.add(rbox(0.12, dh + 0.06, 0.12, 0.02), dark, LX + 0.06, y0 + dh / 2, z + s2 * (dw / 2 + 0.06));
    k.add(rbox(0.14, 0.14, dw + 0.36, 0.02), dark, LX + 0.07, y0 + dh + 0.07, z);
    k.at(LX + 0.02, y0 + 1.25, z + dw / 2 + 0.42, Math.PI / 2, () => {
      k.add(rbox(0.1, 0.16, 0.03, 0.01), ironM, 0, 0.12, 0.015);
      k.add(cyl(0.014, 0.014, 0.26, 6), ironM, 0, 0.16, 0.14, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.09, 0.06, 0.07, 8), ironM, 0, 0.05, 0.26);
      k.add(cyl(0.075, 0.075, 0.2, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), 0, -0.09, 0.26);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; k.add(rbox(0.015, 0.22, 0.015, 0.004), ironM, Math.sin(a) * 0.08, -0.09, 0.26 + Math.cos(a) * 0.08); }
      k.add(cyl(0.085, 0.09, 0.03, 8), ironM, 0, -0.2, 0.26);
    });
    const sp = glowSprite('#ffc070', 1.2, 0.5); sp.position.set(LX + 0.3, y0 + 1.2, z + dw / 2 + 0.42); B.group.add(sp);
    const sp2 = glowSprite('#ffd090', 1.6, 0.35); sp2.position.set(LX + 0.25, y0 + 0.8, z); B.group.add(sp2);
    B.light('#ffc880', 1.8, 5, LX + 1.2, y0 + 1.6, z); }
  R.exits.push({ ...B.world(LX + 0.65, S.z), r: 0.6, room: 'house', back: true });
  R.spawn = { ...B.world(sx0 + 0.9, S.z), a: Math.PI / 2 };
  // Funfrock's statue in the south-west corner under a dust sheet (S1's FunfrockStatue by the stairs): nobody wanted it,
  // nobody threw it out; the sheet slipped off his boots
  B.put(LX + 0.9, FZ - 0.85, 0.6, (kk) => {
    kk.add(rbox(0.8, 0.3, 0.8, 0.03), wears('cellar', 'stoneG', () => MAT.stone('grey', 1.2)), 0, 0.15, 0);
    for (const sx of [-0.12, 0.12]) kk.add(rbox(0.16, 0.2, 0.28, 0.04), MAT.paint('#5a5f66', 0.4), sx, 0.4, 0.04);
    kk.add(lathe([[0.001, 0.48], [0.34, 0.5], [0.38, 0.9], [0.33, 1.3], [0.36, 1.48], [0.22, 1.62], [0.24, 1.8], [0.16, 1.95], [0.001, 2.0]], 12), MAT.cloth('#d8d0c0', '#b8b0a0'), 0, 0, 0);
    for (let i = 0; i < 6; i++) { const a = i * 1.05; kk.add(rbox(0.05, 0.5, 0.12, 0.02), MAT.cloth('#d8d0c0', '#b8b0a0'), Math.sin(a) * 0.36, 0.72, Math.cos(a) * 0.36, a); }
    return { r: 0.45, top: 2.0 };
  });
  // ---- the training corner on the west wall (S1's Target): the target hung on the wall, the straw dummy before it, the
  //      mat between (as the old cellar's: the ball or a blow sets them rocking, the ball leaves a scorch)
  const TZ = P.target.z, TY = P.target.y, DUM = P.dummy;
  const tOuter = new THREE.Group(); tOuter.position.set(LX + 0.05, TY + 0.5, TZ); tOuter.rotation.y = Math.PI / 2; B.group.add(tOuter);
  const tg = new THREE.Group(); tOuter.add(tg);
  { const tk = new PR.Kit(tg);
    for (const [r, c] of [[0.5, '#f2ead6'], [0.4, '#2a2420'], [0.3, '#f2ead6'], [0.2, '#2a2420'], [0.1, '#e03a3a']]) tk.add(r > 0.1 ? new THREE.RingGeometry(r - 0.1, r, 28) : PR.disc(r, 28), MAT.paint(c, 0.7), 0, -0.5, 0.012);
    tk.add(torus(0.51, 0.04, 6, 28), dark, 0, -0.5, 0.02);
    tk.add(cyl(0.012, 0.012, 0.12, 6), MAT.iron(), 0, 0.03, 0.02, 0, { rx: Math.PI / 2 });
    tk.flush(); }
  const marks = [0, 1, 2].map(() => { const m = new THREE.Mesh(PR.disc(0.07, 14), new THREE.MeshBasicMaterial({ color: '#2a1608', transparent: true, opacity: 0, depthWrite: false })); m.position.set(0, -0.5, 0.032); m.visible = false; tg.add(m); return m; });
  const dg = new THREE.Group(); dg.position.set(DUM.x, 0, DUM.z); B.group.add(dg);
  { const dk = new PR.Kit(dg), straw = MAT.flat('#d8b860', 0.95), sack = MAT.cloth('#c8b890', '#8a7a58');
    dk.add(cyl(0.04, 0.05, 1.0, 8), dark, 0, 0.5, 0);
    dk.add(rbox(0.6, 0.14, 0.6, 0.04), dark, 0, 0.07, 0);
    dk.add(lathe([[0.001, 0], [0.22, 0.02], [0.26, 0.3], [0.24, 0.55], [0.12, 0.62], [0.001, 0.64]], 12), sack, 0, 0.75, 0);
    dk.add(sphere(0.17, 12, 10), sack, 0, 1.55, 0);
    for (const s2 of [-1, 1]) dk.add(cyl(0.06, 0.06, 0.5, 8), straw, 0, 1.15, s2 * 0.32, 0, { rx: -s2 * 1.2 });
    dk.add(PR.disc(0.06, 12), MAT.paint('#e03a3a', 0.6), -0.17, 1.58, 0, -Math.PI / 2);
    dk.flush(); }
  B.ccol(DUM.x, DUM.z, 0.32, 1.7);
  k.add(rbox(2.6, 0.03, 2.2, 0.01), MAT.cloth('#2f6f78', '#24585f'), DUM.x - 0.4, 0.015, DUM.z);
  const rock = { t: { ax: 0, az: 0, vx: 0, vz: 0 }, d: { ax: 0, az: 0, vx: 0, vz: 0 } };
  const knock = (St, dx, dz, kk) => { const l = Math.hypot(dx, dz) || 1; St.vx += (dz / l) * kk; St.vz -= (dx / l) * kk; };
  let mi = 0;
  const tw = B.world(LX + 0.05, TZ), dw = B.world(DUM.x, DUM.z), game = () => globalThis.game;
  const hitTarget = (p) => { knock(rock.t, 0, -1, 2.2); if (p) { const m = marks[mi++ % marks.length]; m.position.x = THREE.MathUtils.clamp(-(p.z - tw.z), -0.4, 0.4); m.position.y = THREE.MathUtils.clamp(p.y - (TY + 0.5), -0.9, -0.1); m.material.opacity = 0.75; m.visible = true; } };
  const hitDummy = (from) => { knock(rock.d, dw.x - from.x, dw.z - from.z, 3.2); };
  R.ballTargets.push({ x: tw.x + 0.1, y: TY, z: tw.z, r: 0.55, material: 'wood', result: 'hit', onHit(p) { hitTarget(p); } });
  R.ballTargets.push({ x: dw.x, y: 1.2, z: dw.z, r: 0.5, material: 'wood', result: 'hit', onHit() { hitDummy(game()?.hero.pos || tw); } });
  R.meleeHit = ({ hero, inArc, hitSet }) => {
    const g = game(); let any = false;
    if (!hitSet.has(rock.d) && inArc(dw.x, dw.z, 0.35) && hero.pos.y < 0.8) { hitSet.add(rock.d); hitDummy(hero.pos); g?.impact(dw.x, 1.2, dw.z, 'wood', 'hit'); any = true; }
    if (!hitSet.has(rock.t) && inArc(tw.x + 0.1, tw.z, 0.45) && hero.pos.y < 0.8) { hitSet.add(rock.t); hitTarget(null); g?.impact(tw.x + 0.1, TY, tw.z, 'wood', 'hit'); any = true; }
    return any;
  };
  R.updaters.push((dt) => {
    for (const [St, G, stiff] of [[rock.t, tg, 60], [rock.d, dg, 40]]) {
      St.vx += (-stiff * St.ax - 3.2 * St.vx) * dt; St.vz += (-stiff * St.az - 3.2 * St.vz) * dt;
      St.ax = THREE.MathUtils.clamp(St.ax + St.vx * dt, -0.35, 0.35); St.az = THREE.MathUtils.clamp(St.az + St.vz * dt, -0.35, 0.35);
      if (Math.abs(St.ax) + Math.abs(St.az) + Math.abs(St.vx) + Math.abs(St.vz) < 1e-3) { St.ax = St.az = St.vx = St.vz = 0; }
      if (G === tg) G.rotation.x = Math.min(0, -Math.abs(St.ax)); else { G.rotation.x = St.ax; G.rotation.z = St.az; }
    }
    for (const m of marks) if (m.visible) { m.material.opacity -= dt * 0.25; if (m.material.opacity <= 0) { m.material.opacity = 0; m.visible = false; } }
  });
  // his old tunic on a peg south of the target; the Dino-Fly poster north of it (S1's dino_portrait)
  k.at(LX + 0.03, 0, 4.7, Math.PI / 2, () => {
    k.add(cyl(0.015, 0.015, 0.12, 6), dark, 0, 1.72, 0.06, 0, { rx: Math.PI / 2 });
    const tunic = MAT.cloth('#3a78c0', '#2a5a98');
    k.add(lathe([[0.001, 0], [0.22, 0], [0.2, 0.45], [0.17, 0.62], [0.06, 0.7], [0.001, 0.7]], 10), tunic, 0, 0.98, 0.12, 0, { sz: 0.45 });
    for (const s2 of [-1, 1]) k.add(cyl(0.05, 0.06, 0.34, 8), tunic, s2 * 0.2, 1.48, 0.12, 0, { rz: s2 * 0.35 });
  });
  k.at(LX + 0.02, 1.6, 1.0, Math.PI / 2, () => PR.frame(k, 0.8, 1.0, PR.painting('dinofly')));
  // ---- the west wall north of the nook: S1's radio zone, the sideboard with the radio set, the cork board over it
  //      (the old map with its route, three snapshots of the old adventures), a chair
  B.put(LX + 0.36, -5.0, Math.PI / 2, (kk) => dresser(kk, { w: 1.6, rack: false }));
  k.at(LX + 0.36, 0.92, -5.0, Math.PI / 2, () => PR.radio(k, { s: 1.1 }));
  B.put(LX + 1.3, -3.9, Math.PI / 2 + 0.5, (kk) => chair(kk, { cushion: '#2f6f78' }), {}, { noStand: true, seeThrough: true });
  k.at(LX + 0.03, 1.95, -5.0, Math.PI / 2, () => {
    k.add(rbox(1.36, 0.84, 0.04, 0.01), dark, 0, 0, 0);
    k.add(plane(1.26, 0.74), MAT.flat('#b8885a', 0.95), 0, 0, 0.032);
    k.add(plane(0.56, 0.42), MAT.map(canvasTex(224, 168, (x, W2, H2) => {
      x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#8fb8c8'; x.fillRect(6, 6, W2 - 12, H2 - 12);
      x.fillStyle = '#d8c08a'; x.beginPath(); x.ellipse(64, 70, 42, 30, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(168, 112, 30, 22, -0.4, 0, 7); x.fill();
      x.fillStyle = '#6a9a58'; x.beginPath(); x.ellipse(58, 66, 18, 12, 0.3, 0, 7); x.fill();
      x.strokeStyle = '#c0302a'; x.lineWidth = 3; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(78, 82); x.quadraticCurveTo(120, 140, 152, 108); x.stroke();
      x.setLineDash([]); x.font = 'bold 22px serif'; x.fillStyle = '#c0302a'; x.fillText('X', 160, 118);
    }), 0.85), -0.3, 0.05, 0.042, 0, { rz: -0.04 });
    [['#f6d27a', '#4a7aa8', 'tower'], ['#a8d8f0', '#e8e4dc', 'sail'], ['#2a3050', '#f2e8c0', 'moon']].forEach(([sky, fg, kind], i) => {
      k.add(plane(0.24, 0.19), MAT.map(canvasTex(96, 76, (x, W2, H2) => {
        x.fillStyle = '#f4efe2'; x.fillRect(0, 0, W2, H2); x.fillStyle = sky; x.fillRect(6, 6, W2 - 12, H2 - 12); x.fillStyle = fg;
        if (kind === 'tower') { x.fillRect(40, 22, 14, 44); x.fillStyle = '#c0302a'; x.fillRect(38, 16, 18, 8); }
        else if (kind === 'sail') { x.beginPath(); x.moveTo(30, 60); x.lineTo(70, 60); x.lineTo(50, 18); x.closePath(); x.fill(); x.fillStyle = '#6a4a2a'; x.fillRect(24, 60, 50, 6); }
        else { x.beginPath(); x.arc(48, 36, 16, 0, 7); x.fill(); x.fillStyle = sky; x.beginPath(); x.arc(56, 32, 14, 0, 7); x.fill(); }
      }), 0.85), 0.2 + (i % 2) * 0.26, 0.17 - Math.floor(i / 2) * 0.25, 0.042 + i * 0.002, 0, { rz: (i - 1) * 0.06 });
    });
    for (const [px, py] of [[-0.55, 0.24], [-0.05, 0.24], [0.2, 0.26], [0.46, 0.26], [0.2, 0.01]]) k.add(sphere(0.012, 6, 5), MAT.paint('#c0302a', 0.5), px, py, 0.05);
  });
  // ---- FIXES-1712: the gap in the old foundations (the story's nook, drawn by story/arsenal.js at P.spots.cellarNook:
  //      its dark opening, rubble and loose stones, untouched) framed as a way through the old wall: dressed stone jambs,
  //      a lintel, a worn sill stone before it, an iron lantern on a bracket beside it. It read as a black hole in the wall
  { const n = P.spots.cellarNook, st = wears('cellar', 'stone', () => MAT.stone('sand', 1.2)), st2 = wears('cellar', 'stone', () => MAT.stone('sand', 0.9)), iron = MAT.iron();
    for (const s2 of [-1, 1]) {
      const z = n.z + s2 * 0.62;
      [[0.3, 0.42], [0.22, 0.46], [0.3, 0.44], [0.24, 0.5]].reduce((y, [w, h], i) => { k.add(rbox(0.36, h - 0.02, w, 0.03), i % 2 ? st2 : st, LX + 0.18, y + h / 2, z + s2 * (w - 0.26) / 2); return y + h; }, 0);
      B.col(LX + 0.18, z, 0.18, 0.15, 1.9, { noStand: true });
    }
    k.add(rbox(0.42, 0.32, 1.62, 0.04), st, LX + 0.2, 1.98, n.z);
    k.add(rbox(0.46, 0.05, 1.7, 0.015), st2, LX + 0.21, 2.16, n.z);
    k.add(rbox(0.5, 0.035, 1.0, 0.012), st2, LX + 0.47, 0.012, n.z);
    k.at(LX + 0.02, 1.62, n.z - 1.05, Math.PI / 2, () => {
      k.add(rbox(0.1, 0.16, 0.03, 0.01), iron, 0, 0.12, 0.015);
      k.add(cyl(0.014, 0.014, 0.26, 6), iron, 0, 0.16, 0.14, 0, { rx: Math.PI / 2 });
      k.add(cyl(0.02, 0.02, 0.08, 6), iron, 0, 0.11, 0.26);
      k.add(cyl(0.09, 0.06, 0.07, 8), iron, 0, 0.05, 0.26);
      k.add(cyl(0.075, 0.075, 0.2, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), 0, -0.09, 0.26);
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.4; k.add(rbox(0.015, 0.22, 0.015, 0.004), iron, Math.sin(a) * 0.08, -0.09, 0.26 + Math.cos(a) * 0.08); }
      k.add(cyl(0.085, 0.09, 0.03, 8), iron, 0, -0.2, 0.26);
    });
    const s = glowSprite('#ffc070', 1.1, 0.5); s.position.set(LX + 0.3, 1.55, n.z - 1.05); B.group.add(s);
    B.light('#ffc880', 1.6, 4.5, LX + 0.9, 1.7, n.z - 0.6); }
  // ---- the north-west corner (S1's boxes): crates stacked, a candle on them
  B.put(LX + 0.55, BZ + 0.55, 0.15, (kk) => PR.crate(kk, 0.75));
  B.put(LX + 1.5, BZ + 0.5, -0.1, (kk) => PR.crate(kk, 0.6));
  B.put(LX + 0.5, BZ + 1.5, 0.3, (kk) => PR.crate(kk, 0.55));
  k.at(LX + 0.6, 0.75, BZ + 0.55, 0.4, () => PR.crate(k, 0.45));
  candle(k, LX + 1.45, 0.6, BZ + 0.45);
  // ---- the north wall, west to east: S1's prophecy (a framed print of the old prophecy over a chest), the bookcases
  //      with his two cups, the boarded coal chute (the story's), the coal scuttle, the window, Zoé's preserves, the
  //      wash tub, the house's water works in the north-east corner
  k.at(-4.8, 1.6, BZ + 0.02, 0, () => frame(k, 1.0, 0.75, pic(1.0, 0.75, (x, w, h) => {
    x.fillStyle = '#e8d8a8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a5a2a'; x.lineWidth = 3; x.strokeRect(6, 6, w - 12, h - 12);
    x.fillStyle = '#3a78c0'; x.beginPath(); x.arc(w * 0.3, h * 0.55, h * 0.18, 0, 7); x.fill();
    x.fillStyle = '#c8a050'; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; x.beginPath(); x.arc(w * 0.68 + Math.cos(a) * h * 0.2, h * 0.52 + Math.sin(a) * h * 0.2, 4, 0, 7); x.fill(); }
    x.fillStyle = '#6a4a2a'; for (let r = 0; r < 4; r++) x.fillRect(w * 0.12, h * 0.14 + r * 5, w * 0.76 - (r % 2) * 20, 2);
  }), { mat: dark }));
  B.put(-4.8, BZ + 0.32, 0, (kk) => chest(kk, { w: 1.0, d: 0.5, h: 0.45, pal: 'honey' }));
  for (const [x, sd] of [[-3.05, 4], [-1.9, 8]]) B.put(x, BZ + 0.22, 0, (kk) => bookcase(kk, { w: 1.1, h: 1.9, pal: 'honey', seed: sd }));
  for (const [x, h] of [[-3.05, 0.26], [-1.9, 0.2]]) k.at(x, 1.92, BZ + 0.3, 0, () => {
    k.add(lathe([[0.001, 0], [0.07, 0], [0.07, 0.025], [0.022, 0.04], [0.018, h * 0.45], [0.075, h * 0.62], [0.085, h], [0.07, h], [0.001, h * 0.66]], 14), MAT.brass(), 0, 0, 0);
    for (const s2 of [-1, 1]) k.add(torus(0.035, 0.008, 5, 10), MAT.brass(), s2 * 0.085, h * 0.78, 0, 0, { rz: Math.PI / 2 });
  });
  B.put(1.25, BZ + 0.35, 0.2, (kk) => { kk.add(lathe([[0.001, 0], [0.2, 0], [0.24, 0.35], [0.18, 0.42], [0.001, 0.42]], 10), MAT.iron(), 0, 0, 0); for (let i = 0; i < 6; i++) kk.add(new THREE.DodecahedronGeometry(0.07), MAT.flat('#1c1c1e', 0.9), Math.sin(i * 2.4) * 0.1, 0.42 + (i % 2) * 0.04, Math.cos(i * 2.4) * 0.1); return { r: 0.26, top: 0.5 }; });
  B.put(4.4, BZ + 0.24, 0, (kk) => goodsShelf(kk, { w: 1.5, h: 1.9, d: 0.38, rows: 4, pal: 'honey', seed: 7 }));
  B.put(5.9, BZ + 0.5, 0, (kk) => { kk.add(cyl(0.42, 0.36, 0.5, 16), MAT.paint('#8a9aa0', 0.4), 0, 0.25, 0); kk.add(torus(0.42, 0.025, 5, 20), MAT.iron(), 0, 0.5, 0, 0, { rx: Math.PI / 2 }); kk.add(rbox(0.36, 0.5, 0.04, 0.01), honey, 0.1, 0.6, -0.25, 0, { rx: -0.25 }); return { r: 0.44, top: 0.55 }; });
  { const cu = MAT.copper(), tx = RX - 0.6, tz = BZ + 0.6;   // (the water comes down from the house past the meter and the stopcock to the tank)
    k.add(cyl(0.035, 0.035, H - 0.3, 8), cu, RX - 1.3, 0.3 + (H - 0.3) / 2, BZ + 0.12);
    k.add(cyl(0.035, 0.035, 0.6, 8), cu, RX - 1.0, 0.85, BZ + 0.12, 0, { rz: Math.PI / 2 });
    k.at(RX - 1.3, 1.35, BZ + 0.06, 0, () => { k.add(rbox(0.26, 0.26, 0.1, 0.02), MAT.iron(), 0.0, 0, 0.05); k.add(PR.disc(0.095, 20), MAT.flat('#f2ead6', 0.6), 0, 0, 0.112); k.add(rbox(0.012, 0.08, 0.004, 0), MAT.flat('#1a1a1a'), 0.01, 0.025, 0.116, 0, { rz: -0.6 }); });
    k.add(cyl(0.07, 0.07, 0.12, 10), MAT.brass(), RX - 1.3, 1.0, BZ + 0.12);
    k.add(torus(0.11, 0.018, 6, 16), MAT.paint('#c0302a', 0.45), RX - 1.3, 1.0, BZ + 0.24, 0, { rx: 0 });
    k.add(cyl(0.36, 0.36, 1.3, 18), MAT.paint('#9aa8a0', 0.5), tx, 0.67, tz);
    k.add(sphere(0.36, 18, 8), MAT.paint('#9aa8a0', 0.5), tx, 1.32, tz);
    for (const y of [0.25, 1.05]) k.add(torus(0.365, 0.025, 5, 22), cu, tx, y, tz, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.08, 0.08, 0.03, 10), MAT.brass(), tx - 0.2, 0.9, tz + 0.29, 0, { rx: Math.PI / 2 });
    B.ccol(tx, tz, 0.4, 1.6); }
  // ---- the band's east part: his sitting corner (two armchairs, a low table, the floor lamp, a rug), a bench by the rim
  k.at(4.0, 0.012, -6.2, 0, () => rug(k, 3.2, 2.4, ['#2f6f78', '#e8dcc0', '#c8a050', '#1f4a50', '#f2ead6'], 4));
  B.put(3.0, -6.4, 0.9, (kk) => armchair(kk, {}));
  B.put(5.0, -6.6, -0.9, (kk) => armchair(kk, { fabric: '#c8452f' }));
  B.put(4.0, -5.6, 0, (kk) => { kk.add(rbox(0.9, 0.05, 0.55, 0.02), dark, 0, 0.42, 0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(rbox(0.05, 0.4, 0.05, 0.01), dark, sx * 0.38, 0.2, sz * 0.22); return { hw: 0.46, hd: 0.28, top: 0.45 }; });
  k.add(cyl(0.05, 0.04, 0.1, 10), MAT.paint('#f2ead6', 0.4), 3.8, 0.5, -5.55); bookStack(k, 4.2, 0.445, -5.6, 3, 0.3);
  B.put(6.4, -7.8, 0, (kk) => floorLamp(kk, {}));
  B.put(5.3, CZ - 0.45, 0, (kk) => bench(kk, { w: 1.6 }));
  // ---- the west part's middle (S1's blocks there): the barrel and the crates (givers, as in the old cellar), a low
  //      ledge of jars by the corner's rim, his bench along the rim, the darts board on its stand to the south (S1's Darts)
  B.put(-0.15, -0.15, 0, (kk) => PR.barrel(kk, { r: 0.34, h: 0.9, pal: 'honey' }));
  B.giver('barrel', -0.15, -0.15, ['money', 'life', 'magic'], 3, { r: 1.1, top: 1.0 });
  for (const [x, z, sz] of [[-0.4, 3.5, 0.6], [0.2, 4.15, 0.5]]) B.put(x, z, 0.2, (kk) => PR.crate(kk, sz));
  B.giver('crates', -0.15, 3.75, ['life', 'magic'], 2, { r: 1.2, top: 0.7 });
  k.add(rbox(0.6, 0.5, 1.6, 0.03), wears('cellar', 'stoneG', () => MAT.stone('grey', 1.2)), CX - 0.32, 0.25, 1.6); B.col(CX - 0.32, 1.6, 0.3, 0.8, 0.5, { noStand: true });
  for (let i = 0; i < 5; i++) jar(k, CX - 0.32, 0.5, 1.0 + i * 0.3, i % 2 ? 'jar' : 'urn', ['#c8a050', '#3f8a9a', '#b8623a', '#6a8a5a', '#c8a050'][i], 0.55);
  B.put(CX - 0.35, 6.4, -Math.PI / 2, (kk) => bench(kk, { w: 1.4 }));
  B.put(-1.7, FZ - 0.5, 0, (kk) => {
    for (const s2 of [-1, 1]) kk.add(rbox(0.06, 1.7, 0.06, 0.01), dark, s2 * 0.3, 0.85, 0.12, 0, { rx: -0.12 });
    kk.add(rbox(0.06, 1.6, 0.06, 0.01), dark, 0, 0.8, -0.25, 0, { rx: 0.25 });
    kk.add(cyl(0.3, 0.3, 0.05, 24), MAT.paint('#2a2420', 0.7), 0, 1.45, 0.2, 0, { rx: Math.PI / 2 });
    for (const [r, c] of [[0.25, '#f2ead6'], [0.16, '#2f6f78'], [0.06, '#e03a3a']]) kk.add(cyl(r, r, 0.052 + (0.3 - r) * 0.01, 20), MAT.paint(c, 0.7), 0, 1.45, 0.2, 0, { rx: Math.PI / 2 });
    return { hw: 0.36, hd: 0.3, top: 1.75 };
  });
  // (FIXES-1712d: the chalk throwing line, a thin white stick on the floor from the play camera, is gone; by the
  //  training corner a rack of his wooden practice swords, the old cellar's)
  B.put(-3.7, 1.9, -0.3, (kk) => {
    const w = MAT.wood('pale');
    kk.add(rbox(1.0, 0.08, 0.36, 0.02), dark, 0, 0.04, 0);
    for (const sx of [-1, 1]) kk.add(rbox(0.08, 1.1, 0.08, 0.01), dark, sx * 0.44, 0.55, -0.1);
    kk.add(rbox(0.98, 0.08, 0.08, 0.01), dark, 0, 1.06, -0.1);
    for (let i = 0; i < 3; i++) {
      const x = -0.25 + i * 0.25;
      kk.add(rbox(0.1, 0.74, 0.03, 0.012), w, x, 0.5, -0.02, 0, { rx: -0.06 });            // (the blade, pale wood)
      kk.add(rbox(0.07, 0.06, 0.03, 0.012), w, x, 0.12, -0.01, Math.PI / 4);                // (its blunt tip)
      kk.add(rbox(0.26, 0.05, 0.07, 0.015), MAT.wood('red'), x, 0.9, -0.05);                // (the guard)
      kk.add(cyl(0.028, 0.03, 0.18, 8), MAT.cloth('#2f6f78', '#1f4a50'), x, 1.02, -0.06);   // (the grip, wrapped)
      kk.add(sphere(0.04, 8, 6), MAT.brass(), x, 1.13, -0.06);                              // (the pommel)
    }
    return { hw: 0.5, hd: 0.2, top: 1.15 };
  });
  // the lounge of the west part (S1's lamp zone at the corner): two old armchairs, the floor lamp
  B.put(-2.6, -2.3, 0.5, (kk) => armchair(kk, {}));
  B.put(-1.0, -1.6, -0.4, (kk) => armchair(kk, { fabric: '#c8a050' }));
  B.put(-1.9, -3.1, 0, (kk) => floorLamp(kk, {}));
  // ---- Arthur's outgrown things, stored where the stairs come down (twelve years on): his rocking horse, his cradle
  B.put(-4.5, 8.4, 0.5, (kk) => {
    // (FIXES-1712: the rockers as two curved boards, 7 cm thick and 11 cm deep, joined by two stretchers: they were
    //  2.5 cm rods that vanished from the play camera)
    for (const s2 of [-1, 1]) for (let i = 0; i < 9; i++) { const t = -0.62 + (i + 0.5) * (1.24 / 9); kk.add(rbox(0.07, 0.11, 0.9 * 1.24 / 9 + 0.03, 0.02), honey, s2 * 0.17, 0.96 - 0.9 * Math.cos(t), 0.9 * Math.sin(t), 0, { rx: -t }); }
    for (const z of [-0.42, 0.42]) kk.add(rbox(0.4, 0.06, 0.07, 0.015), honey, 0, 0.17, z);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(rbox(0.07, 0.42, 0.07, 0.015), honey, sx * 0.16, 0.3, sz * 0.3, 0, { rx: sz * 0.25 });
    kk.add(rbox(0.26, 0.24, 0.75, 0.08), MAT.paint('#f2ead6', 0.6), 0, 0.56, 0);
    kk.add(rbox(0.2, 0.42, 0.18, 0.06), MAT.paint('#f2ead6', 0.6), 0, 0.82, -0.36, 0, { rx: 0.35 });
    kk.add(rbox(0.18, 0.16, 0.3, 0.05), MAT.paint('#f2ead6', 0.6), 0, 1.0, -0.52);
    kk.add(rbox(0.06, 0.3, 0.3, 0.02), MAT.paint('#c8452f', 0.7), 0, 0.92, -0.32, 0, { rx: 0.35 });
    kk.add(rbox(0.3, 0.04, 0.3, 0.02), MAT.paint('#2f6f78', 0.6), 0, 0.69, 0.05);
    return { hw: 0.22, hd: 0.5, top: 1.1 };
  });
  B.put(-3.1, 8.75, -0.2, (kk) => {
    for (const s2 of [-1, 1]) kk.add(new THREE.TorusGeometry(0.6, 0.03, 5, 14, 1.2), honey, 0, 0.62, s2 * 0.3, 0, { rz: -Math.PI / 2 - 0.6 });
    kk.add(rbox(0.95, 0.38, 0.55, 0.03), honey, 0, 0.36, 0);
    kk.add(rbox(0.85, 0.05, 0.45, 0.01), MAT.cloth('#e8dcc0', '#c8b890'), 0, 0.56, 0);
    kk.add(rbox(0.06, 0.55, 0.55, 0.02), honey, -0.48, 0.45, 0);
    kk.add(rbox(0.5, 0.06, 0.4, 0.02), MAT.cloth('#3a78c0', '#2a5a98'), 0.12, 0.58, 0, 0, { rz: 0.06 });
    return { hw: 0.5, hd: 0.3, top: 0.73 };
  });
  // ---- the lights
  B.light('#ffd8a0', 5, 12, -4.5, 2.2, -6.4); B.light('#ffd8a0', 4.5, 11, 3.6, 2.2, -6.6); B.light('#ffcf90', 4.5, 11, -3.6, 2.1, 1.5); B.light('#ffcf90', 4, 10, -3.6, 2.1, 6.6);
  R.spots161 = P.spots;
  return B.finish();
}

// ================================================================ the wizard's tent (S21): Bersimon's
// plan → ours: x = plan x − 8.3, z = plan z − 7.9. S21 is a stone hall (plan x 0.9–15.7, z 0.9–14.9 to the walls'
// outsides) with its way in down a long passage on the south (plan z 14.9–23.5). Far walls north and west (full); the
// passage's sides low (they never hide Twinsen); rims on the south and the east. Inside, as S21: the hearth and its
// pot in the north-west, Bersimon by it, the diploma and the gate on the west wall, the long table in the middle-west,
// the raised weather table east of it, the way to the sewers in the north (our trapdoor), a cabinet in the south-west.
// wizards.js's own pieces handed over (`K`: its star plaque)
export const WTENT161 = (() => {
  const HX = 7.4, HZ = 7.0, CX0 = 1.5, CX1 = 4.7, CZ1 = 15.6;   // (the hall's half sizes; the passage x CX0…CX1, to z CZ1; FIXES-1712d: 0.6 m wider, it was 2.6)
  return { HX, HZ, CX0, CX1, CZ1, W: 2 * HX, D: CZ1 + HZ,
    trap: { x: 0.45, z: -5.6, s: 0.95 }, bersimon: { x: -2.1, z: -4.3, a: 0.6 },
    dais: { x0: -1.3, x1: 4.7, z0: -3.5, z1: 0.3, h: 0.3 }, hearth: { x: -5.6, z: -5.9 } };
})();
export function buildTent161(scene, physics, K) {
  const P = WTENT161, { HX, HZ, CX0, CX1, CZ1 } = P, H = 4.6, t = 0.55, E = 0.01;
  const B = new RoomBuilder(scene, physics, 'wtent', K.at.x, K.at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.75; R.music = 'school';
  const stone = MAT.stone('grey', 2), rough = MAT.rubble('grey'), floor = MAT.planks('honey'), iron = MAT.iron(), brass = MAT.brass(), dark = MAT.wood('dark');
  // ---- the hall and its passage: floors, slab, the two far walls, the low passage walls, the rims
  const parts = [[-HX, -HZ, HX, HZ], [CX0, HZ, CX1, CZ1]];
  (R.bounds ??= []);
  for (const [x0, z0, x1, z1] of parts) {
    R.bounds.push({ x0: B.cx + x0, x1: B.cx + x1, z0: B.cz + z0, z1: B.cz + z1 });
    k.add(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), floor, (x0 + x1) / 2, -0.05, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, { seeThrough: true, bottom: -1 });
  }
  for (const [x0, z0, x1, z1] of [[-HX - t, -HZ - t, HX + t, HZ + t], [CX0 - 0.4, HZ + t, CX1 + 0.4, CZ1 + 0.4]]) k.add(new THREE.BoxGeometry(x1 - x0, 0.7, z1 - z0), rough, (x0 + x1) / 2, -0.45, (z0 + z1) / 2);
  const o = { H, t, body: stone, low: rough, dado: 1.0, rail: brass, cap: iron, beam: iron };
  B.W = 2 * HX; B.D = 2 * HZ; B.H = H; B.t = t;
  k.at(-HX - t, 0, -HZ, 0, () => B.wallRun(2 * HX + 2 * t - E, o, [], t, t - E, -1));
  k.at(-HX, 0, HZ + t - E, Math.PI / 2, () => B.wallRun(2 * HZ + t - E, o, [], t - E, 0, 1));
  B.col(0, -HZ - t / 2, HX + t, t / 2, H); B.col(-HX - t / 2, 0, t / 2, HZ + t, H);
  const rh = 0.5;
  const low = (x0, z0, x1, z1, h, lift = 0) => {
    const w = x1 - x0, d = z1 - z0;
    k.add(new THREE.BoxGeometry(w, h, d), rough, (x0 + x1) / 2, h / 2, (z0 + z1) / 2);
    k.add(rbox(w + 0.1, 0.12, d + 0.1, 0.055), MAT.stone('grey', 1.2), (x0 + x1) / 2, h + 0.04 + lift, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, w / 2, d / 2, H);
  };
  low(-HX - t, HZ, CX0 - 0.4, HZ + t, rh);            // the hall's south rim, west of the passage
  low(CX1 + 0.4, HZ, HX + t, HZ + t, rh);             // … east of it
  low(HX, -HZ, HX + t, HZ, rh, 0.006);                // the hall's east rim
  // (FIXES-1712d: the passage's west side, away from the camera, a low wall as before; its east side, between the camera
  //  and him, down to 0.5 m as the hall's rims: the two 1.1 m walls made it a trough that hid his legs)
  low(CX0 - 0.4, HZ, CX0, CZ1, 1.1, 0.006);           // the passage's sides: low walls, capped
  low(CX1, HZ, CX1 + 0.4, CZ1, rh, 0.006);
  const DW = 1.6, DX = (CX0 + CX1) / 2;
  low(CX0 - 0.4, CZ1, DX - DW / 2, CZ1 + 0.4, rh);    // the passage's end, the door between
  low(DX + DW / 2, CZ1, CX1 + 0.4, CZ1 + 0.4, rh);
  for (const s2 of [-1, 1]) { k.add(rbox(0.3, 0.95, 0.5, 0.04), rough, DX + s2 * (DW / 2 + 0.15), 0.475, CZ1 + 0.2); k.add(rbox(0.38, 0.08, 0.58, 0.03), brass, DX + s2 * (DW / 2 + 0.15), 0.99, CZ1 + 0.2); }
  k.add(rbox(DW, 0.04, 0.4, 0.01), MAT.stone('grey', 1.2), DX, 0.02, CZ1 + 0.2);
  // (FIXES-1712d: the way in as the wizard's: an arch of stone on the door's posts, the star in its keystone, a lantern
  //  hung on each side of it)
  { const AH = 2.3, R0 = DW / 2 + 0.15;
    for (const s2 of [-1, 1]) k.add(rbox(0.24, AH - 1.03, 0.36, 0.03), stone, DX + s2 * R0, 1.03 + (AH - 1.03) / 2, CZ1 + 0.2);
    k.add(new THREE.TorusGeometry(R0, 0.15, 6, 18, Math.PI), stone, DX, AH, CZ1 + 0.2);
    k.add(rbox(0.3, 0.34, 0.4, 0.03), MAT.stone('grey', 1.2), DX, AH + R0 - 0.02, CZ1 + 0.2);
    k.add(plane(0.3, 0.3), MAT.map(K.starPlaque(), 0.6, { transparent: true, emissive: '#c89040', emissiveIntensity: 0.4 }), DX, AH + R0 - 0.02, CZ1 + 0.405);
    for (const s2 of [-1, 1]) {
      k.at(DX + s2 * (R0 + 0.13), 1.95, CZ1 + 0.2, 0, () => {
        k.add(cyl(0.014, 0.014, 0.26, 6), iron, s2 * 0.13, 0.16, 0, 0, { rz: Math.PI / 2 });
        k.add(cyl(0.09, 0.06, 0.07, 8), iron, s2 * 0.24, 0.05, 0);
        k.add(cyl(0.075, 0.075, 0.2, 8), MAT.glow('#ffe2a8', '#ffa040', 1.6), s2 * 0.24, -0.09, 0);
        k.add(cyl(0.085, 0.09, 0.03, 8), iron, s2 * 0.24, -0.2, 0);
      });
      const sp = glowSprite('#ffc070', 1.2, 0.45); sp.position.set(DX + s2 * (R0 + 0.37), 1.86, CZ1 + 0.25); B.group.add(sp);
    }
    B.light('#ffc880', 2.2, 6, DX, 2.0, CZ1 - 0.8); }
  if (DOORSCIT2412) nearGap(B, DX, CZ1 + 0.4, 0, DW);   // (DOORS-2412: the lane's ground past the arch, the day on the boards)
  R.exits.push({ x: B.cx + DX, z: B.cz + CZ1 - 0.35, r: 0.85, to: 'wtent-out' });
  R.spawn = { x: B.cx + DX, z: B.cz + CZ1 - 1.6, a: Math.PI };
  // the passage: a runner, lamps on its far (west) wall
  k.at(DX, 0.012, (HZ + CZ1) / 2 + 0.3, 0, () => rug(k, 1.7, CZ1 - HZ - 1.4, ['#7a2a2a', '#c8a050', '#2a3a6a', '#e8d8b0', '#3a1a14'], 13));
  const plq = MAT.map(K.starPlaque(), 0.6, { transparent: true });
  for (const z of [HZ + 2.2, HZ + 5.2, HZ + 8.0]) {
    const x = CX0 - 0.2;
    k.add(cyl(0.08, 0.1, 0.1, 8), iron, x, 1.2, z); k.add(cyl(0.03, 0.03, 0.4, 6), iron, x, 1.45, z);
    k.add(sphere(0.11, 10, 8), MAT.glow('#ffd890', '#ffb050', 1.4), x, 1.72, z);
  }
  // ---- the hearth in the north-west (S21's pot): a stone platform, the great teal cauldron over its fire, a sparkle
  const Hh = P.hearth;
  k.add(rbox(2.6, 0.5, 2.0, 0.05), rough, Hh.x, 0.25, Hh.z); B.col(Hh.x, Hh.z, 1.3, 1.0, 0.5, { stair: true });
  k.add(rbox(2.8, 0.1, 2.2, 0.04), iron, Hh.x, 0.52, Hh.z);
  k.add(rbox(2.4, 1.2, 0.5, 0.05), stone, Hh.x, 0.6, -HZ + 0.25); B.col(Hh.x, -HZ + 0.25, 1.2, 0.25, 1.2, { block: true });
  k.add(rbox(1.0, 0.25, 0.7, 0.03), rough, Hh.x + 1.7, 0.125, Hh.z + 0.6); B.col(Hh.x + 1.7, Hh.z + 0.6, 0.5, 0.35, 0.25, { stair: true });   // (its step)
  const caul = lathe([[0.001, 0], [0.42, 0.04], [0.68, 0.3], [0.74, 0.62], [0.66, 0.9], [0.7, 0.96], [0.6, 0.98]], 16);
  k.add(caul, MAT.flat('#2a6a72', 0.5, { metalness: 0.3 }), Hh.x, 0.62, Hh.z + 0.1);
  k.add(new THREE.CircleGeometry(0.6, 18).rotateX(-Math.PI / 2), MAT.glow('#7ff0e0', '#30c0b0', 1.4), Hh.x, 1.56, Hh.z + 0.1);
  for (let i = 0; i < 3; i++) k.add(cyl(0.06, 0.06, 0.9, 6), dark, Hh.x + (i - 1) * 0.35, 0.56, Hh.z + 0.1 + (i % 2 ? 0.2 : -0.2), 0, { rz: Math.PI / 2 });
  const fire = B.light('#ff9a4a', 3, 4, Hh.x, 0.8, Hh.z + 0.1);
  const sparkle = glowSprite('#bff8ff', 0.9, 0.6); B.group.add(sparkle); sparkle.position.set(Hh.x, 1.9, Hh.z + 0.1);
  B.ccol(Hh.x, Hh.z + 0.1, 0.75, 1.6, { noStand: true });
  R.updaters.push((dt, tt) => { sparkle.material.opacity = 0.4 + Math.sin(tt * 3) * 0.2; sparkle.position.y = 1.85 + Math.sin(tt * 1.7) * 0.12; if (fire) fire.intensity = 2.6 + Math.sin(tt * 9) * 0.4 + Math.sin(tt * 13) * 0.3; });
  // a rack of ladles and herbs drying over it on the wall; logs stacked by it
  k.add(rbox(2.0, 0.08, 0.1, 0.02), dark, Hh.x, 2.35, -HZ + 0.06);
  for (let i = 0; i < 6; i++) { const x = Hh.x - 0.85 + i * 0.34; k.add(cyl(0.008, 0.008, 0.3, 4), MAT.cloth('#c8b890', '#8a7a58'), x, 2.17, -HZ + 0.1); k.add(new THREE.ConeGeometry(0.07, 0.28, 6), MAT.flat(['#6a8a4a', '#8a7a3a', '#5a7a5a'][i % 3], 0.9), x, 1.92, -HZ + 0.1, 0, { rx: Math.PI }); }
  B.put(-HX + 0.45, Hh.z + 1.6, 0, (kk) => { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) kk.add(cyl(0.09, 0.09, 0.7, 8), MAT.wood('honey'), 0, 0.09 + r * 0.16, -0.27 + i * 0.18 + r * 0.09, 0, { rz: Math.PI / 2 }); return { hw: 0.36, hd: 0.4, top: 0.5 }; });
  // ---- the west wall: Bersimon's diploma (S21's bersimon_diplo), the gate (S21's Gate): his weather instruments on lit
  //      shelves in a niche behind iron bars; a star plaque
  k.at(-HX + 0.02, 2.0, -1.8, Math.PI / 2, () => frame(k, 1.0, 0.75, pic(1.0, 0.75, (x, w, h) => {
    x.fillStyle = '#efe2c0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#a8802a'; x.lineWidth = 4; x.strokeRect(8, 8, w - 16, h - 16);
    x.fillStyle = '#6a4a2a'; x.font = 'bold 18px serif'; x.textAlign = 'center'; x.fillText('WEATHER', w / 2, h * 0.32); x.font = '12px serif'; x.fillText('MAGISTER', w / 2, h * 0.46);
    for (let r = 0; r < 3; r++) x.fillRect(w * 0.22, h * 0.56 + r * 8, w * 0.56, 2);
    x.fillStyle = '#b03030'; x.beginPath(); x.arc(w * 0.78, h * 0.8, 12, 0, 7); x.fill();
  }), { mat: brass }));
  { const gz = 0.4, gw = 2.0, gh = 2.3;
    k.add(rbox(0.5, gh, gw, 0.03), MAT.paint('#2a2830', 0.9), -HX + 0.2, gh / 2, gz);          // (the niche's back, dark stone)
    for (const y of [0.55, 1.25, 1.9]) k.add(rbox(0.36, 0.05, gw - 0.2, 0.01), MAT.wood('honey'), -HX + 0.3, y, gz);
    const glowShelf = MAT.glow('#ffe2a8', '#ffb050', 0.5);
    k.add(rbox(0.02, gh - 0.3, gw - 0.3, 0.005), glowShelf, -HX + 0.46, gh / 2, gz);
    // the instruments: a brass barometer, a glass with a storm in it, a wind gauge's cups, a rain jar, a thermometer
    k.add(cyl(0.12, 0.12, 0.04, 16), brass, -HX + 0.3, 0.75, gz - 0.55, 0, { rz: Math.PI / 2 });
    k.add(sphere(0.12, 12, 10), MAT.flat('#a8c8e8', 0.2, { transparent: true, opacity: 0.6 }), -HX + 0.3, 0.7, gz + 0.1); k.add(sphere(0.06, 8, 6), MAT.flat('#4a5a6a', 0.9), -HX + 0.3, 0.7, gz + 0.1);
    for (let i = 0; i < 3; i++) { const a = i * 2.09; k.add(sphere(0.04, 8, 6), brass, -HX + 0.3 + Math.sin(a) * 0.12, 1.45, gz + 0.5 + Math.cos(a) * 0.12); } k.add(cyl(0.01, 0.01, 0.2, 4), brass, -HX + 0.3, 1.37, gz + 0.5);
    jar(k, -HX + 0.3, 1.28, gz - 0.4, 'jar', '#8ab8c8', 0.8); k.add(cyl(0.015, 0.015, 0.45, 6), MAT.flat('#e8eef2', 0.3), -HX + 0.3, 2.15, gz - 0.2); k.add(sphere(0.03, 6, 5), MAT.paint('#c0302a', 0.4), -HX + 0.3, 1.94, gz - 0.2);
    jar(k, -HX + 0.3, 1.93, gz + 0.45, 'bottle', '#3a7a8a', 0.9);
    for (let i = 0; i < 8; i++) k.add(cyl(0.02, 0.02, gh, 6), iron, -HX + 0.5, gh / 2, gz - gw / 2 + 0.12 + i * (gw - 0.24) / 7);
    for (const y of [0.15, gh - 0.1]) k.add(rbox(0.06, 0.08, gw, 0.01), iron, -HX + 0.5, y, gz);
    k.add(rbox(0.12, 0.3, gw + 0.3, 0.03), stone, -HX + 0.08, gh + 0.15, gz);
    B.col(-HX + 0.27, gz, 0.27, gw / 2, gh); }
  k.add(plane(1.0, 1.0), plq, -HX + 0.03, 2.4, 3.6, Math.PI / 2);
  // ---- the north wall: the star plaques, the shelf of bottles (the giver), a scroll; the trapdoor before it (S21's
  //      gap to the sewers) under its rug
  k.add(plane(1.1, 1.1), plq, -2.2, 2.4, -HZ + 0.03);
  k.add(plane(1.1, 1.1), plq, 6.0, 2.4, -HZ + 0.03);
  k.add(rbox(2.4, 0.06, 0.3, 0.02), dark, 3.6, 1.9, -HZ + 0.18);
  k.add(rbox(2.4, 0.06, 0.3, 0.02), dark, 3.6, 1.2, -HZ + 0.18);
  for (let i = 0; i < 6; i++) { jar(k, 2.6 + i * 0.4, 1.93, -HZ + 0.18, i % 2 ? 'bottle' : 'jar', ['#3a7a8a', '#c8a050', '#7a4a8a', '#2a5a6a', '#8a5a3a', '#4a8a5a'][i], 0.8); jar(k, 2.7 + i * 0.38, 1.23, -HZ + 0.18, i % 2 ? 'jar' : 'bottle', ['#8a5a3a', '#3a7a8a', '#c8a050', '#7a4a8a', '#2a5a6a', '#c8a050'][i], 0.75); }
  k.add(plane(0.8, 1.0), MAT.paper('#efe2c0', '#6a4a2a', 'star'), 3.6, 3.0, -HZ + 0.03);
  B.giver('wt_shelf', 3.6, -HZ + 0.9, ['magic', 'magic', 'money'], 1, { r: 1.1 });
  const TD = P.trap;
  const rugG = new THREE.Group(); rugG.position.set(TD.x, 0.01, TD.z); rugG.rotation.y = 0.15; B.group.add(rugG);
  { const rk = new PR.Kit(rugG); rug(rk, 2.0, 1.3, ['#c89a4a', '#3a2a1a', '#d8a040', '#f0d890', '#2a1a0a'], 7); rk.flush(); }
  const rolled = new THREE.Mesh(cyl(0.11, 0.11, 1.3, 10), MAT.paint('#b08840', 0.9)); rolled.rotation.x = Math.PI / 2; rolled.position.set(TD.x + 0.85, 0.11, TD.z); rolled.visible = false; B.group.add(rolled);
  const hole = HOLES ? opening(B.group, { pts: rect(TD.s - 0.06, TD.s - 0.06), depth: 3, wall: 'stone', rim: { mat: MAT.wood('dark'), w: 0.09, h: 0.06, r: 0.01 }, ladder: { hooks: false, up: 0.28, color: '#a88a5c' }, name: 'tent' }).g : new THREE.Mesh(plane(TD.s, TD.s), MAT.flat('#0c0a08', 1));
  if (HOLES) hole.position.set(TD.x, 0.035, TD.z); else { hole.rotation.x = -Math.PI / 2; hole.position.set(TD.x, 0.006, TD.z); } hole.visible = false; B.group.add(hole);
  const hatch = new THREE.Group(); hatch.position.set(TD.x, 0.004, TD.z - TD.s / 2); B.group.add(hatch);
  { const hk = new PR.Kit(hatch); hk.add(rbox(TD.s, 0.05, TD.s, 0.01), MAT.planks('honey'), 0, 0.025, TD.s / 2); for (const z of [0.15, TD.s - 0.15]) hk.add(rbox(TD.s + 0.02, 0.03, 0.07, 0.005), iron, 0, 0.055, z); hk.add(cyl(0.05, 0.05, 0.02, 10), brass, 0, 0.06, TD.s - 0.3); hk.flush(); }
  const trapExit = { x: B.cx + TD.x, z: B.cz + TD.z, r: 0.45, room: 'sewer' };
  R.entries = { sewer: { x: B.cx + TD.x, z: B.cz + TD.z + 1.35, a: 0 } };
  R.trap = { at: { x: B.cx + TD.x, z: B.cz + TD.z },
    setOpen(b) { rugG.visible = !b; rolled.visible = b; hole.visible = b; hatch.rotation.x = b ? -1.9 : 0; const i = R.exits.indexOf(trapExit); if (b && i < 0) R.exits.push(trapExit); else if (!b && i >= 0) R.exits.splice(i, 1); } };
  // ---- the raised weather table east of the middle (S21's dais with its Note and Pointer): a low stone dais, a round
  //      table with a weather map of the islands, a brass orrery of clouds, his notes, a stool
  const Dd = P.dais, dw = Dd.x1 - Dd.x0, dd = Dd.z1 - Dd.z0, dcx = (Dd.x0 + Dd.x1) / 2, dcz = (Dd.z0 + Dd.z1) / 2;
  k.add(rbox(dw, Dd.h - 0.04, dd, 0.03), rough, dcx, (Dd.h - 0.04) / 2, dcz);
  k.add(rbox(dw + 0.08, 0.06, dd + 0.08, 0.025), iron, dcx, Dd.h - 0.03, dcz);
  B.col(dcx, dcz, dw / 2, dd / 2, Dd.h);
  k.at(dcx, Dd.h + 0.005, dcz, 0, () => rug(k, dw - 0.8, dd - 0.8, ['#2a3a6a', '#c8a050', '#7a2a2a', '#e8d8b0', '#1a2440'], 21));
  B.put(2.3, -1.6, 0, (kk) => {
    kk.add(cyl(0.95, 0.95, 0.06, 24), dark, 0, 0.8, 0); kk.add(cyl(0.12, 0.2, 0.77, 10), dark, 0, 0.385, 0); kk.add(cyl(0.5, 0.55, 0.06, 14), dark, 0, 0.03, 0);
    kk.add(new THREE.CircleGeometry(0.85, 28).rotateX(-Math.PI / 2), MAT.map(canvasTex(256, 256, (x, S) => {
      x.fillStyle = '#d8e8f0'; x.fillRect(0, 0, S, S); x.fillStyle = '#8fb8d0'; x.beginPath(); x.arc(S / 2, S / 2, S / 2 - 6, 0, 7); x.fill();
      x.fillStyle = '#d8c08a'; for (const [cx, cy, rx, ry] of [[90, 100, 34, 22], [170, 80, 22, 16], [150, 170, 30, 18], [80, 180, 16, 12]]) { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0.4, 0, 7); x.fill(); }
      x.strokeStyle = '#3a5a8a'; x.lineWidth = 2; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(S / 2 + 20, S / 2 - 10, 30 + i * 22, 0.4, 2.6); x.stroke(); }
      x.fillStyle = '#f4f4f4'; for (const [cx, cy] of [[120, 120], [190, 130]]) { x.beginPath(); x.arc(cx, cy, 14, 0, 7); x.arc(cx + 14, cy + 4, 10, 0, 7); x.fill(); }
    }), 0.7), 0, 0.835, 0);
    kk.add(cyl(0.02, 0.02, 0.6, 6), brass, 0.4, 1.13, -0.3); kk.add(torus(0.22, 0.012, 5, 18), brass, 0.4, 1.4, -0.3, 0, { rx: 1.2 });
    for (let i = 0; i < 3; i++) { const a = i * 2.1; kk.add(sphere(0.07, 8, 6), MAT.flat('#f4f4f4', 0.6), 0.4 + Math.cos(a) * 0.22, 1.4 + Math.sin(a) * 0.08, -0.3 + Math.sin(a) * 0.2); }
    return { r: 0.95, top: 0.86 };
  }, { y: Dd.h });
  papers(k, 1.8, Dd.h + 0.86, -1.3, 3, 4);
  B.put(3.4, -0.6, -0.8, (kk) => chair(kk, { pal: 'dark', cushion: '#2a3a6a' }), { y: Dd.h });
  B.put(...(PLACES ? [5.75, -HZ + 0.27] : [4.1, -3.0]), 0, (kk) => { kk.add(rbox(0.9, 1.6, 0.45, 0.03), dark, 0, 0.8, 0); kk.add(rbox(0.8, 0.04, 0.4, 0.01), MAT.wood('honey'), 0, 0.6, 0.02); for (let i = 0; i < 4; i++) kk.add(cyl(0.05, 0.05, 0.4, 8), MAT.cloth('#efe2c0', '#d8c8a0'), -0.27 + i * 0.18, 0.67 + (i % 2) * 0.05, 0.1, 0, { rz: Math.PI / 2 }); return { hw: 0.45, hd: 0.23, top: 1.6 }; }, PLACES ? {} : { y: Dd.h });   // (PLACES-2512: the cupboard stood on the carpet's step, its back to nothing; the candle below, in the middle of the floor)
  // ---- the long table (S21's table, north–south through the middle-west): bottles, bowls, candles, benches both sides
  const TX = -2.2, TZ = 1.7;
  B.put(TX, TZ, Math.PI / 2, (kk) => { table(kk, { w: 4.4, d: 1.15, pal: 'dark' }); return { hw: 2.2, hd: 0.58, top: 0.8 }; });
  for (const s2 of [-1, 1]) B.put(TX + s2 * 1.05, TZ, Math.PI / 2, (kk) => { bench(kk, { w: 3.8, pal: 'dark' }); return { hw: 1.9, hd: 0.2, top: 0.45 }; });
  k.at(TX, 0.8, TZ, Math.PI / 2, () => {
    jar(k, -1.7, 0, -0.2, 'bottle', '#3a7a8a', 1.3); jar(k, -1.3, 0, 0.25, 'jar', '#c8a050'); jar(k, 1.5, 0, -0.15, 'bottle', '#2a5a6a', 1.1); jar(k, 1.85, 0, 0.2, 'jar', '#8a5a3a', 0.9);
    plate(k, -0.6, 0, 0.2, 0, '#c89a6a', 0.14, false); plate(k, 0.05, 0, -0.25, 0, '#a07a5a', 0.13, false); plate(k, 0.7, 0, 0.25, 0, '#c89a6a', 0.11, false);
    candle(k, -0.25, 0, -0.05); candle(k, 1.0, 0, 0.0); bookStack(k, 0.35, 0, 0.15, 3, 5);
  });
  // ---- the south-west cabinet (S21's block there) of his jars and books, a star chest; the iron candle stands
  B.put(-5.2, HZ - 0.3, 0, (kk) => goodsShelf(kk, { w: 1.8, h: 2.0, d: 0.42, rows: 4, pal: 'dark', seed: 21 }));
  B.put(-HX + 0.3, 5.6, Math.PI / 2, (kk) => bookcase(kk, { w: 1.1, h: 2.0, pal: 'dark', seed: 17 }));
  B.put(-3.4, HZ - 0.4, 0, (kk) => chest(kk, { w: 1.0, d: 0.5, h: 0.48, pal: 'dark' }));
  for (const [x, z] of [[-HX + 1.0, -2.8], [1.6, -HZ + 1.0], [-HX + 1.0, 2.6], [6.4, 3.2], PLACES ? [-0.4, HZ - 0.4] : [-0.4, 5.6], [6.4, -5.8]]) {
    k.add(cyl(0.04, 0.05, 1.5, 6), iron, x, 0.75, z); k.add(cyl(0.18, 0.12, 0.08, 8), iron, x, 0.06, z); k.add(cyl(0.12, 0.08, 0.06, 8), iron, x, 1.5, z);
    candle(k, x, 1.53, z); const sp = glowSprite('#ffd890', 0.7, 0.6); sp.position.set(x, 1.85, z); B.group.add(sp);
    B.ccol(x, z, 0.2, 1.6, { noStand: true });
  }
  // the east side by the rim: a low bench of cushions under nothing (the rim is low), a globe on its stand, a basket
  B.put(HX - 0.4, 4.6, -Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  for (const [z, c] of [[4.1, '#7a2a2a'], [4.6, '#2a3a6a'], [5.1, '#c8a050']]) k.add(rbox(0.32, 0.08, 0.42, 0.03), MAT.cloth(c, '#e8d8b0'), HX - 0.4, 0.49, z);
  B.put(5.6, 1.6, 0, (kk) => { kk.add(cyl(0.2, 0.26, 0.06, 12), dark, 0, 0.03, 0); kk.add(cyl(0.03, 0.03, 0.8, 6), dark, 0, 0.45, 0); kk.add(torus(0.32, 0.015, 5, 20), brass, 0, 1.15, 0, 0, { rx: 0.4 }); kk.add(sphere(0.3, 18, 14), MAT.map(canvasTex(128, 64, (x, w, h) => { x.fillStyle = '#4a7aa8'; x.fillRect(0, 0, w, h); x.fillStyle = '#d8c08a'; for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse((i * 37) % w, 14 + (i * 19) % (h - 28), 10, 6, i, 0, 7); x.fill(); } }), 0.6), 0, 1.15, 0); return { r: 0.32, top: 1.45 }; });
  B.put(HX - 0.5, -1.0, 0, (kk) => basket(kk, { r: 0.26, fill: '#6a8a4a' }));
  // ---- twelve years on, his work: in the hall's south-east a rain-maker (a copper drum on legs, a funnel, a crank, a
  //      small cloud over it that drifts and swells), a tub catching what it drips, a rug under it
  k.at(4.4, 0.012, 4.4, 0.3, () => rug(k, 2.8, 2.4, ['#2a5a6a', '#e8d8b0', '#c8a050', '#1a3a4a', '#f2ead6'], 23));
  B.put(4.3, 4.3, 0.3, (kk) => {
    // (FIXES-1712: its legs, crank and drip pipe stout and in copper and brass: from the play camera they were thin
    //  dark lines; a brace ring round the legs, a gear on the crank's axle, a copper tub)
    const cu = MAT.copper();
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      kk.add(cyl(0.065, 0.08, 0.92, 8), cu, sx * 0.4, 0.46, sz * 0.4, 0, { rx: sz * 0.12, rz: -sx * 0.12 });
      kk.add(cyl(0.12, 0.13, 0.05, 10), brass, sx * 0.455, 0.025, sz * 0.455);
    }
    kk.add(torus(0.55, 0.03, 5, 24), brass, 0, 0.42, 0, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.48, 0.48, 0.8, 18), cu, 0, 1.25, 0);
    for (const y of [0.9, 1.6]) kk.add(torus(0.485, 0.035, 5, 22), brass, 0, y, 0, 0, { rx: Math.PI / 2 });
    kk.add(lathe([[0.001, 0], [0.48, 0], [0.2, 0.35], [0.12, 0.5], [0.16, 0.6], [0.001, 0.6]], 16), brass, 0, 1.65, 0);
    kk.add(cyl(0.055, 0.055, 0.42, 10), cu, 0.66, 1.25, 0, 0, { rz: Math.PI / 2 });
    kk.add(torus(0.17, 0.035, 6, 18), brass, 0.6, 1.25, 0, Math.PI / 2); kk.add(cyl(0.05, 0.05, 0.08, 10), brass, 0.6, 1.25, 0, 0, { rz: Math.PI / 2 });
    kk.add(rbox(0.07, 0.42, 0.1, 0.02), brass, 0.9, 1.08, 0);
    kk.add(cyl(0.055, 0.055, 0.26, 10), MAT.wood('honey'), 0.9, 0.9, 0.12, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.07, 0.07, 0.06, 10), MAT.glow('#9fe8f0', '#30c0d0', 0.8), 0, 1.25, 0.48, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.04, 0.04, 0.4, 8), brass, -0.35, 0.62, 0.38, 0, { rx: 0.6 });
    kk.add(cyl(0.22, 0.18, 0.2, 14), cu, -0.5, 0.1, 0.55); kk.add(torus(0.22, 0.015, 5, 16), brass, -0.5, 0.2, 0.55, 0, { rx: Math.PI / 2 });
    kk.add(new THREE.CircleGeometry(0.18, 14).rotateX(-Math.PI / 2), MAT.flat('#5a8aa8', 0.2), -0.5, 0.18, 0.55);
    return { r: 0.6, top: 2.3 };
  });
  const cloud = new THREE.Group(); cloud.position.set(4.3, 2.75, 4.3); B.group.add(cloud); R.rainCloud = cloud;   // (LIFE-165 B5, story/life165f.js: hidden while the storm sulks; over the herbs once it is beaten)
  { const cm = MAT.flat('#f2f4f6', 0.95); for (const [x, y, z, r] of [[0, 0, 0, 0.3], [0.28, -0.05, 0.05, 0.22], [-0.26, -0.04, -0.03, 0.24], [0.08, 0.14, -0.1, 0.2], [-0.1, -0.06, 0.2, 0.18]]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cm); m.position.set(x, y, z); cloud.add(m); } }
  R.updaters.push((dt, tt) => { cloud.position.y = 2.75 + Math.sin(tt * 0.7) * 0.08; cloud.rotation.y = tt * 0.15; const s3 = 1 + Math.sin(tt * 0.5) * 0.08; cloud.scale.set(s3, s3, s3); });
  // ---- the lights
  B.light('#ffd8a0', 4, 11, -3, 3.4, 1.5); B.light('#ffd8a0', 4, 11, 3.5, 3.4, -2.5); B.light('#ffd8a0', 3, 9, 3.1, 2.4, 11.0); B.light('#c8e8ff', 2, 9, -3.5, 3.2, -5);
  R.npcSpots = { bersimon: { x: B.cx + P.bersimon.x, z: B.cz + P.bersimon.z, a: P.bersimon.a } };
  return B.finish();
}
