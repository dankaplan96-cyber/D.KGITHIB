// SKY-261 (P261 + P245; the user, 1.12: "the sky is still bland"; the reference: another fan remake's warm graded
// sunset with a soft sun and glitter on the sea, a deep starry night). Our own sky over P201's (lightsky.js): the same
// dome, the same states and their light on the world, the same uniforms the water reads (WATER-260 follows it); only
// the dome's picture is new, and Citadel's lighthouse turns its beam at night.
//
// What the play camera sees of the sky is a strip a few degrees high over the horizon (Near: its top edge ~6° up), so
// that is where the work is:
//   - a GRADED sky: the horizon (the fog's colour, so the land and the sea still meet it) → the hour's own low-sky band
//     within the first few degrees → the zenith; the low sun's glow hugging the horizon, white-gold by the sun, orange,
//     then red away from it; at dawn and in the blue hour a rose band opposite the sun (the anti-twilight arch)
//   - a soft SUN disc with a darker, deeper-coloured limb, a halo and a wide glare
//   - a distant CLOUD BANK along the horizon (the cloud ceiling's own texture wrapped round the horizon): its tops and
//     its sun side lit by the sun's colour, its base in the hour's shade — at sunset dusky violet with fiery rims; the
//     ceiling overhead (the title, flights, films) lit the same way, its undersides warm at sunset
//   - Twinsun's EMERALD MOON low in the north-east (where P201 put it, a little lower): a pale green ghost by day, bright at night with its
//     seas, a gibbous phase and a halo; Zeelich keeps its lilac moon, lowered into the view
//   - a deep NIGHT: two layers of stars down to the horizon (many faint, a few bright, warm and cool, a gentle twinkle)
//     and a faint band of the galaxy; distant ISLAND silhouettes on Twinsun's horizon (P245); a thin MIST over the
//     horizon at dawn; in the rain, darker banks and rain shafts on the horizon
//   - the LIGHTHOUSE's turning beam at night (Citadel): two soft additive cones from the lantern, one draw, fading along
//     their length and at their edges; the lantern glows and its light reaches the headland (world.js reads `night`)
// Per world: Twinsun's hours (dawn, morning, noon, golden hour, sunset, the blue hour, night) and Zeelich's own lavender,
// rose and indigo palette, as rich. Ballastra (ISLES-204) takes Twinsun's, faded in with its evening dome.
//
// Cost: the dome's program is replaced (not added), one more program (the beam's, warmed at load), one draw at night
// near Citadel (the beam), no texture, no render target, no light. The dome's pixels: 3–4 reads of the cloud texture
// (one before), a few dozen ALU. Low and the 1997 look: exactly today's sky (the dome's old program, no beam).
// `?sky261=old`: the old sky everywhere (as before this change). Nothing allocated a frame.
import * as THREE from 'three';
import { LSKY, SKYU, SKY_FS } from './lightsky.js';
import { warmMaterial } from './warmup.js';
import { shownKey } from './low613.js';
import { skyBranch613 } from './branch613.js';   // (SHADER-BRANCH: the cloud ceiling's and the cirrus's reads out of the flattened branches; `?shbranch=old`)
import { SKY279, dome279, MOON279 } from './sky279.js';   // (SKY-279: Zeelich's own sky, the dawn and the noon, softer clouds, the sea mist; `?sky279=old`: this file's sky exactly)
import { V286, dome286 } from './visual286.js';   // (VISUAL-286: the rain shafts on the horizon, in the dome; `?visual286=old`: none)

const Q = typeof location !== 'undefined' ? location.search : '';
export const SKY261 = { on: LSKY.on && !/[?&]sky261=old\b/.test(Q), active: false, beam: null, night: 0 };
LSKY.s261 = SKY261;
SKY261.s279 = SKY279;
const C = (h) => new THREE.Color(h);
const D2R = Math.PI / 180;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// the dome's extra uniform: [band rgb, anti-twilight] [cloud lit rgb, silver lining] [cloud shade rgb, mist]
// [moon by day, islands, galaxy, horizon clouds]
SKYU.uLsSkyC = { value: new Float32Array(16) };
if (V286.on) SKYU.uLsSkyE = { value: new Float32Array(4) };   // (VISUAL-286: [rain shafts, fog's fade, drift, slant])

