// LBA-CITADEL-6 (the user 1.11: "fixes and additions from the first and second games, and logical additions for twelve
// years later"; night mode: "work to the plan"): Paul's house, after LBA2's scene 7, where our 'wing2'
// house stands by the harbour with NELL'S REPAIRS on it. Twelve years on it is Nell's home and workshop: her stall on
// the path outside is the counter (townlife.js), the engines she can't fix there come in here.
// Our own geometry, from a study of the original's layout (numbers and descriptions only; nothing copied):
//   - a room of about 15 × 17 of the original's cells (≈ 7.2 × 8.2 m, ≈ 3.0 m high) in the style of Twinsen's house:
//     teal patterned paper over a wooden dado, a terracotta tiled floor, thick walls capped with dark wood
//   - as the game's camera sees it: on the left wall the bed at the front, a wall lamp, a sideboard with a bowl under a
//     big painting, a window with cream curtains at the back; on the back wall a floor lamp, a teal armchair, a long
//     sideboard with a model sailboat between two candles, a wall lamp; a table with a bowl of flowers and two chairs
//     in the middle
// Twelve years on (ours): Nell's workbench at the front with an Esmer engine open on it, her tools, a crate of spare
// parts; the room's own furniture kept round it.
//
// CONTRACT
//   NELLHOUSE_AT               where the room stands (regions.js)
//   buildNellHouseRoom(scene, physics) → { nellhouse }   (regions.js group 'nellhouse')
//   nellhouseDoors(W) / nellhouseExit(to, W)   the 'wing2' house's door leads in; 'nellhouse-out' leads back out before it
//   R.npcSpots.nell             at her workbench (the story layer may put Nell there)
//   NELLHOUSE_PLAN              the layout in the room's frame (the builder's own numbers): roomlife.js places the
//                               room's people from it, so a change of the layout carries them along
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { MAT, TEX, rbox, plane, cyl, sphere, lathe, table, chair, armchair, bed, counter, floorLamp, frame, jar, candle, rug, hangingLamp, crate } from './props.js';
import { goodsShelf, boxStack, hanging } from './roomdress.js';
import { C72, roundEnds } from './citadel72.js';   // (CITADEL-72, ?citadel72=new)
import { ROOMS161 } from './rooms161.js';
import { buildNellHouse161 } from './rooms161d.js';   // (ROOMS-161d: the house at LBA2's size)

export const NELLHOUSE_AT = { x: 7800, z: 0 };
// (the user 2.11, "make them bigger": the floor 1.5 times the first cut; the furniture its own size)
// (ROOMS-FULL, the user 3.11: 1.25 times, and her trade's clutter)
export const NELLHOUSE_PLAN = (() => {
  const F = 1.25, W = 7.2 * F, D = 8.2 * F, TX = 0.6 * F, TZ = 0.4 * F, bench = { x: 2.3 * F, z: 2.9 * F };
  return { F, W, D, LX: -W / 2, BZ: -D / 2, DOORZ: 3.3 * F,
    bench, spot: { x: bench.x, z: bench.z - 0.85, a: Math.PI },     // (the workbench at the front; the spot before it)
    parts: { x: 3.2 * F, z: 1.7 * F, a: 0.2 },                     // (the crate of spare parts)
    table: { x: TX, z: TZ, a: 0.15 }, chairs: [{ x: TX - 0.7, z: TZ + 0.1, a: Math.PI / 2 }, { x: TX + 0.6, z: TZ - 0.6, a: -0.6 }] };
})();

