// DESERT-1812 D0 (docs/lba-maturity/DESERT-1812-AUDIT.md section 8): the oasis and the wind-pump. desert.js's local
// frame (metres). D1 (local/desert-1812-oasis) edits this file; what reads it follows: desert.js's pond, palms, reeds,
// the basin's ground, the pump, its tank, its pipe's joint and the keeps; R.oasis, R.oasisEdge (story/steam.js's jar,
// c5fill), R.pump (story/steam.js, desertpolish1.js's gears, desertpolish4.js's phase), containers.js's rings.
// Plain data: no imports.
//
// DESERT-1812 D1 (docs/lba-maturity/DESERT-1812-D1.md): the oasis is the original's again, on the south shore: its pool
// the study's water outline (full), its three palms and its torch posts with the log on their spots; the wind-pump, ours
// (it has a story: chapter 4's gears and joint, chapter 5's steam drive), on free ground on its east bank (section 9's
// approved ≈ (−54, 40)); the granite house S36 where our pool was. `?desert1812=old` (the island's switch,
// desert1812plan.js D1812) gives the oasis at (−40, −15) as before, exactly.
export const OASIS_D1 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert1812') !== 'old'; } catch { return true; } })();
const D1 = OASIS_D1;

// (D1: the middle of the pool's water, its centroid; r its farthest edge from there, for the rings kept clear round it)
export const OASIS = D1 ? { x: -71.61, z: 46.14, r: 12.0 } : { x: -40, z: -15, r: 7.5 };
export const PUMP = D1 ? { x: -54, z: 40 } : { x: -30, z: -7 };
export const PUMP_JAM = 1;   // the wind-pump's jammed gear: the middle one (ADV-2)
// the pipe's low joint, on walkable ground east of the oasis basin (ADV-2); D1: on the bank, 5 m short of the pipe's end
export const PIPE_J = D1 ? { x: -61.38, z: 39.23 } : { x: -32.2, z: -11.6 };
export const GEAR_S = 1.3, GEAR_Y = 1.7;   // the pump's gears: scale, and height on the tower
export const PUMP_TANK = { x: PUMP.x + 1.0, z: PUMP.z - 4.0 };   // the pump's water tank on stilts
// where the pipe ends over the pond (the pour, story/steam.js PUZZLES-205): D1, 1.6 m in from the east bank's edge
export const PIPE_OUT = D1 ? { x: -65.87, z: 41.44 } : { x: OASIS.x + 5, z: OASIS.z + 4 };
// their keeps (desert.js KEEP: [x, z, r], flat on the old plain's level within r); D1: none, the oasis stands on the
// original's ground (desert.js heightFn: the pool's own hollow, the pump's pad)
export const OASIS_KEEP = D1 ? null : [OASIS.x, OASIS.z, 14];
export const PUMP_KEEP = D1 ? null : [PUMP.x, PUMP.z, 8];

