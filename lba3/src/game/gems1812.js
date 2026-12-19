// GEMS-1812 (the owner, 18.12: "the crystals should look better", and the coins, hearts and the rest; his answers: both
// kinds of crystal, more like a gem — shine, sparkle, light from inside — and every pickup improved). docs/lba-maturity/
// GEMS-1812.md. On by default; `?gems1812=old` gives the look and motion before it, exactly.
//
// The crystals (crystallook.js: every crystal in the world and the twelve singing crystals share its look). No new
// shader: the shell stays the standard lit material and the core the unlit basic one; a small onBeforeCompile part is
// added to each (one program key for all shells, one for all cores: compiled once, never per spawn):
//   shell  each crystal's height and facet ride in its uv (crystalGeo writes them: uv.x = 2 + the facet's number,
//          uv.y = 0 at the base ring, 1 at the apex), so even a merged Kit knows them:
//            - a deeper, more saturated base and a lighter tip (colour depth);
//            - each facet a slightly different tone (a cut stone, not a smooth glass);
//            - a fresnel rim: the facets turned away from the eye brighten and thicken (glass edges);
//            - a facet turned to the sky mirrors it a little (the facets change as the camera moves);
//            - now and then one facet near the camera warms for a moment (rare, soft: never a disco).
//   core   brighter, and it breathes: a slow swell (about 8 s), each crystal at its own phase (its world position).
//   glints a few tiny four-pointed stars that come and go on crystal points near the camera: ONE Points draw for the
//          whole world (none while none shows), at most 10 at once and most of them fading; a place that twinkles
//          already (the well's own glints: interiors.js passes its `tips`) keeps its own and gets none of these.
//
// The pickups (bonuslook.js shapes, actors.js PICK): the same sizes and the same one geometry + one material per kind,
// made once and shared. Finer shapes with colour in their vertices (a deeper base, a lighter top: the coin's rim, the
// flask's liquid, neck and cork, the clover's leaf edges and stem), a soft glossy spot and a soft rim (the same small
// shader part on all four, one program). A gentle idle (a slower bob and turn, the heart's beat, the flask's sway, the
// coin turning on its edge) and a short pickup moment: a pop up, then it shrinks into Twinsen's chest with a small
// sparkle there. What a pickup gives, when, and its radii are not touched (main.js collect runs at the same frame).
import * as THREE from 'three';
import { cushion, heartOutline } from './bonuslook.js';

export const GEMS1812 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('gems1812') !== 'old'; } catch { return true; } })();

// the shared clock of the shader parts (seconds; set once a frame by gemsTick)
export const GEM_T = { value: 0 };
// where the eye's attention is (the hero, or a film's focus): "near" for the facets' flashes and the glints is near him,
// not near the camera (the rooms' camera stands 60–90 m off with a narrow lens)
export const GEM_FOCUS = { value: new THREE.Vector3(0, -1e4, 0) };

// ------------------------------------------------------------------ shader parts
// (each wraps the material's own onBeforeCompile — the prototype's, which carries DEPTH-LOOK's hook — and adds to its
//  program key, so every material of a kind shares one program)
function wrap(mat, key, part) {
  if (mat.userData.gems1812) return mat;
  mat.userData.gems1812 = key;
  const prev = mat.onBeforeCompile, prevKey = mat.customProgramCacheKey;
  mat.onBeforeCompile = function (sh, r) { prev.call(this, sh, r); part(sh, this); };
  mat.customProgramCacheKey = function () { return prevKey.call(this) + '|' + key; };
  mat.needsUpdate = true;
  return mat;
}
const VARY = 'varying vec2 vGemUv;\n';
const vUv = (vs) => VARY + vs.replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvGemUv = uv;');

