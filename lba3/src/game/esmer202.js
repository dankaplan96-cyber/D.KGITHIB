// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): Bald Mountain, the Esmers' old base under the flat-topped
// mesa south-west of the Hacienda, twelve years after LBA2. Approved by the user (P202, 29.11): ON by default; the URL switch
// ?esmer202=old brings back the island as before (BU-70's pad on the east shore, no climb, no base door). Read once, at load.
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
//   ESMER-613   (DEADENDS-613 C1, C3; the user's pick 8.12 "Puzzle + exit"; on by default, ?esmer613=old: as above) The
//               hall's bulkhead is bolted from inside, not welded: drawing its bolts opens the long passage to the yard's
//               iron door, the base's second way out (and in); the yard's south wall has its old gate gap back
//               (desertold.js), so the iron door is reached from outside too ("bolted from the other side"). The watch
//               desk's console has four picture keys; the child's chalk drawing in the dormitory gives their order
//               (story/esmer202.js). Every position is a constant in EB.yard and EBR.hall below.
// Our own geometry. Every position is a constant in EB below.
import { FARDOORS2312 } from './fardoors2312.js';
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import * as THREE from 'three';
import { tm, pm, bbox, cyl, lathe, rod } from './kit.js';
import { smoothstep } from '../engine/math.js';
import { SWEEP318, FACE, ROOM_FACE } from '../engine/sweep318.js';
import { RoomBuilder, glowSprite } from './interiors.js';
import { LS, lightPools } from '../engine/lightspec.js';
import { MAT, rbox, plane, cyl as pcyl, sphere, torus, canvasTex } from './props.js';
import { esmerShuttle, SHIP102 } from './shuttle.js';
import { CP16 } from './ch1416polish.js';
import { quiet613 } from './doors613.js';   // (DOORS-613: the drawn doors that said nothing get a prompt and a line)
import { DSM2112, exitRail, ledgeRock } from './desertseam2112.js';   // (DESERTSEAM-2112: the hatch's way out in line with the ramp, the ledge's rock; ?desertseam2112=old)
import { bwRockMat } from './breakwater2012.js';
import { textures } from '../engine/textures.js';
import { DW2112 } from './desertwalk2112.js';   // (DESERTWALK-2112 lid: the pit's and the ramp's ground; ?desertwalk2112=old)
import { W167T, mesaDrifts167 } from './world167t.js';   // (WORLD-167t: the top's sand; ?world167=old)
import { DESERTROOMS2112 } from './desertrooms2112.js';   // (DESERTROOMS-2112: the side rooms' daises decked, the dorm's fall of rock in stone)
import { DLT2112, LAST_POSTS, shelfGround } from './desertlast2112.js';   // (DESERTLAST-2112: the climb's last two posts outside the way up; ?desertlast2112=old)
import { climbRope } from './desertedge2112.js';   // (DESERTEDGE-2112: the climb's rope stops him; ?desertedge2112=old)
import { PLACES } from './places2512.js';   // (PLACES-2512; ?places2512=old)
import { POSTS } from './posts2612.js';   // (POSTS-2612; ?posts2612=old)


export const E202 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('esmer202') !== 'old'; } catch { return true; } })();   // (approved 29.11: the default; ?esmer202=old)
// ESMER-613 (DEADENDS-613 C1/C3, the user's pick 8.12): the console's puzzle, the bulkhead's bolts, the yard's way in and out.
// The default; ?esmer613=old brings back the base as before (the welded bulkhead, the console a read). Read once, at load.
const ESMER613 = typeof location === 'undefined' || !/[?&]esmer613=old\b/.test(location.search);
export const E613 = E202 && ESMER613;
// DESFEET-1712 (feet-on-surface, the desert): the mesa top's concrete was drawn only, its top 2 cm over a ground that is
// not level under all of it (the lid's 1 m drop is a slope 0.3 m wide under the concrete's edge, and the climb comes up
// onto the top's north-west corner below it): his feet went 0.37 m into the concrete there and through the lid's steel
// rim. The concrete, the rim and the lid's three plates now hold him at their drawn tops (nothing drawn changes). On by
// default; ?desfeet1712=old: as before. Read once, at load.
export const DESFEET1712 = typeof location === 'undefined' || !/[?&]desfeet1712=old\b/.test(location.search);
// the base's state the rooms draw from (story/esmer202.js sets it from the save's flags every frame): the bulkhead's bolts
// drawn (e613_bolt), the console's keys solved (e613_solved)
export const SEAL = { open: false, solved: false };

