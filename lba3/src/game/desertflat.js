// HARBOURFLAT-2012 (docs/lba-maturity/DESERT-1812-D5.md "HARBOURFLAT-2012"). The owner, 20.12: "in the harbour and the
// area round it, level the ground", and "wherever there is paving it should be level". Desert Island's ground follows the
// original's 1.71 m height cells and our dune ripples; its paving (the terrain's paved splat: desert.js paveW) followed
// them too, and the breakwater's rubble crest rose and fell 0.4 m over its flat colliders. Here:
//   - each paved area is one plane: level, or one straight ramp between two levels (PAVED below); the ways between the
//     levels the harbour already had (the north quay's ramp from the plaza, the ramp up to the stair, the yard's rise to
//     the quay, the town's step down from the basin's rim) are kept as straight ramps;
//   - the harbour's sand (the apron between the arm and the west beach, the north beach, the corner by the FERRY board)
//     is level (SAND below), blended into the hill, the beach's waterline and its neighbours over a few metres;
//   - the arm's sand ramp (desertd5.js d5Ground) runs straight from the levelled apron to the arm's top;
//   - the breakwater's drawn crest is laid on its colliders' tops (hfCrest): what he sees is what he walks on; the rubble
//     outside the colliders stays as the kit drew it.
// Nothing built moves: every piece and door keeps its x, z; what stands on the ground reads it at build (H) as before.
// The water, the shoreline and the arm's stone are not raised: water stays water (`dry`), the ground under the arm stays
// under its top. ?harbourflat=old (or ?desert1812=old): the ground and the crest as before.
//   hfGround(x, z, h, pave)   desert.js heightFn, last: h the ground so far, pave(x, z) the paving's weight (0..1)
//   hfCrest(name, kind, g, E) desertd5.js put: the breakwater pieces' crest on their colliders (a copy; else g)
//   PAVED, SAND, HF_REGION    for tests/harbourflat2012.mjs: every area, its rect and its plane
import { smoothstep } from '../engine/math.js';
import { DT2 } from './deserttown2.js';   // (DESERTTOWN2-2112: the strip by the south quay at the town's level, the yard's edge ending at the apron's wall)
import { D5, ARM, ARM_RY, ARM_RAMP, POOL, PLAZA, HARBOUR_KIT } from './desert1812/harbour.js';
import { KESH_PAVED, STREET, CAFE } from './desert1812/kesh.js';
import { KB2412 } from './keshbeach2412.js';   // (KESHBEACH-2412: no quay street over the beach)
import { FQB, FQ_LINES as FQ, fqGround, fqTopAt, fqRampAt } from './desertquay2112.js';   // (FERRYQUAY-2112b: the basin one built quay ring; ?ferryquay2112=old)

export const HF = D5 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('harbourflat') !== 'old'; } catch { return true; } })();

// levels (m): the quay's top (the arm's, the basin's rim), the crane's yard (the forecourt's), the town's paving (the
// original's 1.7–1.9 block, Port Ludo's square), the harbour's plaza, the apron's sand west of the arm
export const LV = { quay: ARM.top, yard: 1.3, town: 1.85, plaza: 0.3, apron: 0.5, beach: 1.3 };
const QUAY = LV.quay;
const armX = (z) => ARM.x(z), armHW = ARM.w / 2;
const armU = (x, z) => (x - armX(z)) * Math.cos(ARM_RY);

// an area: { id, r: {x0, x1, z0, z1}, y: level | (x, z) => y | [axis, a, ya, b, yb] (a straight ramp along x or z from ya at a to yb at
// b), soft: the blend past its rect (m), dry: only where the ground was over the water, paved: in the paving check }
const ramp = (axis, a, ya, b, yb) => ({ axis, a, ya, b, yb });
const yAt = (A, x, z) => { const y = A.y; if (typeof y === 'number') return y; if (typeof y === 'function') return y(x, z); const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
const out = (r, x, z) => Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1);   // (metres outside the rect; negative inside)

