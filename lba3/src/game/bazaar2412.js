// BAZAAR-2412 (docs/lba-maturity/FEEDBACK-REGISTRY.md row 546; ?bazaar2412=old, read in desert1812/kesh.js). The owner on v251:
// "the stall is too small for the elephant and it looks bad". The two 1.5 m stalls with a flat plane each over them, at the
// height of his forehead, are one stall made to his size: 4.6 by 3.3 m, the canvas 2.75 m over the counter and 3.3 m at the
// back, striped, with its thickness, its sag and a scalloped edge; four posts and their beams; a counter with a top and
// panels; a shelf of jars and rolled cloth behind him; the board over the ridge. Colliders and the camera's shapes with it.
//   buildBazaar(P)   desertpolish1.js, in place of its own; P its shared things
import * as THREE from 'three';
import { tm, pm, bbox, cyl, cached, lathe } from './kit.js';

const TOP = { front: 2.75, back: 3.3 };
// half of the canvas (side -1 west, 1 east), w wide in all, d deep: about its own middle; striped, sagging between the beams
function canvasGeo(w, d, side) {
  const P = [], C = [], I = [], A = new THREE.Color('#2f7a9a'), K = new THREE.Color('#f2e6c8'), S = 5, L = 6, x0 = side < 0 ? -w / 2 : 0, sw = w / 2 / S;
  const quad = (a, b, c, e, col) => { const o = P.length / 3; for (const p of [a, b, c, e]) { P.push(...p); C.push(col.r, col.g, col.b); } I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  const y = (u) => (TOP.back - TOP.front) * (0.5 - u) - 0.09 * Math.sin(Math.PI * u), z = (u) => (u - 0.5) * d;
  for (let s = 0; s < S; s++) {
    const a = x0 + s * sw - side * w / 4, b = a + sw, col = (s + (side < 0 ? 1 : 0)) % 2 ? A : K;
    for (let l = 0; l < L; l++) { const u = l / L, v = (l + 1) / L; for (const [t, f] of [[0.02, 1], [-0.02, -1]]) f > 0 ? quad([a, y(u) + t, z(u)], [a, y(v) + t, z(v)], [b, y(v) + t, z(v)], [b, y(u) + t, z(u)], col) : quad([b, y(u) + t, z(u)], [b, y(v) + t, z(v)], [a, y(v) + t, z(v)], [a, y(u) + t, z(u)], col); }
    // (the edge hanging at the front: a tongue a stripe)
    const yf = y(1), zf = z(1), m = (a + b) / 2, h = 0.24; for (const [f, dz] of [[1, 0.02], [-1, -0.01]]) { const q = [[a, yf + 0.02, zf + dz], [a, yf - h * 0.6, zf + dz], [b, yf - h * 0.6, zf + dz], [b, yf + 0.02, zf + dz]]; quad(...(f > 0 ? q : q.reverse()), col);
      const o = P.length / 3; for (const p of f > 0 ? [[a, yf - h * 0.6, zf + dz], [m, yf - h, zf + dz], [b, yf - h * 0.6, zf + dz]] : [[b, yf - h * 0.6, zf + dz], [m, yf - h, zf + dz], [a, yf - h * 0.6, zf + dz]]) { P.push(...p); C.push(col.r, col.g, col.b); } I.push(o, o + 1, o + 2); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  return g;
}

export function buildBazaar({ R, B, W, M, Z, g, group, solid, solids, occBox, near, fade, spots, reads }) {
  const cx = (Z.x0 + Z.x1) / 2, cz = (Z.z0 + Z.z1) / 2, w = Z.x1 - Z.x0, d = Z.z1 - Z.z0;
  const wood = tm('wood', { color: '#d2a068' }), post = tm('wood', { color: '#a87446' }), board = tm('wood', { color: '#e2b67c' }), cloths = ['#8a3a5a', '#3a6a8a', '#c8803a'].map((c) => pm(c, 0.9));
  const put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => B.add(geo, m, x, g + y, z, rx, ry, rz);
  // the canvas, in two halves that fade while they hide him or the trader (awningfade.js)
  for (const s of [-1, 1]) {
    const cv = new THREE.Mesh(canvasGeo(w + 0.5, d + 0.7, s), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }));
    cv.name = 'bazaar awning ' + (s < 0 ? 0 : 1); cv.position.set(cx + s * (w + 0.5) / 4, g + (TOP.front + TOP.back) / 2, cz + 0.15); cv.castShadow = cv.receiveShadow = true; cv.userData.keep = true; group.add(cv); fade?.(cv);
  }
  // four posts on stone feet, the beams under the canvas
  const slope = Math.atan2(TOP.back - TOP.front, d + 0.7), yAt = (z) => TOP.front + (TOP.back - TOP.front) * (1 - (z - (cz + 0.15 - (d + 0.7) / 2)) / (d + 0.7));
  for (const x of [Z.x0 + 0.1, Z.x1 - 0.1]) {
    for (const z of [Z.z1 - 0.1, Z.z0 + 0.14]) { const h = yAt(z) - 0.12; put(bbox(0.15, h, 0.15, 0.02, 1), post, x, h / 2, z); put(bbox(0.3, 0.16, 0.3, 0.03, 1), M.grey, x, 0.08, z); }
    put(bbox(0.1, 0.12, d + 0.3, 0.02, 1), post, x, yAt(cz) - 0.19, cz, slope);
  }
  for (const z of [Z.z1 - 0.1, Z.z0 + 0.14]) put(bbox(w + 0.1, 0.13, 0.12, 0.02, 1), post, cx, yAt(z) - 0.19, z);
  // the counter: its body in panels, a top over its front
  const tz = Z.z1 - 0.6, cw = w - 0.36;
  put(bbox(cw, 0.86, 0.62, 0.02, 1), wood, cx, 0.43, tz); put(bbox(cw + 0.1, 0.08, 0.86, 0.02, 1), board, cx, 0.9, tz + 0.02);
  put(bbox(cw + 0.02, 0.1, 0.66, 0.02, 1), post, cx, 0.05, tz);
  for (let k = 0; k <= 4; k++) put(bbox(0.1, 0.78, 0.05, 0.01, 1), post, cx - cw / 2 + 0.05 + k * (cw - 0.1) / 4, 0.45, tz + 0.325);
  // the sides to the height of the counter, the back boarded to 2.1 m with its shelf
  for (const x of [Z.x0 + 0.1, Z.x1 - 0.1]) { put(bbox(0.06, 0.95, d - 1.0, 0.01, 1), wood, x, 0.475, (Z.z0 + tz) / 2); put(bbox(0.12, 0.07, d - 1.0, 0.01, 1), post, x, 0.97, (Z.z0 + tz) / 2); }
  put(bbox(w - 0.2, 2.1, 0.08, 0.02, 1), wood, cx, 1.05, Z.z0 + 0.12); for (const y of [0.12, 2.12]) put(bbox(w - 0.1, 0.12, 0.12, 0.02, 1), post, cx, y, Z.z0 + 0.12);
  put(bbox(w - 0.5, 0.06, 0.34, 0.01, 1), board, cx, 1.55, Z.z0 + 0.32);
  const jar = cached('bz24-jar', () => lathe([[0.01, 0], [0.12, 0.02], [0.16, 0.16], [0.1, 0.32], [0.12, 0.38], [0.1, 0.38]], 8, 0));
  for (let k = 0; k < 4; k++) put(jar, [M.clay, M.clay2][k % 2], cx - 1.8 + k * 0.42, 1.58, Z.z0 + 0.34);
  for (let k = 0; k < 5; k++) put(cyl(0.1, 0.1, 0.3, 8), cloths[k % 3], cx + 0.55 + (k < 3 ? k * 0.23 : 0.115 + (k - 3) * 0.23), k < 3 ? 1.68 : 1.86, Z.z0 + 0.34, Math.PI / 2);
  // the goods: the pump's spares on the west half (R.dp1Gears: sold while the pump first runs), jars and cloth on the east
  const G4 = new THREE.Group(); G4.name = 'dp1 gears'; group.add(G4);
  const gear = cached('bz24-gear', () => { const s = new THREE.Shape(); for (let k = 0; k <= 40; k++) { const a = k / 40 * Math.PI * 2, r = Math.floor(k / 2) % 2 ? 0.25 : 0.2; s[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } const o = new THREE.Path(); o.absarc(0, 0, 0.06, 0, 7, true); s.holes.push(o); return new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: false }).rotateX(-Math.PI / 2); });
  for (const [dx, dz, ry] of [[-1.75, 0.05, 0.2], [-1.2, -0.08, 0.7], [-0.68, 0.08, 0.1]]) { const m = new THREE.Mesh(gear, M.iron); m.position.set(cx + dx, g + 0.945, tz + dz); m.rotation.y = ry; m.castShadow = true; G4.add(m); }
  const sh = new THREE.Mesh(cyl(0.05, 0.05, 1.0, 8), M.brass); sh.position.set(cx - 1.2, g + 0.99, tz + 0.33); sh.rotation.z = Math.PI / 2; G4.add(sh); R.dp1Gears = G4;
  for (const [dx, dz, k] of [[0.55, 0.12, 0], [0.92, -0.1, 1], [1.25, 0.14, 0]]) put(jar, [M.clay, M.clay2][k], cx + dx, 0.94, tz + dz);
  for (let k = 0; k < 3; k++) put(bbox(0.46 - k * 0.03, 0.07, 0.4, 0.02, 1), cloths[k], cx + 1.75, 0.975 + k * 0.07, tz);
  put(bbox(0.5, 0.6, 0.36, 0.08, 1), pm('#c9ab78', 0.95), Z.x0 + 0.5, 0.3, Z.z0 + 0.42);   // (a sack in the back corner)
  // the board over the ridge, on two short posts
  for (const s of [-0.85, 0.85]) put(bbox(0.08, 0.75, 0.08, 0.01, 1), post, cx + s, TOP.back + 0.2, Z.z0 + 0.12);
  spots.push([cx, g + TOP.back + 0.38, Z.z0 + 0.18, 0, 2.0, 3]);
  // what stops him, as before: the counter, the sides, the back wall, the posts; and the camera's shapes
  const see = { noStand: true, seeThrough: true, camSkip: true };
  solid({ type: 'box', x: cx, z: tz, hw: w / 2, hd: 0.45, top: g + 2.0, ...see });
  for (const x of [Z.x0 + 0.1, Z.x1 - 0.1]) solid({ type: 'box', x, z: (tz + Z.z0 + 0.2) / 2, hw: 0.08, hd: (tz - Z.z0 - 0.2) / 2, top: g + 2.0, ...see });
  solids.push({ x: cx, z: (Z.z0 + tz + 0.45) / 2, hw: w / 2, hd: (tz + 0.45 - Z.z0) / 2 });   // (an old save behind the counter loads in the square)
  solid({ type: 'box', x: cx, z: Z.z0 + 0.12, hw: w / 2, hd: 0.13, top: g + 2.2, block: true });
  occBox('bazaar wall', Z.x0, Z.x1, Z.z0, Z.z0 + 0.25, g - 0.2, g + 2.2);
  occBox('bazaar awnings', Z.x0 - 0.25, Z.x1 + 0.25, cz + 0.15 - (d + 0.7) / 2, cz + 0.15 + (d + 0.7) / 2, g + 2.45, g + 3.35, near(Z.x0 - 0.25, Z.x1 + 0.25, Z.z1 - 0.6, Z.z1 + 0.5));
  for (const x of [Z.x0 + 0.1, Z.x1 - 0.1]) solid({ type: 'cyl', x, z: Z.z1 - 0.1, r: 0.13, top: g + 2.6, seeThrough: true, noStand: true });
  reads.push({ id: 'bazaar', ...W(cx - 1.1, Z.z1 + 0.6), r: 1.3, look: { ...W(cx - 0.8, tz), y: g } });
  R.dp1Bazaar = { trader: W(cx + 0.75, cz - 0.4) };
}
