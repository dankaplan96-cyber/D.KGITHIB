// ROOMS-161 (ORDER-161 step 1, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the Hacienda
// at LBA2's size, five rooms in place of the one small bar. Layouts and sizes from REF-160 (LBA2 scenes 24, 29, 25, 30, 32,
// measured in our scale: a grid square 0.87 m, Twinsen 2.1 m); our own geometry, the Kesh rooms' plaster, tiles and props
// (props.js, roomdress.js); nothing of LBA2's meshes, pictures, sounds or words.
//   ih_hacienda  the bar (S24), 18.2 × 17.4 m of floor (LBA2 19.9 × 19.2 wall to wall): the L-shaped counter in the far
//                corner with the owner behind it (ihomes.js KEEPERS ih_hacowner), the back shelf, the ladder to the
//                roof's hatch (bolted), the drinkers' high tables, the barrel rack and the crates in the north-east,
//                two low tables in the open half; two street doors (east and south: both the house's one door outside,
//                ih_hacienda-out) and the courtyard's door in the west wall
//   hc_court     the courtyard (S29), 18.2 × 15.6 (19.9 × 17.3): the fountain in the middle (dry: sand to the first
//                step), stone benches along the west wall between the two baths' doors, palms in raised beds; the
//                street gate in the south rim barred (the guest wing outside is shut, desertpolish2/3)
//   hc_wbath     the women's bath (S25), 9.6 × 8.7 (11.3 × 10.4): the step along the west and north walls, the pool in
//                the middle of the floor, still filled
//   hc_mbath     the men's bath (S30), 9.6 × 8.7: its pool drained; in the middle of the dry floor the iron plate of a
//                lift (S30's secret entrance), a walk onto it goes down
//   hc_secret    under the baths (S32), 18.2 × 20.0 (19.9 × 21.7): a cistern hall, its stone floor over the water that
//                runs down the east side and along the south; the lift's cage; a lower landing with a flat boat tied to
//                it; the passage west toward the Temple's ship hall (S12) shut by a grille
//                (the Temple is ORDER-161's step 2): the lift is the way back up
// Twelve years on: nobody comes (the owner's own lines, text/desert73.js); the fountain dry, one bath kept filled, the
// other drained for a repair that found the plate.
//
// `?rooms161=old` (ORDER-161's one switch): ih_hacienda is ihomes.js's small café again and no door leads to the other
// four, which stay registered (regions.js) so a save made inside one still loads; its ways out lead to the bar.
//
// CONTRACT
//   ROOMS161; HC_ROOMS [id]; HC_AT { id: {x, z} }
//   buildHaciendaBar(scene, physics, { at, reg }) → { ih_hacienda: R }   (ihomes.js buildIHome; reg: ihomes.js IH)
//   buildHacienda161(scene, physics, reg) → { hc_court, hc_wbath, hc_mbath, hc_secret }   (regions.js group 'hacienda161')
//   reg[id] = { looks [{x, z, r, key, at}], npcSpots, placed, … }: story/ihomes.js offers the looks, places the keeper
//   HC_PLAN: each room's frame and doors in its own (local) metres, for the tests
import { nearGap } from './fardoors2312.js';   // (DOORS-2312: the floor and the day past a near door)
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { MAT, rbox, plane, cyl, sphere, lathe, canvasTex, table, chair, counter, barrel, crate, pottedPlant,
  rug, bench, locker, cargoCrate, plate, jar, chest, wallSconce, wallShelf, flowerTub, planterBox, handCart, workbench, toolBoard,
  noticeBoard, floorLamp, torus } from './props.js';
import { wears, doorSill } from './roomkinds2312.js';   // (TEXROUND-2312)
import { texround } from '../engine/texround2312.js';
import { goodsShelf, sackPile, basket, hanging, boxStack } from './roomdress.js';
import { W1812, stillWater, stillDisc, stillRect } from './oldwater.js';   // (WATER-1812: the women's bath's pool; ?water1812=old)
import './text/rooms161.js';

export const ROOMS161 = typeof location === 'undefined' || !/[?&]rooms161=old\b/.test(location.search);
export const HC_ROOMS = ['hc_court', 'hc_wbath', 'hc_mbath', 'hc_secret'];
export const HC_AT = { hc_court: { x: 11000, z: 1400 }, hc_wbath: { x: 11100, z: 1400 }, hc_mbath: { x: 11200, z: 1400 }, hc_secret: { x: 11300, z: 1400 } };

// each room's floor (W along x, D along z) and doors, in its own frame (the plan's west wall is the far left wall, its
// north wall the far back wall: LBA2's camera and ours both look from the south-east)
export const HC_PLAN = {
  ih_hacienda: { W: 18.2, D: 17.4, H: 4.4, court: { z: 5.13 }, east: { z: 5.13 }, south: { x: 3.94 } },
  hc_court: { W: 18.2, D: 15.6, H: 4.6, bar: { z: 6.04 }, mbath: { z: -2.66 }, wbath: { z: 5.24 }, gate: { x: 4.84 } },
  hc_wbath: { W: 9.6, D: 8.7, H: 4.0, door: { z: 0 } },
  hc_mbath: { W: 9.6, D: 8.7, H: 4.0, door: { z: 0 }, lift: { x: -0.34, z: 0.9 } },
  hc_secret: { W: 18.2, D: 20.0, H: 6.0, Q: 0.5, lift: { x: 0.9, z: -3.9 }, passage: { z: 5.65 } },
};

// ---------------------------------------------------------------- the Kesh look (ihomes.js styleOf 'kesh')
const WALL = '#ecd0a8', DADO = '#2f7a9a', CAP = '#e0bc90';
const darkView = () => MAT.flat('#1a1612', 0.95);
const signTex = (lines, bg = '#7a3a2a', ink = '#f2e6c8', w = 256, h = 96) => canvasTex(w, h, (x, W, H) => {
  x.fillStyle = bg; x.fillRect(0, 0, W, H); x.strokeStyle = ink; x.lineWidth = 5; x.strokeRect(5, 5, W - 10, H - 10);
  x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle';
  lines.forEach((l, i) => { x.font = `bold ${i ? 18 : 32}px sans-serif`; x.fillText(l, W / 2, H * (lines.length > 1 ? 0.38 + i * 0.32 : 0.52)); });
});

// a room's shell: the two far walls (doors and windows in them), the floor, and the two near rims drawn here with gaps
// for the near doors (RoomBuilder.shell has gaps only in the south rim); every side keeps its full-height solid
function shellOf(B, { W, D, H, t = 0.4, floor, body, dado = MAT.paint(DADO, 0.55), cap = MAT.paint(CAP, 0.6), back = [], left = [], south = [], east = [], rimH = 0.45, slab = MAT.rubble('grey'), beam = MAT.wood('dark') }) {
  B.shell({ W, D, H, t, floor, slab, body, low: dado, dado: 0.95, rail: MAT.wood('dark'), cap, beam, rimH: 0, back, left });
  const k = B.k;
  const runs = (a0, a1, gaps) => { const out = []; let a = a0; for (const [g0, g1] of [...gaps.map((g) => [g.at - g.w / 2, g.at + g.w / 2]).sort((p, q) => p[0] - q[0]), [a1, a1]]) { if (g0 - a > 0.02) out.push([a, g0]); a = g1; } return out; };
  for (const [a, b] of runs(-W / 2 - t, W / 2 + t, south)) {
    k.add(new THREE.BoxGeometry(b - a, rimH, t), slab, (a + b) / 2, rimH / 2, D / 2 + t / 2);
    k.add(rbox(b - a, 0.12, t + 0.1, 0.055), cap, (a + b) / 2, rimH + 0.04, D / 2 + t / 2);
  }
  for (const [a, b] of runs(-D / 2 - t, D / 2, east)) {
    k.add(new THREE.BoxGeometry(t, rimH, b - a), slab, W / 2 + t / 2, rimH / 2, (a + b) / 2);
    k.add(rbox(t + 0.1, 0.12, b - a, 0.055), cap, W / 2 + t / 2, rimH + 0.046, (a + b) / 2);   // (FLICKER-142: 6 mm over the south rim's cap where they meet)
  }
  // the near doors: a stone sill and two short posts with caps, so the gap reads as a way out
  const sill = doorSill(B.room.id);
  for (const g of south) nearGap(B, g.at, D / 2 + t, 0, g.w); for (const g of east) nearGap(B, W / 2 + t, g.at, Math.PI / 2, g.w);
  for (const g of south) { k.add(rbox(g.w + 0.1, 0.04, t + 0.1, 0.01), sill, g.at, 0.012, D / 2 + t / 2); for (const s of [-1, 1]) { k.add(rbox(0.32, 0.95, t + 0.06, 0.04), body, g.at + s * (g.w / 2 + 0.16), 0.475, D / 2 + t / 2); k.add(rbox(0.4, 0.1, t + 0.14, 0.04), cap, g.at + s * (g.w / 2 + 0.16), 0.99, D / 2 + t / 2); } }
  for (const g of east) { k.add(rbox(t + 0.1, 0.04, g.w + 0.1, 0.01), sill, W / 2 + t / 2, 0.012, g.at); for (const s of [-1, 1]) { k.add(rbox(t + 0.06, 0.95, 0.32, 0.04), body, W / 2 + t / 2, 0.475, g.at + s * (g.w / 2 + 0.16)); k.add(rbox(t + 0.14, 0.1, 0.4, 0.04), cap, W / 2 + t / 2, 0.996, g.at + s * (g.w / 2 + 0.16)); } }
}
const reg0 = (reg, id) => (reg[id] = { looks: [], npcSpots: {}, placed: [], pieces: [], extras: [], front: {} });
// a look: stand at (sx, sz), the thing at (ax, az), r its reach from the thing (story/ihomes.js interactables)
const lookOf = (B, reg, id, key, ax, az, sx, sz, r = 1.4) => reg[id].looks.push({ x: B.cx + sx, z: B.cz + sz, r, key, at: { x: B.cx + ax, z: B.cz + az } });
// a piece the room's people keep clear of (ihomes.js ihClear reads `placed`)
const keep = (B, reg, id, name, x, z, hx, hz) => reg[id].placed.push({ name, x: B.cx + x, z: B.cz + z, ry: 0, hx, hz, fd: hz * 2 });

