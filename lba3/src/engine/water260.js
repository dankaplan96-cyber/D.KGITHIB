// WATER-260 (the user, 1.12: clear shallow water where the seabed shows, stones and small fish, soft rings when it rains,
// the sun's glitter at sunset, the shore line, piers standing in the water). Our own look pass on Citadel's sea, behind
// `?water260=old` (on by default since v190: with the switch nothing here is built, injected or run — the picture, the
// programs and the draws are exactly as before).
//
// What it does, on High and Medium (Low, the 1997 look and `?light=old`'s missing sky uniforms aside, see below):
//   - THE SEA (environment.js's mesh and its uniforms, the same objects: lightsky.js, the opening and the 1997 switch
//     keep reaching them): a second ShaderMaterial on the same mesh, premultiplied, so the water lays its colour OVER the
//     seabed and lets light through it. Its opacity follows the view's path through the water (the depth from the
//     terrain's height texture, over the view's steepness): near the shore the sand and stones show through a turquoise
//     tint, fading to today's deep blue and fully opaque by 3.6 m (terrain tiles below -4 m are not drawn). On the
//     seabed, seen through it: caustic light (one small generated texture read twice, drifting: no refraction, no render
//     target), pebbles and weed patches (High), all at the point where the view meets the seabed, so they stay put as the
//     camera moves. The shore: a thin bright line where the water meets the land and a lapping band. Rain: rings (two
//     layers of cells, a uniform branch, 0 when dry). The low sun's glitter path (Twinsun's second sun at sunrise and
//     sunset; the moon's at night): sparkle cells round the reflection. Night: the dark zenith and the stars reflected.
//   - FISH: a few small schools near the harbour's pier and the shores (one draw each, shown within 46 m, at most a
//     handful drawn), animated in their vertex shader (nothing per fish on the CPU), drawn after the sea with the water's
//     tint so they read as under the surface; they shy away from Twinsen. No collider, no gameplay.
//   - THE WET LINE (WATER-265: on by default; `&w260line=0` leaves it out): the harbour's sea walls and the rocks standing in the water darker
//     and glossier for a hand's breadth over the sea's level and under it (a define on those materials only: a block in
//     the shared chunk, compiled only where the define is).
// Every sky value it uses is read from the sky's own state each frame (lightsky.js LSKY.F: the second sun's direction,
// colour and strength, the moon's, the stars'; the environment's zenith, fog, sun and sky fill), so whatever the sky's
// states become, the water follows them.
// Cost (measured at three fixed spots, tests/water260.mjs, High, hand-picked preset both sides): +1 program (the fish;
// the sea's program is replaced, not added — today's is made too only after a switch between Low and High in one
// session), +3 draws near the shores (the fish), +1 texture (128 × 128 R8), +180 triangles. Low and the 1997 look:
// exactly today's counts. No allocation a frame; the frame's update ~0.01 ms (SwiftShader's CPU). The wet line
// (`&w260line=1` on top) adds 3 programs. No collider, no gameplay, no save.
//
// WATER-265 (the user, 1.12, on v190–v193 on his GPU: the deep water did not match the shallows; the shore line followed
// the terrain's facets; the harbour showed no bottom; the water everywhere, each planet its own colour; keep the wet
// line): one water, shallow to deep — the same drifting ripples (the caustics' texture's two other channels) and the same
// caustic web over the deep water as on the shallows' seabed, a smooth deepening (no band), the old painted streaks only
// in a storm; the shore from a half-float texture of the ground and the distance to the shore line, softened round the
// terrain's corners (a soft line and a lapping band by that distance, the water thinning to nothing at the line); the
// floor under the L pier raised (world.js, under the water only); the same water on Desert Island, Principal Island and
// Knartas's harbour basin (W260.addSea; Zeelich's lilac); the wet line on by default (`&w260line=0` off).
// Cost (WATER-265, tests/water260.mjs, High, against `?water260=old`): Citadel +4 programs (the fish, the wet line's 3),
// +3 draws (the fish), +1 texture measured at the three spots (499 → 500; the caustics 128² RGBA and the shore 281² RG half-float, the old R8 caustics gone); Desert Island and Knartas: +0
// programs (Citadel's water program), +0 draws, +1 texture each (their shore), Desert's sea 21.6k triangles (Citadel's
// grid) for its 2. Texture reads a water pixel: 3 (the shore, two ripple reads) + 2 where the seabed shows (its
// caustics); the painted texture's 2 only in a storm. Low, the 1997 look and ?water260=old: exactly as before.
//
// VISUAL-286 (`?visual286=old`: Citadel's schools only): the other seas' fish — Desert Island's, Principal Island's and
// Knartas' harbour basin's schools, placed the first time he is there (placeSeaFish), Citadel's fish shape and material
// (no new program), one draw each, at most 3 drawn within 46 m, tinted by that sea's shallows. Each school's geometry
// carries a box where it swims (drawcull.js hideFar culls the fish's scene-level group by its meshes' boxes).
import * as THREE from 'three';
import { LSKY, SKYU } from './lightsky.js';
import { LS } from './lightspec.js';
import { V286 } from './visual286.js';   // (VISUAL-286: fish schools in the other seas too; `?visual286=old`: Citadel's only)
import { fullExtras } from './quality294.js';   // (QUALITY-294: Balanced keeps High's seabed detail and every fish)
import { waterBranch613 } from './branch613.js';   // (SHADER-BRANCH: the storm's and the seabed's reads out of the flattened branches; `?shbranch=old`)
import { runKey } from './low613.js';   // (LOW-613: the new Low — 'low613' — has the new sea, Medium's seabed and fish; the old Low today's)

