// LIGHTING-SPEC / P201, the user (29.11): "don't forget that the lamps should light up and affect their surroundings
// with their light at night". The real lights are few (the light pool's 8 / 4 / 2 slots, the nearest lamps), so every
// outdoor lamp also gets the cheap part of its light, which never runs out:
//   - a soft pool of its light on the ground under it (one merged additive mesh per area, the rooms' pool material);
//   - a halo round its bulb (one batch of camera-facing points per area, additive, depth-tested: a wall hides it).
// Both fade in at dusk and out by day with the sky state's lamp gain (lightsky.js), so by day nothing shows. The lamps
// are found from the drawn world itself (no builder lists them): the meshes whose material glows (an emissive colour of
// some strength, not a window pane), clustered into bulb-sized sites on a 1 m lattice, between 1.2 and 9 m over the
// ground. The nearest lamps still take the real light slots (walls, doors, people passing lit; their highlights on wet
// ground). Scanned once per area, the first frame it is shown (behind the scene change's black); one program each for
// the pools (the rooms' own) and the halos (made in the warm-up).
import * as THREE from 'three';
import { shownKey } from './low613.js';   // (LOW-613: the new Low's row of the lamp term)

// LAMP-252 (P252, the user 30.11, a photo of a Citadel street lamp at dusk on grass: "make a lighting simulation, not like
// now"): ON by default since APPROVALS-1 (the user 1.12: "approved, with a bit of blue"); `?lamp252=old` the old painted
// pools (then nothing below runs and no shader text changes; `?lamp252=1` is the default). The outdoor
// lamps' night pools above were an unlit additive quad laid flat at the height of the lamp's foot: one pale colour
// added on top of whatever was under it (a blue globe's hue drawn to the warm white came out a neutral pale grey-white),
// cut by the grass wherever the ground rose through the quad and hanging in the air where it fell away (a bank, the
// water by a jetty) — a painted disc. With the switch, on High and Medium, the pool is LIGHT instead:
//   - a term in every lit world material (appended to three's lights chunk with the second sun, the same guard: never
//     the people's ramp, LS_NO_SUN2): up to LAMP_MAX lamps near the hero, each exactly a point light's diffuse part —
//     three's own distance falloff from the bulb and the surface's facing — times the surface's own colour. Grass
//     takes the lamp's light as lit grass, a path as a lit path, a wall facing the lamp lights up, ground falling away
//     simply gets less. One shared uniform array and a count (0 by day and on Low: the loop never runs); the same
//     programs as before (the text is in every lit program, so their number does not change).
//   - every outdoor lamp found (a glowing bulb with no light of its own) gets an invisible lamp marker in the light
//     pool, so the nearest lamps hold the pool's real lights as the builders' lamps do: Twinsen and the people walking
//     through a pool are lit by it (the people's ramp reads the pool's lights; they get no new code). The term leaves
//     out exactly what a lamp's real light gives (the complement of its slot's fade), so the hand-over is seamless.
//   - one colour rule for the term and the real light, from the bulb's own glass (lampCol): a warm or white bulb's hue drawn
//     most of the way to a lamp's warm white (#ffc890, 75 %); a blue globe's drawn 70 % to white instead, keeping a hint
//     of its blue (APPROVALS-1, "with a bit of blue": a soft cool white, #dce4ff). Drawing a blue globe part of the way to
//     the warm white does not give that: in linear light green is low at both ends, so half-way is lilac (G < R < B).
// Low keeps the old pools (no markers lit, no term).
// VISUAL-266 (the user, 1.12: "the lamp light in rooms too"): the rooms that had lamp pools (homes, shops, the taverns,
// the cellars and the other rooms underground; still not Twinsen's house, the project office or Ballastra) take the
// same term instead of their flat pools, on High and Medium (Low: the pools as before; `?lamp266=old`: the rooms' pools
// as before, the open air unchanged). Indoors the term is the only new thing: a builder's own room light keeps its
// colour, strength and fall (no lamp colour rule, no night gain) and is drawn by the term only while it has no real
// light of the pool's (Medium's four, a room with more lamps); a glowing bulb with no light of its own gets a marker that
// only the term reads (never a source of the light pool: the rooms' real lights and their hand-overs stay as they
// were), lit day and night, soft (a fall of 1, I266 at its height share, shared with its neighbours as outdoors); a light
// with no bulb by it (a ceiling fill, a stove) had a pool its real light does not give: a term-only marker of its colour,
// at most H266 m over the floor under it, gives that pool as light (I266_FILL). At
// most LAMP_KIN lamps a room in the term (High 6, Medium 4; the battery profile 3). The same programs (the term's text is
// in every lit program already); one draw fewer a room (its pools' mesh hidden).
const Q252 = typeof location !== 'undefined' ? location.search : '';
export const LAMP252 = !/[?&]lamp252=old\b/.test(Q252);   // (APPROVALS-1: the default; before, /[?&]lamp252=1\b/)
export const LAMP266 = LAMP252 && !/[?&]lamp266=old\b/.test(Q252);
// LAMPS-272 (the user, in Zeelich: "the street lighting turns on only when I come near; street lights must ALL work as
// soon as it gets dark"): the term above lights the ground for the K lamps nearest the hero (16 High, 8 Medium, 4 on
// battery) that are in view and within DMAX m, faded out at the edge of that set, and the flat pools are hidden — so
// every other lamp's bulb and halo glowed (they follow the hour, lightsky.js lsGlow and HALO_MAT) over unlit ground,
// and the ground under each lamp lit up as he came near. With the switch (the default; `?lamps272=old` as before),
// outdoors on High and Medium every lamp site also gets a FAR POOL: its share of light the term and its real light do
// not give (1 − real − term: all of it far away, nothing once the term has it; the hand-over is a cross-fade over the
// term's own band, never a pop). A far pool is the term's own light on the ground — the same colour, strength, fall,
// reach and facing — summed per point of one lattice over the ground the area's lamps reach (1.5 m; the ground found
// from the lamps' feet up, so no roof, post or awning catches it), and drawn as light ON the surface: the frame is
// multiplied by 1 + E_far / (A + E_near), A the night's own light on open ground (the hemisphere, the moon and the
// second sun, given each frame by lightspec.js), E_near what the real lights and the term already give there — a lit
// surface's colour times the lamp's light, so grass stays grass and a path a path (not the old painted disc of one pale
// colour), and overlapping pools add, never compound. Measured against the term drawing the same lamps: the same light on
// the ground (median 1.0, one lamp and twelve); a far lamp's walls and posts get none. One mesh and one draw per outdoor
// area from dusk, one program (made in the warm-up), nothing in the lit programs' text; hidden by day and on Low (the
// old pools as before). Rooms keep VISUAL-266's term as it was.
export const LAMPS272 = LAMP252 && !/[?&]lamps272=old\b/.test(Q252);
// PERF-281 (on by default; `?perf281=old` or `?perf281far=old` as before): the far pools' lattice was summed again and
// sent up whole (both attributes, 86 KB on Citadel's square) every frame from dusk, standing still included: a lamp's
// share was compared, as a double, with the Float32Array copy it was stored in, and a strength that is not a float32 never
// matched its own copy. Now a share is compared as it is stored (Math.fround), so the lattice is summed only when a lamp's
// share really changed; and then only the points of the lamps that changed are summed again — each such point from all of
// its lamps, in the whole sum's own order (its pairs are one run, laid point by point), so every value is the very float
// the whole sum gives — and only those points of each attribute are sent up (each lamp's points as runs). The picture is
// bit for bit the same.
const PERF281 = !/[?&]perf281(far)?=old\b/.test(Q252);
// PERF-284 (on by default; `?perf284pool=old` as before). (1) The far pools' lattice holds each lamp's light without the
// frame's common lamp factor — the night's lamp gain (LightPool.gain) times the night's share (`k`, the markers'
// strength) — and the shader multiplies by it (lsFarG): while the sky blends (sunset → dusk → night → dawn) that factor
// changes every frame, and with it in the lattice every lamp counted as changed and the lattice was sent up whole every
// frame (83.7 KB on Citadel's square); now only a lamp whose own strength changes is summed again (a builder's light,
// whose strength is not the night's share, while the share moves; a flickering fire). (2) Only the lattice's triangles
// that have far light are drawn: a triangle whose three points have none (every lamp reaching them is in the term or
// has its real light) was drawn and every one of its pixels discarded — 54 % of the screen on the square at dusk. The
// triangles kept stay in their order (the same blend order), and the index is sent again only when the set of lamps
// with a far share changes. (P284: the tests' runtime switch, `__lamps272.mode284`.)
let P284 = !/[?&]perf284pool=old\b/.test(Q252);
// LAMPDAY-289 (the user, 2.12, a photo of Citadel's square at noon: "some of the lamps seem to work in the daytime too"): an
// outdoor lamp's bulb kept its glow all day (the blue globes: emissive 0.25–0.35, flat bright blue in the sun). With the
// switch (the default; `?lampday289=old` as before) the glowing materials of the open air's lamp sites follow the hour with
// the lamps' own night share (lightspec.js kLamp: 0 by day, ~0.7 at sunset, 1 by night): DAY289 of their glow by day,
// all of it by night (the same value as before at night). A room's lamps stay lit day and night (restored on entering).
export const LAMPDAY289 = !/[?&]lampday289=old\b/.test(Q252);
// LAMPS-315 (the user, 3.12, a photo of Citadel's square in the morning sun: "again a lamp lit in the morning. And I want
// the lamps' globes to really light up — yellow is fine too"; on by default, `?lamps315=old` exactly as before):
//   - what was lit: the square's two street lamps carry a builder's real light in the globe (town.js, '#ffd9a0' 6; the
//     quay's first lamp one too, island.js) and nothing tied a builder's light to the hour: the light pool lit them at
//     noon as at night (14.4 and 6 on the square), 0.3 m from the lamps' lyre arms, which burnt pale — the pale ring
//     round each globe in the photo. Now a builder's light at an outdoor lamp's bulb follows the lamps' night share as
//     the markers do (its pool gain `lk` × k; at k 0 the pool leaves it dark and takes another), on every preset.
//   - the glowing glass of the open air's lamps goes all the way out by day (LAMPDAY-289 kept 12 % of its glow), and a
//     lamp's glass under the 1.2 m sites' floor that a builder names (userData.lamp315: the island's low lanterns) too;
//   - lit (dusk and night), the blue globes of Citadel's street lamps (town.js, island.js, props.js globeLamp) glow warm
//     yellow-white: their emissive a warm colour at E315 × the night's share (the night's glow gain lifts it again), their
//     glass drawn to a warm yellow; by day the blue glass as before, unlit. Their halos warm too. The light they
//     throw (the term, the pool's real lights, the far pools) is as before.
// A room's lamps as before, lit day and night (the colours restored on entering one, as the glow).
export const LAMPS315 = LAMPDAY289 && !/[?&]lamps315=old\b/.test(Q252);
const DAY289 = 0.12, DIM289 = new Set();
const WARM315 = new THREE.Color('#ffd23c'), GLASS315 = new THREE.Color('#ffe080'), E315 = 0.5;   // (warm yellow: an amber read salmon under the tone curve, a paler one cream)
// (a street lamp's blue globe: its glow's blue well over its green and red — '#3a8cff' — and faint, 0.25–0.35 of it
//  (`str`: its colour's sum × its intensity, under 1); not the cyan glows, the red ones, nor a bright blue beacon's 2.4)
const globe315 = (e, str) => e.b > 0.8 && e.b - e.g > 0.3 && e.b - e.r > 0.5 && str < 1;
// (which glows are a lamp's, put out by day: a lamp's colour — warm white, amber, yellow, a paper lantern's pink — or a
//  blue street globe. Not a state or a machine's glow that a scan happened to find up a post or a wall: a screen, the
//  cyan tech glows, a green or red indicator, a beacon's red, a knob's dull tint (dark); those keep the glow their
//  builder gives them, by day too. A builder names one more as no lamp with `userData.keep315` — a craft's running lights)
const _h315 = new THREE.Color();
const hourly315 = (e, str) => {
  if (globe315(e, str)) return true;
  const c = _h315.copy(e).convertLinearToSRGB(), mx = Math.max(c.r, c.g, c.b), mn = Math.min(c.r, c.g, c.b), l = (mx + mn) / 2;
  if (!(l > 0.4)) return false;
  if (mx - mn < 0.15) return true;   // (white)
  const d = mx - mn, h = (mx === c.r ? ((c.g - c.b) / d + 6) % 6 : mx === c.g ? (c.b - c.r) / d + 2 : (c.r - c.g) / d + 4) / 6;
  return (h >= 0.05 && h <= 0.2) || h >= 0.8;   // (amber to yellow; pink)
};
const lampCell315 = (c) => hourly315(c.col, c.str) && [...c.mats].some((m) => !m.userData.keep315);
const lampMat315 = (m) => { const u = m.userData; return !u.keep315 && (u.lamp315 || u.g315 || hourly315(u.ec315, (u.ec315.r + u.ec315.g + u.ec315.b) * u.e289)); };
// GUARD-319 (the user, 3.12: every fix holds for the whole game): a builder that writes its glass's strength every frame
// (the Hamalayi winch line's three lamps, flickering as they swing: winchline.js) wrote over the hour's dimming after the
// rule had run, so they glowed at noon (tests/feedback-guard.mjs LAMPS, chapters 6-7). Once a builder's write is seen,
// that glass's strength goes through the hour as it is written: the value written is its strength (e289), shown × the
// hour's share (f319). Any builder, any area. `?guard319=old` as before.
export const LAMP613 = !/[?&]lamp613=old\b/.test(Q252);   // (LAMP-613: the square's post-top globes are lamps too: scan)
export const GUARD319 = !/[?&]guard319=old\b/.test(Q252);
const HOURLY319 = new WeakSet();
function hourly319(m) {
  if (HOURLY319.has(m)) return;
  HOURLY319.add(m);
  let v = m.emissiveIntensity;
  Object.defineProperty(m, 'emissiveIntensity', { configurable: true, enumerable: true, get: () => v,
    set: (x) => { const u = m.userData; if (u.in319) { v = x; return; } u.e289 = x; v = x * (u.f319 ?? 1); } });
}
export function restoreBulbs() {
  for (const m of DIM289) { const u = m.userData; u.f319 = 1; m.emissiveIntensity = u.e289; if (u.g315) { m.color.copy(u.c315); m.emissive.copy(u.ec315); } }
  DIM289.clear();
}
// PERF-RESEARCH-613 §13 (drawbatch.js LOOK613, `?perf613lamp=old`): each bulb's material is marked a lamp's glass
// (`look613`: a draw batch folds it again with its new look at its area's next settle point) and whether the hour's share
// stands still: at either end (out by day, lit at night) or the same as on the area's last frame (a sky pinned at an
// hour); not on the dusk's or the dawn's ramp, where it changes every frame (`steady613`). `keep`: the look applied
// again (hourLook) without counting a frame.
const mark613 = (A, k, f, keep) => {
  if (keep) return;
  const st = f === 0 || f === 1 || A.f613 === f; A.f613 = f; A.k613 = k;
  for (const m of A.bulbs) { const u = m.userData; u.look613 = true; u.steady613 = st; }
};
function dayBulbs(A, k, keep = false) {
  if (!A.bulbs) return;
  if (!LAMPS315) {
    const f = DAY289 + (1 - DAY289) * Math.min(1, Math.max(0, k));
    mark613(A, k, f, keep);
    for (const m of A.bulbs) { m.emissiveIntensity = m.userData.e289 * f; DIM289.add(m); }
    return;
  }
  const f = Math.min(1, Math.max(0, k));
  mark613(A, k, f, keep);
  for (const m of A.bulbs) {
    const u = m.userData;
    if (u.g315) { m.emissive.copy(WARM315); m.color.copy(u.c315).lerp(GLASS315, 0.9 * f); m.emissiveIntensity = Math.max(E315, u.e289) * f; }
    else {
      // (a builder's own write since the rule's last — a window lit again, a lamp switched — is the glass's new strength:
      //  the hour scales that, not the strength found at the scan)
      if (u.w315 != null && m.emissiveIntensity !== u.w315 && !HOURLY319.has(m)) { u.e289 = m.emissiveIntensity; if (GUARD319) hourly319(m); }
      u.f319 = f; u.in319 = true; m.emissiveIntensity = u.w315 = u.e289 * f; u.in319 = false;
    }
    DIM289.add(m);
  }
}
// (PERF-RESEARCH-613 §13: an open-air area's bulbs given the look of the hour they were last shown at, again — before its
//  draw batches take back the pieces that left: a room on the way restores every bulb's glow, main.js prepSteps)
export function hourLook(root) { const A = root && DONE.get(root); if (A?.bulbs && !A.inside && A.k613 != null) dayBulbs(A, A.k613, true); }
export const LAMP_MAX = 16;
// (QUALITY-294: Balanced half way, 12 outdoors and 5 in a room: each lamp in the term is a loop step for every lit pixel)
// (LOW-613: the new Low — 'low613' — half way, 6 outdoors and 3 in a room, instead of the old Low's flat pools: its night
//  streets lit as on the other presets, at half Balanced's loop steps; Auto's tier 'low' keeps the old row: shownQ)
const LAMP_K = { high: 16, balanced: 12, medium: 8, low613: 6, low: 0 }, LAMP_KIN = { high: 6, balanced: 5, medium: 4, low613: 3, low: 0 };
export const LAMPU = { lsLamp: { value: new Float32Array(LAMP_MAX * 8) }, lsLampN: { value: new Float32Array(4) } };
if (LAMP252 && typeof window !== 'undefined') window.__lamp252 = { n: () => LAMPU.lsLampN.value[0], U: LAMPU };   // (the shots tool and tests read it)
export const LAMP_PARS = `\nuniform vec4 lsLamp[ ${LAMP_MAX * 2} ];\nuniform vec4 lsLampN;\n`;
export const LAMP_TERM = `
#if defined( RE_Direct ) && !defined( LS_NO_SUN2 )
	if ( lsLampN.x > 0.0 ) {
		vec3 lsLp = cameraPosition + ( vec4( geometryPosition, 0.0 ) * viewMatrix ).xyz;
		vec3 lsLn = ( vec4( geometryNormal, 0.0 ) * viewMatrix ).xyz;
		vec3 lsLe = vec3( 0.0 );
		for ( int i = 0; i < ${LAMP_MAX}; i ++ ) {
			if ( float( i ) >= lsLampN.x ) break;
			vec4 lsA = lsLamp[ 2 * i ];
			vec3 lsV = lsA.xyz - lsLp; float lsD2 = dot( lsV, lsV );
			if ( lsD2 >= lsA.w * lsA.w ) continue;
			vec4 lsB = lsLamp[ 2 * i + 1 ];
			float lsD = sqrt( lsD2 );
			lsLe += lsB.rgb * ( getDistanceAttenuation( max( lsD, 0.5 ), lsA.w, lsB.w ) * saturate( dot( lsLn, lsV ) / max( lsD, 1e-4 ) ) );
		}
		reflectedLight.directDiffuse += lsLe * BRDF_Lambert( material.diffuseColor );
	}
#endif
`;
// the light's colour of a lamp site (term and real light alike), from its bulb's hue: a warm or white bulb most of the way
// to a lamp's warm white (as approved on 30.11); a blue globe (its blue well over its red) drawn to white instead, keeping
// a hint of its blue (APPROVALS-1). Between the two (a cyan-ish or violet glass) a blend by how blue the glass is.
const COOL252 = 0.7, WHITE252 = new THREE.Color(1, 1, 1), _lc = new THREE.Color();
const lampCol = (src, out) => {
  out.copy(src); out.multiplyScalar(1 / Math.max(out.r, out.g, out.b, 1e-3));
  const blue = Math.min(1, Math.max(0, (out.b - out.r - 0.15) / 0.45));
  _lc.copy(out).lerp(WHITE252, COOL252);
  out.lerp(WARM252, 0.75).lerp(_lc, blue * blue * (3 - 2 * blue));
  return out.multiplyScalar(1 / Math.max(out.r, out.g, out.b, 1e-3));
};

