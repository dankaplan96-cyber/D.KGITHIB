// ISLENAME-2312 (registry row 486): an island goes by its name on the arrival picture and in the save slots, in both
// languages. It said "Isle_otringal", and Principal Island "P68": the room's own id. A save holds the id, so one made before
// shows the right name too.
//   1  (no browser) every isle of zislands.js has a name in both languages
//   2  the save slots, English and Hebrew: a save on each isle and on Principal Island
//   3  the arrival picture, English and Hebrew: a journey to each
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, done, checker, URL0 } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = (f) => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
const base = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/staged-c17-done.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const cut = /CUT_ISLES = new Set\(\[([^\]]*)\]/.exec(src('game/zislands.js'))[1], isles = /SLOTS = \[([^\]]*)\]/.exec(src('game/isles1912/common.js'))[1].match(/\w+/g).filter((n) => !cut.includes(`'${n}'`)).map((n) => 'isle_' + n);
const name = (f, k) => new RegExp(`\\b${k}: (['"])(.*?)\\1`).exec(src(f))?.[2].replace(/\\'/g, "'");
const NAMES = { en: {}, he: {} }, rooms = [...isles, 'p68'];
for (const id of rooms) { const k = id === 'p68' ? 'map_p68' : id, f = id === 'p68' ? 'principal68.js' : 'islands.js'; NAMES.en[id] = name('game/text/' + f, k); NAMES.he[id] = name('game/text/he/' + f, k); }
check('1 every isle has its name in both languages', isles.length >= 8 && rooms.every((id) => NAMES.en[id] && NAMES.he[id] && NAMES.en[id] !== NAMES.he[id]), NAMES);

for (const lang of ['en', 'he']) {
  const { browser, page, context } = await launch({ width: 960, height: 540 }), got = {}, came = {};
  for (let i = 0; i < rooms.length; i += 7) {   // (seven at a time: the autosave and six slots)
    const part = rooms.slice(i, i + 7), saves = part.map((room, k) => [k ? 'lba3_slot_' + k : 'lba3_save_v1', JSON.stringify({ ...JSON.parse(base), room, respawn: true, at: 1e12 + k })]);
    await page.goto(URL0 + '?nocine&splash613=old', { waitUntil: 'commit' });
    await page.evaluate(([S, l]) => { localStorage.clear(); for (const [k, v] of S) localStorage.setItem(k, v); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ lang: l, langV: 1, quality: 'medium', qPicked: true, qualityAuto: false, qv: 5, v: 2 })); }, [saves, lang]);
    await page.reload(); await page.waitForFunction(() => window.game && !game.preparing && game.screen === 'title', null, { timeout: 180000 });
    await page.click('[data-act="loadgame"]'); await page.waitForSelector('.slot-meta', { timeout: 20000 });
    const meta = await page.$$eval('.slot-meta', (a) => a.map((x) => x.textContent.split(' · ')[0]));
    for (const id of part) got[id] = meta.includes(NAMES[lang][id]) ? NAMES[lang][id] : meta;
    if (process.env.SHOT) await page.screenshot({ path: `${process.env.SHOT}-slots-${lang}-${i ? 2 : 1}.png` });
  }
  check(`2 ${lang}: the save slots`, rooms.every((id) => got[id] === NAMES[lang][id]), got);
  await page.evaluate(() => { localStorage.removeItem('lba3_save_v1'); for (let k = 1; k < 7; k++) localStorage.removeItem('lba3_slot_' + k); });
  await page.reload(); await page.waitForFunction(() => window.game && !game.preparing && game.screen === 'title', null, { timeout: 180000 });
  await page.click('[data-act="new"]'); await page.waitForFunction(() => !['title', 'loading'].includes(game.state), null, { timeout: 60000 });
  for (const id of rooms) {
    came[id] = await page.evaluate((r) => new Promise((ok) => { const el = document.querySelector('#loading-step'), seen = new Set(), M = new MutationObserver(() => seen.add(el.textContent)); M.observe(el, { childList: true, characterData: true, subtree: true }); game.startTransition(() => game.enterRoom(r, null, true), [r]); const t0 = performance.now(), look = () => { if ((!game.trans && game.room?.id === r) || performance.now() - t0 > 60000) { M.disconnect(); ok([game.room?.id, ...seen]); } else setTimeout(look, 50); }; look(); }), id);
    if (process.env.SHOT && id === 'isle_otringal') await page.screenshot({ path: `${process.env.SHOT}-there-${lang}.png` });
  }
  const want = (id) => `Arriving at ${NAMES[lang][id].replace(/^The /, 'the ')}…`;
  check(`3 ${lang}: the arrival picture`, rooms.every((id) => came[id][0] === id && came[id].includes(want(id)) && !came[id].some((s) => /isle_|p68/i.test(s) && s !== id)), came);
  await browser.close();
}
process.exit(done() ? 1 : 0);
