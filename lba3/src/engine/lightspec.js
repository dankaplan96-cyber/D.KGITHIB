// LIGHTING-SPEC (docs/lba-maturity/LIGHTING-SPEC.md, the user's spec of 28.11; what is built: LIGHTING-SPEC-BUILT.md).
// One lighting controller for every playable area, behind `?light=new` until the user approves. Without the switch this
// module changes nothing: no shader text, no uniform, no object, no light — the picture is exactly as before.
//
// What it owns (each frame, after Environment.update has laid the island's palette, the weather and a room's R.indoor):
//   - the area's PROFILE: world (Twinsun, Zeelich, …) × place (exterior, interior, underground) × the sky state × local
//     and story conditions, with per-area overrides. A profile is a function of where he is, the story flags and the
//     weather, evaluated every frame (nothing stored, nothing saved): a load, a skipped cutscene or a scene change lands
//     on the right light by itself. Values blend over ~0.4 s and snap at a scene change (behind the black).
//   - Twinsun's SECOND SUN: a directional, diffuse-only term in every lit material (one vec4 pair shared by all
//     programs, appended to three's lights chunk; strength 0 = exactly no term), its disc and the first sun's in the
//     sky. The first sun stays the one shadow-casting DirectionalLight, its direction fixed (the static shadow cache is
//     keyed on it). No light is added: the light count — and so every program — is the same at every rung.
//   - the PEOPLE's light (characters.js LbaMaterial: LBA2's colour ramp, which ignored every scene light): a level, the
//     lamps' light (the light pool's lights, read in the ramp's shader) and the second sun, so a person in a dark room
//     is dark, under a lamp lit, and turning Twinsen outdoors shows the second sun on his face and tunic.
//   - authored LIGHT POOLS: soft pools of lamplight or window light on floors, one merged additive mesh per room (one
//     draw, one shared program, made in the warm-up). They keep lamps reading as lit on Low, where only 2 real lights
//     are left; the higher the rung, the more of the pool the real lights draw and the fainter the authored one.
//   - the guard's TORCH in Zoé's office: a lamp marker of the light pool, moved onto the floor where his beam ends,
//     kept in a slot before every other lamp (LightPool: userData.lsPri).
// Who else writes the light: Environment.update (palette, weather, R.indoor), DEPTH-LOOK's ?depth=light (off by
// default), the rooms' updaters (their own lamps' flicker). Nothing here fights them: this module multiplies what they set.
import * as THREE from 'three';
import { warmMaterial } from './warmup.js';
import { LSKY, SKYU, SKY_FS, installSky } from './lightsky.js';
import { SKY261 } from './sky261.js';   // (SKY-261: the new dome and the lighthouse's beam; `?sky261=old`: nothing)
import { ISLES204 } from './isles204.js';
import { lampsFor, warmLamps, AUDIT, LAMP252, LAMPS272, LAMPS315, LAMPU, LAMP_PARS, LAMP_TERM, lamp252On, restoreBulbs } from './lightlamps.js';

const Q = typeof location !== 'undefined' ? location.search : '';
// (the user approved 29.11: the default; ?light=old for the previous light)
export const LS = { on: !/[?&]light=old\b/.test(Q), area: null, stats: { ms: 0 } };
if (typeof window !== 'undefined') window.__ls = LS;

// ------------------------------------------------------------------------------------------------ shared uniforms
// (Float32Array values: three's uniform cloning passes them by reference, so one array feeds every program)
const U = {
  lsSun2: { value: new Float32Array(8) },              // [dir.xyz (towards the sun, world), on] [colour × strength, wrap]
  uLsChar: { value: new Float32Array([1, 0, 0, 0]) },  // the people: [level, lamps' gain, second sun's gain, -]
};
LS.U = U;

// the second sun, a diffuse term after three's lights (standard, physical, Lambert, Phong: every one has
// material.diffuseColor); a half-wrap softens its terminator so it reads as a broad warm side, not a second hard key
const SUN2_PARS = '\nuniform vec4 lsSun2[ 2 ];\n';
const SUN2 = `
#if defined( RE_Direct ) && !defined( LS_NO_SUN2 )
	if ( lsSun2[ 0 ].w > 0.0 ) {
		vec3 lsDir = normalize( ( viewMatrix * vec4( lsSun2[ 0 ].xyz, 0.0 ) ).xyz );
		reflectedLight.directDiffuse += saturate( ( dot( geometryNormal, lsDir ) + lsSun2[ 1 ].w ) / ( 1.0 + lsSun2[ 1 ].w ) ) * lsSun2[ 1 ].rgb * BRDF_Lambert( material.diffuseColor );
	}
#endif
`;
function install() {
  const C = THREE.ShaderChunk;
  if (!C.lights_pars_begin.includes('uniform vec3 ambientLightColor;') || !C.lights_fragment_begin.includes('geometryNormal')) { console.warn('light=new: three.js lights chunks not as expected; the second sun left out'); return; }
  C.lights_pars_begin = C.lights_pars_begin.replace('uniform vec3 ambientLightColor;', 'uniform vec3 ambientLightColor;' + SUN2_PARS + (LAMP252 ? LAMP_PARS : ''));
  C.lights_fragment_begin += SUN2 + (LAMP252 ? LAMP_TERM : '');   // (LAMP-252, the default; not with `?lamp252=old`: the lamps' light term, lightlamps.js)
  for (const S of Object.values(THREE.ShaderLib)) if (S?.uniforms) { S.uniforms.lsSun2 = U.lsSun2; if (LAMP252) Object.assign(S.uniforms, LAMPU); }
  installSky();   // (P201: wet ground, the glow gain)
}
if (LS.on) install();

