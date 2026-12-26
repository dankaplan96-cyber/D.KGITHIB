// PLACES-2512 (docs/lba-maturity/PLACES-2512.md; the owner, 25.12: "check lamps and things that stand in an odd place, in
// the middle of a path or a corridor", then "yes" to mending all 12): railings he walked through are solid; what stood
// in the middle of a way stands beside it, at a wall or on what it leaned on.
// One switch for the lot, on by default; ?places2512=old: as before.
export const PLACES = typeof location === 'undefined' || !/[?&]places2512=old\b/.test(location.search);

// a fence beside a steep cell is solid on these isles (zislands.js small(); not the Platform: its house's door, SMALLFIX-27-11).
// From a little under its own foot up: what slides on the face below it is not held
export const railSolid = (name, o) => PLACES && o.shape === 'fence' && (name === 'otringal' || name === 'knartas');

// the isles' own pieces: [kind, x, z (island-local), dx, dz], or left out ('out')
const MOVED = { celebration: [['lamp', -3.74, 0.91, 0.95, -0.2]], otringal: [['planter', -0.19, 78.31, 'out']] };
export function place2512(name, it) {   // -> false: left out
  const n = PLACES && MOVED[name]?.find((q) => q[0] === it.kind && Math.hypot(q[1] - it.x, q[2] - it.z) < 0.15);
  if (!n) return true;
  if (n[3] === 'out') return false;
  it.x += n[3]; it.z += n[4]; return true;
}
// Citadel: the boulder on the path at the little jetty's foot (world.js)
export const jettyStone = (x, z) => PLACES && Math.hypot(x + 85.97, z - 92.28) < 0.6;
