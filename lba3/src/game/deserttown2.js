// DESERTTOWN2-2112 (docs/lba-maturity/DESERTTOWN2-2112.md; registry row 418). The owner, 22.12, on the compare sheets:
// build the ground round Desert Island's harbour, and in the south half of its town, the way LBA2 has it. This file is the
// plan (plain data: rects on desert.js's local metres) and the ground's three rules; deserttown2build.js draws the paving,
// the kerbs, the walls, the palms and the rocks. The outlines are read from the original's own ground (its textured
// triangles, lba2study), squared up on the 1 m grid the quay ring and our houses stand on: the original's block is turned
// 5° to it, so a long lane's ends are up to about a metre and a half off (the doc's table).
//   - one floor in any place: he walks on the terrain, held at each area's level or on its ramp's plane (dt2Ground); a
//     lane's paving is drawn at exactly that height, and the terrain under it is drawn 0.25 m lower (dt2VisY: the drawn
//     points only), so nothing is drawn twice in one plane and no floor lies over another
//   - a level changes by a ramp or by a built wall one ground cell wide (WALLS: its top at the upper level, its outer
//     face on the lower one's flat ground), never by paving bent over a slope
//   - the lawns, the concrete apron and the town's earth are the terrain's own paint (dt2Splat, dt2Color): the grass,
//     concrete and dirt the island already has
// ?deserttown2=old (or any switch the harbour's levels hang on): none of it, the ground as before. No imports but math.
import { smoothstep } from '../engine/math.js';
import { KB2412, kbSand } from './keshbeach2412.js';   // (KESHBEACH-2412: plain data and functions, no imports)

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const DT2 = ['deserttown2', 'desert1812', 'harbourflat', 'ferryquay2112'].every((k) => Q.get(k) !== 'old');

// levels (m), the original's: the harbour's ground, the crane's yard and its apron, the town's paving
export const L2 = { land: 0.3, apron: 1.3, town: 1.85, lane: 2.8, terrace: 3.85 };   // (lane, terrace: the town's south half)
const ramp = (axis, a, ya, b, yb) => ({ axis, a, ya, b, yb });
const yOf = (y, x, z) => { if (typeof y === 'number') return y; const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
const out = (r, x, z) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);   // (metres outside; 0 or less inside)
const R = (id, x0, x1, z0, z1, y, o = {}) => ({ id, x0, x1, z0, z1, y, ...o });

