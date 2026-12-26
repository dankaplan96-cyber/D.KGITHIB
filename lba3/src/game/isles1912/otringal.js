// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Otringal (OTRINGAL.ILE; region origin world (1900, 1800), no turn: world = local + origin).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import { isle1912 } from './common.js';
import { W167 } from '../world167.js';   // (WORLD-167z)

// the island's places (island-local metres): the plaza's fountain (the square), the Grand Hall and the head of its steps
// (the arrival faces it), the market's corner, the east causeway's town end and the walled yard's west gate at its far
// end (depth.js's far-side spot 'yard'), the rope bridge's town end and the south-west islet's landing across it
// (depth.js's 'quay')
export const ANCHORS = {
  square: { x: -5, z: 6.6 }, grandHall: { x: 5.6, z: -23.9 }, hallSteps: { x: 5.6, z: -16.2 }, market: { x: -14, z: 8 },
  causeway: { x: 17.6, z: 44.7 }, yardGate: { x: 37.6, z: 44.2 }, bridgeFoot: { x: -21.0, z: 51.0 }, swIslet: { x: -44.6, z: 55.6 },
};
// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912otringal=old: the island as before its branch)
export const NEW1912 = isle1912('otringal');
// BARWALK-2112: the annex over the bar's door (the original's, 6.33 m up: 2.3 m over the street) stood on the ground as a
// block in front of the door, and no one could get in (rooms161i, island-people). Now as the original's: a raised walk on
// posts, the door under it; ?barwalk2112=old: as before
const BARWALK2112 = typeof location === 'undefined' || !/[?&]barwalk2112=old\b/.test(location.search);
const BARWALK = [-45.69, -0.62];

// ISLES-1912 (docs/lba-maturity/ISLES-1912.md): the doors on the original's spots. DOORS1912: a house of ours (its middle,
// the original's footprint) whose door goes to the original's side and spot: [house x, z, side x, z, the original's door
// x, z]; the door sits that far along the wall from its middle (as far as the wall allows). EXTRA1912: the original's
// doors with no door of ours (a second door of a building, or one on a building that had none): [x, z, floor y, the
// original's scene], set SHUT on the wall of ours there (zislands.js). Measured from the original (island-local m).
export const DOORS1912 = [
  [-42.16, -0.43, -1, 0, -45.03, -0.37],   // the bar: its door west, under the annex's walk (was north)
  [16.7, -71.48, 0, 1, 17.36, -68.06],     // the high square's south-east house: north (was east)
  [3.77, 25.54, 1, 0, 8.13, 25.68],        // the north street's long house: east (was south)
  [-20.93, -10.21, 0, 1, -19.24, -7.28],   // the house beside the hotel: north beside the hotel's (was west)
  [-15.43, -10.21, 0, 1, -17.04, -7.28],   // the hotel: north as before, at the original's spot
  [11.88, 43.21, -1, 0, 8.99, 43.15],      // the lower town's east house: west (was south)
  [-2.43, 56.29, 0, -1, 3.42, 53.87],      // the lower town's long house: south as before, at its east end
  [39.75, 43.23, 1, 0, 41.25, 41.09],      // the walled yard's gatehouse: east as before, at the original's spot
  [45.02, -52.27, -1, 0, 39.81, -52.22],   // the high town's west house: west (was north)
  [-1.2, -52.6, -1, 0, -6.55, -50.99],     // the high square's west house: west (was north)
];
export const EXTRA1912 = [
  [1.52, -29.24, 18.89, 150], [-0.43, 25.68, 12.71, 139], [5.35, 55.22, 6.52, 83], [-1.28, 59.07, 6.52, 84],
  [41.23, 44.97, 1.93, 86], [5.43, -48.5, 18.39, 81], [7.28, -50.94, 18.39, 81], [45.83, 61.0, 3.37, 85], [58.21, 53.51, 6.02, 41],
];
const face1912 = (o) => {
  if (!NEW1912) return null;
  const d = DOORS1912.find((q) => Math.abs(q[0] - o.x) < 0.1 && Math.abs(q[1] - o.z) < 0.1); if (!d) return null;
  const f = [d[2], d[3]], span = (f[0] ? o.sz : o.sx) / 2 - 0.95, w = f[0] ? d[5] - o.z : d[4] - o.x;
  return { face: f, w: Math.max(-span, Math.min(span, w)) };
};

const A = ANCHORS;

