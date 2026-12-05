// ORDER-94: a skinned model from the cast's poly JSON with its own skeleton (`skel`: name, parent, rest position) — the
// Dino-Fly's route (dinofly.js buildModel), shared by the riding animal (mount94.js) and the Dino-Fly's flight
// (dinoflight94.js). One material (LbaMaterial, vertex colours): one draw call per mesh. A second poly file skinned to
// the same bone names (the Dino-Fly's harness) binds to the same skeleton: no new bones, no second skinning pass of
// the body.
import * as THREE from 'three';
import { LbaMaterial } from './characters.js';

const _c = new THREE.Color();
function colors(list) {
  const out = new Float32Array(list.length);
  for (let i = 0; i < list.length; i += 3) { _c.setRGB(list[i] / 255, list[i + 1] / 255, list[i + 2] / 255, THREE.SRGBColorSpace); out[i] = _c.r; out[i + 1] = _c.g; out[i + 2] = _c.b; }
  return out;
}
function geometry(P, index) {
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(P.nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors(P.col), 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(P.si.map((i) => Math.max(0, index(P.bones[i]))), 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(P.sw, 4));
  geo.computeBoundingSphere();
  return geo;
}
// → { mesh, bones: {name: Bone}, skeleton, material, attach(P2) } ; bones carry userData.rest (their rest offset)
// (extra: more poly files skinned to these bone names, merged into the same geometry — one mesh, one draw call)
function merged(P, extra) {
  if (!extra?.length) return P;
  const out = { ...P, bones: [...P.bones], pos: [...P.pos], nrm: [...P.nrm], col: [...P.col], si: [...P.si], sw: [...P.sw] };
  for (const X of extra) {
    const map = X.bones.map((n) => { let i = out.bones.indexOf(n); if (i < 0) { i = out.bones.length; out.bones.push(n); } return i; });
    out.pos.push(...X.pos); out.nrm.push(...X.nrm); out.col.push(...X.col); out.sw.push(...X.sw);
    for (const i of X.si) out.si.push(map[i] ?? 0);
  }
  return out;
}
export function buildSkinned(P0, { name = 'poly', doubleSide = false, extra = null } = {}) {
  const P = merged(P0, extra);
  const bones = {}, list = [];
  for (const b of P.skel) {
    const bone = new THREE.Bone(); bone.name = b.name;
    const par = b.parent ? P.skel.find((q) => q.name === b.parent).p : [0, 0, 0];
    bone.position.set(b.p[0] - par[0], b.p[1] - par[1], b.p[2] - par[2]);
    bone.rotation.order = 'XZY';
    bone.userData.rest = bone.position.clone();
    bones[b.name] = bone; list.push(bone);
    if (b.parent) bones[b.parent].add(bone);
  }
  const index = (n) => list.findIndex((b) => b.name === n);
  const material = new LbaMaterial({ side: doubleSide ? THREE.DoubleSide : THREE.FrontSide });
  const mesh = new THREE.SkinnedMesh(geometry(P, index), material);
  mesh.name = name; mesh.frustumCulled = false; mesh.castShadow = true;
  const root = list.find((b) => !P.skel.find((q) => q.name === b.name).parent);
  mesh.add(root);
  const skeleton = new THREE.Skeleton(list);
  mesh.bind(skeleton);
  // another poly skinned to these bone names (a harness, a saddle): the same skeleton, its own small mesh
  const attach = (P2, nm = 'attached') => {
    const m = new THREE.SkinnedMesh(geometry(P2, index), material);
    m.name = nm; m.frustumCulled = false; m.castShadow = true;
    mesh.add(m); m.bind(skeleton, mesh.bindMatrix);
    return m;
  };
  return { mesh, bones, skeleton, material, attach };
}
const D = Math.PI / 180, _e = new THREE.Euler(0, 0, 0, 'XZY');
// a bone's rotation from degrees [x, y, z] (Euler XZY, as the Dino-Fly's poses); `mirror` negates y and z (the right side)
export function setDeg(bone, a, mirror = false) {
  if (!bone) return;
  bone.quaternion.setFromEuler(_e.set(a[0] * D, (mirror ? -a[1] : a[1]) * D, (mirror ? -a[2] : a[2]) * D, 'XZY'));
}
