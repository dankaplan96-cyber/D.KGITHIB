// CELEB-166 (the owner, 17.12: "work on Celebration Island so it is similar to the original"; docs/lba-maturity/
// CELEB-166.md). Our own art, after the original's numbers (assets/lba2/islands/celebration.json, CELEBRA2's risen
// objects): the great figure massive, rough grey stone, hooded, a gold halo behind its head, facing south, its right hand
// on the staff (whose foot is where the original's stands), its left arm across its chest. Twelve years on: moss in
// its folds, a crack in the robe stapled with brass, the halo's gold dulled and bound where it broke, the festival's
// band round its knees holding the garlands and a paper lantern hung from its left hand.
// ?celeb166=old: the island as it was (the slim tower, the lamp-post staff, the Esmer store, the old ground).
//
// CONTRACT
//   CELEB166                       the switch (true unless ?celeb166=old)
//   FIG                            the figure's numbers (zislands.js: where it stands, the garlands' height)
//   figSurface(dx, dz, up)         the robe's surface along (dx, dz) from the figure's axis, `up` m over the plaza:
//                                  its distance from the axis (for the garlands' ends, on the band)
//   greatFigure(P, { hand })       the figure into a Place (P.y = the plaza - 0.4; P.ry 0: it faces +z);
//                                  hand {x, y, z}: the right hand's grip, local to P
//   figureStaff(P)                 the staff (P at its foot on the ground): the pole, the grip's collar, the head
import * as THREE from 'three';
import { cached, cyl, lathe, bbox, tube, pm, tm, brassM, compose } from './kit.js';
import { graniteTex } from './quietrock.js';
import { noise2, smoothstep } from '../engine/math.js';

export const CELEB166 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('celeb166') !== 'old'; } catch { return true; } })();

// heights are local to the figure's Place: P.y is the plaza less 0.4 (its foot buried on the uneven paving)
const FOOT = 0.75;              // the plinth's top, where the robe stands
export const FIG = {
  x: 2.2, z: 0.6,               // (the original's body and head: (3.0, 2.7) and (2.0, 1.2); ours since ZL-ALL)
  plinth: { r: 4.65, dz: -0.45 },
  band: 9.5,                    // the festival band, over the plaza (the garlands' ends)
  head: 23.5,                   // the head's middle (the original's head 20.8–25.4 m over the plaza)
  staff: { x: -2.17, z: 4.99, grip: 11.8, top: 12.9 },   // its foot (the original's body 12), the grip over its foot
};
// the robe: [height over the plinth, half-width, depth in front, depth behind] (the original's body 8.7 × 11.2 m with
// its back on the north: a robe broad at the foot, trailing behind, narrowing to the shoulders and the neck)
const PROF = [[0, 4.3, 4.0, 4.9], [0.6, 4.25, 3.95, 4.82], [3, 4.0, 3.6, 4.45], [7, 3.55, 3.0, 3.7], [10.5, 3.1, 2.5, 2.95], [12.8, 2.86, 2.25, 2.45],
  [14, 2.86, 2.25, 2.4], [16, 3.1, 2.42, 2.45], [17.6, 3.3, 2.45, 2.45], [18.6, 3.2, 2.3, 2.35], [19.4, 2.4, 1.85, 1.95], [20.0, 1.65, 1.45, 1.55], [20.6, 1.4, 1.32, 1.42]];
