// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): our own places off the original's plan — the
// project's research post, Ilka's camp, the old corral — and the two the plan keeps where they are (the dig, the
// condenser hall), read here as the crew's anchors. desert.js's local frame (metres). D3 (local/desert-1812-d3)
// edits this file; what reads it follows:
//   desert.js     the post's pad, fence, gate, cabins (their doors: R.postDoors), the bore (R.bore), the tank, the crates,
//                 the generator, the mast, the patrol (R.post), the camp (R.camp), the keeps; R.npcSpots ilka, dallan,
//                 guard; an old save on the post's old ground (R.saneSpot)
//   desertold.js  the corral's fences, its gate, troughs (R.troughs), the water tank, the lean-to; Ilka's gear
//   desertdress.js  dressPost's awnings, tent, barrels and lamps (D3: POST.dress), dressCamp's outer pieces (CAMP.fit)
//   teststand.js  the stand outside the gate (from POST: x0 − 2.4, gateZ − 4.2)
//   storylife.js  the dig crew's yard (DIG_YARD, YARD) and rounds: their legs at the post follow the post, at the dig the dig
//   story/network.js  chapter 10's bore fight (POST.net: the drones' ring and their way in, the two cabins' doors)
//   vehicles2.js  Hesk's yacht stop before the post's gate (STAND_STOP)
// Plain data: no imports.
//
// DESERT-1812 D3 (the owner, 18.12: our extra places keep their story, on ground the original leaves free, off its
// paths and axes; docs/lba-maturity/DESERT-1812-D3.md): the research post moves off the original's park-gate path
// (x 38–50) to the free sand east of the rock (x 76–90, z −27…−8, the approved site x 72–90, z −32…−8), compact, its
// pad at the original's ground there; Ilka's camp is trimmed to x −18…−5, z −52…−41, its flat down onto the original's
// dune. `?desert1812=old`: both as they were (the same switch as desert1812plan.js D1812, read here: no imports).
export const D3 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();

// the research post's fence (x0…x1, z0…z1; z1 the north side), its pad's level, the gate on the west side at gateZ;
// margin: how far past the fence the pad's level holds before it blends into the ground (desert.js keepMix), blend: how
// far the dunes are kept down round it
export const POST = D3
  ? { x0: 76, x1: 90, z0: -27, z1: -8, y: 0.9, gateZ: -18.5, margin: 1, blend: 3 }
  : { x0: 26, x1: 58, z0: -34, z1: -8, y: 1.6, gateZ: -21 };