// the people (characters.js LbaMaterial, LBA2's ramp): the ramp scaled by the area's level, plus the lamps (the pool's
// point lights, a soft half-Lambert so a face turned from the lamp is not black) and the second sun on the base colour.
// Defaults (level 1, gains 0): exactly the ramp as before.
const CHAR_PARS = '\nuniform vec4 uLsChar;\n';
const CHAR = `
	{
		vec3 lsAdd = vec3( 0.0 );
		#if NUM_POINT_LIGHTS > 0
		if ( uLsChar.y > 0.0 ) {
			for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
				vec3 lsV = pointLights[ i ].position - geometryPosition; float lsD = length( lsV );
				lsAdd += pointLights[ i ].color * getDistanceAttenuation( max( lsD, 0.5 ), pointLights[ i ].distance, pointLights[ i ].decay ) * ( 0.35 + 0.65 * saturate( dot( geometryNormal, lsV / max( lsD, 1e-4 ) ) ) );
			}
			lsAdd *= uLsChar.y;
			lsAdd = lsAdd / ( 1.0 + 0.5 * lsAdd );   // (CHARS-168 review: a 0.5 m floor and a soft knee: no face flares by a desk lamp)
		}
		#endif
		if ( lsSun2[ 0 ].w > 0.0 && uLsChar.z > 0.0 ) {
			vec3 lsDir = normalize( ( viewMatrix * vec4( lsSun2[ 0 ].xyz, 0.0 ) ).xyz );
			lsAdd += uLsChar.z * lsSun2[ 1 ].rgb * saturate( ( dot( geometryNormal, lsDir ) + lsSun2[ 1 ].w ) / ( 1.0 + lsSun2[ 1 ].w ) );   // (the materials' wrap: CHARS-168 review)
		}
		outgoingLight = ( outgoingLight - totalEmissiveRadiance ) * uLsChar.x + diffuseColor.rgb * lsAdd + totalEmissiveRadiance;
	}
`;
// (called from LbaMaterial's onBeforeCompile after its own replacements; its cache key carries '-ls' with the switch on)
LS.charShader = (sh) => {
  if (!LS.on) return;
  sh.uniforms.uLsChar = U.uLsChar; sh.uniforms.lsSun2 = U.lsSun2;
  const re = /(vec3 outgoingLight = [^\n]*lbaRamp[^\n]*;)/;
  if (!re.test(sh.fragmentShader)) { console.warn('light=new: the ramp shader not as expected; people keep the old light'); return; }
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>' + CHAR_PARS).replace(re, '$1\n' + CHAR);
};