const Q = typeof location !== 'undefined' ? location.search : '';
export const W260 = { on: !/[?&]water260=old\b/.test(Q), q: 'high', retro: false, active: false, fish: [], fishR: [], wetMats: [], stats: {} };
// (the wet line: 3 programs (the cliff rocks' and two sea-wall variants). WATER-265: on by default (the user, 1.12:
//  "keep it"); `&w260line=0` leaves it out)
W260.wetLine = W260.on && !/[?&]w260line=0\b/.test(Q);
if (typeof window !== 'undefined' && W260.on) window.__w260 = W260;
const RIPPLE = 0.32;   // (WATER-265: the ripples' tilt)
const LUM = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ------------------------------------------------------------------------------------------------ the sea's shader
const WATER_FS = waterBranch613(/* glsl */`
uniform float uTime, uStorm, uFlash, uSize, uSegs, uShade, uRefl; uniform vec2 uOrigin; uniform vec3 uSunDir, uDeep, uShallow, uSky; uniform sampler2D uHeight, uSea, uCaus;
uniform vec4 uW1;     // [seabed detail (High 1, Medium 0), rain, night, caustics]
uniform vec4 uW2;     // [light level, ripples, -, -]
uniform vec4 uEdge;   // [a basin's open side: 0 none, 1 along x, 2 along z; where the water ends; where it is whole]
uniform vec4 uGlit;   // [towards the low sun or the moon (world), strength]
uniform vec3 uGlitC, uZen, uSunC;
varying vec3 vWorld; varying vec3 vNormal;
#include <fog_pars_fragment>
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
// rain: rings spreading from drops, two layers of cells; xy the normal's tilt, z the rings' brightness
vec3 rings(vec2 p, float t, float amt){
  vec3 acc = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    vec2 q = p * 1.7 + float(k) * vec2(0.37, 0.71);
    vec2 c = floor(q), f = fract(q);
    float r1 = h(c + float(k) * 13.1);
    if (r1 > amt) continue;
    vec2 o = vec2(h(c + 3.7), h(c + 9.2)) * 0.5 + 0.25;
    float ph = fract(t * (0.75 + 0.3 * r1) + r1 * 7.0);
    vec2 d = f - o; float L = length(d);
    float ring = (1.0 - ph) * (1.0 - smoothstep(0.0, 0.045, abs(L - ph * 0.42)));
    acc += vec3(d / max(L, 1e-3) * ring * 0.5, ring);
  }
  return acc;
}
void main(){
  vec2 uv = (vWorld.xz - uOrigin) / uSize;
  vec2 tuv = (uv * uSegs + 0.5) / (uSegs + 1.0);
  // (WATER-265: the ground's height in metres and the distance to the shore line, both read smooth from one half-float
  //  texture: the 8-bit heights' 12 cm steps made the stepped foam line; off the map, open sea)
  vec2 gs = texture2D(uHeight, tuv).rg;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) gs = vec2(-10.0, 16.0);
  float ground = gs.x, sd = gs.y;
  float depth = max(vWorld.y - ground, 0.0);
  vec3 V = normalize(cameraPosition - vWorld);
  // WATER-265: one ripple family over all the water, shallow or deep: two drifting reads of the ripples' normal (the
  // caustics' texture's other channels); the same reads' web gives the deep water its own drifting light
  vec2 rp = vWorld.xz * 0.085;
  vec4 r1 = texture2D(uCaus, rp + vec2(uTime * 0.016, uTime * 0.010));
  vec4 r2 = texture2D(uCaus, rp * 1.71 + vec2(-uTime * 0.012, uTime * 0.019) + 0.41);
  vec2 rip = ((r1.gb - 0.5) + (r2.gb - 0.5) * 0.75) * uW2.y;
  vec3 nrm = normalize(normalize(vNormal) + vec3(rip.x, 0.0, rip.y));
  vec3 rr = vec3(0.0);
  if (uW1.y > 0.01) { rr = rings(vWorld.xz, uTime, uW1.y); nrm = normalize(nrm + vec3(rr.x, 0.0, rr.y)); }
  float fres = pow(1.0 - max(dot(nrm, V), 0.0), 4.0);
  // the colour deepens smoothly with the depth (no band: no step anywhere in it)
  vec3 tint = mix(uShallow, uDeep, 1.0 - exp(-depth * 0.34));
  vec3 col = tint;
  // (the old painted streaks: only a storm's sea keeps them; a clear sea reads no painted texture at all)
  if (uStorm > 0.001) {
    vec2 suv = vWorld.xz * 0.05;
    vec3 s1 = texture2D(uSea, suv + vec2(uTime * 0.012, uTime * 0.007)).rgb;
    vec3 s2 = texture2D(uSea, suv * 1.6 + vec2(-uTime * 0.009, uTime * 0.013)).rgb;
    col = mix(tint, tint * (s1 + s2) * 1.1, uStorm);
  }
  // the deep water's light: the shallows' caustic web, drifting in the water where the seabed no longer shows
  float web = smoothstep(0.2, 0.8, r1.r * r2.r) * 0.75 + 0.25 * r1.r;
  col += uSunC * web * uW1.w * 0.32 * smoothstep(0.6, 3.2, depth);
  // the sky in the water: the horizon's colour; at night the dark zenith and the stars
  vec3 R = reflect(-V, nrm);
  vec3 skyR = uSky;
  if (uW1.z > 0.01) {
    skyR = mix(uSky, uZen, uW1.z * smoothstep(0.05, 0.6, R.y));
    vec3 sp = R * 300.0, sc = floor(sp), sf = fract(sp) - 0.5;
    float sr = h3(sc);
    if (sr > 0.992) skyR += vec3(0.9, 0.95, 1.0) * smoothstep(0.3, 0.0, length(sf)) * (0.5 + 0.5 * sin(uTime * (1.0 + 2.0 * sr) + sr * 40.0)) * uW1.z * smoothstep(0.03, 0.3, R.y) * 1.4;
  }
  col = mix(col, skyR, clamp(fres * 0.55 + 0.12 * uW1.z, 0.0, uRefl));
  // how much water the view crosses: the seabed shows through the shallows, fading smoothly; opaque by 3.9 m
  float path = depth / max(V.y, 0.25);
  float alpha = mix(0.12, 1.0, 1.0 - exp(-path * 0.42));
  alpha = max(alpha, smoothstep(1.6, 3.9, depth));
  alpha = mix(alpha, max(alpha, mix(0.6, 0.97, smoothstep(0.0, 2.0, depth))), uStorm);   // (a storm's sea as murky as before)
  alpha = max(alpha, clamp(fres * 1.1, 0.0, 0.9));
  // the seabed under the water, where the view meets it (a little wobble for the surface's bending)
  vec2 bed = vWorld.xz - V.xz * (depth / max(V.y, 0.2)) + nrm.xz * min(depth, 1.5) * 0.35;
  vec3 bedCol = vec3(0.0); float bedA = 0.0; vec3 add = vec3(0.0);
  float under = 1.0 - alpha;
  if (under > 0.01) {
    if (uW1.x > 0.5 && depth > 0.08 && depth < 2.6) {
      // weed in patches and loose pebbles on the sand (darker, never bright: nothing to take for a thing to pick up)
      float wd = smoothstep(0.6, 0.72, n(bed * 0.55 + 11.3) * 0.7 + n(bed * 2.1) * 0.3) * smoothstep(0.35, 0.8, depth);
      bedCol += vec3(0.05, 0.16, 0.12) * wd * 0.55; bedA += wd * 0.55;
      vec2 pq = bed * 2.4, pc = floor(pq), pf = fract(pq) - 0.5;
      float pr = h(pc + 5.1);
      if (pr > 0.66) {
        vec2 po = (vec2(h(pc + 1.7), h(pc + 8.3)) - 0.5) * 0.45;
        float rad = 0.1 + 0.14 * h(pc + 2.9);
        float pb = 1.0 - smoothstep(rad * 0.65, rad, length((pf - po) * vec2(1.0, 1.0 + 0.6 * h(pc))));
        float pg = 0.2 + 0.25 * h(pc + 4.4);
        bedCol += vec3(pg, pg * 0.97, pg * 0.92) * pb * 0.6 * (1.0 - bedA); bedA += pb * 0.6 * (1.0 - bedA);
      }
    }
    // caustic light on the seabed: two drifting webs, bright where they cross (fading out as the deep water's own comes in)
    if (uW1.w > 0.0 && depth > 0.03) {
      vec2 cp = bed * 0.32;
      float c1 = texture2D(uCaus, cp + vec2(uTime * 0.031, uTime * 0.017)).r;
      float c2 = texture2D(uCaus, cp * 1.37 + vec2(-uTime * 0.022, uTime * 0.027) + 0.37).r;
      float c = smoothstep(0.25, 0.95, c1 * c2) * 0.8 + 0.2 * c1;
      add += uSunC * c * uW1.w * smoothstep(0.03, 0.3, depth) * (1.0 - smoothstep(1.4, 3.6, depth)) * (1.0 - bedA * 0.6);
    }
  }
  // the shore (WATER-265: by the distance to the smooth shore line, not by the depth over the terrain's facets): the
  // water thins to nothing at the line itself, a soft bright line just off it, a band lapping in and out further out
  float fN = n(vWorld.xz * 0.8 + uTime * 0.35);
  float thin = max(smoothstep(0.0, 0.35, sd), smoothstep(0.3, 0.9, depth));   // (only a gentle shore thins: none at a wall's deep foot)
  float line = (1.0 - smoothstep(0.0, 0.2 + 0.12 * fN, abs(sd - 0.22))) * 0.8;
  float lapD = 0.8 + 0.4 * sin(uTime * 0.8 + fN * 2.4);
  float lap = (1.0 - smoothstep(0.0, 0.18, abs(sd - lapD))) * smoothstep(0.35, 0.75, fN + 0.2) * 0.45 * smoothstep(0.1, 0.45, depth);   // (none over a puddle's film)
  float foam = clamp(line + lap + 0.5 * smoothstep(1.1, 0.0, depth) * smoothstep(0.55, 0.85, fN + 0.35 * sin(uTime * 1.5 - depth * 6.0)) * uStorm, 0.0, 1.0) * smoothstep(-0.02, 0.08, sd);
  vec3 foamC = vec3(0.95) * uW2.x;
  col = mix(col, foamC, foam);
  alpha = max(alpha * thin, foam * 0.9);
  bedA *= thin; bedCol *= thin; add *= thin; under = 1.0 - alpha;
  // the high sun's glint, broken by the ripples into sparkle; the rain's rings catching the sky
  vec3 L = normalize(uSunDir);
  float spec = pow(max(dot(reflect(-L, nrm), V), 0.0), 120.0) * (1.0 - uStorm) * (1.0 - 0.7 * uW1.y) * 2.5;
  col += vec3(1.0, 0.95, 0.8) * spec * uW2.x + skyR * rr.z * 0.35;
  alpha = max(alpha, min(1.0, spec * 0.5 + rr.z * 0.25) * thin);
  col += uFlash * 0.4;
  // the low sun's (or the moon's) glitter path: sparkle cells round its reflection, over the haze
  vec3 glit = vec3(0.0);
  if (uGlit.w > 0.002) {
    vec3 Lg = normalize(uGlit.xyz);
    // (a small round spark in some cells, each lit for a moment and then another: wave facets catching the sun)
    vec2 gq = vWorld.xz * 3.4, gc = floor(gq), gf = fract(gq);
    float gt = floor(uTime * 3.0 + h(gc) * 7.0);
    float gr = h(gc + gt * 0.137);
    vec2 go = vec2(h(gc + gt * 0.71 + 2.3), h(gc + gt * 0.53 + 5.9)) * 0.6 + 0.2;
    float dotS = 1.0 - smoothstep(0.08, 0.2, length(gf - go));
    vec3 gn = normalize(nrm + vec3(h(gc + gt + 1.3) - 0.5, 0.0, h(gc + gt + 7.1) - 0.5) * 0.4);
    float gpath = max(dot(reflect(-Lg, nrm), V), 0.0);
    float broad = pow(gpath, 16.0);
    // (the sparks only along the path: none scattered over the near water)
    float g = pow(max(dot(reflect(-Lg, gn), V), 0.0), 90.0) * step(0.55, gr) * dotS * smoothstep(0.55, 0.9, gpath);
    glit = mix(uGlitC, vec3(1.0, 0.95, 0.85), 0.35) * (g * 4.0 + broad * 0.45) * uGlit.w * thin;
  }
  // fog: the water's own colour into the haze; the seabed's layer and its light fade with it (the seabed fogs itself)
  float wf = 0.0;
  #ifdef USE_FOG
    #ifdef FOG_EXP2
      wf = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
    #else
      wf = smoothstep(fogNear, fogFar, vFogDepth);
    #endif
    col = mix(col, fogColor, wf);
  #endif
  vec3 outC = col * alpha + (bedCol + add * (1.0 - bedA)) * under * (1.0 - wf) + glit * (1.0 - 0.6 * wf);
  float outA = min(alpha + under * bedA * (1.0 - wf) + dot(glit, vec3(0.3)), 1.0);
  // (a basin open on one side, a Zeelich harbour's to its cloud sea: the water fades out towards its open edge)
  if (uEdge.x > 0.5) { float e = clamp(((uEdge.x < 1.5 ? vWorld.x : vWorld.z) - uEdge.y) / (uEdge.z - uEdge.y), 0.0, 1.0); e = e * e * (3.0 - 2.0 * e); outC *= e; outA *= e; }
  gl_FragColor = vec4(outC, outA);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`);