// ------------------------------------------------------------------ the constants (desert.js's local frame: x east, z south)
export const EB = {
  mound: { x: -12.6, z: -79.9 },                     // the mesa's top centre: ORDER-88's (39, −12), turned by DESERT_FIT
  top: { y: 10.5, half: 7.5 },                       // the top held level (the original's rim: 10.5–10.8 m)
  lid: { half: 3.0, y: 9.5, rampW: 1.2, rampL: 2.2 }, // the X lid, 1 m lower, a ramp down to it on its south side
  hatch: { dx: 1.5, dz: -1.5, r: 0.8 },              // the lid's broken quarter (north-east): the way down the shaft
  // (CH1416-POLISH: he came up facing the hole he had climbed out of, 2.356; now the ramp out of the lid's pit, south)
  hatchOut: { dx: DSM2112.exit ? -0.6 : -1.4, dz: 1.4, a: CP16 ? 0 : 2.356 },         // where the shaft's ladder puts him: the lid's south-west quarter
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
  // ESMER-613: the yard's ways. `zone`: before the iron door (its way in, once the bolts are drawn; before that, its line);
  // `out`: where the passage puts him, in the yard facing its gate; `gate`: the south wall's gap (desertold.js), x0..x1 at
  // the wall's z (HACIENDA.yard.z1); `rescue`: outside that gap (a save made in the yard, loaded with the switch off, where
  // the yard is shut in again)
  yard: { zone: { dx: 0.85, r: 0.75 }, out: { x: 44.95, z: -117.0, a: 0 }, gate: { x0: 44.75, x1: 46.25 }, rescue: { x: 45.5, z: -113.6 }, box: { x0: 43.6, x1: 50.1, z0: -122.0, z1: -115.4 } },
  baseAt: { x: 13100, z: 0 }, dormAt: { x: 13200, z: 0 }, lobbyAt: { x: 13300, z: 0 }, hangarAt: { x: 13400, z: 0 },   // the four rooms, far away (as every interior)
};
// the rooms' spots, in each room's own frame (shared by the builders and story/esmer202.js's ways between them)
export const EBR = {
  // ORDER-88's room 29 (19.7 × 18 m, floors 1.3 / 3.9 / 5.6 → ours 0 / +2.6 / +4.3)
  hall: { W: 19.7, D: 18, H: 7.2, door: 1.5, lobbyX: 6.8, dormZ: 4.5, sealZ: 0.5, post: { x1: -4.85, z1: -3.0, y: 2.6, rampZ: -6.0 }, racks: [[3.6, -2.6], [3.6, -0.6]],
    fromYard: { dx: 2.4, a: Math.PI / 2 } },   // (ESMER-613: where the yard's way in puts him: 2.4 m out from the bulkhead, facing the hall)
  // rooms 25 and 30 (11.1 × 11.1 m, levels 2.1 / 3.0 / 6.8 → ours 0 / +0.9 / +4.7)
  side: { W: 11.1, D: 11.1, H: 6.6 },
  lobby: { lift: { x: 3.0, z: -4.25 }, button: { x: 1.2, z: -2.7 }, stair: { x: -3.6, z: -4.15 } },
  // room 32 (19.7 × 21.4 m, floors 0.4 … 10.7 → ours 0 / +0.45 (the launch dais) / +5.2 (the gallery), its walls 10.3 m)
  hangar: { W: 19.7, D: 21.4, H: 10.3, gallery: { x1: -1.2, d: 2.6, y: 5.2 }, galleryDoor: -5.0, shaft: { x: 3.5, r: 3.0 }, ladder: { x: 3.5 }, fromHatch: { x: 3.5, z: -8.1, a: 0 }, lift: { x: 8.4, z: -9.3 }, button: { x: 7.0, z: -7.0 }, ship: { x: 1.0, z: 1.5 } },
};
export const TOP_Y = EB.top.y;
// the lift between the lobby ('upper') and the hangar ('lower'). `target`: the floor it is travelling to, `t`: the seconds
// left; `flags`: the game's flags it was last read from (story/esmer202.js reads it from the save after every load)
export const LIFT = { at: 'upper', target: null, t: 0, flags: null };
// where the car is, kept in the save as one optional flag (absent: upstairs, so an older save has it upstairs)
export function liftSet(at) { LIFT.at = at; const f = LIFT.flags; if (f) { if (at === 'lower') f.e202_liftDown = true; else delete f.e202_liftDown; } }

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
  if (DW2112.lid) {
    // (DESERTWALK-2112 lid: the 1 m grid's last points before the concrete held the top, so the ground sloped up across
    //  the lid's outer metre, through the plates (0.4 m over them at the rim) and over the ramp's sides. Every grid point
    //  within a metre of the pit or the ramp's cut now lies under the plates (their underside, ly − 0.10) or on the ramp's
    //  line: the climb back to the top happens under the concrete, inside the rim and the ramp's cheeks)
    const mouth = Math.abs(dx) < L.rampW + 0.2 && dz > L.half - 0.05;
    if (ld < 1.05 && !mouth) h = Math.min(h, L.y - 0.12);
    if (Math.abs(dx) < L.rampW + 1.05 && dz > L.half - 0.3 && dz < L.half + L.rampL + 0.3) {
      const ry = L.y + Math.max(0, Math.min(1, (dz - L.half) / L.rampL)) * (T.y - L.y);
      h = Math.min(h, Math.abs(dx) < L.rampW + 0.2 ? ry : ry - 0.12);
    }
  } else {
    if (ld < 0.3) h = L.y + (h - L.y) * smoothstep(-0.02, 0.3, ld);
    if (Math.abs(dx) < L.rampW + 0.3 && dz > L.half - 0.3 && dz < L.half + L.rampL + 0.3) {
      const ry = L.y + Math.max(0, Math.min(1, (dz - L.half) / L.rampL)) * (T.y - L.y);
      h += (Math.min(h, ry) - h) * smoothstep(L.rampW + 0.3, L.rampW, Math.abs(dx));
    }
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
  return shelfGround(x, z, h);   // (DESERTLAST-2112: the shelf the climb's last two posts stand on)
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
    // (the island's own: its concrete, its cliff rock and sand; the Esmers' blue-grey steel with the teal trim)
    concrete: tm('concrete', { color: '#d8d0c0' }), stone: tm('cliff', { color: '#c4c0c8' }), iron: pm('#5f6e7a', 0.45, { metalness: 0.55 }), sand: tm('sand', { color: '#f2dcc0' }),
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
    // (DESERTWALK-2112 lid: past the ramp's head to the top's edge the concrete had a 2.8 m gap, bare rock 2 cm under
    //  the slabs' tops; the strip is concrete now, as the rest of the top)
    if (DW2112.lid) { const z0 = l + L.rampL + 0.05; slab(-rw, rw, z0, h); col({ type: 'box', x: cx, z: cz + (z0 + h) / 2, hw: rw, hd: (h - z0) / 2, top: y + 0.02, bottom: y - th + 0.02 }); }
    // (DESFEET-1712: each piece of the concrete holds him at its top)
    if (DESFEET1712) for (const [x0, x1, z0, z1] of [[-h, h, -h, -l], [-h, -l, -l, l], [l, h, -l, l], [-h, -rw, l, h], [rw, h, l, h]])
      col({ type: 'box', x: cx + (x0 + x1) / 2, z: cz + (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, top: y + 0.02, bottom: y - th + 0.02 });
    out.rail = exitRail({ B, M, col, cx, cz, y, h, rw: L.rampW });   // (DESERTSEAM-2112: across the way straight on from the ramp, before the edge)
    out.ledge = ledgeRock({ B, mat: bwRockMat(textures), H, path: (x, z) => { const n = pathNear(x, z); return n.d < EB.halfW + 0.6 ? n.y : null; }, cx, cz, y, h });   // (DESERTSEAM-2112: the rock under the corner over the climb)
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
    // twelve years of sand: drifts on the old concrete, in the corners and against the lean-to, and in the lid
    // (WORLD-167t: the five flat discs, hard-edged, one over the rim, now low drifts that run out to nothing, against what
    //  holds sand up here: world167t.js mesaDrifts167; ?world167=old as below)
    if (W167T) mesaDrifts167(B, M.sand, cx, cz, y, L.y, EB.family);
    const sandG = new THREE.SphereGeometry(1, 14, 7);
    if (!W167T) for (const [dx, dz, sx, sz, sy] of [[-6.0, 6.0, 1.8, 1.4, 0.32], [6.2, -5.6, 1.4, 1.9, 0.28], [-2.4, -6.7, 2.4, 0.9, 0.22], [6.6, 6.4, 1.2, 1.2, 0.26], [-6.6, -2.0, 0.9, 2.2, 0.24]])
      B.add(sandG, M.sand, cx + dx, y - 0.05, cz + dz, 0, 0.3, 0, sx, sy, sz);
    if (!W167T) for (const [dx, dz, sx, sz] of [[-2.3, -2.3, 0.9, 0.8], [2.3, 2.2, 0.8, 1.0]]) B.add(sandG, M.sand, cx + dx, L.y - 0.04, cz + dz, 0, 0.5, 0, sx, 0.2, sz);
    out.pad = W(cx, cz); out.padY = y;
  }

  // ---------------------------------------------------------------- the X lid, 1 m down: three plates, the fourth broken up
  {
    const l = L.half, ly = L.y, q = l / 2;
    for (const [sx, sz] of [[-1, -1], [-1, 1], [1, 1]]) {   // (the north-east quarter is the broken one)
      B.add(bbox(l - 0.06, 0.12, l - 0.06, 0.02, 1), M.iron, cx + sx * q, ly - 0.04, cz + sz * q);
      if (DESFEET1712) col({ type: 'box', x: cx + sx * q, z: cz + sz * q, hw: (l - 0.06) / 2, hd: (l - 0.06) / 2, top: ly + 0.02, bottom: ly - 0.1, tread: true });   // (DESFEET-1712: the plate's top; its painted arm 2 cm over it)
      // its arm of the cross, corner to centre
      B.add(bbox(l * Math.SQRT2 - 0.3, 0.02, 0.6, 0.005, 1), M.paint, cx + sx * q, ly + 0.03, cz + sz * q, 0, sx * sz > 0 ? -Math.PI / 4 : Math.PI / 4, 0);
    }
    // the broken quarter: its plate torn up on its outer hinge, the dark shaft under it, the ladder's top rails
    const hx = cx + EB.hatch.dx, hz = cz + EB.hatch.dz;
    B.add(bbox(l - 0.1, 2.0, 0.1, 0.02, 1), M.iron, hx + 0.2, ly + 0.95, hz - q + 0.05, 0.25, 0, 0.12);
    // (DOORS-2312: the shaft seen into, its steel sides and the light at its foot, not a brown sheet)
    if (WAYSIN2312) putWayIn(C.group, { w: l - 0.2, h: l - 0.2, wall: '#5d6a72', floor: '#5d6a72', lamp: '#ffd9a0', depth: 3.2 }, hx, ly + 0.016, hz + q - 0.1).rotation.x = -Math.PI / 2;
    else B.add(bbox(l - 0.2, 0.02, l - 0.2, 0.005, 1), M.dark, hx, ly + 0.005, hz);
    for (const s of [-1, 1]) rod(B, [hx + s * 0.25, ly - 0.2, hz + 0.4], [hx + s * 0.25, ly + 0.55, hz + 0.4], 0.035, M.iron, 6);
    col({ type: 'box', x: hx + 0.2, z: hz - q + 0.05, hw: q, hd: 0.12, top: ly + 1.95, noStand: true });
    // (DESERTWALK-2112 lid: the ground now lies under the plates, so the whole lid holds him at the plates' top, the seams
    //  between them and the broken quarter too, where the ground held him before)
    if (DW2112.lid) col({ type: 'box', x: cx, z: cz, hw: l, hd: l, top: ly + 0.02, bottom: ly - 0.1, tread: true });
    // the lid's steel rim round its 1 m drop, open where the ramp comes down
    // (SWEEP-318: the rim lay inside the concrete's edge, its top and inner face in the concrete's planes (seen
    //  flickering from the path); it now stands 6 mm over the concrete and 3 mm proud of its inner edge)
    const rh = SWEEP318 ? 1.046 : 1.04, ry0 = SWEEP318 ? ly + 0.503 : ly + 0.5, ri = SWEEP318 ? FACE : 0;
    for (const [ex, ez, w, d] of [[0, -l - 0.06 + ri, 2 * l + 0.24, 0.12], [-l - 0.06 + ri, 0, 0.12, 2 * l], [l + 0.06 - ri, 0, 0.12, 2 * l]]) B.add(bbox(w, rh, d, 0.02, 1), M.iron, cx + ex, ry0, cz + ez);
    for (const s of [-1, 1]) B.add(bbox(l - L.rampW - 0.2, rh, 0.12, 0.02, 1), M.iron, cx + s * (l + L.rampW + 0.2) / 2, ry0, cz + l + 0.06 - ri);
    // (DESFEET-1712: the rim holds him at its top, the concrete's edge: from the top he steps over it and down into the lid;
    //  from the lid it is the 1 m wall it is drawn as, the ramp the way out)
    if (DESFEET1712) {
      for (const [ex, ez, w, d] of [[0, -l - 0.06 + ri, 2 * l + 0.24, 0.12], [-l - 0.06 + ri, 0, 0.12, 2 * l], [l + 0.06 - ri, 0, 0.12, 2 * l]]) col({ type: 'box', x: cx + ex, z: cz + ez, hw: w / 2, hd: d / 2, top: ry0 + rh / 2, bottom: ry0 - rh / 2 });
      for (const s of [-1, 1]) col({ type: 'box', x: cx + s * (l + L.rampW + 0.2) / 2, z: cz + l + 0.06 - ri, hw: (l - L.rampW - 0.2) / 2, hd: 0.06, top: ry0 + rh / 2, bottom: ry0 - rh / 2 });
    }
    // the ramp's concrete (drawn: the ground holds him)
    // (DESFEET-1712: its top stood 7 cm over the ground's ramp along its middle and 16 cm at its head, where the ground's
    //  grid rounds the cut off: he walked up it ankle-deep. It now lies 1 cm over the ramp's line, and twenty thin cells
    //  along it hold him on that line, each within 2.3 cm of the drawn top)
    const rampA = Math.atan2(T.y - ly, L.rampL);
    B.add(bbox(L.rampW * 2, 0.08, Math.hypot(L.rampL, T.y - ly) + 0.1, 0.02, 1), M.concrete, cx, (ly + T.y) / 2 + (DESFEET1712 ? 0.01 - 0.04 / Math.cos(rampA) : 0.03), cz + l + L.rampL / 2, -rampA, 0, 0);
    if (DESFEET1712) for (let i = 0, n = 20; i < n; i++) {
      const u = (i + 0.5) / n;
      col({ type: 'box', x: cx, z: cz + l + u * L.rampL, hw: L.rampW, hd: L.rampL / n / 2, top: ly + u * (T.y - ly) + 0.01, bottom: ly - 0.1, tread: true, rockToe: true });
    }
    // (DESERTWALK-2112 lid: the ramp's cut closed at its sides by two concrete cheeks, from the ramp's edge to the top's
    //  concrete, as tall as the cut is deep; the ground behind them is under the concrete)
    if (DW2112.lid) for (const s of [-1, 1]) {
      const hl = (L.rampL + 0.06) / 2, zc = cz + l + hl, xc = cx + s * (L.rampW + 0.1);
      B.add(bbox(0.2, T.y + 0.02 - (ly - 0.1), hl * 2, 0.02, 1), M.concrete, xc, (T.y + 0.02 + ly - 0.1) / 2, zc);
      col({ type: 'box', x: xc, z: zc, hw: 0.1, hd: hl, top: T.y + 0.02, bottom: ly - 0.1 });
    }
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
    const n = 14, last = DLT2112.rope ? 15 : n;   // (DESERTLAST-2112: a 15th post, the rope turned in to the top's corner)
    let prev = null;
    const posts = [];
    for (let i = 0; i <= last; i++) {
      const u = Math.min(1, 0.03 + (0.94 * i) / n), p = spiralAt(u), rr = p.r + EB.halfW + 0.25;
      const [px, pz] = DLT2112.rope && LAST_POSTS[i] ? LAST_POSTS[i] : [cx + rr * Math.sin(p.a), cz + rr * Math.cos(p.a)], py = H(px, pz);
      B.add(cyl(0.06, 0.07, 1.05, 6, 0), M.darkWood, px, py + 0.5, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.09, top: py + 1.0, noStand: true, seeThrough: true });
      if (prev) rod(B, [prev[0], prev[1] + 0.9, prev[2]], [px, py + 0.9, pz], 0.018, M.rope, 4);
      prev = [px, py, pz]; posts.push([px, py, pz, p.y]);
    }
    out.rope = climbRope({ R, col, W, posts, centre: EB.mound });
  }

  // ---------------------------------------------------------------- the base's round door in the cut face
  {
    const { face: F, ry } = DOOR, dy = DOOR.y, c = Math.cos(ry), s = Math.sin(ry);
    const Lw = (lx, lz) => [F.x + lx * c + lz * s, F.z - lx * s + lz * c];   // (the door's frame: +z is out of the hill)
    const at = (geo, mat, lx, ly, lz, rx = 0, rz = 0) => { const [wx, wz] = Lw(lx, lz); B.add(geo, mat, wx, dy + ly, wz, rx, ry, rz); };
    at(bbox(4.6, 3.45, 1.9, 0.1, 2), M.stone, 0, 1.72, -0.9);              // the surround, its back in the hill (under the top)
    at(new THREE.TorusGeometry(1.3, 0.2, 8, 20, Math.PI), M.teal, 0, 1.55, 0.12);   // the round arch
    for (const k of [-1, 1]) at(bbox(0.4, 1.6, 0.45, 0.04, 1), M.teal, k * 1.3, 0.8, 0.1);
    if (WAYSIN2312) { const [wx, wz] = Lw(0, 0.06); putWayIn(C.group, { w: 2.24, h: 2.67, head: 'round', wall: '#8b939b', floor: '#8d8577', lamp: '#ffd9a0' }, wx, dy, wz, ry); }
    else at(bbox(2.3, 2.75, 0.05, 0.01, 1), M.dark, 0, 1.38, 0.03);             // the dark way in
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
    if (!E613) {
      B.add(bbox(0.12, 2.1, 1.3, 0.02, 1), M.iron, S.x + 0.06, gy + 1.05, S.z);
      B.add(new THREE.TorusGeometry(0.28, 0.04, 6, 16), M.teal, S.x + 0.16, gy + 1.1, S.z, 0, Math.PI / 2, 0);
    }
    B.add(bbox(0.16, 0.3, 1.5, 0.02, 1), M.stone, S.x + 0.08, gy + 2.2, S.z);
    // ESMER-613: the same door, its own mesh: once its bolts are drawn inside the base it stands slid aside on the dark
    // passage (story/esmer202.js sets it from the save: out.yardDoor.set). Its zone before it (the way in once open;
    // before that, its line) and the yard's spot the passage comes out at (local, as out.out).
    if (E613) {
      const Y = EB.yard, plate = new THREE.Group();
      const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; plate.add(m); return m; };
      add(new THREE.BoxGeometry(0.12, 2.1, 1.3), M.iron, 0, 0, 0);
      add(new THREE.TorusGeometry(0.28, 0.04, 6, 16), M.teal, 0.1, 0.05, 0, Math.PI / 2);
      plate.position.set(S.x + 0.06, gy + 1.05, S.z); R.group.add(plate);
      const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.05), M.dark); hole.position.set(S.x + 0.005, gy + 1.03, S.z); hole.rotation.y = Math.PI / 2; hole.visible = false; R.group.add(hole);
      out.yard = { ...W(S.x + Y.zone.dx, S.z), r: Y.zone.r, y: gy };
      out.yardOut = { x: Y.out.x, z: Y.out.z, a: Y.out.a };
      let open = false;
      out.yardDoor = { set(o) { if (o === open) return; open = o; plate.position.z = S.z - (o ? 1.25 : 0); hole.visible = o; } };
    }
  }
  return out;
}

