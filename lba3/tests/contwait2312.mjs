// CONTWAIT-2312 (registry row 472; characters.js spare2312, ?contwait=old): the people a load waits for are taken in at once under
// its picture, and one fetched in play waits for a frame's spare time 1.5 s at most. In node, no browser: the page's spare time is made up.
//   W1  under the picture no model asks for spare time; the old switch: every one does
//   W2  in play each still waits for a frame with more than 4 ms to spare
//   W3  in play, frames that never have more than 3 ms: in after 1.5 s; the old switch: not within 4 s
//   W4  the models are the same with it and without
//   node tests/contwait2312.mjs
import { existsSync, readFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
const ME = fileURLToPath(import.meta.url), ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
if (process.argv[2] === 'run') {   // (a process for each case: the switch is read once, when the module loads)
  const [, , , q, loading, spare] = process.argv, V3 = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V3 + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V3 + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.location = { search: q === '-' ? '' : q, hostname: 'localhost', href: 'http://localhost/' };
  globalThis.fetch = async (u) => { const f = ROOT + String(u).replace(/^\.\//, '').split('?')[0]; if (!existsSync(f)) return { ok: false, status: 404, json: async () => null, text: async () => '' }; const b = readFileSync(f, 'utf8'); return { ok: true, status: 200, json: async () => JSON.parse(b), text: async () => b }; };
  console.warn = () => {};
  const CH = await import('../src/game/characters.js'); await CH.preloadCharacters();
  globalThis.game = { _loadingAreas: loading === '1' };
  // a page whose every frame has `spare` ms left, and the browser's own rule: past its timeout a callback runs whatever is left
  let asked = 0;
  globalThis.requestIdleCallback = (f, o = {}) => { asked++; const t = performance.now(); setTimeout(() => { const late = performance.now() - t >= (o.timeout ?? Infinity); f({ didTimeout: late, timeRemaining: () => (late ? 0 : +spare) }); }, 16); return asked; };
  const names = ['p68Hessa', 'p68Lio', 'groboW1', 'spheroW1'], t0 = performance.now(), end = await Promise.race([CH.loadPolys(names).then(() => 'in'), new Promise((r) => setTimeout(() => r('not in'), 4000))]), ms = Math.round(performance.now() - t0);
  const h = createHash('sha1'); if (end === 'in') for (const n of names) CH.createCharacter(n).root.traverse((o) => { if (o.isMesh) for (const k of ['position', 'normal', 'color']) { const a = o.geometry.attributes[k]?.array; if (a) h.update(Buffer.from(a.buffer, a.byteOffset, a.byteLength)); } });
  process.stdout.write('RUN ' + JSON.stringify({ end, ms, asked, sha: h.digest('hex').slice(0, 10) }) + '\n'); process.exit(0);
}
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const run = (...a) => new Promise((r) => { const p = spawn(process.execPath, [ME, 'run', ...a.map(String)]); let o = ''; p.stdout.on('data', (d) => { o += d; }); p.on('close', () => { const m = /^RUN (.*)$/m.exec(o); r(m ? JSON.parse(m[1]) : { end: 'failed' }); }); });
const OLD = '?contwait=old', say = (x) => `${x.end}, ${x.ms} ms, ${x.asked} times asked`;
const pic = await run('-', 1, 3), picOld = await run(OLD, 1, 3), play = await run('-', 0, 10), poor = await run('-', 0, 3), poorOld = await run(OLD, 0, 3);
check('W1  under the picture nobody waits for spare time', pic.end === 'in' && pic.asked === 0 && picOld.asked > 3 && picOld.end === 'not in', `now ${say(pic)}; old ${say(picOld)}`);
check('W2  in play each waits for a frame with time', play.end === 'in' && play.asked >= 4, say(play));
check('W3  in play 1.5 s at most', poor.end === 'in' && poor.asked > 4 && poor.ms > 1200 && poor.ms < 2600 && poorOld.end === 'not in', `now ${say(poor)}; old ${say(poorOld)}`);
check('W4  the same models', !!pic.sha && pic.sha === play.sha && pic.sha === poor.sha, pic.sha);
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