// ------------------------------------------------------------------------------------------------ the profiles
// A profile's fields (every one optional; a missing one is the identity: today's picture):
//   sunK, hemiK          the island sun's and the sky fill's strength (× what the palette, weather and R.indoor set)
//   hemiTo, hemiMix      the sky fill's colour drawn towards hemiTo; groundTo, groundMix: its bounce from below
//   sun2                 'sky' (Twinsun's second sun, from the sky state below) or { dir: [x, y, z], col, k, wrap } (a
//                        room's light from its windows or door) or null
//   discs                draw the suns' discs in the sky (exteriors with a sky)
//   char: { level, lamp, sun2 }   the people's ramp level, the lamps' and the second sun's gain on them
//   pools                the authored light pools' strength (× by rung: fainter where more real lamps draw them)
// World and place give the base; an area id overrides. Unlisted areas get IDENTITY (stage by stage: LIGHTING-SPEC-BUILT).
const IDENTITY = Object.freeze({ tint: null, sunTo: null, sunMix: 0, fogTo: null, fogMix: 0, fogK: 1, nightK: 1, glowAdd: 0, floor: 0, sunK: 1, hemiK: 1, hemiTo: null, hemiMix: 0, groundTo: null, groundMix: 0, sun2: null, discs: false, char: Object.freeze({ level: 1, lamp: 0, sun2: 0 }), pools: 1 });
const C = (h) => new THREE.Color(h);
const PLACES = {
  // Twinsun, in the open: two suns. The sky fill gives a little back for the second sun's directional light, so the shaded
  // sides get a direction instead of an overall lift
  'twinsun:exterior': { sun2: 'sky', discs: true, hemiK: 0.88, char: { level: 1, lamp: 0, sun2: 0.55 } },
  // Zeelich in the open (stage 2): one sun, its own sky (lightsky.js ZE: the lavender day under a dome — it had only a
  // flat fog-coloured background —, a rose sunset, an indigo night); no second sun except the setting one's low light
  'zeelich:exterior': { sun2: 'sky', discs: true, dome: true, char: { level: 1, lamp: 0.12, sun2: 0.45 } },
  // ISLES-204 (`?isles204=1`): Ballastra in the open, its hours (lightsky.js BA): by day its light as it was (no second
  // sun at noon, no dome: its flat sea-air sky); from the golden hour the low sun, the dome fading in ('eve'), the night
  // and its lamps (lightlamps.js, as everywhere outdoors); people dim at night and take the lamps' light
  'ballastra:exterior': { sun2: 'sky', discs: true, dome: 'eve', char: { level: 1, lamp: 0, sun2: 0.5 } },
};
const AREAS = {
  // P166 (the user, 28.11): Zoé's mini-mission, the Project office after hours. The daylight fill nearly gone, a cool
  // dark blue in the room; its light is its own: the desk lamps' warm pools, the hologram's cyan, the cyan strip on the
  // dado, the open door's grey daylight, and the guard's torch. People are dim in the dark and lit under a lamp.
  projoffice: { sunK: 0.18, hemiK: 0.56, hemiTo: C('#7f95c8'), hemiMix: 0.55, groundTo: C('#20222c'), groundMix: 0.6, char: { level: 0.66, lamp: 0.3, sun2: 0 }, pools: 1 },
  // Twinsen's house: a lived-in morning room. The island's full sun and sky fill lit it as if it had no roof; now the
  // daylight comes in from the windows' side (the second-sun term as the window light: warm, soft, from the north and
  // west windows), with pools of it on the floor; the stove's glow on the people
  // (stage 2) the well: underground. Its own light is the shaft of daylight down the rope (the second-sun term, from
  // straight above, on the landing's floor and the ladder), the crystals' cyan and the lamps; the island's sun, which lit
  // it as if there were no ground over it, is down to a trace. People a little dimmer, lit by the crystals and lamps.
  well: { floor: 1.1, place: 'underground', sunK: 0.4, hemiK: 0.75, hemiTo: C('#7c98c4'), hemiMix: 0.35, groundTo: C('#1c2430'), groundMix: 0.45, sun2: { dir: [0.12, 1, 0.08], col: C('#fff0d0'), k: 0.55, wrap: 0.2 }, char: { level: 0.86, lamp: 0.26, sun2: 0.35 }, pools: 1 },
  house: { sunK: 0.5, hemiK: 0.72, hemiTo: C('#ffe6c8'), hemiMix: 0.2, sun2: { dir: [-0.5, 0.5, -0.7], col: C('#ffe2b8'), k: 0.85, wrap: 0.35 }, char: { level: 0.92, lamp: 0.22, sun2: 0.4 }, pools: 1 },
};
// STAGE 3 (everything else; shown in sheet-3, the default): Desert Island and the Hamalayi take
// Twinsun's open air with their own touches; every other room gets a fallback by place — a home, a shop or an office
// (no R.indoor of its own) no longer lit by the island's full sun as if it had no roof; the underground (sewers,
// cellars, mines, caves, the deep installation) dimmer and cooler, lit by its lamps. Rooms with their own R.indoor keep it.
// Ballastra (the expansion's world) stays as it is: its sky needs an artistic decision.
LS.s3 = !/[?&]light=nos3\b/.test(Q);   // (stage 3 the default once shown, sheet-3; ?light=nos3: stages 0–2 only)
const UNDER = /sewer|cellar|mine|cave|shaft|deep|core|gallery|vault|tunnel|bumaze|c3|undergr|crypt|well/i;
const S3 = {
  'twinsun:interior': { floor: 0.9, sunK: 0.68, hemiK: 0.84, char: { level: 0.96, lamp: 0.18, sun2: 0 } },
  'zeelich:interior': { floor: 0.9, sunK: 0.72, hemiK: 0.86, char: { level: 0.96, lamp: 0.18, sun2: 0 } },
  'twinsun:underground': { floor: 1.35, sunK: 0.66, hemiK: 0.96, hemiTo: C('#7c94c0'), hemiMix: 0.3, groundTo: C('#1e242e'), groundMix: 0.4, char: { level: 0.88, lamp: 0.26, sun2: 0 } },
  'zeelich:underground': { floor: 1.35, sunK: 0.68, hemiK: 0.98, hemiTo: C('#8a7cc0'), hemiMix: 0.3, char: { level: 0.88, lamp: 0.26, sun2: 0 } },
  // Desert Island: the sun's stone hot and bright, the shade under the awnings cool (a bluer fill), the sand's colour kept
  desert: { sun2: 'sky', discs: true, hemiK: 0.9, hemiTo: C('#c4d4ec'), hemiMix: 0.18, char: { level: 1, lamp: 0, sun2: 0.5 } },
  // the Hamalayi: a cool sky fill and the low second sun across the snow, so its shape and the paths read
  hamalayi: { sun2: 'sky', discs: true, hemiK: 0.86, hemiTo: C('#c0d6f4'), hemiMix: 0.25, char: { level: 1, lamp: 0, sun2: 0.5 } },
};
LS.S3 = S3;
// SIGNATURES (the user, 29.11: "every area in the game should have its own unique weather, atmosphere and lighting"):
// each area's own air over its world's hours and the weather's own states — fogTo/fogMix: its haze's colour (the sky's
// horizon follows it), fogK: how close the haze comes, nightK: its night's light (a desert's moonlit sand, the snow),
// glowAdd: its own glow (embers, candles, crystals), hemiTo/hemiMix: its fill's colour. Our own design.
const SIG = [
  // the open air
  ['citadel', { fogTo: C('#cfe0ee'), fogMix: 0.12, fogK: 0.95 }],                                        // temperate: sea mist off the bay
  ['desert', { tint: [1.05, 1.0, 0.9], sunTo: C('#ffe0b0'), sunMix: 0.3, fogTo: C('#f2d8b0'), fogMix: 0.36, fogK: 0.78, nightK: 1.15, glowAdd: 0.2 }],                  // dry heat haze; cold, bright starry nights, Kesh's and Port Ludo's windows
  ['hamalayi', { tint: [0.94, 0.99, 1.06], sunTo: C('#dceaff'), sunMix: 0.35, fogTo: C('#e2ecfa'), fogMix: 0.3, fogK: 0.92, nightK: 1.2, hemiTo: C('#c4daf8'), hemiMix: 0.3 }],                            // crisp cold light; moonlit snow
  ['zeelich', { tint: [1.0, 0.98, 1.03], fogTo: C('#e4d8ee'), fogMix: 0.1 }],
  ['isle_otringal', { tint: [1.06, 0.98, 0.93], sunTo: C('#ffc8a0'), sunMix: 0.35, fogTo: C('#f6cfb6'), fogMix: 0.42, fogK: 0.86, hemiTo: C('#ffd0b0'), hemiMix: 0.26 }],          // the warm glow off the cloud sea
  ['isle_knartas', { tint: [0.96, 0.94, 0.92], sunTo: C('#c8b8a8'), sunMix: 0.45, fogTo: C('#968a84'), fogMix: 0.55, fogK: 0.45, sunK: 0.84, hemiTo: C('#c0b0a0'), hemiMix: 0.3 }],  // industrial smoke
  ['isle_mosquibee', { tint: [1.07, 1.02, 0.85], sunTo: C('#ffd070'), sunMix: 0.45, fogTo: C('#f0d07c'), fogMix: 0.5, fogK: 0.5, hemiTo: C('#ffdc88'), hemiMix: 0.32 }], // humid and golden
  ['isle_celebration', { tint: [1.08, 0.95, 0.89], sunTo: C('#ff9a60'), sunMix: 0.35, fogTo: C('#e0906a'), fogMix: 0.28, hemiTo: C('#ffb080'), hemiMix: 0.2, groundTo: C('#6a2a1a'), groundMix: 0.3, glowAdd: 0.6 }],   // embers, the volcano's glow
  ['isle_undergas', { tint: [0.92, 1.0, 1.03], sunTo: C('#a8c8d0'), sunMix: 0.4, fogTo: C('#88a6b0'), fogMix: 0.55, fogK: 0.4, hemiTo: C('#a8c4cc'), hemiMix: 0.2 }],                                   // Under Celebration: a cave mist
  ['isle_platform', { tint: [1.0, 1.03, 0.88], sunTo: C('#e0e49c'), sunMix: 0.35, fogTo: C('#c4cc8c'), fogMix: 0.5, fogK: 0.5, hemiTo: C('#e0e4b0'), hemiMix: 0.18 }],                                    // the gas's haze
  ['isle_orchard', { tint: [0.98, 1.05, 0.94], sunTo: C('#f4ffd8'), sunMix: 0.25, fogTo: C('#d6ecc4'), fogMix: 0.3, fogK: 0.9, hemiTo: C('#eef6d0'), hemiMix: 0.22 }],           // fresh, green-gold
  ['isle_oldwatch', { tint: [0.95, 0.98, 1.06], sunTo: C('#d8e2ff'), sunMix: 0.3, fogTo: C('#c6d2ec'), fogMix: 0.36, fogK: 0.8, hemiTo: C('#d0dcf4'), hemiMix: 0.18 }],                                    // wind-swept, cool
  ['isle_liftdock', { tint: [0.97, 0.99, 1.04], sunTo: C('#e4ecf8'), sunMix: 0.25, fogTo: C('#bac4d4'), fogMix: 0.3, fogK: 0.85, hemiTo: C('#d4dcea'), hemiMix: 0.15 }],                                               // steel and cable
  [/^ballastra$|^bl_arches$|^bl_gardens$/, { fogTo: C('#d4ecec'), fogMix: 0.12 }],                         // Ballastra: a light sea air only (its hours: an artistic decision)
  // the rooms, by what they are for
  [/workshop|forge|smith|kiln|mill/, { tint: [1.07, 0.98, 0.9], sunTo: C('#ffb070'), sunMix: 0.4, hemiTo: C('#ffb070'), hemiMix: 0.36, glowAdd: 0.35, char: { lamp: 0.26 } }],   // the forge's warm light, sparks
  [/tavern|bar|hotel|cellar73|tavcellar/, { tint: [1.08, 0.99, 0.87], sunTo: C('#ffb878'), sunMix: 0.45, hemiTo: C('#ffc080'), hemiMix: 0.4, char: { lamp: 0.28 } }],          // the tavern's warmth
  [/office|archive|council|ticket|terminal|baggage|valves|control/, { tint: [0.95, 0.99, 1.06], sunTo: C('#d8e4ff'), sunMix: 0.35, hemiTo: C('#c8d8ff'), hemiMix: 0.32 }],        // an office's cool light
  [/temple|celtem|buhall|wtent|monast|shrine/, { tint: [1.06, 0.99, 0.9], sunTo: C('#ffc888'), sunMix: 0.4, hemiTo: C('#ffc080'), hemiMix: 0.34, glowAdd: 0.55, floor: 1.2 }],   // candles and crystal light
  // ESMERBASE-202: the Esmers' old base, an interior in the mountain: cool steel-blue fill, the hall's door light; the
  // hangar lit from above by the launch shaft (its daylight as the second-sun term, straight down, as the well's rope shaft)
  [/^esmerhangar$/, { tint: [0.97, 0.99, 1.04], sunK: 0.5, hemiK: 0.82, hemiTo: C('#9aaccc'), hemiMix: 0.35, groundTo: C('#22262e'), groundMix: 0.4, floor: 1.1, sun2: { dir: [0.05, 1, 0.12], col: C('#fff0d0'), k: 0.6, wrap: 0.2 }, char: { level: 0.9, lamp: 0.24, sun2: 0.35 } }],
  [/^esmer/, { tint: [0.97, 0.99, 1.04], sunK: 0.55, hemiK: 0.82, hemiTo: C('#a8b8d0'), hemiMix: 0.3, groundTo: C('#2a2c30'), groundMix: 0.3, char: { level: 0.92, lamp: 0.22, sun2: 0 } }],
  [/school/, { tint: [1.02, 1.01, 0.98], hemiK: 1.05, hemiTo: C('#f4f0e4'), hemiMix: 0.12 }],                                                 // a bright schoolroom
  [/asylum/, { tint: [0.95, 1.02, 0.97], sunTo: C('#d0e4d0'), sunMix: 0.35, hemiTo: C('#c4d8c4'), hemiMix: 0.34 }],                                                              // a cold, pale ward
  [/pharmacy|clinic/, { hemiTo: C('#e0f0ff'), hemiMix: 0.15 }],
  [/obsv|upper|observ/, { hemiTo: C('#a8b8f0'), hemiMix: 0.2, glowAdd: 0.2 }],                                      // the dome's blue
  [/house|home|nbr|nell/, { hemiTo: C('#ffe0c0'), hemiMix: 0.14 }],                                                 // a home's warmth
];
LS.SIG = SIG;
// BRIGHT512 (the tour's measure: Undergas 43 % of the picture very dark, the purple ground; the lift dock 22 %, its purple
// deck; the user, 4.12: "brighten a little", keeping the mood): the sky fill stronger and its bounce from below lighter,
// the sun a touch up; the haze and the grade's colour as they were. ?bright512=old: as before.
const BRIGHT512 = !/[?&]bright512=old\b/.test(Q);
const LIFT512 = {
  isle_undergas: { sunK: 1.12, hemiK: 1.3, groundTo: C('#8a8698'), groundMix: 0.4 },
  isle_liftdock: { sunK: 1.06, hemiK: 1.18, groundTo: C('#9a9eaa'), groundMix: 0.3 },
};
LS.LIFT512 = LIFT512;
LS.AREAS = AREAS; LS.PLACES = PLACES; LS.sky = LSKY; LS.sky261 = SKY261; LS.audit = AUDIT;
// story conditions: [when(game) → true, areas (null: every), patch]. Data slot for e.g. a power failure (electric lamps
// out, the sun unchanged). None in stages 0–1.
const STORY = [
  // the opening's cold open in the well's deep chamber (OPENING-188 shot 1; the user, v179: "too dark" — the crystals on
  // black): a cool fill and a soft cool rim from the vein's side, so the pedestals, the floor and the walls read while the
  // chamber stays dark and strange; the crystals' own glow lights round them (their pools, lightlamps.js)
  { when: (G) => !!G.cine, areas: ['well'], patch: { floor: 2.8, sunK: 0.6, hemiK: 1.45, hemiTo: C('#6a88c8'), hemiMix: 0.5, groundTo: C('#3a4256'), groundMix: 0.5, sun2: { dir: [-0.45, 0.35, -0.82], col: C('#9cc4ff'), k: 0.95, wrap: 0.35 }, char: { level: 0.9, lamp: 0.3, sun2: 0.4 } } },
];
LS.STORY = STORY;

