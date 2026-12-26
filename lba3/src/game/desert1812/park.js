// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): Temple-Park, the original's section 67 between
// the research post and the Hacienda. desert.js's local frame (metres). D6 (local/desert-1812-park) edits this file;
// what reads it follows: desertpolish3.js (the kiosk, the gate's way in, the well and its door S127: R.dp3),
// desertold.js (the gate's twin pillars and their low walls). The Temple of Bù's way in at the park's head is the
// temple branch's (desert1812plan.js SITE), not this file's. Plain data: it imports one switch (fences2412.js).
//
// DESERT-1812 D6 (docs/lba-maturity/DESERT-1812-D6.md): the park's details on the original's spots (the study's
// objects.csv, in our frame): the kiosk 7.5 m south out of the gate with the TEMPLE PARK billboard across the way from it,
// the well 2.8 m west into its walled square, the corral's post-and-rail fences replaced by the kit's white balustrade
// on the terrace walls (bodies 78), the corral's water tank by the original's red-leaf tree (body 83), the palm on the
// well's axis, the stall on its spot facing the park, the grass beds and the trodden earth between them. Built by
// desert1812/parkd6.js; desertold.js, desertpolish2.js and park170.js follow the numbers here. The same switch as the
// rest of DESERT-1812: `?desert1812=old` gives the park before it exactly.
// (DESERTFIX-2012: its switch read here as desertfix2012.js reads it, this file importing nothing)
const DF2012 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertfix2012') !== 'old'; } catch { return true; } })();
import { FENCES } from '../fences2412.js';
export const PARK_D6 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
const D6 = PARK_D6;

export const PARK_KIOSK = D6 ? { x: 47.98, z: -42.76 } : { x: 49.0, z: -50.2 };   // (body 92)
export const PARK_GATE = { x0: 51.4, x1: 55.7, z: -54.3 };
export const PARK_WELL = D6 ? { x: 49.65, z: -67.53 } : { x: 52.4, z: -66.6 };    // (body 75; its door S127 at (49.66, −67.5))
// the gate's two 5.2 m ball pillars (bodies 80/81) [x, z, turn, height] and the low walls by them [x, z, turn]
export const PARK_PILLARS = [[55.7, -54.1, Math.PI / 2, 5.15], [51.4, -54.5, Math.PI / 2, 5.15]];
// (FENCES-2412: they met neither each other nor the gate: one from each pillar, straight out along the way in)
export const PARK_WALLS = FENCES ? [[55.7, -52.55, Math.PI / 2], [55.7, -50.43, Math.PI / 2], [51.4, -52.95, Math.PI / 2], [51.4, -50.83, Math.PI / 2]]
  : [[55.3, -52.6, 0], [54.0, -51.4, Math.PI / 2], [51.8, -51.6, Math.PI / 2]];

