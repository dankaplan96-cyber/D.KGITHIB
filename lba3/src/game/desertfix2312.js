// DESERTFIX-2312 (registry row 445, docs/lba-maturity/DESERTFIX-2312.md): old faults an independent walk of Desert Island
// found. ?desertfix2312=old turns all of it off, ?desertfix2312=old-<part> one part (several: old-school,old-sign).
//   school    the School's lane: its cobbles were the ground's paint, stretched up the banks as spikes wherever one point of
//             the grid was low and the next high. Now one level slab over the lane's floor; the banks are plain rock and the
//             paving ends where they rise out of it
//   sign      the SCHOOL OF MAGIC board: from inside the bank to in front of it, at the lane's bend, facing the inner gate
//   store     the core store's front: the ridge's slope came up through the doorway; the ground is cut to the sill as far
//             as the front's own body, which stands over the cut
//   ridge     the ridge behind the town's spotted rocks: rock over its crest as the original's (only its slopes were, a thin grey V)
//   ropestop  the rim rope before the code: an Athletic jump cleared its 1.3 m stop, and the chapter's guard (story/dig.js)
//             put him back at the gate in mid-air. A second stop over the ropes and the gate's pole, gone once the gate is
//             open and none to the ball; a save inside the rope loads at the gate; the guard, if ever, moves him under a fade
//   tours     the tours board beside the core store: its line ran out over both ends of the board; the same words, sized to it
//   dig       the dig's board walls: he walked through them. The two inner walls are solid, up and down; the ramps between
//             them stay open (DIG_RAMPS), the ball flies over as before. The outer wall stays as it was: the rope's straight
//             runs come within 0.5 m of it, so solid it would leave no way from the gate pole to the first ramp
//   mast      the research post's tall lamp mast by the bunkhouse tower: solid
//   crag      the boulders over the monster cave: the rock is drawn higher where the slope runs into it (rooms161m.js rise),
//             its solids were not; now they rise with it
//   billboard Temple Park's board: a plain wooden back between its posts
//   tarra     Mother Tarra's house (the kit's graniteHouse): its cornice had no top, so from above the ledge between its
//             outer edge and the parapet was a slit into the house; the same behind its door frame's two
//             upper corners
// Local metres (desert.js's frame). No imports: desert1812/crater.js and bu70.js read this.
const OFF = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('desertfix2312') || '').split(','); } catch { return []; } })();
export const FIX2312 = (part) => !OFF.includes('old') && !OFF.includes('old-' + part);

// the lane's floor: every level point (0.30 m) lies in this box, all else in it is bank. The paving's outline runs over the
// level ground only, its long sides straight (the ground's metre grid rises in right-angled notches along this diagonal
// lane: the slab stops at their inner corners, the bits of flat ground outside it are rock as the banks are)
export const LANE_SLAB = FIX2312('school') ? { x0: -5.3, x1: 8.6, z0: -12.2, z1: 1.2, y: 0.3, drop: 0.025,
  pts: [[-4, -12.15], [-4, -10], [-3, -9], [-2, -8], [1, -8], [1, -4], [-1, -2], [-1, -1], [1, -1], [1, 1.2], [5, 1.2], [5, 1], [6, 0], [7, 0], [8, -1], [8, -2], [6, -2], [2, -7], [2, -9], [-1, -9], [-1, -12.15]] } : null;
const inSlab = (x, z) => LANE_SLAB && x > LANE_SLAB.x0 && x < LANE_SLAB.x1 && z > LANE_SLAB.z0 && z < LANE_SLAB.z1;
// the ground's paint on the lane and its banks: rock (the gully's sand east of x 6.5 stays)
export const laneRock = (x, z) => !!inSlab(x, z) && z > -11.9 && !(x > 6.5 && z < -3);
// the ground is drawn a little lower under the slab, so the two are never in one plane (he walks on the slab's height)
export const laneVisY = (x, z, h) => (inSlab(x, z) && h < LANE_SLAB.y + 0.025 ? h - LANE_SLAB.drop : h);

