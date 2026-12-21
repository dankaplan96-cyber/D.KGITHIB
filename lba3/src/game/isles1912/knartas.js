// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Knartas (KNARTAS.ILE; origin (2230, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { KNARTAS_NEW } from '../franco.js';
import { at167, ground167 } from './common.js';

// the island's places (island-local metres): the harbour (the arrival faces it), the harbour light at the middle arm's end,
// the village's square, the dig foreman's gold-domed hut (story/francos.js), Quill's office door on its ledge
export const ANCHORS = {
  harbour: { x: -13.5, z: -22.0 }, light: { x: -33.5, z: -17.6 }, village: { x: 22, z: 22 }, goldHut: { x: 22, z: 15 }, quill: { x: -30, z: -18 },
};
const A = ANCHORS;

// Knartas: the harbour's seven jars, scattered over the quay east of the basin, set in one group of two rows by its
// east end, 3 m from the edge (the quay's edge and the skiffs' tie points stay clear); boxes at the drawn size (jarMax).
// The four sheds the original set 3 m over the slope on rock our ground does not have (bodies 62 south of the lane)
// set down on it.
const KNA_JARS167 = [[6, -15.42, -30.39, -13.3, -30.2], [7, -12.41, -32.52, -13.3, -29.15], [7, -14.13, -27.38, -13.3, -28.1], [8, -15.84, -25.25, -13.3, -27.05],
  [8, -14.23, -24.93, -12.2, -29.7], [11, -12.41, -25.36, -12.2, -28.65], [12, -12.73, -22.79, -12.2, -27.6]];