// a tileable web of cell edges (Voronoi F2 − F1), 128 × 128: the caustics' pattern (red); WATER-265: in green and blue
// the ripples' normal (x, z; 0.5 flat), the slope of a sum of waves whose whole numbers of crests across the tile keep
// it tileable (one texture still: the deep water's ripples and light read the same two texels as nothing else)
// (HAMA-RIVER: the one ripple texture, for another water that wants the sea's ripples: hamariver.js)
let _caus = null;
export const rippleTexture = () => _caus || (_caus = causticTexture());
function causticTexture() {
  const S = 128, G = 8, data = new Uint8Array(S * S * 4);
  let seed = 260; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = []; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) pts.push([(i + 0.15 + 0.7 * rnd()) / G, (j + 0.15 + 0.7 * rnd()) / G]);
  const waves = [];
  for (let k = 0; k < 9; k++) {
    let kx = 0, ky = 0; while (kx === 0 && ky === 0) { kx = Math.round((rnd() - 0.5) * 12); ky = Math.round((rnd() - 0.5) * 12); }
    waves.push([kx, ky, 1 / Math.hypot(kx, ky), rnd() * 6.283]);
  }
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const u = (x + 0.5) / S, v = (y + 0.5) / S, ci = Math.floor(u * G), cj = Math.floor(v * G);
    let f1 = 9, f2 = 9;
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      // (the neighbouring cell's point, wrapped round the tile: its own point shifted by the whole tiles crossed)
      const ii = ((ci + di) % G + G) % G, jj = ((cj + dj) % G + G) % G, p = pts[jj * G + ii];
      const d = Math.hypot(u - (p[0] + (ci + di - ii) / G), v - (p[1] + (cj + dj - jj) / G)) * G;
      if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
    }
    const e = Math.max(0, 1 - (f2 - f1) / 0.42);
    const o = (y * S + x) * 4;
    data[o] = Math.round(255 * e * e * (3 - 2 * e));   // (soft, wide edges: light bunched along them, not cracks)
    // the waves' slope (each wave's amplitude ~ its length, so the slopes are alike: no one wave stands out)
    let gx = 0, gy = 0;
    for (const [kx, ky, a, ph] of waves) { const c = Math.cos(6.2832 * (kx * u + ky * v) + ph) * a; gx += kx * c; gy += ky * c; }
    data[o + 1] = Math.round(128 + Math.max(-1, Math.min(1, gx / 3)) * 110);
    data[o + 2] = Math.round(128 + Math.max(-1, Math.min(1, gy / 3)) * 110);
    data[o + 3] = 255;
  }
  const t = new THREE.DataTexture(data, S, S, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// WATER-265: a sea's ground and shore in one half-float texture over a terrain's grid: red the ground's height (m),
// green the distance to the shore line (m: + over the water, − on land, ±16 at most). The shore line is where the grid's
// heights cross the water's level, each crossing found along the grid's edges; every point takes the nearest crossing
// (two sweeps each way, passing the nearest crossing on), so the bilinear read draws a smooth line, not the facets'.
export function shoreTexture(T, level = 0, ox = 0, oz = 0) {
  const n = T.segs + 1, st = T.step, H = T.heights, N = n * n;
  const px = new Float32Array(N).fill(NaN), pz = new Float32Array(N), dd = new Float32Array(N).fill(1e9);
  const offer = (k, x, z) => { const i = k % n, j = (k - i) / n, d = Math.hypot(i * st - x, j * st - z); if (d < dd[k]) { dd[k] = d; px[k] = x; pz[k] = z; } };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const k = j * n + i, a = H[k] - level;
    if (i + 1 < n) { const b = H[k + 1] - level; if ((a > 0) !== (b > 0)) { const t = a / (a - b), x = (i + t) * st, z = j * st; offer(k, x, z); offer(k + 1, x, z); } }
    if (j + 1 < n) { const b = H[k + n] - level; if ((a > 0) !== (b > 0)) { const t = a / (a - b), x = i * st, z = (j + t) * st; offer(k, x, z); offer(k + n, x, z); } }
  }
  const from = (k, m) => { if (px[m] === px[m]) offer(k, px[m], pz[m]); };
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * n + i; if (i > 0) from(k, k - 1); if (j > 0) { from(k, k - n); if (i > 0) from(k, k - n - 1); if (i + 1 < n) from(k, k - n + 1); } }
    for (let j = n - 1; j >= 0; j--) for (let i = n - 1; i >= 0; i--) { const k = j * n + i; if (i + 1 < n) from(k, k + 1); if (j + 1 < n) { from(k, k + n); if (i + 1 < n) from(k, k + n + 1); if (i > 0) from(k, k + n - 1); } }
  }
  // (the signed distance, then softened: two box passes over ~1.6 m each way round the corners the terrain's own outline
  //  has — the beaches' straight runs and their elbows — so the foam's line and band bend round them)
  const sdf = new Float32Array(N), tmp = new Float32Array(N);
  for (let k = 0; k < N; k++) { const d = Math.min(16, dd[k]); sdf[k] = H[k] > level ? -d : d; }
  const r = Math.max(1, Math.round(1.6 / st));
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let q = Math.max(0, i - r); q <= Math.min(n - 1, i + r); q++) { a += sdf[j * n + q]; c++; } tmp[j * n + i] = a / c; }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let q = Math.max(0, j - r); q <= Math.min(n - 1, j + r); q++) { a += tmp[q * n + i]; c++; } sdf[j * n + i] = a / c; }
  }
  const data = new Uint16Array(N * 2), half = THREE.DataUtils.toHalfFloat;
  for (let k = 0; k < N; k++) { data[k * 2] = half(Math.max(-10, H[k])); data[k * 2 + 1] = half(sdf[k]); }
  const t = new THREE.DataTexture(data, n, n, THREE.RGFormat, THREE.HalfFloatType);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  t.userData.at = { x0: T.x0 + ox, z0: T.z0 + oz, size: T.size, segs: T.segs };
  return t;
}

