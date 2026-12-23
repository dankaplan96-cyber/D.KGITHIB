// DESERTPATHS-2112 (docs/lba-maturity/DESERTPATHS-2112.md; ?desertpaths2112=old: the five brown tracks as before): the
// original's pale sand paths on Desert Island: from the harbour's landing round Bald Mountain, to the park's gate, the
// Hacienda and down the east coast. Each line is [x, z, width] in desert.js's local frame (metres), our own numbers after
// the original's drawn ground (its path tiles' middle line and width, measured every 4 m). They are the ground's own
// paint (desert.js colorFn, splatFn): nothing is laid on it, no height changes.
// Read once, at load; plain data, no imports.
export const PATHS2112 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('desertpaths2112') !== 'old' && q.get('desert1812') !== 'old'; } catch { return true; } })();
export const PATH_LINES = [
  // from the landing's east edge north round Bald Mountain, along the north shore, round the Hacienda, down the east coast
  // and back west past the dig's rim, up to the park's gate
  { id: 'round', p: [[-41.3, -81.5, 6], [-37, -83.5, 5.6], [-34.6, -86, 5.6], [-33.6, -90, 5.4], [-32.4, -94.8, 5], [-32.1, -98.8, 5.6], [-32.6, -104, 5], [-32.4, -109.5, 5.4], [-30.6, -112.9, 5.8], [-27.5, -115.1, 5.8], [-23.8, -116.6, 5.5], [-19.8, -118, 5.2],
    [-14.8, -120.4, 4.6], [-11.8, -120.7, 4.4], [-7.8, -120, 4.4], [-4.6, -118, 4.4], [-1.8, -115.8, 4.6], [1.2, -113.6, 4.8], [5.5, -111.7, 5.2], [9.8, -111.6, 4.6], [13.8, -111.3, 4.4], [17.8, -111.5, 4.4], [21.5, -112.4, 4.4], [25, -114.8, 4.4], [28.2, -118.4, 4.6],
    [30.6, -122.8, 4.6], [32.1, -126.4, 4.8], [33.4, -130, 5], [35.6, -133.2, 5.4], [39, -134.6, 5.4], [42.8, -133.8, 5], [46.6, -131.2, 4.2], [50.2, -129.3, 3.6], [53.6, -128.6, 3.6], [57.2, -127.8, 4], [60.4, -125.4, 4.6], [62.4, -120.8, 4.8], [62.4, -115.8, 4.2],
    [61.8, -111.8, 4.4], [60.9, -107.8, 5], [60.5, -103.8, 5], [61.4, -100, 4.8], [63.6, -97.6, 4.8], [66.2, -99, 4.6], [67.8, -102.6, 4.4], [70.4, -104.6, 4.4], [73, -101.8, 4.4], [74.2, -97.2, 4.6], [74.6, -93.2, 4.6], [74.9, -89.2, 5], [75.2, -85, 5], [76.2, -80, 4.8], [76.6, -75.8, 4.4],
    [76.6, -71.8, 4.4], [76.8, -67.8, 4.2], [76.6, -63.8, 3.8], [76.3, -59.8, 3.8], [76.1, -55.8, 3.8], [77, -51.4, 4.6], [80.8, -47.8, 5], [84.8, -45.6, 4.6], [88.8, -45.6, 4.8], [92.6, -44.8, 4.8], [95.6, -41.8, 4.8], [100, -40, 4.8], [103.4, -39, 4.8], [104.4, -36, 4.6],
    [103.4, -32.2, 4.6], [102.4, -28.2, 5], [101.9, -24.2, 5.4], [101.3, -20.2, 5.2], [100.8, -16.2, 4.8], [100.4, -12.2, 4.8], [100, -8.2, 4.8], [99.6, -4.2, 4.6], [98.9, 0, 4.4], [97.2, 4, 4.4], [94.4, 7, 5], [90.4, 8.4, 5.8], [84.8, 8.6, 6.6], [80.8, 7.7, 6.8], [76.4, 6.6, 7],
    [71.8, 6.3, 6.2], [67.8, 6.6, 5], [63.6, 5.6, 4.2], [58, 6, 4.2], [53.6, 5.6, 4.6], [50.3, 3.2, 4.8], [48.9, -0.8, 4.2], [48.4, -6.2, 4], [48.2, -10.2, 4], [47.4, -14.2, 4.2], [45.4, -19, 4.2], [43.2, -24, 4.2], [41, -28.5, 4.4], [39.2, -32.8, 4.6], [38.2, -36.8, 4.6], [38, -40.8, 5],
    [38.3, -44.8, 5.2], [38.4, -48.8, 4.8], [37.9, -53.6, 4.6], [35.8, -58.6, 4.6], [33.4, -62.8, 4.8]] },
  // south of Bald Mountain, across the dunes to the park
  { id: 'dunes', p: [[-36.4, -83.2, 5], [-32.4, -80.6, 4.4], [-29.2, -78, 4.2], [-27.6, -74.8, 4], [-26.2, -70.8, 4], [-24.8, -66.4, 4], [-22.8, -62.6, 4.2], [-20, -59.4, 4.2], [-16.4, -56.8, 4], [-12.2, -55, 3.8], [-9.2, -54.4, 3.8], [-5.4, -54.8, 3.8], [-2, -56.4, 3.8], [1.8, -58, 4], [5, -60.6, 4],
    [8.2, -63.2, 4], [11.6, -64.4, 4.2], [14.8, -63.9, 4], [18.4, -62.8, 3.8], [21.6, -62.6, 3.8], [25.2, -63.2, 4], [29.2, -63.6, 4.2], [33.4, -62.8, 4.8]] },
  // from there north, west of the temple's forecourt (it stands on the original's line there), back to the north shore
  { id: 'temple', p: [[33.4, -62.8, 4.6], [35.6, -66.8, 4], [36, -71, 3.8], [35.2, -75.6, 3.8], [33.2, -80, 4], [29.6, -84.4, 4], [25.2, -88, 4.2], [21.2, -89.3, 4.4], [17.4, -88.4, 4], [14.2, -86, 4], [11.2, -84.1, 4], [7.6, -83.6, 4], [4.6, -85.4, 4.2], [3, -89.4, 4.4], [2.8, -93.8, 4.6], [3.5, -97.8, 4.6], [4.1, -101.8, 4.4],
    [4.6, -106, 4.6], [5.3, -111.7, 5.4]] },
  // the court before the park's gate: past the kiosk to the gate
  { id: 'gate', p: [[38.3, -46.6, 4.8], [43, -47.8, 4.6], [47, -48.6, 4.4], [50.6, -49.4, 4]] },
  // the original's fainter way to the crater's gate
  { id: 'crater', p: [[-3.4, -55.6, 3], [-0.6, -51.6, 2.8], [0.8, -47, 2.8], [1, -42, 2.8], [1.4, -36.5, 3]], k: 0.7 },
  // ours: places the original's paths do not reach (DESERTPATHS-2112.md lists why)
  { id: 'camp', own: true, p: [[-11.8, -55, 2.6], [-11.7, -52.9, 2.4]], k: 0.8 },
  { id: 'dig', own: true, p: [[-41, 5, 3], [-22, 7, 2.8], [0, 9, 2.8], [18, 18, 2.8], [42, 24, 2.8], [50, 27, 2.8]], k: 0.8 },
  { id: 'hall', own: true, p: [[0, 9, 2.6], [6, 30, 2.6], [10, 44, 2.6]], k: 0.8 },
];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// how much of a path the ground is at (x, z), 0..1: full in the middle, worn away over its last metre and a half, the edge
// wandering a little so that no line is ruled. Kept on a half-metre grid, made once
const GX = -46, GZ = -142, GS = 0.5, GW = 312, GH = 384;
let G = null;
function grid() {
  G = new Float32Array(GW * GH);
  for (const L of PATH_LINES) for (let i = 0; i < L.p.length - 1; i++) {
    const [ax, az, aw] = L.p[i], [bx, bz, bw] = L.p[i + 1], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, m = Math.max(aw, bw) / 2 + 2;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - m - GX) / GS)), i1 = Math.min(GW - 1, Math.ceil((Math.max(ax, bx) + m - GX) / GS)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - m - GZ) / GS)), j1 = Math.min(GH - 1, Math.ceil((Math.max(az, bz) + m - GZ) / GS));
    for (let j = j0; j <= j1; j++) for (let k = i0; k <= i1; k++) {
      const x = GX + k * GS, z = GZ + j * GS, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      const hw = (aw + (bw - aw) * t) / 2 + 0.35 * Math.sin(x * 0.9 + z * 0.35) * Math.sin(z * 0.8 - x * 0.3), v = smooth(hw + 0.5, hw - 1.1, d) * (L.k ?? 1), o = j * GW + k;
      if (v > G[o]) G[o] = v;
    }
  }
}
export function pathAt(x, z) {
  if (!PATHS2112) return 0;
  const gx = (x - GX) / GS, gz = (z - GZ) / GS;
  if (!(gx >= 0 && gz >= 0 && gx < GW - 1 && gz < GH - 1)) return 0;
  if (!G) grid();
  const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, o = j * GW + i;
  return (G[o] * (1 - fx) + G[o + 1] * fx) * (1 - fz) + (G[o + GW] * (1 - fx) + G[o + GW + 1] * fx) * fz;
}
// nothing scattered on a path (rocks, shrubs, cacti: filtered after the island's draws, so the rest keep their places)
export const pathClear = (x, z, r = 0) => PATHS2112 && (pathAt(x, z) > 0.25 || (r > 0 && (pathAt(x + r, z) > 0.4 || pathAt(x - r, z) > 0.4 || pathAt(x, z + r) > 0.4 || pathAt(x, z - r) > 0.4)));
