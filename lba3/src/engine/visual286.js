// VISUAL-286 (PLAN-NEXT stage 3, the world's look: its two open items). On by default; `?visual286=old`: both left out
// (SKY-279's dome exactly, the fish in Citadel's sea only).
//   - RAIN SHAFTS: in Citadel's rain and storm, a few distant soft curtains of falling rain hang from the clouds down to
//     the horizon, drawn in the sky dome itself (SKY-261's / SKY-279's program, its passage of rain streaks replaced: no
//     new program, no draw, no texture). Nine shafts round the horizon at fixed bearings (drifting slowly with
//     the wind), each a soft column 4–10° wide that thins upwards into the cloud base and down into the haze, streaked;
//     darker than the overcast, lit warm towards the low sun. Faded by the fog (only a fog closer than the rain's thins
//     them: today's rain and storm leave them whole) and the dome's horizon haze, by the night, and in films.
//     Only where it rains: the weather's rain or the storm (Citadel; no other place rains).
//   - FISH IN THE OTHER SEAS: water260.js (W260.addSea's seas: Desert Island, Principal Island, Knartas' harbour) —
//     reads V286.on.
// Low and the 1997 look: the dome's old program and no fish (as before). Nothing allocated a frame.
// Cost (tools/visual286-shots.mjs, High, 1280 x 720, the same spots against `?visual286=old`; SwiftShader counts): the rain
// views — Citadel's pier in rain at dusk (two headings), a storm, clear noon — the same draws, triangles, programs,
// textures and geometries (the dome's program is replaced; its pixels: a loop of 9 shafts' ALU, no texture read).
// The fish: Desert Island +2 draws +120 triangles, Principal Island +2 / +120, Knartas +1 / +45; +0 programs, +0
// textures, +2..5 geometries (the schools', made on the first visit); the placement once a sea on the first frame there
// (~5 ms Knartas, ~35–75 ms Principal Island on SwiftShader's loaded CPU). Low: the same draws, triangles, programs and
// textures as before (the schools' geometries stay in memory after a High visit, undrawn).
const Q = typeof location !== 'undefined' ? location.search : '';
export const V286 = { on: !/[?&]visual286=old\b/.test(Q), rain: 0 };
if (typeof window !== 'undefined') window.__v286 = V286;
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

// ------------------------------------------------------------------------------------------------ the dome
// SKY-261's rain streaks (one line, a hatch all round the horizon) → the shafts. E: [strength, fog's fade, drift, wind slant]
const OLD_RAIN = `  float rs = clamp( ( uCover - 0.35 ) * 1.6, 0.0, 1.0 );
  if ( rs > 0.0 ) col = mix( col, C2.rgb * 0.92, rs * smoothstep( 0.45, 0.8, lsNP( ( az + h * 0.4 ) * 90.0, 90.0 ) ) * ( 1.0 - smoothstep( 0.0, 0.07, h ) ) * 0.4 );`;
const NEW_RAIN = `  vec4 E0 = uLsSkyE;
  if ( E0.x > 0.004 && h < 0.14 ) {
    float rv = 0.0;
    for ( int i = 0; i < 9; i++ ) {
      float fi = float( i ), r1 = lsH1( fi * 3.1 + 0.7 ), r2 = lsH1( fi * 5.3 + 1.9 );
      // its bearing (a seventh of the turn each, jittered; drifting with the wind), its half-width, its cloud base
      float c = ( fi + 0.15 + 0.7 * r1 ) / 9.0 + E0.z;
      float w = 0.006 + 0.009 * r2, top = 0.075 + 0.06 * lsH1( fi * 7.7 + 0.3 );
      float da = az - c + h * E0.w; da -= floor( da + 0.5 );
      float x = da / w;
      if ( abs( x ) > 2.2 ) continue;
      // a soft column, ragged at its sides; streaks of falling rain inside it, some sliding down
      float body = exp( - x * x * 1.3 ) * ( 0.75 + 0.25 * lsNP( ( az + h * E0.w ) * 700.0 + fi * 11.0, 700.0 ) );
      float stk = 0.6 + 0.4 * lsNP( ( az + h * E0.w * 1.4 ) * 1200.0 + fi * 5.0, 1200.0 ) * ( 0.6 + 0.4 * sin( h * 260.0 + uLsSkyB[ 3 ].x * 2.5 + fi ) );
      float vert = smoothstep( 0.0, 0.004, h ) * ( 1.0 - smoothstep( top * 0.55, top, h ) );
      rv = max( rv, body * stk * vert * ( 0.75 + 0.25 * r1 ) );
    }
    if ( rv > 0.002 ) {
      // darker than the overcast (its shade, deepened); towards the low sun lit through, in the sun's glow
      vec3 rc = mix( C2.rgb, vec3( dot( C2.rgb, vec3( 0.3, 0.55, 0.15 ) ) ) * vec3( 0.92, 0.97, 1.06 ), 0.55 ) * 0.68;
      rc = mix( rc, mix( uLsSkyB[ 0 ].rgb, vec3( 1.0, 0.9, 0.78 ), 0.35 ) * 1.05, clamp( pow( sa, 6.0 ) * uLsSkyB[ 0 ].w * 1.2, 0.0, 0.35 ) );
      col = mix( col, rc, clamp( rv * E0.x * E0.y * 2.0, 0.0, 0.9 ) );
    }
  }`;
export function dome286(FS) {
  if (!V286.on) return FS;
  if (!FS.includes(OLD_RAIN) || !FS.includes('uniform vec4 uLsSkyC[ 4 ];')) throw new Error('VISUAL-286: the dome\'s rain passage not found');
  return FS.replace('uniform vec4 uLsSkyC[ 4 ];', 'uniform vec4 uLsSkyC[ 4 ]; uniform vec4 uLsSkyE;').replace(OLD_RAIN, NEW_RAIN);
}

// ------------------------------------------------------------------------------------------------ the frame
// from sky261.js's hook (the new dome active): E the dome's uniform (vec4), sh: in the open and not in a film
V286.frame = (G, env, world, E, sh, night) => {
  // where it rains: the weather's rain or the storm (Citadel's sky only: lightsky.js's wet ground reads the same)
  const rain = sh && world === 'twinsun' && !env.region ? Math.max(env.wx?.on ? env.wx.rain || 0 : 0, env.storm || 0) : 0;
  V286.rain = rain;
  // fog: Citadel's far ~180 m clear, ~110 in the rain, ~135 in a storm: they thin out only in a closer fog (the dome's
// horizon haze, by the hour, fades their feet as it does the banks')
  const ff = env.fog?.far || 190;
  E[0] = rain > 0.02 ? Math.min(1, rain * 1.15) * (1 - 0.7 * night) : 0;
  E[1] = 0.3 + 0.7 * smooth((ff - 40) / 90);   // (rain ~0.93, a storm's and clear 1; a closer fog, 60 m, ~0.4)
  E[2] = (env.time || 0) * 0.00004 % 1;   // (a slow drift along the horizon: a turn in seven hours)
  E[3] = 0.04 + 0.08 * (env.storm || 0);   // (the wind's slant: a storm's more)
};