// ------------------------------------------------------------------ the base inside: four rooms, one lazy group
// ORDER-88's rooms (ref-esmerbase.json: their floors' extents and levels, in metres) are the bones; the layout, the look
// and the contents are ours, twelve years on. Original → ours (docs: the table):
//   29 the entrance hall  19.7 × 18, floors 1.3 / 3.9 / 5.6 → 'esmerbase': floor, the guard post +2.6, the lookout +4.3
//   25 a side room        11.1 × 11.1, levels 2.1 / 3.0 / 6.8 → 'esmerdorm': floor, the bunks' dais +0.9, a loft +4.7
//   30 a side room, the way on   the same → 'esmerlobby': floor, the stair's dais +0.9, a gantry +4.7; the lift, the stair
//   32 the tall hall      19.7 × 21.4, floors 0.4 … 10.7 → 'esmerhangar': floor, the launch dais +0.45, the gallery +5.2
// Every level change is steps (≤ 0.3 m) or a rubble ramp of small steps; raised edges have rails.
const STEEL = '#6a7884';   // (the Esmers' blue-grey steel; the teal trim)
const stdMats = () => ({
  wall: MAT.plaster('#d8d2c8'), low: MAT.plaster('#c8c0b4'), dusty: MAT.stone('sand', 3), rough: MAT.rubble('grey'), dark: MAT.flat('#0a0a10'),
  teal: MAT.paint('#3f7e8a'), steel: MAT.paint(STEEL, 0.45), iron: MAT.iron(), gold: MAT.paint('#c8a050', 0.5), ivory: MAT.paint('#e4dccb', 0.7),
  cloth: MAT.flat('#8a8478', 0.95), sand: MAT.stone('sand', 1), plank: MAT.planks('honey'), seam: MAT.flat('#3a3c40', 0.6),
});
// a raised floor (drawn and stood on), steps up to it, a rail on an open edge
const plat = (B, mat, x0, x1, z0, z1, top) => { B.k.add(rbox(x1 - x0, top, z1 - z0, 0.04), mat, (x0 + x1) / 2, top / 2, (z0 + z1) / 2); B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, top); };
// (SWEEP-318: `inside`, how many of the top treads stand inside the platform they climb to — the dorm's flight starts
//  two runs out with three risers, so its top tread was a box inside the dais, sharing its top and its front face:
//  they fought. Those treads are not drawn (their colliders stay); ?sweep318=old: drawn)
function steps(B, mat, x, z, dx, dz, w, y0, y1, { rise = 0.28, run = 0.42, rubble = false, inside = 0 } = {}) {
  const n = Math.ceil((y1 - y0) / rise - 1e-6);
  for (let i = 0; i < n; i++) {
    const top = y0 + ((i + 1) * (y1 - y0)) / n, cx = x + dx * run * (i + 0.5), cz = z + dz * run * (i + 0.5);
    const sx = dx ? run : w, sz = dx ? w : run, j = rubble ? ((i * 37) % 7) / 7 - 0.5 : 0;
    if (!(SWEEP318 && i >= n - inside)) B.k.add(rbox(sx + (rubble ? 0.15 : 0), top, sz + (rubble ? 0.2 * j : 0), rubble ? 0.12 : 0.03), mat, cx, top / 2, cz + (rubble ? 0.1 * j : 0), rubble ? 0.12 * j : 0);
    B.col(cx, cz, sx / 2 + (dx ? 0.12 : 0), sz / 2 + (dz ? 0.12 : 0), top, { stair: true });   // (overlapping treads: no seam under groundAt's 5 cm shrink, as baggage.js)
  }
  return { x: x + dx * run * n, z: z + dz * run * n };
}
const rail = (B, mat, x0, z0, x1, z1, y) => {
  const L = Math.hypot(x1 - x0, z1 - z0); if (L < 0.1) return;
  const ax = Math.abs(x1 - x0) > Math.abs(z1 - z0);
  B.k.add(rbox(ax ? L : 0.06, 0.06, ax ? 0.06 : L, 0.01), mat, (x0 + x1) / 2, y + 0.95, (z0 + z1) / 2);
  // (SWEEP-318: a rail run from a wall put its end post's face in the wall lining's face (Esmer dorm); the end posts
  // stand ROOM_FACE in along the rail; drawn only)
  const n = Math.ceil(L / 1.4), e = SWEEP318 ? ROOM_FACE / L : 0;
  for (let i = 0; i <= n; i++) { const u = i === 0 ? e : i === n ? 1 - e : i / n; B.k.add(rbox(0.06, 0.95, 0.06, 0.01), mat, x0 + (x1 - x0) * u, y + 0.47, z0 + (z1 - z0) * u); }
  B.col((x0 + x1) / 2, (z0 + z1) / 2, ax ? L / 2 : 0.06, ax ? 0.06 : L / 2, y + 1.0, { noStand: true, seeThrough: true });
};
// (DESERTROOMS-2112: a dais's top in the guard post's steel deck plate, 2 cm in from its edges and 2 cm over its top: the
//  dorm's and the lobby's daises were the rubble's dark busy stones all over, read as a black heap from the room view;
//  drawn only, the dais's collider is its own; ?desertrooms2112=old: bare)
const deck = (B, mt, x0, x1, z0, z1, top) => { if (DESERTROOMS2112) B.k.add(rbox(x1 - x0 - 0.04, 0.05, z1 - z0 - 0.04, 0.012), mt.steel, (x0 + x1) / 2, top - 0.005, (z0 + z1) / 2); };
// sand drifted in (a low flattened mound: walked over), dust in a corner
const drift = (B, mt, x, z, sx, sz, h = 0.14, y = 0) => B.k.add(sphere(1.0, 14, 7), mt.sand, x, y, z, 0, { sx, sy: h, sz });
// things dropped and left: a helmet, a cup, papers, a glove
function dropped(B, mt, x, z, ry = 0, y = 0) {
  const k = B.k;
  k.at(x, y, z, ry, () => {
    k.add(new THREE.SphereGeometry(0.17, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), mt.steel, 0, 0, 0, 0, { rz: 0.4 });
    k.add(pcyl(0.04, 0.035, 0.09, 10), mt.ivory, 0.45, 0.045, 0.2);
    for (let i = 0; i < 3; i++) k.add(plane(0.21, 0.29), MAT.paper('#ece4cc', '#4a4a5a', 'lines'), -0.3 + i * 0.18, 0.006 + i * 0.002, 0.35 - i * 0.1, 0.3 * i, { rx: -Math.PI / 2 });
    k.add(rbox(0.12, 0.04, 0.2, 0.02), mt.cloth, 0.3, 0.02, -0.25, 0.7);
  });
}
// chalk marks on a wall: tallies and an arrow (scavengers'); one texture
let _chalk = null;
const chalkMat = () => (_chalk ??= MAT.map(canvasTex(256, 128, (x, w, h) => {
  x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(245,240,225,0.85)'; x.lineWidth = 5;
  for (let g = 0; g < 3; g++) { for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(14 + g * 52 + i * 9, 20); x.lineTo(14 + g * 52 + i * 9, 62); x.stroke(); } x.beginPath(); x.moveTo(8 + g * 52, 56); x.lineTo(50 + g * 52, 26); x.stroke(); }
  x.beginPath(); x.moveTo(40, 100); x.lineTo(200, 100); x.lineTo(180, 84); x.moveTo(200, 100); x.lineTo(180, 116); x.stroke();
}), 0.9, { transparent: true }));
// the lift: a cage against the far wall, its car (here, or away: under the floor upstairs, up the shaft in the hangar), a
// sliding gate that shuts the cage while the car is away, a call button on a post beside it. LIFT holds where it is
// (story/esmer202.js keeps it in the save). Twelve years on it is slow, and its lamp sputters on the way.
function liftCage(B, R, floor, at, button, mt, awayY) {
  const k = B.k, cw = 2.4, cd = 2.4;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.14, 3.6, 0.14, 0.02), mt.steel, at.x + sx * cw / 2, 1.8, at.z + sz * cd / 2);
  k.add(rbox(cw + 0.2, 0.14, cd + 0.2, 0.02), mt.teal, at.x, 3.62, at.z);
  for (const sx of [-1, 1]) { k.add(rbox(0.05, 2.6, cd, 0.01), MAT.flat('#3a4048', 0.6), at.x + sx * cw / 2, 1.3, at.z); B.col(at.x + sx * cw / 2, at.z, 0.08, cd / 2, 3.6, { noStand: true, seeThrough: true }); }
  const car = new THREE.Group(); B.group.add(car); car.position.set(at.x, 0, at.z);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; car.add(m); };
  add(new THREE.BoxGeometry(cw - 0.2, 0.12, cd - 0.2), MAT.tread('#8d8a9c'), 0, 0.04, 0);
  for (const sx of [-1, 1]) add(new THREE.BoxGeometry(0.06, 1.0, cd - 0.3), mt.steel, sx * (cw / 2 - 0.15), 0.6, 0);
  add(new THREE.BoxGeometry(cw - 0.3, 1.0, 0.06), mt.steel, 0, 0.6, -cd / 2 + 0.15);
  add(new THREE.BoxGeometry(cw - 0.3, 0.08, 0.08), mt.teal, 0, 1.1, -cd / 2 + 0.15);
  const gate = new THREE.Mesh(new THREE.BoxGeometry(cw, 2.6, 0.06), MAT.flat('#5a6068', 0.55)); gate.position.set(at.x, 1.3, at.z + cd / 2); gate.castShadow = true; B.group.add(gate);
  const gateCol = B.col(at.x, at.z + cd / 2, cw / 2, 0.1, 3.0, { noStand: true });
  k.add(pcyl(0.05, 0.06, 1.2, 8), mt.steel, button.x, 0.6, button.z);
  k.add(rbox(0.22, 0.3, 0.12, 0.02), mt.teal, button.x, 1.25, button.z);
  const lamp = new THREE.Mesh(sphere(0.05, 8, 6), MAT.glow('#ffd890', '#e8a030', 1.6)); lamp.position.set(button.x, 1.3, button.z + 0.07); B.group.add(lamp);
  const here = () => (LIFT.at === floor && !LIFT.target) || LIFT.target === floor;
  car.position.y = here() ? 0 : awayY;
  R.updaters.push((dt) => {
    if (LIFT.target && (LIFT.t -= dt) <= 0) { const to = LIFT.target; LIFT.target = null; liftSet(to); }
    const want = here() ? 0 : awayY, k2 = Math.min(1, dt * (LIFT.target ? 0.9 : 6));
    car.position.y += (want - car.position.y) * k2;
    car.visible = car.position.y > -2.5;
    const open = LIFT.at === floor && !LIFT.target;
    gate.position.x += ((open ? at.x + cw * 0.9 : at.x) - gate.position.x) * Math.min(1, dt * 4);
    gateCol.enabled = !open;
    lamp.visible = !LIFT.target || Math.sin(performance.now() / 70) * Math.sin(performance.now() / 231) > -0.2;   // (it sputters while the car moves)
  });
  R.e202 ??= { reads: [] };
  R.e202.lift = { floor, car: B.world(at.x, at.z), button: B.world(button.x, button.z), cage: { x0: B.cx + at.x - cw / 2, x1: B.cx + at.x + cw / 2, z0: B.cz + at.z - cd / 2, z1: B.cz + at.z + cd / 2 } };
}
const readAt = (B, R, id, x, z, r = 1.0, label = 'p_look', y = null) => { R.e202 ??= { reads: [] }; R.e202.reads.push({ id, ...B.world(x, z), r, label, y }); };
// (DOORS-2312: a way through a near rim: a low teal-capped post each side and a steel sill, the base's own frame cut low)
const nearPosts = (k, mt, x, z, w, ry) => k.at(x, 0, z, ry, () => {
  k.add(new THREE.BoxGeometry(w + 0.06, 0.05, 0.56), mt.steel, 0, 0.006, 0);
  for (const s of [-1, 1]) { k.add(new THREE.BoxGeometry(0.26, 0.86, 0.6), mt.teal, s * (w / 2 + 0.13), 0.43, 0); k.add(rbox(0.36, 0.1, 0.7, 0.03), mt.steel, s * (w / 2 + 0.13), 0.91, 0); }
});
const doorTo = (B, R, room, x, z, r, ex = {}) => R.exits.push({ ...B.world(x, z), r, room, ...ex });
const entry = (B, R, from, x, z, a) => { (R.entries ??= {})[from] = { ...B.world(x, z), a }; };

