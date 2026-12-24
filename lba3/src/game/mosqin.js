// MOSQIN-2112 (docs/lba-maturity/MOSQIN-2112.md, the owner 21.12: idea B, the Queen's trial; the whole Nest): Mosquibee's
// inside, three rooms at LBA2's size behind a second door in the hive keepers' hall (ihomes.js). The floors are the
// original's, measured (mosqinplan.js: a standable top per 0.87 m cell); the geometry is ours: woven wicker pads on
// wooden stilts over a dark well, plank flights where the original's pads step or its ladders stood (we have no ladder
// climbing: a steep flight of planks in the ladder's place), rails on the flights, the dark wax walls of the hive.
//   mq_nest   the Nest (LBA2's scene 106), 39.2 x 48.7 m: some forty pads at eleven heights, 0.4-10 m over the well's
//             wax floor. In from the keepers' hall at the west wall's pad (5.6 m), out at the north wall to the hall
//             (3.9 m). Brood pods on two decks over the walkway, comb racks, two workers, four bonus pots on the high pads
//   mq_queen  the Queen's hall (104), 37.4 x 40.0 m of plan: the walk up from the Nest door, the steps either side, the
//             carpeted floor, the dais and the throne; Queen Astrid there; behind the throne the old passage walled with
//             wax (a look); the arena's gate in the east wall, barred until she opens it
//   mq_arena  the trial arena (128), 23.5 x 21.8 m: the floor of nine pads, three barred doors on its far side with an
//             alcove behind each, the gallery over the alcoves' backs, the stands behind it with the crowd, the
//             Queen's box. The puzzle: story/mosqin.js
// The cut-away: the scaffold's pads, stilts and flights between the camera and Twinsen, above his feet, are not drawn
// within a cone round his sight line (a shader on this room's own materials), so he is seen on every level.
// QUEENVIEW-2412 (row 491, `?queenview=old`): what lies on the pads goes with them, the mats, the carpet and the red cloth: they
// hung in the air where the pad or the posts under them were cut. The arena's gate in the Queen's hall stood before one on the
// well's floor under it: for him, and only for him, a hole of his own size in its arch and bars, so that shut it still reads as
// shut; it opens as he goes down and is closed from the gate's own level up.
// `?mosqin=old`: no door into them; the rooms stay registered (regions.js) so a save made inside one still loads, and
// every way out of them leads back to the keepers' hall.
//
// CONTRACT
//   MOSQIN; MQ_ROOMS [id]; MQ_AT { id: {x, z} }; buildMosqIn(scene, physics) → { mq_nest, mq_queen, mq_arena }
//   MQ[id] (once built): { cell(i, j) → {x, z, y}, spots { name: {x, z, y, a} }, looks [{x, z, y, r, key}], gate, doors,
//     peeks, prize, crowd, dress } for story/mosqin.js and the tests
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { MAT, rbox, plane, cyl, sphere, lathe, canvasTex, barrel, crate } from './props.js';
import * as A from './mosqinart.js';
import { MQ_CELL as C, MQ_LAYER as L, MQ_PLAN } from './mosqinplan.js';
import './text/mosqin.js';

export const MOSQIN = typeof location === 'undefined' || !/[?&]mosqin=old\b/.test(location.search);
export const QUEENVIEW = typeof location === 'undefined' || !/[?&]queenview=old\b/.test(location.search);
export const MQ_ROOMS = ['mq_nest', 'mq_queen', 'mq_arena'];
export const MQ_AT = { mq_nest: { x: 11600, z: -2000 }, mq_queen: { x: 11700, z: -2000 }, mq_arena: { x: 11800, z: -2000 } };
export const MQ = {};

// ---------------------------------------------------------------- materials (this rooms' own: the cut-away is on them)
let TEXW = null;
const wickerTex = () => TEXW || (TEXW = (() => {
  const t = canvasTex(128, 128, (x, w) => {
    x.fillStyle = '#5a3a1e'; x.fillRect(0, 0, w, w);
    const n = 8, s = w / n;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
      const hor = (a + b) % 2 === 0, g = x.createLinearGradient(a * s, b * s, hor ? a * s : (a + 1) * s, hor ? (b + 1) * s : b * s);
      g.addColorStop(0, '#8a6034'); g.addColorStop(0.5, '#d2a462'); g.addColorStop(1, '#8a6034');
      x.fillStyle = g;
      if (hor) x.fillRect(a * s + 1, b * s + s * 0.18, s - 2, s * 0.64); else x.fillRect(a * s + s * 0.18, b * s + 1, s * 0.64, s - 2);
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})());
let TEXC = null;
const combTex = () => TEXC || (TEXC = (() => {   // the hive's walls: old dark wax, its cells
  const t = canvasTex(128, 128, (x, w) => {
    x.fillStyle = '#4a3014'; x.fillRect(0, 0, w, w);
    const r = 10, hx = r * Math.sqrt(3);
    for (let j = -1; j < 9; j++) for (let i = -1; i < 9; i++) {
      const cx = i * hx + (j % 2 ? hx / 2 : 0), cy = j * r * 1.5;
      x.beginPath(); for (let k = 0; k < 6; k++) { const an = Math.PI / 6 + k * Math.PI / 3; x.lineTo(cx + Math.cos(an) * (r - 1.5), cy + Math.sin(an) * (r - 1.5)); }
      x.closePath(); x.fillStyle = (i * 7 + j * 3) % 5 ? '#6a4418' : '#8a5a1c'; x.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
})());
const std = (o, tile = 0) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...o }); m.userData.tile = tile; return m; };

// the cut-away (see the header): a cone from his chest to the camera, 1.4 m round him widening to 3 m at the camera;
// what is in it and higher than his feet + 0.35 m is not drawn. One uniform set per room, kept by its updater
function cutter(R) {
  const U = { uMqH: { value: new THREE.Vector4(0, -1e6, 0, 0) }, uMqC: { value: new THREE.Vector3() } };
  R.updaters.push(() => {
    const g = globalThis.game; if (!g || g.room !== R || !g.camera) { U.uMqH.value.w = 0; return; }
    const h = g.hero.pos; U.uMqH.value.set(h.x, h.y, h.z, 1); U.uMqC.value.copy(g.camera.position);
  });
  R.mqCut = U;   // (tests: the same rule, mqCut(R, p))
  // (how, per material: x lift, how far over its pad it lies, so that both are judged at the pad's height; y gate, the height
  //  of a gate's sill: his size only, and from under it; 0 none)
  return (m, { lift = 0, gate = 0 } = {}) => {
    const c = m.clone(), how = new THREE.Vector2(lift, gate); c.userData = { ...m.userData, noBatch: true, mqHow: how };
    c.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U, { uMqM: { value: how } });
      s.vertexShader = 'varying vec3 vMqW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMqW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      s.fragmentShader = 'uniform vec4 uMqH; uniform vec3 uMqC; uniform vec2 uMqM; varying vec3 vMqW;\n' + s.fragmentShader.replace('void main() {',
        'void main() {\n if (uMqH.w > 0.5) { vec3 a = uMqH.xyz + vec3(0.0, 1.0, 0.0); vec3 d = uMqC - a, w = vMqW - vec3(0.0, uMqM.x, 0.0); float t = dot(w - a, d) / dot(d, d); float r = uMqM.y > 0.0 ? (1.15 - 1.05 * t) * clamp((uMqM.y - 0.45 - uMqH.y) / 1.2, 0.0, 1.0) : 1.4 + 1.6 * t; if (t > 0.02 && w.y > uMqH.y + 0.35 && length(w - (a + d * t)) < r) discard; }');
    };
    c.customProgramCacheKey = () => 'mqcut2';
    return c;
  };
}
// the same rule on the CPU (tests): is world point p, of material m, cut away now?
export function mqCut(R, p, m = null) {
  const U = R?.mqCut; if (!U || U.uMqH.value.w < 0.5) return false;
  const { x: lift, y: gate } = m?.userData?.mqHow ?? { x: 0, y: 0 }, y = p.y - lift;
  const h = U.uMqH.value, c = U.uMqC.value, a = { x: h.x, y: h.y + 1, z: h.z }, d = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
  const t = ((p.x - a.x) * d.x + (y - a.y) * d.y + (p.z - a.z) * d.z) / (d.x * d.x + d.y * d.y + d.z * d.z);
  if (!(t > 0.02 && y > h.y + 0.35)) return false;
  const r = gate > 0 ? (1.15 - 1.05 * t) * Math.min(1, Math.max(0, (gate - 0.45 - h.y) / 1.2)) : 1.4 + 1.6 * t;
  return Math.hypot(p.x - a.x - d.x * t, y - a.y - d.y * t, p.z - a.z - d.z * t) < r;
}

// the rooms' own light: the sun's direction from the camera's side, so the faces he sees are lit; the lamps over it
const LIGHT = { sunDir: [0.42, 0.78, 0.46], sun: 0.42, hemi: 0.72 };

