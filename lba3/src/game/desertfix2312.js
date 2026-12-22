// DESERTFIX-2312 (registry row 445, docs/lba-maturity/DESERTFIX-2312.md): old faults an independent walk of Desert Island
// found. ?desertfix2312=old turns all of it off, ?desertfix2312=old-<part> one part (several: old-school,old-sign).
//   school    the School's lane: its cobbles were the ground's paint, stretched up the banks as spikes wherever one point of
//             the grid was low and the next high. Now one level slab over the lane's floor; the banks are plain rock and the
//             paving ends where they rise out of it
//   sign      the SCHOOL OF MAGIC board: from inside the bank to in front of it, at the lane's bend, facing the inner gate
//   store     the core store's front: the ridge's slope came up through the doorway; the ground is cut to the sill as far
//             as the front's own body, which stands over the cut
// Local metres (desert.js's frame). No imports: desert1812/crater.js and bu70.js read this.
const OFF = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('desertfix2312') || '').split(','); } catch { return []; } })();
export const FIX2312 = (part) => !OFF.includes('old') && !OFF.includes('old-' + part);

// the lane's floor: every level point (0.30 m) lies in this box, all else in it is bank. The paving's outline runs over the
// level ground only, its long sides straight (the ground's metre grid rises in right-angled notches along this diagonal
// lane: the slab stops at their inner corners, the bits of flat ground outside it are rock as the banks are)
export const LANE_SLAB = FIX2312('school') ? { x0: -5.3, x1: 8.6, z0: -11.8, z1: 1.2, y: 0.3, drop: 0.025,
  pts: [[-4, -11.8], [-4, -11], [-3, -10], [-1, -8], [1, -8], [1, -4], [-1, -2], [-1, -1], [1, -1], [1, 1.2], [5, 1.2], [5, 1], [6, 0], [7, 0], [8, -1], [8, -2], [6, -2], [2, -7], [2, -9], [-1, -9], [-1, -11.8]] } : null;
const inSlab = (x, z) => LANE_SLAB && x > LANE_SLAB.x0 && x < LANE_SLAB.x1 && z > LANE_SLAB.z0 && z < LANE_SLAB.z1;
// the ground's paint on the lane and its banks: rock (the gully's sand east of x 6.5 stays)
export const laneRock = (x, z) => !!inSlab(x, z) && !(x > 6.5 && z < -3);
// the ground is drawn a little lower under the slab, so the two are never in one plane (he walks on the slab's height)
export const laneVisY = (x, z, h) => (inSlab(x, z) && h < LANE_SLAB.y + 0.025 ? h - LANE_SLAB.drop : h);

export const SIGN_AT = FIX2312('sign') ? { x: 0.35, z: -7.05, ry: 2.6, y: 0.3 } : null;

// the core store's front (bu70.js BUT: x 35, its body z 56.4 to 58.4, 7.4 wide): the ground's row behind the doorway
export const storeCut = (x, z) => FIX2312('store') && x > 31.9 && x < 38.1 && z > 56 && z < 57.2;