// ---------------------------------------------------------------- D1: the original's oasis
// The pool's water at its fullest: the study's water rows (one a metre, z 36.5…57), its outline smoothed (two Chaikin
// passes); 144 m² against the original's 149 m², its centroid 0.6 m from the original's water centroid (−71.7, 46.2).
// [x0, z0, x1, z1, …], round the edge.
export const POOL = D1 ? [
  -69.8, 36.7, -70.1, 37.0, -70.5, 37.4, -70.9, 37.9, -71.4, 38.4, -71.8, 38.9, -72.2, 39.4, -72.4, 39.9,
  -72.5, 40.4, -72.5, 40.9, -72.7, 41.4, -73.0, 41.9, -73.3, 42.4, -73.8, 42.9, -74.6, 43.4, -75.7, 43.9,
  -76.4, 44.4, -76.8, 44.9, -77.0, 45.4, -77.0, 45.9, -76.9, 46.4, -76.7, 46.9, -76.6, 47.4, -76.5, 47.9,
  -76.5, 48.4, -76.5, 48.9, -76.7, 49.4, -76.9, 49.9, -77.0, 50.4, -77.0, 50.9, -77.2, 51.4, -77.4, 51.9,
  -77.5, 52.4, -77.6, 52.9, -77.6, 53.4, -77.7, 53.9, -77.7, 54.4, -77.8, 54.9, -77.9, 55.4, -77.9, 55.9,
  -77.6, 56.4, -77.1, 56.8, -76.4, 57.1, -75.7, 57.3, -74.9, 57.2, -74.2, 57.0, -73.6, 56.6, -73.1, 56.1,
  -72.7, 55.6, -72.3, 55.1, -72.1, 54.6, -72.0, 54.1, -72.0, 53.6, -72.0, 53.1, -71.8, 52.6, -71.6, 52.1,
  -71.3, 51.6, -71.1, 51.1, -70.8, 50.6, -70.6, 50.1, -70.5, 49.6, -70.5, 49.1, -70.3, 48.6, -70.0, 48.1,
  -69.5, 47.6, -68.9, 47.1, -68.2, 46.6, -67.7, 46.1, -67.0, 45.6, -66.5, 45.1, -65.9, 44.6, -65.5, 44.1,
  -65.2, 43.6, -65.0, 43.1, -64.7, 42.6, -64.4, 42.1, -64.3, 41.6, -64.2, 41.1, -64.3, 40.6, -64.5, 40.1,
  -64.6, 39.6, -64.8, 39.1, -65.1, 38.6, -65.4, 38.1, -65.5, 37.6, -65.6, 37.2, -66.2, 36.8, -67.0, 36.6,
  -67.7, 36.4, -68.2, 36.3, -68.8, 36.3, -69.3, 36.5,
] : null;
// the pool's colliders: circles [x, z, r] covering the water 0.6 m in from its full edge (as the old disc's, r + 0.2 of
// the full water's r + 0.8), no gap deeper than 0.3 m between them
export const POOL_COL = [[-68.5, 41.0, 3.29], [-73.0, 46.5, 2.8], [-74.0, 50.5, 2.28], [-75.0, 54.0, 2.07], [-70.0, 43.5, 2.8], [-68.0, 39.0, 1.98],
  [-75.5, 55.0, 1.66], [-73.5, 49.0, 2.4], [-74.5, 52.0, 2.13], [-74.5, 46.0, 1.78], [-68.5, 42.0, 3.05], [-71.5, 45.0, 2.51], [-68.0, 41.0, 3.01]];
// the bank's places: [x, z, a (facing the water)] or [x, z]. sani: chapter 4's Sani at the full pool, his hands over it
// (story/dig.js); edge: the jar's old filling spot (story/steam.js c5fill, R.oasisEdge); pour: beside the pipe's end
// (PUZZLES-205, 2.1 m from it); jars: the water jars Safi fills (storylife.js KESH_LIFE), safi: where she kneels at them;
// tamu, bashir: their rounds' looks at the water (walkrounds.js); drink: the drinking place (story/desertlife.js), at
// the north end, the village's side; stake: Ilka's warm-ground stake by the oasis (story/wave5.js)
export const POOL_BANK = {
  sani: [-71.61, 38.36, 0.896], edge: [-66.93, 46.14], pour: [-63.81, 41.51], jars: [-69.11, 48.64], safi: [-68.71, 49.04],
  tamu: [-71.61, 52.93, -1.951], bashir: [-77.56, 47.73, 1.768], drink: [-68.79, 35.6], stake: [-61.0, 45.5],
};
// the original's three palms (objects.csv 15, 17, 19); the south one 0.8 m east of its spot, which is in the water's
// edge (its trunk stood in the pool's rim)
export const POOL_PALMS = [[-64.32, 44.53], [-74.15, 39.52], [-70.24, 51.22]];
// the original's two torch posts and the log over them (objects.csv 26, 27, 28): the kit's torchGate, the posts along x
export const TORCH_GATE = { x: -65.21, z: 35.85, ry: 0 };
// the pump's pad: the original's ground there is 1.0…1.5 m; held at this level under the tower, the tank and the drive
export const PUMP_PAD_Y = 1.2;
// the pool's hollow: the ground under the water lowered by at most this (inside the restore rule's 0.5 m)
export const POOL_CUT = 0.45;
// the granite house S36 (objects.csv 42, body 22; kit graniteHouse) on our old pool's ground, on the original's middle:
// its length east–west and its keyhole door in the north wall at the east end, as the original's block and door zone
// (−43.3, −18.9) (the kit's door 0.8 m east of it: the kit's is 2.9 m from the middle, the original's 2.1); the kit
// piece mirrored for that (its door is at its own left end); its floor the original's 1.85 m
export const S36 = { x: -45.42, z: -15.99, ry: Math.PI, mirror: true, y: 1.85 };
// where our pool and pump stood: the original's ground again within r (desert.js heightFn), blended over 5 m
export const OLD_POOL = { x: -40, z: -15, r: 8 }, OLD_PUMP = { x: -29.5, z: -8.5, r: 4.5 };

