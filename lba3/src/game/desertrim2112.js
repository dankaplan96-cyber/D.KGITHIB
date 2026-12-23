// DESERTRIM-2112 (docs/lba-maturity/DESERTRIM-2112.md; registry row 420). The owner, 22.12: the north-west plain beyond the
// harbour as LBA2 has it: a plain of brown earth between the big rock and the sea, closed on the sea side by a broken ring
// of jagged rocks about 3 m high. Ours was sand, levelled to 0.5 m for the harbour (HARBOURFLAT-2012), without the ring.
// This file is the plan (plain data in desert.js's local metres) and the ground's rules; desertrim2112build.js the crags.
//   - the ring: three runs of rock, each row [z, west edge, east edge] our own numbers after the original's drawn ground
//     (its rock triangles, read every metre), and its peaks [x, z, height]. The ground itself rises there, steep on both
//     sides and into the water on the sea side; the crags (faceted, the same rock) stand in it. The gaps are the
//     original's: north of the first run, at the bell deck (z -67), before the last run (x -101), and by the arm's tip
//   - the walkable plain keeps its levels (desertflat.js SAND): only the ring rises
//   - the plain's trodden earth and the big rock's foot are the terrain's own paint (desert.js splatFn, colorFn), the earth
//     DESERTTOWN2's; it runs out into sand at the shore and in the gaps
// ?desertrim2112=old (or the harbour's levels off): none of it. No imports but math.
import { smoothstep } from '../engine/math.js';
import { DECK, DECK_SLOTS } from './desertbits2112.js';

export const RIM = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return ['desertrim2112', 'desert1812', 'harbourflat'].every((k) => q.get(k) !== 'old'); } catch { return true; } })();

