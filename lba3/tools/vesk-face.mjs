// P151 (the user, 27.11: Vesk by the harbour rail, seen from the side: "the face (eye, nose, mouth, beard) sits as a separate
// plate in front of a split head — the face layer and the skull do not meet"). Vesk's head in assets/poly/vesk.json, as
// tools/blender/cast_poly.py build_vesk now builds it (the same three changes, under P151 there), without Blender:
//   1. the chin: the long sharp chin is a cone whose top ring (r 7 cm) stood up to 1.5 cm out of the egg of his head in
//      front, its flat top a shelf under the nose — from the side a plate on the face. The top ring and its cap are taken
//      into the egg (each point drawn in toward the egg's centre to 94 % of its size): the chin comes out of the head.
//   2. the talking mouth: a lens laid 9 mm in front of the chin's facet (the facet lies inside the cone's circle it was
//      measured on). Set back onto the chin as it is now: its back 1 mm over the chin's surface.
//   3. the crest: a fin swept back over his crown, its foot 2.8 cm over the skull from the forehead back (sky between:
//      the head looked split). Its foot is now in the skull over the crown, the fin still sweeping back behind.
// Run: node tools/vesk-face.mjs [assets/poly/vesk.json]  (idempotent: every point is set from the design, not moved by a step)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const FILE = process.argv[2] || fileURLToPath(new URL('../assets/poly/vesk.json', import.meta.url));
const P = JSON.parse(fs.readFileSync(FILE, 'utf8'));
const headY = 1.68, C = [0, headY + 0.16, 0.07], R = [0.085, 0.145, 0.1];   // (build_vesk: c, the egg's radii)
const E = (x, y, z) => ((x - C[0]) / R[0]) ** 2 + ((y - C[1]) / R[1]) ** 2 + ((z - C[2]) / R[2]) ** 2;
const nt = P.pos.length / 9;
const V = (v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
const setV = (v, p) => { P.pos[v * 3] = +p[0].toFixed(5); P.pos[v * 3 + 1] = +p[1].toFixed(5); P.pos[v * 3 + 2] = +p[2].toFixed(5); };
const near = (a, b, e = 2e-3) => Math.abs(a[0] - b[0]) < e && Math.abs(a[1] - b[1]) < e && Math.abs(a[2] - b[2]) < e;
// the pieces, by what they are made of: the chin (skin, its tip at y 1.64, its top ring round y 1.78 in front of the neck),
// the crest (its own colour)
const skin = '169,156,198', crestC = '90,74,138';
const triCol = (t) => P.col.slice(t * 9, t * 9 + 3).join(',');
const chinTris = [], crestTris = [];
for (let t = 0; t < nt; t++) {
  const vs = [0, 1, 2].map((j) => V(t * 3 + j));
  if (triCol(t) === crestC) crestTris.push(t);
  else if (triCol(t) === skin && vs.every((p) => p[1] > 1.63 && p[1] < 1.81 && p[2] > 0.04 && Math.abs(p[0]) < 0.075) && vs.some((p) => p[1] < 1.66)) chinTris.push(t);
}
// (the chin's cone: its tip cap's triangles reach y < 1.66; its side triangles each touch the tip ring; its top cap is the
//  ring's 8 points round (0, 1.78, 0.11) — found by the ring's points)
const top = []; for (const t of chinTris) for (let j = 0; j < 3; j++) { const p = V(t * 3 + j); if (p[1] > 1.76) top.push(p); }
for (let t = 0; t < nt; t++) { if (chinTris.includes(t) || triCol(t) !== skin) continue; const vs = [0, 1, 2].map((j) => V(t * 3 + j)); if (vs.every((p) => top.some((q) => near(p, q)) || near(p, [0, 1.78, 0.11]))) chinTris.push(t); }
// 1. the chin's top ring and cap into the egg (94 % of its size along the line to its centre; a point already inside stays)
let movedChin = 0;
for (const t of chinTris) for (let j = 0; j < 3; j++) {
  const v = t * 3 + j, p = V(v);
  if (p[1] < 1.76) continue;
  const e = E(...p); if (e <= 0.94 + 2e-3) continue;
  const k = Math.sqrt(0.94 / e);
  setV(v, [C[0] + (p[0] - C[0]) * k, C[1] + (p[1] - C[1]) * k, C[2] + (p[2] - C[2]) * k]); movedChin++;
}
// 3. the crest: its four points along the fin (build_vesk pts), the foot of the two middle ones set in the skull
const c = C, PTS0 = [[c[1] + 0.1, c[2] + 0.05], [c[1] + 0.17, c[2] - 0.02], [c[1] + 0.17, c[2] - 0.12], [c[1] + 0.08, c[2] - 0.2]];
const PTS1 = [PTS0[0], [c[1] + 0.137, c[2] - 0.02], [c[1] + 0.06, c[2] - 0.11], PTS0[3]];
let movedCrest = 0;
for (const t of crestTris) for (let j = 0; j < 3; j++) {
  const v = t * 3 + j, p = V(v);
  // which point and which of its three: the two feet (x ∓ 0.012, y, z) or the ridge (0, y + 0.05, z − 0.02)
  for (let i = 0; i < 4; i++) for (const [dx, dy, dz] of [[-0.012, 0, 0], [0.012, 0, 0], [0, 0.05, -0.02]]) {
    const src = [dx, PTS0[i][0] + dy, PTS0[i][1] + dz], dst = [dx, PTS1[i][0] + dy, PTS1[i][1] + dz];
    if (near(p, src) || near(p, dst)) { if (!near(p, dst, 1e-5)) { setV(v, dst); movedCrest++; } }
  }
}
// 2. the talking mouth onto the chin's surface as it is now: its lens's points, each traced back along −z to the chin; the
//    pivot set so the nearest is 1 mm over it
const T = chinTris.map((t) => [0, 1, 2].map((j) => V(t * 3 + j)));
function hitZ(x, y) {   // the chin's front-most z at (x, y), or null
  let best = null;
  for (const [a, b, d] of T) {
    const den = (b[1] - d[1]) * (a[0] - d[0]) + (d[0] - b[0]) * (a[1] - d[1]); if (Math.abs(den) < 1e-12) continue;
    const l1 = ((b[1] - d[1]) * (x - d[0]) + (d[0] - b[0]) * (y - d[1])) / den, l2 = ((d[1] - a[1]) * (x - d[0]) + (a[0] - d[0]) * (y - d[1])) / den, l3 = 1 - l1 - l2;
    if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
    const z = l1 * a[2] + l2 * b[2] + l3 * d[2]; if (best == null || z > best) best = z;
  }
  return best;
}
const M = P.mouths[0];
let need = -Infinity;
for (let i = 0; i < M.pos.length; i += 3) {
  const x = M.pivot[0] + M.pos[i], y = M.pivot[1] + M.pos[i + 1] * M.rest, z = M.pivot[2] + M.pos[i + 2], s = hitZ(x, y);
  if (s != null) need = Math.max(need, s + 0.001 - (z - M.pivot[2]));
}
const pz0 = M.pivot[2];
if (Number.isFinite(need)) M.pivot[2] = +need.toFixed(5);
fs.writeFileSync(FILE, JSON.stringify(P));
console.log(`vesk: chin ${chinTris.length} triangles, ${movedChin} points taken into the head; crest ${crestTris.length} triangles, ${movedCrest} points set on the skull; mouth pivot z ${pz0} → ${M.pivot[2]}`);