// a model sailboat on a stand: a dark hull, a mast, two pale sails
function sailboat(k) {
  k.add(rbox(0.5, 0.1, 0.12, 0.04), MAT.wood('dark'), 0, 0.12, 0);
  k.add(rbox(0.08, 0.06, 0.04, 0.01), MAT.wood('honey'), 0, 0.04, 0);
  k.add(cyl(0.008, 0.01, 0.5, 6), MAT.wood('dark'), 0, 0.42, 0);
  const sail = (w, h, x) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(w, 0); s.lineTo(0, h); s.closePath(); k.add(new THREE.ShapeGeometry(s), MAT.paint('#f2ead6', 0.8), x, 0.2, 0, 0, {}); };
  sail(0.18, 0.4, 0.01); sail(-0.14, 0.3, -0.01);
}
// a wall lamp: a brass bracket and a warm shade
function wallLamp(k) {
  k.add(cyl(0.02, 0.02, 0.18, 6), MAT.brass(), 0, 0, 0.09, 0, { rx: Math.PI / 2 });
  k.add(lathe([[0.001, 0], [0.09, 0], [0.12, 0.16], [0.001, 0.16]], 12), MAT.glow('#ffe0a8', '#ffb050', 0.9), 0, -0.02, 0.2);
}
// Nell's workbench: a heavy bench, an Esmer engine open on it (a brass drum, a flywheel, pipes), tools
function workbench(k) {
  k.add(rbox(1.8, 0.08, 0.75, 0.02), MAT.wood('dark'), 0, 0.86, 0);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(rbox(0.08, 0.84, 0.08, 0.01), MAT.wood('dark'), sx * 0.82, 0.42, sz * 0.3);
  k.add(rbox(1.6, 0.04, 0.6, 0.01), MAT.wood('honey'), 0, 0.25, 0);
  k.add(cyl(0.16, 0.16, 0.42, 14), MAT.brass(), -0.25, 1.06, 0, 0, { rz: Math.PI / 2 });
  k.add(cyl(0.2, 0.2, 0.05, 18), MAT.iron(), 0.06, 1.06, 0, 0, { rz: Math.PI / 2 });
  k.add(cyl(0.035, 0.035, 0.5, 8), MAT.copper(), -0.2, 1.28, 0.1, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 3; i++) k.add(rbox(0.22, 0.02, 0.04, 0.005), MAT.steel(), 0.5 + i * 0.06, 0.91, -0.15 + i * 0.12, i * 0.5);
  k.add(cyl(0.06, 0.06, 0.04, 10), MAT.paint('#2f8a9a', 0.5), 0.6, 0.92, 0.2);
  return { hw: 0.9, hd: 0.38, top: 1.3 };
}

