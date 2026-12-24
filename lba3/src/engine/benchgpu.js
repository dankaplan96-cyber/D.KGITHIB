// PERF-GPU (stabilization): the GPU investigator's benchmark variants, for the Medium breakdown (bench.js runs them on
// the street and the house; the CPU investigator owns bench.js and its hook). Each one changes ONE thing on the same
// frozen route, so the laptop prices it: { id, apply(G), undo(G) }.
//
// Groups are left out of the frame at the draw itself (three's renderBufferDirect), not by hiding objects: the game's
// own per-frame visibility (LOD tiles, grass pools, far culls) keeps running exactly as in play, and only the GPU's
// work for that group goes. The CPU still prepares those draws, so compare the GPU ms, not the fps.
//   main  the view; shadow  the sun's shadow map (three passes scene === null there)
// Groups (same rules as the audit probes, docs/lba3-performance/gpu/):
//   terrain · water · sky (cloud ceiling, rain) · characters (every actor's rig: hero, people, enemies, pets) ·
//   trees (trees, bushes, rocks: kit.js LodBatch; a region's own: userData.gpuGroup) · grass (grass, flowers, tulips:
//   world.js smallPool; a region's own: userData.gpuGroup) ·
//   particles (soft particles, blob shadows, points) · transparent (other blended surfaces) · scenery (the rest)
import * as THREE from 'three';
import { warmPassPrograms } from './warmup.js';
import { arrayTextures, setArrayAniso } from './texarray.js';
import { textures } from './textures.js';
import { LOD_DETAIL, CULL_INST, setCullInstFar, updateKitLod } from '../game/kit.js';
import { setViewInst } from './viewinst.js';
import { TERRAIN_SHADE, setTerrainShade } from './terrain.js';

export function gpuGroupOf(G, o, m) {
  const E = G.env;
  if (o.name === 'terrain') return 'terrain';
  // (HEADING-LOAD-2: the regions' own vegetation — Zeelich's and the islands' instanced trees, rocks, grass and
  //  flowers, the desert's shrubs — named by their builders: they were counted as scenery)
  const own = o.userData.gpuGroup; if (own) return own;
  if (E && o === E.water) return 'water';
  if (E && (o === E.clouds || o === E.rain)) return 'sky';
  if (o.isSkinnedMesh || isCharacter(G, o)) return 'characters';
  if (o.name === 'lodBatch') return 'trees';
  if (o.name === 'smallPool') return 'grass';
  if (o.name === 'softParticles' || o.name === 'blobBatch' || o.isPoints) return 'particles';
  if (m && m.transparent) return 'transparent';
  return 'scenery';
}
// (the actors' roots, gathered once per variant: an object is a character's if one of them is its ancestor)
let ROOTS = null;
function roots(G) {
  if (ROOTS) return ROOTS;
  ROOTS = new Set();
  for (const a of [G.hero, ...(G.npcs || []), ...(G.enemies || []), ...(G.pets || []), ...(G.dogs || [])]) { const r = a?.rig?.root || a?.group || a?.mesh; if (r) ROOTS.add(r); }
  return ROOTS;
}
function isCharacter(G, o) { const S = roots(G); for (let p = o; p; p = p.parent) if (S.has(p)) return true; return false; }

