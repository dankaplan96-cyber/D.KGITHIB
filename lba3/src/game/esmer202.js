// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): Bald Mountain, the Esmers' old base under the flat-topped
// mesa south-west of the Hacienda, twelve years after LBA2. A BLOCKOUT for the user's approval: behind the URL switch
// ?esmer202=1, OFF by default; without it the island is exactly as before. Read once, at load.
//
//   The mesa    ORDER-88 (tools/testlab/ref-esmerbase.json): the original's flat-topped mesa at (39, −12) in its frame,
//               top ~18 × 18 m with its rim at 10.5–10.8 m, a 6 × 6 m X-marked lid in the middle ~1 m lower, foot ~24 m;
//               70 m from the Hacienda. Turned into our frame (desert.js DESERT_FIT) it is the round hill at (−12.6, −79.9),
//               already our island's ground, unused until now.
//   The climb   A sand path from Ilka's survey camp to the foot (held dry only), then a path cut into the flank, about
//               150° of a turn, to the top's corner; halfway, a landing with the base's round door.
//   The top     Held level; the X lid sunk 1 m in its middle (a ramp down into it), one quarter of it broken open over
//               the launch shaft, a ladder down: the second way in. BU-70's family lives on the top's east half (bu70.js
//               reads EB.family).
//   The base    Two rooms, one lazy group (regions.js): the upper floor 'esmerbase' (the guard room, the dormitory, the
//               lift and the service stair) and the hangar 'esmerhangar' (the grounded shuttle under the shaft, crates,
//               the lift, the stair, the ladder up the shaft). The lift has a call button at both ends; the stair always
//               works. Every way in has a way out.
//   Sealed      An iron door inside the Hacienda's walled yard (ORDER-88's first way in, from the Hacienda): shut, drawn
//               only, unexplained.
// Our own geometry. Every position is a constant in EB below.
import * as THREE from 'three';
import { tm, pm, bbox, cyl, lathe, rod } from './kit.js';
import { smoothstep } from '../engine/math.js';
import { RoomBuilder, glowSprite } from './interiors.js';
import { MAT, rbox, plane, cyl as pcyl, sphere, torus, canvasTex } from './props.js';

export const E202 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('esmer202') === '1'; } catch { return false; } })();   // (off by default: the user approves first)

// ------------------------------------------------------------------ the constants (desert.js's local frame: x east, z south)
export const EB = {
  mound: { x: -12.6, z: -79.9 },                     // the mesa's top centre: ORDER-88's (39, −12), turned by DESERT_FIT
  top: { y: 10.5, half: 7.5 },                       // the top held level (the original's rim: 10.5–10.8 m)
  lid: { half: 3.0, y: 9.5, rampW: 1.2, rampL: 2.2 }, // the X lid, 1 m lower, a ramp down to it on its south side
  hatch: { dx: 1.5, dz: -1.5, r: 0.8 },              // the lid's broken quarter (north-east): the way down the shaft
  hatchOut: { dx: -1.4, dz: 1.4, a: 2.356 },         // where the shaft's ladder puts him: the lid's south-west quarter
  // BU-70's family on the top's east half (offsets from the mesa's centre): the drying mats round `pad`, the beacon's mast,
  // the washing line's post, the lean-to's back wall
  family: { pad: [4.6, 3.0], mast: [5.6, -4.6], post: [0.6, -6.4], leanto: [-5.2, 3.2] },
  // the sand path from the camp's north edge to the foot: held dry only (the ground's own heights)
  lead: [[-9.5, -55], [-7.0, -59.5], [-5.5, -63.5], [-6.4, -66.5]],
  // the climb: a turn round the mesa's centre, angle a (x = cx + r sin a, z = cz + r cos a: 0 is +z), radius r
  spiral: { a0: 0.30, a1: -2.35, r0: 12.5, r1: 8.0, n: 32 },
  climb: [[0, 2.4], [0.55, 7.0], [0.69, 7.0], [1, 10.5]],   // [u along the climb, y]: the landing between 0.55 and 0.69
  halfW: 1.3, blend: 2.2,                            // the path's half width; how far its ground blends into the flank
  doorU: 0.62,                                       // the base's round door: on the landing, its inner side
  sealed: { x: 43.65, z: -118.6 },                   // the iron door in the Hacienda's yard (desert73.js HACIENDA.yard)
  baseAt: { x: 13100, z: 0 }, hangarAt: { x: 13200, z: 0 },   // the two floors' rooms, far away (as every interior)
};
// the rooms' spots, in each room's own frame (shared by the builders and story/esmer202.js's ways between them)
export const EBR = {
  base: { W: 18, D: 12, H: 4.0, door: -5.5, lift: { x: 6.8, z: -4.6 }, button: { x: 4.9, z: -3.3 }, stair: { x: 6.8, z: 3.4 }, fromStair: { x: 4.6, z: 2.6, a: -Math.PI / 2 } },
  hangar: { W: 26, D: 18, H: 7.0, lift: { x: -10.0, z: -7.0 }, button: { x: -7.9, z: -5.7 }, stair: { x: -11.6, z: 6.4 }, fromStair: { x: -9.4, z: 4.2, a: Math.PI / 2 }, shaft: { x: 4.0, r: 3.0 }, ladder: { x: 4.0 }, fromHatch: { x: 4.0, z: -6.2, a: 0 }, ship: { x: 4.0, z: 1.2 } },
};
export const TOP_Y = EB.top.y;
// the lift between the floors (state for this session: not saved; at the upper floor on load). `target`: the floor it is
// travelling to, `t`: the seconds left
export const LIFT = { at: 'upper', target: null, t: 0 };