// 29 → the entrance hall: the round door in, the guard post on its raised floor (the stair to it fell in: a rubble
// ramp now), the lookout above it, the family's date racks by the door, a sealed bulkhead, the ways to the side rooms
function buildHall(scene, physics) {
  const S = EBR.hall, B = new RoomBuilder(scene, physics, 'esmerbase', EB.baseAt.x, EB.baseAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 22; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  B.shell({ floor: mt.dusty, slab: mt.rough, body: mt.wall, low: mt.low, rail: mt.teal, cap: mt.teal, H, t: 0.5, dado: 1.2, rimH: 0.5, rimMat: mt.rough, W: Wd, D,
    back: [{ at: S.door, w: 2.4, h: 3.0, y0: 0, kind: 'door', view: mt.dark }, { at: S.lobbyX, w: 2.2, h: 2.8, y0: 0, kind: 'door', view: mt.dark }],
    left: [{ at: S.dormZ, w: 2.2, h: 2.8, y0: 0, kind: 'door', view: mt.dark }] });
  R.exits.push({ ...B.world(S.door, BZ + 0.6), r: 0.9, to: 'e202-out' });
  R.spawn = { ...B.world(S.door, BZ + 2.4), a: 0 };
  doorTo(B, R, 'esmerlobby', S.lobbyX, BZ + 0.6, 0.9); entry(B, R, 'esmerlobby', S.lobbyX, BZ + 2.4, 0);
  doorTo(B, R, 'esmerdorm', LX + 0.6, S.dormZ, 0.9); entry(B, R, 'esmerdorm', LX + 2.4, S.dormZ, Math.PI / 2);
  // the round door's inner face, slid aside
  k.add(pcyl(1.1, 1.1, 0.2, 24), mt.steel, S.door + 1.9, 1.2, BZ + 0.16, 0, { rx: Math.PI / 2 }); B.col(S.door + 1.9, BZ + 0.16, 1.0, 0.12, 2.3, { noStand: true });
  // ---- the guard post (+2.6) in the far corner; its stair fell in: a ramp of rubble now. The lookout (+4.3) above it
  const G = S.post;
  plat(B, mt.rough, LX, G.x1, BZ, G.z1, G.y);
  k.add(rbox(G.x1 - LX, 0.08, G.z1 - BZ, 0.02), mt.steel, (LX + G.x1) / 2, G.y + 0.04, (BZ + G.z1) / 2);
  steps(B, mt.rough, G.x1 + 0.42 * 10, G.rampZ, -1, 0, 1.9, 0, G.y, { rise: 0.26, run: 0.42, rubble: true });   // (from the floor, west up to the post)
  plat(B, mt.rough, LX, LX + 2.4, BZ, BZ + 2.6, 4.3);
  steps(B, mt.steel, LX + 0.8, G.z1 - 0.5, 0, -1, 1.6, G.y, 4.3, { rise: 0.28, run: 0.42 });
  rail(B, mt.teal, LX, G.z1, G.x1, G.z1, G.y);
  rail(B, mt.teal, G.x1, BZ, G.x1, G.rampZ - 0.95, G.y); rail(B, mt.teal, G.x1, G.rampZ + 0.95, G.x1, G.z1, G.y);
  rail(B, mt.teal, LX + 2.4, BZ, LX + 2.4, BZ + 2.6, 4.3); rail(B, mt.teal, LX + 1.6, BZ + 2.6, LX + 2.4, BZ + 2.6, 4.3);
  // the watch desk on the post: its console still glows (the first discovery); a stool; the lookout's spyglass post
  k.add(rbox(2.2, 1.0, 0.8, 0.04), MAT.paint('#a8b0b0', 0.6), G.x1 - 1.5, G.y + 0.5, BZ + 0.6); k.add(rbox(2.0, 0.05, 0.7, 0.02), MAT.flat('#1a2228', 0.4), G.x1 - 1.5, G.y + 1.03, BZ + 0.6);
  k.add(plane(0.5, 0.3), MAT.glow('#6ad0c8', '#2a9a90', 0.9), G.x1 - 1.5, G.y + 1.07, BZ + 0.6, 0, { rx: -Math.PI / 2 });
  B.col(G.x1 - 1.5, BZ + 0.6, 1.1, 0.42, G.y + 1.0, { noStand: true });
  k.add(pcyl(0.22, 0.25, 0.5, 10), mt.steel, G.x1 - 1.5, G.y + 0.25, BZ + 1.7); B.ccol(G.x1 - 1.5, BZ + 1.7, 0.26, G.y + 0.5, { noStand: true });
  if (!E613) readAt(B, R, 'e202_log', G.x1 - 1.5, BZ + 1.9, 1.0, 'p_read', G.y);
  else consoleKeys(B, R, mt, G.x1 - 1.5, BZ + 0.6, G.y);
  k.add(pcyl(0.06, 0.06, 1.3, 8), mt.steel, LX + 0.6, 4.3 + 0.65, BZ + 0.6); k.add(pcyl(0.1, 0.08, 0.6, 10), mt.teal, LX + 0.6, 4.3 + 1.35, BZ + 0.85, 0, { rx: Math.PI / 2 });
  // ---- the family's date racks and jars by the round door: the hall's cool, used twelve years on
  for (const [rx, rz] of S.racks) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.06, 1.6, 0.06, 0.01), MAT.wood('dark'), rx + sx * 0.8, 0.8, rz + sz * 0.3);
    for (const yy of [0.4, 0.85, 1.3]) { k.add(rbox(1.7, 0.04, 0.66, 0.01), mt.plank, rx, yy, rz); for (let i = 0; i < 12; i++) k.add(sphere(0.045, 5, 4), MAT.flat('#4a2a18', 0.8), rx - 0.7 + (i % 6) * 0.28, yy + 0.05, rz - 0.15 + Math.floor(i / 6) * 0.3); }
    B.col(rx, rz, 0.88, 0.36, 1.6, { noStand: true });
  }
  for (const [jx, jz] of [[S.racks[0][0] + 1.4, S.racks[0][1] + 1.0], [S.racks[0][0] + 1.8, S.racks[0][1] + 0.6]]) { k.add(lathe([[0.01, 0], [0.18, 0.02], [0.24, 0.3], [0.16, 0.55], [0.1, 0.6]], 12), MAT.flat('#d8a080', 0.9), jx, 0, jz); B.ccol(jx, jz, 0.26, 0.6, { noStand: true }); }
  // ---- the sealed bulkhead in the left wall: welded shut (where it leads: open)
  if (!E613) {
    k.add(rbox(0.12, 2.8, 2.4, 0.03), mt.steel, LX + 0.07, 1.4, S.sealZ);
    for (let i = 0; i < 9; i++) k.add(sphere(0.05, 6, 4), MAT.flat('#4a4440', 0.6), LX + 0.15, 0.3 + i * 0.3, S.sealZ - 1.0 + (i % 2) * 2.0);
    for (const s of [-1, 1]) k.add(rbox(0.05, 0.06, 3.3, 0.01), MAT.flat('#4a4440', 0.6), LX + 0.15, 1.4, S.sealZ, 0, { rx: s * 0.86 });
    { const q = B.world(LX + 0.5, S.sealZ); quiet613(R, 'e202_bulkhead', q.x, q.z, null, { look: true }); }   // (DOORS-613 D3)
  } else bulkhead(B, R, mt, LX, S);   // (ESMER-613: bolted from this side, a way out; DOORS-613's line is for the welded one)
  // ---- twelve years: sand in from the door, dust in the corners, chalk tallies, things dropped
  drift(B, mt, S.door - 0.6, BZ + 1.4, 1.8, 1.0); drift(B, mt, -LX - 1.2, -BZ - 1.2, 1.6, 1.4, 0.2); drift(B, mt, LX + 1.6, -BZ - 1.4, 1.4, 1.2, 0.18);
  k.add(plane(1.6, 0.8), chalkMat(), S.lobbyX + 1.9, 1.7, BZ + 0.04);
  dropped(B, mt, 3.6, 3.2, 0.6);
  B.light('#a8c0d8', 3.5, 14, -5, 4.5, -4); B.light('#ffe0b0', 2.8, 11, S.door, 2.8, BZ + 2.6); B.light('#c8d8e0', 2.6, 12, 5, 3.5, 4);
  if (LS.on) lightPools(B.group, [{ x: S.door, z: BZ + 1.6, w: 2.4, d: 2.6, rect: true, col: '#fff0d8', k: 0.32 }]);
  return B.finish();
}