const SITE_MAX = 220, CELL = 1.0;
const WARM = new THREE.Color('#ffd49a'), WARM252 = new THREE.Color('#ffc890');
let HALO_TEX = null;
function haloTex() {
  if (HALO_TEX) return HALO_TEX;
  const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const x = cv.getContext('2d'), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,0.55)'); g.addColorStop(0.5, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  HALO_TEX = new THREE.CanvasTexture(cv); HALO_TEX.colorSpace = THREE.SRGBColorSpace;
  return HALO_TEX;
}
export const HALO_MAT = new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: true, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: true, opacity: 0 });
HALO_MAT.name = 'lightspec-halos';
// (the halos' program made with the scene's: a hidden stand-in shaped as the halos are — positions and colours, no uv:
//  three makes points with a uv attribute a different program, so warmup.js's generic stand-in would not do)
export function warmLamps(scene) {
  HALO_MAT.map = haloTex();
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([0, -1000, 0], 3)); g.setAttribute('color', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  const p = new THREE.Points(g, HALO_MAT); p.name = 'warm:lightspec-halos'; p.visible = false; p.frustumCulled = false; p.userData.keep = true; p.userData.lsSkip = true;
  scene.add(p);
  if (LAMPS272) {   // (LAMPS-272: the far pools' program, made with the scene's: a hidden stand-in; three's compile walks hidden objects)
    const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute([0, -1000, 0, 0.01, -1000, 0, 0, -1000, 0.01], 3));
    const f = new THREE.Mesh(fg, farMat()); f.name = 'warm:lamps272-far'; f.visible = false; f.frustumCulled = false; f.userData.keep = true; f.userData.lsSkip = true;
    scene.add(f);
  }
}