const knaLayout167 = (L) => ({ ...L, decor: L.decor.map((o) => {
  const j = KNA_JARS167.find(([b, x, z]) => at167(o, b, x, z));
  if (j) return [j[3], j[4], o[2], Math.min(1.0, o[3]), o[4], Math.min(1.0, o[5]), ...o.slice(6)];
  if (o[8] === 62 && o[7] === 'building' && o[1] < -25 && o[4] < 2.5) {
    const g = [[0, 0], [-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([a, b]) => ground167(L, o[0] + a * o[3], o[1] + b * o[5])).filter((v) => v != null);
    if (g.length) return [o[0], o[1], +(g.reduce((s, v) => s + v, 0) / g.length).toFixed(2), ...o.slice(3)];
  }
  return o;
}) });
// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Knartas): the doors on the original's spots. DOORS1912: a house of ours
// (its middle, island-local), the wall its door is on now ([x, z] outward), how far along that wall from its middle
// (0: the middle; the huts' fronts are round, so a door stays in the middle where that is within 2 m of the original's),
// and the original's door (x, z, the scene it led to). The ids (the house's middle) are as before: every room, route
// and save is as it was. The original's two doors of the gatehouse (scene 144) are our open passage's two mouths
// (S.gate, 0.3 and 0.1 m off): no door drawn there, the passage is the only way from the harbour to the village.
export const DOORS1912 = [
  [36.25, -20.13, 0, -1, 0, 35.96, -22.82, 140], [33.1, -20.13, 0, -1, 0, 33.39, -22.82, 140],
  [32.51, -13.61, 0, 1, 0.3, 34.67, -9.76, 143],
  [34.85, 11.74, -1, 0, 0, 31.25, 11.48, 173], [9.17, 31.8, 0, 1, 0, 8.91, 35.53, 171],
  [28.43, 29.32, -1, 0, 0, 24.4, 29.11, 174], [37.9, 36.38, -1, 0, 0, 35.13, 36.25, 175],
];
const face1912 = (o) => {
  if (!NEW1912) return null;
  const d = DOORS1912.find((q) => Math.abs(q[0] - o.x) < 0.1 && Math.abs(q[1] - o.z) < 0.1);
  return d ? { face: [d[2], d[3]], w: d[4] } : null;
};
// (ISLES-1912: the bush the original's porch block by the twin houses' north ends is drawn as, before the left one's
//  door there now)
const skip1912 = (o) => NEW1912 && o.body === 55 && Math.hypot(o.x - 32.96, o.z + 8.99) < 0.05;

export const STYLE = {   // houses and a harbour: the F-shaped quay in the clouds with boats, nets, bollards and a light
  trees: '#d8f0f8', ground: ['#e8f0b0', '#dce8a4', '#e8dcc0'], pave: 'concrete', paveAt: (x, z) => x < -7.5 && z < -6,
  walls: ['#f8f0e4', '#e6f0f4', '#f4e4d4', '#eef4e4'], domes: [['#2f8a9a', '#a8e8ee'], ['#3a6ac0', '#c8dcff'], ['#d89a30', '#ffe6a8']],
  target: { x: A.harbour.x, z: A.harbour.z, word: 'HARBOUR' }, near: 10, far: 34, padClear: 3.3, padSlope: 1.4, padR: 3.3, D: [9, 8, 7, 6.5], ahead: 3, padIn: (x, z) => x < -8, gate: { x0: -5.0, x1: 5.6, z0: -23.6, z1: -20.9 },
  // the jars at a potter's size; the basin between the quay's arms a harbour: a calm cloud-water surface (open to
  // the west), quay walls with a kerb along its three land sides, skiffs moored in it (below: dress)
  // (the original's tall posts along the quay, each with a head on top, are its harbour lamps)
  // (KNARTAS-GATE: the original's lintels (body 31) stood on posts we draw as lamps and trees: drawn, they were grey
  // rocks hanging 2 m up beside the houses; left out. The slab on the gatehouse's roof (38) a stone slab, not a rock)
  // (ISLES-BAR: the original's pieces that stood on its arches and walls, which ours do not draw, hung 1.5-3.4 m over the
  //  ground or on a wall: a wooden frame on the canteen's front, two posts and a lamp over the lane: not built (S.open:
  //  the plan keeps its numbers), as the lintels are left out (bodies 26, 46 up high, 52, 53, 68, 69, 72, 80))
  // (#17 ?knartas=new: the original's four jars at the south arm's west end make room for the zeppelin's mooring mast)
  open: (o) => [26, 52, 53, 68, 69, 72, 80].includes(o.body) || (o.body === 46 && o.y > 5) || (KNARTAS_NEW && o.body >= 9 && o.body <= 12 && Math.hypot(o.x + 32.6, o.z + 40.2) < 2.2),
  shape: (o) => (skip1912(o) ? 'skip' : o.body === 13 && o.kind === 'tall' ? 'lamp' : (o.body === 14 && o.y > 5) || (o.body === 31 && o.y > 4.5) ? 'skip' : o.body === 38 && o.y > 5 ? 'slab' : o.body === 16 && Math.hypot(o.x + 24.31, o.z + 18.51) < 0.05 ? 'skip' : (o.body === 44 && Math.hypot(o.x - 17.98, o.z + 15.84) < 0.05) || (o.body === 45 && Math.hypot(o.x - 19.26, o.z + 15.84) < 0.05) ? 'skip' : null),   // (KNARTAS-LEDGE: not the hedge's fence end the steps pass; DOOR-SWEEP: nor the pennant fence's panel and pole across the fishing family's door, which no way led round)
  lampPosts: true, jarMax: 1.15, harbour: { x0: -42, x1: -16.2, z0: -34.6, z1: -20.1, water: -0.12, open: 'x0' },
  // (KNARTAS-LEDGE: Quill's office's door on its ledge over the middle arm: steps down to the arm, a little toward its
  // south side, clear of the hedges and their fence on the north (narrower where they stand beside it); the arm's tree that
  // stood on the slope in their way stands beside their foot, on the arm)
  doorStairs: { 'knartas--30--18': { lo: -0.25, hi: 1.2, loTop: -0.8, topTo: 2.9 } },
  // (#17 ?knartas=new, franco.js: the houses are the Francos' round brown huts; the dig foreman's keeps the gold dome
  //  the Francos' rhyme names, story/francos.js — the only gold one, so the riddle points at one house)
  // (ISLES-1912: a hut's door leaf before its drum's wall, where a round front hid it: franco.js leafOut)
  hut: { gold: ['knartas-22-15'], get leaf1912() { return NEW1912; } },
  face1912,
  // (WORLD-167z: the harbour's jars grouped, the sheds on the slope set down on it; the moored barge (the original's
  //  14.6 × 8.9 m vessel, body 43) to 6 m: a deck 3.6 m over the water, its wheelhouse and masts up to the original's height)
  w167: { layout: knaLayout167, hulkH: 6, pad: { x: -23.79, z: -41.79, sx: -15.65, sz: -37.95 } },
  layout: (L) => ({ ...L, decor: L.decor.map((o) => (o[8] === 27 && o[7] === 'tall' && Math.hypot(o[0] + 23.85, o[1] + 17.55) < 0.05 ? [o[0], -15.75, 2.59, ...o.slice(3)] : o)) }),
  crates: 'wood', lines: ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040'],
  landmark(api) {
    const pois = [{ ...api.S.target }];
    const L = api.near('beacon', A.light.x, A.light.z, 0, {}, 2.5);   // the harbour light at the middle arm's end
    if (L) pois.push({ x: L.x + 3.0, z: L.z, word: 'LIGHTHOUSE', at: L });
    return pois;
  },
  dress(api) {
    // the quay's edges: bollards, boats moored alongside in the clouds, nets, crates
    for (const [x0, x1, z, side] of [[-34, -10, -45.4, -1], [-34, -10, -35.0, 1], [-34, -10, -21.3, -1], [-34, -10, -14.6, 1]]) {
      for (let x = x0; x <= x1; x += 6) api.near('bollard', x, z - side * 0.2, 0, {}, 0.6);
    }
    for (const [x, z, ry] of [[-24, -48.6, Math.PI / 2], [-27, -11.4, -Math.PI / 2], [-12.5, -48.8, Math.PI / 2 + 0.2]]) api.add('skiff', x, z, ry, { color: ['#c84a3a', '#2f7f86', '#d89a30', '#7a3a8a'][Math.abs(Math.round(x)) % 4] });
    // moored in the harbour basin, tied to the quay (seen from the landing on the quay's spine)
    for (const [x, z, ry, c, tie] of [[-20.6, -30.4, Math.PI / 2, '#2f7f86', [-17.0, -30.4]], [-21.4, -25.6, Math.PI / 2 + 0.12, '#c84a3a', [-17.0, -25.6]], [-27.5, -31.6, 0.1, '#d89a30', [-27.5, -34.4]], [-30.5, -23.4, Math.PI - 0.15, '#7a3a8a', [-30.5, -20.3]]]) api.add('skiff', x, z, ry, { color: c, harbour: true, tie });
    api.open('netRack', 3, { lo: 1.6, space: 6, around: { x: -22, z: -40, r: 14 }, face: { x: -22, z: -30 } });
    api.open('crates', 5, { lo: 1.4, space: 4, around: { x: -15, z: -30, r: 16 }, opts: (i) => ({ n: 2 + (i % 3), seed: i + 3 }) });
    api.open('barrels', 3, { lo: 1.3, space: 5, around: { x: -18, z: -18, r: 12 } });
    api.open('laundry', 3, { lo: 1.8, space: 9, around: { x: 22, z: 20, r: 22 } });
    api.street({ benches: 4, clutter: 8, kinds: ['barrels', 'crates', 'jars', 'bin', 'planter'], lamps: 12, doors: 0.85, banners: 0, lines: true, fillSpacing: 8 });
    api.signs([{ word: 'VILLAGE', x: A.village.x, z: A.village.z }]);
    // (#17 ?knartas=new: the zeppelin port at the south arm's west end: the mooring mast on the quay, the moored
    //  zeppelin over the clouds to the west; placed last, so nothing else of the plan moves for it)
    if (KNARTAS_NEW) api.near('zepMast', -32.6, -40.2, -Math.PI / 2, {}, 3.0) || api.add('zepMast', -32.6, -40.2, -Math.PI / 2, {});
  },
};

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912knartas=old: the island as before its branch)
export const NEW1912 = isle1912('knartas');