// ---------------------------------------------------------------- shared pieces
// a drinkers' high table: a round top on a post, three stools round it
function highTable(k) {
  const m = MAT.wood('dark');
  k.add(cyl(0.42, 0.42, 0.05, 18), MAT.wood('honey'), 0, 1.08, 0);
  k.add(cyl(0.05, 0.05, 1.05, 8), m, 0, 0.53, 0);
  k.add(cyl(0.28, 0.32, 0.05, 14), m, 0, 0.025, 0);
  for (let i = 0; i < 3; i++) {
    const a = i * 2.09 + 0.5, x = Math.sin(a) * 0.75, z = Math.cos(a) * 0.75;
    k.add(cyl(0.19, 0.19, 0.06, 12), MAT.cloth('#2f7a84', '#e8dcc0'), x, 0.76, z);
    for (let j = 0; j < 3; j++) { const b = j * 2.09; k.add(cyl(0.02, 0.025, 0.74, 5), m, x + Math.sin(b) * 0.13, 0.37, z + Math.cos(b) * 0.13); }
  }
  plate(k, 0.12, 1.105, -0.05, 0, '#e8dcc0', 0.1, false);
  k.add(cyl(0.04, 0.035, 0.12, 8), MAT.glass('#c8e8d8', 0.6), -0.12, 1.165, 0.08);
  return { r: 0.9, top: 1.1 };   // (the stools in it: he does not walk through them)
}
// a low table with four chairs round it (the café's)
function cafeSet(k, { cloth = '#c8452f' } = {}) {
  table(k, { w: 1.1, d: 1.1, pal: 'honey', round: true });
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    k.at(Math.sin(a) * 0.8, 0, Math.cos(a) * 0.8, a + Math.PI, () => chair(k, { pal: 'honey', cushion: cloth }));
  }
  plate(k, 0.15, 0.785, 0.1, 0, '#e8dcc0', 0.11, false); k.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), -0.18, 0.83, -0.1);
  return { r: 1.1, top: 0.78 };
}
// a tall clay vase (an amphora on a ring)
function amphora(k, color = '#c86a3a', s = 1) {
  k.add(lathe([[0.001, 0], [0.12, 0], [0.26, 0.25], [0.3, 0.5], [0.24, 0.8], [0.1, 0.95], [0.12, 1.05], [0.001, 1.05]].map(([r, y]) => [r * s, y * s]), 16), MAT.paint(color, 0.85), 0, 0, 0);
  return { r: 0.3 * s, top: 1.05 * s };
}
// a palm in a raised bed (the courtyard's, the bar's corners): a trunk of rings and a crown of drooping fronds
function palm(k, h = 2.6, s = 1) {
  const bark = MAT.paint('#8a6a4a', 0.9), leaf = MAT.flat('#4a8a3a', 0.8), leaf2 = MAT.flat('#3a7a34', 0.8);
  for (let i = 0; i < 8; i++) k.add(cyl(0.13 * s - i * 0.006, 0.15 * s - i * 0.006, h / 8 + 0.02, 8), bark, Math.sin(i * 0.35) * 0.06, (i + 0.5) * h / 8, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 0.7;
    k.at(Math.sin(i * 0.35) * 0.06, h, 0, a, () => { k.add(rbox(0.26 * s, 0.03, 1.3 * s, 0.01), i % 2 ? leaf : leaf2, 0, -0.18, 0.6 * s, 0, { rx: 0.55 }); k.add(rbox(0.2 * s, 0.03, 0.6 * s, 0.01), i % 2 ? leaf2 : leaf, 0, -0.62, 1.2 * s, 0, { rx: 1.0 }); });
  }
  return { r: 0.2, top: h };
}
// a lamp on a wall at 2.3 m (the rooms have no ceiling to hang one from); ry: facing into the room
const sconce = (k, x, z, ry, y = 2.3) => k.at(x, y, z, ry, () => wallSconce(k));
// (ROOMS-161 fixes 17.12, review161 §9: a hanging lamp's cord ends at a joist, the cut-away rooms having no ceiling to
//  hang it from: a dark beam out from a far wall's top to just past the lamp, a brass rose under it at each cord.
//  joist: along z (axis 'n', from the back wall at a0) or x ('w', from the left wall) at c, its top at `top`)
export function joist(k, axis, c, a0, a1, top, m = MAT.wood('dark')) {
  const len = a1 - a0, mid = (a0 + a1) / 2;
  if (axis === 'n') k.add(rbox(0.16, 0.2, len, 0.02), m, c, top - 0.04, mid); else k.add(rbox(len, 0.2, 0.16, 0.02), m, mid, top - 0.04, c);
}
export const lampRose = (k, x, z, top) => k.add(cyl(0.07, 0.09, 0.04, 12), MAT.brass(), x, top - 0.16, z);
// each lamp [x, z] to the nearer of the room's back (z = BZ) and left (x = LX) walls (or to `axis`'s wall); lamps in
// one line share one beam
export function lampJoists(k, lamps, { top, BZ, LX, axis = null }) {
  const lines = new Map();
  for (const [x, z] of lamps) {
    const n = axis ? axis === 'n' : z - BZ <= x - LX, key = n ? 'n' + x.toFixed(2) : 'w' + z.toFixed(2);
    const L = lines.get(key) || { n, c: n ? x : z, far: -1e9 }; L.far = Math.max(L.far, n ? z : x); lines.set(key, L);
    lampRose(k, x, z, top);
  }
  for (const L of lines.values()) joist(k, L.n ? 'n' : 'w', L.c, (L.n ? BZ : LX) - 0.1, L.far + 0.3, top);
}
// jars on a wall shelf at height y (a row of the café's crocks and bottles)
function jarShelf(k, x, y, z, ry, w = 1.4, seed = 1) {
  k.at(x, y, z, ry, () => { wallShelf(k, { w, pal: 'dark' }); const C = ['#c86a3a', '#2f7a9a', '#e8c088', '#7a3a2a', '#4a8a6a']; for (let i = 0; i < Math.floor(w / 0.24); i++) jar(k, -w / 2 + 0.16 + i * 0.24, 0.025, 0, ['jar', 'bottle', 'crock'][(i + seed) % 3], C[(i * 3 + seed) % 5], 0.9); });
}
function raisedBed(B, x, z, w, d, h,{ stone = MAT.stone('sand'), soil = MAT.flat('#6a4a32', 0.95) } = {}) {
  const k = B.k;
  k.add(rbox(w, h, d, 0.04), stone, x, h / 2, z);
  k.add(rbox(w - 0.24, 0.04, d - 0.24, 0.01), soil, x, h + 0.005, z);
  B.col(x, z, w / 2, d / 2, h, { block: true });
}

