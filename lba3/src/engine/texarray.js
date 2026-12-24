// PERF-CPU: the world's painted textures as layers of texture arrays, so the draw batches (drawbatch.js) fold pieces of
// ANY of them — and plain-colour pieces, on a white layer — into one draw per cell and array, where each texture was a
// draw of its own (Citadel's street: 112 batches, 67 of them one texture's pieces in one cell).
//
// A texture qualifies when it is a canvas texture, repeat-wrapped, sRGB 8-bit, mipmapped with the default filters, flipped on upload like any canvas texture. Its layer
// holds the same texels: the canvas read back (opaque painted canvases: no premultiplication round-trip), rows flipped as
// the canvas upload flips them; or, TEXGROW-2312, copied on the card from that upload itself. One array per canvas size and anisotropy, with the same format (sRGB 8-bit), wrapping,
// filters, mipmaps (the driver's own, per layer) and anisotropy. The twin samples `texture(mapArr, vec3(uv, layer))`
// where the 2D twin sampled `texture2D(map, uv)`: the same filtering, the same decoded colour; its roughness and
// metalness come from the vertices as the 2D twin's (merge.js perVertexRM). The layer is read when the batch is built;
// a canvas updated later (the texture's or its source's version moves) makes its pieces leave their batches
// (drawbatch.js watch: part of a folded piece's look), and they are drawn on their own with the updated texture.
// An array grows when an area brings a new texture (built in that area's batch build, behind the scene change's black):
// its layers are copied into a new array on the card (TEXGROW-2312, texgrow2312.js; the page keeps no copy of them) and the
// twins are pointed at it. The way before, where the card cannot (`A.data`, the pictures in the page): the whole array sent.
import * as THREE from 'three';
import { dlHook } from './depthlook.js';
import { warmMaterial } from './warmup.js';
import { TEXGROW, growSteps, sound } from './texgrow2312.js';   // (TEXGROW-2312, row 490: ?texgrow=old)

export const TEXARRAY = { on: !(typeof location !== 'undefined' && /[?&]notexarray/.test(location.search)), init: null, later: false };
export const WHITE = 0;  // (layer 0 of every array: white, for plain-colour pieces: colour × 1)
const UPLOAD_BYTES = 2 << 20;   // (FIX-PASS 3: an array's upload, at most this much a step: flushOne)
const ARR = new Map();   // key (w×h|anisotropy) → { w, h, aniso, data, n, layer: Map(source → index), tex, users: Set(uniform), dirty, sending }
//   (TEXGROW-2312: data null, the card holds the only copy; from: Map(index → texture) of the layers not in `tex` yet, sent: the layers in it, half: the one being made)
const cardWay = () => TEXGROW.on && TEXGROW.ok !== false && !!TEXARRAY.renderer && !!TEXARRAY.init;

export function registerStatic() { /* (kept for textures.js: every qualifying canvas texture is taken as it is met) */ }