// the runs' rows [z, west, east], south to north to south as they lie; between rows straight
export const RUNS = [
  { id: 'north', rows: [[-89.4, -127.6, -126.2], [-88.5, -127.9, -123.9], [-87.5, -128.2, -123.6], [-86, -128.8, -122.6], [-84.5, -129, -122.4], [-83, -128.3, -121.7], [-81.5, -128.1, -122], [-80, -127.7, -121.9], [-78.5, -127.7, -122.7], [-77, -127.1, -122.8], [-75.5, -127, -122.2], [-74, -126, -122.2], [-72.5, -125.7, -121.7], [-71, -125.2, -121.5], [-69.8, -125, -121], [-69, -124.4, -121.4]] },
  { id: 'west', rows: [[-65, -123, -121], [-64.4, -124, -120.2], [-63, -124.1, -118.4], [-61.5, -123.9, -117.2], [-60.5, -123.4, -114.8], [-59, -123.2, -114.2], [-57.5, -122.4, -114.8], [-56, -122, -113.4], [-54.5, -121.3, -112.6], [-53, -120.6, -112.2], [-51.5, -119.9, -111.8], [-50, -119, -111], [-48.7, -118, -110.6], [-47.5, -116.9, -105.6], [-46, -115.7, -104.9], [-44.5, -114, -105], [-43.3, -112.9, -101.6], [-42, -112, -101], [-40.5, -111, -101.6], [-39, -109.4, -101.4], [-37.8, -107.9, -101.8], [-37, -106.8, -103]] },
  { id: 'south', rows: [[-38.4, -97.2, -95.8], [-37.5, -97.8, -95.2], [-36.5, -98.8, -94.2], [-35.5, -99.6, -92.8], [-34.5, -99, -91.4], [-33.4, -97.6, -89.4], [-32.3, -96.8, -88.9], [-31.2, -95.4, -88.9], [-30.3, -94.4, -89.6]] },
];
// the peaks [x, z, top (m over the sea; the first run's 0.3 m
// over the original's: our plain is 1.3 m there), foot's radius]
export const PEAKS = [
  [-126.6, -87.4, 2.5, 1.2], [-125.6, -84.9, 3.0, 1.6], [-123.5, -84.6, 3.2, 1.1], [-125.9, -81.9, 2.7, 1.5], [-123.3, -82, 3.0, 1.2], [-123.2, -79.7, 3.1, 1.2], [-126, -78.9, 3.1, 1.5], [-124.6, -76.9, 2.7, 1.4], [-123.6, -74.9, 3.3, 1.3], [-124.8, -73.1, 2.6, 1.1], [-123.0, -71.6, 3.2, 1.2], [-122.9, -70, 2.9, 1.0],
  [-121.9, -63.9, 2.4, 1.1], [-120.4, -62.3, 2.1, 1.5], [-121.3, -60.2, 3.1, 1.6], [-116.8, -59.6, 3.1, 1.5], [-118.9, -58.4, 2.2, 1.5], [-120.0, -56.4, 3.0, 1.6], [-116.4, -56.2, 2.4, 1.5], [-117.4, -54.6, 3.1, 1.6], [-119.0, -53.0, 2.2, 1.3], [-115.0, -52.4, 3.0, 1.6], [-117.3, -50.8, 2.3, 1.4], [-112.9, -50.1, 3.0, 1.4], [-116.2, -48.6, 3.0, 1.4], [-113.4, -47.6, 2.3, 1.6], [-107.1, -45.8, 3.0, 1.5], [-110.4, -45.2, 2.8, 1.8], [-113.0, -45.0, 2.1, 1.2], [-107.6, -42.9, 3.1, 1.7], [-103.0, -42.4, 3.0, 1.3], [-110.4, -42.2, 2.2, 1.3], [-105.0, -40.9, 2.4, 1.6], [-107.7, -39.9, 2.2, 1.4], [-103.4, -39.3, 3.0, 1.4],
  [-96.6, -37.4, 1.9, 0.9], [-97.6, -35.5, 2.9, 1.4], [-95.0, -34.6, 2.4, 1.5], [-92.7, -33.7, 3.1, 1.5], [-95.4, -32.6, 2.3, 1.3], [-90.6, -32.6, 2.9, 1.3], [-92.8, -31.6, 2.1, 1.2],
];
// the two slots between the bell deck and the rock, where the beach drops to the water: shut (he slid into the south one,
// and its bank, 0.65 m wide, was too steep to come back up). He still steps off the deck's root on both sides; the shore
// is reached by the three other gaps
export const SLOTS = DECK ? DECK_SLOTS : [{ x0: -127, x1: -125.1, z0: -69, z1: -67.9 }, { x0: -127, x1: -124, z0: -66.1, z1: -64.6 }];
// the big rock's drawn edge, west and south [z, west]: its foot is rock to here (ours was sand over slopes of 2 to 5 m)
const BIG = [[-95, -123.4], [-92.5, -122.3], [-90.5, -120.6], [-88.5, -118.9], [-87.5, -116.6], [-86.5, -114.9], [-83.5, -114.5], [-80.5, -113.9], [-77.5, -113.3], [-75.5, -112], [-73, -111.1], [-70.5, -109.4], [-68.5, -107.7], [-66.5, -105.2], [-64.5, -103.6], [-62.5, -101.1], [-61.3, -98.7]];
const BIG_E = [[-95, -79.5], [-82, -82.2], [-76, -81.5], [-72, -83], [-70, -85.6], [-67.5, -88.1], [-64.5, -89.5], [-62.5, -90.6], [-61.3, -92.4]];
const along = (T, z, k = 1) => { if (z <= T[0][0]) return T[0][k]; for (let i = 1; i < T.length; i++) if (z <= T[i][0]) { const t = (z - T[i - 1][0]) / (T[i][0] - T[i - 1][0]); return T[i - 1][k] + (T[i][k] - T[i - 1][k]) * t; } return T[T.length - 1][k]; };