// ================================================================ the bar (S24)
export function buildHaciendaBar(scene, physics, { at, reg }) {
  const id = 'ih_hacienda', P = HC_PLAN[id], { W, D, H } = P;
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'desert_in'; R.surface = 'wood';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const plaster = MAT.plaster(WALL);
  shellOf(B, { W, D, H, floor: MAT.tiles('#d89a6a', '#c88a5a', '#8a5a3a', false, 5), body: plaster,
    left: [{ kind: 'door', at: P.court.z, w: 1.6, h: 2.6, y0: 0, frame: MAT.paint('#7a5a3a', 0.5), view: darkView() }, { kind: 'window', at: -0.6, w: 1.0, h: 1.2, y0: 1.5, curtain: '#f2e2c8' }],
    back: [{ kind: 'window', at: -2.2, w: 1.1, h: 1.3, y0: 1.5, curtain: '#f2e2c8' }, { kind: 'window', at: 1.2, w: 1.1, h: 1.3, y0: 1.5, curtain: '#f2e2c8' }],
    east: [{ at: P.east.z, w: 1.6 }], south: [{ at: P.south.x, w: 1.6 }] });
  reg0(reg, id);
  // ---- the bar: the counter's long arm runs north–south 5 m out from the west wall, the short one along its south side;
  //      the gap by the west wall is the way behind it (S24's plan: rows 1–6)
  const cx = -4.76, cz0 = BZ + 0.05, cz1 = -3.84;
  B.put(cx, (cz0 + cz1) / 2, Math.PI / 2, (kk) => counter(kk, { w: cz1 - cz0 - 0.1, d: 0.62, h: 1.1, pal: 'dark' }));
  B.put(-6.07, -4.2, 0, (kk) => counter(kk, { w: 1.76, d: 0.62, h: 1.1, pal: 'dark' }));
  keep(B, reg, id, 'counter', cx, (cz0 + cz1) / 2, 0.41, (cz1 - cz0) / 2);
  keep(B, reg, id, 'counter', -6.07, -4.2, 0.93, 0.4);
  // on it: the guest book (the room's own look, text/desert73.js ih_hacienda), cups, a jug, the bell
  k.add(rbox(0.34, 0.05, 0.26, 0.01), MAT.cloth('#7a2a22', '#e8c088'), -6.3, 1.13, -4.2, 0.2);
  k.add(rbox(0.3, 0.01, 0.22, 0.004), MAT.flat('#f2ead6', 0.9), -6.3, 1.16, -4.2, 0.2);
  for (let i = 0; i < 4; i++) k.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), cx + 0.05, 1.15, -7.6 + i * 0.35);
  k.add(lathe([[0.001, 0], [0.1, 0], [0.12, 0.12], [0.08, 0.24], [0.05, 0.3], [0.001, 0.3]], 12), MAT.paint('#c86a3a', 0.8), cx, 1.1, -5.6);
  // behind it: the back shelf of bottles and jars (two), a barrel tap, the owner's stool
  for (const x of [-8.05, -6.35]) B.put(x, BZ + 0.22, 0, (kk) => goodsShelf(kk, { w: 1.6, h: 2.2, d: 0.38, rows: 5, pal: 'dark', seed: Math.round(-x * 7) }));
  keep(B, reg, id, 'shelf', -7.2, BZ + 0.22, 1.65, 0.2);
  B.put(-5.5, BZ + 0.6, 0, (kk) => barrel(kk, { r: 0.34, h: 0.9, pal: 'dark' }));
  k.add(cyl(0.03, 0.03, 0.18, 6), MAT.brass(), -5.5, 0.62, BZ + 0.97, 0, { rx: Math.PI / 2 });
  // the sign over the bar, on the back wall
  k.add(plane(2.2, 0.8), MAT.map(signTex(['HACIENDA', 'DRINKS · SHADE · ROOMS']), 0.8), -7.0, 3.35, BZ + 0.03);
  // ---- the ladder to the roof's hatch, against the west wall behind the bar (S24's roof hole: bolted, outdoors too)
  const LZ = -6.2, lad = MAT.wood('honey');
  for (const s of [-1, 1]) k.add(rbox(0.07, H - 0.1, 0.07, 0.01), lad, LX + 0.16, (H - 0.1) / 2, LZ + s * 0.25);
  for (let y = 0.3; y < H - 0.2; y += 0.32) k.add(cyl(0.025, 0.025, 0.5, 6), lad, LX + 0.16, y, LZ, 0, { rx: Math.PI / 2 });
  B.col(LX + 0.16, LZ, 0.12, 0.3, H, { noStand: true });
  // the hatch's frame in the beams over it (the room has no ceiling: two joists from the west wall and the lid)
  for (const s of [-1, 1]) k.add(rbox(1.7, 0.18, 0.14, 0.02), MAT.wood('dark'), LX + 0.85, H - 0.12, LZ + s * 0.62);
  k.add(rbox(0.9, 0.06, 1.1, 0.01), MAT.planks('dark'), LX + 0.6, H - 0.06, LZ);
  k.add(cyl(0.04, 0.04, 0.5, 6), MAT.iron(), LX + 0.95, H - 0.11, LZ, 0, { rx: Math.PI / 2 });
  // (ROOMS-161 fixes 17.12, review161 §7: the ladder went up into the black. A piece of the ceiling's boards round the
  //  hatch, on the joists, so the ladder ends at a ceiling; the hatch's frame, the day showing round the bolted lid, a
  //  lantern on its hook by the ladder's top)
  {
    const bd = MAT.planks('honey'), x0 = LX, x1 = LX + 1.7, z0 = LZ - 0.95, z1 = LZ + 0.95, hx0 = LX + 0.12, hx1 = LX + 1.1, hz0 = LZ - 0.6, hz1 = LZ + 0.6, y = H - 0.01;
    for (const [a, b, c, d] of [[x0, x1, z0, hz0], [x0, x1, hz1, z1], [hx1, x1, hz0, hz1], [x0, hx0, hz0, hz1]]) k.add(rbox(b - a, 0.05, d - c, 0.01), bd, (a + b) / 2, y, (c + d) / 2);
    for (const [a, b, c, d] of [[x0, x1, z1 - 0.06, z1], [x1 - 0.06, x1, z0, z1]]) k.add(rbox(b - a, 0.16, d - c, 0.01), MAT.wood('dark'), (a + b) / 2, y - 0.04, (c + d) / 2);   // (its cut edge)
    const fr = MAT.wood('dark'), day = MAT.glow('#fff6dc', '#ffe8b0', 1.6);
    for (const s of [-1, 1]) { k.add(rbox(hx1 - hx0 + 0.12, 0.08, 0.06, 0.01), fr, (hx0 + hx1) / 2, y + 0.04, LZ + s * 0.63); k.add(rbox(0.06, 0.08, hz1 - hz0, 0.01), fr, s < 0 ? hx0 - 0.03 : hx1 + 0.03, y + 0.04, LZ); }
    for (const s of [-1, 1]) { k.add(rbox(hx1 - hx0, 0.02, 0.035, 0.005), day, (hx0 + hx1) / 2, y + 0.005, LZ + s * 0.575); k.add(rbox(0.035, 0.02, hz1 - hz0 - 0.08, 0.005), day, s < 0 ? hx0 + 0.02 : hx1 - 0.02, y + 0.005, LZ); }
    k.at(LX + 0.04, H - 0.75, LZ + 0.75, Math.PI / 2, () => { k.add(rbox(0.04, 0.22, 0.04, 0.01), MAT.iron(), 0, 0.15, 0.04); k.add(cyl(0.07, 0.08, 0.2, 8), MAT.glow('#ffe0a0', '#ffb040', 1.3), 0, -0.05, 0.16); k.add(cyl(0.09, 0.05, 0.05, 8), MAT.iron(), 0, 0.07, 0.16); });
  }
  // (the hatch looked at over the counter's gate, below: the way behind the counter is the owner's. A look is measured
  //  at its `at`: there the ladder's foot behind the gate)
  lookOf(B, reg, id, 'hc_hatch', LX + 0.5, -4.6, LX + 0.9, -3.4, 1.5);
  // the owner's place behind the counter (S24's Clerk at (2.6, 1.8)), facing the room
  // (ROOMS-161 fixes 17.12: the counter's end is shut by a gate, below, so he stands up at the counter's west arm, beside
  //  the guest book, in reach of a talk across it; he stood 3 m back by the shelves, reached only from behind the counter)
  reg[id].npcSpots.keeper = { x: B.cx - 7.45, z: B.cz - 5.2, a: 0.15 };
  // the counter's end by the west wall: a short arm on to a half-door gate at the wall, latched (the staff's side)
  B.put(-7.475, -4.2, 0, (kk) => counter(kk, { w: 1.05, d: 0.62, h: 1.1, pal: 'dark' }));
  {
    const gx0 = -8.0, gx1 = LX, gz = -4.2, m = MAT.wood('dark'), gw = gx0 - gx1 - 0.12, gc = (gx0 + gx1) / 2 + 0.02;
    k.add(rbox(0.1, 1.15, 0.12, 0.02), m, gx1 + 0.06, 0.575, gz);
    k.add(rbox(gw, 0.9, 0.05, 0.02), m, gc, 0.55, gz); k.add(rbox(gw - 0.16, 0.6, 0.06, 0.02), MAT.wood('honey'), gc, 0.52, gz);
    k.add(rbox(gw + 0.04, 0.07, 0.09, 0.02), MAT.wood('honey'), gc, 1.03, gz);
    for (const y of [0.25, 0.85]) k.add(rbox(0.2, 0.04, 0.07, 0.01), MAT.iron(), gx1 + 0.2, y, gz);
    k.add(rbox(0.1, 0.05, 0.08, 0.01), MAT.brass(), gx0 - 0.1, 0.85, gz);
    B.col((gx0 + gx1) / 2, gz, (gx0 - gx1) / 2, 0.12, 1.1, { noStand: true });
    keep(B, reg, id, 'counter', (gx0 + gx1) / 2 - 0.5, gz, 1.1, 0.4);
  }
  // ---- the drinkers' high tables east of the bar (S24's two customers at (9–10.5, 4–5))
  for (const [x, z] of [[-0.7, -5.3], [0.9, -4.2]]) { B.put(x, z, 0.4, (kk) => highTable(kk)); keep(B, reg, id, 'hightable', x, z, 0.95, 0.95); }
  // (PEOPLE-162: Tomas at the first one, between two of its stools on its far side, facing the room: S24's Customer1.
  //  story/ihomes.js stands each of the Hacienda's people at npcSpots[their id])
  reg[id].npcSpots.ih_hctomas = { x: B.cx - 1.36, z: B.cz - 5.84, a: 0.885 };
  // ---- the north-east: the barrel rack (S24's 2.6 m block) and the stepped crates beside it
  {
    const x0 = 5.7, x1 = RX - 0.05, z0 = BZ + 0.05, z1 = -6.1, m = MAT.wood('dark'), xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    for (const x of [x0 + 0.08, xc, x1 - 0.08]) for (const z of [z0 + 0.08, z1 - 0.08]) k.add(rbox(0.12, 2.6, 0.12, 0.01), m, x, 1.3, z);
    for (const y of [0.1, 1.3, 2.55]) { k.add(rbox(x1 - x0, 0.1, z1 - z0, 0.01), MAT.planks('dark'), xc, y, zc); }
    for (const y of [0.55, 1.75]) for (let i = 0; i < 4; i++) k.add(cyl(0.42, 0.42, z1 - z0 - 0.3, 14), MAT.wood(i % 2 ? 'honey' : 'dark'), x0 + 0.48 + i * 0.84, y + 0.02, zc, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 4; i++) k.add(cyl(0.3, 0.3, 0.02, 12), MAT.iron(), x0 + 0.48 + i * 0.84, 0.57, z1 - 0.14, 0, { rx: Math.PI / 2 });
    B.col(xc, zc, (x1 - x0) / 2, (z1 - z0) / 2, 2.65, { noStand: true });
    keep(B, reg, id, 'rack', xc, zc, (x1 - x0) / 2, (z1 - z0) / 2);
  }
  for (const [x, z, y, c] of [[2.75, BZ + 0.5, 0, '#4a6e62'], [3.6, BZ + 0.5, 0, '#8a6a3a'], [4.45, BZ + 0.5, 0, '#3f6a8a'], [2.75, BZ + 0.5, 0.8, '#8a6a3a'], [3.6, BZ + 0.5, 0.8, '#c8762f'], [4.45, BZ + 1.35, 0, '#8a6a3a'], [3.0, BZ + 1.35, 0, '#c8762f']]) B.put(x, z, 0, (kk) => cargoCrate(kk, { w: 0.8, h: 0.8, d: 0.8, color: c }), { y, noCol: y > 0 });
  B.col(3.6, BZ + 0.5, 1.28, 0.42, 1.6, { noStand: true });
  keep(B, reg, id, 'crates', 3.6, BZ + 0.9, 1.3, 0.85);
  // ---- the open half: two low tables (S24's at (9.6, 10.0) and (3.4, 12.6)), the far one closed for the day
  B.put(-0.36, 0.43, 0, (kk) => cafeSet(kk));
  B.put(-6.56, 3.03, 0.6, (kk) => cafeSet(kk, { cloth: '#2f7a9a' }));
  keep(B, reg, id, 'cafetables', -0.36, 0.43, 1.1, 1.1); keep(B, reg, id, 'cafetables', -6.56, 3.03, 1.1, 1.1);
  k.at(-0.36, 0, 0.43, 0, () => rug(k, 3.2, 3.2, ['#2f7a9a', '#e8dcc0', '#c8452f', '#1f4a5a', '#f2ead6'], 6));
  // the tall pieces: a palm in the middle of the room's west half (S24's 2.6 m piece at (6.0, 11.3)), another in the
  // south-west corner; the clay vase and a plant pot on the west wall (S24's two pick-ups)
  for (const [x, z, h] of [[-3.96, 1.73, 2.6], [LX + 0.45, FZ - 0.45, 2.4]]) { raisedBed(B, x, z, 0.9, 0.9, 0.5); k.at(x, 0.5, z, x, () => palm(k, h, 0.9)); keep(B, reg, id, 'palm', x, z, 0.45, 0.45); }
  B.put(LX + 0.42, -2.97, 0, (kk) => amphora(kk, '#c86a3a', 1.1));
  // (PEOPLE-162: Sabi by the vase, S24's peddler; her pack against the wall at her feet, a blanket rolled on it)
  reg[id].npcSpots.ih_hcsabi = { x: B.cx + LX + 1.2, z: B.cz - 2.45, a: 1.22 };
  k.add(rbox(0.42, 0.36, 0.26, 0.06), MAT.cloth('#8a5a3a', '#c89a60'), LX + 0.65, 0.18, -2.38, 0.15);
  k.add(rbox(0.44, 0.07, 0.28, 0.03), MAT.wood('dark'), LX + 0.65, 0.33, -2.38, 0.15);
  k.add(cyl(0.08, 0.08, 0.46, 10), MAT.cloth('#2f7a84', '#e8dcc0'), LX + 0.65, 0.44, -2.38, 0.15, { rz: Math.PI / 2 });
  B.col(LX + 0.65, -2.38, 0.24, 0.16, 0.5, { noStand: true });
  B.put(LX + 0.45, 1.63, 0, (kk) => pottedPlant(kk, { kind: 'leafy', s: 1.4, potColor: '#3a7a8a' }));
  k.at(LX + 0.04, 1.8, 6.9, Math.PI / 2, () => hanging(k, { w: 1.1, h: 1.3, bands: [DADO, '#f2ead6', '#e8b84a', '#f2ead6', DADO] }));   // (ROOMS-161 fixes 17.12: from z 3.4, the notice board there)
  // by the street doors: a bench and a water jar for the walkers up from Kesh, a runner from the east door
  B.put(RX - 0.4, 2.6, -Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'dark' }));
  B.put(RX - 0.45, 7.6, 0, (kk) => amphora(kk, '#a85030', 0.85));
  k.at(RX - 2.4, 0, P.east.z, Math.PI / 2, () => rug(k, 1.2, 3.6, ['#c8452f', '#e8c088', '#2f7a9a', '#7a3a2a', '#f2ead6'], 4));
  // (ROOMS-161, the owner's "no big empty box": the open half kept walkable, its walls and corners dressed)
  B.put(5.0, 0.8, 0.5, (kk) => cafeSet(kk, { cloth: '#e8b84a' })); keep(B, reg, id, 'cafetables', 5.0, 0.8, 1.1, 1.1);
  k.at(5.0, 0, 0.8, 0.5, () => rug(k, 3.0, 3.0, ['#c8452f', '#f2ead6', '#2f7a9a', '#7a3a2a', '#e8c088'], 9));
  B.put(-0.5, BZ + 0.3, 0, (kk) => bench(kk, { w: 2.4, pal: 'dark' }));   // (under the back windows)
  jarShelf(k, -3.7, 2.0, BZ + 0.15, 0, 1.4, 1); jarShelf(k, 1.2, 2.75, BZ + 0.15, 0, 1.2, 2);
  B.put(RX - 0.4, -2.0, -Math.PI / 2, (kk) => chest(kk, { w: 1.0, pal: 'dark' }));
  B.put(RX - 0.4, -0.6, 0, (kk) => basket(kk, { r: 0.24, fill: '#e8a030' }) || { r: 0.26, top: 0.4 });
  for (const [x, w] of [[-5.6, 2.2], [-1.4, 2.2], [7.2, 1.6]]) B.put(x, FZ - 0.35, 0, (kk) => planterBox(kk, { w, d: 0.5, h: 0.42, pal: 'dark', flowers: ['#e8343a', '#f2c94c', '#ffffff'], seed: Math.round(x * 3) }));
  B.put(LX + 0.4, -1.8, 0, (kk) => flowerTub(kk, { r: 0.3, color: '#c86a3a', kind: 'tulip', seed: 4 }));
  sconce(k, -3.0, BZ, 0); sconce(k, 3.2, BZ, 0); sconce(k, LX, -1.6, Math.PI / 2); sconce(k, LX, 2.6, Math.PI / 2);
  // (ROOMS-161 fixes 17.12, review161 §7: the south half was a field of bare tiles. Along the west wall the notice board
  //  of the Kesh walkers (lifts down, the pump's days, a room to let) over a bench; the long table where the survey men
  //  ate (the owner's line ih_hacowner_2), two benches at it; a barrel table to stand at, the barrels by the south rim;
  //  standing lamps by the south rim and the east door, the room having no ceiling to hang one from)
  k.at(LX + 0.03, 1.55, 3.4, Math.PI / 2, () => noticeBoard(k, 1.0, 0.7, 24));
  B.put(LX + 0.36, 3.4, Math.PI / 2, (kk) => bench(kk, { w: 1.3, pal: 'dark' }));
  B.put(-4.0, 5.75, 0, (kk) => { table(kk, { w: 2.6, d: 0.9, pal: 'honey' }); plate(kk, -0.7, 0.785, 0.1, 0, '#e8dcc0', 0.11, false); kk.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), 0.5, 0.83, -0.15); kk.add(lathe([[0.001, 0], [0.09, 0], [0.11, 0.1], [0.07, 0.22], [0.05, 0.27], [0.001, 0.27]], 12), MAT.paint('#c86a3a', 0.8), 0.95, 0.78, 0.12); return { hw: 1.3, hd: 0.45, top: 0.78 }; });
  for (const dz of [-0.72, 0.72]) B.put(-4.0, 5.75 + dz, 0, (kk) => bench(kk, { w: 2.3, pal: 'dark' }));
  keep(B, reg, id, 'longtable', -4.0, 5.75, 1.3, 1.0);
  for (const [x, z] of [[0.7, 4.9], [3.3, 3.5]]) B.put(x, z, 0, (kk) => { barrel(kk, { r: 0.36, h: 0.95, pal: x > 2 ? 'honey' : 'dark' }); kk.add(cyl(0.55, 0.55, 0.05, 18), MAT.wood('honey'), 0, 0.98, 0); kk.add(cyl(0.045, 0.04, 0.1, 8), MAT.paint('#f2ead6', 0.4), 0.15, 1.06, 0.1); kk.add(cyl(0.04, 0.035, 0.12, 8), MAT.glass('#c8e8d8', 0.6), -0.18, 1.065, -0.05); return { r: 0.56, top: 1.0 }; });
  keep(B, reg, id, 'barreltable', 3.3, 3.5, 0.9, 0.9);
  for (const [x, z] of [[1.55, 5.55], [-0.25, 4.45], [4.05, 4.1]]) B.put(x, z, 0, (kk) => { kk.add(cyl(0.19, 0.19, 0.06, 12), MAT.cloth('#2f7a84', '#e8dcc0'), 0, 0.76, 0); for (let j = 0; j < 3; j++) { const b = j * 2.09; kk.add(cyl(0.02, 0.025, 0.74, 5), MAT.wood('dark'), Math.sin(b) * 0.13, 0.37, Math.cos(b) * 0.13); } return { r: 0.2, top: 0.79 }; });
  keep(B, reg, id, 'barreltable', 0.7, 4.9, 1.1, 1.0);
  for (const x of [0.15, 0.9]) B.put(x, FZ - 0.5, 0, (kk) => barrel(kk, { r: 0.34, h: 0.9, pal: x > 0.5 ? 'honey' : 'dark' }));
  k.at(0.52, 0.9, FZ - 0.5, Math.PI / 2, () => barrel(k, { r: 0.24, h: 0.55, pal: 'dark' }));
  keep(B, reg, id, 'barrels', 0.52, FZ - 0.5, 0.75, 0.4);
  for (const [x, z, sh] of [[-7.3, FZ - 0.45, '#e8c88a'], [2.45, FZ - 0.45, '#f2d8a0'], [RX - 0.45, 6.55, '#e8c88a']]) B.put(x, z, 0, (kk) => floorLamp(kk, { shade: sh }));
  B.put(5.7, FZ - 0.35, 0, (kk) => bench(kk, { w: 1.2, pal: 'dark' }));
  // light: the bar's corner, the middle, the doors' side
  B.light('#ffe0b0', 3.2, 10, -6.4, 2.8, -6.0); B.light('#ffe8c8', 3.0, 12, 0, 3.2, 0.5); B.light('#ffe0b0', 2.4, 10, 5.0, 3.0, 4.5);
  // ---- the ways: the courtyard's door (west), both street doors out to the house's one door outside
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + P.court.z, r: 0.8, room: 'hc_court' });
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.east.z, r: 0.85, to: id + '-out' });
  R.exits.push({ x: B.cx + P.south.x, z: B.cz + FZ - 0.45, r: 0.85, to: id + '-out' });
  R.spawn = { x: B.cx + RX - 1.6, z: B.cz + P.east.z, a: -Math.PI / 2 };
  R.entries = { hc_court: { x: B.cx + LX + 1.5, z: B.cz + P.court.z, a: Math.PI / 2 } };
  // the room's two looks as ihomes.js gave them: the guest book on the counter, its kind's at a café table
  lookOf(B, reg, id, id, -6.3, -4.2, -6.2, -3.1, 1.4);
  lookOf(B, reg, id, 'ihk_cafetables', -0.36, 0.43, -0.36, 1.9, 1.9);
  reg[id].pieces = ['counter', 'cafetables'];
  reg[id].frame = { LX: B.cx + LX, BZ: B.cz + BZ, RX: B.cx + RX, FZ: B.cz + FZ, cx: B.cx, cz: B.cz };
  return { [id]: B.finish() };
}

