// WORLD-167t (docs/lba-maturity/WORLD-167t.md; the owner, 17.12: "in the open world everything in the right place and
// not just thrown around, compared to the original LBA2"): eight spots on Desert Island and Citadel that read as dropped
// rather than placed, each finished where it stands. On by default; `?world167=old` gives the islands as before, exactly
// (every change below is behind W167T; the random draws of the scatters are the same either way).
//
//   1  the condenser hall  FunFrock's buried hall on the beach (desert.js RUINS, chapter 5): an open black doorway, a
//                          leaf ajar and two vent pipes leaning into its walls. Now its rusted steel door is shut, a
//                          wheel on it, behind the drift that buries it ("a rusted door with a wheel. It turns.": the
//                          dig opens it, story/steam.js setDrift); the vents stand upright against its side walls,
//                          strapped to them, their plumes from their tops
//   2  the mesa's top      Bald Mountain's old concrete (esmer202.js): the sand was five flat discs with hard edges, one
//                          over the rim. Now low drifts that run out to nothing, banked behind the family's board, round
//                          two landing posts' feet, in the lid's corners
//   3  Tali's court        its two whitewashed blocks (the pool mask's bodies 46, desertold.js): blank boxes from behind.
//                          Now the pupils' stores: a planked door on each back face, padlocked, and a shuttered window
//   4  Hesk's spare gear   barrels, crates and a sack left in the open where the yacht's berth was before it moved, a
//                          rolled sail across a ridge: now stacked at the yacht's camp stop (Hesk's deliveries to Ilka's
//                          camp, desert.js ENDS.camp), the sail gone with the yacht; and no saguaro without an arm
//   5  the glider field    a pine stood under the glider's west wing tip (world.js scatter): 3.2 m north, clear of it
//   6  the depot's fence   the main crossed the east fence 0.5 m over its rail, unsupported: a framed crossing in the
//                          fence line carries it, a saddle under it and a collar round it
//   7  the asylum's hut    its block and roof ran 10–25 cm into the old fort's east wall: 0.4 m narrower on that side,
//                          clear of the wall (the door, its trigger and the collider as they were)
//   8  the School's mask   seen from the ridge behind, its pale back stood bare in the sand: three of the island's boulders against it now,
//                          the mask set into the canyon's end (its face, door and place unchanged)
// Our own geometry. Every place in its region's own frame (desert-local metres, Citadel's world metres).
import * as THREE from 'three';
import { tm, pm, cached, bbox, cyl, member, Batch, TILE } from './kit.js';
import { quiet613 } from './doors613.js';
import './text/world167t.js';

export const W167T = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('world167') !== 'old'; } catch { return true; } })();

// ------------------------------------------------------------------ a drift that runs out to nothing
// A low mound of sand whose height falls as (1 − r²)² to the rim, so its edge meets the ground or the concrete without a
// step, and whose texture lies flat (planar UVs, as the ground's), not swirled round a pole. `part`: 1 a full round,
// 0.5 a half (its cut face on the local x = 0 plane, the mound on +x: set against a wall), 0.25 a quarter (+x, +z: a
// corner). Unit radius and height: scaled where it is added.
// `ex`: the fall's power (2 a soft round heap; lower, fuller shoulders, as sand banked on a wall)
export function driftGeo(part = 1, ex = 2) {
  return cached('w167-drift' + part + ',' + ex, () => {
    // (rim to crown, upward: the faces outward)
    const pts = []; for (let k = 10; k >= 0; k--) { const r = k / 10; pts.push(new THREE.Vector2(Math.max(0.0001, r), Math.pow(1 - r * r, ex) - (k === 10 ? 0.03 : 0))); }
    const g = new THREE.LatheGeometry(pts, part === 1 ? 24 : part === 0.5 ? 14 : 8, 0, Math.PI * 2 * part);
    g.computeVertexNormals();
    const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) * 0.5, p.getZ(i) * 0.5);
    return g;
  });
}

