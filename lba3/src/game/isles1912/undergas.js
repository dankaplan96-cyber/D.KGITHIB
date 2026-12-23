// ISLES-1912 I0 (docs/lba-maturity/ISLES-1912-I0.md): Under Celebration, the gas works (SOUSCELB.ILE; origin (3220, 1800)).
// Split out of zislands.js with no change: the island's style entry (STYLE: read by zislands.js's builder) and the
// helpers only it uses. ANCHORS: the island's places that story spots follow (island-local metres; anchorAt in
// common.js gives the world point). The island's ISLES-1912 branch edits this file.
import * as THREE from 'three';
import { isle1912 } from './common.js';
import { at167 } from './common.js';

// (ISLES-1912: this island's own switch, ?isles1912=old or ?isles1912undergas=old: the island as before its branch)
export const NEW1912 = isle1912('undergas');

// ISLES-1912 (docs/lba-maturity/ISLES-1912.md, Under Celebration): the pump engine by the gas holder is ours only (the
// original has nothing there: LBA2-AUDIT-1912 section 8, "ours with nothing under it"); its story role (the fitter tends
// it, islandlife.js) keeps it. The owner (19.12): it moves to free ground within 8 m of its old spot, PUMP_OLD -> PUMP1912:
// 2.5 m north, from the paved yard's south rim, where its plinth stood half on the bank, onto the yard's level ground, 1.2 m
// clear of the crate, the sign and the pipe round it
export const PUMP_OLD = { x: -13, z: -17.5 }, PUMP1912 = { x: -12.5, z: -20.0 };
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
const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
// the ways across, where people really cross (measured: the walks' own plans): from the lookout to the gauge room's door,
// from the lookout to the east shore, and to the south-east pool. The first pass's rims stood 5-11 m from them, two of the
// three between banks of slope 2 that nobody can walk. [a point on the way x, z, its direction x, z; each bank's ramp: its
// foot and its top, m along the way from the point]
export const CROSS1912 = [[16.27, -27.5, 0, 1, [-3.32, -6.74], [3.5, 5.2]], [34.0, 5.14, 1, 0, [-6.6, -11.74], [7.1, 10.51]], [36.8, 30.82, 1, 0, [0.87, -4.27], [0.87, 6.0]]];
const RIM_OUT = 1.18, WAY_ON = 3;
let WAYS_ = null;
// each way with where it meets the channel's two edges, u0 and u1 (m along it from its point)
const ways1912 = () => WAYS_ ||= CROSS1912.map(([x, z, dx, dz, r0, r1]) => {
  let u0 = 0, u1 = 0; while (u0 > -14 && channelAt(x + dx * (u0 - 0.2), z + dz * (u0 - 0.2))) u0 -= 0.2; while (u1 < 14 && channelAt(x + dx * (u1 + 0.2), z + dz * (u1 + 0.2))) u1 += 0.2;
  return { x, z, dx, dz, u0: +u0.toFixed(2), u1: +u1.toFixed(2), ramps: [r0, r1] };
});
const onWay = (w, x, z) => [(x - w.x) * w.dx + (z - w.z) * w.dz, (x - w.x) * -w.dz + (z - w.z) * w.dx];
// the trodden track's share at a point (the terrain's earth and path tint): between the rims, and WAY_ON m on past each edge
export function way1912(x, z) {
  if (!NEW1912) return 0;
  let k = 0;
  for (const w of ways1912()) { const [u, v] = onWay(w, x, z); k = Math.max(k, smooth(1.9, 0.8, Math.abs(v)) * smooth(w.u0 - WAY_ON, w.u0 - WAY_ON + 1.5, u) * smooth(w.u1 + WAY_ON, w.u1 + WAY_ON - 1.5, u)); }
  return k;
}
// the banks where the ways go down onto the channel: the original's rise up to 1.7 there (he walks straight up 1.1); each an
// even ramp from its foot to its top, both at the ground's own height (cut and fill, the points within 1.9 m of the way),
// the tops clear of the big jar and the crates that stand by them (zislands.js: the built ground; the yard is dealt over
// the ground as it was)
const grade1912 = (L) => {
  const h = L.heights.slice(), x0 = -((L.nx - 1) * L.cell) / 2, z0 = -((L.nz - 1) * L.cell) / 2;
  const at = (x, z) => { const u = (x - x0) / L.cell, v = (z - z0) / L.cell, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, q = (a, b) => L.heights[b * L.nx + a] ?? 0; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; };
  for (const w of ways1912()) for (const [f, t] of w.ramps) {
    const hf = at(w.x + w.dx * f, w.z + w.dz * f), ht = at(w.x + w.dx * t, w.z + w.dz * t);
    for (let j = 0; j < L.nz; j++) for (let i = 0; i < L.nx; i++) {
      const k = j * L.nx + i; if (h[k] == null) continue;
      const [u, v] = onWay(w, x0 + i * L.cell, z0 + j * L.cell), q = (u - f) / (t - f);
      if (Math.abs(v) < 1.9 && q > 0.02 && q < 0.98) h[k] = Math.round(hf + (ht - hf) * q);
    }
  }
  return { ...L, heights: h };
};
// the crust's share at a point of our terrain (its points sit on the corners of the plan's cells): the four cells round it
const share1912 = (x, z) => { const e = CHANNELS1912.step / 2; return ((channelAt(x - e, z - e) ? 1 : 0) + (channelAt(x + e, z - e) ? 1 : 0) + (channelAt(x - e, z + e) ? 1 : 0) + (channelAt(x + e, z + e) ? 1 : 0)) / 4; };
// (on the steep banks the crust fades out, but on the fall from the high yard, where the original's lava came down)
const CLIMB = 0.8;   // (the steepest face the crust lies on, off the fall)
const FALL = (x, z) => x < 11.5 && x > -2 && z > -32 && z < -22.4;
const steepOff = (x, z, slope) => (FALL(x, z) ? 1 : smooth(1.75, 1.05, slope));
export function crust1912(x, z, slope = 0) { return NEW1912 ? share1912(x, z) * steepOff(x, z, slope) : 0; }
// the ground's colour under and round the crust: scorched dark rock (the terrain's vertex colour over its quiet granite)
export const CRUST1912 = '#453c3e';
// (seeded noise: the same island every load)
const rnd1912 = (seed) => { let t = seed >>> 0; return () => { t = (t + 0x6d2b79f5) >>> 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
// the cooled lava as a painted tile, 512 px for LAVA_M m, seamless: dark plates (the Voronoi cells of a jittered 6 x 6
// lattice, a quarter of its points left out so some are twice the others, their lines wavered), each
// its own grey with ropy streaks and a paler rim; the joints between them dark grooves, some with a thin orange core. Alpha: a plate's own number, 0.55-1: with the sheet's alpha falling at the
// channel's edge and an alpha test at 0.5, the crust ends plate by plate, not in a line
const LAVA_M = 6.4;
let lavaM = null;
function lavaMat() {
  if (lavaM) return lavaM;
  const S = 512, G = 6, r = rnd1912(1912), px = [], tone = [], al = [], hot = [];
  for (let k = 0; k < G * G; k++) { px.push(r() < 0.24 ? null : [(k % G + 0.03 + 0.94 * r()) / G, (Math.floor(k / G) + 0.03 + 0.94 * r()) / G]); tone.push(r()); al.push(0.55 + 0.45 * r()); hot.push(r()); }
  const T = Math.PI * 2, wave = (a, b, p) => Math.sin(T * (a + p)) * Math.cos(T * (b - p));
  // (value noise on an n x n lattice, seamless, drawn once for every point of the tile)
  const vn = (n, seed) => {
    const q = rnd1912(seed), v = Float64Array.from({ length: n * n }, q), F = new Float32Array(S * S), I = new Int32Array(S), J = new Int32Array(S), U = new Float64Array(S);
    for (let x = 0; x < S; x++) { const a = (x / S) * n, i = Math.floor(a), t = a - i; I[x] = i % n; J[x] = (i + 1) % n; U[x] = t * t * (3 - 2 * t); }
    for (let y = 0; y < S; y++) { const p = I[y] * n, o = J[y] * n, w = U[y]; for (let x = 0; x < S; x++) { const i = I[x], j = J[x], u = U[x]; F[y * S + x] = (v[p + i] * (1 - u) + v[p + j] * u) * (1 - w) + (v[o + i] * (1 - u) + v[o + j] * u) * w; } }
    return F;
  };
  const N1 = vn(16, 3), N2 = vn(48, 5), N3 = vn(5, 7), N4 = vn(110, 9);
  // (the plates' points round each cell of the lattice, over the tile's edges)
  const near = []; for (let cj = -1; cj <= G; cj++) for (let ci = -1; ci <= G; ci++) { const L = []; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const i = ci + a, j = cj + b, k = (((j % G) + G) % G) * G + (((i % G) + G) % G); if (px[k]) L.push(px[k][0] + Math.floor(i / G), px[k][1] + Math.floor(j / G), k); } near.push(Float64Array.from(L)); }
  const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d'), im = g.createImageData(S, S), D = im.data, im2 = g.createImageData(S, S), M = im2.data;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u0 = x / S, v0 = y / S, h = y * S + x, h2 = x * S + y, n1 = N1[h], n2 = N2[h], n3 = N3[h];
    const u = u0 + (n1 - 0.5) * 0.045 + (n2 - 0.5) * 0.012, v = v0 + (N1[h2] - 0.5) * 0.045 + (N2[h2] - 0.5) * 0.012;
    const L = near[(Math.floor(v * G) + 1) * (G + 2) + Math.floor(u * G) + 1];
    let d1 = 9, d2 = 9, k1 = 0, k2 = 0, ax = 0, ay = 0, bx = 0, by = 0;
    for (let m = 0; m < L.length; m += 3) {
      const qx = L[m], qy = L[m + 1], k = L[m + 2], d = (qx - u) * (qx - u) + (qy - v) * (qy - v);
      if (d < d1) { d2 = d1; k2 = k1; bx = ax; by = ay; d1 = d; k1 = k; ax = qx; ay = qy; } else if (d < d2) { d2 = d; k2 = k; bx = qx; by = qy; }
    }
    const l = Math.hypot(bx - ax, by - ay) || 1, e = ((d2 - d1) / (2 * l)) * LAVA_M;   // (m from the joint between the two nearest plates)
    // the plate: its own tone, ropy streaks bent round it, a paler rim just in from the joint
    const rope = Math.sin(26 * Math.hypot(u - ax - 0.06, v - ay + 0.05) * (1 + 0.5 * n3) * T / 3 + 5 * n1) * 0.5 + 0.5;
    let t = 0.2 + 0.1 * tone[k1] + 0.035 * rope + 0.05 * (n2 - 0.5) + 0.05 * (N4[h] - 0.5) + 0.03 * wave(u0, v0, 0.2);
    t += 0.07 * smooth(0.05, 0.1, e) * smooth(0.24, 0.1, e);
    const joint = smooth(0.08, 0.03, e); t *= 1 - 0.75 * joint;
    // the ember in a joint: some joints only (the pair's own number), fading along it
    const w = smooth(0.42, 0.75, (hot[k1] + hot[k2]) / 2 * 0.55 + N3[h2] * 0.6), em = w * smooth(0.036, 0.008, e);
    const o = h * 4;
    D[o] = 255 * Math.min(1, t * 1.03 + em * 0.5); D[o + 1] = 255 * Math.min(1, t * 0.98 + em * 0.14); D[o + 2] = 255 * Math.min(1, t + em * 0.03); D[o + 3] = 255 * al[k1];
    M[o] = 255 * em; M[o + 1] = 255 * em * 0.42; M[o + 2] = 255 * em * 0.12; M[o + 3] = 255;
  }
  const tex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  g.putImageData(im, 0, 0);
  const c2 = document.createElement('canvas'); c2.width = c2.height = S; c2.getContext('2d').putImageData(im2, 0, 0);
  lavaM = new THREE.MeshStandardMaterial({ map: tex(c), emissiveMap: tex(c2), emissive: '#ffffff', emissiveIntensity: 0.6, vertexColors: true, alphaTest: 0.5, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // (the middle of the plate that lies farthest from its neighbours, for the rims' stones: [u, v])
  let far = -1; px.forEach((p, k) => { if (!p) return; let d = 9; px.forEach((q, m) => { if (!q || m === k) return; const a = Math.abs(p[0] - q[0]), b = Math.abs(p[1] - q[1]); d = Math.min(d, Math.hypot(Math.min(a, 1 - a), Math.min(b, 1 - b))); }); if (d > far) { far = d; lavaM.userData.stone = [p[0], 1 - p[1]]; } });
  lavaM.name = 'undergas-lava'; lavaM.userData.lsNoLamp = true;   // (embers: no lamp's bulb to the lamp scan, engine/lightlamps.js; the same glow day and night, lighting nothing round them)
  return lavaM;
}
// the crust and the rims, on the built ground (zislands.js S.extra, after the island's objects). The crust: one sheet laid
// on the terrain (each of the plan's cells two triangles split as the terrain's own, so it lies on it), one draw, no
// shadow of its own. The rims the island's calm stone, in its batch. No collider: the crust is the terrain, walked as
// before; the rims are 0.14 m (under a step). Returns the counts for the test.
function channels1912({ gy, land, group }) {
  const P = CHANNELS1912, s = P.step, N = P.n + 1, vi = new Int32Array(N * N).fill(-1), pos = [], nor = [], col = [], uv = [], idx = [], W = ways1912();
  const wob = (x, z, a, b) => Math.sin(x * a + z * b) * Math.cos(z * a * 0.8 - x * b * 1.3);
  // the sheet's share at each point: the crust's, none on the steep banks nor between a way's rims; smoothed twice over its
  // neighbours, so its outline runs in curves, not along the grid's triangles; a scrap under 12 points goes
  let al = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = P.x0 + i * s, z = P.z0 + j * s, k = share1912(x, z); if (!k) continue;
    const c = 2 * s, sl = Math.hypot(gy(x + c, z) - gy(x - c, z), gy(x, z + c) - gy(x, z - c)) / (2 * c);
    al[j * N + i] = k * (FALL(x, z) ? 1 : smooth(1.7, 1.05, sl));
  }
  for (let pass = 0; pass < 2; pass++) { const o = al.slice(); for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { const k = j * N + i; al[k] = (4 * o[k] + 2 * (o[k - 1] + o[k + 1] + o[k - N] + o[k + N]) + o[k - N - 1] + o[k - N + 1] + o[k + N - 1] + o[k + N + 1]) / 16; } }
  { const seen = new Uint8Array(N * N);
    for (let k0 = 0; k0 < N * N; k0++) { if (seen[k0] || al[k0] < 0.35) continue; const q = [k0]; seen[k0] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, N, -N]) { const m = q[h] + d; if (m >= 0 && m < N * N && !seen[m] && al[m] >= 0.35) { seen[m] = 1; q.push(m); } } if (q.length < 12) for (const m of q) al[m] = 0; } }
  const vert = (i, j) => {
    const k = j * N + i; if (vi[k] >= 0) return vi[k];
    const x = P.x0 + i * s, z = P.z0 + j * s, y = gy(x, z), gx = (gy(x + s, z) - gy(x - s, z)) / (2 * s), gz = (gy(x, z + s) - gy(x, z - s)) / (2 * s), l = Math.hypot(gx, 1, gz);
    let a = Math.min(1, al[k] * 1.5);
    for (const w of W) { const [u, v] = onWay(w, x, z); if (u > w.u0 - 2 && u < w.u1 + 2) a *= smooth(0.9, 1.6, Math.abs(v)); }
    const m = 0.92 + 0.2 * wob(x, z, 0.31, 0.17) + 0.08 * wob(x, z, 0.9, 0.6);
    pos.push(x, y + 0.03, z); nor.push(-gx / l, 1 / l, -gz / l); col.push(m * 1.02, m, m, a);
    // (on the fall the tile runs down the face, not only along the map: else its plates stretch to three times their height)
    const down = 0.7 * Math.max(0, y - 7) * smooth(14, 9, x);
    uv.push((x - down) / LAVA_M + 0.11 * wob(x, z, 0.21, 0.13), z / LAVA_M + 0.11 * wob(z, x, 0.19, 0.16));
    return (vi[k] = pos.length / 3 - 1);
  };
  for (let j = 0; j < P.n; j++) for (let i = 0; i < P.n; i++) {
    let near = false; for (let b = -1; b <= 1 && !near; b++) for (let a = -1; a <= 1; a++) if (channelAt(P.x0 + (i + a + 0.5) * s, P.z0 + (j + b + 0.5) * s)) { near = true; break; }
    if (!near) continue;
    let ok = true; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const x = P.x0 + (i + a) * s, z = P.z0 + (j + b) * s; if (!land(x, z) || gy(x, z) < 0.35) ok = false; }
    if (!ok) continue;
    const q = [vert(i, j), vert(i + 1, j), vert(i, j + 1), vert(i + 1, j + 1)];
    if (q.every((k) => col[k * 4 + 3] < 0.45)) continue;   // (wholly under the alpha test)
    // (each triangle lies in one of the terrain's own: one on a steep face is left out, so the crust ends where the bank's
    //  foot begins, not climbing it; the fall alone runs down its face)
    const Y = q.map((k) => pos[k * 3 + 1]), fall = FALL(P.x0 + (i + 0.5) * s, P.z0 + (j + 0.5) * s);
    if (fall || Math.hypot(Y[1] - Y[0], Y[2] - Y[0]) < CLIMB * s) idx.push(q[0], q[2], q[1]);
    if (fall || Math.hypot(Y[3] - Y[2], Y[3] - Y[1]) < CLIMB * s) idx.push(q[3], q[1], q[2]);
  }
  const lavaMt = lavaMat(), ground = pos.length / 3;
  // the rims: each way across, a row of low worn stones either side of it, from bank to bank (0.4 m onto each), a gap
  // between them; each stone's top 0.14 m over the highest ground under it, its foot 0.1 m into the lowest. They are part of
  // the sheet's own mesh, so they cost no draw and no shadow of their own: each a block with its top edges worn down, painted
  // from the middle of one of the tile's plates, five to seven times as bright (pale stone)
  let rims = 0; const r = rnd1912(77), [su, sv] = lavaMt.userData.stone;
  const stone = (x, z, dx, dz, turn, hl, lo, hi, m, rise = 0, hw = 0.13, e = 0.045) => {
    const c = Math.cos(turn), n = Math.sin(turn), ax = dx * c - dz * n, az = dz * c + dx * n, t = r();
    const at = (l, q, y) => [x + ax * l - az * q, y + rise * l, z + az * l + ax * q];
    const ring = (l, q, y) => [at(-l, -q, y), at(l, -q, y), at(l, q, y), at(-l, q, y)], R0 = ring(hl, hw, lo), R1 = ring(hl, hw, hi - e), R2 = ring(hl - e, hw - e, hi);
    const face = (A, B1, C, D) => {
      const u = [B1[0] - A[0], B1[1] - A[1], B1[2] - A[2]], v = [D[0] - A[0], D[1] - A[1], D[2] - A[2]], N0 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...N0) || 1;
      const f = pos.length / 3, out = (N0[1] > 0.01 * l) || (Math.abs(N0[1]) <= 0.01 * l && N0[0] * (A[0] + C[0] - 2 * x) + N0[2] * (A[2] + C[2] - 2 * z) > 0) ? 1 : -1;
      [A, B1, C, D].forEach((P0, k) => { pos.push(...P0); nor.push(out * N0[0] / l, out * N0[1] / l, out * N0[2] / l); col.push(m, m * 0.95, m * 0.98, 1); uv.push(su + 0.03 * (k === 1 || k === 2 ? 1 : -1), sv + 0.012 * (k > 1 ? 1 : -1) + 0.02 * (t - 0.5)); });
      if (out > 0) idx.push(f, f + 1, f + 2, f, f + 2, f + 3); else idx.push(f, f + 2, f + 1, f, f + 3, f + 2);
    };
    for (let k = 0; k < 4; k++) { const q = (k + 1) % 4; face(R0[k], R0[q], R1[q], R1[k]); if (e) face(R1[k], R1[q], R2[q], R2[k]); }
    face(...R2);
  };
  for (const w of W) {
    const u0 = w.u0 - 0.4, u1 = w.u1 + 0.4, n = Math.max(2, Math.round((u1 - u0) / 1.15)), len = (u1 - u0) / n;
    for (const side of [-1, 1]) for (let k = 0; k < n; k++) {
      const L = len - 0.18 - 0.16 * r(), u = u0 + (k + 0.5) * len, out = RIM_OUT + 0.08 * (r() - 0.5), x = w.x + w.dx * u - w.dz * out * side, z = w.z + w.dz * u + w.dx * out * side;
      // (it lies with its ground: tilted along the way, its top 0.14 m over the highest of it)
      const g = (t, q) => gy(x + w.dx * L * t - w.dz * q, z + w.dz * L * t + w.dx * q), at = (t) => (g(t, -0.13) + g(t, 0.13)) / 2, rise = (at(0.5) - at(-0.5)) / L;
      const hs = [-0.5, -0.25, 0, 0.25, 0.5].flatMap((t) => [-0.13, 0.13].map((q) => g(t, q) - rise * L * t));
      stone(x, z, w.dx, w.dz, 0.08 * (r() - 0.5), L / 2, Math.min(...hs) - 0.1, Math.max(...hs) + 0.14, 5.6 + 1.6 * r(), rise); rims++;
    }
  }
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), lavaMt); mesh.name = 'undergas-lava'; mesh.receiveShadow = true; group.add(mesh);
  const fill = () => { const g = mesh.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); };
  fill();
  // (the kerbs round the island's paving pieces (zislands.js, traced later: [x, y, z, the way they run, their length]) are
  //  stones of the same kind: in this mesh too, in place of a mesh of their own, so the lava adds no draw to any view)
  const kerbs = (list) => { for (const [x, y, z, a, len] of list) stone(x, z, Math.sin(a), Math.cos(a), 0, len / 2, y - 0.05, y + 0.09, 6.6, 0, 0.1, 0); fill(); };
  return { tris: idx.length / 3, ground, rims, ways: W, kerbs };
}