// the walked ground made level with the lane: the inner gate's step on the sand side (its row of ground there rolled 1 to
// 8 cm), and two points of the bank's foot (0.54, 0.64 m) whose metre steps cut notches into the edge just inside the gate
const near = (a, b) => Math.abs(a - b) < 0.5;
export const laneGround = (x, z, h) => (LANE_SLAB && ((x > -4.5 && x < -0.5 && near(z, -12) && h < 0.42) || (near(x, -4) && near(z, -9)) || (near(x, -3) && near(z, -8))) ? LANE_SLAB.y : h);

export const SIGN_AT = FIX2312('sign') ? { x: 0.35, z: -7.05, ry: 2.6, y: 0.3 } : null;

// the core store's front (bu70.js BUT: x 35, its body z 56.4 to 58.4, 7.4 wide): the ground's row behind the doorway
export const storeCut = (x, z) => FIX2312('store') && x > 31.9 && x < 38.1 && z > 56 && z < 57.2;

// the ridge behind the town's spotted rocks (local x -60 to -42, z 7 to 13): rock over its crest as the original's, down to
// about 5.6 m on the town's side. Only its two slopes were steep enough for rock, so a thin grey V stood on the sand
export const ridgeRock = (x, z, h) => (FIX2312('ridge') && x > -60 && x < -42 && z > 6.5 && z < 13.5 ? Math.min(1, Math.max(0, (h - 5.5) / 0.3)) : 0);

// the dig's walls (desert.js DIG, its rings r, r - 4, r - 8): solid from the boards (rk - 0.35) out to rk + 0.35, or
// further on a stretch where the sand's step reaches out more (digWallOut): he could have slid into it and not climbed back. An old save on a wall: to the terrace above it
export const DIG_WALL = FIX2312('dig') ? { from: 1, in: 0.4, out: 0.35 } : null;
// the outer face over one stretch of boards, its middle at angle a: past the last sand too steep to climb (it is drawn from
// the metre grid, so it reaches out unevenly); he stands 0.4 m from the face
export function digWallOut(H, D, a, da, rk) {
  let t = 0; for (let i = -2; i <= 2; i++) { const c = Math.cos(a + da * i / 2), s = Math.sin(a + da * i / 2), h = (q) => H(D.x + c * (rk + q), D.z + s * (rk + q)); for (let q = 0.4; q < 1; q += 0.05) if (h(q + 0.05) - h(q) > 0.045) t = q + 0.05; }
  return Math.max(DIG_WALL.out, Math.min(0.6, t - 0.35));
}
export function digWallSpot(at, D, ox, oz, onRamp) {
  if (!DIG_WALL) return null;
  const dx = at.x - ox - D.x, dz = at.z - oz - D.z, r = Math.hypot(dx, dz), a = Math.atan2(dz, dx);
  for (let k = DIG_WALL.from; k < 3; k++) { const rk = D.r - 4 * k; if (r > rk - 0.85 && r < rk + 0.75 && !onRamp(a, k)) { const q = rk + 0.9; return { x: ox + D.x + dx / r * q, z: oz + D.z + dz / r * q, a: at.a ?? 0 }; } }
  return null;
}

// the rim rope before the code. ROPE_STOP: how far over the rim the second stop reaches (his jump, 1.2 m, off anything there)
export const ROPE_STOP = FIX2312('ropestop') ? 4 : 0;
export const ROPE_KEEP = FIX2312('ropekeep');   // (the rope stays shut to a jump once the barrier is up)
// a save inside the rope while the gate is shut: at the gate, outside. `line`: the rope's posts and the pole's two ends, in
// order round the rim (island-local)
export function ropeSpot(at, line, open, spot, ox, oz) {
  if (!ROPE_STOP || open) return null;
  const x = at.x - ox, z = at.z - oz; let inn = false;
  for (let i = 0, j = line.length - 1; i < line.length; j = i++) { const [ax, az] = line[i], [bx, bz] = line[j]; if ((az > z) !== (bz > z) && x < (bx - ax) * (z - az) / (bz - az) + ax) inn = !inn; }
  return inn ? { ...spot, a: Math.PI / 2 } : null;
}