// ================================================================ the courtyard (S29)
function court(scene, physics, reg) {
  const id = 'hc_court', P = HC_PLAN[id], { W, D, H } = P, at = HC_AT[id];
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'desert_in'; R.surface = 'stone';
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const body = MAT.plaster('#f0cca4'), stone = wears(id, 'stone', () => MAT.stone('sand')), dfr = MAT.paint('#7a5a3a', 0.5);
  shellOf(B, { W, D, H, floor: MAT.tiles('#e2c69c', '#d6b88c', '#a88a64', false, 3), body, dado: MAT.paint('#c86a3a', 0.6),
    left: [{ kind: 'door', at: P.mbath.z, w: 1.5, h: 2.5, y0: 0, frame: dfr, view: darkView() }, { kind: 'door', at: P.wbath.z, w: 1.5, h: 2.5, y0: 0, frame: dfr, view: darkView() }],
    back: [{ kind: 'window', at: -4.2, w: 1.0, h: 1.2, y0: 1.6, curtain: '#f2e2c8' }, { kind: 'window', at: 3.4, w: 1.0, h: 1.2, y0: 1.6, curtain: '#f2e2c8' }],
    east: [{ at: P.bar.z, w: 1.6 }], south: [{ at: P.gate.x, w: 2.0 }] });
  reg0(reg, id);
  // the baths' doors (S29's two in the west wall, the men's north, the women's south): a painted sign over each, a tiled
  // mat before it, a look at the doorway (ROOMS-161: the owner remembers them; they read as bath doors from play)
  for (const [z, w, key, mat] of [[P.mbath.z, "MEN'S BATH", 'hc_mdoor', '#2f6a7a'], [P.wbath.z, "WOMEN'S BATH", 'hc_wdoor', '#3a8a9a']]) {
    // (ROOMS-161 fixes 17.12, review161 §12: a quarter larger, read at play distance; `?rooms161=old` as it was)
    const ss = ROOMS161 ? 1.25 : 1;
    k.add(plane(1.7 * ss, 0.5 * ss), MAT.map(signTex([w, '~ ~ ~'], mat, '#f2ead6', 320, 96), 0.7), LX + 0.03, 2.9 + (ss - 1) * 0.2, z, Math.PI / 2);
    k.at(LX + 1.0, 0, z, Math.PI / 2, () => rug(k, 1.4, 1.1, [mat, '#f2ead6', '#e8b84a', mat, '#f2ead6'], key === 'hc_mdoor' ? 11 : 12));
    lookOf(B, reg, id, key, LX + 0.1, z, LX + 1.9, z, 2.2);
  }
  // the pilasters along the back wall (S29's north wall posts)
  for (const x of [-6.46, -1.86, 0.54, 6.14]) { k.add(rbox(0.55, H - 0.1, 0.3, 0.04), body, x, (H - 0.1) / 2, BZ + 0.15); B.col(x, BZ + 0.15, 0.28, 0.16, H, { noStand: true }); }
  // ---- the fountain in the middle (S29's raised square basin, 5.2 m): dry, sand in it to the first step
  const FX = -0.21, FZc = 0.59, FS = 5.2, rim = 0.32, rh = 0.5;
  for (const [x, z, w, d] of [[FX, FZc - FS / 2 + rim / 2, FS, rim], [FX, FZc + FS / 2 - rim / 2, FS, rim], [FX - FS / 2 + rim / 2, FZc, rim, FS - 2 * rim], [FX + FS / 2 - rim / 2, FZc, rim, FS - 2 * rim]]) {
    k.add(rbox(w, rh, d, 0.04), stone, x, rh / 2, z); B.col(x, z, w / 2, d / 2, rh);
  }
  k.add(rbox(FS - 2 * rim + 0.02, 0.22, FS - 2 * rim + 0.02, 0.02), MAT.flat('#e8cc98', 0.95), FX, 0.11, FZc);   // (the sand)
  B.col(FX, FZc, FS / 2 - rim, FS / 2 - rim, 0.22);
  // the centre: a stepped plinth, a bowl and the spout (S29's tall middle)
  k.add(rbox(1.5, 0.7, 1.5, 0.05), stone, FX, 0.35, FZc); k.add(rbox(1.1, 0.4, 1.1, 0.05), stone, FX, 0.9, FZc);
  k.add(lathe([[0.001, 0], [0.18, 0], [0.12, 0.25], [0.55, 0.45], [0.62, 0.52], [0.5, 0.5], [0.001, 0.36]], 18), stone, FX, 1.1, FZc);
  k.add(cyl(0.09, 0.11, 0.7, 10), stone, FX, 1.95, FZc); k.add(sphere(0.16, 10, 8), MAT.paint('#2f7a9a', 0.4), FX, 2.36, FZc);
  B.col(FX, FZc, 0.76, 0.76, 2.4, { noStand: true });
  lookOf(B, reg, id, 'hc_fountain', FX, FZc, FX + FS / 2 + 0.7, FZc + 1.0, 3.6);
  keep(B, reg, id, 'fountain', FX, FZc, FS / 2, FS / 2);
  // (PEOPLE-162: Old Fenn with his broom at the basin's north rim, S29's Fountain spot, facing it and the room; out of
  //  the fountain look's way)
  reg[id].npcSpots.ih_hcfenn = { x: B.cx + 1.3, z: B.cz + FZc - FS / 2 - 1.0, a: -0.44 };   // (1 m off the rim: his broom clears it as he turns)
  // ---- the west walk: stone benches along the wall between the baths' doors
  for (const [z0, z1] of [[BZ + 0.5, P.mbath.z - 1.1], [P.mbath.z + 1.1, P.wbath.z - 1.1]]) {
    const z = (z0 + z1) / 2, l = z1 - z0;
    k.add(rbox(0.55, 0.44, l, 0.04), stone, LX + 0.3, 0.22, z); B.col(LX + 0.3, z, 0.28, l / 2, 0.44, { block: true });
    for (let i = 0; i < Math.floor(l / 1.8); i++) k.add(rbox(0.42, 0.06, 0.7, 0.03), MAT.cloth(['#c8452f', '#2f7a9a', '#e8b84a'][i % 3], '#f2e6d0'), LX + 0.32, 0.47, z0 + 0.9 + i * 1.8);
  }
  // ---- the raised beds with palms (S29's corner blocks: north-west, north-east), plants by the bar's door
  // (flush with the walls, the bench and the pilaster beside them: no slot a body could wedge in)
  raisedBed(B, -7.62, BZ + 0.95, 1.8, 1.9, 0.6, { stone }); k.at(-7.62, 0.6, BZ + 0.95, 0.6, () => palm(k, 3.0, 1.0)); keep(B, reg, id, 'bed', -7.62, BZ + 0.95, 0.9, 0.95);
  raisedBed(B, 7.76, BZ + 0.95, 2.68, 1.9, 0.6, { stone }); k.at(7.76, 0.6, BZ + 0.95, 2.1, () => palm(k, 3.2, 1.0)); keep(B, reg, id, 'bed', 7.76, BZ + 0.95, 1.34, 0.95);
  for (const z of [P.bar.z - 1.5, P.bar.z + 1.4]) B.put(RX - 0.5, z, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.3, potColor: '#c86a3a' }));
  // the south-west corner (S29's stepped block): jars stacked on two stone steps
  k.add(rbox(2.0, 0.3, 1.2, 0.03), stone, -8.1, 0.15, FZ - 0.6); k.add(rbox(1.2, 0.3, 0.6, 0.03), stone, -8.5, 0.45, FZ - 0.3);
  B.col(-8.1, FZ - 0.6, 1.0, 0.6, 0.6, { block: true });
  for (const [x, y, z, c] of [[-8.75, 0.3, FZ - 0.95, '#c86a3a'], [-8.05, 0.3, FZ - 0.95, '#d8a050'], [-7.4, 0.3, FZ - 0.95, '#a85030'], [-8.6, 0.6, FZ - 0.3, '#c87a4a']]) k.at(x, y, z, 0, () => amphora(k, c, 0.6));
  // ---- the street gate (south rim): barred, new planks stacked by it (outside, the guest wing is under repair)
  {
    const gx = P.gate.x, gz = FZ + 0.2, m = MAT.planks('honey');
    for (const s of [-1, 1]) k.add(rbox(0.95, 1.5, 0.07, 0.01), m, gx + s * 0.49, 0.8, gz);
    k.add(rbox(2.1, 0.12, 0.06, 0.01), MAT.wood('dark'), gx, 1.0, gz - 0.07, 0, { rz: 0.0 });
    k.add(rbox(2.1, 0.12, 0.06, 0.01), MAT.wood('dark'), gx, 0.5, gz - 0.07);
    for (const s of [-1, 1]) k.add(rbox(0.06, 0.2, 0.08, 0.01), MAT.iron(), gx + s * 0.85, 1.0, gz - 0.11);
    for (let i = 0; i < 5; i++) k.add(rbox(2.4, 0.05, 0.22, 0.01), m, gx - 2.3, 0.03 + i * 0.055, FZ - 0.3, (i % 2) * 0.04);
    B.col(gx - 2.3, FZ - 0.3, 1.25, 0.3, 0.3, { block: true });
    lookOf(B, reg, id, 'hc_gate', gx, FZ - 0.1, gx, FZ - 1.2, 1.4);
  }
  // (ROOMS-161, "no big empty box": what the courtyard is used for, round the fountain and along its walls)
  for (const [x, z, c] of [[FX - FS / 2 - 0.6, FZc - FS / 2 - 0.5, '#e8343a'], [FX + FS / 2 + 0.6, FZc - FS / 2 - 0.5, '#f2c94c'], [FX - FS / 2 - 0.6, FZc + FS / 2 + 0.5, '#ffffff'], [FX + FS / 2 + 0.6, FZc + FS / 2 + 0.5, '#8f4fc1']]) B.put(x, z, 0, (kk) => flowerTub(kk, { r: 0.36, color: '#c86a3a', flowers: [c, '#f2c94c', c], kind: 'tulip', seed: Math.round(x + z) }));
  B.put(6.0, -1.9, 0.3, (kk) => cafeSet(kk, { cloth: '#2f7a9a' })); keep(B, reg, id, 'table', 6.0, -1.9, 1.1, 1.1);
  B.put(3.3, BZ + 0.75, 0, (kk) => handCart(kk, { load: 'sacks', pal: 'honey', seed: 5 }));
  for (const [x, c] of [[-1.3, '#c86a3a'], [-0.8, '#a85030'], [1.3, '#d8a050']]) B.put(x, BZ + 0.45, 0, (kk) => amphora(kk, c, 0.75));
  B.put(-4.2, BZ + 0.3, 0, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  B.put(-3.6, FZ - 0.35, 0, (kk) => bench(kk, { w: 2.0, pal: 'dark' }));
  B.put(-0.6, FZ - 0.35, 0, (kk) => planterBox(kk, { w: 1.8, d: 0.5, h: 0.42, pal: 'dark', seed: 7 }));
  B.put(RX - 0.4, 1.2, 0, (kk) => basket(kk, { r: 0.26, fill: '#e8dcc0' }) || { r: 0.28, top: 0.4 });
  // a stone trough by the gate's lane, a bucket on its rim (the water carried in from the well outside)
  k.add(rbox(1.8, 0.6, 0.6, 0.05), stone, 5.6, 0.3, 3.9);
  // (WATER-1812: the trough's water Citadel's still water, flush over the stone's top; `?water1812=old`: the glass slab)
  if (W1812) k.add(stillRect(1.5, 0.32), stillWater('roomDark'), 5.6, 0.606, 3.9); else k.add(rbox(1.5, 0.02, 0.32, 0.01), MAT.glass('#5fb8d0', 0.8), 5.6, 0.612, 3.9);
  B.col(5.6, 3.9, 0.9, 0.3, 0.6, { block: true }); k.add(cyl(0.15, 0.12, 0.26, 12, true), MAT.wood('honey'), 6.85, 0.13, 3.75);
  for (const z of [P.mbath.z, P.wbath.z]) for (const s of [-1, 1]) sconce(k, LX, z + s * 1.25, Math.PI / 2, 2.2);
  sconce(k, -6.4, BZ, 0); sconce(k, 2.6, BZ, 0);
  B.light('#fff0d8', 2.0, 12, 0, 3.4, 0);
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.bar.z, r: 0.85, room: 'ih_hacienda' });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + P.mbath.z, r: 0.8, room: 'hc_mbath' });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + P.wbath.z, r: 0.8, room: 'hc_wbath' });
  R.spawn = { x: B.cx + RX - 1.6, z: B.cz + P.bar.z, a: -Math.PI / 2 };
  R.entries = { ih_hacienda: { ...R.spawn }, hc_mbath: { x: B.cx + LX + 1.5, z: B.cz + P.mbath.z, a: Math.PI / 2 }, hc_wbath: { x: B.cx + LX + 1.5, z: B.cz + P.wbath.z, a: Math.PI / 2 } };
  return B.finish();
}