const canvasOf = (t) => { const c = t?.source?.data; return c && typeof c.getContext === 'function' && c.width > 0 && c.height > 0 ? c : null; };
// can this map be drawn from an array? (a canvas painted once, sampled as the array samples)
export function arrayable(t) {
  if (!TEXARRAY.on || !t || !t.isCanvasTexture || !canvasOf(t)) return false;
  return t.wrapS === THREE.RepeatWrapping && t.wrapT === THREE.RepeatWrapping && t.colorSpace === THREE.SRGBColorSpace && t.flipY === true && t.premultiplyAlpha === false
    && t.generateMipmaps !== false && t.minFilter === THREE.LinearMipmapLinearFilter && t.magFilter === THREE.LinearFilter && t.channel === 0
    && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && t.unpackAlignment === 4;
}
// PERF-RESEARCH-613: the same for a map read as numbers, not colour — a normal map, an occlusion map (no colour space):
// its layers live in an array of their own kind (key + '|lin'), linear 8-bit, otherwise as the colour arrays
export function arrayableLin(t) {
  if (!TEXARRAY.on || !t || !t.isCanvasTexture || !canvasOf(t)) return false;
  return t.wrapS === THREE.RepeatWrapping && t.wrapT === THREE.RepeatWrapping && t.colorSpace === THREE.NoColorSpace && t.flipY === true && t.premultiplyAlpha === false
    && t.generateMipmaps !== false && t.minFilter === THREE.LinearMipmapLinearFilter && t.magFilter === THREE.LinearFilter && t.channel === 0
    && t.format === THREE.RGBAFormat && t.type === THREE.UnsignedByteType && t.unpackAlignment === 4;
}
export const keyLin = (t) => keyOf(t) + '|lin';
export const keyOf = (t) => { if (!t) return '256x256|4'; const c = canvasOf(t); return `${c.width}x${c.height}|${t.anisotropy}`; };
function arrayFor(key) {
  let A = ARR.get(key);
  if (A) return A;
  const [wh, an, lin] = key.split('|'), [w, h] = wh.split('x').map(Number);
  A = { key, lin: lin === 'lin', w, h, aniso: +an, data: null, n: 1, layer: new Map(), tex: null, users: new Set(), dirty: true, from: new Map(), sent: 0, half: null };
  if (!cardWay()) { A.data = new Uint8Array(w * h * 4 * 4); A.data.fill(255, 0, w * h * 4); }
  ARR.set(key, A);
  return A;
}
// the layer of a texture in its array (added now if new), or WHITE for no texture; -1: it could not be read
export function layerOf(t, lin = false) {
  const A = arrayFor(lin ? keyLin(t) : keyOf(t));
  if (!t) return WHITE;
  let i = A.layer.get(t.source);
  if (i !== undefined) return i;
  const c = canvasOf(t), S4 = A.w * A.h * 4;
  if (!A.data && !cardWay()) for (const _ of pageData(A));
  if (!A.data) { if (!c.getContext('2d')) return -1; i = A.n++; A.layer.set(t.source, i); A.from.set(i, t); A.dirty = true; return i; }   // (TEXGROW-2312: copied from its own texture when the array grows)
  let img;
  try { img = c.getContext('2d').getImageData(0, 0, A.w, A.h).data; } catch { return -1; }
  if (A.data.length < (A.n + 1) * S4) { const d = new Uint8Array(A.data.length * 2); d.set(A.data); A.data = d; }
  putRows(A, A.data, img, A.n);
  i = A.n++; A.layer.set(t.source, i); A.dirty = true;
  return i;
}
const putRows = (A, data, img, i) => { const row = A.w * 4, at = i * A.w * A.h * 4; for (let y = 0; y < A.h; y++) data.set(img.subarray((A.h - 1 - y) * row, (A.h - y) * row), at + y * row); };   // (flipY, as the canvas upload)
// (TEXGROW-2312, the way before taking over: an array's pictures in the page again, each read from its canvas, one a step)
function* pageData(A) {
  const S4 = A.w * A.h * 4; let m = 4; while (m < A.n) m *= 2;
  const data = new Uint8Array(S4 * m), n = A.n; data.fill(255, 0, S4);
  for (const [src, i] of [...A.layer]) { try { putRows(A, data, src.data.getContext('2d').getImageData(0, 0, A.w, A.h).data, i); } catch (e) { console.warn('texarray: a layer could not be read', e); } yield; }
  if (!A.data && A.n === n) { A.data = data; A.from.clear(); }   // (a layer that came meanwhile has read them all itself: layerOf)
}
// the arrays that grew: a new texture each (sent to the GPU by TEXARRAY.init), every twin pointed at it
export function flushArrays() { for (const _ of flushArraysSteps()); }
// (ARRIVAL-STEPS: the same, a generator: one array made and sent per step)
export function* flushArraysSteps() {
  // (TEXGROW-2312: the largest first, while the others are still small: the old and the new one are both on the card for a moment)
  const size = (A) => A.w * A.h * A.n, all = [...ARR.values()];
  for (const A of cardWay() ? all.sort((a, b) => size(b) - size(a)) : all) {
    if (!A.dirty) continue;
    yield* flushOne(A);
  }
  if (!TEXARRAY.later) yield* askCard();
}
// (TEXGROW-2312: did the card do it? If not, every array again, the way before, from the canvases. An arrival asks at its end,
//  `later` and checkArrays: main.js prepStep)
function* askCard() { if (cardWay() && !sound(TEXARRAY.renderer)) for (const A of ARR.values()) if (!A.data) { A.dirty = true; yield* flushOne(A); } }
export function checkArrays() { for (const _ of askCard()); }
function arrayTex(A, data, n) {
  const tex = new THREE.DataArrayTexture(data, A.w, A.h, n);
  tex.colorSpace = A.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = A.aniso;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = true; tex.flipY = false; tex.unpackAlignment = 4;
  tex.name = `world.textureArray ${A.key} ×${n}`; tex.needsUpdate = true;
  return tex;
}
function* flushOne(A) {
  const take = (tex) => { const old = A.tex; A.tex = tex; for (const u of A.users) u.value = tex; old?.dispose(); };
  if (!A.data) {
    if (cardWay() && (yield* growSteps(A, TEXARRAY.renderer, (n) => arrayTex(A, null, n), take)) !== 'failed') { yield; return; }
    while (!A.data) yield* pageData(A);
  }
  {
    A.dirty = false;
    // (ARRIVAL-2: a view of the array's own data, not a copy: layerOf only writes layers past A.n, and a growth makes a new
    //  buffer, so the texels this texture holds never change. The copy was 5–34 ms of one step here, 13 MB at a time)
    const tex = arrayTex(A, A.data.subarray(0, A.n * A.w * A.h * 4), A.n);
    const use = () => take(tex);
    // (sent to the GPU now — behind the black or the loading screen — not on the first frame drawn)
    // FIX-PASS 3: an array over UPLOAD_BYTES goes up in steps: three makes the texture (every mip level) and sends its
    // first layers, then each step sends the next layers itself, and the last makes the mipmaps, once, from the whole
    // array: the same texels and mip levels as the one upload. That upload was one unit of 17–34 ms here (the tavern,
    // Zeelich), most of it waiting on SwiftShader's GPU process while the 10–13 MB went across; under load more.
    // (Three makes mipmaps after every send it does: on its first, part-filled one that pass is held back — the context's
    //  generateMipmap stands in for that one call — so the array still gets one pass, not two: a second full pass kept
    //  SwiftShader's GPU process busy and the next step waited on it, 102 ms once here.) The twins keep the previous
    // texture until the last step: a send left half-way (its build dropped) leaves the array dirty, to be sent again.
    const R = TEXARRAY.renderer, S4 = A.w * A.h * 4, n = A.n, per = Math.max(1, Math.floor(UPLOAD_BYTES / S4));
    if (!R || !TEXARRAY.init || n <= per) { A.sending = null; use(); TEXARRAY.init?.(tex); yield; return; }
    const tok = (A.sending = {}), gl = R.getContext(), data = tex.image.data;
    A.dirty = true;
    for (let l = 0; l < per; l++) tex.addLayerUpdate(l);
    gl.generateMipmap = () => {};
    try { TEXARRAY.init(tex); } finally { delete gl.generateMipmap; }
    yield;
    for (let l0 = per; l0 < n; l0 += per) {
      const wt = R.properties.get(tex).__webglTexture;
      if (A.sending !== tok || !wt) { tex.dispose(); return; }   // (a newer send of this array took over: it sends it whole)
      const c = Math.min(per, n - l0);
      R.state.bindTexture(gl.TEXTURE_2D_ARRAY, wt);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, l0, A.w, A.h, c, gl.RGBA, gl.UNSIGNED_BYTE, data.subarray(l0 * S4, (l0 + c) * S4));
      const last = l0 + c >= n;
      if (last) gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      R.state.unbindTexture();
      if (last) { A.sending = null; if (A.n === n) A.dirty = false; use(); }
      yield;
    }
  }
}
export const arrays = () => [...ARR.values()].map((A) => ({ key: A.key, layers: A.n, tex: A.tex, page: A.data?.byteLength || 0, canvases: [...A.layer.keys()].map((s) => s.data) }));   // (canvases: of layers 1, 2, …; page: what the page keeps of them, TEXGROW-2312)
// (PERF-GPU: the arrays' textures themselves, for the benchmark's filtering variant: benchgpu.js)
export const arrayTextures = () => [...ARR.values()].map((A) => A.tex).filter(Boolean);
// (TEXGROW-2312: an array's filtering changed on the card itself: the page has no picture to send it again with. false: not
//  such an array)
export function setArrayAniso(t, v) {
  const R = TEXARRAY.renderer, g = t.isDataArrayTexture && !t.image?.data && R?.properties.get(t)?.__webglTexture; if (!g) return false;
  const gl = R.getContext(), ext = R.extensions.get('EXT_texture_filter_anisotropic'); if (!ext) return true;
  R.state.bindTexture(gl.TEXTURE_2D_ARRAY, g); gl.texParameterf(gl.TEXTURE_2D_ARRAY, ext.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(v, R.capabilities.getMaxAnisotropy())); R.state.unbindTexture();
  return true;
}

