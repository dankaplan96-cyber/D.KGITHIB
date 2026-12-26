// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md; LBA2-AUDIT-1912.md section 13): the seven LBA2 islands of Zeelich,
// one file per island, so each island's branch (I1 Otringal, I2 Knartas, ...) edits its own file. zislands.js builds them
// all as before and reads each island's style entry (STYLE) from its file. Each file also holds the island's ANCHORS:
// the places (island-local metres) that story spots follow, so a spot is written as an anchor plus an offset
// (anchorAt below) and moves with its place when the island is set nearer the original.
// `?isles1912=old`: every island exactly as before the ISLES-1912 branches (I0 itself moves nothing); a sub-switch per
// island for testing, `?isles1912<island>=old` (e.g. ?isles1912otringal=old).
// Plain data and small helpers: no imports.
// the islands' places in the world (moved here from zislands.js, which re-exports them; unchanged). SLOTS keeps every
// island's old index (zislands.js: DECLUTTER), so an island's place in the world and a save on it stay as they were.
export const SLOTS = ['otringal', 'knartas', 'mosquibee', 'celebration', 'undergas', 'cxislet', 'platform', 'liftdock', 'tralu', 'orchard', 'oldwatch'];
// far from every other region and from each other (the biggest patch is ≈ 210 m across)
export const ISLE_AT = (i) => ({ x: 1900 + i * 330, z: 1800 });
// the switches: on by default; ?isles1912=old all seven islands as before; ?isles1912<island>=old one island as before
const Q1912 = typeof location === 'undefined' ? '' : location.search;
export const ISLES1912 = !/[?&]isles1912=old\b/.test(Q1912);
export const isle1912 = (name) => ISLES1912 && !new RegExp('[?&]isles1912' + name + '=old\\b').test(Q1912);
// an anchor's world point: the island's origin plus the anchor's local x, z; with an offset (dx, dz) a story spot's
// world point, written as its place plus where it stands from it
export const anchorAt = (isle, A, dx = 0, dz = 0) => { const o = ISLE_AT(SLOTS.indexOf(isle)); return { x: o.x + A.x + dx, z: o.z + A.z + dz }; };
// ---- WORLD-167z (world167.js): the styles' w167 entries' helpers. An original object (a raw decor array [x, z, y, sx, sy,
// sz, beta, kind, body]) found by its body and place; the layout's ground at a point (the nearest cell, null off land)
export const at167 = (o, body, x, z, r = 0.1) => o[8] === body && Math.hypot(o[0] - x, o[1] - z) < r;
export const ground167 = (L, x, z) => {
  const i = Math.round((x + ((L.nx - 1) * L.cell) / 2) / L.cell), j = Math.round((z + ((L.nz - 1) * L.cell) / 2) / L.cell);
  const h = i >= 0 && j >= 0 && i < L.nx && j < L.nz ? L.heights[j * L.nx + i] : null;
  return h == null ? null : h / 100;
};