const at = (dx, dz) => ({ x: POST.x0 + dx, z: POST.z0 + dz });   // (from the fence's south-west corner)
// the post's pieces: the three cabins (the office, the bunk cabin, the store: ihomes.js post-cabin0…2), the test bore's
// derrick, its pressure tank (from the bore) and the pipe to it (from the bore: [dx, dz, y]), the guards' patrol, the
// crates [x, z, size], the generator, the floodlight's mast and its lamp
// (D3: 14 × 19 m. The office and the store along the south fence, the bunk cabin in the north-west, the bore in the
//  yard, its tank lying along the west half of the office's front, which has no window (it stood
//  between the office door and the gate, 0.5 m from the door's landing) with its pipe over head height; the watch walks the north strip between the bore and the
//  bunk cabin, east and west (in a yard this small a round past the office had the office door in its cone from every
//  corner: a save at the door woke to the drones and the dog 2 m off; along the strip the door stays outside the
//  cone, 0.75 rad); the north-east corner (x 85.8–88.2, z −16…−8.8) kept free for the crew's bunkhouse tower, D4's:
//  BUNK_SLOT)
export const POST_PARTS = D3 ? {
  cabins: [{ ...at(4.4, 2.2), w: 7, d: 3.4, office: true }, { ...at(3.6, 16.9), w: 6, d: 3.2, ry: Math.PI }, { ...at(10.8, 2.1), w: 5, d: 3.2 }],
  bore: at(5, 9.6),
  tank: [-1.8, -4.4],
  pipe: [[-0.1, -0.8, 1.0], [-0.25, -1.3, 2.3], [-0.9, -2.5, 2.45], [-1.7, -3.55, 2.2]],
  patrol: [at(1.8, 13.1), at(8.2, 13.1)].map((p) => [p.x, p.z]),
  crates: [[8.1, 17.5, 0.9], [8.05, 18.45, 0.8], [13.4, 4.6, 0.8]].map(([dx, dz, s]) => { const p = at(dx, dz); return [p.x, p.z, s]; }),
  gen: at(12.4, 6.2),
  mast: at(13.4, 10.4),
  lamp: at(13.0, 10.2),
} : {
  cabins: [{ ...at(8, 4), w: 7, d: 3.4, office: true }, { ...at(24, 4), w: 6, d: 3.2 }, { ...at(26, 21), w: 5, d: 3.2, ry: Math.PI }],
  bore: at(16, 16),
  tank: [5, 2],
  pipe: [[0.8, 0, 0.8], [2.5, 1, 1.0], [3.4, 2, 1.6]],
  patrol: [at(4, 22), at(18, 22), at(30, 14), at(18, 10), at(4, 10)].map((p) => [p.x, p.z]),
  crates: [[4, 18, 1], [5.2, 18, 0.8], [4.5, 19.2, 0.9], [28, 8, 1], [28, 9.2, 1], [10, 24, 0.8]].map(([dx, dz, s]) => { const p = at(dx, dz); return [p.x, p.z, s]; }),
  gen: at(20, 5),
  mast: at(31, 25),
  lamp: at(30.6, 24.6),
};
// D3: the compact post's dressing (desertdress.js dressPost; absent: the old post's own numbers there). Awnings over the
// three cabin doors [x, z, ry, 'red' | 'blue'], the field tent [x, z, ry] (its door to the yard), the water barrels
// [x, z, upright], the lamp posts by the gate, the bore's painted ring (radii). The old break corner's rug, fire pit and
// stools, the workbench, the pipe rack, the tarp heap, the drums, the spool are not taken along (no room, no role).
if (D3) {
  const A = (dx, dz) => { const p = at(dx, dz); return [p.x, p.z]; };
  POST.dress = {
    awnings: [[...A(7.0, 3.9), 0, 'red'], [...A(12.4, 3.7), 0, 'blue'], [...A(5.7, 15.3), Math.PI, 'red']],
    tent: [...A(11.2, 8.4), -Math.PI / 2],
    barrels: [[...A(0.45, 13.25), true], [...A(0.45, 14.05), true], [...A(1.05, 13.65), false]],
    lamps: [A(0.7, 6.0), A(0.7, 11.0)],
    ring: { at: [POST_PARTS.bore.x, POST_PARTS.bore.z], yellow: [2.2, 2.4], black: [1.9, 1.96] },
  };
  // chapter 10's bore fight (story/network.js): the drones' ring round the bore, where the three come in (over the east
  // fence, clear of the cabins, the tent and the tower's slot), and the two cabin doors the clone and the guard come out of
  // (the office's and the store's, 0.2 m out past their door spots: the guard's stand-down walks him 1 m back, to the door)
  POST.net = { R: 5, drones: [A(10.2, 5.2), A(13.2, 12.4), A(8.9, 13.6)], clone: A(7.0, 4.9), guard: A(12.4, 4.7) };
}
// D3: the slot the crew's bunkhouse tower (desert1812/crater.js BUNKHOUSE, D4's to move) takes in the post's north-east
// corner, its door on the west face into the yard
export const BUNK_SLOT = D3 ? { x: 87.0, z: -12.4 } : null;
// D3: where an old save standing on the post's old ground is put (desert.js R.saneSpot): the old fence's box, 3 m round it
export const OLD_POST = { x0: 23, x1: 61, z0: -37, z1: -5, y: 1.6 };
// the people's marks at the post (desert.js R.npcSpots) and Ilka's at her camp {x, z, a}
// (D3: the camp's middle on the dune's top, its flat r 5 at 1.8 m (the original's ground under it within 0.3 m on
//  average; it stood 2.0 m over it); its flat as far as the dunes are kept down: CAMP.flat [from, to])
export const CAMP = D3 ? { x: -11.5, z: -46.5, flat: [9, 5] } : { x: -10, z: -46 };
export const CAMP_Y = D3 ? 1.8 : 3.0;
export const CAMP_KEEP = [CAMP.x, CAMP.z, D3 ? 5 : 12];
// D3: dressCamp's outer pieces drawn in, so the camp keeps inside x −18…−5 (off the cemetery's north-stair path at
// x −3…+3, the wire posts north of it and the signpost south-west of it): [dx, dz] from CAMP
if (D3) CAMP.fit = { bell: [-4.6, 0.2], tele: [5.4, -1.0], easel: [5.4, 3.0], crates: [-5.6, -2.2], sieve: [-5.6, 3.4] };
// D3: the spare gear by the camp (desertold.js GEAR167: it stood 7 m north of her camp on open sand), in the camp behind
// the ridge tent; the camp's two containers (containers.js DESERT_AT d-camp-trunk, d-camp-crate) with the camp
export const CAMP_GEAR = D3 ? {
  barrels: [[-11.5, -51.3], [-10.85, -51.65]],
  crates: [[-13.3, -51.2, 0.2, 0.8], [-12.45, -51.4, 0.25, 0.7]],
  sack: [-10.2, -51.2, 0.9],
  trunk: [-14.9, -50.6], crate: [-14.9, -41.8],
} : null;
// ILKA-2612 (registry row 549; Dan's picture of 24.12; `?ilka2612=old`: as it was): D3 had moved her mark under the tarp's low
// edge, at the very spot of the lantern that hangs there: its bars stood through her neck (the "black strips"), the canvas cut
// her ears off her head. Her mark is where it was before D3, a step south, clear of the tarp (her notes stop is behind the
// table again, as castrounds.js means it); desertdress.js holds the tarp over her ears and hangs the lantern by the pole.
export const ILKA2612 = (() => { try { return D3 && new URLSearchParams(globalThis.location?.search || '').get('ilka2612') !== 'old'; } catch { return D3; } })();
export const EXTRA_SPOTS = D3 ? {
  ilka: ILKA2612 ? { x: CAMP.x + 3, z: CAMP.z + 3, a: Math.PI * 0.75 } : { x: CAMP.x + 3.6, z: CAMP.z + 1.8, a: Math.PI * 0.75 },
  dallan: { ...at(2.6, 8.4), a: -Math.PI / 2 },
  guard: { ...at(-1.5, 11.0), a: -Math.PI / 2 },
} : {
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
// (D3: every fence and the gate stand on the original's own balustrades and rails (bodies 78, 84), the tank on its tree
//  (83), the third trough on its well (75): kept. The second trough stood on the original's fence end (264) before the
//  park gate, in the gate's way: cut (Bram's lance fills at the other two, story/kit2.js waterNear))
export const CORRAL = {
  ns: [[43.6, -57.0], [60.6, -55.6], [43.9, -60.3], [44.2, -63.5], [44.4, -66.8], [44.7, -70.0], [45.0, -73.3], [45.3, -76.5], [45.6, -79.8], [64.1, -58.6], [64.4, -61.8], [64.6, -65.1], [64.9, -68.3], [61.9, -71.9], [62.2, -75.1], [62.5, -78.4], [62.8, -81.6], [63.1, -84.9], [54.5, -68.7], [54.2, -65.4], [53.9, -62.2]],
  ew: [[44.8, -55.0], [62.5, -56.8], [63.2, -69.9], [46.7, -71.2], [50.0, -70.9], [53.2, -70.7], [51.9, -60.9], [48.7, -61.2]],
  gate: { x: 45.7, z: -61.5 },
  troughs: D3 ? [[46.9, -54.0, 0], [49.6, -67.5, 0, 2.6]] : [[46.9, -54.0, 0], [58.8, -53.2, 0], [49.6, -67.5, 0, 2.6]],
  tank: { x: 49.4, z: -65.0 },
  leanTo: { x: 60.0, z: -75.2 },
};

// ------------------------------------------------------------------ anchors for the crew's rounds (storylife.js)
// the post's north fence (its yard, the field kitchen and the fence work are offsets from it) and the dig's middle
export const POST_N = { x: POST.x0, z: POST.z1 };
export const DIG_AT = { x: DIG.x, z: DIG.z };
// the yard north of the post, from POST_N [dx, dz]: the crate pile, the field kitchen (its two water barrels, the hearth
// stone, the fire, the table), and where the crew stand at the fence (looking at it: storylife.js LA)
// (D3: the post is 14 m wide: the kitchen north of its east half, 1–2 m past its east fence, off the east coast's path)
export const YARD = D3 ? {
  pileA: [4, 4.4], barrels: [8.6, 5.3], hearth: [10.35, 5.25], fire: [12, 5.4], table: [15.6, 5.4],
  port: [5.5, 1.4], mech: [11.8, 1.25], clk: [8.6, 1.4],
} : {
  pileA: [5, 4.4], barrels: [20.6, 5.3], hearth: [22.35, 5.25], fire: [24, 5.4], table: [27.6, 5.4],
  port: [14.5, 1.4], mech: [19.2, 1.25], clk: [9.6, 1.4],
};
// Hesk's yacht stop before the post's gate (vehicles2.js YACHT_STOPS 'stand': outside the fence, never inside it)
// (D3: north-west of the post, on the sand between the rock and the fence; its way in from the village past the rock's
//  north end, its way out the same)
export const STAND_STOP = D3 ? {
  stand: [71.6, -6.4], in: [[22, 8], [40, 7.5], [56, 10], [67, 8.5], [71.6, -6.4]],
  out: [[71.6, -6.4], [72.4, 1.5], [66, 9.8], [50, 10.2], [36, 8.5], [22, 8], [8, 10]],
  landing: { x: 73.8, z: -8.0, a: 3.0 }, post: { x: 75.1, z: -5.5 },
} : {
  stand: [20, -15], in: [[22, 8], [21.2, -4], [20, -15]],
  out: [[20, -15], [19.3, -21.4], [18.4, -28], [15.5, -36], [10, -44], [0, -48]],
  landing: { x: 22.2, z: -16.6, a: 2.54 }, post: { x: 23.5, z: -14.1 },
};
