// CRATER-1912 (docs/lba-maturity/CRATER-1912.md; the owner, 20.12, with the study's view of the original crater beside
// ours: "deal with all the differences"): Desert Island's cemetery crater as the original's. The owner's rule for the
// Desert Island is "identical to LBA2" (layout, landmarks, shapes); our own models only. On over DESERT-1812 D4;
// `?crater1912=old` gives D4's crater exactly (desert1812/crater.js C19).
//
//   the ground    the original's own heights at their full resolution (≈ 0.86 m, desert1812/craterfine.js; the island's
//                 grid is every 2nd point, which blurred the walls), and none of ours over them: the cemetery's level
//                 floor, its steps' cut, the flagged path's bed and the dune cut north of it are gone
//   the paint     rock on the whole ring (walls, rim, the floor's low mounds), as the original's; sand on the floor, the
//                 dunes outside, the east plateau and its gully; cobbles on the flight up to the south gate, the
//                 forecourt inside it and the lane to the mask; dark earth on the ledge path along the west wall
//   the cemetery  an open sandy floor with the original's four stones (desertpolish1.js builds them; the walls, the rows
//                 of graves, the hats, the steps and the flagged path are not built). The graves' read stays, at the stones
//   the scatter   no rocks, shrubs or cacti inside the crater (the original's floor is bare)
//   old saves     one standing where the ground now rises steeply (the old steps' cut, the old dune cut) is moved to
//                 the nearest level open ground (crater1912SaneSpot)
import { smoothstep } from '../engine/math.js';
import { MAX_SLOPE } from '../engine/physics.js';
import { C19, CRATER_ZONE, CRATER_SAND, CRATER_FLIGHT, CRATER_FORECOURT, CRATER_LANE, CRATER_TRENCH, CRATER_GULLY } from './desert1812/crater.js';
import { texround } from '../engine/texround2312.js';
import { LANE_SLAB, laneRock } from './desertfix2312.js';
export { C19 as CRATER1912 };

const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
function polyIn(P, x, z) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, zi] = P[i], [xj, zj] = P[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; }
function polyEdge(P, x, z) { let m = Infinity; for (let i = 0, j = P.length - 1; i < P.length; j = i++) m = Math.min(m, segD(x, z, P[j], P[i])); return m; }
// signed distance outside a polygon (negative inside)
const polySd = (P, x, z) => (polyIn(P, x, z) ? -1 : 1) * polyEdge(P, x, z);
const rectSd = (r, x, z) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);

