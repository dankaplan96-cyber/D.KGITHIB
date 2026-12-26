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
//   lavaChannels(api), LAVA        (pass 2) the lava runs down the volcanic faces (zislands.js S.extra); LAVA.runs: laid
import * as THREE from 'three';
import { cached, cyl, lathe, bbox, tube, pm, tm, brassM, compose, ctex } from './kit.js';
import { graniteTex } from './quietrock.js';
import { BUSY1812, B18 } from './busy1812.js';
import { textures, cloneTex, withWallNormal } from '../engine/textures.js';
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
// (pass 2: a paler, cooler tint: under the warm light the old one (#aab2c6) read a dark grey-brown; the granite tile
//  itself is a mid grey (#bcb8b0), so this is about as light as it goes without a glow)
// (the island's granite tile washed paler for the figure: its speckle and cracks kept, the stone lighter)
const figTex = () => ctex('c166-figgranite', 512, 512, (x, S) => { x.drawImage(graniteTex().image, 0, 0); x.fillStyle = 'rgba(236,238,244,0.4)'; x.fillRect(0, 0, S, S); });
export const figStone = () => mat('stone', () => new THREE.MeshStandardMaterial({ map: figTex(), color: '#dde6ff', roughness: 0.95, vertexColors: true }));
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
// ---------------------------------------------------------------- the cloak (pass 2: from the north the robe read as a
// column). The original's back (CELEBRA2's body 18) is 10.4 m wide behind the body: a cloak falls from under the mantle
// over the shoulders and the elbows, 10.4 m across at the elbows, in broad folds down to the plinth at the back, its hem
// rising at the sides. [y in the Place, half-width, depth behind the axis]
// The mantle (a short cape over the shoulders, to below the elbows: the shoulders' line and its hem's shadow) over the
// cloak (from under it to the plinth, in deep folds). [y in the Place, half-width, depth behind the axis]
const CLOAK = [[19.6, 3.6, 2.5], [18.4, 4.6, 2.95], [16.5, 4.95, 3.25], [13.0, 4.75, 3.7], [9.0, 4.55, 4.2], [4.0, 4.5, 4.7], [0.8, 4.4, 4.95]];
const MANTLE = [[22.4, 1.4, 1.3], [21.6, 2.6, 2.3], [20.6, 4.1, 2.8], [19.4, 5.1, 3.1], [17.6, 5.45, 3.35], [15.6, 5.5, 3.55]];
const profAt = (T, y) => {
  let k = 0; while (k < T.length - 2 && T[k + 1][0] > y) k++;
  const a = T[k], b = T[k + 1], t = Math.max(0, Math.min(1, (a[0] - y) / (a[0] - b[0]))), s = t * t * (3 - 2 * t);
  return [a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s];
};
// (the folds: broad ridges with narrow, deep valleys between, as heavy cloth hangs; n: ridges across the back)
const capeFold = (s, y, n) => { const a = Math.sin(s * Math.PI * n + 0.6 * Math.sin(s * 5) + 0.025 * y), b = Math.sin(s * Math.PI * 5 + 1.1); return 1.3 * (1 - Math.abs(a)) ** 0.5 - 0.75 + 0.3 * b; };
const ell = (th, W, D) => 1 / Math.sqrt((Math.sin(th) / W) ** 2 + (Math.cos(th) / D) ** 2);
// the cloak's surface (no roughness) at angle th, y in the Place: what the mantle lies on
const cloakR = (th, y) => (y > CLOAK[0][0] ? robeR(th, y - FOOT, false) : Math.max(ell(th, ...profAt(CLOAK, y)), robeR(th, y - FOOT, false) + 0.18));
function capeGeo() {
  return cached('c166cape', () => merge([
    drape(CLOAK, { E: 0.14, top: 19.6, hem: (u) => 0.82 + 2.6 * Math.abs(u) ** 2.6, n: 8, amp: (y) => 0.025 + 0.1 * smoothstep(17, 5, y), under: (th, y) => robeR(th, y - FOOT, false) }),
    drape(MANTLE, { E: 0.42, top: 22.4, hem: (u) => 15.6 + 0.9 * Math.abs(u) ** 2, n: 5, amp: (y) => 0.02 + 0.05 * smoothstep(20, 16, y), under: (th, y) => (Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) > Math.PI / 2 - 0.14 ? cloakR(th, y) : robeR(th, y - FOOT, false)), lift: 0.16 }),
  ]));
}
function drape(T, { E, top, hem, n, amp: ampF, under, lift = 0.18 }) {
  {
    const NS = 64, NY = 56, pos = [], uv = [], cols = [], idx = [];
    for (let j = 0; j <= NY; j++) {
      for (let i = 0; i <= NS; i++) {
        const s = i / NS, u = 2 * s - 1, th = Math.PI / 2 - E + (Math.PI + 2 * E) * s;
        const yb = hem(u), y = yb + (top - yb) * (1 - j / NY);
        const [W, D] = profAt(T, y), amp = ampF(y), f = capeFold(s, y, n);
        let r = ell(th, W, D);
        r *= 1 + amp * f;
        r += 0.04 * noise2(s * 14 + n, y * 0.7) + 0.02 * noise2(s * 37 + 2, y * 2.1);
        r = Math.max(r, under(th, y) + lift);
        // (its front edges thin as cloth wraps round: the closing faces there a narrow lip, not a cut block)
        const ur = under(th, y), ed = 0.25 + 0.75 * smoothstep(1, 0.8, Math.abs(u)); r = ur + Math.max(0.12, (r - ur) * ed);
        pos.push(Math.sin(th) * r, y, Math.cos(th) * r); uv.push(s * 9.2, y / 3.2);
        // (the folds' valleys and the hem's underside in shade, in the vertices: on the cloak's shaded north side the
        //  light alone hardly shows a vertical fold)
        const cav = 0.62 + 0.38 * smoothstep(-1, 0.55, f), low = 0.78 + 0.22 * smoothstep(yb, yb + 2.4, y);
        const streak = Math.max(0, noise2(s * 23 + 4.1 + n, 0.61)) * smoothstep(19, 6, y) * 0.12;
        const moss = smoothstep(2.8, 0.8, y) * (0.5 + 0.5 * noise2(s * 9, y)) * 0.7 + (f < -0.5 ? smoothstep(10, 2, y) * 0.22 : 0);
        shade(cols, pos.length / 3 - 1, cav * low * (1 - streak), Math.max(0, Math.min(1, moss)));
      }
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + NS + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    g.setIndex(idx); g.computeVertexNormals();
    // a solid of stone, not a sheet: its two front edges and its raised hem closed in to what it lies on (the faces drawn
    // only from outside: a camera that strays into the figure sees through it, as through the robe)
    const P = (i, j) => new THREE.Vector3().fromArray(pos, (j * (NS + 1) + i) * 3);
    const inner = (v) => { const th = Math.atan2(v.x, v.z), r = under(th, v.y) - 0.05; return new THREE.Vector3(Math.sin(th) * r, v.y, Math.cos(th) * r); };
    const wp = [], wi = [];
    const quad = (a, b, c, d, want) => {   // (a b c d round the quad; its normal turned to `want`)
      const n = b.clone().sub(a).cross(c.clone().sub(a)), o = wp.length / 3; wp.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray());
      if (n.dot(want) >= 0) wi.push(o, o + 1, o + 2, o, o + 2, o + 3); else wi.push(o, o + 2, o + 1, o, o + 3, o + 2);
    };
    for (const i of [0, NS]) for (let j = 0; j < NY; j++) {
      const a = P(i, j), b = P(i, j + 1), want = new THREE.Vector3(i ? -0.3 : 0.3, 0, 1);
      quad(a, b, inner(b), inner(a), want);
    }
    for (let i = 0; i < NS; i++) { const a = P(i, NY), b = P(i + 1, NY); if (a.y < 1.0 && b.y < 1.0) continue; quad(a, b, inner(b), inner(a), new THREE.Vector3(0, -1, 0)); }
    const w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); w.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(wp.length / 3 * 2), 2)); w.setIndex(wi); w.computeVertexNormals();
    return merge([g, colored(w, 0.62)]);
  }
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
  // (pass 2: the cloak over its back; the hood's tail that hung down the robe's back is under it now)
  P.add(capeGeo(), st);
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
  P.cyl(0, -0.75, 4.35, 22);   // (pass 2: the cloak's hem, not walked into from the plinth's back)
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