// ------------------------------------------------------------------------------------------------ the fish
const FISH_VS = /* glsl */`
attribute float aAlong;
attribute vec4 aFish;     // [offset x, offset z, phase, size]
attribute vec4 aSchool;   // [centre x, centre z, radius, depth]
uniform float uTime; uniform vec3 uHero;
varying float vAlong; varying float vFlash;
#include <fog_pars_vertex>
void main(){
  float ph = aFish.z, w = 0.16 + 0.05 * fract(aSchool.x * 0.13);
  float th = uTime * w + aSchool.x * 0.7 + aSchool.y * 0.3;
  // the school's path: an ellipse round its centre, its heading the path's tangent
  vec2 c = aSchool.xy + vec2(cos(th), sin(th) * 0.7) * aSchool.z;
  vec2 dir = normalize(vec2(-sin(th), cos(th) * 0.7));
  vec2 side = vec2(-dir.y, dir.x);
  vec2 off = dir * aFish.y + side * aFish.x + vec2(sin(uTime * 1.3 + ph), cos(uTime * 1.1 + ph * 1.7)) * 0.12;
  vec2 p = c + off;
  // shy of Twinsen: pushed away within 3.5 m, turned away
  vec2 aw = p - uHero.xz; float ad = length(aw);
  float k = (1.0 - smoothstep(1.5, 3.5, ad)) * step(uHero.y, 2.4);
  p += aw / max(ad, 0.1) * k * 1.0;
  dir = normalize(mix(dir, aw / max(ad, 0.1), k * 0.8));
  side = vec2(-dir.y, dir.x);
  // the body's swim: the tail swings more than the head
  float sw = sin(uTime * 9.0 + ph * 3.0 - aAlong * 5.0) * 0.045 * (0.6 - aAlong) * aFish.w;
  vec2 lp = dir * position.z * aFish.w + side * (position.x * aFish.w + sw);
  vec3 wp = vec3(p.x + lp.x, aSchool.w + position.y, p.y + lp.y);
  vAlong = aAlong;
  vFlash = pow(max(0.0, sin(uTime * 1.7 + ph * 5.0)), 12.0);
  vec4 mvPosition = viewMatrix * vec4(wp, 1.0);
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}`;
const FISH_FS = /* glsl */`
uniform vec3 uTint, uLit; uniform float uAlpha;
varying float vAlong; varying float vFlash;
#include <fog_pars_fragment>
void main(){
  vec3 back = mix(vec3(0.07, 0.12, 0.16), vec3(0.2, 0.27, 0.3), smoothstep(0.05, 0.45, vAlong));
  vec3 c = mix(back + vec3(0.5, 0.55, 0.55) * vFlash, uTint * 0.55, 0.3) * uLit;
  gl_FragColor = vec4(c, uAlpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}`;
// a small fish lying flat, 0.3 m long (×size): a body of four triangles and a forked tail (x across, z along)
function fishGeometry() {
  const P = [0, 0, 0.17, -0.05, 0, 0.04, 0.05, 0, 0.04, -0.035, 0, -0.07, 0.035, 0, -0.07, 0, 0, -0.1, -0.06, 0, -0.17, 0.06, 0, -0.17];
  const I = [0, 2, 1, 1, 2, 3, 3, 2, 4, 3, 4, 5, 5, 7, 6];
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  const along = []; for (let i = 0; i < P.length; i += 3) along.push((0.17 - P[i + 2]) / 0.34);
  g.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  g.setIndex(I);
  return g;
}

// ------------------------------------------------------------------------------------------------ the wet line
// (a block in the shared chunk after the wet ground's, compiled only into materials with W260_WET: their walls and posts
//  darker and smoother from under the sea's level to a hand over it, its top edge lapping. lsWet[1].w: on (0 off: indoors,
//  other regions, Low); lsWet[2].w: the sea's level)
const WETLINE = `
#if defined( W260_WET ) && ( defined( STANDARD ) || defined( PHYSICAL ) )
	if ( lsWet[ 1 ].w > 0.0 ) {
		vec3 wlP = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
		float wlH = wlP.y - lsWet[ 2 ].w + 0.05 * sin( wlP.x * 1.9 + lsWet[ 0 ].z * 1.2 ) + 0.04 * sin( wlP.z * 2.6 - lsWet[ 0 ].z * 0.8 );
		float wlB = ( 1.0 - smoothstep( 0.1, 0.36, wlH ) ) * lsWet[ 1 ].w;
		diffuseColor.rgb *= 1.0 - 0.32 * wlB;
		roughnessFactor = mix( roughnessFactor, 0.3, 0.7 * wlB );
	}
#endif
`;
let chunkDone = false;
function installChunk() {
  if (chunkDone || !LS.on) return; chunkDone = true;   // (?light=old: no lsWet uniform in the programs: no wet line)
  THREE.ShaderChunk.normal_fragment_maps += WETLINE;
}
if (W260.wetLine) installChunk();

