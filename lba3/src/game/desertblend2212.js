// DESERTBLEND-2212 (docs/lba-maturity/DESERTBLEND-2212.md; registry row 428): Desert Island's rocks and palms, modelled in
// Blender (tools/blender/desertblend2212_poly.py → assets/poly/desertblend2212.json, fetched with the desert like its other
// kits, props613.js): the north-west ring's rocks (desertrim2112build.js), the town's two spotted rocks
// (deserttown2build.js), every palm of the island (desert.js palm142); their soft shading baked by Cycles.
//   ?desertblend2212=old        none of it (the kit is not fetched)
//   =old-rocks  =old-palms      the code-built rocks; ORDER-142's palms
//   =old-ao                     the new pieces without their baked shading
//   =old-ringfar  =old-palmfar  the ring, the palms in the island's merged batches, always whole (as before their far versions)
//   =old-low                    Low draws them as the other presets do
// What stands where, how high, and every collider are the builders' own, as before: only what is drawn changes.
import * as THREE from 'three';
import { makeKit } from './kitpack.js';
import { PALM2412, palmTrunkOut } from './fix2412.js';   // (PALM-2412: the trunks turned outward; ?palm2412=old)
import { greenTrunk, greenFronds, greenPlain } from './green2612.js';   // (TEX-2612: the palms' bark and leaves; ?tex2612=old)
import { mergeGeos, BATCH, LodBatch, LOD_BATCHES, LOD_DETAIL } from './kit.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').getAll('desertblend2212').flatMap((v) => v.split(',')); } catch { return []; } })();
const on = !Q.includes('old');
export const BLEND = { rocks: on && !Q.includes('old-rocks'), palms: on && !Q.includes('old-palms'), ao: !Q.includes('old-ao'), ringFar: !Q.includes('old-ringfar'), palmFar: !Q.includes('old-palmfar'), low: !Q.includes('old-low') };
export const KEYBLEND2212 = '2212', BLEND_URL = 'assets/poly/desertblend2212.json', BLEND_ON = BLEND.rocks || BLEND.palms;
export const BLEND_KIT = makeKit(BLEND_URL, 'desertblend2212');

const bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const srgb1 = (b) => { const v = b / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const GEO = new Map();
// a piece's slot as the kit has it, its baked shading multiplied in (`ao` another one: a ring rock's, baked where it stands)
function slot(name, kind, ao = null) {
  const key = ao ? null : name + '/' + kind; if (key && GEO.has(key)) return GEO.get(key);
  const base = BLEND_KIT.geometry(name, kind), S = BLEND_KIT.data()?.pieces?.[name]?.slots?.[kind]; if (!base || !S) return null;
  const g = base.clone(), C = g.attributes.color, out = PALM2412 && kind === 'wood' && name.startsWith('palm'), A = !out && BLEND.ao && (ao || S.a) ? bytes(ao || S.a) : null;
  if (out) palmTrunkOut(g);
  if (A) for (let i = 0; i < C.count; i++) { const k = (A[i] || 107) / 255;   // (0: buried, blendRing)
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k); }
  if (S.u) { const b = bytes(S.u), u = new Int16Array(b.buffer), U = new Float32Array(u.length); for (let i = 0; i < u.length; i++) U[i] = u[i] / 4096; g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); }
  if (key) GEO.set(key, g);
  return g;
}

// ------------------------------------------------------------------ the palms
// desert.js palm142's own record: the trunk (its wood and its nuts), the fronds where they stand, the crown about its
// pivot (the oasis's sway), the crown's top. Green: palmA-C by the palm's number; dry: palmDryA-C, as tall
export function blendPalm(v, dry = false, light = '') {
  if (!BLEND.palms || !BLEND_KIT.data()) return null;
  const name = (dry ? 'palmDry' : 'palm') + 'ABC'[v % 3] + light;
  if (GEO.has(name)) return GEO.get(name);
  const p = BLEND_KIT.data().pieces[name.replace('Light', '')].spots.crown.p, pivot = new THREE.Vector3(...p), S = [slot(name, 'wood'), slot(name, 'stone'), slot(name, 'cloth')];
  const id = new THREE.Matrix4(), wood = greenTrunk(S[0], light ? 4 : 7), nuts = S[1] && greenPlain(S[1]), fronds = greenFronds(S[2], pivot);
  fronds.computeBoundingBox();
  const N = { trunk: mergeGeos([[wood, id], ...(nuts ? [[nuts, id]] : [])], true), fronds, crown: mergeGeos([[fronds, new THREE.Matrix4().makeTranslation(-pivot.x, -pivot.y, -pivot.z)]], true), pivot, top: fronds.boundingBox.max.y, own: true };
  for (const k of ['trunk', 'fronds', 'crown']) N[k].userData.palm2212 = { v, dry, k };   // (blendFar)
  GEO.set(name, N);
  return N;
}