// a filter on the draws: keep(pass, group, object, material) → true to draw, or a material to draw with instead
function filterDraws(G, keep) {
  const r = G.renderer.renderer, prev = r.renderBufferDirect;
  ROOTS = null;
  r.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    // (only the world's draws: the post passes' full-screen quads and the menus' own scenes always go through)
    if (scene !== null && scene !== G.scene) return prev.call(this, camera, scene, geometry, material, object, group);
    const k = keep(scene === null ? 'shadow' : 'main', gpuGroupOf(G, object, material), object, material);
    if (!k) return;
    return prev.call(this, camera, scene, geometry, k === true ? material : k, object, group);
  };
  return () => { r.renderBufferDirect = prev; ROOTS = null; };
}
const skip = (id, groups, passes = ['main', 'shadow']) => ({
  id, apply(G) { this._undo = filterDraws(G, (pass, g) => !(passes.includes(pass) && groups.includes(g))); }, undo() { this._undo?.(); this._undo = null; },
});
// one plain material per side/blending, standing in for every main-pass material of the chosen groups: the same
// geometry, vertex work (skinning, instancing, batching) and depth, almost no pixel work
const plainCache = new Map();
function plain(m) {
  const k = [m.side, m.transparent, m.depthWrite, m.depthTest, m.colorWrite].join('|');
  let p = plainCache.get(k);
  if (!p) { p = new THREE.MeshBasicMaterial({ color: 0x808080, side: m.side, transparent: m.transparent, opacity: m.transparent ? 0.5 : 1, depthWrite: m.depthWrite, depthTest: m.depthTest, colorWrite: m.colorWrite, fog: false }); plainCache.set(k, p); }
  return p;
}
const plainFor = (id, groups) => ({
  id, apply(G) { this._undo = filterDraws(G, (pass, g, o, m) => (pass === 'main' && (groups === '*' || groups.includes(g)) && !m.isShaderMaterial ? plain(m) : true)); }, undo() { this._undo?.(); this._undo = null; },
});

// SHADE-COST: a terrain shader switch (terrain.js TERRAIN_SHADE) for the variant, its program prepared in the warm-up
const terrainLine = (id, k, v) => ({
  id, apply(G) { this._v = TERRAIN_SHADE[k]; setTerrainShade(k, v); G.warmGraphics?.(); }, undo(G) { setTerrainShade(k, this._v); G.warmGraphics?.(); },
});
// a define on every lit material in the scene (renderer.js SC_LAMP_OLD / SC_IBL_OLD: three's code as before); each
// material's program is made again with it in the variant's warm-up, and the old ones are taken back on undo
function sceneMaterials(G) {
  const out = new Set();
  G.scene.traverse((o) => { for (const m of [o.material].flat()) if (m && !m.isShaderMaterial && !m.isRawShaderMaterial) out.add(m); });
  return out;
}
const defineLine = (id, name) => ({
  id,
  apply(G) { this._m = sceneMaterials(G); for (const m of this._m) { m.defines = { ...(m.defines || {}), [name]: '' }; m.needsUpdate = true; } G.warmGraphics?.(); },
  undo(G) { for (const m of this._m || []) { if (m.defines) { delete m.defines[name]; m.needsUpdate = true; } } this._m = null; G.warmGraphics?.(); },
});