// OTR-VARIETY (the cloud's night order 3, "Cacophony"; docs/future/CLUTTER_AUDIT.md): Otringal's original house
// positions were all drawn as the same domed Esmer shell, a field of copies. On the original's numbers (its big masses
// where they were, ~80 %): neighbours built wall to wall become one building (some kept off the walls they met face to
// face), a filler is left out, and the yard's twenty wall lengths (the original's body 146, 1.34 m thick: drawn as
// houses only because they were not thinner) are the cargo yard's wall again. Each building has a kind that says what
// it is: warehouses by the quay and in the yard (dressed stone, a wide door and a hoist, a flat roof), stores with a
// sign, houses up the lanes (flat roofs with a parapet, balconies, awnings), and domes only on the civic buildings
// round the plaza and a few landmarks of the high town.
// The harbour bar's and the Imperial Hotel's houses (otrbar.js, otrhotel.js find their doors by these names) are
// not touched. Otringal only: its STYLE's layout, shape and house below.
// (no new materials: a kind takes one of the island's wall colours, or the stone a warehouse is built of; each new
// material would be one more island-wide mesh drawn from every view)
const OTR_CIVIC = 3, OTR_COOL = 4;   // (STYLE.otringal.walls: the pale cream, the lilac grey)
const OTR = {
  // the original's buildings (x, z) built as one, in the box round them or the box given ([x0, x1, z0, z1]: kept off
  // the neighbours' walls, which they met face to face, and opening a lane or a small square beside them)
  merge: [
    { of: [[48.62, -60.41], [53.01, -58.33], [53.22, -53.98]], box: [48.6, 55.33, -64.59, -55.8] },   // the high town's hall (three slivers; a square west of it, a lane north)
    { of: [[55.6, -45.33], [55.62, -50.47]], box: [52.13, 58.7, -51.6, -41.86] },   // a high town house
    { of: [[-3.1, -52.82], [1.92, -52.82]], box: [-6.21, 3.82, -55.8, -49.41] },     // the south terrace's long house
    { of: [[-5.56, 56.29], [1.74, 56.29]] },                                         // the lower town's trading post (two copies side by side)
    { of: [[-20.79, -10.21]], box: [-23.47, -18.4, -13.05, -7.37] },                 // the hotel's neighbour, off its wall
    { of: [[62.77, -45.1]], box: [59.07, 66.47, -48.3, -41.4] },                     // the high town's store, off the house behind it
  ],
  drop: [[38.97, -52.01]],   // a 2 m box on the high town's rim (the 1.4 m sliver beside the bar stays: it keeps the bar's door where it is)
  // each kept building's kind (at its place, merged ones at their first part's): sy its new height (m)
  kinds: [
    // the harbour and the yard: warehouses
    { at: [-54.99, -14.66], kind: 'warehouse' },
    { at: [39.75, 43.23], kind: 'warehouse' },
    // the plaza: the Grand Hall's twin over the lower town and the hall across from the hotel are civic; the hotel's
    // neighbour a flat two-storey house
    { at: [3.79, 30.88], kind: 'civic' }, { at: [3.77, 25.54], kind: 'civic' }, { at: [3.82, -10.88], kind: 'civic' },
    { at: [-20.79, -10.21], kind: 'house', flat: true, sy: 6.3, wall: OTR_COOL, balconyP: 1 },
    { at: [15.83, 6.17], kind: 'house', flat: true, sy: 5.0 },
    // the south terrace
    { at: [-3.1, -52.82], kind: 'house', flat: true, sy: 5.4, awningP: 1 },
    { at: [3.42, -59.34], kind: 'house', flat: true, awningP: 1, wall: OTR_COOL },
    { at: [16.7, -71.48], kind: 'house', flat: true, awningP: 1 },
    // the high town: its domed hall and two domed houses on the skyline, the rest flat, one store
    { at: [48.62, -60.41], kind: 'civic' },
    { at: [55.6, -45.33], kind: 'house', flat: true, sy: 6.2, balconyP: 1 },
    { at: [45.02, -52.27], kind: 'house', flat: true, sy: 6.2, balconyP: 1, wall: OTR_COOL },
    { at: [59.43, -59.52], kind: 'house', flat: true, sy: 4.3, awningP: 1 },
    { at: [62.77, -45.1], kind: 'store', sign: 'MARKET', sy: 5.4 },
    // the lower town: the trading post, two houses
    { at: [-5.56, 56.29], kind: 'store', sign: 'TRADING POST' },
    { at: [2.78, 64.63], kind: 'house', flat: true, sy: 4.4, awningP: 1, wall: OTR_COOL },
    { at: [11.88, 43.21], kind: 'house', flat: true, awningP: 1 },
  ],
};
let OTR_SPEC = [];   // (the last layout's kinds at the buildings' places: S.house reads them)
const near0 = (o, [x, z], r = 0.2) => Math.abs(o[0] - x) < r && Math.abs(o[1] - z) < r;
function otrLayout(L) {
  const decor = L.decor.filter((d) => !(d[7] === 'building' && OTR.drop.some((p) => near0(d, p)))).map((d) => (d[8] === 146 ? [...d] : d));   // (the yard's lengths copied: trimmed below)
  const spec = [];
  for (const m of OTR.merge) {
    const parts = m.of.map((p) => decor.find((d) => d[7] === 'building' && near0(d, p))).filter(Boolean);
    if (parts.length !== m.of.length) continue;
    const [x0, x1, z0, z1] = m.box || [Math.min(...parts.map((d) => d[0] - d[3] / 2)), Math.max(...parts.map((d) => d[0] + d[3] / 2)), Math.min(...parts.map((d) => d[1] - d[5] / 2)), Math.max(...parts.map((d) => d[1] + d[5] / 2))];
    const y = Math.min(...parts.map((d) => d[2])), top = Math.max(...parts.map((d) => d[2] + d[4])), a = parts[0];
    const one = [+((x0 + x1) / 2).toFixed(2), +((z0 + z1) / 2).toFixed(2), y, +(x1 - x0).toFixed(2), +(top - y).toFixed(2), +(z1 - z0).toFixed(2), a[6], a[7], a[8]];
    decor.splice(decor.indexOf(a), 1, one);
    for (const d of parts.slice(1)) decor.splice(decor.indexOf(d), 1);
    const k = OTR.kinds.find((q) => near0(a, q.at)); if (k) k.place = [one[0], one[1]];
  }
  // the yard's wall lengths stop at a building they ran into (two met the moored barges' hulls)
  const yard = decor.filter((d) => d[8] === 146), solid = decor.filter((d) => d[7] === 'building' && d[8] !== 146 && d[4] >= 1);
  for (const w of yard) {
    for (const b of solid) {
      const ox = Math.min(w[0] + w[3] / 2, b[0] + b[3] / 2) - Math.max(w[0] - w[3] / 2, b[0] - b[3] / 2), oz = Math.min(w[1] + w[5] / 2, b[1] + b[5] / 2) - Math.max(w[1] - w[5] / 2, b[1] - b[5] / 2);
      if (ox <= 0.02 || oz <= 0.02) continue;
      const i = w[3] >= w[5] ? 0 : 1, s = i ? 5 : 3, sg = Math.sign(w[i] - b[i]) || 1, edge = b[i] + sg * (b[s] / 2 + 0.3), far = w[i] + sg * w[s] / 2;
      w[s] = +Math.abs(far - edge).toFixed(2); w[i] = +((far + edge) / 2).toFixed(2);
      if (Math.sign(far - edge) !== sg) w[s] = 0;
    }
  }
  const out = decor.filter((d) => !(d[8] === 146 && (Math.min(d[3], d[5]) < 0.5 || Math.max(d[3], d[5]) < 1.2)));   // (a length cut away to nothing is gone)
  for (const k of OTR.kinds) {
    const p = k.place || k.at, d = out.find((q) => q[7] === 'building' && near0(q, p, 0.3)); if (!d) continue;
    if (k.sy) { const i = out.indexOf(d); out[i] = [...d]; out[i][4] = k.sy; }
    spec.push({ x: p[0], z: p[1], k });
  }
  OTR_SPEC = spec;
  return { ...L, decor: out };
}
// a building's look by its kind (merged over look(o) in buildIsland's house; M: its materials: walls, stone)
function otrHouse(o, M) {
  const s = OTR_SPEC.find((q) => Math.hypot(q.x - o.x, q.z - o.z) < 1.2)?.k; if (!s) return null;
  const wall = (i) => M.walls[i % M.walls.length];
  if (s.kind === 'warehouse') return { role: 'store', domed: false, wall: M.stone, trim: '#7a7884', awningP: 0, balconyP: 0 };
  if (s.kind === 'store') return { role: 'store', domed: false, sign: s.sign, balconyP: 0, ...(s.wall ? { wall: wall(s.wall) } : {}) };
  if (s.kind === 'civic') return { wall: wall(OTR_CIVIC), balconyP: 0, awningP: 0 };
  return { ...(s.flat ? { domed: false } : {}), ...(s.wall ? { wall: wall(s.wall) } : {}), balconyP: s.balconyP ?? 0.55, awningP: s.awningP ?? 0.6 };
}
// ZEELICH-2 (the cloud's order 6; the user, 4.11: "Zeelich doesn't look like LBA2's Zeelich"): Otringal as the original's
// Otringal looks from the play camera, measured on its ground and bodies (lba-study, numbers only; layout unchanged):
//   - ground: no grass at all (its textured ground a neutral grey granite, k-means #51504a–#a8a196 with #dbd3c9 lights;
//     its paving a pale lavender grey, #d3ced9 / #afa5ad), where ours had green turf and violet cliffs;
//   - buildings: taupe stucco walls (#9e9795–#baafac lit), glass-block bands (#68a9ce), low aqua (#78a1a7–#a1b9ba) or
//     gold (#ab7945) caps and roofs (props-esmer.js setLook), where ours were cream and lilac under violet, rose and
//     orange onions;
//   - railings: grey posts and teal rails (body 5, 90 of them), a hazard bar (body 50, 16), where ours were wooden fences;
//   - plants gold: street trees in square planters with a golden plume (bodies 52–54, 24) and a golden fan plant with
//     red fruit (body 18, 13), where ours were dark green trees and 3.8 m terracotta jars;
//   - the street lamps (body 1, 15) lamps, their heads (body 2, set on top of them) part of them, where ours drew both
//     as jars, the head floating 2.5 m up; mossy rocks (bodies 7, 8, 99, 100) rocks, not jars and 4 m crates; the house
//     parts the original keeps as objects (bodies 12, 13, 108) small doorless buildings and its round capped house
//     (body 48) an octagonal drum under a cap, inside the jar's old collider (a box there blocked a house's door), not 5–6 m jars.
// Twelve years on (80 %): the same kit as the rest of Zeelich, coloured and capped as LBA2's capital; the plaza, the
// Grand Hall, the bar's and the hotel's doors and every kind (OTR) as they were.
const OTR_LBA2 = {
  look: true, turfRock: true, fence: 'rail',
  ground: ['#f4f0e6', '#ece8de', '#e6e0d4'], rock: '#ece8de', rockHi: '#fffcf4', paveCol: '#f0eaf6',
  // (the same five places in the list: OTR_CIVIC the pale one, OTR_COOL the grey one)
  walls: ['#dccfc4', '#d4c8c0', '#e0d4cc', '#e6dcd2', '#ccc4c4'],
  domes: [['#78a8ae', '#b4d8d8'], ['#b0824a', '#e6c47e'], ['#6c9ea8', '#a8d0d4'], ['#82b0b4', '#c0e0de']],
};
//   - the plaza's covered market (bodies 86–95: two rows of stone canopies) canopies, its poster boards (body 29) boards,
//     its stacked planks (bodies 114, 115, 119) planks, a teal-banded bollard (141) a post, where ours drew all of them as
//     2–3 m jars; a flag hung 2 m up (body 24) left out, where ours drew a rock floating there.
const OTR_SHAPE = { 1: 'lamp', 2: 'skip', 18: 'goldplant', 52: 'frond', 53: 'frond', 54: 'frond', 7: 'rock', 8: 'rock', 99: 'rock', 100: 'rock', 12: 'annex', 13: 'annex', 48: 'drum', 108: 'annex',
  86: 'canopy', 87: 'canopy', 88: 'canopy', 89: 'canopy', 90: 'canopy', 93: 'canopy', 94: 'canopy', 95: 'canopy', 29: 'poster', 114: 'planks', 115: 'planks', 119: 'planks', 141: 'post', 24: 'skip' };
