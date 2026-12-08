// PERF-RESEARCH-613: the laptop's benchmark run (`?perf613run`, game.bench.run613; src/engine/bench.js, perf613run.js).
// A short form of it here (two routes and two A/B lines, the run's own code path): it finishes, its one table has a row
// for each route with frame rate, percentiles, late frames, draw calls and triangles, the A/B lines are there, and the
// switches it flipped are back as they were. Automated runtime only (SwiftShader): the numbers themselves are not judged.
//   SERVE=1 node tests/perf613-run.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, context, page } = await launch({ width: 320, height: 180 });
await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch {} });
const errors = []; page.on('pageerror', (e) => errors.push(String(e))); if (process.env.LOG) page.on('console', (m) => console.log('  [page]', m.text().slice(0, 200)));
await open(page, '?nocine');
const r = await page.evaluate(async () => {
  const G = game; G.testFreeze = false;
  const q0 = G.settings.quality, s0 = G.shadowCache.spread613, m0 = G.env.sun.shadow.mapSize.x;
  const text = await G.bench.run613({ routes: ['street', 'interior'], extra: [{ q: 'balanced', r: 'street', v: 'shadow slices as before (?perf613shadow=old)' }, { q: 'balanced', r: 'street', v: 'no shadows' }, { q: 'balanced', r: 'street', v: "shadow map as Medium's (1024 over 36 m)" }, { q: 'balanced', r: 'street', v: "trees and grass as Medium's" }, { q: 'medium', r: 'street', v: 'as is' }] });
  return { text: String(text || ''), q0, q1: G.settings.quality, s0, s1: G.shadowCache.spread613, running: G.bench.running, m0, m1: G.env.sun.shadow.mapSize.x };
});
const head = r.text.split('\n').slice(0, 40).join('\n');
console.log(head);
check('the run finishes with a report', r.text.length > 400, r.text.length + ' characters');
check('a row for each route in the first table', /street/.test(head) && /interior/.test(head));
check('the table has the percentiles and the late frames', /late/.test(head) && /p95/.test(head) && /p99/.test(head));
check('the A/B lines are in the report', /shadow slices as before/.test(r.text) && /no shadows/.test(r.text) && /shadow map as Medium's/.test(r.text) && /trees and grass as Medium's/.test(r.text) && /street · at medium/.test(r.text));
check('the shadow map is the preset\'s again', r.m1 === r.m0, `${r.m0} → ${r.m1}`);
check('the preset and the switch are back as they were', r.q1 === r.q0 && r.s1 === r.s0 && !r.running, `${r.q0} → ${r.q1}, ${r.s0} → ${r.s1}`);
check('no page error', !errors.length, errors.slice(0, 2).join(' | '));
await browser.close();
process.exit(done() ? 1 : 0);