// ------------------------------------------------------------------------------------------------ the hours
// band: the low sky's colour over the haze (a few degrees up); lit, shade: the clouds' sun side and their shade (their
// undersides, seen from below); silver: the lining round the sun; belt: the rose anti-twilight band; mist: the dawn's
// haze over the horizon; day: the moon by day; isl: the islands on the horizon; gal: the galaxy; bank: the clouds on
// the horizon
const X = (band, lit, shade, o = {}) => ({ band: C(band), lit: C(lit), shade: C(shade), silver: 0.3, belt: 0, mist: 0, day: 0, isl: 0, gal: 0, bank: 0.5, ...o });
const TW = {
  noon: X('#7cb4ec', '#ffffff', '#b8c8e0', { silver: 0.2, day: 0.32, isl: 0.75, bank: 0.55 }),
  morning: X('#86b8ec', '#fff4e4', '#c2c6dc', { silver: 0.35, mist: 0.35, day: 0.3, isl: 0.7, bank: 0.6 }),
  golden: X('#a8b8d2', '#ffe2b0', '#b4a4b8', { silver: 0.6, day: 0.36, isl: 0.75, bank: 0.65 }),
  sunset: X('#b0566c', '#ffa860', '#5c3458', { silver: 1, belt: 0.15, day: 0.45, isl: 0.8, bank: 0.85 }),
  dusk: X('#4c4a8a', '#f08a84', '#3a3060', { silver: 0.55, belt: 0.55, isl: 0.65, gal: 0.25, bank: 0.7 }),
  night: X('#16224e', '#55648e', '#141a34', { silver: 0.2, isl: 0.55, gal: 0.9, bank: 0.45 }),
  dawn: X('#8470b0', '#ffc2a8', '#74648e', { silver: 0.75, belt: 0.45, mist: 1, day: 0.2, isl: 0.6, gal: 0.15, bank: 0.7 }),
};
const ZE = {
  noon: X('#b4a8ec', '#fff6fb', '#d4c6e8', { silver: 0.25, day: 0.3, bank: 0.5 }),
  morning: X('#b0acec', '#fff0f4', '#d0c8e6', { silver: 0.35, mist: 0.3, day: 0.28, bank: 0.55 }),
  golden: X('#c4a6d8', '#ffe0e8', '#bca0c4', { silver: 0.6, day: 0.32, bank: 0.6 }),
  sunset: X('#b05c98', '#ffb0c4', '#5e3468', { silver: 1, belt: 0.2, day: 0.4, bank: 0.85 }),
  dusk: X('#52408c', '#f09ab8', '#3c2c62', { silver: 0.55, belt: 0.55, gal: 0.3, bank: 0.7 }),
  night: X('#1e1650', '#6a5c98', '#1a1436', { silver: 0.2, gal: 1, bank: 0.45 }),
  dawn: X('#8c6cb8', '#ffbcd0', '#7a6094', { silver: 0.75, belt: 0.45, mist: 0.9, day: 0.2, gal: 0.15, bank: 0.7 }),
};
// the moons (in the play camera's view: a few degrees over the horizon). Twinsun's Emerald Moon where P201 put it (in
// the north-east, over the town from the harbour; the title's night sky), a little lower; Zeelich's lilac moon, lowered
const MOON = {
  twinsun: [new THREE.Vector3(0.6, 0.08, -0.79).normalize(), C('#a6f0c4')],
  zeelich: [new THREE.Vector3(0.55, 0.09, -0.82).normalize(), C('#ecdcff')],
};

