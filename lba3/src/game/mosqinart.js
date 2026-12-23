// MOSQIN-2112 (docs/lba-maturity/MOSQIN-2112.md): what the hive's three rooms are made of, for mosqin.js. Every piece takes
// the room's Kit `k` and its materials `M` (mosqin.js mats) and merges by material; the comb's relief, the floor's cells
// and the lanterns' halos are one mesh each a room.
//   wallComb   six-sided cells 0.8 m wide standing out of the hive's walls: open and dark, capped with wax, or full of honey
//              that glows; ragged along the top, none round a doorway
//   floorComb  the well's floor as worn cells of dark wax, pools of honey here and there; the cells on `trail` are bright
//              (the way to the steps back up)
//   lantern / halos, arch (a doorway of wax), throne, hangingComb, rack, waxStack, hammock, pod, spectator, blowtron, post
import * as THREE from 'three';
import { rbox, plane, cyl, sphere, lathe, torus, disc, canvasTex, MAT } from './props.js';

const C1 = (c) => new THREE.Color(c);
const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
// smooth value noise, so the full cells come in clusters as a comb's do
const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, f = (t) => t * t * (3 - 2 * t), a = rnd(i + s, j), b = rnd(i + 1 + s, j), c = rnd(i + s, j + 1), d = rnd(i + 1 + s, j + 1);
  return a + (b - a) * f(u) + (c - a) * f(v) + (a - b - c + d) * f(u) * f(v); };

// triangles in a local frame (u right, v up, w out), moved to their place by `m`
class Tris {
  constructor() { this.p = []; this.n = []; this.c = []; this.m = new THREE.Matrix4(); this.nm = new THREE.Matrix3(); }
  frame(m) { this.m.copy(m); this.nm.getNormalMatrix(m); return this; }
  tri(a, b, c, col) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = new THREE.Vector3(...c), n = B.clone().sub(A).cross(D.clone().sub(A)).normalize().applyMatrix3(this.nm).normalize();
    for (const q of [A, B, D]) { q.applyMatrix4(this.m); this.p.push(q.x, q.y, q.z); this.n.push(n.x, n.y, n.z); this.c.push(col.r, col.g, col.b); }
  }
  quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); }
  mesh(mat) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; return m;
  }
}
const corner = (cx, cy, r, k) => { const a = Math.PI / 6 + (k * Math.PI) / 3; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
const ring = (T, cx, cy, R, r, w0, w1, col, dark) => { for (let k = 0; k < 6; k++) { const a = corner(cx, cy, R, k), b = corner(cx, cy, R, k + 1), c = corner(cx, cy, r, k), d = corner(cx, cy, r, k + 1);
  T.quad([...a, w1], [...b, w1], [...d, w1], [...c, w1], col); T.quad([...c, w1], [...d, w1], [...d, w0], [...c, w0], dark); } };
const plate = (T, cx, cy, r, w, col, dome = 0) => { for (let k = 0; k < 6; k++) T.tri([cx, cy, w + dome], [...corner(cx, cy, r, k), w], [...corner(cx, cy, r, k + 1), w], col); };
const lattice = (W, H, R, fn) => { const dx = R * Math.sqrt(3), dy = R * 1.5; for (let j = 0; j * dy < H + R; j++) for (let i = -1; i * dx < W + R; i++) fn(i * dx + (j % 2 ? dx / 2 : 0), j * dy, i, j); };

const waxMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0 });
const honeyMat = (k = 0.6) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0, emissive: '#c08200', emissiveIntensity: k });

