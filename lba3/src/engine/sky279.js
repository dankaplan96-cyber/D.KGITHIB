// SKY-279 (PLAN-NEXT stage 3: Zeelich's sky and the sky's polish). Over SKY-261's dome (sky261.js), under its switch:
// the same states, the same light on the world, one dome program (this one replaces SKY-261's, it is not added).
//   - CLOUDS less blobby: the cloud ceiling's texture (LBA2's soft round puffs) eroded by a second, finer read of itself
//     drifting a little faster (the edges break up, the puffs lose their round outlines), a wider, softer edge, and
//     shaded by their depth: thick middles in the hour's shade, thin rims bright; their undersides take the low sun's
//     colour at dawn and sunset (lit from below), cooler away from it
//   - CIRRUS: thin high streaks (the same texture stretched), lit by the hour (gold at dawn, rose at Zeelich's dusk)
//   - Twinsun's DAWN: a warm band over the horizon (gold by the sun, rose round), a morning haze lying higher, and a
//     MIST over the sea: one flat disc a hand over the water round the camera, thin by the camera and thickest
//     where one looks along the sea (MIST below; dawn and the early morning only, Citadel's sea in the open air)
//   - Twinsun's NOON: the zenith a deeper blue (overhead: the title, flights; the water keeps today's), soft cumulus
//     on the horizon (rounded tops in the sun, flat bluish bases), the islands on the horizon as hills, not slabs, and
//     gone when the camera is high (the title: they floated over the haze)
//   - ZEELICH's own sky: one sun and its lilac moon (as lightsky.js has them; no new bodies), its violet zenith (the
//     water reads it: WATER-265's harbour sea under the hour), rose and violet dusks with lit cirrus, layered clouds
//     overhead (its ceiling lit rose at dusk), a warm rose band at dawn and dusk, stars at night tinted lilac with a
//     faint rose-violet glow along the galaxy
// Cost (the report, tests/sky261.mjs): the dome's texture reads a sky pixel: SKY-261 2 (ceiling) + 2 (banks) + 1
// (galaxy, at night); now + 1 (the ceiling's detail) + 1 (cirrus, where an hour has it), a few dozen ALU more. One more
// program (the mist's, warmed at load) and one draw at dawn and in the early morning on Citadel. No texture, no render
// target, no light. Low and the 1997 look: today's dome (sky261.js sync). `?sky279=old`: SKY-261's sky exactly.
import * as THREE from 'three';
import { LSKY, SKYU } from './lightsky.js';
import { warmMaterial } from './warmup.js';

const Q = typeof location !== 'undefined' ? location.search : '';
export const SKY279 = { on: LSKY.on && !/[?&]sky261=old\b/.test(Q) && !/[?&]sky279=old\b/.test(Q), mist: null, mistK: 0 };
const C = (h) => new THREE.Color(h);
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// [deep zenith rgb, k] [cirrus rgb, k] [cumulus, erosion, islands' height fade, the banks' dusk silhouettes] [warm band rgb, k] [glow by the galaxy rgb, k]
if (SKY279.on) SKYU.uLsSkyD = { value: new Float32Array(20) };