function otrShape(o) {
  const s = OTR_SHAPE[o.body] || null;
  if (s === 'lamp') o.lampPost = true;   // (the Esmer street lamp at any height: the original's post and head are 4.8 m)
  return s;
}
// Otringal's high town (bodies 37 and 42 over 25 m): the original's palace drums, 3.3 m across and 8.15 m tall, drawn as
// thin spikes so the lanes stayed open. As drums: [the original's x, z, ours x, z, across]. The one by the clerk's door
// and the one in the clinic's lane are set against the clerk's house (39), engaged in its corners, so the clinic's
// lane keeps 2.1 m; the two in the open corners keep their places. (The one on the big family's door stays unbuilt,
// S.open; the one inside the clinic's hall is the hall's: not drawn, 'pdrum' below)
const OTR_DRUMS167 = [[46.82, -47.13, 47.45, -47.85, 2.2], [50.33, -50.47, 48.75, -50.6, 2.5], [57.4, -53.98, 57.4, -53.98, 3.0], [51.96, -66.27, 51.96, -66.27, 3.2]];
const otrLayout167 = (L) => ({ ...L, decor: L.decor.map((o) => {
  if ((o[8] !== 37 && o[8] !== 42) || o[2] < 25) return o;
  const d = OTR_DRUMS167.find(([x, z]) => Math.hypot(o[0] - x, o[1] - z) < 0.1);
  return d ? [d[2], d[3], o[2], d[4], o[4], d[4], ...o.slice(6)] : o;
}) });
export const STYLE = {   // the Esmers' capital: a paved plaza with a fountain, market stalls, banners, the Grand Hall
  // (ZEELICH-1 item 6: LBA2's Otringal is overcast, misty and pale grey: a grey sky and fog, a softer sun, less colour)
  env: { fog: '#d6d6de', sun: '#ecebf2', hemiSky: '#dedee8', hemiGround: '#787884', sunI: 1.9, hemiI: 1.35, fogRange: [70, 260] }, grade: 0.82, gradeTint: [0.98, 0.98, 1.02], cloudTint: ['#d4d2dc', '#dcdae2', '#e4e2ea'],
  trees: '#ffe4ec', ground: ['#f2e6b4', '#e6dcaa', '#e8d4c0'], pave: 'cobble', paveAt: (x, z) => x > -29 && x < 16 && z > -21 && z < 28,
  walls: ['#fbf0ea', '#f8e8d8', '#f6dce6', '#fff4e0', '#f1e2f6'], domes: [['#d89a30', '#ffe6a8'], ['#2f8a9a', '#a8e8ee'], ['#c84a7a', '#ffc8dc'], ['#8a5ac0', '#e8c8ff']],
  ...OTR_LBA2,   // (ZEELICH-2: LBA2's colours over these)
  grand: { x: A.grandHall.x, z: A.grandHall.z }, portico: { x0: 1.5, x1: 9.7, z0: -20.5, z1: -16.8, zc: -18.5 }, target: { x: A.hallSteps.x, z: A.hallSteps.z, word: 'GRAND HALL' }, near: 16, far: 34,
  crates: 'wood', lines: ['#7a3a8a', '#f0c040', '#f4eee0', '#2f8a9a'],
  // (OTR-VARIETY: fewer buildings, each of a kind; the yard's wall lengths a wall: OTR above)
  // (ISLES-BAR: the south terrace and the high town had no way up from the plaza (a flood fill of where he walks: the
  //  plaza's 4565 m², 14 of the 23 doors out of reach). A flight of steps up the bank west of the Grand Hall, where
  //  the rock lip already slopes onto the terrace; and the ramp down from the high town, which ended against the
  //  original's thin wall (body 15) at the terrace's garden, goes through: that wall is not built)
  //  (the terrace's rail, the original's fence lengths (body 5) along its lip, opens over the flight's head)
  flights: [{ a: [-6.92, -21.4], b: [-6.92, -26.4], w: 3.2 }],
  open: (o) => (o.body === 15 && Math.hypot(o.x - 26.97, o.z + 59.93) < 0.1) || (o.body === 37 && Math.hypot(o.x - 50.16, o.z + 47.13) < 0.1) || (o.body === 5 && Math.abs(o.z + 27.78) < 0.1 && (Math.abs(o.x + 7.75) < 0.1 || Math.abs(o.x + 6.09) < 0.1)),
  // (ISLES-BAR: the high town's tall beige spires (bodies 37, 42, 3.3 m across) filled its lanes wall to wall: one
  //  stood on the big family's door (not built: S.open), two closed the clinic's lane. Drawn slimmer there, they leave a
  //  way past each side)
  spireK: (o) => ((o.body === 37 || o.body === 42) && o.y > 25 ? 0.22 : 0.45),
  paveFlat: { R: 5, span: 7, max: 3.5 },   // (OTRINGAL-37: the high town's paving without the ground's grey peaks: paveFlat)
  // (ISLES-1912 I1a: the original's low walls (body 19: 96 lengths of 0.77 m, 0.48 m high, he steps over them) round the
  //  high square and in the south terrace's garden, walls on its lines; before, the 'plant' kind, not built as walls)
  face1912, get extraDoors1912() { return NEW1912 ? EXTRA1912 : null; }, get bank1912() { return NEW1912; }, get pad1912() { return NEW1912 ? { x: 2.81, z: 17.81, sx: 3.59, sz: 8.35 } : null; },   // (ISLES-1912: the doors on the original's spots)
  layout: otrLayout, house: otrHouse, shape: (o) => (BARWALK2112 && NEW1912 && o.kind === 'building' && Math.abs(o.x - BARWALK[0]) < 0.2 && Math.abs(o.z - BARWALK[1]) < 0.2 ? 'slab' : o.body === 146 && o.kind === 'building' ? 'yardWall' : NEW1912 && o.body === 19 ? 'lowWall' : W167 && (o.body === 21 || o.body === 22) ? 'obench' : W167 && (o.body === 37 || o.body === 42) && o.y > 25 ? 'pdrum' : otrShape(o)), cellBatch: 48,
  w167: { layout: otrLayout167 },   // (WORLD-167z: the plaza's benches, 'obench'; the high town's drums, 'pdrum')
  landmark(api) {
    const f = api.near('fountain', A.square.x, A.square.z, 0, {}, 2.5);
    const pois = [{ ...api.S.target }];
    if (f) pois.push({ x: f.x, z: f.z + 3.4, word: 'FOUNTAIN', at: f });
    // banners either side of the Grand Hall's steps
    for (const s of [-1, 1]) api.near('banner', 5.6 + s * 4.9, -18.9, 0, { colors: ['#7a3a8a', '#f0c040', '#f4eee0'] }, 1.5);
    return pois;
  },
  dress(api) {
    const f = api.pois.find((p) => p.word === 'FOUNTAIN')?.at;
    if (f) {   // benches round the fountain, planters between them
      for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; api.near('bench', f.x + Math.sin(a) * 4.6, f.z + Math.cos(a) * 4.6, a + Math.PI, {}, 0.8); }
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; api.near('planter', f.x + Math.sin(a) * 4.4, f.z + Math.cos(a) * 4.4, 0, { kind: k % 3, big: true }, 0.8); }
    }
    // the market: stalls in the open plaza, facing the fountain, crates and jars behind them
    api.open('stall', 4, { lo: 3.0, space: 7, around: { x: -12, z: 8, r: 18 }, face: f || api.S.target, opts: (i) => ({ goods: ['fruit', 'cloth', 'jars', 'fruit'][i % 4], a: ['#e8608a', '#3fa8b8', '#f0c040', '#9a5ac8'][i % 4], b: '#f8eee4', seed: i + 1 }) });
    // (OTR-VARIETY: what the yard and the high town's square are for: cargo stacked by the yard's wall, a stall)
    // (the yard is a patch of its own over the moored barges, not the landing's walkable area: its stacks are set down)
    for (const [x, z, ry, i] of [[40.6, 37.2, 0, 0], [44.2, 37.0, 0.3, 1], [62.4, 37.6, -0.2, 2], [65.0, 62.2, 1.6, 3]]) api.add('crates', x, z, ry, { kind: 'wood', n: 2 + (i % 3), seed: i + 21 });
    api.add('barrels', 61.0, 63.0, 0.4, {});
    api.open('stall', 1, { lo: 2.6, space: 6, around: { x: 45, z: -60, r: 4 }, face: { x: 51.9, z: -60.2 }, opts: () => ({ goods: 'cloth', a: '#2f8a9a', b: '#f8eee4', seed: 9 }) });
    // (OTR-VARIETY: doors 1, every door's front kept clear: at 0.8 a door could lose it to a bench, as the hotel's did)
    api.street({ benches: 4, clutter: 10, kinds: ['jars', 'crates', 'planter', 'bin', 'barrels'], lamps: 11, doors: 1, banners: 9, lines: true, fillSpacing: 8 });
    api.signs([{ word: 'MARKET', x: A.market.x, z: A.market.z }]);
  },
};

