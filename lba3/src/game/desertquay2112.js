// FERRYQUAY-2112 (docs/lba-maturity/DESERTOWN-2112.md "1"). The owner, 21.12, at the FERRY board: the arm's pier on the
// right "excellent", the quay round the moored boat on the left "different". The first answer (69dbc534e) laid the
// arm's paving over the north quay as slabs on the grey ground: he saw layers on layers ("not baked; make it exact as
// in the second game, not one on top of the other"). Now the basin is one built quay as the original's (LBA2's
// harbour: a rectangular basin, its channel south to the sea, a ring of one paving round it):
//   - the ring: the north quay from the arm's head to the east side, the east side, the south side, each one level
//     floor at the arm's top (2.3 m) in the arm's dressed stone, the arm's light coping along every edge over the water;
//   - its faces into the water straight and plain stone, down under the sea (as the arm's); the ground inside them is
//     water (fqGround: no soft bank, no grey slope under the brink);
//   - where the ground outside is lower: the north side a quay wall down to the plaza (the plaza's stair now comes
//     down from it, desertold.js), its coping along the top; the crane's yard (1.3) a wall too where the white blocks
//     stand, and east of them one straight ramp up in the same stone; the east side meets the bank down to the sand, the south side the town's step, flush;
//   - the old layers go: the grey ring the ground was paved with round the basin (desertold.js pavedAt), the bank and
//     the revetment under the brink and the ramp along the bank's foot (desertflat.js) are not made under this switch;
//     the ground under the ring is held at its top, never over it.
// The basin's lines (the original's in brackets): north face z −66.5 (−67.5), east x −51.6 (−51.9), south z −51.4
// (−51.9), the channel's east side x −66.6 (−65.6); the ring's outer edges north −69.3 (−70.25), east −47.7 (−47.5).
// The ferry's berth, the FERRY stop, its board, the crane and the boats keep their places. UVs in world metres: the
// ring and the arm meet without a seam. Its floor in a copy of the arm's material drawn over the ground's plane it
// lies in (polygonOffset): one draw added. ?ferryquay2112=old: none of it, the ground as before.
//   ferryQuay2112({ B, col, solids, stone, coping })   desertd5.js buildD5, after the arm
//   FQB                                                 the switch (with D5 and HARBOURFLAT's levels)
//   FQ_LINES                                            the lines above, for desertflat.js, desertold.js and the test
//   FQ2112                                              the floors he stands on: [{ id, x0, x1, z0, z1, top }]
//   fqGround(x, z, h)                                   desertflat.js hfGround, last: the water inside, the ring's ground
//   fqTopAt(x, z)                                       the ring's top at (x, z), or null (desertold.js: the parapet on it)
import * as THREE from 'three';
import { FERRYQUAY2112 } from './desertown2112.js';
import { D5, ARM, ARM_RY } from './desert1812/harbour.js';
import { TILE } from './kit.js';
import { QUAY2312, paveTile, courseQuad } from './quay2312.js';   // (TEXROUND-2312: long edge stones, larger paving)
import { DSM2112 } from './desertseam2112.js';
import { AoSet, HARBOUR, standing, footLines } from './aobake.js';   // (DESERTAO-2212: the baked shade; ?harbourao2212=old none)