// ESMER-613: the watch desk's console. Its word over the screen, in Esmer letters, blinking until the keys are pressed in
// the order of the child's drawing (story/esmer202.js), then still and bright (SEAL.solved); four picture keys in a row
// before it: a square, a circle, a wave, a lamp. One small mesh for the word, one for the keys (no batch: the word blinks).
let _word = null;
const wordTex = () => (_word ??= canvasTex(256, 96, (x, w, h) => {
  x.clearRect(0, 0, w, h); x.strokeStyle = '#d8fff8'; x.lineWidth = 7; x.lineCap = 'round';
  // (made-up glyphs: hooks, rings and bars; nobody here reads them)
  const G = [(o) => { x.beginPath(); x.moveTo(o, 70); x.lineTo(o, 26); x.quadraticCurveTo(o + 22, 14, o + 30, 34); x.stroke(); },
    (o) => { x.beginPath(); x.arc(o + 16, 48, 17, 0.4, 5.9); x.stroke(); x.beginPath(); x.moveTo(o + 16, 48); x.lineTo(o + 34, 48); x.stroke(); },
    (o) => { x.beginPath(); x.moveTo(o, 28); x.lineTo(o + 30, 28); x.moveTo(o + 15, 28); x.lineTo(o + 15, 70); x.lineTo(o + 30, 62); x.stroke(); },
    (o) => { x.beginPath(); x.arc(o + 15, 36, 9, 0, 7); x.stroke(); x.beginPath(); x.moveTo(o + 4, 70); x.lineTo(o + 26, 70); x.stroke(); }];
  [0, 1, 2, 1, 3, 0].forEach((k, i) => G[k](22 + i * 36));
}));
function consoleKeys(B, R, mt, cx, cz, y) {
  const word = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.19), new THREE.MeshBasicMaterial({ map: wordTex(), transparent: true, depthWrite: false, toneMapped: false }));
  word.position.set(cx, y + 1.082, cz); word.rotation.x = -Math.PI / 2; B.group.add(word);
  // the keys: four worn squares on the desk's near edge, each with its picture
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.2), MAT.map(canvasTex(256, 64, (x, w, h) => {
    x.fillStyle = '#1a2228'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 4; i++) {
      const o = 8 + i * 62; x.fillStyle = '#8a9498'; x.fillRect(o, 6, 54, 52); x.strokeStyle = '#2a3238'; x.lineWidth = 4; x.fillStyle = '#2a3238';
      if (i === 0) x.strokeRect(o + 14, 18, 26, 26);
      else if (i === 1) { x.beginPath(); x.arc(o + 27, 32, 14, 0, 7); x.stroke(); }
      else if (i === 2) { x.beginPath(); x.moveTo(o + 8, 34); for (let k = 0; k <= 4; k++) x.quadraticCurveTo(o + 12 + k * 9, k % 2 ? 44 : 22, o + 17 + k * 9, 34); x.stroke(); }
      else { x.beginPath(); x.arc(o + 27, 28, 8, 0, 7); x.fill(); x.fillRect(o + 22, 38, 10, 8); for (let k = 0; k < 6; k++) { const a = k * 1.05; x.beginPath(); x.moveTo(o + 27 + Math.cos(a) * 12, 28 + Math.sin(a) * 12); x.lineTo(o + 27 + Math.cos(a) * 17, 28 + Math.sin(a) * 17); x.stroke(); } }
    }
  }), 0.7));
  keys.position.set(cx, y + 1.064, cz + 0.24); keys.rotation.x = -Math.PI / 2; B.group.add(keys);
  let ph = 0;
  R.updaters.push((dt) => {
    ph += dt;
    word.material.opacity = SEAL.solved ? 1 : (Math.sin(ph * 5.5) > -0.3 ? 0.85 : 0.12);   // (blinking, as the log's last entry; still once solved)
  });
  R.e202 ??= { reads: [] };
  R.e202.console = { ...B.world(cx, cz + 1.3), r: 1.0, y };
}