const TOP = PROF[PROF.length - 1][0];
function prof(y) {
  y = Math.max(0, Math.min(TOP, y));
  let k = 0; while (k < PROF.length - 2 && PROF[k + 1][0] < y) k++;
  const a = PROF[Math.max(0, k - 1)], b = PROF[k], c = PROF[k + 1], d = PROF[Math.min(PROF.length - 1, k + 2)];
  const t = (y - b[0]) / (c[0] - b[0]), t2 = t * t, t3 = t2 * t;
  const cr = (i) => 0.5 * ((2 * b[i]) + (-a[i] + c[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t2 + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * t3);
  return [cr(1), cr(2), cr(3)];
}
const foldAmp = (y) => 0.05 * (1 - smoothstep(0, 16, y)) + 0.012;
const fold = (th, y) => 0.6 * Math.sin(9 * th + 0.5 * Math.sin(2 * th) + 0.03 * y) + 0.4 * Math.sin(5 * th + 1.3 - 0.02 * y);
// the robe's radius at angle th (0: its front, +z; PI/2: its left, +x), y over the plinth; with its folds and roughness
function robeR(th, y, rough = true) {
  const [rx, rzf, rzb] = prof(y), sx = Math.sin(th), cz = Math.cos(th), rz = cz >= 0 ? rzf : rzb;
  let r = 1 / Math.sqrt((sx / rx) ** 2 + (cz / rz) ** 2);
  r *= 1 + foldAmp(y) * fold(th, y);
  if (rough) r += 0.05 * noise2(th * 6, y * 0.8) + 0.025 * noise2(th * 17 + 3, y * 2.3);
  return r;
}
export function figSurface(dx, dz, up) { return robeR(Math.atan2(dx, dz), up + 0.4 - FOOT, false); }

// ---------------------------------------------------------------- materials
const MAT = new Map();
const mat = (k, f) => { if (!MAT.has(k)) MAT.set(k, f()); return MAT.get(k); };
// rough grey stone, the speckled granite with its shading in the vertices (folds, moss, streaks)
export const figStone = () => mat('stone', () => new THREE.MeshStandardMaterial({ map: graniteTex(), color: '#aab2c6', roughness: 0.95, vertexColors: true }));
export const paleStone = () => mat('pale', () => new THREE.MeshStandardMaterial({ map: graniteTex(), color: '#e2dcd6', roughness: 0.92 }));
const gold = () => pm('#c09440', 0.42, { metalness: 0.7 });
const haloM = () => pm('#a88440', 0.55, { metalness: 0.55 });
const bronze = () => pm('#5e5040', 0.55, { metalness: 0.45 });
const voidM = () => pm('#120e16', 0.95);
const eyeM = () => pm('#bff0ff', 0.25, { emissive: '#3ab8ff', emissiveIntensity: 1.5 });
const crackM = () => pm('#2a2628', 0.95);
const paper = () => pm('#ffe2b0', 0.6, { emissive: '#ff9a40', emissiveIntensity: 0.9 });

// a shaded vertex colour: c *= k, then toward moss by m
function shade(cols, i, k, m) {
  const r = (0.98 * (1 - m) + 0.62 * m) * k, g = (0.97 * (1 - m) + 0.7 * m) * k, b = (1.0 * (1 - m) + 0.5 * m) * k;
  cols[i * 3] = r; cols[i * 3 + 1] = g; cols[i * 3 + 2] = b;
}
// ---------------------------------------------------------------- the robe (one closed body: its folds, a cap at the neck)
function robeGeo() {
  return cached('c166robe', () => {
    const NT = 72, NY = 64, pos = [], uv = [], cols = [], idx = [];
    for (let j = 0; j <= NY; j++) {
      const y = (j / NY) * TOP;
      for (let i = 0; i <= NT; i++) {
        const th = Math.PI + (i / NT) * Math.PI * 2, r = robeR(th, y), x = Math.sin(th) * r, z = Math.cos(th) * r;
        pos.push(x, y + FOOT, z); uv.push((th * 3.9) / 3.2, y / 3.2);
        const f = fold(th, y), cav = 0.84 + 0.16 * (f + 1) / 2;
        const low = 0.72 + 0.28 * smoothstep(0, 2.4, y), streak = Math.max(0, noise2(th * 11 + 1.7, 0.37)) * smoothstep(19, 5, y) * 0.14;
        const moss = smoothstep(2.4, 0.1, y) * (0.55 + 0.45 * noise2(th * 5, y * 0.9)) * 0.75 + (f < -0.4 ? smoothstep(9, 1, y) * 0.25 : 0);
        shade(cols, pos.length / 3 - 1, cav * low * (1 - streak), Math.max(0, Math.min(1, moss)));
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NT; i++) { const a = j * (NT + 1) + i, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const c0 = pos.length / 3; pos.push(0, TOP + FOOT + 0.05, 0); uv.push(0, 0); cols.push(0.8, 0.8, 0.8);
    for (let i = 0; i < NT; i++) idx.push(NY * (NT + 1) + i, NY * (NT + 1) + i + 1, c0);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx); g.computeVertexNormals();
    return g;
  });
}
// a stone limb from a to b (radii ra, rb), its geometry already in place; shaded a little darker underneath
const _q = new THREE.Quaternion(), _up = new THREE.Vector3(0, 1, 0);
function limb(a, b, ra, rb, seg = 14, shadeK = 0.9) {
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(rb, ra, len, seg, 3, false);
  _q.setFromUnitVectors(_up, d.normalize());
  g.applyMatrix4(new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), _q, new THREE.Vector3(1, 1, 1)));
  return colored(g, shadeK);
}
function blob(c, r, s = [1, 1, 1], shadeK = 0.92) {
  const g = new THREE.SphereGeometry(r, 16, 12); g.scale(...s); g.translate(...c); return colored(g, shadeK);
}
function colored(g, k) {
  const n = g.attributes.position.count, a = new Float32Array(n * 3), p = g.attributes.position;
  for (let i = 0; i < n; i++) { const kk = k * (0.9 + 0.1 * smoothstep(-1, 1, p.getY(i) % 2 - 1)); a[i * 3] = 0.98 * kk; a[i * 3 + 1] = 0.97 * kk; a[i * 3 + 2] = kk; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  // world-scaled UVs (the granite at about 3 m), from the positions
  const uv = g.attributes.uv; for (let i = 0; i < n; i++) uv.setXY(i, (p.getX(i) + p.getZ(i)) / 3.2, p.getY(i) / 3.2);
  return g;
}

// ---------------------------------------------------------------- the figure
export function greatFigure(P, { hand }) {
  const st = figStone(), H = FIG.head;
  // the plinth: the pit filled and paved round its feet (twelve years): a round step of pale dressed stone, a tiled band
  P.add(cached('c166plinth', () => lathe([[FIG.plinth.r + 0.08, 0], [FIG.plinth.r + 0.08, FOOT - 0.12], [FIG.plinth.r, FOOT - 0.01]], 48, 1.8)), paleStone(), 0, 0, FIG.plinth.dz);
  // (its top a flat disc, the stone's grain laid flat across it: the lathe's top had it in streaks to the centre)
  P.add(cached('c166plinthtop', () => { const g = new THREE.CircleGeometry(FIG.plinth.r, 48); g.rotateX(-Math.PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 2.4, p.getZ(i) / 2.4); return g; }), paleStone(), 0, FOOT, FIG.plinth.dz);
  P.add(cached('c166plinthband', () => cyl(FIG.plinth.r + 0.1, FIG.plinth.r + 0.1, 0.2, 48, 1.0, true)), tm('stone', { color: '#b8a8a8' }), 0, FOOT - 0.32, FIG.plinth.dz);
  P.add(robeGeo(), st);
  // the mantle over the shoulders, the hood, the neck
  P.add(cached('c166mantle', () => colored(lathe([[0.01, -2.25], [3.62, -2.25], [3.72, -1.95], [3.25, -1.05], [2.3, -0.25], [1.45, 0.25]], 40), 0.88)), st, 0, TOP + FOOT, -0.05, 0, 0, 0, 1, 1, 0.8);
  const hood = cached('c166hood', () => colored(lathe([[1.9, -2.3], [2.38, -1.1], [2.45, 0.1], [2.25, 1.2], [1.75, 2.25], [1.05, 3.15], [0.45, 3.85], [0.01, 4.2]], 32), 0.86));
  P.add(hood, st, 0, H, -0.25, 0, 0, 0, 1, 1, 1.05);
  // the face in the hood's shadow: a dark hollow under a lip, two pale-blue eyes
  P.add(cached('c166void', () => new THREE.SphereGeometry(1, 20, 14)), voidM(), 0, H - 0.05, 1.98, 0, 0, 0, 1.0, 1.3, 0.5);
  P.add(cached('c166lip', () => colored(new THREE.TorusGeometry(1.12, 0.3, 10, 28), 0.84)), st, 0, H - 0.02, 2.16, -0.12, 0, 0, 1, 1.25, 0.9);
  for (const s of [-1, 1]) P.add(cached('c166eye', () => new THREE.SphereGeometry(1, 12, 8)), eyeM(), s * 0.36, H + 0.18, 2.4, 0, 0, s * 0.12, 0.26, 0.1, 0.1);
  // the halo behind the head (the original's ring): an open gold ring with short rays between its rims, set on a
  // bracket at the hood's nape; dulled, its rim bound in bronze where it broke
  const hy = H + 1.3, hz = -2.78;
  P.add(cached('c166halo', () => new THREE.TorusGeometry(2.9, 0.26, 10, 64)), gold(), 0, hy, hz);
  P.add(cached('c166halo2', () => new THREE.TorusGeometry(2.05, 0.11, 8, 48)), gold(), 0, hy, hz);
  P.add(cached('c166rays', () => compose(Array.from({ length: 16 }, (_, i) => { const a = (i + 0.5) / 16 * Math.PI * 2; return [cyl(0.07, 0.12, 0.72, 6), Math.cos(a) * 2.48, Math.sin(a) * 2.48, 0, 0, 0, a - Math.PI / 2]; }))), haloM(), 0, hy, hz);
  P.add(cached('c166nape', () => bbox(0.7, 0.5, 0.9, 0.06, 1)), st, 0, hy - 2.9, hz + 0.42);
  for (const a of [0.35, 2.55]) P.add(cached('c166bind', () => cyl(0.34, 0.34, 0.46, 10)), bronze(), Math.cos(a) * 2.9, hy + Math.sin(a) * 2.9, hz, 0, 0, a);
  // the arms: shoulders under the mantle; the right (its west) down to the staff's grip, the left across its chest
  const R = { sh: [-3.0, 18.9, -0.1], el: [-4.55, 15.3, 1.35] }, Lf = { sh: [3.0, 18.9, -0.1], el: [4.15, 15.4, 0.7], hd: [1.25, 16.3, 3.0] };
  const arms = cached('c166arms' + hand.x.toFixed(2) + hand.y.toFixed(2) + hand.z.toFixed(2), () => {
    const H2 = [hand.x, hand.y + 0.25, hand.z], wrR = [R.el[0] + (H2[0] - R.el[0]) * 0.78, R.el[1] + (H2[1] - R.el[1]) * 0.78, R.el[2] + (H2[2] - R.el[2]) * 0.78];
    const wrL = [Lf.el[0] + (Lf.hd[0] - Lf.el[0]) * 0.78, Lf.el[1] + (Lf.hd[1] - Lf.el[1]) * 0.78, Lf.el[2] + (Lf.hd[2] - Lf.el[2]) * 0.78];
    const parts = [
      blob(R.sh, 1.25, [1, 0.95, 1.05]), limb(R.sh, R.el, 1.05, 0.9), blob(R.el, 0.92), limb(R.el, wrR, 0.95, 1.22, 16, 0.86),
      blob(H2, 0.72, [1.05, 1.15, 1.0], 0.9),
      blob(Lf.sh, 1.25, [1, 0.95, 1.05]), limb(Lf.sh, Lf.el, 1.05, 0.9), blob(Lf.el, 0.92), limb(Lf.el, wrL, 0.95, 1.18, 16, 0.86), blob(Lf.hd, 0.66, [1.1, 0.95, 1.0], 0.9),
    ];
    return merge(parts);
  });
  P.add(arms, st);
  // a paper lantern hung from the left hand (the festival's), on a cord
  const lz = Lf.hd[2] + 0.15, lx = Lf.hd[0], ly = Lf.hd[1] - 2.2;
  P.add(cached('c166cord', () => cyl(0.03, 0.03, 1.4, 5)), bronze(), lx, ly + 1.25, lz);
  P.add(cached('c166lantern', () => lathe([[0.01, -0.55], [0.3, -0.5], [0.5, -0.25], [0.55, 0], [0.5, 0.25], [0.3, 0.5], [0.01, 0.55]], 16)), paper(), lx, ly, lz);
  for (const s of [-1, 1]) P.add(cached('c166lcap', () => cyl(0.22, 0.22, 0.1, 12)), brassM(), lx, ly + s * 0.55, lz);
  // the festival band round its knees, the garlands' ends tied to it
  const by = FIG.band + 0.4;
  P.add(cached('c166band', () => { const pts = []; for (let k = 0; k < 64; k++) { const th = (k / 64) * Math.PI * 2, r = robeR(th, by - FOOT, false) + 0.1; pts.push([Math.sin(th) * r, by, Math.cos(th) * r]); } return tube(pts, 0.14, 6, 1, true); }), brassM());
  P.add(cached('c166band2', () => { const pts = []; for (let k = 0; k < 64; k++) { const th = (k / 64) * Math.PI * 2, r = robeR(th, by - 0.45 - FOOT, false) + 0.06; pts.push([Math.sin(th) * r, by - 0.45, Math.cos(th) * r]); } return tube(pts, 0.08, 6, 1, true); }), pm('#b8304a', 0.7));
  // a rope girdle at its waist, knotted in front, its two ends hanging; a stole down its front from the neck
  const gy0 = 13.4;
  P.add(cached('c166girdle', () => { const pts = []; for (let k = 0; k < 56; k++) { const th = (k / 56) * Math.PI * 2, r = robeR(th, gy0, false) + 0.12; pts.push([Math.sin(th) * r, gy0 + FOOT, Math.cos(th) * r]); } return colored(tube(pts, 0.22, 8, 1, true), 0.8); }), st);
  P.add(cached('c166knot', () => { const r = robeR(0.25, gy0, false) + 0.3, r2 = robeR(0.3, gy0 - 3, false) + 0.2, r3 = robeR(0.12, gy0 - 2.4, false) + 0.2;
    return merge([blob([Math.sin(0.25) * r, gy0 + FOOT, Math.cos(0.25) * r], 0.42, [1, 0.9, 0.8], 0.8),
      colored(tube([[Math.sin(0.25) * r, gy0 + FOOT - 0.2, Math.cos(0.25) * r], [Math.sin(0.28) * (r2 + 0.1), gy0 + FOOT - 1.6, Math.cos(0.28) * (r2 + 0.1)], [Math.sin(0.3) * r2, gy0 + FOOT - 3, Math.cos(0.3) * r2]], 0.16, 8, 1), 0.8),
      colored(tube([[Math.sin(0.22) * r, gy0 + FOOT - 0.2, Math.cos(0.22) * r], [Math.sin(0.15) * (r3 + 0.1), gy0 + FOOT - 1.3, Math.cos(0.15) * (r3 + 0.1)], [Math.sin(0.12) * r3, gy0 + FOOT - 2.4, Math.cos(0.12) * r3]], 0.16, 8, 1), 0.8)]); }), st);
  // (and the hood's long tail down its back to the girdle)
  const stole = (tc, y0, y1, w, wy) => {
    const pos = [], idx = [], NY = 40, NX = 6;
    for (let j = 0; j <= NY; j++) { const y = y0 + (y1 - y0) * (j / NY), rr = robeR(tc, y, false), ww = w * (wy ? 1 + wy * (y - y0) / (y1 - y0) : 1); for (let i = 0; i <= NX; i++) { const th = tc + (-ww + 2 * ww * (i / NX)) / rr, r = robeR(th, y, false) + (i === 0 || i === NX ? -0.05 : 0.11); pos.push(Math.sin(th) * r, y + FOOT, Math.cos(th) * r); } }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals();
    return colored(g, 0.78);
  };
  P.add(cached('c166stole', () => stole(0, 1.3, 19.3, 0.62)), st);
  P.add(cached('c166tail', () => stole(Math.PI, 11.6, 19.6, 0.7, 0.9)), st);
  // the crack up the robe's front-left, stapled with brass (twelve years: mended, not hidden)
  const crack = cached('c166crack', () => {
    const pts = []; let th = 0.62;
    for (let y = 1.4; y <= 8.6; y += 0.55) { th += (noise2(y * 1.7, 4.1) * 0.06); pts.push([th, y]); }
    const segs = [], stp = [];
    for (let k = 0; k < pts.length - 1; k++) {
      const [t0, y0] = pts[k], [t1, y1] = pts[k + 1], r0 = robeR(t0, y0) + 0.01, r1 = robeR(t1, y1) + 0.01;
      const a = new THREE.Vector3(Math.sin(t0) * r0, y0 + FOOT, Math.cos(t0) * r0), b = new THREE.Vector3(Math.sin(t1) * r1, y1 + FOOT, Math.cos(t1) * r1);
      segs.push(onSurface(a, b, 0.09, 0.05));
      if (k % 2 === 1) { const m = a.clone().add(b).multiplyScalar(0.5), n = new THREE.Vector3(m.x, 0, m.z).normalize(), side = new THREE.Vector3().crossVectors(b.clone().sub(a).normalize(), n).normalize(); stp.push(onSurface(m.clone().addScaledVector(side, -0.32).addScaledVector(n, 0.03), m.clone().addScaledVector(side, 0.32).addScaledVector(n, 0.03), 0.12, 0.06)); }
    }
    return { crack: merge(segs.map((g) => colored(g, 0.3))), staples: merge(stp.map((g) => colored(g, 1))) };
  });
  P.add(crack.crack, crackM());
  P.add(crack.staples, brassM());
  // colliders: the plinth stood on; the robe and its train behind, not walked into
  P.cols.push({ type: 'cyl', ...pt(P, 0, FIG.plinth.dz), r: FIG.plinth.r, top: P.y + FOOT });
  P.cyl(0, -0.3, 4.3, 22); P.cyl(0, -2.4, 2.6, 22);
  P.r = 5.2;
  return P;
}
const pt = (P, lx, lz) => { const [x, z] = P.pt(lx, lz); return { x, z }; };
// a thin bar lying on a surface from a to b (w wide, t thick), its face outward from the figure's axis
function onSurface(a, b, w, t) {
  const d = b.clone().sub(a), len = d.length(), m = a.clone().add(b).multiplyScalar(0.5);
  const n = new THREE.Vector3(m.x, 0, m.z).normalize(), xa = d.clone().normalize(), ya = new THREE.Vector3().crossVectors(n, xa).normalize(), za = new THREE.Vector3().crossVectors(xa, ya);
  const g = new THREE.BoxGeometry(len + w * 0.5, w, t); g.applyMatrix4(new THREE.Matrix4().makeBasis(xa, ya, za).setPosition(m)); return g;
}
function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3), idx = new Uint32Array(ni);
  let vo = 0, io = 0;
  for (const g of list) {
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.position.count;
    pos.set(g.attributes.position.array, vo * 3); nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.uv) uv.set(g.attributes.uv.array, vo * 2);
    if (g.attributes.color) col.set(g.attributes.color.array, vo * 3); else col.fill(1, vo * 3, (vo + n) * 3);
    if (g.index) for (let i = 0; i < g.index.count; i++) idx[io + i] = g.index.getX(i) + vo; else for (let i = 0; i < n; i++) idx[io + i] = vo + i;
    vo += n; io += g.index ? g.index.count : n;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  out.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); out.setAttribute('color', new THREE.BufferAttribute(col, 3)); out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