// ------------------------------------------------------------------------------------------------ the hours
// deep: the zenith overhead (k: how far, above ~10°); cir: the cirrus's colour and amount; cum: the horizon's clouds as
// cumulus (0: SKY-261's bank); sil: the horizon's banks away from the low sun as darker silhouettes (their layers
// read against the evening sky; rose rims towards the sun); ero: the erosion; warm: the band over the horizon; neb: the glow along the galaxy;
// sea: the sea mist; cover: the cloud ceiling's cover on Zeelich (its dome had none); zen: Zeelich's zenith (also the
// water's), over lightsky.js's; band, lit, shade: SKY-261's low band and the clouds' lit side and shade, retuned for the hour
const Y = (o = {}) => ({ deep: C('#000000'), deepK: 0, cir: C('#ffffff'), cirK: 0, cum: 0, sil: 0, ero: 1, warm: C('#ffffff'), warmK: 0, neb: C('#000000'), nebK: 0, sea: 0, cover: 0, zen: null, zenK: 0, band: null, bandK: 1, lit: null, litK: 1, shade: null, shadeK: 1, ...o });
const P = (o) => { for (const k of ['deep', 'cir', 'warm', 'neb', 'zen', 'band', 'lit', 'shade']) if (typeof o[k] === 'string') o[k] = C(o[k]); return Y(o); };
export const TW279 = {
  noon: P({ deep: '#2f6fc8', deepK: 0.55, cir: '#ffffff', cirK: 0.18, cum: 1 }),
  morning: P({ deep: '#3d78c8', deepK: 0.4, cir: '#fff2e2', cirK: 0.3, cum: 0.6, warm: '#ffe6c4', warmK: 0.22, sea: 0.4 }),
  golden: P({ deep: '#3a66b4', deepK: 0.25, cir: '#ffd6a0', cirK: 0.35, cum: 0.35 }),
  sunset: P({ cir: '#ffa070', cirK: 0.4, sil: 0.25 }),
  dusk: P({ cir: '#f09aa0', cirK: 0.3, warm: '#f0a080', warmK: 0.18, sil: 0.35 }),
  night: P({ nebK: 0 }),
  dawn: P({ deep: '#4a5a9c', deepK: 0.3, cir: '#ffc89c', cirK: 0.5, warm: '#ffc68a', warmK: 0.85, sea: 1, band: '#c898b0', bandK: 0.7, lit: '#ffd2a8', litK: 0.6, shade: '#8a7a9e', shadeK: 0.5 }),
};
export const ZE279 = {
  noon: P({ deep: '#8e84d4', deepK: 0.5, cir: '#fff4fa', cirK: 0.35, cover: 0.04, cum: 0.5, zen: '#9c90d6', zenK: 0.5 }),
  morning: P({ deep: '#8a86d4', deepK: 0.4, cir: '#ffeef4', cirK: 0.4, cover: 0.05, cum: 0.5, warm: '#ffd8e4', warmK: 0.2, zen: '#9890d4', zenK: 0.4 }),
  golden: P({ deep: '#7a68b8', deepK: 0.35, cir: '#ffd0dc', cirK: 0.45, cover: 0.06, cum: 0.5, warm: '#ffc8c8', warmK: 0.2 }),
  sunset: P({ deep: '#3a2466', deepK: 0.4, cir: '#ff98b8', cirK: 0.6, cover: 0.08, cum: 0.45, sil: 0.45, warm: '#ff9ab0', warmK: 0.3, zen: '#3a2264', zenK: 0.4, shade: '#6a3c7a', shadeK: 0.7 }),
  dusk: P({ deep: '#1c1450', deepK: 0.55, cir: '#f08ab8', cirK: 0.55, cover: 0.06, cum: 0.45, sil: 0.65, warm: '#e88aa8', warmK: 0.4, neb: '#a060b0', nebK: 0.25, zen: '#2a1c5e', zenK: 0.5, lit: '#ffa8c4', litK: 0.6, shade: '#5a3a80', shadeK: 0.7 }),
  night: P({ deep: '#0a0628', deepK: 0.5, cir: '#6a5c98', cirK: 0.2, cover: 0.04, cum: 0.4, sil: 0.4, neb: '#a868c0', nebK: 0.6, zen: '#120c38', zenK: 0.4 }),
  dawn: P({ deep: '#3a3078', deepK: 0.4, cir: '#ffb0c8', cirK: 0.55, cover: 0.06, cum: 0.45, warm: '#ffb4b4', warmK: 0.6, neb: '#a060b0', nebK: 0.1, shade: '#86689e', shadeK: 0.5 }),
};
// Zeelich's lilac moon a little lower than SKY-261's (5°: at the play camera's top edge, cut in half): about 3°
export const MOON279 = { zeelich: [new THREE.Vector3(0.55, 0.05, -0.82).normalize(), C('#ecdcff')] };
// the frame's blend of the two states lightsky.js blends (F.an, F.bn, F.t): no allocation
const YF = { deep: new THREE.Color(), cir: new THREE.Color(), warm: new THREE.Color(), neb: new THREE.Color(), zen: new THREE.Color(), band: new THREE.Color(), lit: new THREE.Color(), shade: new THREE.Color(), bandK: 0, litK: 0, shadeK: 0, deepK: 0, cirK: 0, cum: 0, ero: 0, warmK: 0, nebK: 0, sea: 0, cover: 0, zenK: 0 };
const OPT = ['zen', 'band', 'lit', 'shade'], COLS = ['deep', 'cir', 'warm', 'neb'], NUMS = ['deepK', 'cirK', 'cum', 'sil', 'ero', 'warmK', 'nebK', 'sea', 'cover'];
function blendY(T) {
  const F = LSKY.F, a = T[F.an] || T.noon, b = T[F.bn] || T.noon, t = F.t || 0;
  for (const k of COLS) YF[k].copy(a[k]).lerp(b[k], t);
  for (const k of NUMS) YF[k] = a[k] + (b[k] - a[k]) * t;
  // (the optional slots: a state without its own counts as 0 for it)
  for (const k of OPT) {
    const ka = a[k] ? a[k + 'K'] : 0, kb = b[k] ? b[k + 'K'] : 0;
    YF[k + 'K'] = ka + (kb - ka) * t;
    if (a[k] || b[k]) { YF[k].copy(a[k] || b[k]); if (a[k] && b[k]) YF[k].lerp(b[k], t); }
  }
  return YF;
}