// ESMER-613: the hall's bulkhead, bolted from this side (where it leads: the long passage up to the Hacienda's yard, the
// iron door there). Two heavy bolts across its edge into keepers on the wall; drawn (story/esmer202.js, flag e613_bolt),
// they slide back, then the plate slides aside along the wall on the dark passage, and its exit is there ('e613-yard').
// SEAL.open says which; the room's updater follows it (a load, a new game: at once, without the slide).
function bulkhead(B, R, mt, LX, S) {
  const k = B.k, z0 = S.sealZ, x = LX + 0.07, iron = MAT.flat('#4a4440', 0.6);
  // the frame round it, the keepers the bolts shoot into, and the dark passage behind it (seen once it is open)
  // (no post on its far side: the plate slides past there)
  k.add(rbox(0.1, 0.14, 2.7, 0.02), mt.teal, LX + 0.05, 2.87, z0); k.add(rbox(0.1, 2.94, 0.14, 0.02), mt.teal, LX + 0.05, 1.47, z0 + 1.27);
  for (const y of [0.9, 1.9]) k.add(rbox(0.16, 0.2, 0.2, 0.02), iron, LX + 0.12, y, z0 + 1.42);
  k.add(plane(2.3, 2.75), mt.dark, LX + 0.02, 1.38, z0, Math.PI / 2);
  // the plate and its bolts: one group, slid along the wall
  const door = new THREE.Group(); door.position.set(x, 0, z0); B.group.add(door);
  const add = (geo, mat, px, py, pz) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; door.add(m); return m; };
  add(new THREE.BoxGeometry(0.12, 2.8, 2.4), mt.steel, 0, 1.4, 0);
  for (const y of [0.5, 2.3]) add(new THREE.BoxGeometry(0.03, 0.08, 2.2), mt.seam, 0.07, y, 0);
  const bolts = [0.9, 1.9].map((y) => { const b = new THREE.Group(); b.position.set(0.12, y, 0); door.add(b);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.9), mt.teal); bar.castShadow = true; b.add(bar);
    const knob = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), iron); knob.position.set(0.06, 0, -0.25); b.add(knob);
    for (const gz of [0.4, 0.85]) { const g = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.16, 0.1), iron); g.position.set(0.1, y, gz); door.add(g); }
    return b; });
  const SHUT = 1.0, BACK = 0.45, AWAY = -2.25;   // (-2.25: clear of the guard post's rail at z −3)
  const exit = { ...B.world(LX + 0.6, z0), r: 0.9, to: 'e613-yard' };
  let t = SEAL.open ? 1 : 0;
  const pose = () => {
    const bt = Math.min(1, t / 0.3), pt = Math.max(0, (t - 0.3) / 0.7), e = pt * pt * (3 - 2 * pt);
    for (const b of bolts) b.position.z = SHUT + (BACK - SHUT) * bt;
    door.position.z = z0 + AWAY * e;
    const i = R.exits.indexOf(exit), on = t >= 1;
    if (on && i < 0) R.exits.push(exit); else if (!on && i >= 0) R.exits.splice(i, 1);
  };
  pose();
  R.updaters.push((dt) => {
    const want = SEAL.open ? 1 : 0;
    if (t === want) return;
    t = want > t ? Math.min(1, t + dt / 1.6) : 0;   // (drawn: the bolts, then the slide; a load back to before: shut at once)
    pose();
  });
  R.e202 ??= { reads: [] };
  R.e202.seal = { ...B.world(LX + 1.0, z0), r: 1.3, snap() { t = SEAL.open ? 1 : 0; pose(); } };
}

// 25 → the dormitory, a dead end: bunks on a dais, one still made; lockers, one with a child's chalk drawing (the second
// discovery); a loft of shelves out of reach; its back corner caved in (rock and sand fill it)
function buildDorm(scene, physics) {
  const S = EBR.side, B = new RoomBuilder(scene, physics, 'esmerdorm', EB.dormAt.x, EB.dormAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 15; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  B.shell({ floor: mt.dusty, slab: mt.rough, body: mt.wall, low: mt.low, rail: mt.teal, cap: mt.teal, H, t: 0.5, dado: 1.2, rimH: 0.5, rimMat: mt.rough, W: Wd, D, rimGapsE: [{ z: 0, w: 2.2 }] });
  if (FARDOORS2312) nearPosts(k, mt, -LX + 0.25, 0, 2.2, Math.PI / 2);
  doorTo(B, R, 'esmerbase', -LX - 0.6, 0, 0.9); entry(B, R, 'esmerbase', -LX - 2.4, 0, -Math.PI / 2);
  R.spawn = { ...B.world(-LX - 2.4, 0), a: -Math.PI / 2 };
  if (!FARDOORS2312) k.add(rbox(0.06, 0.02, 2.2, 0.01), mt.dark, -LX - 0.1, 0.01, 0);   // (the way back: a dark sill in the near rim)
  // the bunks' dais (+0.9) along the back wall, two steps up across its front
  const dz1 = BZ + 3.4;
  plat(B, mt.rough, LX, 2.0, BZ, dz1, 0.9); deck(B, mt, LX, 2.0, BZ, dz1, 0.9);
  steps(B, mt.steel, -1.6, dz1 + 0.84, 0, -1, 3.0, 0, 0.9, { rise: 0.3, run: 0.42, inside: 1 });
  rail(B, mt.teal, LX, dz1, -3.1, dz1, 0.9); rail(B, mt.teal, -0.1, dz1, 2.0, dz1, 0.9); rail(B, mt.teal, 2.0, BZ, 2.0, dz1, 0.9);
  for (const bx of [LX + 1.1, LX + 3.2]) {
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.06, 2.0, 0.06, 0.01), mt.steel, bx + sx * 0.42, 0.9 + 1.0, BZ + 1.4 + sz * 0.95);
    for (const yy of [0.45, 1.45]) k.add(rbox(0.9, 0.06, 1.95, 0.01), mt.steel, bx, 0.9 + yy, BZ + 1.4);
    B.col(bx, BZ + 1.4, 0.48, 1.0, 0.9 + 2.0, { noStand: true });
  }
  k.add(rbox(0.82, 0.14, 1.8, 0.05), MAT.flat('#8a6a5a', 0.95), LX + 1.1, 0.9 + 0.55, BZ + 1.4);   // (the one still made)
  k.add(rbox(0.4, 0.12, 0.3, 0.04), MAT.flat('#e8e2d4', 0.95), LX + 1.1, 0.9 + 0.66, BZ + 0.65);
  // lockers on the left wall; the middle one has the drawing
  for (const lz of [0.6, 1.25, 1.9]) k.add(rbox(0.5, 2.0, 0.6, 0.02), MAT.paint('#7a8a88', 0.6), LX + 0.3, 1.0, lz);
  B.col(LX + 0.3, 1.25, 0.26, 0.95, 2.0, { noStand: true });
  const drawing = MAT.map(canvasTex(128, 160, (x, w, h) => {
    x.fillStyle = '#5a6a70'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f8f8f0'; x.lineWidth = 4;
    x.strokeRect(24, 108, 80, 28); x.beginPath(); x.ellipse(64, 60, 34, 12, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(64, 50, 12, Math.PI, 0); x.stroke();
    x.fillStyle = '#ffe080'; x.beginPath(); x.arc(108, 96, 7, 0, 7); x.fill(); x.strokeStyle = '#ffe080'; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(108 + Math.cos(i) * 10, 96 + Math.sin(i) * 10); x.lineTo(108 + Math.cos(i) * 16, 96 + Math.sin(i) * 16); x.stroke(); }
    // ESMER-613: two chalk arrows, the pad up to the ship, the ship on to the lamp (the console's order)
    if (E613) { x.strokeStyle = '#f8f8f0'; x.lineWidth = 3; for (const [ax, ay, bx, by] of [[20, 104, 26, 74], [100, 62, 106, 82]]) { x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); const a = Math.atan2(by - ay, bx - ax); for (const s of [-0.5, 0.5]) { x.moveTo(bx, by); x.lineTo(bx - Math.cos(a + s) * 8, by - Math.sin(a + s) * 8); } x.stroke(); } }
  }), 0.9);
  k.add(plane(0.42, 0.52), drawing, LX + 0.56, 1.25, 1.25, Math.PI / 2);
  readAt(B, R, E613 ? 'e613_drawing' : 'e202_drawing', LX + 1.3, 1.25, 0.9, 'p_look');
  // the loft (+4.7): shelves along the left wall's top, crates on them (out of reach)
  k.add(rbox(1.4, 0.12, D - 1.0, 0.02), mt.steel, LX + 0.7, 4.7, 0.5); for (const z of [-2.5, 0.5, 3.5]) k.add(rbox(0.9, 0.7, 0.9, 0.03), mt.plank, LX + 0.6, 4.7 + 0.41, z);
  for (const z of [-1.5, 2.6, 4.8]) k.add(rbox(0.08, 4.7, 0.08, 0.01), mt.steel, LX + 1.35, 2.35, z);
  // the back right corner fell in: rock and sand (blocked) (DESERTROOMS-2112: the mesa's own sandstone, not the rubble's dark stones)
  const fallen = MAT.stone('sand', 1);
  for (let i = 0; i < 9; i++) { const a = i * 0.7; k.add(rbox(0.8 + (i % 3) * 0.3, 0.5 + (i % 4) * 0.35, 0.7 + (i % 2) * 0.4, 0.12), DESERTROOMS2112 ? fallen : mt.rough, -LX - 1.6 + Math.cos(a) * 1.1, 0.3 + (i % 3) * 0.35, BZ + 1.6 + Math.sin(a) * 1.0, a); }
  drift(B, mt, -LX - 1.5, BZ + 2.4, 2.2, 1.8, 0.7);
  B.col(-LX - 1.6, BZ + 1.8, 1.6, 1.8, 1.6, { noStand: true });
  drift(B, mt, -0.5, 3.6, 1.4, 1.0, 0.12);
  dropped(B, mt, 1.2, 2.4, -0.4);
  B.light('#d8c8a8', 2.4, 10, -2, 3.0, -1); B.light('#a8c0d8', 2.0, 9, 2.5, 3.0, 2.5);
  return B.finish();
}

