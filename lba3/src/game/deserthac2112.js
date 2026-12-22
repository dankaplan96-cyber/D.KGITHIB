// DESERTHAC-2112 (docs/lba-maturity/DESERTHAC-2112.md; registry row 422). The owner, 22.12: outside, the Hacienda gets what
// LBA2's has and ours lacked: the courtyard shut in by two walls with arched windows and a square fountain planter in its
// middle, the arched windows of the guest house's west side, the cobbled apron round the house. This file is the plan
// (plain data in desert.js's local metres, and the ground's rules); deserthac2112build.js draws it.
//   - the apron's outline is the original's (lba2study), squared up to our houses: the original's is turned 5° to them
//   - one floor in any place: he walks on the terrain, held level at the terrace's own 1.70 m under the apron, the houses
//     and the courtyard, eased down to the sand outside it; the cobbles are drawn at that height and the terrain under
//     them is drawn lower (hacVisY: the drawn points only)
//   - the door stands on the sand, as the original's does: its apron stops short of it
// ?deserthac2112=old (or the Hacienda's own old switch): the well, the two low walls, the sand. No imports but math.
import { smoothstep } from '../engine/math.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const HAC = Q.get('deserthac2112') !== 'old' && Q.get('desert73') !== 'old' && Q.get('deserttown2') !== 'old' && Q.get('desert1812') !== 'old';   // (the cobbles are DESERTTOWN2's)
export const HY = 1.7;   // the terrace's level (LBA2's 1.71)
const R = (x0, x1, z0, z1, o = {}) => ({ x0, x1, z0, z1, y: HY, ...o });
const out = (r, x, z) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);   // (metres outside; 0 or less inside)
const dist = (r, x, z) => Math.hypot(Math.max(0, r.x0 - x, x - r.x1), Math.max(0, r.z0 - z, z - r.z1));

// ------------------------------------------------------------------ the cobbles: rects that meet edge to edge; a kerb runs
// along every edge that is not another's or a JOIN's (the houses' and the courtyard's own ground)
export const FLOORS = !HAC ? [] : [
  R(35, 50.2, -126, -122.2), R(50.2, 52, -126, -121.5),   // the north side
  R(35, 37.5, -122.2, -115.2), R(35, 43.6, -116, -115.2),   // the west side, the guest house's front
  R(35, 57, -115.2, -113), R(44, 57, -113, -112),   // the south side, by the rock's foot
  R(54, 57, -118, -115.2),   // the bar's east side, short of its door
].map((f, i) => (i === 2 ? { ...f, z1: -116 } : f));
export const JOINS = !HAC ? [] : [R(37.5, 43.6, -122.2, -116), R(43.6, 50.2, -122.2, -115.2), R(50.2, 54, -121.5, -115.2)];
export const YARD = R(43.55, 50.17, -122.04, -115.36);   // (the courtyard's floor, wall to wall: trodden earth, the original's brown)

