// CONTPEOPLE-2312 (docs/lba-maturity/CONTPEOPLE-2312.md): Continue on Principal Island builds its people under the loading picture.
//   0  (no browser) the list is what the island's stories ask for, and no other place fetches people of its own once he is there
//   1  every resident is there as the picture leaves, and each model was asked for once, at Continue or by the game's start (a look-alike's shape, twins2312.js); ?contpeople=old: they come later, in view
//   2  keys and clicks under the picture do nothing in play, a key held over does nothing until pressed again; old: they act
//   3  a model that never answers (sound off) keeps him about 8 s, one that fails not longer; their people come later
//   4  the tab in the background: the load goes on, and the picture leaves once he is back, with everyone there
//   5  Continue on Citadel, a load from the pause menu into a room, out to the title, a new game: nothing fetched, nothing held
// SERVE=1 answers this checkout. The times are printed; only the 8 s are judged.
import fs from 'node:fs';
import { launch, open, done, checker, optional, expectError } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = (f) => fs.readFileSync(new URL('../src/game/' + f, import.meta.url), 'utf8');
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const names = (s) => [...s.matchAll(/'(\w+)'/g)].map((m) => m[1]), sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- 0: the list
const mod = src('contpeople2312.js'), LIST = names(mod.slice(mod.indexOf('/^p68/'), mod.indexOf(']]];')));
const pick = (f, re) => { const m = src(f).match(re); return m ? names(m[0]) : ['?' + f]; };
const asked = new Set([...pick('story/p68.js', /loadPolys\(\[[^;]*?\)\.catch/), ...pick('story/ch17entry.js', /loadPolys\(P68 \? \[[^\]]*\]/), ...pick('principal68s3.js', /const POLYS = \[[^;]*;/), ...pick('principal68s7.js', /const polys = \[[^;]*;/)]);
const files = (d) => fs.readdirSync(new URL('../src/game/' + d, import.meta.url), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(d + e.name + '/') : /\.js$/.test(e.name) ? [d + e.name] : []));
const callers = files('').filter((f) => /import \{[^}]*\bloadPolys\b/.test(src(f))).sort();
check('0 the list is what the island asks for, and nobody else fetches people', LIST.length === asked.size && LIST.every((n) => asked.has(n)) && callers.join() === 'contpeople2312.js,principal68s3.js,story/ballastra.js,story/ch17entry.js,story/p68.js',
  { list: LIST.length, asked: asked.size, missing: [...asked].filter((n) => !LIST.includes(n)), over: LIST.filter((n) => !asked.has(n)), callers });

// ---- the page: when the loading picture came and went, and who was there then
const REC = ([v, set]) => {
  try { if (v && !localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); if (set) localStorage.setItem('sunshard_settings_v1', set); } catch { /* */ }
  window.__rec = [];
  // (the tab in the background, made up: no frames, document.hidden)
  const raf = window.requestAnimationFrame.bind(window), held = []; window.__away = false;
  window.requestAnimationFrame = (f) => raf((t) => (window.__away ? held.push(f) : f(t)));
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => window.__away });
  window.__tab = (away) => { window.__away = away; document.dispatchEvent(new Event('visibilitychange')); if (!away) for (const f of held.splice(0)) window.requestAnimationFrame(f); };
  window.__now = () => { const g = window.game; return { t: Math.round(performance.now()), state: g?.state, room: g?.room?.id || 'citadel', people: g?.npcs?.length, draws: g?._draws, x: g?.hero?.pos.x, z: g?.hero?.pos.z }; };
  addEventListener('DOMContentLoaded', () => {
    const L = document.querySelector('#loading'); let up = false;
    new MutationObserver(() => {
      const c = L.classList, gone = c.contains('leave') || c.contains('hidden');
      if (!up && c.contains('whole') && !gone) { up = true; window.__rec.push({ what: 'up', ...window.__now() }); if (window.__awayAtUp) { window.__awayAtUp = false; window.__tab(true); } } else if (up && gone) { up = false; window.__rec.push({ what: 'gone', ...window.__now() }); }
    }).observe(L, { attributes: true, attributeFilter: ['class'] });
  });
};
async function game(q, sv, { set = null, routes = null } = {}) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript(REC, [sv, set]);
  const asks = {}, start = {}; page.on('request', (r) => { const m = r.url().match(/assets\/poly\/(\w+)\.json/); if (m) asks[m[1]] = (asks[m[1]] || 0) + 1; });
  if (routes) await routes(page);
  await open(page, '?nocine' + q, { freeze: false });
  await page.evaluate(() => { const a = game.applySave; game.applySave = function (...x) { window.__rec.push({ what: 'applied', ...window.__now() }); return a.apply(this, x); }; });
  const seen = (what, ms = 60000) => page.waitForFunction((w) => window.__rec.find((r) => r.what === w), what, { timeout: ms, polling: 50 }).then((h) => h.jsonValue());
  return { browser, page, asks, start, seen, now: () => page.evaluate(() => window.__now()), press: async () => { for (const k in asks) { start[k] = asks[k]; delete asks[k]; } await page.click('[data-act="continue"]'); return seen('up'); } };
}
const slow = (name, ms) => (page) => page.route(`**/poly/${name}.json`, async (r) => { await sleep(ms); r.fallback().catch(() => {}); });
const far = (a, b) => +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2);
const mid = save('staged-c17-mid');

