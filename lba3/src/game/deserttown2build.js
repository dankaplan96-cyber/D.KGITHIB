// DESERTTOWN2-2112: what is built on deserttown2.js's plan, all of it in the island's one batch (desert.js B):
//   - the lanes' paving in the breakwater's large irregular stones (breakwater2012.js bwPaving: the owner's pick there, and
//     the nearest we have to LBA2's cobbles), a shade greyer; a dressed-stone kerb flush along every free edge, as the
//     original's edging: one plane cut into cells, never one laid on another
//   - the walls between two levels: dressed stone faces, a course of the quay's coping on top, one collider each
//   - the lawn's edging, the palms, the bollards
// Everything he walks on is the terrain or a wall's top; the paving itself has no collider (it is the terrain's height).
//   buildTown2({ R, B, col, H, W, physics, palm })   desert.js, before its batch merges; R.dt2 for the tests and old saves
//   dt2H(H)                                          the ground with the walls' tops over it, for what stands on them
import * as THREE from 'three';
import { DT2, FLOORS, JOINS, WALLS, EDGING, PALMS2, BOLLARDS, KERB_W, L2 } from './deserttown2.js';
import { bwPaving } from './breakwater2012.js';
import { tm, pm, lathe, cyl, cached, TILE } from './kit.js';
import { layoutOf } from '../engine/textures.js';

const yOf = (y, x, z) => { if (typeof y === 'number') return y; const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
export const dt2H = (H) => (DT2 ? (x, z) => { let y = H(x, z); for (const w of WALLS) if (x > w.x0 - 0.02 && x < w.x1 + 0.02 && z > w.z0 - 0.02 && z < w.z1 + 0.02) y = Math.max(y, w.top); return y; } : H);

// quads [a, b, c, d] with their normal and UVs, two triangles each
function geo(quads) {
  const P = [], N = [], U = [];
  for (const { v, n, uv } of quads) for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...v[i]); N.push(...n); U.push(...uv[i]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}
// one course of dressed stone along x or z: the stone texture's first row across its width w, its stones along it
// (its first row: the texture's top `row` of its height)
let row = 0;
const course = (x, z, along, x0, z0, w) => { if (!row) { const L = layoutOf('stone'); row = L?.blocks?.[0] ? L.blocks[0][3] / L.N : 0.17; } const k = row * 0.94 / w; return along === 'x' ? [x * k, 1 - row * 0.03 - Math.abs(z - z0) * k] : [z * k, 1 - row * 0.03 - Math.abs(x - x0) * k]; };
const STONES = 4.4;   // (m a repeat of the paving's texture: stones of 0.4 to 0.95 m)
const flat = (x0, x1, z0, z1, y, uv) => {
  const c = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], v = c.map(([x, z]) => [x, yOf(y, x, z), z]), a = v[1].map((q, i) => q - v[0][i]), b = v[3].map((q, i) => q - v[0][i]);
  const n = new THREE.Vector3(...a).cross(new THREE.Vector3(...b)).normalize();
  return { v, n: [n.x, n.y, n.z], uv: c.map(([x, z]) => uv(x, z)) };
};

