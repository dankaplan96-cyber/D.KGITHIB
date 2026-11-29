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

const Q = typeof location !== 'undefined' ? location.search : '';
// (the user approved stages 0-1 on 29.11: the default; ?light=old for the previous light)
export const LS = { on: !/[?&]light=old\b/.test(Q), area: null, stats: { ms: 0 } };
if (typeof window !== 'undefined') window.__ls = LS;

// ------------------------------------------------------------------------------------------------ shared uniforms
// (Float32Array values: three's uniform cloning passes them by reference, so one array feeds every program)
const U = {
  lsSun2: { value: new Float32Array(8) },              // [dir.xyz (towards the sun, world), on] [colour × strength, wrap]
  uLsChar: { value: new Float32Array([1, 0, 0, 0]) },  // the people: [level, lamps' gain, second sun's gain, -]
  uLsSky: { value: new Float32Array(16) },             // sky discs: [sun1 dir, radius°] [sun1 rgb, k] [sun2 dir, radius°] [sun2 rgb, k]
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
  C.lights_pars_begin = C.lights_pars_begin.replace('uniform vec3 ambientLightColor;', 'uniform vec3 ambientLightColor;' + SUN2_PARS);
  C.lights_fragment_begin += SUN2;
  for (const S of Object.values(THREE.ShaderLib)) if (S?.uniforms) S.uniforms.lsSun2 = U.lsSun2;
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
				lsAdd += pointLights[ i ].color * getDistanceAttenuation( lsD, pointLights[ i ].distance, pointLights[ i ].decay ) * ( 0.35 + 0.65 * saturate( dot( geometryNormal, lsV / max( lsD, 1e-4 ) ) ) );
			}
			lsAdd *= uLsChar.y;
		}
		#endif
		if ( lsSun2[ 0 ].w > 0.0 && uLsChar.z > 0.0 ) {
			vec3 lsDir = normalize( ( viewMatrix * vec4( lsSun2[ 0 ].xyz, 0.0 ) ).xyz );
			lsAdd += uLsChar.z * lsSun2[ 1 ].rgb * saturate( dot( geometryNormal, lsDir ) );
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
const IDENTITY = Object.freeze({ sunK: 1, hemiK: 1, hemiTo: null, hemiMix: 0, groundTo: null, groundMix: 0, sun2: null, discs: false, char: Object.freeze({ level: 1, lamp: 0, sun2: 0 }), pools: 1 });
const C = (h) => new THREE.Color(h);
const PLACES = {
  // Twinsun, in the open: two suns. The sky fill gives a little back for the second sun's directional light, so the shaded
  // sides get a direction instead of an overall lift
  'twinsun:exterior': { sun2: 'sky', discs: true, hemiK: 0.88, char: { level: 1, lamp: 0, sun2: 0.55 } },
};
const AREAS = {
  // P166 (the user, 28.11): Zoé's mini-mission, the Project office after hours. The daylight fill nearly gone, a cool
  // dark blue in the room; its light is its own: the desk lamps' warm pools, the hologram's cyan, the cyan strip on the
  // dado, the open door's grey daylight, and the guard's torch. People are dim in the dark and lit under a lamp.
  projoffice: { sunK: 0.18, hemiK: 0.56, hemiTo: C('#7f95c8'), hemiMix: 0.55, groundTo: C('#20222c'), groundMix: 0.6, char: { level: 0.66, lamp: 0.3, sun2: 0 }, pools: 1 },
  // Twinsen's house: a lived-in morning room. The island's full sun and sky fill lit it as if it had no roof; now the
  // daylight comes in from the windows' side (the second-sun term as the window light: warm, soft, from the north and
  // west windows), with pools of it on the floor; the stove's glow on the people
  house: { sunK: 0.5, hemiK: 0.72, hemiTo: C('#ffe6c8'), hemiMix: 0.2, sun2: { dir: [-0.5, 0.5, -0.7], col: C('#ffe2b8'), k: 0.85, wrap: 0.35 }, char: { level: 0.92, lamp: 0.22, sun2: 0.4 }, pools: 1 },
};
LS.AREAS = AREAS; LS.PLACES = PLACES;
// story conditions: [when(game) → true, areas (null: every), patch]. Data slot for e.g. a power failure (electric lamps
// out, the sun unchanged). None in stages 0–1.
const STORY = [];
LS.STORY = STORY;

// Twinsun's sky states, keyed on the weather's own day (src/game/weather.js DAY: morning, noon, golden hour — never a
// night). The first sun is the island's (environment.js SUN_CITADEL, fixed); the second is authored per state:
// noon: both high (the second opposite the first, from the north-east, pale); golden hour: one low warm sun over the
// sea to the east, the first still high; morning: the second low and rose-white. Weather's cover (rain, storm, haze)
// eases the second sun out (muted overcast); so does its going under the horizon. Weather off (the tests' boot, the
// setting off): noon.
const SKY = {
  morning: { az: [0.62, -0.78], el: 11, col: C('#ffd8cc'), k: 0.3 },
  noon: { az: [0.86, -0.5], el: 22, col: C('#fff2dc'), k: 0.26 },
  golden: { az: [0.94, 0.34], el: 6, col: C('#ffb874'), k: 0.6 },
};
const DAY = [[0, 'morning'], [0.08, 'morning'], [0.26, 'noon'], [0.55, 'noon'], [0.72, 'golden'], [0.86, 'golden'], [1, 'morning']];
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const D2R = Math.PI / 180;
const _sky = { dir: new THREE.Vector3(), col: new THREE.Color(), k: 0, el: 0 };
function skyAt(phase) {
  let i = 0; while (i < DAY.length - 2 && phase >= DAY[i + 1][0]) i++;
  const A = SKY[DAY[i][1]], B = SKY[DAY[i + 1][1]], t = A === B ? 0 : smooth((phase - DAY[i][0]) / (DAY[i + 1][0] - DAY[i][0]));
  const ax = A.az[0] + (B.az[0] - A.az[0]) * t, az = A.az[1] + (B.az[1] - A.az[1]) * t, h = Math.hypot(ax, az) || 1;
  const el = (A.el + (B.el - A.el) * t) * D2R;
  _sky.dir.set(ax / h * Math.cos(el), Math.sin(el), az / h * Math.cos(el));
  _sky.col.copy(A.col).lerp(B.col, t); _sky.k = A.k + (B.k - A.k) * t; _sky.el = el / D2R;
  return _sky;
}
const PLANET_OF = (G) => {
  const R = G.room;
  if (!R) return 'twinsun';
  if (!R.outdoor) return 'twinsun';
  return /zeel|^z/i.test(R.id) || R.planet === 'zeelich' ? 'zeelich' : 'twinsun';
};
// the profile for where he is now (into `out`): world × place, then the area's own, then the story's
const _prof = { ...IDENTITY, char: { ...IDENTITY.char } };
function profileFor(G, out) {
  const ch = out.char; Object.assign(out, IDENTITY); out.char = Object.assign(ch, IDENTITY.char);   // (its own char object: IDENTITY's is never written)
  const R = G.room, id = R?.id || 'citadel';
  const place = !R ? 'exterior' : R.outdoor ? 'exterior' : 'interior';
  // stage 1: Citadel's open air takes the Twinsun exterior; other regions wait for their stage (identity)
  const key = PLANET_OF(G) + ':' + place;
  const lay = (p) => { if (!p) return; for (const k in p) { if (k === 'char') Object.assign(out.char, p.char); else out[k] = p[k]; } };
  if (!R) lay(PLACES[key]);
  lay(AREAS[id]);
  for (const s of STORY) if ((!s.areas || s.areas.includes(id)) && s.when(G)) lay(s.patch);
  return id;
}

// ------------------------------------------------------------------------------------------------ the frame's light
// the live state (blended towards the profile; snapped at a scene change)
const cur = { sunK: 1, hemiK: 1, hemiMix: 0, groundMix: 0, s2: 0, s2dir: new THREE.Vector3(0, 1, 0), s2col: new THREE.Color(0, 0, 0), wrap: 0, level: 1, lamp: 0, csun2: 0, discs: 0, pools: 1 };
const hemiTo = new THREE.Color(), groundTo = new THREE.Color(), _c = new THREE.Color(), _v = new THREE.Vector3();
const LUM = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
LS.apply = (G, dt) => {
  if (!LS.on || !G?.env) return;
  const t0 = performance.now(), env = G.env, P = _prof;
  const id = profileFor(G, P);
  const snap = id !== LS.area || !(dt > 0) || (G._fadeOp ?? 0) >= 0.999;
  LS.area = id;
  const k = snap ? 1 : 1 - Math.exp(-dt * 6);
  const to = (a, b) => a + (b - a) * k;
  // the second sun: the sky's (Twinsun exteriors) or a room's own window light
  let s2 = 0, wrap = 0;
  if (P.sun2 === 'sky') {
    const W = G.weather, pl = W?.P?.twinsun;
    const S = skyAt(W?.enabled?.() && pl ? pl.phase : 0.3);
    const cover = env.wx?.on ? Math.min(1, (env.wx.cover || 0) * 1.2 + (env.wx.grey || 0)) : 0;
    s2 = S.k * smooth((S.el + 1) / 5) * (1 - 0.85 * cover);
    _v.copy(S.dir); _c.copy(S.col); wrap = 0;
  } else if (P.sun2) {
    s2 = P.sun2.k; _v.fromArray(P.sun2.dir).normalize(); _c.copy(P.sun2.col); wrap = P.sun2.wrap ?? 0;
  }
  if (snap) { cur.s2dir.copy(s2 > 0 ? _v : cur.s2dir); cur.s2col.copy(_c); }
  else { if (s2 > 0) cur.s2dir.lerp(_v, k).normalize(); cur.s2col.lerp(_c, k); }
  cur.s2 = to(cur.s2, s2); cur.wrap = to(cur.wrap, wrap);
  cur.sunK = to(cur.sunK, P.sunK); cur.hemiK = to(cur.hemiK, P.hemiK);
  cur.hemiMix = to(cur.hemiMix, P.hemiTo ? P.hemiMix : 0); if (P.hemiTo) hemiTo.copy(P.hemiTo);
  cur.groundMix = to(cur.groundMix, P.groundTo ? P.groundMix : 0); if (P.groundTo) groundTo.copy(P.groundTo);
  cur.level = to(cur.level, P.char.level); cur.lamp = to(cur.lamp, P.char.lamp); cur.csun2 = to(cur.csun2, P.char.sun2);
  cur.discs = to(cur.discs, P.discs && !env.interior ? 1 : 0); cur.pools = to(cur.pools, P.pools);
  // onto the scene's lights (multiplying what the palette, the weather and R.indoor set this frame)
  env.sun.intensity *= cur.sunK; env.hemi.intensity *= cur.hemiK;
  if (cur.hemiMix > 0.001) env.hemi.color.lerp(hemiTo, cur.hemiMix);
  if (cur.groundMix > 0.001) env.hemi.groundColor.lerp(groundTo, cur.groundMix);
  // the second sun's uniform: its strength in the sun's units (the island sun's intensity × the state's share, so the
  // weather's dimming and the storm reach it too; a room's: of the room's daylight)
  const S2 = U.lsSun2.value, base = env.interior ? 2.6 : env.sun.intensity / Math.max(0.05, cur.sunK);
  const s2i = cur.s2 * base;
  S2[0] = cur.s2dir.x; S2[1] = cur.s2dir.y; S2[2] = cur.s2dir.z; S2[3] = s2i > 0.002 ? 1 : 0;
  S2[4] = cur.s2col.r * s2i; S2[5] = cur.s2col.g * s2i; S2[6] = cur.s2col.b * s2i; S2[7] = cur.wrap;
  // the people
  const CH = U.uLsChar.value; CH[0] = cur.level; CH[1] = cur.lamp; CH[2] = cur.csun2; CH[3] = 0;
  // the sky's discs: the first sun (env.sunDir) and the second (when it is up)
  const SK = U.uLsSky.value, sd = env.sunDir;
  SK[0] = sd.x; SK[1] = sd.y; SK[2] = sd.z; SK[3] = 1.5;
  _c.copy(env.sun.color); SK[4] = _c.r; SK[5] = _c.g; SK[6] = _c.b; SK[7] = cur.discs;
  SK[8] = cur.s2dir.x; SK[9] = cur.s2dir.y; SK[10] = cur.s2dir.z; SK[11] = 1.15;
  SK[12] = cur.s2col.r; SK[13] = cur.s2col.g; SK[14] = cur.s2col.b; SK[15] = cur.discs * Math.min(1, cur.s2 / 0.3);
  // the authored pools: fainter where the rung has more real lamps to draw them (8 / 4 / 2)
  const n = G.lightPool?.lights.length ?? 8;
  POOL_MAT.opacity = cur.pools * (n >= 8 ? 0.6 : n >= 4 ? 0.78 : 1);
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

// ------------------------------------------------------------------------------------------------ the sky's discs
const SKY_DISCS = `
uniform vec4 uLsSky[ 4 ];
vec3 lsDisc( vec3 d, vec4 s, vec4 c, float cov ) {
	if ( c.w <= 0.001 ) return vec3( 0.0 );
	float x = dot( d, normalize( s.xyz ) ), r = cos( s.w * 0.0174533 );
	float disc = smoothstep( r - 0.00012, r + 0.00006, x );
	float halo = pow( max( x, 0.0 ), 900.0 ) * 0.45 + pow( max( x, 0.0 ), 60.0 ) * 0.1;
	return ( mix( vec3( 1.0 ), c.rgb, 0.35 ) * disc * 1.1 + c.rgb * halo ) * c.w * ( 1.0 - 0.75 * cov );
}
`;
// Environment's sky dome, under the switch: the two discs added before its colour space line. The dome is drawn behind
// everything with the depth test on, so a roof or a ridge in front of a sun hides its disc.
LS.attach = (G) => {
  if (!LS.on) return;
  LS.game = G;
  const m = G.env?.clouds?.material;
  if (m?.isShaderMaterial && m.fragmentShader.includes('gl_FragColor = vec4(col, 1.0);')) {
    m.uniforms.uLsSky = U.uLsSky;
    m.fragmentShader = m.fragmentShader.replace('varying vec3 vDir;', 'varying vec3 vDir;' + SKY_DISCS)
      .replace('gl_FragColor = vec4(col, 1.0);', 'col += lsDisc( d, uLsSky[ 0 ], uLsSky[ 1 ], c ) + lsDisc( d, uLsSky[ 2 ], uLsSky[ 3 ], c );\n  gl_FragColor = vec4(col, 1.0);');
    m.needsUpdate = true;
  } else console.warn('light=new: the sky shader not as expected; no sun discs');
  warmMaterial(POOL_MAT);
};

// ------------------------------------------------------------------------------------------------ authored light pools
// pools: [{ x, z, y, w, d, rot, col, k, rect }] in the parent's space: a soft pool w × d m on the floor (rect: a window's
// soft-edged square of light; otherwise a round lamp pool). One merged mesh, additive, never casting or receiving shadow,
// 1.2 cm over the floor (over a rug too, with y) with the depth test on and no depth write: no z-fighting, no sorting.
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
export function lightPools(parent, pools) {
  if (!LS.on || !pools.length) return null;
  if (!POOL_MAT.map) POOL_MAT.map = poolTex();
  const pos = [], uv = [], col = [], idx = [];
  for (const p of pools) {
    const c = (p.col?.isColor ? p.col : C(p.col || '#ffe2b0')).clone().convertSRGBToLinear().multiplyScalar(p.k ?? 0.5);
    const cs = Math.cos(p.rot || 0), sn = Math.sin(p.rot || 0), hw = p.w / 2, hd = (p.d ?? p.w) / 2, y = (p.y ?? 0) + 0.012, u0 = p.rect ? 0.5 : 0, v = pos.length / 3;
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

// what the shots tool and tests read
LS.info = () => ({ area: LS.area, sun2: +U.lsSun2.value[3] && +(U.lsSun2.value[4] + U.lsSun2.value[5] + U.lsSun2.value[6]).toFixed(3), char: [...U.uLsChar.value].map((v) => +v.toFixed(3)), sunK: +cur.sunK.toFixed(3), hemiK: +cur.hemiK.toFixed(3), pools: +POOL_MAT.opacity.toFixed(2), ms: +LS.stats.ms.toFixed(3) });
