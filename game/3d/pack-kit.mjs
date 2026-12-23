// world.glb / foes.glb: simplify what is over-detailed, quantize, compress
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, quantize, meshopt, prune, dedup, simplifyPrimitive } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready; const [, , a, b, r0 = '.6'] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), d = await io.read(a); await d.transform(dedup({ propertyTypes: ['Accessor', 'Mesh'] }), weld()); let n0 = 0, n1 = 0;
// moving parts keep their own pivot: the mesh goes into a child, so quantizing cannot shift it
for (const n of d.getRoot().listNodes()) if (n.getMesh() && /__|_eye|_brow/.test(n.getName())) { const c = d.createNode(n.getName() + '_m').setMesh(n.getMesh()); n.setMesh(null); n.addChild(c); }
const HARD = { hole: .15, kelp: .28, flowers: .4, stall: .45 };
for (const n of d.getRoot().listNodes()) { const m = n.getMesh(); if (!m) continue; const nm = n.getName().replace(/^lv_/, ''), big = m.listPrimitives().reduce((s, p) => s + p.getIndices().getCount() / 3, 0); for (const p of m.listPrimitives()) { const k = p.getMaterial()?.getName() || '', c = p.getIndices().getCount() / 3; n0 += c; if (!/leaf/.test(k) && !/^w_sheds/.test(nm) && c > 60) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: HARD[nm] || (/^w_(market|brick|tile)/.test(nm) ? .4 : /^(cliff|coral)/.test(nm) ? .55 : big < 500 ? .85 : +r0), error: HARD[nm] ? .02 : .0025 }); n1 += p.getIndices().getCount() / 3; } }
console.log(b, n0 | 0, '->', n1 | 0);
await d.transform(prune({ keepLeaves: true, keepAttributes: true }), quantize({ quantizePosition: 13, quantizeNormal: 8, quantizeColor: 8 }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 13, quantizeNormal: 8 })); await io.write(b, d);
