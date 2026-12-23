// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Under Celebration, the gas works (SOUSCELB.ILE; origin (3220, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import * as THREE from 'three';
import { isle1912 } from './common.js';
import { at167 } from './common.js';
import { pm, bbox } from '../kit.js';

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912undergas=old: the island as before its branch)
export const NEW1912 = isle1912('undergas');

// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Under Celebration): the pump engine by the gas holder is ours only (the
// original has nothing there: LBA2-AUDIT-1912 section 8, "ours with nothing under it"); its story role (the fitter tends
// it, islandlife.js) keeps it. The owner (19.12): it moves to free ground within 8 m of its old spot, PUMP_OLD -> PUMP1912:
// 3 m north, from the paved yard's south rim, where its plinth stood half on the bank, onto the yard's level middle
export const PUMP_OLD = { x: -13, z: -17.5 }, PUMP1912 = { x: -13.0, z: -20.5 };
// the island's places (island-local metres): the gas works (the arrival faces it), its pump engine and gas holder, the lookout
export const ANCHORS = {
  gasWorks: { x: -15, z: -25 }, pump: NEW1912 ? PUMP1912 : PUMP_OLD, holder: { x: -12.5, z: -33 }, lookout: { x: 20, z: -10 },
};
const A = ANCHORS;

// ISLES-1912: the original's doors, its outdoor scenes' (131, its later twin 219, and the side scenes 130 and 132) scene
// changes, island-local m, read from lba2remake.net (the scenes' TELEPORT zones; the section-edge strips left out): one
// door, to scene 129, at (10.70, -38.95), 9.36 m up, on the east wall of the original's building (body 0), which is our
// gas works' gauge room (`undergas-8--39`, ihomes.js; the house's middle (8.13, -39.38), 4.02 x 5.14 m). DOORS1912 (as
// Knartas's): the house, the wall its door is on now ([x, z] outward), how far along that wall from its middle, and the
// original's door (x, z, the scene it led to). Its door was on the north wall, 3.8 m from the original's; now on the east
// wall 0.43 m south of its middle: 0.56 m from it. The id, room, routes and saves stay as they were.
export const DOORS1912 = [[8.13, -39.38, 1, 0, 0.43, 10.70, -38.95, 129]];
const face1912 = (o) => {
  if (!NEW1912) return null;
  const d = DOORS1912.find((q) => Math.abs(q[0] - o.x) < 0.1 && Math.abs(q[1] - o.z) < 0.1);
  return d ? { face: [d[2], d[3]], w: d[4] } : null;
};

