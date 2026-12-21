// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Under Celebration, the gas works (SOUSCELB.ILE; origin (3220, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { at167 } from './common.js';

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912undergas=old: the island as before its branch)
export const NEW1912 = isle1912('undergas');

// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Under Celebration): the pump engine by the gas holder is ours only (the
// original has nothing there: LBA2-AUDIT-1912 section 8, "ours with nothing under it"); its story role (the fitter tends
// it, islandlife.js) keeps it. The owner (19.12): it moves to free ground within 8 m of its old spot, PUMP_OLD -> PUMP1912:
// 5.4 m north-west, from the paved yard's south rim, where its plinth stood half on the bank, onto the yard's level middle
export const PUMP_OLD = { x: -13, z: -17.5 }, PUMP1912 = { x: -13.0, z: -20.5 };
// the island's places (island-local metres): the gas works (the arrival faces it), its pump engine and gas holder, the lookout
export const ANCHORS = {
  gasWorks: { x: -15, z: -25 }, pump: NEW1912 ? PUMP1912 : PUMP_OLD, holder: { x: -12.5, z: -33 }, lookout: { x: 20, z: -10 },
};
const A = ANCHORS;

// ISLES-1912: the original's doors, its outdoor scenes' (131, its later twin 219, and the side scenes 130 and 132) scene
// changes, island-local m, read from lba2remake.net (the scenes' TELEPORT zones; the section-edge strips left out): one
// door, to scene 129, at (10.70, -38.95), 9.36 m up, on the east wall of the original's building (body 0), which is our
// gas works' gauge room (`undergas-8--39`, ihomes.js; the house's middle (8.13, -39.38), 4.02 x 5.14 m). DOORS1912 (as
// Knartas's): the house, the wall its door is on now ([x, z] outward), how far along that wall from its middle, and the
// original's door (x, z, the scene it led to). Its door was on the north wall, 3.8 m from the original's; now on the east
// wall 0.43 m south of its middle: 0.56 m from it. The id, room, routes and saves stay as they were.
export const DOORS1912 = [[8.13, -39.38, 1, 0, 0.43, 10.70, -38.95, 129]];
const face1912 = (o) => {
  if (!NEW1912) return null;
  const d = DOORS1912.find((q) => Math.abs(q[0] - o.x) < 0.1 && Math.abs(q[1] - o.z) < 0.1);
  return d ? { face: [d[2], d[3]], w: d[4] } : null;
};

// Undergas: the gas works' big jars (bodies 1, 2) kept in one yard by the lookout, where four stand together on the flat;
// the strays on the slopes and the hilltop left out
const UND_DROP167 = [[1, 17.58, -15.74], [2, 10.1, -13.61], [2, 20.83, 22.92], [1, 49.32, 28.65], [1, 23.11, 1.79]];
const undLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !UND_DROP167.some(([b, x, z]) => at167(o, b, x, z))) });
export const STYLE = {   // Under Celebration: the gas works — a gas holder and a pump engine, pipes, caged lamps, a dimmer sky
  trees: '#d8d0e8', ground: ['#c8c8a8', '#b8bca0', '#c8b8a8'], pave: 'concrete', paveAt: (x, z) => Math.hypot(x + 17, z + 28) < 15,
  walls: ['#d8d0d8', '#c8c8d0', '#d8c8c0'], domes: [['#4a5a6a', '#a8b8c8'], ['#2f8a9a', '#a8e8ee']],
  env: { fog: '#cdb8cc', sun: '#ffe2c8', hemiSky: '#d8cce8', hemiGround: '#5a4c62', sunI: 2.0, hemiI: 1.05, fogRange: [75, 260] },
  target: { x: A.gasWorks.x, z: A.gasWorks.z, word: 'GAS WORKS' }, near: 16, far: 30,
  crates: 'cargo', lines: null,
  // (ISLES-1912: the gauge room's door on the original's spot; ?isles1912undergas=old: as before)
  face1912,
  w167: { layout: undLayout167 },   // (WORLD-167z: the jars in one yard)
  landmark(api) {
    const pois = [{ ...api.S.target }];
    const g = api.near('gasHolder', A.holder.x, A.holder.z, 0, { r: 2.6, h: 5.2 }, 3);
    const p = api.near('pump', A.pump.x, A.pump.z, Math.PI / 2, {}, 2.5);
    if (g && p) api.pipe([{ x: g.x - 3.0, z: g.z + 1.5, h: 1.2 }, { x: g.x - 3.0, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: p.z - 1.4, h: 1.0 }]);
    if (g) pois.push({ x: g.x - 4.4, z: g.z, word: 'PUMP HOUSE', at: g });
    const g2 = api.near('gasHolder', -24, -41, 0, { r: 2.0, h: 4.2 }, 4);
    if (g && g2) api.pipe([{ x: g2.x + 2.4, z: g2.z, h: 1.0 }, { x: g2.x + 3.2, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g.z - 1.6, h: 1.2 }]);
    return pois;
  },
  dress(api) {
    api.open('bottles', 4, { lo: 1.2, space: 5, around: { x: -18, z: -26, r: 16 }, opts: (i) => ({ n: 3 + (i % 3) }) });
    api.open('cageLamp', 8, { lo: 1.5, space: 7, around: { x: -22, z: -28, r: 22 } });
    // (ISLES-1912: the second pump engine, ours only with nothing of the story by it, is cut (the owner, 19.12); its slots
    //  are still drawn, so every piece after it is offered the same places as before)
    api.open('pump', NEW1912 ? 0 : 1, { lo: 2.5, space: 8, around: { x: -30, z: -40, r: 10 } });
    api.open('crates', 4, { lo: 1.4, space: 5, around: { x: -20, z: -30, r: 18 }, opts: (i) => ({ kind: 'cargo', n: 2 + (i % 2), seed: i + 9 }) });
    api.open('barrels', 4, { lo: 1.3, space: 5, around: { x: -22, z: -26, r: 18 } });
    api.open('warn', 3, { lo: 1.2, space: 8, around: { x: -14, z: -26, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['NO NAKED FLAMES', 'KEEP CLEAR', 'MIND THE EDGE'][i % 3] }) });
    api.street({ benches: 2, clutter: 8, kinds: ['barrels', 'crates', 'bottles', 'bin'], lamps: 0, cage: 10, doors: 0.8, banners: 0, lines: false });
    api.signs([{ word: 'LOOKOUT', x: A.lookout.x, z: A.lookout.z }]);
  },
};

