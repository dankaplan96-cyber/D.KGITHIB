// FINISH-2112 (the owner, 21.12: "check that stairs are connected properly, and that paths are built and marked
// properly", region by region): the switch. ?finish2112=old gives the game before this work, exactly.
// docs/lba-maturity/FINISH-2112.md lists every fix and where it is.
export const FINISH2112 = typeof location === 'undefined' || !/[?&]finish2112=old\b/.test(location.search);

// Desert Island, the quay street's east end (desert.js's local frame, metres). Its paving climbed 1 in 3 from the beach's
// level (0.75) over x -66.4…-62.7, and sand went on up the same slope to the Port Ludo arch (2.4 at x -61): paving on a
// ramp, and no built way into the arch. Now the paving stays level and ends square at x0; a flight of eight steps
// (finish2112desert.js) climbs from there to the arch's floor at x1, along x, centred on z, hw either side; the sand under
// and beside it is cut to its nosings' line (never raised), so no tread is buried.
export const QUAY2112 = { x0: -66.4, x1: -61.05, z: 0.85, hw: 1.55, y0: 0.75, y1: 2.4, n: 8 };
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// the ground (desert.js heightFn, last): under the flight and 0.5 m round its sides, no higher than its nosings' line
export function quayGround(x, z, h) {
  const Q = QUAY2112;
  if (!FINISH2112 || x < Q.x0 || x > Q.x1) return h;
  const w = 1 - ss(Q.hw + 0.1, Q.hw + 0.6, Math.abs(z - Q.z));
  if (w <= 0) return h;
  const line = Q.y0 + (x - Q.x0) * (Q.y1 - Q.y0) / (Q.x1 - Q.x0) - 0.02;
  return h > line ? h + (line - h) * w : h;
}
