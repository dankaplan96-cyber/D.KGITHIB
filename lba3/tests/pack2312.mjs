// CHARROUND-2312 (?charround2312=old-pack): a model kept packed gives the same body, to the byte. Node only, about half a minute.
//   K1  every look of assets/poly, in its own clothes and in one dress of the numbered ones: positions, normals, colours, bones,
//       weights, materials' kinds, the brows' moves, the arms', eyes' and mouths' meshes, every part's place and the skeleton, packed
//       against as before; the ones fetched later are fetched after the others' bodies are built, as in the game
//   K2  every way a model comes in packs it: the start, a later fetch, one that came late
//   K3  the first body of a model and the next ones, packed and not: the longest (told, not judged: the browser's is the one that counts)
// Run: node tests/pack2312.mjs
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import * as mod from 'node:module';
import { fileURLToPath } from 'node:url';
const ROOT = new URL('../', import.meta.url);
if (process.argv[2] === 'bodies') {
  globalThis.location = { search: process.argv[3] || '', hostname: 'localhost', href: 'http://localhost/' };
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: new URL('vendor/three/build/three.module.min.js', ROOT).href, shortCircuit: true } : next(s, c)) });
  globalThis.fetch = async (u) => { const p = new URL(String(u), ROOT); return existsSync(p) ? { ok: true, status: 200, json: async () => JSON.parse(readFileSync(p, 'utf8')) } : { ok: false, status: 404 }; };
  let s = 7; Math.random = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const CH = await import('../src/game/characters.js'); await CH.preloadCharacters();
  const out = {}, took = [], hash = (r) => {
    const H = createHash('md5'), bytes = (a) => new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
    r.root.traverse((o) => {
      H.update([o.type, o.name, ...o.position.toArray(), ...o.quaternion.toArray(), ...o.scale.toArray()].join());
      if (!o.isMesh) return;
      for (const [k, l] of Object.entries(o.geometry.morphAttributes)) for (const a of l) { H.update(k); H.update(bytes(a.array)); }
      for (const k of Object.keys(o.geometry.attributes).sort()) { const a = o.geometry.attributes[k]; H.update(k + a.array.constructor.name + a.itemSize); H.update(bytes(a.array)); }
      if (o.geometry.index) H.update(bytes(o.geometry.index.array));
    });
    return H.digest('hex');
  };
  const make = (n, v) => { const t = performance.now(), r = CH.createCharacter(n, v); took.push([+(performance.now() - t).toFixed(1), n + (v ? ' in dress 1' : '')]); return r; };
  const start = JSON.parse(readFileSync(new URL('assets/poly/index.json', ROOT), 'utf8')), all = readdirSync(new URL('assets/poly/', ROOT)).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5));
  let later = false;
  for (const n of [...start, ...all.filter((x) => !start.includes(x))]) {
    if (!later && !start.includes(n)) { later = true; await CH.loadPolys(); }
    const v = CH.dressVariant(n, 1), r = make(n); if (r.standIn) { took.pop(); continue; }
    out[n] = hash(r); if (v && Object.keys(v).length) out[n + ' in dress 1'] = hash(make(n, v));
  }
  console.log('BODIES ' + JSON.stringify({ out, took: took.sort((a, b) => b[0] - a[0]).slice(0, 3) })); process.exit(0);
}
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const run = (q) => { const p = spawnSync(process.execPath, [fileURLToPath(import.meta.url), 'bodies', q], { encoding: 'utf8', maxBuffer: 1 << 28 }), l = p.stdout.split('\n').find((x) => x.startsWith('BODIES ')); if (!l) throw new Error(p.stderr.slice(-800)); return JSON.parse(l.slice(7)); };
const A = run('?charround2312=old-pack'), B = run(''), was = A.out, now = B.out, k = Object.keys(was), off = k.filter((n) => was[n] !== now[n]);
check('K1  the same bodies to the byte', k.length > 250 && Object.keys(now).length === k.length && !off.length, `${k.length} bodies${off.length ? '; not: ' + off.slice(0, 8).join(', ') : ''}`);
const src = readFileSync(new URL('src/game/characters.js', ROOT), 'utf8');
check('K2  every way a model comes in packs it', (src.match(/pack2312\(/g) || []).length === 5 && /HATS\[n\]\) return P/.test(src), 'the start, a later fetch, a late one, one whose hat came late');
console.log('      K3  the longest single bodies, ms: as before', JSON.stringify(A.took), 'packed', JSON.stringify(B.took));
console.log(`pack2312: ${bad ? bad + ' FAIL' : 'PASS'}`);
process.exit(bad ? 1 : 0);