// ---------------------------------------------------------------- the pool's shape
// signed distance (m) to the full water's edge: negative over the water. Exact (poolSdX), or from a 0.5 m grid over the
// pool's box (poolSd, the ground's), 99 far from it and with the switch off
const N = POOL ? POOL.length / 2 : 0;
function inPool(x, z) {
  let c = false;
  for (let i = 0, j = N - 1; i < N; j = i++) {
    const xi = POOL[2 * i], zi = POOL[2 * i + 1], xj = POOL[2 * j], zj = POOL[2 * j + 1];
    if ((zi > z) !== (zj > z) && x < xi + ((z - zi) * (xj - xi)) / (zj - zi)) c = !c;
  }
  return c;
}
export function poolSdX(x, z) {
  if (!POOL) return 99;
  let m = Infinity;
  for (let i = 0, j = N - 1; i < N; j = i++) {
    const x0 = POOL[2 * j], z0 = POOL[2 * j + 1], dx = POOL[2 * i] - x0, dz = POOL[2 * i + 1] - z0;
    const t = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz)));
    m = Math.min(m, Math.hypot(x - x0 - t * dx, z - z0 - t * dz));
  }
  return inPool(x, z) ? -m : m;
}
const GX0 = -92, GZ0 = 26, GS = 0.5, GNX = 77, GNZ = 85;   // (x −92…−54, z 26…68)
let SDG = null;
export function poolSd(x, z) {
  if (!POOL) return 99;
  const gx = (x - GX0) / GS, gz = (z - GZ0) / GS;
  if (gx < 0 || gz < 0 || gx >= GNX - 1 || gz >= GNZ - 1) return 99;
  if (!SDG) { SDG = new Float32Array(GNX * GNZ); for (let j = 0; j < GNZ; j++) for (let i = 0; i < GNX; i++) SDG[j * GNX + i] = poolSdX(GX0 + i * GS, GZ0 + j * GS); }
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * GNX + i;
  return (SDG[o] * (1 - fx) + SDG[o + 1] * fx) * (1 - fz) + (SDG[o + GNX] * (1 - fx) + SDG[o + GNX + 1] * fx) * fz;
}
// the outward way from the water at (x, z) (the distance's gradient), a unit [x, z]
export function poolOut(x, z) {
  const e = 0.05, gx = poolSdX(x + e, z) - poolSdX(x - e, z), gz = poolSdX(x, z + e) - poolSdX(x, z - e), l = Math.hypot(gx, gz) || 1;
  return [gx / l, gz / l];
}
// the point on the water's edge (full) seen from the middle in the direction a (atan2(z, x)), k m further out
export function poolRim(a, k = 0) {
  const ux = Math.cos(a), uz = Math.sin(a);
  let t = 0; while (t < 30 && poolSdX(OASIS.x + ux * t, OASIS.z + uz * t) < 0) t += 0.05;
  return { x: OASIS.x + ux * (t + k), z: OASIS.z + uz * (t + k) };
}