// ---------------------------------------------------------------- the lava channels (pass 2)
// LBA2's Celebration is dark volcanic rock with red lava running down it. The original's numbers (celebration.json) give
// its heights, not where its lava is drawn, so the runs are put where a volcano's would run and nobody walks: each from
// a seed high on a steep face under the summit's rims, down its fall line (the terrain's own, read as it is drawn) to
// where the face levels out, clear of the routes, the landing, the paved squares, every piece and the original's objects
// (no collider: each starts on a face too steep to stand on, and the ground where it ends is off every route).
// A run is a ribbon on the ground: a band of dark, cooled rock, the lava in its middle (crusted, its glow low, creeping
// downhill). Twelve years on the volcano still breathes; no collider (the runs lie on faces too steep to stand on).
// lavaChannels({ group, gy, land, paved, pad, routes, items, decor, updaters }): the island's S.extra (zislands.js)
export const LAVA = { runs: [] };   // (what was laid: [{ x, z, len, top, foot }], island-local; tests and pictures)
function lavaTex() {
  return mat('lavatex', () => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
    // deep red across, hotter orange down its middle, long streaks along the flow; dark crust at its edges and in slivers
    const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, '#2a2022'); g.addColorStop(0.16, '#7a1c10'); g.addColorStop(0.34, '#d8401a'); g.addColorStop(0.5, '#ff7a26'); g.addColorStop(0.66, '#d8401a'); g.addColorStop(0.84, '#7a1c10'); g.addColorStop(1, '#2a2022');
    x.fillStyle = g; x.fillRect(0, 0, 64, 256);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 40; i++) { const px = 20 + r() * 24, py = r() * 256; x.fillStyle = r() < 0.5 ? 'rgba(255,190,80,0.55)' : 'rgba(255,120,40,0.5)'; for (const oy of [-256, 0, 256]) { x.beginPath(); x.ellipse(px, py + oy, 1 + r() * 2.5, 10 + r() * 26, 0, 0, 7); x.fill(); } }
    for (let i = 0; i < 26; i++) {
      const px = r() < 0.7 ? (r() < 0.5 ? 6 + r() * 14 : 44 + r() * 14) : 18 + r() * 28, py = r() * 256;
      x.fillStyle = r() < 0.5 ? 'rgba(40,30,32,0.9)' : 'rgba(70,40,34,0.8)';
      for (const oy of [-256, 0, 256]) { x.beginPath(); x.ellipse(px, py + oy, 1.5 + r() * 3.5, 6 + r() * 14, (r() - 0.5) * 0.3, 0, 7); x.fill(); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.name = 'c166-lava';
    return t;
  });
}
const lavaM = () => mat('lava', () => new THREE.MeshStandardMaterial({ map: lavaTex(), emissiveMap: lavaTex(), color: '#ffffff', emissive: '#ff5a1e', emissiveIntensity: 0.7, roughness: 0.55, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }));
const lavaEdgeM = () => mat('lavaedge', () => new THREE.MeshStandardMaterial({ map: graniteTex(), color: '#4a4246', roughness: 0.95, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
export function lavaChannels({ group, gy, land, paved, pad, routes = [], items = [], decor = [], updaters }) {
  const slope = (x, z, e = 0.45) => Math.hypot(gy(x + e, z) - gy(x - e, z), gy(x, z + e) - gy(x, z - e)) / (2 * e);
  const keep = [[pad.x, pad.z, 9.5]];
  for (const r of routes) for (let q = 0; q < r.length; q += 2) keep.push([r[q][0], r[q][1], 2.6]);
  for (const it of items) keep.push([it.x, it.z, 2.2]);
  for (const o of decor) keep.push([o.x, o.z, Math.max(o.sx, o.sz) / 2 + 1.4]);
  const clear = (x, z) => land(x, z) && land(x + 1.2, z) && land(x - 1.2, z) && land(x, z + 1.2) && land(x, z - 1.2) && !paved(x, z) && keep.every(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 > r * r);
  // the seeds: high on the steep faces (their own and the ground a metre down their fall line), the highest first, 9 m apart
  const cand = [];
  for (let z = -27; z <= 27; z += 0.8) for (let x = -27; x <= 27; x += 0.8) {
    const h = gy(x, z); if (h < 5 || h > 11.5 || slope(x, z) < 1.0 || !clear(x, z)) continue;
    const gx = gy(x + 0.4, z) - gy(x - 0.4, z), gz = gy(x, z + 0.4) - gy(x, z - 0.4), l = Math.hypot(gx, gz) || 1;
    if (slope(x - gx / l, z - gz / l) < 0.8) continue;
    cand.push({ x, z, h });
  }
  cand.sort((a, b) => b.h - a.h);
  const seeds = [];
  for (const c of cand) { if (seeds.length >= 6) break; if (seeds.every((s) => Math.hypot(s.x - c.x, s.z - c.z) > 9)) seeds.push(c); }
  // each run down its fall line, a little meander; it ends where the face levels out, at the shore, or near anything kept
  const runs = [];
  seeds.forEach((s, si) => {
    const pts = [[s.x, s.z]]; let x = s.x, z = s.z, flat = 0, dx0 = 0, dz0 = 0;
    for (let k = 0; k < 140; k++) {
      const gx = gy(x + 0.35, z) - gy(x - 0.35, z), gz = gy(x, z + 0.35) - gy(x, z - 0.35), l = Math.hypot(gx, gz);
      if (l < 1e-4) break;
      let dx = -gx / l, dz = -gz / l;
      if (k) { dx = dx * 0.7 + dx0 * 0.3; dz = dz * 0.7 + dz0 * 0.3; }   // (a little inertia: no zig-zag across a crease)
      const m = 0.35 * noise2(k * 0.12, si * 3.7), c = Math.cos(m), sn = Math.sin(m), ex = dx * c - dz * sn, ez = dx * sn + dz * c, el = Math.hypot(ex, ez) || 1;
      dx0 = ex / el; dz0 = ez / el;
      x += dx0 * 0.3; z += dz0 * 0.3;
      if (gy(x, z) < 2.0 || !clear(x, z)) break;   // (not down onto the terrace or the cove's shore)
      flat = slope(x, z) < 0.6 ? flat + 0.3 : 0; if (flat > 0.6) break;
      pts.push([x, z]);
    }
    if (pts.length * 0.3 < 3.5) return;
    runs.push(pts);
    let route = 99; for (const r of routes) for (const [rx, rz] of r) for (const [px, pz] of pts) route = Math.min(route, Math.hypot(px - rx, pz - rz));
    LAVA.runs.push({ x: +s.x.toFixed(1), z: +s.z.toFixed(1), len: +(pts.length * 0.3).toFixed(1), top: +s.h.toFixed(1), foot: +gy(x, z).toFixed(1), route: +route.toFixed(1), steep: +Math.min(...pts.map(([px, pz]) => slope(px, pz))).toFixed(2) });
  });
  if (!runs.length) return;
  // the ribbons: the dark rock band (5 across), the lava in it (3 across), each point on the ground as drawn
  const band = { pos: [], uv: [], col: [], idx: [] }, lava = { pos: [], uv: [], idx: [] };
  const strip = (G, pts, across, half, lift, withCol, ri) => {
    const n = pts.length, v0 = G.pos.length / 3; let dist = 0;
    for (let k = 0; k < n; k++) {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], tx = b[0] - a[0], tz = b[1] - a[1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
      if (k) dist += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
      const L = (n - 1) * 0.3, taper = smoothstep(0, 1.4, dist) * 0.6 + 0.4 * smoothstep(0, 0.6, dist), endT = smoothstep(0, 1.8, L - dist), hw = half(dist, ri) * taper * (0.45 + 0.55 * endT);
      for (let i = 0; i < across; i++) {
        const u = across === 1 ? 0 : -1 + (2 * i) / (across - 1), px = pts[k][0] + nx * hw * u, pz = pts[k][1] + nz * hw * u;
        G.pos.push(px, gy(px, pz) + lift, pz); G.uv.push((u + 1) / 2, dist / 1.6);
        if (withCol) { const kk = (0.75 + 0.25 * Math.abs(u)) * (0.9 + 0.1 * noise2(dist * 0.8, u * 3 + ri)); G.col.push(kk, kk * 0.96, kk * 0.97); }
      }
    }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < across - 1; i++) { const a = v0 + k * across + i, b = a + across; G.idx.push(a, a + 1, b, a + 1, b + 1, b); }
  };
  runs.forEach((pts, ri) => {
    strip(band, pts, 5, (d, r) => 0.62 + 0.18 * noise2(d * 0.5, r * 5.1), 0.05, true, ri);
    strip(lava, pts, 3, (d, r) => 0.24 + 0.07 * noise2(d * 0.7 + 3, r * 2.3), 0.09, false, ri);
  });
  const mesh = (G, m) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(G.uv, 2));
    if (G.col) g.setAttribute('color', new THREE.Float32BufferAttribute(G.col, 3));
    g.setIndex(G.idx); g.computeVertexNormals();
    const o = new THREE.Mesh(g, m); o.castShadow = false; o.receiveShadow = true; o.name = 'c166-lava'; group.add(o); return o;
  };
  mesh(band, lavaEdgeM()); mesh(lava, lavaM());
  // (it creeps downhill: the crust's texture drifts along the runs)
  const tex = lavaTex(); updaters?.push((dt) => { tex.offset.y -= dt * 0.035; if (tex.offset.y < -1000) tex.offset.y += 1000; });
}