// ------------------------------------------------------------------------------------------------ the dome
// SKY-261's program with the changes above (each replaced passage must be found: a mismatch throws at load)
const rep = (s, a, b) => { if (!s.includes(a)) throw new Error('SKY-279: dome passage not found: ' + a.slice(0, 60)); return s.replace(a, b); };
export function dome279(FS) {
  let s = FS;
  s = rep(s, 'uniform vec4 uLsSkyC[ 4 ];', 'uniform vec4 uLsSkyC[ 4 ]; uniform vec4 uLsSkyD[ 5 ];');
  // the deep zenith overhead, the warm band over the horizon (gold by the sun, rose round it; above the haze line)
  s = rep(s, `  // the low sun's glow along the horizon: white-gold at the sun, orange, red further round, hugging the horizon
  vec3 s2 = normalize( uLsSky[ 2 ].xyz );
  float sa = dot( normalize( d.xz + vec2( 1e-5 ) ), normalize( s2.xz + vec2( 1e-5 ) ) ) * 0.5 + 0.5;   // 1 at the sun's bearing`,
  `  vec4 D0 = uLsSkyD[ 0 ], D1 = uLsSkyD[ 1 ], D2 = uLsSkyD[ 2 ], D3 = uLsSkyD[ 3 ], D4 = uLsSkyD[ 4 ];
  col = mix( col, D0.rgb, D0.w * smoothstep( 0.12, 0.9, h ) );
  // the low sun's glow along the horizon: white-gold at the sun, orange, red further round, hugging the horizon
  vec3 s2 = normalize( uLsSky[ 2 ].xyz );
  float sa = dot( normalize( d.xz + vec2( 1e-5 ) ), normalize( s2.xz + vec2( 1e-5 ) ) ) * 0.5 + 0.5;   // 1 at the sun's bearing
`);
  // the galaxy's glow (Zeelich's rose-violet) and its stars tinted
  s = rep(s, `      col += vec3( 0.5, 0.52, 0.78 ) * gb * ( 0.04 + 0.08 * gt ) * sk;`,
  `      col += vec3( 0.5, 0.52, 0.78 ) * gb * ( 0.04 + 0.08 * gt ) * sk;
      col += D4.rgb * D4.w * gb * ( 0.05 + 0.12 * gt * gt ) * sk;`);
  // the cloud ceiling: eroded by a finer read of itself, a softer edge, shaded by its depth, the undersides lit by the
  // low sun; high cirrus first (behind it)
  s = rep(s, `  vec2 uv = d.xz / ( h + 0.12 ) * 0.32 + uOff;
  float t0 = texture2D( uTex, uv ).r;
  float th0 = 0.58 - uCover * 0.42, th1 = 0.95 - uCover * 0.3;
  float cl = smoothstep( th0, th1, t0 ) * smoothstep( 0.03, 0.25, h );`,
  `  float tm2 = uLsSkyB[ 3 ].x;
  if ( D1.w > 0.004 ) {
    vec2 cu = d.xz / ( h + 0.3 ) * vec2( 0.09, 0.7 ) + vec2( uOff.x * 0.5 + 0.13, uOff.y * 0.3 );
    float ci = texture2D( uTex, cu ).r;
    ci = smoothstep( 0.66, 0.97, ci ) * smoothstep( 0.012, 0.09, h ) * D1.w;   // (low enough to show in the play camera's strip)
    col = mix( col, D1.rgb * ( 0.9 + 0.25 * pow( sd, 4.0 ) ), ci * 0.55 );
  }
  vec2 uv = d.xz / ( h + 0.12 ) * 0.32 + uOff;
  float t0 = texture2D( uTex, uv ).r;
  float tD = texture2D( uTex, uv * 2.9 + vec2( 0.37, 0.61 ) + vec2( tm2 * 0.0011, - tm2 * 0.0006 ) ).r;
  float th0 = 0.58 - uCover * 0.42, th1 = 0.95 - uCover * 0.3;
  float dn = t0 - ( 1.0 - tD ) * 0.38 * D2.y;   // (the fine read eats into the edges: no round outlines)
  float cl = smoothstep( th0 - 0.04, th1, dn ) * smoothstep( 0.03, 0.25, h );
  float thick = smoothstep( th0 + 0.05, 1.0, dn );`);
  s = rep(s, `    vec3 cc = mix( mix( C2.rgb, C1.rgb, 0.45 ), C1.rgb, lit );`,
  `    vec3 cc = mix( mix( C2.rgb, C1.rgb, 0.45 ), C1.rgb, lit );
    cc = mix( cc, mix( C2.rgb, C1.rgb, 0.2 ), thick * 0.45 );   // (the thick middles in the shade, the thin rims bright)
    cc = mix( cc, mix( C1.rgb, uLsSkyB[ 0 ].rgb, 0.55 ) * 1.05, clamp( gk * ( 0.25 + 0.75 * pow( sa, 3.0 ) ) * ( 0.45 + 0.55 * thick ) * 0.85, 0.0, 1.0 ) );   // (the undersides lit by the low sun)`);
  // the horizon's clouds as cumulus by day: rounded tops lit, flat bases in the shade (the same texture round the horizon
  // as SKY-261's, 13 whole repeats: no seam where the angle wraps, nothing sliding as the hour changes)
  s = rep(s, `    float b0 = textureLod( uTex, vec2( az * 13.0 + uOff.x * 0.25, h * 6.0 + 0.21 ), 0.0 ).r;   // (LOD 0: as the galaxy's)
    bank = smoothstep( 0.4 - uCover * 0.3, 0.62 - uCover * 0.25, b0 - h * 3.0 ) * smoothstep( 0.0015, 0.012, h ) * C3.w;`,
  `    float az2 = az * 13.0, hs = 6.0;
    float b0 = textureLod( uTex, vec2( az2 + uOff.x * 0.25, h * hs + 0.21 ), 0.0 ).r;   // (LOD 0: as the galaxy's)
    bank = smoothstep( 0.4 - uCover * 0.3, mix( 0.62, 0.5, D2.x ) - uCover * 0.25, b0 - h * mix( 3.0, 5.5, D2.x ) ) * smoothstep( 0.0015, mix( 0.012, 0.006, D2.x ), h ) * C3.w;`);
  s = rep(s, `      float b1 = textureLod( uTex, vec2( az * 13.0 + uOff.x * 0.25, h * 6.0 + 0.21 + 0.05 ), 0.0 ).r;
      float lit = clamp( 0.3 + ( b0 - b1 ) * 2.4 + 0.55 * pow( sa, 4.0 ) * gk, 0.0, 1.0 );`,
  `      float b1 = textureLod( uTex, vec2( az2 + uOff.x * 0.25, h * hs + 0.21 + 0.05 ), 0.0 ).r;
      float lit = clamp( 0.3 + ( b0 - b1 ) * 2.4 + 0.55 * pow( sa, 4.0 ) * gk, 0.0, 1.0 );
      lit = mix( lit, clamp( 0.25 + h * 40.0 + ( b0 - b1 ) * 1.5, 0.0, 1.0 ), D2.x * 0.7 );   // (cumulus: their tops in the sun, the bases flat and blue-grey)
      lit *= 1.0 - D2.w * ( 1.0 - pow( sa, 3.0 ) ) * 0.75;   // (the evening: away from the sun, silhouettes)`);
  // the stars: tinted by the galaxy's glow's colour where it has one (Zeelich's lilac)
  s = rep(s, `  col += st * hide;`, `  col += st * hide * mix( vec3( 1.0 ), 0.55 + D4.rgb * 1.4, min( D4.w, 1.0 ) * 0.6 );`);
  // the islands: hills (rounded), not flat-topped; gone when the camera is high over the sea (the title)
  s = rep(s, `  if ( C3.y > 0.01 ) {
    float n = lsNP( az * 14.0, 14.0 ) * 0.65 + lsNP( az * 41.0 + 0.5, 41.0 ) * 0.35;
    float top = smoothstep( 0.45, 0.82, n ) * 0.016 + smoothstep( 0.68, 0.95, n ) * 0.009;`,
  `  if ( C3.y * D2.z > 0.01 ) {
    float n = lsNP( az * 14.0, 14.0 ) * 0.62 + lsNP( az * 41.0 + 0.5, 41.0 ) * 0.28 + lsNP( az * 97.0 + 0.3, 97.0 ) * 0.1;
    float top = pow( smoothstep( 0.42, 0.9, n ), 1.6 ) * 0.022;`);
  s = rep(s, `    col = mix( col, mix( uHorizon, uZenith, 0.5 ) * 0.72, isl * 0.42 );`, `    col = mix( col, mix( uHorizon, uZenith, 0.5 ) * 0.72, isl * 0.42 * D2.z );`);
  // the warm band over the horizon (over the haze; the horizon line itself stays the fog's colour)
  s = rep(s, `  gl_FragColor = vec4( col, 1.0 );`, `  if ( D3.w > 0.001 ) {
    float wb = exp( - h * 7.0 ) * smoothstep( 0.001, 0.014, h ) * ( 0.4 + 0.6 * sa * sa );
    col = mix( col, mix( D3.rgb, mix( D3.rgb, vec3( 1.0, 0.86, 0.6 ), 0.55 ), pow( sa, 6.0 ) ), clamp( D3.w * wb, 0.0, 1.0 ) );
  }
  gl_FragColor = vec4( col, 1.0 );`);
  return s;
}