// a crystal's glassy shell (crystallook.js crystalShell, asShell)
export function gemShell(mat) {
  if (!GEMS1812 || !mat?.isMeshStandardMaterial) return mat;
  return wrap(mat, 'gemShell', (sh) => {
    sh.uniforms.gemT = GEM_T; sh.uniforms.gemFocus = GEM_FOCUS;
    sh.vertexShader = 'varying vec3 vGemW;\n' + vUv(sh.vertexShader).replace('vGemUv = uv;', 'vGemUv = uv;\n\tvGemW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = VARY + 'varying vec3 vGemW;\nuniform float gemT;\nuniform vec3 gemFocus;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
	float gHas = step( 1.5, vGemUv.x ), gH = clamp( vGemUv.y, 0.0, 1.0 ), gF = fract( vGemUv.x * 13.17 );
	vec3 gSat = diffuseColor.rgb * diffuseColor.rgb;
	gSat /= max( 0.001, max( gSat.r, max( gSat.g, gSat.b ) ) );   // (the tint, saturated: the colour of the deep glass)
	{
		vec3 c = diffuseColor.rgb;
		vec3 body = mix( gSat * 0.42, c * 0.92, smoothstep( 0.0, 0.62, gH ) );
		body = mix( body, mix( c, vec3( 1.0 ), 0.38 ), smoothstep( 0.7, 1.0, gH ) );
		diffuseColor.rgb = mix( c, body, gHas );
		diffuseColor.rgb *= 1.0 + ( gF - 0.5 ) * 0.4 * gHas;
	}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{
		vec3 gV = normalize( vViewPosition );
		float gNV = clamp( abs( dot( normal, gV ) ), 0.0, 1.0 ), gRim = pow( 1.0 - gNV, 2.2 );
		vec3 gR = reflect( -gV, normal );
		vec3 gUp = normalize( ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz );
		float gSky = smoothstep( 0.5, 0.98, dot( gR, gUp ) );
		float gKey = pow( max( dot( gR, normalize( vec3( -0.35, 0.45, 0.82 ) ) ), 0.0 ), 12.0 );
		float gNear = 1.0 - smoothstep( 9.0, 18.0, distance( vGemW, gemFocus ) );
		float gTw = pow( max( 0.0, sin( gemT * ( 0.45 + gF * 0.4 ) + gF * 61.0 ) ), 90.0 ) * gNear * gHas;
		totalEmissiveRadiance *= mix( 1.0, mix( 0.5, 1.3, gH ), gHas );
		totalEmissiveRadiance += gSat * gRim * 0.5 * ( 0.6 + 0.5 * gH ) + mix( gSat, vec3( 1.0 ), 0.5 ) * gSky * 0.12 * ( 0.5 + gF ) * gHas
			+ mix( gSat, vec3( 1.0 ), 0.7 ) * ( gKey * 0.8 * ( 0.4 + 0.6 * gH ) + gTw * 0.5 );
		diffuseColor.a = mix( diffuseColor.a * mix( 1.0, 0.88, gHas ), min( 1.0, diffuseColor.a + 0.3 ), gRim );
	}`);
  });
}
// a crystal's core (crystalCore, the shared vertex-coloured core, linkedCore): brighter, breathing
export function gemCore(mat) {
  if (!GEMS1812 || !mat?.isMeshBasicMaterial) return mat;
  mat.userData.batchSafe = true;   // (its part reads world space only: a draw batch keeps it — drawbatch.js)
  return wrap(mat, 'gemCore', (sh) => {
    sh.uniforms.gemT = GEM_T;
    sh.vertexShader = VARY + 'varying float vGemPh;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
	vGemUv = uv;
	vGemPh = dot( ( modelMatrix * vec4( transformed, 1.0 ) ).xyz, vec3( 0.23, 0.11, 0.31 ) );`);
    sh.fragmentShader = VARY + 'varying float vGemPh;\nuniform float gemT;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
	{
		float gHas = step( 1.5, vGemUv.x ), gH = clamp( vGemUv.y, 0.0, 1.0 );
		diffuseColor.rgb *= ( 1.7 + 0.2 * sin( gemT * 0.78 + vGemPh ) ) * mix( 1.0, mix( 0.55, 1.45, gH ), gHas );
	}`);
  });
}
// a pickup's gloss (heart, flask, clover, coin): each part glows in its own colour (the vertex colour), a soft rim and a
// soft glossy spot from a key fixed to the eye (upper left: the original's white spot), so it reads glossy under any
// area's light. userData.gloss = { rim, spot, shin, spotC }
export function gemGloss(mat) {
  if (!GEMS1812 || !mat?.isMeshStandardMaterial) return mat;
  const G = mat.userData.gloss || {};
  return wrap(mat, 'gemGloss', (sh) => {
    sh.uniforms.gemRim = { value: G.rim ?? 0.3 };
    sh.uniforms.gemSpot = { value: G.spot ?? 0.5 };
    sh.uniforms.gemShin = { value: G.shin ?? 40 };
    sh.uniforms.gemSpotC = { value: new THREE.Color(G.spotC || '#ffffff') };
    sh.fragmentShader = 'uniform float gemRim, gemSpot, gemShin;\nuniform vec3 gemSpotC;\n' + sh.fragmentShader
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
	{
	#ifdef USE_COLOR
		totalEmissiveRadiance *= vColor.rgb;
	#endif
		vec3 gV = normalize( vViewPosition );
		float gNV = clamp( dot( normal, gV ), 0.0, 1.0 );
		vec3 gL = normalize( vec3( -0.45, 0.62, 0.64 ) );
		float gSpot = pow( max( dot( reflect( -gV, normal ), gL ), 0.0 ), gemShin );
		totalEmissiveRadiance += diffuseColor.rgb * pow( 1.0 - gNV, 3.0 ) * gemRim + gemSpotC * gSpot * gemSpot;
	}`);
  });
}

