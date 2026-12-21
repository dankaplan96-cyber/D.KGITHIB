// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): The Platform (PLATFORM.ILE; origin (3880, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { W167 } from '../world167.js';   // (WORLD-167z)

// the island's places (island-local metres): the Building Company's yard (the arrival faces it), the gem mine's mouth,
// the lift's foot, the village, the chapel's door (zislands.js R.wannie.chapelDoor) and its bell
export const ANCHORS = {
  company: { x: 27, z: -26 }, mine: { x: 27.5, z: -9.5 }, lift: { x: 27, z: -21.5 }, village: { x: 30, z: 18 }, chapelDoor: { x: 32.7, z: 27.0 }, bell: { x: 38.3, z: 29.8 },
};
const A = ANCHORS;

// Platform: the tower's two side pilasters (27, 28: they hang past its base; ours drew the hanging slivers on 6.6 m rock
// plinths, one of them the column that narrowed the pad's lane to 2 m) and the bell tower's pieces by the chapel (87–90:
// drawn as orange jars hanging 2–5 m in the air; our bell frame stands for it) left out
const platLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !(((o[8] === 27 || o[8] === 28) && o[7] === 'building' && Math.abs(o[2] - 10.68) < 0.1 && Math.abs(o[1] + 38.1) < 0.5)
  || (o[8] >= 87 && o[8] <= 90 && o[0] > 36 && o[0] < 45 && o[1] > 33 && o[1] < 41))) });