// ------------------------------------------------------------------ the climb's polyline (computed once)
const climbY = (u) => { const C = EB.climb; for (let i = 1; i < C.length; i++) if (u <= C[i][0]) { const [u0, y0] = C[i - 1], [u1, y1] = C[i]; return y0 + (y1 - y0) * (u - u0) / (u1 - u0); } return C[C.length - 1][1]; };
const spiralAt = (u) => {
  const S = EB.spiral, a = S.a0 + (S.a1 - S.a0) * u, r = S.r0 + (S.r1 - S.r0) * u;
  return { x: EB.mound.x + r * Math.sin(a), z: EB.mound.z + r * Math.cos(a), a, r, y: climbY(u) };
};
// [x, z, y|null] points: the lead (y null: dry only), then the climb
const PTS = [...EB.lead.map(([x, z]) => [x, z, null]), ...Array.from({ length: EB.spiral.n + 1 }, (_, i) => { const p = spiralAt(i / EB.spiral.n); return [p.x, p.z, p.y]; })];
const BOX = (() => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of PTS) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } const m = EB.halfW + EB.blend + 1, t = EB.top.half + 4; return { x0: Math.min(x0, EB.mound.x - t) - m, x1: Math.max(x1, EB.mound.x + t) + m, z0: Math.min(z0, EB.mound.z - t) - m, z1: z1 + m }; })();
const _near = { d: 1e9, y: null };
// the nearest point of the path: its distance and the path's height there (null on the lead)
function pathNear(x, z) {
  let bd = 1e9, by = null;
  for (let i = 0; i < PTS.length - 1; i++) {
    const [ax, az, ay] = PTS[i], [bx, bz, byy] = PTS[i + 1], dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)), d = Math.hypot(x - ax - t * dx, z - az - t * dz);
    if (d < bd) { bd = d; by = ay != null && byy != null ? ay + (byy - ay) * t : ay == null && byy != null && t > 0.5 ? byy : null; }
  }
  _near.d = bd; _near.y = by; return _near;
}
const sqD = (x, z, h) => Math.max(Math.abs(x - EB.mound.x), Math.abs(z - EB.mound.z)) - h;   // (metres outside a square round the centre)
const inBox = (x, z) => x > BOX.x0 && x < BOX.x1 && z > BOX.z0 && z < BOX.z1;

// the base's round door: its face on the landing's inner side, facing out (ry: its front's heading, 0 = +z)
const DOOR = (() => {
  const p = spiralAt(EB.doorU), ox = Math.sin(p.a), oz = Math.cos(p.a), rf = p.r - EB.halfW - 0.2;
  const face = { x: EB.mound.x + rf * ox, z: EB.mound.z + rf * oz };
  return { face, ry: p.a, ox, oz, y: p.y, zone: { x: face.x + ox * 0.9, z: face.z + oz * 0.9, r: 0.9 }, out: { x: face.x + ox * 2.3, z: face.z + oz * 2.3, a: p.a } };
})();
export const EB_DOOR = DOOR;

// ------------------------------------------------------------------ the ground (desert.js heightFn, last; switch on only)
export function esmerGround(x, z, h) {
  if (!E202 || !inBox(x, z)) return h;
  const T = EB.top, L = EB.lid, dx = x - EB.mound.x, dz = z - EB.mound.z;
  // the top, level
  const td = sqD(x, z, T.half);
  if (td < 3) h += (T.y - h) * smoothstep(3, 0.3, td);
  // the X lid 1 m lower (a short wall round it), and the ramp down into it on its south side
  const ld = sqD(x, z, L.half);
  if (ld < 0.3) h = L.y + (h - L.y) * smoothstep(-0.02, 0.3, ld);
  if (Math.abs(dx) < L.rampW + 0.3 && dz > L.half - 0.3 && dz < L.half + L.rampL + 0.3) {
    const ry = L.y + Math.max(0, Math.min(1, (dz - L.half) / L.rampL)) * (T.y - L.y);
    h += (Math.min(h, ry) - h) * smoothstep(L.rampW + 0.3, L.rampW, Math.abs(dx));
  }
  // the path: the climb at its heights (cut into the flank, filled below it), the lead held dry
  const n = pathNear(x, z), w = EB.halfW;
  if (n.d < w + EB.blend) {
    if (n.y == null) { if (n.d < w + 0.6) h = Math.max(h, 0.6); }
    else h += (n.y - h) * smoothstep(w + EB.blend, w, n.d);
  }
  // the landing widened before the round door: level round the spot its way out puts him (the probe's first run found
  // him on the path's sloping outer edge there, 0.6 m low)
  const od = Math.hypot(x - DOOR.out.x, z - DOOR.out.z);
  if (od < 3.1) h += (DOOR.y - h) * smoothstep(3.1, 1.6, od);
  return h;
}
// no stone, shrub or cactus of the island's scatter on the path, the top or before the door (filtered after the draws)
export function esmerClear(x, z, r = 0) {
  if (!E202 || !inBox(x, z)) return false;
  return pathNear(x, z).d < EB.halfW + 1.2 + r || sqD(x, z, EB.top.half) < 1.5 + r || Math.hypot(x - DOOR.face.x, z - DOOR.face.z) < 3.5 + r;
}
// the path's look: 1 on its trodden middle, 0 off it (desert.js splatFn: the track's dirt; rockAt: no outcrops on it)
export function esmerTrack(x, z) {
  if (!E202 || !inBox(x, z)) return 0;
  return smoothstep(EB.halfW + 0.6, EB.halfW - 0.3, pathNear(x, z).d);
}