// ------------------------------------------------------------------------------------------------ building
// the sea's second material, on the environment's own uniforms (lightsky.js, the opening and main.js write them)
W260.build = (env, WATER_VS, terrain = null, PAL = null) => {
  if (!W260.on) return;
  // (its own uniforms object holding the sea's very uniform entries — what lightsky.js, the opening and main.js write
  //  reaches both materials — plus its own: today's material never sees the caustics' texture, so Low uploads nothing new)
  const U = W260.U = { ...env.waterU };
  Object.assign(U, {
    uCaus: { value: rippleTexture() }, uW1: { value: new THREE.Vector4(1, 0, 0, 0) }, uW2: { value: new THREE.Vector4(1, RIPPLE, 0, 0) },
    uGlit: { value: new THREE.Vector4(0, 1, 0, 0) }, uGlitC: { value: new THREE.Color(0, 0, 0) }, uZen: { value: new THREE.Color(0, 0, 0) }, uSunC: { value: new THREE.Color(0, 0, 0) },
    uEdge: { value: new THREE.Vector4(0, 0, 1, 0) },
  });
  // (WATER-265: its own ground and shore texture, half-float; today's sea keeps reading the terrain's 8-bit one)
  if (terrain) U.uHeight = { value: shoreTexture(terrain, 0) };
  W260.oldMat = env.water.material;
  W260.mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: WATER_VS, fragmentShader: WATER_FS, transparent: true, fog: true, depthWrite: false, premultipliedAlpha: true });
  W260.mat.name = 'water260';
  W260.env = env;   // (today's sea until the preset is known: install() or applyGraphics() sets it, so a Low boot never makes the new one)
  W260.VS = WATER_VS;
  // (the Twinsun seas' colours: Citadel's clear palette, environment.js PAL.clear)
  if (PAL?.clear) PALS.twinsun = { deep: PAL.clear.deep.clone(), shallow: PAL.clear.shallow.clone(), sky: PAL.clear.sky.clone() };
};
// (WARM-309: the sea's material for preset q, as setQuality picks it; null without the new water — warm309.js makes its
//  program before a preset picked by hand is applied)
W260.matFor = (q, retro = W260.retro) => (!W260.on || !W260.env ? null : q !== 'low' && !retro ? W260.mat : W260.oldMat);
// the preset (and the 1997 look): High and Medium the new water, Low and 1997 today's (called from applyGraphics and
// Auto's applyAll, before the warm-up makes the programs)
W260.setQuality = (q, retro = W260.retro) => {
  if (!W260.on || !W260.env) return;
  W260.q = q; W260.retro = retro;
  W260.active = q !== 'low' && !retro;
  W260.env.water.material = W260.active ? W260.mat : W260.oldMat;
  wetDefines();
  W260.U.uW1.value.x = fullExtras(q) ? 1 : 0;
  if (W260.fishRoot) { if (W260.active && !W260.fishRoot.parent) W260.scene.add(W260.fishRoot); else if (!W260.active && W260.fishRoot.parent) W260.fishRoot.parent.remove(W260.fishRoot); }
  for (const f of W260.fish) f.mesh.geometry.instanceCount = fullExtras(q) ? f.n : Math.ceil(f.n * 0.6);
  for (const f of W260.fishR) f.mesh.geometry.instanceCount = fullExtras(q) ? f.n : Math.ceil(f.n * 0.6);
  for (const s of W260.surfaces) showSea(s);
};

// ------------------------------------------------------------------------------------------------ the other seas
// WATER-265 (the user: the water everywhere, each planet its own colour): a region's sea in the same water — Desert
// Island's and Principal Island's (Twinsun's turquoise), a Zeelich harbour's basin (Zeelich's own: a slate lilac deep, a
// pale Esmer teal in the shallows, its overcast haze in the surface). The same shader and flags (one program for all:
// the renderer shares it), its own uniforms for the region's ground and colours, the frame's sky values shared with
// Citadel's. A sea of its own (old: the region's plane, shown on Low, in the 1997 look and with ?water260=old) is the
// Citadel sea's grid under the camera at the region's level (no new geometry); a basin's (mesh) keeps its own plane and
// swaps material. Built with the region; nothing at all with ?water260=old.
const PALS = {
  twinsun: { deep: new THREE.Color('#00aee4'), shallow: new THREE.Color('#28cce0'), sky: new THREE.Color('#a8e2f2') },
  zeelich: { deep: new THREE.Color('#7468b4'), shallow: new THREE.Color('#98d2d0'), sky: null },   // (sky null: the region's own haze)
};
W260.surfaces = [];
W260.addSea = ({ R, terrain, ox = 0, oz = 0, level = 0, old = null, mesh = null, pal = 'twinsun', edge = null }) => {
  if (!W260.on || !W260.U || !R || !terrain) return null;
  const B = W260.U, sh = shoreTexture(terrain, level, ox, oz), at = sh.userData.at;
  const U = { ...B,
    uHeight: { value: sh }, uOrigin: { value: new THREE.Vector2(at.x0, at.z0) }, uSize: { value: at.size }, uSegs: { value: at.segs },
    uStorm: { value: 0 }, uFlash: { value: 0 }, uRefl: { value: 0.3 }, uWaveAmp: { value: mesh ? 0 : 1 },   // (a basin's one quad: no swell against its moored boats)
    uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() }, uSky: { value: new THREE.Color() },
    uEdge: { value: new THREE.Vector4(edge ? (edge.axis === 'z' ? 2 : 1) : 0, edge ? edge.from : 0, edge ? edge.to : 1, 0) },
  };
  const mat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: W260.VS, fragmentShader: WATER_FS, transparent: true, fog: true, depthWrite: false, premultipliedAlpha: true });
  mat.name = 'water260';
  let m = mesh;
  if (!m) { m = new THREE.Mesh(W260.env.water.geometry, mat); m.name = 'sea265'; m.frustumCulled = false; m.renderOrder = 2; m.castShadow = m.receiveShadow = false; R.group.add(m); }
  const s = { R, mesh: m, own: !mesh, old, oldMat: mesh ? mesh.material : null, oldOrder: mesh ? mesh.renderOrder : 0, mat, U, level, pal: PALS[pal] || PALS.twinsun, T: terrain, ox, oz, fish: null };
  W260.surfaces.push(s);
  showSea(s);
  W260.stats.seas = W260.surfaces.map((x) => x.R.id + (x.own ? '' : ':basin'));
  return s;
};
function showSea(s) {
  const on = W260.active;
  if (s.own) { s.mesh.visible = on; if (s.old) s.old.visible = !on; }
  else { s.mesh.material = on ? s.mat : s.oldMat; s.mesh.renderOrder = on ? 2 : s.oldOrder; }
}

// the fish schools and the wet line's materials, once Citadel is built (main.js, after the town)
W260.install = (G) => {
  if (!W260.on || !G?.terrain || !G.physics) return;
  const t0 = performance.now();
  placeFish(G);
  if (W260.wetLine) markWet(G);
  // (the fish are hidden until shown near a shore: their program made with the scene's warm-up while the new water is on)
  const R = G.renderer, prev = R.warmExtra;
  if (R) R.warmExtra = () => { const a = prev?.() || null; return W260.active && W260.fish.length ? (a || []).concat(W260.fish.map((f) => f.mesh)) : a; };
  W260.setQuality(runKey(G.settings) || 'high', G.settings?.visual === '1997');   // (LOW-613: the menu's Low: the new Low's sea)
  W260.stats.installMs = +(performance.now() - t0).toFixed(1);
};

