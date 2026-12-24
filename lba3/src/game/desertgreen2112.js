// DESERTGREEN-2112 (docs/lba-maturity/DESERTGREEN-2112.md; ?desertgreen2112=old: none of it): the original's plants and
// grass our Desert Island lacked: the grass round the oasis's pool and on the islet's top, and its palms, cacti, agaves
// and bushes at their own spots. Positions are desert.js's local metres. The grass is the terrain's own paint (greenColor,
// greenSplat, in desert.js colorFn / splatFn), no second surface; round the pool it follows the water: straw and sparse
// while the pool is dry, green when it is full (greenLevel, called by R.oasis.setLevel).
// Read once, at load; plain data and numbers, no imports.
export const GREEN2112 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('desertgreen2112') !== 'old' && q.get('desert1812') !== 'old'; } catch { return true; } })();

// the plants: [x, z, size, turn] after the original's objects, each within 0.5 m of its spot (dry: straw fronds, the
// original's straight-trunked palm; its leaning one is green)
export const GREEN_PALMS = [
  [-100.1, -115.7, 1, 0.6, 'dry'], [-51.6, -110.6, 1, 2.2, 'dry'], [-19.3, 42.3, 1, 1.2, 'dry'], [-9.7, 40, 0.95, 3.6, 'dry'], [2.9, -45.7, 0.95, 0.3, 'dry'],
  [9.7, -103.5, 1, 4.4, 'dry'], [103.6, 12.1, 1, 5.2, 'dry'], [107.1, -47.8, 0.95, 1.9, 'dry'],
  [-61.4, -28.3, 0.95, 4.0, 'green'], [101.7, 53, 1, 0.9, 'green'], [119.8, -123.9, 0.95, 2.4, 'green'], [118.3, -107.1, 1, 5.6, 'green'],
];
// (SCENECLEAR-2412, ?sceneclear=old: the one 4.8 m west of the bore's test stand stood before the lens in Dallan's test,
//  the desert's best scene; 9 m south-west of it now. The bush by the post's gate stood before Dallan and Twinsen in the talk at the
//  gate, chapter 5 (the critic's S3): 10 m north along the fence)
export const SCENECLEAR = typeof location === 'undefined' || !/[?&]sceneclear=old\b/.test(location.search);
export const GREEN_CACTI = [[-77.9, 24.4, 3, 0.2], [-47.4, 38.3, 3, 0], [-64.5, 56.5, 3, 1.5], [-27.9, 32.3, 3, 1.6], [32, 4.8, 3, 0.4], SCENECLEAR ? [66.2, -30.2, 3, 0.1] : [68.8, -22.9, 3, 0.1], [27.1, -28.3, 3, 2.9], [70.2, -38.2, 3, 1.4], [74.1, -43.1, 2.8, 0], [64.9, -116.1, 3, 0.3]];
export const GREEN_AGAVES = [[-74.2, 41.9, 1, 0.4], [-68.4, 35.5, 0.95, 2.1], [65.4, -109.2, 1, 1.1]];
export const GREEN_BUSHES = [[-23.3, -51.6, 1, 0.5], [10.9, -89, 1, 2.4], SCENECLEAR ? [70.6, -5.4, 0.95, 4.1] : [71.6, -15.7, 0.95, 4.1], [67.4, -76.2, 1, 1.3], [69.8, -112.3, 1, 3.3]];
// two cacti of ours a few metres off the original's own by the oasis: moved there (left out of the scatter, set above)
const MOVED = [[-76, 19.9], [-64, 48.3]];
// nothing else scattered on a plant's spot (desert.js placeClear: after the draws, so the rest keep their places)
const ALL = [...GREEN_PALMS.map((p) => [p[0], p[1], 0.9]), ...GREEN_CACTI.map((p) => [p[0], p[1], 0.9]), ...GREEN_AGAVES.map((p) => [p[0], p[1], 1.5]), ...GREEN_BUSHES.map((p) => [p[0], p[1], 1.4])];
export const greenClear = (x, z, r = 0) => GREEN2112 && (MOVED.some(([a, b]) => Math.hypot(x - a, z - b) < 0.3) || ALL.some(([a, b, m]) => Math.hypot(x - a, z - b) < m + r));

