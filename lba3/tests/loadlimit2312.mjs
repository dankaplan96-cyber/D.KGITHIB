// LOADLIMIT-2312 (docs/lba-maturity/LOADLIMIT-2312.md): no loading picture waits for good for a file that is never answered.
//   0  (no browser) no bare fetch is left where a picture waits
//   1  the start, a kit of Citadel's, the geometry bake and one person's model never answered: the title within the limit,
//      the person in the stand-in; the file comes: that person is built again in the model
//   2  an island's layout never answered: the title comes all the same. A save made there: Continue says it is still loading,
//      then why not, and the menu is back; the save is byte for byte what it was, and nothing is saved meanwhile. A journey
//      there: he stays where he is. The layout comes: Continue puts him on that island, and so does the next autosave
//   6  the same, the layout coming while the picture is up: in play there by itself; Hebrew
//   7  as it was (?loadlimit=old), that one request failed: he stands on Citadel, and the autosave says so
//   9  the layout refused twice, there on the third try: Continue goes there as ever, no word said
//   8  the start, Twinsen's own model never answered: the seconds, then the box with Retry; it comes: the game starts by itself
//   3  Continue late in the story, one of Ballastra's cast never answered: in play within the limit
//   4  a journey to the desert, one of its kits never answered: there within the limit; ?loadlimit=old: still under the picture
//   5  the page's own code does not come: its words and Retry
// SERVE=1 answers this checkout. Judged: 8 s of nothing, with what the start or the build itself takes beside it.
import fs from 'node:fs';
import { launch, done, checker, optional, expectError, URL0 } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const only = process.argv.slice(2).filter((a) => /^\d$/.test(a)), on = (n) => !only.length || only.includes(String(n));
optional(/assets\/(poly|lba2|bake|lba1)|src\/main\.js/, 'held back by the test');