// ------------------------------------------------------------------ the harbour's sand (first; the paving after it)
// the apron west of the arm (the original's flat at 0.5, the glider's field in chapter 10), from the west beach to the
// arm's face; the north beach and the corner by the FERRY board at the yard's 1.3; between them, west of the hill, a
// straight rise. The hill north of the apron (the grey outcrop, up to 9 m) is not cut: `hill` keeps it where it stands
// more than 1.4 m over the level outside the core rect
export const SAND = [
  { id: 'apron', r: { x0: -112, x1: -88.4, z0: -58.5, z1: -37.5 }, y: LV.apron, soft: 3, coast: true },
  { id: 'apron-arm', r: { x0: -88.4, x1: -84.4, z0: -58.5, z1: -52.5 }, y: LV.apron, soft: 1.5 },   // (by the arm south of its ramp)
  { id: 'apron-west', r: { x0: -124, x1: -112, z0: -61, z1: -40 }, y: LV.apron, soft: 3, coast: true },
  { id: 'north-beach', r: { x0: -121.5, x1: -112.5, z0: -73, z1: -64 }, y: LV.beach, soft: 1.5, coast: true, hill: true },
  { id: 'north-beach-rise', r: { x0: -121.5, x1: -112.5, z0: -64, z1: -61 }, y: ramp('z', -64, LV.beach, -61, LV.apron), soft: 1.5, coast: true, hill: true },
  { id: 'board-corner', r: { x0: -85.5, x1: -82.4, z0: -66.6, z1: -63 }, y: LV.yard, soft: 1, hill: true },
  { id: 'board-rise', r: { x0: -86.5, x1: -84.4, z0: -63, z1: -58.5 }, y: ramp('z', -63, LV.yard, -58.5, LV.apron), soft: 1.5, hill: true },
];

// ------------------------------------------------------------------ the paving (each one plane; later ones win)
// The basin's rim walk at the quay's top (2.3) round its north, east and south sides (the paving's whole width, 2.9 m;
// the south side only where it is dry: the channel to the sea runs through it). West of the yard's edge the north side is
// the wide quay before the arm (the FERRY stop); east of it a walk 1.4 m wide over a sloped stone bank (a revetment, one
// plane, 0.8 rise a metre) down to the plaza (0.3), the plaza's stair on it, and along its foot the way from town: one
// straight ramp from the plaza up to the quay. The crane's yard (1.3) with a straight rise to the quay and a straight
// edge down to the plaza; Kesh's paved block and Port Ludo's square at the town's 1.85, a straight step up to the south
// rim; the quay street (streetY). The rim's outer banks are straight too (lin): 0.8 a metre down to the sand
const K = KESH_PAVED[0];
const P0 = POOL, RIM = 2.9;   // (the rim walk: desertold.js pavedAt paves 2.4 m round the basin, fading out by 3.2)
const YE = { a: -67.6, b: -66.0 };   // (the yard's east edge: the dormitory wall's paving (1.3) down to the filled channel's, the plaza's (0.3), one ramp)
const NB = { z0: -70.4, rev0: -69.9, rev1: -67.4, k: 0.8, rx1: -59.5 };   // (the north bank: its foot, the revetment's foot and top, its rise; the ramp's low end)
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const yeY = (x) => LV.yard + (LV.plaza - LV.yard) * clamp((x - YE.a) / (YE.b - YE.a), 0, 1);
// the north bank (x from the yard's edge east, z from the plaza's edge to the walk): the higher of the revetment and the
// ramp, the ramp's own side as steep as the revetment
const northParts = (x, z) => ({
  rev: clamp(LV.plaza + (z - NB.rev0) * NB.k, LV.plaza, QUAY),
  ramp: clamp(QUAY - (x - YE.a) * (QUAY - LV.plaza) / (NB.rx1 - YE.a), LV.plaza, QUAY),
  side: yeY(x) + Math.max(0, z - NB.z0) * NB.k * 1.25,
});
export const northY = FQB ? (x, z) => (z < FQ.zO ? yeY(x) : QUAY)   // (FERRYQUAY-2112b: the ring's north wall: the yard's edge and the plaza up to its foot, the ring over it)
  : (x, z) => { const p = northParts(x, z); return Math.max(p.rev, Math.min(p.ramp, p.side)); };
