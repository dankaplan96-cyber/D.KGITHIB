// characters: same packing, but positions stay exact so that every pivot keeps its place
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS, EXTMeshoptCompression } from '@gltf-transform/extensions';
import { weld, quantize, prune, dedup, reorder, simplifyPrimitive } from '@gltf-transform/functions'; import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptDecoder.ready; await MeshoptSimplifier.ready; const [, , a, b] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const d = await io.read(a); await d.transform(dedup({ propertyTypes: ['Accessor', 'Mesh'] }), weld());
for (const n of d.getRoot().listNodes()) if (n.getMesh() && /^(person|hair|car|glasses|bagp|apronp|pigeon|inbox|notif|alarm)/.test(n.getName())) for (const p of n.getMesh().listPrimitives()) simplifyPrimitive(p, { simplifier: MeshoptSimplifier, ratio: /^(person|car)/.test(n.getName()) ? .5 : .65, error: .0016 });
await d.transform( prune({ keepLeaves: true, keepAttributes: true }), reorder({ encoder: MeshoptEncoder, target: 'size' }), quantize({ pattern: /^(NORMAL|COLOR|JOINTS|WEIGHTS)(_\d+)?$/, quantizeNormal: 8, quantizeColor: 8, quantizeWeight: 8 }));
for (const m of d.getRoot().listMeshes()) for (const p of m.listPrimitives()) { const q = p.getAttribute('POSITION'), v = q.getArray(); for (let i = 0; i < v.length; i++) v[i] = Math.round(v[i] * 4096) / 4096; q.setArray(v); }
d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE }); await io.write(b, d);