const HFON = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('harbourflat') !== 'old' && q.get('desert1812') !== 'old'; } catch { return true; } })();
export const FQB = FERRYQUAY2112 && D5 && HFON;
const SEA = -0.2, TOP = ARM.top, COP = TOP + (DSM2112.coping ? 0 : 0.01), CW = 0.62, ACOP = TOP + 0.01, FOOT = SEA - 1.6;
const armFace = (z) => ARM.x(z) + ARM.w / 2;
export const FQ_LINES = {
  zN: -66.5, xE: -51.6, zS: -51.4, xC: -66.6,          // (the water's faces)
  zO: -69.3, xO: -47.7, zSO: -47.6, xW: -82.4,          // (the ring's outer edges; the head's west end, the arm's west face)
  xT: -64.5, zE: -17.5,                                 // (the channel's east quay: to the town's west edge (Kesh's paving), south to the beach)
  armEnd: ARM.z0, xYard: -67.6,                         // (the arm's north end; the yard's east edge: the north wall from here east)
  ramp: { x0: -73.22, z0: -71.3, z1: -69.3, lo: 1.3, hi: TOP },   // (the yard's rise, one straight ramp up to the ring, from the
                                                        //  white blocks' east face (desertold.js, bodies 46; 0.2 m short of it until 2112i))
  top: TOP, cop: COP, foot: FOOT,
};
// the ring's floor behind the white blocks (desertold.js, bodies 46), up to their backs (z0 just inside them)
export const FQ_BACK = [{ x0: -79.65, x1: -76.45, z0: -70.8 }, { x0: -76.45, x1: FQ_LINES.ramp.x0, z0: -70.5 }];
const L = FQ_LINES, AF = armFace(L.zN);
export const FQ_UNDER = TOP - 0.3;   // (the ground's highest under the ring's floors)
export const FQ2112 = FQB ? [
  { id: 'head', x0: L.xW, x1: L.xO, z0: L.zO, z1: L.armEnd, top: TOP },
  { id: 'north', x0: AF, x1: L.xO, z0: L.armEnd, z1: L.zN, top: TOP },
  { id: 'east', x0: L.xE, x1: L.xO, z0: L.zN, z1: L.zS, top: TOP },
  { id: 'south', x0: L.xC, x1: L.xO, z0: L.zS, z1: L.zSO, top: TOP },
  { id: 'channel', x0: L.xC, x1: L.xT, z0: L.zSO, z1: L.zE, top: TOP },   // (the original's wall down the channel's east side)
] : [];
const inR = (r, x, z) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1;
export const fqTopAt = (x, z) => (FQ2112.some((r) => inR(r, x, z)) ? TOP : null);
const rampY = (z) => L.ramp.lo + (L.ramp.hi - L.ramp.lo) * Math.max(0, Math.min(1, (z - L.ramp.z0) / (L.ramp.z1 - L.ramp.z0)));
const inWater = (x, z) => x > armFace(z) && ((x < L.xE && z > L.zN && z < L.zS) || (x < L.xC && z >= L.zS && z < L.zSO + 0.6) || (x > L.xC - 3.6 && x < L.xC && z >= L.zSO && z < L.zE));   // (the channel by its east quay: the old sand bank's 3.5 m under the water)
const belowWall = (x, z) => z < L.zO && z > L.zO - 1.2 && x > L.xW && x < L.xO;   // (the plaza, the yard or the yard's ramp at the north wall's foot)
// the yard's east edge down to the plaza (FERRYQUAY-2112h): one built ramp in the quay's stone up to the ring's wall, on
//  whole metres as the ground's grid is. The slab paving bent over the ground's own cells there, a mound at the wall
export const FQ_EDGE = { x0: -68, x1: -66, z0: -77, z1: FQ_LINES.zO, hi: 1.3, lo: 0.3 };
export const edgeY = (x) => FQ_EDGE.hi - (FQ_EDGE.hi - FQ_EDGE.lo) * Math.max(0, Math.min(1, (x - FQ_EDGE.x0) / (FQ_EDGE.x1 - FQ_EDGE.x0)));
// the ground under the yard's two built ramps (out of sight; the harbour's test skips it, as under the ring's floors)
export const fqRampAt = (x, z) => (x > FQ_EDGE.x0 && x < FQ_EDGE.x1 && z >= FQ_EDGE.z0 && z < FQ_EDGE.z1);
export function fqGround(x, z, h) {
  if (!FQB) return h;
  if (x > FQ_EDGE.x0 + 0.5 && x < FQ_EDGE.x1 - 0.5 && z >= FQ_EDGE.z0 && z < FQ_EDGE.z1 + 1) return Math.min(h, edgeY(x) - 0.1);   // (its middle row of nodes, 0.1 m under it)
  // (the arm's east face over the berth's water: the ground's last node under the arm within a cell of the face is held
  //  under the water too; its triangle rose out of the water in front of the face, a sliver drawn twice (DESERTWALK))
  if (z > -65.6 && z < ARM.z1) { const u = (x - ARM.x(z)) * Math.cos(ARM_RY); if (u > ARM.w / 2 - 1.05 && u <= ARM.w / 2 + 0.05) return Math.min(h, FOOT + 0.1); }
  if (x < L.xW - 1 || x > L.xO + 1 || z < L.ramp.z0 - 1 || z > L.zE + 1) return h;
  if (inWater(x, z)) return Math.min(h, FOOT + 0.1);
  if (fqTopAt(x, z) != null) {
    // (the ground is a 1 m grid: a node under the ring within a cell of a face would lift the ground's last triangle
    //  over the water, or over the plaza at the north wall's foot, in front of the face; such nodes are held at the low
    //  side's level, under the ring's floor and colliders, out of sight)
    const near = (f) => f(x, z - 1.05) || f(x, z + 1.05) || f(x - 1.05, z) || f(x + 1.05, z);
    if (near(inWater)) return Math.min(h, FOOT + 0.1);
    if (x - 1.05 < L.xW) return Math.min(h, L.ramp.lo);   // (FERRYQUAY-2112f: by the head's west face, the level sand's 1.3: no lip up the face)
    if (near(belowWall)) return Math.min(h, x < L.xYard ? L.ramp.lo : L.ramp.lo - Math.max(0, Math.min(1, (x - L.xYard) / 1.6)));   // (the yard's 1.3; the yard's edge down to the plaza's 0.3)
    return Math.min(h, FQ_UNDER);   // (DESERTPLAY: the ground clearly under the floor, never level with it: one plane drawn twice flickered, polygon offset or not)
  }
  if (x > L.ramp.x0 && x < L.xYard && z > L.ramp.z0 && z <= L.zO) return Math.min(h, L.ramp.lo);   // (FERRYQUAY-2112h: level with the yard under the built ramp: at the ramp's own height it was drawn twice, and its last cell rose beside the ramp as a mound of paving; he walks on the ramp's treads)
  return h;
}