// ------------------------------------------------------------------ the levels, on the ground's 1 m points (closed rects;
// a later one wins). soft: how far past its rect (not past its south edge: the town's)
// the ground outside is eased up or down to it
const GATE = ramp('z', -52, L2.land, -48, L2.town);   // (the lane's rise to the town's gate)
// the town's south half: the lane between the houses, a metre over the plaza; its rise from the plaza (the original's slope
// at z -18 to -13), from the beach (x -63 to -57) and from the quay's flight at the arch; its fall to the low lane by the
// ridge and the way up from there onto the terrace, Baldino's
const NORTH = ramp('z', -16, L2.town, -13, L2.lane), WEST = ramp('x', -63, 0.4, -57, L2.lane), ARCHWAY = ramp('x', -61, 2.4, -59, L2.lane), EAST = ramp('x', -44, L2.lane, -41, 1.8), UP = ramp('z', -9, 1.8, -5, L2.terrace);
const NORTHEND = ramp('z', -96, L2.land, -93, L2.apron);   // (the apron's ramp down to the sand)
export const LEVELS = !DT2 ? [] : [
  R('landing', -66, -41, -90, -71, L2.land, { soft: 3 }),
  R('foot', -66, -64, -96, -90, L2.land), R('foot-n', -67, -66, -96, -94, L2.land),   // (the sand at the apron's east and north walls)
  R('lane', -48, -41, -71, -52, L2.land, { ring: true }),
  R('lawn', -42, -30, -70, -48, L2.land, { soft: 4 }),
  R('gate-ramp', -48, -42, -52, -48, GATE, { ring: true }),
  R('gate', -64, -42, -48, -46, L2.town),   // (the strip between the south quay and the town's paving, and the ramp's head)
  R('town-edge', -42, -32, -47, -44, L2.town),
  R('apron-foot', -80, -72, -96, -94, L2.land, { soft: 2 }),
  R('apron', -81, -67, -93, -78, L2.apron), R('yard', -81, -68, -77, -71, L2.apron), R('apron-west', -85, -82, -71, -63, L2.apron),   // (level to the straight kerb short of the rock)
  R('apron-ramp', -72, -68, -96, -93, NORTHEND),
  R('s27', -62, -57, -9, -3, L2.lane), R('lane-ns', -57, -52, -9, 3, L2.lane), R('arch', -61, -59, -1, 3, ARCHWAY), R('lane-sw', -59, -57, -1, 3, L2.lane),
  R('north-ramp', -56, -49, -16, -13, NORTH), R('s36-foot', -48, -44, -14, -13, L2.lane), R('lane-ew', -57, -44, -13, -9, L2.lane),
  R('west-ramp', -63, -57, -14, -10, WEST), R('s35-foot', -59, -57, -15, -14, WEST),
  R('lane-east', -44, -41, -13, -9, EAST), R('corner', -41, -38, -13, -9, 1.8), R('up', -41, -38, -9, -5, UP),
  R('baldino-foot', -51, -51, -8, -2, L2.lane), R('terrace', -50, -44, -8, -1, L2.terrace), R('terrace-lane', -44, -38, -5, -1, L2.terrace), R('terrace-south', -51, -42, -1, 5, L2.terrace),
];
const SOFT = LEVELS.filter((a) => a.soft);
// past the town's south edge the ground is eased up to the pass over z metres: [x0, x1, the edge's z, metres]
const SOUTH = !DT2 ? [] : [[-61, -52, 3, 4], [-51, -42, 5, 3]];
const BOX = LEVELS.reduce((b, a) => ({ x0: Math.min(b.x0, a.x0 - 4), x1: Math.max(b.x1, a.x1 + 4), z0: Math.min(b.z0, a.z0 - 4), z1: Math.max(b.z1, a.z1 + 4) }), { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 });
const inBox = (x, z) => DT2 && x >= BOX.x0 && x <= BOX.x1 && z >= BOX.z0 && z <= BOX.z1;
// the ground (desert.js heightFn, after HARBOURFLAT's levels)
export function dt2Ground(x, z, h) {
  if (!inBox(x, z)) return h;
  let hit = null;
  for (const a of LEVELS) if (out(a, x, z) <= 1e-6) hit = a;
  if (hit) { const y = yOf(hit.y, x, z); return hit.ring && x < -47.5 ? Math.min(h, y) : y; }   // (ring: under the quay ring's floor, never over it)
  for (const [x0, x1, z1, k] of SOUTH) if (x >= x0 && x <= x1 && z > z1 && z < z1 + k) return h + (dt2Ground(x, z1, h) - h) * (1 - smoothstep(0, k, z - z1));
  for (const a of SOFT) { const d = z <= a.z1 ? out(a, x, z) : 1e9; if (d < a.soft) h += (yOf(a.y, x, z) - h) * (1 - smoothstep(0, a.soft, d)); }
  return h;
}

