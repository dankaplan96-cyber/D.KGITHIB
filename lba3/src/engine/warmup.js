// Shader programs prepared before they are first drawn (PERF-ARRIVAL). Each program three.js builds the first time
// something is drawn is a stall on a real GPU (Direct3D 11 compiles HLSL on the spot: tens of ms each on the user's
// Vega 8). Renderer.precompile() (three's compileAsync) prepares ONE program per material, for the first object that
// uses it, in the main pass. Two kinds of program were left to the first frame that needed them:
//
// 1. The shadow pass's depth programs. three draws every caster into the sun's shadow map with its own depth
//    material, whose program depends on the caster (mesh / instanced, with or without instance colours / batched /
//    skinned), on the caster's material (side and shadowSide, map, alphaMap, alphaTest, wireframe) and, like every
//    program, on the lights in the scene (the light pool's size: 2 / 4 / 8 by preset) and the shadow filter (PCF /
//    PCFSoft). The old warm-up made one tiny copy per kind of mesh that was casting at that moment, but the shadow
//    culling (shadowcull.js) switches casters off and on as they leave and enter the view and merges static ones into
//    depth-only batches, so kinds outside the view, or merged, were never prepared: on the street at High 5 depth
//    programs compiled on the first frames, 3 on arriving in Zeelich, 1 for a shadow batch through the house door.
//    Here the kinds come from every mesh that casts or may cast (shadowcull's members and solo pieces included), plus
//    the plain variant of each (the regions' shadow stand-ins, kit.js shadowOnly), plus every side × shadowSide of
//    the depth-only shadow batches.
// 2. The post-processing passes' programs (bloom on High, FXAA on Low or with Edges: Fast, the output pass). Their
//    programs depend on whether the pass draws to the screen or to a target, and on the shadow filter (three keys every
//    non-raw program on it), so they changed with the preset and compiled on its first frame: 8 bloom programs on
//    the first High frame, FXAA on the first Low frame. Here they are compiled for the state they will be drawn in.
import * as THREE from 'three';

// what a caster's depth program depends on (three r180: WebGLShadowMap.getDepthMaterial, WebGLPrograms.getParameters)
const objKind = (o) => (o.isSkinnedMesh ? 's' : o.isBatchedMesh ? 'b' + (o._colorsTexture ? 'c' : '') : o.isInstancedMesh ? 'i' + (o.instanceColor ? 'c' : '') : 'm');
const matKind = (m) => [m.side, m.shadowSide, !!m.map, !!m.alphaMap, m.alphaTest > 0, !!m.displacementMap, !!m.wireframe, !!m.alphaToCoverage].join('|');