// quads with UVs in world metres (tops: x, z; sides: along, y), one repeat each `tile` m
function geo(quads) {
  const P = [], N = [], U = [];
  for (const { v, n, tile, one } of quads) {
    const uv = one ? courseQuad(v, one) : (p) => (Math.abs(n[1]) > 0.5 ? [p[0] / tile, -p[2] / tile] : Math.abs(n[0]) > 0.5 ? [-n[0] * p[2] / tile, p[1] / tile] : [n[2] * p[0] / tile, p[1] / tile]);
    for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...v[i]); N.push(...n); U.push(...uv(v[i])); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}
const edge = (q) => (QUAY2312 ? { ...q, one: CW } : { ...q, tile: 1.2 });   // (a coping: one course across it)
// a top over [x0, x1] × [z0, z1]: level at y0, or sloped from y0 at z0 to y1 at z1
const top = (x0, x1, z0, z1, y0, y1 = y0, tile = paveTile()) => {
  const n = new THREE.Vector3(0, z1 - z0, -(y1 - y0)).normalize();
  return { v: [[x0, y0, z0], [x0, y1, z1], [x1, y1, z1], [x1, y0, z0]], n: [n.x, n.y, n.z], tile };
};
// a face along x at z (dir +1 facing +z, −1 facing −z) from y0 to y1; along z at x (+1 facing +x) from y0 to yA at z0, yB at z1
const faceZ = (z, x0, x1, y0, y1, dir, tile = TILE.stone) => dir > 0
  ? { v: [[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], n: [0, 0, 1], tile }
  : { v: [[x1, y0, z], [x0, y0, z], [x0, y1, z], [x1, y1, z]], n: [0, 0, -1], tile };
const faceX = (x, z0, z1, y0, yA, dir, yB = yA, tile = TILE.stone) => dir > 0
  ? { v: [[x, y0, z1], [x, y0, z0], [x, yA, z0], [x, yB, z1]], n: [1, 0, 0], tile }
  : { v: [[x, y0, z0], [x, y0, z1], [x, yB, z1], [x, yA, z0]], n: [-1, 0, 0], tile };

let floorMat = null;
export function ferryQuay2112({ B, col, solids, stone, coping, H, W, physics, arm }) {   // (arm: the west arm's stone body, [geometry, x, y, z, ry], laid here)
  const A = HARBOUR && FQB ? new AoSet(B, 'harbour') : null;
  if (!A) B.add(arm[0], stone, arm[1], arm[2], arm[3], 0, arm[4], 0);
  if (!FQB) return;
  if (!floorMat) { floorMat = coping.clone(); floorMat.polygonOffset = true; floorMat.polygonOffsetFactor = -1; floorMat.polygonOffsetUnits = -2; }
  const { zN, xE, zS, xC, zO, xO, zSO, xW, armEnd, xYard, ramp, xT, zE } = L;
  const floor = [], cop = [], wall = [];
  // the copings (0.62 m; each corner in one of them): along the water, and over the north wall. DESERTSEAM-2112: flush
  //  with the floor (1 cm over it before: the lip broke into a jagged line at a distance); over the arm's end the one
  //  quad rises 1 cm to its south edge, over the arm's own copings (ACOP)
  cop.push(top(AF, xE, zN - CW, zN, COP), top(xE, xE + CW, zN - CW, zS + CW, COP), top(xC + CW, xE, zS, zS + CW, COP), top(xC, xC + CW, zS, zSO, COP), top(xYard, xO, zO, zO + CW, COP));
  (DSM2112.coping ? floor : cop).push(top(xW, FQ_BACK[0].x0, zO, zO + CW, COP));   // (DESERTSEAM-2112: behind the FERRY board the floor runs on to the edge, one laid stone as over the arm's end: a 2.7 m strip of narrower stones there read as a ragged line)
  wall.push(faceZ(zN - CW, AF, xE, TOP, COP, -1), faceZ(zO + CW, xYard, xO, TOP, COP, 1), faceX(xE + CW, zN - CW, zS + CW, TOP, COP, 1), faceX(xC + CW, zS + CW, zSO, TOP, COP, 1), faceZ(zS + CW, xC + CW, xE, TOP, COP, 1), faceZ(zO + CW, xW, FQ_BACK[0].x0, TOP, COP, 1), faceX(FQ_BACK[0].x0, zO, zO + CW, TOP, COP, 1));   // (their 1 cm inner lips)
  // the arm's end (FERRYQUAY-2112g, DESERTPLAY): its two copings and its paving, laid along its 3.7° turn, met the ring's
  //  square-laid floor in bands out of line. The ring's floor runs on over the arm's end to the water's coping line
  //  (zN), and that coping runs on across the arm to its west face: one laid quay; the arm's own top starts under
  //  the coping (desertd5.js). Their west edges follow the arm's face, its stone face up to them
  { const aw = (z) => ARM.x(z) - ARM.w / 2 / Math.cos(ARM_RY), a0 = aw(armEnd), a1 = aw(zN - CW), a2 = aw(zN), up = { n: [0, 1, 0], tile: paveTile() };
    floor.push({ ...up, v: [[a0, TOP, armEnd], [a1, TOP, zN - CW], [AF, TOP, zN - CW], [AF, TOP, armEnd]] });
    cop.push({ ...up, v: [[a1, COP, zN - CW], [a2, ACOP, zN], [AF, ACOP, zN], [AF, COP, zN - CW]] });
    wall.push({ n: [-1, 0, 0], tile: TILE.stone, v: [[a0, TOP - 0.3, armEnd], [a2, TOP - 0.3, zN], [a2, ACOP, zN], [a0, COP, armEnd]] }); }
  // the floors between them, and the yard's rise
  floor.push(top(xW, AF, zO + CW, armEnd, TOP), top(AF, ramp.x0, zO + CW, zN - CW, TOP), top(ramp.x0, xYard, zO, zN - CW, TOP), top(xYard, xO, zO + CW, zN - CW, TOP), top(xE + CW, xO, zN - CW, zS + CW, TOP), top(xC + CW, xO, zS + CW, zSO, TOP));
  floor.push(top(ramp.x0, xYard, ramp.z0, ramp.z1, ramp.lo, ramp.hi));
  { const E = FQ_EDGE, k = Math.hypot(E.x1 - E.x0, E.hi - E.lo), n = [(E.hi - E.lo) / k, (E.x1 - E.x0) / k, 0];
    floor.push({ n, tile: TILE.stone, v: [[E.x0, E.hi, E.z0], [E.x0, E.hi, E.z1], [E.x1, E.lo, E.z1], [E.x1, E.lo, E.z0]] });
    wall.push({ n: [0, 0, -1], tile: TILE.stone, v: [[E.x1, 0, E.z0], [E.x0, 0, E.z0], [E.x0, E.hi, E.z0], [E.x1, E.lo, E.z0]] }); }
  // the faces: into the water (under the sea as the arm's), the north wall down to the plaza, the outer sides, the ramp's
  wall.push(faceZ(zN, AF, xE, FOOT, COP, 1), faceX(xE, zN, zS, FOOT, COP, -1), faceZ(zS, xC, xE, FOOT, COP, -1), faceX(xC, zS, zSO, FOOT, COP, -1));
  wall.push(faceZ(zO, xYard, xO, 0.0, COP, -1), faceX(xO, zO, zSO, 0.0, TOP, 1), faceZ(zSO, xT, xO, FOOT, TOP, 1), faceX(xW, zO, armEnd, 1.0, TOP, -1), faceZ(zO, xW, FQ_BACK[0].x0, 1.0, COP, -1));
  wall.push(faceX(ramp.x0, ramp.z0, ramp.z1, 1.0, ramp.lo, -1, ramp.hi), faceX(xYard, ramp.z0, ramp.z1, 0.0, ramp.lo, 1, ramp.hi));
  // behind the white blocks (FERRYQUAY-2112i): a slot 1.1 to 1.4 m wide was left between their backs and the ring's wall,
  //  1 m deep, blind at the ramp: a dark pit by the ramp. The ring's floor runs on to the blocks' backs over it
  { const [W, E] = FQ_BACK, zr = rampY(E.z0);
    for (const q of FQ_BACK) floor.push(top(q.x0, q.x1, q.z0, zO + CW, TOP));
    wall.push(faceX(W.x0, W.z0, zO, 1.0, TOP, -1), faceZ(W.z0, W.x0, W.x1, 1.0, TOP, -1), faceX(W.x1, W.z0, E.z0, 1.0, TOP, 1), faceZ(E.z0, E.x0, E.x1, 1.0, TOP, -1));
    wall.push({ n: [1, 0, 0], tile: TILE.stone, v: [[E.x1, TOP, zO], [E.x1, zr, E.z0], [E.x1, TOP, E.z0], [E.x1, TOP, zO]] });   // (over the ramp's side)
    for (const q of FQ_BACK) { const c = { type: 'box', x: (q.x0 + q.x1) / 2, z: (q.z0 + zO) / 2, hw: (q.x1 - q.x0) / 2, hd: (zO - q.z0) / 2, rot: 0, top: TOP, seeThrough: true }; col(c); solids.push({ ...c, piece: 'ferryquay', tread: true }); } }
  // the channel's east quay, on from the ring's south side to the beach: its coping along the water, its face into it,
  //  its side down to the town's paving (0.45 m, a step), its end down to the beach
  cop.push(top(xC, xC + CW, zSO, zE, COP)); floor.push(top(xC + CW, xT, zSO, zE, TOP));
  wall.push(faceX(xC, zSO, zE, FOOT, COP, -1), faceX(xT, zSO, zE, 1.0, TOP, 1), faceZ(zE, xC, xC + CW, FOOT, COP, 1), faceZ(zE, xC + CW, xT, FOOT, TOP, 1));
  // (the FERRY board stands on the level sand west of the head (FERRYQUAY-2112f); its stone plinth (DESERTWALK) went with
  //  the sand ramp it stood on)
  if (A) shadedQuay(A, { floor, cop, wall, arm, stone, coping, H, W, physics });
  else { B.add(geo(floor), floorMat); B.add(geo(cop.map(edge)), coping); B.add(geo(wall), stone); }
  for (const Q of FQ2112) {
    const q = { type: 'box', x: (Q.x0 + Q.x1) / 2, z: (Q.z0 + Q.z1) / 2, hw: (Q.x1 - Q.x0) / 2, hd: (Q.z1 - Q.z0) / 2, rot: 0, top: Q.top, seeThrough: true };
    col(q); solids.push({ ...q, piece: 'ferryquay', tread: true });
  }
  // the yard's two ramps to walk on (FERRYQUAY-2112h; the ground is under them): treads 0.1 m deep, each at the drawn
  //  ramp's height at its middle (within 3 cm of it), each 0.22 m wide: physics stands him 5 cm inside a solid's edge
  for (let x = FQ_EDGE.x0 + 0.05; x < FQ_EDGE.x1; x += 0.1) {
    const q = { type: 'box', x, z: (FQ_EDGE.z0 + FQ_EDGE.z1) / 2, hw: 0.11, hd: (FQ_EDGE.z1 - FQ_EDGE.z0) / 2, rot: 0, top: edgeY(x), seeThrough: true };
    col(q); solids.push({ ...q, piece: 'ferryquay', tread: true });
  }
  for (let z = ramp.z0 + 0.05; z < ramp.z1; z += 0.1) {
    const q = { type: 'box', x: (ramp.x0 + xYard) / 2, z, hw: (xYard - ramp.x0) / 2, hd: 0.11, rot: 0, top: rampY(z), seeThrough: true };
    col(q); solids.push({ ...q, piece: 'ferryquay', tread: true });
  }
}

// DESERTAO-2212: the same quads, shaded: the walls at their foot on the plaza, the yard, the town and the lawn, in the
// basin's inner corners, the two ramps where a wall stands beside them. No shade where a wall goes into the water: the
// sea is no floor to the bake, so no dark band runs along the waterline. The floors and the copings only round what stands on them
function shadedQuay(A, { floor, cop, wall, arm, stone, coping, H, W, physics }) {
  const { zN, xE, zS, xC, zO, xO, zSO, xT, ramp, xYard } = L, P = (q) => q.v.reduce((s, v) => s.map((a, i) => a + v[i] / 4), [0, 0, 0]);
  const wet = (q) => { const [x, , z] = P(q), n = q.n; return q.v.some((v) => v[1] < SEA) && inWater(x + n[0] * 0.3, z + n[2] * 0.3); }, slope = (q) => q.n[1] < 0.999;
  const F = FQ2112.filter((f) => f.id !== 'channel'), y = () => TOP, B = standing(physics, W, F, y).filter((b) => b.y1 > TOP + 0.15), cuts = footLines(F, B, y); B.forEach((b) => A.block(b));   // (the parapet on the brink, a bench)
  A.ground(H, -88, -40, -78, -14);
  A.add(geo(floor.filter((q) => !slope(q))), floorMat, 0, 0, 0, 0, 0, 0, { key: 'floors', shade: true, cuts });
  A.add(geo(floor.filter(slope)), floorMat, 0, 0, 0, 0, 0, 0, { key: 'ramps', shade: true, cuts: { x: [ramp.x0 + 0.5, FQ_EDGE.x0 + 0.5], z: [zO - 0.5] } });
  A.add(geo(cop.map(edge)), coping, 0, 0, 0, 0, 0, 0, { key: 'copings', shade: true, cuts });
  A.add(geo(wall.filter(wet)), stone, 0, 0, 0, 0, 0, 0, { key: 'faces to the water', shade: true, cuts: { x: [AF + 0.6, xE - 0.6, xC + 0.6], z: [zN + 0.6, zS - 0.6] } });
  A.add(geo(wall.filter((q) => !wet(q))), stone, 0, 0, 0, 0, 0, 0, { key: 'faces to the land', shade: true, cuts: { x: [ramp.x0 - 0.5, FQ_EDGE.x0, FQ_EDGE.x1, FQ_EDGE.x1 + 0.6, xO - 0.6, xT + 0.6], y: [0.3, 0.45, 0.8, 1.3, 1.45, 1.85, 2.0], z: [ramp.z0 + 0.5, zO - 0.5, zSO + 0.5] } });
  A.add(arm[0], stone, arm[1], arm[2], arm[3], 0, arm[4], 0, { key: 'arm', shade: true, cuts: { y: [1.3, 1.45, 1.8], z: [zO + 0.5, zN, zN + 0.6] } });
  shade = A.done();
}
export let shade = null;   // (what the bake said, for the tests)

// DESERTPLAY: the crane's cab had a flat black block on its back. It is the kit's counterweight (a 0.25 m slab on the
// cab's back wall, 1.6 to 3.0 m up, 1.4 m wide), painted 0.01 to 0.03: under the sun it read as a hole, with no edge or
// shading. Its door (0.8 x 1.5 m, on the west side) and its front window were the same black. The counterweight stays
// (the jib needs its weight) in the cab's teal, a shade darker; the door darker still; the front window the side
// windows' dark glass. Each face keeps its own shading. One copy, cached.
const craneCopy = new WeakMap();
export function fqKitGeometry(name, kind, g) {
  if (!FQB || name !== 'cargoCrane' || kind !== 'metal') return g;
  if (craneCopy.has(g)) return craneCopy.get(g);
  const c = g.index ? g.toNonIndexed() : g.clone(), P = c.attributes.position, C = c.attributes.color;
  const slab = (i) => P.getX(i) > -1.76 && P.getX(i) < -1.49 && P.getY(i) > 1.59 && P.getY(i) < 3.01 && Math.abs(P.getZ(i)) < 0.71;
  const door = (i) => Math.abs(P.getZ(i) - 0.86) < 0.005 && Math.abs(P.getX(i)) < 0.41 && P.getY(i) > 1.49 && P.getY(i) < 3.01;
  const pane = (i) => Math.abs(P.getX(i) - 0.91) < 0.005 && Math.abs(P.getZ(i)) < 0.51 && P.getY(i) > 2.39 && P.getY(i) < 3.11;
  const black = (i) => C.getX(i) < 0.05 && Math.abs(C.getX(i) - C.getZ(i)) < 0.02;   // (their own greys; not the cab's teal wall behind them)
  for (let t = 0; t < P.count; t += 3) {
    const v = [t, t + 1, t + 2]; if (!v.every(black)) continue;
    const f = C.getX(t) / 0.034;   // (the face's own shade: the slab's outer face 1)
    if (v.every(slab)) for (const i of v) C.setXYZ(i, 0.051 * f, 0.174 * f, 0.2 * f);
    else if (v.every(door)) for (const i of v) C.setXYZ(i, 0.03, 0.1, 0.118);
    else if (v.every(pane)) for (const i of v) C.setXYZ(i, 0.019, 0.054, 0.061);   // (its front window: the side windows' dark glass)
  }
  C.needsUpdate = true; craneCopy.set(g, c);
  return c;
}