// ---------------------------------------------------------------- the staff (its foot on the plaza, gripped by the hand)
export function figureStaff(P) {
  const S = FIG.staff, ston = figStone();
  P.add(cached('c166staffpole', () => colored(cyl(0.26, 0.34, S.top, 12), 0.8)), ston, 0, S.top / 2, 0);
  P.add(cached('c166stafffoot', () => cyl(0.55, 0.7, 0.5, 12, 0.6)), paleStone(), 0, 0.25, 0);
  // the head over the grip: a gold crescent standing west (the original's ornament reaches 3 m that way) round the old
  // blue orb, which still glows
  P.add(cached('c166crescent', () => new THREE.TorusGeometry(1.45, 0.2, 10, 40, Math.PI * 1.5)), gold(), 0, S.top + 1.24, 0, 0, 0, Math.PI * 0.75);
  P.add(cached('c166collar', () => cyl(0.42, 0.32, 0.5, 12)), gold(), 0, S.top + 0.05, 0);
  P.add(cached('isle-stafforb', () => new THREE.SphereGeometry(1.2, 16, 12)), pm('#bff0ff', 0.25, { emissive: '#3ab8ff', emissiveIntensity: 0.9 }), 0, S.top + 1.24, 0, 0, 0, 0, 0.78);
  P.cyl(0, 0, 0.5, S.top + 2);
  return P;
}