// ================================================================ the baths (S25, S30): one shell, two insides
// (S25's and S30's plans: a raised step along the west and north walls, the pool sunk in the middle of the floor, the door
//  in the east wall. Ours: the step 0.15 m, the benches and the shelves on it; the pool's rim low, its water at the floor)
const BAND = 0.15, SANDSTEP = texround('bathstep');
function bathShell(B, id, reg, { wall, dado }) {
  const P = HC_PLAN[id], { W, D, H } = P, k = B.k, LX = -W / 2, BZ = -D / 2, FZ = D / 2, RX = W / 2;
  shellOf(B, { W, D, H, floor: MAT.tiles('#e8e0d0', '#d8ccb8', '#7a8a8a', true, 6), body: MAT.plaster(wall), dado: MAT.paint(dado, 0.4),
    back: [{ kind: 'window', at: -1.6, w: 1.4, h: 0.9, y0: 2.3, curtain: '#f2e2c8' }, { kind: 'window', at: 2.2, w: 1.4, h: 0.9, y0: 2.3, curtain: '#f2e2c8' }],
    east: [{ at: P.door.z, w: 1.5 }] });
  reg0(reg, id);
  // the step: along the west wall, and along the north wall to 1 m short of the east wall
  // (TEXROUND-2312, ?texround2312=old-bathstep: in sand; the blue was Twinsen's tunic's, and his outline was lost on it)
  const band = SANDSTEP ? MAT.tiles('#dfc49a', '#ece0c8', '#9a8264', true, 4) : MAT.tiles('#5fb0c8', '#e8f0ec', '#3a6a7a', true, 4);
  for (const [x0, x1, z0, z1] of [[LX, LX + 1.75, BZ, FZ], [LX + 1.75, RX - 1.0, BZ, BZ + 0.9]]) {
    k.add(rbox(x1 - x0, BAND, z1 - z0, 0.02), band, (x0 + x1) / 2, BAND / 2, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + 0.03, (z1 - z0) / 2 + 0.03, BAND);
  }
  // the way back: a mat inside the door and a board on a post beside it, toward the camera (the door is in the low near rim)
  k.at(RX - 1.1, 0, P.door.z, Math.PI / 2, () => rug(k, 1.4, 1.1, [dado, '#f2ead6', '#e8b84a', dado, '#f2ead6'], 13));
  k.at(RX - 0.35, 0, P.door.z - 1.15, 0, () => { k.add(cyl(0.04, 0.05, 1.7, 6), MAT.wood('dark'), 0, 0.85, 0); k.add(rbox(1.1, 0.36, 0.04, 0.01), MAT.wood('dark'), -0.3, 1.5, 0.03); k.add(plane(1.0, 0.28), MAT.map(signTex(['TO THE COURTYARD'], dado, '#f2ead6', 288, 80), 0.7), -0.3, 1.5, 0.055); });
  B.col(RX - 0.35, P.door.z - 1.15, 0.06, 0.06, 1.7, { noStand: true });
  const R = B.room;
  R.view = 12; R.follow = 0.7; R.music = 'desert_in'; R.surface = 'stone';
  R.exits.push({ x: B.cx + RX - 0.45, z: B.cz + P.door.z, r: 0.85, room: 'hc_court' });
  R.spawn = { x: B.cx + RX - 1.5, z: B.cz + P.door.z, a: -Math.PI / 2 };
  R.entries = { hc_court: { ...R.spawn } };
  return P;
}
// a pool's square rim (outer w × d centred x, z), rh high; solid: he does not stand on it
function poolRim(B, x, z, w, d, rh, rim = 0.28) {
  const k = B.k, m = wears(B.room.id, 'stone', () => MAT.stone('sand'));
  for (const [px, pz, pw, pd] of [[x, z - d / 2 + rim / 2, w, rim], [x, z + d / 2 - rim / 2, w, rim], [x - w / 2 + rim / 2, z, rim, d - 2 * rim], [x + w / 2 - rim / 2, z, rim, d - 2 * rim]]) { k.add(rbox(pw, rh, pd, 0.03), m, px, rh / 2, pz); B.col(px, pz, pw / 2, pd / 2, rh); }
}
// benches, towels, plants: what both baths have (on the step: y BAND)
function bathDress(B, reg, id, { cloth, lockers = false }) {
  const P = HC_PLAN[id], { W, D } = P, k = B.k, LX = -W / 2, BZ = -D / 2, FZ = D / 2, RX = W / 2, y = BAND;
  B.put(LX + 0.32, -1.6, Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }), { y });
  B.put(LX + 0.32, 1.6, Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }), { y });
  keep(B, reg, id, 'bench', LX + 0.32, 0, 0.25, 2.5);
  if (lockers) { for (const x of [RX - 2.6, RX - 1.6]) B.put(x, BZ + 0.3, 0, (kk) => locker(kk, { w: 0.9, d: 0.5, h: 1.95, color: '#5a7a7a' }), { y }); keep(B, reg, id, 'lockers', RX - 2.1, BZ + 0.3, 1.0, 0.3); }
  else { B.put(RX - 2.1, BZ + 0.24, 0, (kk) => goodsShelf(kk, { w: 1.5, h: 1.9, d: 0.38, rows: 4, pal: 'pale', goods: (q, w, yy) => { for (let i = 0; i < 3; i++) q.add(rbox(w / 3 - 0.06, 0.18, 0.3, 0.04), MAT.cloth(cloth, '#f4f0e6'), -w / 2 + (i + 0.5) * w / 3, yy + 0.09, 0.01); } }), { y }); keep(B, reg, id, 'shelf', RX - 2.1, BZ + 0.24, 0.8, 0.2); }
  B.put(LX + 0.6, BZ + 0.6, 0, (kk) => pottedPlant(kk, { kind: 'leafy', s: 1.5, potColor: '#3a8a9a' }), { y });
  B.put(LX + 0.6, FZ - 0.6, 0, (kk) => pottedPlant(kk, { kind: 'spiky', s: 1.2, potColor: '#3a8a9a' }), { y });
  for (let i = 0; i < 3; i++) k.at(RX - 0.45, 0, FZ - 0.6 - i * 0.5, 0, () => basket(k, { r: 0.2, fill: i ? '#f2ead6' : cloth }));
  B.col(RX - 0.45, FZ - 1.1, 0.25, 0.75, 0.4, { block: true });
  B.light('#fff0e0', 2.8, 10, 0, 2.8, 0);
}