// the frame's blend of the two states lightsky.js blends (its F.an, F.bn, F.t): no allocation
const XF = { band: new THREE.Color(), lit: new THREE.Color(), shade: new THREE.Color(), silver: 0, belt: 0, mist: 0, day: 0, isl: 0, gal: 0, bank: 0 };
const NUM = ['silver', 'belt', 'mist', 'day', 'isl', 'gal', 'bank'];
function blendX(T) {
  const F = LSKY.F, a = T[F.an] || T.noon, b = T[F.bn] || T.noon, t = F.t || 0;
  XF.band.copy(a.band).lerp(b.band, t); XF.lit.copy(a.lit).lerp(b.lit, t); XF.shade.copy(a.shade).lerp(b.shade, t);
  for (const k of NUM) XF[k] = a[k] + (b[k] - a[k]) * t;
  return XF;
}

// ------------------------------------------------------------------------------------------------ the dome
export const SKY261_FS = /* glsl */`
uniform vec3 uHorizon, uZenith, uCloud; uniform sampler2D uTex; uniform vec2 uOff; uniform float uCover;
uniform vec4 uLsSky[ 4 ]; uniform vec4 uLsSkyB[ 4 ]; uniform vec4 uLsSkyC[ 4 ];
varying vec3 vDir;
float lsH3( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
float lsH1( float x ) { return fract( sin( x * 127.1 + 3.7 ) * 43758.5453 ); }
// periodic value noise round the horizon (n cells a turn: no seam where the angle wraps)
float lsNP( float x, float n ) { float i = floor( x ), f = fract( x ); f = f * f * ( 3.0 - 2.0 * f ); return mix( lsH1( mod( i, n ) ), lsH1( mod( i + 1.0, n ) ), f ); }
// a soft sun: the disc, its limb darker and deeper in colour, a halo and a wide glare
vec3 lsSun( vec3 d, vec4 s, vec4 c, out float disc ) {
  disc = 0.0;
  if ( c.w <= 0.001 ) return vec3( 0.0 );
  float a = acos( clamp( dot( d, normalize( s.xyz ) ), -1.0, 1.0 ) ) * 57.29578, r = s.w, q = clamp( a / r, 0.0, 1.0 );
  disc = ( 1.0 - smoothstep( 0.84, 1.0, a / r ) ) * c.w;
  float halo = exp( - a / ( r * 1.1 ) ) * 0.55 + exp( - a / ( r * 4.0 ) ) * 0.22 + exp( - a / ( r * 14.0 ) ) * 0.1;
  return c.rgb * halo * c.w;   // (the halo, added; the disc's cover in disc, laid over in its own colour)
}
// the disc's own colour: a white-gold core, the limb deeper in the sun's colour
vec3 lsDiscCol( vec3 d, vec4 s, vec4 c ) {
  float q = clamp( acos( clamp( dot( d, normalize( s.xyz ) ), -1.0, 1.0 ) ) * 57.29578 / s.w, 0.0, 1.0 );
  return mix( mix( c.rgb, vec3( 1.0, 0.6, 0.28 ), 0.5 ), mix( vec3( 1.0, 0.9, 0.62 ), vec3( 1.0, 0.97, 0.88 ), c.g ), 0.9 * ( 1.0 - q * q * q ) ) * 1.06;   // (a low red sun's core golden, a high white sun's white)
}
void main() {
  vec3 d = normalize( vDir );
  float h = max( d.y, 0.0 ), az = atan( d.z, d.x ) * 0.15915 + 0.5;   // (az: 0..1 round the horizon)
  vec4 C0 = uLsSkyC[ 0 ], C1 = uLsSkyC[ 1 ], C2 = uLsSkyC[ 2 ], C3 = uLsSkyC[ 3 ];
  // the graded sky: the horizon → the hour's low band within a few degrees → the zenith
  vec3 col = mix( uHorizon, C0.rgb, smoothstep( 0.0, 0.05, h ) );
  col = mix( col, uZenith, smoothstep( 0.05, 0.62, pow( h, 0.85 ) ) );
  // the low sun's glow along the horizon: white-gold at the sun, orange, red further round, hugging the horizon
  vec3 s2 = normalize( uLsSky[ 2 ].xyz );
  // (ORDER-97, the black square: two unit vectors' dot can come out a hair past ±1, so sa a hair under 0 or over 1, and
  //  pow( sa, n ) / pow( 1.0 - sa, 2.5 ) then took a negative base: NaN on D3D (exp2( n * log2( x ) )), one pixel at the
  //  sun's exact bearing or its opposite, at dusk on Ballastra's horizon about once in 36 s on the GTX; the bloom spread it
  //  and its guard turned it black. Clamped: the same value everywhere else)
  float sa = clamp( dot( normalize( d.xz + vec2( 1e-5 ) ), normalize( s2.xz + vec2( 1e-5 ) ) ) * 0.5 + 0.5, 0.0, 1.0 );   // 1 at the sun's bearing
  float low = exp( - h * 7.0 ), sd = max( dot( d, s2 ), 0.0 );
  float gk = uLsSkyB[ 0 ].w;
  vec3 gc = mix( uLsSkyB[ 0 ].rgb, mix( uLsSky[ 3 ].rgb, vec3( 1.0, 0.8, 0.48 ), 0.6 ), pow( sa, 14.0 ) * low * clamp( uLsSky[ 3 ].w * 1.5, 0.0, 1.0 ) );
  col = mix( col, gc, clamp( gk * ( ( pow( sa, 3.0 ) * 0.7 + pow( sa, 16.0 ) * 0.45 ) * low + pow( sd, 10.0 ) * 0.3 ), 0.0, 1.0 ) );
  // the anti-twilight: a rose band opposite the low sun, over a darker blue (the world's shadow) at the horizon
  if ( C0.w > 0.01 ) {
    float anti = pow( 1.0 - sa, 2.5 ) * C0.w;
    col = mix( col, mix( uLsSkyB[ 0 ].rgb, vec3( 0.93, 0.62, 0.72 ), 0.6 ), anti * smoothstep( 0.01, 0.05, h ) * ( 1.0 - smoothstep( 0.07, 0.26, h ) ) * 0.55 );
    col = mix( col, uZenith * 0.85, anti * ( 1.0 - smoothstep( 0.0, 0.03, h ) ) * 0.3 );
  }
  // the night: stars in two layers (many faint, a few bright; cool and warm), a gentle twinkle, down to the horizon;
  // the galaxy's faint band
  vec3 st = vec3( 0.0 );
  float sk = uLsSkyB[ 2 ].w;
  if ( sk > 0.01 ) {
    float tm = uLsSkyB[ 3 ].x;
    for ( int l = 0; l < 2; l++ ) {
      float sc = l == 0 ? 330.0 : 160.0, th = l == 0 ? 0.978 : 0.99;
      vec3 p = d * sc, c = floor( p ), f = fract( p ) - 0.5;
      float r = lsH3( c );
      if ( r > th ) {
        f -= ( vec3( lsH3( c + 1.3 ), lsH3( c + 2.7 ), lsH3( c + 4.1 ) ) - 0.5 ) * 0.5;
        float b = ( l == 0 ? 0.45 : 1.1 ) * ( 0.4 + 0.6 * fract( r * 97.0 ) );
        float tw = 0.62 + 0.38 * sin( tm * ( 1.1 + 3.0 * fract( r * 31.0 ) ) + r * 60.0 );
        st += mix( vec3( 0.72, 0.84, 1.0 ), vec3( 1.0, 0.88, 0.72 ), fract( r * 13.0 ) ) * smoothstep( l == 0 ? 0.3 : 0.36, 0.0, length( f ) ) * b * tw;
      }
    }
    vec3 gn = normalize( vec3( 0.8, 0.45, -0.06 ) );
    float gd = dot( d, gn ), gb = exp( - gd * gd * 22.0 ) * C3.z;
    if ( gb > 0.01 ) {
      float gt = textureLod( uTex, vec2( az * 3.0, gd * 1.5 + 0.37 ), 0.0 ).r;   // (LOD 0: the angle wraps due west, no mip seam)
      col += vec3( 0.5, 0.52, 0.78 ) * gb * ( 0.04 + 0.08 * gt ) * sk;
      st *= 1.0 + gb * 0.8;
    }
    st *= sk * smoothstep( 0.003, 0.04, h );
  }
  // the cloud ceiling overhead, lit: a second read towards the sun — thinner there, the near side lit
  vec2 uv = d.xz / ( h + 0.12 ) * 0.32 + uOff;
  float t0 = texture2D( uTex, uv ).r;
  float th0 = 0.58 - uCover * 0.42, th1 = 0.95 - uCover * 0.3;
  float cl = smoothstep( th0, th1, t0 ) * smoothstep( 0.03, 0.25, h );
  float sun1 = uLsSky[ 1 ].w > uLsSky[ 3 ].w ? 0.0 : 1.0;
  vec3 ls = normalize( mix( uLsSky[ 0 ].xyz, s2, sun1 ) + vec3( 1e-4 ) );
  if ( cl > 0.004 ) {
    float t1 = texture2D( uTex, uv + normalize( ls.xz + vec2( 1e-4 ) ) * 0.04 ).r;
    float lit = clamp( 0.6 + ( t0 - t1 ) * 1.2, 0.0, 1.0 );
    vec3 cc = mix( mix( C2.rgb, C1.rgb, 0.45 ), C1.rgb, lit );
    cc = mix( cc, mix( C1.rgb, uLsSky[ 3 ].rgb * 1.1 + 0.08, 0.5 ), clamp( C1.w * pow( sd, 6.0 ) * 0.45, 0.0, 1.0 ) );   // (the clouds by the low sun glow in its colour)
    col = mix( col, cc, cl * 0.72 );   // (soft: the sky shows through their thin parts)
  }
  // the clouds on the horizon: the same texture wrapped round it, their tops and the sun's side lit, their base in shade
  float bank = 0.0;
  if ( C3.w > 0.01 ) {
    float b0 = textureLod( uTex, vec2( az * 13.0 + uOff.x * 0.25, h * 6.0 + 0.21 ), 0.0 ).r;   // (LOD 0: as the galaxy's)
    bank = smoothstep( 0.4 - uCover * 0.3, 0.62 - uCover * 0.25, b0 - h * 3.0 ) * smoothstep( 0.0015, 0.012, h ) * C3.w;
    if ( bank > 0.004 ) {
      float b1 = textureLod( uTex, vec2( az * 13.0 + uOff.x * 0.25, h * 6.0 + 0.21 + 0.05 ), 0.0 ).r;
      float lit = clamp( 0.3 + ( b0 - b1 ) * 2.4 + 0.55 * pow( sa, 4.0 ) * gk, 0.0, 1.0 );
      vec3 bc = mix( C2.rgb, C1.rgb, lit );
      bc = mix( bc, uLsSky[ 3 ].rgb * 1.2 + 0.08, clamp( C1.w * pow( sa, 20.0 ) * ( 1.0 - bank ) * 1.5 * low, 0.0, 1.0 ) );   // (fiery rims by the low sun)
      bc = mix( bc, uHorizon, 0.22 );   // (far off: in the haze)
      col = mix( col, bc, bank * 0.92 );
    }
  }
  float hide = ( 1.0 - 0.6 * cl ) * ( 1.0 - 0.85 * bank );
  col += st * hide;
  // the moon: a disc with its seas, lit as a gibbous from the side, a dim earthshine, a halo; by day a pale ghost
  float mN = uLsSkyB[ 1 ].w, mD = C3.x;
  if ( mN + mD > 0.01 ) {
    vec3 m = normalize( uLsSkyB[ 1 ].xyz );
    float cm = dot( d, m ), a = acos( clamp( cm, -1.0, 1.0 ) ) * 57.29578, R = 2.0;
    if ( a < 30.0 ) {
      vec3 rt = normalize( cross( m, vec3( 0.0, 1.0, 0.0 ) ) ), up = cross( rt, m );
      vec2 q = vec2( dot( d, rt ), dot( d, up ) ) / ( R * 0.017453 );
      float rr = dot( q, q ), disc = 1.0 - smoothstep( 0.88, 1.0, sqrt( rr ) );
      vec3 n = vec3( q, sqrt( max( 0.0, 1.0 - rr ) ) );
      float lit = smoothstep( -0.08, 0.22, dot( n, normalize( vec3( 0.62, 0.3, 0.72 ) ) ) );
      float sea = 0.74 + 0.26 * smoothstep( 0.35, 0.75, lsH3( floor( vec3( q * 3.0, 1.0 ) ) ) * 0.5 + lsH3( floor( vec3( q * 7.0, 5.0 ) ) ) * 0.5 );
      vec3 mc = uLsSkyB[ 2 ].rgb * sea;
      float vis = hide;
      col = mix( col, mc * ( 0.16 + 1.08 * lit ), disc * mN * vis );
      col += uLsSkyB[ 2 ].rgb * ( exp( - a / 2.6 ) * 0.24 + exp( - a / 12.0 ) * 0.07 ) * mN * vis;
      col += mc * lit * disc * 0.42 * mD * vis;   // (by day: the lit part only, pale over the blue)
    }
  }
  // the suns (behind the clouds a little, and the banks)
  float sv = ( 1.0 - 0.55 * cl ) * ( 1.0 - 0.6 * bank );
  float k1, k2;
  col += ( lsSun( d, uLsSky[ 0 ], uLsSky[ 1 ], k1 ) + lsSun( d, uLsSky[ 2 ], uLsSky[ 3 ], k2 ) ) * sv;
  if ( k1 > 0.0 ) col = mix( col, lsDiscCol( d, uLsSky[ 0 ], uLsSky[ 1 ] ), clamp( k1 * sv, 0.0, 1.0 ) );
  if ( k2 > 0.0 ) col = mix( col, lsDiscCol( d, uLsSky[ 2 ], uLsSky[ 3 ] ), clamp( k2 * sv, 0.0, 1.0 ) );
  // rain shafts under the banks
  float rs = clamp( ( uCover - 0.35 ) * 1.6, 0.0, 1.0 );
  if ( rs > 0.0 ) col = mix( col, C2.rgb * 0.92, rs * smoothstep( 0.45, 0.8, lsNP( ( az + h * 0.4 ) * 90.0, 90.0 ) ) * ( 1.0 - smoothstep( 0.0, 0.07, h ) ) * 0.4 );
  // distant islands on the horizon (Twinsun), in the haze; darker against a bright glow
  if ( C3.y > 0.01 ) {
    float n = lsNP( az * 14.0, 14.0 ) * 0.65 + lsNP( az * 41.0 + 0.5, 41.0 ) * 0.35;
    float top = smoothstep( 0.45, 0.82, n ) * 0.016 + smoothstep( 0.68, 0.95, n ) * 0.009;
    float isl = ( 1.0 - smoothstep( top - 0.0012, top, h ) ) * step( 0.001, top ) * C3.y;
    col = mix( col, mix( uHorizon, uZenith, 0.5 ) * 0.72, isl * 0.42 );
  }
  // the haze where the sky meets the land and the sea (the fog's own colour); the dawn's mist higher
  col = mix( col, uHorizon, uLsSkyB[ 3 ].y * ( 1.0 - smoothstep( 0.0, 0.02 + 0.07 * C2.w, h ) ) * ( 0.8 + 0.4 * C2.w ) );
  gl_FragColor = vec4( col, 1.0 );
  #include <colorspace_fragment>
}`;
// (SKY-279: the dome's program in its place, built from this one; `?sky279=old`: this one)
const DOME_FS = skyBranch613(dome286(SKY261.on && SKY279.on ? dome279(SKY261_FS) : SKY261_FS));   // (VISUAL-286 over either: its rain shafts)
// (WARM-309: the dome's fragment shader for preset q and the look, as SKY261.sync picks it — warm309.js makes its program
//  before a preset picked by hand is applied)
SKY261.fsFor = (q, visual) => (SKY261.on && q !== 'low' && visual !== '1997' ? DOME_FS : SKY_FS);