// sides: [{ m: the wall's frame (u along it from its left, v up, w into the room), W, H, doors: [{ u, w, y0, h }], near: [{ u, v, r }] }]
export function wallComb(group, sides, seed = 1) {
  const T = new Tris(), Y = new Tris(), R = 0.62, low = C1('#3c2110'), mid = C1('#a86a26'), top = C1('#5a3414'), dark = C1('#170c05'), cap = C1('#c99a4a'), hon = C1('#f0b000'), hon2 = C1('#c87e00'), c = new THREE.Color(), d = new THREE.Color();
  for (const [q, S] of sides.entries()) {
    T.frame(S.m); Y.frame(S.m);
    lattice(S.W, S.H, R, (u, v, i, j) => {
      if (u < R * 0.9 || u > S.W - R * 0.9 || v < 0.1) return;
      if (v > S.H - 0.5 - 2.2 * noise(u * 0.45, 3, seed + q)) return;   // (ragged along the top)
      if (S.doors.some((o) => Math.abs(u - o.u) < o.w / 2 + 1.0 && v > o.y0 - 0.75 && v < o.y0 + o.h + 1.05)) return;
      const t = v / S.H, n = noise(u * 0.33, v * 0.42, seed * 7 + q * 31), j1 = rnd(i, j + seed), w1 = 0.2 + 0.1 * j1;
      c.copy(t < 0.45 ? low : top).lerp(mid, t < 0.45 ? t / 0.45 : 1 - (t - 0.45) / 0.55).multiplyScalar(0.8 + 0.35 * j1); d.copy(c).multiplyScalar(0.4);
      ring(T, u, v, R, R - 0.13, 0.02, w1, c, d);
      const near = S.near?.some((o) => Math.hypot(u - o.u, v - o.v) < o.r);
      if (n > 0.66 || (near && j1 > 0.35)) plate(Y, u, v, R - 0.13, 0.09, c.copy(hon).lerp(hon2, j1));
      else if (n > 0.46) plate(T, u, v, R - 0.13, w1 - 0.06, c.copy(cap).multiplyScalar(0.5 + 0.5 * Math.min(1, t * 1.8)), 0.07);
      else plate(T, u, v, R - 0.13, 0.02, dark);
    });
  }
  const a = T.mesh(waxMat()), b = Y.mesh(honeyMat(0.42)); group.add(a, b); return [a, b];
}

// the well's floor: flat, a hand's height of relief at the most (his feet stand at 0). trail: [{ x, z }] in the room's frame
export function floorComb(group, W, D, trail = [], seed = 3, skip = null) {
  const T = new Tris(), Y = new Tris(), Pl = new Tris(), R = 0.95, c = new THREE.Color(), m = new THREE.Matrix4().makeRotationX(-Math.PI / 2).setPosition(-W / 2, 0, D / 2);
  const a = C1('#2c190c'), b = C1('#5c3a1a'), pool = C1('#6a3c08'), brt = C1('#ffc400');
  T.frame(m); Y.frame(m); Pl.frame(m);
  lattice(W, D, R, (u, v, i, j) => {
    if (u < 0.4 || v < 0.4 || u > W - 0.4 || v > D - 0.4) return;
    const x = u - W / 2, z = D / 2 - v, n = noise(u * 0.16, v * 0.16, seed), j1 = rnd(i, j), on = trail.some((p) => Math.hypot(p.x - x, p.z - z) < 0.95);
    if (skip?.(x, z)) return;
    const h = 0.012 + 0.018 * j1;
    c.copy(a).lerp(b, 0.25 + 0.75 * n * (0.6 + 0.6 * j1));
    if (on) { for (let k = 0; k < 6; k++) { const p = corner(u, v, R - 0.05, k), q = corner(u, v, R - 0.05, k + 1), r = corner(u, v, R - 0.38, k), s = corner(u, v, R - 0.38, k + 1); T.quad([...p, h], [...q, h], [...s, h], [...r, h], c); } plate(Y, u, v, R - 0.38, 0.034, brt); }
    else if (n > 0.72) plate(Pl, u, v, R - 0.02, 0.008, c.copy(pool).multiplyScalar(0.75 + 0.35 * j1));   // (honey spilt, old and dark, glossy)
    else plate(T, u, v, R - 0.05, h, c);
  });
  const A = T.mesh(waxMat()), B = Y.mesh(honeyMat(0.4)), P = Pl.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0 })); group.add(A, B, P); return [A, B, P];
}