function wbath(scene, physics, reg) {
  const id = 'hc_wbath', at = HC_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), k = B.k;
  const P = bathShell(B, id, reg, { wall: '#f2e2d6', dado: '#3a8a9a' });
  // the pool in the middle of the floor (S25's sunken square, 3.3 × 3.5 m), still filled: a low rim, the water at the floor
  const PX = 0.4, PZ = 0.0, PW = 3.6, PD = 3.8, RH = 0.22;
  poolRim(B, PX, PZ, PW, PD, RH);
  k.add(rbox(PW - 0.54, 0.02, PD - 0.54, 0.01), MAT.tiles('#3a8aa8', '#4a9ab8', '#2a5a6a', false, 4), PX, 0.01, PZ);
  // (WATER-1812: the pool's water and the bucket's Citadel's still water over the tiles' colour; `?water1812=old`: the glass)
  if (W1812) k.add(stillRect(PW - 0.56, PD - 0.56), stillWater('pool'), PX, 0.15, PZ);
  else k.add(plane(PW - 0.56, PD - 0.56), MAT.glass('#5fb8d0', 0.75), PX, 0.15, PZ, 0, { rx: -Math.PI / 2 });
  B.col(PX, PZ, PW / 2 - 0.27, PD / 2 - 0.27, 0.62, { block: true, seeThrough: true });
  // the steps down into it on the east side, a brass rail; a bucket by the rim (water carried in)
  for (const s of [-1, 1]) k.add(cyl(0.025, 0.025, 0.7, 6), MAT.brass(), PX + PW / 2 - 0.14, RH + 0.3, PZ + s * 0.35);
  k.add(cyl(0.025, 0.025, 0.72, 6), MAT.brass(), PX + PW / 2 - 0.14, RH + 0.64, PZ, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.18, 0.15, 0.3, 12, true), MAT.wood('honey'), PX + PW / 2 + 0.4, 0.15, PZ + 1.3);
  if (W1812) k.add(stillDisc(0.16, 12), stillWater('pool'), PX + PW / 2 + 0.4, 0.275, PZ + 1.3); else k.add(cyl(0.16, 0.16, 0.01, 12), MAT.glass('#5fb8d0', 0.7), PX + PW / 2 + 0.4, 0.27, PZ + 1.3);
  for (const [x, z, c] of [[PX - PW / 2 + 0.14, PZ - PD / 2 + 0.14, '#3a8a9a'], [PX + PW / 2 - 0.14, PZ - PD / 2 + 0.14, '#f4a0c8'], [PX - PW / 2 + 0.14, PZ + PD / 2 - 0.14, '#e8c088']]) jar(k, x, RH, z, 'jar', c, 1.1);
  keep(B, reg, id, 'pool', PX, PZ, PW / 2, PD / 2);
  lookOf(B, reg, id, 'hc_wpool', PX, PZ, PX + PW / 2 + 0.8, PZ - 0.6, 3.0);
  if (ROOMS161) {
    // (ROOMS-161 fixes 17.12, review161 §4: where the pool's water comes from. The Hacienda's own line, run up from
    //  Kesh's pump since it turns again (text/desert73.js ih_hacowner_wet), comes in through the back wall: a valve wheel
    //  and its plate; down the wall onto the step, along the floor in a tiled gutter to a brass spout on the pool's north
    //  rim, running. The overflow leaves by a lip in the south rim, along a gutter to the drain)
    const cu = MAT.paint('#b8743a', 0.35), br = MAT.brass(), wet = MAT.glass('#bfe8f4', 0.55), gut = MAT.tiles('#3a8aa8', '#4a9ab8', '#2a5a6a', false, 2);
    const x = PX - 0.6, BW = -P.D / 2, zs = BW + 0.9, zr = PZ - PD / 2, Y = 1.3, rp = 0.055;
    k.add(cyl(0.1, 0.1, 0.05, 14), br, x, Y, BW + 0.03, 0, { rx: Math.PI / 2 });
    k.add(cyl(rp, rp, 0.14, 10), cu, x, Y, BW + 0.1, 0, { rx: Math.PI / 2 });
    k.add(sphere(rp * 1.3, 10, 8), cu, x, Y, BW + 0.17);
    k.add(cyl(rp, rp, Y - BAND - 0.05, 10), cu, x, (Y + BAND + 0.05) / 2, BW + 0.17);
    k.at(x, Y - 0.35, BW + 0.17, 0, () => { k.add(cyl(0.05, 0.05, 0.12, 8), br, 0, 0, 0.06, 0, { rx: Math.PI / 2 }); k.add(torus(0.13, 0.016, 6, 18), MAT.paint('#a8302a', 0.5), 0, 0, 0.13); for (let i = 0; i < 4; i++) k.add(rbox(0.24, 0.016, 0.016, 0.004), MAT.paint('#a8302a', 0.5), 0, 0, 0.13, 0, { rz: i * Math.PI / 4 }); });
    k.add(plane(0.5, 0.16), MAT.map(signTex(['KESH LINE'], '#2f6a7a', '#f2ead6', 192, 64), 0.7), x - 0.38, Y - 0.18, BW + 0.02);
    // along the step, down its edge, along the floor in its gutter, up the rim's face, over it: the spout
    k.add(cyl(rp, rp, zs - BW - 0.17, 10), cu, x, BAND + 0.05, (BW + 0.17 + zs) / 2, 0, { rx: Math.PI / 2 });
    k.add(cyl(rp, rp, BAND + 0.02, 10), cu, x, (BAND + 0.05) / 2 + 0.02, zs + 0.03);
    k.add(rbox(0.22, 0.012, zr - zs - 0.06, 0.004), gut, x, 0.006, (zs + zr) / 2);
    k.add(cyl(rp, rp, zr - zs - 0.1, 10), cu, x, 0.045, (zs + zr) / 2 - 0.02, 0, { rx: Math.PI / 2 });
    // (the copper to the rim; a brass standpipe on it, its neck bent over the water: the spout)
    const zp = zr - 0.08, GR = 0.22, top = RH + 0.55, zm = zp + 2 * GR;
    k.add(cyl(rp, rp, RH, 10), cu, x, RH / 2 + 0.02, zp);
    k.add(cyl(rp * 1.5, rp * 1.5, 0.05, 12), br, x, RH + 0.02, zp);
    k.add(cyl(rp, rp, top - RH, 10), br, x, (top + RH) / 2, zp);
    k.add(new THREE.TorusGeometry(GR, rp, 8, 14, Math.PI), br, x, top, zp + GR, Math.PI / 2);
    k.add(lathe([[rp, 0], [rp * 1.6, -0.04], [rp * 1.7, -0.08], [rp * 1.2, -0.09]], 12), br, x, top, zm);
    k.add(cyl(0.03, 0.045, top - 0.24, 8), wet, x, (top - 0.09 + 0.15) / 2, zm);
    k.add(torus(0.13, 0.014, 4, 18), wet, x, 0.153, zm, 0, { rx: Math.PI / 2 });
    k.add(torus(0.25, 0.011, 4, 20), wet, x, 0.152, zm, 0, { rx: Math.PI / 2 });
    // the overflow: a brass lip in the south rim, the gutter to a drain by the floor's middle
    const zo = PZ + PD / 2, xo = PX + 0.9, zd = zo + 1.15;
    k.add(rbox(0.22, 0.03, 0.34, 0.01), br, xo, RH - 0.03, zo - 0.12);
    k.add(rbox(0.16, 0.01, 0.3, 0.004), wet, xo, RH - 0.01, zo - 0.12);
    k.add(rbox(0.2, 0.012, zd - zo - 0.1, 0.004), gut, xo, 0.006, (zo + zd) / 2 - 0.05);
    k.add(rbox(0.14, 0.006, zd - zo - 0.12, 0.002), wet, xo, 0.014, (zo + zd) / 2 - 0.05);
    k.add(cyl(0.16, 0.16, 0.014, 16), MAT.iron(), xo, 0.008, zd);
    for (let i = -2; i <= 2; i++) k.add(rbox(0.24 - Math.abs(i) * 0.04, 0.006, 0.02, 0.002), MAT.flat('#1a2226', 0.9), xo, 0.017, zd + i * 0.05);
  }
  bathDress(B, reg, id, { cloth: '#f4a0c8' });
  // (PEOPLE-162: Mirra on the west step between its benches, facing the pool, her bucket beside her)
  reg[id].npcSpots.ih_hcmirra = { x: B.cx - P.W / 2 + 1.45, z: B.cz + 0.25, a: Math.PI / 2 };
  k.add(cyl(0.17, 0.14, 0.28, 12, true), MAT.wood('honey'), -P.W / 2 + 1.25, BAND + 0.14, 0.88);
  if (W1812) k.add(stillDisc(0.155, 12), stillWater('pool'), -P.W / 2 + 1.25, BAND + 0.255, 0.88); else k.add(cyl(0.155, 0.155, 0.01, 12), MAT.glass('#5fb8d0', 0.7), -P.W / 2 + 1.25, BAND + 0.25, 0.88);   // (WATER-1812)
  for (const [x, z] of [[PX - PW / 2 - 0.5, PZ + PD / 2 + 0.5], [PX + PW / 2 + 0.5, PZ + PD / 2 + 0.5]]) B.put(x, z, 0, (kk) => flowerTub(kk, { r: 0.26, color: '#3a8a9a', kind: 'tulip', seed: Math.round(x * 5) }));
  B.put(-1.2, P.D / 2 - 0.35, 0, (kk) => chest(kk, { w: 1.0, pal: 'pale', band: MAT.paint('#3a8a9a', 0.5) }));
  jarShelf(k, 0.4, 1.7, -P.D / 2 + 0.15, 0, 1.2, 3);
  // a screen of three panels on the step, the women's side
  for (let i = 0; i < 3; i++) k.add(rbox(0.7, 1.7, 0.05, 0.02), MAT.cloth('#c8a0f4', '#f2ead6'), -2.6 + i * 0.66, BAND + 0.85, -P.D / 2 + 0.3 + (i % 2) * 0.12, (i % 2 ? -0.3 : 0.3));
  B.col(-1.95, -P.D / 2 + 0.36, 1.05, 0.22, BAND + 1.7, { noStand: true });
  return B.finish();
}