function placeFish(G) {
  const T = G.terrain, P = G.physics, n = T.segs + 1, st = T.step;
  const hAt = (x, z) => { const i = Math.round((x - T.x0) / st), j = Math.round((z - T.z0) / st); return i < 0 || j < 0 || i >= n || j >= n ? -10 : T.heights[j * n + i]; };
  const wet = (x, z) => hAt(x, z) < -0.95 && P.groundAt(x, z, 4) < -0.95;   // (no pier, wall, rock or boat's collider there)
  const R = 2.6;
  const cands = [];
  for (let j = 3; j < n - 3; j += 2) for (let i = 3; i < n - 3; i += 2) {
    const x = T.x0 + i * st, z = T.z0 + j * st;
    if (T.heights[j * n + i] > -1.0) continue;
    // (cheap first: the terrain's land within 8 m, or the harbour's basin by the pier; the colliders only then)
    const harbour = Math.hypot(x + 125.5, z - 43) < 30;
    let land = harbour;
    for (let a = 0; a < 8 && !land; a++) for (let r = 3; r <= 8 && !land; r += 2.5) if (hAt(x + Math.cos(a * Math.PI / 4) * r, z + Math.sin(a * Math.PI / 4) * r) > 0.2) land = true;
    if (!land) continue;
    let ok = wet(x, z);
    for (let a = 0; a < 12 && ok; a++) for (const r of [R * 0.55, R + 1.4]) if (!wet(x + Math.cos(a * Math.PI / 6) * r, z + Math.sin(a * Math.PI / 6) * r * 0.75)) { ok = false; break; }
    if (!ok) continue;
    // near a shore or a pier: something to stand on within 7 m
    let near = 99;
    for (let a = 0; a < 16 && near > 3; a++) for (let r = R + 1; r <= 7; r += 1) { const xx = x + Math.cos(a * Math.PI / 8) * r, zz = z + Math.sin(a * Math.PI / 8) * r; if (P.groundAt(xx, zz, 4) > -0.2) { near = Math.min(near, r); break; } }
    if (near > 7) continue;
    // the harbour's pier and the bay first (where the play goes), then the other shores
    const harb = Math.hypot(x + 125.5, z - 43), bay = Math.hypot(x + 74, z - 96);
    cands.push({ x, z, ground: T.heights[j * n + i], score: Math.min(harb * 0.5, bay * 0.5, 60) + near });
  }
  cands.sort((a, b) => a.score - b.score);
  const pick = [];
  for (const c of cands) { if (pick.length >= 6) break; if (pick.every((p) => Math.hypot(p.x - c.x, p.z - c.z) > 16)) pick.push(c); }
  // (their own group in the scene, there only while the new water is on: under Citadel's root the loading's geometry
  //  upload (main.js uploadGeometry: hidden parts shown for one stubbed draw) made their program and buffers on Low too)
  W260.fishRoot = new THREE.Group(); W260.fishRoot.name = 'fish260'; W260.scene = G.scene;
  const geo0 = fishGeometry();
  const U = W260.fishU = { uTime: { value: 0 }, uHero: { value: new THREE.Vector3(0, 99, 0) }, uTint: { value: new THREE.Color('#28cce0') }, uLit: { value: new THREE.Color(1, 1, 1) }, uAlpha: { value: 0.85 } };
  const mat = W260.fishMat = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, {}]), vertexShader: FISH_VS, fragmentShader: FISH_FS, transparent: true, fog: true, depthWrite: false, side: THREE.DoubleSide });
  Object.assign(mat.uniforms, U); mat.name = 'fish260';
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const c of pick) {
    const N = 12, g = geo0.clone();
    const fa = new Float32Array(N * 4), sa = new Float32Array(N * 4);
    const y = -0.32 - 0.22 * rnd();
    for (let k = 0; k < N; k++) {
      fa[k * 4] = (rnd() - 0.5) * 1.9; fa[k * 4 + 1] = (rnd() - 0.5) * 2.4; fa[k * 4 + 2] = rnd() * 6.28; fa[k * 4 + 3] = 1.35 + rnd() * 0.6;
      sa[k * 4] = c.x; sa[k * 4 + 1] = c.z; sa[k * 4 + 2] = R * (0.7 + 0.3 * rnd()); sa[k * 4 + 3] = y;
    }
    g.setAttribute('aFish', new THREE.InstancedBufferAttribute(fa, 4));
    g.setAttribute('aSchool', new THREE.InstancedBufferAttribute(sa, 4));
    g.instanceCount = N;
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(c.x, y, c.z), R + 3);
    // (VISUAL-286: Citadel's schools too carry a box where they swim; from the fish's own shape it sat at the world's origin,
    //  and drawcull.js hideFar could hide the whole fish group in rain fog from the pier, ~127 m out against 110 m)
    if (V286.on) g.boundingBox = new THREE.Box3(new THREE.Vector3(c.x - R - 3, y - 0.5, c.z - R - 3), new THREE.Vector3(c.x + R + 3, y + 0.5, c.z + R + 3));
    const m = new THREE.Mesh(g, mat);
    m.name = 'fish260'; m.renderOrder = 3; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = false; m.visible = false;
    W260.fishRoot.add(m);
    W260.fish.push({ mesh: m, x: c.x, z: c.z, n: N });
  }
  if (V286.on) W260.fishGeo = geo0; else geo0.dispose();   // (VISUAL-286: the other seas' schools share its shape)
  W260.stats.schools = pick.map((c) => [+c.x.toFixed(1), +c.z.toFixed(1), +c.ground.toFixed(2)]);
}