// the lanterns' halos: one set of points, a soft warm disc on each (list: [x, y, z])
let HALO = null;
const haloTex = () => HALO || (HALO = canvasTex(64, 64, (x) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,214,130,0.9)'); g.addColorStop(0.22, 'rgba(255,176,70,0.42)'); g.addColorStop(1, 'rgba(255,140,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }));
export function halos(group, list, size = 3.0, opacity = 0.7) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(list.flat(), 3));
  const p = new THREE.Points(g, new THREE.PointsMaterial({ map: haloTex(), size, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })); p.frustumCulled = false; group.add(p); return p;
}
// a honey lantern on a post: a six-sided drop of amber in a wooden cage. Its light and halo are the caller's (at y + LH)
export const LH = 2.18;
export function lantern(k, M) {
  k.add(cyl(0.05, 0.07, 1.86, 7), M.wood, 0, 0.93, 0); k.add(cyl(0.13, 0.16, 0.1, 6), M.wood, 0, 0.05, 0);
  k.add(cyl(0.17, 0.1, 0.09, 6), M.gold, 0, 1.9, 0);
  k.add(lathe([[0.001, 0], [0.12, 0.02], [0.17, 0.14], [0.15, 0.3], [0.07, 0.42], [0.001, 0.46]], 6), M.amber, 0, 1.94, 0);
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; k.add(cyl(0.014, 0.014, 0.5, 4), M.gold, Math.sin(a) * 0.17, 2.17, Math.cos(a) * 0.17); }
  k.add(cyl(0.02, 0.21, 0.17, 6), M.gold, 0, 2.48, 0); k.add(sphere(0.035, 6, 5), M.gold, 0, 2.59, 0);
}

// a doorway of wax, w wide and h high, facing +z: a thick six-sided frame, honey cells set in it, a dark beyond.
// royal: a gold crown over it and a red banner either side (the way to the Queen)
export function arch(k, M, w, h, { t = 0.5, royal = false, dark = true } = {}) {
  const b = 0.42, hw = w / 2;
  for (const s of [-1, 1]) {
    k.add(rbox(b, h - 0.55, t, 0.1), M.arch, s * (hw + b / 2), (h - 0.55) / 2, 0);
    k.add(rbox(b + 0.16, 0.3, t + 0.16, 0.07), M.arch2, s * (hw + b / 2), 0.15, 0);
    k.add(rbox(b, 1.05, t, 0.1), M.arch, s * (hw + 0.0), h - 0.24, 0, 0, { rz: s * 0.75 });   // (the haunch, as a cell's corner)
    for (const y of [0.75, 1.35]) { k.add(cyl(0.15, 0.15, t + 0.1, 6), M.arch2, s * (hw + b / 2), y, 0, 0, { rx: Math.PI / 2 }); k.add(cyl(0.1, 0.1, t + 0.16, 6), M.amber, s * (hw + b / 2), y, 0, 0, { rx: Math.PI / 2 }); }
  }
  k.add(rbox(Math.max(0.6, w - 0.3), b, t, 0.1), M.arch, 0, h + b / 2 - 0.08, 0);
  k.add(cyl(0.3, 0.3, t + 0.14, 6), M.arch2, 0, h + 0.18, 0, 0, { rx: Math.PI / 2 }); k.add(cyl(0.21, 0.21, t + 0.2, 6), M.amber, 0, h + 0.18, 0, 0, { rx: Math.PI / 2 });
  if (dark) { const s = new THREE.Shape(); s.moveTo(-hw, 0); s.lineTo(hw, 0); s.lineTo(hw, h - 0.45); s.lineTo(hw - 0.55, h); s.lineTo(-hw + 0.55, h); s.lineTo(-hw, h - 0.45); s.closePath(); k.add(new THREE.ShapeGeometry(s), M.dark, 0, 0, -t / 2 + 0.03); }
  if (royal) {
    k.at(0, h + 0.62, 0.05, 0, () => crown(k, M, 0.55));
    for (const s of [-1, 1]) banner(k, M, s * (hw + b + 0.62), h + 0.45, t / 2 - 0.12, 0.8, 2.2);
  }
}
// a doorway on the camera's side of a room: two low posts of wax and a mat between them, nothing over his head
export function gatePosts(k, M, w) {
  for (const s of [-1, 1]) { k.add(rbox(0.38, 1.0, 0.38, 0.08), M.arch, s * (w / 2 + 0.12), 0.5, 0); k.add(rbox(0.5, 0.22, 0.5, 0.06), M.arch2, s * (w / 2 + 0.12), 0.11, 0); k.add(cyl(0.24, 0.24, 0.12, 6), M.arch2, s * (w / 2 + 0.12), 1.04, 0); k.add(cyl(0.05, 0.17, 0.26, 6), M.amber, s * (w / 2 + 0.12), 1.2, 0); }
}
export function crown(k, M, r) {
  k.add(cyl(r, r * 0.92, r * 0.36, 12, true), M.gold2, 0, r * 0.18, 0); k.add(torus(r * 0.93, r * 0.07, 5, 14), M.gold, 0, 0.02, 0, 0, { rx: Math.PI / 2 });
  for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; k.add(cyl(0.004, r * 0.2, r * 0.62, 4), M.gold, Math.sin(a) * r * 0.94, r * 0.62, Math.cos(a) * r * 0.94, a); k.add(sphere(r * 0.1, 6, 5), M.gold, Math.sin(a) * r * 0.94, r * 0.97, Math.cos(a) * r * 0.94); }
}
// a hanging of red cloth from a gold rod, its foot cut to a point, a gold cell on it. (x, y: the rod's middle)
export function banner(k, M, x, y, z, w, h) {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, -h + w * 0.35); s.lineTo(0, -h); s.lineTo(-w / 2, -h + w * 0.35); s.closePath();
  k.add(new THREE.ShapeGeometry(s), M.red, x, y, z + 0.05);
  k.add(cyl(0.035, 0.035, w + 0.24, 6), M.gold, x, y, z + 0.04, 0, { rz: Math.PI / 2 }); for (const q of [-1, 1]) k.add(sphere(0.06, 6, 5), M.gold, x + q * (w / 2 + 0.13), y, z + 0.04);
  k.add(cyl(w * 0.26, w * 0.26, 0.03, 6), M.gold, x, y - h * 0.42, z + 0.06, 0, { rx: Math.PI / 2 }); k.add(cyl(w * 0.17, w * 0.17, 0.04, 6), M.red, x, y - h * 0.42, z + 0.065, 0, { rx: Math.PI / 2 });
}
// a woven mat of six sides, bands of the hive's colours (its texture one for all)
let MATX = null;
export const matTex = () => MATX || (MATX = canvasTex(256, 256, (x) => {
  x.clearRect(0, 0, 256, 256);
  const hex = (r) => { x.beginPath(); for (let k = 0; k < 6; k++) x.lineTo(128 + Math.cos((k * Math.PI) / 3) * r, 128 + Math.sin((k * Math.PI) / 3) * r); x.closePath(); x.fill(); };
  for (const [r, c] of [[127, '#6a1a1c'], [114, '#e0a63a'], [104, '#7a2024'], [82, '#d8b070'], [74, '#3a4a2a'], [52, '#e0a63a'], [44, '#7a2024'], [20, '#f0c050']]) { x.fillStyle = c; hex(r); }
  x.globalAlpha = 0.14; x.fillStyle = '#000'; for (let i = 0; i < 256; i += 5) x.fillRect(0, i, 256, 2);
}));
export const mat6 = (k, M, x, y, z, r, ry = 0) => k.add(disc(r, 6), M.mat, x, y + 0.016, z, 0, { rx: -Math.PI / 2, rz: 0 });