// ------------------------------------------------------------------ the lanes' paving: rects that meet edge to edge,
// each level or one straight ramp. A kerb runs along every edge that is not another lane's or a JOIN's
export const FLOORS = !DT2 ? [] : [
  R('landing-north', -64, -55, -90, -85, L2.land),
  R('landing-upper', -64, -41, -85, -80, L2.land),
  R('landing-east', -52, -41, -80, -76, L2.land),   // (the saucer stands on it)
  R('landing-lower', -66, -41, -76, -71, L2.land),
  R('landing-stair', -60, -54, -71, -69.3, L2.land),   // (round the plaza's stair, up to the quay's wall)
  R('lane', -46, -42, -71, -52, L2.land),
  R('gate-ramp', -47, -42, -52, -48, GATE),
  R('gate', -47, -42, -48, -46, L2.town),
  R('north-ramp', -55, -51, -16, -13, NORTH), R('lane-ew', -57, -44, -13, -9, L2.lane), R('west-ramp', -63, -57, -14, -10, WEST),
  R('lane-ns', -56, -52, -9, 3, L2.lane), R('lane-sw', -59, -56, -1, 3, L2.lane), R('arch', -61, -59, -1, 3, ARCHWAY),
  R('lane-east', -44, -41, -13, -9, EAST), R('corner', -41, -38, -13, -9, 1.8), R('up', -41, -38, -9, -5, UP), R('terrace-lane', -44, -38, -5, -2, L2.terrace),
];
export const JOINS = !DT2 ? [] : [R('quay wall', -60, -54, -69.3, -68), ...(KB2412 ? [] : [R('quay flight', -62, -61, -0.7, 2.4)])];   // (KESHBEACH-2412: no flight: the border stones run along the lane's end)
export const KERB_W = 0.4;
const covered = (x, z) => FLOORS.some((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < Math.ceil(f.z1)) || WALLS.some((w) => x > w.x0 && x < w.x1 && z > w.z0 && z < w.z1);
const DROP = 0.25, EDGE = 0.012;
// the height the terrain is drawn at: a ground point with paving (or a wall's top) on all four sides of it lower by DROP, one on a lane's
// edge by EDGE (a centimetre: at a corner the ground's own triangle lies wholly along the edge)
export function dt2VisY(x, z, h) {
  if (!inBox(x, z)) return h;
  let n = 0; for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) if (covered(x + a, z + b)) n++;
  return n === 4 ? h - DROP : n ? h - EDGE : h;
}

// ------------------------------------------------------------------ the walls between two levels, one ground cell wide:
// top the upper level, foot the lower one's, sides the faces that show (N −z, S +z, W −x, E +x)
export const WALLS = !DT2 ? [] : [
  { id: 'apron-ne', x0: -68, x1: -66, z0: -94, z1: -93, top: L2.apron, foot: L2.land, sides: 'NEW' },
  { id: 'apron-e', x0: -67, x1: -66, z0: -93, z1: -78, top: L2.apron, foot: L2.land, sides: 'E' },   // (the pillar stands on it)
  { id: 'apron-se', x0: -68, x1: -66, z0: -78, z1: -77, top: L2.apron, foot: L2.land, sides: 'ES' },   // (over the head of the yard's built ramp)
  { id: 'apron-n', x0: -81, x1: -72, z0: -94, z1: -93, top: L2.apron, foot: L2.land, sides: 'NE' },
  { id: 'town-n', x0: -42, x1: -31, z0: -48, z1: -47, top: L2.town, foot: L2.land, sides: 'NEW' },
  { id: 'town-ne', x0: -32, x1: -31, z0: -47, z1: -44, top: L2.town, foot: L2.land, sides: 'ES' },
  { id: 'plaza-sw', x0: -64, x1: -60, z0: -15, z1: -14, top: L2.town, foot: 0.4, sides: 'SWE' },   // (the plaza's corner over the way up from the beach)
  { id: 's27-n', x0: -62, x1: -57, z0: -10, z1: -9, top: L2.lane, foot: 0.8, sides: 'NW' },   // (under the two houses' north walls)
  { id: 'terrace-n', x0: -50.9, x1: -44, z0: -9, z1: -8, top: L2.terrace, foot: L2.lane, sides: 'NEW' },
  { id: 'terrace-w', x0: -52, x1: -51, z0: -2, z1: 5, top: L2.terrace, foot: L2.lane, sides: 'NWS' },   // (the lattice stands on it)
];
// the lawn's and the apron's stone edging against the sand and the rock's foot: a low course, 3 cm proud, straight and on
// level ground (or on the ramp's plane), the paint's own edge under it
export const EDGING = !DT2 ? [] : [
  { x0: -42, x1: -30, z0: -70, z1: -69.6, y: L2.land }, { x0: -30.4, x1: -30, z0: -69.6, z1: -48, y: L2.land }, { x0: -66, x1: -64, z0: -86, z1: -85.6, y: L2.land },
  { x0: -81, x1: -80.5, z0: -93, z1: -71, y: L2.apron }, { x0: -85, x1: -81, z0: -71, z1: -70.5, y: L2.apron }, { x0: -85, x1: -84.5, z0: -70.5, z1: -63.5, y: L2.apron }, { x0: -85, x1: -82.7, z0: -63.5, z1: -63, y: L2.apron },
  { x0: -72, x1: -71.5, z0: -96, z1: -93, y: NORTHEND }, { x0: -68.5, x1: -68, z0: -96, z1: -93, y: NORTHEND }, { x0: -71.5, x1: -68.5, z0: -96, z1: -95.5, y: NORTHEND },
];
// the original's palms on the big lawn: the two dry ones (its bodies 9/10); the green one (11/12) stands since WORLD-80
export const PALMS2 = !DT2 ? [] : [[-34.5, -51.7, 0.86, 1.3], [-34.8, -67.1, 0.86, 4.2]];   // [x, z, scale, turn]
// its teal-capped bollards at the foot of the gate's ramp (body 18), on the lane's kerbs
export const BOLLARDS = !DT2 ? [] : [[-45.7, -52.5], [-42.3, -52.5]];

