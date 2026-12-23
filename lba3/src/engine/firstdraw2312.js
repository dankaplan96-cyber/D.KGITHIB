// FIRSTDRAW-2312 (registry row 463, docs/lba-maturity/FIRSTDRAW-2312.md): Continue's loading picture stood for programs that
// the preparation had not made, each built on the spot by the frame that first drew it, the game standing still:
//   - on Citadel one (0.2 s): its draw batches are made after the start's precompile(), and one of them has a material that
//     nothing else wears and the title's view does not show;
//   - on Principal Island four, one after the other (0.4 s): its butterflies, hens, buoys and smoke are made in the island's
//     first frame of play, after its programs (principal68s4/s5/s6.js).
// Both are asked for ahead now, where Chrome builds them beside the game. Only the loading is shorter: nothing in play had to
// wait for them. `?firstdraw2312=old`: as before.
import * as THREE from 'three';
import { warmObject } from './warmup.js';

export const FIRSTDRAW = typeof location === 'undefined' || !/[?&]firstdraw2312=old\b/.test(location.search);

// what is under `root` and has no program yet, asked for (not waited for). → how many programs were made
export function restPrograms(R, root) {
  if (!FIRSTDRAW) return 0;
  const P = R.renderer.properties, info = R.renderer.info, n0 = info.programs?.length ?? 0, seen = new Set(), list = [];
  root.traverse((o) => {
    if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || !o.material) return;
    const fresh = [].concat(o.material).filter((m) => m && !seen.has(m) && !P.get(m).programs);
    if (fresh.length) { list.push(o); for (const m of fresh) seen.add(m); }
  });
  if (!list.length) return 0;
  // (the scene's own lights, fog and target, as precompile() has them; only these pieces walked)
  const only = Object.create(R.scene, { traverse: { value: (f) => { for (const o of list) f(o); } } });
  for (const _ of R.precompileParts([], only)) { /* each step asks for one */ }
  return (info.programs?.length ?? 0) - n0;
}

// the kinds an area makes only in its first frame of play: one hidden instanced triangle each, in the stand-ins' group
// (warmup.js), so that every preparation from the area's build on makes their programs with the rest
const LATE = {
  p68: () => [
    ['p68butterflies', new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), true],
    ['p68hens', new THREE.MeshLambertMaterial({ vertexColors: true }), false],
    ['p68buoys', new THREE.MeshLambertMaterial({ vertexColors: true }), true],
    ['p68smoke', new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.26, depthWrite: false }), false],
  ],
};
export function lateKinds(gid) {
  const make = FIRSTDRAW && LATE[gid];
  if (!make) return;
  delete LATE[gid];
  for (const [name, m, tint] of make()) {
    const g = new THREE.BufferGeometry(), a = (n, v) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(v), 3));
    a('position', [0, 0, 0, 0.01, 0, 0, 0, 0.01, 0]); a('normal', [0, 0, 1, 0, 0, 1, 0, 0, 1]);
    if (m.vertexColors) a('color', new Array(9).fill(1));
    const o = new THREE.InstancedMesh(g, m, 1);
    if (tint) o.setColorAt(0, new THREE.Color(1, 1, 1));
    o.name = 'warm:' + name;
    warmObject(o);
  }
}
