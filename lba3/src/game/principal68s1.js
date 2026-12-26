// #68 stage 1 (layout and houses; docs/lba-maturity/PRINCIPAL-68-PLAN.he.md, PRINCIPAL-68.md "Stage 1"): Principal
// Island's buildings in Citadel's kit, behind ?principal68=1 (and `&p68s1=old` for the blockout). Nothing new to see
// inside, no people, no text: the places the blockout marked, built as Citadel builds its own.
//   the houses        architecture.js buildHouse (Citadel's houses: walls with real thickness, recessed doors and windows,
//                     plinth, quoins, thick roof slabs, chimneys, shutters, flower boxes), each from a seeded style
//                     (stone / rubble / plaster, thatch / boards / slate, gable / hip), on its own levelled floor
//   the terraces      the old town's upper terrace and the Library's stand on dressed stone walls with a parapet; a
//                     flight of steps where each path climbs onto them (the terrain keeps its ramp there)
//   the quay          a stone quay wall with a coping, timber fenders and ladders, cast bollards; the ferry pier in
//                     planks on piles; crates, barrels and lifebuoys; the harbour office, its door nailed shut
//   the Library       a two-storey hall under a slate hip roof, its portico of six columns, entablature and pediment
//   the headquarters  FunFrock's fortress masonry (Citadel's fortStone, a shade darker): a battered block, four towers,
//                     merlons, arrow slits, an iron door; an iron railing round the hill with a barred gate; the
//                     Project's heat stack in its teal and brass
// Performance: every static piece is merged per material and per 96 m cell at the end (merge.js recolor/retex, as
// town.js merges Citadel's houses), the materials Citadel's own; built only when the island is (regions.js).
// The colliders are plain (no camSkip: the play camera's scenery volumes are Citadel's only).
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { buildHouse } from './architecture.js';
import { tm, pm, bbox, lathe, cyl, cached, frameGeo, fillGeo, brassM, tealM } from './kit.js';
import { mergeStatic } from '../engine/merge.js';
import { fishingBoat } from './island.js';
import { P68S5, S5_HOUSES } from './principal68s5.js';
import { P68S6, CELL6, LIGHT6 } from './principal68s6.js';
import { HQ613 } from './hq613.js';   // (HQ-613: the gate's bars hang as two leaves)
import { S7_ON } from './principal68s7.js';
import { P68S7B, COVER7B, TINY7B, CELL7B } from './principal68s7b.js';   // (stage 7b: the ground cover in small cells, culled with distance)
import { DOORSISLES, leafGeo } from './doorsisles2612.js';   // (DOORS-ISLES-2612; ?doorsisles=old)
import { STRAIGHT } from './straight2412.js';   // (?straight2412=old)

// ------------------------------------------------------------------ the houses (local metres; door toward local +z)
// [x, z, w, d, h, rot]: the blockout's houses where they stood, four moved off a path, a lamp or a terrace's edge
export const S1_HOUSES = [
  [-60, 33, 7, 6, 3.2, 0.1], [-43.5, 40.5, 6, 6, 3.0, 0], [-24, 43.5, 7, 5, 3.4, -0.05], [18, 37.5, 6, 7, 3.0, 0.2],
  [24, 9, 6, 6, 3.2, -0.3],          // (stood on the soil path to the old grounds at 25.5, 18)
  [-65, 14, 6, 7, 3.0, 0.15],        // (stood across the upper terrace's west wall at −60, 12)
  [-46.5, -13.5, 7, 6, 3.4, 0], [-25.5, -19.5, 6, 6, 3.0, 0.1], [-3, -9, 6, 5, 3.2, -0.1],
  [-46, 7, 5, 5, 2.8, Math.PI],      // (stood round the lamp at −40, 6, its door toward the terrace's edge: now on the path)
  [28, 34, 7, 6, 3.0, -0.15], [-38, -22, 7, 5, 3.2, 0.05], [-2, -20, 6, 6, 3.0, 0.1], [6, -8, 6, 6, 3.2, -0.2],
  // the harbour front: two rows of houses wall to wall along the back of the quay, facing the boats (no side windows:
  // their side walls are shared), either side of the street up to the town
  [-28.75, 58.5, 6.5, 6, 3.4, 0, 1], [-22, 58.5, 7, 6, 3.0, 0, 1], [-15.5, 58.5, 6, 6, 3.6, 0, 1],
  [13.5, 58.5, 7, 6, 3.4, 0, 1], [20, 58.5, 6, 6, 3.0, 0, 1], [27, 58.5, 8, 6, 3.7, 0, 1], [34.25, 58.5, 6.5, 6, 3.2, 0, 1],
  ...(P68S5 ? S5_HOUSES : []),   // (stage 5: nine more, principal68s5.js)
];
const FT = 2.6;   // (the fortress masonry's tile, m)
const OFFICE = { x: -45, z: 62, w: 9, d: 6, h: 3.6, rot: 0 }, COTTAGE = { x: -111, z: 45, w: 7, d: 6, h: 3.0, rot: 0.4 };
// a seeded style per house: walls, tints, roofs, shutters (Citadel's palette, town.js HOUSES)
const WALLS = [['rubbleHouse', '#fff6ea'], ['stone', '#f0e8dc'], ['plaster', '#f6e6cc'], ['rubbleHouse', '#f4f0e8'], ['stone', '#eef0f2'], ['plaster', '#f2e2cc'], ['stone', '#e8e0d0']];
const ROOFS = [{ roof: 'thatch', pitch: 0.78 }, { roof: 'thatch', pitch: 0.7 }, { roof: 'planks', pitch: 0.55, hip: { pitch: 0.55, coping: '#6b4a2e' } }, { roof: 'thatch', pitch: 0.82 }, { roof: 'slate', pitch: 0.62 }, { roof: 'roof', pitch: 0.6 }];
const SHUT = ['#3b78d8', '#3f9a6a', '#c8452f', '#d8a13b', '#8f4fc1', '#2a8a7a', '#3b5bb8'];
// the windows for a front of width w with its door at dx (clear of the door's surround and of the corner quoins)
function windowsFor(w, d, dx, rnd) {
  const lim = w / 2 - 1.31, out = [];
  for (const x of [dx - 1.7, dx + 1.7]) if (Math.abs(x) <= lim && Math.abs(x - dx) >= 1.6) out.push({ side: 'front', x: +x.toFixed(2) });
  if (w >= 6.8 && out.length < 2) { const x = dx > 0 ? -lim : lim; if (Math.abs(x - dx) >= 1.6 && !out.some((o) => Math.abs(o.x - x) < 1.7)) out.push({ side: 'front', x: +x.toFixed(2), w: 0.65 }); }
  out.push({ side: rnd() < 0.5 ? 'left' : 'right', x: 0 });
  if (d >= 6 || rnd() < 0.5) out.push({ side: rnd() < 0.5 ? 'right' : 'left', x: 0.3 });
  if (rnd() < 0.6) out.push({ side: 'back', x: 0 });
  // (one per side: two drawn on the same side at once would share its middle)
  return out.filter((o, i) => o.side === 'front' || out.findIndex((p) => p.side === o.side) === i);
}
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
function houseOpts(i, [x, z, w, d, h, , row]) {
  const r = rng(6801 + i * 97), [wall, tint] = WALLS[i % WALLS.length], rf = ROOFS[(i * 5 + 2) % ROOFS.length];
  const dx = w >= 6.5 ? (r() < 0.5 ? -1 : 1) * 1.0 : 0;
  const windows = windowsFor(w, d, dx, r).filter((o) => !row || o.side === 'front' || o.side === 'back');
  // (a row house: a gable roof, its gable end to the quay as a harbour front's; no hip)
  const roof = row ? { roof: ['thatch', 'slate', 'planks', 'thatch'][i % 4], pitch: [0.78, 0.6, 0.55, 0.7][i % 4] } : rf;
  return { w, d, h, wall, tint, ...roof, shutters: SHUT[(i * 3 + 1) % SHUT.length], door: { x: dx, arch: r() < 0.6 }, chimney: r() < 0.75, chimneyX: r() < 0.5 ? -0.28 : 0.28, beams: wall === 'plaster' || r() < 0.3, seed: 680 + i, windows };
}
// the floors (principal68.js heightS1): every built footprint eased to the ground before its door
export function S1_FLATS_OF(H) {
  const list = [...S1_HOUSES.map(([x, z, w, d, , rot]) => ({ x, z, w, d, rot })), OFFICE, COTTAGE, { x: 3, z: 18, w: 10, d: 8, rot: 0 }, { x: -24, z: 30, w: 7, d: 6, rot: 0 }];
  return list.map((f) => { const s = Math.sin(f.rot), c = Math.cos(f.rot), k = f.d / 2 + 0.9; return { x: f.x, z: f.z, s, c, hw: f.w / 2 + 1.15, hd: f.d / 2 + 1.15, lvl: H(f.x + s * k, f.z + c * k) }; });
}

