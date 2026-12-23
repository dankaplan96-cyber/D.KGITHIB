// Draw batches (RENDER-INV): the main pass's twin of shadowcull.js's shadow batches, one mechanism for every area.
//
// Measured on Citadel's street at Medium (1366×768): ~300 draw calls a frame, most of them static pieces from
// different builders (the town, the harbour, the props, the city dressing: each merged only within its own group,
// often one draw per colour). Each draw costs ~30–50 µs of the game's CPU in three.js before the GPU sees it, and on
// the user's laptop that submission is most of the frame.
//
// When an area (Citadel's root, a room or a region group) is first drawn, its static pieces are merged per CELL (m)
// into one mesh per material + attribute layout + flags. Plain-colour and colour-map-only standard materials are
// FOLDED first, with merge.js's own rules (the same as PERF-2's town): the piece's colour goes into the vertices, its
// roughness/metalness into an `rm` attribute and its map's repeat/offset into the UVs, so pieces of any colour drawn
// with the same texture (or none) share one vertex-coloured "twin" material and one draw. Other materials are drawn
// with the very same material object (a change to it still reaches the batch).
// The originals stay where they are, out of the main pass through layer 0 (the camera's layer; nothing else in the
// game uses layers but shadowcull.js, which leaves batched pieces alone). Batches replace main-pass draws only: a
// piece qualifies only if it does not cast its own shadow (shadowcull's members cast through its shadow batches).
//
// Every frame, after the world matrices are updated (Renderer.mid), every batched piece is checked: moved, hidden
// (itself or a parent), removed, another material or geometry, its geometry edited, casting a shadow, receiving
// differently, and for a folded piece its material's colour, roughness, metalness, visibility and map transform.
// Such a piece leaves its batch at once (layer 0 back on, drawn on its own from then on) and the cell is rebuilt in
// the same frame, so a door that opens, a lamp that changes colour or a prop that appears is never drawn stale.
//
// Left out: skinned / instanced / batched meshes, see-through or non-depth-writing materials (their draw order is per
// object), custom onBeforeRender, objects not frustum-culled, drawRange-limited or morphed geometry, tangents,
// interleaved attributes, anything under userData.keep (builders' marker for parts that move or toggle) and shadow
// proxies. Mirrored pieces get their own batches (winding flipped).
import * as THREE from 'three';
import { plain, texOnly, twinOf } from './merge.js';
import { MW, walkCheckNote } from './drawcull.js';
import { TEXARRAY, arrayable, layerOf, arrayTwinOf, keyOf, flushArraysSteps, NA613, arrayableLin, keyLin, arrayTwinNA } from './texarray.js';

export const CELL = 48;
// PERF-RESEARCH-613 §17 (off by default until the user has seen it: a few far pixels differ; `?perf613loose=on`): in an area that asks (root.userData.lone613: Citadel, main.js) a
// piece that is alone of its kind in its cell joins the other lone ones of its kind over LOOSE613.n × CELL. Unlike `?loose`
// below, an array piece joins by the order rule of any run (overlapRuns), and a piece of a radius under LOOSE613.r stays
// alone, so the distance detail (shadowcull.js, which never leaves out a batched piece) can still leave it out far off.
export const LOOSE613 = { on: typeof location !== 'undefined' && /[?&]perf613loose=on\b/.test(location.search), n: 3, r: 0.6 };
const big613 = (o) => o.geometry.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() >= LOOSE613.r;
// PERF-CPU, tried: lone pieces gathered per LOOSE.n × CELL
//  (off: lone pieces were drawn on their own, each at its material's point of three's order; in a batch they move — the
//   same coincident-face change as above, 0.36 % of the Medium interior's pixels. `?loose` turns it on for probes)
export const LOOSE = { n: typeof location !== 'undefined' && /[?&]loose/.test(location.search) ? 3 : 1 };
// PERF-CALLS: the draw order kept only where it can show (`?nooverlap`: the gaps of PERF-CPU, for A/B and probes)
export const OVERLAP = { on: !(typeof location !== 'undefined' && /[?&]nooverlap/.test(location.search)) };
// KNOWN-613 (tests/arrival-steps.mjs A): the shadow batches' proxies (shadowcull.js: colour and depth writes off, drawn
// only into the shadow map) were counted as draws that keep their place in the order. They change no pixel of the main
// pass, but their materials are new at every shadow build, so their ids fell anywhere among the pieces' and split runs
// at random: an area's first draw-batch build after a session's earlier builds differed from every later one (the
// desert: 2 pieces left alone, one batch more). Left out, every build of an area is the same. `?proxyord613=old`: as before
export const PROXYORD613 = { on: typeof location === 'undefined' || !/[?&]proxyord613=old\b/.test(location.search) };
const orderless = (o) => PROXYORD613.on && !!o.userData.shadowProxy;
// PERF-167 B (H2: the draw count looking across the town from up top — the plateau's worst view 471 main draws, the
// depot's 503, the street's 310; most of the extra were whole pieces drawn on their own: alone of their kind in their
// cell, normal-mapped ones included). FAR batches: the area's lone pieces (eligible, but alone in their cell: drawn on
// their own) are also merged per FAR.cell square and kind, and such a far batch is drawn INSTEAD of its pieces while
// the camera is more than FAR.d from the batch's whole box (hysteresis FAR.hyst): from up top the town's lone pieces
// come in a few draws. Within FAR.d nothing changes — the pieces are drawn on their own exactly as before, and the
// near cells, their batches and their draw order are untouched (`?loose` showed that a near change makes coincident
// faces flicker). A far batch is checked each frame it is shown (its pieces' place, look, geometry, flags, shown): a
// piece that changed leaves it for good, drawn on its own, and the batch is remade. `?nofarbatch`: off (A/B, probes).
export const FAR = { on: !(typeof location !== 'undefined' && /[?&]nofarbatch/.test(location.search)), d: 60, hyst: 4, cell: 96 };
const _fp = new THREE.Vector3(), _fb = new THREE.Box3();
// PERF-RESEARCH-613 §13 (`?perf613lamp=old`: as before). The street lamps' glass follows the hour (lightlamps.js
// LAMPDAY-289 / LAMPS-315: its emissive strength and, for the blue globes, its glow's and glass's colour). A folded
// piece's look is in its batch's vertices, so a change of it made the piece leave its batch for good (watch below):
// every bulb in view was drawn alone from the title's first frame on (7–14 main draws in Citadel's views from up top).
// With the switch, a piece whose material is a lamp's glass (`userData.look613`, set by lightlamps.js) and that changed
// in its look only — the same place, material, geometry, flags and fold — goes back into its cells with its new look
// at the area's next settle point (a scene change into it, behind the black: readmit and settle below, which rebuild
// its cells there), when the hour's share stood still between the last two frames (`userData.steady613`: day or night,
// not the dusk's ramp, where it would leave again on the next frame). Its look's values are kept with it (`vals`): a
// look that changes and comes back to them (a room restores the bulbs and the open air dims them again on the way
// out) is the same look, and the piece stays. The vertices are written from the material as it is then, as any build;
// a piece whose look differs from its batch's leaves before the frame is drawn, as before. The far batches likewise.
export const LOOK613 = { on: typeof location === 'undefined' || !/[?&]perf613lamp=old\b/.test(location.search) };
const SPLIT = 0.5, SPLIT_TRIS = 3000;   // (PERF-BATTERY: a piece of 3000 triangles or more whose bounding radius is over half a cell is cut by triangle)
// WIDECUT-208 (PROPS-613's Desert: one more draw and +11k triangles over the guard's nine views, the kits' pieces the
// same weight as the old ones): a wide piece under SPLIT_TRIS is merged WHOLE into the batch of the cell its centre lies
// in, and that batch's bounds then reach as far as the piece does. The Desert's builders merge their pieces per colour
// over the whole area: once the kit took the rust jars, the rust shelf pots left (360 triangles in three houses, 59 m
// across) had their centre one cell further east, beside a 40 m spread of slate pieces (1 880), so both took the draw
// order of their shared twin and joined the batch of that 48 m cell, which grew from 15 m to 61 m across and was drawn,
// 5 130 triangles, from views that never saw the cell. In an area whose root asks for it (userData.wideCut: the Desert)
// such a piece is cut by cell like a large one: WIDE.tris triangles or more and a radius over half a cell (SPLIT, the
// same width rule); its triangles join the batches of the cells they lie in (their run, PERF-CALLS: the same order rules).
// Opt-in, not for every area: measured everywhere, the same rule also made one-part batches in cells that had none
// (the Platform +2 main draws, Ballastra +3). `?widecut=old`: cut only at SPLIT_TRIS everywhere.
export const WIDE = { on: typeof location === 'undefined' || !/[?&]widecut=old\b/.test(location.search), tris: 300 };
// (the one rule for the three places that decide it: the draw order's `cut`, overlapRuns' parts and assign(); wide: the area's opt-in)
const cutIt = (nt, r, cell, wide) => r > cell * SPLIT && (nt >= SPLIT_TRIS || (wide && nt >= WIDE.tris));
const _m = new THREE.Matrix4(), _nm = new THREE.Matrix3(), _v = new THREE.Vector3(), _c = new THREE.Vector3();
// ARRIVAL-2: the start of the unit runFor is running (Infinity outside one: a build run to its end never yields early).
// The builds' long loops (overlapRuns' fixed draws, parts and placing, the pieces, a cell's merge) also end their unit
// once it has run UNIT.ms, whatever their count: under load one 32-part placing unit was 113 ms here (Zeelich), a
// cut piece's vertices 34 ms (the tavern). The same work in the same order; only where the slices fall moves.
export const UNIT = { t0: Infinity, ms: 4 };
const long = () => performance.now() - UNIT.t0 > UNIT.ms;
const BASE_OBR = THREE.Object3D.prototype.onBeforeRender;

const shownIn = (o, root) => { for (let p = o; p && p !== root; p = p.parent) if (!p.visible) return false; return true; };
const attrSig = (g) => Object.keys(g.attributes).sort().map((n) => { const a = g.attributes[n]; return `${n}:${a.itemSize}:${a.normalized ? 1 : 0}:${a.array.constructor.name}`; }).join(',');

function eligible(o, root) {
  if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.isBatchedMesh || o.userData.shadowProxy || o.userData.drawBatch) return false;
  if (o.castShadow || !o.frustumCulled || o.onBeforeRender !== BASE_OBR || Array.isArray(o.material)) return false;
  const m = o.material, g = o.geometry;
  if (!m || !g?.attributes?.position || m.transparent || m.depthWrite === false || m.userData?.noBatch) return false;
  // (a shader of the game's own may read the object-space position — the foliage sway does: a batch's vertices are in
  //  the area's space; merge.js's twins only move roughness/metalness into the vertices, so they may)
  //  (userData.batchSafe: a builder's word that its own shader reads world space only (modelMatrix · position), which a
  //  batch keeps: ROCKDEPTH-1612's rocks)
  if (m.isShaderMaterial || ((m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) && !m.userData?.twin && !m.userData?.batchSafe)) return false;
  if (g.attributes.tangent || (g.morphAttributes && Object.keys(g.morphAttributes).length) || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return false;
  for (const a of Object.values(g.attributes)) if (a.isInterleavedBufferAttribute) return false;
  for (let p = o; p && p !== root; p = p.parent) if (p.userData.keep) return false;
  if (!shownIn(o, root) || !o.matrixWorld.elements.every(Number.isFinite)) return false;
  return true;
}
// (PERF-CPU probes: why a mesh is not in a batch — the first failing test of eligible(), or how it would be drawn)
export function explain(o, root) {
  if (!o.isMesh) return 'not a mesh';
  if (o.userData.drawBatched) return 'batched';
  if (!eligible(o, root)) {
    const m = o.material, g = o.geometry;
    if (o.castShadow) return 'casts its own shadow';
    if (Array.isArray(m)) return 'material array';
    if (m?.transparent || m?.depthWrite === false) return 'see-through';
    if (m?.isShaderMaterial) return 'shader material';
    if (m && (m.onBeforeCompile !== THREE.Material.prototype.onBeforeCompile || m.customProgramCacheKey !== THREE.Material.prototype.customProgramCacheKey) && !m.userData?.twin && !m.userData?.batchSafe) return 'own shader code (' + (m.name || m.type) + ')';
    if (g?.attributes?.tangent) return 'tangents';
    if (g?.drawRange && (g.drawRange.start !== 0 || g.drawRange.count !== Infinity)) return 'draw range';
    if (g && Object.values(g.attributes).some((a) => a.isInterleavedBufferAttribute)) return 'interleaved';
    for (let p = o; p && p !== root; p = p.parent) if (p.userData.keep) return `keep (${p.name || p.type}${p === o ? '' : ' > …'})`;
    if (!shownIn(o, root)) return 'hidden';
    return 'other (skinned, instanced, not culled, onBeforeRender, NaN matrix)';
  }
  const F = recipe(o, true);
  if (!F) { const m = o.material, A = o.geometry.attributes; return `not foldable (${m.type}${m.map ? ' map' : ''}${m.vertexColors ? ' vc' : ''}${A.color ? ' colorAttr' : ''}${m.emissive && m.emissive.r + m.emissive.g + m.emissive.b ? ' emissive' : ''}${m.normalMap ? ' normalMap' : ''}${m.map && m.map.wrapS !== THREE.RepeatWrapping ? ' clamp' : ''}): alone in its cell`; }
  return 'foldable but alone in its cell';
}
// merge.js plain() without its no-emissive rule (an emissive colour folds into the arrays' vertices; an emissive map does not)
const plainE = (m, withMap, vc) => m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && (vc || !m.vertexColors) && !m.transparent && m.opacity === 1 && !m.alphaTest
  && (withMap || !m.map) && !m.emissiveMap && !m.normalMap && !m.roughnessMap && !m.metalnessMap && !m.aoMap && !m.bumpMap && !m.alphaMap && !m.lightMap && !m.envMap && !m.displacementMap
  && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey;