// ---- 1, 2: the island, and the keys
async function island(q, held) {
  const G = await game(q, mid, { routes: slow(held, 3000) }), { page } = G, k = page.keyboard;
  await G.press();
  await k.down('ArrowUp'); for (const c of ['Escape', 'KeyI', 'Space', 'KeyF', 'Enter']) await k.press(c, { delay: 40 });
  await page.mouse.click(480, 300);
  const gone = await G.seen('gone'); await sleep(900);
  const a = await G.now(); await k.up('ArrowUp'); await sleep(150);
  const b = await G.now(); let moved = 0;
  for (const c of ['ArrowUp', 'ArrowDown']) { await k.down(c); await sleep(600); await k.up(c); moved = Math.max(moved, far(await G.now(), b)); }
  await sleep(4000); const end = await G.now();
  await G.browser.close();
  return { gone, held: { state: a.state, moved: far(a, gone) }, after: { state: end.state, moved }, people: [gone.people, end.people], early: LIST.filter((n) => G.start[n]), notOnce: Object.fromEntries(LIST.map((n) => [n, (G.start[n] ? 1 : 0) + (G.asks[n] || 0)]).filter((r) => r[1] !== 1)) };   // (what the start brought needs no asking; none at all, or again: not once)
}
const N = await island('', 'p68Pember'), O = await island('&contpeople=old', 'tessa');
check('1 everyone is there as the picture leaves, each model asked for once', N.gone.room === 'p68' && N.people[0] === N.people[1] && N.gone.draws >= 3 && !Object.keys(N.notOnce).length, { people: N.people, draws: N.gone.draws, byStart: N.early, notOnce: N.notOnce });
check('1 ?contpeople=old: they come after it', O.people[1] - O.people[0] >= 40 && O.people[1] === N.people[1], { people: O.people });
check('2 what was pressed under the picture does nothing, the same key pressed again moves him', N.held.state === 'play' && N.held.moved < 0.05 && N.after.moved > 0.3, { held: N.held, after: N.after });
check('2 ?contpeople=old: the held key moves him', O.held.state !== 'play' || O.held.moved > 0.3, { held: O.held });