// Casts one tiny copy of every kind of caster into a throwaway frame (the real scene's lights, the sun's shadow
// map), so every depth program is ready. mayCast(o): a mesh not casting now that may cast later. Returns the number
// of kinds. Draws a few triangles; nothing reaches the screen.
// TITLE-LOAD: `range` [from, to): only those of the copies (the kinds in the order found, then the shadow batches' 12
// side pairs), so a caller can spread the compiles over several tasks; returns the number of copies in all
// PERF-167 A: `lights` (an array of stand-in lights, not in any scene) — the programs made for THEIR state instead of the
// scene's (Auto's next rung prepared in idle play: autoapply.js prepare): the copies are drawn in a scene of their own
// with those lights and the scene's fog and environment, so neither the scene's lights state nor the sun's shadow map
// (and its cache: shadowcache.js) is touched — play goes on drawing as before around it
export function warmShadowPrograms(R, target, scene, camera, at, mayCast = () => false, range = null, lights = null) {
  if (!R.shadowMap.enabled) return 0;
  const kinds = new Map(), made = [];
  const add = (o, m) => {
    if (!m || Array.isArray(m) || m.visible === false) return;
    const k = objKind(o) + '#' + matKind(m);
    if (!kinds.has(k)) kinds.set(k, [o, m]);
  };
  scene.traverse((o) => {
    if (!o.isMesh || o.customDepthMaterial || !o.material || Array.isArray(o.material)) return;
    // (instanced and batched meshes always: the regions' tree and rock tiles swap casting between their detailed and
    //  coarse instances with distance, kit.js setLod, both drawn with the same material)
    if (!o.castShadow && !o.isInstancedMesh && !o.isBatchedMesh && !mayCast(o)) return;
    // (FLICKER-F1: the grass's and flowers' pools never cast, with their own material or a plain one, so no kind from
    //  them: their materials' alpha to coverage would make a depth kind no frame draws, and a plain copy a main-pass
    //  program no frame draws. Before, their kind fell in with others')
    if (o.material.userData?.thin && !o.castShadow) return;
    add(o, o.material);
    // (the same caster drawn with a plain material: a region's tree tile casting through its stand-in, kit.js shadowOnly)
    if (o.isInstancedMesh || o.isBatchedMesh) add(o, plainLike(o.material));
  });
  // a one-triangle geometry with the same attributes as src (only the batched copy needs them to match, its own way)
  const like = (src) => {
    const t = new THREE.BufferGeometry();
    for (const [n, a] of Object.entries(src.attributes)) {
      if (n === 'batchId') continue;
      t.setAttribute(n, new THREE.BufferAttribute(new (a.array.constructor)(3 * a.itemSize), a.itemSize, a.normalized));
    }
    t.attributes.position.array.set([0, 0, 0, 0.05, 0, 0, 0, 0.05, 0]);
    t.setIndex([0, 1, 2]); made.push(t); return t;
  };
  const g = new THREE.Group(), white = new THREE.Color(1, 1, 1), I = new THREE.Matrix4();
  let idx = -1;
  const inRange = () => { idx++; return !range || (idx >= range[0] && idx < range[1]); };
  for (const [o, m] of kinds.values()) {
    if (!inRange()) continue;
    let c;
    if (o.isSkinnedMesh) { c = new THREE.SkinnedMesh(o.geometry, m); c.bind(o.skeleton, o.bindMatrix); }
    else if (o.isBatchedMesh) { c = new THREE.BatchedMesh(1, 3, 3, m); c.addInstance(c.addGeometry(like(o.geometry))); if (o._colorsTexture) c.setColorAt(0, white); made.push(c); }
    else if (o.isInstancedMesh) { c = new THREE.InstancedMesh(like(o.geometry), m, 1); c.setMatrixAt(0, I); if (o.instanceColor) c.setColorAt(0, white); made.push(c); }
    else c = new THREE.Mesh(like(o.geometry), m);
    c.castShadow = true; c.frustumCulled = false; fresh(c); g.add(c);
  }
  // the depth-only shadow batches (shadowcull.js): every side × shadowSide a cell can have
  const posOnly = new THREE.BufferGeometry(); posOnly.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.05, 0, 0, 0, 0.05, 0]), 3)); posOnly.setIndex([0, 1, 2]); made.push(posOnly);
  const sides = [THREE.FrontSide, THREE.BackSide, THREE.DoubleSide];
  for (const side of sides) for (const shadowSide of [null, ...sides]) {
    if (!inRange()) continue;
    const mm = new THREE.MeshBasicMaterial({ side, shadowSide, colorWrite: false, depthWrite: false }); made.push(mm);
    const c = new THREE.Mesh(posOnly, mm); c.castShadow = true; c.frustumCulled = false; fresh(c); g.add(c);
  }
  // one frame of the real scene's lights (the programs depend on them) with only the copies in it, at the sun's focus
  // so the shadow pass draws them, into a scratch target: nothing reaches the screen, and the GPU draws a few
  // triangles (drawing the whole scene here queued seconds of work on a software renderer, felt at the first door)
  const hidden = [], own = lights ? new THREE.Scene() : null, S = own || scene;
  if (own) { own.fog = scene.fog; own.environment = scene.environment; for (const l of lights) own.add(l); }
  else { g.position.copy(at); for (const c of scene.children) if (!c.isLight && c.visible) { c.visible = false; hidden.push(c); } }
  S.add(g);
  const prev = R.getRenderTarget();
  // (twice: three draws the shadow map BEFORE it takes in the frame's lights (WebGLRenderer.render: shadowMap.render,
  //  then setupLights), so the depth programs of a frame are made with the light count of the frame before: after the
  //  light pool grew from 4 to 8 lamps (Medium → High) a single frame here made them all for 4 again. So a first frame
  //  with nothing in it but the lights, then the copies)
  try {
    R.setRenderTarget(target);
    g.visible = false; R.render(S, camera);
    g.visible = true; R.render(S, camera);
  } catch (e) { console.warn('shadow warm-up', e); }
  finally {
    R.setRenderTarget(prev);
    S.remove(g); for (const c of hidden) c.visible = true;
    if (own) for (const l of lights) own.remove(l);
    for (const t of made) t.dispose?.();
  }
  return range ? idx + 1 : kinds.size;
}
// stand-ins of the scene's shown lights with the light pool's (`pool`) replaced by n lamps, for the depth programs' warm-up
// of another light state (warmShadowPrograms' `lights`): what a program reads from the lights is their kinds and counts,
// and which cast shadows (a small map of their own; the caller disposes them). (PERF-167 A: autoapply.js prepare; WARM-309:
// warm309.js, a preset's programs before it is applied)
export function standInLights(scene, pool, n) {
  const own = new Set(pool), out = [];
  scene.traverseVisible((l) => {
    if (!l.isLight || own.has(l)) return;
    const c = l.isDirectionalLight ? new THREE.DirectionalLight() : l.isHemisphereLight ? new THREE.HemisphereLight() : l.isAmbientLight ? new THREE.AmbientLight() : l.isSpotLight ? new THREE.SpotLight() : l.isPointLight ? new THREE.PointLight() : l.isRectAreaLight ? new THREE.RectAreaLight() : l.isLightProbe ? new THREE.LightProbe() : null;
    if (!c) return;
    c.castShadow = !!l.castShadow; if (l.isSpotLight) c.map = l.map;
    if (c.castShadow && c.shadow) c.shadow.mapSize.set(16, 16);
    out.push(c);
  });
  for (let i = 0; i < n; i++) out.push(new THREE.PointLight('#ffffff', 0, 1, 2));
  return out;
}
// three draws every caster with ONE shared depth material, setting its side and map per caster without marking it
// changed, and only picks a program again when the caster's kind changes (instanced / batched / skinned …). Which
// side × map programs get made therefore depends on the order the shadow pass meets the casters: the street at
// Medium made its "plain mesh, textured, front side" program only when one followed an instanced caster in the
// list. Each warm-up copy marks the depth material changed just before it is drawn, so its own program is made.
// (a BatchedMesh's own onBeforeShadow culls and sorts its instances: kept)
function fresh(c) {
  const base = c.onBeforeShadow;
  c.onBeforeShadow = function (renderer, object, camera, shadowCamera, geometry, depthMaterial, group) {
    if (depthMaterial) depthMaterial.needsUpdate = true;
    return base.call(this, renderer, object, camera, shadowCamera, geometry, depthMaterial, group);
  };
}
// a material with only what the depth program reads from m (its side), no maps: the same program as kit.js's
// shadow stand-in material, cached per side
const PLAIN = {};
function plainLike(m) { return (PLAIN[m.side] ??= new THREE.MeshBasicMaterial({ side: m.side, colorWrite: false, depthWrite: false })); }