// ------------------------------------------------------------------ the dressing
export function dressS1({ fenceSea = null, group, col, gy, QUAY, PIER, TAV, LOCK, LIB, HQ, FENCE68, houses, SWEEP318, rampAt, plats, paths, more = null, seaY = -0.2 }) {
  const built = [];   // (stage 2: every house made here, for its lit windows: principal68s2.js)
  const rectD = (x, z, P) => Math.hypot(Math.max(P[0] - x, 0, x - P[2]), Math.max(P[1] - z, 0, z - P[3]));
  const S = new THREE.Group(); S.name = 'p68s1'; group.add(S);
  const put = (geo, mat, x, y, z, ry = 0, { rx = 0, rz = 0, sx = 1, sy = 1, sz = 1, parent = S } = {}) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); m.scale.set(sx, sy, sz);
    m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;   // (all cast: one bucket per material when merged)
  };
  const MS = {
    stone: tm('stone', { color: '#d4cec4' }), stonePale: tm('stone', { color: '#f2ece0' }), stoneQuay: tm('stone', { color: '#b8b0a2' }),
    fort: tm('fortStone', { color: '#b4b6c2' }), fortDark: tm('fortStone', { color: '#9496a2' }), slate: tm('slate', { color: '#c8ccd4' }),
    planks: tm('planks', { color: '#c8a27a' }), plankDark: tm('planks', { color: '#8a6a4a' }), wood: tm('wood', { color: '#a87a50' }),
    metal: tm('metal', { color: '#5a5c62', rough: 0.55, metal: 0.4 }), iron: pm('#3c3a38', 0.5, { metalness: 0.45 }), ironDark: pm('#26282c', 0.55, { metalness: 0.4 }),
    slit: pm('#1a1c22', 0.9), ashlar: pm('#ece4d2', 0.85), ashlarShade: pm('#d8cfbc', 0.85), red: pm('#c8452f', 0.7), white: pm('#f2efe6', 0.7), rope: pm('#c8b088', 0.95), teal: tealM(), brass: brassM(),
  };
  const houseAt = (o, x, z, rot) => {
    const b = buildHouse(o), sn = Math.sin(rot), cs = Math.cos(rot);
    const k = o.d / 2 + 0.9, g = gy(x + sn * k, z + cs * k);
    b.group.position.set(x, g - 0.05, z); b.group.rotation.y = rot; S.add(b.group);
    for (const c of b.colliders) col({ type: 'box', x, z, hw: c.hw, hd: c.hd, rot, top: g + c.top });
    for (const c of b.steps) col({ type: 'box', x: x + cs * c.x + sn * c.z, z: z - sn * c.x + cs * c.z, hw: c.hw, hd: c.hd, rot, top: g - 0.05 + c.top, seeThrough: true });
    built.push({ o, x, z, rot, g });
    return { ...b, g };
  };

  // --- the town's houses
  houses.forEach((hd, i) => houseAt(houseOpts(i, hd), hd[0], hd[1], hd[5]));
  // the tavern: timbered plaster under a deep thatch, two wide windows, its sign on an iron bracket (no words: a tankard)
  {
    const o = { w: TAV.w, d: TAV.d, h: TAV.h, wall: 'plaster', tint: '#f4e8cc', roof: 'thatch', pitch: 0.72, overhang: 0.5, beams: true, shutters: '#7a3a2a', door: { x: 0, w: 1.3, h: 2.3, arch: false }, doorColor: '#7c4f2c', chimneyX: -0.3, seed: 71,
      windows: [{ side: 'front', x: -2.9, w: 1.4, h: 1.1 }, { side: 'front', x: 2.9, w: 1.4, h: 1.1 }, { side: 'left', x: 0 }, { side: 'right', x: -1.2 }, { side: 'right', x: 1.6 }, { side: 'back', x: 2 }] };
    const b = houseAt(o, TAV.x, TAV.z, 0), y = b.g - 0.05, fz = TAV.z + TAV.d / 2;
    put(bbox(0.08, 0.08, 1.0, 0.01), MS.iron, TAV.x + 1.45, y + 3.0, fz + 0.5);           // the bracket
    put(bbox(0.05, 0.4, 0.05, 0.01), MS.iron, TAV.x + 1.45, y + 2.8, fz + 0.12, 0, { rz: 0, rx: -0.8 });
    put(bbox(0.06, 0.62, 0.8, 0.015, 0.5), MS.plankDark, TAV.x + 1.45, y + 2.6, fz + 0.62);   // the board
    put(cyl(0.09, 0.08, 0.2, 10), pm('#d8a83a', 0.5, { metalness: 0.3 }), TAV.x + 1.5, y + 2.6, fz + 0.62);   // a tankard on it
  }
  // the locksmith: grey stone under slate, his big iron key over the door
  {
    const o = { w: LOCK.w, d: LOCK.d, h: LOCK.h, wall: 'stone', tint: '#e2dcd2', roof: 'slate', pitch: 0.62, shutters: '#3b5bb8', door: { x: 0, arch: true }, doorColor: '#5a4a3a', chimney: false, seed: 72,   // (no chimney: it stood between the camera and Twinsen out of the door)
      windows: [{ side: 'front', x: -2.0 }, { side: 'front', x: 2.0 }, { side: 'left', x: 0 }, { side: 'right', x: 0 }] };
    const b = houseAt(o, LOCK.x, LOCK.z, 0), y = b.g - 0.05, fz = LOCK.z + LOCK.d / 2 + 0.14;
    put(bbox(1.1, 0.12, 0.08, 0.02), MS.iron, LOCK.x + 0.15, y + 2.95, fz);
    put(new THREE.TorusGeometry(0.2, 0.05, 6, 14), MS.iron, LOCK.x - 0.55, y + 2.95, fz);
    put(bbox(0.1, 0.24, 0.08, 0.015), MS.iron, LOCK.x + 0.6, y + 2.82, fz); put(bbox(0.1, 0.16, 0.08, 0.015), MS.iron, LOCK.x + 0.4, y + 2.86, fz);
  }
  // the west landing's cottage
  houseAt({ w: COTTAGE.w, d: COTTAGE.d, h: COTTAGE.h, wall: 'rubbleHouse', tint: '#f6efe2', roof: 'thatch', pitch: 0.8, shutters: '#3f9a6a', door: { x: -1.0 }, chimneyX: 0.28, seed: 73,
    windows: [{ side: 'front', x: 1.4 }, { side: 'left', x: 0 }, { side: 'back', x: 0 }] }, COTTAGE.x, COTTAGE.z, COTTAGE.rot);

  // --- the terraces' walls: dressed stone from the foot to the terrace's level, a parapet on the outer edge; none where a
  // path climbs (the terrain's ramp, with a flight of steps on it)
  for (const P of plats.filter((p) => p[6])) {
    const [x0, z0, x1, z1, lvl] = P;
    const edges = [[x0, z0 - 2.05, x1, z0 - 2.05, 0, -1], [x0, z1 + 2.05, x1, z1 + 2.05, 0, 1], [x0 - 2.05, z0, x0 - 2.05, z1, -1, 0], [x1 + 2.05, z0, x1 + 2.05, z1, 1, 0]];
    for (const [ax, az, bx, bz, nx, nz] of edges) {
      const along = nx ? 'z' : 'x', a0 = along === 'x' ? ax - 2.05 : az - 2.05, a1 = along === 'x' ? bx + 2.05 : bz + 2.05;
      const at = (u, d) => (along === 'x' ? [u, (nz > 0 ? z1 : z0) + nz * d] : [(nx > 0 ? x1 : x0) + nx * d, u]);
      // runs where no path climbs (sampled every 0.5 m along the edge, at the top and the foot)
      let run = null; const runs = [];
      for (let u = a0; u <= a1 + 1e-6; u += 0.5) {
        const free = rampAt(...at(u, 0)) === 0 && rampAt(...at(u, 2.05)) === 0;
        if (free) { if (!run) run = [u, u]; else run[1] = u; } else if (run) { runs.push(run); run = null; }
      }
      if (run) runs.push(run);
      for (const [u0, u1] of runs) {
        const L = u1 - u0; if (L < 1.0) continue;
        let foot = lvl; for (let u = u0; u <= u1; u += 1) foot = Math.min(foot, gy(...at(u, 2.6)), gy(...at(u, 3.5)));
        const y0 = foot - 0.6, h = lvl - y0, um = (u0 + u1) / 2;
        const [cx, cz] = at(um, 0.9), wx = along === 'x' ? L : 2.3, wz = along === 'x' ? 2.3 : L;
        put(bbox(wx, h, wz, 0.03, 2.2), MS.stone, cx, y0 + h / 2, cz);
        col({ type: 'box', x: cx, z: cz, hw: wx / 2, hd: wz / 2, top: lvl, bottom: y0, deck: true, seeThrough: true });
        // the parapet on its outer edge, its coping a paler stone
        const [px, pz] = at(um, 1.8), qx = along === 'x' ? L : 0.5, qz = along === 'x' ? 0.5 : L;
        put(bbox(qx, 0.55, qz, 0.03, 1.8), MS.stone, px, lvl + 0.275, pz);
        put(bbox(qx + (along === 'x' ? 0 : 0.14), 0.12, qz + (along === 'x' ? 0.14 : 0), 0.02, 1.8), MS.stonePale, px, lvl + 0.61, pz);
        col({ type: 'box', x: px, z: pz, hw: qx / 2, hd: qz / 2, top: lvl + 0.67, noStand: true });
        // a string course of paler stone a little under the top, on the face (the wall's height reads from afar)
        const [sx2, sz2] = at(um, 2.08);
        put(bbox(along === 'x' ? L : 0.1, 0.18, along === 'x' ? 0.1 : L, 0.02, 1.8), MS.stonePale, sx2, lvl - 0.35, sz2, 0);
      }
    }
  }
  // flights of steps where the paths climb onto the walled terraces (on the ramp; walked on as the ramp)
  for (const p of paths) {
    const [ax, az, bx, bz, w] = p, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, ry = Math.atan2(ux, uz);
    for (let t = 0.3; t < L; t += 0.6) {
      const x = ax + ux * t, z = az + uz * t;
      if (!plats.some((P) => P[6] && rectD(x, z, P) > 0.2 && rectD(x, z, P) < P[5] - 0.2) || rampAt(x, z) < 0.98) continue;
      const y = gy(x, z), dy = Math.abs(gy(x + ux * 0.3, z + uz * 0.3) - gy(x - ux * 0.3, z - uz * 0.3));
      // (STRAIGHT-2412: the ramp falls square to the terrace's edge, the path crosses it aslant: a step laid along the path
      //  was level across a ground that was not, one end in the grass and the other in the air. Each step lies along the
      //  ramp's own level line now, its middle on the path, as deep as the next one is far)
      if (STRAIGHT) {
        const gxx = gy(x + 0.4, z) - gy(x - 0.4, z), gzz = gy(x, z + 0.4) - gy(x, z - 0.4), gl = Math.hypot(gxx, gzz);
        if (gl < 0.08) continue;
        const c = Math.abs((gxx * ux + gzz * uz) / gl); if (c < 0.35) continue;
        put(bbox(w * 2 - 0.8, 0.6, Math.max(0.3, 0.6 * c + 0.03), 0.02, 1.8), MS.stone, x, y - 0.26, z, Math.atan2(gxx, gzz)); continue;
      }
      if (dy < 0.06) continue;
      put(bbox(w * 2 - 0.8, 0.5, 0.62, 0.02, 1.8), MS.stone, x, y - 0.22, z, ry);
    }
  }

  // --- Port-Belooga's quay: the wall in dressed stone and a pale coping, fenders and ladders on its face, cast bollards
  const qL = SWEEP318 ? 0.004 : 0, pL = SWEEP318 ? 0.008 : 0, QL = QUAY.x1 - QUAY.x0, qcx = (QUAY.x0 + QUAY.x1) / 2;
  put(bbox(QL, 3 + QUAY.y, 1.2, 0.02, 1.8), MS.stoneQuay, qcx, -3 + qL + (3 + QUAY.y) / 2, QUAY.z + 0.6);
  col({ type: 'box', x: qcx, z: QUAY.z + 0.6, hw: QL / 2, hd: 0.6, top: QUAY.y, bottom: -3 });
  for (const [a, b] of [[QUAY.x0 - 0.05, PIER.x - PIER.hw - 0.05], [PIER.x + PIER.hw + 0.05, QUAY.x1 + 0.05]]) put(bbox(b - a, 0.24, 0.62, 0.02, 1.8), MS.stonePale, (a + b) / 2, QUAY.y + qL + 0.002 - 0.12, QUAY.z + 0.97);   // (the coping stops either side of the pier, whose deck lies over the quay's top)
  for (let x = QUAY.x0 + 3; x < QUAY.x1 - 1; x += 6) if (Math.abs(x - PIER.x) > PIER.hw + 1) put(bbox(0.26, 3.3, 0.26, 0.03, 1), MS.plankDark, x, -1.6, QUAY.z + 1.33);
  for (const x of [QUAY.x0 + 14.5, QUAY.x0 + 47.5, QUAY.x1 - 16.5]) {   // iron ladders down the face
    for (const s of [-0.24, 0.24]) put(bbox(0.05, 3.2, 0.05, 0.01), MS.iron, x + s, -1.3, QUAY.z + 1.27);
    for (let y = -2.6; y < 0.9; y += 0.32) put(bbox(0.48, 0.035, 0.035, 0.008), MS.iron, x, y, QUAY.z + 1.27, 0);
  }
  const bollard = cached('p68bollard', () => lathe([[0.16, 0], [0.19, 0.05], [0.15, 0.1], [0.12, 0.42], [0.19, 0.5], [0.19, 0.58], [0.1, 0.62], [0.001, 0.63]], 12));
  for (let xx = QUAY.x0 + 4; xx < QUAY.x1 - 2; xx += 9) if (Math.abs(xx - PIER.x) > 4) { put(bollard, MS.iron, xx, QUAY.y, QUAY.z - 0.3); col({ type: 'cyl', x: xx, z: QUAY.z - 0.3, r: 0.25, top: QUAY.y + 0.6, noStand: true }); }
  // the ferry pier: plank deck on two stringers and piles with braces
  {
    const L = PIER.z1 - PIER.z0, cz = (PIER.z0 + PIER.z1) / 2;
    put(bbox(PIER.hw * 2, 0.16, L, 0.01, 2.2), MS.planks, PIER.x, PIER.y + pL - 0.08, cz);
    for (let z = PIER.z0 + 0.6; z < PIER.z1; z += 1.1) put(bbox(PIER.hw * 2 + 0.06, 0.03, 0.05, 0.005), MS.plankDark, PIER.x, PIER.y + pL - 0.005, z, 0);   // the boards' joints
    for (const s of [-1, 1]) put(bbox(0.22, 0.32, L, 0.02, 2.2), MS.plankDark, PIER.x + s * (PIER.hw - 0.12), PIER.y - 0.32, cz);
    col({ type: 'box', x: PIER.x, z: cz, hw: PIER.hw, hd: L / 2, top: PIER.y, bottom: -3 });
    for (const s of [-1, 1]) for (let zz = PIER.z0 + 2; zz < PIER.z1; zz += 4) {
      put(cyl(0.16, 0.18, 4.4, 9, 1), MS.plankDark, PIER.x + s * (PIER.hw + 0.05), -1.8, zz);
      put(cyl(0.17, 0.17, 0.1, 9), MS.iron, PIER.x + s * (PIER.hw + 0.05), PIER.y + 0.25, zz, 0);
    }
    for (let zz = PIER.z0 + 2; zz < PIER.z1 - 3; zz += 4) put(bbox(0.1, 0.12, Math.hypot(4, 1.6), 0.01, 1), MS.plankDark, PIER.x, -0.9, zz + 2, Math.PI / 2, { rx: 0.38 });   // cross braces
    // (no bollard at the pier's end where the ferry lands: a cleat each side)
    for (const s of [-1, 1]) put(bbox(0.12, 0.1, 0.5, 0.02), MS.iron, PIER.x + s * (PIER.hw - 0.25), PIER.y + pL + 0.05, PIER.z1 - 1.2, 0);
  }
  // crates (planks, battened edges), barrels and coiled rope by the warehouses' ends
  const crate = (x, z, y, s = 1.2, ry = 0) => {
    put(bbox(s, s * 0.92, s, 0.02, 0.9), MS.planks, x, y + s * 0.46, z, ry);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const c = Math.cos(ry), sn = Math.sin(ry), lx = a * (s / 2 - 0.02), lz = b * (s / 2 - 0.02);
      put(bbox(0.09, s * 0.92 + 0.02, 0.09, 0.01, 1), MS.plankDark, x + c * lx + sn * lz, y + s * 0.46, z - sn * lx + c * lz, ry);
    }
  };
  for (const [x, z, n] of [[-45, 70, 3], [21, 71, 2], [36, 68, 4]]) for (let i = 0; i < n; i++) {
    const bx = x + (i % 2) * 1.3, bz = z + Math.floor(i / 2) * 1.3, y = gy(bx, bz);
    crate(bx, bz, y, 1.2, (i * 0.37) % 0.4 - 0.2);
    col({ type: 'box', x: bx, z: bz, hw: 0.6, hd: 0.6, top: y + 1.1, noStand: true });
  }
  const barrel = cached('p68barrel', () => lathe([[0.001, 0], [0.27, 0], [0.32, 0.2], [0.34, 0.42], [0.32, 0.64], [0.27, 0.84], [0.001, 0.84]], 12, 0.5));
  for (const [x, z] of [[-41.4, 70.4], [-40.7, 71.3], [24, 70.8], [33.6, 70.6]]) {
    const y = gy(x, z); put(barrel, MS.wood, x, y, z, x);
    for (const hy of [0.18, 0.66]) put(new THREE.TorusGeometry(0.33, 0.02, 4, 16), MS.iron, x, y + hy, z, 0, { rx: Math.PI / 2 });
    col({ type: 'cyl', x, z, r: 0.36, top: y + 0.84, noStand: true });
  }
  for (const [x, z] of [[-4, 76.4], [-10.2, 76.8]]) { const y = gy(x, z); for (let k = 0; k < 3; k++) put(new THREE.TorusGeometry(0.26 - k * 0.07, 0.045, 5, 14), MS.rope, x, y + 0.05 + k * 0.07, z, 0, { rx: Math.PI / 2 }); }
  // lifebuoys on white posts along the quay, red and white quarters
  for (const x of [-30, 9, 42]) {
    put(bbox(0.12, 1.3, 0.12, 0.02), MS.white, x, QUAY.y + 0.65, QUAY.z - 0.4);
    for (let q = 0; q < 4; q++) put(cached('p68buoy', () => new THREE.TorusGeometry(0.3, 0.075, 6, 8, Math.PI / 2)), q % 2 ? MS.white : MS.red, x, QUAY.y + 0.95, QUAY.z - 0.48, 0, { rz: q * Math.PI / 2 });
    col({ type: 'cyl', x, z: QUAY.z - 0.4, r: 0.12, top: QUAY.y + 1.3, noStand: true });
  }
  // two fishing boats moored along the quay (Citadel's own boat, island.js), riding at the sea's level
  for (const [x, ry] of [[-38, 0.03], [31, -0.05]]   /* (clear of Doran's boat at 18 in chapter 8) */) { const b = fishingBoat(); b.position.set(x, seaY + 0.28, QUAY.z + 2.6); b.rotation.y = ry; S.add(b); }
  // the harbour office: plaster under slate, its door painted over and nailed shut with two boards
  {
    const o = { w: OFFICE.w, d: OFFICE.d, h: OFFICE.h, wall: 'plaster', tint: '#e8e2d4', roof: 'slate', pitch: 0.5, shutters: '#4f7f86', door: { x: -1.6, arch: false }, doorColor: '#4f7f86', chimney: false, seed: 74,
      windows: [{ side: 'front', x: 0.8 }, { side: 'front', x: 3.0 }, { side: 'left', x: 0 }, { side: 'right', x: 0 }] };
    const b = houseAt(o, OFFICE.x, OFFICE.z, 0), y = b.g - 0.05, fz = OFFICE.z + OFFICE.d / 2 + 0.36;
    for (const s of [-1, 1]) put(bbox(1.5, 0.16, 0.04, 0.01, 0.6), MS.plankDark, OFFICE.x - 1.6, y + 1.2, fz + (s > 0 ? 0.03 : 0), 0, { rz: s * 0.95 });
  }

  // --- the Library: a two-storey hall of pale ashlar under a slate hip roof; its portico
  {
    const W = LIB.w, D = LIB.d, H = 8.0;
    const lw = [-8.2, -4.6, 4.6, 8.2], win = [];
    for (const x of lw) win.push({ side: 'front', x, y: 0.95, w: 1.3, h: 2.6, arch: true }, { side: 'front', x, y: 4.7, w: 1.1, h: 2.1, arch: true }, { side: 'back', x, y: 0.95, w: 1.3, h: 2.6, arch: true });
    win.push({ side: 'front', x: 0, y: 4.7, w: 1.1, h: 2.1, arch: true });
    for (const x of [-3.2, 3.2]) win.push({ side: 'left', x, y: 0.95, w: 1.3, h: 2.6, arch: true }, { side: 'right', x, y: 0.95, w: 1.3, h: 2.6, arch: true });
    const o = { w: W, d: D, h: H, wall: 'plaster', tint: '#f6efe0', roof: 'slate', hip: { pitch: 0.34, tile: '#b4bac4', coping: '#5a6068' }, overhang: 0.6, shutters: null, chimney: false, seed: 75,
      door: { x: 0, w: 2.4, h: 3.4, arch: true, carved: true }, doorColor: '#6a4426', windows: win };
    const b = houseAt(o, LIB.x, LIB.z, 0), y = b.g - 0.05, fz = LIB.z + D / 2;
    // the stylobate (one step up, as the door's) and its front step
    put(bbox(21.4, 0.18, 3.0, 0.02, 1.8), MS.stonePale, LIB.x, y + 0.09, fz + 1.5);
    col({ type: 'box', x: LIB.x, z: fz + 1.5, hw: 10.7, hd: 1.5, top: y + 0.18, deck: true, seeThrough: true });
    // six columns: a base, a swelling shaft, a capital
    const colG = cached('p68col', () => lathe([[0.001, 0], [0.56, 0], [0.56, 0.12], [0.5, 0.2], [0.44, 0.32], [0.43, 1.5], [0.41, 3.6], [0.36, 5.6], [0.38, 5.72], [0.5, 5.9], [0.56, 6.0], [0.56, 6.2], [0.001, 6.2]], 16, 1.8));
    for (const dx of [-9.8, -6.4, -3.0, 3.0, 6.4, 9.8]) {   // a wide middle bay: the camera out of the door sees between them
      put(colG, MS.ashlar, LIB.x + dx, y + 0.18, fz + 1.4);
      col({ type: 'cyl', x: LIB.x + dx, z: fz + 1.4, r: 0.5, top: y + 6.4, noStand: true });
    }
    // the entablature, the cornice, the pediment and its roof
    put(bbox(21.4, 0.9, 2.4, 0.03, 1.8), MS.ashlar, LIB.x, y + 6.83, fz + 1.2);
    put(bbox(22.0, 0.22, 2.8, 0.03, 1.8), MS.ashlarShade, LIB.x, y + 7.39, fz + 1.3);
    const ped = cached('p68ped', () => { const s = new THREE.Shape(); s.moveTo(-10.9, 0); s.lineTo(10.9, 0); s.lineTo(0, 2.5); s.lineTo(-10.9, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 2.4, bevelEnabled: false }); g.translate(0, 0, -2.4); return g; });
    put(ped, MS.ashlar, LIB.x, y + 7.5, fz + 2.5);
    const a = Math.atan2(2.5, 10.9), sl = Math.hypot(10.9, 2.5) + 0.5;
    for (const s of [-1, 1]) {
      put(bbox(sl, 0.2, 3.2, 0.03, 1.6), MS.slate, LIB.x + s * 5.45, y + 7.5 + 1.25 + 0.2, fz + 1.3, 0, { rz: -s * a });
      put(bbox(sl, 0.16, 0.18, 0.02, 1.8), MS.ashlarShade, LIB.x + s * 5.45, y + 7.5 + 1.25 + 0.06, fz + 2.62, 0, { rz: -s * a });   // the raking cornice
    }
    put(new THREE.TorusGeometry(0.55, 0.12, 6, 20), MS.ashlarShade, LIB.x, y + 8.45, fz + 2.52, 0);   // an oculus in the tympanum
    put(new THREE.CircleGeometry(0.55, 16), MS.slit, LIB.x, y + 8.45, fz + 2.505, 0);
  }
  // the gardens before it: stone-kerbed beds of earth and low shrubs, the pond with a stone rim (stage 2 dresses them)
  {
    const soil = tm('dirt', { color: '#7a5a3e' }), leaf = pm('#4f7f3a', 0.95), leaf2 = pm('#6a9a44', 0.95), shrub = cached('p68shrub', () => new THREE.IcosahedronGeometry(0.42, 0));
    for (const [x, z] of [[LIB.x - 7, LIB.z + 18], [LIB.x + 7, LIB.z + 18], [LIB.x - 9, LIB.z + 12], [LIB.x + 9, LIB.z + 12]]) {
      const y = gy(x, z);
      put(bbox(3.4, 0.4, 1.6, 0.03, 1.8), MS.stone, x, y + 0.2, z); put(bbox(3.1, 0.06, 1.3, 0.01, 1.5), soil, x, y + 0.39, z, 0);
      for (let k = 0; k < 4; k++) put(shrub, k % 2 ? leaf : leaf2, x - 1.1 + k * 0.73, y + 0.55, z + (k % 2 ? 0.2 : -0.2), k, { sx: 1, sy: 0.75, sz: 1 });
      col({ type: 'box', x, z, hw: 1.7, hd: 0.8, top: y + 0.5, noStand: true });
    }
    for (const [x, z] of [[LIB.x - 3, LIB.z + 21], [LIB.x + 3, LIB.z + 21]]) {   // benches: stone feet, a wooden seat
      const y = gy(x, z);
      for (const s of [-0.7, 0.7]) put(bbox(0.2, 0.4, 0.45, 0.02), MS.stone, x + s, y + 0.2, z);
      put(bbox(1.8, 0.08, 0.5, 0.02, 1), MS.planks, x, y + 0.44, z);
      col({ type: 'box', x, z, hw: 0.9, hd: 0.25, top: y + 0.45, noStand: true });
    }
    const px = LIB.x, pz = LIB.z + 15, y = gy(px, pz);
    put(cached('p68pond', () => lathe([[2.2, 0.05], [2.25, 0.36], [2.45, 0.46], [2.65, 0.46], [2.7, 0.3], [2.62, 0.0]], 24, 1.2)), MS.stonePale, px, y, pz);
    put(cyl(2.25, 2.25, 0.3, 24), MS.stone, px, y, pz, 0);
    put(new THREE.CircleGeometry(2.24, 24), pm('#4f8fa0', 0.25), px, y + 0.3, pz, 0, { rx: -Math.PI / 2 });
    col({ type: 'cyl', x: px, z: pz, r: 2.6, top: y + 0.45, noStand: true });
  }

  // --- FunFrock's old headquarters: Citadel's fortress masonry, darker; four towers; merlons; slits; an iron door
  {
    const { x, z, w, d, h } = HQ, y = Math.min(gy(x - w / 2, z - d / 2), gy(x + w / 2, z - d / 2), gy(x - w / 2, z + d / 2), gy(x + w / 2, z + d / 2), gy(x, z));
    put(bbox(w + 0.8, 1.6, d + 0.8, 0.05, FT), MS.fortDark, x, y + 0.6, z);                 // the battered foot
    put(bbox(w, h, d, 0.04, FT), MS.fort, x, y + h / 2, z);
    col({ type: 'box', x, z, hw: w / 2 + 0.4, hd: d / 2 + 0.4, top: y + h, noStand: true });
    put(bbox(w + 0.5, 0.5, d + 0.5, 0.03, FT), MS.fortDark, x, y + h - 0.1, z);             // the corbelled parapet
    const merlons = (cx, cz, hw, hd, top) => {
      for (const [ax, az, bx, bz] of [[-hw, -hd, hw, -hd], [-hw, hd, hw, hd], [-hw, -hd, -hw, hd], [hw, -hd, hw, hd]]) {
        const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / 1.6));
        for (let i = 0; i <= n; i++) { const t = i / n; put(bbox(0.8, 0.9, 0.8, 0.03, FT), MS.fortDark, cx + ax + (bx - ax) * t, top + 0.45, cz + az + (bz - az) * t); }
      }
    };
    merlons(x, z, w / 2, d / 2, y + h + 0.15);
    // the towers at the corners (as the blockout's, a little taller and broader), their own parapets and merlons
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const tx = x + sx * (w / 2 - 1.5), tz = z + sz * (d / 2 - 1.5), th = h + 3.5;
      put(bbox(4.6, th, 4.6, 0.04, FT), MS.fort, tx, y + th / 2, tz);
      put(bbox(5.2, 0.55, 5.2, 0.03, FT), MS.fortDark, tx, y + th - 0.1, tz);
      merlons(tx, tz, 2.45, 2.45, y + th + 0.17);
      col({ type: 'box', x: tx, z: tz, hw: 2.4, hd: 2.4, top: y + th, noStand: true });
      for (const k of [0.45, 0.72]) for (const [fx, fz] of [[0, 2.32 * sz], [2.32 * sx, 0]]) put(bbox(fx ? 0.06 : 0.3, 1.3, fx ? 0.3 : 0.06, 0.01), MS.slit, tx + fx, y + th * k, tz + fz, 0);
    }
    // arrow slits along the front and the sides, two rows
    for (let i = -3; i <= 3; i++) if (i) for (const k of [0.35, 0.7]) put(bbox(0.3, 1.5, 0.06, 0.01), MS.slit, x + i * 2.6, y + h * k, z + d / 2 + 0.02, 0);
    for (let i = -1; i <= 1; i++) for (const s of [-1, 1]) put(bbox(0.06, 1.5, 0.3, 0.01), MS.slit, x + s * (w / 2 + 0.02), y + h * 0.6, z + i * 3, 0);
    // the great door: an arched stone frame, a riveted iron door
    const op = { x: 0, y: 0, w: 4.2, h: 5.0, arch: true };
    put(frameGeo(op, 0.45, 0.5, 1.2), MS.fortDark, x, y, z + d / 2 - 0.1);
    if (DOORSISLES) {
      // (DOORS-ISLES-2612: black iron on black stone, its sill on the battered foot 1.4 m over the grass and no way up. Two leaves
      //  of old oak in iron straps now, and a broad stair up to them between two low walls)
      const F = z + d / 2, sill = y + 1.42, big = { w: 4.2, h: 5.0 - 1.42, arch: true };
      put(leafGeo(big, { n: 12, th: 0.1, grow: 0.03, tile: 1.6 }), MS.planks, x, sill, F + 0.03);
      for (const r of [0.45, 1.25]) put(bbox(4.1, 0.14, 0.04, 0.01), MS.iron, x, sill + r, F + 0.14, 0);
      put(bbox(3.3, 0.14, 0.04, 0.01), MS.iron, x, sill + 2.65, F + 0.14, 0); put(bbox(0.12, 3.5, 0.05, 0.01), MS.iron, x, sill + 1.75, F + 0.15, 0);
      for (const s of [-1, 1]) put(cached('p68hqring', () => new THREE.TorusGeometry(0.16, 0.03, 6, 14)), MS.brass, x + s * 0.42, sill + 1.2, F + 0.2, 0);
      const zl = F + 1.25, g = Math.min(gy(x, zl + 1.6), gy(x - 2, zl + 1.6), gy(x + 2, zl + 1.6)), n = Math.max(2, Math.ceil((sill + 0.03 - g) / 0.22)), up = (sill + 0.03 - g) / n, run = 0.36;
      const slab = (z0, z1, top) => { const b = g - 0.4; put(bbox(5.2, top - b, z1 - z0, 0.03, FT), MS.fort, x, (top + b) / 2, (z0 + z1) / 2); col({ type: 'box', x, z: (z0 + z1) / 2 - 0.08, hw: 2.6, hd: (z1 - z0) / 2 + 0.08, top, stair: true }); };   // (each reaching 0.18 m under the next: a floor counts to 5 cm short of its edge, and in a seam he sank and was held)
      slab(F, zl, sill + 0.03); for (let i = 1; i < n; i++) slab(zl + (i - 1) * run - 0.02, zl + i * run, sill + 0.03 - i * up);
      const L = zl + (n - 1) * run - F;
      for (const s of [-1, 1]) { const b = g - 0.5, top = sill + 0.45, X = x + s * 2.85; put(bbox(0.5, top - b, L, 0.03, FT), MS.fortDark, X, (top + b) / 2, F + L / 2); put(bbox(0.62, 0.14, L + 0.12, 0.03, FT), MS.fort, X, top + 0.05, F + L / 2); col({ type: 'box', x: X, z: F + L / 2, hw: 0.31, hd: L / 2 + 0.06, top: top + 0.12, noStand: true, block: true }); }
    } else {
    put(fillGeo(op, 0, 0.12, 0.8), MS.metal, x, y, z + d / 2 + 0.02);
    for (let r = 0; r < 5; r++) put(bbox(4.0, 0.08, 0.06, 0.01), MS.ironDark, x, y + 0.6 + r * 0.95, z + d / 2 + 0.17, 0);
    }
  }
  // the iron railing round the hill top, stone gate pillars and a barred gate (shut)
  {
    const { FX0, FX1, FZ0, FZ1, GATE } = FENCE68;
    const rail = (x0, z0, x1, z1) => {
      const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = Math.min(gy(x0, z0), gy(x1, z1), gy(cx, cz));
      const n = Math.round(L / 0.42);
      if (!fenceSea) for (const ry of [0.25, 1.95]) put(bbox(0.06, 0.06, L, 0.01, 1), MS.ironDark, cx, y + ry, cz, a);
      else for (let i = 0; i < n; i += 3) {   // (STRAIGHT-2412: the bars go with the ground, from picket to picket: laid level at the panel's lowest point they hung a metre low at the hill's corner)
        const at = (k) => { const t = Math.min(k, n) / n, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t; return [px, gy(px, pz), pz]; }, p = at(i), q = at(i + 3), l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), g = bbox(0.06, 0.06, l + 0.02, 0.01, 1).clone().rotateX(-Math.asin((q[1] - p[1]) / l));
        for (const ry of [0.25, 1.95]) put(g, MS.ironDark, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + ry, (p[2] + q[2]) / 2, a);
      }
      for (let i = 0; i <= n; i++) { const t = i / n, px = x0 + (x1 - x0) * t, pz = z0 + (z1 - z0) * t, big = i % 6 === 0; put(bbox(big ? 0.12 : 0.04, big ? 2.35 : 2.2, big ? 0.12 : 0.04, 0.01), MS.ironDark, px, gy(px, pz) - 0.1 + (big ? 1.175 : 1.1), pz, a); }
      col({ type: 'box', x: cx, z: cz, hw: 0.1, hd: L / 2, rot: a, top: y + 2.2, noStand: true });
    };
    if (fenceSea) {   // (STRAIGHT-2412: along the brink, not out over the sea)
      for (let i = 0; i < fenceSea.length - 1; i++) rail(...fenceSea[i], ...fenceSea[i + 1]);
      rail(...fenceSea[0], FX0, FZ1); rail(...fenceSea[fenceSea.length - 1], FX1, FZ1);
    } else { rail(FX0, FZ0, FX1, FZ0); rail(FX0, FZ0, FX0, FZ1); rail(FX1, FZ0, FX1, FZ1); }
    rail(FX0, FZ1, GATE - 2.6, FZ1); rail(GATE + 2.6, FZ1, FX1, FZ1);
    const y = gy(GATE, FZ1);
    for (const s of [-1, 1]) { put(bbox(1.0, 3.0, 1.0, 0.04, FT), MS.fortDark, GATE + s * 2.5, y + 1.5, FZ1); put(new THREE.SphereGeometry(0.35, 10, 7), MS.fortDark, GATE + s * 2.5, y + 3.3, FZ1); col({ type: 'box', x: GATE + s * 2.5, z: FZ1, hw: 0.5, hd: 0.5, top: y + 3.0, noStand: true }); }
    if (!HQ613) for (let i = 0; i <= 16; i++) { const px = GATE - 2.0 + i * 0.25; put(bbox(0.05, 2.5, 0.05, 0.01), MS.ironDark, px, y + 1.25, FZ1, 0); put(cached('p68spike', () => new THREE.ConeGeometry(0.05, 0.16, 4)), MS.ironDark, px, y + 2.58, FZ1, 0); }
    if (!HQ613) for (const ry of [0.3, 1.25, 2.3]) put(bbox(4.0, 0.08, 0.08, 0.01), MS.ironDark, GATE, y + ry, FZ1, 0);   // (HQ-613: the gate's bars are two leaves that open, hq613.js gateLeaves)
    col({ type: 'box', x: GATE, z: FZ1, hw: 2, hd: 0.15, top: y + 2.4, noStand: true });
    // the old guard's sentry box beside the gate, its stripes faded (he stands before it)
    const bx = GATE + 4.2, bz = FZ1 + 1.6, by = gy(bx, bz), faded = pm('#c87a6a', 0.85), cream = pm('#e8e0cc', 0.85);
    put(bbox(1.6, 2.5, 1.5, 0.03, 1), MS.planks, bx, by + 1.25, bz); put(bbox(1.95, 0.18, 1.85, 0.03), faded, bx, by + 2.6, bz);
    put(cached('p68sbroof', () => new THREE.ConeGeometry(1.35, 0.55, 4).rotateY(Math.PI / 4)), faded, bx, by + 2.96, bz);
    for (let k = 0; k < 3; k++) put(bbox(1.6, 0.22, 0.02, 0.005), k % 2 ? cream : faded, bx, by + 0.5 + k * 0.7, bz + 0.76, 0);
    col({ type: 'box', x: bx, z: bz, hw: 0.85, hd: 0.8, top: by + 2.75, noStand: true });
    // the Project's heat stack beside the fortress: teal, brass collars, a pipe into the building (Citadel's heat posts)
    const hx = 84, hz = -60, hy = gy(hx, hz);
    put(cyl(1.0, 1.25, 20, 16, 2.2), MS.teal, hx, hy + 10, hz); put(bbox(3.2, 0.8, 3.2, 0.04, FT), MS.fortDark, hx, hy + 0.4, hz);
    for (const k of [3, 8, 13, 18]) put(cyl(1.18 - k * 0.006, 1.2 - k * 0.006, 0.4, 16, 1.6), MS.brass, hx, hy + k, hz, 0);
    put(cyl(1.15, 1.0, 0.8, 16, 1.6), MS.brass, hx, hy + 20.3, hz);
    const L = hx - (HQ.x + HQ.w / 2) - 1.2, px = (hx - 1.2 + HQ.x + HQ.w / 2) / 2;
    put(cyl(0.38, 0.38, L, 12, 2.2), MS.teal, px, hy + 3, hz, 0, { rz: Math.PI / 2 });
    for (const t of [0.15, 0.5, 0.85]) put(cyl(0.48, 0.48, 0.16, 12, 1.6), MS.brass, hx - 1.2 - L * t, hy + 3, hz, 0, { rz: Math.PI / 2 });
    col({ type: 'cyl', x: hx, z: hz, r: 1.6, top: hy + 20, noStand: true });
  }

  // (stage 2, principal68s2.js: its hand-built parts join this merge, so they add no draw of their own)
  more?.({ S, put, houseAt, MS, built });
  // one draw per material per 96 m cell (Citadel's houses: town.js) (the houses, terraces, quay, Library and fortress together)
  // (stage 6: the textured parts are many draws of few triangles (signs, shutters, roofs' trims): they merge in wide cells,
  //  so a wide view draws them a few times; the plain-coloured parts carry the triangles and keep the small cells, so a
  //  view from the ground culls what is behind. `&p68light=old`: one cell size for all, as before.)
  if (P68S6 && LIGHT6) {
    const tris = (o) => (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3, tot = new Map();
    const ok = (o) => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(o.material) && !o.userData.keep;
    S.traverse((o) => { if (ok(o) && o.material.map) tot.set(o.material.map.uuid, (tot.get(o.material.map.uuid) || 0) + tris(o)); });
    // (and the ground cover, which casts no shadow: cells of twice the side)
    const pass = (cell, mine) => {
      const held = [], was = new Set(S.children), made = [];
      S.traverse((o) => { if (ok(o) && !mine(o)) { o.userData.keep = true; held.push(o); } });
      mergeStatic(S, { recolor: true, retex: true, cell });
      for (const c of S.children) if (!was.has(c) && c.name === 'merged') { c.userData.keep = true; made.push(c); }   // (not merged again below)
      for (const o of held) delete o.userData.keep;
      return made;
    };
    pass(LIGHT6, (o) => o.material.map && tot.get(o.material.map.uuid) <= 60000);
    // (stage 7b, principal68s7b.js: the smallest parts cast no shadow of their own (a flower's head, a stem, a jar), and the
    //  ground cover is merged in small cells, each left out of the frame beyond a distance from the camera: tufts and flowers
    //  are specks there, and the island's widest views drew all of them)
    const C7B = S7_ON && P68S7B;
    if (C7B) S.traverse((o) => { if (ok(o) && o.castShadow && TINY7B(o)) o.castShadow = false; });
    const cover = pass(C7B && COVER7B.on ? COVER7B.cell : CELL6 * 2, (o) => !o.material.map && !o.castShadow);
    if (C7B) for (const c of cover) c.userData.cover7b = true;
  }
  mergeStatic(S, { recolor: true, retex: true, cell: P68S6 ? (S7_ON && P68S7B && LIGHT6 ? CELL7B : CELL6) : 96 });   // (stage 6: smaller cells for the heavy parts; stage 7b: smaller again, principal68s7b.js CELL7B)
  return { S };
}