function mbath(scene, physics, reg) {
  const id = 'hc_mbath', at = HC_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  const P = bathShell(B, id, reg, { wall: '#e8dccc', dado: '#2f6a7a' });
  // the pool in the middle (S30's), drained: a rim he steps over, the dry tiled bottom, the lift in it (S30's SecretEntrance)
  const L = P.lift, PX = 0.15, PZ = 0.1, PW = 4.0, PD = 4.0, RH = 0.32, rim = 0.3;
  poolRim(B, PX, PZ, PW, PD, RH, rim);
  k.add(rbox(PW - 2 * rim + 0.02, 0.02, PD - 2 * rim + 0.02, 0.005), MAT.tiles('#7aa8b0', '#8ab4ba', '#4a6a70', false, 4), PX, 0.01, PZ);
  for (const [x, z, a] of [[PX + 1.0, PZ - 1.1, 0.4], [PX + 0.9, PZ + 1.3, -0.7]]) k.add(rbox(1.0, 0.004, 0.03, 0.001), MAT.flat('#3a4a4a', 0.9), x, 0.03, z, a);
  // the lift: a round iron plate, a rail on its back half, a lever post; walked onto, it goes down
  const iron = MAT.iron();
  // (ROOMS-161 fixes 17.12, review161 §5: the guard read as a black cage, nothing. Its posts painted the baths' teal, a
  //  brass handrail, a striped ring round the plate, the lift's plate on the rail: it is the lift's guard)
  const post = ROOMS161 ? MAT.paint('#2f6a7a', 0.45) : iron, rail = ROOMS161 ? MAT.brass() : iron;
  k.add(cyl(0.72, 0.72, 0.06, 24), MAT.plates('#5a5c64'), L.x, 0.03, L.z);
  k.add(new THREE.TorusGeometry(0.72, 0.035, 6, 28), MAT.brass(), L.x, 0.06, L.z, 0, { rx: Math.PI / 2 });
  for (let i = 0; i <= 6; i++) { const a = Math.PI * (0.5 + i / 6); k.add(cyl(0.025, 0.025, 0.95, 6), post, L.x + Math.sin(a) * 0.68, 0.5, L.z + Math.cos(a) * 0.68); }
  k.add(new THREE.TorusGeometry(0.68, 0.03, 6, 20, Math.PI), rail, L.x, 0.98, L.z, Math.PI, { rx: Math.PI / 2 });   // (the back half, over the posts)
  if (ROOMS161) {
    const stripes = canvasTex(128, 128, (x, w, h) => { for (let i = -8; i < 16; i++) { x.fillStyle = i % 2 ? '#e8b830' : '#2a2a2e'; x.beginPath(); x.moveTo(i * 16, 0); x.lineTo(i * 16 + 16, 0); x.lineTo(i * 16 + 16 - 128, h); x.lineTo(i * 16 - 128, h); x.closePath(); x.fill(); } });
    k.add(new THREE.RingGeometry(0.76, 0.9, 32), MAT.map(stripes, 0.8), L.x, 0.024, L.z, 0, { rx: -Math.PI / 2 });
    k.add(new THREE.TorusGeometry(0.68, 0.02, 6, 20, Math.PI), post, L.x, 0.55, L.z, Math.PI, { rx: Math.PI / 2 });
    k.at(L.x + 0.04, 0.76, L.z - 0.5, 0, () => { k.add(rbox(0.84, 0.36, 0.03, 0.01), MAT.wood('dark'), 0, 0, 0); k.add(plane(0.78, 0.31), MAT.map(signTex(['LIFT', 'TO THE CISTERN'], '#2f6a7a', '#f2ead6', 256, 96), 0.7), 0, 0, 0.017); });
  }
  k.add(cyl(0.05, 0.06, 1.0, 8), post, L.x - 0.55, 0.5, L.z - 0.4); k.add(cyl(0.02, 0.02, 0.45, 6), rail, L.x - 0.55, 1.1, L.z - 0.32, 0, { rx: -0.6 }); k.add(sphere(0.06, 8, 6), MAT.flat('#a01818', 0.6), L.x - 0.55, 1.3, L.z - 0.2);
  B.col(L.x - 0.55, L.z - 0.4, 0.08, 0.08, 1.0, { noStand: true });
  // the repair left in the dry pool: a ladder laid flat, a bucket, a lamp on the floor
  k.add(rbox(0.5, 0.06, 2.0, 0.01), MAT.wood('honey'), PX + 1.2, 0.04, PZ - 0.2, 0.1);
  k.add(cyl(0.17, 0.14, 0.28, 12, true), MAT.paint('#8a8a8a', 0.5), PX - 1.3, 0.14, PZ - 1.2);
  k.add(sphere(0.09, 8, 6), MAT.glow('#ffe0a0', '#ffb040', 1.2), PX + 0.5, 0.1, PZ - 1.35);
  keep(B, reg, id, 'pool', PX, PZ, PW / 2, PD / 2);
  lookOf(B, reg, id, 'hc_mpool', L.x, L.z, L.x + 1.3, L.z + 0.5, 1.9);
  bathDress(B, reg, id, { cloth: '#3a6a8a', lockers: true });
  B.put(-1.1, -P.D / 2 + 0.42, 0, (kk) => workbench(kk, { w: 2.0, d: 0.7, h: 0.9 }), { y: BAND });
  k.at(-1.1, 1.3, -P.D / 2 + 0.03, 0, () => toolBoard(k, 1.8, 0.8));
  // (PEOPLE-162: Dov at the bench's west end, facing it, clear of the pool and its lift plate)
  reg[id].npcSpots.ih_hcdov = { x: B.cx - 2.45, z: B.cz - 3.1, a: 2.34 };
  B.put(1.0, -P.D / 2 + 0.5, 0.3, (kk) => boxStack(kk, { n: 3, seed: 4, w: 0.55 }) || { hw: 0.32, hd: 0.32, top: 1.2 }, { y: BAND });
  B.put(0.8, P.D / 2 - 0.35, 0, (kk) => chest(kk, { w: 1.0, pal: 'dark' }));
  R.exits.push({ x: B.cx + L.x, z: B.cz + L.z, r: 0.5, room: 'hc_secret' });
  R.entries.hc_secret = { x: B.cx + L.x + 1.15, z: B.cz + L.z, a: Math.PI / 2 };
  return B.finish();
}