// ------------------------------------------------------------------ 1 the condenser hall (desert.js, local frame)
// The vents' tops and their side (desert.js's plumes rise from here)
export const VENT167 = W167T ? { x: 3.85, top: 3.5 } : { x: 4.2, top: 2.4 };
// ctx: { group, H, col, RU (RUINS), gy, rust, concrete } → { setShut(b) }
export function hall167(ctx) {
  const { group, H, col, RU, gy, rust } = ctx;
  const steel = pm('#6a4030', 0.85, { metalness: 0.35 }), dark = pm('#1a1612', 0.95), iron = pm('#3a3430', 0.6, { metalness: 0.5 });
  // the door: open (the dark way in, the leaf ajar: desert.js's own two pieces) or shut (the steel door with its wheel)
  const open = new THREE.Group(), shut = new THREE.Group(); open.name = 'w167 hall open'; shut.name = 'w167 hall shut'; group.add(open, shut);
  { const OB = new Batch(open);
    OB.add(bbox(2.6, 2.6, 0.5, 0.05, 1), dark, RU.x, gy + 1.3, RU.z + 1.0);
    OB.add(bbox(1.2, 2.4, 0.12, 0.02, 1), rust, RU.x - 0.6, gy + 1.2, RU.z + 1.3, 0, 0.6, 0);
    OB.build(); }
  { const SB = new Batch(shut), fz = RU.z + 1.25;   // (the opening's face: the dark reveal's front)
    SB.add(bbox(2.6, 2.6, 0.5, 0.05, 1), dark, RU.x, gy + 1.3, RU.z + 1.0);          // (behind the leaf's edges: its frame's shadow)
    SB.add(bbox(2.3, 2.4, 0.12, 0.03, 1), steel, RU.x, gy + 1.2, fz + 0.04);         // the leaf, shut
    for (const y of [0.35, 1.2, 2.05]) SB.add(bbox(2.2, 0.1, 0.05, 0.015, 1), iron, RU.x, gy + y, fz + 0.12);   // its three ribs
    for (const s of [-1, 1]) for (const y of [0.5, 1.9]) SB.add(bbox(0.36, 0.12, 0.05, 0.015, 1), iron, RU.x + s * 1.02, gy + y, fz + 0.12);   // the hinges and the dogs
    // the wheel: a rim, two spokes, a hub on its spindle
    SB.add(cached('w167-wheel', () => new THREE.TorusGeometry(0.34, 0.035, 6, 20)), iron, RU.x, gy + 1.2, fz + 0.24);
    for (const a of [0, Math.PI / 2]) SB.add(bbox(0.68, 0.05, 0.04, 0.01, 1), iron, RU.x, gy + 1.2, fz + 0.24, 0, 0, a);
    SB.add(cyl(0.07, 0.07, 0.2, 8, 0), iron, RU.x, gy + 1.2, fz + 0.16, Math.PI / 2, 0, 0);
    SB.build(); }
  // the vents: upright stacks against the side walls (x ±3.5), strapped to them, a lip at the top; sunk in the sand
  { const VB = new Batch(group), vx = VENT167.x, top = gy + VENT167.top, vz = RU.z - 2.2;
    for (const s of [-1, 1]) {
      const x = RU.x + s * vx, foot = Math.min(H(x, vz), gy) - 0.4, len = top - foot;
      VB.add(cyl(0.26, 0.28, len, 12, 1), rust, x, foot + len / 2, vz);
      VB.add(cached('w167-lip', () => new THREE.TorusGeometry(0.27, 0.05, 6, 16).rotateX(Math.PI / 2)), iron, x, top - 0.02, vz);
      for (const y of [1.0, 2.5]) { VB.add(bbox(0.5, 0.1, 0.62, 0.02, 1), iron, RU.x + s * (3.5 + 0.2), gy + y, vz); VB.add(cached('w167-band', () => new THREE.TorusGeometry(0.29, 0.035, 5, 16).rotateX(Math.PI / 2)), iron, x, gy + y, vz); }
      col({ type: 'cyl', x, z: vz, r: 0.3, top, noStand: true, seeThrough: true });
    }
    VB.build(); }
  const api = { setShut(b) { shut.visible = !!b; open.visible = !b; } };
  api.setShut(true);
  return api;
}
// the drift against the shut door: higher than the old round heap, banked on the wall 6 m wide, running out 3 m (no collider,
// as before: he wades into it to the door)
export function hallDrift167(group, mat, RU, H) {
  const m = new THREE.Mesh(driftGeo(0.5, 1.4), mat);
  let base = H(RU.x, RU.z + 1.6);   // (its rim on the lowest ground round it: never in the air)
  for (const [dx, dz] of [[-1.9, 1.2], [1.9, 1.2], [0, 3.4], [-1.3, 2.9], [1.3, 2.9]]) base = Math.min(base, H(RU.x + dx, RU.z + dz));
  m.position.set(RU.x, base - 0.05, RU.z + 1.0); m.rotation.y = -Math.PI / 2; m.scale.set(3.0, 1.4, 3.0);
  m.castShadow = m.receiveShadow = true; m.name = 'w167 hall drift'; group.add(m);
  return m;
}

