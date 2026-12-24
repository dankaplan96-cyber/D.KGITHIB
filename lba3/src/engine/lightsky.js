// P201 (the user, 29.11: "realistic skies like the picture I sent"): the skies of the lighting controller
// (engine/lightspec.js; LIGHTING-SPEC-BUILT.md). Our own implementation; the user's reference pictures are another
// person's work and only show the look wanted: a deep red misty sunset with a big soft sun low on the horizon, a starry
// night with a moon, glowing lamps, wet ground that reflects them.
//
//   - the SKY STATES (day, morning, golden hour, sunset, night, dawn) per world, keyed on the weather's own day
//     (src/game/weather.js: a planet's phase; no clock of its own). Twinsun's: two suns (the island's, high and
//     shadow-casting, and the second, the one that rises and sets: its big soft disc at sunset, behind the lighthouse
//     seen from the harbour); at night both are down: stars and the Emerald Moon, the ground lit by moonlight and the
//     lamps, still readable (Twinsun's night is short: about 1.5 of the day's 20 minutes). Zeelich's: one sun, its
//     pale lavender day, a rose sunset, an indigo night with a lilac moon. Noon on both is today's light exactly.
//   - the DOME's shader: a gradient (horizon = the fog's colour, so the land meets it), the low sun's scatter along
//     the horizon, a haze band, the cloud ceiling lit by the sun's colour, stars, the moon, the suns' soft discs and halos.
//   - the frame's ATMOSPHERE over the environment (sun, sky fill, fog, sea, clouds) by the state's weight `m`.
//   - WET GROUND where it rains (Citadel's rain and storm): up-facing surfaces darker and glossy, puddles in the low
//     noise on High and Medium, the sky reflected; the lamps' highlights come from the ordinary lighting on the wet
//     (smooth) surfaces. Off when dry: one uniform test a pixel.
//   - LAMPS at dusk and night: the light pool's lamps brighter (LightPool.gain), emissive glow up (lamp globes,
//     windows, screens: one shared uniform). No light is added: the programs are the same at every rung.
// `?sky=noon|morning|golden|sunset|night|dawn` pins a state (sheets, tests); `?wet=1` wets the ground. LSKY.pin(name)
// does it in play (a story moment); LSKY.pin(null) lets go.
import * as THREE from 'three';
import { ISLES204 } from './isles204.js';
const LAMPS1612 = typeof location === 'undefined' || !/[?&]lamps1612=old\b/.test(location.search);

const Q = typeof location !== 'undefined' ? location.search : '';
const arg = (k) => (new RegExp(`[?&]${k}=([\\w.-]+)`).exec(Q) || [])[1];
const C = (h) => new THREE.Color(h);
const D2R = Math.PI / 180;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
// a region's own cloud sea and puffs (Zeelich, its islands: MeshBasic / Sprite materials that take no light): their
// colour × the state's tint each frame (1 at noon: as they were). Registered when built; nothing without the switch.
const TINTED = new Set();
// (emissive: true — a sea or a surface lit by its own glow, Desert Island's water: its glow tinted too, and kept out of
//  the night's lamp glow gain with the LS_NO_GLOW define)
export function skyTinted(m, { emissive = false } = {}) {
  if (LSKY.on) {
    m.userData.lsBase = m.color.clone(); TINTED.add(m);
    if (emissive && m.emissive) { m.userData.lsBaseE = m.emissive.clone(); m.defines = { ...m.defines, LS_NO_GLOW: '' }; }
  }
  return m;
}
export const LSKY = { on: !/[?&]light=old\b/.test(Q), pinned: arg('sky') || null, wetPin: arg('wet') != null ? +arg('wet') : null, wet: 0, state: 'noon', night: 0, m: 0 };
// WET-205 (P216): the wet ground's puddles and sky reflection; `?wet205=1` on, `?wet205=old` or nothing: as before.
// To make it the default: `: false` -> `: true` here.
LSKY.wet205 = arg('wet205') != null ? arg('wet205') !== 'old' : true;   // (the user approved the pictures 30.11: the default; ?wet205=old as before)
LSKY.pin = (name) => { LSKY.pinned = name || null; };