// ---- 3: a model that never answers; one that fails
{
  let go; const let_ = new Promise((r) => { go = r; });
  const G = await game('', mid, { set: '{"sfx":0,"music":0,"voice":0}', routes: (page) => page.route('**/poly/p68Pember.json', async (r) => { await let_; r.fallback().catch(() => {}); }) });
  const up = await G.press(), ap = await G.seen('applied'), gone = await G.seen('gone'); await sleep(1000); const in_ = await G.now();
  go(); await sleep(5000); const end = await G.now(); await G.browser.close();
  check('3 a model that never answers, sound off: in after about 8 s, its people once it comes', ap.t - up.t > 7900 && ap.t - up.t < 11000 && gone.t - ap.t < 8000 && !['title', 'loading'].includes(in_.state) && end.people === N.people[1], { waited: ap.t - up.t, thenGone: gone.t - ap.t, people: [gone.people, end.people] });
}
{
  optional(/p68Pember/, 'refused on purpose'); expectError(/p68Pember|ERR_FAILED/, 'refused on purpose');
  const G = await game('', mid, { routes: (page) => page.route('**/poly/p68Pember.json', (r) => r.abort()) });
  const up = await G.press(), gone = await G.seen('gone'); await sleep(6000); const end = await G.now(); await G.browser.close();
  check('3 a model that fails: in no later, everyone there', gone.t - up.t < 14000 && end.people === N.people[1], { gone: gone.t - up.t, people: [gone.people, end.people] });
}

// ---- 4: the tab in the background
{
  const G = await game('', mid), { page } = G;
  await page.evaluate(() => { window.__awayAtUp = true; }); await G.press();   // (away as the picture comes up: asked for from here it came after the load was in, one frame before the picture left)
  await G.seen('applied'); await sleep(8000);
  const away = await page.evaluate(() => ({ ...__now(), gone: __rec.some((r) => r.what === 'gone') }));
  await page.evaluate(() => { __rec.push({ what: 'back', ...__now() }); __tab(false); });
  const gone = await G.seen('gone'), back = await G.seen('back'); await sleep(5000); const end = await G.now(); await G.browser.close();
  check('4 loaded in the background, the picture leaves once he is back, with everyone there', away.room === 'p68' && !away.gone && gone.draws >= 3 && gone.t - back.t < 6000 && gone.people === end.people && end.people === N.people[1], { away: [away.state, away.gone], goneAfter: gone.t - back.t, people: [gone.people, end.people] });
}

// ---- 5: Citadel, a load from the pause menu, the title, a new game
{
  const G = await game('', save('base-03')), { page } = G, k = page.keyboard, out = {};
  await G.press(); const g1 = await G.seen('gone'); await sleep(600);
  out.cont = [g1.room, (await G.now()).state, await page.evaluate(() => !!game.picKeys)]; out.asked = LIST.filter((n) => G.asks[n]);
  await page.evaluate((v) => localStorage.setItem('lba3_slot_2', v), save('base-01'));
  const pause = async () => { for (let i = 0; i < 20 && (await G.now()).state !== 'pause'; i++) { await k.press('Escape', { delay: 60 }); await sleep(300); } };
  await pause(); await page.click('#pause [data-act="loadgame"]'); await page.click('#loadgame .slot[data-slot="2"]');
  await Promise.all([page.waitForNavigation({ timeout: 60000 }), page.click('#slotconfirm [data-act="slotyes"]')]);
  const g2 = await G.seen('gone', 180000); await sleep(600); out.slot = [g2.room, (await G.now()).state, await page.evaluate(() => !!game.picKeys)];
  await pause(); await Promise.all([page.waitForNavigation({ timeout: 60000 }), page.click('#pause [data-act="quit"]')]);
  await page.waitForFunction(() => window.game && game.screen === 'title' && !game.preparing && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 180000, polling: 100 });
  await page.click('[data-act="new"]'); if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');   // (there is a save: it asks)
  await page.waitForFunction(() => !['title', 'loading'].includes(game.state), null, { timeout: 60000, polling: 100 });
  out.new = [(await G.now()).state, await page.evaluate(() => !!game.picKeys || __rec.length)]; await G.browser.close();
  check('5 Citadel, a load from the pause menu, the title and a new game', out.cont[0] === 'citadel' && out.slot[0] === 'well' && [out.cont, out.slot].every((r) => !['title', 'loading', 'pause'].includes(r[1]) && !r[2]) && !out.asked.length && !out.new[1], out);
}
process.exit(done() ? 1 : 0);