// ---------------------------------------------------------------- ISLES-1912: the cooled channels (the owner, 19.12, option 2)
// The original's Under Celebration is dark rock with red lava running in channels: one from the high yard's east edge
// down to the east (z about -28), one from there south the length of the island (x 22 to 42), a pool in the south-east
// and the shore's rim round the south and east. Twelve years on they are cooled: a dark crust over the original's layout,
// a dim orange glow in its cracks, walkable, a low stone rim where a way crosses. CHANNELS1912 is that layout on the
// original's own ground grid (0.856 m, half our terrain's cell, its lines on our terrain's points): 'c' a cell the
// original draws as lava, '.' none; a row run-length coded, rows from j0. Measured from the original's ground textures
// (numbers only, island-centred metres, as assets/lba2/islands/; no graphics).
export const CHANNELS1912 = {
  x0: -54.78979, z0: -54.78979, step: 0.856090, n: 128, j0: 7,
  rows: [
    '.117c2',
    '.118c5',
    '.119c4',
    '.121c2',
    '.122c2',
    '.123c2',
    '.123c2',
    '.123c2',
    '.123c2',
    '.123c3',
    '.123c3',
    '.123c3',
    '.123c3',
    '.123c3',
    '.121c5',
    '.121c5',
    '.101c8.12c6',
    '.100c10.10c8',
    '.100c13.3c12',
    '.100c19.6c3',
    '.100c18.8c2',
    '.64c2.16c4.13c15.12c2',
    '.64c23.5c21.14c',
    '.64c48',
    '.64c48',
    '.64c48',
    '.64c14.2c32',
    '.69c8.4c32',
    '.75c3.2c2.9c22',
    '.76c5.11c21',
    '.93c20',
    '.95c18.14c',
    '.97c17.13c',
    '.98c17.11c2',
    '.99c17.10c2',
    '.100c17.9c',
    '.101c21.3c2',
    '.100c28',
    '.100c13.11c4',
    '.99c13.13c3',
    '.99c11.16c2',
    '.98c10.18c2',
    '.98c10.19c',
    '.98c9',
    '.99c7',
    '.99c6',
    '.98c7',
    '.98c6',
    '.98c5',
    '.98c5',
    '.99c4',
    '.99c4',
    '.98c5',
    '.98c6',
    '.98c7',
    '.97c9',
    '.97c11',
    '.96c12',
    '.95c13',
    '.95c13',
    '.95c14',
    '.95c15',
    '.96c14',
    '.96c15',
    '.96c16',
    '.97c15',
    '.98c15',
    '.104c9',
    '.105c9',
    '.107c7',
    '.70c5.34c5',
    '.69c5.36c4',
    '.69c4.37c5',
    '.69c4.37c5',
    '.68c5.37c5',
    '.67c5.38c4',
    '.67c4.39c4',
    '.67c4.39c3',
    '.67c4.39c2',
    '.68c3.39c2',
    '.68c3.38c3',
    '.68c3.37c4',
    '.69c3.35c4',
    '.69c4.33c4',
    '.69c4.32c4',
    '.70c3.31c5',
    '.71c2.30c5',
    '.72c2.29c5',
    '.72c5.26c4',
    '.73c5.26c3',
    '.75c5.25c2',
    '.77c4.25c',
    '.79c4.c.21c2',
    '.80c5.22c2',
    '.79c6.23c',
    '.75c10.23c',
    '.74c11.23c2',
    '.72c13.23c2',
    '.71c5.6c3.24c2',
    '.69c6.8c2.24c4',
    '.69c5.10c.24c5',
    '.69c4.35c7',
    '.69c5.33c11',
    '.69c5.32c12',
    '.69c5.32c12.4c2',
    '.70c4.37c8.2c4',
    '.70c4.38c13',
    '.70c4.38c14',
    '.70c5.38c13',
    '.71c4.38c13',
    '.71c5.38c12',
    '.71c6.36c13',
    '.73c5.35c12',
    '.74c5.34c12',
    '.76c4.10c5.18c11',
    '.77c4.7c9.15c11',
    '.78c12.4c4.7c2.3c12',
    '.80c9.7c4.3c19',
    '.82c5.10c24',
    '.104c15',
    '.106c12',
  ],
};
let CH = null;   // (the plan decoded: one byte a cell, n x n)
const chan = () => {
  if (CH) return CH;
  const P = CHANNELS1912; CH = new Uint8Array(P.n * P.n);
  P.rows.forEach((r, k) => { let i = 0; for (const m of r.matchAll(/([c.])(\d*)/g)) { const n = m[2] ? +m[2] : 1; if (m[1] === 'c') for (let q = 0; q < n; q++) CH[(P.j0 + k) * P.n + i + q] = 1; i += n; } });
  return CH;
};
// a cell of the channels at island-local x, z
export const channelAt = (x, z) => { const P = CHANNELS1912, i = Math.floor((x - P.x0) / P.step), j = Math.floor((z - P.z0) / P.step); return i >= 0 && j >= 0 && i < P.n && j < P.n && chan()[j * P.n + i] === 1; };
// the crust's share at a point of our terrain (its points sit on the corners of the plan's cells): the four cells round it
export function crust1912(x, z) {
  if (!NEW1912) return 0;
  const e = CHANNELS1912.step / 2;
  return ((channelAt(x - e, z - e) ? 1 : 0) + (channelAt(x + e, z - e) ? 1 : 0) + (channelAt(x - e, z + e) ? 1 : 0) + (channelAt(x + e, z + e) ? 1 : 0)) / 4;
}
// the crust's colour: dark cooled rock, a little warm (the terrain's vertex colour over the island's quiet granite)
export const CRUST1912 = '#5a4038';
// the ways across (straight, level across: a channel's floor is the original's): where the walk from the gas works to the
// lookout's yard, the east shore and the south-east pool crosses a channel. [middle x, z, the way's direction x, z]
export const CROSS1912 = [[21.0, -27.0, 0, 1], [31.7, -5.0, 1, 0], [39.8, 20.0, 1, 0]];
const WAY_HALF = 1.0, RIM_OUT = 1.18;
// (seeded noise for the cracks: the same island every load)
const rnd1912 = (seed) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
let crackM = null;
// the cracks and the rims, on the built ground (zislands.js S.extra, after the island's objects): the cracks one strip
// geometry with a dim orange emissive (the batch's per-vertex emissive: no light, no pass of its own), in the island's
// batch with its pieces; the rims the island's calm stone. No collider: the crust is the terrain, walked as before; the
// rims are 0.14 m (under a step). Returns the counts for the test.
function channels1912({ B, stoneM, gy, land }) {
  const P = CHANNELS1912, s = P.step, onWay = (x, z) => CROSS1912.some(([cx, cz, dx, dz]) => { const u = (x - cx) * dx + (z - cz) * dz, v = (x - cx) * -dz + (z - cz) * dx; return Math.abs(v) < WAY_HALF + 0.35 && Math.abs(u) < 9; });
  // the plates' cracks: plate middles jittered on a 1.6 m lattice over the channels' inner cells (all eight round them
  // channel and land, so not on the brink, where the drawn ground leaves the walked); a crack is the line between two
  // neighbouring plates (the bisector, as a cooled crust breaks), in three wobbling pieces
  const inner = (x, z) => { for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) if (!channelAt(x + a * s, z + b * s) || !land(x + a * s, z + b * s)) return false; return gy(x, z) > 0.8; };
  const r = rnd1912(1912), L = 2.1, pts = [];
  for (let z = P.z0; z < P.z0 + P.n * s; z += L) for (let x = P.x0; x < P.x0 + P.n * s; x += L) { const px = x + r() * L, pz = z + r() * L; if (inner(px, pz) && !onWay(px, pz)) pts.push([px, pz]); }
  const pos = [], col = [], idx = [], C0 = [0.16, 0.05, 0.02], C1 = [0.22, 0.07, 0.025];
  const strip = (line, w) => {
    const n = line.length, base = pos.length / 3;
    for (let k = 0; k < n; k++) {
      const [x, z] = line[k], a = line[Math.max(0, k - 1)], b = line[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, ww = w * (k === 0 || k === n - 1 ? 0.25 : 1);
      const c = k % 2 ? C1 : C0;
      for (const sg of [-1, 1]) { const px = x - (dz / l) * ww * sg, pz = z + (dx / l) * ww * sg; pos.push(px, gy(px, pz) + 0.04, pz); col.push(...c); }
    }
    for (let k = 0; k < n - 1; k++) { const q = base + k * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
  };
  let cracks = 0;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
    const [ax, az] = pts[i], [bx, bz] = pts[j], d = Math.hypot(bx - ax, bz - az); if (d > L * 1.6 || d < 0.8) continue;
    // (neighbouring plates only: no third plate's middle nearer their meeting point than they are, so the cracks close
    //  into plates and never cross)
    if (pts.some((q, k) => k !== i && k !== j && Math.hypot(q[0] - (ax + bx) / 2, q[1] - (az + bz) / 2) < d / 2)) continue;
    const mx = (ax + bx) / 2, mz = (az + bz) / 2, ux = -(bz - az) / d, uz = (bx - ax) / d, half = d * (0.26 + 0.12 * r());
    const line = []; for (let k = 0; k <= 4; k++) { const t = -half + (2 * half * k) / 4, wob = k === 0 || k === 4 ? 0 : (r() - 0.5) * 0.22; line.push([mx + ux * t + (bx - ax) / d * wob, mz + uz * t + (bz - az) / d * wob]); }
    if (!line.every(([x, z]) => inner(x, z) && !onWay(x, z))) continue;
    strip(line, 0.022 + 0.018 * r()); cracks++;
  }
  if (cracks) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
    // (lsNoLamp: not a lamp's bulb to the lamp scan (engine/lightlamps.js), which would give glowing ground pool
    //  markers and dim it by day: embers glow the same day and night, and light nothing round them)
    crackM ||= pm('#ffffff', 0.9, { vertexColors: true, emissive: '#ff4a10', emissiveIntensity: 0.3, userData: { lsNoLamp: true } });
    B.add(g, crackM, 0, 0, 0);
  }
  // the rims: each way across, a row of low stones either side of it, across the channel from bank to bank (0.4 m onto
  // each); each stone 0.84 m along, its top 0.14 m over the highest ground under it, its foot 0.1 m into the lowest
  let rims = 0; const ways = [];
  for (const [cx, cz, dx, dz] of CROSS1912) {
    let u0 = 0, u1 = 0; while (u0 > -12 && channelAt(cx + dx * (u0 - 0.2), cz + dz * (u0 - 0.2))) u0 -= 0.2; while (u1 < 12 && channelAt(cx + dx * (u1 + 0.2), cz + dz * (u1 + 0.2))) u1 += 0.2;
    u0 -= 0.4; u1 += 0.4; ways.push({ x: cx, z: cz, dx, dz, u0: +u0.toFixed(2), u1: +u1.toFixed(2) });
    const n = Math.max(2, Math.round((u1 - u0) / 0.86)), len = (u1 - u0) / n;
    for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
      const u = u0 + (k + 0.5) * len, x = cx + dx * u - dz * RIM_OUT * side, z = cz + dz * u + dx * RIM_OUT * side;
      const hs = [-0.45, 0, 0.45].flatMap((t) => [-0.13, 0.13].map((w) => gy(x + dx * len * t - dz * w, z + dz * len * t + dx * w)));
      const lo = Math.min(...hs) - 0.1, hi = Math.max(...hs) + 0.14, h = +(hi - lo).toFixed(2);
      B.add(bbox(len - 0.04, h, 0.26, 0.03, 1.8, '1912'), stoneM, x, (lo + hi) / 2, z, 0, Math.atan2(dx, dz) + Math.PI / 2);
      rims++;
    }
  }
  return { cracks, plates: pts.length, rims, ways };
}