// The sky states (Twinsun's two suns, Zeelich's one; day, golden hour, sunset, night, dawn) live in lightsky.js (P201).
// the world he is on: outdoors from the weather's regions (Zeelich's street and its islands), indoors the world of the
// last open air he was in (a Zeelich house is on Zeelich); Twinsun otherwise
const PLANET_OF = (G) => {
  const R = G.room;
  if (R && !R.outdoor) return LS.lastWorld || 'twinsun';
  const w = !R ? 'twinsun' : R.id === 'zeelich' || R.isle || R.planet === 'zeelich' ? 'zeelich' : 'twinsun';
  LS.lastWorld = w;
  return w;
};
// the profile for where he is now (into `out`): world × place, then the area's own, then the story's
const _prof = { ...IDENTITY, char: { ...IDENTITY.char } };
function profileFor(G, out) {
  const ch = out.char; Object.assign(out, IDENTITY); out.char = Object.assign(ch, IDENTITY.char);   // (its own char object: IDENTITY's is never written)
  const R = G.room, id = R?.id || 'citadel';
  out.world = PLANET_OF(G); out.place = !R || R.outdoor ? 'exterior' : 'interior'; out.dome = false;
  const lay = (p) => { if (!p) return; for (const k in p) { if (k === 'char') Object.assign(out.char, p.char); else out[k] = p[k]; } };
  if (/^ballastra|^bl_/i.test(id)) {   // (Ballastra: a light sea air only; its hours behind ?isles204=1)
    out.place = 'none';
    // (ISLES-204: the open air its hours; its rooms only the night's fade at their windows — no day-time change, no pools)
    if (ISLES204 && (R?.outdoor || !UNDER.test(id))) { out.world = 'ballastra'; if (R?.outdoor) { out.place = 'exterior'; lay(PLACES['ballastra:exterior']); } else out.place = 'interior'; }   // (a room underground — the service tunnel — as it was: no window to fade)
    for (const [k, sig] of SIG) if (k instanceof RegExp && k.test(id)) { lay(sig); break; }
    return id;
  }
  // (stages 1–2: Citadel's open air and Zeelich's (its street, its islands) take their world's exterior; the other
  //  regions — Desert Island, the Hamalayi — wait for stage 3 (identity))
  if (!R || out.world === 'zeelich') lay(PLACES[out.world + ':' + out.place]);
  if (LS.s3 && R && !AREAS[id] && !/^ballastra|^bal_/i.test(id)) {
    if (S3[id]) { out.place = 'exterior'; lay(S3[id]); }
    else if (!R.outdoor && !R.indoor) {   // (a room tuned with its own R.indoor — the mines' "too dark" rounds — is left alone)
      if (UNDER.test(id)) out.place = 'underground';
      lay(S3[out.world + ':' + out.place]);
    }
  }
  if (!AREAS[id]) for (const [k, sig] of SIG) if (k === id || (k instanceof RegExp && k.test(id))) { lay(sig); break; }
  if (BRIGHT512 && LIFT512[id]) lay(LIFT512[id]);
  lay(AREAS[id] || R?.lsArea);   // (PUMPROOM-277: a room may carry its own profile, R.lsArea, as the pump room does)
  for (const s of STORY) if ((!s.areas || s.areas.includes(id)) && s.when(G)) lay(s.patch);
  return id;
}