// ------------------------------------------------------------------------------------------------ the states
// m: how far the frame is taken from the palette the environment and the weather set (0: theirs exactly)
// sun1: the shadow-casting sun's colour and strength (× today's); sun2: the second (Twinsun) or the low setting one
// (Zeelich), as a direction (az: horizontal, el: degrees), colour, strength (× the island sun) and its disc's radius
// (degrees); d1: the first sun's disc (0 hides it); zen, hor: the sky's zenith and horizon (= the fog); scat: the
// low sun's glow along the horizon; cloud; hemi, ground, hemiK: the sky fill; sea: the sea's tint; fogK: the fog's
// distances (mist: shorter); stars, moon; lamps: the lamps' gain; glow: the emissive gain (+)
const S = (o) => ({ shadow: 1, tint: '#ffffff', m: 0, sun1: { col: null, k: 1 }, sun2: null, d1: 1.6, zen: null, hor: null, scat: ['#fff0d0', 0.12], cloud: null, hemi: null, ground: null, hemiK: 1, sea: [1, 1, 1], fogK: 1, stars: 0, moon: 0, lamps: 1, glow: 0, ...o });
const TW = {
  noon: S({ sun2: { az: [0.86, -0.5], el: 22, col: '#fff2dc', k: 0.26, r: 1.4 } }),
  morning: S({ sun2: { az: [0.62, -0.78], el: 11, col: '#ffd8cc', k: 0.3, r: 1.7 }, scat: ['#ffd8c8', 0.3], fogK: 0.88 }),   // (a misty morning: the fog a little closer)
  golden: S({ m: 0.25, sun2: { az: [0.94, 0.34], el: 6, col: '#ffb874', k: 0.6, r: 2.4 }, zen: '#4a78c0', hor: '#f2c896', scat: ['#ffb060', 0.55], cloud: '#ffdcb0', lamps: 1.1, glow: 0.15 }),
  sunset: S({ tint: '#e0a088', m: 1, sun1: { col: '#ff9a6a', k: 0.3 }, sun2: { az: [-0.25, 1], el: 2.6, col: '#ff4c22', k: 0.8, r: 4.6 }, d1: 0, zen: '#2c2050', hor: '#d65a3a', scat: ['#ff6a2a', 0.95], cloud: '#e66e56', hemi: '#c27088', ground: '#42242a', hemiK: 0.78, sea: [0.82, 0.42, 0.38], fogK: 0.9, stars: 0.08, lamps: 1.9, glow: 0.8 }),
  // (the user, sheet-3: "not too dark": the moon and the sky fill raised, the ground and the people read clearly; the lamps'
  //  pools still clearly brighter than round them)
  night: S({ tint: '#4a5a86', m: 1, sun1: { col: '#b4d8ee', k: 0.5 }, sun2: { az: [-0.25, 1], el: -12, col: '#ff4c22', k: 0, r: 4.6 }, d1: 0, zen: '#060c2a', hor: '#24345e', scat: ['#40609a', 0.28], cloud: '#202a44', hemi: '#6478b8', ground: '#22283c', hemiK: 1.12, sea: [0.3, 0.36, 0.52], fogK: 0.9, stars: 1, moon: 1, lamps: 2.4, glow: 2.2, shadow: 0.55 }),
  // dusk, the blue hour (the user: "twilight … a real, longer, beautiful phase"): the second sun just gone, its glow low
  // on the horizon going from orange to rose, the zenith a deep blue, the first stars, the lamps coming on
  dusk: S({ tint: '#7a6c96', m: 1, sun1: { col: '#ffb898', k: 0.45 }, sun2: { az: [-0.25, 1], el: -1.5, col: '#ff5a2a', k: 0, r: 4.6 }, d1: 0, zen: '#18245c', hor: '#c8707a', scat: ['#ff7040', 0.8], cloud: '#8a5a7a', hemi: '#8a84c4', ground: '#30283c', hemiK: 0.98, sea: [0.5, 0.42, 0.6], fogK: 0.86, stars: 0.35, moon: 0.4, lamps: 2.1, glow: 1.4, shadow: 0.7 }),
  // eve (CRITIC-2412 A3; pinned only, never in the day's round): dusk's sky over a lighter ground, for a feast that must be seen
  eve: S({ tint: '#b09cc0', m: 1, sun1: { col: '#ffb898', k: 0.75 }, sun2: { az: [-0.25, 1], el: -1.5, col: '#ff5a2a', k: 0, r: 4.6 }, d1: 0, zen: '#18245c', hor: '#c8707a', scat: ['#ff7040', 0.8], cloud: '#8a5a7a', hemi: '#8a84c4', ground: '#6a5a70', hemiK: 1.55, sea: [0.5, 0.42, 0.6], fogK: 0.86, stars: 0.35, moon: 0.4, lamps: 2.1, glow: 1.4, shadow: 0.7 }),
  dawn: S({ tint: '#c8b0c0', m: 0.7, sun1: { col: '#ffd0c0', k: 0.7 }, sun2: { az: [0.62, -0.78], el: 1.6, col: '#ff8a70', k: 0.45, r: 3.4 }, d1: 0.6, zen: '#2a3878', hor: '#e09c9a', scat: ['#ffa090', 0.75], cloud: '#eaa8b2', hemi: '#9a9ad0', ground: '#3a3446', hemiK: 0.84, sea: [0.72, 0.66, 0.82], fogK: 0.78, stars: 0.25, moon: 0.35, lamps: 1.5, glow: 0.6 }),
};
// Zeelich (one sun): its lavender day gets a dome (it had none: a flat fog-coloured background); a rose sunset with the
// sun low and soft; an indigo night with a lilac moon
const ZE = {
  noon: S({ m: 0, zen: '#a89ed8', scat: ['#fff0f4', 0.12], d1: 1.7 }),
  morning: S({ m: 0, zen: '#a2a4dc', scat: ['#ffe0ea', 0.25], d1: 1.7 }),
  golden: S({ tint: '#fde4e8', m: 0.3, zen: '#9a86c8', hor: '#f0cad6', scat: ['#ffc0c8', 0.5], cloud: '#ffe0e8', d1: 1.9, lamps: 1.1, glow: 0.15 }),
  sunset: S({ tint: '#f0a8c0', m: 1, sun1: { col: '#ffa8b8', k: 0.35 }, sun2: { az: [0.3, 1], el: 3, col: '#ff6a8a', k: 0.6, r: 4.2 }, d1: 0, zen: '#3a2860', hor: '#d87aa0', scat: ['#ff78a8', 0.85], cloud: '#e88cb0', hemi: '#c48ab8', ground: '#3e2a44', hemiK: 0.8, fogK: 0.7, stars: 0.1, lamps: 1.8, glow: 0.8 }),
  night: S({ tint: '#4c4478', m: 1, sun1: { col: '#ccbcff', k: 0.62 }, sun2: { az: [0.3, 1], el: -12, col: '#ff6a8a', k: 0, r: 4.2 }, d1: 0, zen: '#0c082c', hor: '#34265a', scat: ['#6a4aa0', 0.28], cloud: '#2c2250', hemi: '#7868b8', ground: '#2a2238', hemiK: 1.4, fogK: 0.9, stars: 1, moon: 1, lamps: 2.2, glow: 1.8, shadow: 0.55 }),
  dusk: S({ tint: '#9a7aa8', m: 1, sun1: { col: '#ffb8c8', k: 0.45 }, sun2: { az: [0.3, 1], el: -1.5, col: '#ff6a8a', k: 0, r: 4.2 }, d1: 0, zen: '#22205c', hor: '#c878a0', scat: ['#ff78a8', 0.75], cloud: '#9a70a0', hemi: '#9a88c8', ground: '#342a40', hemiK: 1.0, fogK: 0.86, stars: 0.35, moon: 0.4, lamps: 2.0, glow: 1.2, shadow: 0.7 }),
  dawn: S({ tint: '#d8b8d8', m: 0.7, sun1: { col: '#ffd0e0', k: 0.7 }, sun2: { az: [0.3, 1], el: 1.5, col: '#ff9ab0', k: 0.4, r: 3.6 }, d1: 0, zen: '#2e2a70', hor: '#e0a0c0', scat: ['#ffa8c8', 0.7], cloud: '#eab0c8', hemi: '#a89ad8', ground: '#3a3048', hemiK: 0.85, fogK: 0.8, stars: 0.25, moon: 0.35, lamps: 1.5, glow: 0.6 }),
};
// the day: the weather's (morning → noon → golden hour) with the evening carried on to sunset, a short night and dawn
// the day: the weather's (morning → noon → golden hour) carried on through a long twilight: sunset, the blue hour (dusk),
// a short night, dawn (in the weather's 20-minute day: sunset to night about 3 minutes, dawn about 1)
const DAY = [[0, 'dawn'], [0.04, 'dawn'], [0.1, 'morning'], [0.26, 'noon'], [0.55, 'noon'], [0.67, 'golden'], [0.74, 'golden'], [0.8, 'sunset'], [0.845, 'dusk'], [0.88, 'dusk'], [0.91, 'night'], [0.95, 'night'], [0.98, 'dawn'], [1, 'dawn']];
const MOON = { twinsun: [new THREE.Vector3(0.6, 0.1, -0.79).normalize(), C('#d6f0e0')], zeelich: [new THREE.Vector3(0.55, 0.16, -0.82).normalize(), C('#e8dcff')] };
const PREP = (T) => { for (const k in T) { const s = T[k]; s._col1 = s.sun1.col ? C(s.sun1.col) : null; for (const f of ['zen', 'hor', 'cloud', 'hemi', 'ground']) s['_' + f] = s[f] ? C(s[f]) : null; s._scat = C(s.scat[0]); s._tint = C(s.tint); if (s.sun2) { s._c2 = C(s.sun2.col); const h = Math.hypot(...s.sun2.az), e = s.sun2.el * D2R; s._d2 = new THREE.Vector3(s.sun2.az[0] / h * Math.cos(e), Math.sin(e), s.sun2.az[1] / h * Math.cos(e)); } } };
PREP(TW); PREP(ZE);
// ISLES-204 (`?isles204=1`): Ballastra's hours — Twinsun's day, the same keys and states (it runs on Twinsun's clock,
// weather.js REGIONS.ballastra), but at noon no second sun: noon is Ballastra's light as it was. From the golden hour
// the low sun, sunset, the blue hour, night with stars and the moon, dawn. (One sun or two, which moon: the user's.)
const BA = { ...TW, noon: S({}) };
PREP({ noon: BA.noon });
// its seas (ballastra/sea.js: their own unlit water, fixed colours): darkened with the hour as the Citadel sea is
const SEAS = [];   // ([uniforms, their colours as built]: an array, walked by index — nothing made a frame)
export function seaTinted(U) {
  if (LSKY.on && ISLES204) SEAS.push([U, { deep: U.uDeep.value.clone(), shallow: U.uShallow.value.clone(), sky: U.uSky.value.clone() }]);
  return U;
}

