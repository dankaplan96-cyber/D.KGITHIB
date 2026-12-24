// TEXROUND-2312 (row 454; ?texround2312=old-quay): the desert quay's edges are one row of long coping stones, and its
// paving is 1.6 times as large (the owner's pick of two). The edges wore the quay's own block picture at two thirds of its
// size, two rows of bricks beside the blocks of the middle, so the quay read as strips of three sizes. The picture stays;
// only where it is read changes (uv): across the edge exactly one of its courses, along it at the same scale, so a stone
// keeps its shape. Used by desertquay2112.js (the ring) and desertd5.js (the arm).
import { layoutOf } from '../engine/textures.js';
import { texround } from '../engine/texround2312.js';
import { TILE } from './kit.js';
export const QUAY2312 = texround('quay');
export const paveTile = () => TILE.stone * (QUAY2312 ? 1.6 : 1);
let C = null;
const course = () => {   // the tallest whole course of the `stone` picture: [v at its foot, v at its top, its share of the picture]
  if (C) return C; const { N, blocks } = layoutOf('stone'); let b = null; for (const q of blocks) if (q[1] + q[3] < N - 1 && (!b || q[3] > b[3])) b = q;
  return (C = [1 - (b[1] + b[3]) / N, 1 - b[1] / N, b[3] / N]);
};
// the uv of a top quad's corner p, the quad `w` wide and longer than that
export function courseQuad(v, w) {
  const [v0, v1, s] = course(), X = v.map((p) => p[0]), Z = v.map((p) => p[2]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z), alongX = x1 - x0 > z1 - z0, T = w / s;
  return (p) => (alongX ? [p[0] / T, v0 + (v1 - v0) * (z1 - p[2]) / (z1 - z0)] : [p[2] / T, v0 + (v1 - v0) * (p[0] - x0) / (x1 - x0)]);
}
// a box `w` wide (x) laid along z: its top one course; its sides as they are
export function courseBox(g, w) {
  if (!QUAY2312) return g;
  const q = g.clone(), P = q.attributes.position, N = q.attributes.normal, U = q.attributes.uv, [v0, v1, s] = course(), T = w / s;
  for (let i = 0; i < P.count; i++) if (N.getY(i) > 0.5) U.setXY(i, P.getZ(i) / T, v0 + (v1 - v0) * (P.getX(i) / w + 0.5));
  U.needsUpdate = true; return q;
}
