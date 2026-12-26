// Renderer + post-processing. Two looks:
//   "2026": full resolution, 4× MSAA, soft shadows, neutral tone mapping, restrained bloom.
//   "1997": low internal resolution, nearest upscaling, flat shading,
//           posterised + dithered colour - a nod to the original.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
// P155b (ORDER-85): the NaN the bloom spread came from vertices with a zero-length normal: normalize(vNormal) of a zero
// vector is NaN, lit as NaN (found: six vertices of a sloped stone trim in the flat town, x -65.8..-66.4, z -2.52 / -5.8,
// stone-normal material; GTX 1050, High, read from the scene target). Where the interpolated normal is zero the
// fragment takes its triangle's own normal (three's FLAT_SHADED one). Patched once, before any material compiles.
{
  const C = THREE.ShaderChunk, OLD = '	vec3 normal = normalize( vNormal );';
  if (C.normal_fragment_begin.includes(OLD)) C.normal_fragment_begin = C.normal_fragment_begin.replace(OLD, '	vec3 normal = dot( vNormal, vNormal ) > 1e-12 ? normalize( vNormal ) : normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );');
}
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { updateShownWorld, MW } from './drawcull.js';
import { warmPassPrograms } from './warmup.js';
import { withCulledShown } from './viewinst.js';
import { DL, dlBake } from './depthlook.js';
import { CRAWL322 } from './crawl322.js';
import { LOADLIMIT, DEAD_MS } from '../game/loadlimit2312.js';   // (LOADLIMIT-2312, row 462: ?loadlimit=old)
import { SAFECOMPILE612B } from '../game/sweep612.js';   // (SUITE-SWEEP-612b: a material disposed while three's compileAsync waits)
// LOOK-FIRST-2: on battery the automatic resolution stops here (was 0.5: pixelated)
export const BATTERY_MIN_SCALE = 0.85;
// SHARP-321 (the user, 3.12: "the game feels less sharp, lower quality"; picked "limit the blur"): on Balanced and High the
// automatic resolution stops at 85 % (was 60 %: soft when the frame rate dips, most of all on Balanced, the default since
// AUTO-316). Medium and Low keep their floors. A frame rate the floor can't hold still brings AUTO-FIT's suggestion of the
// next preset down (autofit.js reads minDyn()). `?sharp321=old`: 60 % as before
export const SHARP321 = typeof location === 'undefined' || !/[?&]sharp321=old\b/.test(location.search);
export const SHARP321_MIN = 0.85;
// SHARP-613 (the user, 7.12, on his Intel UHD 620 laptop — an integrated GPU on a dPR ~1.475 screen, Balanced drawn at
// pixel ratio 1.0 and stretched by the browser: "Balanced is blurry"; picked "a sharper Balanced, the new Low for speed"):
//   1. Balanced's automatic resolution never goes below its own base (floor 1.0, battery included): it no longer trades
//      sharpness for frame rate — a frame rate Balanced cannot hold brings AUTO-FIT's "try Low" (autofit.js: the new Low,
//      LOW-613) once its two slow windows are seen, since the resolution is at its floor from the start
//   2. the output pass's contrast-adaptive sharpening (OUTPUT_EDGES: the pixel pushed from its four diagonal
//      neighbours' mean, clamped to their range: no halo past the outlines, CAS-like) runs on Balanced at full scene
//      resolution too, strength SHARP613_K.base on a 1:1 screen, more the more the browser stretches the canvas (up to
//      .max). In the pass that runs anyway: 4 extra texel reads a pixel and a few operations, no new pass, no program.
//      The page's text and menus are HTML over the canvas: untouched.
// The base pixel ratio is not raised (the integrated GPUs stay at 1.0). `?sharp613=old`: Balanced as before (floor 85 %,
// sharpening only below full resolution).
export const SHARP613 = typeof location === 'undefined' || !/[?&]sharp613=old\b/.test(location.search);
export const SHARP613_K = { base: 0.15, stretch: 0.4, max: 0.35 };
// the strength for a canvas drawn at pixel ratio pr on a screen of devicePixelRatio dpr (pr/dpr: 1 is 1:1)
export const sharp613For = (pr, dpr) => Math.min(SHARP613_K.max, SHARP613_K.base + SHARP613_K.stretch * Math.max(0, 1 - pr / Math.max(dpr, 1e-3)));

// RENDER-INV: lamps cost nothing where they don't reach. three evaluates the whole lighting model (RE_Direct: the
// standard material's GGX specular + diffuse) for every point light on every lit pixel, also where the lamp's light
// is exactly zero: beyond its range (three's distance falloff is 0 there) and for the light pool's unused slots
// (intensity 0). three already computes `directLight.visible` (its colour is not zero); the model now runs only for
// a visible lamp. A zero colour added exactly nothing, so every pixel is the same; the GPU skips the work for most of
// the screen outdoors. (Toon materials, whose gradient map is sampled in RE_Direct, keep the plain loop; the game has
// none.) Must run before any shader is compiled: this module is imported before the scene is built.
{
  const C = THREE.ShaderChunk, src = C.lights_fragment_begin;
  const call = '\t\tRE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  const gated = '\t\t#ifndef TOON\n\t\tif ( directLight.visible )\n\t\t#endif\n' + call;
  // PERF-BATTERY-2: the lamps (point lights) in the battery profile light the diffuse term only (Lambert: what three's
  // model adds as directDiffuse), without the GGX specular highlight, which is most of the model's work per lamp and
  // per pixel and, on the game's rough surfaces, a faint sheen at most. The battery profile is the only state with
  // three's Basic shadow type (SHADOWMAP_TYPE_BASIC, patched below to a 5-read filter), so its programs carry the
  // switch: no new program, nothing changes plugged in. The sun and the spot lights keep the full model.
  const lamp = '\t\t#if defined( SHADOWMAP_TYPE_BASIC ) && !defined( TOON )\n\t\tif ( directLight.visible ) reflectedLight.directDiffuse += saturate( dot( geometryNormal, directLight.direction ) ) * directLight.color * BRDF_Lambert( material.diffuseColor );\n\t\t#else\n' + gated + '\n\t\t#endif';
  const pt = src.indexOf('getPointLightInfo( pointLight'), sp = src.indexOf('getSpotLightInfo( spotLight'), dir = src.indexOf('getDirectionalLightInfo(');
  const a = src.indexOf(call, pt), b = src.indexOf(call, sp);
  if (pt > 0 && sp > pt && dir > sp && a > pt && a < sp && b > sp && b < dir) C.lights_fragment_begin = src.slice(0, a) + lamp + src.slice(a + call.length, b) + gated + src.slice(b + call.length);
  else console.warn('lamp skip: three.js lights chunk not as expected; left as it is');
}

// SHADE-COST: pieces of three's lighting that every lit pixel ran for nothing, removed with the same result (a third,
// the sun's shadow on surfaces turned from the sun, after the hardware-shadow patch below).
// 1. Lamps out of reach. three sets up each point light in full (direction, distance, the decay's pow, the cut-off's
//    pow4) on every lit pixel before it finds the light's colour zero there (beyond its `distance`, or an unused slot of
//    the light pool: intensity 0). Now a squared-distance test comes first and the set-up runs only where the lamp can
//    light the pixel: where it cannot, three's own code gives exactly zero (beyond the cut-off its falloff is
//    clamp(1 - (d/c)^4) = 0; the test keeps a 0.01 % margin of the reach), so every pixel is the same. On the street at
//    Medium the 2–4 lamps reach a small part of the screen. `SC_LAMP_OLD` (a material define): as before.
// 2. Indirect specular without an environment map. three always runs RE_IndirectSpecular_Physical (the multiscattering
//    fit and its divisions); without an env map its three inputs are zero vectors (the hemisphere light goes into the
//    diffuse irradiance, not the IBL one), so it adds exactly zero to every pixel. Now it runs only with an env map
//    (the game has none). `SC_IBL_OLD`: as before.
{
  const C = THREE.ShaderChunk, beg = C.lights_fragment_begin, pars = C.lights_pars_begin, end = C.lights_fragment_end;
  const info = '\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );', decl = 'uniform PointLight pointLights[ NUM_POINT_LIGHTS ];';
  const i = beg.indexOf(info), j = i > 0 ? beg.indexOf('\n\t}\n\t#pragma unroll_loop_end', i) : -1, sp = beg.indexOf('getSpotLightInfo(');
  if (i > 0 && j > i && (sp < 0 || j < sp) && beg.indexOf(info, i + 1) < 0 && pars.split(decl).length === 2) {
    C.lights_pars_begin = pars.replace(decl, decl + '\n\tbool scLampReaches( const in PointLight L, const in vec3 p ) {\n\t\tvec3 v = L.position - p;\n'
      + '\t\treturn L.color != vec3( 0.0 ) && ( L.distance <= 0.0 || dot( v, v ) < L.distance * L.distance * 1.0002 );\n\t}');
    C.lights_fragment_begin = beg.slice(0, i) + '\t\t#ifndef SC_LAMP_OLD\n\t\tif ( scLampReaches( pointLight, geometryPosition ) ) {\n\t\t#endif\n' + beg.slice(i, j)
      + '\n\t\t#ifndef SC_LAMP_OLD\n\t\t}\n\t\t#endif' + beg.slice(j);
  } else console.warn('lamp reach: three.js lights chunks not as expected; left as they are');
  const ind = '#if defined( RE_IndirectSpecular )\n\tRE_IndirectSpecular(';
  if (end.split(ind).length === 2) C.lights_fragment_end = end.replace(ind, '#if defined( RE_IndirectSpecular ) && ( defined( USE_ENVMAP ) || defined( SC_IBL_OLD ) )\n\tRE_IndirectSpecular(');
  else console.warn('indirect specular: three.js lights chunk not as expected; left as it is');
}