// PERF-RESEARCH-613: a standard material with a colour map and a tangent-space normal map (and an occlusion map, or
// none), nothing else that the arrays' normal-mapped twin does not carry
const naOk = (m, vc) => m.isMeshStandardMaterial && !m.isMeshPhysicalMaterial && (vc || !m.vertexColors) && !m.transparent && m.opacity === 1 && !m.alphaTest
  && !!m.map && !!m.normalMap && m.normalMapType === THREE.TangentSpaceNormalMap && m.normalScale.x === m.normalScale.y
  && !m.emissiveMap && !m.roughnessMap && !m.metalnessMap && !m.bumpMap && !m.alphaMap && !m.lightMap && !m.envMap && !m.displacementMap
  && m.onBeforeCompile === THREE.Material.prototype.onBeforeCompile && m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey
  && arrayable(m.map) && arrayableLin(m.normalMap) && (!m.aoMap || (arrayableLin(m.aoMap) && keyLin(m.aoMap) === keyLin(m.normalMap)));
const sameXf = (a, b) => { const x = a.matrix.elements, y = b.matrix.elements; for (let i = 0; i < 9; i++) if (x[i] !== y[i]) return false; return true; };
// how a piece is drawn in a batch: folded into a twin (colour, rm and the map's transform into the vertices), or as is
// (PERF-CPU, arrays: a piece whose map is one of the world's painted textures, or a plain-colour piece, folds into the
//  texture-array twin (texarray.js) — pieces of every such texture in a cell share one batch; other maps as before)
function recipe(o, arrays = false) {
  const m = o.material, g = o.geometry, A = g.attributes;
  if (!A.normal || A.normal.itemSize !== 3) return null;
  const vc = !!A.color && A.color.itemSize === 3 && m.vertexColors;
  if (A.color && !vc) return null;                                   // (colours the material doesn't use: as is)
  // (PERF-CPU: a builder's own merged piece — merge.js's twin, its roughness / metalness already in its vertices — joins
  //  the arrays too, its `rm` copied)
  if (arrays && TEXARRAY.on && m.userData?.twin && m.userData.rm && !m.userData.arr && vc && A.rm?.itemSize === 2 && !m.transparent && (!m.map || (A.uv && arrayable(m.map)))) {
    const t = m.map; if (t?.matrixAutoUpdate) t.updateMatrix();
    const layer = layerOf(t || null); if (layer >= 0) return { twin: arrayTwinOf(m, keyOf(t || null)), tex: !!t, vc: true, arr: true, layer, preRM: true, ord: m.id };
  }
  // (PERF-CPU, arrays: a glowing piece — a lit window, a lamp's glass — folds too, its emissive colour × intensity in
  //  its vertices: the twin adds it where three adds the uniform)
  if (arrays && TEXARRAY.on && m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > 0 && plainE(m, !!A.uv && !!m.map, vc) && (!m.map || (A.uv && arrayable(m.map)))) {
    const t = m.map; if (t?.matrixAutoUpdate) t.updateMatrix();
    const layer = layerOf(t || null); if (layer >= 0) return { twin: arrayTwinOf(m, keyOf(t || null)), tex: !!t, vc, arr: true, layer, ord: m.id };
  }
  // (PERF-RESEARCH-613: a piece with a colour, a normal and — or not — an occlusion map, all painted canvases sharing one
  //  transform: folded into the arrays' normal-mapped twin, texarray.js arrayTwinNA. `?perf613na=old`: drawn as it is)
  if (arrays && TEXARRAY.on && NA613.on && A.uv && !A.tangent && naOk(m, vc)) {
    const t = m.map, n = m.normalMap, ao = m.aoMap;
    for (const x of [t, n, ao]) if (x?.matrixAutoUpdate) x.updateMatrix();
    if (sameXf(t, n) && (!ao || sameXf(t, ao))) {
      const layer = layerOf(t), nl = layerOf(n, true), al = ao ? layerOf(ao, true) : 0;
      if (layer >= 0 && nl >= 0 && al >= 0) return { twin: arrayTwinNA(m, keyOf(t), keyLin(n)), tex: true, vc, arr: true, layer, na: [nl, al, m.normalScale.x, ao ? m.aoMapIntensity : 0], ord: m.id };
    }
  }
  const tex = !!A.uv && texOnly(m, vc), flat = !tex && plain(m, false, vc);
  if (!tex && !flat) return null;
  const t = m.map; if (tex && t.matrixAutoUpdate) t.updateMatrix();
  if (arrays && TEXARRAY.on && (flat || arrayable(t))) { const layer = layerOf(flat ? null : t); if (layer >= 0) return { twin: arrayTwinOf(m, keyOf(flat ? null : t)), tex, vc, arr: true, layer, ord: twinOf(m, true).id }; }
  return { twin: twinOf(m, true), tex, vc };
}
// what a folded piece's look depends on, to notice a change (the material object stays the same)
const lookOf = (m) => { const t = m.map; return [m.color.r, m.color.g, m.color.b, m.roughness, m.metalness, m.visible, m.opacity, m.emissive.r + m.emissive.g + m.emissive.b, m.transparent, t ? t.offset.x + ',' + t.offset.y + ',' + t.repeat.x + ',' + t.repeat.y + ',' + t.rotation : ''].join('|'); };
// PERF-CPU: the same look as numbers, kept on the material with a version that moves when any of them changes (worked out
// once a frame per material; no string built each frame). NaN equals NaN here, as the strings did.
const LOOK_N = 30;   // (PERF-RESEARCH-613: + the normal and occlusion maps and their strengths)
const _srcId = new WeakMap(); let _srcN = 0;
const srcId = (src) => { let i = _srcId.get(src); if (i === undefined) _srcId.set(src, (i = ++_srcN)); return i; };
function lookVals(m, out) {
  const t = m.map;
  out[0] = m.color.r; out[1] = m.color.g; out[2] = m.color.b; out[3] = m.roughness; out[4] = m.metalness; out[5] = m.visible ? 1 : 0; out[6] = m.opacity;
  out[7] = m.emissive.r; out[18] = m.emissive.g; out[19] = m.emissive.b; out[20] = m.emissiveIntensity; out[8] = m.transparent ? 1 : 0;
  if (t) { out[9] = 1; out[10] = t.offset.x; out[11] = t.offset.y; out[12] = t.repeat.x; out[13] = t.repeat.y; out[14] = t.rotation; out[15] = srcId(t.source); out[16] = t.version; out[17] = t.source.version; } else { out[9] = 0; out[10] = out[11] = out[12] = out[13] = out[14] = 0; out[15] = out[16] = out[17] = 0; }
  { const n = m.normalMap, ao = m.aoMap; out[21] = n ? srcId(n.source) : 0; out[22] = n ? n.version : 0; out[23] = n ? n.source.version : 0; out[24] = ao ? srcId(ao.source) : 0; out[25] = ao ? ao.version : 0; out[26] = ao ? ao.source.version : 0; out[27] = m.normalScale ? m.normalScale.x : 0; out[28] = m.normalScale ? m.normalScale.y : 0; out[29] = m.aoMapIntensity ?? 0; }
  return out;
}
const _lv = new Float64Array(LOOK_N);
// (LOOK613: a lamp's glass — its look's values kept with the piece when it is folded; equal: the batch's vertices hold them)
const lookKeep = (m) => (LOOK613.on && m.userData?.look613 ? lookVals(m, new Float64Array(LOOK_N)) : null);
const sameVals = (m, V) => { const b = lookVals(m, _lv); for (let i = 0; i < LOOK_N; i++) if (V[i] !== b[i] && !(V[i] !== V[i] && b[i] !== b[i])) return false; return true; };
function lookVer(m, F) {
  if (m.__lookF === F && F !== -1) return m.__lookV;
  m.__lookF = F;
  const a = (m.__look ??= new Float64Array(LOOK_N).fill(NaN)), b = lookVals(m, _lv);
  let same = m.__lookV !== undefined;
  for (let i = 0; i < LOOK_N && same; i++) if (a[i] !== b[i] && !(a[i] !== a[i] && b[i] !== b[i])) same = false;
  if (!same) { a.set(b); m.__lookV = (m.__lookV ?? 0) + 1; }
  return m.__lookV;
}
// CPU-WALK: whether any batched piece's geometry was edited since an area's last check, without reading every piece's
// attributes each frame (on the street ~400 pieces, each a chain of geometry → attributes → position → version, cold in
// the cache). Three moves an attribute's version only through its needsUpdate setter; a geometry's attributes change
// through setAttribute / deleteAttribute / setIndex (no code of ours assigns them directly: searched). Those on a batched
// piece's geometry or its position / index attribute move GEO.n; watch() compares the versions only when it moved.
const WATCH_G = new WeakSet(), WATCH_A = new WeakSet();
export const GEO = { n: 0, off: typeof location !== 'undefined' && (/[?&]nofreeze/.test(location.search) || !!globalThis.__nofreeze) };   // (?nofreeze: as before, with drawcull.js's MW.frozen)
{
  const BA = THREE.BufferAttribute.prototype, d = Object.getOwnPropertyDescriptor(BA, 'needsUpdate');
  if (d?.set) Object.defineProperty(BA, 'needsUpdate', { get: d.get, set(v) { if (v === true && WATCH_A.has(this)) GEO.n++; d.set.call(this, v); }, configurable: true, enumerable: d.enumerable });
  else GEO.off = true;   // (another three: the versions are compared every frame, as before)
  const BG = THREE.BufferGeometry.prototype;
  for (const k of ['setAttribute', 'deleteAttribute', 'setIndex']) { const f = BG[k]; BG[k] = function (...a) { if (WATCH_G.has(this)) GEO.n++; return f.apply(this, a); }; }
}
const watchGeo = (g) => { WATCH_G.add(g); const P = g.attributes.position; if (P) WATCH_A.add(P); if (g.index) WATCH_A.add(g.index); };
// (a piece under an object with its own updateMatrixWorld (a camera, a skinned mesh): its matrices are three's, not
//  drawcull.js's, so it is always compared in full)
const ownUpdate = (o, root) => { for (let p = o.parent; p && p !== root; p = p.parent) if (p.updateMatrixWorld !== THREE.Object3D.prototype.updateMatrixWorld) return true; return false; };

