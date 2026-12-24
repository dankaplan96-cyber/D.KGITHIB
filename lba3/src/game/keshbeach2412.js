// KESHBEACH-2412 (docs/lba-maturity/FEEDBACK-REGISTRY.md; ?keshbeach=old). The owner, 24.12, where the quay street met the
// KESH arch on Desert Island: "it looks bad, messy, not straight, not proportional". LBA2 has none of it there: no street
// over the beach, no kerb, no flight, no arch, no lamp. Its sand lies flat before the bar, rises evenly up to the straight
// stone edge of the town's cobbled lane, and a rock ridge closes the beach to the south. Now ours does:
//   the ground (kbGround)   the beach level from the shore to the bar; one even rise of sand, 0.36 to 2.4 m over 5 m, up to
//                           the lane's end; the ridge south of it the original's own heights, unbroken from the sea to the
//                           lane's corner (our street had cut its foot, and the old pier's road its west end)
//   the paint (kbRock, kbSand)  the ridge rock from foot to foot, the beach and the rise plain sand up to the border stones
//   what stands there       (kesh.js, desertpolish1.js, keshbeach2412build.js) the café stall 1.2 m further from the bar's
//                           front, its table in the open with the original's low green seats and palm; the town's name on a
//                           small sign at the lane's corner
// The lane's end is deserttown2.js's: without the flight its border stones run along it (JOINS).
// Local metres (desert.js's frame). Plain data and functions, no imports.
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const KB2412 = ['keshbeach', 'desert1812', 'harbourflat', 'ferryquay2112', 'deserttown2', 'finish2112', 'desertpolish1', 'dp1fix', 'desertpolish4'].every((k) => Q.get(k) !== 'old');

// the lane's end (deserttown2.js FLOORS 'arch'), the beach's level (the original's 0.3 m; a little over the walkers' shore
// line, walknav.js MIN_GROUND), the rise a metre
export const KB_EDGE = { x: -61, z0: -1, z1: 3, y: 2.4 }, KB_BEACH = 0.36;
const RISE = 0.4;
// what stands on the beach: the café's table and its seats [x, z], the palm [x, z, scale, turn] against the bar's south
// wall by its corner, leaning over its roof (on the open sand its crown hid the lane's end), the town's sign [x, z]
export const KB_TABLE = { x: -70.3, z: -1.1 };
export const KB_SEATS = [[-71.25, -1.35], [-70.15, -2.05], [-69.85, -0.2]];
export const KB_PALM = [-63.25, -2.5, 0.95, Math.PI / 2];
export const KB_SIGN = { x: -61.35, z: -1.5 };
// the original's two rocks on the ramp from the old pier's root down to the beach, 3.1 m clear between them: two stones of
// the harbour ring's own kit (desertblend2212.json), one low and wide, one higher, leaning with the slope and sunk in it;
// x, z, r: the middle and the reach of what stands out of the sand; stone: the kit's piece, where its foot lies, its turn,
// its size, its baked shade (none: buildKeshBeach's), its lean. The ramp's steepness alone had painted a flat grey patch
// there: sand (its heights as they are)
export const KB_ROCKS = KB2412 ? [{ x: -92.47, z: -9.47, r: 1.13, stone: ['molar', -92.488, 1.02, -9.533, 2.4, 0.74, 0.38, 0.72, null, 0.3] },
  { x: -87.3, z: -9.4, r: 0.9, stone: ['hook', -87.29, 1.05, -9.52, 4, 0.72, 0.48, 0.7, null, 0.2] }] : [];
const rampSand = (x, z) => ss(-96.4, -95.4, x) * (1 - ss(-89, -88, x)) * ss(-14, -13.5, z) * (1 - ss(-8, -7, z));

