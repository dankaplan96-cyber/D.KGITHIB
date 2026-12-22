// WARDSHOAL-2212 (row 435's way in; docs/lba-maturity/WARDCAVE-2212.md; ?wardshoal=old: none; none either with
// ?wardcave=old): a sandbar wholly under the water from the beach below the Hacienda to the strip of beach by the cove on the
// islet, which nothing led to. He wades it: 0.38 m of water on its top, about 3 m wide to his wade floor (-0.75), its sides
// falling softly into the deep, which stops him as at any shore. It is found, not signposted: a sandy streak in the sea. It
// winds round the deep on its islet side, past one low rock; no sand stands above the water. Plain data, no imports.
export const SHOAL2212 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return ['wardshoal', 'wardcave', 'desertcove2212', 'desert1812'].every((k) => q.get(k) !== 'old'); } catch { return true; } })();
export const SHOAL = [[79.5, -89], [84, -92], [89, -92.8], [93.4, -96.2], [95.2, -101.5], [99.4, -105.6], [101.2, -110], [104.6, -113.2]];   // Desert-local metres
export const SHOAL_TOP = -0.58;
export const SHOAL_ROCKS = [[89.5, -96.7, 1.6, -1.22, 0.7], [98.3, -108.6, 0.72, -1.2, 2.1], [87.0, -90.5, 0.62, -1.15, 4.0]];   // [x, z, size, its foot, turn]: the first a low rock out of the water, two under it
// the line, smoothed (Catmull-Rom), a point every 0.25 m or so
export const SHOAL_LINE = (() => { const P = SHOAL, out = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)]; for (let k = 0; k < 24; k++) { const t = k / 24; out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); } } out.push(P[n - 1]); return out; })();
const near = (x, z) => { let d = 1e9; for (const p of SHOAL_LINE) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2); return Math.sqrt(d); };
// the sea's bed at (x, z), h as it was: raised to the bar, never above it
export function shoalGround(x, z, h) {
  if (!SHOAL2212 || x < 74 || x > 112 || z < -121 || z > -80 || h > SHOAL_TOP) return h;
  const d = near(x, z);
  return Math.max(h, d < 8 ? SHOAL_TOP - 0.5 * Math.max(0, d - 1.2) : -99);
}