// The post-processing passes' programs, compiled for the state they are drawn in now (which pass is last and so draws
// to the screen; the shadow filter). Synchronous on the CPU side; the driver compiles in parallel where it can.
const _quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), _quadGeo = new THREE.PlaneGeometry(2, 2);
export function warmPassPrograms(R, composer) {
  if (!composer) return 0;
  const passes = composer.passes.filter((p) => p.enabled);
  const last = passes[passes.length - 1];
  const prev = R.getRenderTarget();
  let n = 0;
  try {
    for (const p of passes) {
      // (the output pass sets its defines from the renderer on its first frame: before that there is nothing to match)
      if ('_toneMapping' in p && p._toneMapping === null) continue;
      const mats = new Set();
      for (const v of Object.values(p)) {
        if (v?.isMaterial) mats.add(v);
        else if (Array.isArray(v)) for (const x of v) if (x?.isMaterial) mats.add(x);
      }
      // (bloom's plain copy material is used only when bloom itself is the last pass)
      if (p !== last && p._basic) mats.delete(p._basic);
      if (!mats.size) continue;
      const toScreen = p === last && composer.renderToScreen;
      R.setRenderTarget(toScreen ? null : composer.renderTarget1);
      const s = new THREE.Scene();
      for (const m of mats) s.add(new THREE.Mesh(_quadGeo, m));
      R.compile(s, _quadCam);
      n += mats.size;
    }
  } catch (e) { console.warn('pass warm-up', e); }
  finally { R.setRenderTarget(prev); }
  return n;
}