// a slab of old comb on ropes from the dark, l long, h high; y is the slab's middle
export function hangingComb(k, M, l, h, up) {
  k.add(rbox(l, 0.16, 0.34, 0.04), M.wood, 0, h / 2 + 0.06, 0);
  k.add(rbox(l - 0.2, h * 0.7, 0.3, 0.1), M.comb, 0, h * 0.15, 0); k.add(rbox(l * 0.72, h * 0.34, 0.28, 0.1), M.comb, -l * 0.06, -h * 0.28, 0);
  for (let i = 0; i < 7; i++) { const u = -l * 0.36 + (i % 4) * l * 0.24 + (i > 3 ? l * 0.12 : 0), v = h * (i > 3 ? 0.02 : 0.26); for (const s of [-1, 1]) k.add(cyl(0.19, 0.19, 0.06, 6), rnd(i, l) > 0.45 ? M.amber : M.wax, u, v, s * 0.16, 0, { rx: Math.PI / 2 }); }
  for (let i = 0; i < 4; i++) k.add(cyl(0.045, 0.004, 0.3 + 0.3 * rnd(i, h), 5), M.amber, -l * 0.33 + i * l * 0.2, -h * 0.5 - 0.02 - 0.1 * (i % 2), 0);
  for (const s of [-1, 1]) k.add(cyl(0.025, 0.025, up, 4), M.rope, s * l * 0.4, h / 2 + up / 2 + 0.1, 0);
}
// a rack for drying comb: four sticks, two rails, three slabs
export function rack(k, M) {
  for (const x of [-0.7, 0.7]) for (const z of [-0.24, 0.24]) k.add(cyl(0.035, 0.045, 1.6, 6), M.wood, x, 0.8, z);
  for (const y of [0.3, 1.5]) for (const z of [-0.24, 0.24]) k.add(cyl(0.028, 0.028, 1.6, 5), M.wood, 0, y, z, 0, { rz: Math.PI / 2 });
  for (let i = 0; i < 3; i++) { const x = -0.46 + i * 0.46; k.add(rbox(0.36, 0.95, 0.1, 0.03), M.comb, x, 0.92, 0); for (const [a, b] of [[-0.08, 1.2], [0.08, 1.02], [-0.08, 0.84]]) k.add(cyl(0.08, 0.08, 0.13, 6), M.amber, x + a, b, 0, 0, { rx: Math.PI / 2 }); }
  return { hw: 0.75, hd: 0.28, top: 1.6 };
}
// blocks of pressed wax, stacked
export function waxStack(k, M) {
  for (const [x, y, z, r] of [[-0.3, 0.16, 0, 0.05], [0.34, 0.16, 0.03, -0.06], [0, 0.47, 0.02, 0.12]]) { k.add(rbox(0.58, 0.3, 0.42, 0.05), M.wax, x, y, z, r); k.add(rbox(0.6, 0.05, 0.1, 0.01), M.rope, x, y + 0.13, z, r); }
  return { hw: 0.66, hd: 0.26, top: 0.65 };
}
// a hammock of comb cloth between two posts (the night shift's bed)
export function hammock(k, M, c = 0) {
  for (const s of [-1, 1]) { k.add(cyl(0.05, 0.06, 1.35, 6), M.wood, s * 1.05, 0.67, 0); k.add(sphere(0.07, 6, 5), M.gold, s * 1.05, 1.37, 0); }
  for (let i = 0; i < 7; i++) { const u = (i - 3) / 3, y = 0.52 + 0.55 * u * u, sl = Math.atan(1.1 * u / 0.93); k.add(rbox(0.34, 0.05, 0.72 - 0.16 * Math.abs(u), 0), i % 2 ? M.red : M.cloth2, u * 0.93, y, 0, 0, { rz: sl }); }
  k.add(rbox(0.3, 0.12, 0.5, 0.05), M.wax, -0.72, 0.92, 0, 0, { rz: -0.7 });
  return { hw: 1.1, hd: 0.36, top: 1.3 };
}
// a brood pod: a bell of soft green-gold wax in a cradle of three legs, a warm light in its foot
export function pod(k, M, s = 1) {
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.add(cyl(0.03, 0.04, 0.66 * s, 5), M.wood, Math.sin(a) * 0.27 * s, 0.32 * s, Math.cos(a) * 0.27 * s, 0, { rx: Math.cos(a) * 0.22, rz: -Math.sin(a) * 0.22 }); }
  k.add(torus(0.29 * s, 0.035 * s, 5, 12), M.wood, 0, 0.56 * s, 0, 0, { rx: Math.PI / 2 });
  k.add(lathe([[0.001, 0], [0.2, 0.02], [0.35, 0.25], [0.37, 0.52], [0.29, 0.82], [0.12, 1.0], [0.06, 1.12], [0.001, 1.14]].map(([r, y]) => [r * s, y * s]), 12), M.pod, 0, 0.46 * s, 0);
  for (const y of [0.3, 0.62]) k.add(torus((y < 0.5 ? 0.365 : 0.345) * s, 0.018 * s, 4, 14), M.podCap, 0, (0.46 + y) * s, 0, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.11 * s, 0.2 * s, 0.08 * s, 6), M.amber, 0, 0.45 * s, 0);
}
// the Queen's throne, on a six-sided stand: a seat of wax and red cloth before a fan of seven great cells in gold rims
export function throne(k, M) {
  k.add(cyl(1.75, 1.95, 0.3, 6), M.arch2, 0, 0.15, 0, Math.PI / 6); k.add(cyl(1.45, 1.6, 0.3, 6), M.arch, 0, 0.44, 0, Math.PI / 6);
  k.add(rbox(1.5, 0.5, 1.15, 0.14), M.arch, 0, 0.84, 0.1); k.add(rbox(1.24, 0.2, 0.98, 0.09), M.red, 0, 1.15, 0.14);
  for (const s of [-1, 1]) { k.add(rbox(0.26, 0.62, 1.1, 0.1), M.arch, s * 0.82, 1.3, 0.1); k.add(cyl(0.17, 0.17, 0.3, 6), M.gold, s * 0.82, 1.62, 0.6, 0, { rx: Math.PI / 2 }); k.add(cyl(0.1, 0.1, 0.34, 6), M.amber, s * 0.82, 1.62, 0.6, 0, { rx: Math.PI / 2 }); }
  const cell = (x, y, r, f) => { k.add(cyl(r, r, 0.3, 6), M.gold, x, y, -0.66, 0, { rx: Math.PI / 2 }); k.add(cyl(r - 0.1, r - 0.1, 0.36, 6), f, x, y, -0.66, 0, { rx: Math.PI / 2 }); };
  const R = 0.62, dx = R * Math.sqrt(3), dy = R * 1.5;
  cell(0, 2.0, R, M.red); for (const s of [-1, 1]) { cell(s * dx, 2.0, R, M.wax); cell(s * dx / 2, 2.0 + dy, R, M.amber); } cell(0, 2.0 + 2 * dy, R, M.amber);
  k.at(0, 2.0 + 2 * dy + R + 0.02, -0.66, 0, () => crown(k, M, 0.4));
}