export function buildNellHouseRoom(scene, physics) {
  // (ROOMS-161d: LBA2's scene 7 at its size, rooms161d.js, with this room's pieces; ?rooms161=old: the room below)
  if (ROOMS161) return buildNellHouse161(scene, physics, { at: NELLHOUSE_AT, sailboat, wallLamp, workbench });
  const B = new RoomBuilder(scene, physics, 'nellhouse', NELLHOUSE_AT.x, NELLHOUSE_AT.z);
  const R = B.room, k = B.k;
  // (the user 2.11, "make them bigger": the floor 1.5 times the first cut, the camera following Twinsen as in his own
  //  house; the furniture keeps its size)
  const P = NELLHOUSE_PLAN, { F, W, D } = P, H = 3.4;
  R.view = 10.2; R.follow = 0.7; R.music = 'home';
  const { LX, BZ, DOORZ } = P;
  // (Twinsen's house's own materials: the teal paper, the terracotta tiles, the dark wood)
  B.shell({ W, D, H, t: 0.4,
    floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4), slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4),
    body: MAT.paper('#4f6b6b', '#9cc4bc', 'diamond'), low: MAT.wainscot('honey'), dado: 1.05, rail: MAT.wood('dark'), cap: MAT.wood('dark'), beam: MAT.wood('dark'),
    posts: MAT.wood('dark'), postsAt: (L) => [0.48, L - 0.48, L / 2],
    left: [{ at: DOORZ, w: 1.2, h: 2.3, y0: 0, kind: 'door' }, { kind: 'window', at: -2.9 * F, w: 1.0, h: 1.15, y0: 1.05, curtain: '#e8dcc0' }] });
  R.exits.push({ x: B.cx + LX + 0.45, z: B.cz + DOORZ, r: 0.75, to: 'nellhouse-out' });
  // (CITADEL-72: LBA2's scene 7 ends its walls in a round, not square)
  if (C72) roundEnds(B, { W, D, H, t: 0.4, body: MAT.paper('#4f6b6b', '#9cc4bc', 'diamond'), cap: MAT.wood('dark') });
  R.spawn = { x: B.cx + LX + 1.4, z: B.cz + DOORZ, a: Math.PI / 2 };

  // --- the left wall: the bed at the front, a wall lamp, the sideboard with a bowl under the big painting
  B.put(LX + 1.15, 1.2 * F, Math.PI / 2, (kk) => bed(kk, { w: 1.4, l: 2.0, pal: 'honey', quilt: ['#2f6f78', '#e8dcc0', '#2f6f78', '#e8dcc0', '#3f8a8a'] }));
  k.at(LX + 0.02, 1.95, -0.1 * F, Math.PI / 2, () => wallLamp(k));
  k.at(LX + 0.35, 0, -1.4 * F, Math.PI / 2, () => counter(k, { w: 1.4, d: 0.48, h: 0.85, pal: 'dark' }));
  B.col(LX + 0.35, -1.4 * F, 0.26, 0.7, 0.9, { noStand: true });
  jar(k, LX + 0.35, 0.86, -1.4 * F, 'vase', '#3f8a9a', 0.9);
  k.at(LX + 0.03, 1.95, -1.4 * F, Math.PI / 2, () => frame(k, 1.2, 0.8, TEX.paper('#4a7aa8', '#e8dcc0', 'leaf'), { mat: MAT.brass() }));
  // --- the back wall: the floor lamp, the armchair, the sideboard with the sailboat and two candles, a wall lamp
  B.put(-1.9 * F, BZ + 0.35, 0, (kk) => floorLamp(kk, { shade: '#e8c88a' }));
  B.put(-0.9 * F, BZ + 0.75, 0, (kk) => armchair(kk, { fabric: '#2f6f78', pal: 'honey' }));
  const SBX = 1.9 * F;
  k.at(SBX, 0, BZ + 0.32, 0, () => counter(k, { w: 1.9, d: 0.5, h: 0.85, pal: 'dark' }));
  B.col(SBX, BZ + 0.32, 0.95, 0.27, 0.9, { noStand: true });
  k.at(SBX, 0.86, BZ + 0.32, 0, () => sailboat(k));
  candle(k, SBX - 0.7, 0.86, BZ + 0.3); candle(k, SBX + 0.7, 0.86, BZ + 0.3);
  k.at(3.2 * F, 1.95, BZ + 0.02, 0, () => wallLamp(k));
  // --- the middle: the table with a bowl of flowers and two chairs
  const { x: TX, z: TZ } = P.table;
  B.put(TX, TZ, P.table.a, (kk) => table(kk, { w: 1.2, d: 0.85, pal: 'honey' }));
  jar(k, TX, 0.78, TZ, 'urn', '#3f8a9a', 0.7);
  for (let i = 0; i < 6; i++) k.add(sphere(0.045, 8, 6), MAT.flat(['#e8b830', '#e85a3a'][i % 2], 0.5), TX + Math.sin(i) * 0.1, 1.06 + (i % 3) * 0.03, TZ + Math.cos(i) * 0.1);
  for (const c of P.chairs) B.put(c.x, c.z, c.a, (kk) => chair(kk, { pal: 'honey', cushion: '#2f6f78' }));
  // --- twelve years on: Nell's workbench at the front with the Esmer engine she is mending, a crate of spare parts
  B.put(P.bench.x, P.bench.z, 0, (kk) => workbench(kk));
  B.put(P.parts.x, P.parts.z, P.parts.a, (kk) => { kk.add(rbox(0.7, 0.45, 0.5, 0.03), MAT.wood('honey'), 0, 0.225, 0); for (let i = 0; i < 4; i++) kk.add(cyl(0.06, 0.06, 0.1, 10), [MAT.brass(), MAT.copper(), MAT.iron(), MAT.brass()][i], -0.2 + i * 0.13, 0.5, 0.05); return { hw: 0.35, hd: 0.25, top: 0.55 }; });
  // --- ROOMS-FULL: her trade: a shelf of parts and tins in the back corner, boxed parts and a crate of scrap by the
  // workbench, springs and cogs on the floor by it, a rug under the table and a lamp over it, a striped cloth (props)
  B.put(LX + 0.6, BZ + 0.22, 0, (kk) => goodsShelf(kk, { w: 1.0, h: 1.9, d: 0.34, rows: 4, pal: 'dark', seed: 31 }));
  B.put(W / 2 - 0.45, D / 2 - 0.45, 0.2, (kk) => boxStack(kk, { n: 2, seed: 13, w: 0.55 }));
  B.put(P.bench.x - 1.45, D / 2 - 0.4, -0.2, (kk) => { const f = crate(kk, 0.55, { pal: 'pale', h: 0.42 }); for (let i = 0; i < 5; i++) kk.add(cyl(0.05, 0.05, 0.04, 8), MAT.iron(), -0.15 + (i % 3) * 0.15, 0.44, -0.1 + Math.floor(i / 3) * 0.2, 0, { rx: 0.4 * i }); return f; });
  for (let i = 0; i < 4; i++) k.add(new THREE.TorusGeometry(0.05, 0.012, 4, 10), MAT.brass(), P.bench.x - 0.5 + i * 0.35, 0.012, P.bench.z + 0.55 + (i % 2) * 0.12, 0, { rx: Math.PI / 2 });
  k.at(TX, 0.01, TZ, 0, () => rug(k, 2.4, 1.7, ['#2f6f78', '#e8dcc0', '#c8a050', '#1f4a50', '#f2ead6'], 9));
  k.at(TX, 0, TZ, 0, () => hangingLamp(k, 2.3, H, { shade: '#c8a050' }));
  k.at(0.25, 1.85, BZ + 0.02, 0, () => hanging(k, { w: 0.9, h: 1.0 }));
  // (what she is building: a frame with a great brass cog, a copper boiler and a crank, half put together)
  // (CITADEL-72: off Paul's old sitting room, the middle of LBA2's layout, to her corner by the right wall)
  B.put(C72 ? 3.6 : -1.0 * F, C72 ? -1.2 : -2.2 * F, C72 ? -Math.PI / 2 + 0.2 : 0.5, (kk) => {
    kk.add(rbox(0.9, 0.12, 0.6, 0.02), MAT.wood('dark'), 0, 0.06, 0);
    for (const sx of [-0.38, 0.38]) kk.add(rbox(0.06, 1.3, 0.06, 0.01), MAT.iron(), sx, 0.75, 0);
    kk.add(rbox(0.82, 0.06, 0.06, 0.01), MAT.iron(), 0, 1.38, 0);
    kk.add(new THREE.TorusGeometry(0.32, 0.045, 6, 20), MAT.brass(), 0, 0.8, 0.06);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; kk.add(rbox(0.07, 0.08, 0.06, 0.01), MAT.brass(), Math.sin(a) * 0.38, 0.8 + Math.cos(a) * 0.38, 0.06, 0, { rz: -a }); }
    kk.add(cyl(0.05, 0.05, 0.2, 8), MAT.iron(), 0, 0.8, 0.06, 0, { rx: Math.PI / 2 });
    kk.add(cyl(0.16, 0.16, 0.45, 12), MAT.copper(), 0.2, 0.35, -0.15);
    kk.add(cyl(0.03, 0.03, 0.5, 6), MAT.copper(), 0.2, 0.75, -0.15);
    return { hw: 0.48, hd: 0.32, top: 1.4 };
  });
  R.npcSpots = { nell: { x: B.cx + P.spot.x, z: B.cz + P.spot.z, a: P.spot.a } };

  B.light('#ffe2b8', 4.5, 13, -0.5 * F, 2.8, 0.0); B.light('#ffe8c8', 3, 9, 2.3 * F, 2.6, 2.6 * F); B.light('#ffd8a0', 1.8, 5, LX + 0.4, 1.9, -0.1 * F);
  return { nellhouse: B.finish() };
}

// the 'wing2' house's door leads in; coming out, Twinsen stands 1.2 m before it, facing away
export function nellhouseDoors(W) {
  const h = W?.houses?.find((x) => x.id === 'wing2');
  return h?.door ? [{ house: 'wing2', x: h.door.x, z: h.door.z, r: 0.9, room: 'nellhouse' }] : [];
}
export function nellhouseExit(to, W) {
  if (to !== 'nellhouse-out') return null;
  const h = W?.houses?.find((x) => x.id === 'wing2'); if (!h?.door) return null;
  return { x: h.door.x + Math.sin(h.ry) * 1.2, z: h.door.z + Math.cos(h.ry) * 1.2, a: h.ry };
}