// ------------------------------------------------------------------ the crystal prism's uv (crystallook.js crystalGeo)
// pos: the prism's non-indexed positions, in its order (per side i: two side triangles, then the cap's); n: sides
export function gemPrismUV(pos, n) {
  const uv = new Float32Array((pos.length / 3) * 2);
  const h = (k) => { const s = Math.sin(k * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
  for (let t = 0; t < pos.length / 9; t++) {
    const i = Math.floor(t / 3), cap = t % 3 === 2, facet = cap ? n + i : i;
    const id = 2 + Math.min(0.999, h(facet + 1));
    for (let k = 0; k < 3; k++) { const v = t * 3 + k; uv[v * 2] = id; uv[v * 2 + 1] = pos[v * 3 + 1]; }
  }
  return uv;
}

// ------------------------------------------------------------------ glints: points that may sparkle, and the stars
// an entry: an object (a Kit's group, a crystal piece, a pickup) and points in its own space that may glint
const REG = [], BY = new WeakMap();
const _v = new THREE.Vector3(), _m = new THREE.Matrix4();
export function gemTips(obj, x, y, z, tint = '#dff6ff') {
  if (!GEMS1812 || !obj) return;
  const c = new THREE.Color(tint);
  if (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.3) return;   // (a dull, sleeping crystal does not sparkle: the well's nodes before they wake, the dull lamp caps)
  let e = BY.get(obj);
  if (!e) { e = { ref: new WeakRef(obj), pts: [], tint: c.lerp(new THREE.Color('#ffffff'), 0.55) }; BY.set(obj, e); REG.push(e); }
  e.pts.push(x, y, z);
}
// a crystal grown into a Kit (crystallook.js growCrystal / addCrystal): its apex and a point on its cap, in the Kit's
// group's space. `m`: the crystal's matrix there (Kit._local); apex: the shape's apex
export function gemTipsOfKit(k, m, apex, tint) {
  if (!GEMS1812 || !k?.group) return;
  _v.set(apex[0], apex[1], apex[2]).applyMatrix4(m); gemTips(k.group, _v.x, _v.y, _v.z, tint);
  _v.set(apex[0] * 0.5 + 0.42, 0.86, apex[2] * 0.5 + 0.1).applyMatrix4(m); gemTips(k.group, _v.x, _v.y, _v.z, tint);
}

let STAR = null;
function starTex() {
  if (STAR) return STAR;
  const N = 64, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'), img = g.createImageData(N, N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + 0.5) / N * 2 - 1, y = (j + 0.5) / N * 2 - 1, r = Math.hypot(x, y), ax = Math.abs(x), ay = Math.abs(y);
    const core = Math.exp(-r * r * 60), halo = Math.exp(-r * r * 9) * 0.22;
    const rays = Math.exp(-ay * 34) * Math.exp(-ax * 3.4) + Math.exp(-ax * 34) * Math.exp(-ay * 3.4);
    const diag = (Math.exp(-Math.abs(x - y) * 40) + Math.exp(-Math.abs(x + y) * 40)) * Math.exp(-r * 7) * 0.3;
    const a = Math.min(1, core + rays * 0.75 + diag + halo) * Math.max(0, Math.min(1, (1 - r) * 6)), k = (j * N + i) * 4;
    img.data[k] = img.data[k + 1] = img.data[k + 2] = 255; img.data[k + 3] = Math.round(a * 255);
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.NoColorSpace;
  return (STAR = t);
}

const SLOTS = 10, NEAR = 14, PICK_EVERY = 0.3;   // (NEAR: metres from the focus)
const G = { pts: null, pos: null, col: null, slots: [], cands: [], pickT: 0, seed: 1, scene: null };
const rnd = () => { G.seed = (G.seed * 1664525 + 1013904223) >>> 0; return G.seed / 4294967296; };
function glintsInit(scene) {
  const geo = new THREE.BufferGeometry();
  G.pos = new Float32Array(SLOTS * 3); G.col = new Float32Array(SLOTS * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(G.pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(G.col, 3));
  const mat = new THREE.PointsMaterial({ map: starTex(), size: 0.3, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true });
  mat.userData.noShadow = true;
  G.pts = new THREE.Points(geo, mat);
  G.pts.frustumCulled = false; G.pts.renderOrder = 10; G.pts.visible = false; G.pts.name = 'gems1812-glints';
  G.pts.userData.gems1812 = 'glints';
  for (let i = 0; i < SLOTS; i++) G.slots.push({ e: null, i: 0, t: 0, dur: 1, wait: 0.4 + i * 0.45 });
  G.scene = scene; scene.add(G.pts);
}
const shown = (o, scene) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === scene) return true; } return false; };
const _fr = new THREE.Frustum(), _pm = new THREE.Matrix4();
function pickCands(scene, cam, focus) {
  _pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); _fr.setFromProjectionMatrix(_pm);
  const out = G.cands; out.length = 0;
  let w = 0;
  for (let r = 0; r < REG.length; r++) {
    const e = REG[r], o = e.ref.deref();
    if (!o) continue;   // (gone: dropped below)
    REG[w++] = e;
    if (!shown(o, scene)) continue;
    const M = o.matrixWorld.elements, P = e.pts;
    for (let i = 0; i < P.length; i += 3) {
      const x = P[i], y = P[i + 1], z = P[i + 2];
      _v.set(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]);
      if (_v.distanceToSquared(focus) > NEAR * NEAR || !_fr.containsPoint(_v)) continue;
      out.push(e, i);
    }
  }
  REG.length = w;
}
function glintsTick(game, dt) {
  const scene = game.scene, cam = game.camera;
  if (!scene || !cam) return;
  if (!G.pts || G.scene !== scene) { if (G.pts) G.scene?.remove(G.pts); G.pts = null; G.slots.length = 0; glintsInit(scene); }
  G.pickT -= dt;
  if (G.pickT <= 0) { G.pickT = PICK_EVERY; pickCands(scene, cam, GEM_FOCUS.value); }
  const nC = G.cands.length / 2, live = Math.min(SLOTS, Math.ceil(nC / 5));
  let any = false;
  for (let s = 0; s < SLOTS; s++) {
    const S = G.slots[s], k = s * 3;
    if (S.e) {
      S.t += dt;
      const o = S.e.ref.deref();
      if (S.t >= S.dur || !o || !shown(o, scene)) { S.e = null; S.wait = 0.6 + rnd() * 2.6; }
      else {
        const P = S.e.pts, M = o.matrixWorld.elements, x = P[S.i], y = P[S.i + 1], z = P[S.i + 2];
        _v.set(M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]);
        _v.lerp(cam.position, 0.06 / Math.max(0.5, _v.distanceTo(cam.position)));   // (a hair in front of its facet)
        G.pos[k] = _v.x; G.pos[k + 1] = _v.y; G.pos[k + 2] = _v.z;
        const u = Math.sin(Math.PI * S.t / S.dur), a = u * u * u * 0.9, c = S.e.tint;
        G.col[k] = c.r * a; G.col[k + 1] = c.g * a; G.col[k + 2] = c.b * a;
        any = true;
        continue;
      }
    }
    G.col[k] = G.col[k + 1] = G.col[k + 2] = 0;
    S.wait -= dt;
    if (s < live && S.wait <= 0 && nC) {
      const c = Math.floor(rnd() * nC) * 2, e = G.cands[c], i = G.cands[c + 1];
      if (!G.slots.some((q) => q.e === e && q.i === i)) { S.e = e; S.i = i; S.t = 0; S.dur = 0.9 + rnd() * 0.8; }
      else S.wait = 0.3;
    }
  }
  G.pts.visible = any;
  // (a point's size on screen does not follow the lens: the rooms' narrow lens would draw them as specks. Scaled to
  //  the follow camera's 55°, so a glint is the same size against its crystal under every camera)
  if (cam.fov) G.pts.material.size = 0.3 * Math.tan((27.5 * Math.PI) / 180) / Math.tan((cam.fov * Math.PI) / 360);
  if (any) { G.pts.geometry.attributes.position.needsUpdate = true; G.pts.geometry.attributes.color.needsUpdate = true; }
}