// the crater zone's weight (0 outside, 1 inside, over 1.5 m at its edges)
export function craterZone(x, z) {
  if (!C19) return 0;
  return 1 - smoothstep(-1.5, 0, rectSd(CRATER_ZONE, x, z));
}
// the dark ledge path's weight (0..1)
export function craterTrench(x, z) {
  if (!C19) return 0;
  const T = CRATER_TRENCH; let d = Infinity;
  for (let i = 0; i < T.pts.length - 1; i++) d = Math.min(d, segD(x, z, T.pts[i], T.pts[i + 1]));
  return 1 - smoothstep(T.w - T.soft, T.w + T.soft, d);
}
// the cobbles' weight (0..1) where the ground oh is low (the walls beside them stay rock)
export function craterPave(x, z, oh) {
  if (!C19) return 0;
  const k = Math.max(1 - smoothstep(-0.2, 0.4, rectSd(CRATER_FLIGHT, x, z)), 1 - smoothstep(-0.3, 0.5, rectSd(CRATER_FORECOURT, x, z)), LANE_SLAB ? 0 : 1 - smoothstep(-0.3, 0.5, polySd(CRATER_LANE, x, z)));   // (DESERTFIX-2312: the lane's paving is a slab)
  return k > 0 ? k * (1 - smoothstep(1.0, 1.4, oh)) : 0;
}
// (TEXROUND-2312, ?texround2312=old-ground: the gully's sand is one level strip along its floor, rock on its banks)
const STRIP = texround('ground');
export function craterStrip(x, z, oh) {
  if (!STRIP || !C19 || x < 3 || x > 18.5 || z < -15 || z > -3) return 0;
  const T = CRATER_GULLY; let d = Infinity, f = 0;
  for (let i = 0; i < T.pts.length - 1; i++) {
    const [x0, z0, h0] = T.pts[i], [x1, z1, h1] = T.pts[i + 1], dx = x1 - x0, dz = z1 - z0;
    const q = Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / (dx * dx + dz * dz))), e = Math.hypot(x - x0 - q * dx, z - z0 - q * dz);
    if (e < d) { d = e; f = h0 + q * (h1 - h0); }
  }
  return (1 - smoothstep(T.w - T.soft, T.w + T.soft, d)) * (1 - smoothstep(T.h - T.softH, T.h + T.softH, oh - f + d * T.lean));
}
// sand (0..1) on ground that is high but sand in the original: the dunes outside the flight, the east plateau, its gully
function craterSand(x, z, oh) {
  const S = CRATER_SAND;
  let s = smoothstep(S.flightOut.z + 0.6, S.flightOut.z - 0.6, z) * smoothstep(S.flightOut.x - 0.6, S.flightOut.x + 0.6, x);
  s = Math.max(s, smoothstep(S.plateau.x - 0.6, S.plateau.x + 0.6, x) * smoothstep(S.plateau.h + 0.3, S.plateau.h - 0.3, oh) * smoothstep(S.plateau.z + 0.6, S.plateau.z - 0.6, z));
  const g = S.gully, gd = rectSd(g, x, z);
  if (STRIP) s = Math.max(s, craterStrip(x, z, oh)); else if (gd < 0.6) s = Math.max(s, (1 - smoothstep(-0.6, 0.6, gd)) * smoothstep(g.h + 0.3, g.h - 0.3, oh));
  return s;
}
// the ground's paint in the crater: { w: the zone's weight, rock, dirt, pave } (null outside), from the original's
// ground oh here and the distance td to our sand tracks (the rim's track keeps its dirt, as everywhere)
export function craterSurf(x, z, oh, td = Infinity) {
  const w = craterZone(x, z);
  if (w <= 0) return null;
  const dirt = craterTrench(x, z), pave = craterPave(x, z, oh);
  let rock = smoothstep(0.55, 0.95, oh) * (1 - craterSand(x, z, oh));
  rock *= (1 - dirt) * (1 - pave) * smoothstep(2.4, 4.0, td);
  const strip = craterStrip(x, z, oh);
  if (laneRock(x, z)) rock = (1 - dirt) * (1 - strip);   // (the gully's first metre lies in the lane's box: its floor stays sand)
  return { w, rock, dirt, pave, strip };
}
// the island's scatter (rocks, shrubs, cacti) kept off the crater: its ring, floor, lanes and ledge path, and the gully
export function craterClear(x, z, oh, r = 0) {
  if (!C19 || rectSd({ x0: -13.5, x1: 8.0, z0: -36.5, z1: 1.5 }, x, z) > r) {
    if (!C19) return false;
    const g = CRATER_SAND.gully; return rectSd(g, x, z) < r && oh < g.h;
  }
  return true;   // (the original's ring, floor and lanes bare: no cactus, shrub or loose rock inside it)
}

// an old save standing where the ground now rises too steeply to walk (physics.js MAX_SLOPE: the old cemetery
// steps' cut, the dune cut north of the old wall): the nearest level open ground (slope under 0.45, nothing standing
// there), searched outward in rings
export function crater1912SaneSpot(R, at, ox, oz) {
  if (!C19 || !R?.terrain) return null;
  const x = at.x - ox, z = at.z - oz;
  if (rectSd(CRATER_ZONE, x, z) > 0) return null;
  const T = R.terrain, P = R.d4?.physics;
  const slope = (px, pz) => { const e = 0.5; return Math.hypot(T.heightAt(px + e, pz) - T.heightAt(px - e, pz), T.heightAt(px, pz + e) - T.heightAt(px, pz - e)) / (2 * e); };
  if (slope(x, z) <= MAX_SLOPE) return null;
  if (Number.isFinite(at.loadFloor) && Math.abs(at.loadFloor - T.heightAt(x, z)) < 0.2) return null;   // (a save made on this ground, since: left where it is)
  const ok = (px, pz) => {
    if (slope(px, pz) > 0.45) return false;
    if (!P) return true;
    const wx = px + ox, wz = pz + oz, lo = P.groundAt(wx, wz);
    return Math.abs(lo - T.heightAt(px, pz)) < 0.3 && !P.blockedAt(wx, wz, lo, 0.45);
  };
  for (let r = 0.6; r <= 8; r += 0.4) {
    let best = null, bd = Infinity;
    for (let k = 0; k < 24; k++) { const a = k * Math.PI / 12, px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r; if (!ok(px, pz)) continue; const d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; best = { x: px, z: pz }; } }
    if (best) return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  return null;
}