// a glowing material that is a lamp's bulb or glass (not a window pane: those only glow; not a dim trim)
const isWindow = (m) => { const e = m.emissive; return e.r > 0.5 && e.g > 0.35 && e.b < e.r && (m.roughness ?? 1) <= 0.3 && (m.emissiveIntensity ?? 1) <= 0.4 && !(e.b > 0.6); };
function glowing(m) {
  if (!m || !m.emissive || m.emissiveMap || m.userData?.lsNoLamp) return false;   // (emissiveMap: a screen, a sign, a sea)
  // (LAMPS-315: a bulb another area's day put out, or a globe lit warm, read as it was made: its own colour and glow)
  const u = m.userData, e = LAMPS315 && u.ec315 ? u.ec315 : m.emissive, k = LAMPS315 && u.e289 != null ? u.e289 : m.emissiveIntensity ?? 1;
  if (e === m.emissive ? isWindow(m) : isWindow({ emissive: e, roughness: m.roughness, emissiveIntensity: k })) return false;
  return (e.r + e.g + e.b) * k > 0.15 && !(m.transparent && m.opacity < 0.3);
}
const emi = (m) => (LAMPS315 && m.userData.ec315) || m.emissive, emiK = (m) => (LAMPS315 && m.userData.e289 != null ? m.userData.e289 : m.emissiveIntensity ?? 1);
const _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _c = new THREE.Color();