// Undergas: the gas works' big jars (bodies 1, 2) kept in one yard by the lookout, where four stand together on the flat;
// the strays on the slopes and the hilltop left out
const UND_DROP167 = [[1, 17.58, -15.74], [2, 10.1, -13.61], [2, 20.83, 22.92], [1, 49.32, 28.65], [1, 23.11, 1.79]];
const undLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !UND_DROP167.some(([b, x, z]) => at167(o, b, x, z))) });
// ISLES-1912: the first pump engine moved to PUMP1912 and its pipe's end with it, the second engine (ours only, nothing of
// the story by it) cut: the owner, 19.12. Done on the finished plan (zislands.js, after S.dress), as SIGNS-613 takes a bin
// out: the island's pieces are dealt by one seeded draw, so moving the engine before it dealt every lamp, crate and sign
// of the yard anew. This way every other piece stands where it stood.
function settle1912(items) {
  const p = items.find((q) => q.kind === 'pump' && Math.hypot(q.x - PUMP_OLD.x, q.z - PUMP_OLD.z) < 2.6);
  if (!p) return;
  const end = { x: p.x - 2.4, z: p.z - 1.4 }, dx = PUMP1912.x - p.x, dz = PUMP1912.z - p.z;
  const pipe = items.find((q) => q.kind === 'pipe' && Math.hypot(q.pts.at(-1).x - end.x, q.pts.at(-1).z - end.z) < 0.05);
  p.x = PUMP1912.x; p.z = PUMP1912.z;
  if (pipe) { const P = pipe.pts; P[1].z += dz / 2; P[2].x += dx; P[2].z += dz / 2; P[3].x += dx; P[3].z += dz; pipe.x = P[2].x; pipe.z = P[2].z; }
  const i = items.findIndex((q) => q !== p && q.kind === 'pump'); if (i >= 0) items.splice(i, 1);
}
export const STYLE = {   // Under Celebration: the gas works — a gas holder and a pump engine, pipes, caged lamps, a dimmer sky
  trees: '#d8d0e8', ground: ['#c8c8a8', '#b8bca0', '#c8b8a8'], pave: 'concrete', paveAt: (x, z) => Math.hypot(x + 17, z + 28) < 15,
  walls: ['#d8d0d8', '#c8c8d0', '#d8c8c0'], domes: [['#4a5a6a', '#a8b8c8'], ['#2f8a9a', '#a8e8ee']],
  env: { fog: '#cdb8cc', sun: '#ffe2c8', hemiSky: '#d8cce8', hemiGround: '#5a4c62', sunI: 2.0, hemiI: 1.05, fogRange: [75, 260] },
  target: { x: A.gasWorks.x, z: A.gasWorks.z, word: 'GAS WORKS' }, near: 16, far: 30,
  crates: 'cargo', lines: null,
  // (ISLES-1912: the gauge room's door on the original's spot; the cooled channels: the crust in the terrain's own colour
  //  and splat (crust1912, zislands.js), the cracks and the rims after the objects; ?isles1912undergas=old: as before)
  face1912, crust1912: NEW1912 ? crust1912 : null, crustCol: CRUST1912,
  extra: NEW1912 ? (api) => { api.R.channels1912 = channels1912(api); } : undefined,
  w167: { layout: undLayout167 },   // (WORLD-167z: the jars in one yard)
  landmark(api) {
    const pois = [{ ...api.S.target }];
    const g = api.near('gasHolder', A.holder.x, A.holder.z, 0, { r: 2.6, h: 5.2 }, 3);
    const p = api.near('pump', PUMP_OLD.x, PUMP_OLD.z, Math.PI / 2, {}, 2.5);   // (ISLES-1912: dealt where it was, moved by settle1912 below)
    if (g && p) api.pipe([{ x: g.x - 3.0, z: g.z + 1.5, h: 1.2 }, { x: g.x - 3.0, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: (g.z + p.z) / 2, h: 2.6 }, { x: p.x - 2.4, z: p.z - 1.4, h: 1.0 }]);
    if (g) pois.push({ x: g.x - 4.4, z: g.z, word: 'PUMP HOUSE', at: g });
    const g2 = api.near('gasHolder', -24, -41, 0, { r: 2.0, h: 4.2 }, 4);
    if (g && g2) api.pipe([{ x: g2.x + 2.4, z: g2.z, h: 1.0 }, { x: g2.x + 3.2, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g2.z, h: 2.7 }, { x: g.x - 3.4, z: g.z - 1.6, h: 1.2 }]);
    return pois;
  },
  dress(api) {
    api.open('bottles', 4, { lo: 1.2, space: 5, around: { x: -18, z: -26, r: 16 }, opts: (i) => ({ n: 3 + (i % 3) }) });
    api.open('cageLamp', 8, { lo: 1.5, space: 7, around: { x: -22, z: -28, r: 22 } });
    // (ISLES-1912: the second engine is dealt here as before and taken out by settle1912 below, so the pieces after it keep their spots)
    api.open('pump', 1, { lo: 2.5, space: 8, around: { x: -30, z: -40, r: 10 } });
    api.open('crates', 4, { lo: 1.4, space: 5, around: { x: -20, z: -30, r: 18 }, opts: (i) => ({ kind: 'cargo', n: 2 + (i % 2), seed: i + 9 }) });
    api.open('barrels', 4, { lo: 1.3, space: 5, around: { x: -22, z: -26, r: 18 } });
    api.open('warn', 3, { lo: 1.2, space: 8, around: { x: -14, z: -26, r: 10 }, face: api.spawn, opts: (i) => ({ text: ['NO NAKED FLAMES', 'KEEP CLEAR', 'MIND THE EDGE'][i % 3] }) });
    api.street({ benches: 2, clutter: 8, kinds: ['barrels', 'crates', 'bottles', 'bin'], lamps: 0, cage: 10, doors: 0.8, banners: 0, lines: false });
    api.signs([{ word: 'LOOKOUT', x: A.lookout.x, z: A.lookout.z }]);
  },
  settle1912: NEW1912 ? settle1912 : null,
};