// (which of its planes holds at (x, z), for the test: each part one plane)
export const northPart = FQB ? (x, z) => (z < FQ.zO ? (x < YE.b ? 'yard-edge' : 'foot') : 'top') : (x, z) => { const p = northParts(x, z), y = northY(x, z); return y <= LV.plaza + 1e-6 ? 'foot' : y >= QUAY - 1e-6 ? 'top' : y === p.rev ? 'revetment' : y === p.ramp ? 'ramp' : 'ramp-side'; };
export const PAVED = [
  { id: 'town', r: { x0: K.x0, x1: K.x1, z0: K.z0, z1: K.z1 }, y: LV.town, soft: 2.5, paved: true },
  { id: 'yard', r: { x0: -81, x1: YE.a, z0: -82, z1: -71 }, y: LV.yard, soft: 1.5, paved: true },
  { id: 'yard-edge', r: { x0: YE.a, x1: YE.b, z0: DT2 ? -77 : -82, z1: NB.z0 }, y: ramp('x', YE.a, LV.yard, YE.b, LV.plaza), soft: 0.8, paved: true },
  { id: 'plaza', r: { x0: YE.b, x1: PLAZA.x1, z0: PLAZA.z0, z1: NB.z0 }, y: LV.plaza, soft: 0.6, paved: true },
  { id: 'plaza-east', r: { x0: PLAZA.x1, x1: P0.x1 + RIM, z0: PLAZA.z1 - 1.5, z1: NB.z0 }, y: LV.plaza, soft: 0.6 },   // (sand before the bank, east of the plaza)
  { id: 'rim-east', r: { x0: P0.x1 - 0.4, x1: P0.x1 + RIM, z0: P0.z0 - 1.4, z1: P0.z1 + RIM }, y: QUAY, soft: 2.5, lin: true, basin: true, paved: true },
  { id: 'rim-south', r: { x0: K.x0, x1: P0.x1 + RIM, z0: P0.z1 - 0.4, z1: P0.z1 + RIM }, y: QUAY, soft: 1.0, basin: true, paved: true },
  { id: 'town-step', r: { x0: K.x0, x1: P0.x1 + RIM, z0: P0.z1 + RIM, z1: K.z0 }, y: DT2 ? LV.town : ramp('z', P0.z1 + RIM, QUAY, K.z0, LV.town), soft: 0.6, paved: true },
  ...(FQB ? [] : [{ id: 'quay-north', r: { x0: P0.x0 - RIM + 0.4, x1: YE.a, z0: -69, z1: P0.z0 + 0.4 }, y: QUAY, soft: 0.5, basin: true, paved: true }]),   // (FERRYQUAY-2112b: under the quay ring: its floor is the quay)
  FQB ? { id: 'yard-rise', r: { x0: FQ.ramp.x0, x1: YE.a, z0: FQ.ramp.z0, z1: FQ.ramp.z1 }, y: LV.yard, soft: 0.6, paved: true }   // (FERRYQUAY-2112h: the yard's level under the ring's built ramp)
    : { id: 'yard-rise', r: { x0: P0.x0 - RIM + 0.4, x1: YE.a, z0: -71, z1: -69 }, y: ramp('z', -71, LV.yard, -69, QUAY), soft: 0.6, paved: true },
  ...(FQB ? [{ id: 'yard-north', r: { x0: FQ.xW, x1: FQ.ramp.x0, z0: FQ.ramp.z0, z1: FQ.zO }, y: LV.yard, soft: 0, paved: true }] : []),   // (FERRYQUAY-2112b: the yard up to the ring's wall by the white blocks)
  ...(FQB ? [] : [{ id: 'rim-walk', r: { x0: YE.a, x1: P0.x1 + RIM, z0: NB.rev1, z1: P0.z0 + 0.4 }, y: QUAY, soft: 0.4, basin: true, paved: true }]),   // (FERRYQUAY-2112b: under the quay ring)
  { id: 'north-bank', r: { x0: YE.a, x1: P0.x1 + RIM, z0: NB.z0, z1: FQB ? FQ.zO : NB.rev1 }, y: northY, part: northPart, soft: 0, paved: true },
  // (sand: the quay's west end down to the FERRY board's corner, one straight ramp; the arm's stone face south of it.
  //  FERRYQUAY-2112f: level, the board on it)
  FQB ? { id: 'quay-west', r: { x0: -85, x1: FQ.xW, z0: FQ.ramp.z0, z1: -66.6 }, y: LV.yard, soft: 0.6 }   // (FERRYQUAY-2112f: level with the yard's paving and the board's corner; the ring's head ends in its stone face (a ramp up to it, bent where it met the yard, was a ridge round the FERRY board))
    : { id: 'quay-west', r: { x0: -85, x1: P0.x0 - RIM + 0.4, z0: -71, z1: -66.6 }, y: (x, z) => LV.yard + (QUAY - LV.yard) * clamp((x + 85) / (P0.x0 - RIM + 0.4 + 85), 0, 1) * clamp((z + 71) / 2.0, 0, 1), soft: 0.6, curved: true },   // (its corner with the yard's rise: both ramps meet, bilinear; their ends on the ground grid's lines, so no fold inside a cell)
  ...(KB2412 ? [] : [{ id: 'street', street: true, y: null, soft: 3.2, dry: true, paved: true }]),   // (the quay street: its own ramp, streetY)
];
// the whole of it (the test's grid and heightFn's quick out)
export const HF_REGION = { x0: -128, x1: -34, z0: -86, z1: 9 };

