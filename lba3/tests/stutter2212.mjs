// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): the stutter recorder (src/engine/stutterlog.js).
//   1  off by default: no sign, no hook on the frame record, F8 does nothing
//   2  on from Settings' own chip: the sign, the frames counted; a frame made long on purpose is in the record with its place
//   3  F8 leaves a mark; a preset change and a full garbage collection are events
//   4  no write to the browser's storage in play but the game's own autosave
//   5  Save: the results screen with the text, and a file; the record survives a reload (the tab's session), and goes on
//   6  off again: the hook and the sign are gone, the record can still be saved
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page, context } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const cdp = await context.newCDPSession(page);
await open(page, '?nocine'); await menu(page, 'new');
await ev(() => { P.settle(); game.testFreeze = false; });
const live = (ms) => page.waitForTimeout(ms);
const S = () => ev(() => ({ on: game.stutter.on, log: !!game.perf.log, sign: document.querySelector('#stutter-sign')?.textContent || null, n: game.stutter.D?.n ?? null, late: game.stutter.D?.late.length ?? null, marks: game.stutter.D?.marks.length ?? null }));
await page.keyboard.press('F8'); await live(300);
const off = await S();
check('1 off by default: no sign, no hook, F8 does nothing', !off.on && !off.log && !off.sign && off.n === null, off);

await ev(() => { document.querySelector('.seg[data-setting="stutter"] [data-v="on"]').click(); }); await live(1500);
await ev(() => { window.__w = []; const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { __w.push([k, String(v).length]); return o.call(this, k, v); }; });
await ev(() => new Promise((r) => requestAnimationFrame(function slowOnPurpose() { const t = performance.now(); while (performance.now() - t < 400); r(); })));
await live(2500);
const on = await S(), hit = await ev(() => game.stutter.D.late.filter((x) => x.ms > 390).map((x) => [x.ms, x.at, x.loaf || '']));
check('2 on from Settings: the sign, the hook, the frames counted', on.on && on.log && /F8/.test(on.sign || '') && on.n > 5, on);
check('2 the long frame is in the record, with its place', hit.length >= 1 && /\(-?\d+, -?\d+\)/.test(hit[0][1]), hit);

// (a frame that is long because something new came to the GPU: three geometries drawn for the first time, and a wait)
const grew = await ev(async () => { const THREE = await import('three'), n0 = game.stutter.D.late.length, g = new THREE.Group(); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.01 + k, 0.01, 150, 60), new THREE.MeshBasicMaterial({ fog: false })); m.frustumCulled = false; g.add(m); } g.position.copy(game.hero.pos); g.position.y -= 50; const r0 = game.renderer.render.bind(game.renderer); game.renderer.render = (...a) => { delete game.renderer.render; game.scene.add(g); const t = performance.now(); while (performance.now() - t < 200); return r0(...a); }; await new Promise((r) => setTimeout(r, 1500)); game.scene.remove(g); return game.stutter.D.late.slice(n0).filter((x) => x.ms > 180).map((x) => [x.ms, x.grew, x.up]); });
check('2 a long frame says what grew in it: the geometries and what was sent', grew.some((x) => /\+\d+ geometries/.test(x[1] || '') && x[2] > 100), grew);
await page.keyboard.press('F8'); await live(300);
await ev(() => { game.settings.quality = 'low'; game.settings.qualityAuto = false; game.applySettings(); });
// a full collection, once the held object is old (small collections first, by allocating)
await ev(async () => { for (let k = 0; k < 60; k++) { const a = []; for (let i = 0; i < 200000; i++) a.push({ i }); await new Promise((r) => setTimeout(r, 20)); } });
await cdp.send('HeapProfiler.collectGarbage'); await live(1500);
const m = await ev(() => ({ marks: game.stutter.D.marks.map((x) => [x.at, x.n]), events: game.stutter.D.events.map((e) => e[1]), minor: game.stutter.D.gcMinor, major: game.stutter.D.gcMajor }));
check('3 F8 leaves a mark', m.marks.length === 1 && m.marks[0][1] > 0, m.marks);
check('3 the preset change and the full collection are events', m.events.some((e) => /^preset: .* → low$/.test(e)) && m.events.some((e) => /^full garbage/.test(e)) && m.minor > 0, m);

const w = await ev(() => __w);
check('4 nothing written to the browser\'s storage but the game\'s own save and settings', w.every(([k]) => !/stutter/i.test(k)), w);

await ev(() => game.pause()); await live(300);
await ev(() => { game.act('settings'); });
const dl = page.waitForEvent('download', { timeout: 20000 }).catch(() => null);
await ev(() => document.querySelector('[data-act="stuttersave"]').click());
const d = await dl, shown = await ev(() => ({ screen: game.screen, text: document.querySelector('#bench-out').value }));
check('5 Save: a file, and the results screen with the text', /^lba3-stutter-.*\.txt$/.test(d?.suggestedFilename() || '') && shown.screen === 'benchres' && /FELT \(F8\), 1/.test(shown.text) && /BY THE MINUTE/.test(shown.text), { file: d?.suggestedFilename(), screen: shown.screen, head: shown.text.slice(0, 500) });
if (process.env.OUT) (await import('node:fs')).writeFileSync(process.env.OUT, shown.text);
await open(page, '?nocine'); await live(1500);
const re = await S();
check('5 after a reload it is still on and the record goes on', re.on && re.log && re.marks === 1 && re.n >= on.n, re);

await ev(() => { document.querySelector('.seg[data-setting="stutter"] [data-v="off"]').click(); }); await live(200);
const end = await S(), kept = await ev(() => game.stutter.text().length);
check('6 off again: no hook, no sign, the record still there to save', !end.on && !end.log && !end.sign && kept > 300, { ...end, kept });
await browser.close();
process.exit(done() ? 1 : 0);