// ---------------------------------------------------------------- the underside (17.12)
// The cloud, from the air (captures/celeb-166/04-wide-after2.jpg, taken before EDGES-168 was merged): the island's foot
// read as a flat, square slab with a straight cut and white blobs under it. With EDGES-168 merged the pale skirt is gone,
// but in Celebration's clear air three things still read built, not grown: every face went straight down and met the
// cloud sea on one level line stepping with the 1.7 m grid; the low garden terrace (the original's, 0.7 m over the sea,
// 7 × 24 m) was a flat rectangle whose edge lay on the clouds as a straight line, its outer ring drawn as turf; and the
// shore's puffs (sprites) read from the air as white blobs pasted under the island.
// Now, drawn only (the walked heights, colliders, the pad, the figure, the portal and every spot are as they were): the
// sea's points round the land drawn as broken rock over three rings, each its own height (a spur here, a bay there, on a
// slow noise and a fine one), sloping out and down into the clouds, so the island tapers into them on a line that
// wanders off the grid; the rock takes the clouds' own colour over its last ~1.5 m (EDGES-168's shader, as on every
// isle). The terrace's outer ring stays at or under its walked height (he may step there: his feet never sink into it).
// Those points, and a few of the low land's edge points (so the turf's edge frays), are drawn as rock. No puffs round it.
// underside({ A, L, H, CY, base }): base the isle's EDGES-168 visY (null: ?edges168=old, then this is off too, as on
// every isle); null under ?celeb166=old. Returns { visY(x, z, h), rock(x, z) }.
export function underside({ A, L, H, CY, base }) {
  if (!CELEB166 || !base) return null;
  const { nx, nz } = L, { gx, gz } = A, P = 4, W = nx + 2 * P;
  const isSea = (i, j) => i < 0 || j < 0 || i >= nx || j >= nz || H[j * nx + i] == null;
  // D: the ring (Chebyshev cells to the nearest land, 0 on land, 9 past 3); E: on land, the cells to the nearest sea (1, 2; 0 further)
  const D = new Uint8Array(W * (nz + 2 * P)).fill(9), E = new Uint8Array(W * (nz + 2 * P));
  for (let j = -P; j < nz + P; j++) for (let i = -P; i < nx + P; i++) {
    let d = 9, e = 9;
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const c = Math.max(Math.abs(a), Math.abs(b)); if (!isSea(i + a, j + b)) d = Math.min(d, c); else e = Math.min(e, c); }
    D[(j + P) * W + i + P] = d; E[(j + P) * W + i + P] = d === 0 && e <= 2 ? e : 0;
  }
  const at = (x, z) => { const i = Math.round(gx(x)), j = Math.round(gz(z)); return i < -P || j < -P || i >= nx + P || j >= nz + P ? -1 : (j + P) * W + i + P; };
  const hash = (i, j) => { let s = Math.imul(i * 374761393 + j * 668265263, 1274126177) ^ 0x5bd1e995; s = Math.imul(s ^ (s >>> 13), 1274126177); return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
  // a point's share of rock: half its own draw, half a slow noise (so neighbours rise together: spurs, not spikes)
  const v = (i, j) => 0.3 * hash(i, j) + 0.7 * Math.max(0, Math.min(1, 0.5 + 0.6 * noise2(i * 0.38 + 3.1, j * 0.38 - 1.7)));
  const visY = (x, z, h) => {
    const k = at(x, z), d = k < 0 ? 9 : D[k];
    if (d === 0 || d > 3) return base(x, z, h);
    const i = Math.round(gx(x)), j = Math.round(gz(z)), b = base(x, z, h), r = v(i, j);
    if (d === 1) {
      if (b === h) return h;   // (a harbour's: as walked; Celebration has none)
      if (b > CY - 1) return Math.min(h, CY - 0.6 + 1.4 * r);   // (a low shore's: at or under where he may stand)
      return Math.min(h, CY + 0.2 + 1.2 * r);   // (under a face: a broken shelf just over the clouds, the face's foot; never over the walked)
    }
    return d === 2 ? CY - 1.6 + 2.2 * r : CY - 4.0 + 2.5 * r;   // (the next two rings slope on down into them: a spur breaks out here and there)
  };
  visY.dropped = base.dropped; visY.u166 = true;   // (EDGES-168's count; the tests' mark)
  const rock = (x, z) => {
    const k = at(x, z); if (k < 0) return false;
    if (D[k] >= 1 && D[k] <= 3) return true;
    if (!E[k]) return false;
    const i = Math.round(gx(x)), j = Math.round(gz(z));
    return E[k] === 1 && H[j * nx + i] < 2.5 && hash(j + 7, i - 3) > 0.6;   // (the low land's edge frays: ~40 % of its outer points rock)
  };
  return { visY, rock };
}

// ---------------------------------------------------------------- the old temple building (the lantern makers' store)
// LBA2's building at (−8.5, 4) is grey stone with columns, the temple's door in a tall frame on its west flank (body 1,
// 2.7 × 7 m). Twelve years on the lantern makers keep their store in it; the way down to the temple is the portal by
// the figure. Its walls grey dressed stone, its dome lead; the old door's frame round the store's door (gateway below).
// (BUSY-1812, busy1812.js: the store's walls drew the dressed stone's small courses dark beside the paving's setts and the
//  spire's rock; the same tile, tint and relief, its repeat 1/B18.templeK: the batches fold the repeat into the UVs)
let TW18 = null;
const templeWall18 = () => {
  if (TW18) return TW18;
  const map = cloneTex(textures().stone); map.repeat.setScalar(1 / B18.templeK);
  return (TW18 = withWallNormal(new THREE.MeshStandardMaterial({ map, color: '#e2e2ec', roughness: 0.92 })));
};
export const templeLook = () => ({
  wall: BUSY1812 ? templeWall18() : tm('stone', { color: '#e2e2ec', rough: 0.92 }),   // (BUSY-1812: the same stone in larger courses)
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