// ------------------------------------------------------------------ outdoors (desert.js calls it with the switch)
export function buildEsmerPlaces(C) {
  const { R, B, col, H, W } = C;
  const M = {
    concrete: tm('concrete', { color: '#d8d0c0' }), stone: tm('stone', { color: '#d6c9b2' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }),
    paint: pm('#b8604a', 0.9), teal: pm('#3f7e8a', 0.55), dark: pm('#2a1c14', 0.95), plank: tm('planks', { color: '#d8b080' }),
    darkWood: tm('wood', { color: '#6a4528' }), rope: pm('#c8b08a', 0.9),
  };
  const out = (R.e202 = { reads: [] });
  const cx = EB.mound.x, cz = EB.mound.z, T = EB.top, L = EB.lid, y = T.y;

  // ---------------------------------------------------------------- the top: the old concrete round the lid, four posts
  {
    const h = T.half, l = L.half, rw = L.rampW + 0.2, th = 0.3;
    const slab = (x0, x1, z0, z1) => B.add(bbox(x1 - x0, th, z1 - z0, 0.04, 2.6), M.concrete, cx + (x0 + x1) / 2, y - th / 2 + 0.02, cz + (z0 + z1) / 2);   // (its top 2 cm over the ground; BU-70's things on it: bu70.js PAD.y)
    slab(-h, h, -h, -l); slab(-h, -l, -l, l); slab(l, h, -l, l); slab(-h, -rw, l, h); slab(rw, h, l, h);
    // four Esmer landing posts at the corners, dark; the north-east one knocked over
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) {
      const px = cx + sx * (h - 0.6), pz = cz + sz * (h - 0.6);
      if (sx === 1 && sz === -1) {
        B.add(cyl(0.2, 0.26, 0.9, 10, 0), M.iron, px - 0.2, y + 0.24, pz + 0.1, 0, 0.6, Math.PI / 2);
        col({ type: 'box', x: px - 0.3, z: pz + 0.15, hw: 0.55, hd: 0.3, rot: 0.6, top: y + 0.5, noStand: true });
        continue;
      }
      B.add(cyl(0.2, 0.26, 0.9, 10, 0), M.iron, px, y + 0.45, pz);
      B.add(new THREE.SphereGeometry(0.24, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M.teal, px, y + 0.9, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.28, top: y + 1.1, noStand: true });
    }
    out.pad = W(cx, cz); out.padY = y;
  }

  // ---------------------------------------------------------------- the X lid, 1 m down: three plates, the fourth broken up
  {
    const l = L.half, ly = L.y, q = l / 2;
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, 1]]) {   // (the north-east quarter is the broken one)
      B.add(bbox(l - 0.06, 0.12, l - 0.06, 0.02, 1), M.iron, cx + sx * q, ly - 0.04, cz + sz * q);
      // its arm of the cross, corner to centre
      B.add(bbox(l * Math.SQRT2 - 0.3, 0.02, 0.6, 0.005, 1), M.paint, cx + sx * q, ly + 0.03, cz + sz * q, 0, sx * sz > 0 ? -Math.PI / 4 : Math.PI / 4, 0);
    }
    // the broken quarter: its plate torn up on its outer hinge, the dark shaft under it, the ladder's top rails
    const hx = cx + EB.hatch.dx, hz = cz + EB.hatch.dz;
    B.add(bbox(l - 0.1, 2.0, 0.1, 0.02, 1), M.iron, hx + 0.2, ly + 0.95, hz - q + 0.05, 0.25, 0, 0.12);
    B.add(bbox(l - 0.2, 0.02, l - 0.2, 0.005, 1), M.dark, hx, ly + 0.005, hz);
    for (const s of [-1, 1]) rod(B, [hx + s * 0.25, ly - 0.2, hz + 0.4], [hx + s * 0.25, ly + 0.55, hz + 0.4], 0.035, M.iron, 6);
    col({ type: 'box', x: hx + 0.2, z: hz - q + 0.05, hw: q, hd: 0.12, top: ly + 1.95, noStand: true });
    // the ramp's concrete, and the lid's rim walls (drawn: the ground holds him)
    B.add(bbox(L.rampW * 2, 0.08, Math.hypot(L.rampL, T.y - ly) + 0.1, 0.02, 1), M.concrete, cx, (ly + T.y) / 2 + 0.03, cz + l + L.rampL / 2, -Math.atan2(T.y - ly, L.rampL), 0, 0);
    out.hatch = { ...W(hx, hz), r: EB.hatch.r };
    out.hatchOut = { x: cx + EB.hatchOut.dx, z: cz + EB.hatchOut.dz, a: EB.hatchOut.a };
    out.reads.push({ id: 'e202_lid', ...W(cx - 1.2, cz + 1.0), r: 1.2 });
  }

  // ---------------------------------------------------------------- a fallen dish antenna on the west shoulder
  {
    const dx = cx - 7.6, dz = cz + 4.2, gy = H(dx, dz);
    B.add(lathe([[0.02, 0], [0.6, 0.06], [1.1, 0.22], [1.5, 0.48], [1.55, 0.5]], 18, 0), M.iron, dx, gy + 0.75, dz, 1.15, 2.4, 0);
    rod(B, [dx + 2.4, gy + 0.15, dz + 1.0], [dx + 0.2, gy + 0.5, dz + 0.1], 0.09, M.iron);
    col({ type: 'cyl', x: dx, z: dz, r: 1.3, top: gy + 1.6, noStand: true });
  }

  // ---------------------------------------------------------------- the climb: rope on posts along the outer edge
  {
    const n = 14;
    let prev = null;
    for (let i = 0; i <= n; i++) {
      const u = 0.03 + (0.94 * i) / n, p = spiralAt(u), rr = p.r + EB.halfW + 0.25;
      const px = cx + rr * Math.sin(p.a), pz = cz + rr * Math.cos(p.a), py = H(px, pz);
      B.add(cyl(0.06, 0.07, 1.05, 6, 0), M.darkWood, px, py + 0.5, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.09, top: py + 1.0, noStand: true, seeThrough: true });
      if (prev) rod(B, [prev[0], prev[1] + 0.9, prev[2]], [px, py + 0.9, pz], 0.018, M.rope, 4);
      prev = [px, py, pz];
    }
  }

  // ---------------------------------------------------------------- the base's round door in the cut face
  {
    const { face: F, ry } = DOOR, dy = DOOR.y, c = Math.cos(ry), s = Math.sin(ry);
    const Lw = (lx, lz) => [F.x + lx * c + lz * s, F.z - lx * s + lz * c];   // (the door's frame: +z is out of the hill)
    const at = (geo, mat, lx, ly, lz, rx = 0, rz = 0) => { const [wx, wz] = Lw(lx, lz); B.add(geo, mat, wx, dy + ly, wz, rx, ry, rz); };
    at(bbox(4.6, 3.45, 1.9, 0.1, 2), M.stone, 0, 1.72, -0.9);              // the surround, its back in the hill (under the top)
    at(new THREE.TorusGeometry(1.3, 0.2, 8, 20, Math.PI), M.teal, 0, 1.55, 0.12);   // the round arch
    for (const k of [-1, 1]) at(bbox(0.4, 1.6, 0.45, 0.04, 1), M.teal, k * 1.3, 0.8, 0.1);
    at(bbox(2.3, 2.75, 0.05, 0.01, 1), M.dark, 0, 1.38, 0.03);             // the dark way in
    at(cyl(1.25, 1.25, 0.22, 24, 0), M.iron, 1.55, 1.4, 0.32, Math.PI / 2, 0);   // the round door, slid half open
    at(bbox(3.0, 0.16, 0.2, 0.02, 1), M.teal, 0, 3.15, 0.15);               // a band over it (its letters worn away)
    const [bx, bz] = Lw(0, -0.9);
    col({ type: 'box', x: bx, z: bz, hw: 2.3, hd: 0.95, rot: ry, top: dy + 3.45, noStand: true });
    const [lx, lz] = Lw(1.55, 0.32);
    col({ type: 'box', x: lx, z: lz, hw: 0.75, hd: 0.16, rot: ry, top: dy + 2.6, noStand: true });
    out.door = { ...W(DOOR.zone.x, DOOR.zone.z), r: DOOR.zone.r };
    out.out = { x: DOOR.out.x, z: DOOR.out.z, a: DOOR.out.a };   // (where the way out puts him: on the landing, outside the door's zone)
    out.doorY = dy;
  }

  // ---------------------------------------------------------------- sealed: an iron door in the Hacienda's walled yard
  {
    const S = EB.sealed, gy = H(S.x, S.z);
    B.add(bbox(0.12, 2.1, 1.3, 0.02, 1), M.iron, S.x + 0.06, gy + 1.05, S.z);
    B.add(new THREE.TorusGeometry(0.28, 0.04, 6, 16), M.teal, S.x + 0.16, gy + 1.1, S.z, 0, Math.PI / 2, 0);
    B.add(bbox(0.16, 0.3, 1.5, 0.02, 1), M.stone, S.x + 0.08, gy + 2.2, S.z);
  }
  return out;
}

