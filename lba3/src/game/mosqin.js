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
// `?mosqin=old`: no door into them; the rooms stay registered (regions.js) so a save made inside one still loads, and
// every way out of them leads back to the keepers' hall.
//
// CONTRACT
//   MOSQIN; MQ_ROOMS [id]; MQ_AT { id: {x, z} }; buildMosqIn(scene, physics) → { mq_nest, mq_queen, mq_arena }
//   MQ[id] (once built): { cell(i, j) → {x, z, y}, spots { name: {x, z, y, a} }, looks [{x, z, y, r, key}], gate, doors,
//     peeks, prize, crowd, dress } for story/mosqin.js and the tests
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { MAT, rbox, plane, cyl, sphere, lathe, canvasTex } from './props.js';
import { MQ_CELL as C, MQ_LAYER as L, MQ_PLAN } from './mosqinplan.js';
import './text/mosqin.js';

export const MOSQIN = typeof location === 'undefined' || !/[?&]mosqin=old\b/.test(location.search);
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
  return (m) => {
    const c = m.clone(); c.userData = { ...m.userData, noBatch: true };
    c.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vMqW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMqW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      s.fragmentShader = 'uniform vec4 uMqH; uniform vec3 uMqC; varying vec3 vMqW;\n' + s.fragmentShader.replace('void main() {',
        'void main() {\n if (uMqH.w > 0.5) { vec3 a = uMqH.xyz + vec3(0.0, 1.0, 0.0); vec3 d = uMqC - a; float t = dot(vMqW - a, d) / dot(d, d); if (t > 0.02 && vMqW.y > uMqH.y + 0.35 && length(vMqW - (a + d * t)) < 1.4 + 1.6 * t) discard; }');
    };
    c.customProgramCacheKey = () => 'mqcut1';
    return c;
  };
}
// the same rule on the CPU (tests): is world point p cut away now?
export function mqCut(R, p) {
  const U = R?.mqCut; if (!U || U.uMqH.value.w < 0.5) return false;
  const h = U.uMqH.value, c = U.uMqC.value, a = { x: h.x, y: h.y + 1, z: h.z }, d = { x: c.x - a.x, y: c.y - a.y, z: c.z - a.z };
  const t = ((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / (d.x * d.x + d.y * d.y + d.z * d.z);
  if (!(t > 0.02 && p.y > h.y + 0.35)) return false;
  return Math.hypot(p.x - a.x - d.x * t, p.y - a.y - d.y * t, p.z - a.z - d.z * t) < 1.4 + 1.6 * t;
}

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
// a room's pads (every floor cell), as the original's: a woven top 0.18 m thick with a wooden frame round it, stilts at
// its corners and along its edges to the well's floor; a strip two cells wide or less is a plank bridge
function pads(B, G, M, { skip = () => false, stiltTo = 0 } = {}) {
  const k = B.k;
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
      for (const s of [-1, 1]) k.add(rbox(along ? w : 0.12, 0.2, along ? 0.12 : d, 0.02), M.wood, along ? cx : cx + s * (w / 2 - 0.15), top - 0.2, along ? cz + s * (d / 2 - 0.15) : cz);
    } else {
      k.add(rbox(w - 0.06, 0.16, d - 0.06, 0.03), M.wicker, cx, top - 0.08, cz);
      for (const s of [-1, 1]) { k.add(rbox(w, 0.14, 0.1, 0.02), M.wood, cx, top - 0.1, cz + s * (d / 2 - 0.05)); k.add(rbox(0.1, 0.14, d, 0.02), M.wood, cx + s * (w / 2 - 0.05), top - 0.1, cz); }
    }
    // stilts: the corners, then every 3.5 m or less along the edges; a cross brace between the corner pairs
    const nx = Math.max(1, Math.ceil(w / 3.5)), nz = Math.max(1, Math.ceil(d / 3.5)), y0 = stiltTo, hgt = top - 0.18 - y0;
    if (hgt < 0.25) continue;
    const pts = new Set();
    for (let a = 0; a <= nx; a++) for (const b of [0, nz]) pts.add((-w / 2 + 0.12 + (w - 0.24) * a / nx).toFixed(2) + ',' + (-d / 2 + 0.12 + (d - 0.24) * b / nz).toFixed(2));
    for (let b = 0; b <= nz; b++) for (const a of [0, nx]) pts.add((-w / 2 + 0.12 + (w - 0.24) * a / nx).toFixed(2) + ',' + (-d / 2 + 0.12 + (d - 0.24) * b / nz).toFixed(2));
    for (const p of pts) { const [ox, oz] = p.split(',').map(Number); k.add(cyl(0.075, 0.09, hgt, 7), M.stilt, cx + ox, y0 + hgt / 2, cz + oz); if (hollow) B.ccol(cx + ox, cz + oz, 0.1, top - 0.25, { noStand: true, seeThrough: true }); }
    if (hgt > 1.6) for (const s of [-1, 1]) k.add(rbox(w - 0.2, 0.07, 0.07, 0), M.stilt, cx, y0 + hgt * 0.45, cz + s * (d / 2 - 0.12), 0, { rz: (s * 0.5) * Math.min(1, hgt / w) });
  }
}
// the flights (mosqinplan.js FLIGHTS): treads of planks down from the face, one layer each, 0.42 m deep (0.37 along a
// face); stringers either side; rails on a flight of three treads or more. Each tread is a stair brick, solid to its foot.
function flights(B, G, M, list) {
  const k = B.k, out = [];
  for (const f of list) {
    const along = f[0] === 'P', [i, j, di, dj, w, hi, lo] = along ? f.slice(1) : f, run = along ? 0.37 : 0.42, n = hi - lo - 1;
    if (n < 1) continue;
    // the face's middle point and the axes: u down the flight, v across it
    const ux = along ? -di : di, uz = along ? -dj : dj, vx = Math.abs(uz), vz = Math.abs(ux), wd = w * C;
    let fx, fz;
    if (along) {   // bottom at the far side of cell (i, j) away from the climb, top n treads on toward (di, dj)
      fx = G.X(i) - di * (C / 2) + di * (n * run); fz = G.Z(j) - dj * (C / 2) + dj * (n * run);
    } else { fx = G.X(i) + di * (C / 2) + vx * (wd - C) / 2; fz = G.Z(j) + dj * (C / 2) + vz * (wd - C) / 2; }
    for (let t = 1; t <= n; t++) {
      const top = (hi - t) * L, a = (t - 0.5) * run, x = fx + ux * a, z = fz + uz * a;
      B.col(x, z, (vx * wd) / 2 + 0.01 + ux * ux * (run / 2 + 0.12), (vz * wd) / 2 + 0.01 + uz * uz * (run / 2 + 0.12), top, { seeThrough: true, stair: true });   // (a stair brick: the height under the feet decides; overlapping, no seam: baggage.js)
      k.add(rbox(vx ? wd - 0.04 : run - 0.02, 0.07, vz ? wd - 0.04 : run - 0.02, 0), M.plank, x, top - 0.035, z);
      k.add(rbox(vx ? wd - 0.1 : 0.05, top - lo * L - 0.07 > 0.05 ? Math.min(0.3, top - lo * L) : 0.05, vz ? wd - 0.1 : 0.05, 0), M.wood, x + ux * run * 0.45, top - 0.07 - Math.min(0.3, top - lo * L) / 2, z + uz * run * 0.45);
    }
    const len = n * run, mx = fx + ux * len / 2, mz = fz + uz * len / 2, slope = Math.atan2((n) * L, len);
    for (const s of along ? [1] : [-1, 1]) {   // (a flight along a face: no rail on the face's side, where he steps off)
      const sx = mx + vx * s * (wd / 2 + 0.05), sz = mz + vz * s * (wd / 2 + 0.05), my = (hi - n / 2 - 0.5) * L;
      k.add(rbox(ux ? Math.hypot(len, n * L) : 0.08, 0.22, uz ? Math.hypot(len, n * L) : 0.08, 0), M.wood, sx, my - 0.12, sz, 0, ux ? { rz: -Math.sign(ux) * slope } : { rx: Math.sign(uz) * slope });
      // (the stringer a plain box, as the treads: a 0.02 m bevel on a 0.08 m beam does not show at the game's camera)
      // the rail: on a flight along a face it leaves the two lowest treads free, where he steps on from the pad beside
      const nr = along ? n - 2 : n, lr = nr * run, rx = fx + ux * lr / 2, rz = fz + uz * lr / 2, ry = (hi - nr / 2 - 0.5) * L;
      if (nr >= 2) {
        const qx = rx + vx * s * (wd / 2 + 0.05), qz = rz + vz * s * (wd / 2 + 0.05), posts = Math.max(2, Math.ceil(lr / 1.3) + 1);
        for (let p = 0; p < posts; p++) { const a = lr * p / (posts - 1), y = (hi - 0.5) * L - a / run * L; k.add(cyl(0.035, 0.04, 0.95, 6), M.wood, qx + ux * a - ux * lr / 2, y + 0.47, qz + uz * a - uz * lr / 2); }
        k.add(rbox(ux ? Math.hypot(lr, nr * L) : 0.06, 0.06, uz ? Math.hypot(lr, nr * L) : 0.06, 0.02), M.rail, qx, ry + 0.95, qz, 0, ux ? { rz: -Math.sign(ux) * slope } : { rx: Math.sign(uz) * slope });
        B.col(qx, qz, (ux ? lr / 2 : 0.05), (uz ? lr / 2 : 0.05), hi * L + 0.9, { noStand: true, seeThrough: true, bottom: (hi - nr - 1) * L + 0.5 });
      }
    }
    out.push({ fx: B.cx + fx, fz: B.cz + fz, ux, uz, n, run, hi, lo });
  }
  return out;
}
// the dark wax walls on the two far sides (north, west), with their doorways [{ side, at (cell), w (cells), y0, h }]
function hiveWalls(B, G, M, { H, doors = [] }) {
  const k = B.k, t = 0.6, W = G.W, D = G.D;
  for (const side of ['north', 'west']) {
    const len = side === 'north' ? W + t : D, gaps = doors.filter((d) => d.side === side).map((d) => {
      const c = side === 'north' ? G.X(d.at) + W / 2 + t : G.Z(d.at) + D / 2; return { a: c - d.w * C / 2, b: c + d.w * C / 2, y0: d.y0, h: d.h };
    }).sort((p, q) => p.a - q.a);
    const seg = (a, b, y0, y1) => {
      if (b - a < 0.02 || y1 - y0 < 0.02) return;
      const m = (a + b) / 2, l = b - a;
      if (side === 'north') { k.add(new THREE.BoxGeometry(l, y1 - y0, t), M.wall, -W / 2 - t + m, (y0 + y1) / 2, -D / 2 - t / 2); B.col(-W / 2 - t + m, -D / 2 - t / 2, l / 2, t / 2, y1, { bottom: y0 - 0.01 }); }
      else { k.add(new THREE.BoxGeometry(t, y1 - y0, l), M.wall, -W / 2 - t / 2, (y0 + y1) / 2, -D / 2 + m); B.col(-W / 2 - t / 2, -D / 2 + m, t / 2, l / 2, y1, { bottom: y0 - 0.01 }); }
    };
    let a = 0;
    for (const g of gaps) { seg(a, g.a, -1, H); seg(g.a, g.b, -1, g.y0); seg(g.a, g.b, g.y0 + g.h, H); a = g.b; }
    seg(a, len, -1, H);
    // a rounded wax lip along the top
    if (side === 'north') k.add(cyl(t * 0.6, t * 0.6, W + t, 10), M.wallCap, -t / 2, H, -D / 2 - t / 2, 0, { rz: Math.PI / 2 });
    else k.add(cyl(t * 0.6, t * 0.6, D, 10), M.wallCap, -W / 2 - t / 2, H, 0, 0, { rx: Math.PI / 2 });
  }
  // each doorway: a wax arch and a dark beyond
  for (const d of doors) {
    const n = d.side === 'north', c = n ? G.X(d.at) : G.Z(d.at), w = d.w * C;
    k.at(n ? c : -W / 2 - t / 2, d.y0, n ? -D / 2 - t / 2 : c, n ? 0 : Math.PI / 2, () => {
      for (const s of [-1, 1]) k.add(rbox(0.3, d.h, t + 0.16, 0.08), M.arch, s * (w / 2 + 0.1), d.h / 2, 0);
      k.add(lathe([[w / 2 + 0.25, 0], [w / 2 + 0.25, 0.08], [w / 2 - 0.05, 0.5], [w / 2 - 0.05, 0.6]].map(([r, y]) => [r, y]), 3), M.arch, 0, d.h, 0, 0, { rz: 0 });
      k.add(rbox(w + 0.8, 0.3, t + 0.2, 0.1), M.arch, 0, d.h + 0.15, 0);
      k.add(plane(w, d.h), M.dark, 0, d.h / 2, -t / 2 - 0.02);
    });
  }
}
// a brood pod: a bell of soft green-gold wax on a three-legged stand
function pod(k, M, s = 1) {
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(cyl(0.025, 0.03, 0.62 * s, 5), M.wood, Math.sin(a) * 0.22 * s, 0.31 * s, Math.cos(a) * 0.22 * s, 0, { rx: Math.cos(a) * 0.2, rz: -Math.sin(a) * 0.2 }); }
  k.add(lathe([[0.001, 0], [0.2, 0.02], [0.34, 0.25], [0.36, 0.55], [0.26, 0.85], [0.08, 0.98], [0.001, 1.0]].map(([r, y]) => [r * s, y * s]), 12), M.pod, 0, 0.55 * s, 0);
  k.add(cyl(0.05 * s, 0.07 * s, 0.1 * s, 8), M.podCap, 0, 1.58 * s, 0);
}
// a comb rack: a cage of sticks holding three slabs of comb
function rack(k, M) {
  for (const x of [-0.6, 0.6]) for (const z of [-0.2, 0.2]) k.add(cyl(0.03, 0.03, 1.5, 5), M.wood, x, 0.75, z);
  for (const y of [0.4, 1.45]) k.add(rbox(1.3, 0.05, 0.46, 0.01), M.wood, 0, y, 0);
  for (let i = 0; i < 3; i++) k.add(rbox(0.32, 0.9, 0.06, 0.02), M.comb, -0.4 + i * 0.4, 0.92, 0);
  return { hw: 0.65, hd: 0.25, top: 1.5 };
}
// a Mosquibee of the crowd, a little figure: a striped body, a head with two feelers, wings (a statue's detail: the
// crowd stands far up the stands; the people he talks to are the game's own)
function spectator(k, M, seed) {
  const s = 0.85 + ((seed * 37) % 7) / 40;
  k.add(lathe([[0.001, 0], [0.16, 0.05], [0.22, 0.3], [0.2, 0.62], [0.12, 0.8], [0.001, 0.84]].map(([r, y]) => [r * s, y * s]), 10), M.body, 0, 0, 0);
  for (const y of [0.3, 0.5]) k.add(cyl(0.215 * s, 0.215 * s, 0.07 * s, 10, true), M.stripe, 0, y * s, 0);
  k.add(sphere(0.17 * s, 10, 8), M.head, 0, 0.98 * s, 0.02);
  for (const x of [-1, 1]) { k.add(sphere(0.06 * s, 6, 5), M.eye, x * 0.08 * s, 1.0 * s, 0.14 * s); k.add(cyl(0.012, 0.012, 0.22 * s, 4), M.stripe, x * 0.07 * s, 1.18 * s, 0.03, 0, { rz: -x * 0.4 }); }
  for (const x of [-1, 1]) k.add(plane(0.22 * s, 0.42 * s), M.wing, x * 0.16 * s, 0.7 * s, -0.12 * s, x * 0.9, { rz: x * 0.5 });
}
function mats(R) {
  const cut = cutter(R);
  const wicker = std({ map: wickerTex(), roughness: 0.95 }, 1.3), comb = std({ map: combTex(), roughness: 0.6, color: '#c8a070' }, 2.2);
  return {
    wicker: cut(wicker), plank: cut(std({ map: MAT.planks('honey').map, roughness: 0.8, color: '#e0b884' }, 2)), wood: cut(std({ map: MAT.wood('dark').map, roughness: 0.7, color: '#a07850' }, 1)),
    stilt: cut(std({ map: MAT.wood('dark').map, roughness: 0.8, color: '#8a6a48' }, 1)), rail: cut(std({ color: '#b88a50', roughness: 0.6 })),
    wall: std({ map: combTex(), roughness: 0.7, color: '#9a7850' }, 2.6), wallCap: std({ color: '#6a4820', roughness: 0.5 }), arch: std({ color: '#c08a3a', roughness: 0.45 }),
    dark: MAT.flat('#0b0806', 0.95), floor: std({ map: combTex(), roughness: 0.6, color: '#3a2a18' }, 3),
    pod: cut(std({ color: '#b8c860', roughness: 0.45, emissive: '#3a4a10', emissiveIntensity: 0.35 })), podCap: cut(std({ color: '#e0b040', roughness: 0.4 })), comb: cut(comb),
    carpet: MAT.cloth('#9a1e22', '#c8402a'), red: MAT.cloth('#8a1a1e', '#b8302a'), curtain: MAT.cloth('#5a1a3a', '#7a2a4a'), gold: MAT.brass(), wax: std({ color: '#e8c060', roughness: 0.35 }),
    body: MAT.paint('#e8b830', 0.6), stripe: MAT.paint('#3a2a1a', 0.6), head: MAT.paint('#d8a020', 0.55), eye: MAT.paint('#2a1a3a', 0.3), wing: MAT.glass('#e8f4ff', 0.45), iron: MAT.iron(),
  };
}
// a room's floor of the well: dark wax at 0 under the whole plan, with its solid
function wellFloor(B, G, M) {
  B.k.add(new THREE.BoxGeometry(G.W + 0.6, 0.1, G.D + 0.6), M.floor, 0, -0.05, 0);
  B.col(0, 0, G.W / 2 + 0.3, G.D / 2 + 0.3, 0, { seeThrough: true, bottom: -1 });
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
  R.view = 15; R.follow = 0.85; R.music = 'cave'; R.surface = 'wood'; R.indoor = { sun: 0.18, hemi: 0.42 };
  const M = mats(R), Q = reg0(id, B, G);
  wellFloor(B, G, M);
  // the decks over the walkway (the brood's: pods on them; he walks under them), their own solid
  const deckKey = (i, j) => (G.P.deck[j]?.[i] === 'g' ? 'g' : null);
  for (const r of rects(G, deckKey)) {
    const top = 16 * L, w = r.w * C, d = r.d * C, cx = G.X(r.i) + (r.w - 1) * C / 2, cz = G.Z(r.j) + (r.d - 1) * C / 2;
    k.add(rbox(w - 0.06, 0.16, d - 0.06, 0.03), M.wicker, cx, top - 0.08, cz);
    for (const s of [-1, 1]) { k.add(rbox(w, 0.14, 0.1, 0.02), M.wood, cx, top - 0.1, cz + s * (d / 2 - 0.05)); k.add(rbox(0.1, 0.14, d, 0.02), M.wood, cx + s * (w / 2 - 0.05), top - 0.1, cz); }
    B.col(cx, cz, w / 2, d / 2, top, { bottom: top - 0.3, seeThrough: true });
  }
  for (const r of rects(G, (i, j) => (deckKey(i, j) && !G.h(i, j) ? 'g' : null))) {   // (the deck's stilts where no walk runs under it)
    const cx = G.X(r.i) + (r.w - 1) * C / 2, cz = G.Z(r.j) + (r.d - 1) * C / 2, hgt = 16 * L - 0.18;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(cyl(0.075, 0.09, hgt, 7), M.stilt, cx + sx * (r.w * C / 2 - 0.12), hgt / 2, cz + sz * (r.d * C / 2 - 0.12));
  }
  pads(B, G, M);
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 13.5, doors: [{ side: 'west', at: 34, w: 3, y0: 13 * L, h: 2.6 }, { side: 'north', at: 25.5, w: 4, y0: 9 * L, h: 2.6 }] });
  // pods on the decks and on the high pads; comb racks along the walks; a lamp of wax on a post here and there
  const podsAt = [[24.5, 12.6], [27.2, 12.4], [25.6, 15.2], [40.4, 36.6], [43, 36.5], [41.6, 39.3], [16.2, 4.2], [19.1, 4.6], [1.6, 23.4], [3.2, 27.2], [10.2, 9.6], [35, 17.6], [33.6, 20.4]];
  for (const [i, j] of podsAt) {
    const onDeck = deckKey(Math.floor(i + 0.5), Math.floor(j + 0.5)), y = onDeck ? 16 * L : (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L;
    k.at(G.X(i), y, G.Z(j), (i * 3 + j) % 6, () => pod(k, M, onDeck ? 1.15 : 0.95));
    if (!onDeck) B.ccol(G.X(i), G.Z(j), 0.36, y + 1.6, { noStand: true });
  }
  Q.pods = podsAt.map(([i, j]) => Q.cell(i, j));
  for (const [i, j, ry] of [[29.5, 40.6, 0], [6.6, 38.4, Math.PI / 2], [22, 33.5, Math.PI / 2], [35.5, 12.2, 0]]) {
    const y = (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L; B.put(G.X(i), G.Z(j), ry, (kk) => rack(kk, M), { y });
  }
  for (const [i, j] of [[2, 35], [12.5, 45.8], [26.4, 6.6], [31, 44], [21.6, 54.6], [9.5, 14.5], [24.2, 30.3]]) {
    const y = (G.h(Math.floor(i + 0.5), Math.floor(j + 0.5)) ?? 0) * L, x = G.X(i), z = G.Z(j);
    k.add(cyl(0.05, 0.06, 2.1, 6), M.wood, x, y + 1.05, z); k.add(sphere(0.2, 10, 8), MAT.glow('#ffd070', '#ffa020', 1.6), x, y + 2.25, z);
    B.ccol(x, z, 0.1, y + 2.2, { noStand: true });
    B.light('#ffc870', 2.6, 11, x, y + 2.4, z);
  }
  // the bonus pots on the high pads (LBA2's Nest had five): kashes on the top pad, life and magic on the far ones
  const pots = [['mq_pot_top', 18, 5, ['money'], 5], ['mq_pot_west', 2, 24, ['life'], 1], ['mq_pot_east', 34, 18, ['magic', 'money'], 3], ['mq_pot_south', 43, 38.5, ['life', 'money'], 2]];
  for (const [pid, i, j, kinds, n] of pots) {
    const c = Q.cell(i, j);
    k.at(G.X(i), c.y, G.Z(j), 0.3, () => { k.add(lathe([[0.001, 0], [0.2, 0], [0.3, 0.2], [0.26, 0.45], [0.16, 0.55], [0.18, 0.62], [0.001, 0.62]], 12), M.wax, 0, 0, 0); });
    B.ccol(G.X(i), G.Z(j), 0.3, c.y + 0.62, { noStand: true });
    R.givers.push({ id: pid, x: c.x, z: c.z, y: c.y, r: 1.1, top: 0.7, kinds, n });
  }
  // light: a warm glow from the pods' side, the dark well below
  B.light('#ffd890', 3.0, 26, 0, 12, 0); B.light('#f0b060', 2.2, 18, G.X(25), 7, G.Z(8)); B.light('#f0b060', 2.0, 18, G.X(20), 5, G.Z(44));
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
  R.view = 14; R.follow = 0.8; R.music = 'cave'; R.surface = 'wood'; R.indoor = { sun: 0.2, hemi: 0.45 };
  const M = mats(R), Q = reg0(id, B, G), gi = (x) => x - G.P.x0, gj = (z) => z - G.P.z0;
  wellFloor(B, G, M);
  pads(B, G, M, { skip: (i, j) => G.h(i, j) === 23 });   // (the survey's top of the throne's back: the throne stands there)
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 11.5, doors: [{ side: 'north', at: gi(25.5), w: 3, y0: 12 * L, h: 2.6 }] });
  // the walled passage behind the throne, at the dais's back right: its doorway filled with old wax, comb pressed into it
  {
    const x = G.X(gi(25.5));
    k.add(rbox(3 * C - 0.2, 2.5, 0.25, 0.1), M.wax, x, 12 * L + 1.25, -G.D / 2 - 0.2);
    for (let a = 0; a < 5; a++) k.add(cyl(0.16, 0.16, 0.1, 6), M.podCap, x - 0.9 + a * 0.45, 12 * L + 0.8 + (a % 2) * 0.5, -G.D / 2 - 0.05, 0, { rx: Math.PI / 2 });
    look(Q, 'mq_wax', gi(25.5), 0.6, 1.8, 12 * L);
    Q.wax = Q.cell(gi(25.5), 0.6);
  }
  // the throne: a high back of woven wicker and gold on the top cells, its seat, the step up to it; two red banners
  {
    const x = G.X(gi(20.5)), z = G.Z(gj(25)), y = 12 * L;
    k.add(rbox(3.2, 0.6, 2.2, 0.1), M.gold, x, y + 0.3, z);
    k.add(rbox(1.6, 0.55, 1.2, 0.12), M.red, x, y + 0.85, z + 0.2);
    k.add(lathe([[0.001, 0], [1.4, 0], [1.5, 1.4], [1.1, 2.9], [0.4, 3.5], [0.001, 3.6]], 16), M.wicker, x, y + 0.6, z - 0.75, 0, { sx: 1, sz: 0.25 });
    k.add(torusish(1.2), M.gold, x, y + 3.2, z - 0.75);
    B.col(x, z, 1.6, 1.1, y + 0.6, { noStand: false });
    B.col(x, z - 0.75, 1.5, 0.35, y + 4.2, { noStand: true });
    for (const s of [-1, 1]) {
      const bx = x + s * 3.0, bz = z - 1.2;
      k.add(cyl(0.05, 0.05, 5.4, 6), M.gold, bx, y + 2.7, bz); k.add(rbox(1.2, 0.05, 0.05, 0.01), M.gold, bx, y + 5.3, bz);
      k.add(plane(1.1, 3.4), M.red, bx, y + 3.5, bz + 0.04); k.add(sphere(0.12, 8, 6), M.gold, bx, y + 5.5, bz);
      B.ccol(bx, bz, 0.08, y + 5.4, { noStand: true });
    }
  }
  // the red carpet from the walk's top up to the throne's step
  for (const [j0, j1] of [[gj(27), gj(43)]]) for (let j = j0; j <= j1; j++) {
    const h = G.h(gi(19), j) ?? G.h(gi(20), j); if (h == null) continue;
    k.add(rbox(2 * C, 0.025, C + 0.01, 0.005), M.carpet, G.X(gi(20.5)), h * L + 0.012, G.Z(j));
  }
  // pods in their stands at the walls, as the original's; lamps
  for (const [x, z] of [[12.5, 25.5], [28.5, 25.5], [12.5, 30], [28.5, 30], [16, 46], [33, 46]]) { const c = Q.cell(gi(x), gj(z)); if (!G.h(gi(Math.floor(x + 0.5)), gj(Math.floor(z + 0.5)))) continue; k.at(G.X(gi(x)), c.y, G.Z(gj(z)), x, () => pod(k, M, 0.9)); B.ccol(G.X(gi(x)), G.Z(gj(z)), 0.32, c.y + 1.5, { noStand: true }); }
  for (const [x, z] of [[15.5, 33.5], [29.5, 33.5], [21.5, 50], [12.5, 44.5], [36.5, 32.5]]) {
    const c = Q.cell(gi(x), gj(z)); k.add(cyl(0.05, 0.06, 2.1, 6), M.wood, G.X(gi(x)), c.y + 1.05, G.Z(gj(z))); k.add(sphere(0.2, 10, 8), MAT.glow('#ffd070', '#ffa020', 1.6), G.X(gi(x)), c.y + 2.25, G.Z(gj(z)));
    B.ccol(G.X(gi(x)), G.Z(gj(z)), 0.1, c.y + 2.2, { noStand: true }); B.light('#ffc870', 2.4, 11, G.X(gi(x)), c.y + 2.4, G.Z(gj(z)));
  }
  B.light('#ffe0b0', 3.0, 22, G.X(gi(20.5)), 9, G.Z(gj(28)));
  // the arena's gate in the east (the corridor's end): bars that lift when the Queen opens it
  {
    const x = G.X(gi(42)) + C * 0.35, z = G.Z(gj(33.5)), y = 10 * L, g = new THREE.Group(); g.position.set(x, y, z); B.group.add(g);
    for (let q = 0; q < 7; q++) { const m = new THREE.Mesh(cyl(0.04, 0.04, 2.5, 6), M.iron); m.position.set(0, 1.25, -1.5 + q * 0.5); g.add(m); }
    const cross = new THREE.Mesh(rbox(0.08, 0.1, 3.4, 0.02), M.iron); cross.position.set(0, 2.3, 0); g.add(cross);
    for (const s of [-1, 1]) k.add(rbox(0.4, 3.0, 0.4, 0.08), M.arch, x, y + 1.5, z + s * 1.9);
    k.add(rbox(0.5, 0.4, 4.2, 0.1), M.arch, x, y + 3.1, z);
    const col = B.col(x, z, 0.12, 1.8, y + 2.6, { noStand: true, bottom: y - 0.5 });
    Q.gate = { g, col, x: B.cx + x, z: B.cz + z, y, open: false };
    R.exits.push({ x: B.cx + x + 0.55, z: B.cz + z, y, r: 0.75, room: 'mq_arena' });
  }
  // the ways
  const nd = spot(Q, 'nest', gi(20.5), gj(62.4), Math.PI), ad = spot(Q, 'arena', gi(40.2), gj(33.5), -Math.PI / 2);
  k.add(rbox(4 * C + 0.6, 0.3, 0.4, 0.1), M.arch, G.X(gi(20.5)), 2 * L + 2.75, G.D / 2 + 0.2);
  for (const s of [-1, 1]) k.add(rbox(0.35, 2.8, 0.4, 0.08), M.arch, G.X(gi(20.5)) + s * (2 * C + 0.2), 2 * L + 1.4, G.D / 2 + 0.2);
  R.exits.push({ x: B.cx + G.X(gi(20.5)), z: B.cz + G.D / 2 + 0.25, y: 2 * L, r: 0.85, room: 'mq_nest' });
  R.spawn = { x: nd.x, z: nd.z, a: nd.a };
  R.entries = { mq_nest: { ...R.spawn }, mq_arena: { x: ad.x, z: ad.z, a: ad.a } };
  // the Queen before her throne, her two guards on the dais
  spot(Q, 'mq_astrid', gi(20.5), gj(27.6), 0);
  spot(Q, 'mq_guard1', gi(16.9), gj(30.1), 0.4); spot(Q, 'mq_guard2', gi(25.1), gj(30.1), -0.4);
  look(Q, 'mq_gate_shut', gi(40.6), gj(33.5), 1.5);
  Q.flights = F;
  return B.finish();
}
const torusish = (r) => new THREE.TorusGeometry(r, 0.07, 6, 18, Math.PI);

