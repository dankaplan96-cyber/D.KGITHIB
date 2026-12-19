// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the island's sand tracks and Hesk's yacht line.
// desert.js's local frame (metres). D7 (local/desert-1812-paths) edits this file; what reads it follows: desert.js (the
// tracks' flats and colours, the yacht's stop at the village and its ends, R.yacht), keshlife.js (Hesk's poles, the
// drift over the dig's track), containers.js (the rings round the yacht's stops). Plain data: no imports.

// the sand tracks: the first four are smoothed into the original's ground (desert.js SMOOTH_TRACKS)
// (DESERT-1812 D3: the research post has gone east of the rock: the first track's spur to its old gate, over the
//  original's park-gate path, ends at the fork (0, 9). ?desert1812=old: as before. Read inline: no imports)
const D3 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
export const TRACKS = [
  [[-86, 4], [-70, 4], [-58, 3], [-40, 5], [-22, 7], [0, 9], ...(D3 ? [] : [[22, 6], [26, -21]])],
  [[0, 9], [18, 18], [42, 24], [50, 27]],
  [[-22, 7], [-18, -20], [-12, -38]],
  [[0, 9], [6, 30], [10, 44]],
  // WORLD-80 step 3: from the plaza north past the oasis's rim, through the gap in the big house's garden wall, over
  // the land bridge and along the pool's east rim to the School of Magic (desertold.js)
  [[-46, -2], [-47, -26], [-45, -46], [-49, -58], [-49.5, -66.3], [-60, -67.3]],
];
// the yacht parked at the village, and its other stops (desert.js ENDS: the camp, the dig)
export const YACHT = { x: -24, z: 11, a: 0 };
export const YACHT_ENDS = { camp: [-8, -40], dig: [44, 25] };
// the sand-yacht's routes, out and back (desert.js rides them; Hesk's poles mark them)
export const YACHT_ROUTES = {
  toCamp: [[-24, 11], [-20, -6], [-17, -24], [-13, -36], [-8, -40]],
  toDig: [[-24, 11], [-4, 10], [16, 16], [36, 22], [44, 25]],
  toVillage: [[44, 25], [24, 18], [0, 10], [-20, 9], [-24, 11]],
  campToVillage: [[-8, -40], [-14, -30], [-19, -12], [-22, 4], [-24, 11]],
};
// a drift over the yacht's track to the dig (keshlife.js)
export const DRIFT = { x: 9.5, z: 14.5, r: 3.2, h: 0.55 };