// ------------------------------------------------------------------ the paint
export const LAWNS = !DT2 ? [] : [
  R('strip', -66, -52, -80, -76), R('west', -66, -64, -85, -76), R('west-low', -66, -66, -76, -71), R('quay-w', -66, -60, -71, -69), R('quay-e', -54, -46, -71, -69),
  R('ring', -48, -46, -71, -52), R('ring-ramp', -48, -47, -52, -48), R('big', -42, -31, -69, -48, 0, { dry: true }),
];
// the town's trodden earth between the houses and the lanes, and on the terrace (the original's brown beds)
export const EARTH = !DT2 ? [] : [R('town', -61, -38, -15, 5), R('town-edge', -41, -32, -46, -44)];
// the original's two leopard-spotted rocks behind the domed house (bodies 40 and 38), 4.5 and 4.8 m: [x, z, height, seed]. A
// third slimmer than its: the boy's mark (-47, 2.6) and his way to his pebbles stay clear
export const ROCKS = !DT2 ? [] : [{ x: -49.1, z: 4.2, h: 4.5, rx: 1.45, rz: 2.5, k: 0 }, { x: -44.95, z: 4.55, h: 4.8, rx: 1.3, rz: 1.45, k: 1 }];
export const CONCRETE = !DT2 ? [] : [R('apron', -80.75, -67, -93, -70), R('apron-west', -84.75, -80, -70.75, -63.25), R('apron-ramp', -71.75, -68.25, -95.75, -93)];
export const SLABS = !DT2 ? [] : [R('strip', -64.5, -42, -48, -45), R('plaza', -56, -49, -17, -16)];   // (the town's own slab paving, on to the south quay)
const inR = (r, x, z) => x >= r.x0 - 1e-6 && x <= r.x1 + 1e-6 && z >= r.z0 - 1e-6 && z <= r.z1 + 1e-6;
const hash = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
const lawnAt = (x, z) => LAWNS.find((r) => inR(r, x, z)) || null;
const apronAt = (x, z, m = 0) => (CONCRETE.some((r) => out(r, x, z) <= m + 1e-6) ? 1 : 0);   // (its rects end under the edging's middle)
const earthAt = (x, z) => { let e = 0; if (kbSand(x, z)) return 0; for (const r of EARTH) e = Math.max(e, 1 - smoothstep(0, 1.5, out(r, x, z))); return e; };
// how green a lawn is at (x, z): 0 dry (its sand edges, worn patches), 1 green
const greenAt = (r, x, z) => { const n = noise(x * 0.42 + 7, z * 0.42 - 3) * 0.65 + noise(x * 1.1, z * 1.1 + 20) * 0.35, e = r.dry ? smoothstep(0, 3.5, Math.min(r.x1 + 0.6 - x, z - r.z0 + 0.6)) : 1; return Math.max(0, Math.min(1, (0.25 + 1.0 * n) * (0.35 + 0.65 * e))); };
// the splat's weights [grass, sand, rock, dirt, paving] (desert.js splatFn, last)
export function dt2Splat(x, z, h, w) {
  if (!inBox(x, z)) return;
  if (SLABS.some((r) => inR(r, x, z))) { w[0] = w[1] = w[2] = w[3] = 0; w[4] = 2; return; }
  const L = lawnAt(x, z);
  if (L) { const g = greenAt(L, x, z); w[0] = 0.55 + 0.45 * g; w[1] = 0.45 * (1 - g); w[2] = w[3] = w[4] = 0; return; }
  const c = apronAt(x, z);
  if (c > 0) { for (let i = 0; i < 4; i++) w[i] *= 1 - c; w[4] = Math.max(w[4] * (1 - c), 2 * c); return; }
  const e = earthAt(x, z);
  if (e > 0) { const n = noise(x * 0.5, z * 0.5); w[0] = 0; w[2] *= 1 - e; w[4] *= 1 - e; w[1] = w[1] * (1 - e) + e * (0.35 + 0.4 * n); w[3] = w[3] * (1 - e) + e * 0.8; return; }
  if (LEVELS.some((r) => inR(r, x, z))) { w[2] = 0; w[3] = 0; w[4] = 0; w[1] = 1; }   // (the old plaza's slabs and the brown track, off the new ground)
}
// the ground's tint (desert.js colorFn, before the waterline's wet): COL its colours
export function dt2Color(x, z, h, c, COL, C) {
  if (!inBox(x, z)) return;
  if (SLABS.some((r) => inR(r, x, z))) { c.copy(COL.sand).lerp(COL.keshPave, 0.9); return; }
  const L = lawnAt(x, z);
  if (L) { const g = greenAt(L, x, z); c.copy(C.dry ||= COL.grass.clone().set('#f2dca0')).lerp(C.green ||= COL.grass.clone().set('#dcdc9e').multiplyScalar(1.12), g); return; }
  const k = apronAt(x, z, 0.3);   // (the tint on to the ground's next point, under the edging)
  if (k > 0) { c.lerp(COL.pave, 0.85 * k); return; }
  const e = earthAt(x, z);
  if (e > 0) c.lerp(C.earth ||= COL.grass.clone().set('#c4a284'), 0.8 * e);
}
// no rocks, shrubs or cacti on any of it (desert.js placeClear)
export const dt2Clear = (x, z, r = 0) => inBox(x, z) && (LEVELS.some((a) => out(a, x, z) < r + 0.3) || CONCRETE.some((a) => out(a, x, z) < r && x > -84));