// ------------------------------------------------------------------------------------------------ the frame's light
// the live state (blended towards the profile; snapped at a scene change)
const cur = { sunK: 1, hemiK: 1, hemiMix: 0, groundMix: 0, s2: 0, s2dir: new THREE.Vector3(0, 1, 0), s2col: new THREE.Color(0, 0, 0), wrap: 0, level: 1, lamp: 0, csun2: 0, discs: 0, pools: 1 };
const hemiTo = new THREE.Color(), groundTo = new THREE.Color(), _c = new THREE.Color(), _v = new THREE.Vector3(), _amb = new THREE.Color();
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const LUM = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
LS.apply = (G, dt) => {
  if (!LS.on || !G?.env) return;
  const t0 = performance.now(), env = G.env, P = _prof;
  const id = profileFor(G, P);
  const snap = id !== LS.area || !(dt > 0) || (G._fadeOp ?? 0) >= 0.999;
  LS.area = id;
  const k = snap ? 1 : 1 - Math.exp(-dt * 6);
  const to = (a, b) => a + (b - a) * k;
  // the area's own air (SIG): its haze's colour and reach, laid first so the sky's horizon meets it
  if (P.fogMix > 0 && P.fogTo) env.fog.color.lerp(P.fogTo, P.fogMix);
  if (P.fogK !== 1 && !env.interior) { env.fog.near *= P.fogK; env.fog.far *= P.fogK; }
  // P201: the sky state over the palette (sunset, night …; noon: nothing), the dome, the lamps, wet ground
  const T = LSKY.apply(G, env, P.world, P.place, P.dome, dt);
  if (P.nightK !== 1 && LSKY.night > 0) { const k = 1 + (P.nightK - 1) * LSKY.night; env.hemi.intensity *= k; env.sun.intensity *= k; }
  if (P.glowAdd) SKYU.lsGlow.value[0] += P.glowAdd;
  // (the area's grade on the frame: a few per cent, so each place reads as itself at a glance; eased at night)
  { const t = P.tint, n = 1 - 0.5 * LSKY.night; G.renderer?.setLsTint?.(t ? 1 + (t[0] - 1) * n : 1, t ? 1 + (t[1] - 1) * n : 1, t ? 1 + (t[2] - 1) * n : 1); }
  if (P.sunMix > 0 && P.sunTo) env.sun.color.lerp(P.sunTo, P.sunMix * (1 - 0.6 * LSKY.night));   // (the area's own light, near as well as far)
  // the second sun: the sky's (Twinsun exteriors; Zeelich's setting sun) or a room's own window light
  let s2 = 0, wrap = 0;
  if (P.sun2 === 'sky') {
    const cover = env.wx?.on ? Math.min(1, (env.wx.cover || 0) * 1.2 + (env.wx.grey || 0)) : 0;
    s2 = T.k2 * (1 - 0.85 * cover);
    _v.copy(T.d2); _c.copy(T.c2); wrap = 0;
  } else if (P.sun2) {
    s2 = P.sun2.k; _v.fromArray(P.sun2.dir).normalize(); _c.copy(P.sun2.col); wrap = P.sun2.wrap ?? 0;
  }
  if (P.sun2 && P.sun2 !== 'sky' && P.world === 'twinsun' && P.place === 'interior') s2 *= 1 - 0.85 * LSKY.night;   // (a window's daylight at night)
  if (snap) { cur.s2dir.copy(s2 > 0 ? _v : cur.s2dir); cur.s2col.copy(_c); }
  else { if (s2 > 0) cur.s2dir.lerp(_v, k).normalize(); cur.s2col.lerp(_c, k); }
  cur.s2 = to(cur.s2, s2); cur.wrap = to(cur.wrap, wrap);
  cur.sunK = to(cur.sunK, P.sunK); cur.hemiK = to(cur.hemiK, P.hemiK);
  cur.hemiMix = to(cur.hemiMix, P.hemiTo ? P.hemiMix : 0); if (P.hemiTo) hemiTo.copy(P.hemiTo);
  cur.groundMix = to(cur.groundMix, P.groundTo ? P.groundMix : 0); if (P.groundTo) groundTo.copy(P.groundTo);
  // (P201: outdoors at night people dim with the world and take the lamps' light, so nobody looks pasted on the dark)
  const nOut = P.place === 'exterior' ? LSKY.night : 0;
  // (LAMP-252: the people take the lamps' light as soon as the lamps are lit — dusk too — not only at full night)
  // (LAMPS-315: dawn counts as day for the lamps' share: lightsky.js F.lamps315)
  const kLamp = smooth(((LAMPS315 ? T.lamps315 : T.lamps) - 1.15) / 1.0), nLamp = P.place === 'exterior' && lamp252On(G) ? Math.max(nOut, kLamp) : nOut;
  if (LAMP252) LAMPU.lsLampN.value[0] = 0;   // (no lamp term unless the open air's lamps set it below this frame)
  cur.level = to(cur.level, P.char.level * (1 - 0.22 * nOut)); cur.lamp = to(cur.lamp, P.char.lamp + 0.26 * nLamp); cur.csun2 = to(cur.csun2, P.char.sun2);
  cur.discs = to(cur.discs, P.discs && !env.interior ? 1 : 0); cur.pools = to(cur.pools, P.pools);
  // onto the scene's lights (multiplying what the palette, the weather and R.indoor set this frame)
  env.sun.intensity *= cur.sunK; env.hemi.intensity *= cur.hemiK;
  if (cur.hemiMix > 0.001) env.hemi.color.lerp(hemiTo, cur.hemiMix);
  if (cur.groundMix > 0.001) env.hemi.groundColor.lerp(groundTo, cur.groundMix);
  // (the user, v179 and sheet-3: no near-black frame where the subject sits on black — a cave, a crystal chamber, a cellar:
  //  under the area's floor of light the sky fill is raised to meet it; the approved dark office keeps its own)
  cur.floor = to(cur.floor ?? 0, P.floor || 0);
  if (cur.floor > 0.01) { const lv = env.sun.intensity * LUM(env.sun.color) + env.hemi.intensity * LUM(env.hemi.color), hl = LUM(env.hemi.color); if (lv < cur.floor && hl > 0.01) env.hemi.intensity += (cur.floor - lv) / hl; }
  // the second sun's uniform: its strength in the sun's units (the island sun's intensity × the state's share, so the
  // weather's dimming and the storm reach it too; a room's: of the room's daylight)
  const S2 = U.lsSun2.value, base = env.interior ? 2.6 : env.sun.intensity / Math.max(0.05, cur.sunK);
  const s2i = cur.s2 * base;
  S2[0] = cur.s2dir.x; S2[1] = cur.s2dir.y; S2[2] = cur.s2dir.z; S2[3] = s2i > 0.002 ? 1 : 0;
  S2[4] = cur.s2col.r * s2i; S2[5] = cur.s2col.g * s2i; S2[6] = cur.s2col.b * s2i; S2[7] = cur.wrap;
  // the people
  const CH = U.uLsChar.value; CH[0] = cur.level; CH[1] = cur.lamp; CH[2] = cur.csun2; CH[3] = 0;
  // the authored pools: fainter where the rung has more real lamps to draw them (8 / 4 / 2)
  const n = G.lightPool?.lights.length ?? 8;
  POOL_MAT.opacity = cur.pools * (n >= 8 ? 0.6 : n >= 4 ? 0.78 : 1);
  // the user (29.11): every lamp lights its surroundings at night — the ones without a real light slot too (lightlamps.js)
  // (the user, sheet-3: "make sure ALL the lamps work and give light": the rooms' lamps too — lit day and night, their pools
  //  fainter where the rung has more real lights to draw them)
  const nLights = G.lightPool?.lights.length ?? 8;
  if (P.place === 'exterior') {
    // (LAMPS-272: the night's own light on open ground — the hemisphere's sky, the sun or moon, the second sun — that the
    //  far lamps' pools are a share of: lightlamps.js)
    if (LAMPS272) {
      _amb.copy(env.hemi.color).multiplyScalar(env.hemi.intensity);
      _v.copy(env.sun.position).sub(env.sun.target.position).normalize();
      if (_v.y > 0) _amb.add(_c.copy(env.sun.color).multiplyScalar(env.sun.intensity * _v.y * 0.8));
      if (S2[3] > 0 && S2[1] > 0) _amb.add(_c.setRGB(S2[4] * S2[1], S2[5] * S2[1], S2[6] * S2[1]));
    }
    LS.lampSites = lampsFor(G, G.room ? G.room.group : G.world?.root, NIGHT_POOL, kLamp, { id, amb: LAMPS272 ? _amb : null });
  }
  else restoreBulbs();   // (LAMPDAY-289: indoors every bulb at its own glow, day and night)
  if (P.place !== 'exterior' && (P.place === 'interior' || P.place === 'underground') && id !== 'house' && id !== 'projoffice' && P.world !== 'ballastra') LS.lampSites = lampsFor(G, G.room?.group, NIGHT_POOL, nLights >= 8 ? 0.4 : nLights >= 4 ? 0.6 : 0.85, { inside: true, id });
  torch(G);
  LS.stats.ms = performance.now() - t0;
};