// the twin: vertex colours (× the layer), roughness / metalness per vertex; one per array and side / shading / fog / depth state
const TWINS = new Map();
export function arrayTwinOf(m, key = '256x256|4') {
  const A = arrayFor(key);
  const k = [key, m.side, m.flatShading, m.fog, m.depthWrite, m.depthTest, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.wireframe].join('|');
  let t = TWINS.get(k);
  if (!t) {
    t = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: m.roughness, metalness: m.metalness, side: m.side, flatShading: m.flatShading, fog: m.fog, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
    t.name = 'merged-arr ' + key; t.userData.twin = true; t.userData.rm = true; t.userData.arr = key;
    t.onBeforeCompile = (sh) => {
      const u = { value: A.tex }; A.users.add(u); sh.uniforms.mapArr = u;
      sh.vertexShader = 'attribute vec2 rm;\nattribute vec2 auv;\nattribute float layer;\nattribute vec3 em;\nvarying vec2 vRM;\nvarying vec3 vArr;\nvarying vec3 vEm;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvRM = rm;\n\tvArr = vec3( auv, layer );\n\tvEm = em;');
      sh.fragmentShader = 'uniform highp sampler2DArray mapArr;\nvarying vec2 vRM;\nvarying vec3 vArr;\nvarying vec3 vEm;\n' + sh.fragmentShader
        .replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = vEm;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor *= texture( mapArr, vArr );')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;');
      dlHook(sh, t, A);   // (DEPTH-LOOK: ?depth=, off by default: nothing)
    };
    t.customProgramCacheKey = () => 'merged-arr';
    TWINS.set(k, t);
    warmMaterial(t);   // (PERF-167 A: prepared with the scene even before a batch draws with it: warmup.js syncWarm)
  }
  return t;
}