// ------------------------------------------------------------------ 2 the mesa's top (esmer202.js, local frame)
// cx, cz: the top's centre; y: the concrete's top (2 cm over T.y); ly: the lid's plates; fam: EB.family
export function mesaDrifts167(B, sand, cx, cz, y, ly, fam) {
  const D1 = driftGeo(1), D4 = driftGeo(0.25);
  const [lx, lz] = fam.leanto, bx = cx + lx - 0.3;   // (the family's board on its two posts, its back to the west)
  B.add(D1, sand, bx - 0.6, y + 0.005, cz + lz, 0, 0, 0, 0.9, 0.3, 2.1);            // under the board, between its posts
  // round the two west posts' feet (the wind's side), the knocked-over one's lee; all inside the rim (half 7.5)
  B.add(D1, sand, cx - 6.5, y + 0.005, cz + 6.45, 0, 0, 0, 0.9, 0.22, 0.85);
  B.add(D1, sand, cx - 6.45, y + 0.005, cz - 6.4, 0, 0, 0, 0.85, 0.2, 0.95);
  B.add(D1, sand, cx + 5.9, y + 0.005, cz - 6.2, 0, 0.6, 0, 1.0, 0.22, 0.75);
  // the lid's two whole corners, under its rim
  B.add(D4, sand, cx - 2.96, ly + 0.02, cz - 2.96, 0, 0, 0, 1.6, 0.34, 1.6);
  B.add(D4, sand, cx + 2.96, ly + 0.02, cz + 2.96, 0, Math.PI, 0, 1.3, 0.28, 1.3);
}

// ------------------------------------------------------------------ 3 Tali's court: the pupils' stores (desertold.js)
// blocks: [[bx, bz]] the two blocks' centres (local), g: the court's ground; R, W: the region and local → world
export function courtStores167(B, M, blocks, g, R, W) {
  const plank = tm('planks', { color: '#9a6a40' }), iron = pm('#3a3430', 0.6, { metalness: 0.5 }), paint = pm('#3f7e8a', 0.7);
  blocks.forEach(([bx, bz], i) => {
    const fz = bz + 1.965;   // (the back face, away from the court: its ball wall stays blank)
    B.add(bbox(1.3, 2.12, 0.1, 0.02, 1), M.stone, bx, g + 0.98, fz + 0.03);                // the frame
    B.add(bbox(1.06, 1.94, 0.07, 0.015, TILE.planks), plank, bx, g + 0.95, fz + 0.09);     // the door
    for (const y of [0.35, 1.55]) B.add(bbox(0.9, 0.07, 0.03, 0.01, 1), iron, bx, g + y, fz + 0.14);   // its straps
    B.add(bbox(0.12, 0.2, 0.04, 0.01, 1), iron, bx + 0.4, g + 1.0, fz + 0.15);              // the hasp
    B.add(bbox(0.1, 0.12, 0.06, 0.02, 1), pm('#b08a3a', 0.4, { metalness: 0.6 }), bx + 0.4, g + 0.86, fz + 0.18);   // the padlock
    B.add(bbox(1.5, 0.14, 0.12, 0.02, 1), M.stone, bx, g + 2.1, fz + 0.05);                 // the lintel
    const q = W(bx, fz + 0.9); quiet613(R, 'court167_' + i, q.x, q.z, g, { key: 'w_door_court167' });
  });
  // the west block's west face: a small window, its shutters closed
  { const [bx, bz] = blocks[1], fx = bx - 1.475;
    B.add(bbox(0.1, 0.86, 1.0, 0.02, 1), M.stone, fx - 0.03, g + 1.75, bz + 0.6);
    for (const s of [-1, 1]) B.add(bbox(0.05, 0.72, 0.4, 0.01, 1), paint, fx - 0.09, g + 1.75, bz + 0.6 + s * 0.21);
    B.add(bbox(0.08, 0.06, 0.9, 0.01, 1), M.stone, fx - 0.1, g + 1.33, bz + 0.6); }
}

