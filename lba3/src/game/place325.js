// PLACE-325 (the user, 3.12, on PLACE-324's scan: "fix the obvious ones"): where goods and the yard's fittings stand.
//   - the garden standpipe on Twinsen's house wall, not loose in the path (story/hometap.js YARD);
//   - the "Bug St." sign at the path's edge, facing it (town.js);
//   - the depot's barrels and two breakable crates off the path, against its south fence (island.js);
//   - goods (barrels, crates, sacks, crates of jars, gas bottles) never alone in the open: against the nearest wall
//     within reach, else beside an existing group, else not placed (zislands.js's planner, containers.js newPiece, the
//     Ballastra quays' hand lists, Citadel's last breakable crate).
// ?place325=old: every placement as it was, exactly.
// No imports: town.js, island.js, zislands.js and containers.js all read it.
export const PLACE325_OLD = typeof location !== 'undefined' && /[?&]place325=old\b/.test(location.search);
export const PLACE325 = !PLACE325_OLD;
// how far a wall is looked for round a piece (m); the gap left to it (STUCK-320's rule: under WALL_SHUT = 0.1, or
// WALL_OPEN = 0.9 and more, engine/physics.js); "alone": this far or more from every wall, and no piece within NEAR
export const GOODS_REACH = 4, GOODS_GAP = 0.04, ALONE = 1.2, NEAR = 0.8;

// the signed distance from a brick's outline (negative inside)
export function sdOf(c, x, z) {
  if (c.type === 'cyl') return Math.hypot(x - c.x, z - c.z) - c.r;
  const co = c.cos ?? Math.cos(c.rot || 0), si = c.sin ?? Math.sin(c.rot || 0);
  const dx = x - c.x, dz = z - c.z, ex = Math.abs(dx * co - dz * si) - c.hw, ez = Math.abs(dx * si + dz * co) - c.hd;
  return ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez);
}
// a footprint's outline: a disc { r }, or a box { hw, hd } turned ry (three.js's rotation.y)
export function outline(x, z, ry, fp) {
  const out = [];
  if (fp.r != null) { for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; out.push([x + Math.cos(a) * fp.r, z + Math.sin(a) * fp.r]); } return out; }
  const co = Math.cos(ry), si = Math.sin(ry), n = 6;
  for (let i = 0; i <= n; i++) for (const [u, v] of [[-1 + 2 * i / n, -1], [-1 + 2 * i / n, 1], [-1, -1 + 2 * i / n], [1, -1 + 2 * i / n]]) { const lx = u * fp.hw, lz = v * fp.hd; out.push([x + lx * co + lz * si, z - lx * si + lz * co]); }
  return out;
}
// a wall for goods: a brick that stops him on the ground there, 1.2 m or more over it and a metre or more along a side
// (a house, a shed, a fence, a wall), as citydress.js's STUCK-320 rule reads one
export const isWall = (physics, c, y) => !c.fill && physics.stops(c, y) && c.top - y >= 1.2 && (c.type === 'cyl' ? c.r >= 1 : Math.max(c.hw, c.hd) >= 1);
// a wall goods may be set against: one that is drawn as a wall (a house, a hut, a fence) — not a piece's see-through
// keep-out (a stall's, a mine mouth's, a water tank's frame: PLACE-325's first pass set goods by those, 3.6 m from anything drawn)
export const isFace = (physics, c, y) => !c.seeThrough && isWall(physics, c, y);
// the nearest wall to a footprint within `reach` of its edge: { c, g (the gap), nx, nz (out of the wall) }, or null
export function wallNear(physics, x, z, ry, fp, y, reach = GOODS_REACH, pick = isWall) {
  const O = outline(x, z, ry, fp), R = (fp.r ?? Math.hypot(fp.hw, fp.hd)) + reach;
  let best = null;
  const seen = new Set();
  for (const [px, pz] of [[x, z], [x + R * 0.7, z], [x - R * 0.7, z], [x, z + R * 0.7], [x, z - R * 0.7]]) for (const c of physics.near(px, pz)) {
    if (seen.has(c)) continue; seen.add(c);
    if (!pick(physics, c, y) || sdOf(c, x, z) > R) continue;
    let g = Infinity, at = null; for (const p of O) { const d = sdOf(c, p[0], p[1]); if (d < g) { g = d; at = p; } }
    if (g > reach || (best && best.g <= g)) continue;
    const e = 1e-3, gx = sdOf(c, at[0] + e, at[1]) - sdOf(c, at[0] - e, at[1]), gz = sdOf(c, at[0], at[1] + e) - sdOf(c, at[0], at[1] - e), L = Math.hypot(gx, gz) || 1;
    best = { c, g, nx: gx / L, nz: gz / L };
  }
  return best;
}
// is a footprint clear of every brick standing over the ground there (but `skip`), by `pad`?
export function footClear(physics, x, z, ry, fp, y, pad = 0.02, skip = null) {
  const O = outline(x, z, ry, fp);
  for (const c of physics.near(x, z)) {
    if (c === skip || !c.enabled || c.top < y + 0.05 || c.bottom > y + 1.7) continue;
    if (sdOf(c, x, z) > (fp.r ?? Math.hypot(fp.hw, fp.hd)) + pad + 0.5) continue;
    for (const p of O) if (sdOf(c, p[0], p[1]) < pad) return false;
  }
  return true;
}
// the piece slid square onto the nearest wall, when its gap to it is neither shut nor open (STUCK-320): { x, z }, or
// null (no such wall, or the way there is not clear)
export function shutToWall(physics, x, z, ry, fp, y, open = 0.9, pick = isWall) {
  const w = wallNear(physics, x, z, ry, fp, y, open, pick);
  if (!w || w.g < 0.1 || w.g >= open) return null;
  const d = w.g - GOODS_GAP, qx = x - w.nx * d, qz = z - w.nz * d;
  return footClear(physics, qx, qz, ry, fp, y, 0.02, w.c) ? { x: qx, z: qz, g: GOODS_GAP } : null;
}
