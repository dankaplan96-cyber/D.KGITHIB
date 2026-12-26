// LEFTOVERS-29 (P155's source): a merged geometry's triangles with a zero-length vertex normal, mended where they are
// merged (game/kit.js, game/island.js, game/zeelich.js mergeGeos).
// three's shape triangulation (ExtrudeGeometry's caps, earcut) makes an ear of three points in a line where a profile
// has them — every inner corner of a flight of steps' side lies on one line (flat-town's promenade stair, island.js) —
// and computeVertexNormals gives such a triangle a zero normal. Moved into the world its three points are no longer
// exactly in line (float rounding: 7.6e-7 m²), so it covers a stray pixel now and then, and the lighting's
// normalize(0) wrote NaN into the scene target there (ORDER-85; the shader guard fix-p155b stays).
// Each such triangle smaller than MEND_AREA is made exactly degenerate (its three indices one vertex: never drawn; the
// index count, and so every part's range, unchanged); a larger one (none known) takes its face's normal at those
// vertices.
const MEND_AREA = 1e-4;   // m²: a centimetre square; a zero normal on anything smaller is a sliver, not a surface
export function mendNormals(pos, nor, idx) {
  let collapsed = 0, faced = 0;
  const zero = (i) => nor[i * 3] * nor[i * 3] + nor[i * 3 + 1] * nor[i * 3 + 1] + nor[i * 3 + 2] * nor[i * 3 + 2] < 1e-8;
  for (let t = 0; t + 2 < idx.length; t += 3) {
    const a = idx[t], b = idx[t + 1], c = idx[t + 2];
    if (a === b && b === c) continue;
    if (!zero(a) && !zero(b) && !zero(c)) continue;
    const ux = pos[b * 3] - pos[a * 3], uy = pos[b * 3 + 1] - pos[a * 3 + 1], uz = pos[b * 3 + 2] - pos[a * 3 + 2];
    const vx = pos[c * 3] - pos[a * 3], vy = pos[c * 3 + 1] - pos[a * 3 + 1], vz = pos[c * 3 + 2] - pos[a * 3 + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
    if (l / 2 < MEND_AREA) { idx[t + 1] = a; idx[t + 2] = a; collapsed++; continue; }
    for (const i of [a, b, c]) if (zero(i)) { nor[i * 3] = nx / l; nor[i * 3 + 1] = ny / l; nor[i * 3 + 2] = nz / l; faced++; }
  }
  return { collapsed, faced };
}