const REG = { x0: -134, x1: -82, z0: -98, z1: -27 };
const inReg = (x, z) => RIM && x > REG.x0 && x < REG.x1 && z > REG.z0 && z < REG.z1;
// how far (m) a point is inside the ring's outline (negative outside), the sea side let run 1.4 m further, into the water
export function rimIn(x, z) {
  if (!inReg(x, z)) return -9;
  let best = -9;
  for (const { rows } of RUNS) {
    const z0 = rows[0][0], z1 = rows[rows.length - 1][0], end = Math.min(z - z0, z1 - z) + 0.45;   // (its two ends)
    if (end < -1.5) continue;
    const w = along(rows, z, 1) - 1.4, e = along(rows, z, 2);
    const d = 0.75;   // (the runs lie aslant: a row's width is more than the way across)
    best = Math.max(best, Math.min((x - w) * d, (e - x) * d, end));
  }
  return best;
}
const n2 = (x, z) => Math.sin(x * 1.9 + z * 0.7) * Math.sin(z * 1.6 - x * 0.5 + 1.3);
const plainY = (z) => 1.3 - 0.8 * smoothstep(-64, -61, z);   // (the plain's level beside it: desertflat.js SAND)
// the ground (desert.js heightFn, after the harbour's and the town's levels): the ring's body, steeper than he walks on both
// sides; the crags stand in it
export function rimGround(x, z, h) {
  const m = rimIn(x, z); if (m <= 0) return h;
  let top = plainY(z) + 0.72 + 0.2 * n2(x, z);
  for (const [px, pz, y, r] of PEAKS) { const d = Math.hypot(x - px, z - pz); if (d < r + 1.4) top = Math.max(top, y * 0.8 - 0.55 - Math.max(0, d - r * 0.4) * 1.0); }
  const t = Math.min(1, m / 0.7);
  return Math.max(h, h + (top - h) * t);
}

