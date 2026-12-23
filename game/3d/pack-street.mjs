import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { weld, quantize, meshopt, prune, dedup, simplifyPrimitive } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; const [, , a, b] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(a); await MeshoptSimplifier.ready; await d.transform(dedup({ propertyTypes: ['Accessor', 'Mesh'] }), weld());
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const k = p.getMaterial()?.getName() || '', n = p.getIndices().getCount() / 3; if (!/leaf|groundm/.test(k)) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: k === 'K_matte' ? .7 : .5, error: .0003 }); console.log(k, n | 0, p.getIndices().getCount() / 3 | 0); }
await d.transform( prune({ keepLeaves: true, keepAttributes: true }), quantize({ quantizePosition: 13, quantizeNormal: 8, quantizeColor: 8, quantizeWeight: 8 }), meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 13, quantizeNormal: 8 })); await io.write(b, d);
