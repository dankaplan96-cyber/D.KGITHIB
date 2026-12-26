// TEX-2612 (row 548): the School of Magic's stone face as one carved stone, and its door. The shapes are desertold.js's own,
// where they were (row 504's approved face); here is only what lies on them: the chisel's strokes along each form (up the
// nose, round the cheeks, along the brows), the soft shade where two forms meet, light on the worn edges, and three cracks.
import * as THREE from 'three';
import { TEX2612, lay2612, shade2612 } from '../engine/tex2612.js';

const M = 2.4;   // (the chisel tile: metres to its repeat; its strokes run along u)
const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// the face's forms as ellipsoids in its own frame: (u along the face, y over the sill, v out of the wall), half sizes
const FORMS = (w) => ({ face: [0, 4.3, -0.35, w / 2 - 0.65, 4.0, 1.45], brow: [0, 6.4, -0.15, w / 2 + 0.15, 1.7, 1.3], cheekL: [-1.75, 3.9, 0.75, 0.9, 1.25, 0.55], cheekR: [1.75, 3.9, 0.75, 0.9, 1.25, 0.55] });

// f(u, v) → [x, z] on the island, g the sill
export function maskCut(S, B, mat, f, g) {
  const E = FORMS(S.w);
  // how open to the sky and the yard a place is: darker close to another form, darker under the brows
  const open = (skip, u, y, v) => {
    let k = 1; for (const [n, [a, b, c, p, q, r]] of Object.entries(E)) { if (n === skip) continue; const d = Math.hypot((u - a) / p, (y - b) / q, (v - c) / r); k = Math.min(k, 0.6 + 0.4 * sm(0.92, 1.35, d)); }
    return k * (1 - 0.22 * Math.max(0, 1 - Math.abs(y - 6.05) / 0.5) * sm(2.9, 2.2, Math.abs(u))) * (0.82 + 0.18 * sm(0, 1.4, y));
  };
  const round = (R, a) => (x, y, z) => { const u = Math.atan2(x, Math.abs(z) + 1e-3) * R[0] * 0.9, v = y * R[1], c = Math.cos(a), s = Math.sin(a); return [(u * c + v * s) / M, (v * c - u * s) / M]; };
  const form = (n, g0, sx = 1, sy = 1, sz = 1, s2 = 1) => {
    if (n === 'face' || n === 'brow' || n === 'cheek') {
      const k = n === 'cheek' ? (s2 < 0 ? 'cheekL' : 'cheekR') : n, [a, b, c] = E[k];
      return lay2612(g0, round([sx, sy], n === 'cheek' ? s2 * 0.55 : n === 'face' ? 0.12 : 0), (x, y, z) => open(k, a + x * sx, b + y * sy, c + z * sz));
    }
    if (n === 'ridge') return lay2612(g0, (x, y, z) => [x / M, (y * 0.9 - z) / M + 0.3], (x, y, z, nx, ny, nz) => (Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz)) < 0.93 ? 1.16 : 1) * (ny < -0.5 ? 0.72 : 1));   // (along the brow; its worn edges paler)
    if (n === 'nose') return lay2612(g0, (x, y, z) => [y / M, (Math.abs(x) - Math.abs(z)) * 0.75 / M + 0.1], (x, y) => 0.86 + 0.22 * sm(1.1, -0.9, y));   // (up its length)
    if (n === 'tip') return lay2612(g0, (x, y, z) => [y / M, (x + z) / M], () => 1);
    return lay2612(g0, (x, y, z) => [y / M, (x + z * Math.sign(x || 1)) / M], (x, y, z, nx, ny, nz) => (0.76 + 0.26 * sm(-1.4, 0.4, y)) * (Math.max(Math.abs(nx), Math.abs(ny), Math.abs(nz)) < 0.93 ? 1.1 : 1));   // the chin, down its sides
  };
  // the cracks: broken lines that open in the middle and close at both ends, each a dark wedge with a worn pale lip below
  const cracks = () => {
    const P = [], C = [], on = (k, u, y) => { const [a, b, c, p, q, r] = E[k]; const t = 1 - ((u - a) / p) ** 2 - ((y - b) / q) ** 2; return c + r * Math.sqrt(Math.max(0, t)); };
    for (const [k, w, L] of [['brow', 0.034, [[0.62, 7.95], [0.5, 7.66], [0.6, 7.48], [0.34, 7.14], [0.4, 6.96], [0.2, 6.55], [0.24, 6.2]]], ['cheekR', 0.028, [[2.42, 4.7], [2.2, 4.42], [2.24, 4.2], [1.96, 3.82], [2.0, 3.6], [1.78, 3.2]]], ['face', 0.026, [[-0.82, 3.7], [-0.66, 3.46], [-0.72, 3.26], [-0.5, 2.98]]]]) {
      const n = L.length, side = (i, d, out) => { const [u0, y0] = L[Math.max(0, i - 1)], [u1, y1] = L[Math.min(n - 1, i + 1)], l = Math.hypot(u1 - u0, y1 - y0), u = L[i][0] + (y1 - y0) / l * d, y = L[i][1] - (u1 - u0) / l * d, v = on(k, u, y) + out, [x, z] = f(u, v); return [x, g + y, z]; };
      const W = (i) => w * Math.sin(Math.PI * i / (n - 1)) ** 0.7 * (i % 2 ? 1 : 0.7);
      for (let i = 0; i + 1 < n; i++) for (const [a, b, t] of [[-1, 1, 0.3], [1, 1.8, 1.2]]) {   // (the wedge, the lip)
        const q = [side(i, W(i) * a, 0.03), side(i, W(i) * b, 0.03), side(i + 1, W(i + 1) * b, 0.03), side(i + 1, W(i + 1) * a, 0.03)];
        for (const j of [0, 1, 2, 0, 2, 3]) { P.push(q[j]); C.push(t); }
      }
    }
    const G = new THREE.BufferGeometry(), I = []; const A = new THREE.Vector3(), Bv = new THREE.Vector3(), out = new THREE.Vector3(...(([x, z]) => [x - f(0, 0)[0], 0, z - f(0, 0)[1]])(f(0, 1)));
    for (let t = 0; t < P.length; t += 3) { A.set(...P[t + 1]).sub(Bv.set(...P[t])); const e = new THREE.Vector3(...P[t + 2]).sub(Bv); I.push(...(A.cross(e).dot(out) > 0 ? [t, t + 1, t + 2] : [t, t + 2, t + 1])); }
    G.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(P.flatMap(() => out.toArray()), 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap(([x, y]) => [x / M, y / M]), 2)); G.setAttribute('color', new THREE.Float32BufferAttribute(C.flatMap((c) => [c, c, c]), 3)); G.setIndex(I);
    B.add(G, mat, 0, 0, 0);
  };
  return { form, cracks };
}

// the leaf's picture whole on a door's front, 1.6 x 2.3 m (and mirrored on its back; the thin sides take its planks)
export const doorLeaf = (g) => lay2612(g, (x, y, z) => [(x + 0.8 + (Math.abs(x) > 0.795 ? z : 0)) / 1.6, (y + 1.15) / 2.3]);
// a jamb or a lintel in large dressed stones: one stone to a course (0.6 m) up a jamb, two or three along a lintel
export const bigStones = (g, flat = false) => (!TEX2612 ? g : flat ? lay2612(g, (x, y, z) => [(x + 0.3) / 3, (y + 0.3 + z * 0.4) / 1.8]) : lay2612(g, (x, y, z) => [(0.86 + x * 0.7 + z * 0.3) / 3, (y + 1.2) / 1.8]));