// ---------------------------------------------------------------- the pads, their stilts, the flights
function grid(id) {
  const P = MQ_PLAN[id], rows = P.rows, NJ = rows.length, NI = rows[0].length;
  const h = (i, j) => (i < 0 || j < 0 || i >= NI || j >= NJ || rows[j][i] === '.' ? null : parseInt(rows[j][i], 36));
  return { P, rows, NI, NJ, h, X: (i) => (i + 0.5 - NI / 2) * C, Z: (j) => (j + 0.5 - NJ / 2) * C, W: NI * C, D: NJ * C };
}
// the cells of one key as rectangles (greedy, rows first)
function rects(G, key) {
  const used = new Uint8Array(G.NI * G.NJ), out = [];
  for (let j = 0; j < G.NJ; j++) for (let i = 0; i < G.NI; i++) {
    const k = key(i, j); if (k == null || used[j * G.NI + i]) continue;
    let w = 1; while (i + w < G.NI && !used[j * G.NI + i + w] && key(i + w, j) === k) w++;
    let d = 1; for (;;) { const jj = j + d; if (jj >= G.NJ) break; let ok = true; for (let a = 0; a < w && ok; a++) ok = !used[jj * G.NI + i + a] && key(i + a, jj) === k; if (!ok) break; d++; }
    for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) used[(j + b) * G.NI + i + a] = 1;
    out.push({ i, j, w, d, k });
  }
  return out;
}
// the joints between two pads. physics.js holds a man only 5 cm inside a brick's edge, and closes the hair between two
// bricks only over nothing; here the well's floor lies under all, and each joint was a crack 2 cm wide that dropped him
// into the well. An unseen strip, 0.24 m wide at the lower pad's height, lies in each (only there: a pad's solid made wider
// all round would stand over the last tread of the flight that comes up to it)
function joints(B, G, skip) {
  const h = (i, j) => (i < 0 || j < 0 || i >= G.NI || j >= G.NJ || skip(i, j) ? null : G.h(i, j)), id = new Map();
  rects(G, (i, j) => (skip(i, j) ? null : G.h(i, j))).forEach((r, n) => { for (let a = 0; a < r.w; a++) for (let b = 0; b < r.d; b++) id.set((r.i + a) + ',' + (r.j + b), n); });
  for (const [di, dj] of [[1, 0], [0, 1]]) for (let u = 0; u < (di ? G.NI : G.NJ); u++) {
    let run = null; const N = di ? G.NJ : G.NI;
    for (let v = 0; v <= N; v++) {
      const i = di ? u : v, j = di ? v : u, a = h(i, j), b = h(i + di, j + dj);
      const at = a != null && b != null && Math.abs(a - b) <= 1 && id.get(i + ',' + j) !== id.get((i + di) + ',' + (j + dj)) ? Math.min(a, b) : null;
      if (run && at !== run.k) {
        // (where four pads meet it runs on 0.12 m past the corner; else 0.04 m, as the pads. Not over pads two layers
        //  lower: there a flight comes up, and the strip's end stood in its middle and stopped him)
        const four = (w) => { const q = [[u, w - 1], [u + 1, w - 1], [u, w], [u + 1, w]].map(([p, r]) => (di ? h(p, r) : h(r, p))); return q.every((e) => e != null) && Math.max(...q) - Math.min(...q) <= 2 && q.every((e) => e >= run.k - 1) ? 0.12 : 0.04; };
        const e0 = four(run.v), e1 = four(v), n = v - run.v, m = run.v + (n - 1) / 2, o = m * C + (e1 - e0) / 2, x = di ? G.X(u) + C / 2 : G.X(0) + o, z = di ? G.Z(0) + o : G.Z(u) + C / 2, l = n * C / 2 + (e0 + e1) / 2;
        B.col(x, z, di ? 0.12 : l, di ? l : 0.12, run.k * L, { seeThrough: true, bottom: run.k * L - 0.25 }); run = null;
      }
      if (at != null && !run) run = { v, k: at };
    }
  }
}
// a room's pads (every floor cell), as the original's: a woven top 0.18 m thick with a wooden frame round it, stilts at
// its corners and along its edges to the well's floor; a strip two cells wide or less is a plank bridge
function pads(B, G, M, { skip = () => false, stiltTo = 0 } = {}) {
  const k = B.k;
  joints(B, G, skip);
  for (const r of rects(G, (i, j) => (skip(i, j) ? null : G.h(i, j)))) {
    const top = r.k * L, w = r.w * C, d = r.d * C, cx = G.X(r.i) + (r.w - 1) * C / 2, cz = G.Z(r.j) + (r.d - 1) * C / 2;
    // (a pad high enough to walk under is its top alone, 0.25 m, and its stilts: from the well's floor after a fall he
    //  walks under it, as its stilts show, to the low step up; a lower one is solid to the floor)
    const hollow = top - 0.25 > 1.75;
    B.col(cx, cz, w / 2 + 0.04, d / 2 + 0.04, top, hollow ? { seeThrough: true, bottom: top - 0.25 } : { seeThrough: true });
    const bridge = Math.min(r.w, r.d) <= 2 && Math.max(r.w, r.d) >= 2;
    if (bridge) {   // planks across the walk, two stringers under it
      const along = r.w > r.d, n = Math.max(1, Math.round((along ? w : d) / 0.3));
      for (let q = 0; q < n; q++) { const o = -((along ? w : d) / 2) + ((along ? w : d) / n) * (q + 0.5); k.add(rbox(along ? (w / n) - 0.03 : w - 0.04, 0.12, along ? d - 0.04 : (d / n) - 0.03, 0), M.plank, along ? cx + o : cx, top - 0.06, along ? cz : cz + o); }
      for (const s of [-1, 1]) k.add(rbox(along ? w : 0.12, 0.2, along ? 0.12 : d, 0), M.wood, along ? cx : cx + s * (w / 2 - 0.15), top - 0.2, along ? cz + s * (d / 2 - 0.15) : cz);
    } else {
      k.add(rbox(w - 0.06, 0.16, d - 0.06, 0), M.wicker, cx, top - 0.08, cz);
      for (const s of [-1, 1]) { k.add(rbox(w + 0.04, 0.2, 0.14, 0), M.rim, cx, top - 0.09, cz + s * (d / 2 - 0.05)); k.add(rbox(0.14, 0.2, d + 0.04, 0), M.rim, cx + s * (w / 2 - 0.05), top - 0.09, cz); }
    }
    // honey that has run over the edge and hangs there, on the two sides the camera sees
    if (hollow) for (let q = 0, n = 1 + ((r.i * 7 + r.j * 3) % 4); q < n; q++) {
      const e = (r.i + r.j + q) % 2, u = ((r.i * 13 + r.j * 29 + q * 37) % 97) / 97 - 0.5, len = 0.22 + ((r.i * 5 + q * 11) % 7) * 0.06;
      k.add(cyl(0.05, 0.004, len, 5), M.amber, cx + (e ? u * (w - 0.4) : w / 2), top - 0.17 - len / 2, cz + (e ? d / 2 : u * (d - 0.4)));
    }
    // stilts: the corners, then every 3.5 m or less along the edges; a cross brace between the corner pairs
    const nx = Math.max(1, Math.ceil(w / 3.5)), nz = Math.max(1, Math.ceil(d / 3.5)), y0 = stiltTo, hgt = top - 0.18 - y0;
    if (hgt < 0.25) continue;
    const pts = new Set();
    for (let a = 0; a <= nx; a++) for (const b of [0, nz]) pts.add((-w / 2 + 0.12 + (w - 0.24) * a / nx).toFixed(2) + ',' + (-d / 2 + 0.12 + (d - 0.24) * b / nz).toFixed(2));
    for (let b = 0; b <= nz; b++) for (const a of [0, nx]) pts.add((-w / 2 + 0.12 + (w - 0.24) * a / nx).toFixed(2) + ',' + (-d / 2 + 0.12 + (d - 0.24) * b / nz).toFixed(2));
    for (const p of pts) { const [ox, oz] = p.split(',').map(Number); k.add(cyl(0.085, 0.11, hgt, 7), M.stilt, cx + ox, y0 + hgt / 2, cz + oz); if (hgt > 1.2) k.add(cyl(0.115, 0.115, 0.16, 7, true), M.rope, cx + ox, top - 0.32, cz + oz);
      // (its solid ends 1 m under the top: up to the rim it stood in the way of a flight's head beside it)
      if (hollow) B.ccol(cx + ox, cz + oz, 0.1, top - 1.0, { noStand: true, seeThrough: true }); }
    if (hgt > 1.6) for (const s of [-1, 1]) k.add(rbox(w - 0.2, 0.07, 0.07, 0), M.stilt, cx, y0 + hgt * 0.45, cz + s * (d / 2 - 0.12), 0, { rz: (s * 0.5) * Math.min(1, hgt / w) });
  }
}
// the flights (mosqinplan.js FLIGHTS): treads of planks down from the face, one layer each, 0.42 m deep (0.37 along a
// face); stringers either side; rails on a flight of three treads or more. Each tread is a stair brick, solid to its foot.
function flights(B, G, M, list) {
  const k = B.k, out = [];
  for (const f of list) {
    const along = f[0] === 'P', [i, j, di, dj, w, hi, lo, run0, bare] = along ? f.slice(1) : f, run = run0 || (along ? 0.37 : 0.42), n = hi - lo - 1;
    if (n < 1) continue;
    // the face's middle point and the axes: u down the flight, v across it
    const ux = along ? -di : di, uz = along ? -dj : dj, vx = Math.abs(uz), vz = Math.abs(ux), wd = w * C;
    let fx, fz;
    if (along) {   // bottom at the far side of cell (i, j) away from the climb, top n treads on toward (di, dj)
      fx = G.X(i) - di * (C / 2) + di * (n * run); fz = G.Z(j) - dj * (C / 2) + dj * (n * run);
    } else { fx = G.X(i) + di * (C / 2) + vx * (wd - C) / 2; fz = G.Z(j) + dj * (C / 2) + vz * (wd - C) / 2; }
    for (let t = 1; t <= n; t++) {
      const top = (hi - t) * L, a = (t - 0.5) * run, x = fx + ux * a, z = fz + uz * a;
      // (a stair brick: the height under the feet decides; overlapping, no seam: baggage.js. Along a face it runs 0.14 m
      //  on under the pad beside it: ending at the face it left a 5 cm crack between them, neither tread nor pad under him)
      const lap = along ? 0.14 : 0, wx = vx * lap, wz = vz * lap, ov = along ? 0.2 : 0.12;   // (ov: how far a tread runs on into the next; along a face the treads are shorter)
      B.col(x - wx / 2, z - wz / 2, (vx * wd + wx) / 2 + 0.01 + ux * ux * (run / 2 + ov), (vz * wd + wz) / 2 + 0.01 + uz * uz * (run / 2 + ov), top, { seeThrough: true, stair: true });
      k.add(rbox(vx ? wd - 0.04 : run - 0.02, 0.07, vz ? wd - 0.04 : run - 0.02, 0), M.plank, x, top - 0.035, z);
      k.add(rbox(vx ? wd - 0.1 : 0.05, top - lo * L - 0.07 > 0.05 ? Math.min(0.3, top - lo * L) : 0.05, vz ? wd - 0.1 : 0.05, 0), M.wood, x + ux * run * 0.45, top - 0.07 - Math.min(0.3, top - lo * L) / 2, z + uz * run * 0.45);
    }
    // (out: how far the rail stands off the treads. Along a face the pad above holds him 0.44 m off that face, and a rail right
    //  by a cell-wide tread, 0.87 m, left him 3 cm: he stuck between the two)
    const out1 = along ? 0.2 : 0.05;
    const len = n * run, mx = fx + ux * len / 2, mz = fz + uz * len / 2, slope = Math.atan2((n) * L, len);
    for (const s of along ? [1] : [-1, 1]) {   // (a flight along a face: no rail on the face's side, where he steps off)
      const sx = mx + vx * s * (wd / 2 + out1), sz = mz + vz * s * (wd / 2 + out1), my = (hi - n / 2 - 0.5) * L;
      k.add(rbox(ux ? Math.hypot(len, n * L) : 0.08, 0.22, uz ? Math.hypot(len, n * L) : 0.08, 0), M.wood, sx, my - 0.12, sz, 0, ux ? { rz: -Math.sign(ux) * slope } : { rx: Math.sign(uz) * slope });
      // (the stringer a plain box, as the treads: a 0.02 m bevel on a 0.08 m beam does not show at the game's camera)
      // the rail: on a flight along a face it leaves the two lowest treads free, where he steps on from the pad beside
      if (s === bare) continue;   // (no rail where a small flight's foot comes down beside this one: it left no way between them)
      const nr = along ? n - 2 : n, lr = nr * run, rx = fx + ux * lr / 2, rz = fz + uz * lr / 2, ry = (hi - nr / 2 - 0.5) * L;
      if (nr >= 2) {
        const qx = rx + vx * s * (wd / 2 + out1), qz = rz + vz * s * (wd / 2 + out1), posts = Math.max(2, Math.ceil(lr / 1.3) + 1);
        for (let p = 0; p < posts; p++) { const a = lr * p / (posts - 1), y = (hi - 0.5) * L - a / run * L; k.add(cyl(0.035, 0.04, 0.95, 6), M.wood, qx + ux * a - ux * lr / 2, y + 0.47, qz + uz * a - uz * lr / 2); }
        k.add(rbox(ux ? Math.hypot(lr, nr * L) : 0.06, 0.06, uz ? Math.hypot(lr, nr * L) : 0.06, 0.02), M.rail, qx, ry + 0.95, qz, 0, ux ? { rz: -Math.sign(ux) * slope } : { rx: Math.sign(uz) * slope });
        B.col(qx, qz, (ux ? lr / 2 : 0.05), (uz ? lr / 2 : 0.05), hi * L + 0.9, { noStand: true, seeThrough: true, bottom: (hi - nr - 1) * L + 0.5 });
      }
    }
    // a flight along a face ends on a landing of its own, one cell at the pad's height, a rail on its open side
    if (along) {
      const lx = fx - ux * C / 2, lz = fz - uz * C / 2, y = hi * L;
      k.add(rbox(C, 0.12, C, 0), M.plank, lx, y - 0.06, lz); for (const s of [-1, 1]) k.add(rbox(ux ? C : 0.1, 0.18, uz ? C : 0.1, 0), M.wood, lx + vx * s * (C / 2 - 0.08), y - 0.2, lz + vz * s * (C / 2 - 0.08));
      B.col(lx, lz, C / 2 + 0.06, C / 2 + 0.06, y, { seeThrough: true, bottom: y - 0.25 });
      const ex = lx + vx * (C / 2 + out1), ez = lz + vz * (C / 2 + out1);
      for (const s of [-1, 1]) k.add(cyl(0.035, 0.04, 0.95, 6), M.wood, ex + ux * s * (C / 2 - 0.05), y + 0.47, ez + uz * s * (C / 2 - 0.05));
      k.add(rbox(ux ? C : 0.06, 0.06, uz ? C : 0.06, 0), M.rail, ex, y + 0.95, ez); B.col(ex, ez, ux ? C / 2 : 0.05, uz ? C / 2 : 0.05, y + 0.95, { noStand: true, seeThrough: true, bottom: y - 0.2 });
    }
    out.push({ fx: B.cx + fx, fz: B.cz + fz, ux, uz, n, run, hi, lo });
  }
  return out;
}
// the hive's walls on the two far sides (north, west): old dark wax, its cells standing out of it (mosqinart.js wallComb),
// with their doorways [{ side, at (cell), w (cells), y0, h, royal }]; near: [{ side, at, v, r }] where the cells are full
function hiveWalls(B, G, M, { H, doors = [], near = [], seed = 1 }) {
  const k = B.k, t = 0.6, W = G.W, D = G.D, sides = [];
  for (const side of ['north', 'west']) {
    const north = side === 'north', len = north ? W + t : D, uOf = (at) => (north ? G.X(at) + W / 2 + t : G.Z(at) + D / 2);
    const mine = doors.filter((d) => d.side === side), gaps = mine.map((d) => ({ a: uOf(d.at) - d.w * C / 2, b: uOf(d.at) + d.w * C / 2, y0: d.y0, h: d.h })).sort((p, q) => p.a - q.a);
    const seg = (a, b, y0, y1) => {
      if (b - a < 0.02 || y1 - y0 < 0.02) return;
      const m = (a + b) / 2, l = b - a;
      if (north) { k.add(new THREE.BoxGeometry(l, y1 - y0, t), M.wall, -W / 2 - t + m, (y0 + y1) / 2, -D / 2 - t / 2); B.col(-W / 2 - t + m, -D / 2 - t / 2, l / 2, t / 2, y1, { bottom: y0 - 0.01 }); }
      else { k.add(new THREE.BoxGeometry(t, y1 - y0, l), M.wall, -W / 2 - t / 2, (y0 + y1) / 2, -D / 2 + m); B.col(-W / 2 - t / 2, -D / 2 + m, t / 2, l / 2, y1, { bottom: y0 - 0.01 }); }
    };
    let a = 0;
    for (const g of gaps) { seg(a, g.a, -1, H); seg(g.a, g.b, -1, g.y0); seg(g.a, g.b, g.y0 + g.h, H); a = g.b; }
    seg(a, len, -1, H);
    // a rounded wax lip along the top
    if (north) k.add(cyl(t * 0.6, t * 0.6, W + t, 10), M.wallCap, -t / 2, H, -D / 2 - t / 2, 0, { rz: Math.PI / 2 });
    else k.add(cyl(t * 0.6, t * 0.6, D, 10), M.wallCap, -W / 2 - t / 2, H, 0, 0, { rx: Math.PI / 2 });
    // the comb's frame: along the wall from its left as he sees it (the west wall's left is its south end)
    const m = north ? new THREE.Matrix4().makeTranslation(-W / 2, 0, -D / 2) : new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(-W / 2, 0, D / 2), u = (at) => (north ? G.X(at) + W / 2 : D / 2 - G.Z(at));
    sides.push({ m, W: north ? W : D, H: H - 0.2, doors: mine.map((d) => ({ u: u(d.at), w: d.w * C, y0: d.y0, h: d.h })), near: near.filter((o) => o.side === side).map((o) => ({ u: u(o.at), v: o.v, r: o.r })) });
  }
  A.wallComb(B.group, sides, seed);
  for (const d of doors) {
    const n = d.side === 'north', c = n ? G.X(d.at) : G.Z(d.at);
    k.at(n ? c : -W / 2 - t / 2, d.y0, n ? -D / 2 - t / 2 : c, n ? 0 : Math.PI / 2, () => A.arch(k, M, d.w * C - 0.1, d.h, { t: t + 0.24, royal: d.royal, dark: d.dark !== false }));
  }
}
// (gateY: the sill's height of the arena's gate, the Queen's hall)
function mats(R, gateY = 0) {
  const cut = cutter(R), v = (c, r = 0.6, o = {}) => cut(std({ color: c, roughness: r, ...o }));
  const lie = (m, lift = 0) => (QUEENVIEW ? cut(m, { lift }) : m), gate = (m) => (QUEENVIEW && gateY ? cut(m, { gate: gateY }) : m);
  return {
    wicker: cut(std({ map: wickerTex(), roughness: 0.95, color: '#ffdca4' }, 1.3)), plank: cut(std({ map: MAT.planks('honey').map, roughness: 0.8, color: '#dcae72' }, 2)), wood: cut(std({ map: MAT.wood('dark').map, roughness: 0.7, color: '#b98a5c' }, 1)),
    rim: cut(std({ map: MAT.wood('honey').map, roughness: 0.7, color: '#b07a44' }, 1)), stilt: cut(std({ map: MAT.wood('dark').map, roughness: 0.85, color: '#a07c58' }, 1)), rail: v('#c89a5a'), rope: v('#c8b088', 0.95), redRope: v('#a8282c', 0.8),
    wall: std({ map: combTex(), roughness: 0.8, color: '#6a4a2c' }, 2.6), wallCap: std({ color: '#7a5226', roughness: 0.55 }), arch: v('#c88c30', 0.5), arch2: v('#7a4a1c', 0.55), archU: gate(std({ color: '#c88c30', roughness: 0.5 })), arch2U: gate(std({ color: '#7a4a1c', roughness: 0.55 })), amberU: gate(std({ color: '#ffbc00', roughness: 0.25, emissive: '#d89000', emissiveIntensity: 0.8 })), ironU: gate(MAT.iron()),
    dark: MAT.flat('#0b0806', 0.95), pod: v('#a8c05a', 0.42, { emissive: '#4a5a14', emissiveIntensity: 0.45 }), podCap: v('#e0b040', 0.4), comb: cut(std({ map: combTex(), roughness: 0.6, color: '#f0c080' }, 1.1)),
    amber: v('#ffbc00', 0.25, { emissive: '#d89000', emissiveIntensity: 0.8 }), wax: v('#e8b850', 0.42), alc: std({ map: combTex(), roughness: 0.6, color: '#d09a58' }, 1.4), gold: cut(std({ map: MAT.brass().map, color: '#e8b850', roughness: 0.34, metalness: 0.6 }, 0.5)), gold2: cut(std({ map: MAT.brass().map, color: '#e8b850', roughness: 0.34, metalness: 0.6, side: THREE.DoubleSide }, 0.5)),
    carpet: lie(MAT.cloth('#9a1e22', '#c8402a'), 0.03), red: lie(MAT.cloth('#8a1a1e', '#b8302a')), cloth2: lie(MAT.cloth('#c89a4a', '#e0b86a'), 0.03), curtain: MAT.cloth('#5a1a3a', '#7a2a4a'),
    mat: lie(std({ map: A.matTex(), roughness: 0.95, alphaTest: 0.5 }), 0.016), wing: MAT.glass('#cfeee8', 0.5), iron: MAT.iron(),
  };
}
// the well's floor at 0 under the whole plan: its solid, its cells, and a line of bright cells from its far corners
// (`from`: cells) to the low step up, `step`: over the floor he can walk, round the low pads and the flights
function wellFloor(B, G, M, step, from = []) {
  B.k.add(new THREE.BoxGeometry(G.W + 0.6, 0.1, G.D + 0.6), M.wall, 0, -0.05, 0);
  B.col(0, 0, G.W / 2 + 0.3, G.D / 2 + 0.3, 0, { seeThrough: true, bottom: -1 });
  const key = (i, j) => j * G.NI + i, shut = new Set();
  for (const f of G.P.flights) { const along = f[0] === 'P', [i, j, di, dj, w, hi, lo] = along ? f.slice(1) : f, n = Math.ceil((hi - lo) * 0.42 / C); for (let q = 0; q < w; q++) for (let a = 0; a <= n; a++) shut.add(key(i + (dj ? q : 0) + di * a, j + (di ? q : 0) + dj * a)); }
  const ok = (i, j) => i >= 0 && j >= 0 && i < G.NI && j < G.NJ && !shut.has(key(i, j)) && (G.h(i, j) == null || G.h(i, j) * L - 0.25 > 1.75);
  const prev = new Map([[key(...step), null]]), qu = [step], trail = [];
  while (qu.length) { const [i, j] = qu.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, z = j + b; if (ok(x, z) && !prev.has(key(x, z))) { prev.set(key(x, z), [i, j]); qu.push([x, z]); } } }
  for (const c of from) for (let q = prev.has(key(...c)) ? c : null; q; q = prev.get(key(...q))) trail.push({ x: G.X(q[0]), z: G.Z(q[1]) });
  A.floorComb(B.group, G.W, G.D, trail);
}
// the lamps of a room: honey lanterns at cells, each with its light, and one set of halos for all
function lamps(B, G, M, list, { k: K = 4.2, dist = 10 } = {}) {
  const H = [];
  for (const [i, j] of list) { const y = (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L, x = G.X(i), z = G.Z(j); B.k.at(x, y, z, (i * 3 + j) % 2, () => A.lantern(B.k, M)); B.ccol(x, z, 0.12, y + 2.4, { noStand: true, bottom: y - 0.2 }); B.light('#ffb860', K, dist, x, y + 2.35, z); H.push([x, y + A.LH, z]); }
  return H;
}
// a strip of red carpet over cells (i to i + w - 1, j0 to j1), each at its own height
function runner(B, G, M, i, w, j0, j1, skip = () => false) {
  for (let j = j0; j <= j1; j++) { const h = G.h(Math.floor(i + 0.5), j); if (h == null || skip(j)) continue; B.k.add(rbox(w * C * 0.8, 0.03, C + 0.01, 0), M.carpet, G.X(i + (w - 1) / 2), h * L + 0.012, G.Z(j)); for (const s of [-1, 1]) B.k.add(rbox(0.07, 0.034, C + 0.01, 0), M.cloth2, G.X(i + (w - 1) / 2) + s * w * C * 0.4, h * L + 0.012, G.Z(j)); }
}
// a piece on a pad: at a cell, its solid from the pad's top up only (he walks under the pad)
const onPad = (B, G, i, j, ry, fn) => { const y = (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L; return B.put(G.X(i), G.Z(j), ry, (kk) => fn(kk), { y }, { noStand: true, bottom: y - 0.1 }); };
// a rope rail along an edge of a walk: points in cells at a height, thin solids between them
function rail(B, G, M, pts, y) {
  const P = pts.map(([i, j]) => [G.X(i), y, G.Z(j)]); A.ropeRail(B.k, M, P);
  for (let q = 1; q < P.length; q++) { const a = P[q - 1], b = P[q]; B.col((a[0] + b[0]) / 2, (a[2] + b[2]) / 2, Math.abs(a[0] - b[0]) / 2 + 0.05, Math.abs(a[2] - b[2]) / 2 + 0.05, y + 0.9, { noStand: true, seeThrough: true, bottom: y - 0.1 }); }
}
const reg0 = (id, B, G) => {
  const R = B.room;
  (R.bounds ??= []).push({ x0: B.cx - G.W / 2, x1: B.cx + G.W / 2, z0: B.cz - G.D / 2, z1: B.cz + G.D / 2 });
  const cell = (i, j) => { const hh = G.h(Math.floor(i + 0.5), Math.floor(j + 0.5));   // (the cell the point lies in: X(i) is i's centre + 0.5)
  return { x: B.cx + G.X(i), z: B.cz + G.Z(j), y: (hh ?? 0) * L }; };
  MQ[id] = { cell, spots: {}, looks: [], G, at: { x: B.cx, z: B.cz } };
  return MQ[id];
};
const spot = (Q, name, i, j, a) => { const c = Q.cell(i, j); Q.spots[name] = { x: c.x, z: c.z, y: c.y, a }; return Q.spots[name]; };
const look = (Q, key, i, j, r = 1.5, y = null) => { const c = Q.cell(i, j); Q.looks.push({ x: c.x, z: c.z, y: y ?? c.y, r, key }); };

// ================================================================ the Nest (106)
function nest(scene, physics) {
  const id = 'mq_nest', G = grid(id), at = MQ_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 15; R.follow = 0.85; R.music = 'cave'; R.surface = 'wood'; R.indoor = LIGHT;
  const M = mats(R), Q = reg0(id, B, G);
  wellFloor(B, G, M, [24, 54], [[3, 12], [40, 6], [42, 48], [4, 52]]);
  // the decks over the walkway (the brood's: pods on them; he walks under them), their own solid
  const deckKey = (i, j) => (G.P.deck[j]?.[i] === 'g' ? 'g' : null);
  for (const r of rects(G, deckKey)) {
    const top = 16 * L, w = r.w * C, d = r.d * C, cx = G.X(r.i) + (r.w - 1) * C / 2, cz = G.Z(r.j) + (r.d - 1) * C / 2;
    k.add(rbox(w - 0.06, 0.16, d - 0.06, 0), M.wicker, cx, top - 0.08, cz);
    for (const s of [-1, 1]) { k.add(rbox(w, 0.18, 0.12, 0), M.rim, cx, top - 0.1, cz + s * (d / 2 - 0.05)); k.add(rbox(0.12, 0.18, d, 0), M.rim, cx + s * (w / 2 - 0.05), top - 0.1, cz); }
    B.col(cx, cz, w / 2, d / 2, top, { bottom: top - 0.3, seeThrough: true });
  }
  for (const r of rects(G, (i, j) => (deckKey(i, j) && !G.h(i, j) ? 'g' : null))) {   // (the deck's stilts where no walk runs under it)
    const cx = G.X(r.i) + (r.w - 1) * C / 2, cz = G.Z(r.j) + (r.d - 1) * C / 2, hgt = 16 * L - 0.18;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(cyl(0.075, 0.09, hgt, 7), M.stilt, cx + sx * (r.w * C / 2 - 0.12), hgt / 2, cz + sz * (r.d * C / 2 - 0.12));
  }
  pads(B, G, M);
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 13.5, seed: 4, doors: [{ side: 'west', at: 34, w: 2.6, y0: 13 * L, h: 2.6 }, { side: 'north', at: 25.5, w: 3, y0: 9 * L, h: 2.8, royal: true }],
    near: [{ side: 'north', at: 25.5, v: 9 * L + 1.6, r: 4.4 }, { side: 'west', at: 34, v: 13 * L + 1.4, r: 3.2 }] });
  // the way to the Queen is lit: honey lanterns from the keepers' door to hers, each seen from the one before it (story:
  // Zuzz's line says so), the red carpet over the last of it. Off that way no lamp, but the one by the well's steps up
  const H = lamps(B, G, M, [[0.2, 35.25], [11.2, 35.2], [12, 40], [20, 43.2], [27.8, 43.2], [35.2, 40], [32, 35.2], [35.2, 30], [35.2, 23.2], [27.2, 23.2], [24, 15.2], [28.4, 8.2], [24, 6], [24, 1], [27, 1], [23, 55.1]]);
  A.halos(B.group, H);
  runner(B, G, M, 25, 2, 0, 19);
  for (const [i, j, r] of [[9.5, 33.5, 1.3], [13.5, 41.5, 1.3], [33.5, 33.5, 1.2], [33.5, 29.5, 1.2], [25.5, 21.5, 1.35], [2, 33.9, 1.0]]) A.mat6(k, M, G.X(i), G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) * L, G.Z(j), r);
  // who lives here, a part each: the nursery's pods (the two decks, the ground pad's edge), the wax store (north-west), the
  // drying racks (west), the kitchens (east), the night shift's bed on the top pad, what came down from the keepers' hall
  const podsAt = [[24.5, 12.6], [27.2, 12.4], [25.6, 15.2], [40.4, 36.6], [43, 36.5], [41.6, 39.3], [16.2, 4.2], [19.1, 4.4], [6.4, 23.1], [3, 28.2], [35.6, 18], [25.6, 40.1], [29.4, 40.1], [30.8, 40.2], [21.2, 36.1]];
  for (const [i, j] of podsAt) {
    const onDeck = deckKey(Math.floor(i + 0.5), Math.floor(j + 0.5)), y = onDeck ? 16 * L : (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L;
    k.at(G.X(i), y, G.Z(j), (i * 3 + j) % 6, () => A.pod(k, M, onDeck ? 1.15 : 1));
    if (!onDeck) B.ccol(G.X(i), G.Z(j), 0.38, y + 1.6, { noStand: true, bottom: y - 0.1 });
  }
  Q.pods = podsAt.map(([i, j]) => Q.cell(i, j));
  const PI2 = Math.PI / 2;
  for (const [i, j, ry, f] of [[4, 20.2, 0, A.rack], [6.2, 20.2, 0, A.rack], [17.5, 20.2, 0, A.rack], [19.8, 20.2, 0, A.rack], [20.2, 32.8, PI2, A.rack], [8.3, 8.2, 0, A.waxStack], [10.2, 8.2, 0.1, A.waxStack], [8.2, 10, PI2, A.waxStack], [12.3, 8.2, 0, A.waxStack],
    [32.4, 16.2, 0, A.honeyTable], [42.9, 34.9, PI2, A.honeyTable], [20.1, 6.1, PI2, A.hammock], [0.2, 18, PI2, A.rack]]) onPad(B, G, i, j, ry, (kk) => f(kk, M));
  for (const [i, j, s] of [[10.8, 40.2, 0], [9.8, 40.15, 0.4], [8.2, 43.1, 0.2], [16.4, 48.3, 0], [17.4, 48.2, 0.5]]) onPad(B, G, i, j, s, (kk) => barrel(kk, { r: 0.34, h: 0.9 }));
  for (const [i, j, s] of [[9.3, 43, 0.3], [18.6, 48.3, 0.1]]) onPad(B, G, i, j, s, (kk) => crate(kk, 0.62));
  // old comb hung on ropes in the far corners, behind the pads as he sees them (none on the camera's side of a walk)
  for (const [i, j, y, ry, l, h] of [[3.4, 4, 9.6, 0.6, 4.2, 3.0], [10.5, 2.4, 11, 0.15, 3.2, 2.4], [35, 3, 8.2, -0.1, 4.6, 3.4], [41, 2.6, 7.4, -0.1, 3.4, 2.8]]) k.at(G.X(i), y, G.Z(j), ry, () => A.hangingComb(k, M, l, h, 14.5 - y - h / 2));
  // three Mosquibees at work in the air between the pads (little figures, round and round; the two he talks to stand)
  {
    const fly = [[13, 16, 9.6, 5.5, 3.6, 0.42, 0], [30, 12, 8.2, 5, 3.2, -0.5, 2], [17, 46, 6.2, 7, 3, 0.36, 4]].map(([i, j, y, rx, rz, w, ph], n) => {
      const g = new THREE.Group(), kk = new (B.k.constructor)(g); A.spectator(kk, n * 3 + 1); A.wings(kk, M, n, 1.25); kk.add(rbox(0.3, 0.22, 0.24, 0.05), MAT.paint('#e0b050', 0.6), 0, 0.12, 0.28); kk.flush(); g.scale.setScalar(1.15); B.group.add(g); return { g, x: G.X(i), z: G.Z(j), y, rx, rz, w, ph };
    });
    let t = 0;
    R.updaters.push((dt) => { t += dt || 0; for (const f of fly) { const a = t * f.w + f.ph, s = Math.sign(f.w); f.g.position.set(f.x + Math.cos(a) * f.rx, f.y + Math.sin(t * 2.2 + f.ph) * 0.25, f.z + Math.sin(a) * f.rz); f.g.rotation.set(0.18, Math.atan2(-Math.sin(a) * f.rx * s, Math.cos(a) * f.rz * s), Math.sin(t * 40 + f.ph) * 0.03); } });
  }
  // the bonus pots on the high pads (LBA2's Nest had five): kashes on the top pad, life and magic on the far ones
  const pots = [['mq_pot_top', 18, 4.6, ['money'], 5], ['mq_pot_west', 0.2, 22.7, ['life'], 1], ['mq_pot_east', 35.6, 15.5, ['magic', 'money'], 3], ['mq_pot_south', 43, 38.5, ['life', 'money'], 2]];
  for (const [pid, i, j, kinds, n] of pots) {
    const c = Q.cell(i, j);
    k.at(G.X(i), c.y, G.Z(j), 0.3, () => { k.add(lathe([[0.001, 0], [0.2, 0], [0.3, 0.2], [0.26, 0.45], [0.16, 0.55], [0.18, 0.62], [0.001, 0.62]], 12), M.wax, 0, 0, 0); });
    B.ccol(G.X(i), G.Z(j), 0.3, c.y + 0.62, { noStand: true, bottom: c.y - 0.1 });
    R.givers.push({ id: pid, x: c.x, z: c.z, y: c.y, r: 1.1, top: 0.7, kinds, n });
  }
  // the ways: the keepers' hall (west wall), the Queen's hall (north wall)
  const st = spot(Q, 'street', 1.3, 34, Math.PI / 2), qd = spot(Q, 'queen', 25.5, 1.4, 0);
  R.exits.push({ x: B.cx + G.X(0) - C * 0.55, z: B.cz + G.Z(34), y: 13 * L, r: 0.8, room: 'ih_mosquibee_26_15' });
  R.exits.push({ x: B.cx + G.X(25.5), z: B.cz + G.Z(0) - C * 0.55, y: 9 * L, r: 0.8, room: 'mq_queen' });
  R.spawn = { x: st.x, z: st.z, a: st.a };
  R.entries = { ih_mosquibee_26_15: { ...R.spawn }, mq_queen: { x: qd.x, z: qd.z, a: qd.a } };
  // the two workers (story/mosqin.js): one by the pods of the ground pad, one by the Queen's door
  // (off the walk's line: the corner of the ground pad's east strip, and the side of the pad before the Queen's door)
  spot(Q, 'mq_w1', 35, 43, -0.6); spot(Q, 'mq_w2', 27, 6, -Math.PI / 2);
  look(Q, 'mq_pod', 40.4, 36.6, 1.6, 16 * L - 3);   // (the deck's pods, seen from the walk under them)
  look(Q, 'mq_well', 21.5, 45, 1.2);
  Q.flights = F;
  return B.finish();
}

