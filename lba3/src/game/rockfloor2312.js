// TEXROUND-2312: a cave's rock floor drawn as rock (the floors were closed five-sided rings, one over the other, so they
// read as scribbles). Parts of a painter: they draw into the picture the floor already has, no new texture. Every shape
// goes over the picture's edge and comes in again on the other side, so the repeat has no seam.
// (?texround2312=old-caves: the rings)
//   r: the painter's own random numbers, 0…1
import { texround } from '../engine/texround2312.js';
export const CAVES2312 = texround('caves');
const wrap = (x, W, H, f) => { for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { x.save(); x.translate(ox, oy); f(); x.restore(); } };
const line = (x, P, color, w0, w1, dx = 0, dy = 0) => {
  x.strokeStyle = color; x.lineCap = 'round';
  for (let j = 1; j < P.length; j++) { x.lineWidth = w0 + (w1 - w0) * (j / P.length); x.beginPath(); x.moveTo(P[j - 1][0] + dx, P[j - 1][1] + dy); x.lineTo(P[j][0] + dx, P[j][1] + dy); x.stroke(); }
};

// broad worn faces of the rock, a shade lighter or darker, no outline
export function rockFaces(x, W, H, r, { n = 16, a = 0.045 } = {}) {
  for (let i = 0; i < n; i++) {
    const px = r() * W, py = r() * H, k = 6 + Math.floor(r() * 3), rad = 50 + r() * 70, P = [];
    for (let j = 0; j < k; j++) { const t = (j / k) * Math.PI * 2, q = rad * (0.7 + r() * 0.4); P.push([px + Math.cos(t) * q, py + Math.sin(t) * q * 0.8]); }
    const c = `rgba(${r() < 0.5 ? '255,250,240' : '0,0,0'},${a})`;
    wrap(x, W, H, () => { x.fillStyle = c; x.beginPath(); for (const [u, v] of P) x.lineTo(u, v); x.closePath(); x.fill(); });
  }
}

// a few long cracks that wander and thin out; lit: the light on their lower lip
export function rockCracks(x, W, H, r, { n = 6, dark = 'rgba(15,15,25,0.42)', lit = '' } = {}) {
  for (let i = 0; i < n; i++) {
    let px = r() * W, py = r() * H, a = r() * 6.28; const P = [[px, py]];
    for (let j = 0; j < 9; j++) { a += (r() - 0.5) * 1.1; px += Math.cos(a) * (14 + r() * 16); py += Math.sin(a) * (14 + r() * 16); P.push([px, py]); }
    wrap(x, W, H, () => { line(x, P, dark, 2.4, 0.6); if (lit) line(x, P, lit, 1.3, 0.5, 0.4, 1.7); });
  }
}

// broken slabs that share their joints: m × m stones, each its own faint tone; some joints run only part of the way
export function rockSlabs(x, W, H, r, { m = 4, dark = 'rgba(15,15,25,0.34)', lit = '', tone = 0.04, open = 0.45 } = {}) {
  const S = []; for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) S.push([(i + 0.18 + r() * 0.64) * W / m, (j + 0.18 + r() * 0.64) * H / m]);
  const joints = [];
  for (let a = 0; a < S.length; a++) {
    const [ax, ay] = S[a]; let P = [[ax - W, ay - H, -1], [ax + W, ay - H, -1], [ax + W, ay + H, -1], [ax - W, ay + H, -1]];   // (the third number: the stone beyond the side that starts here)
    for (let b = 0; b < S.length; b++) for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) {
      if (b === a && !ox && !oy) continue; const bx = S[b][0] + ox, by = S[b][1] + oy, nx = bx - ax, ny = by - ay, d = (bx * bx + by * by - ax * ax - ay * ay) / 2, Q = [];
      for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], sp = p[0] * nx + p[1] * ny - d, sq = q[0] * nx + q[1] * ny - d;
        if (sp <= 0) Q.push(p); if (sp <= 0 !== sq <= 0) { const t = sp / (sp - sq); Q.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, sp <= 0 ? b : p[2]]); } }
      P = Q; if (P.length < 3) break;
    }
    const c = `rgba(${r() < 0.5 ? '255,250,240' : '0,0,0'},${(tone * (0.4 + r() * 0.8)).toFixed(3)})`;
    wrap(x, W, H, () => { x.fillStyle = c; x.beginPath(); for (const [u, v] of P) x.lineTo(u, v); x.closePath(); x.fill(); });
    for (let k = 0; k < P.length; k++) if (P[k][2] > a) joints.push([P[k], P[(k + 1) % P.length]]);   // (each joint once)
  }
  for (let [p, q] of joints) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(L / 16)); if (L < 6) continue; if (r() < 0.5) [p, q] = [q, p];
    const end = r() < open ? 0.35 + r() * 0.4 : 1, P = []; for (let j = 0; j <= n; j++) { const t = (j / n) * end, w = j && (j < n || end < 1) ? (r() - 0.5) * 7 : 0; P.push([p[0] + (q[0] - p[0]) * t - (q[1] - p[1]) / L * w, p[1] + (q[1] - p[1]) * t + (q[0] - p[0]) / L * w]); }
    wrap(x, W, H, () => { line(x, P, dark, 2.1, end < 1 ? 0.5 : 1.7); if (lit) line(x, P, lit, 1.2, 0.8, 0.4, 1.7); });
  }
}