// ------------------------------------------------------------------ the ring
// the ring's rocks in one geometry, unindexed: each triangle takes the cliff's texture from the side it faces, at the
// terrain's scale (`tile` metres a repeat), and its tint (desertrim2112build.js); what lies under the ground is left out
export function blendRing(H, tile, tint) {
  const D = BLEND.rocks && BLEND_KIT.data(); if (!D?.ring) return null;
  const g = laid(D, D.ring, H, tile, tint); g.userData.ring2212 = { tile, tint };   // (blendFar)
  return g;
}
// some of its stones by themselves (KESHBEACH-2412: the two on the old pier's ramp)
export const blendStones = (list, H, tile, tint) => { const D = BLEND.rocks && BLEND_KIT.data(); return D?.ring ? laid(D, list, H, tile, tint) : null; };
// (H null: a light part, whole: its foot stands in the ground)
function laid(D, list, H, tile, tint) {
  const one = srgb1(D.shade1), P = [], N = [], U = [], C = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3(), p = new THREE.Vector3(), n = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3();
  for (const [name, x, y, z, a, sx, sy, sz, ao, lean = 0] of list) {
    const g = slot(name, 'stone', ao), hid = ao && bytes(ao), gp = g.attributes.position, gn = g.attributes.normal, gc = g.attributes.color, I = g.index;
    m.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(lean, a, 0)), new THREE.Vector3(sx, sy, sz)); nm.getNormalMatrix(m);
    const V = [], W = [], deep = [];
    for (let i = 0; i < gp.count; i++) { p.fromBufferAttribute(gp, i).applyMatrix4(m); n.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize(); V.push([p.x, p.y, p.z]); W.push([n.x, n.y, n.z]); deep.push(!!H && p.y < H(p.x, p.z) - 0.1); }
    for (let i = 0; i < I.count; i += 3) {
      const q = [I.getX(i), I.getX(i + 1), I.getX(i + 2)]; if (q.every((k) => deep[k]) || (hid && q.every((k) => !hid[k]))) continue;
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

// ------------------------------------------------------------------ far off, and on Low: the light versions
// (tools/blender/desertblend2212_light.py) The ring and the palms leave the island's merged batch, where a cell is drawn whole
// or not at all, for two batches of their own pieces (kit.js LodBatch: one draw each, every piece culled by itself):
//   the ring   in six parts, one draw where its two cells were two; light once he and the camera are FAR.ring m from it
//   the palms  in the dry shrubs' batch, which is drawn anyway: no draw more; each light FAR.palm m from him and the camera
// Low (and Auto's low tier) always draws the light ones and casts with them; the preset may change in play. Elsewhere what
// casts is always the full piece. Without WEBGL_multi_draw, or with the switches above: the island's batch, as before.
// Nothing nearer than FAR changes; light from FAR + OUT, whole again at FAR + IN: a step to and fro on the line shows nothing.
export const FAR = { ring: 70, palm: 80, IN: 1, OUT: 5 };
const LIGHT = { on: false }, light = () => BLEND.low && LOD_DETAIL.near < 30;   // (28 on Low, 18 for Auto's low tier; Medium 34)

// bm's pieces I { id, hi, lo, d(x, z): metres to it in bm's own axes, near }: each main pass chooses by where its camera and he
// stand, each shadow pass by the preset, and leaves out what cannot throw a shadow into the view (as shadowcull.js does with the
// cells they came from; a pass into the kept map, shadowcache.js, has no such camera and takes them all)
const _F = new THREE.Frustum(), _M = new THREE.Matrix4(), _B = new THREE.Box3(), _S = new THREE.Sphere(), _D = new THREE.Vector3(), DROP = 8;   // (shadowcull.js SWEEP_DROP)
function farBatch(bm, L) {
  const P = THREE.BatchedMesh.prototype, him = { x: Infinity, z: Infinity }, eye = { x: Infinity, z: Infinity };
  const put = (I, g) => { if (I.now !== g) { bm.setGeometryIdAt(I.id, g); I.now = g; } };
  const look = () => { const lo = light(), at = bm.matrixWorld.elements; for (const I of L) { const d = Math.min(I.d(him.x - at[12], him.z - at[14]), I.d(eye.x - at[12], eye.z - at[14])); I.near = d < I.far + (I.near ? FAR.OUT : FAR.IN); I.whole = I.near && !lo; } };
  // a piece's shadow: its sphere moved down the sun's way (the shadow camera's own axis) by its height and DROP
  const reaches = (I) => { bm.getMatrixAt(I.id, _M).premultiply(bm.matrixWorld); bm.getBoundingSphereAt(I.hi, _S).applyMatrix4(_M); const H = bm.getBoundingBoxAt(I.hi, _B).max.y - _B.min.y + DROP, k = H / Math.max(_D.y, 0.05);
    for (const P of _F.planes) { const d = P.distanceToPoint(_S.center); if (Math.max(d, d - k * P.normal.dot(_D)) < -_S.radius) return false; } return true; };
  const cast = bm.onBeforeShadow;
  bm.onBeforeShadow = function (r, o, cam, sun, ...a) { const view = cam?.isPerspectiveCamera;
    if (view) { _F.setFromProjectionMatrix(_M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); _D.setFromMatrixColumn(sun.matrixWorld, 2).normalize(); for (const I of L) bm.setVisibleAt(I.id, reaches(I)); }
    try { return cast.call(this, r, o, cam, sun, ...a); } finally { if (view) for (const I of L) bm.setVisibleAt(I.id, true); } };
  bm.onBeforeRender = function (r, scene, cam, ...a) {   // (scene null: BatchedMesh.onBeforeShadow)
    if (scene) { if (cam.isPerspectiveCamera) { const e = cam.matrixWorld.elements; eye.x = e[12]; eye.z = e[14]; } look(); for (const I of L) put(I, I.whole ? I.hi : I.lo); } else { const lo = light(); for (const I of L) put(I, lo ? I.lo : I.hi); }
    return P.onBeforeRender.call(this, r, scene, cam, ...a);
  };
  const B = LOD_BATCHES.find((b) => b.mesh === bm), up = B.update.bind(B);
  B.update = (focus, near) => { up(focus, near); him.x = focus.x; him.z = focus.z; turned(); B.moved?.(look); };
  return B;
}
// the static shadows are kept between frames (shadowcache.js): drawn again when the preset takes the light pieces or leaves them
function turned() { const lo = light(); if (LIGHT.on !== lo) { LIGHT.on = lo; globalThis.game?.shadowCache?.drop?.(); } }
// the merged batches a talk's camera keeps its shots clear of (camera.js, main.js camRig.batches) have these pieces no more: the
// same triangles by the cell, drawn in no pass
function forCamera(group, list) {
  for (const L of list.values()) { const m = new THREE.Mesh(mergeGeos(L, false), new THREE.MeshBasicMaterial()); m.name = 'blendSight'; m.userData.drawBatch = m.userData.drawBatched = true; m.layers.disableAll(); m.matrixAutoUpdate = false; group.add(m); }
}
const cellOf = (x, z) => Math.floor(x / 48) + ',' + Math.floor(z / 48);
const part = (g, from) => {   // (the triangles `from` of a geometry whose corners are its own)
  const q = new THREE.BufferGeometry(), I = g.index;
  for (const [k, w] of [['position', 3], ['normal', 3], ['uv', 2], ['color', 3]]) { const a = g.attributes[k].array, A = new Float32Array(from.length * 3 * w); let n = 0;
    for (const t of from) for (let c = 0; c < 3; c++) { const v = I ? I.getX(t * 3 + c) : t * 3 + c; for (let j = 0; j < w; j++) A[n++] = a[v * w + j]; }
    q.setAttribute(k, new THREE.BufferAttribute(A, w)); }
  q.setIndex([...Array(from.length * 3).keys()]); return q;
};

// B: the island's batch before it is merged; shrubs: the shrubs' own batch; crowns: the oasis's palms (desert.js), whose heads
// sway and are drawn by themselves; returns { tint(colour): the fronds' (the oasis's level), settle(): the ring's half, once the
// passes over a finished area have run (regions.js finish: the bank behind the ring drawn as its rock is in its mesh) }
export function blendFar({ B, group, shrubs, crowns, leaf, mat, green = null, tint = null }) {   // (TEX-2612: green, the shrubs' and the palms' material; tint: the fronds' colour, `leaf` is lifted for its picture)
  const D = BLEND_KIT.data(), out = { tint() {}, settle() {}, made() {}, ring: null, palms: null }; if (!BATCH.on || !D?.parts) return out;
  const take = (f) => { const T = []; for (const [mat, list] of B.items) { const rest = list.filter((e) => !(f(e[0]) && T.push([...e, mat]))); if (rest.length < list.length) { if (rest.length) B.items.set(mat, rest); else B.items.delete(mat); } } return T; };
  const own = BLEND.ringFar && [...B.items].find(([, l]) => l.length === 1 && l[0][0].userData.ring2212);
  // (the ground in front of it stays ground: engine/bank512.js draws a steep bank as the wall behind it, in that wall's mesh, and
  //  the light parts, far off and on Low, had none of it: two triangles of the west shore were a hole)
  if (own) out.made = (L) => { for (const q of L) if (q.material === own[0]) q.userData.noBank = true; };
  if (own) out.settle = () => {
    const whole = group.children.find((q) => q.isMesh && !q.isBatchedMesh && q.material === own[0]); if (!whole || out.ring) return; whole.removeFromParent();
    const mat = own[0], { tile, tint } = own[1][0][0].userData.ring2212, g = whole.geometry, p = g.attributes.position, n = g.index.count / 3, by = D.parts.map(() => []), box = D.parts.map(() => [9e9, 9e9, -9e9, -9e9]);
    for (let t = 0; t < n; t++) { let x = 0, z = 0; const v = [0, 1, 2].map((c) => g.index.getX(t * 3 + c)); for (const c of v) { x += p.getX(c) / 3; z += p.getZ(c) / 3; }
      let k = 0, best = 9e9; D.parts.forEach(([a, b], i) => { const d = (x - a) ** 2 + (z - b) ** 2; if (d < best) { best = d; k = i; } }); by[k].push(t);
      const b = box[k]; for (const c of v) { b[0] = Math.min(b[0], p.getX(c)); b[1] = Math.min(b[1], p.getZ(c)); b[2] = Math.max(b[2], p.getX(c)); b[3] = Math.max(b[3], p.getZ(c)); } }
    const far = (x, z) => { let d = Infinity; for (const [x0, z0, x1, z1] of box) d = Math.min(d, Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1))); return d; };   // (the whole ring at once: no part of it light beside a full one)
    const L = new LodBatch(group, mat), id = new THREE.Matrix4(), S = new Map();
    D.parts.forEach((o, k) => { const hi = part(g, by[k]), lo = laid(D, [['ringL' + k, o[0], 0, o[1], 0, 1, 1, 1, null]], null, tile, tint); L.add(hi, part(lo, [...Array(lo.attributes.position.count / 3).keys()]), id); S.set(k, [[hi, id]]); });
    const bm = L.build(), I = L.inst.map((q) => ({ id: q.k, hi: q.hi, lo: q.lo, now: q.hi, near: true, far: FAR.ring, d: far })); L.lod = false; bm.name = 'ringBatch'; bm.userData.gpuGroup = 'scenery';
    farBatch(bm, I); forCamera(group, S); out.ring = { mesh: bm, list: I };
  };
  if (BLEND.palms && BLEND.palmFar && shrubs?.isBatchedMesh && shrubs.material === (green || mat)) {
    const T = take((g) => g.userData.palm2212).map(([g, m]) => [g.userData.palm2212, m]), sight = new Map(), I = [], ids = new Map(), white = new THREE.Color(1, 1, 1);
    for (const c of crowns) if (c.n2212 && c.g.visible) { c.g.remove(c.trunk); c.g.updateMatrix(); T.push([{ v: c.n2212.v, dry: false, k: 'trunk' }, c.g.matrix.clone()]); }
    const geoOf = ({ v, dry, k }, l) => blendPalm(v, dry, l)[k], all = new Set(T.flatMap(([q]) => [geoOf(q, ''), geoOf(q, 'Light')]));
    let nv = shrubs._maxVertexCount, ni = shrubs._maxIndexCount; for (const g of all) { nv += g.attributes.position.count; ni += g.index.count; }
    shrubs.setInstanceCount(shrubs._maxInstanceCount + T.length); shrubs.setGeometrySize(nv, ni); for (const g of all) ids.set(g, shrubs.addGeometry(g)); shrubs.boundingSphere = shrubs.boundingBox = null;
    for (const [q, m] of T) {
      const e = m.elements, x = e[12], z = e[14], hi = ids.get(geoOf(q, '')), i = shrubs.addInstance(hi), key = cellOf(x, z);
      shrubs.setMatrixAt(i, m); shrubs.setColorAt(i, white);
      I.push({ id: i, hi, lo: ids.get(geoOf(q, 'Light')), now: hi, near: true, far: FAR.palm, d: (a, b) => Math.hypot(a - x, b - z), k: q.k });
      if (!sight.has(key)) sight.set(key, []); sight.get(key).push([geoOf(q, ''), m]);
    }
    forCamera(group, sight);
    // the oasis's three heads, each with its own trunk
    const heads = crowns.filter((c) => c.n2212 && c.g.visible).map((c) => ({ head: c.head, hi: c.head.geometry, lo: blendPalm(c.n2212.v, false, 'Light').crown, trunk: I.find((q) => q.k === 'trunk' && q.d(c.g.position.x, c.g.position.z) < 0.01) }));
    farBatch(shrubs, I).moved = (look) => { look(); for (const h of heads) { const g = h.trunk.whole ? h.hi : h.lo; if (h.head.geometry !== g) h.head.geometry = g; } };
    out.tint = (c) => { for (const q of I) if (q.k === 'fronds') shrubs.setColorAt(q.id, c); }; out.tint(green && tint ? tint : leaf.color);
    out.palms = { mesh: shrubs, list: I, heads };
  }
  return out;
}