// ------------------------------------------------------------------ pickups: idle, spawn, the moment it is taken
// (actors.js Pickups.update: in place of the bob and the turn; `still`: resting, not falling or hopping)
export function gemsIdle(p, dt, still) {
  const m = p.mesh, t = p.t;
  if (still) p.pos.y = p.baseY + Math.sin(t * 2.1) * 0.1;
  switch (p.type) {
    case 'coin': m.rotation.y += dt * 2.3; break;   // (on its edge, turning: face, edge, face)
    case 'heart': {
      m.rotation.y += dt * 1.25; m.rotation.z = Math.sin(t * 1.6) * 0.1;
      const b = (t * 1.1) % 1, beat = Math.exp(-((b - 0.08) ** 2) / 0.002) + 0.6 * Math.exp(-((b - 0.24) ** 2) / 0.002);   // (a slow lub-dub)
      m.scale.setScalar(1 + 0.06 * beat);
      break;
    }
    case 'flask': m.rotation.y += dt * 1.1; m.rotation.z = Math.sin(t * 1.35) * 0.13; break;
    case 'clover': m.rotation.y += dt * 1.2; m.rotation.x = Math.sin(t * 1.5) * 0.14; break;
    default: m.rotation.y += dt * 0.95;   // (the singing crystal, the shard: slow)
  }
}
// a pickup in the world (Pickups.spawn): its points that may glint (the singing crystal's three tips, the coin's rim,
// the heart's lobe, the flask's shoulder)
const PICK_TIPS = {
  crystal: [[0, 0.62, 0, '#bff4ff'], [-0.12, 0.35, 0.29, '#bff4ff'], [0.17, 0.31, -0.25, '#bff4ff']],   // (bonuslook.js crystalParts: the three apexes)
  shard: [[0, 0.62, 0, '#fff2b0']],
  coin: [[0, 0.12, 0.02, '#fff2c0']],
  heart: [[-0.08, 0.07, 0.07, '#ffe0e4']],
  flask: [[-0.06, 0.0, 0.1, '#e0f2ff']],
};
export function gemsSpawned(p) {
  for (const [x, y, z, c] of PICK_TIPS[p.type] || []) gemTips(p.mesh, x, y, z, c);
}
// the colours of the small sparkle where it lands in him
const SPARK = { coin: '#ffe48a', heart: '#ff8a9a', flask: '#9fd4ff', clover: '#a8f59a', crystal: '#bff6ff', shard: '#fff0a0' };
const FX = [];
const POP = 0.13, IN = 0.27;   // (s: up and a little bigger, then into him)
// the pickup has just been taken (main.js collect has run): its mesh pops up and shrinks into his chest. Returns true:
// the mesh is ours now (removed from the scene when it arrives)
export function gemsTake(game, p) {
  const m = p.mesh;
  if (!m || !m.parent) return false;
  m.visible = true;
  FX.push({ m, t: 0, x: m.position.x, y: m.position.y, z: m.position.z, s: m.scale.x, type: p.type, scene: m.parent });
  return true;
}
const ease = (u) => u * u * (3 - 2 * u);
function fxTick(game, dt) {
  const h = game.hero;
  for (let i = FX.length - 1; i >= 0; i--) {
    const f = FX[i], m = f.m;
    f.t += dt;
    if (f.t < POP) {
      const u = f.t / POP, e = 1 - (1 - u) * (1 - u);
      m.position.set(f.x, f.y + 0.4 * e, f.z); m.scale.setScalar(f.s * (1 + 0.28 * e)); m.rotation.y += dt * 9;
      continue;
    }
    const u = Math.min(1, (f.t - POP) / IN), e = ease(u);
    const tx = h ? h.pos.x : f.x, ty = h ? h.pos.y + 0.95 : f.y, tz = h ? h.pos.z : f.z;
    m.position.set(f.x + (tx - f.x) * e, f.y + 0.4 + (ty - f.y - 0.4) * e, f.z + (tz - f.z) * e);
    m.scale.setScalar(f.s * 1.28 * Math.max(0.04, (1 - u) ** 1.6)); m.rotation.y += dt * 12;
    if (u >= 1) {
      f.scene.remove(m); m.scale.setScalar(f.s);
      game.particles?.burst(tx, ty, tz, SPARK[f.type] || '#ffffff', 6, 1.4);
      FX.splice(i, 1);
    }
  }
}
export const gemsFxCount = () => FX.length;