// the quay street (desert1812/kesh.js STREET, desert.js keshPave): from the old pier's root on the shore east, down onto
// the beach by the café and to the foot of the way up to the arch. It lay across the slope from the terrace to the beach
// (up to 2.5 m higher on its north edge than its south) and waved along it. Now its paved width (2.3 m either side of its
// line, where the paving shows) is level across, and along it straight pieces between knots on its old middle line: the
// pier road's level (2.6 m), one ramp down, the beach's level before the café, one ramp up into the way up's foot (on past
// its end, the paving's round cap). Its banks run straight over 3.2 m, kept off the café's terrace; its end at the water stays
const SA = [STREET.ax, STREET.az], SB = [STREET.bx, STREET.bz], SL = Math.hypot(SB[0] - SA[0], SB[1] - SA[1]);
const streetT = (x, z) => ((x - SA[0]) * (SB[0] - SA[0]) + (z - SA[1]) * (SB[1] - SA[1])) / SL;   // (m along it from its west end)
const streetD = (x, z) => { const t = Math.max(0, Math.min(SL, streetT(x, z))); return Math.hypot(x - SA[0] - t * (SB[0] - SA[0]) / SL, z - SA[1] - t * (SB[1] - SA[1]) / SL); };
export const STREET_RAMP = { shore: 9.0, hw: 2.3, knots: [[9.0, 2.6], [16.0, 2.6], [25.0, 0.75], [28.0, 0.75], [31.5, 1.9]] };   // ([t m along it, y m])
export const streetY = (t) => { const K = STREET_RAMP.knots; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const [ta, ya] = K[i], [tb, yb] = K[i + 1]; return t <= ta && i === 0 ? ya : ya + (yb - ya) * (t - ta) / (tb - ta); };
export { streetT, streetD, SL as STREET_LEN };

// the harbour's water the rim keeps (0..1): the basin inside its paving's 0.4 m, the ferry's berth along the arm's east
// face (desertd5.js d5Ground), the boat's hull and 0.25 m round it (its bow reaches 0.5 m under the rim's line)
const BOAT = HARBOUR_KIT[0];
export function wetAt(x, z) {
  let w = 1 - smoothstep(-0.9, -0.4, out(P0, x, z));
  const u = armU(x, z);
  if (u > armHW - 0.1 && u < armHW + 7.2 && z < ARM.z1 + 1.5) w = Math.max(w, smoothstep(-66.9, -66.4, z));
  const bd = Math.max(Math.abs(x - BOAT[1]) - 3.6, Math.abs(z - BOAT[2]) - 5.3);
  if (bd < 0.5) w = Math.max(w, (1 - smoothstep(0.25, 0.5, bd)) * (1 - smoothstep(-0.5, -0.3, out(P0, x, z))));   // (the boat's hollow inside the basin's wall only: the quay behind the wall stays paved)
  return w;
}

// the weight of an area at (x, z) over the ground h before this step (its blend past the rect; `dry` keeps the water; a
// sand area's `coast` lets the beach run down to the water as it did; its `hill` keeps the hill outside its rect)
function weight(A, x, z, h0) {
  let w;
  if (A.street) {
    const d = streetD(x, z), t = streetT(x, z);
    if (t < STREET_RAMP.shore - 1.5) return 0;
    w = Math.max(0, Math.min(1, 1 - (d - STREET_RAMP.hw) / A.soft)) * smoothstep(STREET_RAMP.shore - 1.5, STREET_RAMP.shore, t);
    if (w > 0 && d > STREET_RAMP.hw) w *= smoothstep(0.3, 1.2, out(CAFE, x, z));   // (its bank stops short of the café's terrace on the beach)
  } else {
    const d = out(A.r, x, z);
    w = d <= 0 ? 1 : A.soft > 0 ? (A.lin ? 1 - d / A.soft : 1 - smoothstep(0, A.soft, d)) : 0;
    if (w > 0 && A.hill) w *= 1 - smoothstep(1.2, 2.6, h0 - yAt(A, x, z));
  }
  if (w > 0 && A.basin) w *= 1 - wetAt(x, z);
  if (w > 0 && A.dry) w *= smoothstep(0.0, 0.3, h0);
  if (w > 0 && A.coast) w *= smoothstep(-0.1, 0.45, h0);
  return w;
}