// FIRST-BUILD: a plane key's distance bins are PLANE_D apart (its normal's part is below it: 129³ < 2.2e6), and a part's
// set of keys is a flat open-addressed table of numbers (integers up to ~1e13: no Set of boxed numbers); `list` holds
// them in the order added
const PLANE_D = 2.2e6;
class PlaneSet {
  constructor(n) { let c = 16; while (c < Math.min(n, 2048) * 2) c <<= 1; this.mask = c - 1; this.keys = new Float64Array(c).fill(NaN); this.list = new Float64Array(Math.max(4, Math.min(n, c >> 1))); this.n = 0; }
  slot(k) { const lo = k | 0, hi = (k / 4294967296) | 0; return Math.imul(lo ^ Math.imul(hi, 0x85EBCA6B), 0x9E3779B1) >>> 0 & this.mask; }
  has(k) { const K = this.keys, m = this.mask; for (let i = this.slot(k); ; i = (i + 1) & m) { const v = K[i]; if (v === k) return true; if (v !== v) return false; } }
  add(k) {
    const K = this.keys, m = this.mask;
    let i = this.slot(k);
    for (; ; i = (i + 1) & m) { const v = K[i]; if (v === k) return; if (v !== v) break; }
    K[i] = k;
    if (this.n === this.list.length) { const L = new Float64Array(this.list.length * 2); L.set(this.list); this.list = L; }
    this.list[this.n++] = k;
    if (this.n * 2 > K.length) this.grow();
  }
  grow() { const L = this.list, n = this.n; let c = this.keys.length * 2; this.mask = c - 1; this.keys = new Float64Array(c).fill(NaN); const K = this.keys; for (let j = 0; j < n; j++) { let i = this.slot(L[j]); while (K[i] === K[i]) i = (i + 1) & this.mask; K[i] = L[j]; } }
}
const keepOne = (C) => C.sortId !== undefined && C.list[0].fold?.ord !== C.list[0].o.material.id;
class Area {
  // ARRIVAL-STEPS: `staged` — the build is a generator (this.gen) its owner runs in time-bounded slices (DrawBatch.slice),
  // one per black frame of a scene change; otherwise it runs to the end here, as before. The same pieces, cells and
  // batches either way: the steps are the build's own loops, cut between pieces and between cells.
  constructor(root, cell, fold = true, arrays = false, loose = LOOSE.n, exactArr = true, staged = false) {
    this.wide = WIDE.on && !!root.userData?.wideCut;   // (WIDECUT-208: the area's opt-in)
    this.root = root; this.cells = new Map(); this.members = []; this.ms = 0; this.cell = cell; this.ids = 0; this.loose = loose; this.lone613 = LOOSE613.on && root.userData?.lone613 ? LOOSE613.n : 1;
    const t0 = performance.now();
    this.gen = this.make(fold, arrays, exactArr);
    if (!staged) { while (!this.gen.next().done); this.gen = null; this.ms = performance.now() - t0; }
  }
  *make(fold, arrays, exactArr) {
    const root = this.root, t0 = performance.now();
    root.updateMatrixWorld(true);
    this.inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    const rootFlip = root.matrixWorld.determinant() < 0;
    const pieces = [], found = [];
    const kindKey = (o, F, flip) => [(F ? F.twin : o.material).uuid, F ? (F.arr ? 'fold:arr' : F.tex ? 'fold:uv' : 'fold') : attrSig(o.geometry) + (o.geometry.index ? '|i' : ''), o.receiveShadow, o.renderOrder, flip].join('|');
    const scan = [];
    root.traverse((o) => { if (eligible(o, root)) scan.push(o); });
    yield 'scan';
    let y = 0;
    for (const o of scan) {
      if ((++y & 31) === 0 || long()) yield 'pieces';
      if (!o.parent || !eligible(o, root)) continue;   // (removed or changed since the list was made: as if not met)
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      _c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
      if (!Number.isFinite(_c.x + _c.z)) continue;
      const flip = (o.matrixWorld.determinant() < 0) !== rootFlip, F0 = fold ? recipe(o, false) : null;
      found.push({ o, flip, F0, cx: _c.x, cz: _c.z });
    }
    const P = this.prof = { scan: performance.now() - t0, order: 0, assign: 0, arrays: 0, build: 0, pieces: found.length };   // (PERF-CALLS: where an area's first build goes)
    let tq = performance.now();
    // PERF-CPU, arrays: where two pieces' faces coincide, the one drawn later shows, and three orders opaque draws by
    // material: a piece moved into a batch drawn at another point of that order changes which face shows (Medium
    // interior, every foldable piece in its cell's array batch: the stove's tiles and a wicker panel, a wall's tiles and
    // stone, 0.5 % of the pixels; `?arrall` for that version). So each piece keeps its place: `ord`, the id of the
    // material it was drawn with before (its texture's twin when it was in a folded batch — at least one more such
    // piece in its cell, or cut over several cells — its own when it was drawn alone or in a batch of its own material).
    const exact = this.exact = exactArr;
    if (arrays && TEXARRAY.on && exact) {
      const n = new Map(), keyOf0 = (e) => kindKey(e.o, e.F0, e.flip) + '|' + Math.floor(e.cx / this.cell) + ',' + Math.floor(e.cz / this.cell);
      for (const e of found) { const k = keyOf0(e); n.set(k, (n.get(k) || 0) + 1); }
      for (const e of found) {
        if ((++y & 31) === 0 || long()) yield 'order';
        const g = e.o.geometry, nt = Math.floor((g.index ? g.index.count : g.attributes.position.count) / 3);
        const cut = cutIt(nt, g.boundingSphere.radius * e.o.matrixWorld.getMaxScaleOnAxis(), this.cell, this.wide);
        const F = recipe(e.o, true);
        if (F?.arr) { F.ord = e.F0 && (cut || n.get(keyOf0(e)) > 1) ? e.F0.twin.id : e.o.material.id; e.F = F; }
      }
      if (OVERLAP.on) yield* this.overlapRuns(found, root, kindKey);
      else {
      // The ids of every material this area still draws with (its other pieces' own materials and twins) cut the order
      // into gaps; pieces whose `ord` falls in one gap share a batch, drawn at that place (`__sortId`, renderer.js's
      // opaque sort); pieces of different gaps do not. In a batch, its pieces in `ord` order (build()).
      const other = new Set(), arr = new Set();
      for (const e of found) if (e.F?.arr) arr.add(e.o);
      root.traverse((o) => {
        if (arr.has(o) || !(o.isMesh || o.isLine || o.isPoints || o.isSprite) || !o.material || orderless(o)) return;
        for (const m of Array.isArray(o.material) ? o.material : [o.material]) other.add(m.id);
      });
      for (const e of found) if (!e.F?.arr && e.F0) other.add(e.F0.twin.id);
      // Arrays of different sizes are different batches: within a gap, pieces in `ord` order go into one batch only
      // while their array stays the same (a run); a piece of another size between them starts a new run.
      const ids = Float64Array.from(other).sort(), A = found.filter((e) => e.F?.arr).sort((x, y) => x.F.ord - y.F.ord);
      let run = 0, gap0 = -1, twin0 = null, ord0 = -1;
      for (const e of A) {
        let lo = 0, hi = ids.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (ids[mid] < e.F.ord) lo = mid + 1; else hi = mid; }
        if (lo !== gap0 || (e.F.twin !== twin0 && e.F.ord !== ord0)) run++;
        gap0 = lo; twin0 = e.F.twin; ord0 = e.F.ord; e.F.gap = run;
      }
      }
    }
    P.order = performance.now() - tq; tq = performance.now();
    yield 'order';
    for (const { o, flip, F0, F: F1 } of found) {
      if ((++y & 15) === 0 || long()) yield 'assign';
      const g = o.geometry, F = arrays && TEXARRAY.on && fold ? (exact ? F1 || F0 : recipe(o, true)) : F0;
      const mat = F ? F.twin : o.material, sig = F ? (F.arr ? 'fold:arr' + (F.gap !== undefined ? ':' + F.gap : '') : F.tex ? 'fold:uv' : 'fold') : attrSig(g) + (g.index ? '|i' : '');
      const M = { o, fold: F, pre: F?.pre || null, mat: o.matrixWorld.clone(), material: o.material, look: F ? lookOf(o.material) : null, lv: F ? lookVer(o.material, -1) : 0, vals: F ? lookKeep(o.material) : null, okF: -1, own: ownUpdate(o, root), geo: g, ver: g.attributes.position.version, iver: g.index ? g.index.version : -1, rs: o.receiveShadow,
        kind: { key: [mat.uuid, sig, o.receiveShadow, o.renderOrder, flip].join('|'), material: mat, fold: F ? { tex: F.tex, arr: !!F.arr, na: !!F.na } : null, flip, receiveShadow: o.receiveShadow, renderOrder: o.renderOrder } };
      this.assign(M);
      pieces.push(M);
    }
    // PERF-CPU: a whole piece alone in its cell (of its kind: on the arrivals, 81 of Zeelich's pieces — a crate, a sign, a
    // lamp post with its own texture size) joins the other lone pieces of its kind in a coarser cell (LOOSE × the cell)
    // instead of drawing on its own. Only what was alone moves; a cell with two or more pieces keeps its size.
    const wide = Math.max(this.loose, this.lone613);
    if (wide > 1) {
      const lone = [];
      // (an array piece's place in the order is its run's: overlapRuns has already grouped the lone ones)
      for (const [k, C] of this.cells) if (C.list.length === 1 && C.list[0].cells.length === 1 && C.list[0].parts.get(C.id) === null && (this.loose > 1 || (!C.list[0].pre && big613(C.list[0].o)))) { lone.push(C.list[0]); this.cells.delete(k); }
      const L = this.cell * wide;
      for (const M of lone) {
        _c.copy(M.geo.boundingSphere.center).applyMatrix4(M.o.matrixWorld);
        const key = M.kind.key + '|loose|' + Math.floor(_c.x / L) + ',' + Math.floor(_c.z / L);
        let C = this.cells.get(key);
        if (!C) { C = { key, id: this.ids++, ...M.kind, list: [], mesh: null, dirty: true }; this.cells.set(key, C); }
        M.cells = [C]; M.parts = new Map([[C.id, null]]); C.list.push(M);
      }
    }
    // a cell with one piece that lies wholly in it stays as it was (nothing to save); a piece cut over several cells
    // is batched in all of them (PERF-BATTERY: so the parts out of view are culled)
    // (PERF-CALLS: or a piece whose place in the order is another material's — its texture's twin, shared with pieces
    //  now in other runs: drawn alone it would sort at its own material's id; as a batch of one, at its run's place)
    for (const [k, C] of this.cells) if (C.list.length < 2 && !(C.list.length === 1 && (C.list[0].cells.length > 1 || keepOne(C)))) { for (const M of C.list) M.cells = []; this.cells.delete(k); }
    for (const M of pieces) if (M.cells.length) { this.members.push(M); M.o.layers.disable(0); M.o.userData.drawBatched = true; watchGeo(M.geo); }
    const lone = FAR.on ? pieces.filter((M) => !M.cells.length) : [];   // (PERF-167 B: the far batches' pieces)
    P.assign = performance.now() - tq;
    yield 'assign';
    tq = performance.now();
    for (const _ of flushArraysSteps()) yield 'array';   // (PERF-CPU: an array that took this area's new textures, before its batches are drawn; ARRIVAL-STEPS: one a step)
    P.arrays = performance.now() - tq;
    tq = performance.now();
    for (const C of this.cells.values()) { yield* this.buildSteps(C); yield 'cell'; }
    P.build = performance.now() - tq;   // (staged: the phases' times include the frames between their slices)
    if (lone.length) yield* this.farSteps(lone);
  }
  // PERF-167 B: the far batches (FAR above). Each lone piece joins the far cell of its kind (the material it is drawn
  // with — its fold twin, or its own — its layout, shadow flags, draw order group and winding) in its FAR.cell square;
  // a far cell of two or more pieces is merged (buildSteps, its pieces in their old order) and hidden until the camera
  // is far from it (farUpdate). A piece in a far cell keeps its own draws near: nothing else about it changes.
  *farSteps(lone) {
    const L = FAR.cell, cells = (this.farCells = new Map());
    let y = 0;
    for (const M of lone) {
      if ((++y & 63) === 0 && long()) yield 'far';
      const o = M.o, g = M.geo, F = M.fold, k = M.kind;
      if (!o.parent) continue;
      if (!g.boundingBox) g.computeBoundingBox();
      const sig = F ? (F.arr ? 'fold:arr' : F.tex ? 'fold:uv' : 'fold') : attrSig(g) + (g.index ? '|i' : '');
      _c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld);
      _fb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      if (_fb.isEmpty() || !Number.isFinite(_fb.min.x + _fb.max.x + _fb.min.y + _fb.max.y + _fb.min.z + _fb.max.z)) continue;
      const key = [k.material.uuid, sig, k.receiveShadow, k.renderOrder, k.flip, Math.floor(_c.x / L), Math.floor(_c.z / L)].join('|');
      let C = cells.get(key);
      if (!C) { C = { key, id: this.ids++, ...k, list: [], mesh: null, dirty: true, far: true, box: new THREE.Box3(), shown: false }; cells.set(key, C); }
      C.box.union(_fb); C.list.push(M); M.parts.set(C.id, null); M.far = C; M.farSeq = y;
    }
    for (const [key, C] of cells) if (C.list.length < 2) { for (const M of C.list) M.far = null; cells.delete(key); }
    yield 'far';
    for (const C of cells.values()) { yield* this.farBuild(C); yield 'far cell'; }
  }
  *farBuild(C) {
    if (C.mesh) { C.mesh.geometry.dispose(); this.root.remove(C.mesh); C.mesh = null; }
    C.dirty = false;
    if (C.list.length < 2) { for (const M of C.list) { M.far = null; if (C.shown) { M.o.layers.enable(0); delete M.o.userData.farBatched; } } C.list.length = 0; C.shown = false; return; }
    // (buildSteps' merge, a whole piece each: the same vertices as its own draws, in its old order within the batch)
    const W = { list: C.list, fold: C.fold, id: C.id, material: C.material, receiveShadow: C.receiveShadow, renderOrder: C.renderOrder, flip: C.flip, mesh: null };
    const saved = this._meshes;
    yield* this.buildSteps(W);
    this._meshes = saved;
    C.mesh = W.mesh;
    if (!C.mesh) return;
    C.mesh.name = 'farBatch'; C.mesh.userData.farBatch = true; C.mesh.visible = C.shown;
  }
  // (a far cell's piece as it was merged: in place, shown, same material, look, geometry and flags, in no near batch)
  farSame(M, up, F) {
    const o = M.o, g = o.geometry;
    return !M.out && !!o.parent && o.visible && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && !o.userData.drawBatched
      && g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver && o.matrixWorld.equals(M.mat) && up(o.parent) && (!M.look || lookVer(o.material, F) === M.lv || this.lookBack(M, F));
  }
  // (LOOK613: a lamp's glass whose look moved and came back to the values its batch holds: the same look — its version taken)
  lookBack(M, F) { if (!M.vals || !LOOK613.on || !sameVals(M.o.material, M.vals)) return false; M.lv = lookVer(M.o.material, F); return true; }
  // every frame drawn (DrawBatch.update, after the world matrices): each far batch shown or not by the camera's distance
  // from its box; a shown one's pieces checked (a changed piece leaves it for good, the batch is remade when next shown)
  farUpdate(camera) {
    const cells = this.farCells; if (!cells?.size || !camera) return;
    // (FAR.off: A/B at run time, tests/draws-up-top.mjs; farOk false: the far batches wait — main.js: while shadowcull.js's
    //  distance detail hides small far pieces from the main pass (Medium, Low), which a batch could not follow piece by piece)
    if (FAR.off || this.farOk?.() === false) { for (const C of cells.values()) if (C.shown) this.farHide(C); return; }
    camera.updateMatrixWorld();
    _fp.setFromMatrixPosition(camera.matrixWorld);
    const root = this.root, shown = this._farShown ??= new Map(); shown.clear();
    const up = (p) => { if (!p || p === root) return true; let v = shown.get(p); if (v === undefined) shown.set(p, (v = p.visible && up(p.parent))); return v; };
    const F = MW.ok ? MW.frame : -1;
    for (const C of cells.values()) {
      const d = C.box.distanceToPoint(_fp), want = d > FAR.d + (C.shown ? -FAR.hyst : FAR.hyst);
      if (C.shown) {
        let bad = !want;
        if (!bad) for (const M of C.list) if (!this.farSame(M, up, F)) { bad = true; break; }
        if (bad) this.farHide(C);
        if (want && bad) this.farShow(C, up, F);   // (a piece changed: it leaves, the rest shown again as one)
      } else if (want) this.farShow(C, up, F);
    }
  }
  farShow(C, up, F) {
    let left = false;
    for (let i = C.list.length - 1; i >= 0; i--) { const M = C.list[i]; if (!this.farSame(M, up, F)) { C.list.splice(i, 1); M.far = null; left = true; if (M.vals) { M.farC = C; (this.farLeft ??= []).push(M); } } }   // (LOOK613: a lamp's glass, for its settle point)
    if (left || C.dirty || !C.mesh) { const it = this.farBuild(C); while (!it.next().done); this.farRemade = (this.farRemade || 0) + 1; }
    if (!C.mesh) { if (!C.list.length) this.farCells.delete(C.key); return; }
    for (const M of C.list) { M.o.layers.disable(0); M.o.userData.farBatched = true; }   // (shadowcull.js leaves its main-pass switch alone meanwhile, as for a near batch's piece)
    C.mesh.visible = true; C.shown = true; this._meshes = null;
  }
  farHide(C) {
    for (const M of C.list) { M.o.layers.enable(0); delete M.o.userData.farBatched; }
    if (C.mesh) C.mesh.visible = false;
    C.shown = false; this._meshes = null;
  }
  // (every far batch mesh, shown or not: uploads behind the black — main.js uploadBatches)
  farMeshes() { const L = []; if (this.farCells) for (const C of this.farCells.values()) if (C.mesh) L.push(C.mesh); return L; }
  // PERF-CALLS: the order kept only where it can show. Opaque draws are depth-tested, so the order of two draws changes
  // a pixel only where their surfaces lie at exactly the same depth (coincident faces), which needs their boxes to
  // touch. PERF-CPU's gaps kept every texture-array piece in its place against EVERY material the area draws with —
  // anywhere on the island — so most pieces with a texture or a colour of their own stayed alone (Zeelich: 38 lone
  // draws, the desert 44). Here a piece joins the run of its kind in its cell (one batch, drawn at the run's first
  // `ord`, its pieces in `ord` order) unless a draw whose box touches it would change sides: a draw that stays where
  // it is (anything not in a texture array, by its material's id and its twin's) with an id from the run's start up to
  // the piece's, or a piece already placed in another run that is drawn at or after this run's start. Pieces are
  // placed in `ord` order, so every touching pair keeps its order; the same check as PERF-CPU's wherever boxes touch.
  // Two draws of the same `ord` (the same material before) were ordered by distance, frame by frame: either order is
  // theirs. Placed pieces count only where they share a plane (coplanar(), below): only there can faces coincide. A
  // placed piece of the same kind in a neighbouring cell's run is not counted, as PERF-CPU's gaps did not (one run
  // across cells): its batch sorts at its own first `ord` — pieces of one kind meet across a cell line edge to edge.
  // A large piece's parts (cut per cell, as assign() does) are placed part by part with each part's own box. Draws
  // with another renderOrder never interleave (three sorts by it first); see-through draws come after all of them.
  *overlapRuns(found, root, kindKey) {
    const cell = this.cell, G = 8, grid = new Map(), EPS = 1e-3;
    const boxOf = (o) => { const g = o.geometry; if (!g) return null; let b;
      if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); b = o.boundingBox?.clone(); }
      else { if (!g.boundingBox) g.computeBoundingBox(); b = g.boundingBox?.clone(); }
      if (!b || b.isEmpty()) return null; b.applyMatrix4(o.matrixWorld); b.expandByScalar(EPS); return Number.isFinite(b.min.x + b.max.x + b.min.y + b.max.y + b.min.z + b.max.z) ? b : null; };
    // (a grid of 8 m squares; a box over 64 squares a side — the sea, the sky, the terrain — goes into one list tested always)
    const big = [], BIG = 64;
    const span = (b) => Math.floor(b.max.x / G) - Math.floor(b.min.x / G) >= BIG || Math.floor(b.max.z / G) - Math.floor(b.min.z / G) >= BIG;
    const put = (E) => { const b = E.box; if (span(b)) { big.push(E); return; } for (let i = Math.floor(b.min.x / G); i <= Math.floor(b.max.x / G); i++) for (let k = Math.floor(b.min.z / G); k <= Math.floor(b.max.z / G); k++) { const key = i * 100003 + k; let L = grid.get(key); if (!L) grid.set(key, (L = [])); L.push(E); } };
    let stamp = 0;
    const D = this.dbg = { parts: 0, joined: 0, fresh: 0, byFixed: 0, byPlaced: 0, big: 0, planeMs: 0, planeTris: 0, fixedMs: 0, partsMs: 0, placeMs: 0 };
    let tp = performance.now();
    const touching = (b, ro, fn) => { stamp++;
      for (const E of big) { if (E.ro !== ro) continue; E.seen = stamp; if (E.box.intersectsBox(b) && fn(E)) return true; }
      const i1 = Math.min(Math.floor(b.max.x / G), Math.floor(b.min.x / G) + BIG), k1 = Math.min(Math.floor(b.max.z / G), Math.floor(b.min.z / G) + BIG);
      for (let i = Math.floor(b.min.x / G); i <= i1; i++) for (let k = Math.floor(b.min.z / G); k <= k1; k++) {
        const L = grid.get(i * 100003 + k); if (!L) continue;
        for (const E of L) { if (E.seen === stamp || E.ro !== ro) continue; E.seen = stamp; if (E.box.intersectsBox(b) && fn(E)) return true; }
      }
      return false; };
    // the draws that stay where they are
    const arr = new Set(); for (const e of found) if (e.F?.arr) arr.add(e.o);
    const twinIds = new Map(); for (const e of found) if (!e.F?.arr && e.F0) twinIds.set(e.o, e.F0.twin.id);
    // (ARRIVAL-2: the objects listed first, in the walk's order, then their boxes in units: Zeelich's walk was one unit)
    const fixed = []; root.traverse((o) => { if (!arr.has(o) && (o.isMesh || o.isLine || o.isPoints) && o.material && !orderless(o)) fixed.push(o); });
    for (let i = 0; i < fixed.length; i++) {
      if ((i & 63) === 63 && long()) yield 'fixed draws';
      const o = fixed[i], box = boxOf(o); if (!box) continue;
      const ids = []; for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!m.transparent) ids.push(m.id);
      if (twinIds.has(o)) ids.push(twinIds.get(o));
      for (const id of ids) put({ fixed: true, ord: id, box, ro: o.renderOrder, seen: 0 });
    }
    D.fixedMs = performance.now() - tp;
    yield 'fixed draws';
    tp = performance.now();
    // the texture-array pieces, part by part (a part: the piece in one cell, or its triangles there when it is cut)
    const parts = [];
    let y = 0;
    for (const e of found) {
      if (!e.F?.arr) continue;
      if ((++y & 15) === 0 || long()) yield 'parts';
      const o = e.o, g = o.geometry, W = o.matrixWorld, I = g.index, Pp = g.attributes.position, nt = Math.floor((I ? I.count : Pp.count) / 3);
      const key = kindKey(o, e.F, e.flip); e.F.pre = [];
      if (!cutIt(nt, g.boundingSphere.radius * W.getMaxScaleOnAxis(), cell, this.wide)) {
        const box = boxOf(o); if (!box) { e.F.pre = null; continue; }
        parts.push({ e, key, cc: Math.floor(e.cx / cell) + ',' + Math.floor(e.cz / cell), T: null, box, ord: e.F.ord, ro: o.renderOrder, run: null, seen: 0 });
        continue;
      }
      // (the same rule and cells as assign(); the vertices in world space once, without allocations)
      const n = Pp.count, X = new Float64Array(n * 3), el = W.elements, Ia = I?.array;
      const raw = !Pp.normalized && Pp.itemSize === 3 ? Pp.array : null;
      for (let i = 0; i < n; i++) { if ((i & 4095) === 4095 && long()) yield 'parts'; const x = raw ? raw[i * 3] : Pp.getX(i), y = raw ? raw[i * 3 + 1] : Pp.getY(i), z = raw ? raw[i * 3 + 2] : Pp.getZ(i); X[i * 3] = el[0] * x + el[4] * y + el[8] * z + el[12]; X[i * 3 + 1] = el[1] * x + el[5] * y + el[9] * z + el[13]; X[i * 3 + 2] = el[2] * x + el[6] * y + el[10] * z + el[14]; }
      const lists = new Map();
      for (let t = 0; t < nt; t++) {
        if ((t & 8191) === 8191 || ((t & 1023) === 1023 && long())) yield 'parts';   // (ARRIVAL-STEPS: a large piece's triangles, in steps)
        const a = Ia ? Ia[t * 3] : t * 3, b = Ia ? Ia[t * 3 + 1] : t * 3 + 1, c = Ia ? Ia[t * 3 + 2] : t * 3 + 2;
        let x = (X[a * 3] + X[b * 3] + X[c * 3]) / 3, z = (X[a * 3 + 2] + X[b * 3 + 2] + X[c * 3 + 2]) / 3;
        if (!Number.isFinite(x + z)) { x = e.cx; z = e.cz; }
        const ix = Math.floor(x / cell), iz = Math.floor(z / cell), ck = (ix + 50000) * 100000 + (iz + 50000);
        let L = lists.get(ck); if (!L) lists.set(ck, (L = { cc: ix + ',' + iz, T: [], b: [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity] }));
        L.T.push(t);
        const B = L.b;
        for (let j = 0; j < 3; j++) { const v = j === 0 ? a : j === 1 ? b : c, vx = X[v * 3], vy = X[v * 3 + 1], vz = X[v * 3 + 2]; if (!Number.isFinite(vx + vy + vz)) continue; if (vx < B[0]) B[0] = vx; if (vy < B[1]) B[1] = vy; if (vz < B[2]) B[2] = vz; if (vx > B[3]) B[3] = vx; if (vy > B[4]) B[4] = vy; if (vz > B[5]) B[5] = vz; }
      }
      for (const L of lists.values()) { const cc = L.cc; const box = new THREE.Box3(new THREE.Vector3(L.b[0], L.b[1], L.b[2]), new THREE.Vector3(L.b[3], L.b[4], L.b[5])).expandByScalar(EPS); parts.push({ e, key, cc, T: Int32Array.from(L.T), box, ord: e.F.ord, ro: o.renderOrder, run: null, seen: 0 }); }
    }
    // Two placed pieces can only show coincident faces where they share a plane: each part's planes (its triangles' in
    // world space, the normal's sign made canonical, quantized: 1/64 per component, 2 cm in distance — and the
    // neighbouring distance bin, so two faces a rounding error apart always share a key), worked out when first needed.
    // FIRST-BUILD (the laptop's first frame of the house after New Game: planesOf ~144 ms of its 372 ms build): the same
    // planes and the same answers, cheaper. A part's planes are kept once each — its own distance bin only, the
    // neighbouring bin looked up when two parts are compared (a key ± PLANE_D: the same pairs as both bins stored) — in
    // a flat number table (PlaneSet) instead of a Set of numbers too large to be small integers; a run of triangles in
    // one plane adds its key once. The vertices are worked out with the same arithmetic in the same order.
    const planesOf = (pt) => {
      if (pt.planes) return pt.planes;
      const t0 = performance.now();
      const o = pt.e.o, g = o.geometry, e = o.matrixWorld.elements, I = g.index?.array, P = g.attributes.position, A = P.array, st = P.isInterleavedBufferAttribute ? P.data.stride : 3, off = P.offset || 0;
      const nt = pt.T ? pt.T.length : Math.floor((I ? g.index.count : P.count) / 3), T = pt.T;
      const S = (pt.planes = new PlaneSet(nt));
      const e0 = e[0], e1 = e[1], e2 = e[2], e4 = e[4], e5 = e[5], e6 = e[6], e8 = e[8], e9 = e[9], e10 = e[10], e12 = e[12], e13 = e[13], e14 = e[14];
      let last = NaN;
      for (let k = 0; k < nt; k++) {
        const t = T ? T[k] : k;
        let b = (I ? I[t * 3] : t * 3) * st + off, x = A[b], y = A[b + 1], z = A[b + 2];
        const W0 = e0 * x + e4 * y + e8 * z + e12, W1 = e1 * x + e5 * y + e9 * z + e13, W2 = e2 * x + e6 * y + e10 * z + e14;
        b = (I ? I[t * 3 + 1] : t * 3 + 1) * st + off; x = A[b]; y = A[b + 1]; z = A[b + 2];
        const W3 = e0 * x + e4 * y + e8 * z + e12, W4 = e1 * x + e5 * y + e9 * z + e13, W5 = e2 * x + e6 * y + e10 * z + e14;
        b = (I ? I[t * 3 + 2] : t * 3 + 2) * st + off; x = A[b]; y = A[b + 1]; z = A[b + 2];
        const W6 = e0 * x + e4 * y + e8 * z + e12, W7 = e1 * x + e5 * y + e9 * z + e13, W8 = e2 * x + e6 * y + e10 * z + e14;
        const ux = W3 - W0, uy = W4 - W1, uz = W5 - W2, wx = W6 - W0, wy = W7 - W1, wz = W8 - W2;
        let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
        const L = Math.sqrt(nx * nx + ny * ny + nz * nz); if (!(L > 1e-12)) continue;
        nx /= L; ny /= L; nz /= L;
        if (nx < -1e-6 || (nx <= 1e-6 && (ny < -1e-6 || (ny <= 1e-6 && nz < 0)))) { nx = -nx; ny = -ny; nz = -nz; }
        const db = Math.floor((nx * W0 + ny * W1 + nz * W2) / 0.02);
        const kn = ((Math.round(nx * 64) + 64) * 129 + (Math.round(ny * 64) + 64)) * 129 + (Math.round(nz * 64) + 64);
        if (!Number.isFinite(kn + db)) continue;
        const key = kn + PLANE_D * db;
        if (key !== last) { S.add(key); last = key; }
      }
      D.planeMs += performance.now() - t0; D.planeTris += nt;
      return S;
    };
    const coplanar = (x, y) => { let A = planesOf(x), B = planesOf(y); if (A.n > B.n) [A, B] = [B, A]; const K = A.list; for (let i = 0; i < A.n; i++) { const k = K[i]; if (B.has(k) || B.has(k + PLANE_D) || B.has(k - PLANE_D)) return true; } return false; };
    D.partsMs = performance.now() - tp; tp = performance.now();
    // (PERF-RESEARCH-613 §17: the lone pieces grouped over a larger square; the order rule below as for any run)
    if (this.lone613 > 1) {
      const n = new Map(); for (const p of parts) { const k = p.key + '|' + p.cc; n.set(k, (n.get(k) || 0) + 1); }
      const L = cell * this.lone613;
      for (const p of parts) if (!p.T && n.get(p.key + '|' + p.cc) === 1 && big613(p.e.o)) p.cc = 'L' + Math.floor(p.e.cx / L) + ',' + Math.floor(p.e.cz / L);
    }
    parts.sort((a, b) => a.ord - b.ord);
    const open = new Map(); let runs = 0;
    yield 'parts';
    for (const p of parts) {
      if ((++y & 31) === 0 || long()) yield 'place';
      const gk = p.key + '|' + p.cc;
      let R = open.get(gk);
      D.parts++;
      if (R) {
        const m = R.m;
        let why = 0;
        const blocked = touching(p.box, p.ro, (E) => { const b = E.fixed ? E.ord >= m && E.ord < p.ord : E.e !== p.e && E.run !== R && E.key !== p.key && E.ord < p.ord && E.run.m >= m && coplanar(p, E); if (b) why = E.fixed ? 1 : 2; return b; });
        if (blocked) { R = null; if (why === 1) D.byFixed++; else D.byPlaced++; } else D.joined++;
      } else D.fresh++;
      if (!R) { R = { id: runs++, m: p.ord }; open.set(gk, R); }
      p.run = R; put(p);
      p.e.F.pre.push({ cc: p.cc, T: p.T, run: R });
    }
    this.runs = runs; D.big = big.length; D.placeMs = performance.now() - tp;
  }
  // PERF-BATTERY: a large, detailed piece is cut: each of its triangles goes to the cell of its own centre (M.parts:
  // cell id → its triangles there, null for a whole piece; M.cells: its cells). Citadel's builders merge whole
  // quarters into single meshes (the city dressing: 34k triangles, 74 m across), and a batch was as big as the pieces
  // in it: on the street at Medium three drew 487k triangles of plain meshes a frame, 84k of them in view. Cut into
  // cells, the parts out of the view are culled by three's own frustum test. Other pieces are batched as before.
  assign(M) {
    const g = M.geo, I = g.index, P = g.attributes.position, nt = Math.floor((I ? I.count : P.count) / 3);
    const W = M.o.matrixWorld, kind = M.kind.key;
    const cellAt = (x, z) => {
      const key = kind + '|' + Math.floor(x / this.cell) + ',' + Math.floor(z / this.cell);
      let C = this.cells.get(key);
      if (!C) { C = { key, id: this.ids++, ...M.kind, list: [], mesh: null, dirty: true }; this.cells.set(key, C); }
      return C;
    };
    M.cells = []; M.parts = new Map();
    // (PERF-CALLS: a texture-array piece's cells, triangles and run were worked out by overlapRuns)
    if (M.pre) {
      for (const q of M.pre) {
        const key = kind + '|run' + q.run.id + '|' + q.cc;
        let C = this.cells.get(key);
        if (!C) { C = { key, id: this.ids++, ...M.kind, list: [], mesh: null, dirty: true, sortId: q.run.m }; this.cells.set(key, C); }
        M.parts.set(C.id, q.T); M.cells.push(C); C.list.push(M);
      }
      return;
    }
    // (only a large and detailed piece is cut: a small one across a cell line, or a plain slab, would only cost a
    //  draw on each side)
    _c.copy(g.boundingSphere.center).applyMatrix4(W);
    const cx = _c.x, cz = _c.z;
    if (!cutIt(nt, g.boundingSphere.radius * W.getMaxScaleOnAxis(), this.cell, this.wide)) {
      const C = cellAt(cx, cz); M.parts.set(C.id, null); M.cells.push(C); C.list.push(M);
      return;
    }
    const lists = new Map();
    for (let t = 0; t < nt; t++) {
      let x = 0, z = 0;
      for (let j = 0; j < 3; j++) { _v.fromBufferAttribute(P, I ? I.getX(t * 3 + j) : t * 3 + j).applyMatrix4(W); x += _v.x; z += _v.z; }
      x /= 3; z /= 3;
      if (!Number.isFinite(x + z)) { x = cx; z = cz; }
      const C = cellAt(x, z);
      let L = lists.get(C); if (!L) { L = []; lists.set(C, L); }
      L.push(t);
    }
    for (const [C, L] of lists) { M.parts.set(C.id, Int32Array.from(L)); M.cells.push(C); C.list.push(M); }
  }
  build(C) { const it = this.buildSteps(C); while (!it.next().done); }
  // (ARRIVAL-STEPS: a cell's build as a generator — a step after every ~4 000 vertices merged — for the staged builds:
  //  one of Zeelich's cells took 77 ms here. The cell has no mesh until its last step; nothing is drawn meanwhile)
  *buildSteps(C) {
    if (C.mesh) { C.mesh.geometry.dispose(); this.root.remove(C.mesh); C.mesh = null; }
    C.dirty = false; this._meshes = null;
    if (!C.list.length || (C.list.length === 1 && C.list[0].cells.length < 2 && !keepOne(C))) { for (const M of [...C.list]) this.release(M); C.list.length = 0; C.dirty = false; return; }
    const fold = C.fold, g0 = C.list[0].geo;
    const names = fold ? ['position', 'normal', ...(fold.arr ? ['auv', 'layer'] : fold.tex ? ['uv'] : []), 'color', 'rm', ...(fold.arr ? ['em'] : []), ...(fold.na ? ['na'] : [])] : Object.keys(g0.attributes);
    const spec = (n) => (fold ? { size: n === 'rm' || n === 'uv' || n === 'auv' ? 2 : n === 'layer' ? 1 : n === 'na' ? 4 : 3, norm: false, Arr: Float32Array } : { size: g0.attributes[n].itemSize, norm: g0.attributes[n].normalized, Arr: g0.attributes[n].array.constructor });
    // this cell's triangles of each piece, their vertices renumbered (a whole piece: all of them, as they are)
    const parts = [];
    let nv = 0, ni = 0;
    // (PERF-CPU, arrays: the pieces in the order they were drawn before — three draws opaque materials by material id, and
    //  where two pieces' faces coincide exactly the later one shows: a batch's triangles keep that order. `ord`: the
    //  id of the material the piece was drawn with before: its 2D twin, or its own)
    const LIST = fold?.arr ? [...C.list].sort((a, b) => a.fold.ord - b.fold.ord) : C.list;
    let acc = 0;
    for (const M of LIST) {
      const g = M.geo, I = g.index, T = M.parts.get(C.id), cnt = g.attributes.position.count;
      if (T === undefined) continue;
      if (T === null) { parts.push({ M, T, map: null, from: null, vo: nv }); nv += cnt; ni += I ? I.count - (I.count % 3) : cnt - (cnt % 3); continue; }
      const map = new Int32Array(cnt).fill(-1), from = [], IA = I ? I.array : null;
      for (let k = 0; k < T.length; k++) for (let j = 0; j < 3; j++) { const v = IA ? IA[T[k] * 3 + j] : T[k] * 3 + j; if (map[v] < 0) { map[v] = from.length; from.push(v); } }
      parts.push({ M, T, map, from, vo: nv }); nv += from.length; ni += T.length * 3;
      if ((acc += T.length) > 4096 || long()) { acc = 0; yield 'cell part'; }
    }
    // (ARRIVAL-2: a large cell's arrays made one a unit once the unit is long: fresh memory, megabytes at a time)
    const out = {}; for (const n of names) { const s = spec(n); out[n] = { ...s, data: new s.Arr(nv * s.size) }; if (nv > 4096 && long()) yield 'cell part'; }
    const index = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
    let io = 0;
    for (const { M, T, map, from, vo } of parts) {
      const g = M.geo, I = g.index, IA = I ? I.array : null, m = M.o.material, nf = from ? from.length : g.attributes.position.count, src = from ? (k) => from[k] : (k) => k;
      if ((acc += nf) > 4096 || long()) { acc = 0; yield 'cell part'; }
      _m.multiplyMatrices(this.inv, M.o.matrixWorld); _nm.getNormalMatrix(_m);
      // (ARRIVAL-STEPS: a large piece's attributes one a step, its matrices its own meanwhile; ARRIVAL-2: a piece of 1 024
      //  vertices or more also between its attributes once the unit is long)
      const big = nf >= 8192, part = nf >= 1024, Mm = part ? _m.clone() : _m, Nm = part ? _nm.clone() : _nm;
      // (FIX-PASS 3: a piece of 8 192 vertices or more also within each attribute, 4 096 vertices at a time once the unit is
      //  long: one 18 848-vertex piece's positions were a 25 ms unit of the tavern's arrival here. The same values, in order)
      const fill = (n, k0, k1) => {
        const d = out[n].data, a = g.attributes[n === 'auv' ? 'uv' : n];
        // (PERF-CALLS: positions and normals without a call per vertex — three's own arithmetic, in its order, so the
        //  same floats: the first build on an arrival was ~300 ms on the user's laptop, most of it here)
        if ((n === 'position' || n === 'normal') && !a.normalized && a.itemSize === 3) {
          const A = a.array, e = n === 'position' ? Mm.elements : Nm.elements;
          if (n === 'position') {
            const w = e[3] === 0 && e[7] === 0 && e[11] === 0 && e[15] === 1;
            for (let k = k0; k < k1; k++) {
              const i = (from ? from[k] : k) * 3, x = A[i], y = A[i + 1], z = A[i + 2], o3 = (vo + k) * 3;
              if (w) { d[o3] = e[0] * x + e[4] * y + e[8] * z + e[12]; d[o3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; d[o3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; }
              else { const ww = 1 / (e[3] * x + e[7] * y + e[11] * z + e[15]); d[o3] = (e[0] * x + e[4] * y + e[8] * z + e[12]) * ww; d[o3 + 1] = (e[1] * x + e[5] * y + e[9] * z + e[13]) * ww; d[o3 + 2] = (e[2] * x + e[6] * y + e[10] * z + e[14]) * ww; }
            }
          } else {
            for (let k = k0; k < k1; k++) {
              const i = (from ? from[k] : k) * 3, x0 = A[i], y0 = A[i + 1], z0 = A[i + 2], o3 = (vo + k) * 3;
              let x = e[0] * x0 + e[3] * y0 + e[6] * z0, y = e[1] * x0 + e[4] * y0 + e[7] * z0, z = e[2] * x0 + e[5] * y0 + e[8] * z0;
              const sc = 1 / (Math.sqrt(x * x + y * y + z * z) || 1); x *= sc; y *= sc; z *= sc;
              d[o3] = x; d[o3 + 1] = y; d[o3 + 2] = z;
            }
          }
        }
        else if (n === 'position') for (let k = k0; k < k1; k++) { _v.fromBufferAttribute(a, src(k)).applyMatrix4(Mm); d[(vo + k) * 3] = _v.x; d[(vo + k) * 3 + 1] = _v.y; d[(vo + k) * 3 + 2] = _v.z; }
        else if (n === 'normal') for (let k = k0; k < k1; k++) { _v.fromBufferAttribute(a, src(k)).applyMatrix3(Nm).normalize(); d[(vo + k) * 3] = _v.x; d[(vo + k) * 3 + 1] = _v.y; d[(vo + k) * 3 + 2] = _v.z; }
        else if (fold && n === 'auv' && !M.fold.tex) d.fill(0, (vo + k0) * 2, (vo + k1) * 2);   // (a plain piece: the white layer, anywhere)
        else if (fold && n === 'layer') d.fill(M.fold.layer, vo + k0, vo + k1);
        else if (fold && n === 'na') { const N = M.fold.na; for (let q = k0; q < k1; q++) { d[(vo + q) * 4] = N[0]; d[(vo + q) * 4 + 1] = N[1]; d[(vo + q) * 4 + 2] = N[2]; d[(vo + q) * 4 + 3] = N[3]; } }
        else if (fold && n === 'em') { const e = m.emissive, k = m.emissiveIntensity ?? 1, r = e ? e.r * k : 0, gg = e ? e.g * k : 0, b = e ? e.b * k : 0; for (let q = k0; q < k1; q++) { d[(vo + q) * 3] = r; d[(vo + q) * 3 + 1] = gg; d[(vo + q) * 3 + 2] = b; } }
        // (FIRST-BUILD: the map transform, colours and rm read straight from a plain attribute's array — the same values
        //  getX/getY return and the same arithmetic as Vector3.applyMatrix3 with z = 1, in its order — without a call per
        //  vertex: the per-cell build was 200–650 ms of a region's first build here)
        else if (fold && (n === 'uv' || n === 'auv') && !a.normalized) { const e = m.map.matrix.elements, e0 = e[0], e1 = e[1], e3 = e[3], e4 = e[4], e6 = e[6], e7 = e[7], A = a.array, sz = a.itemSize, z = 1; for (let k = k0; k < k1; k++) { const i = (from ? from[k] : k) * sz, x = A[i], y = A[i + 1], o2 = (vo + k) * 2; d[o2] = e0 * x + e3 * y + e6 * z; d[o2 + 1] = e1 * x + e4 * y + e7 * z; } }
        else if (fold && (n === 'uv' || n === 'auv')) { const U = m.map.matrix; for (let k = k0; k < k1; k++) { _v.set(a.getX(src(k)), a.getY(src(k)), 1).applyMatrix3(U); d[(vo + k) * 2] = _v.x; d[(vo + k) * 2 + 1] = _v.y; } }
        else if (fold && n === 'color' && (!M.fold.vc || !a.normalized)) { const c = m.color, cr = c.r, cg = c.g, cb = c.b; if (M.fold.vc) { const A = a.array, sz = a.itemSize; for (let k = k0; k < k1; k++) { const i = (from ? from[k] : k) * sz, o3 = (vo + k) * 3; d[o3] = A[i] * cr; d[o3 + 1] = A[i + 1] * cg; d[o3 + 2] = A[i + 2] * cb; } } else for (let k = k0; k < k1; k++) { const o3 = (vo + k) * 3; d[o3] = 1 * cr; d[o3 + 1] = 1 * cg; d[o3 + 2] = 1 * cb; } }
        else if (fold && n === 'color') { const c = m.color, C3 = M.fold.vc ? a : null; for (let k = k0; k < k1; k++) { const i = src(k); d[(vo + k) * 3] = (C3 ? C3.getX(i) : 1) * c.r; d[(vo + k) * 3 + 1] = (C3 ? C3.getY(i) : 1) * c.g; d[(vo + k) * 3 + 2] = (C3 ? C3.getZ(i) : 1) * c.b; } }
        else if (fold && n === 'rm' && M.fold.preRM && !a.normalized) { const A = a.array, sz = a.itemSize; for (let k = k0; k < k1; k++) { const i = (from ? from[k] : k) * sz; d[(vo + k) * 2] = A[i]; d[(vo + k) * 2 + 1] = A[i + 1]; } }
        else if (fold && n === 'rm' && M.fold.preRM) for (let k = k0; k < k1; k++) { const i = src(k); d[(vo + k) * 2] = a.getX(i); d[(vo + k) * 2 + 1] = a.getY(i); }
        else if (fold && n === 'rm') for (let k = k0; k < k1; k++) { d[(vo + k) * 2] = m.roughness; d[(vo + k) * 2 + 1] = m.metalness; }
        else if (!from) d.set(a.array.subarray(k0 * a.itemSize, k1 * a.itemSize), (vo + k0) * a.itemSize);   // (same array type: the cell's key has the layout)
        else { const sz = a.itemSize, A = a.array; for (let k = k0; k < k1; k++) for (let q = 0; q < sz; q++) d[(vo + k) * sz + q] = A[from[k] * sz + q]; }
      };
      for (const n of names) {
        if (big) for (let k0 = 0; k0 < nf; k0 += 4096) { fill(n, k0, Math.min(nf, k0 + 4096)); if (k0 + 4096 < nf && long()) yield 'cell part'; }
        else fill(n, 0, nf);
        if (big || (part && long())) yield 'cell part';
      }
      if (!T) {
        if (I) { const X = I.array, n = I.count - (I.count % 3); for (let i = 0; i < n; i += 3) { index[io + i] = X[i] + vo; index[io + i + 1] = X[C.flip ? i + 2 : i + 1] + vo; index[io + i + 2] = X[C.flip ? i + 1 : i + 2] + vo; } io += n; }
        else { const n = nf - (nf % 3); for (let i = 0; i < n; i += 3) { index[io + i] = vo + i; index[io + i + 1] = vo + (C.flip ? i + 2 : i + 1); index[io + i + 2] = vo + (C.flip ? i + 1 : i + 2); } io += n; }
        continue;
      }
      for (let k = 0; k < T.length; k++) {
        const t = T[k], a = IA ? IA[t * 3] : t * 3, b = IA ? IA[t * 3 + 1] : t * 3 + 1, c = IA ? IA[t * 3 + 2] : t * 3 + 2;
        index[io] = map[a] + vo; index[io + 1] = map[C.flip ? c : b] + vo; index[io + 2] = map[C.flip ? b : c] + vo; io += 3;
      }
    }
    if (nv > 4096) yield 'cell part';   // (the bounds of a large batch: a step of their own)
    const geo = new THREE.BufferGeometry();
    for (const n of names) geo.setAttribute(n, new THREE.BufferAttribute(out[n].data, out[n].size, out[n].norm));
    geo.setIndex(new THREE.BufferAttribute(index, 1));
    const pd = out.position?.data;
    if (nv > 4096 && pd instanceof Float32Array && out.position.size === 3) yield* sphereSteps(geo, pd, nv); else geo.computeBoundingSphere();
    const mesh = new THREE.Mesh(geo, C.material);
    mesh.castShadow = false; mesh.receiveShadow = C.receiveShadow; mesh.renderOrder = C.renderOrder;
    mesh.matrixAutoUpdate = false; mesh.name = 'drawBatch'; mesh.userData.drawBatch = true;
    if (C.sortId !== undefined) mesh.__sortId = C.sortId;   // (PERF-CALLS: its run's place in the order, kept when pieces leave)
    else if (fold?.arr && LIST.length && LIST[0].fold.gap !== undefined) mesh.__sortId = LIST[0].fold.ord;   // (its pieces' place in the order, above)
    this.root.add(mesh); mesh.updateMatrixWorld(true);
    C.mesh = mesh; this._meshes = null;
  }
  // (PERF-BATTERY-2: the batch meshes, for drawcull.js BoxCull)
  meshes() { if (!this._meshes) { this._meshes = []; for (const C of this.cells.values()) if (C.mesh) this._meshes.push(C.mesh); if (this.farCells) for (const C of this.farCells.values()) if (C.mesh && C.shown) this._meshes.push(C.mesh); } return this._meshes; }
  // (a piece leaves every cell it is in; the caller rebuilds the cells made dirty)
  release(M) {
    if (M.out) return;
    M.out = true; M.o.layers.enable(0); delete M.o.userData.drawBatched;
    for (const C of M.cells) { const i = C.list.indexOf(M); if (i >= 0) { C.list.splice(i, 1); C.dirty = true; } }
  }
  // every batched piece, every frame (after the world matrices): anything changed leaves, its cell is rebuilt now
  watch() {
    let left = 0;
    // (PERF-BATTERY-2: a folded material's look and a parent's visibility are worked out once a frame, not once per piece:
    //  ~1 500 pieces share a few dozen materials and parents; the same checks, the same result)
    const looks = this._looks ??= new Map(), shown = this._shown ??= new Map(); looks.clear(); shown.clear();
    const lookNow = (m) => { let k = looks.get(m); if (k === undefined) looks.set(m, (k = lookOf(m))); return k; };
    const root = this.root, up = (p) => { if (!p || p === root) return true; let v = shown.get(p); if (v === undefined) shown.set(p, (v = p.visible && up(p.parent))); return v; };
    // PERF-CPU (the same checks, cheaper when this frame's matrices came from drawcull.js's update, MW.ok): a parent
    // chain is shown when that update reached the parent through shown objects in this frame (`__visF`); a world matrix
    // is compared in full only when that update recomputed it since it was last found equal (`__mwF`); a folded
    // material's look by its version (lookVer). Otherwise (A/B, or the area's root not reached) as before.
    // CPU-WALK: a piece in a frozen subtree (drawcull.js) whose range was checked unchanged in this frame's update
    // (`__frzBy.okF`) has the world matrix and the shown parents it had when it was last checked in full here: the rest
    // of its checks (material, geometry, flags, look) as before.
    // (CPU-WALK: the area's root itself may be in a frozen range — a room with nobody under its group — and then it is
    //  shown in this frame when its range was checked unchanged in this update and it is visible: see drawcull.js)
    const RR = root.__frzBy;
    const F = MW.frame, fast = this.fast !== false && MW.ok && (root.__visF === F || (RR !== undefined && RR.okF === F && root.visible === true));
    const geoSame = this.fast !== false && !GEO.off && this._geoN === GEO.n; this._geoN = GEO.n;   // (CPU-WALK: no piece's geometry edited since the last check)
    for (const M of this.members) {
      if (M.out) continue;
      const o = M.o, g = o.geometry;
      if (fast) {
        const p = o.parent, R = o.__frzBy;
        if (p && o.visible && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && (geoSame || (g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver))
          && ((R !== undefined && R.okF === F) || ((p === root || p.__visF === F) && ((o.__mwF <= M.okF && !M.own) || (o.matrixWorld.equals(M.mat) && (M.okF = F) >= 0)))) && (!M.look || lookVer(o.material, F) === M.lv)) continue;
      } else if (o.parent && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver
        && o.matrixWorld.equals(M.mat) && o.visible && up(o.parent) && (!M.look || lookNow(o.material) === M.look)) { M.okF = -1; continue; }
      if (M.vals && LOOK613.on && this.asWas(M, up) && this.lookBack(M, F)) { M.okF = -1; continue; }   // (LOOK613: its look back as its batch holds it)
      this.release(M); left++;
    }
    // (a rebuild may release a piece left alone in a cell, which makes its other cells dirty: until none is)
    if (left) { for (let k = 0; k < 8; k++) { let any = false; for (const C of this.cells.values()) if (C.dirty) { this.build(C); any = true; } if (!any) break; } (this.outs ??= []).push(...this.members.filter((M) => M.out)); this.members = this.members.filter((M) => !M.out); }
    return left;
  }
  // ARRIVAL-STEPS: watch()'s full check (its slow path: nothing taken from a frame's shown-world update) behind a scene
  // change's black, after the world matrices were brought up to date: a piece the area's first moments moved (a mill's
  // sail, a boat, a door) leaves its batch there, its cells rebuilt one per step, instead of on the first frame drawn
  // (the arrivals here: 46–67 pieces left on that frame, its cells rebuilt in it). A generator (Area.settling); a frame
  // drawn before it is done finishes it first (DrawBatch.update).
  *settle() {
    const root = this.root, up = (p) => { for (let x = p; x && x !== root; x = x.parent) if (!x.visible) return false; return true; };
    let left = 0, k = 0, re = 0;
    for (const M of this.members) {
      if (M.out) continue;
      const o = M.o, g = o.geometry;
      if ((++k & 63) === 0) yield 'check';
      o.updateWorldMatrix(true, false);   // (its world matrix as the next frame's update will make it; nothing is drawn in the hold)
      // (LOOK613: a lamp's glass by its look's values, its strength included: the string leaves the strength out)
      const L6 = !!M.vals && LOOK613.on;
      if (o.parent && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver
        && o.matrixWorld.equals(M.mat) && o.visible && up(o.parent) && (L6 ? sameVals(o.material, M.vals) : !M.look || lookOf(o.material) === M.look)) { if (L6) M.lv = lookVer(o.material, -1); M.okF = -1; continue; }
      // (LOOK613: changed in its look only, the hour standing still: folded again with its new look, its cells rebuilt here)
      if (L6 && this.asWas(M, up) && this.refoldOk(M)) { this.relook(M); for (const C of M.cells) C.dirty = true; re++; continue; }
      this.release(M); left++;
    }
    yield 'check';
    if (re) this.relooked = (this.relooked || 0) + re;
    if (left || re) {
      for (let k = 0; k < 8; k++) { let any = false; for (const C of this.cells.values()) if (C.dirty) { yield* this.buildSteps(C); any = true; yield 'cell'; } if (!any) break; }
      (this.outs ??= []).push(...this.members.filter((M) => M.out)); this.members = this.members.filter((M) => !M.out);
    }
    return left;
  }
  // CPU-WALK `?walkcheck`: every piece still in a batch after watch() checked in full, with nothing taken from the
  // shown-world update (the slow path's tests: its world matrix, every parent shown, its material, geometry, flags and look)
  verify(K) {
    const root = this.root, up = (p) => { for (let x = p; x && x !== root; x = x.parent) if (!x.visible) return false; return true; };
    for (const M of this.members) {
      if (M.out) continue;
      K.pieces++;
      const o = M.o, g = o.geometry;
      if (o.parent && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver
        && o.matrixWorld.equals(M.mat) && o.visible && up(o.parent) && (!M.look || lookOf(o.material) === M.look)) continue;
      K.piecesBad++;
      walkCheckNote(`draw-batch piece kept though changed: ${o.name || o.type} under ${o.parent?.name || o.parent?.type}${o.__frzBy ? ' (frozen)' : ''}`);
    }
  }
  // LOOK613: a piece as it was batched — in place, shown, the same material, geometry and flags — whatever its look
  // (`up`: whether the parents are shown — watch()'s from this frame's shown map, the settle's by a walk up them)
  asWas(M, up) {
    const o = M.o, g = o.geometry;
    return !!o.parent && o.material === M.material && g === M.geo && !o.castShadow && o.receiveShadow === M.rs && g.attributes.position.version === M.ver && (g.index ? g.index.version : -1) === M.iver
      && o.matrixWorld.equals(M.mat) && o.visible && up(o.parent);
  }
  // (LOOK613: may a lamp's glass be folded again with its look now: the hour's share stood still, and its fold is the same —
  //  the same twin, layer and attributes, so its place in the draw order and its batch are the same)
  refoldOk(M) {
    const o = M.o, m = o.material, f = M.fold;
    if (m.userData?.steady613 !== true || !f) return false;
    const R = recipe(o, !!f.arr);
    return !!R && R.twin === M.kind.material && !!R.arr === !!f.arr && R.tex === f.tex && R.vc === f.vc && (R.layer ?? -1) === (f.layer ?? -1) && !!R.na === !!f.na && !!R.preRM === !!f.preRM;
  }
  // (LOOK613: its look now is its batch's: the values kept, the version, the look's string)
  relook(M) { const m = M.o.material; M.look = lookOf(m); M.lv = lookVer(m, -1); M.vals = lookKeep(m) || M.vals; M.okF = -1; }
  // (LOOK613: the lamp glass that left a far batch when its look changed, back in it — in its old place in the batch — when
  //  it stands as it was merged and its look is the batch's or may be folded again; its far cell rebuilt here)
  *farBack() {
    const root = this.root, up = (p) => { for (let x = p; x && x !== root; x = x.parent) if (!x.visible) return false; return true; }, dirty = new Set();
    this.farLeft = this.farLeft.filter((M) => {
      const C = M.farC;
      if (!C || this.farCells?.get(C.key) !== C) { M.farC = null; return false; }   // (its far cell is gone: drawn on its own, as before)
      if (M.far || M.out || M.o.userData.drawBatched || !this.asWas(M, up) || !(sameVals(M.o.material, M.vals) || this.refoldOk(M))) return true;
      this.relook(M);
      let i = C.list.length; while (i > 0 && (C.list[i - 1].farSeq ?? -1) > M.farSeq) i--;
      C.list.splice(i, 0, M); M.far = C; M.farC = null; dirty.add(C);
      return false;
    });
    for (const C of dirty) {
      yield* this.farBuild(C);
      if (C.shown && C.mesh) for (const M of C.list) { M.o.layers.disable(0); M.o.userData.farBatched = true; }
      else if (C.shown) this.farHide(C);
      this._meshes = null; this.farRemade = (this.farRemade || 0) + 1;
      yield 'far cell';
    }
  }
  // PERF-CALLS: pieces that left (a house faded while the camera was behind it, a prop hidden for a scene, a lamp's
  // colour changed and back) were drawn on their own for good: a long visit kept collecting draws. At a scene change
  // into the area (behind its black), a piece that is back exactly as it was batched — same place, same material and
  // look, same geometry, shown, not casting its own shadow — goes back into its cells, which are rebuilt then.
  readmit() { const it = this.readmitSteps(); let r; while (!(r = it.next()).done); return r.value; }
  // (ARRIVAL-STEPS: the same, a generator: its cells rebuilt one per step — Citadel's return: 38–72 ms in one black frame here)
  *readmitSteps() {
    const root = this.root;
    if (LOOK613.on && this.farLeft?.length) { root.updateMatrixWorld(true); yield* this.farBack(); }   // (LOOK613: the far batches' lamp glass)
    if (!this.outs?.length) return 0;
    const back = [];
    root.updateMatrixWorld(true);
    this.outs = this.outs.filter((M) => {
      const o = M.o, g = o.geometry;
      if (o.material !== M.material || g !== M.geo || g.attributes.position.version !== M.ver || (g.index ? g.index.version : -1) !== M.iver || o.receiveShadow !== M.rs) return true;
      // (LOOK613: a lamp's glass in its look only, the hour standing still: back with its new look)
      if (!M.cells.length || !eligible(o, root) || !o.matrixWorld.equals(M.mat) || (M.look && lookOf(o.material) !== M.look && !(M.vals && LOOK613.on && this.refoldOk(M)))) return true;
      back.push(M); return false;
    });
    for (const M of back) {
      if (M.vals && LOOK613.on) this.relook(M);
      M.out = false; M.okF = -1; M.lv = M.look ? lookVer(M.material, -1) : 0; watchGeo(M.geo);
      M.o.layers.disable(0); M.o.userData.drawBatched = true;
      for (const C of M.cells) if (!C.list.includes(M)) { C.list.push(M); C.dirty = true; }
      this.members.push(M);
    }
    yield 'rejoin';
    for (let k = 0; k < 8; k++) { let any = false; for (const C of this.cells.values()) if (C.dirty) { yield* this.buildSteps(C); any = true; yield 'cell'; } if (!any) break; }
    // (a piece whose cell is still too empty without the others is drawn on its own again, kept for the next time)
    for (const M of this.members) if (M.out) this.outs.push(M);
    this.members = this.members.filter((M) => !M.out);
    return back.filter((M) => !M.out).length;
  }
  restore() {
    if (this.farCells) { for (const C of this.farCells.values()) { if (C.shown) this.farHide(C); if (C.mesh) { C.mesh.geometry.dispose(); this.root.remove(C.mesh); C.mesh = null; } for (const M of C.list) M.far = null; } this.farCells.clear(); }
    for (const M of this.members) if (!M.out) this.release(M);
    for (const C of this.cells.values()) if (C.mesh) { C.mesh.geometry.dispose(); this.root.remove(C.mesh); C.mesh = null; }
    this.members = []; this.cells.clear(); this._meshes = null; this.farLeft = null;
  }
  stats() { let batches = 0, pieces = 0, verts = 0, folded = 0, far = 0, farPieces = 0, farVerts = 0, farShown = 0; for (const C of this.cells.values()) if (C.mesh) { batches++; pieces += C.list.length; verts += C.mesh.geometry.attributes.position.count; if (C.fold) folded += C.list.length; }
    if (this.farCells) for (const C of this.farCells.values()) if (C.mesh) { far++; farPieces += C.list.length; farVerts += C.mesh.geometry.attributes.position.count; if (C.shown) farShown++; }
    return { batches, pieces, folded, verts, far, farPieces, farVerts, farShown, buildMs: +this.ms.toFixed(1), prof: this.prof ? Object.fromEntries(Object.entries(this.prof).map(([k, v]) => [k, +v.toFixed(1)])) : null }; }
}

export class DrawBatch {
  // fold: on since PERF-BATTERY (off before). Folded batches change a few pixels (0.003–0.3 % of a frame: where two
  // surfaces of different materials coincide, the draw order decides which shows). On the user's Vega 8 on battery the
  // CPU's render submission (~12 ms on the street at Medium) is the next limit after the GPU, and folding is what
  // merges the regions' one-colour pieces: the arrival route 321 → 252 draw calls, the street 250 → 227 (Medium,
  // SwiftShader counts, docs/lba3-performance/PERF_BATTERY.md). `fold = false` + reset() brings back the exact batches.
  // arrays (PERF-CPU): the world's painted textures from one texture array (texarray.js): one batch per cell for all of them
  constructor() { this.areas = new Map(); this.enabled = true; this.cell = CELL; this.fold = true; this.arrays = true; this.loose = LOOSE.n; this.exact = !(typeof location !== 'undefined' && /[?&]arrall/.test(location.search)); this.left = 0; }
  // build the area's batches (once) and check its pieces; call after the world matrices are up to date
  update(root, camera = null) {
    if (!this.enabled || !root) { if (this.areas.size) this.reset(); return null; }
    let A = this.areas.get(root);
    if (!A && this.pending?.has(root)) { this.slice(root); A = this.areas.get(root); }   // (ARRIVAL-STEPS: a staged build a drawn frame needs now: finished)
    if (!A) { A = new Area(root, this.cell, this.fold, this.arrays, this.loose, this.exact); this.areas.set(root, A); this.builds = (this.builds || 0) + 1; this.buildMs = (this.buildMs || 0) + A.ms; }   // (I-11: counted for the benchmark's hitch notes)
    if (A.readmitting) { const it = A.readmitting; A.readmitting = null; let r; while (!(r = it.next()).done); if (r.value) this.readmitted = (this.readmitted || 0) + r.value; }   // (ARRIVAL-STEPS: a rejoin or a settle a drawn frame overtook)
    if (A.settling) { const it = A.settling; A.settling = null; let r; while (!(r = it.next()).done); this.left += r.value || 0; }
    this.left += A.watch();
    if (MW.check) A.verify(MW.check);
    if (camera) { A.farOk = this.farOk; A.farUpdate(camera); }   // (PERF-167 B: the far batches for this frame's camera)
    return A;
  }
  // (PERF-167 B: every batch mesh of the area, the far batches hidden now included: main.js uploadBatches)
  allMeshes(root) { const A = this.areas.get(root); return A ? A.meshes().concat(A.farMeshes().filter((m) => !m.visible)) : []; }
  has(root) { return this.areas.has(root); }
  // ARRIVAL-STEPS: an area's batches built in slices behind a scene change's black (main.js prepSteps): stage() starts the
  // build, slice(root, ms) runs it until `ms` have passed (a slice ends after the piece or cell that crosses it) and
  // returns true while more is left; the finished area is the same as update()'s first build. A frame drawn before it is
  // done finishes it (update). Nothing is drawn behind the black, so the pieces moved out of the main pass meanwhile
  // (their batches not built yet) are never seen missing.
  stage(root) {
    if (!this.enabled || !root || this.areas.has(root)) return false;
    const P = (this.pending ??= new Map());
    if (!P.has(root)) { const t0 = performance.now(), A = new Area(root, this.cell, this.fold, this.arrays, this.loose, this.exact, true); A.ms = performance.now() - t0; this.buildMs = (this.buildMs || 0) + A.ms; P.set(root, A); }
    return true;
  }
  // ARRIVAL-STEPS: the area's settle (Area.settle) in slices of `ms`; true while more is left
  settleSlice(root, ms = Infinity) {
    const A = this.areas.get(root); if (!A || !this.enabled) return false;
    A.settling ??= A.settle();
    const r = runFor(A.settling, ms, this);
    if (!r.done) return true;
    A.settling = null; if (r.value) { this.left += r.value; this.settled = (this.settled || 0) + r.value; }
    return false;
  }
  slice(root, ms = Infinity) {
    const A = this.pending?.get(root); if (!A) return false;
    const t0 = performance.now(), done = runFor(A.gen, ms, this).done;
    const dt = performance.now() - t0; A.ms += dt; this.buildMs = (this.buildMs || 0) + dt;
    if (!done) return true;
    A.gen = null; this.pending.delete(root); this.areas.set(root, A); this.builds = (this.builds || 0) + 1;
    return false;
  }
  // FIRST-BUILD: an area's batches built now, while it is not on show (the loading screen: the room New Game or the
  // save starts in), without the frame's check of its pieces — that runs on its first frame drawn, as for any area,
  // and a piece changed since leaves its batch then. The same build as update()'s first one.
  prepare(root) {
    if (this.enabled && root && this.pending?.has(root)) this.slice(root);
    if (!this.enabled || !root || this.areas.has(root)) return null;
    const A = new Area(root, this.cell, this.fold, this.arrays, this.loose, this.exact);
    this.areas.set(root, A); this.builds = (this.builds || 0) + 1; this.buildMs = (this.buildMs || 0) + A.ms;
    return A;
  }
  // (PERF-CALLS: behind a scene change's black, the pieces that are back as they were rejoin their batches)
  readmit(root) { const A = this.areas.get(root); if (!A || !this.enabled) return 0; const t0 = performance.now(), n = A.readmit(); if (n) { this.readmitted = (this.readmitted || 0) + n; this.readmitMs = (this.readmitMs || 0) + performance.now() - t0; } return n; }
  // ARRIVAL-STEPS: the same in slices of `ms` (behind the black); true while more is left. A drawn frame finishes it (update)
  readmitSlice(root, ms = Infinity) {
    const A = this.areas.get(root); if (!A || !this.enabled) return false;
    A.readmitting ??= A.readmitSteps();
    const t0 = performance.now(), r = runFor(A.readmitting, ms, this);
    this.readmitMs = (this.readmitMs || 0) + performance.now() - t0;
    if (!r.done) return true;
    A.readmitting = null; if (r.value) this.readmitted = (this.readmitted || 0) + r.value;
    return false;
  }
  meshes(root) { return this.areas.get(root)?.meshes() ?? []; }
  // every piece drawn on its own again, batches removed (A/B comparisons, or switching it off)
  reset() { for (const A of this.areas.values()) A.restore(); this.areas.clear(); if (this.pending) { for (const A of this.pending.values()) A.restore(); this.pending.clear(); } }
  stats() { const s = {}; for (const [r, A] of this.areas) s[r.name || r.uuid.slice(0, 6)] = A.stats(); return s; }
}

// FIX-PASS 3: a large batch's bounding sphere, in steps once the unit is long: three's computeBoundingSphere (the box of
// the positions, its centre, the largest squared distance from it) with its arithmetic in its order, so the same sphere
function* sphereSteps(geo, P, n) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (let i = 0; i < n; i++) {
    if ((i & 8191) === 8191 && long()) yield 'cell part';
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2];
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); z0 = Math.min(z0, z); x1 = Math.max(x1, x); y1 = Math.max(y1, y); z1 = Math.max(z1, z);
  }
  const empty = x1 < x0 || y1 < y0 || z1 < z0, cx = empty ? 0 : (x0 + x1) * 0.5, cy = empty ? 0 : (y0 + y1) * 0.5, cz = empty ? 0 : (z0 + z1) * 0.5;
  let r = 0;
  for (let i = 0; i < n; i++) {
    if ((i & 8191) === 8191 && long()) yield 'cell part';
    const dx = cx - P[i * 3], dy = cy - P[i * 3 + 1], dz = cz - P[i * 3 + 2];
    r = Math.max(r, dx * dx + dy * dy + dz * dz);
  }
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), Math.sqrt(r));
}

