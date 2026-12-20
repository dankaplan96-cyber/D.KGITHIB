// DESERT-1812 b (docs/lba-maturity/DESERT-1812-TEMPLE.md; the owner approved the sheet, 18.12): the Temple of Bù's way
// in from Temple-Park, a temple front built in Blender (assets/poly/desert1812.json, tools/blender/desert1812_poly.py)
// at the park's head, on the gate's axis, its stair's foot on the original's door line. The plan, read by everything
// that has to know it (temple161plan.js PARK_DOOR, park170.js, bu70.js, desertold.js, desert.js heightFn/placeClear,
// props613.js's kit list) without importing the builder (desert1812.js): no imports but the kit's reader, so no cycle.
// On by default; `?desert1812=old` gives the island before it exactly (today's stone front in the park's corner).
import { makeKit } from './kitpack.js';

export const D1812 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
export const DESERT1812_URL = 'assets/poly/desert1812.json';
export const KEY1812 = '1812';
export const DESERT1812_KIT = makeKit(DESERT1812_URL, 'desert1812');
// (DESERT-1812 D3: the island's missing originals and village lamps, assets/poly/desert1812kit.json
//  (docs/lba-maturity/DESERT-1812-KIT.md): fetched with the desert under the switch; the Hacienda's two street lamps first)
export const DESERT1812K_URL = 'assets/poly/desert1812kit.json';
export const KEY1812K = '1812k';
export const DESERT1812K_KIT = makeKit(DESERT1812K_URL, 'desert1812kit');

// desert.js's local frame (metres): the pieces' origin, the stair's foot on the axis; the forecourt's sand level (the
// park's sand under it, its median: 0.50); the piece's front is +z, toward the gate (desertpolish3.js PARK_GATE, x 53.55)
// (DESERT-1812 D6, the owner 19.12, "move to the original spot": the Temple of Bù's outside door is LBA2's, at the stair's
//  foot on the well's line (49.7, −83.9), a low door under the stair into the old way down; the whole front moved 3.8 m
//  west with it, so the gate's way, the well and the door stand on one line. The portal on the terrace is sealed.)
export const SITE = { x: 49.7, z: -83.8, y: 0.5 };
export const TERRACE_Y = SITE.y + 2.5;   // (the terrace's top: the kit's terrace collider)
// the door's ring: LBA2's door at the stair's foot, the low door under the stair (D6); out: where he comes out of the
// temple, LBA2's landing (48.0, −80.1), 3.8 m out on the forecourt (story/bu70.js exitTo 'bu161-park')
export const DOOR1812 = { x: SITE.x, z: SITE.z + 0.3, r: 1.0, out: { x: 48.0, z: -80.1 } };   // (the ring 0.24 m before the door's face, z −83.74, so he reaches it: 0.4 m from LBA2's −83.9)
// the sealed portal on the terrace (the kit's spot `door`, where the ring was on 18.12: its grille never opens now)
export const PORTAL1812 = { x: SITE.x, z: SITE.z - 9.6 };
// the low door under the stair: the stone block between the two flights (|dx| < hw, from the foot back to the terrace's
// face), the opening in its front (|dx| < ow, oh high over the first tread, a recess od deep)
export const FOOTDOOR = { hw: 1.6, ow: 0.8, oh: 2.15, od: 0.38, sill: 0.3 };
// what stood where the entrance stands now (DESERT-1812-TEMPLE.md, "What has to move"): x0, x1, z0, z1 (desert-local)
export const CLEAR1812 = [
  [38.0, 65.0, -101.0, -76.0],   // the footprint (D6: from x 42 to 38, the front 3.8 m west): today's front and mound, the corral fences' ends, two palms, the boulders
  [47.6, 52.0, -76.0, -73.0],    // the forecourt's front on the old way up (the drifted stepping stones)
  [44.0, 49.0, -78.0, -73.0],    // the forecourt's west corner: the third palm (46.4, −73.6), a shrub
  [56.0, 65.0, -78.0, -72.5],    // its east corner: the crate stack on posts (60, −75.2), a shrub
  [38.0, 44.0, -78.0, -73.0],    // (D6) the forecourt's west corner, 3.8 m further west now
];
export const in1812 = (x, z, m = 0) => CLEAR1812.some(([x0, x1, z0, z1]) => x > x0 - m && x < x1 + m && z > z0 - m && z < z1 + m);
// (desert.js placeClear: the rocks, scree, shrubs and cacti kept out of it)
export const d1812Clear = (x, z, r = 0) => D1812 && in1812(x, z, r);

const sm = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// desert.js heightFn, last: the forecourt and the bays beside the stair level (2 cm under the flags), the sand round
// them eased to it over 3.5 m; under the stair a ramp just below its treads (so the sand never shows through, and the
// door is still reached if the kit has not come); the hill cut down under the terrace and the way in to the dark.
const FLAT = { hw: 11.2, z0: -4.62, z1: 7.0 };
export function d1812Ground(x, z, h) {
  if (!D1812) return h;
  const dx = Math.abs(x - SITE.x), dz = z - SITE.z, Y = SITE.y;
  if (dx > FLAT.hw + 3.6 || dz > FLAT.z1 + 3.6 || dz < -15.6) return h;
  const level = Y + 0.02;
  if (dz < FLAT.z0) {   // the terrace, the portal and the way in: never above the terrace's top
    const cap = TERRACE_Y - 0.08;
    if ((dx < 8.2 && dz >= -12.6) || (dx < 2.6 && dz >= -15.5)) return Math.min(h, cap);
    if (dx < FLAT.hw && dz >= -12.6) return Math.min(h, level);   // (inside the pylons: down to the forecourt, no sand wedge on their fronts)
    return h;
  }
  if (dx <= FLAT.hw && dz <= FLAT.z1) {
    if (dx < 6.2 && dz < 0) return Math.min(Y - 0.08 + -dz * (0.2 / 0.42), TERRACE_Y - 0.08);   // (under the stair and its cheeks)
    return level;
  }
  const d = Math.hypot(Math.max(0, dx - FLAT.hw), Math.max(0, dz - FLAT.z1)), w = 1 - sm(0, 3.5, d);
  return h + (level - h) * w;
}