// ------------------------------------------------------------------ the base inside: two rooms, one lazy group
const stdMats = () => ({
  wall: MAT.plaster('#d8d2c8'), low: MAT.plaster('#c8c0b4'), dusty: MAT.stone('sand', 3), rough: MAT.rubble('grey'), dark: MAT.flat('#0a0a10'),
  teal: MAT.paint('#3f7e8a'), iron: MAT.iron(), gold: MAT.paint('#c8a050', 0.5), ivory: MAT.paint('#e4dccb', 0.7), cloth: MAT.flat('#8a8478', 0.95),
});
// the lift: a cage against the far wall, its car (here, or away: under the floor upstairs, up the shaft in the hangar), a
// sliding gate that shuts the cage while the car is away, a call button on a post beside it. LIFT holds where it is.
function liftCage(B, R, floor, at, button, mats, awayY) {
  const k = B.k, { iron, teal } = mats, cw = 2.4, cd = 2.4;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.12, 3.6, 0.12, 0.02), iron, at.x + sx * cw / 2, 1.8, at.z + sz * cd / 2);
  k.add(rbox(cw + 0.2, 0.14, cd + 0.2, 0.02), teal, at.x, 3.62, at.z);
  for (const sx of [-1, 1]) { k.add(rbox(0.05, 2.6, cd, 0.01), MAT.flat('#3a4048', 0.6), at.x + sx * cw / 2, 1.3, at.z); B.col(at.x + sx * cw / 2, at.z, 0.08, cd / 2, 3.6, { noStand: true, seeThrough: true }); }
  const car = new THREE.Group(); B.group.add(car); car.position.set(at.x, 0, at.z);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; car.add(m); };
  add(new THREE.BoxGeometry(cw - 0.2, 0.12, cd - 0.2), MAT.tread('#8d8a9c'), 0, 0.04, 0);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.0, cd - 0.3), iron, sx * (cw / 2 - 0.15), 0.6, 0);
  add(new THREE.BoxGeometry(cw - 0.3, 1.0, 0.06), iron, 0, 0.6, -cd / 2 + 0.15);
  add(new THREE.BoxGeometry(0.14, 0.2, 0.06), MAT.glow('#ffe0a0', '#c89020', 1.2), cw / 2 - 0.35, 1.15, -cd / 2 + 0.2);
  // the gate across the cage's open side (+z), slid aside while the car is here
  const gate = new THREE.Mesh(new THREE.BoxGeometry(cw, 2.6, 0.06), MAT.flat('#5a6068', 0.55)); gate.position.set(at.x, 1.3, at.z + cd / 2); gate.castShadow = true; B.group.add(gate);
  const gateCol = B.col(at.x, at.z + cd / 2, cw / 2, 0.1, 3.0, { noStand: true });
  // the call button on its post
  k.add(pcyl(0.05, 0.06, 1.2, 8), iron, button.x, 0.6, button.z);
  k.add(rbox(0.22, 0.3, 0.12, 0.02), teal, button.x, 1.25, button.z);
  const lamp = new THREE.Mesh(sphere(0.05, 8, 6), MAT.glow('#ffd890', '#e8a030', 1.6)); lamp.position.set(button.x, 1.3, button.z + 0.07); B.group.add(lamp);
  const here = () => (LIFT.at === floor && !LIFT.target) || LIFT.target === floor;
  car.position.y = here() ? 0 : awayY;
  R.updaters.push((dt) => {
    if (LIFT.target && (LIFT.t -= dt) <= 0) { LIFT.at = LIFT.target; LIFT.target = null; }
    const want = here() ? 0 : awayY, k2 = Math.min(1, dt * (LIFT.target ? 1.6 : 6));
    car.position.y += (want - car.position.y) * k2;
    car.visible = car.position.y > -2.5;
    const open = LIFT.at === floor && !LIFT.target;
    gate.position.x += ((open ? at.x + cw * 0.9 : at.x) - gate.position.x) * Math.min(1, dt * 4);
    gateCol.enabled = !open; lamp.visible = !open && !LIFT.target ? true : ((performance.now() / 300) | 0) % 2 === 0;
  });
  R.e202 ??= { reads: [] };
  R.e202.lift = { floor, car: B.world(at.x, at.z), button: B.world(button.x, button.z), cage: { x0: B.cx + at.x - cw / 2, x1: B.cx + at.x + cw / 2, z0: B.cz + at.z - cd / 2, z1: B.cz + at.z + cd / 2 } };
}
const readAt = (B, R, id, x, z, r = 1.0, label = 'p_look') => { R.e202 ??= { reads: [] }; R.e202.reads.push({ id, ...B.world(x, z), r, label }); };