export const GPU_VARIANTS = [
  skip('GPU: no trees/bushes/rocks', ['trees']),
  skip('GPU: no grass/flowers', ['grass']),
  skip('GPU: no characters', ['characters']),
  skip('GPU: no terrain', ['terrain']),
  skip('GPU: no water', ['water']),
  skip('GPU: no sky', ['sky']),
  skip('GPU: no particles/blobs', ['particles']),
  skip('GPU: no other transparent', ['transparent']),
  skip('GPU: no static scenery', ['scenery']),
  // the view with nothing but the characters (and the post passes): what the rest of the world costs together
  { id: 'GPU: characters only', apply(G) { this._undo = filterDraws(G, (pass, g) => g === 'characters'); }, undo() { this._undo?.(); this._undo = null; } },
  // the shadow map and the post passes only: no draw in the view
  skip('GPU: shadow pass + post only', ['terrain', 'water', 'sky', 'characters', 'trees', 'grass', 'particles', 'transparent', 'scenery'], ['main']),
  // pixel work against vertex work: every main-pass material (but the water's and other shader materials) swapped
  // for a flat one; what remains is the geometry's own cost (vertices, rasterising, depth)
  plainFor('GPU: flat materials (all)', '*'),
  plainFor('GPU: flat terrain material', ['terrain']),
  plainFor('GPU: flat scenery material', ['scenery']),
  // texture filtering: every world texture (the materials' maps and uniforms, the draw batches' texture arrays) without
  // anisotropic filtering (trilinear only): what the anisotropy costs (each texture is sent to the GPU again on apply
  // and undo: in the variant's warm-up; the texture arrays' filtering is changed on the card itself, TEXGROW-2312)
  { id: 'GPU: anisotropic filtering off', apply(G) { this._t = new Map(); for (const t of worldTextures(G)) if (t.anisotropy > 1) { this._t.set(t, t.anisotropy); if (setArrayAniso(t, 1)) continue; t.anisotropy = 1; t.needsUpdate = true; } },
    undo() { for (const [t, a] of this._t || []) { if (setArrayAniso(t, a)) continue; t.anisotropy = a; t.needsUpdate = true; } this._t = null; } },
  // far-view levers, priced before any is chosen (kit.js LOD_DETAIL, from the hero): the trees' detailed sculpt (3–9k
  // triangles; the coarse one 0.4–1.3k) to 22 m instead of Medium's 34, the grass and flowers to 30 m instead of 46
  { id: 'GPU: trees detailed to 22 m', apply() { this._n = LOD_DETAIL.near; LOD_DETAIL.near = 22; }, undo() { LOD_DETAIL.near = this._n; } },
  { id: 'GPU: grass/flowers to 30 m', apply() { this._f = LOD_DETAIL.smallFar; LOD_DETAIL.smallFar = 30; }, undo() { LOD_DETAIL.smallFar = this._f; } },
  // HEADING-LOAD: this round's savings undone one at a time (compare each with 'as is': what it saved), and the far-detail
  // trade-offs it prepared (off in play; compare with 'as is': what each would save)
  { id: 'GPU: grass/flowers not culled to the view (as before)', apply(G) { G.world?.setSmallView?.(false); }, undo(G) { G.world?.setSmallView?.(true); } },
  { id: 'GPU: instanced decoration not culled to the view (as before)', apply() { setViewInst(false); }, undo() { setViewInst(true); } },
  // HEADING-LOAD-2: the regions' casting instances (kit.js cullInstances) drawn in full in every pass, as their InstancedMeshes were
  { id: 'GPU: region instances not culled per instance (as before)', apply() { for (const b of CULL_INST.list) b.perObjectFrustumCulled = false; }, undo() { for (const b of CULL_INST.list) b.perObjectFrustumCulled = true; } },
  // (trade-off, not in play: the islands' trees, bushes and rocks coarse beyond the preset's distance and casting with
  //  their coarse version, as Citadel's are; only where a probe had the coarse versions built, kit.js CULL_INST.lo; the
  //  static shadow cache redrawn, so the shadows are priced too)
  { id: 'GPU: island trees coarse beyond the preset distance (trade-off)', apply(G) { setCullInstFar(true); updateKitLod(G.hero.pos); G.shadowCache?.drop?.(); }, undo(G) { setCullInstFar(false); updateKitLod(G.hero.pos); G.shadowCache?.drop?.(); } },
  // (trade-offs, not in play: grass and flowers half as dense beyond 28 m from Twinsen, in 9 m squares)
  { id: 'GPU: grass/flowers half beyond 28 m (trade-off)', apply(G) { G.world?.setSmallThin?.({ from: 28, keep: 0.5 }); }, undo(G) { G.world?.setSmallThin?.(null); } },
  // the static shadow cache's depth into the live map by a framebuffer blit, as before (shadowcache.js copyDepth)
  { id: 'GPU: shadow cache copy by blit (as before)', apply(G) { const C = G.shadowCache; if (C) { C.depthCopy = 'blit'; C.drop(); } }, undo(G) { const C = G.shadowCache; if (C) { C.depthCopy = 'draw'; C.drop(); } } },
  // SHADE-COST: this round's image-preserving changes undone one at a time (compare each with 'as is': what it saved)
  terrainLine('GPU: terrain grass read on every pixel (as before)', 'grassSkip', false),
  terrainLine('GPU: terrain world normal as its own varying (as before)', 'nrmVarying', true),
  defineLine('GPU: lamps set up on every lit pixel (as before)', 'SC_LAMP_OLD'),
  defineLine('GPU: indirect specular without env map (as before)', 'SC_IBL_OLD'),
  defineLine('GPU: sun shadow read on surfaces turned from the sun (as before)', 'SC_SUN_OLD'),
  { id: 'GPU: output pass own pixel filtered (as before)', apply(G) { G.renderer.setOldCentre(true); warmPassPrograms(G.renderer.renderer, G.renderer.composer); }, undo(G) { G.renderer.setOldCentre(false); } },
  { id: 'GPU: output pass lumas rooted on every pixel (as before)', apply(G) { G.renderer.setOldLuma(true); warmPassPrograms(G.renderer.renderer, G.renderer.composer); }, undo(G) { G.renderer.setOldLuma(false); } },
  // what the terrain's 3.4 ms (the laptop's 'flat terrain material') is made of (diagnostics: never in play; compare
  // with 'as is'): the reads as before PERF-GPU 3 (every tile, implicit gradients: is textureGrad dearer there?), one
  // grass read and no splat (the splat's cost), the splat without lighting or shadow (the lighting's cost)
  terrainLine('GPU: terrain reads as before PERF-GPU 3 (diagnostic)', 'diag', 'implicit'),
  terrainLine('GPU: terrain one grass read, no splat (diagnostic)', 'diag', 'grass'),
  terrainLine('GPU: terrain unlit (diagnostic)', 'diag', 'unlit'),
  // (trade-offs, not in play: the sun's specular sheen off the terrain (roughness 0.95); every opaque draw front to
  //  back, ignoring the material grouping and the draw batches' kept order (scenery overdraw: 0.53 fragments a pixel for
  //  0.37 covered on the street; coincident faces may change))
  terrainLine('GPU: terrain sun without specular (trade-off)', 'sunLambert', true),
  { id: 'GPU: opaque front to back (trade-off)', apply(G) { const r = G.renderer.renderer; r.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.z - b.z || a.id - b.id); },
    undo(G) { G.renderer.renderer.setOpaqueSort(G.renderer.opaqueSort); } },
  // the post passes
  { id: 'GPU: no output pass (scene to screen)', apply(G) { G.renderer.output.enabled = false; }, undo(G) { G.renderer.output.enabled = true; } },
  { id: 'GPU: output edges as before (implicit LOD)', apply(G) { G.renderer.setOldEdges(true); warmPassPrograms(G.renderer.renderer, G.renderer.composer); }, undo(G) { G.renderer.setOldEdges(false); } },
];

// every texture the world's materials read (maps, uniforms) and the texture arrays
function worldTextures(G) {
  const out = new Set(arrayTextures());
  for (const t of Object.values(textures() || {})) if (t?.isTexture) out.add(t);   // (the terrain's tiles: its uniforms live in its shader hook)
  G.scene.traverse((o) => {
    for (const m of [o.material].flat()) {
      if (!m) continue;
      for (const v of Object.values(m)) if (v && v.isTexture) out.add(v);
      if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u?.value?.isTexture) out.add(u.value);
    }
  });
  for (const t of [...out]) if (t.isRenderTargetTexture || t.isDepthTexture) out.delete(t);
  return out;
}

// bench.js's hook (STABILIZATION): the list above for the Medium breakdown on the street; bench.js calls apply()/undo()
// without arguments and prefixes the id with "GPU group: "
export function gpuVariants(G) {
  return GPU_VARIANTS.map((v) => ({ id: v.id.replace(/^GPU: /, ''), apply() { return v.apply.call(this, G); }, undo() { return v.undo.call(this, G); } }));
}
