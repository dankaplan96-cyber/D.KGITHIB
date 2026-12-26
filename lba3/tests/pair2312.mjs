// CHARROUND-2312: Twinsen, Zoé and Arthur are byte for byte as before the trials (hair, beard, robe, look-alikes, cloth). In node, no browser.
// Every body Twinsen can be seen in: each name src/ gives to swapBody (the played bodies and the disguises), each `char:` and
// createCharacter of the three (homes, flashbacks, cut-scenes, the statue), in the colours story.npcDefs gives them. Each is built
// twice, in a process with the trials off (?charround2312=old-hair,old-beard,old-robe,old-twins,old-seams,old-brass&beards=old) and one with them on, and everything
// drawn is hashed: positions, normals, colours, bones, weights, morphs, order of the triangles, the skeleton, the materials.
//   A1  every body is the same   A2  the head and the hair alone are the same   A3  the scan found the played bodies
//   A4  the hash does see a change: Bersimon's beard
//   node tests/pair2312.mjs
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const OFF = '?charround2312=old-hair,old-beard,old-robe,old-twins,old-seams,old-brass&beards=old';
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(d + e.name + '/') : e.name.endsWith('.js') ? [d + e.name] : []));
if (process.argv[2] === 'hash') {
  const V = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.fetch = async (u) => { const f = ROOT + String(u).split('?')[0]; if (!existsSync(f)) return { ok: false, status: 404, json: async () => null }; return { ok: true, status: 200, json: async () => JSON.parse(readFileSync(f, 'utf8')) }; };
  globalThis.location = { search: process.argv[3] || '', hostname: 'localhost', href: 'http://localhost/' + (process.argv[3] || '') };
  console.warn = () => {};
  const CH = await import('../src/game/characters.js'); await CH.preloadCharacters();
  const names = new Set(['twinsen', 'zoe', 'arthur', 'twinsenSculpt']), swaps = new Set(), looks = [];
  for (const f of walk(ROOT + 'src/')) {
    const s = readFileSync(f, 'utf8');
    for (const m of s.matchAll(/swapBody\??\.?\(\s*'(\w+)'/g)) { names.add(m[1]); swaps.add(m[1]); }
    for (const m of s.matchAll(/char: '(twinsen|zoe|arthur)\w*',[^\n]*?look: (\{[^{}]*\})/g)) looks.push([m[0].match(/char: '(\w+)'/)[1], m[2]]);
  }
  await CH.loadPolys([...names]);
  names.add('bersimon');   // (the counter-proof: a body the trials do change)
  const out = {}, one = (rig) => {
    const all = createHash('sha256'), head = createHash('sha256'); let v = 0, h = 0; rig.root.updateMatrixWorld(true);
    rig.root.traverse((o) => {
      all.update(o.type + '|' + o.name.replace(/\d+$/, '') + '|' + o.matrix.elements.map((x) => x.toFixed(6)).join());
      if (!o.isMesh) return;
      const g = o.geometry, A = [...Object.entries(g.attributes), ...Object.entries(g.morphAttributes).flatMap(([k, L]) => L.map((a, i) => [k + i, a]))].sort((a, b) => (a[0] < b[0] ? -1 : 1));
      for (const [k, a] of A) { const arr = a.array ?? a.data.array; all.update(k); all.update(Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength)); }
      if (g.index) all.update(Buffer.from(g.index.array.buffer, g.index.array.byteOffset, g.index.array.byteLength));
      for (const m of [o.material].flat()) all.update([m.type, m.color?.getHexString(), m.emissive?.getHexString(), m.roughness, m.metalness, m.side, m.transparent, m.opacity, m.vertexColors, m.flatShading, m.customProgramCacheKey?.()].join('|'));
      const P = g.attributes.position; v += P.count;
      const B = o.isSkinnedMesh ? o.skeleton.bones.map((b) => /head|hair|bun|tail|ear|jaw|eye/i.test(b.name)) : null, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, C = g.attributes.color;
      if (B) for (let i = 0; i < P.count; i++) { let k = 0; for (let q = 1; q < 4; q++) if (sw.getComponent(i, q) > sw.getComponent(i, k)) k = q; if (!B[si.getComponent(i, k)]) continue; h++; head.update([P.getX(i), P.getY(i), P.getZ(i), C?.getX(i), C?.getY(i), C?.getZ(i)].join()); }
    });
    return { all: all.digest('hex').slice(0, 16), head: head.digest('hex').slice(0, 16), v, h, standIn: rig.standIn || null };
  };
  for (const n of names) out[n] = one(CH.createCharacter(n));
  for (const [n, src] of looks) { let L = null; try { L = Function(`return (${src})`)(); } catch { continue; } out[`${n} ${src}`] = one(CH.createCharacter(n, L)); }
  console.log('PAIR ' + JSON.stringify({ out, swaps: [...swaps], looks: looks.length })); process.exit(0);
}
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const run = (q) => { const r = spawnSync(process.execPath, [ME, 'hash', q], { encoding: 'utf8', maxBuffer: 1 << 28 }), m = /PAIR (.*)/.exec(r.stdout || ''); if (!m) throw new Error((r.stderr || r.stdout || '').slice(-900)); return JSON.parse(m[1]); };
const old = run(OFF), now = run(''), K = Object.keys(now.out).filter((k) => k !== 'bersimon'), d = (f) => K.filter((k) => old.out[k]?.[f] !== now.out[k][f]);
check('A1  Twinsen, Zoé and Arthur, every body: the same bytes with the trials and without', K.length === Object.keys(old.out).length - 1 && !d('all').length, d('all').join(', ') || K.map((k) => `${k.slice(0, 60)} ${now.out[k].v} v ${now.out[k].all.slice(0, 8)}`).join('; '));
check('A2  their heads and hair alone', !d('head').length && ['twinsen', 'zoe', 'arthur'].every((k) => now.out[k].h > 100), K.filter((k) => now.out[k].h).map((k) => `${k.slice(0, 16)} ${now.out[k].h} v`).join('; '));
check('A3  the scan found the played bodies and the disguises', ['twinsen', 'zoe'].every((k) => now.swaps.includes(k)), `swapBody: ${now.swaps.join(' ')}; dressed in the story ${now.looks}; stand-ins ${K.filter((k) => now.out[k].standIn).join(' ') || 'none'}`);
check('A4  the hash sees a changed beard (Bersimon differs)', old.out.bersimon.all !== now.out.bersimon.all && old.out.bersimon.head !== now.out.bersimon.head);
console.log(`pair2312: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