// ================================================================ the Queen's hall (104)
function queen(scene, physics) {
  const id = 'mq_queen', G = grid(id), at = MQ_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'cave'; R.surface = 'wood'; R.indoor = LIGHT;
  const M = mats(R, 10 * L), Q = reg0(id, B, G), gi = (x) => x - G.P.x0, gj = (z) => z - G.P.z0;
  wellFloor(B, G, M, [17, 30], [[2, 4], [38, 30], [6, 34]]);
  pads(B, G, M);
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 11.5, seed: 9, doors: [{ side: 'north', at: gi(25.5), w: 2.8, y0: 12 * L, h: 2.6, dark: false }], near: [{ side: 'north', at: gi(20.5), v: 12 * L + 2.4, r: 4.2 }] });
  // the walled passage behind the throne, at the dais's back right: its doorway filled with old wax, comb pressed into it
  {
    const x = G.X(gi(25.5));
    k.add(rbox(3 * C - 0.2, 2.5, 0.25, 0.1), M.wax, x, 12 * L + 1.25, -G.D / 2 - 0.2);
    for (let a = 0; a < 5; a++) k.add(cyl(0.16, 0.16, 0.1, 6), M.podCap, x - 0.9 + a * 0.45, 12 * L + 0.8 + (a % 2) * 0.5, -G.D / 2 - 0.05, 0, { rx: Math.PI / 2 });
    look(Q, 'mq_wax', gi(25.5), 0.6, 1.8, 12 * L);
    Q.wax = Q.cell(gi(25.5), 0.6);
  }
  // the throne on its stand under the brightest cells of the wall, a banner either side
  {
    const x = G.X(gi(20.5)), z = G.Z(gj(24.75)), y = 12 * L;
    k.at(x, y, z, 0, () => A.throne(k, M));
    B.col(x, z, 1.65, 1.35, y + 1.3, { noStand: true, bottom: y - 0.1 });
    for (const s of [-1, 1]) A.banner(k, M, x + s * 3.0, y + 4.3, -G.D / 2 + 0.3, 1.3, 3.6);
  }
  // the red carpet from the Nest's door up to the throne's stand, over the flight's treads too
  const onF = (j) => j >= gj(44) && j <= gj(47);
  runner(B, G, M, gi(20), 2, gj(27), gj(62), onF);
  { const f = F.find((q) => q.hi === 10 && q.lo === 2); for (let t = 1; t <= f.n; t++) { const y = (f.hi - t) * L, a = (t - 0.5) * f.run; k.add(rbox(2 * C * 0.8, 0.03, f.run, 0), M.carpet, f.fx - B.cx, y + 0.012, f.fz - B.cz + a); k.add(rbox(2 * C * 0.8, L - 0.07, 0.03, 0), M.carpet, f.fx - B.cx, y - L / 2, f.fz - B.cz + a + f.run / 2 - 0.0); } }
  // the entry walk's rope rails (a gap at the low step, the way back up), lanterns along the carpet, pods in their cradles
  rail(B, G, M, [[gi(22.4), gj(52)], [gi(22.4), gj(55)], [gi(22.4), gj(58)], [gi(22.4), gj(61.4)]], 2 * L);
  rail(B, G, M, [[gi(18.6), gj(56.2)], [gi(18.6), gj(58.8)], [gi(18.6), gj(61.4)]], 2 * L);
  const H = lamps(B, G, M, [[gi(19), gj(52)], [gi(18.8), gj(62.8)], [gi(22.2), gj(62.8)], [gi(19), gj(40.8)], [gi(22.2), gj(40.8)], [gi(16.1), gj(31.72)], [gi(24.9), gj(31.72)], [gi(15.4), gj(27)], [gi(28.6), gj(27.2)], [gi(15.3), gj(43.3)], [gi(35), gj(32)], [gi(37.8), gj(34.9)], [gi(34), gj(40.2)]]);
  A.halos(B.group, H);
  for (const [x, z] of [[12.3, 25.2], [13.3, 25.2], [28.8, 25.2], [12.3, 30], [28.8, 30], [14.1, 40.6], [11.2, 36.4], [34, 46.9], [33, 46.9]]) { const c = Q.cell(gi(x), gj(z)); k.at(G.X(gi(x)), c.y, G.Z(gj(z)), x, () => A.pod(k, M, 0.95)); B.ccol(G.X(gi(x)), G.Z(gj(z)), 0.36, c.y + 1.5, { noStand: true, bottom: c.y - 0.1 }); }
  for (const [x, z, ry, f] of [[12.5, 32.3, 0, A.rack], [14.6, 40.6, Math.PI / 2, A.honeyTable], [28.4, 40.2, 0, A.waxStack]]) onPad(B, G, gi(x), gj(z), ry, (kk) => f(kk, M));
  for (const [x, z, r] of [[13, 33.5, 1.2], [29, 33.5, 1.2], [12.5, 45.4, 1.1], [33, 33.5, 1.0]]) { const h = G.h(gi(Math.floor(x + 0.5)), gj(Math.floor(z + 0.5))); if (h != null) A.mat6(k, M, G.X(gi(x)), h * L, G.Z(gj(z)), r); }
  for (const [x, z, y, ry, l, h] of [[4, 27.4, 8.2, 0.6, 4.4, 3.2], [36.4, 26.4, 8.0, -0.05, 4.4, 3.2]]) k.at(G.X(gi(x)), y, G.Z(gj(z)), ry, () => A.hangingComb(k, M, l, h, 12.5 - y - h / 2));
  // the arena's gate in the east (the corridor's end): bars that lift when the Queen opens it
  {
    const x = G.X(gi(42)) + C * 0.35, z = G.Z(gj(33.5)), y = 10 * L, g = new THREE.Group(); g.position.set(x, y, z); B.group.add(g);
    for (let q = 0; q < 7; q++) { const m = new THREE.Mesh(cyl(0.04, 0.04, 2.5, 6), M.ironU); m.position.set(0, 1.25, -1.5 + q * 0.5); g.add(m); }
    const cross = new THREE.Mesh(rbox(0.08, 0.1, 3.4, 0.02), M.ironU); cross.position.set(0, 2.3, 0); g.add(cross);
    k.at(x, y, z, Math.PI / 2, () => A.arch(k, { ...M, arch: M.archU, arch2: M.arch2U, amber: M.amberU }, 3.4, 2.7, { dark: false }));
    const col = B.col(x, z, 0.12, 1.8, y + 2.6, { noStand: true, bottom: y - 0.5 });
    Q.gate = { g, col, x: B.cx + x, z: B.cz + z, y, open: false };
    R.exits.push({ x: B.cx + x + 0.55, z: B.cz + z, y, r: 0.75, room: 'mq_arena' });
  }
  // the ways
  const nd = spot(Q, 'nest', gi(20.5), gj(62.4), Math.PI), ad = spot(Q, 'arena', gi(40.2), gj(33.5), -Math.PI / 2);
  k.at(G.X(gi(20.5)), 2 * L, G.D / 2 - 0.1, 0, () => A.gatePosts(k, M, 4 * C - 0.6));
  R.exits.push({ x: B.cx + G.X(gi(20.5)), z: B.cz + G.D / 2 + 0.25, y: 2 * L, r: 0.85, room: 'mq_nest' });
  R.spawn = { x: nd.x, z: nd.z, a: nd.a };
  R.entries = { mq_nest: { ...R.spawn }, mq_arena: { x: ad.x, z: ad.z, a: ad.a } };
  // the Queen before her throne, her two guards on the dais
  spot(Q, 'mq_astrid', gi(20.5), gj(27.9), 0);
  spot(Q, 'mq_guard1', gi(16.9), gj(30.1), 0.4); spot(Q, 'mq_guard2', gi(25.1), gj(30.1), -0.4);
  look(Q, 'mq_gate_shut', gi(40.6), gj(33.5), 1.5);
  Q.flights = F;
  return B.finish();
}