const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const d = Math.max(0, k - Math.abs(a - b)) / k; return Math.max(a, b) + d * d * k / 4; };
// the sand: the beach, the rise to the lane's end (its north side runs out half as far again), the bank against the bar's
// south wall up to the town's block; bank: Kesh's own drift by the cool room (keshlife.js)
const sand = (x, z, bank) => {
  let s = smax(KB_BEACH + bank, KB_EDGE.y - RISE * Math.hypot(KB_EDGE.x - x, 1.5 * Math.max(0, KB_EDGE.z0 - z)), 0.3);
  if (z > -3.01) s = Math.max(s, 2.8 - 1.1 * Math.hypot(Math.max(0, -62 - x), z + 3));
  return s;
};
// how much of the ridge stands at z: from its foot (by the rise a metre further south, down to nothing by the lane's end)
const foot = (x, z) => (x > -67.5 ? ss(1.8, 5, z) * (z < 4 ? 1 - ss(-63.6, -61.8, x) * (1 - ss(3, 4, z)) : 1) : x < -78.5 ? ss(0.5, 1.5, z) : z < 1.5 ? 0 : 1);
// what the ridge stands over the sand
const ridge = (x, z, orig, bank) => Math.max(0, orig(x, z) - sand(x, z, bank(x, z))) * foot(x, z);
// (its paint reaches 0.6 m out over the level sand and runs even: on the steep face itself every small wave of the line
//  stood up as a tooth, so there the soft border of TEXROUND-2312 could not work)
const AROUND = [[0, 0], [0, 0.9], [-0.7, 0.6], [0.7, 0.6], [0, 0.45]];
const inKB = (x, z) => KB2412 && x > -90.5 && x < -61.5 && z > -10 && z < 16;
const ours = (x, z) => !(x > -62.5 && (z < -2.5 || z > 3.5));   // (the lane's block under the bar; the sand pass south of the lane)

// the ground (desert.js heightFn, last): h the ground so far, orig(x, z) the original's, bank(x, z) Kesh's drift
export function kbGround(x, z, h, orig, bank) {
  if (!inKB(x, z) || !ours(x, z) || (h < KB_BEACH - 0.1 && (x < -86 || z < -7))) return h;   // (the water's edge and the ground at the bar's corner as they are)
  const t = sand(x, z, bank(x, z)) + ridge(x, z, orig, bank);
  return h + (t - h) * ss(-10, -7, z) * (1 - ss(13, 16, z));
}
// the rock's weight (desert.js colorFn, splatFn): null where the island's own rule holds; else what stands over the sand
export function kbRock(x, z, h, orig, bank) {
  if (!KB2412 || x < -88.5 || x > -59.5 || z < -8 || z > 17.5) return KB2412 && rampSand(x, z) > 0.5 ? 0 : null;
  if (x > -62.3) return z > 3.5 && z < 14.5 ? 0 : x < -61.5 && z > -3.5 ? 0 : null;   // (the pass south of the lane: the original's sand)
  if (z < 1.5 && x > -78.5) return x > -70 || z > -4 ? 0 : null;
  if (z >= 12) return ss(1.3, 2.0, orig(x, z)) * (1 - ss(-63, -62.3, x));
  let r = 0; for (const [a, b] of AROUND) r += ridge(Math.min(x + a, -62.6), z + b, orig, bank);
  return ss(0.1, 0.7, r / AROUND.length) * (1 - ss(-63, -62.3, x));
}
// plain sand here, up to the lane's border stones: no trodden earth, no street
export const kbSand = (x, z) => KB2412 && x < KB_EDGE.x + 0.01 && x > -91 && z > -3.5 && z < 4.5 && !(x > -61.5 && z < -1.5);
// no loose stone on the ridge: they were on the sand between its two halves
export const kbBare = (x, z, h, orig, bank) => KB2412 && (kbRock(x, z, h, orig, bank) ?? 0) > 0.3;
// nothing scattered on the beach, the rise and what stands there
export const kbClear = (x, z, r = 0) => KB2412 && x > -90 - r && x < -61 + r && z > -7 - r && z < 2.5 + r;