// the lamp sites of an area: [{ x, y, z, col }] in world space
function scan(root, groundAt, [lo, hi] = [1.2, 9]) {
  const cells = new Map();
  let strength = 0, curMat = null;
  const add = (x, y, z, col) => {
    const k = Math.round(x / CELL) + ',' + Math.round(y / CELL) + ',' + Math.round(z / CELL);
    let c = cells.get(k); if (!c) cells.set(k, (c = { x: 0, y: 0, z: 0, n: 0, lo: [x, y, z], hi: [x, y, z], col: col.clone(), str: strength, mats: new Set() }));
    if (curMat) c.mats.add(curMat);
    c.str = Math.max(c.str, strength);
    c.x += x; c.y += y; c.z += z; c.n++;
    c.lo[0] = Math.min(c.lo[0], x); c.lo[1] = Math.min(c.lo[1], y); c.lo[2] = Math.min(c.lo[2], z);
    c.hi[0] = Math.max(c.hi[0], x); c.hi[1] = Math.max(c.hi[1], y); c.hi[2] = Math.max(c.hi[2], z);
  };
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh || o.isBatchedMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position || o.userData.lsSkip) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    if (!mats.some(glowing)) return;
    const P = o.geometry.attributes.position, idx = o.geometry.index, groups = Array.isArray(o.material) && o.geometry.groups.length ? o.geometry.groups : [{ start: 0, count: idx ? idx.count : P.count, materialIndex: 0 }];
    const each = (M) => {
      for (const g of groups) {
        const m = mats[g.materialIndex ?? 0]; if (!glowing(m)) continue;
        const e = emi(m); _c.copy(e); strength = (e.r + e.g + e.b) * emiK(m); curMat = m;
        const step = Math.max(1, Math.floor(g.count / 600));   // (a sample of the vertices: a site needs a few)
        for (let i = g.start; i < g.start + g.count; i += step) {
          const vi = idx ? idx.getX(i) : i;
          _v.fromBufferAttribute(P, vi).applyMatrix4(M);
          add(_v.x, _v.y, _v.z, _c);
        }
      }
    };
    if (o.isInstancedMesh) for (let i = 0; i < Math.min(o.count, 400); i++) { o.getMatrixAt(i, _m); _m.premultiply(o.matrixWorld); each(_m); }
    else each(o.matrixWorld);
  });
  // cells → sites: bulb-sized, up a post or a wall (not a glowing crystal on the ground), merged when close
  const sites = [];
  sites.mats = new Set();   // (LAMPDAY-289: the bulbs' glowing materials)
  sites.bulbAt = [];   // (LAMPS-315: where each bulb is — a site or not: a builder's light by one is a lamp's, lit by the hour)
  for (const c of cells.values()) {
    if (LAMPS315) {
      const n = sites.mats.size;
      for (const m of c.mats) if (m.userData.lamp315) sites.mats.add(m);   // (a lamp's glass its builder names: at any height)
      if (sites.mats.size > n) sites.bulbAt.push([c.x / c.n, c.y / c.n, c.z / c.n]);
    }
    const w = Math.max(c.hi[0] - c.lo[0], c.hi[2] - c.lo[2]);
    if (w > 1.4) continue;
    const x = c.x / c.n, y = c.y / c.n, z = c.z / c.n, gy = groundAt(x, z);
    if (!(y - gy > lo && y - gy < hi)) {
      // (LAMPDAY-289: a globe whose own post is its "ground" — the square's four: the post's top 12 cm under the bulb — is
      //  still a lamp's bulb when the ground round the post lies a lamp's height under it; its glow follows the hour too)
      if (LAMPDAY289 && Math.abs(y - gy) < 0.6 && c.mats.size) {
        const g2 = Math.min(groundAt(x + 1.2, z), groundAt(x - 1.2, z), groundAt(x, z + 1.2), groundAt(x, z - 1.2));
        if (y - g2 > lo && y - g2 < hi) {
          for (const m of c.mats) sites.mats.add(m); if (LAMPS315 && lampCell315(c)) sites.bulbAt.push([x, y, z]);
          // LAMP-613 (the user, 7.12, a night photo of the square: "a bug in the lamps, this one makes no light"): such a
          //  globe glowed but was no site, so it threw no pool, no term and held no light: a lit bulb over dark paving. A
          //  site now, its ground the ground round the post. `?lamp613=old` as before
          if (LAMP613 && sites.length < SITE_MAX && !sites.some((s) => Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs(s.y - y) < 1.5)) sites.push({ x, y, z, gy: g2, col: c.col.clone(), dim: c.str < 0.5, str: c.str, lamp315: LAMPS315 && lampCell315(c) });
        }
      }
      continue;
    }
    for (const m of c.mats) sites.mats.add(m);
    if (LAMPS315 && lampCell315(c)) sites.bulbAt.push([x, y, z]);
    if (sites.length >= SITE_MAX) continue;   // (LAMPDAY-289: past the cap no more sites, but every bulb's material still collected)
    if (sites.some((s) => Math.hypot(s.x - x, s.z - z) < 1.6 && Math.abs(s.y - y) < 1.5)) continue;
    sites.push({ x, y, z, gy, col: c.col.clone(), dim: c.str < 0.5, str: c.str, lamp315: LAMPS315 && lampCell315(c) });
  }
  return sites;
}

// one area's pools and halos (added to its root; hidden with it)
function build(root, sites, poolMat, inside = false) {
  const pos = [], uv = [], col = [], idx = [], hp = [], hc = [];
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const s of sites) {
    // the light's colour: the bulb's hue drawn towards a lamp's warm white (a blue glass globe still throws warm light)
    _c.copy(s.col); const mx = Math.max(_c.r, _c.g, _c.b, 1e-3); _c.multiplyScalar(1 / mx).lerp(WARM, 0.6);
    const h = s.y - s.gy, r = inside ? Math.min(2.2, 0.9 + h * 0.5) : Math.min(3.8, 1.7 + h * 0.6), k = s.k ?? (inside ? 0.45 : 0.72);
    const v = pos.length / 3;
    for (const [a, b, u, t] of [[-r, -r, 0, 0], [r, -r, 0.5, 0], [r, r, 0.5, 1], [-r, r, 0, 1]]) {
      _v.set(s.x + a, s.gy + 0.06, s.z + b).applyMatrix4(inv); pos.push(_v.x, _v.y, _v.z); uv.push(u, t); col.push(_c.r * k, _c.g * k, _c.b * k);
    }
    idx.push(v, v + 2, v + 1, v, v + 3, v + 2);
    if (s.noHalo) continue;
    _v.set(s.x, s.y, s.z).applyMatrix4(inv); hp.push(_v.x, _v.y, _v.z);
    if (LAMPS315 && !inside && globe315(s.col, s.str)) _c.copy(WARM315);   // (LAMPS-315: a blue globe lit glows warm)
    else { _c.copy(s.col); _c.multiplyScalar(1 / Math.max(_c.r, _c.g, _c.b, 1e-3)).lerp(WARM, 0.35); }
    hc.push(_c.r * 0.8, _c.g * 0.8, _c.b * 0.8);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx); g.computeBoundingSphere();
  const pools = new THREE.Mesh(g, poolMat); pools.name = 'lampPools'; pools.renderOrder = 2; pools.castShadow = pools.receiveShadow = false; pools.userData.keep = true; pools.userData.noShadow = true; pools.userData.lsSkip = true;
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setAttribute('color', new THREE.Float32BufferAttribute(hc, 3)); hg.computeBoundingSphere();
  const halos = new THREE.Points(hg, HALO_MAT); halos.name = 'lampHalos'; halos.renderOrder = 3; halos.userData.keep = true; halos.userData.lsSkip = true;
  root.add(pools, halos);
  return { pools, halos, n: sites.length };
}

