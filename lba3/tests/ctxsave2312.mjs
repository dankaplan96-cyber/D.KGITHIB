// CTXSAVE-2312 (registry row 487): the graphics context lost where nothing is played yet. The menu, the start and a load's
// picture are the game's state 'loading', which the handler took for play: it wrote an empty new game over the autosave.
//   1  at the menu     2  while the game starts, before the menu     3  under Continue's picture: the page starts again and
//      comes to the menu, the autosave byte for byte what it was; Continue then loads it
//   4  in play: saved and back in play there, as before (row 71)
//   5  ?ctxsave=old at the menu: the autosave rewritten (the fault)
// The slots are never touched. SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, done, checker, expectError, URL0 } from './lib/boot.mjs';
expectError(/Error creating WebGL context|context lost|CONTEXT_LOST|GL_|WebGL/i, 'the test takes the graphics context away');
const { check } = checker({ info: 'always' });
const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/staged-c17-done.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function game(q = '') {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { if (!localStorage.getItem('put')) { localStorage.setItem('lba3_save_v1', v); localStorage.setItem('lba3_slot_2', v); localStorage.setItem('put', '1'); } } catch { /* */ } }, save);
  let navs = 0; page.on('framenavigated', (f) => { if (f === page.mainFrame()) navs++; });
  await page.goto(URL0 + '?nocine' + q, { waitUntil: 'commit', timeout: 180000 });
  const until = (f, ms = 240000) => page.waitForFunction(f, null, { timeout: ms, polling: 50 }).then(() => true, () => false);
  const menu = () => until(() => window.game && !game.preparing && game.screen === 'title' && document.querySelector('#loading').classList.contains('hidden'));
  const keys = () => page.evaluate(() => [localStorage.getItem('lba3_save_v1'), localStorage.getItem('lba3_slot_2')]);
  // the context taken away; → the page has started again
  // (first: what is pressed before it, the context then taken in the same breath, the moment a load's picture is up)
  const lose = async (first = null) => { const n = navs; const at = await page.evaluate(async (b) => { if (b) { document.querySelector(b).click(); for (let i = 0; i < 2000 && !game._loadingAreas && game.state === 'loading'; i++) await new Promise((r) => setTimeout(r, 2)); } const s = [game.state, !!game._loadingAreas]; game.renderer.renderer.getContext().getExtension('WEBGL_lose_context').loseContext(); return s; }, first); if (first) console.log('   lost at', JSON.stringify(at)); for (let i = 0; i < 400 && navs === n; i++) await page.waitForTimeout(100); return navs > n; };
  const inPlay = () => until(() => window.game && ['play', 'dialog'].includes(game.state) && !game._loadingAreas && document.querySelector('#loading').classList.contains('hidden'));
  return { browser, page, until, menu, keys, lose, inPlay };
}
const back = async (G, n, what, first = null) => {
  const again = await G.lose(first), menu = await G.menu(), at = await G.page.evaluate(() => [game.state, game.screen]), k = await G.keys();
  await G.page.click('[data-act="continue"]'); const play = await G.inPlay(), there = await G.page.evaluate(() => [game.room?.id ?? null, game.flags.chapterKey]);
  check(`${n} ${what}: the menu again, the autosave and the slot as they were; Continue loads it`, again && menu && at[1] === 'title' && k[0] === save && k[1] === save && play && there[0] === 'p68', { again, at, same: [k[0] === save, k[1] === save], bytes: k[0]?.length, there });
  await G.browser.close();
};
if (on(1)) { const G = await game(); await G.menu(); await back(G, 1, 'lost at the menu'); }
if (on(2)) { const G = await game(); await G.until(() => window.game?.renderer?.renderer && game.hero && game.preparing !== false && game.screen !== 'title'); const st = await G.page.evaluate(() => [game.state, game.screen ?? null, document.querySelector('#loading-step')?.textContent]); console.log('   lost at', JSON.stringify(st)); await back(G, 2, 'lost while the game starts'); }
if (on(3)) {
  const G = await game(); await G.menu(); await back(G, 3, 'lost under Continue\'s picture', '[data-act="continue"]');
}
if (on(4)) {
  const G = await game(); await G.menu(); await G.page.click('[data-act="continue"]'); await G.inPlay(); await G.page.waitForTimeout(1500);
  const was = await G.page.evaluate(() => { game.flags.ctx2312 = 1; return [game.room?.id ?? null, game.flags.chapterKey]; });
  const again = await G.lose(), play = await G.inPlay(), now = await G.page.evaluate(() => [game.room?.id ?? null, game.flags.chapterKey, game.flags.ctx2312 ?? null]), k = await G.keys();
  await G.browser.close();
  check('4 lost in play: saved, and back in play there', again && play && now[0] === was[0] && now[1] === was[1] && now[2] === 1 && k[1] === save, { was, again, now, slot: k[1] === save });
}
if (on(5)) {
  const G = await game('&ctxsave=old'); await G.menu(); const again = await G.lose(); await G.until(() => !!window.game); const k = await G.keys(); await G.browser.close();
  check('5 as it was: lost at the menu, the autosave is an empty new game', again && k[0] !== save && Object.keys(JSON.parse(k[0]).flags || {}).length < 5 && k[1] === save, { bytes: [save.length, k[0]?.length], slot: k[1] === save });
}
process.exit(done() ? 1 : 0);
