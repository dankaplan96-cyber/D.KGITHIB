// WARDSHOAL-2212 (row 435's way in; docs/lba-maturity/WARDCAVE-2212.md; ?wardshoal=old: none; none either with
// ?wardcave=old): a sandbar wholly under the water from the beach below the Hacienda to the strip of beach by the cove on the
// islet, which nothing led to. He wades it: 0.38 m of water on its top, about 3 m wide to his wade floor (-0.75), its sides
// falling softly into the deep, which stops him as at any shore. It is found, not signposted: a sandy streak in the sea. It
// winds round the deep on its islet side, past one low rock; no sand stands above the water. Plain data, no imports.
export const SHOAL2212 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return ['wardshoal', 'wardcave', 'desertcove2212', 'desert1812'].every((k) => q.get(k) !== 'old'); } catch { return true; } })();
export const SHOAL = [[79.5, -89], [84, -92], [89, -92.8], [93.4, -96.2], [95.2, -101.5], [99.4, -105.6], [101.2, -110], [104.6, -113.2]];   // Desert-local metres
export const SHOAL_TOP = -0.58;
// [x, z, radius, its middle's height, seed]: the first a low rock out of the water, two under it
export const SHOAL_ROCKS = [[89.6, -96.5, 1.2, -0.62, 3], [98.3, -108.6, 0.72, -1.1, 11], [87.0, -90.5, 0.62, -1.0, 19]];
// the line, smoothed (Catmull-Rom), a point every 0.25 m or so
export const SHOAL_LINE = (() => { const P = SHOAL, out = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } out.push(P[n - 1]); return out; })();
const near = (x, z) => { let d = 1e9; for (const p of SHOAL_LINE) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(d); };
// the sea's bed at (x, z), h as it was: raised to the bar, never above it
export function shoalGround(x, z, h) {
  if (!SHOAL2212 || x < 74 || x > 112 || z < -121 || z > -80 || h > SHOAL_TOP) return h;
  const d = near(x, z);
  return Math.max(h, d < 8 ? SHOAL_TOP - 0.5 * Math.max(0, d - 1.2) : -99);
}

// the rocks: a ball worn to a few broad planes with soft edges, in the islet's cliff colour, its light baked in: darker
// toward the foot, a wet band where the sea washes it. What lies under the bed is left out. About 130 triangles each, in
// the island's own batch with the palms' trunks (desert.js), so no draw of their own
export function shoalRocks(THREE, H) {
  const h1 = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); }, P = [], N = [], U = [], C = [], SEA = -0.2, ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (const [x, z, r, y, sd] of SHOAL_ROCKS) {
    const F = Array.from({ length: 11 }, (_, i) => { const a = (i + h1(i, sd)) * 2.4, b = i < 2 ? 0.92 - 0.25 * i : h1(i, sd + 2) * 1.5 - 0.65, c = Math.sqrt(1 - Math.min(1, b * b)); return [Math.cos(a) * c, b, Math.sin(a) * c, 0.62 + h1(i, sd + 3) * 0.26]; });
    const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, id = new Map(), V = [], n = [], I = [];
    for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)], key = v.map((q) => q.toFixed(3)).join(); if (!id.has(key)) { let k = 1; for (const f of F) { const d = v[0] * f[0] + v[1] * f[1] + v[2] * f[2]; if (d > 0.05) k = Math.min(k, f[3] / d); } k = 0.94 * k + 0.06; id.set(key, V.length); V.push([x + v[0] * k * r * 1.12, y + v[1] * k * r, z + v[2] * k * r * 0.92]); n.push([0, 0, 0]); } I.push(id.get(key)); }
    const T = []; for (let i = 0; i < I.length; i += 3) { const q = [I[i], I[i + 1], I[i + 2]], [a, b, c] = q.map((k) => V[k]), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...f) || 1; for (const k of q) for (let j = 0; j < 3; j++) n[k][j] += f[j]; if (!q.every((k) => V[k][1] < H(V[k][0], V[k][2]) - 0.12)) T.push([q, f.map((e) => e / l)]); }
    for (const [q, f] of T) for (const k of q) {
      const v = V[k], l = Math.hypot(...n[k]) || 1, m = n[k].map((e, j) => 0.62 * e / l + 0.38 * f[j]), ml = Math.hypot(...m) || 1, foot = ss(y - r * 0.7, y + r * 0.7, v[1]), wet = v[1] < SEA + 0.17 ? 1 : 1 - ss(SEA + 0.17, SEA + 0.24, v[1]);
      const e = (0.74 + 0.3 * foot) * (0.9 + 0.2 * h1(Math.floor(v[1] / 0.21), sd)) * (0.84 + 0.2 * Math.max(0, f[1])) * (1 - 0.6 * wet);
      P.push(...v); N.push(m[0] / ml, m[1] / ml, m[2] / ml); U.push(0, 0); C.push(0.25 * e, 0.235 * e, 0.23 * e);
    }
  }
  const g = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
  return g;
}