// Undergas: the gas works' big jars (bodies 1, 2) kept in one yard by the lookout, where four stand together on the flat;
// the strays on the slopes and the hilltop left out
const UND_DROP167 = [[1, 17.58, -15.74], [2, 10.1, -13.61], [2, 20.83, 22.92], [1, 49.32, 28.65], [1, 23.11, 1.79]];
const undLayout167 = (L) => ({ ...L, decor: L.decor.filter((o) => !UND_DROP167.some(([b, x, z]) => at167(o, b, x, z))) });
// ISLES-1912: the first pump engine moved to PUMP1912 and its pipe's end with it, the second engine (ours only, nothing of
// the story by it) cut: the owner, 19.12. Done on the finished plan (zislands.js, after S.dress), as SIGNS-613 takes a bin
// out: the island's pieces are dealt by one seeded draw, so moving the engine before it dealt every lamp, crate and sign
// of the yard anew. This way every other piece stands where it stood.
// (CUT_PUMP: the second engine's spot, for the old mine's search (story/arsenal.js aditSpot): the mine, 3.5 m of clear ground
//  round it, had been kept off it and must not move onto it now; r: that plus the engine's own reach)
// (OFF_CRUST: the bin dealt onto what is now the crust, onto the bank by it: [kind, x, z, new x, z]; the two bottle racks
//  dealt on it are not built: PLACE-325 drops them)
const OFF_CRUST = [['bin', 38.21, -26.29, 44.79, -23.9]];
const CUT_PUMP = { x: -30.29, z: -34.29, r: 5.5 };
function settle1912(items) {
  for (const [kind, x, z, nx, nz] of OFF_CRUST) { const q = items.find((o) => o.kind === kind && Math.hypot(o.x - x, o.z - z) < 0.1); if (q) { q.x = nx; q.z = nz; } }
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
  face1912, crust1912: NEW1912 ? crust1912 : null, crustCol: CRUST1912, way1912, offPave1912: NEW1912 ? (x, z) => way1912(x, z) > 0 || [-1, 0, 1].some((a) => [-1, 0, 1].some((b) => channelAt(x + a, z + b))) : null, grade1912: NEW1912 ? grade1912 : null,
  extra: NEW1912 ? (api) => { api.R.channels1912 = channels1912(api); const o = api.group.position; api.R.cut1912 = { x: o.x + CUT_PUMP.x, z: o.z + CUT_PUMP.z, r: CUT_PUMP.r }; } : undefined,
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

