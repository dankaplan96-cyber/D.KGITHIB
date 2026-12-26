// BEARDS-2412 (row 541): what the beards (beards2412.js) and the moustaches (moustache2412.js) share: a hair's sheet of locks
// is laid as rows of places on the model as loaded, in the triangles of the hair it takes the place of; no triangle, bone,
// material or byte more.
import { smooth, aoKey } from './sleeve2312.js';
export const lerp = (a, b, t) => a + (b - a) * t;
// a smooth line through [t, value] pairs (monotone cubic)
export const line = (K) => { const n = K.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  return (t) => { let i = 0; while (i < n - 2 && t > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], u = Math.min(1, Math.max(0, (t - K[i][0]) / h)), u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * K[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (3 * u2 - 2 * u3) * K[i + 1][1] + (u3 - u2) * h * m[i + 1]; }; };

export { smooth, aoKey };
export const num = (h) => parseInt(h.slice(1), 16), ink = (P, t) => (P.col[t * 9] << 16) | (P.col[t * 9 + 1] << 8) | P.col[t * 9 + 2];
// '3-5,9' as a list of triangles
export const list = (s) => (s || '').split(',').filter(Boolean).flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); });
// WHERE THE HAIR LIES ON THE SKIN is worked out beforehand (`over`, `cast` below: slow) and kept as a table in the file of the shape, in
// tenths of a millimetre; the game reads it in the same order. tests/beards2412.mjs works it out again (SEEK.on) and compares.
export const SEEK = { on: null };
export const seats = (name, T) => { let i = 0; const l = SEEK.on && (SEEK.on[name] ??= []); return l ? (f) => { const v = f(); l.push(Math.round(v * 1e4)); return v; } : () => T[name][i++] / 1e4; };

// the surface in front of a place: the farthest z over (x, y) of the triangles T
export function over(P, T) { const p = P.pos; return (x, y) => { let best = -Infinity; for (const t of T) { const i = t * 9, ax = p[i], ay = p[i + 1], bx = p[i + 3] - ax, by = p[i + 4] - ay, cx = p[i + 6] - ax, cy = p[i + 7] - ay, D = bx * cy - by * cx; if (D < 1e-12 && D > -1e-12) continue; const u = ((x - ax) * cy - (y - ay) * cx) / D, w = (bx * (y - ay) - by * (x - ax)) / D; if (u < -1e-6 || w < -1e-6 || u + w > 1.000001) continue; const z = p[i + 2] + u * (p[i + 5] - p[i + 2]) + w * (p[i + 8] - p[i + 2]); if (z > best) best = z; } return best; }; }

// the farthest hit of the triangles T from the place o in the direction d (as a length along d), or null
export function cast(P, T) { const p = P.pos; return (o, d) => { let best = null; for (const t of T) { const i = t * 9, ax = p[i], ay = p[i + 1], az = p[i + 2], ex = p[i + 3] - ax, ey = p[i + 4] - ay, ez = p[i + 5] - az, fx = p[i + 6] - ax, fy = p[i + 7] - ay, fz = p[i + 8] - az, px = d[1] * fz - d[2] * fy, py = d[2] * fx - d[0] * fz, pz = d[0] * fy - d[1] * fx, det = ex * px + ey * py + ez * pz; if (Math.abs(det) < 1e-14) continue;
  const x = o[0] - ax, y = o[1] - ay, z = o[2] - az, u = (x * px + y * py + z * pz) / det; if (u < -1e-6 || u > 1.000001) continue; const qx = y * ez - z * ey, qy = z * ex - x * ez, qz = x * ey - y * ex, w = (d[0] * qx + d[1] * qy + d[2] * qz) / det; if (w < -1e-6 || u + w > 1.000001) continue; const r = (fx * qx + fy * qy + fz * qz) / det; if (r > 0 && (best === null || r > best)) best = r; } return best; }; }

