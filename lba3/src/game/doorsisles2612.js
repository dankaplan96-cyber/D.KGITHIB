// DOORS-ISLES-2612 (registry row 565; docs/lba-maturity/DOORS-ISLES.md has the list): the outside doors of the islands beyond
// the Citadel and the Desert. The owner's report 10: a door is large enough for the people who use it, and of a sensible size
// for its building. What the survey of 164 doors found, and what the builders ask of this file:
//   leafGeo    a leaf of boards in the doorway's own shape (it was one flat dark sheet), with leafIron's straps and ring
//   BIG        2.1 m clear everywhere; about 2.6 x 1.6 m only where an elephant or a Grobo lives or works
// ?doorsisles=old: every door as before. No door's id, room, trigger or arrival spot changes.
import * as THREE from 'three';
import { warmFade } from '../engine/warmup.js';
import { cached, boxUV, bbox, compose, openingPts, toPath } from './kit.js';

export const DOORSISLES = typeof location === 'undefined' ? !globalThis.__doorsislesOld : !/[?&]doorsisles=old\b/.test(location.search);

// the height of an opening's top over x (from its middle): flat, or round (a horseshoe's narrowing foot is the frame's to cover)
const topAt = (o, x) => {
  if (!o.arch && !o.horse) return o.h;
  const R = o.horse ? (o.w / 2) * 1.16 : o.w / 2, yc = o.h - R;
  return yc + Math.sqrt(Math.max(0, R * R - x * x));
};
// boards standing side by side in the opening { w, h, arch | horse }: its foot's middle at the origin, the backs at z 0, th
// thick, every other one 8 mm back. gone: { board: the height it is broken off at }. grow: how far the sides reach under the frame
export const leafGeo = (o, { n = 5, th = 0.06, grow = 0.02, gone = null, tile = 0.9 } = {}) => cached('di-leaf' + JSON.stringify([o.w, o.h, !!o.arch, !!o.horse, n, th, grow, gone, tile]), () => {
  const W = o.w + 2 * grow, bw = W / n, parts = [];
  for (let i = 0; i < n; i++) {
    const a = -W / 2 + i * bw + 0.006, b = a + bw - 0.012, cut = gone?.[i], s = new THREE.Shape();
    const top = (x) => Math.min(topAt(o, Math.max(-o.w / 2, Math.min(o.w / 2, x))) + grow, cut != null ? cut + 0.09 * Math.sin(x * 40) : Infinity);
    s.moveTo(a, 0); s.lineTo(b, 0); for (const k of o.arch || o.horse || cut != null ? [1, 0.5, 0] : [1, 0]) { const x = a + (b - a) * k; s.lineTo(x, Math.max(0.02, top(x))); } s.closePath();
    parts.push([boxUV(new THREE.ExtrudeGeometry(s, { depth: th - (i % 2) * 0.008, bevelEnabled: false }), tile)]);
  }
  return compose(parts);
});
// two iron straps across such a leaf and a ring to pull it by (right: which side): its front at z th
export const leafIron = (o, { th = 0.06, right = 1, ring = 1.0 } = {}) => cached('di-iron' + JSON.stringify([o.w, o.h, !!o.arch, !!o.horse, th, right, ring]), () => {
  const parts = [], lo = 0.42, hi = Math.min(o.h - 0.5, o.arch || o.horse ? o.h - o.w / 2 : o.h);
  for (const y of [lo, hi]) parts.push([bbox(o.w - 0.04, 0.07, 0.02, 0.004, 1), 0, y, th + 0.006]);
  parts.push([new THREE.TorusGeometry(0.08, 0.018, 5, 12), right * o.w * 0.28, ring, th + 0.03]);
  parts.push([bbox(0.09, 0.09, 0.03, 0.01, 1), right * o.w * 0.28, ring + 0.09, th + 0.012]);
  return compose(parts);
});
// a deep stone frame round an opening, its foot's middle at the origin, from z 0 out to `deep` (a wall that can't be hollowed)
export const portalGeo = (o, ring, deep, tile = 1.6) => cached('di-portal' + JSON.stringify([o.w, o.h, !!o.arch, !!o.horse, ring, deep, tile]), () => {
  const at = { ...o, x: 0, y: 0 }, pts = openingPts(at, ring, 10).concat(openingPts(at, 0, 10).reverse()), s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath();
  return boxUV(new THREE.ExtrudeGeometry(s, { depth: deep - 0.015, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 }), tile);
});
// a wall with an arched way through it, cut in its outline down to the ground (a hole's own floor lies across the way), as panelGeo's
export const archWallGeo = (len, h, t, o, tile = 2.2) => cached('di-archwall' + JSON.stringify([len, h, t, o, tile]), () => {
  const s = toPath(new THREE.Shape(), [[-len / 2, 0], ...openingPts(o), [len / 2, 0], [len / 2, h], [-len / 2, h]]);
  return boxUV(new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false }), tile);
});
// a ring round a round tower (radius R, r thick), open `half` m either side of the door at angle a (0: +z)
export const gapRing = (R, r, a, half) => cached('di-gapring' + [R, r, a, half].map((v) => v.toFixed(3)), () => {
  const g = half / R; return new THREE.TorusGeometry(R, r, 4, 24, Math.PI * 2 - 2 * g).rotateX(Math.PI / 2).rotateY(a - Math.PI / 2 - g);
});
// a low Esmer house (props-esmer.js esmerBuilding: no frieze, the door up under the cornice): the opening's top may come within
// LOW_HEAD of the wall panel's top; how much taller its walls must be for 2.1 m clear (at most 0.25 m; 0: as it is)
export const LOW_HEAD = 0.35;
export function lowDoor(o) {
  const small = Math.min(o.w, o.d), top = o.h - (o.h >= 2.6 && small >= 1.2 ? 0.46 : 0), ph = top - 0.14 - Math.min(0.38, top * 0.15);
  if (o.door === false || small < 2.2 || top < 2.3 || ph >= 2.6 || ph - 0.46 >= 2.1) return 0;
  return Math.max(0, Math.min(0.25, 2.1 + LOW_HEAD - ph));
}
// a building's piece that stands between the play camera and a door (its meshes in a group of their own, one a material): a
// quarter there while he is by that door (3 m), solid again as he goes
export function fadeBy2612(g, updaters, { room, x, z, r = 3 }) {
  const ms = []; g.traverse((o) => { if (o.isMesh) { const m0 = o.material; o.material = m0.clone(); if (Object.hasOwn(m0, 'onBeforeCompile')) o.material.onBeforeCompile = m0.onBeforeCompile; if (Object.hasOwn(m0, 'customProgramCacheKey')) o.material.customProgramCacheKey = m0.customProgramCacheKey; warmFade(o.material); ms.push(o.material); } });
  let f = 1;
  updaters.push((dt) => {
    const G = globalThis.game; if (!G?.hero || G.room !== room) return;
    f += ((Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z) < r ? 0.22 : 1) - f) * (1 - Math.exp(-Math.min(dt || 0, 1) * 8));
    const see = f < 0.98; for (const m of ms) { if (m.transparent !== see) { m.transparent = see; m.needsUpdate = true; } m.opacity = see ? f : 1; m.depthWrite = !see; }
  });
}
// pieces of the dressing that stood before a door, and where they stand now (island-local): Celebration's lamp and signpost on the
// middle line of the temple's way in
const ASIDE = { celebration: [['lamp', -0.9, 9.5, -3.3, 9.3], ['signpost', -0.92, 11.18, -3.1, 11.6]] };
export function aside2612(name, items) {
  for (const [kind, x, z, nx, nz] of ASIDE[name] || []) { const it = items.find((q) => q.kind === kind && Math.hypot(q.x - x, q.z - z) < 0.3); if (it) { it.x = nx; it.z = nz; } }
}
