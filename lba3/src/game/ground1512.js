// STONE-1512 (stone1512.js): STONE-1412's ground relief (ORDER-154's kit) on an island other than Citadel, a few pieces
// where the eye is: a lip of turf where a way's earth meets the grass (the terrain's own traced grass/earth line, its
// `lawn` attribute: LAWN-EDGES-2), now and then a tuft clump on the grass behind it, and pebble groups on the earth.
// All of it one merged geometry on the kits' shared vertex-colour material: one draw for the island on Balanced and
// above, none on Low (hidden by setRelief1512, from world.js's detail switch). No collider: every piece is lower than a
// step. Its own random stream: nothing else on the island moves.
import * as THREE from 'three';
import { geo613, mat613 } from './props613.js';
import { KEY154, EDGELIP } from './stone1412.js';
import { ST1512 } from './stone1512.js';
import { rng } from '../engine/math.js';
import { texMean } from '../engine/terrain.js';

const RELIEF = new Set();
let SHOW = true;
// world.js setDetail: on Low (the small detail off) the islands' relief is hidden, as Citadel's pools are
export function setRelief1512(on) { SHOW = !!on; for (const m of RELIEF) m.visible = SHOW; }

const _X = new THREE.Vector3(), _Y = new THREE.Vector3(), _Z = new THREE.Vector3(), _P = new THREE.Vector3();
// a piece's matrix: its x along a → b (scaled to their distance / len), laid on the ground across (`across` m either side)
function lay(H, ax, az, bx, bz, len, across, sy = 1, lift = 0) {
  const cx = (ax + bx) / 2, cz = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx;
  _X.set(bx - ax, H(bx, bz) - H(ax, az), bz - az).normalize();
  _Z.set(nx * 2 * across, H(cx + nx * across, cz + nz * across) - H(cx - nx * across, cz - nz * across), nz * 2 * across).normalize();
  _Y.crossVectors(_Z, _X).normalize(); _Z.crossVectors(_X, _Y).normalize();
  const m = new THREE.Matrix4().makeBasis(_X.multiplyScalar(L / len), _Y.multiplyScalar(sy), _Z);
  return m.setPosition(_P.set(cx, H(cx, cz) + 0.004 + lift, cz));
}

/**
 * terrain: the island's Terrain (its mesh's parent takes the relief, in the terrain's own coordinates).
 * opts: seed; clear(x, z, r) true where a piece may lie (the caller's keep-outs, colliders); n caps per kind
 * { lips, tufts, pebbles }; lipsOnly / pebblesOnly. Returns the counts placed, or null (off, no kit, no lawn line).
 */