// VISUAL-286: a region's sea's schools (Desert Island, Principal Island, Knartas' harbour basin), placed the first time
// he is there (the region's piers, boats and rocks are in the physics by then): in its clear shallows (the seabed 0.95 to
// 2.8 m under the surface, land within 8 m, nothing standing in the water round them), the ones nearest where he lands
// first, a few per sea. A basin (Knartas': its floor is the cloud sea's, no seabed) up to two smaller schools in its open
// water nearest its middle, clear of its moored boats and its open side (one fits there today). Citadel's school
// geometry and its material (no new program), one draw each; at most 3 drawn, within 46 m, as Citadel's.
function placeSeaFish(s, G) {
  s.fish = [];
  const t0 = performance.now();
  const T = s.T, P = G.physics, M = W260.fishMat;
  if (!T?.heights || !P || !M) return;
  const n = T.segs + 1, st = T.step, lv = s.level, x0 = T.x0 + s.ox, z0 = T.z0 + s.oz;
  const hAt = (x, z) => { const i = Math.round((x - x0) / st), j = Math.round((z - z0) / st); return i < 0 || j < 0 || i >= n || j >= n ? lv - 10 : T.heights[j * n + i]; };
  // (a basin: inside its plane, kept off its open side's fade)
  let bx0 = -1e9, bx1 = 1e9, bz0 = -1e9, bz1 = 1e9;
  if (!s.own) {
    const g = s.mesh.geometry; if (!g.boundingBox) g.computeBoundingBox();
    const b = g.boundingBox, p = s.mesh.position, gp = s.R.group.position;
    bx0 = b.min.x + p.x + gp.x; bx1 = b.max.x + p.x + gp.x; bz0 = b.min.z + p.z + gp.z; bz1 = b.max.z + p.z + gp.z;
    const E = s.U.uEdge.value;
    if (E.x === 1) { if (E.z > E.y) bx0 = Math.max(bx0, E.z + 2); else bx1 = Math.min(bx1, E.z - 2); }
    else if (E.x === 2) { if (E.z > E.y) bz0 = Math.max(bz0, E.z + 2); else bz1 = Math.min(bz1, E.z - 2); }
  }
  const R = s.own ? 2.6 : 1.8, many = s.own ? 4 : 2, apart = s.own ? 16 : 7, ring = s.own ? 1.4 : 0.6;
  const inB = (x, z) => x > bx0 + 0.6 && x < bx1 - 0.6 && z > bz0 + 0.6 && z < bz1 - 0.6;
  // (a moored craft — the ferry along Desert Island's and Principal Island's piers — has no ground collider: its box kept clear)
  const boats = [];
  for (const o of [s.R.ferry?.group]) if (o) { o.updateWorldMatrix(true, true); const b = new THREE.Box3().setFromObject(o); if (!b.isEmpty()) boats.push(b.expandByScalar(R + 1.5)); }
  if (!s.own) {
    // (a basin's moored boats and its quays' feet: whatever stands in its water — a piece no wider than 24 m crossing the
    //  water's level over the basin — kept clear, so the schools swim in its open water, seen over the quay's edge)
    const near = new THREE.Box3(new THREE.Vector3(bx0 - 4, lv - 2, bz0 - 4), new THREE.Vector3(bx1 + 4, lv + 2, bz1 + 4)), bb = new THREE.Box3();
    s.R.group.updateWorldMatrix(true, true);
    s.R.group.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || o === s.mesh || !o.geometry?.attributes?.position) return;
      const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox();
      bb.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
      if (bb.min.y > lv + 0.3 || bb.max.y < lv - 0.2 || Math.max(bb.max.x - bb.min.x, bb.max.z - bb.min.z) > 24 || !bb.intersectsBox(near)) return;
      boats.push(bb.clone().expandByScalar(0.4));
    });
  }
  const wet = (x, z) => inB(x, z) && hAt(x, z) < lv - 0.95 && P.groundAt(x, z, lv + 4) < lv - 0.75 && boats.every((b) => x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z);   // (no pier, wall, rock or boat there)
  const home = !s.own ? { x: (bx0 + bx1) / 2, z: (bz0 + bz1) / 2 } : s.R.spawn || s.R.dock || (s.R.safe && s.R.safe[0]) || { x: s.R.group.position.x, z: s.R.group.position.z };   // (a basin: its middle)
  const cands = [], sp = s.own ? 2 : 1;
  for (let j = 2; j < n - 2; j += sp) for (let i = 2; i < n - 2; i += sp) {
    const x = x0 + i * st, z = z0 + j * st, d = lv - T.heights[j * n + i];
    if (d < 0.95 || (s.own && d > 2.8) || !inB(x, z)) continue;   // (a basin — Knartas' — has no seabed to show: any depth)
    // land within 8 m (the terrain's), then the colliders
    let land = !s.own;
    for (let a = 0; a < 8 && !land; a++) for (let r = 3; r <= 8 && !land; r += 2.5) if (hAt(x + Math.cos(a * Math.PI / 4) * r, z + Math.sin(a * Math.PI / 4) * r) > lv + 0.2) land = true;
    if (!land) continue;
    let ok = wet(x, z);
    for (let a = 0; a < 12 && ok; a++) for (const r of [R * 0.55, R + ring]) if (!wet(x + Math.cos(a * Math.PI / 6) * r, z + Math.sin(a * Math.PI / 6) * r * 0.75)) { ok = false; break; }
    if (!ok) continue;
    // clear shallows: the seabed mostly under 2.8 m round it too (the school's ring)
    let deep = 0; for (let a = 0; a < 8 && s.own; a++) if (lv - hAt(x + Math.cos(a * Math.PI / 4) * R, z + Math.sin(a * Math.PI / 4) * R) > 3.2) deep++;
    if (deep > 2) continue;
    cands.push({ x, z, ground: T.heights[j * n + i], score: Math.min(Math.hypot(x - home.x, z - home.z), 90) + deep * 4 });
  }
  cands.sort((a, b) => a.score - b.score);
  const pick = [];
  for (const c of cands) { if (pick.length >= many) break; if (pick.every((p) => Math.hypot(p.x - c.x, p.z - c.z) > apart)) pick.push(c); }
  const base = W260.fishGeo;
  let seed = 11 + W260.fishR.length * 31; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const c of pick) {
    const N = s.own ? 12 : 9, g = new THREE.InstancedBufferGeometry();
    for (const k of ['position', 'aAlong']) g.setAttribute(k, base.attributes[k]);   // (Citadel's fish shape, shared)
    g.setIndex(base.index);
    const fa = new Float32Array(N * 4), sa = new Float32Array(N * 4);
    const y = lv - 0.32 - 0.22 * rnd();
    for (let k = 0; k < N; k++) {
      fa[k * 4] = (rnd() - 0.5) * 1.9; fa[k * 4 + 1] = (rnd() - 0.5) * 2.4; fa[k * 4 + 2] = rnd() * 6.28; fa[k * 4 + 3] = 1.35 + rnd() * 0.6;
      sa[k * 4] = c.x; sa[k * 4 + 1] = c.z; sa[k * 4 + 2] = R * (0.7 + 0.3 * rnd()); sa[k * 4 + 3] = y;
    }
    g.setAttribute('aFish', new THREE.InstancedBufferAttribute(fa, 4));
    g.setAttribute('aSchool', new THREE.InstancedBufferAttribute(sa, 4));
    g.instanceCount = fullExtras(W260.q) ? N : Math.ceil(N * 0.6);
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(c.x, y, c.z), R + 3);
    // (and its box where it swims: drawcull.js BoxCull.hideFar hides a scene-level group whose shown meshes' boxes lie
    //  beyond the fog — from the fish's own shape the box sat at the world's origin, kilometres from the regions)
    g.boundingBox = new THREE.Box3(new THREE.Vector3(c.x - R - 3, y - 0.5, c.z - R - 3), new THREE.Vector3(c.x + R + 3, y + 0.5, c.z + R + 3));
    const m = new THREE.Mesh(g, M);
    m.name = 'fish260'; m.renderOrder = 3; m.matrixAutoUpdate = false; m.castShadow = m.receiveShadow = false; m.visible = false;
    W260.fishRoot.add(m);
    const f = { mesh: m, x: c.x, z: c.z, n: N, s };
    s.fish.push(f); W260.fishR.push(f);
  }
  W260.stats.seaSchools = W260.surfaces.filter((x) => x.fish).map((x) => [x.R.id, ...(x.fish || []).map((f) => [+f.x.toFixed(1), +f.z.toFixed(1)])]);
  (W260.stats.seaFishMs ||= {})[s.R.id] = +(performance.now() - t0).toFixed(1);   // (once a sea, on his first frame there)
}

// the materials of what stands in the sea round Citadel (a world box crossing the sea's level, over water): the line's define
function markWet(G) {
  if (!LS.on) return;
  const root = G.world.root, box = new THREE.Box3(), T = G.terrain, mats = new Map();
  const n = T.segs + 1, st = T.step;
  const hAt = (x, z) => { const i = Math.round((x - T.x0) / st), j = Math.round((z - T.z0) / st); return i < 0 || j < 0 || i >= n || j >= n ? -10 : T.heights[j * n + i]; };
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || !o.visible || o.name === 'fish260') return;
    const m = o.material;
    if (!m || Array.isArray(m) || !(m.isMeshStandardMaterial) || m.transparent || m.defines?.LS_NO_SUN2 !== undefined || m.onBeforeCompile?.toString().includes('lbaRamp')) return;
    if (o.parent?.name === 'terrain' || o.name === 'terrain') return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if (o.isInstancedMesh) { o.computeBoundingBox?.(); if (o.boundingBox) box.copy(o.boundingBox).applyMatrix4(o.matrixWorld); }
    if (!(box.min.y < -0.25 && box.max.y > 0.3)) return;
    // over the sea: some of its footprint where the ground is under the water
    let sea = false;
    for (let a = 0; a <= 4 && !sea; a++) for (let b = 0; b <= 4 && !sea; b++) { const x = box.min.x + (box.max.x - box.min.x) * a / 4, z = box.min.z + (box.max.z - box.min.z) * b / 4; if (hAt(x, z) < -0.3) sea = true; }
    if (!sea) return;
    // (its reach along the sea's level: the box's width where it crosses the water, summed per material)
    mats.set(m, (mats.get(m) || 0) + Math.max(box.max.x - box.min.x, box.max.z - box.min.z));
  });
  // (only what stands along a good length of the sea — the cliff rocks round the shores, the harbour's and the spaceport's
  //  sea walls: 20 m or more — so the line costs a program or two, not one per small piece: measured, tests/water260.mjs)
  for (const [m, reach] of mats) if (reach >= 20) W260.wetMats.push(m);
  wetDefines();
  W260.stats.wetMats = [...mats].map(([m, k]) => m.uuid.slice(0, 4) + ':' + (m.name || m.type) + ':' + k.toFixed(1) + (k >= 20 ? ':wet' : ''));
}