// the guard's torch (Zoé's office): its lamp marker on the floor where the beam ends; dark with no watcher on his round
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _q = new THREE.Quaternion();
function torch(G) {
  const L = G.room?.lsTorch;
  if (!L) return;
  let lit = null;
  if (G.watching) for (const w of G.watching) if (w.active && w.torch?.visible && w.torch.userData.beam?.visible) { lit = w; break; }
  if (!lit) { L.intensity = 0; return; }
  const T = lit.torch, lens = T.userData.lens, beam = T.userData.beam;
  lens.getWorldPosition(_a);
  beam.getWorldQuaternion(_q); _b.set(0, -1, 0).applyQuaternion(_q);   // (the beam runs down its own −y)
  const len = Math.max(0.3, Math.min(2.6, beam.getWorldScale(_v).y));   // (the cone is 1 long: its world scale is its length)
  _a.addScaledVector(_b, len * 0.85);
  const fy = lit.npc.pos.y;
  L.parent.worldToLocal(_a.setY(Math.max(fy + 0.45, Math.min(_a.y, fy + 1.4))));
  L.position.copy(_a);
  L.intensity = L.userData.lsOn;
}

// ------------------------------------------------------------------------------------------------ the sky
// Environment's sky dome, under the switch: P201's dome shader (lightsky.js SKY_FS: the gradient, the low sun's glow, the
// clouds, stars, the moon, the suns' soft discs, the haze band), its own uniforms kept. The dome is drawn behind
// everything with the depth test on, so a roof or a ridge in front of a sun hides its disc.
LS.attach = (G) => {
  if (!LS.on) return;
  LS.game = G;
  const m = G.env?.clouds?.material;
  if (m?.isShaderMaterial && m.uniforms.uHorizon && m.uniforms.uTex) {
    m.uniforms.uLsSky = SKYU.uLsSky; m.uniforms.uLsSkyB = SKYU.uLsSkyB;
    m.fragmentShader = SKY_FS;
    m.needsUpdate = true;
    SKY261.sync?.(G);   // (SKY-261: the new dome for the preset, before the early warm-up)
  } else console.warn('light: the sky shader not as expected; the old sky kept');
  if (!POOL_MAT.map) POOL_MAT.map = poolTex();
  NIGHT_POOL.map = POOL_MAT.map;
  warmMaterial(POOL_MAT); warmLamps(G.scene);   // (the lamps' night pools share the rooms' pool program; their halos: one more)
};