// a Mosquibee of the crowd, 1 m high, facing +z: a banded body, two arms up or down, a head with big eyes, feelers and
// the long nose, wings at its back. (A little figure: the crowd sits up the stands; the people he talks to are the game's.)
const BODY = [['#e8b030', '#4a2a14'], ['#c8402c', '#e0a840'], ['#e0983a', '#6a2a1a'], ['#8a4a8a', '#e0b850'], ['#d8b848', '#3a3a20']];
export function spectator(k, seed, up = false) {
  const [c0, c1] = BODY[Math.floor(rnd(seed, 5) * BODY.length)], P = (c) => MAT.paint(c, 0.6), s = 0.88 + rnd(seed, 2) * 0.24;
  k.add(lathe([[0.001, 0], [0.12, 0.04], [0.23, 0.22], [0.24, 0.42], [0.17, 0.62], [0.08, 0.72], [0.001, 0.73]].map(([r, y]) => [r * s, y * s]), 9), P(c0), 0, 0.04, 0);
  for (const [y, r] of [[0.2, 0.225], [0.4, 0.245]]) k.add(cyl(r * s, r * s, 0.075 * s, 9, true), P(c1), 0, 0.04 + y * s, 0);
  k.add(sphere(0.17 * s, 9, 7), P('#6a5648'), 0, 0.88 * s, 0.03); k.add(cyl(0.008, 0.035, 0.3 * s, 5), P('#3a2a20'), 0, 0.8 * s, 0.26 * s, 0, { rx: 1.95 });
  for (const x of [-1, 1]) {
    k.add(sphere(0.085 * s, 7, 6), P(seed % 3 ? '#4ab060' : '#c84a3a'), x * 0.11 * s, 0.93 * s, 0.12 * s);
    k.add(cyl(0.01, 0.014, 0.26 * s, 4), P('#3a2a20'), x * 0.09 * s, 1.13 * s, 0.02, 0, { rz: -x * 0.45 }); k.add(sphere(0.028, 5, 4), P(c0), x * 0.145 * s, 1.25 * s, 0.02);
    k.add(cyl(0.022, 0.026, 0.34 * s, 5), P('#6a5648'), x * 0.26 * s, (up ? 0.78 : 0.44) * s, 0.06, 0, { rz: x * (up ? -0.7 : 0.5) });
  }
}
export function wings(k, M, seed, s = 1) { for (const x of [-1, 1]) k.add(lathe([[0.001, 0], [0.09, 0.12], [0.12, 0.34], [0.06, 0.52], [0.001, 0.56]].map(([r, y]) => [r * s, y * s]), 6), M.wing, x * 0.08 * s, 0.5 * s, -0.14 * s, 0, { rz: -x * 0.75, rx: -0.35, sz: 0.12 }); }