// ================================================================ the arena (128)
function arena(scene, physics) {
  const id = 'mq_arena', G = grid(id), at = MQ_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'cave'; R.surface = 'wood'; R.indoor = LIGHT;
  const M = mats(R), Q = reg0(id, B, G), gi = (x) => x - G.P.x0, gj = (z) => z - G.P.z0;
  wellFloor(B, G, M, [15, 22], [[1, 22], [25, 6]]);
  // the alcoves (x 43-44, 47-48, 51-52; z 39-41): their floors are pads; a lid over each at the gallery's height
  const ALC = [gi(43), gi(47), gi(51)], AJ0 = gj(39), AJ1 = gj(41);
  pads(B, G, M);
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 10.5, seed: 14, doors: [], near: [{ side: 'west', at: gj(47.5), v: 15 * L + 1.6, r: 3 }] });
  Q.doors = []; Q.peeks = [];
  ALC.forEach((i0, n) => {
    const cx = G.X(i0) + C / 2, z0 = G.Z(AJ0) - C / 2, z1 = G.Z(AJ1) + C / 2, top = 10 * L, cz = (z0 + z1) / 2, w = 2 * C;
    // the lid (walkable, as the alcoves' walls' tops round it), its grate at the gallery's end
    k.add(rbox(w + 0.1, 0.14, z1 - z0 - 0.9, 0.02), M.wicker, cx, top - 0.07, cz + 0.45);
    for (let q = 0; q < 7; q++) k.add(rbox(0.05, 0.06, 0.9, 0), M.iron, cx - w / 2 + 0.1 + q * (w - 0.2) / 6, top - 0.03, z0 + 0.45);   // (the grate: bars, the alcove seen between them)
    for (const s of [-1, 1]) k.add(rbox(w + 0.1, 0.06, 0.05, 0), M.iron, cx, top - 0.03, z0 + 0.45 + s * 0.43);
    B.col(cx, cz, w / 2 + 0.12, (z1 - z0) / 2 + 0.12, top, { bottom: top - 0.3, seeThrough: true });
    // closed in: a wall of wax each side and at the back, so that from the floor nobody sees which cushion is bare; two
    // cells of honey in the back wall light it, the same in all three
    for (const s of [-1, 1]) { k.add(new THREE.BoxGeometry(0.16, top - 0.16 - 2 * L, z1 - z0), M.alc, cx + s * (w / 2 + 0.02), (top - 0.16 + 2 * L) / 2, cz); B.col(cx + s * (w / 2 + 0.02), cz, 0.08, (z1 - z0) / 2, top - 0.3, { noStand: true, bottom: 2 * L - 0.4 }); }
    k.add(new THREE.BoxGeometry(w + 0.2, top - 0.16 - 2 * L, 0.16), M.alc, cx, (top - 0.16 + 2 * L) / 2, z0 + 0.02); B.col(cx, z0 + 0.02, w / 2, 0.08, top - 0.3, { noStand: true, bottom: 2 * L - 0.4 });
    for (const s of [-1, 1]) k.add(cyl(0.24, 0.24, 0.08, 6), M.amber, cx + s * 0.4, 2 * L + 1.5, z0 + 0.12, 0, { rx: Math.PI / 2 });
    B.light('#ffc060', 3, 3.0, cx, 2 * L + 2.2, cz - 0.1);
    // the front: a frame of wax round the barred door, and its number in honey cells over it (one, two, three), the same
    // cells set in the gallery's floor by its grate
    for (const s of [-1, 1]) k.add(rbox(0.3, 2.5, 0.42, 0.08), M.arch, cx + s * (w / 2 - 0.06), 2 * L + 1.25, z1);
    k.add(rbox(w + 0.36, 0.34, 0.46, 0.08), M.arch, cx, 2 * L + 2.52, z1);
    for (let q = 0; q <= n; q++) { const ox = (q - n / 2) * 0.46; k.add(cyl(0.21, 0.21, 0.12, 6), M.arch2, cx + ox, 2 * L + 3.02, z1 + 0.16, 0, { rx: Math.PI / 2 }); k.add(cyl(0.15, 0.15, 0.18, 6), M.amber, cx + ox, 2 * L + 3.02, z1 + 0.16, 0, { rx: Math.PI / 2 }); k.add(cyl(0.15, 0.15, 0.03, 6), M.arch2, cx + (q - n / 2) * 0.36, top + 0.01, z0 - 0.3); k.add(cyl(0.11, 0.11, 0.04, 6), M.amber, cx + (q - n / 2) * 0.36, top + 0.015, z0 - 0.3); }
    const g = new THREE.Group(); g.position.set(cx, 2 * L, z1); B.group.add(g);
    for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(cyl(0.035, 0.035, 2.3, 6), M.iron); m.position.set(-0.6 + q * 0.3, 1.15, 0); g.add(m); }
    const bar = new THREE.Mesh(rbox(1.4, 0.08, 0.06, 0.01), M.iron); bar.position.set(0, 1.9, 0); g.add(bar);
    const cur = new THREE.Mesh(plane(w - 0.12, 2.3), M.curtain); cur.position.set(0, 1.15, -0.09); g.add(cur);   // (a curtain behind the bars: from the floor nobody sees in)
    const col = B.col(cx, z1, w / 2, 0.12, 2 * L + 2.4, { noStand: true, bottom: 2 * L - 0.4 });
    // what sits inside: a cushion on a stand; the prize (story/mosqin.js shows it in one of them)
    k.add(cyl(0.34, 0.46, 0.68, 6), M.arch, cx, 2 * L + 0.34, z0 + 0.78); k.add(rbox(1.2, 0.16, 0.62, 0.07), M.red, cx, 2 * L + 0.76, z0 + 0.78);
    const prize = new THREE.Group(); prize.position.set(cx, 2 * L + 0.9, z0 + 0.78); prize.visible = false; B.group.add(prize);
    { const pk = new (B.k.constructor)(prize); A.blowtron(pk); pk.flush(); }
    const fs = spot(Q, 'door' + n, i0 + 0.5, AJ1 + 1.7, Math.PI);
    Q.doors.push({ n, g, col, x: B.cx + cx, z: B.cz + z1, y: 2 * L, front: fs, prize, open: false, grate: { x: B.cx + cx, y: top, z: B.cz + z0 + 0.45, cz: B.cz + z0 + 0.78 } });
    const ps = spot(Q, 'peek' + n, i0 + 0.5, AJ0 - 0.6, 0);
    Q.peeks.push({ n, x: ps.x, z: ps.z, y: 10 * L });
  });
  // between the doors and past them: a wall of wax comb to the gallery's height, and the gallery's rope rail over it
  {
    const z1 = G.Z(AJ1) + C / 2, top = 10 * L, xs = [G.X(gi(42)) - C / 2, ...ALC.flatMap((i0) => [G.X(i0) - C / 2, G.X(i0 + 1) + C / 2]), G.X(gi(53)) + C / 2];
    for (let q = 0; q < xs.length; q += 2) { const a = xs[q], b = xs[q + 1], m = (a + b) / 2; k.add(new THREE.BoxGeometry(b - a, top - 0.2 - 2 * L, 0.3), M.alc, m, (top - 0.2 + 2 * L) / 2, z1 - 0.02); B.col(m, z1 - 0.02, (b - a) / 2, 0.15, top - 0.3, { noStand: true, bottom: 2 * L - 0.4 });
      if (b - a > 1.5) for (const [u, v, f] of [[0, 1.5, M.amber], [-0.42, 2.23, M.wax], [0.42, 2.23, M.wax], [-0.42, 0.77, M.wax], [0.42, 0.77, M.wax], [0, 2.96, M.wax]]) { k.add(cyl(0.44, 0.44, 0.1, 6), M.arch2, m + u, 2 * L + v, z1 + 0.14, 0, { rx: Math.PI / 2 }); k.add(cyl(0.34, 0.34, 0.16, 6), f, m + u, 2 * L + v, z1 + 0.14, 0, { rx: Math.PI / 2 }); } }
    k.add(rbox(xs[7] - xs[0] + 0.1, 0.2, 0.36, 0.05), M.arch, (xs[0] + xs[7]) / 2, top - 0.1, z1);
  }
  // the stands: the crowd on the four rows behind the gallery, in two groups that sway out of step and jump when he wins
  {
    const crowd = [new THREE.Group(), new THREE.Group()], kits = crowd.map((g) => { B.group.add(g); return new (B.k.constructor)(g); });
    let n = 0;
    for (let jr = 0; jr < 4; jr++) for (let i = gi(42); i <= gi(53); i += 1) {
      if ((i + jr) % 2) continue;
      if (jr === 2 && i === gi(44)) continue;   // (Bzzra's place)
      const y = (G.h(i, jr) ?? 0) * L, gk = kits[n % 2], sd = i * 5 + jr * 11;
      gk.at(G.X(i) + ((i * 13 + jr * 7) % 5 - 2) * 0.05, y, G.Z(jr) + 0.1, ((i * 3 + jr) % 5 - 2) * 0.14, () => { A.spectator(gk, sd, n % 3 === 0); A.wings(gk, M, sd); });
      B.ccol(G.X(i), G.Z(jr) + 0.1, 0.25, y + 1.1, { noStand: true, bottom: y - 0.1 });
      n++;
    }
    for (const gk of kits) gk.flush();
    const st = { t: 0, cheer: 0, laugh: 0 };
    R.updaters.push((dt) => Q.tick?.(dt));   // (the doors' bars: story/mosqin.js moveDoors)
    R.updaters.push((dt) => {
      st.t += dt || 0; st.cheer = Math.max(0, st.cheer - (dt || 0)); st.laugh = Math.max(0, st.laugh - (dt || 0));
      crowd.forEach((g, q) => { const amp = st.cheer > 0 ? 0.35 : st.laugh > 0 ? 0.12 : 0.03, sp = st.cheer > 0 ? 9 : st.laugh > 0 ? 14 : 2; g.position.y = Math.abs(Math.sin(st.t * sp + q * 1.7)) * amp; g.rotation.z = st.laugh > 0 ? Math.sin(st.t * 7 + q) * 0.004 : 0; });
    });
    Q.crowd = { groups: crowd, st, n, cheer: (s = 3) => { st.cheer = s; }, laugh: (s = 2.5) => { st.laugh = s; } };
  }
  // the Queen's box: a canopy of red cloth on four gold posts over the box's floor (her place, story/mosqin.js)
  {
    const x0 = G.X(gi(32)) - C / 2, x1 = G.X(gi(34)) + C / 2, z0 = G.Z(gj(45)) - C / 2, z1 = G.Z(gj(50)) + C / 2, y = 15 * L;
    for (const x of [x0 + 0.15, x1 - 0.15]) for (const z of [z0 + 0.15, z1 - 0.15]) { k.add(cyl(0.06, 0.07, 2.8, 8), M.gold, x, y + 1.4, z); B.ccol(x, z, 0.08, y + 2.8, { noStand: true }); }
    { const hw = (x1 - x0) / 2 + 0.15, sl = 0.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;   // (a gable of red cloth, its ridge along the box)
      for (const s of [-1, 1]) k.add(rbox(hw / Math.cos(sl), 0.06, z1 - z0 + 0.3, 0.02), M.red, cx + s * hw / 2, y + 2.85 + Math.tan(sl) * hw / 2, cz, 0, { rz: -s * sl });
      k.add(cyl(0.05, 0.05, z1 - z0 + 0.4, 8), M.gold, cx, y + 2.88 + Math.tan(sl) * hw, cz, 0, { rx: Math.PI / 2 }); }
    for (const z of [z0, z1]) k.add(rbox(x1 - x0, 0.5, 0.06, 0.02), M.red, (x0 + x1) / 2, y + 0.25, z);
    k.add(rbox(0.06, 0.5, z1 - z0, 0.02), M.red, x1, y + 0.25, (z0 + z1) / 2);
    B.col(x1, (z0 + z1) / 2, 0.06, (z1 - z0) / 2, y + 0.5, { noStand: true });
  }
  // banners on the far wall, garlands of little lights over the floor, lamps at its corners and along the gallery
  for (const x of [38.4, 40.2]) A.banner(k, M, G.X(gi(x)), 9.4, -G.D / 2 + 0.3, 1.2, 3.2);
  A.mat6(k, M, G.X(gi(47.5)), 2 * L, G.Z(gj(47.5)), 2.3);
  const H = lamps(B, G, M, [[gi(42), gj(42.1)], [gi(53), gj(42.1)], [gi(42), gj(53)], [gi(53), gj(53)], [gi(38), gj(50.6)], [gi(39), gj(38)], [gi(34.2), gj(38)], [gi(38), gj(42.4)]]);
  { const P = (i, j) => [G.X(gi(i)), 2 * L + 2.55, G.Z(gj(j))]; A.garland(k, M, P(42, 42.1), P(42, 53)); A.garland(k, M, P(42, 53), P(53, 53)); A.garland(k, M, P(53, 42.1), P(53, 53)); }
  A.halos(B.group, H);
  B.light('#ffe0b0', 5, 20, G.X(gi(47.5)), 7, G.Z(gj(47))); B.light('#ffc870', 4, 14, G.X(gi(47.5)), 7.6, G.Z(gj(38.4)));
  // the dressing of the later states (story/mosqin.js shows one): honey barrels for the Project's ships ('crisis'), a
  // feast table under garlands ('after')
  {
    const barrels = new THREE.Group(), feast = new THREE.Group(); barrels.visible = feast.visible = false; B.group.add(barrels); B.group.add(feast);
    const bk = new (B.k.constructor)(barrels), fk = new (B.k.constructor)(feast), y = 2 * L;
    for (const [x, z, yy] of [[52.6, 50.5, 0], [52.6, 51.6, 0], [52.6, 52.7, 0], [51.5, 52.7, 0], [52.6, 51.05, 0.95], [52.6, 52.15, 0.95]]) bk.at(G.X(gi(x)), y + yy, G.Z(gj(z)), 0, () => { bk.add(cyl(0.42, 0.42, 0.9, 12), MAT.wood('honey'), 0, 0.45, 0); for (const h of [0.15, 0.75]) bk.add(cyl(0.43, 0.43, 0.06, 12), MAT.iron(), 0, h, 0); bk.add(plane(0.5, 0.3), MAT.paint('#2a4a7a', 0.6), 0, 0.5, 0.43); });
    bk.flush();
    fk.at(G.X(gi(47.5)), y, G.Z(gj(52.3)), 0, () => { fk.add(rbox(4.2, 0.08, 1.0, 0.02), MAT.wood('honey'), 0, 0.78, 0); for (const s of [-1.8, 1.8]) for (const t of [-0.4, 0.4]) fk.add(cyl(0.04, 0.04, 0.78, 6), MAT.wood('dark'), s, 0.39, t); for (let q = 0; q < 7; q++) fk.add(lathe([[0.001, 0], [0.1, 0], [0.12, 0.14], [0.06, 0.22], [0.001, 0.22]], 8), M.wax, -1.8 + q * 0.6, 0.82, (q % 2 - 0.5) * 0.4); });
    for (let q = 0; q < 9; q++) fk.at(G.X(gi(42.5 + q * 1.3)), 10 * L + 1.6 + Math.sin(q * 1.1) * 0.15, G.Z(gj(38.6)), 0, () => fk.add(sphere(0.14, 8, 6), MAT.glow(['#ffd070', '#f08060', '#a0e070'][q % 3], '#ffa040', 1.1), 0, 0, 0));
    fk.flush();
    Q.dress = { barrels, feast };
    B.col(G.X(gi(52.2)), G.Z(gj(51.6)), 0.95, 1.45, y + 1.9, { noStand: true }).enabled = false;
    Q.dress.barrelCol = R.colliders[R.colliders.length - 1];
    B.col(G.X(gi(47.5)), G.Z(gj(52.3)), 2.1, 0.5, y + 0.85, { noStand: true }).enabled = false;
    Q.dress.feastCol = R.colliders[R.colliders.length - 1];
  }
  // the ways: the Queen's hall (west, the entry platform's face), in from it on the platform
  const qd = spot(Q, 'queen', gi(39.6), gj(47.5), Math.PI / 2);
  k.at(G.X(gi(38)) - C / 2 - 0.12, 6 * L, G.Z(gj(47.5)), Math.PI / 2, () => A.arch(k, M, 2 * C + 0.2, 2.6));
  B.col(G.X(gi(38)) - C / 2 - 0.25, G.Z(gj(47.5)), 0.1, C + 0.3, 6 * L + 3, { noStand: true, bottom: 6 * L - 0.2 }).enabled = true;
  R.exits.push({ x: B.cx + G.X(gi(38)) - C * 0.2, z: B.cz + G.Z(gj(47.5)), y: 6 * L, r: 0.7, room: 'mq_queen' });
  R.spawn = { x: qd.x, z: qd.z, a: qd.a };
  R.entries = { mq_queen: { ...R.spawn } };
  spot(Q, 'mq_astrid', gi(33.2), gj(47.5), Math.PI / 2);
  spot(Q, 'mq_bzzra', gi(44), 2.2, 0);
  Q.flights = F;
  return B.finish();
}

export function buildMosqIn(scene, physics) {
  return { mq_nest: nest(scene, physics), mq_queen: queen(scene, physics), mq_arena: arena(scene, physics) };
}