// 30 → the lobby, the way on: the lift (its car slow, its lamp sputtering), the service stair down on a dais, a gantry
function buildLobby(scene, physics) {
  const S = EBR.side, L = EBR.lobby, B = new RoomBuilder(scene, physics, 'esmerlobby', EB.lobbyAt.x, EB.lobbyAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 15; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  B.shell({ floor: mt.dusty, slab: mt.rough, body: mt.wall, low: mt.low, rail: mt.teal, cap: mt.teal, H, t: 0.5, dado: 1.2, rimH: 0.5, rimMat: mt.rough, W: Wd, D, rimGaps: [{ x: 0, w: 2.4 }] });
  if (FARDOORS2312) nearPosts(k, mt, 0, -BZ + 0.25, 2.4, 0);
  doorTo(B, R, 'esmerbase', 0, -BZ - 0.5, 0.9); entry(B, R, 'esmerbase', 0, -BZ - 2.4, Math.PI);
  R.spawn = { ...B.world(0, -BZ - 2.4), a: Math.PI };
  // the stair's dais (+0.9) in the back left, three steps up; the stairwell down on it (to the hangar's gallery)
  const dz1 = BZ + 3.4;
  plat(B, mt.rough, LX, -0.4, BZ, dz1, 0.9); deck(B, mt, LX, -0.4, BZ, dz1, 0.9);
  steps(B, mt.steel, -2.4, dz1 + 1.26, 0, -1, 2.6, 0, 0.9, { rise: 0.3, run: 0.42 });
  rail(B, mt.teal, LX, dz1, -3.7, dz1, 0.9); rail(B, mt.teal, -1.1, dz1, -0.4, dz1, 0.9); rail(B, mt.teal, -0.4, BZ, -0.4, dz1, 0.9);
  const st = L.stair;
  k.add(rbox(1.9, 0.04, 2.6, 0.01), mt.dark, st.x, 0.92, st.z);
  for (let i = 0; i < 5; i++) k.add(rbox(1.6, 0.05, 0.3, 0.02), mt.sand, st.x, 0.96 - i * 0.008, st.z + 1.0 - i * 0.46);
  for (const s of [-1, 1]) { k.add(rbox(0.2, 0.9, 2.7, 0.04), mt.wall, st.x + s * 1.05, 0.9 + 0.45, st.z); B.col(st.x + s * 1.05, st.z, 0.12, 1.35, 1.8, { noStand: true }); }
  doorTo(B, R, 'esmerhangar', st.x, st.z - 0.7, 0.75, { y: 0.9 }); entry(B, R, 'esmerhangar', st.x + 2.2, st.z + 0.6, Math.PI / 2);
  // the lift against the back wall, its button by it
  liftCage(B, R, 'upper', L.lift, L.button, mt, -3.6);
  // the gantry (+4.7) along the right of the back wall: a walkway's frame, out of reach
  k.add(rbox(4.0, 0.12, 1.2, 0.02), mt.steel, 3.2, 4.7, BZ + 0.6); for (const x of [1.4, 5.0]) k.add(rbox(0.08, 4.7, 0.08, 0.01), mt.steel, x, 2.35, BZ + 1.15);
  rail(B, mt.teal, 1.2, BZ + 1.2, 5.2, BZ + 1.2, 4.7);
  // twelve years: dust, chalk tallies by the lift, a sack and a toolbox left
  drift(B, mt, 3.5, 3.2, 1.6, 1.3, 0.14); drift(B, mt, LX + 1.0, 3.5, 1.0, 1.6, 0.16);
  k.add(plane(1.4, 0.7), chalkMat(), L.lift.x - 2.2, 1.9, BZ + 0.04);
  k.add(rbox(0.7, 0.32, 0.36, 0.03), MAT.paint('#a83a32', 0.6), 4.0, 0.16, 1.6, 0.3); B.col(4.0, 1.6, 0.4, 0.25, 0.32, { noStand: true });
  dropped(B, mt, -2.6, 2.4, 1.2);
  B.light('#a8c0d8', 2.6, 10, 1, 3.4, -1); B.light('#ffd8a8', 1.8, 8, L.lift.x, 3.0, L.lift.z + 1.6);
  return B.finish();
}

// 32 → the hangar, the tall hall: the grounded shuttle on its launch dais under the launch shaft (its top the X lid on
// the mesa; daylight and sand come down it, and plants grow in the light), the gallery the stair comes in on (+5.2) and
// its long stair down, the lift's cage, crates (some pried open), a hull panel taken off and left
function buildHangar(scene, physics) {
  const S = EBR.hangar, B = new RoomBuilder(scene, physics, 'esmerhangar', EB.hangarAt.x, EB.hangarAt.z);
  const R = B.room, k = B.k, mt = stdMats(), { W: Wd, D, H } = S, BZ = -D / 2, LX = -Wd / 2;
  R.view = 30; R.follow = 0.35; R.music = 'cave'; R.cave = true;
  B.shell({ floor: MAT.stone('grey', 4), slab: mt.rough, body: mt.rough, low: MAT.stone('grey', 2), rail: mt.teal, cap: mt.teal, H, t: 0.7, dado: 1.4, rimH: 0.6, rimMat: mt.rough, W: Wd, D,
    back: [{ at: S.galleryDoor, w: 2.2, h: 2.8, y0: S.gallery.y, kind: 'door', view: mt.dark }] });
  // ---- the gallery (+5.2) along the back wall, the way in from the lobby's stair; its long stair down the left wall
  const Gy = S.gallery.y, gz1 = BZ + S.gallery.d;
  plat(B, mt.rough, LX, S.gallery.x1, BZ, gz1, Gy);
  k.add(rbox(S.gallery.x1 - LX, 0.08, S.gallery.d, 0.02), mt.steel, (LX + S.gallery.x1) / 2, Gy + 0.04, (BZ + gz1) / 2);
  const foot = steps(B, mt.steel, LX + 0.85, gz1 + 0.42 * Math.ceil(Gy / 0.29), 0, -1, 1.7, 0, Gy, { rise: 0.29, run: 0.42 });
  rail(B, mt.teal, LX + 1.7, gz1, S.gallery.x1, gz1, Gy); rail(B, mt.teal, S.gallery.x1, BZ, S.gallery.x1, gz1, Gy);
  { // the stair's open side: a sloping rail, and a tall see-through guard so he never steps off its high part
    const n = Math.ceil(Gy / 0.29), z0 = gz1 + 0.42 * n, L = 0.42 * n, ang = Math.atan2(Gy, L);
    k.add(rbox(0.06, 0.06, Math.hypot(L, Gy), 0.01), mt.teal, LX + 1.75, Gy / 2 + 0.95, (z0 + gz1) / 2, 0, { rx: ang });
    for (let i = 2; i < n; i += 3) k.add(rbox(0.06, 0.95, 0.06, 0.01), mt.teal, LX + 1.75, Gy * (i + 1) / n + 0.47, z0 - 0.42 * (i + 0.5));
    if (POSTS) k.add(rbox(0.06, 0.98, 0.06, 0.01), mt.teal, LX + 1.75, 0.49, z0 - 0.03);   // (POSTS-2612: the rail's end on a post, solid to its end)
    { const e = POSTS ? z0 : z0 - 1.2; B.col(LX + 1.75, (gz1 + e) / 2, 0.06, (e - gz1) / 2, Gy + 1.0, { noStand: true, seeThrough: true }); }
  }
  doorTo(B, R, 'esmerlobby', S.galleryDoor, BZ + 0.6, 0.8, { y: Gy }); entry(B, R, 'esmerlobby', S.galleryDoor, BZ + 1.9, 0);
  void foot;
  // ---- the launch shaft: its back half against the far wall, rising past the room's top (to the lid on the mesa)
  const sh = S.shaft, sz0 = BZ + sh.r;
  k.add(new THREE.CylinderGeometry(sh.r, sh.r, H + 3, 28, 1, true, Math.PI / 2, Math.PI), MAT.flat('#7a7e84', 0.9, { side: THREE.DoubleSide }), sh.x, (H + 3) / 2, sz0);
  for (let i = 0; i < 4; i++) k.add(torus(sh.r - 0.05, 0.09, 6, 28, Math.PI), mt.teal, sh.x, 2.2 + i * 2.6, sz0, 0, { rx: -Math.PI / 2, rz: Math.PI });
  k.add(torus(sh.r - 0.1, 0.18, 8, 32), mt.teal, sh.x, 0.06, sz0, 0, { rx: -Math.PI / 2 });
  for (let i = 0; i < 3; i++) k.add(rbox(1.6, 0.08, 1.4, 0.02), mt.steel, sh.x - 1.6 + i * 1.6, H + 2.0 - i * 0.4, BZ + 1.0 + (i % 2) * 0.5, 0, { rx: 0.9 + i * 0.25 });
  for (let i = 0; i <= 6; i++) { const th = Math.PI / 2 + (i / 6) * Math.PI; B.ccol(sh.x + (sh.r + 0.2) * Math.sin(th), sz0 + (sh.r + 0.2) * Math.cos(th), 0.4, H, { noStand: true }); }
  for (const s of [-1, 1]) k.add(rbox(0.07, H + 2.8, 0.07, 0.01), mt.steel, S.ladder.x + s * 0.28, (H + 2.8) / 2, BZ + 0.25);
  for (let i = 0; i < 36; i++) k.add(rbox(0.56, 0.04, 0.04, 0.01), mt.steel, S.ladder.x, 0.3 + i * 0.35, BZ + 0.25);
  R.exits.push({ ...B.world(S.ladder.x, BZ + 0.9), r: 0.8, to: 'e202-hatch-out' });
  readAt(B, R, 'e202_shaft', sh.x - 1.6, BZ + 2.0, 1.0);
  // sand that came down the shaft, and what grows in its light
  drift(B, mt, sh.x + 0.6, sz0 - 0.4, 2.2, 1.6, 0.22);
  for (let i = 0; i < 9; i++) { const a = i * 2.39, r = 0.5 + (i % 4) * 0.45; const px = sh.x + 0.5 + Math.cos(a) * r, pz = sz0 - 0.3 + Math.sin(a) * r * 0.7;
    k.add(new THREE.ConeGeometry(0.16 + (i % 3) * 0.06, 0.5 + (i % 3) * 0.25, 5), MAT.flat(i % 2 ? '#6a8a4a' : '#8aa058', 0.9), px, 0.25 + (i % 3) * 0.12, pz, a); }
  lightShaft(B, R, sh.x, sz0, H);
  // ---- the shuttle on its launch dais (+0.45, one step): a round lens of a hull on three legs, one buckled; seams, a
  // dim light under it still on; one hull panel off (scavengers) and left by the crates. Our own shape.
  const s = S.ship;
  k.add(pcyl(4.3, 4.4, 0.45, 40), mt.rough, s.x, 0.225, s.z); B.ccol(s.x, s.z, 4.3, 0.45);
  k.add(torus(4.3, 0.06, 6, 48), mt.teal, s.x, 0.45, s.z, 0, { rx: -Math.PI / 2 });
  if (SHIP102.on) {
    // ORDER-102: the shuttle rebuilt in Blender (shuttle.js), grounded here on its dais, leaning a little where a leg gave
    const ship = esmerShuttle({ landed: true });
    ship.position.set(B.cx + s.x, 0.45, B.cz + s.z); ship.rotation.set(0, 0.4, 0.035);
    B.group.add(ship);
    k.at(s.x, 0.45, s.z, 0.4, () => {
      k.add(rbox(1.2, 0.06, 2.0, 0.02), mt.gold, -2.4, 0.5, -0.6, 0.5, { rx: 0.45 });   // (the hull panel scavengers took off, by the crates)
      k.add(sphere(0.09, 10, 8), MAT.glow('#ffb860', '#ff9a30', 1.4), 0, 0.88, 0);   // (a dim light under it, still on)
    });
  } else {
    k.at(s.x, 0.45, s.z, 0.4, () => {
      k.add(new THREE.LatheGeometry([[0.01, 0.9], [1.6, 0.95], [2.7, 1.3], [3.1, 1.75], [2.8, 2.15], [1.8, 2.45], [0.01, 2.55]].map(([a, b]) => new THREE.Vector2(a, b)), 36), mt.ivory, 0, 0, 0);
      k.add(torus(3.07, 0.12, 8, 44), mt.teal, 0, 1.75, 0, 0, { rx: Math.PI / 2 });
      for (const [r, y] of [[2.6, 2.08], [1.9, 2.36], [2.45, 1.22]]) k.add(torus(r, 0.025, 4, 40), mt.seam, 0, y, 0, 0, { rx: Math.PI / 2 });   // (the plates' seams)
      for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.add(rbox(1.4, 0.03, 0.04, 0.01), mt.seam, Math.cos(a) * 2.35, 2.2, Math.sin(a) * 2.35, -a, { rz: -0.32 }); }
      k.add(new THREE.SphereGeometry(1.0, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), MAT.flat('#5a7078', 0.35, { metalness: 0.3 }), 0.9, 2.35, 0.3);
      k.add(rbox(0.9, 0.05, 0.7, 0.02), mt.dark, -1.9, 2.24, 1.2, 0.6, { rz: 0.3 });   // (where a hull panel was taken off)
      for (let i = 0; i < 3; i++) {
        const a = i * Math.PI * 2 / 3 + 0.3, bent = i === 1, lx = Math.cos(a) * 2.0, lz = Math.sin(a) * 2.0;
        k.add(pcyl(0.1, 0.12, 1.2, 8), mt.steel, lx * (bent ? 1.05 : 1), bent ? 0.45 : 0.6, lz * (bent ? 1.05 : 1), 0, { rx: bent ? 0.7 : 0, rz: bent ? -0.5 : 0 });
        k.add(pcyl(0.32, 0.36, 0.1, 12), mt.steel, lx * 1.1, 0.05, lz * 1.1);
      }
      k.add(rbox(1.2, 0.06, 2.0, 0.02), mt.gold, -2.4, 0.5, -0.6, 0.5, { rx: 0.45 });
      k.add(sphere(0.09, 10, 8), MAT.glow('#ffb860', '#ff9a30', 1.4), 0, 0.88, 0);   // (a dim light under it, still on)
    });
  }
  const dim = glowSprite('#ffb070', 1.4, 0.5); dim.position.set(B.cx + s.x, 1.25, B.cz + s.z); B.group.add(dim);
  B.ccol(s.x, s.z, 3.1, 3.0, { noStand: true });
  readAt(B, R, 'e202_shuttle', s.x - 2.6, s.z + 3.8, 1.2);
  // ---- crates along the right side, some pried open; the hull panel leaning on them; chalk tallies
  for (const [cx, cz, ry, lid] of [[7.8, 1.0, 0, 1], [8.8, 0.9, 0.1, 0], [8.1, 2.1, 0.2, 1], [8.2, 6.0, -0.1, 0], [7.2, 7.0, 0.3, 1], [8.6, 7.8, 0, 1]]) {
    k.add(rbox(1.0, 0.85, 1.0, 0.03), mt.plank, cx, 0.43, cz, ry);
    if (!lid) { k.add(rbox(1.05, 0.06, 1.05, 0.02), mt.plank, cx + 0.5, 0.06, cz + 0.6, ry + 0.7); }
    B.col(cx, cz, 0.53, 0.53, 0.9, { rot: ry, noStand: true });
  }
  k.add(rbox(1.0, 0.85, 1.0, 0.03), mt.plank, 8.3, 1.3, 1.3, 0.2);
  if (PLACES) { k.add(rbox(1.3, 0.05, 1.0, 0.02), mt.ivory, 7.07, 0.565, 1.0, 0, { rz: 1.0 }); B.col(7.02, 1.0, 0.3, 0.5, 1.1, { noStand: true }); }   // (PLACES-2512: it stood on its corner by itself)
  else { k.add(rbox(1.3, 0.05, 1.0, 0.02), mt.ivory, 7.0, 0.55, 3.2, 0.3, { rz: 1.2 }); B.col(7.0, 3.2, 0.35, 0.6, 1.1, { noStand: true }); }
  k.add(plane(1.8, 0.9), chalkMat(), LX + 0.05, 2.0, 4.0, Math.PI / 2);
  drift(B, mt, -2.0, 8.0, 2.2, 1.4, 0.16); drift(B, mt, 8.6, -4.0, 1.0, 2.0, 0.14);
  dropped(B, mt, -4.0, 4.5, 2.2);
  // ---- the lift's cage (its car up the shaft while it is upstairs)
  liftCage(B, R, 'lower', S.lift, S.button, mt, 4.6);
  k.add(rbox(2.6, 0.12, 2.6, 0.02), mt.teal, S.lift.x, H - 0.1, S.lift.z);
  R.spawn = { ...B.world(S.fromHatch.x, S.fromHatch.z), a: S.fromHatch.a };
  B.light('#a8c4e0', 3.5, 18, -4, 6, 0); B.light('#d8c8a8', 2.6, 14, 6, 4, 5);
  return B.finish();
}

