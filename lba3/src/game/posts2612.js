// POSTS-2612 (docs/lba-maturity/POSTS-2612.md; the owner, 25-26.12: the fences inside rooms and the posts in the air,
// measured first, then "yes, mend all 14"): rails and ropes he walked through are solid, posts reach what they stand on,
// what floated is set down or left out.
// One switch for the lot, on by default; ?posts2612=old: as before.
export const POSTS = typeof location === 'undefined' || !/[?&]posts2612=old\b/.test(location.search);

const near = (o, body, x, z) => o[8] === body && Math.hypot(o[0] - x, o[1] - z) < 0.1;
// the isles' original pieces (raw decor: [x, z, y, sx, sy, sz, beta, kind, body])
const LEFT = {   // left out where they stand in the lists (kind 'out': zislands.js shapeOf), so nothing dealt after them moves
  undergas: [[11, 44.09, 43.23], [11, 45.8, 45.8], [11, 43.23, 46.66], [13, 44.15, 45.97], [12, 45.94, 44.3]],   // lamps and a pole standing in the open cloud
  platform: [[13, -23.92, -27.43]],   // a rail over the house's dome
};
const DOWN = { celebration: [[5, -22.13, -14.77, 0.7], [5, -22.13, -3, 0.7]] };   // two saplings, from 2.5 m up to the ground
export function posts2612(name, L) {
  const out = POSTS && LEFT[name], down = POSTS && DOWN[name];
  if (!out && !down) return L;
  return { ...L, decor: L.decor.map((o) => {
    if (out?.some(([b, x, z]) => near(o, b, x, z))) return [...o.slice(0, 7), 'out', o[8]];
    const d = down?.find(([b, x, z]) => near(o, b, x, z));
    return d ? [o[0], o[1], d[3], ...o.slice(3)] : o;
  }) };
}