// ------------------------------------------------------------------------------------------------ the beam
// two soft cones from the lantern (one draw): brightest at the lamp, fading along their length and towards their
// silhouettes (seen through the middle of a cone the light is thickest)
const BEAM_L = 78;
const BEAM_VS = /* glsl */`
varying float vX; varying vec3 vN, vV;
void main() {
  vX = abs( position.x ) / ${BEAM_L.toFixed(1)};
  vec4 wp = modelMatrix * vec4( position, 1.0 );
  vN = normalize( mat3( modelMatrix ) * normal ); vV = cameraPosition - wp.xyz;
  gl_Position = projectionMatrix * viewMatrix * wp;
}`;
const BEAM_FS = /* glsl */`
uniform vec3 uCol; uniform float uK;
varying float vX; varying vec3 vN, vV;
void main() {
  float e = abs( dot( normalize( vN ), normalize( vV ) ) );
  float a = uK * pow( max( 1.0 - vX, 0.0 ), 1.7 ) * ( 0.25 + 0.75 * e * e ) * smoothstep( 0.0, 0.04, vX );   // (ORDER-97: vX past the beam's tip gave a negative base)
  gl_FragColor = vec4( uCol * a, 1.0 );
  #include <colorspace_fragment>
}`;
function beamGeometry() {
  const one = new THREE.ConeGeometry(5.5, BEAM_L, 18, 1, true);
  one.translate(0, -BEAM_L / 2, 0); one.rotateZ(Math.PI / 2);   // (the tip at the lamp, running along +x)
  const two = one.clone(); two.rotateY(Math.PI);
  const g = new THREE.BufferGeometry(), n = one.attributes.position.count;
  for (const k of ['position', 'normal']) {
    const a = one.attributes[k].array, b = two.attributes[k].array, out = new Float32Array(a.length + b.length);
    out.set(a); out.set(b, a.length); g.setAttribute(k, new THREE.BufferAttribute(out, 3));
  }
  const ia = one.index.array, idx = new Uint16Array(ia.length * 2);
  idx.set(ia); for (let i = 0; i < ia.length; i++) idx[ia.length + i] = ia[i] + n;
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere();
  one.dispose(); two.dispose();
  return g;
}
const BEAM_MAT = SKY261.on ? warmMaterial(new THREE.ShaderMaterial({
  name: 'beam261', uniforms: { uCol: { value: C('#ffe7b0') }, uK: { value: 0 } }, vertexShader: BEAM_VS, fragmentShader: BEAM_FS,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
})) : null;