// the light down the shaft: crossed soft quads (additive, the pools' kind of material: no new program), dust motes
// drifting in it (points, additive), a pool of daylight on the floor (lightspec.js lightPools), one real light
let _beamTex = null;
function beamTex() {
  if (_beamTex) return _beamTex;
  _beamTex = canvasTex(64, 256, (x, w, h) => {
    const im = x.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = Math.abs((i + 0.5) / w * 2 - 1), v = j / h, a = Math.pow(Math.max(0, 1 - u), 1.8) * (0.25 + 0.75 * Math.pow(1 - v, 0.6)) * Math.min(1, v * 6 + 0.4);
      const o = (j * w + i) * 4; im.data[o] = 255; im.data[o + 1] = 244; im.data[o + 2] = 214; im.data[o + 3] = Math.round(a * 255);
    }
    x.putImageData(im, 0, 0);
  });
  return _beamTex;
}
function lightShaft(B, R, x, z, H) {
  const mat = new THREE.MeshBasicMaterial({ map: beamTex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, opacity: 0.5, fog: false });
  mat.userData.noShadow = true;
  const g = new THREE.Group(); g.position.set(x, 0, z + 0.4); B.group.add(g);
  for (let i = 0; i < 3; i++) {
    const q = new THREE.Mesh(new THREE.PlaneGeometry(3.4, H + 1.5), mat); q.position.y = (H + 1.5) / 2; q.rotation.y = (i * Math.PI) / 3; q.rotation.z = 0.05;
    q.castShadow = false; q.receiveShadow = false; q.renderOrder = 3; g.add(q);
  }
  // dust motes: a few dozen points rising and falling slowly in the beam
  const N = 60, pos = new Float32Array(N * 3), seed = [];
  for (let i = 0; i < N; i++) { const a = i * 2.399, r = Math.sqrt((i + 0.5) / N) * 1.4; seed.push([Math.cos(a) * r, Math.sin(a) * r, ((i * 0.618) % 1) * H, 0.08 + (i % 5) * 0.03]); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm2 = new THREE.PointsMaterial({ color: '#fff2d0', size: 0.07, sizeAttenuation: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
  const motes = new THREE.Points(pg, pm2); motes.frustumCulled = false; g.add(motes);
  let t = 0;
  const step = (dt) => {
    t += dt;
    for (let i = 0; i < N; i++) { const [sx, sz, sy, v] = seed[i], y = (sy + t * v) % H; pos[i * 3] = sx + Math.sin(t * 0.3 + i) * 0.15; pos[i * 3 + 1] = y; pos[i * 3 + 2] = sz + Math.cos(t * 0.27 + i * 1.3) * 0.15; }
    pg.attributes.position.needsUpdate = true;
  };
  step(0); R.updaters.push(step);
  if (LS.on) lightPools(B.group, [{ x, z: z + 0.6, w: 4.6, d: 4.0, col: '#fff0d0', k: 0.5 }]);
  B.light('#fff0d0', 6, 16, x, H - 1, z + 1.0);
  const glow = glowSprite('#fff0c8', 4.0, 0.3); glow.position.set(B.cx + x, H - 0.4, B.cz + z); B.group.add(glow);
}

export function buildEsmerBase(scene, physics) {
  return { esmerbase: buildHall(scene, physics), esmerdorm: buildDorm(scene, physics), esmerlobby: buildLobby(scene, physics), esmerhangar: buildHangar(scene, physics) };
}