// the lanes cut at every edge and every kerb's inner line; a cell within a kerb's width of the outside is kerb
function lanes() {
  const K = KERB_W, all = [...FLOORS, ...JOINS], stones = [], kerb = [];
  const lines = (a, b) => [...new Set(all.flatMap((f) => [f[a], f[b], f[a] + K, f[a] - K, f[b] + K, f[b] - K]).map((v) => +v.toFixed(3)))].sort((p, q) => p - q);
  const X = lines('x0', 'x1'), Z = lines('z0', 'z1'), at = (x, z, L) => L.find((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1);
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) {
    const x0 = X[i], x1 = X[i + 1], z0 = Z[j], z1 = Z[j + 1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = at(cx, cz, FLOORS);
    if (!f) continue;
    const free = (dx, dz) => !at(cx + dx * K, cz + dz * K, all);
    const ex = free(-1, 0) ? -1 : free(1, 0) ? 1 : 0, ez = free(0, -1) ? -1 : free(0, 1) ? 1 : 0;
    const corner = !ex && !ez && [[-1, -1], [1, -1], [-1, 1], [1, 1]].find(([a, b]) => free(a, b));
    if (!ex && !ez && !corner) { stones.push(flat(x0, x1, z0, z1, f.y, (x, z) => [x / STONES, -z / STONES])); continue; }
    // (the free edge it runs along, for the course's row)
    const alongX = !!ez || (!ex && !!corner), d = alongX ? ez || corner[1] : ex, L = alongX ? Z : X;
    let i0 = alongX ? j : i; if (d > 0) i0++;
    const inside = (v) => (alongX ? at(cx, v + d * 1e-3, all) : at(v + d * 1e-3, cz, all));
    while (L[i0 + d] !== undefined && inside(L[i0]) && Math.abs(L[i0] - (alongX ? cz : cx)) < K) i0 += d;
    kerb.push(flat(x0, x1, z0, z1, f.y, (x, z) => course(x, z, alongX ? 'x' : 'z', L[i0], L[i0], K)));
  }
  return { stones, kerb };
}
const face = (side, w, y0, y1, tile, o = 0) => {
  const t = (a, b) => [a / tile, b / tile];
  if (side === 'N') return { v: [[w.x1, y0, w.z0 - o], [w.x0, y0, w.z0 - o], [w.x0, y1, w.z0 - o], [w.x1, y1, w.z0 - o]], n: [0, 0, -1], uv: [t(-w.x1, y0), t(-w.x0, y0), t(-w.x0, y1), t(-w.x1, y1)] };
  if (side === 'S') return { v: [[w.x0, y0, w.z1 + o], [w.x1, y0, w.z1 + o], [w.x1, y1, w.z1 + o], [w.x0, y1, w.z1 + o]], n: [0, 0, 1], uv: [t(w.x0, y0), t(w.x1, y0), t(w.x1, y1), t(w.x0, y1)] };
  if (side === 'E') return { v: [[w.x1 + o, y0, w.z1], [w.x1 + o, y0, w.z0], [w.x1 + o, y1, w.z0], [w.x1 + o, y1, w.z1]], n: [1, 0, 0], uv: [t(-w.z1, y0), t(-w.z0, y0), t(-w.z0, y1), t(-w.z1, y1)] };
  return { v: [[w.x0 - o, y0, w.z0], [w.x0 - o, y0, w.z1], [w.x0 - o, y1, w.z1], [w.x0 - o, y1, w.z0]], n: [-1, 0, 0], uv: [t(w.z0, y0), t(w.z1, y0), t(w.z1, y1), t(w.z0, y1)] };
};

let paveMat = null, kerbMat = null;
export function buildTown2({ R, B, col, H, W, physics, palm }) {
  if (!DT2) return;
  const stone = tm('stone', { color: '#cfc2aa' }), coping = tm('stone', { color: '#e2dccf' });   // (the quay ring's own two)
  const solids = [];
  const solid = (q, o = {}) => { col({ type: 'box', rot: 0, seeThrough: true, ...q }); solids.push({ ...q, ...o }); };
  // the paving and its kerbs, over the terrain's edge line (the ground under them is drawn lower)
  if (!paveMat) { paveMat = bwPaving().clone(); paveMat.name = 'dt2Paving'; paveMat.color.set('#d3d2d0'); kerbMat = coping.clone(); for (const m of [paveMat, kerbMat]) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } }
  const { stones, kerb } = lanes();
  B.add(geo(stones), paveMat); B.add(geo(kerb), kerbMat);
  // the walls: faces on the lower ground, the coping's course (0.16 m, 3 cm proud on the faces) flush with the upper one
  const wf = [], cf = [];
  for (const w of WALLS) {
    const lx = w.x1 - w.x0 >= w.z1 - w.z0, o = 0.03, has = (s) => w.sides.includes(s);
    const c = { x0: w.x0 - (has('W') ? o : 0), x1: w.x1 + (has('E') ? o : 0), z0: w.z0 - (has('N') ? o : 0), z1: w.z1 + (has('S') ? o : 0) };
    cf.push(flat(c.x0, c.x1, c.z0, c.z1, w.top, (x, z) => course(x, z, lx ? 'x' : 'z', c.x0, c.z0, lx ? c.z1 - c.z0 : c.x1 - c.x0)));
    for (const s of w.sides) { wf.push(face(s, w, w.foot - 0.3, w.top - 0.1, TILE.stone)); cf.push(face(s, c, w.top - 0.16, w.top, 1.2)); }
    solid({ x: (w.x0 + w.x1) / 2, z: (w.z0 + w.z1) / 2, hw: (w.x1 - w.x0) / 2, hd: (w.z1 - w.z0) / 2, top: w.top }, { id: w.id, stand: true });
  }
  // the lawn's edging: a low course, 3 cm proud
  for (const e of EDGING) {
    const lx = e.x1 - e.x0 >= e.z1 - e.z0, y = e.y + 0.03;
    cf.push(flat(e.x0, e.x1, e.z0, e.z1, y, (x, z) => course(x, z, lx ? 'x' : 'z', e.x0, e.z0, lx ? e.z1 - e.z0 : e.x1 - e.x0)));
    for (const s of 'NSEW') cf.push(face(s, e, y - 0.13, y, 1.2));
  }
  B.add(geo(wf), stone); B.add(geo(cf), coping);
  // the palms and the bollards
  for (const [x, z, s, ry] of PALMS2) palm(x, z, s, ry, false, true);
  for (const [x, z] of BOLLARDS) {
    const y = H(x, z);
    B.add(cached('dt2-bollard', () => lathe([[0, 0], [0.27, 0], [0.27, 0.12], [0.19, 0.2], [0.17, 0.66], [0, 0.66]], 10, 1)), coping, x, y, z);
    B.add(cached('dt2-bollard-cap', () => lathe([[0, 0], [0.25, 0], [0.26, 0.08], [0.2, 0.2], [0.09, 0.27], [0, 0.28]], 10, 0)), pm('#3f7e8a', 0.55), x, y + 0.64, z);
    const q = { x, z, hw: 0.27, hd: 0.27, top: y + 0.92 };
    col({ type: 'cyl', x, z, r: 0.27, top: q.top, noStand: true, seeThrough: true }); solids.push({ ...q, id: 'bollard' });
  }
  R.dt2 = { solids, floors: FLOORS, walls: WALLS };
  Object.defineProperty(R.dt2, 'physics', { value: physics, enumerable: false });
}