const DONE = new WeakMap();
export const AUDIT = new Map();   // (tests: per area — the sites, the lights, the lights without a bulb, the dim bulbs)
// each frame (lightspec.js): the area shown now scanned once. inside: a room (its lamps are lit day and night: pools
// at the rung's strength, small halos); otherwise the open air (pools and halos at the night's share).
// sources: the light pool's lamp markers; a marker with no glowing bulb near it (a light from a fire, a window, a hidden
// bulb) gets a pool too, never a halo
export function lampsFor(G, root, poolMat, k, { inside = false, id = '', amb = null } = {}) {
  if (!root) return 0;
  let A = DONE.get(root);
  if (!A) {
    const gy = (x, z) => { try { const y = G.physics?.groundAt?.(x, z, 60); return Number.isFinite(y) ? y : 0; } catch { return 0; } };
    const sites = scan(root, gy, inside ? [0.5, 3.6] : [1.2, 9]);
    let lights = 0, noBulb = 0, unfixed = 0;
    for (const L of G.lightPool?.sources ?? []) {
      let p = L, inRoot = false; for (; p; p = p.parent) if (p === root) { inRoot = true; break; }
      if (!inRoot || !(L.userData.base > 0 || L.intensity > 0) || L.userData.lsPri) continue;
      lights++;
      L.getWorldPosition(_v);
      if (sites.some((s) => Math.hypot(s.x - _v.x, s.z - _v.z) < 1.8 && Math.abs(s.y - _v.y) < 2)) {
        // (LAMP-252: the bulb's own light is its lamp marker — the nearest such bulb)
        if (LAMP252 && (!inside || LAMP266)) { let b = null, bd = Infinity; for (const s of sites) { const d = Math.hypot(s.x - _v.x, s.z - _v.z); if (!s.mk && d < 1.8 && Math.abs(s.y - _v.y) < 2 && d < bd) { b = s; bd = d; } } if (b) b.mk = L; }
        continue;
      }
      noBulb++;
      let g = gy(_v.x, _v.z);
      if (!(_v.y - g > 0.3 && _v.y - g < 9)) g = _v.y - 1.6;   // (no floor found under it — water, a ledge: the pool 1.6 m under the light)
      // (LAMPS-315: a light by a bulb that made no site — a globe on its post, whose collider's top the ground lookup
      //  finds 12 cm under it; a low lantern — is a street lamp's all the same: lit by the hour, `day315`)
      const day315 = LAMPS315 && !inside && sites.bulbAt.some(([bx, by, bz]) => Math.hypot(bx - _v.x, bz - _v.z) < 1.8 && Math.abs(by - _v.y) < 2);
      if (Number.isFinite(g)) sites.push({ x: _v.x, y: _v.y, z: _v.z, gy: g, col: L.color.clone(), noHalo: true, k: 0.5, mk: L, day315 }); else unfixed++;
    }
    const mats = sites.mats;
    A = sites.length ? build(root, sites, poolMat, inside) : { n: 0 };
    if (LAMPDAY289 && !inside && mats.size) {
      A.bulbs = [...mats].filter((m) => !m.userData.lsNoDay);
      for (const m of A.bulbs) {
        const u = m.userData; u.e289 ??= m.emissiveIntensity;
        if (LAMPS315 && !u.ec315) { u.ec315 = m.emissive.clone(); u.c315 = m.color.clone(); u.g315 = globe315(u.ec315, (u.ec315.r + u.ec315.g + u.ec315.b) * u.e289); }   // (as made: the scans and the restore read these)
      }
      if (LAMPS315) A.bulbs = A.bulbs.filter(lampMat315);   // (a state's or a machine's glow keeps its own, by day too)
    }
    A.lights = lights; A.noBulb = noBulb; A.dim = sites.filter((s) => s.dim).length; A.inside = inside;
    if (LAMP252 && (!inside || LAMP266) && sites.length) markers252(G, root, A, sites, inside);
    if (LAMPS272 && !inside && A.sites?.length) A.far = far272(G, root, A.sites);
    DONE.set(root, A);
    AUDIT.set(id || root.name || root.uuid, { inside, unfixed, sites: sites.length, bulbs: sites.length - (noBulb - unfixed), lights, noBulb, dim: A.dim, pools: A.pools ? sites.length : 0, halos: A.halos ? sites.filter((s) => !s.noHalo).length : 0 });
  }
  poolMat.opacity = k; HALO_MAT.opacity = inside ? k * 0.45 : k; HALO_MAT.size = inside ? 0.8 : 1.7;
  if (inside) { if (DIM289.size) restoreBulbs(); } else dayBulbs(A, k);   // (LAMPDAY-289)
  // (LAMP-252, High and Medium: the light term and the lamps' markers instead of the flat pools; Low: the pools as before)
  const on = !!A.sites && lamp252On(G);
  if (A.far && amb) FAR_A.copy(amb);
  if (A.sites) term252(G, A, inside ? 1 : k, on, inside);   // (VISUAL-266: a room's lamps lit day and night at their own strength; its `k` is the old pools' opacity)
  if (A.pools) { A.pools.visible = k > 0.003 && !on; A.halos.visible = k > 0.003; }
  return A.n;
}