// the upper floor: one cut-away room in LBA2's way, low walls between the guard room, the dormitory and the lift's lobby
//   guard room (x −9..−1, z −6..0, the round door in its far wall) · dormitory (x −9..−1, z 0..6) · lobby (x −1..9)
function buildUpper(scene, physics) {
  const S = EBR.base, B = new RoomBuilder(scene, physics, 'esmerbase', EB.baseAt.x, EB.baseAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 18; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  B.shell({ floor: mt.dusty, slab: mt.rough, body: mt.wall, low: mt.low, rail: mt.teal, cap: mt.teal, H, t: 0.5, dado: 1.1, rimH: 0.5, rimMat: mt.rough, W: Wd, D,
    back: [{ at: S.door, w: 2.4, h: 3.0, y0: 0, kind: 'door', view: mt.dark }] });
  const part = { h: 1.5, t: 0.24, body: mt.wall, cap: mt.teal };
  B.partition(LX, 0, -1, 0, { ...part, doors: [{ at: S.door - LX, w: 1.8 }] });
  B.partition(-1, BZ, -1, -BZ, { ...part, doors: [{ at: 3.0, w: 1.8 }, { at: 9.0, w: 1.8 }] });
  R.exits.push({ ...B.world(S.door, BZ + 0.6), r: 0.9, to: 'e202-out' });
  R.spawn = { ...B.world(S.door, BZ + 2.4), a: 0 };
  // ---- the guard room: the round door's inner face, an empty rack, the watch desk (its console still glows), a bench
  k.add(pcyl(1.1, 1.1, 0.2, 24), mt.iron, S.door + 1.9, 1.2, BZ + 0.16, 0, { rx: Math.PI / 2 }); B.col(S.door + 1.9, BZ + 0.16, 1.0, 0.12, 2.3, { noStand: true });
  k.add(rbox(2.0, 1.8, 0.35, 0.03), mt.iron, LX + 1.3, 0.9, BZ + 0.25); for (let i = 0; i < 5; i++) k.add(rbox(0.06, 1.4, 0.06, 0.01), mt.teal, LX + 0.5 + i * 0.4, 1.0, BZ + 0.48);
  B.col(LX + 1.3, BZ + 0.3, 1.0, 0.25, 1.8, { noStand: true });
  k.add(rbox(0.8, 1.0, 2.2, 0.04), MAT.paint('#a8b0b0', 0.6), LX + 0.5, 0.5, -2.6); k.add(rbox(0.7, 0.05, 2.0, 0.02), MAT.flat('#1a2228', 0.4), LX + 0.5, 1.03, -2.6);
  k.add(plane(0.5, 0.3), MAT.glow('#6ad0c8', '#2a9a90', 0.9), LX + 0.55, 1.07, -2.6, 0, { rx: -Math.PI / 2 });   // (the one that still glows)
  B.col(LX + 0.5, -2.6, 0.42, 1.1, 1.0, { noStand: true });
  k.add(pcyl(0.22, 0.25, 0.5, 10), mt.iron, LX + 1.6, 0.25, -2.6); B.ccol(LX + 1.6, -2.6, 0.26, 0.5, { noStand: true });
  readAt(B, R, 'e202_log', LX + 1.5, -2.0, 1.0, 'p_read');
  // ---- the dormitory: two double bunks stripped to the frames, one lower bunk still made; lockers, one with a drawing
  for (const bz of [1.6, 4.4]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.06, 2.0, 0.06, 0.01), mt.iron, LX + 0.75 + sx * 0.42, 1.0, bz + sz * 0.95);
    for (const yy of [0.45, 1.45]) k.add(rbox(0.9, 0.06, 1.95, 0.01), mt.iron, LX + 0.75, yy, bz);
    B.col(LX + 0.75, bz, 0.48, 1.0, 2.0, { noStand: true });
  }
  k.add(rbox(0.82, 0.14, 1.8, 0.05), MAT.flat('#8a6a5a', 0.95), LX + 0.75, 0.55, 1.6);   // (the one still made)
  k.add(rbox(0.4, 0.12, 0.3, 0.04), MAT.flat('#e8e2d4', 0.95), LX + 0.75, 0.66, 0.85);
  for (const lx of [-3.4, -2.75, -2.1]) k.add(rbox(0.6, 2.0, 0.5, 0.02), MAT.paint('#7a8a88', 0.6), lx, 1.0, 0.45);
  B.col(-2.75, 0.45, 0.95, 0.26, 2.0, { noStand: true });
  const drawing = MAT.map(canvasTex(128, 160, (x, w, h) => {
    x.fillStyle = '#e8e4da'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f8f8f0'; x.lineWidth = 4; x.fillStyle = '#5a6a70'; x.fillRect(0, 0, w, h);
    x.strokeRect(24, 108, 80, 28); x.beginPath(); x.ellipse(64, 60, 34, 12, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(64, 50, 12, Math.PI, 0); x.stroke();
    x.fillStyle = '#ffe080'; x.beginPath(); x.arc(108, 96, 7, 0, 7); x.fill(); x.strokeStyle = '#ffe080'; for (let i = 0; i < 6; i++) { const a = i; x.beginPath(); x.moveTo(108 + Math.cos(a) * 10, 96 + Math.sin(a) * 10); x.lineTo(108 + Math.cos(a) * 16, 96 + Math.sin(a) * 16); x.stroke(); }
  }), 0.9);
  k.add(plane(0.42, 0.52), drawing, -2.75, 1.25, 0.71);
  readAt(B, R, 'e202_drawing', -2.75, 1.3, 0.9, 'p_look');
  // ---- the lobby: the lift, its call button, the service stair down (always there)
  liftCage(B, R, 'upper', S.lift, S.button, mt, -3.6);
  const st = S.stair;
  k.add(rbox(2.0, 0.04, 3.0, 0.01), mt.dark, st.x, 0.01, st.z);
  for (let i = 0; i < 6; i++) k.add(rbox(1.7, 0.05, 0.28, 0.02), MAT.stone('sand', 1), st.x, 0.06 - i * 0.008, st.z - 1.2 + i * 0.46);
  for (const s of [-1, 1]) { k.add(rbox(0.22, 1.0, 3.1, 0.04), mt.wall, st.x + s * 1.1, 0.5, st.z); B.col(st.x + s * 1.1, st.z, 0.12, 1.55, 1.0, { noStand: true }); }
  k.add(rbox(2.4, 1.0, 0.22, 0.04), mt.wall, st.x, 0.5, st.z + 1.6); B.col(st.x, st.z + 1.6, 1.2, 0.12, 1.0, { noStand: true });
  R.exits.push({ ...B.world(st.x, st.z + 0.6), r: 0.75, to: 'e202-stair-dn' });
  B.light('#a8d0e0', 3.5, 10, -5, 3.0, -3); B.light('#d8c8a8', 2.5, 9, -5, 2.8, 3.2); B.light('#c8d8e0', 3, 10, 5, 3.0, 0);
  return B.finish();
}