// ------------------------------------------------------------------------------------------------ authored light pools
// pools: [{ x, z, y, w, d, rot, col, k, rect }] in the parent's space: a soft pool w × d m on the floor (rect: a window's
// soft-edged square of light; otherwise a round lamp pool). One merged mesh, additive, never casting or receiving shadow,
// 9 mm over the floor, under a rug (over one with y; STRIPES-314), depth test on, no depth write: no z-fighting, no sorting.
let POOL_TEX = null;
function poolTex() {
  if (POOL_TEX) return POOL_TEX;
  const W = 128, H = 64, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'), im = x.createImageData(W, H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let v;
    if (i < 64) { const u = (i + 0.5) / 32 - 1, w = (j + 0.5) / 32 - 1, r = Math.hypot(u, w); v = r >= 1 ? 0 : Math.pow(1 - r * r, 1.6); }
    else { const u = Math.abs((i - 64 + 0.5) / 32 - 1), w = Math.abs((j + 0.5) / 32 - 1); v = smooth((1 - u) / 0.35) * smooth((1 - w) / 0.35); }
    const o = (j * W + i) * 4; im.data[o] = im.data[o + 1] = im.data[o + 2] = Math.round(v * 255); im.data[o + 3] = 255;
  }
  x.putImageData(im, 0, 0);
  POOL_TEX = new THREE.CanvasTexture(cv); POOL_TEX.colorSpace = THREE.SRGBColorSpace;
  return POOL_TEX;
}
const POOL_MAT = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, toneMapped: true });
POOL_MAT.name = 'lightspec-pools';
POOL_MAT.userData.noShadow = true;
// STRIPES-314: a floor pool over a rug lay in the rug's own plane (both 1.2 cm over the floor: Twinsen's bedroom, the
// north-west window's pool on the reading corner's rug; the project office's overhead glow on the hologram's rug's edge;
// tests/interior-flicker.mjs "seen flickering"), and the depth test let it through on some pixels and not on others,
// changing as the camera moved. In a still frame the rug won almost everywhere, so the pool now lies 9 mm over the floor,
// 3 mm under the rug: the rug always wins, the look of a still frame kept (a pool meant to lie over a rug says so with y,
// as the hologram's does: 2 cm, still over). Same draws, same cost. `?stripes314=old`: 1.2 cm, as before
const POOL_LIFT = typeof location !== 'undefined' && /[?&]stripes314=old\b/.test(location.search) ? 0.012 : 0.009;
export function lightPools(parent, pools) {
  if (!LS.on || !pools.length) return null;
  if (!POOL_MAT.map) POOL_MAT.map = poolTex();
  const pos = [], uv = [], col = [], idx = [];
  for (const p of pools) {
    const c = (p.col?.isColor ? p.col : C(p.col || '#ffe2b0')).clone().convertSRGBToLinear().multiplyScalar(p.k ?? 0.5);
    const cs = Math.cos(p.rot || 0), sn = Math.sin(p.rot || 0), hw = p.w / 2, hd = (p.d ?? p.w) / 2, y = (p.y ?? 0) + POOL_LIFT, u0 = p.rect ? 0.5 : 0, v = pos.length / 3;
    for (const [a, b, s, t] of [[-hw, -hd, 0, 0], [hw, -hd, 1, 0], [hw, hd, 1, 1], [-hw, hd, 0, 1]]) {
      pos.push(p.x + a * cs + b * sn, y, p.z - a * sn + b * cs); uv.push(u0 + s * 0.5, t); col.push(c.r, c.g, c.b);
    }
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, POOL_MAT);
  m.name = 'lightPools'; m.castShadow = false; m.receiveShadow = false; m.renderOrder = 2; m.userData.keep = true; m.userData.noShadow = true;
  parent.add(m);
  return m;
}
export const POOLS_MATERIAL = POOL_MAT;
// the outdoor lamps' pools at night (lightlamps.js): the same program, their own strength (the night's share)
const NIGHT_POOL = POOL_MAT.clone(); NIGHT_POOL.name = 'lightspec-lamp-pools'; NIGHT_POOL.opacity = 0;

// what the shots tool and tests read
LS.info = () => ({ area: LS.area, lampSites: LS.lampSites ?? 0, sky: LSKY.state, world: _prof.world, wet: +LSKY.wet.toFixed(2), lamps: +(LS.game?.lightPool?.gain ?? 1).toFixed(2), sun2: +U.lsSun2.value[3] && +(U.lsSun2.value[4] + U.lsSun2.value[5] + U.lsSun2.value[6]).toFixed(3), char: [...U.uLsChar.value].map((v) => +v.toFixed(3)), sunK: +cur.sunK.toFixed(3), hemiK: +cur.hemiK.toFixed(3), pools: +POOL_MAT.opacity.toFixed(2), ms: +LS.stats.ms.toFixed(3) });