// ARRIVAL-STEPS: runs a build's generator until `ms` have passed (a slice ends after the unit — a piece, a cell — that
// crosses it); `out.unit`: the slice's longest unit and its label, for the scene change's step log
export function runFor(it, ms, out) {
  const t0 = performance.now();
  let um = 0, ul = '', r;
  try {
    for (;;) {
      const u0 = (UNIT.t0 = performance.now()); r = it.next(); const du = performance.now() - u0;
      if (du > um) { um = du; ul = r.done ? 'end' : r.value || '?'; }
      if (r.done || performance.now() - t0 >= ms) break;
    }
  } finally { UNIT.t0 = Infinity; }
  if (out) out.unit = { ms: +um.toFixed(1), label: ul };
  return r;
}

// TITLE-LOAD: the texture layers an area's batches will read (texarray.js layerOf: a painted canvas read back each, the
// largest part of a first build here), read ahead piece by piece: a generator, so a caller spreads it over frames
// (main.js: at most LAYER_SLICE_MS a frame, behind the black or the loading screen). The same pieces, in the same order,
// through the same recipe as the area's build (Area: recipe(o, true) for every eligible piece), which then finds every
// layer there already: the same arrays, layer for layer. `arrays`: the DrawBatch's own switch.
export function* warmLayers(root, arrays = true) {
  if (!arrays || !TEXARRAY.on || !root) return;
  root.updateMatrixWorld(true);
  const list = [];
  root.traverse((o) => { if (eligible(o, root)) list.push(o); });
  for (const o of list) { if (o.parent && eligible(o, root)) recipe(o, true); yield; }
}
