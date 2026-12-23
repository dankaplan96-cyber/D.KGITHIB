// PERF-613: the shadow pass draws every plain caster with one shared depth material (a cut-out's: one copy per source
// material). three works a material's program out again (getParameters and its cache key: a big object and a long string)
// whenever the kind of object drawn with it changes — plain, instanced, instanced with colours, skinned, batched: about a
// dozen times a frame on Citadel's street. So every kind but the plain one gets a depth material of its own, a copy kept in
// step with the shared one at every draw (the fields three copies from the caster's material): the same programs, the same
// depth, each worked out once. Nothing changes on screen. ?perf613depth=old: as before.
const OLD = typeof location !== 'undefined' && /[?&]perf613depth=old\b/.test(location.search);
export const DEPTH613 = { on: !OLD };   // (tests draw the same frame both ways)

// what of an object three compares to decide whether a material's program still fits it (the parts a depth material can
// differ by): 0 for a plain mesh, which keeps the material three chose
export function kindOf(o) {
  let k = o.isSkinnedMesh ? 1 : 0;
  if (o.isInstancedMesh) k |= 2 | (o.instanceColor !== null ? 4 : 0) | (o.morphTexture !== null ? 8 : 0);
  else if (o.isBatchedMesh) k |= 16 | (o._colorsTexture !== null ? 32 : 0);
  const m = o.geometry.morphAttributes, t = m.position || m.normal || m.color;
  if (t) k |= 64 | (m.position ? 128 : 0) | (m.normal ? 256 : 0) | (m.color ? 512 : 0) | (t.length << 10);
  return k;
}

const twins = new WeakMap();   // the material three chose → kind → its twin
export function twinFor(material, object) {
  const k = kindOf(object);
  if (k === 0) return material;
  let by = twins.get(material);
  if (by === undefined) twins.set(material, (by = new Map()));
  let T = by.get(k);
  if (T === undefined) {
    by.set(k, (T = material.clone()));
    material.addEventListener('dispose', () => T.dispose());
  }
  // (three writes these into its material just before the draw: WebGLShadowMap getDepthMaterial)
  T.visible = material.visible; T.wireframe = material.wireframe; T.side = material.side;
  T.alphaMap = material.alphaMap; T.alphaTest = material.alphaTest; T.map = material.map;
  T.clipShadows = material.clipShadows; T.clippingPlanes = material.clippingPlanes; T.clipIntersection = material.clipIntersection;
  T.displacementMap = material.displacementMap; T.displacementScale = material.displacementScale; T.displacementBias = material.displacementBias;
  T.wireframeLinewidth = material.wireframeLinewidth; T.linewidth = material.linewidth;
  return T;
}

export function installDepthTwins(renderer) {
  if (!renderer?.renderBufferDirect) return;
  const draw = renderer.renderBufferDirect;
  renderer.renderBufferDirect = function (camera, scene, geometry, material, object, group) {
    // (the shadow pass is the draw with no scene; a caster with a depth material of its own keeps it)
    if (scene === null && DEPTH613.on && material.isMeshDepthMaterial === true && object.customDepthMaterial === undefined) material = twinFor(material, object);
    return draw.call(this, camera, scene, geometry, material, object, group);
  };
}