// once a frame (main.js frame, after the pickups): the clock, the pickup moments, the glints
export function gemsTick(game, dt) {
  if (!GEMS1812) return;
  GEM_T.value = game.time || 0;
  const f = game.cine?.focus || game.hero?.pos;
  if (f) GEM_FOCUS.value.copy(f);
  if (FX.length) fxTick(game, dt);
  if (game.state !== 'title' && game.state !== 'loading') glintsTick(game, dt);
  else if (G.pts) G.pts.visible = false;
}
// (tests: what the glints are doing)
export const gemsGlints = () => ({ entries: REG.length, cands: G.cands.length / 2, live: G.slots.filter((s) => s.e).length, drawn: !!G.pts?.visible });

// ------------------------------------------------------------------ the pickups' shapes (bonuslook.js, GEMS-1812)
// position + normal (+ colour) of several geometries as one non-indexed geometry; `col(x, y, z)` colours a part
function mergeC(list) {
  const pos = [], nrm = [], col = [], a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [g0, colour] of list) {
    const g = g0.index ? g0.toNonIndexed() : g0, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i += 3) {
      a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2);
      n.subVectors(c, b).cross(b.clone().sub(a));
      if (n.lengthSq() < 1e-14) continue;
      for (let k = 0; k < 3; k++) {
        const x = P.getX(i + k), y = P.getY(i + k), z = P.getZ(i + k);
        pos.push(x, y, z); nrm.push(N.getX(i + k), N.getY(i + k), N.getZ(i + k));
        const C = typeof colour === 'function' ? colour(x, y, z) : colour; col.push(C.r, C.g, C.b);
      }
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  out.computeBoundingSphere();
  return out;
}
const C = (h) => new THREE.Color(h);
const mix = (a, b, t) => a.clone().lerp(b, Math.min(1, Math.max(0, t)));

