// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): the item viewer made ready while the game loads (src/engine/stagewarm.js).
//   1  a few seconds after the title its renderer exists and its programs are linked
//   2  the warmed looks cover every program any look needs (every look drawn: no new program)
//   3  the first inventory of the session asks for no new program, and shows its pictures
//   4  nothing of it runs in play: none on a change of region; a driver slower than the player (its answer held back here)
//      leaves the draws out, in a loaded save and in a new game's opening film, and the inventory still shows its pictures
//   5  ?stutter2212=old-stage: no viewer until the inventory opens (as before), then the same pictures
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function session(q) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await open(page, '?nocine' + q, { freeze: false });
  const r = {};
  await page.waitForFunction((old) => old || game.loadTimes.itemStage, !!q, { timeout: 60000 }).catch(() => {});
  r.title = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'); return { live: stage.live, warm: game.loadTimes.itemStage || null, programs: stage.r?.info.programs.length ?? 0 }; });
  await menu(page, 'continue');
  r.region = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'), n = () => (stage.r ? stage.r.info.render.frame : 0), a = n(); game.exitRoom({ x: -42, z: 2, a: 0 }, false, true); P.settle(); return { from: a, to: n(), room: game.room?.id || 'Citadel' }; });
  r.inv = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'); P.settle(); P.tap('KeyI', 0.3); const I = [...document.querySelectorAll('.inv-item img')]; return { state: game.state, programs: stage.r.info.programs.length, pics: I.length, drawn: I.filter((i) => i.src.length > 600).length, sum: I.map((i) => i.src).join('|').length }; });
  r.all = await page.evaluate(async () => {
    const { stage, lookIds } = await import('./src/game/itemlook.js'), names = lookIds(), n0 = stage.r.info.programs.length, c = document.createElement('canvas'); c.width = c.height = 16;
    const more = []; for (const k of names) { const a = stage.r.info.programs.length; stage.draw(k, 0, c); if (stage.r.info.programs.length > a) more.push(k); }
    return { looks: names.length, n0, n1: stage.r.info.programs.length, more };
  });
  await browser.close();
  return r;
}
// the driver's "ready" (KHR_parallel_shader_compile) for the viewer's own renderer held back until the player has begun
async function slow(how) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { if (v) localStorage.setItem('lba3_save_v1', v); } catch { /* */ }
    // (a machine without the extension, SwiftShader: three then takes every program as ready at once and nothing could be held back; given here)
    const X = WebGL2RenderingContext.prototype, gx = X.getExtension; X.getExtension = function (n) { const e = gx.call(this, n); if (e || n !== 'KHR_parallel_shader_compile') return e; this.__noKHR = true; return { COMPLETION_STATUS_KHR: 0x91b1 }; };
    const P = WebGL2RenderingContext.prototype, f = P.getProgramParameter; P.getProgramParameter = function (p, n) { return n === 0x91b1 && !window.__let && !this.canvas.isConnected ? false : n === 0x91b1 && this.__noKHR ? true : f.call(this, p, n); }; }, how === 'continue' ? save : null);
  await open(page, how === 'continue' ? '?nocine' : '?setup248=old', { freeze: false });
  const title = await page.evaluate(() => game.loadTimes.itemStage || null);
  await page.evaluate((how) => { if (how === 'continue') { [...document.querySelectorAll('button')].find((b) => /continue/i.test(b.dataset.act || b.textContent))?.click(); } else game.newGame ? game.newGame() : [...document.querySelectorAll('button')].find((b) => /new game/i.test(b.textContent))?.click(); }, how);
  await page.waitForFunction(() => game.state !== 'title' && game.state !== 'loading' && !game.preparing, null, { timeout: 90000 });
  const at = await page.evaluate(() => { window.__let = true; return game.state; });   // (the state it was released in)
  await page.waitForFunction(() => game.loadTimes.itemStage, null, { timeout: 30000 }).catch(() => {});
  const r = await page.evaluate(async () => { const { stage } = await import('./src/game/itemlook.js'); return { state: game.state, warm: game.loadTimes.itemStage, drawn: stage.r?.info.render.frame }; });
  await browser.close();
  return { title, at, ...r };
}
const now = await session(''), old = await session('&stutter2212=old-stage'), slowSave = await slow('continue'), slowNew = await slow('new');
check('1 the viewer is made and its programs linked while the game loads', now.title.live && now.title.programs >= 10 && !!now.title.warm, now.title);
check('2 the warmed looks cover every program any look needs', now.all.looks > 100 && now.all.more.length === 0, now.all);
check('3 the first inventory asks for no new program and shows its pictures', now.inv.state === 'inventory' && now.inv.programs === now.title.programs && now.inv.pics > 0 && now.inv.drawn === now.inv.pics, now.inv);
check('4a a change of region draws nothing in it', now.region.from === now.region.to && now.region.room === 'Citadel', now.region);
for (const [k, s] of [['a loaded save', slowSave], ['a new game', slowNew]]) check(`4b ${k}, a slow driver: no draw once the player has begun`, !s.title && s.warm?.left === 11 && s.warm.draws.length === 0 && s.drawn === 0, s);
check('5 ?stutter2212=old-stage: no viewer before the inventory, the same number of pictures', !old.title.live && old.inv.programs > 0 && old.inv.pics === now.inv.pics && old.inv.drawn === old.inv.pics, { title: old.title, inv: old.inv });
process.exit(done() ? 1 : 0);
