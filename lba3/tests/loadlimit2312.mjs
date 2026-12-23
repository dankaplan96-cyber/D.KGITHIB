// LOADLIMIT-2312 (docs/lba-maturity/LOADLIMIT-2312.md): an area whose layout file does not come is still part of the game,
// and a save made there is not moved to Citadel.
//   0  (no browser) the layouts are asked for through loadlimit2312.js
//   2  an island's layout never answered: the title comes all the same. A save made there: Continue says it is still loading,
//      then why not, and the menu is back; the save is byte for byte what it was, and nothing is saved meanwhile. A journey
//      there: he stays where he is. The layout comes: Continue puts him on that island, and so does the next autosave
//   6  the same, the layout coming while the picture is up: in play there by itself; Hebrew
//   7  as it was (?loadlimit=old), that one request failed: he stands on Citadel, and the autosave says so
//   9  the layout refused twice, there on the third try: Continue goes there as ever, no word said
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, done, checker, optional, URL0 } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
optional(/assets\/lba2/, 'held back by the test');

// ---- 0
if (on(0)) {
  const bare = ['game/lba1room.js', 'game/zislands.js'].filter((f) => (src(f).match(/\bfetch\(/g) || []).length > 1 || !/if \(LOADLIMIT\) \{ await layout\(/.test(src(f)));
  check('0 the layouts are asked for through the limit', !bare.length, { bare });
}

const REC = (v) => { try { if (v && !localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); } catch { /* */ } };
// a page where the files `held` get no answer until let(): only this page's, every try of them
async function game(q, held, sv = null, set = null, broken = null) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  if (sv) await context.addInitScript(REC, sv);
  if (set) await context.addInitScript((v) => { try { localStorage.setItem('sunshard_settings_v1', v); } catch { /* */ } }, set);
  if (broken) await page.route(broken, (r) => r.abort());   // (a request that fails)
  const wait = [], asks = {}; let open = !held;
  if (held) await page.route(held, (r) => { const n = r.request().url().split('/').pop().split('?')[0]; asks[n] = (asks[n] || 0) + 1; if (open) r.fallback().catch(() => {}); else wait.push(r); });
  await page.goto(URL0 + '?nocine' + q, { waitUntil: 'commit', timeout: 180000 });
  const title = (ms = 240000) => page.waitForFunction(() => window.game && !game.preparing && game.screen === 'title' && document.querySelector('#loading').classList.contains('hidden') && Math.round(performance.now()), null, { timeout: ms, polling: 100 }).then((h) => h.jsonValue());
  return { browser, page, asks, title, let: () => { open = true; for (const r of wait.splice(0)) r.fallback().catch(() => {}); }, hold: () => { open = false; } };
}
const newGame = async (page) => { await page.click('[data-act="new"]'); await page.waitForFunction(() => !['title', 'loading'].includes(game.state), null, { timeout: 60000, polling: 100 }); };

// (a save that stands on the Platform, made from a finished chapter's: its own spot is no spot there, so the island's landing)
const there = () => { const sv = JSON.parse(save('staged-c17-done')); sv.room = 'isle_platform'; sv.respawn = true; return JSON.stringify(sv); };
const stored = (page) => page.evaluate(() => localStorage.getItem('lba3_save_v1'));
const step = (page, re, ms) => page.waitForFunction((q) => { const L = document.querySelector('#loading'), s = document.querySelector('#loading-step')?.textContent || ''; return !L.classList.contains('hidden') && new RegExp(q).test(s) && s; }, re.source, { timeout: ms, polling: 50 }).then((h) => h.jsonValue(), () => null);
const menu = (page, ms) => page.waitForFunction(() => game.screen === 'title' && !game._loadingAreas && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: ms, polling: 50 }).then(() => true, () => false);
const inPlay = (page, ms) => page.waitForFunction(() => !['title', 'loading'].includes(game.state) && !game._loadingAreas && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: ms, polling: 50 }).then(() => page.evaluate(() => [game.state, game.room?.id ?? null]), () => null);
if (on(2)) {
  const sv = there(), G = await game('', /islands\/platform\.json/, sv), { page } = G, t = await G.title();
  const known = await page.evaluate(() => [game.regions.has('isle_platform'), game.regions.lacks('isle_platform'), game.regions.log.filter((l) => l.group === 'isle_platform').length]);
  await page.click('[data-act="continue"]'); const t0 = Date.now(), s = () => +((Date.now() - t0) / 1000).toFixed(1);
  const slow = [await step(page, /^Still loading… \d+ s$/, 20000), s()]; if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-slow.png' });
  const why = [await step(page, /couldn't be loaded/, 40000), s()]; if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-why.png' });
  const back = [await menu(page, 12000), s()], state = await page.evaluate(() => [game.state, game.screen, !!document.querySelector('[data-act="continue"]')?.offsetParent]); await page.waitForTimeout(3000);
  const same = (await stored(page)) === sv;
  check('2 the layout never comes: the title, "Still loading…", why, the menu again', known[0] && known[1] && !known[2] && slow[0] && slow[1] < 14 && /^(The P|Isle_p)latform couldn't be loaded\. Your save hasn't changed; try again in a moment\.$/.test(why[0]) && why[1] < 40 && back[0] && state[1] === 'title' && state[2], { title: t, known, slow, why, back, state });
  check('2 the save is what it was, and nothing was saved meanwhile', same, { same });
  G.let(); await page.waitForFunction(() => !game.regions.lacks('isle_platform'), null, { timeout: 60000, polling: 100 }).catch(() => {});
  await page.click('[data-act="continue"]'); const now = await inPlay(page, 60000), kept = await page.evaluate(() => { const r = game.save(false); return [r, JSON.parse(localStorage.getItem('lba3_save_v1')).room]; });
  check('2 the layout comes later: Continue again puts him there, and the autosave says so', now?.[1] === 'isle_platform' && kept[0] === 'ok' && kept[1] === 'isle_platform', { now, kept, asks: G.asks });
  await G.browser.close();
  // a journey there
  const J = await game('', /islands\/platform\.json/), P = J.page; await J.title(); await newGame(P);
  await P.evaluate(() => { game.startTransition(() => game.enterRoom('isle_platform', null, true), ['isle_platform']); }); const t1 = Date.now();
  const stays = await step(P, /^The Platform could not be loaded\. You stay here\.$/, 60000), ms = Date.now() - t1, on2 = await P.waitForFunction(() => !game.trans, null, { timeout: 15000, polling: 50 }).then(() => P.evaluate(() => [game.room?.id ?? null, +document.querySelector('#fade').style.opacity || 0, document.querySelector('#loading').classList.contains('hidden')]), () => null);
  await J.browser.close();
  check('2 a journey there: he stays where he is, the picture gone', stays && ms < 40000 && on2 && on2[0] !== 'isle_platform' && on2[1] === 0 && on2[2], { stays, ms, on2 });
}
if (on(6)) {
  const set = JSON.stringify({ lang: 'he', langV: 1, quality: 'medium', qPicked: true, qualityAuto: false, qv: 5, v: 2 });
  const G = await game('', /islands\/platform\.json/, there(), set), { page } = G; await G.title();
  await page.click('[data-act="continue"]'); const said = await step(page, /^עדיין טוען… \d+ שניות$/, 20000); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-he.png' });
  G.let(); const now = await inPlay(page, 60000); await G.browser.close();
  check('6 the layout comes while the picture is up: in play there by itself; the line in Hebrew', said && now?.[1] === 'isle_platform', { said, now, asks: G.asks });
}
if (on(7)) {
  const sv = there(), G = await game('&loadlimit=old', null, sv, null, /islands\/platform\.json/), { page } = G; await G.title();
  await page.click('[data-act="continue"]'); const now = await inPlay(page, 60000), room = await page.evaluate(() => { game.save(false); return JSON.parse(localStorage.getItem('lba3_save_v1')).room ?? null; });
  await G.browser.close();
  check('7 as it was: one failed request, and the save is moved to Citadel', now && now[1] === null && room === null, { now, room });
}
if (on(9)) {
  let n = 0;
  const G = await game('', null, there()), { page } = G; await page.route(/islands\/platform\.json/, (r) => (++n < 3 ? r.abort() : r.fallback())); await page.reload({ waitUntil: 'commit' }); const t = await G.title();
  await page.click('[data-act="continue"]'); const now = await inPlay(page, 60000), kept = await page.evaluate(() => { const r = game.save(false); return [r, JSON.parse(localStorage.getItem('lba3_save_v1')).room]; });
  await G.browser.close();
  check('9 the layout comes on the third try: play goes on there, the save too', n === 3 && now?.[1] === 'isle_platform' && kept[0] === 'ok' && kept[1] === 'isle_platform', { asked: n, title: t, now, kept });
}
process.exit(done() ? 1 : 0);