// the hive's Blowtron, 1.1 m, along x: a green pipe in brass bands, a gold drum of darts, a leather grip
export function blowtron(k) {
  const g = MAT.paint('#2f8a5a', 0.35), b = MAT.brass(), l = MAT.paint('#6a3a1e', 0.7);
  for (const z of [-0.055, 0.055]) { k.add(cyl(0.045, 0.045, 1.05, 10), g, 0, 0.12, z, 0, { rz: Math.PI / 2 }); k.add(cyl(0.05, 0.062, 0.12, 10), b, 0.55, 0.12, z, 0, { rz: -Math.PI / 2 }); }
  for (const x of [-0.42, -0.08, 0.3]) k.add(rbox(0.06, 0.14, 0.24, 0.03), b, x, 0.12, 0);
  k.add(cyl(0.13, 0.13, 0.2, 14), b, -0.22, 0.24, 0, 0, { rx: Math.PI / 2 }); k.add(cyl(0.085, 0.085, 0.215, 8), MAT.paint('#f0c050', 0.3), -0.22, 0.24, 0, 0, { rx: Math.PI / 2 });
  k.add(rbox(0.08, 0.2, 0.07, 0.03), l, -0.4, -0.02, 0, 0, { rz: 0.25 });
}
// a sagging string of little lights between two points [x, y, z]
export function garland(k, M, a, b, n = 9, s = 0.5) {
  const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * s * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  for (let q = 0; q < n; q++) { const p = at(q / n), e = at((q + 1) / n), dx = e[0] - p[0], dy = e[1] - p[1], dz = e[2] - p[2], l = Math.hypot(dx, dy, dz);
    k.at((p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2, Math.atan2(dx, dz), () => k.add(cyl(0.012, 0.012, l, 4), M.wood, 0, 0, 0, 0, { rx: Math.PI / 2 - Math.asin(dy / l) }));
    if (q) { k.add(cyl(0.02, 0.05, 0.05, 5), M.gold, p[0], p[1] - 0.03, p[2]); k.add(sphere(0.075, 7, 6), q % 2 ? M.amber : M.red, p[0], p[1] - 0.1, p[2]); } }
}
// a stand of honey jars (the kitchen pads'): a low table, jars of three ages, two stools
export function honeyTable(k, M) {
  k.add(cyl(0.62, 0.62, 0.07, 6), M.plank, 0, 0.68, 0); k.add(cyl(0.09, 0.2, 0.66, 6), M.wood, 0, 0.33, 0);
  for (const [x, z, h] of [[-0.25, 0.1, 0.24], [0.02, -0.22, 0.3], [0.26, 0.12, 0.2], [0.0, 0.24, 0.16]]) { k.add(cyl(0.085, 0.1, h, 8), M.amber, x, 0.72 + h / 2, z); k.add(cyl(0.095, 0.095, 0.05, 8), M.wax, x, 0.74 + h, z); }
  for (const s of [-1, 1]) { k.add(cyl(0.2, 0.2, 0.08, 6), M.red, s * 0.95, 0.44, 0.15 * s); k.add(cyl(0.06, 0.13, 0.4, 6), M.wood, s * 0.95, 0.2, 0.15 * s); }
  return { hw: 1.1, hd: 0.55, top: 0.95 };
}
// a rope rail between gold posts along a walk's edge: pts [[x, y, z], …] in the room's frame
export function ropeRail(k, M, pts) {
  for (const [x, y, z] of pts) { k.add(cyl(0.035, 0.045, 0.82, 6), M.gold, x, y + 0.41, z); k.add(sphere(0.065, 7, 5), M.gold, x, y + 0.86, z); }
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; let p = null; for (let q = 0; q <= 4; q++) { const t = q / 4, e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + 0.76 - 0.6 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    if (p) { const dx = e[0] - p[0], dy = e[1] - p[1], dz = e[2] - p[2], l = Math.hypot(dx, dy, dz); k.at((p[0] + e[0]) / 2, (p[1] + e[1]) / 2, (p[2] + e[2]) / 2, Math.atan2(dx, dz), () => k.add(cyl(0.022, 0.022, l + 0.02, 5), M.redRope, 0, 0, 0, 0, { rx: Math.PI / 2 - Math.asin(dy / l) })); } p = e; } }
}
