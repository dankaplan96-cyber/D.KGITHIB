// OLD-WATER (registry row 354; docs/world-polish/VISUAL-SPREAD.md item 2): the rest of the water that still had the look
// the owner called "bad and cartoony" on the gorge river (row 345) — Citadel's old sewers hall (the painted sea texture
// over the whole basin, the texture row 78 took off the sea), the Desert Island oasis (a flat one-colour disc), the
// garden pond by Twinsen's house (a flat one-colour disc). `?oldwater=old` gives that water exactly: nothing here is
// built or read then. No flag, no save field; no collider, no water level, no swim rule changes.
// (Ballastra's sea and the Water Gardens' channels keep their own shader: ballastra/sea.js reads the ripples there.)
//
// The water is the gorge river's kind (hamariver.js: one unlit ShaderMaterial, shallow and deep colours by the depth over
// the bed, the haze mirrored by a Fresnel term, a sun glint, the caustic web where it is shallow), still instead of
// running, with what a basin needs:
//   · one small bake per surface, at its build (RGBA, laid flat over the water's box): red the bed's height (the depth is
//     the surface's own height over it, read from the drawn surface, so a level that moves — the oasis filling, the
//     sewers' sluice — needs no new bake and no uniform), green how near a wall standing out of the water is (the
//     submerged face shows paler there)
//   · the surface: two reads of the sea's ripple texture (water260.js rippleTexture, shared, not a new one), drifting
//     slowly two ways. No foam and no bright line along any shore or wall: still water has no cause for them (the
//     gorge river's foam is only where its stream meets a stone), and the white shore strips were part of what the
//     owner disliked there
//   · opaque where the old water was opaque (the sewers, the pond: the bed under it is the shader's own colour), see-
//     through where it was see-through (the oasis: the real mud and sand show through its shallows and its rim fades)
// Cost against the old (tests/old-water.mjs PERF, Balanced, SwiftShader): each is still one mesh and one draw (draw calls
// the same at every place); a lit, shadow-reading MeshStandardMaterial becomes an unlit shader (3 texture reads a pixel,
// no light or shadow read). One shader source (uniforms, no defines); three.js compiles it twice, opaque and see-through:
// +2 programs in all (SMALL-1412: the see-through one, the oasis, now lit for the shadow map: still 2). +1 small texture each (sewers 224 × 192, oasis 64 × 64, pond 32 × 32 RGBA) and the shared ripple
// texture where Citadel's sea has not made it; the bakes timed in OW_STATS.
// Unlit: the water takes no shadow (the sewers, the pond; the oasis's since SMALL-1412, SH1412 below); the same water on
// every quality and in the 1997 look, as the gorge river's.
import * as THREE from 'three';
import { rippleTexture } from '../engine/water260.js';
import { S1412 } from './small1412.js';

export const OW = typeof location === 'undefined' || !/[?&]oldwater=old\b/.test(location.search);
// WATER-1812 (below: basinWater, stillWater, the kits' water): `?water1812=old` builds none of it, and the shader's source is
// the one it was
export const W1812 = typeof location === 'undefined' || !/[?&]water1812=old\b/.test(location.search);
// SMALL-1412 (registry row 359): the oasis's water takes the sun's shadow (the palms' shadows went on over the land and
// stopped at its edge): the same one mesh and one draw, its program reading the shadow map (a lit ShaderMaterial, no light
// term: only getShadowMask). `?small1412=old`: unlit as before
export const SH1412 = S1412;
export const OW_STATS = {};
if (typeof window !== 'undefined' && OW) window.__oldwater = OW_STATS;

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const sst = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