// the line's define on its materials while the new water shows (Low and 1997: taken off, so their programs are
// today's exactly; the preset's change remakes programs anyway, under the warm-up that follows it)
function wetDefines() {
  for (const m of W260.wetMats) {
    const has = m.defines?.W260_WET !== undefined;
    if (has === W260.active) continue;
    if (W260.active) m.defines = { ...m.defines, W260_WET: '' };
    else { const d = { ...m.defines }; delete d.W260_WET; m.defines = d; }
    m.needsUpdate = true;
  }
}

// ------------------------------------------------------------------------------------------------ the frame
// after the light profile (LS.apply): the sky's state is final for the frame
const _v = new THREE.Vector3(), _c = new THREE.Color(), _t = new THREE.Color();
W260.update = (G, dt) => {
  if (!W260.on || !W260.env) return;
  const env = W260.env, U = W260.U, out = env.water.visible && !env.interior && !env.region;
  // (WATER-265: a region's sea, where he is: Desert Island's, a Zeelich harbour's)
  let seas = 0;
  if (W260.active && env.region && !env.interior) for (const s of W260.surfaces) if (s.R === G.room) seas++;
  const on = W260.active && (out || seas > 0);
  const Wt = SKYU.lsWet.value;
  if (W260.wetLine) { Wt[7] = on && out ? 1 : 0; Wt[11] = 0; }   // (the wet line: Citadel's sea, outdoors; the sea at 0)
  for (const f of W260.fish) f.mesh.visible = false;
  for (const f of W260.fishR) f.mesh.visible = false;
  if (!on) return;
  const F = LSKY.F, night = LSKY.night || 0;
  // the light on the water: the sun and the sky fill as the frame has them, against the clear noon's
  const lv = env.sun.intensity * LUM(env.sun.color) + env.hemi.intensity * LUM(env.hemi.color);
  const lit = Math.max(0.22, Math.min(1.1, lv / 3.62));
  U.uW2.value.x = lit;
  // rain: the weather's rain or the storm (Citadel's; a region has only its weather's)
  const storm = out ? env.storm : 0;
  const rain = Math.max(storm > 0.04 ? storm : 0, env.wx?.on ? env.wx.rain || 0 : 0);
  U.uW1.value.y = rain > 0.03 ? Math.min(0.85, 0.25 + rain * 0.7) : 0;
  U.uW1.value.z = night;
  // caustics: the island sun's light through the water, less under cloud and rain, none at night
  const cover = env.wx?.on ? Math.min(1, (env.wx.cover || 0) * 1.2 + (env.wx.grey || 0)) : 0;
  const ck = Math.max(0, 1 - storm) * (1 - 0.7 * cover) * (1 - night) * (1 - 0.6 * rain);
  U.uW1.value.w = ck > 0.02 ? 0.3 * ck : 0;
  U.uW2.value.y = RIPPLE * (1 - 0.5 * storm);
  U.uSunC.value.copy(env.sun.color).multiplyScalar(Math.min(1.2, env.sun.intensity / 2.6));
  U.uZen.value.copy(env.skyU.uZenith.value);
  // the glitter: the low sun (Twinsun's second; its strength as the sky has it) or, when stronger, the moon
  const wc = Math.max(cover, storm, rain);
  let gk = 0;
  const sunK = F && F.k2 > 0 && F.d2.y > -0.02 ? F.k2 * smooth((0.6 - F.d2.y) / 0.5) * (1 - 0.9 * wc) : 0;
  const B = SKYU.uLsSkyB.value, moonK = (B[7] || 0) * night * (1 - 0.8 * wc) * 0.45;
  if (sunK >= moonK && sunK > 0.002) { _v.copy(F.d2); _c.copy(F.c2); gk = sunK; }
  else if (moonK > 0.002) { _v.set(B[4], Math.max(B[5], 0.05), B[6]); _c.setRGB(B[8], B[9], B[10]); gk = moonK; }
  U.uGlit.value.set(_v.x, _v.y, _v.z, gk);
  U.uGlitC.value.copy(_c);
  // a region's sea: its grid under the camera at its level, its planet's colours under the hour's sea tint and the
  // weather's (as lightsky.js tints Citadel's), the haze in its surface
  if (seas) {
    const m = LSKY.on && F ? F.m || 0 : 0, sea = F?.sea;
    if (sea) _t.setRGB(1 + (sea.x - 1) * m, 1 + (sea.y - 1) * m, 1 + (sea.z - 1) * m); else _t.setRGB(1, 1, 1);
    if (env.wx?.on) _t.multiply(env.wx.seaTint);
    const wp = env.water.position;
    for (const s of W260.surfaces) {
      if (s.R !== G.room) continue;
      if (s.own) { const gp = s.R.group.position; s.mesh.position.set(wp.x - gp.x, s.level, wp.z - gp.z); }
      const SU = s.U, P = s.pal;
      SU.uDeep.value.copy(P.deep).multiply(_t); SU.uShallow.value.copy(P.shallow).multiply(_t);
      if (P.sky) SU.uSky.value.copy(P.sky).lerp(env.fog.color, 0.25 + m * 0.5); else SU.uSky.value.copy(env.fog.color);
      SU.uRefl.value = 0.32 + 0.33 * m;
    }
  }
  // the fish: the schools within 46 m of the camera, by day and night (dimmer); Citadel's only
  if (W260.fish.length && out) {
    const cam = G.camera.position, FU = W260.fishMat.uniforms;
    FU.uTime.value = env.time;
    const h = G.hero?.pos; if (h) FU.uHero.value.set(h.x, h.y, h.z);
    FU.uTint.value.copy(U.uShallow.value);
    FU.uLit.value.setScalar(lit);
    FU.uAlpha.value = 0.85 * (1 - 0.5 * rain);
    let shown = 0;
    for (const f of W260.fish) { f.mesh.visible = Math.hypot(f.x - cam.x, f.z - cam.z) < 46 && shown < 3; if (f.mesh.visible) shown++; }
  }
  // VISUAL-286: the schools of the region's sea he is at (placed the first time), tinted by its own shallows
  if (V286.on && seas && W260.fishMat && W260.fishRoot?.parent) {
    const cam = G.camera.position, FU = W260.fishMat.uniforms;
    let shown = 0;
    for (const s of W260.surfaces) {
      if (s.R !== G.room) continue;
      if (!s.fish) placeSeaFish(s, G);
      for (const f of s.fish) {
        f.mesh.visible = shown < 3 && Math.hypot(f.x - cam.x, f.z - cam.z) < 46;
        if (!f.mesh.visible) continue;
        if (!shown) {
          FU.uTime.value = env.time; FU.uTint.value.copy(s.U.uShallow.value); FU.uLit.value.setScalar(lit); FU.uAlpha.value = 0.85 * (1 - 0.5 * rain);
          const h = G.hero?.pos; if (h) FU.uHero.value.set(h.x, h.y, h.z);
        }
        shown++;
      }
    }
  }
};