// ================================================================ under the baths (S32)
// (S32's plan: the stone floor fills the west and the middle; the water runs down the east side and along the south,
//  and a lower landing (`esmer_platform`) reaches into it where the boat lies; the lift shaft stands north of the landing;
//  the way west to the Temple's ship hall opens in the west wall. Ours: the floor Q high over the water, the landing a
//  step lower; the way west shut by a grille, the lift the way back up)
function secret(scene, physics, reg) {
  const id = 'hc_secret', P = HC_PLAN[id], { W, D, H, Q } = P, at = HC_AT[id];
  const B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'cave'; R.surface = 'stone';
  R.indoor = { sun: 0.22, hemi: 0.5 };
  const LX = -W / 2, RX = W / 2, BZ = -D / 2, FZ = D / 2;
  const rock = wears(id, 'wall', () => MAT.stone('grey')), quayM = wears(id, 'floor', () => MAT.stone('sand')), capS = wears(id, 'cap', () => MAT.stone('grey', 1.2)), water = MAT.flat('#1c4650', 0.12), DK = 0.25;
  shellOf(B, { W, D, H, floor: water, body: rock, dado: MAT.rubble('grey'), cap: capS,
    left: [{ kind: 'door', at: P.passage.z, w: 2.2, h: 3.0, y0: 0, frame: capS, view: darkView() }] });
  reg0(reg, id);
  // the floor (walkable, Q high), the landing (DK), and the water (a solid he stops at, never stands on)
  const CX = 4.04, CZ = 8.65, DX = -2.56, DZ0 = -1.85, DZ1 = 3.65;
  const floors = [[LX, CX, BZ, DZ0, Q], [LX, DX, DZ0, FZ, Q], [DX, CX, DZ1, CZ, Q], [DX, CX, DZ0, DZ1, DK], [7.54, RX, BZ, -7.5, Q]];
  for (const [x0, x1, z0, z1, top] of floors) {
    k.add(rbox(x1 - x0, top + 0.1, z1 - z0, 0.03), top === DK ? MAT.planks('dark') : quayM, (x0 + x1) / 2, (top - 0.1) / 2, (z0 + z1) / 2);
    B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2 + 0.06, (z1 - z0) / 2 + 0.06, top);   // (6 cm over each seam: no crack between two)
  }
  for (const [x0, x1, z0, z1] of [[CX, RX, -7.5, FZ], [CX, 7.54, BZ, -7.5], [DX, CX, CZ, FZ]]) B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, Q + 0.5, { block: true, seeThrough: true, noBall: true });
  // the landing's posts and the edge stones along the water
  for (const x of [DX + 0.1, CX - 0.1]) for (const z of [DZ0 + 0.1, DZ1 - 0.1]) k.add(rbox(0.16, 0.3, 0.16, 0.02), MAT.wood('dark'), x, DK + 0.1, z);
  // ---- the lift: its cage on the floor north of the landing, the shaft going up into the dark (S32's elevator shaft)
  const L = P.lift, iron = MAT.iron();
  // (ROOMS-161 fixes 17.12, review161 §8: the cage read as a thin black lattice out of the picture. Its frame painted as
  //  the bath's guard upstairs, the head of the shaft with its sheave where the frame ends, a lamp on the landing post,
  //  the board over the way in; the far walls a lighter course of stone at eye height, below)
  const cage = ROOMS161 ? MAT.paint('#2f6a7a', 0.45) : iron, cw = ROOMS161 ? 0.13 : 0.1;
  k.add(cyl(0.72, 0.72, 0.06, 24), MAT.plates('#5a5c64'), L.x, Q + 0.03, L.z);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(cw, H - Q, cw, 0.01), cage, L.x + sx * 0.78, Q + (H - Q) / 2, L.z + sz * 0.55);
  for (const y of [Q + 1.1, Q + 2.4, H - 0.3]) for (const sz of [-1, 1]) k.add(rbox(1.66, 0.06, 0.06, 0.01), cage, L.x, y, L.z + sz * 0.55);
  if (ROOMS161) {
    k.add(rbox(1.8, 0.22, 1.34, 0.03), MAT.wood('dark'), L.x, H - 0.11, L.z);
    k.add(new THREE.TorusGeometry(0.3, 0.05, 8, 20), iron, L.x, H + 0.12, L.z, Math.PI / 2);
    k.add(cyl(0.06, 0.06, 0.4, 8), MAT.brass(), L.x, H + 0.12, L.z, 0, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) k.add(rbox(0.06, 0.32, 0.5, 0.01), iron, L.x + s * 0.2, H + 0.08, L.z);
    k.at(L.x, Q + 2.8, L.z + 0.65, 0, () => { k.add(rbox(1.34, 0.5, 0.04, 0.01), MAT.wood('dark'), 0, 0, 0); k.add(plane(1.26, 0.42), MAT.map(signTex(['LIFT', 'UP TO THE BATHS'], '#efe2c2', '#2f4a50', 288, 96), 0.7), 0, 0, 0.022); });
    k.at(L.x + 0.78 + cw / 2, Q + 1.9, L.z + 0.55, Math.PI / 2, () => { k.add(rbox(0.04, 0.22, 0.04, 0.01), iron, 0, 0.12, 0.04); k.add(cyl(0.09, 0.1, 0.26, 8), MAT.glow('#ffe0a0', '#ffb040', 1.8), 0, -0.06, 0.17); k.add(cyl(0.12, 0.06, 0.06, 8), iron, 0, 0.1, 0.17); k.add(cyl(0.07, 0.07, 0.03, 8), iron, 0, -0.2, 0.17); });
    const band = MAT.plaster('#e2d4b4'), edge = wears(id, 'cap', () => MAT.stone('grey', 1.2)), y0 = Q + 0.8, bh = 1.0, z0 = P.passage.z - 1.25, z1 = P.passage.z + 1.25;
    k.add(rbox(W, bh, 0.04, 0.01), band, 0, y0 + bh / 2, BZ + 0.02);
    for (const [a, b] of [[BZ, z0], [z1, FZ]]) k.add(rbox(0.04, bh, b - a, 0.01), band, LX + 0.02, y0 + bh / 2, (a + b) / 2);
    for (const [a, b] of [[BZ, z0], [z1, FZ]]) k.add(rbox(0.06, 0.06, b - a, 0.01), edge, LX + 0.03, y0 + bh + 0.03, (a + b) / 2);
    k.add(rbox(W, 0.06, 0.06, 0.01), edge, 0, y0 + bh + 0.03, BZ + 0.03);
  }
  k.add(cyl(0.012, 0.012, H - Q - 0.6, 4), MAT.steel(), L.x, Q + (H - Q) / 2 + 0.3, L.z);
  B.col(L.x, L.z - 0.6, 0.85, 0.06, H, { noStand: true });
  // ---- the boat at the landing (S32's Boat at the esmer platform): flat, tied up, dry
  {
    const bx = 5.3, bz = 1.0, m = MAT.planks('dark');
    k.at(bx, 0, bz, 0.04, () => {
      k.add(rbox(1.3, 0.35, 3.4, 0.08), m, 0, 0.16, 0);
      k.add(rbox(1.1, 0.05, 3.2, 0.02), MAT.planks('honey'), 0, 0.32, 0);
      k.add(rbox(1.1, 0.08, 0.3, 0.02), MAT.wood('dark'), 0, 0.42, 0.6); k.add(rbox(1.1, 0.08, 0.3, 0.02), MAT.wood('dark'), 0, 0.42, -0.8);
      k.add(cyl(0.025, 0.025, 2.6, 6), MAT.wood('honey'), 0.3, 0.4, 0.1, 0, { rx: Math.PI / 2 });   // (a pole laid in it)
    });
    for (const z of [DZ0 + 0.6, DZ1 - 0.6]) { k.add(cyl(0.13, 0.15, 0.55, 10), MAT.wood('dark'), CX - 0.2, DK + 0.27, z); k.add(new THREE.TorusGeometry(0.15, 0.04, 6, 12), MAT.cloth('#c8a070', '#8a6a3a'), CX - 0.2, DK + 0.35, z, 0, { rx: Math.PI / 2 }); B.col(CX - 0.2, z, 0.16, 0.16, DK + 0.55, { noStand: true }); }
    for (const z of [-0.2, 2.2]) k.add(cyl(0.02, 0.02, 0.9, 5), MAT.cloth('#c8a070', '#8a6a3a'), CX + 0.3, 0.42, z, 0, { rz: Math.PI / 2 - 0.15 });   // (the lines to the posts)
    lookOf(B, reg, id, 'hc_boat', bx, bz, 3.3, 1.0, 2.4);
  }
  // ---- the passage west toward the Temple (S32's way to S12): a grille chained across; the Temple is not built here
  {
    const z = P.passage.z;
    for (let i = 0; i < 9; i++) k.add(cyl(0.03, 0.03, 2.9 - Q, 6), iron, LX + 0.12, Q + (2.9 - Q) / 2, z - 1.0 + i * 0.25);
    for (const y of [Q + 0.4, Q + 1.4, 2.6]) k.add(rbox(0.06, 0.08, 2.2, 0.01), iron, LX + 0.12, y, z);
    k.add(new THREE.TorusGeometry(0.12, 0.025, 6, 12), MAT.steel(), LX + 0.2, 1.5, z, Math.PI / 2);
    k.add(rbox(0.12, 0.2, 0.14, 0.02), MAT.brass(), LX + 0.22, 1.35, z);
    lookOf(B, reg, id, 'hc_passage', LX + 0.2, z, LX + 1.2, z + 1.2, 1.7);
    k.at(LX + 0.5, Q, z + 1.45, 0, () => { k.add(cyl(0.05, 0.06, 1.8, 6), iron, 0, 0.9, 0); k.add(sphere(0.12, 8, 6), MAT.glow('#ffd090', '#ff9030', 2.0), 0, 1.85, 0); }); B.col(LX + 0.5, z + 1.45, 0.08, 0.08, Q + 1.9, { noStand: true });
  }
  // ---- on the landing: the guard's table (nobody guards it now) and S32's box; on the floor: the cistern's stores
  B.put(2.1, 2.6, 0.2, (kk) => { table(kk, { w: 1.2, d: 0.8, pal: 'dark' }); kk.add(sphere(0.1, 8, 6), MAT.glow('#ffe0a0', '#ffb040', 1.4), 0.3, 0.86, 0); return { hw: 0.62, hd: 0.42, top: 0.78 }; }, { y: DK });
  B.put(2.1, 1.75, 0, (kk) => chair(kk, { pal: 'dark' }), { y: DK });
  B.put(-0.6, 2.8, 0.3, (kk) => cargoCrate(kk, { w: 0.9, h: 0.8, d: 0.9, color: '#4a6e62' }), { y: DK });
  B.put(0.4, 3.05, -0.2, (kk) => cargoCrate(kk, { w: 0.8, h: 0.7, d: 0.8, color: '#8a6a3a' }), { y: DK });
  for (const [x, z] of [[-8.5, -9.3], [-7.7, -9.35], [-8.5, -8.45], [8.4, -9.2], [8.4, -8.3]]) B.put(x, z, 0, (kk) => barrel(kk, { r: 0.36, h: 0.95, pal: 'dark' }), { y: Q });
  for (const [x, s] of [[-5.6, 1], [-3.8, 2]]) B.put(x, BZ + 0.22, 0, (kk) => goodsShelf(kk, { w: 1.6, h: 2.0, d: 0.38, rows: 4, pal: 'dark', seed: 20 + s }), { y: Q });
  k.at(2.6, Q, BZ + 0.3, 0, () => { k.add(rbox(1.6, 0.08, 0.08, 0.01), MAT.wood('dark'), 0, 1.1, 0); for (const x of [-0.75, 0.75]) k.add(rbox(0.08, 1.15, 0.08, 0.01), MAT.wood('dark'), x, 0.57, 0); for (let i = 0; i < 5; i++) k.add(cyl(0.025, 0.025, 2.2, 6), MAT.wood('honey'), -0.55 + i * 0.27, 1.0, 0.18, 0, { rx: -0.35 }); }); B.col(2.6, BZ + 0.4, 0.85, 0.3, Q + 1.4, { noStand: true });
  for (const [x, z, c] of [[-1.4, -8.9, '#4a6e62'], [-2.3, -9.1, '#8a6a3a']]) B.put(x, z, 0.1, (kk) => cargoCrate(kk, { w: 0.85, h: 0.8, d: 0.85, color: c }), { y: Q });
  B.put(-5.5, -0.6, 0, (kk) => handCart(kk, { load: 'sacks', pal: 'dark', seed: 8 }), { y: Q });
  B.put(-8.75, 1.6, Math.PI / 2, (kk) => bench(kk, { w: 1.8, pal: 'dark' }), { y: Q });
  for (const [x, z, s] of [[-8.4, -2.4, 9], [0.0, 8.0, 3]]) B.put(x, z, 0.3, (kk) => { sackPile(kk, { seed: s }); return { hw: 0.55, hd: 0.45, top: 0.6 }; }, { y: Q });
  B.put(-3.9, 4.0, 0, (kk) => barrel(kk, { r: 0.34, h: 0.9, pal: 'honey' }), { y: Q });
  for (const [x, z, s, y] of [[1.8, 6.6, 0.7, 0], [2.6, 6.7, 0.6, 0], [2.1, 6.6, 0.5, 0.7]]) B.put(x, z, 0.2, (kk) => crate(kk, s, { pal: 'pale' }), { y: Q + y, noCol: y > 0 });
  B.col(2.2, 6.65, 0.75, 0.4, Q + 1.2, { noStand: true });
  k.add(new THREE.TorusGeometry(0.28, 0.07, 6, 14), MAT.cloth('#c8a070', '#8a6a3a'), -1.6, Q + 0.07, 5.4, 0, { rx: Math.PI / 2 });
  // light: torches on the walls, two lamp posts, the shaft's
  const torch = (x, z, ry) => k.at(x, 2.4, z, ry, () => { k.add(rbox(0.1, 0.4, 0.1, 0.02), iron, 0, 0, 0.08); k.add(sphere(0.12, 8, 6), MAT.glow('#ffd090', '#ff9030', 2.2), 0, 0.3, 0.12); });
  torch(LX + 0.02, -6.0, Math.PI / 2); torch(LX + 0.02, 8.9, Math.PI / 2); torch(-1.0, BZ + 0.02, 0); torch(6.0, BZ + 0.02, 0);
  k.at(-1.8, DK, -1.2, 0, () => { k.add(cyl(0.05, 0.06, 2.4, 6), iron, 0, 1.2, 0); k.add(sphere(0.14, 8, 6), MAT.glow('#ffd090', '#ff9030', 2.0), 0, 2.45, 0); }); B.col(-1.8, -1.2, 0.08, 0.08, DK + 2.5, { noStand: true });
  B.light('#ffb868', 3.0, 11, -3.0, 2.8, BZ + 1.4); B.light('#ffb868', 2.6, 10, LX + 1.2, 2.6, 6.0); B.light('#ffb868', 2.6, 11, 1.0, 3.0, 1.5); B.light('#d8e8ff', 2.4, 9, L.x, 4.5, L.z);
  R.exits.push({ x: B.cx + L.x, z: B.cz + L.z, r: 0.55, room: 'hc_mbath' });
  R.entries = { hc_mbath: { x: B.cx + L.x, z: B.cz + L.z + 1.45, a: 0 } };
  R.spawn = { ...R.entries.hc_mbath };
  return B.finish();
}

export function buildHacienda161(scene, physics, reg) {
  return { hc_court: court(scene, physics, reg), hc_wbath: wbath(scene, physics, reg), hc_mbath: mbath(scene, physics, reg), hc_secret: secret(scene, physics, reg) };
}