// ------------------------------------------------------------------ the paint
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
// (DESERTBLEND-2212: the ring's rocks cover its ground to the foot, so the paint of rock stops under them on the
// land side (no strip of it round them) and goes on under the water on the sea's; ?desertblend2212=old, =old-rocks: as before)
const TIGHT = (() => { try { const q = new URLSearchParams(globalThis.location?.search || '').getAll('desertblend2212').flatMap((v) => v.split(',')); return !q.includes('old') && !q.includes('old-rocks'); } catch { return true; } })();
// rock here: the ring, and the big rock's foot inside the original's edge
const rockHere = (x, z, h) => {
  const m = rimIn(x, z), sea = TIGHT && h < 0.12 && RUNS.some(({ rows: q }) => z > q[0][0] && z < q[q.length - 1][0] && x < (along(q, z, 1) + along(q, z, 2)) / 2);
  let r = !TIGHT ? smoothstep(-0.35, 0.15, m) : sea ? smoothstep(-1.2, -0.6, m) : smoothstep(-0.05, 0.3, m);
  if (z > -95 && z < -61.3 && x < -82.5) { const d = Math.min(x - along(BIG, z), along(BIG_E, z) - x); r = Math.max(r, smoothstep(0, 0.8, d) * smoothstep(1.35, 1.7, h)); }
  return r;
};
// trodden earth here: the plain inside the ring, from the north gap to the arm's tip, off the concrete; sand by the water
export function earthAt(x, z, h) {
  if (!inReg(x, z) || h < 0.2) return 0;
  const e = Math.min(z + 95.5, -28.5 - z, z > -72 && z < -62 ? -85.3 - x : -83.4 - x, x - (z < -69 ? along(RUNS[0].rows, z, 1) : z < -36 ? along(RUNS[1].rows, z, 1) : along(RUNS[2].rows, z, 1)) - 1.2);
  if (e <= 0 || (z < -61.3 && x > along(BIG, z) + 1.5 && x < -85.3)) return 0;   // (north and east of the big rock: the dunes, the concrete)
  const gap = Math.min(Math.hypot((x + 125.5) / 3.2, (z + 67) / 2.4), Math.hypot((x + 126) / 4, (z + 92.5) / 3.2), Math.hypot((x + 101) / 4, (z + 36) / 3.5), Math.hypot((x + 86) / 4.5, (z + 30) / 4));   // (sand in the four gaps)
  const heap = 1 - 0.55 * (1 - smoothstep(1.1, 3.2, Math.hypot((x - HEAP[0]) * 0.85, z - HEAP[1]) + 0.9 * (noise(x * 1.3, z * 1.3) - 0.5)));   // (the drift's blown sand)
  return smoothstep(0, 2.4, e + 1.2 * (noise(x * 0.6, z * 0.6) - 0.5)) * smoothstep(0.75, 1.3, gap) * smoothstep(0.26, 0.44, h) * heap;
}
export function rimSplat(x, z, h, w) {
  if (!inReg(x, z)) return;
  const e = earthAt(x, z, h);
  if (e > 0) { const n = noise(x * 0.45, z * 0.45); w[0] *= 1 - e; w[4] *= 1 - e; w[2] *= 1 - 0.6 * e; w[1] = w[1] * (1 - e) + e * (0.3 + 0.4 * n); w[3] = w[3] * (1 - e) + e * 0.85; }
  const r = rockHere(x, z, h);
  if (r > 0) { for (const i of [0, 1, 3, 4]) w[i] *= 1 - r; w[2] = Math.max(w[2], r); }
}
export function rimColor(x, z, h, c, COL, C) {
  if (!inReg(x, z)) return;
  const e = earthAt(x, z, h);
  if (e > 0) c.lerp(C.rimEarth ||= COL.grass.clone().set('#c0a084'), 0.85 * e);
  const r = rockHere(x, z, h);
  if (r > 0) c.lerp(COL.rock, r);
}
// the drift over the survey hatch (story/depth.js, a find: where the two lighthouses' eyes look), a lone pale dome on the
// brown earth: its foot in the earth's own tone, up into the sand's; and a little of its sand blown round it (HEAP)
const HEAP = [-95, -45.6];
export function rimDrift(g) {
  if (!RIM) return g;
  const p = g.attributes.position, c = p.array.slice();   // (x, y, z: as many numbers as the colours)
  for (let i = 0; i < p.count; i++) { const t = smoothstep(0.14, 0.46, p.getY(i) + 0.05 * Math.sin(p.getX(i) * 5 + p.getZ(i) * 3)); c[i * 3] = 0.52 + 0.3 * t; c[i * 3 + 1] = 0.4 + 0.36 * t; c[i * 3 + 2] = 0.32 + 0.34 * t; }
  g.setAttribute('color', new p.constructor(c, 3));
  return g;
}
export const rimClear = (x, z, r = 0) => inReg(x, z) && (rimIn(x, z) > -r - 0.5 || earthAt(x, z, 1) > 0.3 && r < 0.9);

// an old save where the ring stands now: to the nearest free ground beside it, on the plain's side first
export function rimSaneSpot(Rm, at, ox, oz) {
  if (!RIM || !Rm?.rim) return null;
  const x = at.x - ox, z = at.z - oz, P = Rm.rim.physics;
  if (!(rimIn(x, z) > -0.2) && !SLOTS.some((s) => x > s.x0 - 0.4 && x < s.x1 + 0.4 && z > s.z0 && z < s.z1) && !Rm.rim.solids.some((s) => Math.hypot(x - s.x, z - s.z) < s.r + 0.4)) return null;
  let best = null, bd = 1e9;
  for (let r = 0.8; r <= 12; r += 0.6) for (let k = 0; k < 24; k++) {
    const a = k * Math.PI / 12, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r, d = r + (px < x ? 3 : 0);
    if (d >= bd || rimIn(px, pz) > -0.6 || Rm.rim.solids.some((s) => Math.hypot(px - s.x, pz - s.z) < s.r + 0.5)) continue;
    const g = P.groundAt(ox + px, oz + pz, 40);
    if (g > 0.25 && !P.blockedAt(ox + px, oz + pz, g, 0.45)) { best = { x: ox + px, z: oz + pz, a: at.a }; bd = d; }
  }
  return best;
}