// ------------------------------------------------------------------------------------------------ the frame
// after LSKY.apply's uniforms (lightsky.js calls it last): T the state, wc the weather's cover, eve the evening dome's
// weight (Ballastra), out: in the open air
const _c = new THREE.Color();
// the dome's program for the preset: Low and the 1997 look keep today's (a change of preset remakes programs anyway).
// Also from LS.attach, before the early warm-up, so the first frame finds the right one compiled
SKY261.sync = (G) => {
  const m = G.env?.clouds?.material, s = G.settings || {};
  const active = SKY261.active = SKY261.on && !!m?.uniforms?.uLsSky && shownKey(G) !== 'low' && s.visual !== '1997';   // (WARM-309: the preset on show; LOW-613: the new Low has the dome, Auto's tier 'low' not)
  if (m?.uniforms?.uLsSky) {
    const fs = active ? DOME_FS : SKY_FS;
    if (m.fragmentShader !== fs) { m.uniforms.uLsSkyC = SKYU.uLsSkyC; if (SKY279.on) m.uniforms.uLsSkyD = SKYU.uLsSkyD; if (V286.on) m.uniforms.uLsSkyE = SKYU.uLsSkyE; m.fragmentShader = fs; m.needsUpdate = true; }
  }
  if (SKY279.on) { if (active) SKY279.prepare(G.env); else SKY279.off(); }
  return active;
};
LSKY.hook261 = SKY261.on ? (G, env, world, place, dome, T, wc, eve, out) => {
  const active = SKY261.sync(G);
  const LH = G.world?.lighthouse;
  if (!active) { if (SKY279.on) SKY279.off(); if (LH) LH.night = 0; if (SKY261.beam) SKY261.beam.visible = false; SKY261.night = 0; return; }
  const X = blendX(world === 'zeelich' ? ZE : TW), SU = env.skyU, K = SKYU.uLsSkyC.value, B = SKYU.uLsSkyB.value;
  const keep = (1 - wc) * eve, sh = out && !G.cine ? 1 : 0;
  // the band: between the horizon and the zenith as the environment and the weather set them, drawn to the hour's
  _c.copy(SU.uHorizon.value).lerp(SU.uZenith.value, 0.4).lerp(X.band, keep);
  K[0] = _c.r; K[1] = _c.g; K[2] = _c.b; K[3] = X.belt * keep;
  // the clouds' lit side and shade: from the clouds' own colour (the weather's grey) towards the hour's
  _c.copy(SU.uCloud.value).lerp(X.lit, keep); K[4] = _c.r; K[5] = _c.g; K[6] = _c.b; K[7] = X.silver * keep;
  _c.copy(SU.uCloud.value).multiplyScalar(0.74).lerp(SU.uZenith.value, 0.2).lerp(X.shade, keep); K[8] = _c.r; K[9] = _c.g; K[10] = _c.b; K[11] = X.mist * eve;
  K[12] = X.day * keep * sh; K[13] = world === 'zeelich' ? 0 : X.isl * eve; K[14] = X.gal * eve * (1 - wc); K[15] = Math.min(1, X.bank * eve + 0.35 * wc);
  if (SKY279.on) SKY279.frame(G, env, world, keep, eve, wc, sh);   // (SKY-279: its own values over these; Zeelich's zenith and clouds; the sea mist)
  if (V286.on) V286.frame(G, env, world, SKYU.uLsSkyE.value, sh, LSKY.night || 0);   // (VISUAL-286: the rain shafts)
  // the moons (the water's glitter reads them too)
  const [md, mc] = (SKY279.on && MOON279[world]) || MOON[world] || MOON.twinsun;
  B[4] = md.x; B[5] = md.y; B[6] = md.z; B[8] = mc.r; B[9] = mc.g; B[10] = mc.b;
  // Citadel's lighthouse at night
  const n = SKY261.night = sh && world === 'twinsun' && !env.region ? smooth((LSKY.F.stars - 0.12) / 0.6) : 0;   // (not in the films: they light their own scenes)
  if (LH) {
    LH.night = n;
    if (!SKY261.beam && LH.beam?.parent) {
      const b = SKY261.beam = new THREE.Mesh(beamGeometry(), BEAM_MAT);
      b.name = 'beam261'; b.position.copy(LH.beam.position); b.frustumCulled = false; b.renderOrder = 3; b.castShadow = b.receiveShadow = false;
      LH.beam.parent.add(b);
    }
    const b = SKY261.beam;
    if (b) { b.visible = n > 0.01; if (b.visible) { b.rotation.y = env.time * 0.5; BEAM_MAT.uniforms.uK.value = 0.45 * n; } }
  }
} : null;