// PERF-RESEARCH-613 (the main pass's draw calls: on Citadel's street 45 pieces in view, 56 from the plateau, are drawn
// alone because each has a colour map, a normal map and an occlusion map of its own — all painted canvases of one size).
// Their twin: the colour map from the colour array as above, the normal and occlusion maps from the linear array, the
// layers and the two strengths per vertex (`na`: normal layer, occlusion layer, normal scale, occlusion intensity). The
// twin carries a 1×1 normal map and occlusion map of its own only so that three builds the same normal-mapped,
// occluded shader as the pieces' own materials; where that shader read the 2D maps it reads the arrays' layers, with
// the same texture coordinates (`auv`: the piece's uv through its map's transform, which the three maps share).
// `?perf613na=old`: such pieces drawn on their own, as before.
export const NA613 = { on: !(typeof location !== 'undefined' && /[?&]perf613na=old\b/.test(location.search)) };
let _ph = null;
const placeholder = () => { if (!_ph) { _ph = new THREE.DataTexture(new Uint8Array([128, 128, 255, 255]), 1, 1); _ph.name = 'world.na-placeholder'; _ph.needsUpdate = true; } return _ph; };
export function arrayTwinNA(m, key, keyL) {
  const A = arrayFor(key), L = arrayFor(keyL);
  const k = ['na', key, keyL, m.side, m.flatShading, m.fog, m.depthWrite, m.depthTest, m.polygonOffset, m.polygonOffsetFactor, m.polygonOffsetUnits, m.wireframe].join('|');
  let t = TWINS.get(k);
  if (!t) {
    t = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: m.roughness, metalness: m.metalness, side: m.side, flatShading: m.flatShading, fog: m.fog, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits,
      normalMap: placeholder(), aoMap: placeholder() });
    t.normalScale.set(1, 1); t.aoMapIntensity = 1;
    t.name = 'merged-arr-na ' + key; t.userData.twin = true; t.userData.rm = true; t.userData.arr = key; t.userData.na = keyL;
    t.onBeforeCompile = (sh) => {
      const u = { value: A.tex }, ul = { value: L.tex }; A.users.add(u); L.users.add(ul); sh.uniforms.mapArr = u; sh.uniforms.linArr = ul;
      sh.vertexShader = 'attribute vec2 rm;\nattribute vec2 auv;\nattribute float layer;\nattribute vec3 em;\nattribute vec4 na;\nvarying vec2 vRM;\nvarying vec3 vArr;\nvarying vec3 vEm;\nvarying vec4 vNA;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvRM = rm;\n\tvArr = vec3( auv, layer );\n\tvEm = em;\n\tvNA = na;\n\tvNormalMapUv = auv;\n\tvAoMapUv = auv;');
      const C = THREE.ShaderChunk;
      const nm = C.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'texture( linArr, vec3( vArr.xy, vNA.x ) )').replace('mapN.xy *= normalScale;', 'mapN.xy *= normalScale * vNA.z;');
      const ao = C.aomap_fragment.replace('( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity', '( texture( linArr, vec3( vArr.xy, vNA.y ) ).r - 1.0 ) * vNA.w');
      if (nm === C.normal_fragment_maps || ao === C.aomap_fragment) console.warn('texarray: three\'s normal / occlusion chunks are not as expected (the na twin reads its placeholder maps)');
      sh.fragmentShader = 'uniform highp sampler2DArray mapArr;\nuniform highp sampler2DArray linArr;\nvarying vec2 vRM;\nvarying vec3 vArr;\nvarying vec3 vEm;\nvarying vec4 vNA;\n' + sh.fragmentShader
        .replace('vec3 totalEmissiveRadiance = emissive;', 'vec3 totalEmissiveRadiance = vEm;')
        .replace('#include <map_fragment>', '#include <map_fragment>\n\tdiffuseColor *= texture( mapArr, vArr );')
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vRM.x;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vRM.y;')
        .replace('#include <normal_fragment_maps>', nm)
        .replace('#include <aomap_fragment>', ao);
      dlHook(sh, t, A);
    };
    t.customProgramCacheKey = () => 'merged-arr-na';
    TWINS.set(k, t);
    warmMaterial(t);
  }
  return t;
}