// the town's lanes and their walls kept clear of the small goods set out by the houses (containers.js regionKeep; a quern
// stood half on a kerb)
export const dt2Keep = (x, z) => inBox(x, z) && z > -20 && (FLOORS.some((f) => out(f, x, z) < 0.5) || WALLS.some((w) => out(w, x, z) < 0.5));

// what stands here now that an old save may stand in: moved to the nearest free ground beside it
export function dt2SaneSpot(Rm, at, ox, oz) {
  if (!DT2 || !Rm?.dt2) return null;
  const x = at.x - ox, z = at.z - oz, P = Rm.dt2.physics, fl = at.loadFloor;
  const hit = Rm.dt2.solids.find((s) => Math.abs(x - s.x) < s.hw + 0.4 && Math.abs(z - s.z) < s.hd + 0.4 && !(s.stand && Number.isFinite(fl) && fl > s.top - 0.5));
  // (a save made here before the levels changed, its floor up to 1.4 m off the new one: it keeps its place. desert.js's own
  //  rule for the town as it stood before 18.12 (its plain at 5 m) would send it to the plaza or the oasis)
  if (!hit) return Number.isFinite(fl) && fl < 4.9 && (LEVELS.some((a) => inR(a, x, z)) || SOUTH.some(([x0, x1, z1, k]) => x >= x0 && x <= x1 && z >= z1 && z < z1 + k)) && Math.abs(fl - P.groundAt(at.x, at.z, 40)) > 0.5 && !P.blockedAt(at.x, at.z, P.groundAt(at.x, at.z, 40), 0.35) ? { x: at.x, z: at.z, a: at.a } : null;
  for (let r = 0.6; r <= 8; r += 0.4) for (let k = 0; k < 16; k++) {
    const a = k * Math.PI / 8, wx = at.x + Math.sin(a) * r, wz = at.z + Math.cos(a) * r, g = P.groundAt(wx, wz, 40);
    if (Rm.dt2.solids.some((s) => Math.abs(wx - ox - s.x) < s.hw + 0.45 && Math.abs(wz - oz - s.z) < s.hd + 0.45)) continue;
    if (g > 0 && !P.blockedAt(wx, wz, g, 0.45)) return { x: wx, z: wz, a: at.a };
  }
  return null;
}