export function relief1512(terrain, { seed = 1512, clear = () => true, n = {}, tufts = true, lips = true, pebbles = true } = {}) {
  if (!ST1512) return null;
  const t0 = performance.now();
  const geo = terrain.mesh?.userData?.full, A = geo?.attributes;
  const G = { edge: geo613(KEY154, 'pathEdge', { count: false }), peb: [geo613(KEY154, 'pebblesA', { count: false }), geo613(KEY154, 'pebblesC', { count: false })],
    tuftL: geo613(KEY154, 'grassTuftLow', { count: false }), tuftT: geo613(KEY154, 'grassTuftTall', { count: false }) };
  if (!A?.lawn || !G.edge) return null;
  const N = terrain.segs + 1, st = terrain.step, Q = 32767, LA = A.lawn.array, SP = A.splat.array, S2 = A.splat2.array;
  const H = (x, z) => terrain.heightAt(x, z);
  // the grid's values at x, z (the triangle's barycentric mix, as the shader interpolates them)
  const tri = (x, z) => {
    const gx = (x - terrain.x0) / st, gz = (z - terrain.z0) / st;
    if (gx < 0 || gz < 0 || gx >= terrain.segs || gz >= terrain.segs) return null;
    const i = Math.floor(gx), j = Math.floor(gz), fx = gx - i, fz = gz - j, a = j * N + i, b = a + 1, d = a + N, e = d + 1;
    return fx + fz < 1 ? [a, b, d, 1 - fx - fz, fx, fz] : [e, d, b, fx + fz - 1, 1 - fx, 1 - fz];
  };
  const at = (x, z) => {
    const T = tri(x, z); if (!T) return null;
    const [p, q, r, wp, wq, wr] = T, I = (arr, s, o) => arr[p * s + o] * wp + arr[q * s + o] * wq + arr[r * s + o] * wr;
    // [lawn distance (m, + grass, − earth), the earth's strength, grass, sand, rock, earth, paving]
    return [I(LA, 2, 0) / Q * 4, I(LA, 2, 1) / Q, I(SP, 4, 0), I(SP, 4, 1), I(SP, 4, 2), I(SP, 4, 3), I(S2, 1, 0)];
  };
  const R = rng(seed), lipM = [], tuftM = [], pebM = [[], []], cap = { lips: n.lips ?? 140, tufts: n.tufts ?? 50, pebbles: n.pebbles ?? 60 };
  const taken = new Map(), cell = (x, z) => Math.round(x / 1.3) + ',' + Math.round(z / 1.3);
  const free = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (taken.has((Math.round(x / 1.3) + a) + ',' + (Math.round(z / 1.3) + b))) { const [px, pz] = taken.get((Math.round(x / 1.3) + a) + ',' + (Math.round(z / 1.3) + b)); if (Math.hypot(px - x, pz - z) < 1.3) return false; } return true; };
  // plain ground: grass and earth only (no rock, sand or paving near), gentle
  const plain = (v) => v && v[4] < 0.05 && v[3] < 0.08 && v[6] < 0.05;
  const why = { lips: 0, tufts: 0, pebbles: 0, tried: 0 };
  const x0 = terrain.x0 + 2, z0 = terrain.z0 + 2, x1 = terrain.x0 + terrain.size - 2, z1 = terrain.z0 + terrain.size - 2;
  // the lawn's line: a jittered 1.5 m grid's points within 0.75 m of it, moved onto it along the distance's gradient
  const pts = [];
  for (let z = z0; z < z1; z += 1.5) for (let x = x0; x < x1; x += 1.5) pts.push([x + R() * 1.5, z + R() * 1.5, R()]);
  pts.sort((a, b) => a[2] - b[2]);   // (a random order: a cap takes pieces from all over the island)
  for (const [px, pz] of pts) {
    const v = at(px, pz); if (!v || Math.abs(v[0]) > 0.75 || v[1] < 0.6 || !plain(v)) continue;
    why.tried++;
    const e = 0.25, vx = at(px + e, pz), vz = at(px, pz + e); if (!vx || !vz) continue;
    let gx = (vx[0] - v[0]) / e, gz = (vz[0] - v[0]) / e; const gl = Math.hypot(gx, gz); if (gl < 0.5 || gl > 1.6) continue;   // (a clean straight line only)
    gx /= gl; gz /= gl;
    const ex = px - gx * v[0], ez = pz - gz * v[0], tx = -gz, tz = gx;   // (on the line; tangent; the grass on +g)
    const vE = at(ex, ez); if (!plain(vE)) continue;
    const ax = ex - tx * 0.75, az = ez - tz * 0.75, bx = ex + tx * 0.75, bz = ez + tz * 0.75, va = at(ax, az), vb = at(bx, bz);
    if (!va || !vb || Math.abs(va[0]) > 0.3 || Math.abs(vb[0]) > 0.3 || !plain(va) || !plain(vb)) continue;   // (the line straight over the piece's length)
    if (terrain.slopeAt(ex, ez) > 0.35 || Math.abs(H(ax, az) - H(bx, bz)) > 0.35) continue;
    if (!free(ex, ez) || !clear(ex, ez, 0.45) || !clear(ax, az, 0.2) || !clear(bx, bz, 0.2)) continue;
    if (lips && lipM.length < cap.lips) {
      // (the piece's +z, the earth's side, is right of a → b: a → b runs with the grass (+g) on its left)
      lipM.push(lay(H, ax, az, bx, bz, 1.5, 0.3)); taken.set(cell(ex, ez), [ex, ez]); why.lips++;
    }
    if (tufts && tuftM.length < cap.tufts && R() < 0.4) {
      const k = 0.7 + R() * 0.9, w = (R() - 0.5) * 1.2, x = ex + gx * k + tx * w, z = ez + gz * k + tz * w, a = R() * 6.28, vt = at(x, z);
      if (vt && vt[0] > 0.5 && plain(vt) && clear(x, z, 0.3)) { tuftM.push(lay(H, x - Math.cos(a) * 0.2, z - Math.sin(a) * 0.2, x + Math.cos(a) * 0.2, z + Math.sin(a) * 0.2, 0.4, 0.25, 0.85 + R() * 0.4)); why.tufts++; }
    }
  }
  // pebbles on the earth, well inside it, now and then
  if (pebbles) for (const [px, pz, r] of pts) {
    if (why.pebbles >= cap.pebbles) break;
    if (r > 0.25) continue;
    const v = at(px, pz); if (!v || v[0] > -1.0 || v[1] < 0.7 || v[4] > 0.05 || v[3] > 0.08 || v[6] > 0.05) continue;   // (not on sand or snow)
    if (terrain.slopeAt(px, pz) > 0.3 || !clear(px, pz, 0.3)) continue;
    const a = R() * 6.28; pebM[why.pebbles % 2].push(lay(H, px - Math.cos(a) * 0.2, pz - Math.sin(a) * 0.2, px + Math.cos(a) * 0.2, pz + Math.sin(a) * 0.2, 0.4, 0.2)); why.pebbles++;
  }
  // the kit's colours were made for Citadel's grass and earth: its green and its brown taken to this island's (the tiles'
  // means times the terrain's vertex colour along the line, linear light), each channel within 0.25–2.5×
  const CA = A.color?.array, vc = (x, z) => { const T = tri(x, z); if (!T || !CA) return [1, 1, 1]; const [p, q, r, wp, wq, wr] = T; return [0, 1, 2].map((c) => CA[p * 3 + c] * wp + CA[q * 3 + c] * wq + CA[r * 3 + c] * wr); };
  const vsum = [0, 0, 0]; let vn = 0;
  for (const m of lipM) { const e = new THREE.Vector3().setFromMatrixPosition(m), c = vc(e.x, e.z); for (let k = 0; k < 3; k++) vsum[k] += c[k]; vn++; }
  const vcol = vn ? vsum.map((v) => v / vn) : [1, 1, 1], mg = texMean(terrain.tex?.grass), md = texMean(terrain.tex?.dirt);
  const isG = (r, g, b) => g > r * 1.08 && g >= b;
  const kitMean = (geos, want) => { const s = [0, 0, 0]; let n = 0; for (const g of geos) { const C = g?.attributes.color; if (!C) continue; for (let i = 0; i < C.count; i++) { const c = [C.getX(i), C.getY(i), C.getZ(i)]; if (isG(...c) === want) { s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; } } } return n ? s.map((v) => v / n) : null; };
  const ratio = (t, k) => (t && k ? [0, 1, 2].map((c) => Math.min(2.5, Math.max(0.25, (t[c] * vcol[c]) / Math.max(1e-4, k[c])))) : [1, 1, 1]);
  const kG = ratio(mg, kitMean([G.edge, G.tuftL, G.tuftT], true)), kD = ratio(md, kitMean([G.edge], false));
  const kP = Math.min(1, Math.sqrt((kD[0] + kD[1] + kD[2]) / 3)), KP = [kP, kP, kP];   // (the pebbles: the kit's grey, darker on a darker earth)
  // one geometry: every piece's triangles in place, its colours as above
  const parts = [];
  const tuftG = G.tuftL && G.tuftT ? [G.tuftL, G.tuftT] : [];
  if (!EDGELIP) for (const m of lipM) parts.push([G.edge, m]);   // (EDGELIP-1612: no lip; ?edgelip=old)
  tuftM.forEach((m, i) => { if (tuftG.length) parts.push([tuftG[i % 2], m]); });
  pebM.forEach((L, k) => { for (const m of L) if (G.peb[k]) parts.push([G.peb[k], m]); });
  if (!parts.length) return { ...why, ms: +(performance.now() - t0).toFixed(1), tris: 0 };
  let nv = 0, ni = 0;
  for (const [g] of parts) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  const v3 = new THREE.Vector3(), nm = new THREE.Matrix3();
  let o = 0, oi = 0;
  for (const [g, m] of parts) {
    const P = g.attributes.position, Nn = g.attributes.normal, C = g.attributes.color; nm.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) {
      v3.fromBufferAttribute(P, i).applyMatrix4(m); pos.set([v3.x, v3.y, v3.z], (o + i) * 3);
      if (Nn) { v3.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize(); nrm.set([v3.x, v3.y, v3.z], (o + i) * 3); }
      if (C) { const r = C.getX(i), gg = C.getY(i), bb = C.getZ(i), K = g === G.peb[0] || g === G.peb[1] ? KP : g !== G.edge || isG(r, gg, bb) ? kG : kD;   // (a tuft: all of it as the grass)
        col.set(K ? [r * K[0], gg * K[1], bb * K[2]] : [r, gg, bb], (o + i) * 3); } else col.set([1, 1, 1], (o + i) * 3);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) idx[oi++] = g.index.getX(k) + o; else for (let k = 0; k < P.count; k++) idx[oi++] = o + k;
    o += P.count;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  out.setAttribute('color', new THREE.BufferAttribute(col, 3));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  out.computeBoundingSphere(); out.computeBoundingBox();
  const mesh = new THREE.Mesh(out, mat613());
  mesh.name = 'relief1512'; mesh.receiveShadow = true; mesh.castShadow = false; mesh.visible = SHOW;
  mesh.userData.g1512 = true;
  terrain.mesh.parent?.add(mesh);
  RELIEF.add(mesh);
  return { ...why, ms: +(performance.now() - t0).toFixed(1), tris: idx.length / 3, kG: kG.map((v) => +v.toFixed(2)), kD: kD.map((v) => +v.toFixed(2)) };
}

// a keep-out from the island's colliders (in the world, the terrain's own x, z plus ox, oz): nothing under or against a
// wall, a house, a crate or a step that stands over the ground
export const physicsClear = (physics, ox, oz, terrain) => (x, z, r) => {
  const h = terrain.heightAt(x, z), wx = x + ox, wz = z + oz;
  return !physics.near(wx, wz).some((c) => c.enabled && c.top > h + 0.05 && physics._inside(c, wx, wz, r + 0.1));
};