// PERF-BATTERY: the battery profile's shadow filter. three's PCF (Medium) reads the shadow map 17 times a pixel over
// ±radius texels: on the user's Vega 8 on battery that filter is ~4.4 ms of the street's 37 (its "shadow filter basic"
// line). The battery profile switches the map to three's BasicShadowMap, which nothing else in the game uses, and its
// one-read branch is replaced here by 5 reads (the centre and four at half the radius on the diagonals): close to
// PCF's soft, light-edged shadows (one read alone draws them hard and dark) for under a third of its reads. Patched
// before any shader is compiled; the Basic programs exist only while the battery profile is on (renderer.setBattery).
{
  const C = THREE.ShaderChunk, src = C.shadowmap_pars_fragment;
  const one = '#else\n\t\t\tshadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );\n\t\t#endif';
  const five = '#else\n\t\t\tvec2 hs = 0.5 * shadowRadius / shadowMapSize;\n\t\t\tshadow = ( texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +\n'
    + '\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( -hs.x, -hs.y ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( hs.x, -hs.y ), shadowCoord.z ) +\n'
    + '\t\t\t\ttexture2DCompare( shadowMap, shadowCoord.xy + vec2( -hs.x, hs.y ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( hs.x, hs.y ), shadowCoord.z ) ) * 0.2;\n\t\t#endif';
  const i = src.indexOf(one);
  if (i > 0 && src.indexOf(one, i + 1) < 0 && src.lastIndexOf('float getShadow(', i) > 0 && src.indexOf('float getPointShadow', 0) > i) C.shadowmap_pars_fragment = src.slice(0, i) + five + src.slice(i + one.length);
  else console.warn('battery shadow filter: three.js shadow chunk not as expected; left as it is');
}