// ------------------------------------------------------------------ the ground
const LEVEL = [R(35, 52, -126, -113), R(35, 57, -118, -113), R(44, 57, -113, -112)];
const SOFT = 3.2, SOFT_UP = 1.2;   // (how far the sand is raised to it; how far the rock's foot is eased down to it)
const BOX = { x0: 31, x1: 61, z0: -130, z1: -108 };
const inBox = (x, z) => HAC && x >= BOX.x0 && x <= BOX.x1 && z >= BOX.z0 && z <= BOX.z1;
export function hacGround(x, z, h) {
  if (!inBox(x, z)) return h;
  const d = Math.min(...LEVEL.map((r) => dist(r, x, z))), s = h > HY ? SOFT_UP : SOFT;
  return d < s ? h + (HY - h) * (1 - smoothstep(0, s, d)) : h;
}
const covered = (x, z) => FLOORS.some((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1);
// (as dt2VisY: a ground point with cobbles on all four sides of it drawn lower, one on their edge a centimetre)
export function hacVisY(x, z, h) {
  if (!inBox(x, z)) return h;
  let n = 0; for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) if (covered(x + a, z + b)) n++;
  return n === 4 ? h - 0.25 : n ? h - 0.012 : h;
}
const AO = Q.get('desertao2212') !== 'old';   // (DESERTAO-2212)
const inYard = (x, z) => inBox(x, z) && out(YARD, x, z) <= (AO ? 0.56 : 0.5);   // (0.56: the points just under the guest house's wall too: at its foot the earth ran out into sand, light where the shade falls)
const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 1.3 + z * 0.7) + 0.25 * Math.sin(z * 1.7 - x * 0.6);
// the splat's weights [grass, sand, rock, dirt, paving]; no rock's grey under the apron's kerb
export function hacSplat(x, z, w) {
  if (!inBox(x, z)) return;
  if (inYard(x, z)) { w[0] = w[2] = w[4] = 0; w[1] = 0.35 + 0.25 * noise(x, z); w[3] = 0.9; return; }
  if (LEVEL.some((r) => out(r, x, z) <= 0.01)) { w[0] = w[2] = w[3] = w[4] = 0; w[1] = 1; }
}
let EARTH = null;
// (DESERTAO-2212: the courtyard's earth darker where the walls, the houses and the fountain meet it, light again a metre
//  off: in the ground's own colours, a point a metre; from the plan itself, so it moves with it. ?desertao2212=old none)
const FOOT = 0.5;   // (the ground's share of light at a wall's foot; in the linear values its colours hold)
export function hacShade(x, z) {
  if (!AO) return 1;
  const F = FOUNTAIN, W = [[YARD.x0 - 9, YARD.x0, YARD.z0 - 9, YARD.z1 + 9], [YARD.x1, YARD.x1 + 9, YARD.z0 - 9, YARD.z1 + 9], [WALL.x0, WALL.x1, WALL.n - WALL.t / 2, WALL.n + WALL.t / 2], [WALL.x0, 44.75, WALL.s - WALL.t / 2, WALL.s + WALL.t / 2], [46.25, WALL.x1, WALL.s - WALL.t / 2, WALL.s + WALL.t / 2], [F.x - F.w / 2, F.x + F.w / 2, F.z - F.w / 2, F.z + F.w / 2]];
  return Math.max(0.35, W.reduce((k, [x0, x1, z0, z1]) => k * (FOOT + (1 - FOOT) * smoothstep(0, 1, Math.hypot(Math.max(0, x0 - x, x - x1), Math.max(0, z0 - z, z - z1)))), 1));
}
export function hacColor(x, z, c) { if (inYard(x, z)) c.lerp(EARTH ||= c.clone().set('#bd9374'), 0.85).multiplyScalar(hacShade(x, z)); }
// no rocks, shrubs or cacti on it (desert.js placeClear)
export const hacClear = (x, z, r = 0) => inBox(x, z) && LEVEL.some((a) => out(a, x, z) < r + 0.3);

// ------------------------------------------------------------------ the courtyard's walls, the fountain, the windows
export const WALL = { h: 2.97, t: 0.32, n: -122.2, s: -115.2, x0: 43.6, x1: 50.12 };   // (LBA2's bodies 98 and 99: 2.97 m)
export const WIN = { w: 0.86, sill: 1.12, h: 1.2 };   // an arched window: its width, its sill over the floor, its height
export const WINDOWS = { n: [45.2, 46.85, 48.5], s: [47.5, 49.1], sWhole: [45.2, 46.85, 48.5], west: { sill: 2.8, z: [-121.9, -120.15, -118.4, -116.65] } };
export const FOUNTAIN = { x: 46.05, z: -119.0, w: 2.1, h: 0.74 };   // (LBA2's body 100, 2.23 m square; ours leaves the iron door its way)

// the island's set dressing (dress139world.js) looks for a free wall by a door in turn, so one wall changed here moves
// pieces all over the island: each stands where it stood (the oven by the bar, the date basket in the courtyard): [x, z, turn]
export const DRESS_PINS = { potteryStack: [-18.45, 17.1, -1.57], waterSkins: [-61.19, -20.68, -2.1], cartWheel: [-39.45, -35.57, -0.01], dateBasket: [43.82, -117.6, 1.57], quern: [-54.93, -20.55, 1.9], saddleBags: [-18.48, 24.3, -1.57], clayOven: [52.78, -113.49, 0], windChime: [-39.2, -42.06, 3.14] };

// a save made where the fountain's corner stands now: beside it
export function hacSaneSpot(at, ox, oz) {
  if (!HAC) return null;
  const x = at.x - ox - FOUNTAIN.x, z = at.z - oz - FOUNTAIN.z, m = FOUNTAIN.w / 2 + 0.4;
  if (Math.abs(x) > m || Math.abs(z) > m) return null;
  return { x: ox + FOUNTAIN.x + (x < 0 ? -1 : 1) * (x < 0 ? m : m + 0.2), z: at.z, a: at.a };
}