const VS = /* glsl */`
varying vec3 vWorld; varying vec2 vUv;
#include <fog_pars_vertex>
#ifdef OW_SHADOW
#include <common>
#include <shadowmap_pars_vertex>
#endif
void main(){
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorld = wp.xyz; vUv = uv;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #ifdef OW_SHADOW
  vec3 transformedNormal = normalMatrix * normal; vec4 worldPosition = wp;
  #include <shadowmap_vertex>
  #endif
  #include <fog_vertex>
}`;
// uLook: [light (< 0: the haze's brightness, as the sky's hours leave it — outdoors), the sun glint, the haze mirrored at
//         most, how much paler the water is by a wall]
// uForm: [the depth that reads fully deep (m), opaque (1) or see-through (0), the rim fade (a disc's uv; 0 none), the
//         ripples' scale (1/m)]
// uBox:  the bake's box (world x0, z0, width, depth); uHK: the bed's height from the bake's red (h0, range); uRk: the
//        ripples' light and dark, their tilt, how much of the water shows where it is thinnest
const FS0 = /* glsl */`
uniform vec4 uScroll, uLook, uForm, uBox; uniform vec2 uHK; uniform vec3 uRk; uniform vec3 uSunDir, uDeep, uShallow, uSunC, uBedC, uSky;
uniform sampler2D uMap, uRip;
varying vec3 vWorld; varying vec2 vUv;
#include <fog_pars_fragment>
#ifdef OW_SHADOW
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
#endif
void main(){
  vec4 m = texture2D(uMap, (vWorld.xz - uBox.xy) / uBox.zw);
  float depth = max(vWorld.y - (uHK.x + m.r * uHK.y), 0.0);
  float wall = m.g;
  // the surface: two ripple layers drifting slowly two ways
  vec2 rp = vWorld.xz * uForm.w;
  vec4 r1 = texture2D(uRip, rp + uScroll.xy);
  vec4 r2 = texture2D(uRip, rp * 1.73 + 0.41 + uScroll.zw);
  vec2 rip = (r1.gb - 0.5) + (r2.gb - 0.5) * 0.75;
  vec3 nrm = normalize(vec3(rip.x * uRk.y, 1.0, rip.y * uRk.y));
  vec3 V = normalize(cameraPosition - vWorld);
  float day = uLook.x < 0.0 ? clamp(dot(fogColor, vec3(0.3, 0.6, 0.1)) * 1.3, 0.12, 1.0) : uLook.x;
  vec3 sky = uLook.x < 0.0 ? fogColor : uSky;
  // the colour deepens smoothly with the depth (no band), paler where a wall's face goes down into it
  float deep = smoothstep(0.02, uForm.x, depth) * (1.0 - uLook.w * wall);
  vec3 col = mix(uShallow, uDeep, deep);
  float web = r1.r * r2.r;
  col += uSunC * web * (1.0 - deep) * 0.12;
  col *= (1.0 + dot(rip, vec2(0.5, 0.36)) * uRk.x) * day;
  #ifdef OW_SHADOW
  // (SMALL-1412: the sun's shadow on the water and its bed, as deep as on the land beside it: the sun's share of the light
  //  a level surface gets — at noon most of it, at dusk, at night or under cloud little — times OW_SHADOW)
  float sunL = 0.0, allL = 1e-3;
  #if NUM_DIR_LIGHTS > 0
  vec3 upV = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);
  sunL = max(dot(upV, directionalLights[0].direction), 0.0) * dot(directionalLights[0].color, vec3(0.2126, 0.7152, 0.0722));
  #endif
  allL += sunL + dot(ambientLightColor, vec3(0.2126, 0.7152, 0.0722));
  #if NUM_HEMI_LIGHTS > 0
  allL += dot(hemisphereLights[0].skyColor, vec3(0.2126, 0.7152, 0.0722));
  #endif
  float shd = 1.0 - OW_SHADOW * (sunL / allL) * (1.0 - getShadowMask());
  col *= shd;
  #endif
  // the haze in the water, by the view's angle and the ripples' tilt
  float fres = pow(1.0 - max(dot(nrm, V), 0.0), 4.0);
  col = mix(col, sky, clamp(0.02 + fres * 0.7, 0.0, uLook.z));
  // the sun on the ripples
  float spec = pow(max(dot(reflect(-uSunDir, nrm), V), 0.0), 90.0) * uLook.y * day;
  #ifdef OW_SHADOW
  spec *= shd;
  #endif
  col += uSunC * spec;
  // how much of the bed shows: all of it where the water thins to nothing, little where it is deep
  float alpha = mix(uRk.z, 0.94, smoothstep(0.0, uForm.x, depth)) * smoothstep(0.0, 0.02, depth);
  alpha = max(alpha, clamp(fres * 1.1 + spec, 0.0, 0.9) * smoothstep(0.0, 0.03, depth));
  vec3 bed = uBedC * day * (1.0 + 0.22 * web);
  #ifdef OW_SHADOW
  bed *= shd;
  #endif
  if (uForm.y > 0.5) gl_FragColor = vec4(mix(bed, col, alpha), 1.0);
  else {
    // see-through: a disc's rim (its uv's radius) fades the water out, and a band of wet bed round it fades out last,
    // so the shore reads as wet ground, not as the disc's edge
    float rr = uForm.z > 0.0 ? length(vUv - 0.5) * 2.0 : 0.0;
    float wa = alpha * (1.0 - smoothstep(uForm.z, 0.97, rr)), ba = 0.36 * (1.0 - smoothstep(0.9, 1.0, rr)) * (1.0 - wa);
    float oa = wa + ba;
    gl_FragColor = vec4((col * wa + bed * ba) / max(oa, 1e-3), oa);
  }
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
// WATER-1812: the same source with one more path, chosen by a uniform (no define: one program with the pond's): uFlat.w > 0.5,
// a still surface with no bake, its depth and its pale band by the rim read from its own uv (stillDisc, stillRect: uv.x
// how far in from the rim over the width the water deepens in, uv.y over the pale band's width; uFlat.x the depth in the
// middle). `?water1812=old`: FS0 exactly (the pond, the sewers and the oasis compile what they compiled)
const FS = !W1812 ? FS0 : FS0.replace('uniform vec4 uScroll,', 'uniform vec4 uFlat, uScroll,').replace(`  vec4 m = texture2D(uMap, (vWorld.xz - uBox.xy) / uBox.zw);
  float depth = max(vWorld.y - (uHK.x + m.r * uHK.y), 0.0);
  float wall = m.g;`, `  float depth, wall;
  if (uFlat.w > 0.5) { depth = mix(0.04, uFlat.x, smoothstep(0.03, 1.0, vUv.x)); wall = 1.0 - smoothstep(0.0, 1.0, vUv.y); }
  else { vec4 m = texture2D(uMap, (vWorld.xz - uBox.xy) / uBox.zw); depth = max(vWorld.y - (uHK.x + m.r * uHK.y), 0.0); wall = m.g; }`);

// the bake: f(x, z) → [bed height (m), wall 0..1] over the box, n × m texels (blue and alpha unused)
function bake(name, box, n, m, h0, range, f) {
  const t0 = typeof performance !== 'undefined' ? performance.now() : 0;
  const data = new Uint8Array(n * m * 4);
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const [b, w] = f(box[0] + (i + 0.5) / n * box[2], box[1] + (j + 0.5) / m * box[3]), o = (j * n + i) * 4;
    data[o] = Math.round(255 * clamp01((b - h0) / range)); data[o + 1] = Math.round(255 * clamp01(w)); data[o + 3] = 255;
  }
  const t = new THREE.DataTexture(data, n, m, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  OW_STATS[name] = { bakeMs: typeof performance !== 'undefined' ? +(performance.now() - t0).toFixed(1) : 0, texels: n * m };
  return t;
}

// the material: one program for every basin (only uniforms differ)
function waterMat(o) {
  const lit = !!o.shadow;   // (SMALL-1412: the oasis only — it reads the sun's shadow map; no light term)
  const U = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, ...(lit ? [THREE.UniformsLib.lights] : []), {
    uScroll: { value: new THREE.Vector4() }, uLook: { value: new THREE.Vector4(...o.look) }, uForm: { value: new THREE.Vector4(...o.form) },
    uBox: { value: new THREE.Vector4() }, uHK: { value: new THREE.Vector2(0, 1) }, uRk: { value: new THREE.Vector3(...(o.rk || [0.3, 0.35, 0.45])) },
    uSunDir: { value: new THREE.Vector3(...(o.sunDir || [-0.5, 0.8, -0.35])).normalize() },
    uDeep: { value: new THREE.Color(o.deep) }, uShallow: { value: new THREE.Color(o.shallow) }, uSunC: { value: new THREE.Color(o.sunC || '#fff6ec') },
    uBedC: { value: new THREE.Color(o.bed) }, uSky: { value: new THREE.Color(o.sky || '#000000') },
    uMap: { value: null }, uRip: { value: null }, ...(W1812 ? { uFlat: { value: new THREE.Vector4(...(o.flat || [0, 0, 0, 0])) } } : {}),
  }]);
  U.uRip.value = rippleTexture();
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: VS, fragmentShader: FS, fog: true, transparent: !!o.transparent, depthWrite: !o.transparent, ...(lit ? { lights: true, defines: { OW_SHADOW: o.shadow.toFixed(2) } } : {}) });
  mat.userData.noShadow = true; mat.userData.oldWater = o.kind;
  return mat;
}
const setBake = (mat, tex, box, h0, range) => { const U = mat.uniforms; U.uMap.value = tex; U.uBox.value.set(...box); U.uHK.value.set(h0, range); };
// the drift: four numbers a frame, kept in [0, 1) (nothing allocated)
const drifter = (mat, k = 1) => { const S = mat.uniforms.uScroll.value; return (dt) => { S.x = (S.x + dt * 0.011 * k) % 1; S.y = (S.y + dt * 0.007 * k) % 1; S.z = (S.z - dt * 0.008 * k + 1) % 1; S.w = (S.w + dt * 0.013 * k) % 1; }; };

// ---- the old sewers hall (sewers.js buildHall): the water's material now; its bake once the hall's stone is all built
// (sewersBake: rects [x0, z0, x1, z1, top] in hall metres, every mass of stone; box: the water's plane [x0, z0, x1, z1]
// in hall metres; world(x, z) → {x, z})
export function sewersWaterMat() {
  // (the original's pale cyan kept as the hall's one colour; deep in the open basin, paler along the walls' faces)
  return waterMat({ kind: 'sewers', deep: '#3a8e9c', shallow: '#9cd8d8', bed: '#56605a', sky: '#a8c4c4', sunC: '#e6fbff',
    look: [1.0, 0.35, 0.32, 0.55], form: [1.1, 1, 0, 0.16], rk: [0.32, 0.4, 0.45], sunDir: [0.3, 0.9, 0.25] });
}
export function sewersBake(mat, rects, box, world, waterY) {
  const [X0, Z0, X1, Z1] = box, BASE = -1.6;
  // the stone that stands out of the water (its faces give the pale band); what lies under the
  // surface (the old footing) is a shallow bed
  const up = rects.filter((r) => r[4] > waterY + 0.05);
  const W = X1 - X0, D = Z1 - Z0, n = Math.round(W * 8), m = Math.round(D * 8);
  const a = world(X0, Z0), tex = bake('sewers', [X0, Z0, W, D], n, m, BASE, 2.0, (x, z) => {
    let bed = BASE, dist = Math.min(x - X0, X1 - x, z - Z0, Z1 - z);   // (the hall's own walls round the basin)
    for (const [x0, z0, x1, z1, top] of rects) {
      const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1);
      if (dx === 0 && dz === 0) bed = Math.max(bed, top);
    }
    for (const [x0, z0, x1, z1] of up) { const dx = Math.max(x0 - x, 0, x - x1), dz = Math.max(z0 - z, 0, z - z1); dist = Math.min(dist, Math.hypot(dx, dz)); }
    return [bed, 1 - sst(0, 1.3, dist)];
  });
  setBake(mat, tex, [a.x, a.z, W, D], BASE, 2.0);
  return drifter(mat, 0.8);
}

// ---- the Desert Island oasis (desert.js): see-through, its rim fading; the bed the terrain's own (and the mud disc's)
// H(x, z): the terrain (region metres); c: the pond's middle {x, z} (region); R: the bake's half size; mud: {y, r} the
// mud disc; off: the region's origin in the world {x, z}
export function oasisWater(H, c, R, mud, off) {
  const mat = waterMat({ kind: 'oasis', deep: '#13708a', shallow: '#3ea4ae', bed: '#4e4232', transparent: true, shadow: SH1412 ? 0.9 : 0,
    look: [-1, 0.9, 0.4, 0], form: [0.22, 0, 0.86, 0.32], rk: [0.16, 0.3, 0.64], sunDir: [-0.5, 0.8, -0.35] });
  const n = 64, h0 = mud.y - 1.0, range = 3.0;
  const tex = bake('oasis', [c.x - R, c.z - R, 2 * R, 2 * R], n, n, h0, range, (x, z) => {
    const d = Math.hypot(x - c.x, z - c.z);
    return [d < mud.r ? Math.max(H(x, z), mud.y) : H(x, z), 0];
  });
  setBake(mat, tex, [off.x + c.x - R, off.z + c.z - R, 2 * R, 2 * R], h0, range);
  return { mat, update: drifter(mat, 1), shadow: SH1412 };
}

// ---- the garden pond by Twinsen's house (townlife.js): opaque; a shallow bowl inside its stone rim (r the water's
// radius, y its surface; c its middle, world)
export function pondWater(c, r, y) {
  const mat = waterMat({ kind: 'pond', deep: '#225f6e', shallow: '#6fb0b4', bed: '#5e6656',
    look: [-1, 0.8, 0.5, 0.45], form: [0.42, 1, 0, 0.42], rk: [0.26, 0.35, 0.45], sunDir: [-0.5, 0.8, -0.35] });
  const R = r + 0.1, n = 32, h0 = y - 0.6, range = 0.8;
  const tex = bake('pond', [c.x - R, c.z - R, 2 * R, 2 * R], n, n, h0, range, (x, z) => {
    const d = Math.hypot(x - c.x, z - c.z), e = r - d;   // (e: how far in from the rim's inner face)
    return [y - 0.04 - 0.46 * sst(0.05, r * 0.75, e), 1 - sst(0, 0.5, e)];
  });
  setBake(mat, tex, [c.x - R, c.z - R, 2 * R, 2 * R], h0, range);
  return { mat, update: drifter(mat, 1.2) };
}

// ---- WATER-1812 (the owner, 18.12, a photo of Zeelich's plaza fountain in chapter 3: "the water in the fountain doesn't
// look like the water in Citadel"; "make sure the water is fixed in the whole game"): a fountain's or a basin's still
// water, the pond's kind (the same program: only uniforms differ), paler and clearer as a fountain's clean water.
// c: its middle (world), r: the water's radius, y: its surface (world). `?water1812=old`: the old surface, nothing here.
export function basinWater(c, r, y, { depth = 0.45 } = {}) {
  const mat = waterMat({ kind: 'basin', deep: '#2a7f92', shallow: '#86ccd0', bed: '#7c8a86', sky: '#b8dce4',
    look: [-1, 0.8, 0.5, 0.45], form: [0.42, 1, 0, 0.42], rk: [0.26, 0.35, 0.45], sunDir: [-0.5, 0.8, -0.35] });
  const R = r + 0.1, n = 32, h0 = y - depth - 0.15, range = depth + 0.3;
  const tex = bake('basin', [c.x - R, c.z - R, 2 * R, 2 * R], n, n, h0, range, (x, z) => {
    const d = Math.hypot(x - c.x, z - c.z), e = r - d;
    return [y - 0.04 - (depth - 0.04) * sst(0.05, r * 0.7, e), 1 - sst(0, Math.min(0.5, r * 0.4), e)];
  });
  setBake(mat, tex, [c.x - R, c.z - R, 2 * R, 2 * R], h0, range);
  return { mat, update: drifter(mat, 1.2) };
}

// ---- WATER-1812: the still water with no bake (fountains' bowls, wells, troughs, tanks, pools; the kits' basins). One
// material per kind for the whole game, the pond's program (uFlat's path): a surface at any height, in any number of
// places, merged by the batches as any other material. Its geometry says how far each point is from its rim (stillDisc,
// stillRect, stillPoly: uv.x over `deep` — where the water reaches its depth —, uv.y over `band` — the pale band by the
// rim). The drift from the clock, in the material's own onBeforeRender (once a frame whoever draws it; nothing to wire).
//   fountain   outdoors, a fountain's clean water (basinWater's colours; its light from the sky's haze, as the pond's)
//   dark       outdoors, a well's, a trough's or a barrel's shaded water
//   pool       indoors, over blue-green tiles (a hotel's, a bath's): see-through, its tiles show under it
//   roomDark   indoors, a sump's or a cistern's
const KINDS = {
  fountain: { deep: '#2a7f92', shallow: '#86ccd0', bed: '#7c8a86', sky: '#b8dce4', look: [-1, 0.8, 0.5, 0.45], form: [0.42, 1, 0, 0.42], flat: [0.4, 0, 0, 1] },
  dark: { deep: '#163e4a', shallow: '#3f7a80', bed: '#4a4a42', sky: '#9ab8c0', look: [-1, 0.6, 0.42, 0.35], form: [0.5, 1, 0, 0.5], flat: [0.55, 0, 0, 1] },
  // (see-through, the oasis's way: the pool's own tiles show, not a bed colour; one more program, shared by all pools)
  pool: { deep: '#156a84', shallow: '#3ea2ba', bed: '#2f7c98', sky: '#9cc4d0', sunC: '#f2f8ff', look: [0.95, 0.45, 0.16, 0.3], form: [1.5, 0, 0, 0.42], flat: [0.6, 0, 0, 1], sunDir: [0.3, 0.9, 0.25], rk: [0.26, 0.35, 0.22], transparent: true },
  roomDark: { deep: '#1f4a52', shallow: '#4a7f84', bed: '#3e403a', sky: '#8aa4a8', sunC: '#e6fbff', look: [0.8, 0.3, 0.3, 0.35], form: [0.5, 1, 0, 0.5], flat: [0.5, 0, 0, 1], sunDir: [0.3, 0.9, 0.25] },
};
const STILL = new Map();
export function stillWater(kind = 'fountain') {
  let mat = STILL.get(kind);
  if (mat) return mat;
  const K = KINDS[kind] || KINDS.fountain;
  mat = waterMat({ kind: 'still:' + kind, rk: [0.26, 0.35, 0.45], sunDir: [-0.5, 0.8, -0.35], ...K });
  mat.name = 'still water ' + kind;
  mat.userData.oneCell = true;   // (mergeStatic: an area's surfaces of a kind one mesh, not one per cell: one draw a kind)
  const S = mat.uniforms.uScroll.value, k = 1.2;
  mat.onBeforeRender = () => { const t = performance.now() / 1000; S.set((t * 0.011 * k) % 1, (t * 0.007 * k) % 1, 1 - ((t * 0.008 * k) % 1), (t * 0.013 * k) % 1); };
  STILL.set(kind, mat);
  return mat;
}
export const STILL_STATS = () => [...STILL.keys()];
// a level surface (y 0) from its rim's points [[x, z], ...] (convex, in order either way) and a middle [x, z]: a fan;
// each vertex's uv from its distance in from the rim
export function stillPoly(rim, mid, { deep = 0.5, band = 0.3 } = {}) {
  const n = rim.length, pos = [mid[0], 0, mid[1]], uv = [], idx = [];
  const inset = (x, z) => { let e = Infinity; for (let i = 0; i < n; i++) { const [ax, az] = rim[i], [bx, bz] = rim[(i + 1) % n], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1;
    e = Math.min(e, Math.abs((x - ax) * dz - (z - az) * dx) / L); } return e; };
  const e0 = inset(mid[0], mid[1]); uv.push(e0 / deep, e0 / band);
  for (const [x, z] of rim) { pos.push(x, 0, z); uv.push(0, 0); }
  for (let i = 0; i < n; i++) {
    const a = 0, b = 1 + i, c = 1 + ((i + 1) % n);
    const cr = (pos[b * 3 + 2] - pos[2]) * (pos[c * 3] - pos[0]) - (pos[b * 3] - pos[0]) * (pos[c * 3 + 2] - pos[2]);   // (> 0: faces up)
    if (cr > 0) idx.push(a, b, c); else idx.push(a, c, b);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeBoundingSphere(); g.userData.keepUV = true;
  return g;
}
const SG = new Map();
const cachedG = (key, f) => { let g = SG.get(key); if (!g) SG.set(key, (g = f())); return g; };
// a disc of radius r, `seg` sides (theta0: the first corner's angle about +y from +x, as CircleGeometry turned flat)
export function stillDisc(r, seg = 24, { theta0 = 0, deep = Math.min(0.6 * r, 0.5), band = Math.min(0.4 * r, 0.35) } = {}) {
  return cachedG(`d${r}|${seg}|${theta0}|${deep}|${band}`, () => {
    const rim = []; for (let i = 0; i < seg; i++) { const a = theta0 + (i / seg) * Math.PI * 2; rim.push([Math.cos(a) * r, -Math.sin(a) * r]); }
    return stillPoly(rim, [0, 0], { deep, band });
  });
}
// a w × d rectangle (x × z), its middle at the origin: a ring round an inner rectangle inset by `deep`
export function stillRect(w, d, { deep = Math.min(0.45, 0.35 * Math.min(w, d)), band = Math.min(0.3, 0.3 * Math.min(w, d)) } = {}) {
  return cachedG(`r${w}|${d}|${deep}|${band}`, () => {
    const hw = w / 2, hd = d / 2, k = Math.min(deep, hw - 1e-3, hd - 1e-3), iw = hw - k, id = hd - k;
    const O = [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]], I = [[-iw, -id], [iw, -id], [iw, id], [-iw, id]];
    const pos = [], uv = [], idx = [];
    for (const [x, z] of O) { pos.push(x, 0, z); uv.push(0, 0); }
    for (const [x, z] of I) { pos.push(x, 0, z); uv.push(k / deep, k / band); }
    const quad = (a, b, c, d2) => idx.push(a, d2, c, a, c, b);   // (a b c d2 round the rect from -x-z to +x then +z: faces up)
    for (let i = 0; i < 4; i++) quad(i, (i + 1) % 4, 4 + ((i + 1) % 4), 4 + i);
    quad(4, 5, 6, 7);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx); g.computeBoundingSphere(); g.userData.keepUV = true;
    return g;
  });
}
// a flat geometry's outline (its outermost points in order round its middle, at its own height) as a still surface: for a
// surface whose shape was a kit's or another builder's (the well's water piece)
export function stillOf(geo) {
  const P = geo.attributes.position; let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity, y = 0;
  for (let i = 0; i < P.count; i++) { x0 = Math.min(x0, P.getX(i)); x1 = Math.max(x1, P.getX(i)); z0 = Math.min(z0, P.getZ(i)); z1 = Math.max(z1, P.getZ(i)); y += P.getY(i) / P.count; }
  const c = [(x0 + x1) / 2, (z0 + z1) / 2], pts = new Map(); let far = 0;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), d = Math.hypot(x - c[0], z - c[1]); far = Math.max(far, d); pts.set(x.toFixed(3) + ',' + z.toFixed(3), [x, z, d]); }
  const rim = [...pts.values()].filter((p) => p[2] > far * 0.8).map((p) => [p[0], p[1], Math.atan2(p[1] - c[1], p[0] - c[0])]).sort((a, b) => a[2] - b[2]);
  const R = rim.filter((p, i) => i === 0 || p[2] - rim[i - 1][2] > 1e-3).map((p) => [p[0], p[1]]);
  return stillPoly(R, c, { deep: Math.min(0.6 * far, 0.5), band: Math.min(0.4 * far, 0.35) }).translate(0, y, 0);
}
// a still surface as its own mesh: no shadow cast or taken (as the pond's)
export function stillMesh(geo, kind = 'fountain', name = 'still water') {
  const m = new THREE.Mesh(geo, stillWater(kind));
  m.name = name; m.castShadow = false; m.receiveShadow = false;
  return m;
}

// ---- WATER-1812: the kits' water (pieces built in Blender, read by kitpack.js). Each surface: the slot it is in, its height
// (piece metres), its middle and its reach (a disc: r; a rectangle: w × d), its kind. Its triangles (level, facing up, at
// that height within that reach) leave the slot's index (the vertex arrays as they were); a still surface is laid there,
// on the rim the cut triangles had (their outermost points, in order round the middle).
export const KIT_WATER = {
  'kit126:fountain': [{ slot: 'stone', y: 0.40, c: [0, 0], r: 1.03, kind: 'fountain' }, { slot: 'stone', y: 1.19, c: [0, 0], r: 0.30, kind: 'fountain' }],
  'kit126:tapHot': [{ slot: 'stone', y: 0.14, c: [0, 0.3], r: 0.29, kind: 'dark' }],
  'kit146:greenFountain': [{ slot: 'stone', y: 0.46, c: [0, 0], r: 1.19, kind: 'fountain' }, { slot: 'stone', y: 1.19, c: [0, 0], r: 0.46, kind: 'fountain' }],
  'kit146:drinkingWell': [{ slot: 'stone', y: 0.20, c: [0, 0], r: 0.48, kind: 'dark' }],
  'props130:trough': [{ slot: 'wood', y: 0.88, c: [0, 0], w: 3.06, d: 0.66, kind: 'dark' }],
  // (the well's water is a piece of its own: placed whole by principal68s3.js; town.js reads its geometry and swaps its
  //  own wet and dry materials, so geometry() keeps it whole: `piece` only)
  'props138_citadel:wellWater': [{ slot: 'stone', y: 0.62, c: [0, 0], r: 0.93, kind: 'dark', piece: true }],
};
export const KIT_STATS = {};
const KCUT = new Map();
// → null (not a piece with water) or { slot(kind, geo) → the slot's geometry with its water cut out, surfaces() → [Mesh] }
export function kitWater(tag, name) {
  const S = W1812 && KIT_WATER[tag + ':' + name];
  if (!S) return null;
  const key = tag + ':' + name;
  let E = KCUT.get(key);
  if (!E) KCUT.set(key, (E = { cut: new Map(), geos: null }));
  const pick = (geo, s) => {
    const P = geo.attributes.position, N = geo.attributes.normal, I = geo.index.array, out = [];
    for (let t = 0; t < I.length; t += 3) {
      let ok = true;
      for (let q = 0; q < 3 && ok; q++) { const v = I[t + q], x = P.getX(v), y = P.getY(v), z = P.getZ(v);
        if (Math.abs(y - s.y) > 0.006 || N.getY(v) < 0.95) ok = false;
        else if (s.r != null ? Math.hypot(x - s.c[0], z - s.c[1]) > s.r + 0.03 : Math.abs(x - s.c[0]) > s.w / 2 + 0.03 || Math.abs(z - s.c[1]) > s.d / 2 + 0.03) ok = false; }
      if (ok) out.push(t);
    }
    return out;
  };
  return {
    pieceOnly: S.every((s) => s.piece),
    slot(kind, geo) {
      if (!geo || !S.some((s) => s.slot === kind)) return geo;
      if (E.cut.has(kind)) return E.cut.get(kind);
      const drop = new Set(), rims = [];
      for (const s of S) { if (s.slot !== kind) continue; const ts = pick(geo, s); for (const t of ts) drop.add(t); rims.push({ s, ts }); }
      const I = geo.index.array, keep = [];
      for (let t = 0; t < I.length; t += 3) if (!drop.has(t)) keep.push(I[t], I[t + 1], I[t + 2]);
      const g = geo.clone(); g.setIndex(keep); g.computeBoundingSphere();
      E.cut.set(kind, g);
      // the surfaces, from the cut triangles' points
      const P = geo.attributes.position;
      E.geos = (E.geos || []).concat(rims.map(({ s, ts }) => {
        KIT_STATS[key + '@' + s.y] = ts.length;
        if (!ts.length) return null;
        let geoW;
        if (s.r == null) {
          let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
          for (const t of ts) for (let q = 0; q < 3; q++) { const v = I[t + q], x = P.getX(v), z = P.getZ(v); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
          geoW = stillRect(+(x1 - x0).toFixed(3), +(z1 - z0).toFixed(3)).clone().translate((x0 + x1) / 2, s.y, (z0 + z1) / 2);
        } else {
          const pts = new Map(); let far = 0;
          for (const t of ts) for (let q = 0; q < 3; q++) { const v = I[t + q], x = P.getX(v), z = P.getZ(v), d = Math.hypot(x - s.c[0], z - s.c[1]); far = Math.max(far, d); pts.set(x.toFixed(3) + ',' + z.toFixed(3), [x, z, d]); }
          const rim = [...pts.values()].filter((p) => p[2] > far * 0.8).map((p) => [p[0], p[1], Math.atan2(p[1] - s.c[1], p[0] - s.c[0])]).sort((a, b) => a[2] - b[2]);
          const R = rim.filter((p, i) => i === 0 || p[2] - rim[i - 1][2] > 1e-3).map((p) => [p[0], p[1]]);
          geoW = stillPoly(R, s.c, { deep: Math.min(0.6 * far, 0.5), band: Math.min(0.4 * far, 0.35) }).translate(0, s.y, 0);
        }
        geoW.userData.kind = s.kind;
        return geoW;
      }).filter(Boolean));
      return g;
    },
    surfaces() { return (E.geos || []).map((g, i) => stillMesh(g, g.userData.kind, name + '.water' + i)); },
  };
}
