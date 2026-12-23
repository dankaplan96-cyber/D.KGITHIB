// DESERTBLEND-2212 (docs/lba-maturity/DESERTBLEND-2212.md; registry row 428): Desert Island's rocks and palms, modelled in
// Blender (tools/blender/desertblend2212_poly.py → assets/poly/desertblend2212.json, fetched with the desert like its other
// kits, props613.js): the north-west ring's rocks (desertrim2112build.js), the town's two spotted rocks
// (deserttown2build.js), every palm of the island (desert.js palm142); their soft shading baked by Cycles.
//   ?desertblend2212=old        none of it (the kit is not fetched)
//   =old-rocks  =old-palms      the code-built rocks; ORDER-142's palms
//   =old-ao                     the new pieces without their baked shading
// What stands where, how high, and every collider are the builders' own, as before: only what is drawn changes.
import * as THREE from 'three';
import { makeKit } from './kitpack.js';
import { mergeGeos } from './kit.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').getAll('desertblend2212').flatMap((v) => v.split(',')); } catch { return []; } })();
const on = !Q.includes('old');
export const BLEND = { rocks: on && !Q.includes('old-rocks'), palms: on && !Q.includes('old-palms'), ao: !Q.includes('old-ao') };
export const KEYBLEND2212 = '2212', BLEND_URL = 'assets/poly/desertblend2212.json', BLEND_ON = BLEND.rocks || BLEND.palms;
export const BLEND_KIT = makeKit(BLEND_URL, 'desertblend2212');

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const srgb1 = (b) => { const v = b / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const GEO = new Map();
// a piece's slot as the kit has it, its baked shading multiplied in (`ao` another one: a ring rock's, baked where it stands)
function slot(name, kind, ao = null) {
  const key = ao ? null : name + '/' + kind; if (key && GEO.has(key)) return GEO.get(key);
  const base = BLEND_KIT.geometry(name, kind), S = BLEND_KIT.data()?.pieces?.[name]?.slots?.[kind]; if (!base || !S) return null;
  const g = base.clone(), C = g.attributes.color, A = BLEND.ao ? bytes(ao || S.a) : null;
  if (A) for (let i = 0; i < C.count; i++) { const k = (A[i] || 107) / 255;   // (0: buried, blendRing)
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); }
  if (S.u) { const b = bytes(S.u), u = new Int16Array(b.buffer), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] / 4096; g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); }
  if (key) GEO.set(key, g);
  return g;
}

// ------------------------------------------------------------------ the palms
// desert.js palm142's own record: the trunk (its wood and its nuts), the fronds where they stand, the crown about its
// pivot (the oasis's sway), the crown's top. Green: palmA-C by the palm's number; dry: palmDryA-C, as tall
export function blendPalm(v, dry = false) {
  if (!BLEND.palms || !BLEND_KIT.data()) return null;
  const name = (dry ? 'palmDry' : 'palm') + 'ABC'[v % 3];
  if (GEO.has(name)) return GEO.get(name);
  const id = new THREE.Matrix4(), wood = slot(name, 'wood'), nuts = slot(name, 'stone'), fronds = slot(name, 'cloth'), p = BLEND_KIT.data().pieces[name].spots.crown.p, pivot = new THREE.Vector3(...p);
  fronds.computeBoundingBox();
  const N = { trunk: mergeGeos([[wood, id], ...(nuts ? [[nuts, id]] : [])], true), fronds, crown: mergeGeos([[fronds, new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z)]], true), pivot, top: fronds.boundingBox.max.y, own: true };
  GEO.set(name, N);
  return N;
}

// ------------------------------------------------------------------ the ring
// the ring's rocks in one geometry, unindexed: each triangle takes the cliff's texture from the side it faces, at the
// terrain's scale (`tile` metres a repeat), and its tint (desertrim2112build.js); what lies under the ground is left out
export function blendRing(H, tile, tint) {
  const D = BLEND.rocks && BLEND_KIT.data(); if (!D?.ring) return null;
  const one = srgb1(D.shade1), P = [], N = [], U = [], C = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3(), p = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  for (const [name, x, y, z, a, sx, sy, sz, ao] of D.ring) {
    const g = slot(name, 'stone', ao), hid = bytes(ao), gp = g.attributes.position, gn = g.attributes.normal, gc = g.attributes.color, I = g.index;
    m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a, 0)), new THREE.Vector3(sx, sy, sz)); nm.getNormalMatrix(m);
    const V = [], W = [], deep = [];
    for (let i = 0; i < gp.count; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(m); n.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); V.push([p.x, p.y, p.z]); W.push([n.x, n.y, n.z]); deep.push(p.y < H(p.x, p.z) - 0.1); }
    for (let i = 0; i < I.count; i += 3) {
      const q = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (q.every((k) => deep[k]) || q.every((k) => !hid[k])) continue;
      const [A, B, E] = q.map((k) => V[k]); e.fromArray(B).sub(p.fromArray(A)); f.fromArray(E).sub(p); e.cross(f);
      const ax = Math.abs(e.x), ay = Math.abs(e.y), az = Math.abs(e.z);
      for (const k of q) {
        const v = V[k]; P.push(...v); N.push(...W[k]);
        U.push(...(ay > ax && ay > az ? [v[0] / tile, -v[2] / tile] : ax > az ? [v[2] / tile, v[1] * 1.25 / tile] : [v[0] / tile, v[1] * 1.25 / tile]));
        C.push(gc.getX(k) / one * tint[0], gc.getY(k) / one * tint[1], gc.getZ(k) / one * tint[2]);
      }
    }
  }
  const g = new THREE.BufferGeometry(), S = (k, v, w) => g.setAttribute(k, new THREE.Float32BufferAttribute(v, w)); S('position', P, 3); S('normal', N, 3); S('uv', U, 2); S('color', C, 3);
  return g;
}

// ------------------------------------------------------------------ the spotted rocks (k 0: the tower and its shoulders, 1: the horn)
export function blendSpotted(k, tint) {
  const D = BLEND.rocks && BLEND_KIT.data(); if (!D) return null;
  const name = ['spotA', 'spotB'][k]; if (GEO.has(name)) return GEO.get(name);
  const g = slot(name, 'stone').clone(), C = g.attributes.color, one = srgb1(D.shade1);
  for (let i = 0; i < C.count; i++) C.setXYZ(i, C.getX(i) / one * tint[0], C.getY(i) / one * tint[1], C.getZ(i) / one * tint[2]);
  GEO.set(name, g);
  return g;
}