// the frame's blended state (no allocation a frame)
const F = { an: 'noon', bn: 'noon', t: 0, shadow: 1, tint: new THREE.Color(1, 1, 1), m: 0, k1: 1, c1: new THREE.Color(), has1: false, d2: new THREE.Vector3(0, 1, 0), c2: new THREE.Color(), k2: 0, r2: 1.4, d1: 1.6, zen: new THREE.Color(), hasZen: false, hor: new THREE.Color(), hasHor: false, scat: new THREE.Color(), scatK: 0, cloud: new THREE.Color(), hasCloud: false, hemi: new THREE.Color(), hasHemi: false, ground: new THREE.Color(), hasGround: false, hemiK: 1, sea: new THREE.Vector3(1, 1, 1), fogK: 1, stars: 0, moon: 0, lamps: 1, glow: 0, el2: 0 };
LSKY.F = F;
const _t = new THREE.Color(), _u = new THREE.Color();
// a colour slot: a state without it takes what the environment set (blended in with the weight of the states that have it)
const mixCol = (out, A, B, t, f) => {
  const a = A['_' + f], b = B['_' + f];
  if (!a && !b) return false;
  out.copy(a || b); if (a && b) out.lerp(b, t);
  return true;
};
function blend(T, phase) {
  let name = LSKY.pinned && T[LSKY.pinned] ? LSKY.pinned : null, A, B, t = 0;
  if (name) { A = B = T[name]; F.an = F.bn = name; }
  else {
    let i = 0; while (i < DAY.length - 2 && phase >= DAY[i + 1][0]) i++;
    A = T[DAY[i][1]]; B = T[DAY[i + 1][1]]; t = A === B ? 0 : smooth((phase - DAY[i][0]) / (DAY[i + 1][0] - DAY[i][0]));
    name = t < 0.5 ? DAY[i][1] : DAY[i + 1][1];
    F.an = DAY[i][1]; F.bn = DAY[i + 1][1];   // (SKY-261 blends its own extras between the same two states)
  }
  F.t = t;
  LSKY.state = name;
  const L = (f) => A[f] + (B[f] - A[f]) * t;
  // (m and each colour: a state without the slot counts as m 0 for it)
  F.m = L('m'); F.k1 = A.sun1.k + (B.sun1.k - A.sun1.k) * t;
  F.has1 = !!(A._col1 || B._col1);
  if (F.has1) { F.c1.copy(A._col1 || B._col1); if (A._col1 && B._col1) F.c1.lerp(B._col1, t); }
  F.d1 = L('d1');
  const a2 = A.sun2, b2 = B.sun2;
  if (a2 || b2) {
    const x = a2 || b2, y = b2 || a2;
    F.d2.copy(A._d2 || B._d2).lerp(B._d2 || A._d2, t).normalize();
    F.c2.copy((a2 ? A : B)._c2).lerp((b2 ? B : A)._c2, t);
    F.k2 = (a2 ? a2.k : 0) + ((b2 ? b2.k : 0) - (a2 ? a2.k : 0)) * t; F.r2 = x.r + (y.r - x.r) * t;
  } else F.k2 = 0;
  F.el2 = Math.asin(Math.max(-1, Math.min(1, F.d2.y))) / D2R;
  F.k2 *= smooth((F.el2 + 1.5) / 4);   // (under the horizon: eased out)
  F.hasZen = mixCol(F.zen, A, B, t, 'zen'); F.hasHor = mixCol(F.hor, A, B, t, 'hor'); F.hasCloud = mixCol(F.cloud, A, B, t, 'cloud');
  F.hasHemi = mixCol(F.hemi, A, B, t, 'hemi'); F.hasGround = mixCol(F.ground, A, B, t, 'ground');
  F.tint.copy(A._tint).lerp(B._tint, t);
  F.scat.copy(A._scat).lerp(B._scat, t); F.scatK = A.scat[1] + (B.scat[1] - A.scat[1]) * t;
  F.shadow = L('shadow');
  F.hemiK = L('hemiK'); F.fogK = L('fogK'); F.stars = L('stars'); F.moon = L('moon'); F.lamps = L('lamps'); F.glow = L('glow');
  // (LAMPS-315, the user 3.12: "again a lamp lit in the morning": the lamps' own share of the hour (lightspec.js kLamp)
  //  takes dawn as day — the lamps go out as the night turns to dawn, out by the time dawn's light is on the square; the
  //  evening's side as before. Read only with the switch; F.lamps itself — the pool's gain, the glow — unchanged)
  const dl = (X) => (X === T.dawn ? Math.min(1, X.lamps) : X.lamps);
  F.lamps315 = dl(A) + (dl(B) - dl(A)) * t;
  F.sea.set(A.sea[0] + (B.sea[0] - A.sea[0]) * t, A.sea[1] + (B.sea[1] - A.sea[1]) * t, A.sea[2] + (B.sea[2] - A.sea[2]) * t);
  LSKY.night = smooth((F.stars - 0.3) / 0.7); LSKY.m = F.m;
  return F;
}
// the state for a world at the weather's phase (weather off — the tests' boot, the setting off — noon)
LSKY.state2 = (G, world) => {
  const W = G.weather, p = W?.P?.[world === 'ballastra' ? 'twinsun' : world];
  const phase = W?.enabled?.() && p ? p.phase : 0.3;
  return blend(world === 'zeelich' ? ZE : world === 'ballastra' ? BA : TW, phase);
};