// ------------------------------------------------------------------------------------------------ the sea mist
// one flat disc a hand over the sea round the camera; thin near the camera (the play area stays clear), thickest where
// one looks along the water, its wisps the cloud texture drifting slowly; fog off (it fades into the haze itself)
const MIST_R = 260;
const MIST_VS = /* glsl */`
varying vec3 vW;
void main() { vec4 wp = modelMatrix * vec4( position, 1.0 ); vW = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const MIST_FS = /* glsl */`
uniform vec3 uCol; uniform float uK, uT; uniform sampler2D uTex;
varying vec3 vW;
void main() {
  vec3 v = vW - cameraPosition;
  float dist = length( v.xz ), graze = 1.0 - abs( v.y ) / max( length( v ), 1e-3 );
  float n = texture2D( uTex, vW.xz * 0.0045 + vec2( uT * 0.0018, uT * 0.0007 ) ).r * 0.6 + texture2D( uTex, vW.xz * 0.013 - vec2( uT * 0.003, 0.0 ) ).r * 0.4;
  float a = uK * ( 0.2 + 0.8 * smoothstep( 0.55, 0.9, n ) ) * smoothstep( 12.0, 50.0, dist ) * ( 1.0 - smoothstep( ${(MIST_R * 0.7).toFixed(1)}, ${MIST_R.toFixed(1)}, dist ) ) * graze * graze;
  gl_FragColor = vec4( uCol, clamp( a, 0.0, 0.85 ) );
  #include <colorspace_fragment>
}`;
// (made at load and warmed with the beam's; its texture, the cloud ceiling's, given when the mesh is made)
const MIST_MAT = SKY279.on ? warmMaterial(new THREE.ShaderMaterial({
  name: 'mist279', uniforms: { uCol: { value: new THREE.Color() }, uK: { value: 0 }, uT: { value: 0 }, uTex: { value: null } }, vertexShader: MIST_VS, fragmentShader: MIST_FS,
  transparent: true, depthWrite: false, fog: false, toneMapped: false,
})) : null;
// the mesh: from sky261.js's sync (LS.attach, at load)
SKY279.prepare = (env) => {
  if (!SKY279.on || SKY279.mist || !env?.clouds?.parent || !env.cloudTex) return;
  MIST_MAT.uniforms.uTex.value = env.cloudTex;
  const m = SKY279.mist = new THREE.Mesh(new THREE.CircleGeometry(MIST_R, 40).rotateX(-Math.PI / 2), MIST_MAT);
  m.name = 'mist279'; m.userData.keep = true; m.userData.noShadow = true; m.userData.lsSkip = true; m.frustumCulled = false; m.renderOrder = 3; m.castShadow = m.receiveShadow = false; m.visible = false; m.matrixAutoUpdate = false;
  env.clouds.parent.add(m);
};

// ------------------------------------------------------------------------------------------------ the frame
// from sky261.js's hook (active only): keep = the hour's own weight (no weather), eve (Ballastra's evening dome), wc the
// weather's cover, sh: in the open and not in a film
const _c = new THREE.Color();
SKY279.frame = (G, env, world, keep, eve, wc, sh) => {
  const Y = blendY(world === 'zeelich' ? ZE279 : TW279), D = SKYU.uLsSkyD.value, SU = env.skyU;
  D[0] = Y.deep.r; D[1] = Y.deep.g; D[2] = Y.deep.b; D[3] = Y.deepK * keep;
  D[4] = Y.cir.r; D[5] = Y.cir.g; D[6] = Y.cir.b; D[7] = Y.cirK * keep;
  // the islands go when the camera is higher than play takes it (34 m and up; the title flies at 42 m: they floated over
  // the haze); the erosion eased off under cloud and rain, so the overcast stays whole
  const camY = G.camera?.position?.y ?? 0;
  D[8] = Y.cum * keep; D[9] = Y.ero * (1 - wc); D[10] = 1 - smooth((camY - 34) / 7); D[11] = Y.sil * keep;
  D[12] = Y.warm.r; D[13] = Y.warm.g; D[14] = Y.warm.b; D[15] = Y.warmK * keep;
  D[16] = Y.neb.r; D[17] = Y.neb.g; D[18] = Y.neb.b; D[19] = Y.nebK * eve * (1 - wc);
  const K = SKYU.uLsSkyC.value;
  for (let i = 0; i < 3; i++) {
    const c = i === 0 ? Y.band : i === 1 ? Y.lit : Y.shade, w = (i === 0 ? Y.bandK : i === 1 ? Y.litK : Y.shadeK) * keep, o = i * 4;
    if (w > 0) { K[o] += (c.r - K[o]) * w; K[o + 1] += (c.g - K[o + 1]) * w; K[o + 2] += (c.b - K[o + 2]) * w; }
  }
  if (world === 'zeelich' && env.region) {
    // Zeelich's own sky: layered clouds overhead, its violet zenith (the water's reflection reads it too)
    SU.uCover.value = Math.max(SU.uCover.value, Y.cover);
    if (Y.zenK > 0) SU.uZenith.value.lerp(Y.zen, Y.zenK * keep);
  }
  // the sea mist (Citadel's sea, in the open air, not in a film)
  const M = SKY279.mist;
  const k = SKY279.mistK = sh && world === 'twinsun' && !env.region && env.water?.visible ? Y.sea * (1 - 0.6 * wc) : 0;
  if (M) {
    M.visible = k > 0.01;
    if (M.visible) {
      const cp = G.camera.position, U = M.material.uniforms;
      M.position.set(cp.x, (env.water.position.y || 0) + 0.45, cp.z); M.updateMatrix();
      U.uK.value = 0.7 * k; U.uT.value = env.time;
      U.uCol.value.copy(env.fog.color).lerp(_c.setRGB(1, 0.94, 0.88), 0.5);
    }
  }
};
SKY279.off = () => { if (SKY279.mist) SKY279.mist.visible = false; SKY279.mistK = 0; };