// the ground under the arm's stone (its colliders and faces stand on it; the stone is what he walks on there)
export const underArmAt = (x, z) => Math.abs(armU(x, z)) < armHW + 0.1 && z > ARM.z0 && z < ARM.z1;
// the ground under the quay ring's floors (FERRYQUAY-2112b: 0.3 m under them, out of sight; he walks on the stone)
export const underRingAt = (x, z) => FQB && (fqTopAt(x, z) != null || fqRampAt(x, z));   // (FERRYQUAY-2112h: and under the built ramp down the yard's east edge)
export function hfGround(x, z, h) {
  if (!HF || x < HF_REGION.x0 || x > HF_REGION.x1 || z < HF_REGION.z0 || z > HF_REGION.z1 + 4) return h;
  const h0 = h;
  const underArm = Math.abs(armU(x, z)) < armHW + 0.1 && z > ARM.z0 - 0.5 && z < ARM.z1 + 0.5;   // (the ground under the arm's stone: as d5Ground left it)
  if (!underArm) for (const A of SAND) { const w = weight(A, x, z, h0); if (w > 0) h += (yAt(A, x, z) - h) * w; }
  // the arm's sand ramp (desertd5.js d5Ground's, the same place): straight from the apron's level to its top
  { const R = ARM_RAMP, u = armU(x, z), hw = armHW;
    if (u < -hw + 0.2 && u > -hw - R.w - 2.4 && z > R.z0 - 1.5 && z < R.zTop + 2.5) {
      const k = Math.max(0, Math.min(1, (z - R.z0) / (R.z1 - R.z0))), rh = LV.apron + (R.hi - LV.apron) * k;
      const w = smoothstep(R.z0 - 1.5, R.z0, z) * (1 - smoothstep(R.zTop, R.zTop + 2.5, z)) * Math.max(0, Math.min(1, 1 - (-hw - R.w - u) / 2.4));   // (its outer side one straight slope of 2.4 m)
      if (w > 0) h += (rh - h) * w;
    } }
  for (const A of PAVED) { const w = weight(A, x, z, h0); if (w > 0) h += ((A.street ? streetY(streetT(x, z)) : yAt(A, x, z)) - h) * w; }
  // under the arm's stone: as d5Ground holds it (its colliders and faces stand on this)
  if (underArmAt(x, z)) h = Math.min(h, ARM.top - 0.2);
  return FQB ? fqGround(x, z, h) : h;   // (FERRYQUAY-2112b: water inside the ring's faces, its ground never over it)
}

