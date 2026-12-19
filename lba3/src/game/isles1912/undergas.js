// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Under Celebration, the gas works (SOUSCELB.ILE; origin (3220, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { at167 } from './common.js';

// the island's places (island-local metres): the gas works (the arrival faces it), its pump engine and gas holder, the lookout
export const ANCHORS = {
  gasWorks: { x: -15, z: -25 }, pump: { x: -13, z: -17.5 }, holder: { x: -12.5, z: -33 }, lookout: { x: 20, z: -10 },
};
const A = ANCHORS;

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
    api.open('pump', 1, { lo: 2.5, space: 8, around: { x: -30, z: -40, r: 10 } });
    api.open('crates', 4, { lo: 1.4, space: 5, around: { x: -20, z: -30, r: 18 }, opts: (i) => ({ kind: 'cargo', n: 2 + (i % 2), seed: i + 9 }) });
    api.open('barrels', 4, { lo: 1.3, space: 5, around: { x: -22, z: -26, r: 18 } });
    api.open('warn', 3, { lo: 1.2, space: 8, around: { x: -14, z: -26, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['NO NAKED FLAMES', 'KEEP CLEAR', 'MIND THE EDGE'][i % 3] }) });
    api.street({ benches: 2, clutter: 8, kinds: ['barrels', 'crates', 'bottles', 'bin'], lamps: 0, cage: 10, doors: 0.8, banners: 0, lines: false });
    api.signs([{ word: 'LOOKOUT', x: A.lookout.x, z: A.lookout.z }]);
  },
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912undergas=old: the island as before its branch)
export const NEW1912 = isle1912('undergas');