// GFX-LOOK (the user, 29.10: "the game looks uglier — rendering, shadows … I want it sharp, not pixelated"): the sun's
// shadow is read with the GPU's own shadow filter. three r180 stores the shadow map as depth packed into an RGBA8 colour
// texture, read with nearest filtering: every read is one texel, so its 5-read (battery) and 17-read (Medium) filters
// draw stepped, blocky edges. Now the map also keeps its depth in a depth texture with hardware comparison
// (sampler2DShadow, linear): each read compares the four nearest texels and blends them — a smooth edge from one read
// (bilinear PCF, the standard technique) at the price of one texture read on any GPU of the last 15 years. The filters
// on top (getShadowHW below): battery 4 reads (was 5), Medium 9 (was 17), High 9 (was 16); every one is smoother than
// before. Only the directional light (the sun: the game's only shadow caster) is affected; spot and point shadows keep
// three's path. `?oldshadow` in the URL: three's packed path as before (A/B).
export const HW_SHADOWS = typeof location === 'undefined' || !/[?&]oldshadow\b/.test(location.search);
const HW = { raw: 0 };   // (>0 while three draws a shadow map or disposes one: the map's `texture` is its colour then)
if (HW_SHADOWS) {
  const C = THREE.ShaderChunk, pars = C.shadowmap_pars_fragment, decl = 'uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];';
  // the filter: taps of the hardware 2×2 comparison at texel offsets. Battery: a 2×2 group 1.5 texels apart (a smooth
  // ~3.5-texel edge); Medium: 3×3, spacing 0.4 × radius (1.2 texels at the sun's radius 3: a ~4.5-texel edge, as soft
  // as the old 17 reads' but without their steps); High (4096 map, fine texels): 3×3, 1 texel apart
  const fn = `
  float shadowTapHW( sampler2DShadow m, vec2 uv, float z ) { return textureLod( m, vec3( uv, z ), 0.0 ); }
  float getShadowHW( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
    float shadow = 1.0;
    shadowCoord.xyz /= shadowCoord.w;
    shadowCoord.z += shadowBias;
    bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
    if ( inFrustum && shadowCoord.z <= 1.0 ) {
      vec2 uv = shadowCoord.xy, t = 1.0 / shadowMapSize; float z = shadowCoord.z;
    #if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT )
      #if defined( SHADOWMAP_TYPE_PCF )
      vec2 d = t * max( 0.5, 0.4 * shadowRadius );
      #else
      vec2 d = t;
      #endif
      shadow = ( shadowTapHW( shadowMap, uv + vec2( -d.x, -d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( 0.0, -d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( d.x, -d.y ), z )
        + shadowTapHW( shadowMap, uv + vec2( -d.x, 0.0 ), z ) + shadowTapHW( shadowMap, uv, z ) + shadowTapHW( shadowMap, uv + vec2( d.x, 0.0 ), z )
        + shadowTapHW( shadowMap, uv + vec2( -d.x, d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( 0.0, d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( d.x, d.y ), z ) ) * ( 1.0 / 9.0 );
    #else
      vec2 d = 0.75 * t;
      shadow = ( shadowTapHW( shadowMap, uv + vec2( -d.x, -d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( d.x, -d.y ), z )
        + shadowTapHW( shadowMap, uv + vec2( -d.x, d.y ), z ) + shadowTapHW( shadowMap, uv + vec2( d.x, d.y ), z ) ) * 0.25;
    #endif
    }
    return mix( 1.0, shadow, shadowIntensity );
  }
`;
  const at = pars.indexOf('\tvec2 cubeToUV(');
  const calls = [['lights_fragment_begin', 'getShadow( directionalShadowMap[ i ]'], ['shadowmask_pars_fragment', 'getShadow( directionalShadowMap[ i ]']];
  if (pars.split(decl).length === 2 && at > pars.indexOf(decl) && calls.every(([k, s]) => C[k].split(s).length === 2)) {
    C.shadowmap_pars_fragment = pars.replace(decl, '#ifdef SHADOWMAP_TYPE_VSM\n\t\t' + decl + '\n\t\t#else\n\t\tuniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];\n\t\t#endif')
      .replace('\tvec2 cubeToUV(', fn + '\tvec2 cubeToUV(');
    for (const [k, s] of calls) C[k] = C[k].replace(s, '\n\t\t#ifdef SHADOWMAP_TYPE_VSM\n\t\tgetShadow( directionalShadowMap[ i ]\n\t\t#else\n\t\tgetShadowHW( directionalShadowMap[ i ]\n\t\t#endif\n\t\t');
  } else console.warn('hardware shadows: three.js shadow chunks not as expected; left as they are');
}
// SHADE-COST (3; after GFX-LOOK's patch above, which it keeps): the sun's shadow where the surface faces away from
// the sun. The shadow factor multiplies the sun's colour, and every lighting model then multiplies that by
// saturate(dot(N, L)), which is 0 there: the 4–9 shadow-map reads and their set-up changed nothing on those pixels
// (walls and slopes turned from the sun). Now the shadow is read only where dot(N, L) > 0 (an if, not a select, so the
// GPU can skip it); elsewhere the colour is kept, then multiplied by 0 as before. Not for toon shading (its ramp lights
// back faces) or a clearcoat (its own normal). `SC_SUN_OLD` (a material define): as before.
{
  const C = THREE.ShaderChunk, B = C.lights_fragment_begin, d = B.indexOf('getDirectionalLightInfo('), pre = '\t\tdirectLight.color *= ( directLight.visible && receiveShadow ) ?';
  const a = d > 0 ? B.indexOf(pre, d) : -1, e = a > 0 ? B.indexOf(' : 1.0;', a) : -1, rect = B.indexOf('RectAreaLight', d);
  if (a > 0 && e > a && (rect < 0 || e < rect) && B.indexOf(pre, a + 1) < 0) {
    const stmt = B.slice(a, e + 7), call = B.slice(a + pre.length, e);
    C.lights_fragment_begin = B.slice(0, a) + '\t\t#if !defined( SC_SUN_OLD ) && !defined( TOON ) && !defined( USE_CLEARCOAT )\n'
      + '\t\tif ( directLight.visible && receiveShadow && dot( geometryNormal, directLight.direction ) > 0.0 ) directLight.color *=' + call + ';\n'
      + '\t\t#else\n' + stmt + '\n\t\t#endif' + B.slice(e + 7);
  } else console.warn('sun shadow facing: three.js lights chunk not as expected; left as it is');
}
// the sun's shadow map: three's packed colour target plus a depth texture with comparison. While three draws into it
// (HW.raw) `texture` is the colour, as three expects; everywhere else — the lights' uniforms read `shadow.map.texture` —
// it is the depth texture the shaders sample.
class HwShadowTarget extends THREE.WebGLRenderTarget {
  constructor(w, h, reversed) {
    super(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const d = new THREE.DepthTexture(w, h, THREE.UnsignedIntType);
    d.compareFunction = reversed ? THREE.GreaterEqualCompare : THREE.LessEqualCompare;
    d.minFilter = d.magFilter = THREE.LinearFilter;
    d.name = 'sun.shadowDepth';
    this.depthTexture = d;
    this.isHwShadow = true;
  }
  get texture() { return HW.raw || !this.depthTexture ? this.textures[0] : this.depthTexture; }
  set texture(t) { this.textures[0] = t; }
  setSize(w, h, d) { super.setSize(w, h, d); this.depthTexture?.image && Object.assign(this.depthTexture.image, { width: w, height: h }); }
  dispose() { HW.raw++; try { this.depthTexture?.dispose(); super.dispose(); } finally { HW.raw--; } }
}
// before three draws the shadow maps: a directional light's map that three would make now is made here, with its depth
// texture (three makes one only when the light has none: same size, filters and camera update as its own)
function makeHwMaps(R, lights) {
  if (!HW_SHADOWS || R.shadowMap.type === THREE.VSMShadowMap) return;
  for (const L of lights) {
    const S = L.shadow;
    if (!L.isDirectionalLight || !L.castShadow || !S || S.map) continue;
    const max = R.capabilities.maxTextureSize, w = Math.min(S.mapSize.x, max), h = Math.min(S.mapSize.y, max);
    S.mapSize.set(w, h);
    S.map = new HwShadowTarget(w, h, !!R.capabilities.reversedDepthBuffer);
    S.map.textures[0].name = (L.name || 'sun') + '.shadowMap';
    S.camera.updateProjectionMatrix();
  }
}

const RetroShader = {
  uniforms: { tDiffuse: { value: null }, levels: { value: 9.0 }, resolution: { value: new THREE.Vector2(1, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float levels; uniform vec2 resolution; varying vec2 vUv;
    float bayer(vec2 p){ ivec2 i = ivec2(mod(p, 4.0));
      int idx = i.x + i.y*4;
      float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
      return m[idx]/16.0 - 0.5; }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      float d = bayer(gl_FragCoord.xy) / levels;
      c.rgb = floor((c.rgb + d) * levels + 0.5) / levels;
      gl_FragColor = c;
    }`,
};

// A light FXAA (edge-directed blend on luma) for Low, which has no MSAA: one cheap full-screen pass after the
// output pass, on the display-encoded image.
const FxaaShader = {
  uniforms: { tDiffuse: { value: null }, texel: { value: new THREE.Vector2(1, 1) } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 texel; varying vec2 vUv;
    float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
    void main(){
      vec3 rgbM = texture2D(tDiffuse, vUv).rgb;
      float lNW = lum(texture2D(tDiffuse, vUv + vec2(-1.0, -1.0) * texel).rgb), lNE = lum(texture2D(tDiffuse, vUv + vec2(1.0, -1.0) * texel).rgb);
      float lSW = lum(texture2D(tDiffuse, vUv + vec2(-1.0, 1.0) * texel).rgb), lSE = lum(texture2D(tDiffuse, vUv + vec2(1.0, 1.0) * texel).rgb);
      float lM = lum(rgbM), lMin = min(lM, min(min(lNW, lNE), min(lSW, lSE))), lMax = max(lM, max(max(lNW, lNE), max(lSW, lSE)));
      if (lMax - lMin < max(0.0312, lMax * 0.125)) { gl_FragColor = vec4(rgbM, 1.0); return; }
      vec2 dir = vec2(-((lNW + lNE) - (lSW + lSE)), ((lNW + lSW) - (lNE + lSE)));
      float red = max((lNW + lNE + lSW + lSE) * 0.03125, 0.0078125);
      dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + red), -8.0, 8.0) * texel;
      vec3 a = 0.5 * (texture2D(tDiffuse, vUv - dir / 6.0).rgb + texture2D(tDiffuse, vUv + dir / 6.0).rgb);
      vec3 b = a * 0.5 + 0.25 * (texture2D(tDiffuse, vUv - dir * 0.5).rgb + texture2D(tDiffuse, vUv + dir * 0.5).rgb);
      float lB = lum(b);
      gl_FragColor = vec4((lB < lMin || lB > lMax) ? a : b, 1.0);
    }`,
};

// GFX-LOOK: the output pass's main() up to three's tone mapping. It reads the scene's pixel (the part the scene pass drew:
// automatic resolution) and, when asked:
//   edgeAA   (no MSAA: the battery profile, Low, Edges: Fast) the four diagonal neighbours; where their contrast says
//            "geometry edge" (well above texture contrast: edgeAA × the brightest, at least 0.05) the pixel is
//            blended along the edge (FXAA's direction search, as the old FXAA pass). Flat-shaded LBA surfaces and
//            painted textures stay as they are: only silhouettes and creases are smoothed. In the pass that runs anyway:
//            4 extra reads a pixel (8 on an edge), no extra full-screen write and read.
//   sharpen  (the scene drawn below full resolution: Medium-eco's 90 %, the automatic resolution) the same neighbours
//            sharpen what the upscale blurred: the pixel pushed away from their mean, clamped to their range (no halo,
//            no noise: contrast-adaptive, like AMD's CAS). Off on edges the AA has just smoothed.
// Luma is taken on the linear HDR colour with a square root (close to the display's response); the colour itself is
// then tone-mapped and encoded by three's code, unchanged. Both are uniforms (a branch the whole screen takes alike): one
// program for every state, so a power or resolution change never compiles a shader.
const EDGE_REL = 0.25;   // (an edge: the diagonal neighbourhood's luma range over 25 % of its brightest — FXAA's default is 12.5–16.6 %: here
//  painted texture lines (planks, tiles) stay crisp and only silhouettes and creases are smoothed; 0.2 and 0.33 compared)
// PERF-GPU (laptop 0.40.1, Vega 8 on battery: this smoothing measured 2.5 ms of a 19.4 ms street, 1.5 of 11.6 in the
// house — ten times its estimate). Its taps were texture2D() with implicit LOD inside per-pixel branches: Direct3D's
// compiler cannot keep a branch that holds gradient (implicit-LOD) samples, so ANGLE's HLSL ran every tap of every
// branch on every pixel — the 4 direction taps of the edge blend too, ~9 filtered half-float reads a pixel instead of
// 5 — and every read went through bilinear filtering of a 64-bit texel (half rate). Now: at full resolution (`exact`)
// the pixel and its four diagonal neighbours are read by index (texelFetch: no filtering, no LOD), the edge's direction
// taps with an explicit LOD (textureLod), so the edge branch stays a real branch and runs on the edge pixels only
// (~5–10 %). Same pixels (the same texels are read; 1:1 bilinear at texel centres is the texel itself).
// `?oldedges` in the URL: the shader as it was (EDGE_OLD), for the laptop's A/B.
const OUTPUT_EDGES = `
float lumQ( vec3 c ) { return max( dot( c, vec3( 0.299, 0.587, 0.114 ) ), 0.0 ); }
float lumE( vec3 c ) { return sqrt( lumQ( c ) ); }
#ifdef EDGE_OLD
vec3 tapE( vec2 uv ) { return texture2D( tDiffuse, clamp( uv, vec2( 0.0 ), uvMax ) ).rgb; }
#else
vec3 tapE( vec2 uv ) { return textureLod( tDiffuse, clamp( uv, vec2( 0.0 ), uvMax ), 0.0 ).rgb; }
vec3 tapI( ivec2 p, ivec2 q ) { return texelFetch( tDiffuse, clamp( p, ivec2( 0 ), q ), 0 ).rgb; }
#endif
void main() {
  vec2 uv = min( vUv * uvScale, uvMax );
#ifdef EDGE_OLD
  gl_FragColor = texture2D( tDiffuse, uv );
#else
  // SHADE-COST: at full resolution (exact) the pixel itself is read by index too, as its neighbours are (PERF-GPU):
  // the one filtered read left on every pixel was this one, a bilinear read of a 64-bit half-float texel at its own
  // centre (the texel itself). EDGE_CENTRE_OLD: as before (setOldCentre)
#ifndef EDGE_CENTRE_OLD
  if ( exact > 0.0 ) gl_FragColor = texelFetch( tDiffuse, ivec2( gl_FragCoord.xy ), 0 ); else
#endif
  gl_FragColor = textureLod( tDiffuse, uv, 0.0 );
#endif
  if ( edgeAA > 0.0 || sharpen > 0.0 ) {
    vec3 cM = gl_FragColor.rgb, cNW, cNE, cSW, cSE;
#ifndef EDGE_OLD
    if ( exact > 0.0 ) {
      ivec2 p = ivec2( gl_FragCoord.xy ), q = ivec2( 1.0 / texel + 0.5 ) - 1;
      cNW = tapI( p + ivec2( -1, -1 ), q ); cNE = tapI( p + ivec2( 1, -1 ), q ); cSW = tapI( p + ivec2( -1, 1 ), q ); cSE = tapI( p + ivec2( 1, 1 ), q );
    } else
#endif
    {
      cNW = tapE( uv + vec2( -texel.x, -texel.y ) ); cNE = tapE( uv + vec2( texel.x, -texel.y ) );
      cSW = tapE( uv + vec2( -texel.x, texel.y ) ); cSE = tapE( uv + vec2( texel.x, texel.y ) );
    }
#if defined( EDGE_OLD ) || defined( EDGE_LUMA_OLD )
    float lNW = lumE( cNW ), lNE = lumE( cNE ), lSW = lumE( cSW ), lSE = lumE( cSE ), lM = lumE( cM );
    float lMin = min( lM, min( min( lNW, lNE ), min( lSW, lSE ) ) ), lMax = max( lM, max( max( lNW, lNE ), max( lSW, lSE ) ) );
    if ( edgeAA > 0.0 && lMax - lMin >= max( 0.05, lMax * edgeAA ) ) {
#else
    // SHADE-COST: the edge test needs only the darkest and brightest of the five lumas, and the square root keeps their
    // order: the five are compared before their roots (lumQ), two roots are taken, and the four neighbours' own roots
    // only on an edge pixel (their direction), not on every pixel. The same values (sqrt(min) = min(sqrt)).
    // EDGE_LUMA_OLD: as before (setOldLuma)
    float qNW = lumQ( cNW ), qNE = lumQ( cNE ), qSW = lumQ( cSW ), qSE = lumQ( cSE ), qM = lumQ( cM );
    float lMin = sqrt( min( qM, min( min( qNW, qNE ), min( qSW, qSE ) ) ) ), lMax = sqrt( max( qM, max( max( qNW, qNE ), max( qSW, qSE ) ) ) );
    if ( edgeAA > 0.0 && lMax - lMin >= max( 0.05, lMax * edgeAA ) ) {
      float lNW = sqrt( qNW ), lNE = sqrt( qNE ), lSW = sqrt( qSW ), lSE = sqrt( qSE );
#endif
      vec2 dir = vec2( -( ( lNW + lNE ) - ( lSW + lSE ) ), ( lNW + lSW ) - ( lNE + lSE ) );
      float red = max( ( lNW + lNE + lSW + lSE ) * 0.03125, 0.0078125 );
      dir = clamp( dir / ( min( abs( dir.x ), abs( dir.y ) ) + red ), -8.0, 8.0 ) * texel;
      vec3 a = 0.5 * ( tapE( uv - dir / 6.0 ) + tapE( uv + dir / 6.0 ) );
      vec3 b = a * 0.5 + 0.25 * ( tapE( uv - dir * 0.5 ) + tapE( uv + dir * 0.5 ) );
      float lB = lumE( b );
      gl_FragColor.rgb = ( lB < lMin || lB > lMax ) ? a : b;
    } else if ( sharpen > 0.0 ) {
      vec3 mn = min( cM, min( min( cNW, cNE ), min( cSW, cSE ) ) ), mx = max( cM, max( max( cNW, cNE ), max( cSW, cSE ) ) );
      gl_FragColor.rgb = clamp( cM + sharpen * ( cM - 0.25 * ( cNW + cNE + cSW + cSE ) ), mn, mx );
    }
  }
  // FPS30 (motion smoothing): the camera's turn since the last drawn frame, as a short blur along each pixel's motion.
  // reproj takes a pixel's view ray to where the previous frame's camera saw that ray (the rotation and the lens only:
  // the motion of the far scenery, which is what judders when the camera turns at 30); mblur the shutter (the share of
  // the frame's motion that is blurred), mvMax the longest blur; inside the masks (ellipses in the screen's 0–1: Twinsen,
  // the tutorial's marker) it fades to nothing. Five taps along the line, a tent (0.3 / 0.2 / 0.15). Off (0): nothing runs.
  if ( mblur > 0.0 ) {
    vec2 ndc = vUv * 2.0 - 1.0;
    vec4 pp = reproj * vec4( ndc, 1.0, 1.0 );
    if ( pp.w > 0.0 ) {
      vec2 v = ( ndc - pp.xy / pp.w ) * ( 0.5 * mblur );
      float L = length( v );
      if ( L > mvMax ) v *= mvMax / L;
      float k = 1.0;
      for ( int i = 0; i < 3; i++ ) { vec4 m = masks[ i ]; if ( m.z > 0.0 ) k = min( k, smoothstep( 1.0, 1.8, length( ( vUv - m.xy ) / m.zw ) ) ); }
      vec2 s = v * k * uvScale;
      if ( dot( s / texel, s / texel ) > 0.5 ) {
        vec3 a = gl_FragColor.rgb * 0.3;
        a += 0.2 * ( textureLod( tDiffuse, clamp( uv + s * 0.25, vec2( 0.0 ), uvMax ), 0.0 ).rgb + textureLod( tDiffuse, clamp( uv - s * 0.25, vec2( 0.0 ), uvMax ), 0.0 ).rgb );
        a += 0.15 * ( textureLod( tDiffuse, clamp( uv + s * 0.5, vec2( 0.0 ), uvMax ), 0.0 ).rgb + textureLod( tDiffuse, clamp( uv - s * 0.5, vec2( 0.0 ), uvMax ), 0.0 ).rgb );
        gl_FragColor.rgb = a;
      }
    }
  }
`;

// The scene pass, drawn into the lower-left part of the (fixed-size) target when the automatic resolution is
// below 1; the rest of the chain (bloom, output) keeps the full target and the output pass samples that part.
class ScaledRenderPass extends RenderPass {
  constructor(scene, camera) { super(scene, camera); this.scale = 1; }
  render(renderer, writeBuffer, readBuffer, dt, mask) {
    const s = this.scale, vp = readBuffer.viewport;
    if (s < 1) vp.set(0, 0, Math.max(1, Math.round(readBuffer.width * s)), Math.max(1, Math.round(readBuffer.height * s)));
    super.render(renderer, writeBuffer, readBuffer, dt, mask);
    if (s < 1) vp.set(0, 0, readBuffer.width, readBuffer.height);
  }
}

const GRADE = 0.72;   // WA-13 (proto)
// FPS30 motion smoothing: shutter — the share of a frame's camera motion drawn as blur (subtle: under a film's half);
// maxLen — the longest blur, a share of the picture's width; minPx — below this many pixels of blur, none (the camera
// barely moved: the pass's taps are skipped); cut — a turn over this many radians between two frames is a cut
export const MOTION = { shutter: 0.35, maxLen: 0.012, minPx: 1.5, cut: 0.35 };
const MOTION_PTS = [[0, 0], [-0.9, -0.9], [0.9, -0.9], [-0.9, 0.9], [0.9, 0.9]];
const _mR = new THREE.Matrix4(), _mT = new THREE.Matrix4(), _mD = new THREE.Matrix4(), _v4 = new THREE.Vector4();
// the output pass's sharpening of a scene drawn at `s` of the resolution (below 1)
// CRAWL-322 (`sharp`): SHARP_K of it (the joints of the paving and the coping, thinner than a pixel at a distance, were
// pushed away from their neighbours' mean: each popped in and out as it crossed the pixels while the camera moved);
// `?crawl322=old`: as before (90 %: 0.35, 85 %: 0.4)
export const SHARP_K = 0.4;
export function sharpenFor(s) { const k = Math.min(0.6, 0.25 + (1 - s)); return CRAWL322.sharp ? k * SHARP_K : k; }
// CRAWL-322 (`hold`): the automatic resolution's step waits while the camera turns faster than HOLD.turn (rad/s) or moves
// faster than HOLD.move (m/s), until it has been under both for HOLD.settle ms; at most HOLD.max ms (a frame rate that
// needs the step down still gets it while the camera keeps moving, at most this much later)
export const HOLD = { turn: 0.12, move: 1.2, settle: 300, max: 2500 };
// MSAA A/B (task #5): `?msaa=0|2|4` forces the scene target's sample count (resize()); without it nothing changes
const MSAA_Q = (() => { try { const v = new URLSearchParams(globalThis.location?.search || '').get('msaa'); return ['0', '2', '4'].includes(v) ? +v : null; } catch { return null; } })();

export class Renderer {
  constructor(container) {
    this.container = container;
    const r = (this.renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }));
    r.setSize(innerWidth, innerHeight);
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    // PERF-CPU: three's own opaque order, except that a texture-array batch (drawbatch.js) sorts where its pieces' twins
    // did (`__sortId`), so coincident faces show as before
    // (SHADE-COST: kept as `opaqueSort`, for the benchmark's front-to-back price line: benchgpu.js)
    r.setOpaqueSort(this.opaqueSort = (a, b) => {
      if (a.groupOrder !== b.groupOrder) return a.groupOrder - b.groupOrder;
      if (a.renderOrder !== b.renderOrder) return a.renderOrder - b.renderOrder;
      const ia = a.object.__sortId ?? a.material.id, ib = b.object.__sortId ?? b.material.id;
      if (ia !== ib) return ia - ib;
      if (a.material.id !== b.material.id) return a.material.id - b.material.id;
      return a.z !== b.z ? a.z - b.z : a.id - b.id;
    });
    // (HEADING-LOAD: the meshes the view culls hid — viewinst.js, the grass pools — are compiled with the rest)
    { const compile = r.compile.bind(r); r.compile = (...a) => withCulledShown(() => compile(...a)); }
    // (SUITE-SWEEP-612b: three's compileAsync waits for every material it compiled to have a ready program, and threw
    //  — 'reading isReady' of undefined, every 10 ms check — on one disposed while it waited: a line's sprite taken off
    //  after a settings change began the warm-up (main.js warmGraphics). Its promise then never settled, so the game's
    //  hold after the change never ended and Auto's quality stopped preparing. The same wait, with a material gone
    //  counted as done: whenReady below. ?safecompile612b=old: three's own)
    if (SAFECOMPILE612B) r.compileAsync = (scene, camera, targetScene = null) => this.whenReady(r.compile(scene, camera, targetScene)).then(() => scene);
    r.toneMapping = THREE.NeutralToneMapping; // keeps LBA2's saturated palette (ACES washes it out)
    r.toneMappingExposure = 1.0;
    container.appendChild(r.domElement);
    this.canvas = r.domElement;
    this.retro = false;
    // automatic resolution: the scene is drawn at a lower internal resolution (down to minDyn() of the preset's)
    // while frames run long, and back up once they keep the pace (see adapt). Only the part of the render target
    // the scene pass draws into changes: the canvas, its drawing buffer and the render targets keep their size,
    // so a change never clears the screen or reallocates anything (each change used to show a black frame).
    this.autoRes = true; this.dyn = 1; this._fb = [];
    this.quality = 'high';
    // edges (Settings → Edges): 'msaa' (multisampling, Medium 2× / High 4×) or 'fxaa' (one cheap full-screen pass, as
    // Low has). RENDER-INV: on the user's Vega 8 (Direct3D 11) MSAA 2× measured ~10 ms of GPU a frame on the street
    this.aa = 'msaa';
    // EDGES-613 (the user's UHD 620 benchmark, 8.12: Medium's street 55 fps with MSAA, 59.8 without and 59.2 with this
    // output pass's edge smoothing in its place): on a GPU whose name says 'low' (Intel UHD/HD, Vega 8: perf.js gpuQuality)
    // MSAA is off and the output pass smooths the edges, as Low and Edges: Fast do. Set by main.js; `?edges613=old`: MSAA.
    this.igpuEdges = false;
    // PERF-BATTERY: the battery profile (Game.setBattery, engine/power.js), within the player's preset: a 5-read shadow
    // filter instead of PCF's 17 (three's Basic type, patched above), no MSAA, and the automatic resolution may go down to
    // 0.5 (Medium/High; 0.6 otherwise). The user's Vega 8 on battery measured these on Medium's street: shadow filter
    // basic −4.4 ms, no MSAA −5.3 ms of 37 (laptop-build206-battery.txt). Low is unchanged (none of them is on there).
    this.battery = false;
    // LOOK-FIRST-2 (the user, 29.10: "a game that looks good — 50–55 that looks good"; "less resolution is fine, but not
    // excessively"). His full battery benchmark (build 263) showed the battery profile's cuts DO buy GPU time on battery:
    // Medium street 45.5 fps with them, 32.1 without (GPU 17.3 vs 25.8 ms); interior 53.2 vs 42.8. So on battery the
    // nearly invisible cuts stay (no MSAA, the 5-read shadow filter, 2 lamps) and the ugly one is bounded: the automatic
    // resolution never goes below BATTERY_MIN_SCALE (it went down to 0.5). Shadows are never turned off by Auto.
    this.batteryCuts = true;
    // AUTO-QUALITY (engine/autoquality.js): Quality Auto sets the picture knob by knob: { scale, bloom, filter: 'soft' |
    // 'pcf', msaa: 4 | 2 | 0, shadows: 1 | 0 } here (the shadow map's size, the lamps, the vegetation and the small
    // casters are set where they live). null: a preset chosen by hand, exactly as before. With knobs, the pixel ratio is
    // High's and the automatic resolution's factor is the governor's `scale` (adapt() stands aside).
    this.knobs = null;
    this.hwShadows = HW_SHADOWS;   // (GFX-LOOK: the sun's shadow read with hardware comparison; ?oldshadow: three's packed path)
  }
  setBattery(on) { on = !!on; if (on === this.battery) return false; this.battery = on; this.applyDerived(); this.resize(); return true; }
  // AUTO-QUALITY: the governor's knobs (null: back to the preset)
  setKnobs(K) {
    const k = K ? { scale: K.scale, bloom: K.bloom, filter: K.filter, msaa: K.msaa, shadows: K.shadows } : null;
    if (JSON.stringify(k) === JSON.stringify(this.knobs)) return false;
    this.knobs = k; this._pend = null;
    if (k) this.dyn = k.scale;
    this.applyDerived(); this.resize();
    return true;
  }
  // (LOW-613: the new Low — 'low613' — has the sun's shadows: Medium's 1024 map over ±36 m, cached, plain PCF)
  shadowsOn() { return !this.retro && (this.knobs ? !!this.knobs.shadows : this.quality !== 'low'); }
  // PERF-167 A: the shadow state a knob set gives (applyDerived's rules): what the programs depend on, for preparing
  // another profile's programs before it is applied (autoapply.js prepare)
  shadowStateFor(K) { const on = !this.retro && !!K.shadows; return { on, type: this.battery && this.batteryCuts && on ? THREE.BasicShadowMap : K.filter === 'soft' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap }; }
  // what the battery profile changes now (for the benchmark's report and Settings' note)
  batteryProfile() { return this.battery && this.batteryCuts && this.shadowsOn() ? { shadowFilter: HW_SHADOWS ? '4 hardware reads' : '5 reads', msaa: 0, minScale: this.minDyn() } : null; }

  setup(scene, camera) {
    this.scene = scene;
    this.camera = camera;
    // the scene renders into a multisampled half-float target: the canvas's own antialias doesn't reach
    // the post-processing chain, so without this the "2026" look had no anti-aliasing at all
    const rt = new THREE.WebGLRenderTarget(innerWidth, innerHeight, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true }); // (stencil: the hero's silhouette)
    const c = (this.composer = new EffectComposer(this.renderer, rt));
    // RENDER-INV: the multisampled targets resolve their colour only. three resolves depth and stencil too by default
    // (one blit of all three every frame); nothing reads them after the scene pass (the passes after it sample colour;
    // the hero's stencil silhouette is drawn inside the scene pass), and Direct3D 11 cannot resolve depth/stencil in
    // hardware, so ANGLE emulates it. Without them three just discards the multisampled depth/stencil. Same pixels.
    for (const T of [c.renderTarget1, c.renderTarget2]) { T.resolveDepthBuffer = false; T.resolveStencilBuffer = false; }
    this.scenePass = new ScaledRenderPass(scene, camera);
    c.addPass(this.scenePass);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.22, 0.35, 0.92);
    // P155: a single NaN (or infinite) pixel in the scene's half-float target was spread by the bloom's blur into a large
    // black rectangle for one frame (High only: the only preset with bloom). The bloom's input is made finite first:
    // NaN → 0, ±Inf → the half-float limit. max() before min(): on Direct3D a NaN operand yields the other operand.
    {
      const M = this.bloom.materialHighPassFilter;
      M.fragmentShader = M.fragmentShader.replace('vec4 texel = texture2D( tDiffuse, vUv );', ['vec4 texel = texture2D( tDiffuse, vUv );',
        'if ( any( isnan( texel ) ) ) texel = vec4( 0.0 );', 'texel = min( max( texel, vec4( 0.0 ) ), vec4( 65504.0 ) );'].join(' '));
      M.needsUpdate = true;
    }
    c.addPass(this.bloom);
    // the output pass reads only the part of the target the scene pass drew (automatic resolution)
    this.output = new OutputPass();
    this.output.uniforms.uvScale = { value: new THREE.Vector2(1, 1) };
    this.output.uniforms.uvMax = { value: new THREE.Vector2(1, 1) };
    // GFX-LOOK: the edge smoothing without MSAA and the sharpening of a lowered resolution happen inside this pass
    // (OUTPUT_EDGES), which reads every pixel anyway, instead of a pass of their own (FXAA's own full-screen pass measured
    // ~4 ms on the user's Vega 8 on battery: more than MSAA)
    this.output.uniforms.texel = { value: new THREE.Vector2(1, 1) };
    this.output.uniforms.sharpen = { value: 0 };
    this.output.uniforms.edgeAA = { value: 0 };
    this.output.uniforms.exact = { value: 1 };
    // (FPS30 motion smoothing: motionStep sets these each drawn frame; mblur 0 = off)
    this.output.uniforms.mblur = { value: 0 };
    this.output.uniforms.reproj = { value: new THREE.Matrix4() };
    this.output.uniforms.mvMax = { value: MOTION.maxLen };
    this.output.uniforms.masks = { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] };
    const fs0 = this.output.material.fragmentShader, main = fs0.indexOf('void main() {'), tone = fs0.indexOf('// tone mapping');
    if (main > 0 && tone > main && fs0.includes('gl_FragColor = texture2D( tDiffuse, vUv );')) {
      this.output.material.fragmentShader = fs0.slice(0, main).replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uvScale; uniform vec2 uvMax; uniform vec2 texel; uniform float sharpen; uniform float edgeAA; uniform float exact; uniform float mblur; uniform mat4 reproj; uniform float mvMax; uniform vec4 masks[ 3 ];')
        + OUTPUT_EDGES + fs0.slice(tone);
      // (PERF-GPU: compiled as GLSL ES 3.00 — three's OutputShader is written in ES 1.00, which has no textureLod or
      //  texelFetch in a fragment shader; same code otherwise: three adds only the version line to a raw shader)
      const M = this.output.material, fsx = M.fragmentShader;
      if (fsx.includes('precision highp float;') && fsx.includes('varying vec2 vUv;') && M.vertexShader.includes('attribute vec2 uv;')) {
        M.glslVersion = THREE.GLSL3;
        M.vertexShader = M.vertexShader.replace(/\battribute\b/g, 'in').replace(/\bvarying\b/g, 'out');
        M.fragmentShader = fsx.replace('precision highp float;', 'precision highp float;\nlayout(location = 0) out highp vec4 pc_fragColor;\n#define gl_FragColor pc_fragColor\n#define texture2D texture')
          .replace('varying vec2 vUv;', 'in vec2 vUv;');
      } else { console.warn('output pass: three.js OutputShader not as expected; edge smoothing in the output pass off'); M.fragmentShader = fs0.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uvScale; uniform vec2 uvMax;').replace('texture2D( tDiffuse, vUv )', 'texture2D( tDiffuse, min( vUv * uvScale, uvMax ) )'); this.noOutputEdges = true; }
    } else {
      console.warn('output pass: three.js OutputShader not as expected; edge smoothing in the output pass off');
      this.output.material.fragmentShader = fs0.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform vec2 uvScale; uniform vec2 uvMax;')
        .replace('texture2D( tDiffuse, vUv )', 'texture2D( tDiffuse, min( vUv * uvScale, uvMax ) )');
      this.noOutputEdges = true;
    }
    // WA-13 (proto): LBA2's muted palette: the picture's chroma scaled by `grade` after tone mapping (the luma kept)
    // (WA-13 follow-up: an area may set its own grade and a gentle colour tint — the LBA1 rooms greyer, the Hamalayi's
    // ice a pale cold cyan — through setGrade(); everywhere else the game's grade and no tint)
    this.output.uniforms.grade = { value: GRADE };
    this.output.uniforms.gradeTint = { value: new THREE.Vector3(1, 1, 1) };
    { const M = this.output.material;
      M.fragmentShader = M.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse; uniform float grade; uniform vec3 gradeTint;')
        .replace('// color space', 'gl_FragColor.rgb = max( mix( vec3( dot( gl_FragColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), gl_FragColor.rgb, grade ), 0.0 ) * gradeTint;\n\t\t\t// color space'); }
    this._outFS = this.output.material.fragmentShader;
    if (typeof location !== 'undefined' && /[?&]oldedges\b/.test(location.search)) this.setOldEdges(true);
    c.addPass(this.output);
    this.fxaa = new ShaderPass(FxaaShader);
    this.fxaa.enabled = false;
    c.addPass(this.fxaa);
    this.retroPass = new ShaderPass(RetroShader);
    this.retroPass.enabled = false;
    c.addPass(this.retroPass);
    addEventListener('resize', () => this.resize());
    this.resize();
    this.applyResize();
    // (RENDER-INV: the benchmark's GPU time per pass, perf.js GpuTimer: each pass and the shadow map mark their part;
    //  nothing happens while no timer is set)
    const sm = this.renderer.shadowMap, smr = sm.render.bind(sm);
    // (GFX-LOOK: the sun's map made with its depth texture; three draws into its colour and depth: HW.raw)
    // (and, as the shaders read the depth texture only, the shadow pass writes depth only: the packed colour three would
    //  also write — a 32-bit write per texel per caster, and its clear — is masked off: a depth-only pass)
    const cm = this.renderer.state.buffers.color, depthOnly = () => HW_SHADOWS && sm.enabled && sm.type !== THREE.VSMShadowMap && this.shadowDepthOnly !== false;
    sm.render = (...a) => {
      const T = this.timer, d = depthOnly(); T?.mark('shadow map'); HW.raw++;
      if (d) { cm.setMask(false); cm.setLocked(true); }
      try { if (sm.enabled) makeHwMaps(this.renderer, a[0]); return smr(...a); } finally { if (d) { cm.setLocked(false); cm.setMask(true); } HW.raw--; T?.mark('scene'); }
    };
    for (const [p, label] of [[this.scenePass, 'scene'], [this.bloom, 'bloom'], [this.output, 'output'], [this.fxaa, 'fxaa'], [this.retroPass, 'retro']]) {
      const r = p.render.bind(p);
      p.render = (...a) => { this.timer?.mark(label); return r(...a); };
    }
  }

  // PERF-GPU: the output pass's edge smoothing as it was before (implicit-LOD taps in branches), for the laptop's A/B
  // (benchgpu.js; ?oldedges). Another program: the caller prepares it (warmPassPrograms).
  // an area's own palette (WA-13 follow-up): grade = chroma kept (null: the game's), tint = an RGB multiplier (null: none)
  setGrade(grade = null, tint = null) {
    const U = this.output?.uniforms; if (!U?.grade) return;
    U.grade.value = grade ?? GRADE;
    const A = (this._areaTint ??= new THREE.Vector3(1, 1, 1));
    if (tint) A.set(tint[0], tint[1], tint[2]); else A.set(1, 1, 1);
    this._tint();
  }
  // WEATHER-1: the light cycle's gentle tint of the whole frame (morning a touch cool, golden hour a touch warm), so the
  // people — lit by their own fixed ramp (characters.js LbaMaterial), not by the sun's colour — warm and cool with the
  // world. Multiplies the area's own tint; (1, 1, 1): exactly the area's grade as before. One uniform, no new program.
  // LIGHTING-SPEC: the area's own colour of light on the frame (one uniform, no program; 1, 1, 1: none)
  setLsTint(r = 1, g = 1, b = 1) {
    const L = (this._lsTint ??= new THREE.Vector3(1, 1, 1));
    if (L.x === r && L.y === g && L.z === b) return;
    L.set(r, g, b); this._tint();
  }
  setLightTint(r = 1, g = 1, b = 1) {
    const L = (this._lightTint ??= new THREE.Vector3(1, 1, 1));
    if (L.x === r && L.y === g && L.z === b) return;
    L.set(r, g, b); this._tint();
  }
  // OPENING-188: a film's own light on the whole frame (the opening's dark cave, its dawn), over the area's and the light
  // cycle's; (1, 1, 1) when no film sets it. The same uniform: no new program.
  setCineTint(r = 1, g = 1, b = 1) {
    const C = (this._cineTint ??= new THREE.Vector3(1, 1, 1));
    if (C.x === r && C.y === g && C.z === b) return;
    C.set(r, g, b); this._tint();
  }
  _tint() {
    const U = this.output?.uniforms; if (!U?.gradeTint) return;
    const A = this._areaTint, L = this._lightTint, C = this._cineTint;
    U.gradeTint.value.set(1, 1, 1);
    if (A) U.gradeTint.value.copy(A);
    if (L) U.gradeTint.value.multiply(L);
    if (C) U.gradeTint.value.multiply(C);
    if (this._lsTint) U.gradeTint.value.multiply(this._lsTint);   // (LIGHTING-SPEC: the area's own grade, lightspec.js SIG)
  }
  setOldEdges(on) { this._edgeOld = !!on; this._outDefs(); }
  // SHADE-COST: the output pass's own pixel read through the filter as before (EDGE_CENTRE_OLD), and the five lumas'
  // roots taken on every pixel as before (EDGE_LUMA_OLD), for the laptop's A/B (benchgpu.js)
  setOldCentre(on) { this._centreOld = !!on; this._outDefs(); }
  setOldLuma(on) { this._lumaOld = !!on; this._outDefs(); }
  _outDefs() {
    const m = this.output?.material; if (!m || !this._outFS) return;
    const d = (this._edgeOld ? '#define EDGE_OLD\n' : '') + (this._centreOld ? '#define EDGE_CENTRE_OLD\n' : '') + (this._lumaOld ? '#define EDGE_LUMA_OLD\n' : '');
    const fs = d ? this._outFS.replace('float lumQ(', d + 'float lumQ(') : this._outFS;
    if (m.fragmentShader !== fs) { m.fragmentShader = fs; m.needsUpdate = true; }
  }

  setQuality(q) {
    this.quality = q;
    this.applyDerived();
    this.resize(); // (cached: nothing is rebuilt when the size, pixel ratio and samples stay the same)
  }

  // what follows from quality + visual mode together, applied whenever either changes:
  // dynamic shadows off Low and outside the 1997 look; bloom (several full-screen blur passes) on High only;
  // FXAA on Low (no MSAA there)
  applyDerived() {
    const K = this.knobs, on = this.shadowsOn();
    this.renderer.shadowMap.enabled = on;
    // soft (PCFSoft) shadow edges on High; plain PCF elsewhere (fewer samples per pixel)
    // (QUALITY-294: Balanced soft too — with the hardware filter (GFX-LOOK below) both are 9 reads, soft 1 texel apart,
    //  PCF 1.2: the same cost; the narrower spacing suits Balanced's 2048 map, finer than Medium's 1024)
    const soft = K ? K.filter === 'soft' : this.quality === 'high' || this.quality === 'balanced';
    const type = this.battery && this.batteryCuts && on ? THREE.BasicShadowMap : soft ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    if (this.renderer.shadowMap.type !== type) { this.renderer.shadowMap.type = type; this.renderer.shadowMap.needsUpdate = true; }
    // (bloom: High only — or the knob; off in the 1997 look; with knobs it does not depend on the shadows)
    // (QUALITY-294: not on Balanced — High's dearest single knob on the user's Vega 8, ~3.4–3.9 ms GPU)
    if (this.bloom) this.bloom.enabled = (K ? !this.retro && !!K.bloom : on && this.quality === 'high') && this.bloomOn !== false;
    // (GFX-LOOK: without MSAA the edges are smoothed inside the output pass (applyScale: edgeAA), not by the FXAA pass,
    //  which stays for the benchmark's comparison only: fxaaPass)
    if (this.fxaa) this.fxaa.enabled = !this.retro && !!this.fxaaPass;
    this.applyScale();
  }

  // (PERF-ARRIVAL: the FXAA pass's program is made now, not on the first frame drawn with it)
  setAA(a) { this.aa = a === 'fxaa' ? 'fxaa' : 'msaa'; this.applyDerived(); this.resize(); warmPassPrograms(this.renderer, this.composer); }

  setRetro(on) {
    this.retro = on;
    this.retroPass.enabled = on;
    this.applyDerived();
    this.canvas.classList.toggle('pixelated', on);
    this.scene.traverse((o) => {
      if (o.isMesh && o.material && 'flatShading' in o.material && !o.material.isShaderMaterial) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) if (m.flatShading !== on) { m.flatShading = on; m.needsUpdate = true; }
      }
    });
    this.resize();
  }

  // the preset's pixel ratio (before the automatic resolution): High the screen's (up to 2), Medium up to 1.25,
  // Low 0.85 (a 1366×768 laptop draws 1161×653; the automatic resolution may take it down to 0.7)
  // AUTO-FIT: with an integrated GPU (`integrated`, set from perf.js integratedGpu) on a high-density screen, High
  // stops at 1.25 and Medium at 1.0 (the user's Intel UHD window at 1.475 drew 2.2× the Vega laptop's pixels on High)
  basePixelRatio() {
    const dpr = Math.min(devicePixelRatio, 2), igpu = this.integrated && dpr > 1;
    if (this.retro) return Math.min(1, 560 / innerWidth); // ~640x480-era internal resolution
    // (QUALITY-294: Balanced up to 1.5 — half way in pixel ratio between Medium's 1.25 and High's 2, 1.44× Medium's pixels
    //  on a dPR-2 screen, 0.56× High's; with an integrated GPU Medium's 1.0. On a dPR-1 screen every preset but Low draws 1.0)
    return this.prFor(this.knobs ? 'high' : this.quality);
  }
  // a preset's pixel ratio on this screen (before the automatic resolution)
  // (LOW-613: the new Low — 'low613', the menu's Low — half way between the old Low's and Balanced's on this screen: 0.925
  //  on a dPR-1 screen and with an integrated GPU on a high-density one (the UHD 620's Balanced 1.0, old Low 0.85), 1.175
  //  on a dPR-2 screen with a discrete GPU; ~86 % of Balanced's pixels on dPR 1, between the old Low's 72 % and 100 %)
  prFor(q) {
    const dpr = Math.min(devicePixelRatio, 2), igpu = this.integrated && dpr > 1;
    return q === 'high' ? Math.min(dpr, igpu ? 1.25 : 2) : q === 'balanced' ? Math.min(dpr, igpu ? 1 : 1.5) : q === 'medium' ? Math.min(dpr, igpu ? 1 : 1.25) : q === 'low613' ? (this.prFor('low') + this.prFor('balanced')) / 2 : Math.min(dpr, 0.85);
  }
  setIntegrated(on) { this.integrated = !!on; this.resize(); }
  // PERF-200: bloom's 11 render targets (1 bright + 5 × 2 blur levels) are given GPU memory on their first draw; the first
  // time bloom is on in a session (High picked by hand after Auto's Medium: ORDER-86's "+11 render targets" frames of
  // 0.7–1.7 s on the UHD 630, in view) that is the first frame drawn after the change. Done here instead, under the
  // preset change's hold (Game.warmGraphics). Nothing is drawn; a pending change of the canvas size leaves them to it
  warmTargets() {
    const b = this.bloom, C = this.composer, W = this._want, GL = this.renderer;
    if (!b?.enabled || !C || !GL.initRenderTarget) return 0;
    if (W && (Math.floor(W.w * W.pr) !== C.renderTarget1.width || Math.floor(W.h * W.pr) !== C.renderTarget1.height)) return 0;
    let n = 0;
    for (const t of [b.renderTargetBright, ...b.renderTargetsHorizontal, ...b.renderTargetsVertical]) if (t) { GL.initRenderTarget(t); n++; }
    return n;
  }
  // the lowest automatic-resolution factor per preset (Low never below a 0.7 pixel ratio: text and faces blur)
  // (AUTO-QUALITY: with knobs, the governor's factor; never under a 0.6 pixel ratio)
  // (LOW-613: the new Low's floor half way, in pixel ratio, between the old Low's 0.7 and Balanced's own floor on this
  //  screen — 0.775 on a dPR-1 screen, 0.84 of its 0.925)
  minDyn() { return this.knobs ? Math.min(this.knobs.scale, Math.max(0.3, 0.6 / this.basePixelRatio())) : this.quality === 'low' ? Math.min(1, 0.7 / this.basePixelRatio()) : this.quality === 'low613' ? Math.min(1, (Math.min(this.prFor('low'), 0.7) + this.prFor('balanced') * this.floorFor('balanced')) / 2 / this.basePixelRatio()) : SHARP613 && this.quality === 'balanced' ? 1 : this.floorFor(this.quality); }
  // (the floors before SHARP-613; the new Low's half way is taken from Balanced's own floor before it, 85 %, so the new Low
  //  keeps its room to drop: it is the fast option)
  floorFor(q) { return this.battery && this.batteryCuts ? BATTERY_MIN_SCALE : SHARP321 && (q === 'high' || q === 'balanced') ? SHARP321_MIN : 0.6; }
  // the factor the scene is drawn at now, and the pixel ratio that makes
  effScale() { return this.retro ? 1 : this.knobs ? (this.autoRes ? this.knobs.scale : 1) : this.autoRes ? this.dyn : 1; }
  pixelRatio() { return +(this.renderer.getPixelRatio() * this.effScale()).toFixed(3); }

  // Works out the canvas size, pixel ratio and MSAA wanted. They are applied just before the next frame is drawn
  // (applyResize, from render), never between a drawn frame and its display, so the screen is never shown cleared.
  resize() {
    const w = innerWidth, h = innerHeight, pr = +this.basePixelRatio().toFixed(3);
    // MSAA: 4× on high (2× once the pixel ratio is high enough to smooth edges by itself), 2× on medium, none on
    // low (FXAA instead) / retro (the retro look wants hard pixels)
    // (Medium on a high-density screen: none, the pixel ratio smooths the edges and the GPU is spared the resolve)
    // (AUTO-FIT: High on an integrated GPU on a high-density screen: 2×, its pixel ratio smooths the rest)
    const hiMs = pr >= 1.5 || (this.integrated && devicePixelRatio > 1 && pr > 1.05) ? 2 : 4;
    // (QUALITY-294: Balanced 2× at any pixel ratio: Medium's at 1.0, High's at 1.5 and up)
    // (LOW-613: the new Low none either: its edges smoothed in the output pass, as the old Low's)
    const ms0 = this.retro || (!this.knobs && (this.quality === 'low' || this.quality === 'low613')) || this.aa === 'fxaa' || this.igpuEdges || (this.battery && this.batteryCuts) ? 0 : this.knobs ? Math.min(this.knobs.msaa, hiMs) : this.quality === 'medium' ? (pr > 1.05 ? 0 : 2) : this.quality === 'balanced' ? 2 : hiMs;
    // (MSAA A/B, task #5: `?msaa=0|2|4` sets the sample count at every preset, for a measurement; no switch: as it was)
    const ms = MSAA_Q != null && !this.retro ? MSAA_Q : ms0;
    // nothing to rebuild when the canvas, pixel ratio and sample count are what they were
    const key = `${w}x${h}@${pr}/${ms}/${this.retro}/${this.quality}/${this.aa}/${this.igpuEdges}/${this.battery}/${!!this.composer}`;
    if (key !== this._size) { this._size = key; this._want = { w, h, pr, ms }; }
    if (this.knobs) this.dyn = this.knobs.scale; else if (this.dyn < this.minDyn()) this.dyn = this.minDyn();
    this._pend = null;   // (CRAWL-322: a step held for the camera was decided for the picture before this change)
    this.applyScale();
  }
  applyResize() {
    const W = this._want;
    if (!W) return;
    this._want = null;
    const { w, h, pr, ms } = W;
    this.renderer.setPixelRatio(pr);
    this.renderer.setSize(w, h);
    if (this.composer) {
      for (const t of [this.composer.renderTarget1, this.composer.renderTarget2]) if (t.samples !== ms) { t.samples = ms; t.dispose(); }
      this.composer.setPixelRatio(pr);
      this.composer.setSize(w, h);
      this.retroPass.uniforms.resolution.value.set(w * pr, h * pr);
    }
    if (this.camera) {
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    }
    this.applyScale();
  }
  // the automatic resolution: which part of the target the scene pass draws, and what the output pass reads
  applyScale() {
    if (!this.composer) return;
    const W = this._want, pr = W ? W.pr : this.renderer.getPixelRatio();
    const tw = W ? Math.floor(W.w * pr) : this.composer.renderTarget1.width, th = W ? Math.floor(W.h * pr) : this.composer.renderTarget1.height;
    const s = this.effScale();
    this.scenePass.scale = s;
    const sw = Math.max(1, Math.round(tw * s)), sh = Math.max(1, Math.round(th * s));
    this.output.uniforms.uvScale.value.set(sw / tw, sh / th);
    this.output.uniforms.uvMax.value.set((sw - 0.5) / tw, (sh - 0.5) / th);
    this.fxaa?.uniforms.texel.value.set(1 / tw, 1 / th);
    // GFX-LOOK (OUTPUT_EDGES): edge smoothing wherever there is no MSAA (battery profile, Low, Edges: Fast); sharpening
    // when the scene is drawn below full resolution, the more the lower (90 %: 0.35)
    const U = this.output.uniforms, ms = W ? W.ms : this.composer.renderTarget1.samples, on = !this.retro && !this.noOutputEdges;
    U.texel.value.set(1 / tw, 1 / th);
    U.exact.value = s >= 0.999 ? 1 : 0;   // (the scene fills the target 1:1: the output reads its pixels by index)
    U.edgeAA.value = on && ms === 0 && !this.fxaa?.enabled && this.edgeAA !== false ? EDGE_REL : 0;
    // (SHARP-613: Balanced sharpened at full scene resolution too, by how much the browser stretches the canvas)
    const bal613 = SHARP613 && !this.knobs && this.quality === 'balanced';
    U.sharpen.value = on && this.sharpenOn !== false ? (s < 0.999 ? sharpenFor(s) : bal613 ? sharp613For(pr, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) : 0) : 0;
  }

  // (PERF-2, engine/drawcull.js: `pre` runs first (actors of other areas left out), then the world matrices of the
  // shown objects only, `mid` (RENDER-INV: the draw batches), the passes, and `post` (what `pre` hid is shown again))
  render() {
    this.applyResize();
    this.pre?.();
    const S = this.scene, auto = S.matrixWorldAutoUpdate;
    MW.ok = false;   // (PERF-CPU: set again by the shown-world update when it runs)
    try {
      if (auto && this.shownOnly !== false) { updateShownWorld(S, this._mw ??= { hidden: [], prev: [], frame: 0 }); S.matrixWorldAutoUpdate = false; }
      else if (this.mid) S.updateMatrixWorld();
      this.mid?.();   // (RENDER-INV: the draw batches check their pieces with this frame's matrices: engine/drawbatch.js)
      if (DL.contact && !this.retro) dlBake(this.renderer, S, DL.area);   // (DEPTH-LOOK ?depth=contact: the height map round Twinsen)
      this.motionStep();   // (FPS30: the motion smoothing's uniforms for this frame, or off)
      this.timer?.begin();   // (RENDER-INV: the GPU's time for the frame, while the benchmark runs: perf.js GpuTimer)
      this.composer.render();
    } finally { this.timer?.end(); S.matrixWorldAutoUpdate = auto; this.post?.(); }
  }

  // FPS30 motion smoothing (Settings → Display → Motion Smoothing): `motion.want` (the game sets it: at a 30 limit, or
  // always / never as chosen), `motion.masks` (up to 3 ellipses { x, y, rx, ry } in the screen's 0–1, set before each
  // render: what stays sharp), `motion.hold` (true: none this frame — the aim's dots are shown). Off — or the camera turned
  // less than MOTION.minPx pixels of blur, or more than MOTION.cut (a cut, not a turn) — the shader does nothing.
  // `motion.last`: this frame's state, for the F9 overlay and the tests ({ on, px, why }).
  motionStep() {
    const U = this.output.uniforms, M = (this.motion ??= { want: false, masks: [], hold: false, prevR: null, prevP: new THREE.Matrix4(), last: { on: false, px: 0, why: 'off' } });
    if (!U.mblur) return;
    const cam = this.camera;
    cam.updateMatrixWorld();
    const R = _mR.extractRotation(_mT.copy(cam.matrixWorld).invert());
    let on = !!M.want && !this.retro && !this.noOutputEdges && !M.hold && !!M.prevR, px = 0, why = !M.want ? 'off' : M.hold ? 'aiming' : this.retro || this.noOutputEdges ? 'unavailable' : 'first frame';
    if (on) {
      // the turn between the frames: Rprev · Rcurᵀ (its angle: a cut beyond MOTION.cut)
      _mD.copy(M.prevR).multiply(_mT.copy(R).transpose());
      const e = _mD.elements, ang = Math.acos(Math.max(-1, Math.min(1, (e[0] + e[5] + e[10] - 1) / 2)));
      U.reproj.value.copy(M.prevP).multiply(_mD).multiply(cam.projectionMatrixInverse);
      // the longest blur over five screen points, in pixels of the drawn picture
      const W = this.composer.renderTarget1.width * this.effScale(), H = this.composer.renderTarget1.height * this.effScale();
      for (const [x, y] of MOTION_PTS) { _v4.set(x, y, 1, 1).applyMatrix4(U.reproj.value); if (_v4.w <= 0) { px = 1e9; break; } const dx = (x - _v4.x / _v4.w) * 0.5 * W, dy = (y - _v4.y / _v4.w) * 0.5 * H; px = Math.max(px, Math.hypot(dx, dy) * MOTION.shutter); }
      px = Math.min(px, MOTION.maxLen * Math.max(W, H));
      if (ang > MOTION.cut) { on = false; why = 'cut'; } else if (px < MOTION.minPx) { on = false; why = 'still'; } else why = 'turning';
    }
    U.mblur.value = on ? MOTION.shutter : 0;
    if (on) for (let i = 0; i < 3; i++) { const m = M.masks[i]; U.masks.value[i].set(m?.x ?? 0, m?.y ?? 0, m ? m.rx : 0, m ? m.ry : 0); }
    M.last = { on, px: +px.toFixed(1), why };
    (M.prevR ??= new THREE.Matrix4()).copy(R); M.prevP.copy(cam.projectionMatrix);
  }

  // Compiles every material in the scene for the way it is really drawn: into the composer's target (no tone
  // mapping or sRGB in the material: the output pass does those), with the current lights, fog and shadow
  // settings. Compiled for the canvas instead (as before), every program was built a second time on the first
  // frame that used it. Resolves when the driver has finished them (KHR_parallel_shader_compile: off the main
  // thread where the driver allows).
  precompile(scene = this.scene, camera = this.camera) {
    const R = this.renderer, prev = R.getRenderTarget();
    this.applyResize();
    if (scene === this.scene) this.warmSync?.();   // (PERF-167 A: the stand-ins of materials drawn only later: warmup.js syncWarm)
    R.setRenderTarget(this.composer.renderTarget1);
    // (WEATHER-1: what is hidden until the weather shows it — the rain lines, the motes: warmExtra — is compiled with
    //  the rest, not on the first rainy frame. three walks only what is visible; its programs are made in the call)
    const ex = scene === this.scene ? this.warmExtra?.() : null, vis = this._warmVis ??= [];
    if (ex) for (let i = 0; i < ex.length; i++) { vis[i] = ex[i].visible; ex[i].visible = true; }
    let p;
    try { p = R.compileAsync(scene, camera); } finally { R.setRenderTarget(prev); if (ex) for (let i = 0; i < ex.length; i++) ex[i].visible = vis[i]; }
    return p;
  }
  // ARRIVAL-STEPS: precompile() in parts, a generator: each next() is one call of three's compile on a run of the scene's
  // objects, and the generator's value at the end is every material compiled (whenReady waits for them, as compileAsync
  // does). The objects in three's own walk order; the scene's lights walked once (three's compile walks the whole shown
  // scene for them on every call) and given to every call in the same order: the same light state, fog, shadows and
  // target as precompile() has them, so the same programs, made over several black frames instead of in one.
  // A run is up to partObjects (400) objects, but an object whose material three has never compiled is a run of its
  // own, and after a call that made a program the runs are one object until one makes none again: a new program can
  // take long to make (the user's Intel UHD 620: one warm-up step of 1 013 ms; the GTX 1050: up to 110 ms), so a step —
  // which ends after the call that crosses its time — holds at most one new program's compile wherever that is slow.
  // (`split` is kept for the callers; every object is walked once, as in precompile())
  // PERF-167 A (Auto's next rung prepared in idle play, autoapply.js prepare): `opts` — lights(list): the light list the
  // programs are made for instead of the scene's (the light pool at another size); state(): sets the renderer's
  // program-deciding state (the shadow map's filter / on) around each compile call and returns its undo, so nothing
  // drawn between the calls sees it; most: the largest run (a few objects: each step makes at most a few programs)
  *precompileParts(split = [], scene = this.scene, camera = this.camera, opts = null) {
    const R = this.renderer, mats = new Set(), Pr = R.properties;
    this.applyResize();
    if (scene === this.scene) this.warmSync?.();
    let lights = []; scene.traverseVisible((o) => { if (o.isLight) lights.push(o); });
    if (opts?.lights) lights = opts.lights(lights);
    const target = Object.create(scene); target.traverseVisible = (cb) => { for (const l of lights) cb(l); };
    const list = [];
    scene.traverse((o) => { if ((o.isMesh || o.isPoints || o.isLine || o.isSprite) && o.material) list.push(o); });
    yield 'parts';
    const most = opts?.most || this.partObjects || 400, fresh = (o) => { const m = o.material; if (Array.isArray(m)) { for (const x of m) if (!Pr.get(x).programs) return true; return false; } return !Pr.get(m).programs; };
    const ex = scene === this.scene ? this.warmExtra?.() : null, vis = this._warmVis ??= [];
    let i = 0, run = most;
    while (i < list.length) {
      const part = [];
      while (i < list.length && part.length < run) { const o = list[i], f = fresh(o); if (f && part.length) break; part.push(o); i++; if (f) break; }
      const prev = R.getRenderTarget(), p0 = R.info.programs?.length ?? 0;
      R.setRenderTarget(this.composer.renderTarget1);
      if (ex) for (let k = 0; k < ex.length; k++) { vis[k] = ex[k].visible; ex[k].visible = true; }
      const undo = opts?.state?.();
      try { for (const m of R.compile({ traverse: (cb) => { for (const o of part) cb(o); }, traverseVisible() {} }, camera, target)) mats.add(m); }
      catch (e) { console.warn('precompile part', e); }
      finally { undo?.(); R.setRenderTarget(prev); if (ex) for (let k = 0; k < ex.length; k++) ex[k].visible = vis[k]; }
      const made = (R.info.programs?.length ?? 0) - p0;
      run = made > 0 ? 1 : Math.min(most, run * 4);
      yield made > 0 ? 'program' : 'compile';
    }
    return mats;
  }
  // (resolves when every program of `mats` is ready: three's compileAsync's own wait. LOADLIMIT-2312, row 462: or when none
  //  has come for DEAD_MS — a context that is gone never says ready —; what is missing is then made by the frame that draws it)
  whenReady(mats) {
    const R = this.renderer, P = R.properties, par = !!R.extensions?.has?.('KHR_parallel_shader_compile');
    let left = mats.size, still = 0, at = performance.now();
    return new Promise((res) => {
      const quiet = () => { const t = performance.now(), d = Math.min(t - at, 1000); at = t; still = mats.size < left ? 0 : still + d; left = mats.size; return LOADLIMIT && still >= DEAD_MS; };
      const check = () => { for (const m of mats) { const p = P.get(m).currentProgram; if (!p || p.isReady()) mats.delete(m); } if (!mats.size || quiet()) res(); else setTimeout(check, 10); };
      if (par) check(); else setTimeout(check, 10);
    });
  }

  // Automatic resolution, fed the displayed frame time (ms). Every 90 frames: a 90th percentile over 1.2× the frame
  // budget (20 ms at 60 fps: the budget missed) lowers the internal resolution a step; one under 1.05× (17.5 ms:
  // holding it) three times in a row raises it a step. The budget is 60 fps's, or the frame-rate limit's (FRAME-1:
  // at a 30 fps limit every frame is ~33 ms by design, which must not read as missing 60). A step up that fails at once is not tried again for 30 s, then 60, 120… so it settles
  // at the highest level that holds instead of see-sawing. No allocation and no canvas resize: see applyScale.
  adapt(ms, now = performance.now()) {
    if (!this.autoRes || this.retro || this.knobs) return;   // (AUTO-QUALITY: the governor sets the factor)
    // CRAWL-322 (`hold`): a step decided while the camera moves waits for it to settle (the frames meanwhile are not
    // counted: they measure the level still shown; the next window starts after the step)
    if (CRAWL322.hold) {
      const moving = this.camMoving(now);
      if (this._pend) { if (moving && now - this._pend.at < HOLD.max) return; this._take(this._pend.dyn, this._pend.up, now); return; }
    }
    const b = this._fb; b.push(ms);
    if (b.length < 90) return;
    const p90 = b.slice().sort((x, y) => x - y)[Math.floor(b.length * 0.9)]; b.length = 0;
    const lo = this.minDyn(), B = this.budgetMs || 1000 / 60;
    this._good = p90 < B * 1.05 ? (this._good || 0) + 1 : 0;
    if (p90 > B * 1.2 && this.dyn > lo + 1e-3) {
      // a level just reached by stepping up that could not be held: back off before trying it again
      if (this._upAt && now - this._upAt < 6000) { this._back = Math.min(6, (this._back || 0) + 1); this._blockUntil = now + 15000 * 2 ** this._back; this._blockAbove = Math.max(lo, +(this.dyn - 0.1).toFixed(2)); }
      this._upAt = 0; this._good = 0;
      this._step(Math.max(lo, +(this.dyn - 0.1).toFixed(2)), false, now);
      return;
    }
    if (this._good >= 3 && this.dyn < 1 && !(this._blockUntil > now && this.dyn >= this._blockAbove - 1e-3)) {
      this._good = 0;
      this._step(Math.min(1, +(this.dyn + 0.1).toFixed(2)), true, now);
    }
  }
  // a decided step: taken now, or (CRAWL-322 `hold`) once the camera settles
  _step(dyn, up, now) {
    if (CRAWL322.hold && this.camMoving(now)) { this._pend = { dyn, up, at: now }; return; }
    this._take(dyn, up, now);
  }
  _take(dyn, up, now) {
    this._pend = null; this.dyn = Math.min(1, Math.max(this.minDyn(), dyn)); this._fb.length = 0;   // (within the preset's range as it is now)
    if (up) this._upAt = now;
    this.applyScale();
  }
  // CRAWL-322: is the camera turning or moving (or did it within HOLD.settle ms)? From its world matrix as drawn, once
  // per adapt() (a frame); `now` in ms
  camMoving(now) {
    const c = this.camera; if (!c) return false;
    const e = c.matrixWorld.elements, M = (this._cm ??= { t: -1, f: [0, 0, -1], p: [0, 0, 0], at: -1e9 });
    const f = [-e[8], -e[9], -e[10]], p = [e[12], e[13], e[14]], dt = (now - M.t) / 1000;
    if (M.t >= 0 && dt > 0 && dt < 0.5) {
      const d = Math.min(1, Math.max(-1, f[0] * M.f[0] + f[1] * M.f[1] + f[2] * M.f[2])), w = Math.acos(d) / dt, v = Math.hypot(p[0] - M.p[0], p[1] - M.p[1], p[2] - M.p[2]) / dt;
      if (w > HOLD.turn || v > HOLD.move) M.at = now;
    }
    if (M.t !== now) { M.t = now; M.f = f; M.p = p; }
    return now - M.at < HOLD.settle;
  }
  setAutoRes(on) { this.autoRes = on; this.dyn = this.knobs ? this.knobs.scale : 1; this._fb.length = 0; this._good = 0; this._back = 0; this._blockUntil = 0; this._pend = null; this.applyScale(); }
  // a fixed factor (the benchmark's "res x0.6"; tests)
  setDyn(s) { this.dyn = s; this._pend = null; if (this.knobs) this.knobs.scale = s; this.applyScale(); }
}