// ================================================================ the arena (128)
function arena(scene, physics) {
  const id = 'mq_arena', G = grid(id), at = MQ_AT[id], B = new RoomBuilder(scene, physics, id, at.x, at.z), R = B.room, k = B.k;
  R.view = 14; R.follow = 0.8; R.music = 'cave'; R.surface = 'wood'; R.indoor = { sun: 0.22, hemi: 0.5 };
  const M = mats(R), Q = reg0(id, B, G), gi = (x) => x - G.P.x0, gj = (z) => z - G.P.z0;
  wellFloor(B, G, M);
  // the alcoves (x 43-44, 47-48, 51-52; z 39-41): their floors are pads; a lid over each at the gallery's height
  const ALC = [gi(43), gi(47), gi(51)], AJ0 = gj(39), AJ1 = gj(41);
  pads(B, G, M);
  const F = flights(B, G, M, G.P.flights);
  hiveWalls(B, G, M, { H: 10.5, doors: [] });
  Q.doors = []; Q.peeks = [];
  ALC.forEach((i0, n) => {
    const cx = G.X(i0) + C / 2, z0 = G.Z(AJ0) - C / 2, z1 = G.Z(AJ1) + C / 2, top = 10 * L, cz = (z0 + z1) / 2, w = 2 * C;
    // the lid (walkable, as the alcoves' walls' tops round it), its grate at the gallery's end
    k.add(rbox(w + 0.1, 0.14, z1 - z0 - 0.9, 0.02), M.wicker, cx, top - 0.07, cz + 0.45);
    for (let q = 0; q < 7; q++) k.add(rbox(0.05, 0.06, 0.9, 0), M.iron, cx - w / 2 + 0.1 + q * (w - 0.2) / 6, top - 0.03, z0 + 0.45);   // (the grate: bars, the alcove seen between them)
    for (const s of [-1, 1]) k.add(rbox(w + 0.1, 0.06, 0.05, 0), M.iron, cx, top - 0.03, z0 + 0.45 + s * 0.43);
    B.col(cx, cz, w / 2 + 0.05, (z1 - z0) / 2, top, { bottom: top - 0.3, seeThrough: true });
    // the front: white wax panels either side of the door, the barred door itself
    for (const s of [-1, 1]) k.add(rbox(0.32, top - 0.9, 0.3, 0.05), M.wax, cx + s * (w / 2 - 0.1), 0.9 * 0 + 2 * L + (top - 2 * L) / 2, z1);
    k.add(rbox(w + 0.1, 0.5, 0.32, 0.05), M.wax, cx, top - 0.25, z1);
    const g = new THREE.Group(); g.position.set(cx, 2 * L, z1); B.group.add(g);
    for (let q = 0; q < 5; q++) { const m = new THREE.Mesh(cyl(0.035, 0.035, 2.3, 6), M.iron); m.position.set(-0.6 + q * 0.3, 1.15, 0); g.add(m); }
    const bar = new THREE.Mesh(rbox(1.4, 0.08, 0.06, 0.01), M.iron); bar.position.set(0, 1.9, 0); g.add(bar);
    const cur = new THREE.Mesh(plane(w - 0.12, 2.3), M.curtain); cur.position.set(0, 1.15, -0.09); g.add(cur);   // (a curtain behind the bars: from the floor nobody sees in)
    const col = B.col(cx, z1, w / 2, 0.12, 2 * L + 2.4, { noStand: true, bottom: 2 * L - 0.4 });
    // what sits inside: a cushion on a stand; the prize (story/mosqin.js shows it in one of them)
    k.add(cyl(0.3, 0.34, 0.7, 10), M.wood, cx, 2 * L + 0.35, cz - 0.2); k.add(rbox(0.7, 0.14, 0.5, 0.06), M.red, cx, 2 * L + 0.77, cz - 0.2);
    const prize = new THREE.Group(); prize.position.set(cx, 2 * L + 0.9, cz - 0.2); prize.visible = false; B.group.add(prize);
    { const a = new THREE.Mesh(cyl(0.05, 0.06, 0.9, 8), MAT.brass()); a.rotation.z = Math.PI / 2; prize.add(a); const b = new THREE.Mesh(cyl(0.11, 0.08, 0.26, 10), MAT.paint('#3a7ac8', 0.4)); b.rotation.z = Math.PI / 2; b.position.x = -0.32; prize.add(b); const c2 = new THREE.Mesh(sphere(0.09, 8, 6), MAT.glow('#fff0a0', '#ffc040', 1.4)); c2.position.x = 0.46; prize.add(c2); }
    const fs = spot(Q, 'door' + n, i0 + 0.5, AJ1 + 1.7, Math.PI);
    Q.doors.push({ n, g, col, x: B.cx + cx, z: B.cz + z1, y: 2 * L, front: fs, prize, open: false });
    const ps = spot(Q, 'peek' + n, i0 + 0.5, AJ0 - 0.6, 0);
    Q.peeks.push({ n, x: ps.x, z: ps.z, y: 10 * L });
  });
  // the stands: the crowd on the four rows behind the gallery, in two groups that sway out of step and jump when he wins
  {
    const crowd = [new THREE.Group(), new THREE.Group()], kits = crowd.map((g) => { B.group.add(g); return new (B.k.constructor)(g); });
    let n = 0;
    for (let jr = 0; jr < 4; jr++) for (let i = gi(42); i <= gi(53); i += 1) {
      if ((i + jr) % 2) continue;
      if (jr === 2 && i === gi(44)) continue;   // (Bzzra's place)
      const y = (G.h(i, jr) ?? 0) * L, gk = kits[n % 2];
      gk.at(G.X(i) + ((i * 13 + jr * 7) % 5 - 2) * 0.05, y, G.Z(jr) + 0.1, ((i * 3 + jr) % 5 - 2) * 0.12, () => spectator(gk, M, i * 5 + jr));
      B.ccol(G.X(i), G.Z(jr) + 0.1, 0.25, y + 1.1, { noStand: true });
      n++;
    }
    for (const gk of kits) gk.flush();
    const st = { t: 0, cheer: 0, laugh: 0 };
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
  // banners on the far wall, lamps
  for (const x of [gi(38), gi(41)]) { k.add(plane(1.0, 2.6), M.red, G.X(x), 8, -G.D / 2 + 0.05); k.add(cyl(0.04, 0.04, 1.3, 6), M.gold, G.X(x), 9.35, -G.D / 2 + 0.1, 0, { rz: Math.PI / 2 }); }
  for (const [x, z] of [[gi(42.2), gj(42.2)], [gi(53.2), gj(42.2)], [gi(42.2), gj(53.2)], [gi(53.2), gj(53.2)]]) {
    const y = (G.h(Math.floor(x + 0.5), Math.floor(z + 0.5)) ?? 2) * L; k.add(cyl(0.05, 0.06, 2.1, 6), M.wood, G.X(x), y + 1.05, G.Z(z)); k.add(sphere(0.2, 10, 8), MAT.glow('#ffd070', '#ffa020', 1.6), G.X(x), y + 2.25, G.Z(z));
    B.ccol(G.X(x), G.Z(z), 0.1, y + 2.2, { noStand: true });
  }
  B.light('#ffe0b0', 3.2, 22, G.X(gi(47.5)), 8, G.Z(gj(46))); B.light('#ffc870', 2.4, 14, G.X(gi(47.5)), 6, G.Z(gj(38)));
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
  for (const s of [-1, 1]) k.add(rbox(0.3, 2.8, 0.35, 0.08), M.arch, G.X(gi(38)) - C / 2 - 0.1, 6 * L + 1.4, G.Z(gj(47.5)) + s * (C + 0.15));
  k.add(rbox(0.4, 0.3, 2 * C + 0.7, 0.1), M.arch, G.X(gi(38)) - C / 2 - 0.1, 6 * L + 2.9, G.Z(gj(47.5)));
  k.add(plane(2 * C, 2.6), M.dark, G.X(gi(38)) - C / 2 - 0.3, 6 * L + 1.3, G.Z(gj(47.5)), Math.PI / 2);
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