// ------------------------------------------------------------------------------------------------ shared uniforms
export const SKYU = {
  uLsSky: { value: new Float32Array(16) },   // [sun1 dir, radius°] [sun1 rgb, k] [sun2 dir, radius°] [sun2 rgb, k]
  uLsSkyB: { value: new Float32Array(16) },  // [scatter rgb, k] [moon dir, k] [moon rgb, stars] [time, haze, -, -]
  lsWet: { value: new Float32Array(12) },    // [wet, puddles, time, reflect] [horizon rgb, -] [zenith rgb, -]
  lsGlow: { value: new Float32Array(4) },    // [emissive gain − 1, -, -, -]
};
LSKY.wetU = SKYU.lsWet.value;   // (a test handle: WET-205's sheets and checks read the wet uniforms)

// the dome (environment.js's sky, replaced under the switch; its own uniforms kept)
export const SKY_FS = /* glsl */`
uniform vec3 uHorizon, uZenith, uCloud; uniform sampler2D uTex; uniform vec2 uOff; uniform float uCover;
uniform vec4 uLsSky[ 4 ]; uniform vec4 uLsSkyB[ 4 ];
varying vec3 vDir;
float lsH3( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }
// a soft sun: a disc whose edge fades over a fifth of its radius, a halo round it, a wide glow
vec3 lsSun( vec3 d, vec4 s, vec4 c ) {
  if ( c.w <= 0.001 ) return vec3( 0.0 );
  float a = acos( clamp( dot( d, normalize( s.xyz ) ), -1.0, 1.0 ) ) * 57.29578, r = s.w;
  float disc = 1.0 - smoothstep( r * 0.8, r * 1.02, a );
  float halo = exp( - a / ( r * 1.4 ) ) * 0.55 + exp( - a / ( r * 7.0 ) ) * 0.16;
  return ( mix( vec3( 1.0 ), c.rgb, 0.55 ) * disc * 1.15 + c.rgb * halo ) * c.w;
}
void main() {
  vec3 d = normalize( vDir );
  float h = max( d.y, 0.0 );
  vec3 col = mix( uHorizon, uZenith, smoothstep( 0.0, 0.62, pow( h, 0.75 ) ) );
  // the low sun's glow along the horizon (sunset's red, dawn's rose; a faint warmth at noon)
  vec3 s2 = normalize( uLsSky[ 2 ].xyz );
  float sd = max( dot( normalize( vec3( d.x, max( d.y, 0.0 ) * 0.6, d.z ) ), normalize( vec3( s2.x, 0.0, s2.z ) + vec3( 0.0, 1e-4, 0.0 ) ) ), 0.0 );
  col = mix( col, uLsSkyB[ 0 ].rgb, clamp( uLsSkyB[ 0 ].w * ( pow( sd, 3.0 ) * 0.75 + pow( sd, 18.0 ) * 0.35 ) * ( 1.0 - smoothstep( 0.0, 0.55, h ) ), 0.0, 1.0 ) );
  // stars (cells on the view direction, a slow twinkle), thinning into the horizon's haze
  float st = 0.0;
  if ( uLsSkyB[ 2 ].w > 0.01 ) {
    vec3 p = d * 300.0, c = floor( p ), f = fract( p ) - 0.5;
    float r = lsH3( c );
    if ( r > 0.9925 ) st = smoothstep( 0.24, 0.0, length( f ) ) * ( 0.55 + 0.45 * sin( uLsSkyB[ 3 ].x * ( 0.8 + 2.5 * r ) + r * 50.0 ) ) * ( 0.35 + 0.65 * fract( r * 97.0 ) );
    st *= uLsSkyB[ 2 ].w * smoothstep( 0.03, 0.3, h );
  }
  // the cloud ceiling, lit from the low sun's side
  vec2 uv = d.xz / ( h + 0.12 ) * 0.32 + uOff;
  float cl = smoothstep( 0.58 - uCover * 0.42, 0.95 - uCover * 0.3, texture2D( uTex, uv ).r ) * smoothstep( 0.04, 0.3, h );
  vec3 cc = mix( uCloud, uLsSkyB[ 0 ].rgb * 1.1, clamp( uLsSkyB[ 0 ].w * pow( sd, 4.0 ) * 0.8, 0.0, 1.0 ) );
  col = mix( col, cc, cl * 0.85 );
  col += vec3( 0.92, 0.95, 1.0 ) * st * ( 1.0 - cl );
  // the moon: a pale disc with darker seas and a soft halo, behind thin cloud
  if ( uLsSkyB[ 1 ].w > 0.01 ) {
    vec3 m = normalize( uLsSkyB[ 1 ].xyz );
    float a = acos( clamp( dot( d, m ), -1.0, 1.0 ) ) * 57.29578;
    vec3 q = ( d - m * dot( d, m ) ) * 60.0;
    float sea = 0.78 + 0.22 * smoothstep( 0.3, 0.7, lsH3( floor( q * 6.0 ) ) * 0.5 + lsH3( floor( q * 2.0 ) + 3.0 ) * 0.5 );
    float disc = 1.0 - smoothstep( 2.0, 2.25, a );
    col = mix( col, uLsSkyB[ 2 ].rgb * sea * 1.2, disc * uLsSkyB[ 1 ].w * ( 1.0 - 0.6 * cl ) );
    col += uLsSkyB[ 2 ].rgb * ( exp( - a / 3.0 ) * 0.22 + exp( - a / 14.0 ) * 0.06 ) * uLsSkyB[ 1 ].w;
  }
  // the suns (behind the cloud a little)
  col += ( lsSun( d, uLsSky[ 0 ], uLsSky[ 1 ] ) + lsSun( d, uLsSky[ 2 ], uLsSky[ 3 ] ) ) * ( 1.0 - 0.55 * cl );
  // the haze band where the sky meets the land and the sea (the fog's own colour)
  col = mix( col, uHorizon, uLsSkyB[ 3 ].y * ( 1.0 - smoothstep( 0.0, 0.09, h ) ) );
  gl_FragColor = vec4( col, 1.0 );
  #include <colorspace_fragment>
}`;