export const STYLE = {   // ZEELICH-1 item 5: the Wannies' island under the gas (LBA2's PLATFORM: the Building Company's yard by the
  // gem mine, the Wannie village of low houses, its chapel; it was "the High Platform", an industrial deck). The lift
  // from the Lift Dock (ASCENCE) comes down here: its foot by the company's yard. Handles: R.wannie (below)
  // (ZEELICH-1 item 6: under the gas — LBA2's Wannies' island: dim, warm and hazy, the light from below the gas)
  // (SKY-9: dim and warm but readable, R8: the gas lights the island from below — a warm hemisphere ground, not a dark
  //  one — and the haze is lighter than the ground; the cloud sea 4.5 m lower, under the island's edges (its channels
  //  read as chasms down to the gas), its billows in greys so the amber tint alone colours it, a glowing orange apart
  //  from the grey-tan paving, finer (cloudRep) so a narrow channel shows billows, not one flat patch; smaller puffs
  //  that stay in the channels instead of cutting their walls)
  env: { fog: '#b09a80', sun: '#ffcc98', hemiSky: '#ccb8a0', hemiGround: '#94704c', sunI: 2.4, hemiI: 1.6, fogRange: [50, 210] }, grade: 0.88, gradeTint: [1.02, 0.985, 0.94],
  cloudTint: ['#7a5030', '#b07a48', '#d09a60'], cloudGrey: true, cloudDrop: 4.5, cloudRep: 2, cloudOp: [1, 0.85, 0.3], puffScale: 0.6,
  trees: '#d8d0b8', ground: ['#b8a888', '#a89878', '#c0ac90'], pave: 'concrete', paveAt: (x, z) => x > 14 && x < 41 && z < -18.5,
  rock: '#b0a498', rockHi: '#c4b8a8',   // (SKY-9: a taupe stone, apart from the sandy ground and the amber gas; Zeelich's pink rock read magenta here)
  walls: ['#d8ccc0', '#cfc4b4', '#e0d4c4'], domes: [['#6a5a4a', '#c8b098'], ['#4a6a6a', '#a8c8c0']],
  target: { x: A.company.x, z: A.company.z, word: 'BUILDING COMPANY' }, near: 13, far: 30, padClear: 3.0, padSlope: 1.0, padR: 3.2, padIn: (x, z) => z < -19,
  crates: 'wood', lines: ['#c8a050', '#5a4a3a'],
  // (DOOR-CLEAR: the yard fence along the front of the Wannie house at (35, 15) ran on 0.2 m past the middle of its
  //  door, 1.4 m out: straight out of the door, or straight back in from where he lands, he walked into its end. It
  //  ends 0.95 m short of the door's middle now; the yard keeps its other sides)
  //  (and the original's two rail lengths 1.6 m up round that house's corner, with no balcony under them, are left out:
  //  drawn, they were a wooden frame hanging across the top of its door)
  shape: (o) => (o.y > 5.8 && Math.hypot(o.x - 37.4, o.z - 12.3) < 2.5 && Math.min(o.sx, o.sz) < 0.45 ? 'skip'
    : W167 && [41, 42, 43].includes(o.body) && o.x < -10 && o.z > 30 && o.y < 0.5 ? 'pile' : null),   // (WORLD-167z: the piles in the gas off the west shore)
  // (WORLD-167z: the tower's hanging slivers and the bell tower's jars left out; the tower's door stays on its south
  //  face, toward the pad, where the slivers had kept it)
  w167: { layout: platLayout167, pad: { x: 35.21, z: -45.79, sx: 27.71, sz: -45.96 }, face: (o) => (o.body === 21 && Math.hypot(o.x - 26.92, o.z + 38.23) < 0.3 ? [0, -1] : null) },
  layout: (L) => ({ ...L, decor: L.decor.map((o) => (Math.abs(o[0] - 39.62) < 0.05 && Math.abs(o[1] - 13.06) < 0.05 && o[5] > 3 ? [o[0], 12.48, o[2], o[3], o[4], 2.18, ...o.slice(6)] : o)) }),
  landmark(api) {
    const pois = [{ ...api.S.target }];
    // the company's board over its yard, before the long building facing the pad
    // (DOOR-SWEEP: to the east of the company's door, not before it: it stood across the way in, its board's
    //  collider down to the ground, and he could only reach the door round its end)
    api.near('boardSign', 31.0, -25.8, 0, { text: 'BUILDING COMPANY', w: 3.6 }, 1.0);
    // the gem mine's mouth on the ramp down to the village, facing west; the lift's foot at the ramp's head
    // (the yard itself is all routes: these are the planner's nearest free spots)
    const m = api.near('mineMouth', A.mine.x, A.mine.z, -Math.PI / 2, {}, 3);
    if (m) pois.push({ x: m.x - 3.5, z: m.z, word: 'MINE', at: m });
    const lf = api.near('liftTower', A.lift.x, A.lift.z, Math.PI / 2, { h: 7, w: 3.0 }, 3);
    if (lf) pois.push({ x: lf.x + 2.6, z: lf.z, word: 'LIFT', at: lf });
    // the chapel: the village's southernmost house, up on its terrace (its door faces east); its bell below
    api.near('bellFrame', A.bell.x, A.bell.z, 0, {}, 2);
    return pois;
  },
  dress(api) {
    // the ore by the lift's foot and the mine, barrels, caged lamps, the miners' warnings; the village's benches and lines
    api.open('crates', 8, { lo: 1.0, space: 2.6, around: { x: 24, z: -22, r: 8 }, opts: (i) => ({ kind: 'wood', n: 2 + (i % 2), seed: i + 40 }) });
    api.open('barrels', 3, { lo: 1.2, space: 4, around: { x: 30, z: -11, r: 7 } });
    api.open('warn', 3, { lo: 1.0, space: 7, around: { x: 29, z: -13, r: 9 }, face: api.spawn, opts: (i) => ({ text: ['MINE', 'KEEP CLEAR', 'NO NAKED FLAMES'][i % 3] }) });
    api.open('cageLamp', 6, { lo: 1.0, space: 6, around: { x: 30, z: 0, r: 26 } });
    api.street({ benches: 3, clutter: 6, kinds: ['crates', 'barrels', 'jars', 'bin'], lamps: 8, doors: 1, banners: 0, lines: true, fillSpacing: 6 });
    api.signs([{ word: 'VILLAGE', x: A.village.x, z: A.village.z }, { word: 'CHAPEL', x: 33.5, z: 25 }]);
  },
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912platform=old: the island as before its branch)
export const NEW1912 = isle1912('platform');