// ---- 0
if (on(0)) {
  const bare = [['game/lba1room.js', 1], ['game/zislands.js', 1], ['engine/sculpt.js', 1]].filter(([f, n]) => (src(f).match(/\bfetch\(/g) || []).length > n || !/LOADLIMIT/.test(src(f)));
  const main = src('main.js'), start = main.slice(main.indexOf('Promise.all([noBake'), main.indexOf('.finally(stopWatch)'));
  check('0 each file a picture waits for goes through the limit', !bare.length && /POLY_RETRY \? kitRetry\(u\)/.test(src('game/kitpack.js')) && (start.match(/inTime\(/g) || []).length === 4 && /preloadCharacters\(\), inTime\(preloadLba1Rooms\(\)\), inTime\(preloadIslands\(\)\)/.test(start), { bare });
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

if (on(1)) {
  const F = await game('', null), plain = await F.title(); await F.browser.close();   // (this computer's own start)
  const G = await game('', /(props138_citadel|\/zoe|bake)\.(json|bin|wasm|pack)/), { page } = G, t = await G.title();
  await newGame(page);
  const zoe = () => page.evaluate(() => { const z = game.npcs.find((n) => n.rig?.standIn === 'zoe'); return z ? 'stand-in' : game.npcs.some((n) => n.def.id === 'zoe') ? 'model' : 'nobody'; });
  const a = await zoe(); G.let();
  const b = await page.waitForFunction(() => !game.npcs.some((n) => n.rig?.standIn === 'zoe'), null, { timeout: 60000, polling: 100 }).then(zoe, zoe);
  await G.browser.close();
  // (without the bake the shapes are sculpted here: its own seconds are printed, not judged; the old game never gets here)
  check('1 the start goes on without a kit, the bake and a model; the model comes: the person is built again in it', a === 'stand-in' && b === 'model', { title: t, plain, zoe: [a, b], asks: G.asks });
}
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
if (on(8)) {
  expectError(/startup failed \(download\)|no answer: assets\/poly\/twinsen\.json/, 'the box says what did not come');
  const G = await game('', /poly\/twinsen\.json/), { page } = G, at = () => page.evaluate(() => Math.round(performance.now()));
  await page.waitForFunction(() => /\d+ s — /.test(document.querySelector('#loading-step')?.textContent || ''), null, { timeout: 40000, polling: 100 }); const said = [await at(), await page.textContent('#loading-step')];
  await page.waitForSelector('#boot-fail [data-act="boot-retry"]', { timeout: 60000 }); const box = [await at(), await page.textContent('#boot-fail p')]; if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-box.png' });
  G.let(); await page.waitForFunction(() => !document.querySelector('#boot-fail'), null, { timeout: 90000, polling: 50 });
  const back = await page.evaluate(() => getComputedStyle(document.querySelector('#loading-step')).display !== 'none'), t = await G.title(); await G.browser.close();
  check('8 the seconds, then the box with Retry; his model comes: the game starts by itself', said[0] < 20000 && box[0] > 24000 && box[0] < 45000 && back && t > box[0], { said, box, title: t });
}
if (on(3)) {
  const sv = JSON.parse(save('staged-c17-done')); sv.room = 'house'; delete sv.x; delete sv.z; delete sv.pos; sv.flags.exp = 1; delete sv.flags.exp_base; sv.v = Math.max(sv.v || 0, 6);   // (the cast is Ballastra's: the expanded campaign's saves alone fetch it)
  const G = await game('', /poly\/(tessa|docker1)\.json/, JSON.stringify(sv)), { page } = G; await G.title();
  await page.click('[data-act="continue"]'); const t0 = Date.now();
  const ok = await page.waitForFunction(() => game.state !== 'title' && game._draws > 0 && (document.querySelector('#loading').classList.contains('hidden') || document.querySelector('#loading').classList.contains('leave')), null, { timeout: 90000, polling: 50 }).then(() => true, () => false);
  const ms = Date.now() - t0, room = await page.evaluate(() => [game.state, game.room?.id]); await G.browser.close();
  check('3 Continue late in the story, two of the cast never answered: in play within the limit', ok && ms < 20000 && room[1] === 'house' && Object.keys(G.asks).length === 2, { ms, room, asks: G.asks });
}
if (on(4)) for (const q of ['', '&loadlimit=old']) {
  const G = await game(q, /poly\/props138_desert\.json/), { page } = G; await G.title(); await newGame(page);
  await page.evaluate(() => { game.startTransition(() => game.enterRoom('desert', null, true), ['desert']); });
  const t0 = Date.now(), there = await page.waitForFunction(() => game.room?.id === 'desert' && !game.trans, null, { timeout: q ? 25000 : 60000, polling: 50 }).then(() => true, () => false), ms = Date.now() - t0;
  await G.browser.close();
  check(`4 ${q || 'the desert, a kit never answered: there within the limit'}${q ? ': still under the picture' : ''}`, q ? !there : there && ms < 45000, { there, ms, asks: G.asks });
}
if (on(5)) {
  expectError(/main\.js|Failed to load resource|ERR_/, 'the code held back by the test');
  const { browser, page } = await launch({ width: 960, height: 540 });
  await page.route(/src\/main\.js/, (r) => r.abort());
  await page.goto(URL0 + '?splash', { waitUntil: 'commit' });
  const btn = await page.waitForSelector('#boot-retry button', { timeout: 15000 }).then(() => page.textContent('#boot-retry'), () => null);
  if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + '-retry.png' });
  const clear = await page.evaluate(() => { const n = !!document.querySelector('#g24 .g24-name'), r = (s) => document.querySelector(s).getBoundingClientRect(); return r('#boot-retry').height > 20 && r('#boot-retry').top >= r(n ? '#g24 .g24-name' : '#load-title').bottom && r('#boot-retry').bottom <= r(n ? '#g24 .g24-mea' : '#load-by').top; }).catch(() => false);   // (it lay on the title once; TITLE-2412: the name and the maker's line of the screen that shows)
  await browser.close();
  check('5 the code itself does not come: its words and Retry', btn === "The game couldn't start. Retry, or reload the page.Retry" && clear, { btn, clear });
}
process.exit(done() ? 1 : 0);
