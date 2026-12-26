// STUCK-190 (docs/lba-maturity/STUCK-190.md): an action at a large or long thing answers along its edge, not at one
// point of it. A pilot tester could not fill Brosk's jar (P189): the pond answered within 2.2 m of one spot of its rim.
// These give the point of a thing's edge nearest Twinsen; a story file measures it with dist() and considers it with
// the same kind as its old point, the old point kept too (the nearest wins: findInteractable ranks them, one prompt).
// Pure functions: no game state, world metres, x/z only.

// the point of the segment a–b nearest (hx, hz)
export function segPoint(hx, hz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz;
  const t = L > 1e-9 ? Math.max(0, Math.min(1, ((hx - ax) * dx + (hz - az) * dz) / L)) : 0;
  return { x: ax + dx * t, z: az + dz * t };
}

// a segment through (cx, cz), `hl` m each way, turned `ry` (its length along the local x axis, three.js's rotation.y)
export function alongPoint(hx, hz, cx, cz, hl, ry = 0) {
  const ux = Math.cos(ry), uz = -Math.sin(ry);
  return segPoint(hx, hz, cx - ux * hl, cz - uz * hl, cx + ux * hl, cz + uz * hl);
}

// the point `r` m out from (cx, cz) toward (hx, hz): a pond's, a basin's or a round tank's rim
export function ringPoint(hx, hz, cx, cz, r) {
  const dx = hx - cx, dz = hz - cz, d = Math.hypot(dx, dz);
  if (d < 1e-6) return { x: cx + r, z: cz };
  return { x: cx + (dx / d) * r, z: cz + (dz / d) * r };
}