// ---------------------------------------------------------------- the old temple building (the lantern makers' store)
// LBA2's building at (−8.5, 4) is grey stone with columns, the temple's door in a tall frame on its west flank (body 1,
// 2.7 × 7 m). Twelve years on the lantern makers keep their store in it; the way down to the temple is the portal by
// the figure. Its walls grey dressed stone, its dome lead; the old door's frame round the store's door (gateway below).
export const templeLook = () => ({
  wall: tm('stone', { color: '#e2e2ec', rough: 0.92 }),
  domeM: pm('#a4b0ae', 0.5, { metalness: 0.3 }),
  trim: '#5a6070', accent: '#c8a050',
});
// the frame (a Place on the frame's middle, facing out of the wall: local -z is the wall, 0.6 m behind; the door at
// lx 0): two columns on bases, a lintel, a stepped crest with the ring the figure wears, worn; columns' colliders
export function templeGate(P, { wallZ = -0.6, h = 7.0 } = {}) {
  const S = tm('stone', { color: '#d4d4e0', rough: 0.92 }), D = paleStone(), z = wallZ + 0.62, colH = 4.55;
  const colG = cached('c166gcol', () => lathe([[0.36, 0], [0.36, 0.14], [0.28, 0.24], [0.26, 0.5], [0.23, colH - 0.5], [0.3, colH - 0.36], [0.38, colH - 0.2], [0.38, colH], [0.01, colH]], 14, 1.2));
  for (const s of [-1, 1]) {
    P.add(cached('c166gbase', () => bbox(0.86, 0.42, 0.86, 0.04, 1.2)), D, s * 1.05, 0.21, z);
    P.add(colG, S, s * 1.05, 0.42, z);
    P.cyl(s * 1.05, z, 0.4, colH + 0.42);
    // (the columns' fluting worn: two bronze bands where the stone split, twelve years on)
    if (s > 0) for (const y of [1.6, 3.1]) P.add(cached('c166gband', () => cyl(0.29, 0.29, 0.12, 14)), bronze(), s * 1.05, 0.42 + y, z);
  }
  const ly = colH + 0.42;
  P.add(cached('c166glintel', () => bbox(3.1, 0.62, 1.24, 0.05, 1.2)), S, 0, ly + 0.31, wallZ + 0.62);
  P.add(cached('c166gcornice', () => bbox(3.3, 0.16, 1.34, 0.03, 1.2)), D, 0, ly + 0.7, wallZ + 0.64);
  P.add(cached('c166gcrest', () => bbox(2.0, h - ly - 0.78 - 0.2, 0.5, 0.05, 1.2)), S, 0, ly + 0.78 + (h - ly - 0.98) / 2, wallZ + 0.3);
  P.add(cached('c166gcap', () => bbox(2.2, 0.2, 0.62, 0.03, 1.2)), D, 0, h - 0.1, wallZ + 0.3);
  // the ring on the crest (the figure's halo, cut in stone, its gilding mostly gone) and the Dark Monk's two horns
  const ry = ly + 0.78 + (h - ly - 0.98) / 2;
  P.add(cached('c166gring', () => new THREE.TorusGeometry(0.52, 0.1, 8, 28)), haloM(), 0, ry, wallZ + 0.6);
  P.add(cached('c166gboss', () => cyl(0.36, 0.36, 0.1, 20)), S, 0, ry, wallZ + 0.58, Math.PI / 2);
  for (const s of [-1, 1]) P.add(cached('c166ghorn', () => cyl(0.03, 0.11, 0.62, 8)), haloM(), s * 0.42, ry + 0.5, wallZ + 0.58, 0, 0, -s * 0.75);
  return P;
}
