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
import { DT2, FLOORS, JOINS, WALLS, EDGING, PALMS2, BOLLARDS, ROCKS, KERB_W, L2 } from './deserttown2.js';
import { bwPaving } from './breakwater2012.js';
import { tm, pm, lathe, cached, ctex, TILE } from './kit.js';
import { layoutOf } from '../engine/textures.js';
import { AoSet, TOWN, standing, footLines } from './aobake.js';   // (DESERTAO-2212: the baked shade; ?townao2212=old none)
import { blendSpotted } from './desertblend2212.js';   // (DESERTBLEND-2212: the spotted rocks from Blender; ?desertblend2212=old-rocks: rockGeo below)

const yOf = (y, x, z) => { if (typeof y === 'number') return y; const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
export const dt2H = (H) => (DT2 ? (x, z) => { let y = H(x, z); for (const w of WALLS) if (x > w.x0 - 0.02 && x < w.x1 + 0.02 && z > w.z0 - 0.02 && z < w.z1 + 0.02) y = Math.max(y, w.top); return y; } : H);

// quads [a, b, c, d] with their normal and UVs, two triangles each
export function geo(quads) {
  const P = [], N = [], U = [];
  for (const { v, n, uv } of quads) for (const i of [0, 1, 2, 0, 2, 3]) { P.push(...v[i]); N.push(...n); U.push(...uv[i]); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  return g;
}
// one course of dressed stone along x or z: the stone texture's first row across its width w, its stones along it
// (its first row: the texture's top `row` of its height)
let row = 0;
export const course = (x, z, along, x0, z0, w) => { if (!row) { const L = layoutOf('stone'); row = L?.blocks?.[0] ? L.blocks[0][3] / L.N : 0.17; } const k = row * 0.94 / w; return along === 'x' ? [x * k, 1 - row * 0.03 - Math.abs(z - z0) * k] : [z * k, 1 - row * 0.03 - Math.abs(x - x0) * k]; };
const STONES = 4.4;   // (m a repeat of the paving's texture: stones of 0.4 to 0.95 m)
export const flat = (x0, x1, z0, z1, y, uv) => {
  const c = [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], v = c.map(([x, z]) => [x, yOf(y, x, z), z]), a = v[1].map((q, i) => q - v[0][i]), b = v[3].map((q, i) => q - v[0][i]);
  const n = new THREE.Vector3(...a).cross(new THREE.Vector3(...b)).normalize();
  return { v, n: [n.x, n.y, n.z], uv: c.map(([x, z]) => uv(x, z)) };
};

// the lanes cut at every edge and every kerb's inner line; a cell within a kerb's width of the outside is kerb
export function lanes(FLOORS_ = FLOORS, JOINS_ = JOINS) {   // (DESERTHAC-2112: the Hacienda's apron by the same rule)
  const K = KERB_W, all = [...FLOORS_, ...JOINS_], stones = [], kerb = [];
  const lines = (a, b) => [...new Set(all.flatMap((f) => [f[a], f[b], f[a] + K, f[a] - K, f[b] + K, f[b] - K]).map((v) => +v.toFixed(3)))].sort((p, q) => p - q);
  const X = lines('x0', 'x1'), Z = lines('z0', 'z1'), at = (x, z, L) => L.find((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1);
  for (let j = 0; j < Z.length - 1; j++) for (let i = 0; i < X.length - 1; i++) {
    const x0 = X[i], x1 = X[i + 1], z0 = Z[j], z1 = Z[j + 1], cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, f = at(cx, cz, FLOORS_);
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
export const face = (side, w, y0, y1, tile, o = 0) => {
  const t = (a, b) => [a / tile, b / tile];
  if (side === 'N') return { v: [[w.x1, y0, w.z0 - o], [w.x0, y0, w.z0 - o], [w.x0, y1, w.z0 - o], [w.x1, y1, w.z0 - o]], n: [0, 0, -1], uv: [t(-w.x1, y0), t(-w.x0, y0), t(-w.x0, y1), t(-w.x1, y1)] };
  if (side === 'S') return { v: [[w.x0, y0, w.z1 + o], [w.x1, y0, w.z1 + o], [w.x1, y1, w.z1 + o], [w.x0, y1, w.z1 + o]], n: [0, 0, 1], uv: [t(w.x0, y0), t(w.x1, y0), t(w.x1, y1), t(w.x0, y1)] };
  if (side === 'E') return { v: [[w.x1 + o, y0, w.z1], [w.x1 + o, y0, w.z0], [w.x1 + o, y1, w.z0], [w.x1 + o, y1, w.z1]], n: [1, 0, 0], uv: [t(-w.z1, y0), t(-w.z0, y0), t(-w.z0, y1), t(-w.z1, y1)] };
  return { v: [[w.x0 - o, y0, w.z0], [w.x0 - o, y0, w.z1], [w.x0 - o, y1, w.z1], [w.x0 - o, y1, w.z0]], n: [-1, 0, 0], uv: [t(w.z0, y0), t(w.z1, y0), t(w.z1, y1), t(w.z0, y1)] };
};

// the original's two leopard-spotted rocks: our own shapes, each a few leaning crags with broken faces, one of them the
// horn; a small canvas of our own (256 px for 2.3 m): ochre stone, brown blotches with a darker broken rim. Darker toward
// the foot and in the cracks (vertex colours), so they sit on the ground
const lcg = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const spots = () => ctex('dt2-spots', 256, 256, (x, S) => {
  const r = lcg(418), wrap = (fn) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) fn(a, b); };
  x.fillStyle = '#c8a678'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 34; i++) { const px = r() * S, py = r() * S, q = 12 + r() * 30, d = r() < 0.5; wrap((a, b) => { const g = x.createRadialGradient(px + a, py + b, 0, px + a, py + b, q); g.addColorStop(0, d ? 'rgba(146,108,68,0.35)' : 'rgba(228,204,164,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px + a - q, py + b - q, q * 2, q * 2); }); }
  const P = []; for (let k = 0; k < 6000 && P.length < 74; k++) { const px = r() * S, py = r() * S, q = P.length < 40 ? 9 + r() * 6 : 4 + r() * 3; if (P.every(([u, v, w]) => { let dx = Math.abs(u - px), dy = Math.abs(v - py); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); return Math.hypot(dx, dy) > (w + q) * 1.1; })) P.push([px, py, q]); }
  for (const [px, py, q] of P) {
    const n = 6 + (r() * 3 | 0), ph = r() * 6.28, sq = 0.6 + r() * 0.5, tw = r() * 3.14, pts = Array.from({ length: n }, (_, i) => { const a = ph + i / n * 6.283, m = q * (0.66 + r() * 0.6), u = Math.cos(a) * m, v = Math.sin(a) * m * sq; return [u * Math.cos(tw) - v * Math.sin(tw), u * Math.sin(tw) + v * Math.cos(tw)]; }), dash = q * (0.9 + r()), off = r() * 40;
    wrap((a, b) => { if (px + a < -40 || px + a > S + 40 || py + b < -40 || py + b > S + 40) return;
      x.beginPath(); for (let i = 0; i <= n; i++) { const u = pts[i % n], v = pts[(i + 1) % n], m = [(u[0] + v[0]) / 2 + px + a, (u[1] + v[1]) / 2 + py + b]; if (!i) x.moveTo(...m); else x.quadraticCurveTo(u[0] + px + a, u[1] + py + b, ...m); } x.closePath();
      x.fillStyle = q < 8 ? 'rgba(104,70,46,0.7)' : 'rgba(136,94,60,0.7)'; x.fill(); if (q < 8) return;
      x.strokeStyle = 'rgba(88,58,40,0.85)'; x.lineWidth = 3.4; x.setLineDash([dash, q * 0.5]); x.lineDashOffset = off; x.stroke(); x.setLineDash([]); });
  }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(236,214,176,0.2)' : 'rgba(70,46,30,0.16)'; x.fillRect(r() * S, r() * S, 1.5, 1.5); }
});
// a crag: a broken seven-sided column on [x, z], r its foot's radius, h its height, k its top's share of the foot, leaning
const CRAGS = [
  [[-0.3, -1.45, 1.0, 4.5, 0.5, -0.2, -0.15], [0.1, 0.35, 1.42, 3.0, 0.42, 0.1, -0.25], [0.0, 1.6, 1.1, 1.75, 0.45, 0.15, 0.2], [0.55, -0.55, 0.85, 2.2, 0.35, 0.05, 0.1], [-0.55, 0.75, 0.8, 2.3, 0.3, -0.1, 0.3]],
  [[0.0, 0.1, 1.25, 3.3, 0.42, 0.05, 0.0], [0.15, -0.15, 0.95, 4.8, 0.2, 0.55, -0.4], [0.5, 0.65, 0.8, 1.35, 0.5, 0.2, 0.15], [-0.6, 0.35, 0.72, 2.0, 0.3, -0.15, 0.2], [-0.35, -0.6, 0.65, 1.3, 0.45, -0.1, -0.15]],
];
function rockGeo({ k: id }) {
  const P = [], N = [], U = [], C = [], r = lcg(77 + id * 131), A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Vector3();
  const tri = (p, q, s) => {
    A.fromArray(q).sub(Q.fromArray(p)); B.fromArray(s).sub(Q); A.cross(B); const len = A.length(); if (len < 1e-5) return; A.divideScalar(len);
    const ax = Math.abs(A.x), ay = Math.abs(A.y), az = Math.abs(A.z), f = 0.94 + r() * 0.12;
    for (const v of [p, q, s]) { P.push(...v); N.push(A.x, A.y, A.z); U.push(...(ay > ax && ay > az ? [v[0] / 2.3, v[2] / 2.3] : ax > az ? [v[2] / 2.3, v[1] / 2.3] : [v[0] / 2.3, v[1] / 2.3])); const t = Math.max(0, Math.min(1, (v[1] + 0.1) / 1.5)), g = f * (0.6 + 0.4 * t * (2 - t)); C.push(g, g * 0.985, g * 0.96); }
  };
  for (const [cx, cz, rad, h, k, lx, lz] of CRAGS[id]) {
    const n = 7, T = [-0.12, 0.22, 0.5, 0.78, 1], tw = r() * 6.28, rings = T.map((t, j) => {
      const sc = rad * (1 - (1 - k) * Math.pow(Math.max(0, t), 1.25)) * (j === 1 || j === 3 ? 1.06 : 0.98);
      return Array.from({ length: n }, (_, i) => { const a = tw + (i + (r() - 0.5) * 0.5 + j * 0.18) / n * 6.283, m = sc * (0.84 + r() * 0.3), up = Math.max(0, t); return [cx + Math.sin(a) * m + lx * up * up, Math.max(-0.4, h * t + (j && j < 4 ? (r() - 0.5) * h * 0.09 : j === 4 ? -r() * h * 0.08 : 0)), cz + Math.cos(a) * m + lz * up * up]; }); });
    for (let j = 0; j < 4; j++) for (let i = 0; i < n; i++) { const a = rings[j][i], b = rings[j][(i + 1) % n], c = rings[j + 1][(i + 1) % n], d = rings[j + 1][i]; if (r() < 0.5) { tri(a, b, c); tri(a, c, d); } else { tri(a, b, d); tri(b, c, d); } }
    const top = [cx + lx, h, cz + lz]; for (let i = 0; i < n; i++) tri(rings[4][i], rings[4][(i + 1) % n], top);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}

// DESERTAO-2212: the lanes' paving and kerbs, shaded only where something stands on them or beside them: the houses, the
// quay's wall and the plaza's stair (their solids, as they are when this is built), the walls between two levels
function shadedLanes(A, { stones, kerb, H, W, physics }) {
  const at = (f, x, z) => yOf(f.y, x, z), B = standing(physics, W, FLOORS, at); B.forEach((b) => A.block(b));
  for (const [id, south] of [['landing', false], ['town', true]]) {
    const mine = (q) => (q.v[0][2] + q.v[2][2]) / 2 > -30 === south, F = FLOORS.filter((f) => f.z0 > -30 === south), cuts = footLines(F, [...B, ...WALLS.map((w) => ({ ...w, y1: w.top }))], at);
    A.ground(H, Math.min(...F.map((f) => f.x0)) - 2, Math.max(...F.map((f) => f.x1)) + 2, Math.min(...F.map((f) => f.z0)) - 2, Math.max(...F.map((f) => f.z1)) + 2);
    A.add(geo(stones.filter(mine)), paveMat, 0, 0, 0, 0, 0, 0, { key: id + ' stones', zone: id, shade: true, cuts }); A.add(geo(kerb.filter(mine)), kerbMat, 0, 0, 0, 0, 0, 0, { key: id + ' kerb', zone: id, shade: true, cuts });
  }
}
let paveMat = null, kerbMat = null, rockMat = null;
// the lanes' two materials and the walls' coping, made once (DESERTHAC-2112 lays its apron in the same)
export function paveMats() {
  const coping = tm('stone', { color: '#e2dccf' });
  if (!paveMat) { paveMat = bwPaving().clone(); paveMat.name = 'dt2Paving'; paveMat.color.set('#d3d2d0'); kerbMat = coping.clone(); for (const m of [paveMat, kerbMat]) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2; } }
  return { pave: paveMat, kerb: kerbMat, coping };
}
export function buildTown2({ R, B, col, H, W, physics, palm }) {
  if (!DT2) return;
  const stone = tm('stone', { color: '#cfc2aa' }), { coping } = paveMats();   // (the quay ring's own two)
  const solids = [];
  const solid = (q, o = {}) => { col({ type: 'box', rot: 0, seeThrough: true, ...q }); solids.push({ ...q, ...o }); };
  // the paving and its kerbs, over the terrain's edge line (the ground under them is drawn lower)
  const { stones, kerb } = lanes();
  const A = TOWN ? new AoSet(B, 'town') : null;
  if (A) shadedLanes(A, { stones, kerb, H, W, physics }); else { B.add(geo(stones), paveMat); B.add(geo(kerb), kerbMat); }
  // the walls: faces on the lower ground, the coping's course (0.16 m, 3 cm proud on the faces) flush with the upper one
  let wf = [], cf = []; const low = {};
  for (const w of WALLS) {
    const f0 = wf.length, c0 = cf.length, lx = w.x1 - w.x0 >= w.z1 - w.z0, o = 0.03, has = (s) => w.sides.includes(s);
    const c = { x0: w.x0 - (has('W') ? o : 0), x1: w.x1 + (has('E') ? o : 0), z0: w.z0 - (has('N') ? o : 0), z1: w.z1 + (has('S') ? o : 0) };
    cf.push(flat(c.x0, c.x1, c.z0, c.z1, w.top, (x, z) => course(x, z, lx ? 'x' : 'z', c.x0, c.z0, lx ? c.z1 - c.z0 : c.x1 - c.x0)));
    for (const s of w.sides) { wf.push(face(s, w, w.foot - 0.3, w.top - 0.1, TILE.stone)); cf.push(face(s, c, w.top - 0.16, w.top, 1.2)); }
    low[w.id] = [wf.slice(f0), cf.slice(c0), w];
    solid({ x: (w.x0 + w.x1) / 2, z: (w.z0 + w.z1) / 2, hw: (w.x1 - w.x0) / 2, hd: (w.z1 - w.z0) / 2, top: w.top }, { id: w.id, stand: true });
  }
  if (A) {   // (DESERTAO-2212: each wall shaded at its foot and under its coping; one along a ramp, a point a metre)
    for (const [id, [f, c, w]] of Object.entries(low)) {
      const steep = id === 'plaza-sw' || id === 's27-n', y = steep ? [0.4, 0.8, 1.2, 1.6, 2.0, 2.4] : [w.foot, w.foot + 0.15, w.foot + 0.5];
      A.add(geo(f), stone, 0, 0, 0, 0, 0, 0, { key: 'wall ' + id, zone: w.z0 > -30 ? 'town' : 'landing', shade: true, cuts: { y: [...y, w.top - 0.3, w.top - 0.16], ...(steep ? { x: Array.from({ length: w.x1 - w.x0 - 1 }, (_, i) => w.x0 + 1 + i) } : {}) } });
      A.add(geo(c), coping, 0, 0, 0, 0, 0, 0, { key: 'coping ' + id });
    }
    wf = []; cf = [];
  }
  // the lawn's and the apron's edging: a low course, 3 cm proud
  for (const e of EDGING) {
    const lx = e.x1 - e.x0 >= e.z1 - e.z0, y = typeof e.y === 'number' ? e.y + 0.03 : { ...e.y, ya: e.y.ya + 0.03, yb: e.y.yb + 0.03 };
    cf.push(flat(e.x0, e.x1, e.z0, e.z1, y, (x, z) => course(x, z, lx ? 'x' : 'z', e.x0, e.z0, lx ? e.z1 - e.z0 : e.x1 - e.x0)));
    for (const s of 'NSEW') { const q = face(s, e, 0, 1, 1.2); q.v = q.v.map(([x, up, z]) => [x, yOf(y, x, z) - (up ? 0 : 0.13), z]); q.uv = q.uv.map(([u], i) => [u, q.v[i][1] / 1.2]); cf.push(q); }
  }
  if (wf.length) B.add(geo(wf), stone); B.add(geo(cf), coping);
  // the palms and the bollards
  for (const [x, z, s, ry] of PALMS2) palm(x, z, s, ry, false, true);
  for (const [x, z] of BOLLARDS) {
    const y = H(x, z);
    B.add(cached('dt2-bollard', () => lathe([[0, 0], [0.27, 0], [0.27, 0.12], [0.19, 0.2], [0.17, 0.66], [0, 0.66]], 10, 1)), coping, x, y, z);
    B.add(cached('dt2-bollard-cap', () => lathe([[0, 0], [0.25, 0], [0.26, 0.08], [0.2, 0.2], [0.09, 0.27], [0, 0.28]], 10, 0)), pm('#3f7e8a', 0.55), x, y + 0.64, z);
    const q = { x, z, hw: 0.27, hd: 0.27, top: y + 0.92 };
    col({ type: 'cyl', x, z, r: 0.27, top: q.top, noStand: true, seeThrough: true }); solids.push({ ...q, id: 'bollard', foot: y });
  }
  // the spotted rocks, their feet in the terrace; two round solids along the long one
  if (!rockMat) rockMat = new THREE.MeshStandardMaterial({ map: spots(), vertexColors: true, roughness: 0.94, name: 'dt2Spotted' });
  for (const q of ROCKS) {
    const y = H(q.x, q.z), two = q.rz > q.rx * 1.3, rr = q.rx * 0.95;
    B.add(blendSpotted(q.k, [1, 0.985, 0.96]) || cached('dt2-rock' + q.k, () => rockGeo(q)), rockMat, q.x, y, q.z);
    for (const dz of two ? [0.5 - q.rz * 0.72 - 0.05, 0.05, q.rz - 1.15] : [0]) { col({ type: 'cyl', x: q.x, z: q.z + dz, r: rr, top: y + q.h * 0.9, block: true }); solids.push({ x: q.x, z: q.z + dz, hw: rr, hd: rr, top: y + q.h * 0.9, id: 'rock', foot: y }); }
  }
  R.dt2 = { solids, floors: FLOORS, walls: WALLS, ao: A?.done() };
  Object.defineProperty(R.dt2, 'physics', { value: physics, enumerable: false });
}
