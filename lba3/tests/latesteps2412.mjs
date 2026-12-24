// LOADLIMIT-2312 (row 462): a person's model that comes at a later try, while the start still waits for another file, gets its steps
// (hands, sleeves, caps, belts) once. characters.js lateModel gave them to it, and then the start gave them to all its models: twice.
// In node, no browser, about 20 s: two models, Arthur's and Gilbert's, are refused four times and Twinsen's own answers after 16 s.
//   S1  each is the same, to the byte, as one that came in time, and nobody is a stand-in
//   S2  ?loadlimit=old, told: what it was
//   node tests/latesteps2412.mjs
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const FEW = (process.env.WHO || 'arthur,gilbert').split(',');   // (44 of the start's 86 models came out changed; WHO=a,b: others)
if (process.argv[2] === 'run') {
  const [, , , q, late] = process.argv, V3 = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.location = { search: q === '-' ? '' : q, hostname: 'localhost', href: 'http://localhost/' };
  const tries = {};
  globalThis.fetch = async (u) => {
    const f = ROOT + String(u).replace(/^\.\//, '').split('?')[0], n = (/poly\/(.+)\.json$/.exec(f) || [])[1];
    if (late === 'late' && FEW.includes(n) && (tries[n] = (tries[n] || 0) + 1) <= 4) return { ok: false, status: 503 };
    if (late === 'late' && n === 'twinsen') await new Promise((r) => setTimeout(r, 16000));
    if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' };
    const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b };
  };
  console.warn = () => {};
  const CH = await import('../src/game/characters.js'), out = {}, t0 = performance.now();
  try { await CH.preloadCharacters(); } catch (e) { out.fell = String(e.message || e).slice(0, 120); }
  out.start = Math.round((performance.now() - t0) / 100) / 10; out.now = {};
  if (!out.fell) for (const n of FEW) {
    const r = CH.createCharacter(n), H = createHash('md5');
    r.root.traverse((o) => { if (!o.isMesh) return; const G = o.geometry; for (const k of Object.keys(G.attributes).sort()) { const a = G.attributes[k].array; H.update(k); H.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); } });
    out.now[n] = r.standIn ? 'stand-in' : H.digest('hex').slice(0, 10);
  }
  process.stdout.write('RUN ' + JSON.stringify(out) + '\n'); process.exit(0);
}
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const run = (...a) => new Promise((r) => { const p = spawn(process.execPath, [ME, 'run', ...a]); let o = '', e = ''; p.stdout.on('data', (d) => { o += d; }); p.stderr.on('data', (d) => { e += d; }); p.on('close', () => { const m = /^RUN (.*)$/m.exec(o); r(m ? JSON.parse(m[1]) : { fell: 'no answer: ' + e.slice(-300) }); }); });
const [here, now, old] = await Promise.all([run('-', 'here'), run('-', 'late'), run('?loadlimit=old', 'late')]);
const off = (x) => (x.fell ? ['the start fell: ' + x.fell] : FEW.filter((n) => x.now[n] !== here.now[n])), say = (x) => `the start ${x.start} s; ${off(x).length ? 'not the same: ' + off(x).join(', ') : 'all the same'}`;
check('S1  at a later try, the start still waiting: its steps once', !here.fell && !Object.values(here.now).includes('stand-in') && now.start > 12 && !off(now).length, say(now));
console.log(`      S2  as it was (?loadlimit=old): ${say(old)}`);
console.log(`latesteps2412: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
