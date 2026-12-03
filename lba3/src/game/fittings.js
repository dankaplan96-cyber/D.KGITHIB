// AWNING-317 (the user, 3.12, on the awning poles: "add a small element at the end of the pole that feels intentional";
// then: "make sure this happens for ALL elements of this kind"): the small iron or wooden fittings where a pole, post or
// rod meets a cover (an awning, a stall's canvas, a tarp, a lean-to's roof, a sign board), so the joint reads as made,
// not as a stick ending in cloth or a cover floating over a post. Plain geometry, cached, added by each builder to its
// own static batch with the post's own material (no draw of their own, no colliders). Where each is used and why:
// docs/lba-maturity/AWNING-317.md. ?awning317=old: none of them, every joint as before.
//   knobGeo(r, b)   a pole's end through or beside a cover: a collar, a neck and a ball finial (y 0 at the collar's foot;
//                   the pole must end within the collar, under y = KNOB_IN * b)
//   capGeo(r)       a post's head under a cover: a turned capital whose flat top (y = capH(r)) takes the cover's underside
//   blockGeo(w, h)  a square post's head under a cover: a bolster block (y 0 to h), w across
//   ringGeo(r)      a collar round a pole that goes on (y 0 at its middle), where a brace meets it
//   rodGeo(a, b, r) a round rod between two points (already in place: add it at the origin)
import * as THREE from 'three';

export const AWNING317 = !(typeof location !== 'undefined' && /[?&]awning317=old\b/.test(location.search));
export const KNOB_IN = 0.6;
const C = new Map();
const memo = (k, f) => { if (!C.has(k)) C.set(k, f()); return C.get(k); };
const turned = (pts, seg) => new THREE.LatheGeometry(pts.map(([a, y]) => new THREE.Vector2(Math.max(a, 0.0001), y)), seg);
const r3 = (v) => Math.round(v * 1000) / 1000;
// the knob: its ball b (default: 1.7 × the pole, at least 4.5 cm, so it reads from the play camera), 6 sides, 84 triangles
export const knobGeo = (r, b = Math.max(r * 1.7, 0.045)) => memo(`knob${r3(r)},${r3(b)}`, () => {
  const c = Math.max(r * 1.55, r + 0.012), hc = b * 0.65;
  return turned([[r * 0.99, 0], [c, 0.012], [c, hc], [r * 0.85, hc + 0.015], [b * 0.8, hc + b * 0.45], [b, hc + b * 1.0], [b * 0.72, hc + b * 1.62], [0, hc + b * 1.95]], 6);
});
export const knobH = (r, b = Math.max(r * 1.7, 0.045)) => b * 0.65 + b * 1.95;
// the capital: 48 triangles
export const capH = (r) => Math.max(r * 1.9, r + 0.025) * 1.1;
export const capGeo = (r) => memo(`cap${r3(r)}`, () => {
  const c = Math.max(r * 1.9, r + 0.025), h = c * 1.1;
  return turned([[r * 0.99, 0], [r * 1.2, h * 0.45], [c, h * 0.72], [c, h], [0, h]], 6);
});
// the bolster: 12 triangles
export const blockGeo = (w, h) => memo(`block${r3(w)},${r3(h)}`, () => new THREE.BoxGeometry(w, h, w).translate(0, h / 2, 0));
// the ring: 36 triangles
export const ringGeo = (r, h = Math.max(r * 1.4, 0.04)) => memo(`ring${r3(r)},${r3(h)}`, () => {
  const c = Math.max(r * 1.6, r + 0.014);
  return turned([[r * 0.99, -h / 2], [c, -h / 3], [c, h / 3], [r * 0.99, h / 2]], 6);
});
// a rod from a to b ([x, y, z]), radius r, open ends (2 × seg triangles)
export function rodGeo(a, b, r, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
  g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
  return g;
}
// (tools/awning317-shots.mjs sets globalThis.__AWNING317 = [] before the game loads: each fitting's place is listed in
//  it, at: world [x, y, z] where the builder knows it, else its group's local place and the group: { where, what, at, grp })
export function site(where, what, at, grp = null) { const L = globalThis.__AWNING317; if (L) L.push({ where, what, at, grp }); }