// wet ground (after the normal; standard and physical materials; never the people, LS_NO_SUN2) and the glow gain
const WET_PARS = `
uniform vec4 lsWet[ 3 ];
uniform vec4 lsGlow;
float lsN2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
	float a = fract( sin( dot( i, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ), b = fract( sin( dot( i + vec2( 1, 0 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
	float c = fract( sin( dot( i + vec2( 0, 1 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 ), e = fract( sin( dot( i + vec2( 1, 1 ), vec2( 127.1, 311.7 ) ) ) * 43758.5453 );
	return mix( mix( a, b, f.x ), mix( c, e, f.x ), f.y ); }
vec3 lsReflK = vec3( 0.0 );
`;
const WET = `
#if ( defined( STANDARD ) || defined( PHYSICAL ) ) && !defined( LS_NO_SUN2 )
	if ( lsWet[ 0 ].x > 0.001 ) {
		vec3 lsNw = normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
		vec3 lsP = cameraPosition + ( vec4( - vViewPosition, 0.0 ) * viewMatrix ).xyz;
		float lsUp = smoothstep( 0.55, 0.92, lsNw.y );
		float lsW = lsWet[ 0 ].x * lsUp, lsPud = 0.0;
		if ( lsWet[ 0 ].y > 0.0 && lsUp > 0.0 ) {
			float n = lsN2( lsP.xz * 0.21 ) * 0.62 + lsN2( lsP.xz * 0.83 + 7.3 ) * 0.38;
			lsPud = smoothstep( 0.6, 0.67, n + 0.1 * lsWet[ 0 ].x ) * lsUp * lsWet[ 0 ].y * lsWet[ 0 ].x;
		}
		diffuseColor.rgb *= 1.0 - 0.34 * lsW - 0.2 * lsPud;
		roughnessFactor = mix( roughnessFactor, 0.24, 0.8 * lsW );
		roughnessFactor = mix( roughnessFactor, 0.06, lsPud );
		if ( lsWet[ 0 ].w > 0.0 ) {
			vec3 lsV = normalize( lsP - cameraPosition ), lsR = reflect( lsV, lsNw );
			float fres = 0.04 + 0.96 * pow( 1.0 - max( dot( - lsV, lsNw ), 0.0 ), 5.0 );
			lsReflK = mix( lsWet[ 1 ].rgb, lsWet[ 2 ].rgb, smoothstep( 0.03, 0.55, max( lsR.y, 0.0 ) ) ) * fres * ( 0.4 * lsW + 0.85 * lsPud ) * lsWet[ 0 ].w;
		}
	}
#endif
`;
// (WET-205: with the switch, the puddles only where water would stand — the surface's own (unbumped) normal near level,
//  so no puddles on roofs, slopes or a stair's nose — and not on grass and leaves (a green-dominant colour: they were
//  blue-grey sheets of sky there, read as holes), and grass's sheen mostly off (bluish in a tree's shade); the rest
//  exactly as above)
const WET205 = WET.replace(`		if ( lsWet[ 0 ].y > 0.0 && lsUp > 0.0 ) {
			float n = lsN2( lsP.xz * 0.21 ) * 0.62 + lsN2( lsP.xz * 0.83 + 7.3 ) * 0.38;
			lsPud = smoothstep( 0.6, 0.67, n + 0.1 * lsWet[ 0 ].x ) * lsUp * lsWet[ 0 ].y * lsWet[ 0 ].x;
		}`, `		float lsVeg = smoothstep( 0.1, 0.3, ( diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) ) / ( diffuseColor.g + 0.001 ) );
		float lsLev = smoothstep( 0.94, 0.985, normalize( ( vec4( nonPerturbedNormal, 0.0 ) * viewMatrix ).xyz ).y ) * ( 1.0 - lsVeg );
		if ( lsWet[ 0 ].y > 0.0 && lsLev > 0.0 ) {
			float n = lsN2( lsP.xz * 0.21 ) * 0.62 + lsN2( lsP.xz * 0.83 + 7.3 ) * 0.38;
			lsPud = smoothstep( 0.6, 0.67, n + 0.1 * lsWet[ 0 ].x ) * lsLev * lsUp * lsWet[ 0 ].y * lsWet[ 0 ].x;
		}`).replace('( 0.4 * lsW + 0.85 * lsPud )', '( 0.4 * lsW * ( 1.0 - 0.8 * lsVeg ) + 0.85 * lsPud )');