// the heart: the same 0.33 m wide, plumper (0.15 m thick), smoother (56 points, 6 rings); deep cherry at the point,
// bright at the lobes
export function gemsHeartGeo() {
  const [P, c] = heartOutline(56, 0.33, 0.24);
  const lo = C('#9a0618'), hi = C('#ff3048');
  return mergeC([[cushion(P, c, 0.075, 6, 1.75), (x, y, z) => mix(lo, hi, (y + 0.15) / 0.26 + Math.abs(z) * 0.8)]]);
}
// the clover: four leaflets as before (finer, a little thicker), dark at the heart of the leaf, light at its edge; a
// darker knot and stem
export function gemsCloverGeo() {
  const parts = [], [P0] = heartOutline(40, 0.17, 0.3);
  let ymin = 1e9; for (const [, y] of P0) ymin = Math.min(ymin, y);
  const P = P0.map(([x, y]) => [x, y - ymin - 0.008]);
  const inner = C('#23913a'), outer = C('#8af27e');
  for (let i = 0; i < 4; i++) {
    const g = cushion(P, [0, 0.075], 0.026, 3, 1.35);
    g.rotateX(0.25); g.rotateZ(Math.PI / 4 + i * Math.PI / 2);
    parts.push([g, (x, y) => mix(inner, outer, (Math.hypot(x, y) - 0.03) / 0.14)]);
  }
  const knot = new THREE.SphereGeometry(0.024, 10, 6); knot.scale(1, 1, 0.8); parts.push([knot, C('#2a8a30')]);
  const stem = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, -0.004), new THREE.Vector3(0.01, -0.13, -0.012), new THREE.Vector3(0.075, -0.2, -0.004)), 8, 0.013, 6, false);
  parts.push([stem, C('#2c7426')]);
  const g = mergeC(parts);
  g.translate(0, 0.025, 0); g.scale(1.15, 1.15, 1.15);
  return g;
}
// the magic flask: the same 0.24 × 0.33 m, rounder (24 sides, a finer belly), the magic glowing in its lower part, pale
// glass at the shoulder and neck, a lip, and a cork
export function gemsFlaskGeo() {
  const pr = [[0, -0.15], [0.05, -0.15], [0.082, -0.143], [0.104, -0.126], [0.118, -0.102], [0.123, -0.072], [0.12, -0.042], [0.11, -0.016],
    [0.092, 0.008], [0.068, 0.026], [0.046, 0.042], [0.037, 0.06], [0.035, 0.088], [0.048, 0.098], [0.053, 0.108], [0.05, 0.118], [0.038, 0.122],
    [0.031, 0.124], [0.034, 0.15], [0.03, 0.168], [0.018, 0.176], [0, 0.178]];
  const deep = C('#1240e0'), magic = C('#3aa6ff'), glass = C('#6cb8ff'), lip = C('#a6d8ff'), cork = C('#a86e3c');
  const g = mergeC([[new THREE.LatheGeometry(pr.map(([r, y]) => new THREE.Vector2(r, y)), 24), (x, y) =>
    y > 0.121 ? cork : y > 0.094 ? lip : y > -0.004 ? mix(glass, lip, (y + 0.004) / 0.098) : mix(deep, magic, (y + 0.15) / 0.146)]]);
  g.translate(0, -0.005, 0);
  return g;
}
// the Kash: the same 0.26 m coin with its rim and K, rounder (32 sides); a deep gold field, a bright rim and K
export function gemsCoinGeo() {
  const pr = [[0, -0.007], [0.086, -0.007], [0.099, -0.018], [0.117, -0.018], [0.13, -0.009], [0.13, 0.009], [0.117, 0.018], [0.099, 0.018], [0.086, 0.007], [0, 0.007]];
  const field = C('#e6ae1c'), slope = C('#f6c83e'), rim = C('#ffe680'), edge = C('#eeb62c'), kc = C('#fff4b0');
  const tone = [field, slope, rim, slope, edge, slope, rim, slope, field];
  const parts = [];
  for (let i = 0; i + 1 < pr.length; i++) {
    const b = new THREE.LatheGeometry([pr[i], pr[i + 1]].map(([r, y]) => new THREE.Vector2(r, y)), 32);
    b.rotateX(Math.PI / 2);
    parts.push([b, tone[i]]);
  }
  const K = new THREE.Shape([[-0.037, -0.046], [-0.019, -0.046], [-0.019, -0.01], [0.017, -0.046], [0.041, -0.046], [0.002, 0.0], [0.039, 0.046], [0.016, 0.046], [-0.019, 0.01], [-0.019, 0.046], [-0.037, 0.046]].map(([x, y]) => new THREE.Vector2(x, y)));
  const kf = new THREE.ExtrudeGeometry(K, { depth: 0.009, bevelEnabled: false }); kf.translate(0, 0, 0.006);
  // (its back is buried in the field: dropped)
  const kn = kf.toNonIndexed(), P = kn.attributes.position, keep = [];
  for (let i = 0; i < P.count; i += 3) {
    const a = new THREE.Vector3().fromBufferAttribute(P, i), b = new THREE.Vector3().fromBufferAttribute(P, i + 1), c = new THREE.Vector3().fromBufferAttribute(P, i + 2);
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    if (n.z < -0.5) continue;
    for (let k = 0; k < 3; k++) keep.push(i + k);
  }
  const k1 = new THREE.BufferGeometry();
  for (const name of ['position', 'normal']) {
    const A = kn.attributes[name], arr = new Float32Array(keep.length * 3);
    keep.forEach((v, j) => { arr[j * 3] = A.getX(v); arr[j * 3 + 1] = A.getY(v); arr[j * 3 + 2] = A.getZ(v); });
    k1.setAttribute(name, new THREE.BufferAttribute(arr, 3));
  }
  const k2 = k1.clone(); k2.rotateY(Math.PI);
  parts.push([k1, kc], [k2, kc]);
  return mergeC(parts);
}
// their materials: one each, white with the colour in the vertices (each part glows in its own colour: gemGloss)
export function gemsBonusMat(kind) {
  const P = {
    heart: [{ emissive: '#ffffff', emissiveIntensity: 0.36, roughness: 0.24 }, { rim: 0.26, spot: 0.62, shin: 46, spotC: '#fff4f4' }],
    clover: [{ emissive: '#ffffff', emissiveIntensity: 0.42, roughness: 0.4 }, { rim: 0.3, spot: 0.22, shin: 22, spotC: '#f2fff0' }],
    flask: [{ emissive: '#ffffff', emissiveIntensity: 0.45, roughness: 0.1 }, { rim: 0.36, spot: 0.7, shin: 70, spotC: '#ffffff' }],
    coin: [{ emissive: '#ffe08a', emissiveIntensity: 0.5, metalness: 0.4, roughness: 0.28 }, { rim: 0.28, spot: 0.55, shin: 34, spotC: '#fff2c8' }],
  }[kind];
  const m = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, ...P[0] });
  m.userData.gloss = P[1];
  return gemGloss(m);
}
// the singing crystal's parts with their uv kept (bonuslook.js joins them; the gem shell reads height and facet)
export function joinAttrs(list, names) {
  const out = new THREE.BufferGeometry();
  for (const k of names) {
    const arrs = list.map((g) => g.attributes[k].array), n = arrs.reduce((a, b) => a + b.length, 0), a = new Float32Array(n);
    let o = 0; for (const x of arrs) { a.set(x, o); o += x.length; }
    out.setAttribute(k, new THREE.BufferAttribute(a, list[0].attributes[k].itemSize));
  }
  out.computeBoundingSphere();
  return out;
}
