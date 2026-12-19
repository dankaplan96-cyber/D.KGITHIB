// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): our own places off the original's plan — the
// project's research post, Ilka's camp, the old corral — and the two the plan keeps where they are (the dig, the
// condenser hall), read here as the crew's anchors. desert.js's local frame (metres). D3 (local/desert-1812-extras)
// edits this file; what reads it follows:
//   desert.js     the post's pad, fence, gate, cabins (their doors: R.postDoors), the bore (R.bore), the crates, the
//                 generator, the mast, the patrol (R.post), the camp (R.camp), the keeps; R.npcSpots ilka, dallan, guard
//   desertold.js  the corral's fences, its gate, troughs (R.troughs), the water tank, the lean-to
//   storylife.js  the dig crew's yard (DIG_YARD) and rounds: their legs at the post follow the post, at the dig the dig
// Not read from here yet (they hold their own numbers, D3's to move with the post): teststand.js (the stand outside
// the gate, SX 23.6), desertdress.js (dressPost's awnings, tent and barrels; dressCamp is given CAMP).
// Plain data: no imports.

// the research post's fence (x0…x1, z0…z1; z1 the north side), its pad's level, the gate on the west side at gateZ
export const POST = { x0: 26, x1: 58, z0: -34, z1: -8, y: 1.6, gateZ: -21 };
const at = (dx, dz) => ({ x: POST.x0 + dx, z: POST.z0 + dz });   // (from the fence's south-west corner)
// the post's pieces: the three cabins (the first the office), the test bore's derrick, the guards' patrol, the crates
// [x, z, size], the generator, the floodlight's mast and its lamp
export const POST_PARTS = {
  cabins: [{ ...at(8, 4), w: 7, d: 3.4, office: true }, { ...at(24, 4), w: 6, d: 3.2 }, { ...at(26, 21), w: 5, d: 3.2, ry: Math.PI }],
  bore: at(16, 16),
  patrol: [at(4, 22), at(18, 22), at(30, 14), at(18, 10), at(4, 10)].map((p) => [p.x, p.z]),
  crates: [[4, 18, 1], [5.2, 18, 0.8], [4.5, 19.2, 0.9], [28, 8, 1], [28, 9.2, 1], [10, 24, 0.8]].map(([dx, dz, s]) => { const p = at(dx, dz); return [p.x, p.z, s]; }),
  gen: at(20, 5),
  mast: at(31, 25),
  lamp: at(30.6, 24.6),
};
// the people's marks at the post (desert.js R.npcSpots) and Ilka's at her camp {x, z, a}
export const CAMP = { x: -10, z: -46 };
export const CAMP_Y = 3.0;
export const CAMP_KEEP = [CAMP.x, CAMP.z, 12];
export const EXTRA_SPOTS = {
  ilka: { x: CAMP.x + 3, z: CAMP.z + 3, a: Math.PI * 0.75 },
  dallan: { ...at(5, 15), a: -Math.PI / 2 },
  guard: { ...at(-1.5, 15.5), a: -Math.PI / 2 },
};
// the dig (unchanged by the plan: the racetrack district stays) and FunFrock's buried condenser hall (kept: the owner,
// 18.12), at the original's level there
export const DIG = { x: 64, z: 28, r: 16 };
export const DIG_KEEP = [DIG.x, DIG.z, 24];
export const RUINS = { x: 12, z: 50 };
export const RUINS_Y = 1.6;
export const RUINS_KEEP = [RUINS.x, RUINS.z, 12];
// the old corral north of the post, in Temple-Park's ground (desertold.js; bodies 78 on the original's lines): the
// fences along z and along x [x, z], the gate (swung open), the troughs [x, z, turn, length?], the water tank on posts
// (body 83), the lean-to (85–90)
export const CORRAL = {
  ns: [[43.6, -57.0], [60.6, -55.6], [43.9, -60.3], [44.2, -63.5], [44.4, -66.8], [44.7, -70.0], [45.0, -73.3], [45.3, -76.5], [45.6, -79.8], [64.1, -58.6], [64.4, -61.8], [64.6, -65.1], [64.9, -68.3], [61.9, -71.9], [62.2, -75.1], [62.5, -78.4], [62.8, -81.6], [63.1, -84.9], [54.5, -68.7], [54.2, -65.4], [53.9, -62.2]],
  ew: [[44.8, -55.0], [62.5, -56.8], [63.2, -69.9], [46.7, -71.2], [50.0, -70.9], [53.2, -70.7], [51.9, -60.9], [48.7, -61.2]],
  gate: { x: 45.7, z: -61.5 },
  troughs: [[46.9, -54.0, 0], [58.8, -53.2, 0], [49.6, -67.5, 0, 2.6]],
  tank: { x: 49.4, z: -65.0 },
  leanTo: { x: 60.0, z: -75.2 },
};

// ------------------------------------------------------------------ anchors for the crew's rounds (storylife.js)
// the post's north fence (its yard, the field kitchen and the fence work are offsets from it) and the dig's middle
export const POST_N = { x: POST.x0, z: POST.z1 };
export const DIG_AT = { x: DIG.x, z: DIG.z };