// the hangar: one tall cut-away room in the mountain's heart; the grounded shuttle under the launch shaft in the far wall
function buildHangar(scene, physics) {
  const S = EBR.hangar, B = new RoomBuilder(scene, physics, 'esmerhangar', EB.hangarAt.x, EB.hangarAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 27; R.follow = 0.35; R.music = 'cave'; R.cave = true;
  B.shell({ floor: MAT.stone('grey', 4), slab: mt.rough, body: mt.rough, low: MAT.stone('grey', 2), rail: mt.teal, cap: mt.teal, H, t: 0.7, dado: 1.4, rimH: 0.6, rimMat: mt.rough, W: Wd, D });
  // ---- the launch shaft: a half-round bay in the far wall, its broken lid's petals hanging at the top, light coming down;
  // a ladder up its back to the lid on the mesa's top (the second way in and out)
  const sh = S.shaft;
  const sz0 = BZ + sh.r;   // (the shaft's axis: its back half stands against the far wall, its inside toward the camera)
  k.add(new THREE.CylinderGeometry(sh.r, sh.r, H + 2.5, 24, 1, true, Math.PI / 2, Math.PI), MAT.flat('#8a8478', 0.95, { side: THREE.DoubleSide }), sh.x, (H + 2.5) / 2, sz0);
  k.add(torus(sh.r - 0.1, 0.18, 8, 32), mt.teal, sh.x, 0.06, sz0, 0, { rx: -Math.PI / 2 });
  for (let i = 0; i <= 6; i++) { const th = Math.PI / 2 + (i / 6) * Math.PI; B.ccol(sh.x + (sh.r + 0.2) * Math.sin(th), sz0 + (sh.r + 0.2) * Math.cos(th), 0.4, H, { noStand: true }); }
  for (let i = 0; i < 3; i++) k.add(rbox(1.6, 0.08, 1.4, 0.02), mt.iron, sh.x - 1.6 + i * 1.6, H + 1.6 - i * 0.4, BZ + 1.0 + (i % 2) * 0.5, 0, { rx: 0.9 + i * 0.25 });
  for (const s of [-1, 1]) k.add(rbox(0.07, H + 2.4, 0.07, 0.01), mt.iron, S.ladder.x + s * 0.28, (H + 2.4) / 2, BZ + 0.25);
  for (let i = 0; i < 26; i++) k.add(rbox(0.56, 0.04, 0.04, 0.01), mt.iron, S.ladder.x, 0.3 + i * 0.35, BZ + 0.25);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.6, H + 2, 16, 1, true), new THREE.MeshBasicMaterial({ color: '#fff4d8', transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide }));
  beam.position.set(sh.x, (H + 2) / 2, sz0); B.group.add(beam);
  R.exits.push({ ...B.world(S.ladder.x, BZ + 0.9), r: 0.8, to: 'e202-hatch-out' });
  readAt(B, R, 'e202_shaft', sh.x - 1.6, BZ + 2.0, 1.0);
  // sand that came down the shaft over the years
  k.add(sphere(1.0, 12, 6), MAT.stone('sand', 1), sh.x + 1.2, 0, BZ + 2.0, 0, { sx: 2.0, sy: 0.14, sz: 1.2 });
  // ---- the shuttle: a round lens of a hull on three legs (one buckled), its canopy dull, its ramp half down; our own
  // shape, not the original's craft
  {
    const s = S.ship, g = new THREE.Group(); g.position.set(s.x, 0, s.z); g.rotation.set(0.06, 0.4, 0.05);
    const P = (geo, mat, x, y2, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y2, z); m.rotation.set(rx, ry, rz); m.castShadow = true; m.receiveShadow = true; g.add(m); };
    P(new THREE.LatheGeometry([[0.01, 0.9], [1.6, 0.95], [2.7, 1.3], [3.1, 1.75], [2.8, 2.15], [1.8, 2.45], [0.01, 2.55]].map(([a, b]) => new THREE.Vector2(a, b)), 32), mt.ivory, 0, 0, 0);
    P(new THREE.TorusGeometry(3.05, 0.12, 8, 40), mt.teal, 0, 1.75, 0, Math.PI / 2);
    P(new THREE.SphereGeometry(1.0, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.flat('#5a7078', 0.35, { metalness: 0.3 }), 0.9, 2.4, 0.3, 0, 0, -0.15);
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI * 2 / 3 + 0.3, bent = i === 1, lx = Math.cos(a) * 2.0, lz = Math.sin(a) * 2.0;
      P(new THREE.CylinderGeometry(0.1, 0.12, 1.2, 8), mt.iron, lx * (bent ? 1.05 : 1), bent ? 0.45 : 0.6, lz * (bent ? 1.05 : 1), bent ? 0.7 : 0, 0, bent ? -0.5 : 0);
      P(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 12), mt.iron, lx * 1.1, 0.05, lz * 1.1);
    }
    P(new THREE.BoxGeometry(1.2, 0.06, 2.0), mt.gold, -2.4, 0.5, -0.6, 0.45, 0.5, 0);
    B.group.add(g);
    B.ccol(s.x, s.z, 3.1, 2.6, { noStand: true });
    readAt(B, R, 'e202_shuttle', s.x - 2.2, s.z + 3.0, 1.2);
  }
  // ---- crates along the near-right side, some emptied
  for (const [cx, cz, ry, lid] of [[10.6, -3.0, 0, 1], [11.6, -3.1, 0.1, 0], [10.9, -1.9, 0.2, 1], [11.0, 3.6, -0.1, 1], [10.0, 4.6, 0.3, 0], [11.4, 5.4, 0, 1]]) {
    k.add(rbox(1.0, 0.85, 1.0, 0.03), MAT.planks('honey'), cx, 0.43, cz, ry);
    if (!lid) k.add(rbox(1.05, 0.06, 1.05, 0.02), MAT.planks('honey'), cx, 0.88, cz, ry);
    B.col(cx, cz, 0.53, 0.53, 0.9, { rot: ry, noStand: true });
  }
  k.add(rbox(1.0, 0.85, 1.0, 0.03), MAT.planks('honey'), 11.1, 1.3, -2.6, 0.2);
  // ---- the lift (its car up the shaft while it is upstairs) and the service stair up the left wall
  liftCage(B, R, 'lower', S.lift, S.button, mt, 4.4);
  k.add(rbox(2.6, 0.12, 2.6, 0.02), mt.teal, S.lift.x, H - 0.1, S.lift.z);
  for (let i = 0; i < 12; i++) k.add(rbox(1.6, 0.3 + i * 0.3, 0.45, 0.02), mt.rough, LX + 1.1, (0.3 + i * 0.3) / 2, S.stair.z - 0.6 - i * 0.45);   // (up into the dark: the way to the upper floor)
  B.col(LX + 1.1, S.stair.z - 0.6 - 2.5, 0.85, 2.85, 4.0, { noStand: true });
  R.exits.push({ ...B.world(S.stair.x, S.stair.z), r: 0.8, to: 'e202-stair-up' });
  R.spawn = { ...B.world(S.fromStair.x, S.fromStair.z), a: S.fromStair.a };
  B.light('#fff0d0', 6, 16, sh.x, H - 1, BZ + 2.0); B.light('#a8c8e0', 4, 14, -6, 4, 0); B.light('#d8c8a8', 3, 12, 9, 3.5, 2);
  const glow = glowSprite('#fff0c8', 3.5, 0.35); glow.position.set(B.cx + sh.x, H - 0.5, B.cz + BZ + 1.2); B.group.add(glow);
  return B.finish();
}
export function buildEsmerBase(scene, physics) {
  return { esmerbase: buildUpper(scene, physics), esmerhangar: buildHangar(scene, physics) };
}
