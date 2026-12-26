// DESERTRIM-2112: the ring's crags and its colliders on desertrim2112.js's plan. A crag is a few broken-faced shards leaning
// on one another, in the cliff's own texture at the terrain's scale and tint, darker toward the foot, standing in the rise
// the ground itself makes there; everything in the island's one batch (one material more). The whole ring is solid: a few
// dozen round colliders cover its outline, so nobody walks into it, stands on it or falls between two crags.
//   buildRim({ R, B, col, H, physics })   desert.js, before its batch merges; R.rim for the tests and old saves
import * as THREE from 'three';
import { DECK, DK, offDeck } from './desertbits2112.js';
import { RIM, PEAKS, RUNS, SLOTS, rimIn } from './desertrim2112.js';
import { tm, ctex } from './kit.js';
import { TEX2612, mat2612 } from '../engine/tex2612.js';
import { texMean } from '../engine/terrain.js';
import { blendRing } from './desertblend2212.js';   // (DESERTBLEND-2212: the ring's rocks from Blender; ?desertblend2212=old-rocks: the crags below)

const TILE = 1 / 0.14;   // (the terrain's rock: 0.14 of a repeat a metre)
const lcg = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
function crags(H) {
  const P = [], N = [], U = [], C = [], A = new THREE.Vector3(), B = new THREE.Vector3(), Q = new THREE.Vector3();
  const tri = (p, q, s, g0, h, f) => {
    A.fromArray(q).sub(Q.fromArray(p)); B.fromArray(s).sub(Q); A.cross(B); const len = A.length(); if (len < 1e-5) return; A.divideScalar(len);
    const ax = Math.abs(A.x), ay = Math.abs(A.y), az = Math.abs(A.z);
    for (const v of [p, q, s]) {
      P.push(...v); N.push(A.x, A.y, A.z);
      U.push(...(ay > ax && ay > az ? [v[0] / TILE, -v[2] / TILE] : ax > az ? [v[2] / TILE, v[1] * 1.25 / TILE] : [v[0] / TILE, v[1] * 1.25 / TILE]));
      const t = Math.max(0, Math.min(1, (v[1] - g0) / Math.max(0.6, h * 0.55))), g = f * (0.8 + 0.24 * t * (2 - t)); C.push(1.06 * g, 1.1 * g, 0.94 * g);
    }
  };
  // a shard: its foot's middle and radius, its top's height, the top's share of the foot, its lean
  const shard = (r, cx, cz, rad, top, k, lx, lz) => {
    const n = 6, g0 = Math.min(H(cx, cz), H(cx - rad * 0.7, cz), H(cx + rad * 0.7, cz), H(cx, cz - rad * 0.7), H(cx, cz + rad * 0.7)), bot = g0 - 0.35, h = top - bot, tw = r() * 6.28, T = [0, 0.34, 0.68, 1];
    const rings = T.map((t, j) => Array.from({ length: n }, (_, i) => { const a = tw + (i + (r() - 0.5) * 0.6 + j * 0.2) / n * 6.283, m = rad * (1 - (1 - k) * Math.pow(t, 0.95)) * (0.78 + r() * 0.42); return [cx + Math.sin(a) * m + lx * t * t, bot + h * t + (j === 1 || j === 2 ? (r() - 0.5) * h * 0.16 : j === 3 ? -r() * h * 0.14 : 0), cz + Math.cos(a) * m + lz * t * t]; }));
    for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const a = rings[j][i], b = rings[j][(i + 1) % n], c = rings[j + 1][(i + 1) % n], d = rings[j + 1][i], f = 0.9 + r() * 0.16; if (r() < 0.5) { tri(a, b, c, g0, h, f); tri(a, c, d, g0, h, f * 0.97); } else { tri(a, b, d, g0, h, f); tri(b, c, d, g0, h, f * 0.97); } }
    const tip = [cx + lx, top, cz + lz]; for (let i = 0; i < n; i++) tri(rings[3][i], rings[3][(i + 1) % n], tip, g0, h, 1);
  };
  PEAKS.forEach(([x, z, y, rad], q) => {
    const r = lcg(420 + q * 7919), a = r() * 6.28, g = H(x, z);
    shard(r, x, z, rad * 1.42, y, 0.1 + r() * 0.1, (r() - 0.5) * 0.7, (r() - 0.5) * 0.7);
    for (const s of [0, 1]) { const b = a + s * (2 + r()), d = rad * (0.8 + r() * 0.35), px = x + Math.sin(b) * d, pz = z + Math.cos(b) * d; if (rimIn(px, pz) < 0.25) continue; shard(r, px, pz, rad * (0.8 + r() * 0.3), g + (y - g) * (0.5 + r() * 0.3), 0.2 + r() * 0.2, (r() - 0.5) * 0.5, (r() - 0.5) * 0.5); }
  });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  return g;
}