let installed = false;
export function installSky() {
  if (installed) return; installed = true;
  const SC = THREE.ShaderChunk;
  if (!SC.emissivemap_fragment || !SC.normal_fragment_maps || !SC.lights_fragment_end || !SC.emissivemap_pars_fragment) { console.warn('P201: three.js chunks not as expected; no wet ground or glow'); return; }
  // (the uniforms default to 0: a material that never got them is exactly as before)
  SC.emissivemap_pars_fragment = WET_PARS + SC.emissivemap_pars_fragment;
  SC.emissivemap_fragment += '\n#ifndef LS_NO_GLOW\n\ttotalEmissiveRadiance *= 1.0 + lsGlow.x;\n#endif\n';
  SC.normal_fragment_maps += LSKY.wet205 ? WET205 : WET;
  SC.lights_fragment_end += '\n#if ( defined( STANDARD ) || defined( PHYSICAL ) ) && !defined( LS_NO_SUN2 )\n\treflectedLight.indirectSpecular += lsReflK;\n#endif\n';
  for (const Sx of Object.values(THREE.ShaderLib)) if (Sx?.uniforms) { Sx.uniforms.lsWet = SKYU.lsWet; Sx.uniforms.lsGlow = SKYU.lsGlow; }
}

// ------------------------------------------------------------------------------------------------ the frame
// lays the state over the environment (after Environment.update and the area's profile); returns the state.
// world: 'twinsun' | 'zeelich'; place: 'exterior' | 'interior' | 'underground'; dome: draw the sky dome in a region
const _c = new THREE.Color();
LSKY.apply = (G, env, world, place, dome, dt) => {
  const T = LSKY.state2(G, world), out = place === 'exterior', inside = place === 'interior';
  let m = out ? T.m : 0, eve = 1;
  // the weather over the hour (its own blends, no clock of ours): cloud cover, rain and storm mute the low sun's glow and
  // its disc, and grey the evening sky; the lamps and the wet ground carry a rainy dusk
  const wcov = out && env.wx?.on ? Math.min(1, (env.wx.cover || 0) * 1.2 + (env.wx.grey || 0)) : 0, wc = Math.max(wcov, out ? env.storm || 0 : 0);
  if (wc > 0) { T.scatK *= 1 - 0.7 * wc; T.k2 *= 1 - 0.9 * wc; T.d1 *= 1 - wc; }
  // soft moonlit shadows at night, softer in the blue hour (the light's direction stays: the shadow cache keys on it)
  env.sun.shadow.intensity = out ? 1 + (T.shadow - 1) * m - 0.25 * wc * m : 1;
  m *= 1 - 0.45 * wc;   // (a storm's grey sky and fog keep more of their own colour over the evening's)
  if (out) {
    if (T.has1) env.sun.color.lerp(T.c1, m);
    env.sun.intensity *= 1 + (T.k1 - 1) * m;
    if (T.hasHemi) env.hemi.color.lerp(T.hemi, m);
    if (T.hasGround) env.hemi.groundColor.lerp(T.ground, m);
    env.hemi.intensity *= 1 + (T.hemiK - 1) * m;
    if (T.hasHor) env.fog.color.lerp(T.hor, m);   // (a region's live fog — the sandstorm's — is laid on first: this only takes it towards the hour)
    env.fog.near *= 1 + (T.fogK - 1) * m; env.fog.far *= 1 + (T.fogK - 1) * m;
    const SU = env.skyU;
    SU.uHorizon.value.copy(env.fog.color);
    if (dome === 'eve') {
      // (ISLES-204, Ballastra: no dome by day — its flat sea-air sky as it was; the dome fades in with the evening's
      //  weight, from the fog's own colour, so nothing pops: shown and hidden here every frame)
      eve = smooth(m / 0.25);
      env.clouds.visible = eve > 0.004;
      SU.uZenith.value.copy(env.fog.color); if (T.hasZen) SU.uZenith.value.lerp(T.zen, eve);
      SU.uCloud.value.copy(env.fog.color).lerp(T.hasCloud ? T.cloud : WHITE, T.hasCloud ? eve : 0.6 * eve); SU.uCover.value = 0;
    } else if (env.region && dome) {
      // (a region's dome: its zenith from the state, its clouds pale; the environment set none of these for it)
      SU.uZenith.value.copy(T.hasZen ? T.zen : env.fog.color); SU.uCloud.value.copy(T.hasCloud ? T.cloud : _c.copy(env.fog.color).lerp(WHITE, 0.6)); SU.uCover.value = 0;
      env.clouds.visible = true;
    } else {
      if (T.hasZen) SU.uZenith.value.lerp(T.zen, Math.max(m, env.region && !env.region.citadelSky ? 1 : 0) * (1 - 0.5 * wc));   // (#68 stage 2, citadelSky: Citadel's own sky over that region)
      if (T.hasCloud) SU.uCloud.value.lerp(T.cloud, m);
    }
    const W = env.waterU;
    if (W && env.water.visible) {
      _c.setRGB(1 + (T.sea.x - 1) * m, 1 + (T.sea.y - 1) * m, 1 + (T.sea.z - 1) * m);
      W.uDeep.value.multiply(_c); W.uShallow.value.multiply(_c);
      W.uSky.value.lerp(env.fog.color, m * 0.7);
      W.uRefl.value = Math.max(W.uRefl.value, 0.3 + 0.35 * m);
    }
    if (world === 'ballastra') {
      _c.setRGB(1 + (T.sea.x - 1) * m, 1 + (T.sea.y - 1) * m, 1 + (T.sea.z - 1) * m);
      for (let i = 0; i < SEAS.length; i++) { const U = SEAS[i][0], B = SEAS[i][1]; U.uDeep.value.copy(B.deep).multiply(_c); U.uShallow.value.copy(B.shallow).multiply(_c); U.uSky.value.copy(B.sky).lerp(env.fog.color, m * 0.7); }
    }
  } else if (inside && (world === 'twinsun' || world === 'ballastra')) {
    // a home or a shop at night: the daylight at the windows fades, the lamps carry the room
    const n = LSKY.night;
    env.sun.intensity *= 1 - 0.7 * n; env.hemi.intensity *= 1 - 0.42 * n;
    if (n > 0.001) env.hemi.color.lerp(_c.set('#5a6aa8'), 0.4 * n);
  }
  for (const tm of TINTED) { tm.color.copy(tm.userData.lsBase).multiply(T.tint); if (tm.userData.lsBaseE) tm.emissive.copy(tm.userData.lsBaseE).multiply(T.tint); }
  // the sky's uniforms (the discs: the first sun where the environment points it, unless the state hides it)
  // (the films — the opening's dawn draws Twinsun's two suns itself, opening188.js sunDiscs — keep their own suns)
  const K = SKYU.uLsSky.value, B = SKYU.uLsSkyB.value, sd = env.sunDir, sh = out && !G.cine ? 1 : 0;
  K[0] = sd.x; K[1] = sd.y; K[2] = sd.z; K[3] = T.d1 > 0 ? T.d1 : 1;
  K[4] = env.sun.color.r; K[5] = env.sun.color.g; K[6] = env.sun.color.b; K[7] = sh * eve * smooth(T.d1 / 0.6);
  K[8] = T.d2.x; K[9] = T.d2.y; K[10] = T.d2.z; K[11] = T.r2;
  K[12] = T.c2.r; K[13] = T.c2.g; K[14] = T.c2.b; K[15] = sh * eve * Math.min(1, T.k2 / 0.25);
  B[0] = T.scat.r; B[1] = T.scat.g; B[2] = T.scat.b; B[3] = T.scatK * eve;
  const [md, mc] = MOON[world] || MOON.twinsun;
  B[4] = md.x; B[5] = md.y; B[6] = md.z; B[7] = T.moon * eve;
  B[8] = mc.r; B[9] = mc.g; B[10] = mc.b; B[11] = T.stars * eve;
  B[12] = env.time; B[13] = 0.25 + 0.35 * m;
  // the lamps and the glow
  // LAMPS-1612 (the owner, 16.12, a night photo of Citadel's street: "dim the street lamps a little"): the light the
  // outdoor lamps cast is three quarters of what it was; their globes' glow is as it was. `?lamps1612=old`: as before
  const lit = out ? T.lamps * (LAMPS1612 ? 0.75 : 1) : inside && (world === 'twinsun' || world === 'ballastra') ? 1 + 0.3 * LSKY.night : 1;
  if (G.lightPool) G.lightPool.gain = lit;
  SKYU.lsGlow.value[0] = out || inside ? T.glow * (out ? 1 : 0.5) : 0;
  // wet ground: where it rains (Citadel), drying slowly after
  const rain = out && world === 'twinsun' && env.wx?.on ? Math.max(env.wx.rain || 0, (env.storm || 0)) : out && env.storm > 0.3 && !env.region ? env.storm : 0;
  const want = LSKY.wetPin != null ? LSKY.wetPin : rain > 0.05 ? Math.min(1, rain * 1.6) : 0;
  LSKY.wet = LSKY.wetPin != null || !(dt > 0) ? want : LSKY.wet + (want - LSKY.wet) * Math.min(1, dt * (want > LSKY.wet ? 0.12 : 0.012));
  const Wt = SKYU.lsWet.value, n = G.lightPool?.lights.length ?? 8;
  Wt[0] = out && world === 'twinsun' && !env.region ? LSKY.wet : 0;   // (Citadel's rain only: Desert Island and the Hamalayi have none, Zeelich no rain)
  // (WET-205, P216: these three sat at the end of the comment above since P201, so the puddles and the sky's reflection
  //  never showed; with the switch: puddles where the pool has 4+ lamps — High and Medium; Low darker, glossy and a
  //  weaker sheen, no puddles. Off: Wt[1..3] stay 0, exactly as before)
  if (LSKY.wet205) { Wt[1] = n >= 4 ? 1 : 0; Wt[2] = env.time; Wt[3] = n >= 4 ? 1 : 0.6; }
  Wt[4] = env.fog.color.r; Wt[5] = env.fog.color.g; Wt[6] = env.fog.color.b;
  Wt[8] = env.skyU.uZenith.value.r; Wt[9] = env.skyU.uZenith.value.g; Wt[10] = env.skyU.uZenith.value.b;
  // SKY-261 (sky261.js; `?sky261=old`: not set): the new dome's own values, the moons, the lighthouse's beam
  if (LSKY.hook261) LSKY.hook261(G, env, world, place, dome, T, wc, eve, out);
  return T;
};
const WHITE = new THREE.Color(1, 1, 1);