// ------------------------------------------------------------------ 4 Hesk's spare gear (desertold.js), at the camp stop
// the yacht's camp end (desert.js ENDS.camp, (−8, −40)): east of where it stops, off its lines (keshlife.js YACHT_ROUTES)
export const GEAR167 = { barrels: [[-4.9, -37.5], [-4.3, -38.1]], crates: [[-6.3, -37.1, 0.2, 0.8], [-6.2, -36.3, 0.25, 0.7]], sack: [-7.1, -36.7, 0.9] };

// ------------------------------------------------------------------ 5 the glider field's pine (world.js, Citadel)
export function trees167(trees, H) {
  if (!W167T) return;
  for (const t of trees) if (!t.gone && t.kind === 'pine' && Math.hypot(t.x + 115.24, t.z + 62.07) < 0.3) { t.x = -115.6; t.z = -58.9; t.h = H(t.x, t.z); }
}

// ------------------------------------------------------------------ 6 the depot's east fence: the main's crossing
// B: the pipeline's batch (world frame); x: the fence's line; pz, py: the main's centre there; r: its radius
export function pipeCrossing167(B, x, pz, py, r, { H, tealM, brassM }) {
  const g = H(x, pz), half = r + 0.32, low = py - r - 0.06, top = py + r + 0.22;
  for (const s of [-1, 1]) member(B, [x, g - 0.05, pz + s * half], [x, top + 0.06, pz + s * half], 0.13, tealM(), 1.2, 0.03);   // two posts in the fence's line
  member(B, [x, top, pz - half - 0.07], [x, top, pz + half + 0.07], 0.12, tealM(), 1.2, 0.02);                                    // the head over the main
  member(B, [x, low - 0.06, pz - half], [x, low - 0.06, pz + half], 0.12, tealM(), 1.2, 0.02);                                   // the sill under it
  B.add(cached('w167-collar' + r, () => cyl(r + 0.06, r + 0.06, 0.34, 16, 0).rotateZ(Math.PI / 2)), brassM(), x, py, pz);   // the collar round the main, on the sill
}

// ------------------------------------------------------------------ 7 the asylum's hut: its west side 0.4 m in
export const HUT167 = W167T ? 0.4 : 0;

// ------------------------------------------------------------------ 8 the School's mask: boulders behind its back
// The mask (desertold.js SCHOOL_SITE, (4.1, 2.9), facing south) stands 8.6 m over its door, its crown 1–1.5 m over the
// ridge behind it (7–7.5 m there): its pale back showed bare in the sand from the north. Three of the island's own dry
// boulders (desert.js placeRocks, after every other rock: none changes its variant) on the ridge against it, their tops
// 0.1–0.2 m over the crown: from behind, rock; from the valley, the mask set into the canyon's end. [x, z, size, turn]
export const MASK167_ROCKS = [[4.1, 5.3, 2.3, 0.4], [1.4, 5.8, 1.7, 2.1], [6.9, 5.6, 1.8, 4.0]];