// ---------------------------------------------------------------- the grass
// where the original's grass lies, a row a metre: [z, x from, x to, (from, to)…]
const OASIS_ROWS = [[33, -71, -71], [34, -71, -70], [35, -72, -69], [36, -72, -68], [37, -72, -71, -65, -65], [38, -66, -63], [39, -75, -74, -65, -59], [40, -76, -73, -64, -59], [41, -76, -73, -64, -59], [42, -75, -73, -64, -58], [43, -75, -74, -65, -59], [44, -65, -61], [45, -66, -62], [46, -67, -66], [47, -69, -67], [48, -77, -77, -70, -68],
  [49, -78, -77, -71, -68], [50, -78, -77, -72, -70], [51, -78, -77, -73, -71], [52, -78, -77, -73, -72], [53, -80, -78, -73, -72], [54, -82, -78, -73, -72], [55, -83, -78, -74, -72], [56, -83, -79, -74, -72], [57, -82, -80, -74, -71], [58, -81, -81, -74, -71], [59, -73, -73]];
const ISLET_ROWS = [[-124, 120, 120], [-123, 120, 121], [-122, 120, 121], [-121, 120, 121], [-120, 120, 122], [-119, 120, 123], [-118, 120, 123], [-117, 107, 108, 119, 122], [-116, 107, 111, 118, 122], [-115, 108, 113, 117, 121], [-114, 109, 121], [-113, 109, 120], [-112, 109, 119], [-111, 109, 120], [-110, 109, 121], [-109, 110, 122], [-108, 111, 122], [-107, 111, 118], [-106, 114, 117]];
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function field(rows, x0, x1, z0, z1) {   // (the rows as a 1 m grid, blurred once so no edge is a stair)
  const w = x1 - x0 + 1, h = z1 - z0 + 1, a = new Float32Array(w * h), b = new Float32Array(w * h);
  for (const [z, ...r] of rows) for (let k = 0; k < r.length; k += 2) for (let x = r[k]; x <= r[k + 1]; x++) a[(z - z0) * w + x - x0] = 1;
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { let s = 0; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) s += a[(j + v) * w + i + u] * (u && v ? 1 : u || v ? 2 : 4); b[j * w + i] = s / 16; }
  return { x0, x1, z0, z1, at(x, z) { const gx = x - x0, gz = z - z0; if (!(gx >= 0 && gz >= 0 && gx < w - 1 && gz < h - 1)) return 0; const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * w + i; return (b[o] * (1 - fx) + b[o + 1] * fx) * (1 - fz) + (b[o + w] * (1 - fx) + b[o + w + 1] * fx) * fz; } };
}
const OASIS_G = field(OASIS_ROWS, -86, -55, 30, 62), ISLET_G = field(ISLET_ROWS, 104, 126, -127, -103);
const noise = (x, z) => 0.5 + 0.25 * Math.sin(x * 1.7 + z * 0.6) * Math.sin(z * 1.3 - x * 0.5) + 0.25 * Math.sin(x * 0.6 - z * 0.9 + 1.3) * Math.sin(z * 0.45 + x * 0.35);
// [how much of the ground is grass, how lush] at (x, z), and whether it is the pool's; null: none
function grassAt(x, z, h = 1) {
  if (!GREEN2112) return null;
  const pool = x < 0, m = (pool ? OASIS_G : ISLET_G).at(x, z); if (m < 0.08) return null;
  const n = noise(x, z);
  return { a: sm(0.12, 0.55, m + (n - 0.5) * 0.25) * sm(0.1, 0.5, h), g: sm(0.35, 0.95, m + (n - 0.5) * 0.6), n, pool };
}
export const grassWeight = (x, z) => grassAt(x, z)?.a ?? 0;
const STRAW = [1.3, 1.0, 0.5], GREEN = [0.66, 0.7, 0.3];   // (over the grass texture, linear: dry stalks, olive green)
const mixC = (c, q, t) => { const k = 0.35 + 0.65 * q.g, l = q.pool ? t : 0.8, a = q.a * (0.75 + 0.25 * l); for (let i = 0; i < 3; i++) c[i] += (STRAW[i] + (GREEN[i] - STRAW[i]) * k * l - c[i]) * a; return c; };
const mixW = (w, q, t) => { const l = q.pool ? t : 0.8, a = q.a * (0.58 + 0.3 * l + 0.12 * q.g) * (1 - (1 - l) * 0.45 * sm(0.45, 0.75, q.n)); for (let i = 1; i < 5; i++) w[i] *= 1 - a; w[0] = w[0] * (1 - a) + a; if (!q.pool) { const r = w[2] * q.a; w[2] -= r; w[1] += r; } return w; };
const base = new Map(), T = [0, 0, 0];   // (the pool's ground points as they were under the grass: greenLevel paints them again)
const key = (x, z) => x + ',' + z, whole = (x, z) => Number.isInteger(x) && Number.isInteger(z);
export function greenColor(x, z, h, c) {   // (h: no grass down in the sea's wash)
  const q = grassAt(x, z, h); if (!q) return;
  T[0] = c.r; T[1] = c.g; T[2] = c.b;
  if (q.pool && whole(x, z)) { const b = base.get(key(x, z)) || {}; b.c = T.slice(); b.q = q; base.set(key(x, z), b); }
  mixC(T, q, 0); c.setRGB(T[0], T[1], T[2]);
}
export function greenSplat(x, z, h, w) {
  const q = grassAt(x, z, h); if (!q) return;
  if (q.pool && whole(x, z)) { const b = base.get(key(x, z)) || {}; b.w = [w[0], w[1], w[2], w[3], w[4]]; b.q = q; base.set(key(x, z), b); }
  mixW(w, q, 0);
}
// the pool's level k (0 dry … 1 full): the grass round it from straw to green, in five steps (each a few hundred points of
// the ground's colour and splat written again; nothing between the steps)
let spots = null, step = 0, last = null;
export function greenLevel(ground, k) {
  if (!GREEN2112 || !ground) return;
  if (last !== ground) { last = ground; step = 0; }   // (a new ground: painted dry)
  const s = Math.round(sm(0.2, 0.95, k) * 4); if (s === step) return; step = s;
  if (!spots || spots.ground !== ground) {
    spots = { ground, list: [] };
    ground.traverse((m) => { const A = m.isMesh && m.geometry?.attributes; if (!A?.splat || !A.splat2 || !A.color) return; const P = A.position, I = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); if (x > -87 && x < -54 && z > 29 && z < 63) { const b = base.get(key(Math.round(x), Math.round(z))); if (b?.c && b.w) I.push([i, b]); } } if (I.length) spots.list.push([A, I]); });
  }
  const t = s / 4;
  for (const [A, I] of spots.list) {
    for (const [i, b] of I) { const c = mixC(b.c.slice(), b.q, t), w = mixW(b.w.slice(), b.q, t), sum = w[0] + w[1] + w[2] + w[3] + w[4] || 1; A.color.setXYZ(i, c[0], c[1], c[2]); A.splat.setXYZW(i, w[0] / sum, w[1] / sum, w[2] / sum, w[3] / sum); A.splat2.setX(i, w[4] / sum); }
    A.color.needsUpdate = A.splat.needsUpdate = A.splat2.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- the agave, our own: two rings of thick, pointed leaves
// (2.7 m across, 1 m high, as the original's). Built with desert.js's three (THREE), one geometry
export function agaveGeometry(THREE) {
  const P = [], C = [], leaf = (a, up, len, w) => {
    const ca = Math.cos(a), sa = Math.sin(a), at = (d, y, s) => [ca * d - sa * s, y, sa * d + ca * s];
    const rise = [[0.05, 0.02, 0.5], [0.45, 0.62 * up, 1], [0.8, 0.95 * up, 0.62], [1, 0.9 * up, 0]].map(([d, y, s]) => [d * len, y * len, s * w]);
    for (let i = 0; i < 3; i++) { const [d0, y0, s0] = rise[i], [d1, y1, s1] = rise[i + 1], k0 = 0.35 * s0, k1 = 0.35 * s1;   // (a leaf's trough: its middle lower than its edges)
      const L0 = at(d0, y0 + k0, -s0), M0 = at(d0, y0, 0), R0 = at(d0, y0 + k0, s0), L1 = at(d1, y1 + k1, -s1), M1 = at(d1, y1, 0), R1 = at(d1, y1 + k1, s1);
      for (const [A, B, D, E] of [[L0, M0, M1, L1], [M0, R0, R1, M1]]) for (const v of [A, B, D, A, D, E, A, D, B, A, E, D]) { P.push(...v); const e = v === L0 || v === R0 || v === L1 || v === R1 ? 1.12 : 0.86, tip = i === 2 && (v === L1 || v === M1 || v === R1) ? 0.7 : 1; C.push(0.4 * e * tip, 0.5 * e * tip, 0.25 * e * tip); } }
  };
  for (let i = 0; i < 9; i++) leaf(i / 9 * Math.PI * 2, 0.55, 1.3, 0.16);
  for (let i = 0; i < 6; i++) leaf((i + 0.5) / 6 * Math.PI * 2, 1.25, 0.8, 0.13);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// the green bush, our own too: a leafy dome 2.1 m across and 1.8 m high, broad pointed leaves in three soft greens over a dark core
export function bushGeometry(THREE) {
  const P = [], C = [], tri = (a, b, c, k) => { for (const v of [a, b, c]) { P.push(...v); C.push(0.27 * k, 0.37 * k, 0.14 * k); } };
  const core = new THREE.IcosahedronGeometry(1, 1).attributes.position; for (let i = 0; i < core.count; i += 3) tri(...[0, 1, 2].map((q) => [core.getX(i + q) * 0.78, Math.max(0, 0.75 + core.getY(i + q) * 0.75), core.getZ(i + q) * 0.78]), 0.5);
  for (let i = 0; i < 150; i++) {
    const u = (i + 0.5) / 150, el = Math.asin(1 - 1.72 * u), a = i * 2.39996, ce = Math.cos(el), n = [ce * Math.cos(a), Math.sin(el), ce * Math.sin(a)], t = [-Math.sin(a), 0, Math.cos(a)], up = [-n[1] * n[0], 1 - n[1] * n[1], -n[1] * n[2]];
    const r = 0.74 + 0.08 * Math.sin(i * 7.3), o = [n[0] * r, 0.78 + n[1] * r, n[2] * r], L = 0.36 + 0.08 * Math.sin(i * 3.1), w = 0.13, lift = 0.35 + 0.3 * Math.sin(i * 1.9), k = [0.85, 1.1, 1.4][i % 3];
    const at = (d, s) => [o[0] + (n[0] + up[0] * lift) * d + t[0] * s, Math.max(0.02, o[1] + (n[1] + up[1] * lift) * d), o[2] + (n[2] + up[2] * lift) * d + t[2] * s];
    const A = at(-0.08, 0), Bl = at(L * 0.45, -w), Br = at(L * 0.45, w), T = at(L, 0); tri(A, Bl, T, k); tri(A, T, Br, k); tri(A, T, Bl, k * 0.8); tri(A, Br, T, k * 0.8);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
// all the plants (desert.js, after every other palm, so the rest keep their kinds). cactus: the kit's (null: the
// kit not loaded), kitMat its material; palm: desert.js staticPalm. Returns the solids, for an old save where one stands
export function buildGreen({ THREE, B, H, col, palm, cactus, kitMat, agaveMat, mark }) {
  if (!GREEN2112) return null;
  const solids = [], put = (q) => { col(q); solids.push(q); };
  for (const [x, z, s, ry, k] of GREEN_PALMS) { palm(x, z, s, ry, false, k === 'dry'); solids.push({ x, z, r: 0.3 }); }
  for (const [x, z, h, ry] of GREEN_CACTI) { if (!cactus) break; const y = H(x, z), sy = h / 2.4, sw = Math.sqrt(sy); B.add(cactus, kitMat, x, y - 0.03, z, 0, ry, 0, sw, sy, sw); put({ type: 'cyl', x, z, r: 0.35, top: y + h, seeThrough: true }); }
  const ag = agaveGeometry(THREE);
  for (const [x, z, s, ry] of GREEN_AGAVES) { const y = H(x, z); B.add(ag, agaveMat, x, y - 0.04, z, 0, ry, 0, s); put({ type: 'cyl', x, z, r: 0.55 * s, top: y + 0.75 * s, seeThrough: true, noStand: true }); }
  const bg = bushGeometry(THREE);
  for (const [x, z, s, ry] of GREEN_BUSHES) { const y = H(x, z); B.add(bg, agaveMat, x, y - 0.06, z, 0, ry, 0, s); put({ type: 'cyl', x, z, r: 0.85 * s, top: y + 1.5 * s, seeThrough: true, noStand: true }); }
  mark?.(solids);
  return solids;
}
// an old save standing where a plant is now: beside it, on the side he stood
export function greenSaneSpot(solids, at, ox, oz) {
  if (!GREEN2112 || !solids) return null;
  for (const s of solids) { const dx = at.x - ox - s.x, dz = at.z - oz - s.z, d = Math.hypot(dx, dz), need = s.r + 0.55; if (d < need) { const u = d > 0.05 ? dx / d : 1, v = d > 0.05 ? dz / d : 0; return { x: ox + s.x + u * (need + 0.15), z: oz + s.z + v * (need + 0.15), a: at.a }; } }
  return null;
}