// PERF-167 A (H1: no program compiled in view): materials that are drawn only later — made ahead and kept (the enemy
// bolts' material), or made when first needed (the "!" mark over an enemy, the draw batches' twins made by a cell
// rebuild) — are not in the scene when its programs are prepared, so their programs were made on the first frame that
// drew them, in view. Each such material is registered here (warmMaterial); syncWarm(scene) keeps one stand-in of each
// in a hidden group of the scene — never drawn (the group is hidden; three's compile walks hidden objects too), so
// every preparation of the scene's programs (Renderer.precompile / precompileParts: the loading screen, a scene
// change's black, a preset change) makes theirs with the rest, for the light and shadow state of that moment.
// A stand-in is the material's kind of object: a sprite for a sprite material, points, a line, or a mesh whose small
// geometry has what a program reads from one (positions, normals, uvs, 3-component colours).
const WARM = new Set();
let _warmGroup = null, _warmN = -1, _warmGeo = null;
export function warmMaterial(m) { if (m?.isMaterial) WARM.add(m); return m; }
export const warmMaterials = () => [...WARM];
// FIRSTDRAW-2312: a stand-in of its own kind (an instanced mesh: another program than a plain one of the same material)
const WARMOBJ = [];
export const warmObject = (o) => { o.frustumCulled = o.castShadow = o.receiveShadow = o.matrixAutoUpdate = false; o.userData.warm = true; WARMOBJ.push(o); };
// STUTTER-2212: a canvas, a porch roof or a mast that fades while it stands between the camera and Twinsen changes its
// material from solid to see-through, and three needs another program for that: it was compiled on the first frame it faded,
// in view (the camera's first turn beside the desert's bazaar). A material registered here (warmFade) has a second one kept
// in its other state, prepared with the rest behind the loading screen or a scene change's black. Nothing else changes: the
// fade finds its program ready. `?stutter2212=old` (or `=old-fade`): as before.
const FADES = new Map(), FADEWARM = typeof location === 'undefined' || !/[?&]stutter2212=(?:[\w,-]*,)?(?:old|old-fade)(?![\w-])/.test(location.search);
export function warmFade(...mats) { for (const m of mats.flat()) if (m?.isMaterial && !FADES.has(m)) FADES.set(m, null); return mats[0]; }
export const fadeMaterials = () => [...FADES.keys()];
function syncFades() {
  for (const [m, s] of FADES) {
    const c = s || new m.constructor(), u = m.userData;
    m.userData = {}; try { c.copy(m); } finally { m.userData = u; }   // (copy() clones userData through JSON: shared here instead)
    c.userData = u; c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (m.defines) c.defines = { ...m.defines };
    c.transparent = !m.transparent;
    if (!s) { c.name = (m.name || m.type) + ' (its other state)'; FADES.set(m, c); warmMaterial(c); }
  }
}
function warmGeo() {
  if (_warmGeo) return _warmGeo;
  const g = (_warmGeo = new THREE.BufferGeometry());
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0, 0.01, 0, 0, 0, 0.01, 0]), 3));
  g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1]), 2));
  g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(9).fill(1), 3));
  return g;
}
export function syncWarm(scene) {
  if (!scene) return null;
  if (!_warmGroup) { _warmGroup = new THREE.Group(); _warmGroup.name = 'warmStandIns'; _warmGroup.visible = false; _warmGroup.matrixAutoUpdate = false; _warmGroup.userData.keep = true; }
  if (_warmGroup.parent !== scene) scene.add(_warmGroup);
  if (FADEWARM) syncFades();
  while (WARMOBJ.length) _warmGroup.add(WARMOBJ.pop());
  if (_warmN === WARM.size) return _warmGroup;
  const have = new Set(_warmGroup.children.map((c) => c.material));
  for (const m of WARM) {
    if (have.has(m)) continue;
    const o = m.isSpriteMaterial ? new THREE.Sprite(m) : m.isPointsMaterial ? new THREE.Points(warmGeo(), m) : m.isLineBasicMaterial ? new THREE.LineSegments(warmGeo(), m) : new THREE.Mesh(warmGeo(), m);
    o.name = 'warm:' + (m.name || m.type); o.frustumCulled = false; o.castShadow = false; o.matrixAutoUpdate = false; o.userData.warm = true;
    _warmGroup.add(o);
  }
  _warmN = WARM.size;
  return _warmGroup;
}