// a sheet of places: rows of [x, y, z, shade], neighbours joined; `round` closes it
export function sheet(M, R, round = false) { const o = M.v.length, n = R[0].length; for (const r of R) for (const q of r) M.v.push(q); for (let i = 0; i < R.length - 1; i++) for (let k = 0; k < (round ? n : n - 1); k++) { const a = o + i * n + k, b = o + i * n + ((k + 1) % n), c = a + n, d = b + n; M.f.push([a, c, b], [b, c, d]); } }

// the sheet M ({ v: [x, y, z, shade], f: [a, b, c] }) in the triangles from `from` on, `n` of them, that are this hair's already (its colour, all on
// one bone), then in those of `more`, which get the same; lit as one round surface (the faces that meet at a place, by their size). The
// ones left over are nothing (all three corners in one hidden place). Written into the model's own arrays when it has some (`own`)
export function lay(P0, M, [from, n], more = [], hide = null) {
  if (M.f.length > n + more.length) throw new Error('beards2412: ' + M.f.length + ' triangles in ' + (n + more.length));
  const P = P0.own ? { ...P0 } : { ...P0, pos: new Float64Array(P0.pos), nrm: new Float64Array(P0.nrm), col: P0.col.slice(), si: P0.si.slice(), sw: P0.sw.slice(), aoMap: P0.aoMap && new Map(P0.aoMap) };
  const V = M.v, F = M.f, at = new Map(), of = new Uint16Array(V.length), G = new Float64Array(V.length * 3), rest = hide || V[F[0][0]], { pos, nrm, col, si, sw, aoMap } = P;
  for (let i = 0; i < V.length; i++) { const q = V[i], k = (Math.round(q[0] * 5000) * 40009 + Math.round(q[1] * 5000)) * 40009 + Math.round(q[2] * 5000), j = at.get(k); if (j === undefined) at.set(k, (of[i] = i)); else of[i] = j; }
  for (const f of F) { const A = V[f[0]], B = V[f[1]], D = V[f[2]], u0 = B[0] - A[0], u1 = B[1] - A[1], u2 = B[2] - A[2], v0 = D[0] - A[0], v1 = D[1] - A[1], v2 = D[2] - A[2], x = u1 * v2 - u2 * v1, y = u2 * v0 - u0 * v2, z = u0 * v1 - u1 * v0; for (const i of f) { const g = of[i] * 3; G[g] += x; G[g + 1] += y; G[g + 2] += z; } }
  for (let i = 0; i < V.length; i++) if (of[i] === i) { const g = i * 3, l = Math.sqrt(G[g] * G[g] + G[g + 1] * G[g + 1] + G[g + 2] * G[g + 2]) || 1; G[g] /= l; G[g + 1] /= l; G[g + 2] /= l; }
  for (let j = 0; j < n + more.length; j++) { const t = j < n ? from + j : more[j - n], f = F[j]; let e = t * 9;
    for (let i = 0; i < 3; i++, e += 3) { const q = f ? V[f[i]] : rest; pos[e] = Math.fround(q[0]); pos[e + 1] = Math.fround(q[1]); pos[e + 2] = Math.fround(q[2]); if (f) { const g = of[f[i]] * 3; nrm[e] = G[g]; nrm[e + 1] = G[g + 1]; nrm[e + 2] = G[g + 2]; } else { nrm[e] = nrm[e + 1] = 0; nrm[e + 2] = 1; } }
    if (j >= n) { col.copyWithin(t * 9, from * 9, from * 9 + 9); si.copyWithin(t * 12, from * 12, from * 12 + 12); sw.copyWithin(t * 12, from * 12, from * 12 + 12); } }
  if (aoMap) { for (const q of V) aoMap.set(aoKey([Math.fround(q[0]), Math.fround(q[1]), Math.fround(q[2])]), q[3] ?? 1); if (hide) aoMap.set(aoKey(hide.map(Math.fround)), 1); }
  return P;
}
