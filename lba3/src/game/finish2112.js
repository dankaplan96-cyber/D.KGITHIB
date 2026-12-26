// FINISH-2112 (the owner, 21.12: "check that stairs are connected properly, and that paths are built and marked
// properly", region by region): the switch. ?finish2112=old gives the game before this work, exactly.
// docs/lba-maturity/FINISH-2112.md lists every fix and where it is.
import { KB2412 } from './keshbeach2412.js';
export const FINISH2112 = typeof location === 'undefined' || !/[?&]finish2112=old\b/.test(location.search);

// Desert Island, the quay street's east end (desert.js's local frame, metres). Its paving climbed 1 in 3 from the beach's
// level (0.75) over x -66.4…-62.7, and sand went on up the same slope to the Port Ludo arch (2.4 at x -61): paving on a
// ramp, and no built way into the arch. Now the paving stays level and ends square at x0; a flight of eight steps
// (finish2112desert.js) climbs from there to the arch's floor at x1, along x, centred on z, hw either side; the sand under
// and beside it is cut to its nosings' line (never raised), so no tread is buried. x1 lies on the terrain's 1 m grid line,
// so the row there is cut too, and across, out to the grid line past each side: else the sand between a cut row and
// an uncut one rose over the top tread's north end.
// (KESHBEACH-2412: no street, no arch and no flight: the sand itself rises to the lane's end. ?keshbeach=old: this)
export const QUAY2112 = { x0: -66.4, x1: -61.0, z: 0.85, hw: 1.55, y0: 0.75, y1: 2.4, n: 8 };
const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// the ground (desert.js heightFn, last): under the flight and out to the 1 m grid line past each side, no higher than
// its nosings' line
export function quayGround(x, z, h) {
  const Q = QUAY2112;
  if (!FINISH2112 || KB2412 || x < Q.x0 || x > Q.x1 + 0.01) return h;
  const w = 1 - ss(Q.hw + 0.65, Q.hw + 1.15, Math.abs(z - Q.z));   // (full out to the grid line past each side: z -1 and 3)
  if (w <= 0) return h;
  const line = Math.min(Q.y1, Q.y0 + (x - Q.x0) * (Q.y1 - Q.y0) / (Q.x1 - Q.x0)) - 0.02;
  return h > line ? h + (line - h) * w : h;
}
// the quay street's warm paving tint (desert.js colorFn, DESERT-POLISH-4's dp4Warm) off the flight and the sand beside
// it: the street's strip east of x0 only, never the square
export const quayNoWarm = (x, z) => FINISH2112 && x > QUAY2112.x0 && x < -60.3 && Math.abs(z - QUAY2112.z) < 3.5;