// ------------------------------------------------------------------ D6
// the kiosk's queue (desertpolish2.js), from the kiosk: three brass posts and the fallen fourth, toward the gate along
// the way's west edge (the sand there is level; south of the kiosk it climbs the post's dune). null: as before
export const PARK_QUEUE = D6 ? { posts: [[1.4, -1.5], [1.4, -2.5], [1.4, -3.5]], fallen: [1.5, -4.7], dir: [0, -1] } : null;
// the billboard (body 93): across the way from the kiosk, its face west to the way (the kit's front is +z)
export const PARK_BILLBOARD = { x: 53.29, z: -43.58, ry: -Math.PI / 2 - 0.0875 };
// the balustrade (the kit's balRun, 3.24 m, on its 0.9 m terrace wall) on the original's 29 spots, plus the two white
// fence pieces either side of the gate (bodies 77, 91). The original's lines lie 5° off our axes: a run along z turns
// BAL_RY.z, one along x BAL_RY.x. [id, x, z, 'z' | 'x', cut] (id: the study's objects.csv row); a cut spot's reason
export const BAL_RY = { z: Math.PI / 2 - 0.0875, x: -0.0875 };
export const BAL_RUNS = [
  // the west side, from the gate's corner to the temple's forecourt
  [207, 43.60, -57.02, 'z'], [210, 43.88, -60.27, 'z'], [211, 44.17, -63.52, 'z'], [212, 44.45, -66.78, 'z'], [213, 44.74, -70.03, 'z'],
  [214, 45.02, -73.28, 'z'], [215, 45.31, -76.53, 'z'],
  [216, 45.59, -79.78, 'z', 'on the temple\'s forecourt (approved, not moved)'],
  // the east side: the gate's corner, the step out, the long side, the step in by the stall
  [208, 60.56, -55.62, 'z'], [217, 64.06, -58.56, 'z'], [218, 64.35, -61.81, 'z'], [219, 64.63, -65.06, 'z'], [221, 64.92, -68.31, 'z'],
  [223, 61.95, -71.85, 'z'], [224, 62.23, -75.10, 'z'],
  // (225–227 stand again since the temple's front moved 3.8 m west with its door (the owner, 19.12): clear of its east
  //  obelisk and pylon, down the forecourt's east side to the rocks, as in the original)
  [225, 62.52, -78.35, 'z'], [226, 62.80, -81.60, 'z'], [227, 63.09, -84.86, 'z'],
  // the south side either side of the gate, its corners
  [206, 44.83, -55.04, 'x'], [205, 48.09, -54.78, 'x'], [264, 58.98, -53.69, 'x'], [209, 62.54, -56.82, 'x'], [222, 63.18, -69.87, 'x'],
  // the well's walled square: its north side (the pen's way in west of it), its east side, its south side
  [238, 48.70, -61.22, 'x'], [237, 51.93, -60.94, 'x'], [236, 53.91, -62.20, 'z'], [235, 54.19, -65.44, 'z'], [234, 54.47, -68.68, 'z'],
  [231, 46.72, -71.23, 'x'],
  [232, 49.99, -70.94, 'x', 'the cross fence on the well-to-temple axis (the order: open the axis)'],
  [233, 53.22, -70.66, 'x', 'the cross fence on the gate-to-temple axis (the order: open the axis)'],
];
// the kit's balCorner where two runs meet at a right angle, and its balPost at a run's free end (the gate, the pen's way
// in (the white rails' east post), the open axis, the forecourt's edge) [x, z]: the runs' end points from the list above (their midpoints, or 0.4 m on)
export const BAL_CORNERS = [[43.34, -55.30], [60.50, -53.78], [60.82, -57.10], [64.03, -56.82], [64.93, -69.83], [61.69, -70.13], [53.66, -60.70], [44.98, -71.50]];
export const BAL_POSTS = [[50.10, -54.60], [56.97, -53.86], [46.69, -61.40], [54.64, -70.69], [48.73, -71.06], [45.48, -78.54], [63.23, -86.47]];
// the white rails (body 84 at (45.65, −61.49)): the gate of the well's square, on the side toward the park's gate; shut in
// the original, standing open now (the way into the square), its leaf back against the park's west wall from its hinge
// on the spot's west end [x, z of the hinge, the leaf's length]
export const PARK_SQGATE = { x: 44.5, z: -61.45, len: 2.7 };
// the red-leaf tree (body 83 at (49.40, −64.99)): the kit's dead red tree in leaf, 0.76 m off the spot, clear of the
// well's rope (bu70.js puts him out of the shaft 0.5 m beyond the rope's read) [x, z, scale, turn]
// (DESERTFIX-2012, ?desertfix2012=old: (48.75, -64.6) ×1.2. Its branches 0.8-1.15 m east of the trunk stood in the gate
//  camera's view of the temple's west flight (8 of 35 rays): 0.55 m west (1.26 m off the original's spot) and ×1.1)
export const PARK_TREE = DF2012 ? { x: 48.2, z: -64.6, s: 1.1, ry: 0.6 } : { x: 48.75, z: -64.6, s: 1.2, ry: 0.6 };
// the green palm on the well's axis (bodies 11/12 at (49.45, −74.4)), 0.9 m west: its trunk stood across the stair's
// west end from the gate's camera; the two dry palms (bodies 9/10 at (56.1, −80.9),
// (60.4, −82.9)) stand on the temple's forecourt now and are not planted
// (DESERTFIX-2012, ?desertfix2012=old: (48.6, -74.6) ×0.95 turned 0.2. Its trunk leaned east across the gate camera's
//  line to the west flight (7 of 35 rays, a whole column of treads): on the original's axis again, 0.4 m from its spot,
//  between the west flight's rays and the low door's, turned so it leans along the line, away from the camera; ×1.0)
export const PARK_PALM = DF2012 ? { x: 49.85, z: -74.4, s: 1.0, ry: 1.77 } : { x: 48.6, z: -74.6, s: 0.95, ry: 0.2 };
// the stall (bodies 82, 85–90 round (60.2, −75.2)): our lean-to, its back wall on the east side, open to the park
export const PARK_STALL = { x: 60.0, z: -75.2 };
// the corral's one trough left (D3 cut the second; the third was the well's stand-in): desertold.js R.troughs, where the
// lance fills (story/kit2.js waterNear), the island's only water for it. Out of the gate's fence line (body 77 stands
// where it stood) onto the sand outside it [x, z, turn]
export const PARK_TROUGHS = [[47.6, -52.1, -0.0875]];
// the grass beds (the original's top view, in our frame), each an outline [x, z, ...]; the fourth, under the temple's
// forecourt, is the forecourt now
export const PARK_BEDS = [
  [44.9, -56.3, 51.0, -56.3, 52.1, -58.4, 51.2, -60.3, 44.9, -60.3],                               // by the gate, west
  [56.5, -58.5, 59.7, -58.2, 61.0, -60.1, 60.8, -63.9, 58.6, -64.8, 56.4, -63.2, 56.0, -60.6],      // the middle, east of the way
  [46.3, -72.4, 50.6, -72.3, 51.4, -74.5, 50.7, -76.4, 46.3, -76.4],                               // round the palm
  [57.3, -70.8, 60.2, -70.6, 60.5, -72.5, 57.7, -72.9],                                            // before the stall
];
// the park's floor inside its walls (trodden brown earth, as the original's; the beds and the well's square aside): an
// outline [x, z, ...], and the well's square (sand, as the original's)
export const PARK_FLOOR = [43.6, -55.3, 51.4, -54.6, 55.7, -54.2, 60.5, -53.8, 60.8, -57.1, 64.0, -56.8, 64.9, -69.8, 61.7, -70.1, 62.4, -77.0, 45.5, -77.0];
export const PARK_SQUARE = { x0: 44.6, x1: 53.9, z0: -71.0, z1: -61.2 };
// where the island's dressers (rocks, scree, shrubs, cacti: desert.js placeClear) keep out: the park inside its walls,
// the kiosk, its queue and the billboard [x0, x1, z0, z1]
export const PARK_CLEAR = [[42.5, 66.0, -78.0, -52.8], [45.5, 56.0, -49.0, -40.5]];
