// PERF-281: NOTCHES-275's chamfer pass (physics.js smoothNotches) timed in the page on Citadel's own solids, and the
// fills it makes fingerprinted, so a faster pass can be shown to make exactly the same fills. After the boot every fill
// is taken out, the pass is run again on the same solids (as main.js runs it at startup: every collider, no exits)
// RUNS times; each run's fills are fingerprinted (type, x, z, hw, hd, rot, top, bottom, block, slot: exact numbers) and
// taken out again; the boot's own fills are put back at the end. PROF=file: a V8 CPU profile over the runs.
// Automated runtime only (SwiftShader): milliseconds of this shared machine's CPU, relative.
//   SERVE=1 [RUNS=3] [QUERY=perf281=old] [PROF=out.cpuprofile] node tools/perf281-notches.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, RUNS = +(E.RUNS || 3);
const { browser, page } = await launch({ width: 320, height: 180 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
console.log(`NOTCHES boot: Citadel's pass ${await ev(() => game.fillsMs)} ms (${await ev(() => game.fills)} fills) · load ${fs.readFileSync('/proc/loadavg', 'utf8').split(' ')[0]} · query ${E.QUERY || '(none)'}`);
let cdp = null;
if (E.PROF) { cdp = await page.context().newCDPSession(page); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 100 }); await cdp.send('Profiler.start'); }
const r = await ev(({ RUNS }) => {
  const P = game.physics, out = {};
  const fp = (fs) => fs.map((f) => [f.type, f.x, f.z, f.hw, f.hd, f.rot, f.top, f.bottom, !!f.block, !!f.slot].join(',')).join(';');
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16) + ':' + s.length; };
  const fills0 = P.colliders.filter((c) => c.fill);
  for (const f of fills0) P.remove(f);
  // every solid there is now (Citadel's and the areas built at startup: the house, the well), as one input
  const cols = P.colliders.slice(), ms = [], hs = new Set(); let n = 0;
  for (let k = 0; k < RUNS; k++) {
    for (const c of cols) c._nt = undefined;
    const t = performance.now(); const f = P.smoothNotches(cols); ms.push(+(performance.now() - t).toFixed(1));
    hs.add(hash(fp(f))); n = f.length;
    for (const x of f) P.remove(x);
  }
  out.T = { solids: cols.length, fills: n, ms, fingerprints: [...hs] };
  for (const f of fills0) P.add(f);
  return out;
}, { RUNS });
if (cdp) { const { profile } = await cdp.send('Profiler.stop'); fs.writeFileSync(E.PROF, JSON.stringify(profile)); }
console.log('NOTCHES', JSON.stringify(r.T));
await browser.close();