// ------------------------------------------------------------------------------------------------ LAMP-252
// (the term is on with the switch, outdoors, on High and Medium; on Low the old pools)
// (WARM-309: the preset on show — main.js gfxQ — not one picked and still waiting for its programs)
const shownQ = (G) => shownKey(G);   // (LOW-613: a preset's table key — the menu's Low reads 'low613'; Auto's tier as before)
export const lamp252On = (G) => LAMP252 && (LAMP_K[shownQ(G)] ?? 8) > 0;
// the area's lamp markers, once (behind the scene change's black): a bulb with a real light keeps it (its colour by the
// one rule, `lc`, read by the light pool); every other bulb gets an invisible marker at the bulb, as strong as the
// builders' street lamps once they are raised: Twinsun's night is a bright one (the moon's sun and the sky fill ~1.3 each,
// the user's "not too dark"), and a lamp's pool has to stand out of it as a lamp's light does — about 3 times the night's
// light at its foot. A softer fall than the inverse square (DECAY252 1: a wider pool, and an awning or a wall a metre
// from a bulb less burnt white — the first sheet at 1.3 burnt the square's market awning): 12 at 3 m up gives ~4 there
// with the night's lamp gain (2.4), ~2 6 m out, the window closing it by 10 m; a dim bulb 10.5; the builders' own lamp
// lights (5–6) × LK252 (`lk`) with the same fall (`ld`). Lit only at the night's share (LightPool reads wp, lc, lk, ld)
const I252 = 12, I252_DIM = 10.5, R252 = 10, LK252 = 2.4, DECAY252 = 1;
// (VISUAL-266, a room's bulb with no light of its own: a reading lamp's strength over a table a metre and a half under it,
//  its fall soft, reaching R266 m)
const I266 = 3, I266_DIM = 2, I266_FILL = 3.2, H266 = 2.4, R266 = 5;
function markers252(G, root, A, sites, inside = false) {
  const pool = G.lightPool;
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  for (const s of sites) {
    if (inside) {
      // (a room: a builder's light keeps all of its own; a bulb with none gets a marker for the term alone)
      // (a light with no bulb by it — a ceiling fill 4 m up, a stove, a hidden bulb — had a pool on the floor under it that its
      //  real light does not give: the tavern cellar's middle went dark without it. Its pool becomes light too: a marker of
      //  its colour at most H266 m over the floor under it)
      const fill = !!(s.mk && s.noHalo);
      if (s.mk && !fill) { s.own = true; s.lc = s.mk.color.clone(); continue; }
      s.lc = fill ? s.mk.color.clone() : lampCol(s.col, new THREE.Color());
      s.hk = fill ? 1 : Math.max(0.5, Math.min(1, (s.y - s.gy) / 2));
      let nb = 0; if (!fill) for (const o of sites) if (o !== s && !o.noHalo && Math.hypot(o.x - s.x, o.z - s.z) < 4) nb++;
      s.hk *= Math.max(0.4, 1 / (1 + 0.35 * nb));
      if (fill) s.y = s.gy + Math.min(s.y - s.gy, H266);
      const L = new THREE.PointLight('#ffffff', 0, R266, DECAY252);
      L.name = 'lamp266'; L.visible = false;
      Object.assign(L.userData, { poolSource: true, lamp252: true, lc: s.lc, wp: new THREE.Vector3(s.x, s.y, s.z), i252: (fill ? I266_FILL : s.dim ? I266_DIM : I266) * s.hk });
      s.mk = L;   // (not in the scene, not in the light pool: the term's alone)
      continue;
    }
    // (a builder's light with no bulb by it — a fire, a crystal, a cyan sign — is not a street lamp: the term draws it in
    //  its own colour, strength and fall; only a lamp's bulb takes the lamps' rule)
    if (s.mk && s.noHalo) { s.own = true; s.lc = s.mk.color.clone(); continue; }
    // (from the bulb's glass, not its builder's light: two of the square's blue globes carry a warm light, '#ffd9a0',
    //  and the rule must not light them warm among blue neighbours; a light with no bulb found keeps its own, above)
    s.lc = lampCol(s.col, new THREE.Color());
    // (a low lantern is nearer what it lights: its strength by its height, so its foot gets what a 3 m street lamp's does)
    s.hk = Math.max(0.4, Math.min(1, (s.y - s.gy) / 3));
    // (and a lamp among others — Zeelich's lanterns a few metres apart on pale stone — shares the street's light with
    //  them: their pools overlap and summed, the street burnt to a pale wash on the first sheet)
    let nb = 0; for (const o of sites) if (o !== s && !o.noHalo && Math.hypot(o.x - s.x, o.z - s.z) < 7) nb++;
    s.hk *= Math.max(0.4, 1 / (1 + 0.4 * nb));
    if (s.mk) continue;
    if (!pool) continue;
    const L = new THREE.PointLight('#ffffff', 0, R252, DECAY252);
    L.name = 'lamp252'; L.position.set(s.x, s.y, s.z).applyMatrix4(inv);
    L.visible = false; Object.assign(L.userData, { poolSource: true, lamp252: true, lc: s.lc, wp: new THREE.Vector3(s.x, s.y, s.z), i252: (s.dim ? I252_DIM : I252) * s.hk });
    root.add(L); pool.sources.push(L); s.mk = L;
  }
  A.sites = sites.filter((s) => s.mk);
}
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4(), _sp = new THREE.Sphere(), ORDER = [];
const DMAX = 60;
const sm01 = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const wpOf = (s) => s.mk.userData.wp ?? s.mk.getWorldPosition(s.p ??= new THREE.Vector3());
// each frame: the markers' strength (the night's share; 0 on Low and by day: they take no light) and the term's lamps —
// the K nearest the hero whose light reaches into the view, faded out towards the first one left over (so a lamp joins
// or leaves the list at nothing), each without the share its real light (a slot of the light pool) already gives
function term252(G, A, k, on, inside = false) {
  const U = LAMPU.lsLamp.value, N = LAMPU.lsLampN.value, pool = G.lightPool;
  for (const s of A.sites) {
    const u = s.mk.userData;
    if (u.lamp252) s.mk.intensity = on ? u.i252 * k : 0;
    else if (!s.own) {   // (a builder's lamp: its own colour and strength again on Low)
      u.lc = on ? s.lc : null; u.lk = on ? LK252 * s.hk : null; u.ld = on ? DECAY252 : null;
      // (LAMPS-315: a builder's light in an outdoor lamp's bulb lit by the night's share, as the markers, on every preset;
      //  dark by day — the pool leaves it, `off315`)
      if (LAMPS315 && !inside && s.lamp315) { u.lk = (u.lk ?? 1) * k; u.off315 = !(k > 0.003); }
    } else if (s.day315) { u.lk = k; u.off315 = !(k > 0.003); }   // (LAMPS-315: its own colour and strength, by the hour)
  }
  N[0] = 0;
  // (the battery profile — 2 real lights on High and Medium, for the GPU — takes at most 4 lamps in the term; a room 3)
  const K = on ? Math.min(LAMP_MAX, (inside ? LAMP_KIN : LAMP_K)[shownQ(G)] ?? (inside ? 4 : 8), pool && pool.lights.length <= 2 ? (inside ? 3 : 4) : LAMP_MAX) : 0;
  if (!K || !(k > 0.003) || !pool || !G.camera) { if (A.far) A.far.mesh.visible = false; return; }
  for (const s of A.sites) s.tw = 0;
  const cam = G.camera, f = G.hero?.pos ?? cam.position;
  _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  ORDER.length = 0;
  for (const s of A.sites) {
    const L = s.mk; if (!(L.intensity > 0)) continue;
    _sp.center.copy(wpOf(s)); _sp.radius = L.distance > 0 ? L.distance : R252;
    if (!_fr.intersectsSphere(_sp)) continue;
    s.d = _sp.center.distanceTo(f); ORDER.push(s);
  }
  ORDER.sort((a, b) => a.d - b.d);
  const D = Math.min(DMAX, ORDER.length > K ? ORDER[K].d : Infinity), band = Math.max(1, 0.25 * D);
  let n = 0;
  for (let i = 0; i < Math.min(K, ORDER.length); i++) {
    const s = ORDER[i], L = s.mk;
    let w = sm01((D - s.d) / band);
    for (const x of pool.slots) if (x.s === L) { w *= 1 - sm01(x.w); break; }
    if (!(w > 0.002)) continue;
    s.tw = w;
    const p = wpOf(s), o = n * 8, c = s.lc, I = L.intensity * (L.userData.lk ?? 1) * pool.gain * w;
    U[o] = p.x; U[o + 1] = p.y; U[o + 2] = p.z; U[o + 3] = L.distance > 0 ? L.distance : R252;
    U[o + 4] = c.r * I; U[o + 5] = c.g * I; U[o + 6] = c.b * I; U[o + 7] = L.userData.ld ?? L.decay;
    n++;
  }
  N[0] = n;
  if (A.far) far272w(A, pool, k);
}