// round colliders over the ring's outline: the peaks', then, every half metre, one more wherever a point 0.45 m or more inside
// is still bare
function cover() {
  const L = PEAKS.map(([x, z, , r]) => ({ x, z, r: Math.min(r, Math.max(0.6, rimIn(x, z) + 0.35)) }));
  for (const { rows } of RUNS) for (let z = rows[0][0] - 0.4; z <= rows[rows.length - 1][0] + 0.4; z += 0.5) for (let x = -130; x <= -88; x += 0.5) {
    const m = rimIn(x, z); if (m < 0.45 || L.some((c) => Math.hypot(x - c.x, z - c.z) < c.r - 0.05)) continue;
    let bx = x, bz = z, bm = m; for (const [dx, dz] of [[0.5, 0], [0, 0.5], [0.5, 0.5], [-0.5, 0.5], [1, 0], [0, 1]]) { const q = rimIn(x + dx, z + dz); if (q > bm && Math.hypot(dx, dz) < Math.min(1.3, q + 0.3)) { bx = x + dx; bz = z + dz; bm = q; } }
    L.push({ x: bx, z: bz, r: Math.min(1.3, bm + 0.3) });
  }
  return L;
}

let rockMat = null;
// (DESERTBLEND-2212: the cliff's own drawing, larger and at under half its contrast: the shapes carry the big calm faces, not the paint)
export const RING_TILE = TEX2612 ? 8 : TILE * 1.6, RING_TINT = [1.09, 1.14, 1.02];
export function ringRock() {
  if (rockMat) return rockMat;
  if (TEX2612) { const m = texMean(tm('cliff', { vc: true, rough: 0.95 }).map) || [0.25, 0.23, 0.29]; return (rockMat = mat2612('strata', new THREE.Color().setRGB(...m), 0.95, { vertexColors: true, name: 'rimRock' })); }   // (TEX-2612: the cliffs' own layers, in the ring's colour)
  const cliff = tm('cliff', { vc: true, rough: 0.95 }), im = cliff.map.image; rockMat = cliff.clone(); rockMat.name = 'rimRock';
  rockMat.map = ctex('rimRock', 256, 256, (x, S) => { x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, S, S); const d = x.getImageData(0, 0, S, S), a = d.data, m = [0, 0, 0]; for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) m[k] += a[i + k] / (S * S); for (let i = 0; i < a.length; i += 4) for (let k = 0; k < 3; k++) a[i + k] = m[k] + (a[i + k] - m[k]) * 0.42; x.putImageData(d, 0, 0); });
  return rockMat;
}
export function buildRim({ R, B, col, H, physics }) {
  if (!RIM) return;
  const cliff = tm('cliff', { vc: true, rough: 0.95 }), rocks = blendRing(H, RING_TILE, RING_TINT);
  if (rocks) B.add(rocks, ringRock()); else B.add(crags(H), cliff);
  const solids = cover().map(offDeck);
  for (const c of solids) col({ type: 'cyl', x: c.x, z: c.z, r: c.r, top: H(c.x, c.z) + 1.4, seeThrough: true, block: true });
  for (const s of SLOTS) col({ type: 'box', x: (s.x0 + s.x1) / 2, z: (s.z0 + s.z1) / 2, hw: (s.x1 - s.x0) / 2, hd: (s.z1 - s.z0) / 2, rot: 0, top: DECK ? DK.top + 0.9 : 1.1, seeThrough: true, block: true, ...(DECK ? { noStand: true } : {}) });
  R.rim = { solids, peaks: PEAKS };
  Object.defineProperty(R.rim, 'physics', { value: physics, enumerable: false });
}