// ------------------------------------------------------------------ the breakwater's crest
// The kit's rubble crest (bwCorner, bwRun, bwEnd: 2.25–2.76 m) rose and fell round its colliders' flat tops (2.64; the
// end's pad 2.88): he floated over its hollows and sank into its humps. Now its walk is a flat stone slab on each
// collider (hfSlabs, drawn by desertd5.js put), its free edges where physics stands him. hfCrest keeps the kit's stone
// under what he walks on: the body (crest and flanks) under the slabs and the bed (2.35, desertd5.js d5Ground); each
// loose rock sunk whole, its shape kept, under the beach or the shallows he wades. Rocks in deeper water stay as they
// are. A copy per piece; the kit's own geometry is untouched
const CREST = new Set(['bwCorner', 'bwRun', 'bwEnd']), CRESTED = new Map();
const inBox = (b, x, z, m) => { const dx = x - b.x, dz = z - b.z, cs = Math.cos(b.ry || 0), sn = Math.sin(b.ry || 0); return Math.abs(dx * cs - dz * sn) <= b.w / 2 + m && Math.abs(dx * sn + dz * cs) <= b.d / 2 + m; };
export function hfCrest(name, kind, g, E, at) {
  if (!HF || !g || !CREST.has(name)) return g;
  const key = name + '/' + kind + (at ? '@' + at.x.toFixed(2) + ',' + at.z.toFixed(2) : '');
  if (CRESTED.has(key)) return CRESTED.get(key);
  const c = g.clone(), P = c.attributes.position, I = c.index, boxes = (E?.colliders || []).filter((q) => !q.noStand).map((q) => ({ ...q, top: q.y + q.h }));
  const cs = at ? Math.cos(at.ry) : 1, sn = at ? Math.sin(at.ry) : 0;
  const ground = (x, z) => (at ? at.H(at.x + cs * x + sn * z, at.z - sn * x + cs * z) : -Infinity);
  // its parts: the body (crest and flanks, the biggest welded part) and the loose rocks round it
  const rep = new Int32Array(P.count), seen = new Map();
  for (let i = 0; i < P.count; i++) { const k = P.getX(i).toFixed(3) + ',' + P.getY(i).toFixed(3) + ',' + P.getZ(i).toFixed(3); if (!seen.has(k)) seen.set(k, i); rep[i] = seen.get(k); }
  const par = Int32Array.from({ length: P.count }, (_, i) => i), root = (q) => { while (par[q] !== q) q = par[q] = par[par[q]]; return q; };
  const n = I ? I.count : P.count;
  for (let t = 0; t < n; t += 3) { const v = [0, 1, 2].map((j) => root(rep[I ? I.getX(t + j) : t + j])); par[v[0]] = v[1]; par[root(v[1])] = root(v[2]); }
  const part = new Int32Array(P.count), size = new Map();
  for (let i = 0; i < P.count; i++) { part[i] = root(rep[i]); size.set(part[i], (size.get(part[i]) || 0) + 1); }
  const body = [...size.entries()].sort((p, q) => q[1] - p[1])[0][0];
  // the body: on the slabs (5 cm in, where physics stands him) under their top; off them no higher than the bed (2.35),
  // and under the beach and the shallows he wades (to 0.75 m, actors.js WADE_FLOOR) where its flanks meet them
  // a rock: sunk whole (its shape kept) until it is under the beach, the shallows or the bed it stands in
  const drop = new Map();
  for (let i = 0; i < P.count; i++) {
    const x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    let cap = Infinity;
    for (const q of boxes) if (inBox(q, x, z, -0.05)) cap = Math.min(cap, q.top - 0.03);
    if (cap === Infinity) { cap = 2.32; const gy = ground(x, z); if (gy > -0.75) cap = Math.min(cap, gy - 0.03); }
    if (part[i] === body) { if (y > cap) P.setY(i, cap); }
    else if (y > cap) drop.set(part[i], Math.max(drop.get(part[i]) || 0, y - cap));
  }
  for (let i = 0; i < P.count; i++) if (drop.has(part[i])) P.setY(i, P.getY(i) - drop.get(part[i]));
  P.needsUpdate = true;
  c.computeVertexNormals?.(); c.computeBoundingSphere(); c.computeBoundingBox?.();
  CRESTED.set(key, c);
  return c;
}
// the slabs of a breakwater piece, in its own frame: [x, z, w, d, ry, top] for each collider he stands on. The slabs of
// one breakwater overlap a little at the corner and at the end's pad: each a few millimetres over the one before it, so
// no two coplanar faces flicker (k: the slab's place in the whole breakwater). Its free edges 5 cm in from the
// collider's, where physics.js _ground stands him (a box shrunk by 5 cm): across every slab, and along the corner's and
// the pad's; a run's ends and the end's foot meet the next slab and keep their length
let SLAB_K = 0;
export function hfSlabs(name, E) {
  if (!HF || !CREST.has(name)) return [];
  const B = (E?.colliders || []).filter((b) => !b.noStand), hi = Math.max(...B.map((b) => b.y + b.h));
  return B.map((b) => { const free = name === 'bwCorner' || (name === 'bwEnd' && b.y + b.h === hi);
    return [b.x, b.z, b.w - (free ? 0.1 : 0), b.d - 0.1, b.ry || 0, b.y + b.h + 0.004 + 0.006 * (SLAB_K++ % 3)]; });
}
// the harbour pallet's load stands 0.18–0.36 m under its collider's top (the kit's one box); on the paved rim he could
// climb it and float over the sacks: under HARBOURFLAT nobody stands on it, he walks round it
export const hfNoStand = (name) => HF && name === 'harbourPallet';