// ------------------------------------------------------------------------------------------------ LAMPS-272
// (the far pools: see LAMPS272 above.) One lattice over the ground the area's lamps reach, FAR_C m a cell, each point
// laid once (never a pool over a pool: a frame multiplied twice would compound). Each point keeps, for every lamp that
// reaches it, the term's own light there at a lamp strength of 1 — three's point light falloff (getDistanceAttenuation:
// the lamp's reach, its fall, from at least 0.5 m) and the ground's facing — so a frame's light is a sum: E_far, the
// lamps' far shares, and E_near, what their real lights and the term give there. Drawn, the frame there (lit by the
// night A and by E_near already) is multiplied by 1 + E_far / (A + E_near): the frame then holds A + E_near + E_far, the
// same as if the term drew every lamp (on open ground facing up; under a wall's moon shadow a little less).
const FAR_C = 1.5;
const FAR_A = new THREE.Color(1, 1, 1), FAR_G = { value: 1 };   // (FAR_G: PERF-284's common factor; 1 with the escape)
let FAR_MAT = null;
function farMat() {
  if (FAR_MAT) return FAR_MAT;
  const u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]); u.lsFarA = { value: FAR_A }; u.lsFarG = FAR_G;
  FAR_MAT = new THREE.ShaderMaterial({
    name: 'lamps272-far', uniforms: u, fog: true, transparent: true, depthWrite: false, depthTest: true,
    // (light on the surface: the frame × (1 + E_far / (A + E_near)); the alpha kept)
    blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor,
    blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
    polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4,
    vertexShader: `
attribute vec3 aFar; attribute vec3 aNear;
uniform float lsFarG;
varying vec3 vFar; varying vec3 vNear;
#include <fog_pars_vertex>
void main() {
	vFar = aFar * lsFarG; vNear = aNear * lsFarG;
	vec4 mvPosition = modelViewMatrix * vec4( position, 1.0 );
	gl_Position = projectionMatrix * mvPosition;
	#include <fog_vertex>
}`,
    fragmentShader: `
uniform vec3 lsFarA;
varying vec3 vFar; varying vec3 vNear;
#include <fog_pars_fragment>
void main() {
	if ( max( vFar.r, max( vFar.g, vFar.b ) ) < 1e-4 ) discard;
	vec3 c = min( vFar / max( lsFarA + vNear, vec3( 0.04 ) ), vec3( 6.0 ) );
	#ifdef USE_FOG
		#ifdef FOG_EXP2
			c *= exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
		#else
			c *= 1.0 - smoothstep( fogNear, fogFar, vFogDepth );
		#endif
	#endif
	gl_FragColor = vec4( c, 1.0 );
}`,
  });
  FAR_MAT.userData.noShadow = true;
  return FAR_MAT;
}
// an area's lattice, once (with its markers): each point on the ground found from just over the foot of the nearest lamp
// that reaches it (terrain, or a floor brick up to 1.5 m over that foot: never a roof, an awning or a lamp's own post); a
// point more than 2 m under a lamp's foot (water by a jetty, a drop) or within 0.3 m of its bulb's height takes none of
// its light
const atten = (d, R, dec) => { const dd = Math.max(d, 0.5), x = (dd / R) ** 4, f = Math.min(1, Math.max(0, 1 - x)); return (f * f) / Math.max(dd ** dec, 0.01); };
function far272(G, root, sites) {
  const ph = G.physics, gyAt = (x, z, y) => { try { const g = ph?.groundAt?.(x, z, y); return Number.isFinite(g) ? g : NaN; } catch { return NaN; } };
  const L = sites.map((s) => {
    const M = s.mk, p = wpOf(s), R = M.distance > 0 ? M.distance : R252, dec = s.own ? M.decay : DECAY252;
    const gy = Number.isFinite(s.gy) ? s.gy : p.y - 3, h = Math.max(0.3, p.y - gy);
    return { x: p.x, y: p.y, z: p.z, R, dec, gy, hr: Math.min(12, Math.sqrt(Math.max(1, R * R - h * h))) };
  });
  // the lattice's points: (i, j) → the nearest lamp reaching it
  const pts = new Map(), key = (i, j) => (i + 32768) * 65536 + (j + 32768);
  L.forEach((l, li) => {
    for (let i = Math.floor((l.x - l.hr) / FAR_C); i <= Math.ceil((l.x + l.hr) / FAR_C); i++) for (let j = Math.floor((l.z - l.hr) / FAR_C); j <= Math.ceil((l.z + l.hr) / FAR_C); j++) {
      const d = Math.hypot(i * FAR_C - l.x, j * FAR_C - l.z); if (d > l.hr + FAR_C) continue;
      const k = key(i, j), q = pts.get(k);
      if (!q) pts.set(k, { i, j, li, d }); else if (d < q.d) { q.li = li; q.d = d; }
    }
  });
  const P = [...pts.values()], nv = P.length;
  P.forEach((q, v) => { q.v = v; const l = L[q.li], y = gyAt(q.i * FAR_C, q.j * FAR_C, l.gy + 1.5); q.y = Number.isFinite(y) ? y : l.gy; });
  const pos = new Float32Array(nv * 3), idx = [], inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const at = (i, j) => pts.get(key(i, j));
  const lists = [];
  for (const q of P) {
    _v.set(q.i * FAR_C, q.y + 0.1, q.j * FAR_C).applyMatrix4(inv); pos[q.v * 3] = _v.x; pos[q.v * 3 + 1] = _v.y; pos[q.v * 3 + 2] = _v.z;
    // (the ground's facing from its neighbours; a step between two floors — a kerb, a stair — read as level)
    const e = at(q.i + 1, q.j), w = at(q.i - 1, q.j), n = at(q.i, q.j + 1), so = at(q.i, q.j - 1);
    const hx = ((e ?? q).y - (w ?? q).y) / (FAR_C * ((e ? 1 : 0) + (w ? 1 : 0) || 1)), hz = ((n ?? q).y - (so ?? q).y) / (FAR_C * ((n ? 1 : 0) + (so ? 1 : 0) || 1));
    if (Math.abs(hx) < 1 && Math.abs(hz) < 1) _v.set(-hx, 1, -hz).normalize(); else _v.set(0, 1, 0);
    const nx = _v.x, ny = _v.y, nz = _v.z, x = q.i * FAR_C, y = q.y, z = q.j * FAR_C;
    for (let li = 0; li < L.length; li++) {
      const l = L[li], dx = l.x - x, dy = l.y - y, dz = l.z - z, d = Math.hypot(dx, dy, dz);
      if (d >= l.R || y < l.gy - 2 || dy < 0.3) continue;
      const f = atten(d, l.R, l.dec) * Math.max(0, (nx * dx + ny * dy + nz * dz) / Math.max(d, 1e-4));
      if (f > 1e-5) lists.push(q.v, li, f);
    }
    // (two triangles to the cell east and north, where all four points are laid)
    const ne = at(q.i + 1, q.j + 1);
    if (e && n && ne) idx.push(q.v, n.v, e.v, e.v, n.v, ne.v);
  }
  const np = lists.length / 3, pv = new Int32Array(np), pl = new Int32Array(np), pg = new Float32Array(np);
  for (let k = 0; k < np; k++) { pv[k] = lists[k * 3]; pl[k] = lists[k * 3 + 1]; pg[k] = lists[k * 3 + 2]; }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const fa = new THREE.BufferAttribute(new Float32Array(nv * 3), 3), na = new THREE.BufferAttribute(new Float32Array(nv * 3), 3);
  fa.setUsage(THREE.DynamicDrawUsage); na.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('aFar', fa); geo.setAttribute('aNear', na);
  geo.setIndex(idx); geo.computeBoundingSphere();
  geo.index.setUsage(THREE.DynamicDrawUsage);   // (PERF-284: the triangles with far light, rewritten in place)
  const mesh = new THREE.Mesh(geo, farMat()); mesh.name = 'lampFar272'; mesh.renderOrder = 2; mesh.castShadow = mesh.receiveShadow = false; mesh.visible = false;
  Object.assign(mesh.userData, { keep: true, noShadow: true, lsSkip: true });
  root.add(mesh);
  sites.forEach((s, i) => { s.fi = i; });
  const F = { mesh, fa, na, pv, pl, pg, n: sites.length, fI: new Float32Array(sites.length).fill(-1), aI: new Float32Array(sites.length).fill(-1), cols: sites.map((s) => s.lc),
    tri: geo.index.array.slice(), on: new Uint8Array(sites.length), cullDirty: true, g: 1, k: 1 };   // (PERF-284: every triangle in its order; each lamp's far share > 0)
  if (PERF281) farIndex(F, nv);
  return F;
}
// (PERF-281) the lattice's pairs are laid point by point (pv never decreases): each point's run of pairs (vs), each
// lamp's points (lp, from lv) and the runs of them to send (rr, from ro)
function farIndex(F, nv) {
  const { pv, pl, n } = F, np = pv.length, vs = new Int32Array(nv + 1), lv = new Int32Array(n + 1), lp = new Int32Array(np);
  for (let k = 0; k < np; k++) { vs[pv[k] + 1]++; lv[pl[k] + 1]++; }
  for (let v = 0; v < nv; v++) vs[v + 1] += vs[v];
  for (let l = 0; l < n; l++) lv[l + 1] += lv[l];
  const at = lv.slice(0, n);
  for (let k = 0; k < np; k++) lp[at[pl[k]]++] = pv[k];
  // (each lamp's points as runs to send: its points ascend; a gap of up to 24 points is sent with them — a lamp's points
  //  are laid among its neighbours', so one span from its first to its last was most of the lattice)
  const ro = new Int32Array(n + 1), rr = [];
  for (let l = 0; l < n; l++) {
    ro[l] = rr.length / 2;
    let a = -1, b = -1;
    for (let j = lv[l]; j < lv[l + 1]; j++) { const v = lp[j]; if (a < 0) { a = b = v; } else if (v - b <= 25) b = v; else { rr.push(a, b - a + 1); a = b = v; } }
    if (a >= 0) rr.push(a, b - a + 1);
  }
  ro[n] = rr.length / 2;
  Object.assign(F, { vs, lv, lp, ro, rr: Int32Array.from(rr), stamp: new Int32Array(nv), tick: 0, changed: [], stale: true });
}
// (PERF-281) the points of the lamps in F.changed summed again, each from all of its pairs in their order; their spans sent
function farPart(F) {
  const fa = F.fa.array, na = F.na.array, { pl, pg, fI, aI, cols, vs, lv, lp, stamp } = F, t = ++F.tick;
  for (const l of F.changed) {
    for (let j = lv[l]; j < lv[l + 1]; j++) {
      const v = lp[j]; if (stamp[v] === t) continue; stamp[v] = t;
      const o = v * 3;
      fa[o] = fa[o + 1] = fa[o + 2] = 0; na[o] = na[o + 1] = na[o + 2] = 0;
      for (let k = vs[v]; k < vs[v + 1]; k++) {
        const li = pl[k], g = pg[k], c = cols[li], f = fI[li] * g, a = (aI[li] - fI[li]) * g;
        if (f > 0) { fa[o] += c.r * f; fa[o + 1] += c.g * f; fa[o + 2] += c.b * f; }
        if (a > 0) { na[o] += c.r * a; na[o + 1] += c.g * a; na[o + 2] += c.b * a; }
      }
    }
    for (let q = F.ro[l]; q < F.ro[l + 1]; q++) { const st = F.rr[2 * q] * 3, ct = F.rr[2 * q + 1] * 3; F.fa.addUpdateRange(st, ct); F.na.addUpdateRange(st, ct); }
  }
  // (ranges are let go only when three sends the attribute: frames stepped and not drawn — a film, a hidden area — would
  //  pile them up; past 256 the next send is whole)
  if (F.fa.updateRanges.length > 256) { F.fa.clearUpdateRanges(); F.na.clearUpdateRanges(); }
  F.fa.needsUpdate = true; F.na.needsUpdate = true;
}
// each frame, after the term's lamps: each lamp's far share (1 − its real light's share − its share in the term) at
// the strength the term gives it (its marker's intensity, the rule's gain, the night's lamp gain); the lattice's sums
// made again only when a lamp's strength or share changed
// (PERF-284: each lamp's strength without the frame's common factor g = the night's lamp gain × the night's share k, the
//  shader's lsFarG — a marker's strength is its own (i252) as the term set it, a builder's light its own over k; the
//  escape: g = 1 and the strength as before)
function far272w(A, pool, k = 1) {
  const F = A.far, P = P284 && k > 0 && pool.gain > 0, g = P ? pool.gain * k : 1;
  let ch = false, any = false;
  F.k = k; F.g = g; FAR_G.value = g;
  if (F.vs) F.changed.length = 0;
  for (const s of A.sites) {
    const L = s.mk, u = L.userData; let rw = 0;
    for (const x of pool.slots) if (x.s === L) { rw = sm01(x.w); break; }
    const fw = Math.max(0, 1 - rw - (s.tw || 0));
    s.rw = rw; s.fw = fw;
    const I = !(L.intensity > 0) ? 0 : !P ? L.intensity * (u.lk ?? 1) * pool.gain : u.lamp252 && L.intensity === u.i252 * k ? u.i252 * (u.lk ?? 1) : L.intensity * (u.lk ?? 1) / k, fI = I * fw;
    if (fI > 0) any = true;
    if (F.vs) { if (F.fI[s.fi] !== Math.fround(fI) || F.aI[s.fi] !== Math.fround(I)) { F.fI[s.fi] = fI; F.aI[s.fi] = I; ch = true; F.changed.push(s.fi); } }   // (PERF-281: as stored)
    else if (F.fI[s.fi] !== fI || F.aI[s.fi] !== I) { F.fI[s.fi] = fI; F.aI[s.fi] = I; ch = true; }
    const on = F.fI[s.fi] > 0 ? 1 : 0; if (on !== F.on[s.fi]) { F.on[s.fi] = on; F.cullDirty = true; }   // (PERF-284: a lamp's far share came or went)
  }
  F.mesh.visible = any;
  if (!F.vs) { if (ch && any) farSum(F); }
  else {
    // (PERF-281: a change while nothing is drawn is summed whole at the next drawn one; a sum of more than a third of the
    //  lamps, whole)
    if (ch && !any) F.stale = true;
    if (ch && any) { if (F.stale || F.changed.length * 3 > F.n) { farSum(F); F.stale = false; F.whole = (F.whole || 0) + 1; } else farPart(F); }
    F.sums = (F.sums || 0) + (ch && any ? 1 : 0);
  }
  if (any && P284 && F.cullDirty) farCull(F);
}
// (PERF-284) the index: the triangles with far light at any of their three points, in their order. A triangle whose
// three points have none (every channel 0: no lamp reaching them has a far share) had every pixel discarded by the
// shader (its far light, interpolated, is 0). Sent from the first triangle that changed to the last kept.
function farCull(F) {
  F.cullDirty = false;
  const fa = F.fa.array, T = F.tri, ix = F.mesh.geometry.index, a = ix.array;
  let n = 0, d0 = -1;
  for (let t = 0; t < T.length; t += 3) {
    const p = T[t] * 3, q = T[t + 1] * 3, r = T[t + 2] * 3;
    if (fa[p] > 0 || fa[p + 1] > 0 || fa[p + 2] > 0 || fa[q] > 0 || fa[q + 1] > 0 || fa[q + 2] > 0 || fa[r] > 0 || fa[r + 1] > 0 || fa[r + 2] > 0) {
      if (d0 < 0 && (a[n] !== T[t] || a[n + 1] !== T[t + 1] || a[n + 2] !== T[t + 2])) d0 = n;
      a[n] = T[t]; a[n + 1] = T[t + 1]; a[n + 2] = T[t + 2]; n += 3;
    }
  }
  F.mesh.geometry.setDrawRange(0, n);
  F.cull = (F.cull || 0) + 1;
  // (a range not sent yet — frames stepped and not drawn — is sent with this one)
  const R = ix.updateRanges; if (R.length) { d0 = d0 < 0 ? R[0].start : Math.min(d0, R[0].start); ix.clearUpdateRanges(); }
  if (d0 >= 0 && d0 < n) { ix.addUpdateRange(d0, n - d0); ix.needsUpdate = true; }
}
// (PERF-284, the escape at run time: every triangle again)
function farFull(F) {
  const ix = F.mesh.geometry.index; ix.array.set(F.tri); ix.clearUpdateRanges(); ix.needsUpdate = true;
  F.mesh.geometry.setDrawRange(0, Infinity); F.cullDirty = true;
}
function farSum(F) {
  F.fa.clearUpdateRanges?.(); F.na.clearUpdateRanges?.();   // (PERF-281: a whole sum is sent whole)
  const fa = F.fa.array, na = F.na.array, { pv, pl, pg, fI, aI, cols } = F;
  fa.fill(0); na.fill(0);
  for (let k = 0; k < pv.length; k++) {
    const li = pl[k], g = pg[k], o = pv[k] * 3, c = cols[li], f = fI[li] * g, a = (aI[li] - fI[li]) * g;
    if (f > 0) { fa[o] += c.r * f; fa[o + 1] += c.g * f; fa[o + 2] += c.b * f; }
    if (a > 0) { na[o] += c.r * a; na[o + 1] += c.g * a; na[o + 2] += c.b * a; }
  }
  F.fa.needsUpdate = true; F.na.needsUpdate = true;
}
// (tests: each lamp's shares this frame — far, real, term — and whether the far pools are drawn; with `?lamps272=old`
//  the same with no far share, for the comparison)
if (LAMP252 && typeof window !== 'undefined') window.__lamps272 = {
  on: LAMPS272,
  area: (G) => { const root = G.room ? G.room.group : G.world?.root; return root && DONE.get(root); }, sum: (F) => farSum(F),
  // (PERF-284, tools/perf284-pool.mjs: the change on or off at run time — the escape's path — this frame's lattice made again)
  mode284: (G, on) => {
    P284 = !!on; const root = G.room ? G.room.group : G.world?.root, A = root && DONE.get(root), F = A?.far; if (!F) return;
    F.fI.fill(-1); F.aI.fill(-1); F.stale = true; if (!P284) farFull(F);
    far272w(A, G.lightPool, F.k);
  },
  shares: (G) => { const root = G.room ? G.room.group : G.world?.root, A = root && DONE.get(root); return A?.sites ? { far: !!A.far, shown: !!A.far?.mesh.visible, sites: A.sites.map((s) => [A.far ? +(s.fw ?? 0).toFixed(4) : 0, +(s.rw ?? 0).toFixed(4), +(s.tw ?? 0).toFixed(4)]) } : null; },
};
