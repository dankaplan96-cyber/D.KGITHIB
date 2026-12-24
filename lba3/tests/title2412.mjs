// TITLE-2412 (row 509; docs in src/boot/globe2412.js, src/game/title2412.js): the star map, as a player meets it.
//   A  no save, English, keys: Citadel alone is told of, the rest without a name; New Game first; the way to Credits and
//      back; the small print word for word; the town behind is not drawn; every line at least 44 px
//   B  a save on Desert Island, Hebrew, a phone on its side, a finger: the loading picture goes to Desert Island and names
//      no place he has not reached; the whole menu in view; Credits, Back; Continue: the map again, then play, and the
//      globe's memory given back
//   C  `?title2412=old`: both screens as before
//   D  an error in the globe: the title and its menu come all the same, over the town; one in the loading globe: both screens as before
//      SERVE=1 node tests/title2412.mjs            (ONLY=A,B,C,D)
import fs from 'node:fs';
import { launch, open, checker, done, watch, URL0 } from './lib/boot.mjs';
import { serveLocal } from './lib/serve.mjs';
const { check } = checker(), ONLY = (process.env.ONLY || 'A,B,C,D').split(',');
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const LATER = /zeelich|otringal|knartas|mosquibee|celebration|ballastra|hamalayi|undergas/i;
const rows = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s + ' .menu button')].filter((b) => b.offsetParent).map((b) => { const r = b.getBoundingClientRect(); return { act: b.dataset.act, h: Math.round(r.height), in: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight, sel: b.classList.contains('sel') }; }), sel);
const small = (page) => page.evaluate(async () => { const { STR, getLang } = await import('./src/game/i18n.js'), S = STR[getLang()]; return { same: [...document.querySelectorAll('#credits .disclaimer')].map((d) => d.textContent).join('|') === [S.disclaimer, S.voice_credit].join('|'), long: S.disclaimer.length, seen: document.querySelector('#credits .disclaimer').getBoundingClientRect().height > 10 }; });
const up = (page, id) => page.waitForFunction((id) => game.screen === id && !document.querySelector('#' + id).classList.contains('hidden'), id, { timeout: 15000 }).then(() => true, () => false);

if (ONLY.includes('A')) {
  const { browser, page } = await launch({ width: 1280, height: 720 }); await open(page, '?nocine', { freeze: false }); await page.waitForTimeout(1200);
  const a = await page.evaluate(() => { const T = game.title2412, B = window.__globe2412, info = game.renderer.renderer.info.render; return { at: B.now, words: document.querySelector('#title').innerText + ' ' + document.querySelector('#loading').innerText, ready: T.ready, town: T.town(0), calls: info.calls, tris: T.tris, logo: getComputedStyle(document.querySelector('#title .logo')).display, name: document.querySelectorAll('#title .g24-name path').length, fan: document.querySelector('.g24-fan').textContent }; });
  check('A: no save: Citadel alone is told of, no later place by name', a.at.at === 'citadel' && a.at.seen.length === 1 && !LATER.test(a.words), a.at);
  const m = await page.evaluate(async () => { const { PLANET_AT } = await import('./src/game/hud.js'), { PLANETS } = await import('./src/game/travel.js'), P = window.__globe2412.PLACES, ids = Object.keys(P); return { off: ids.filter((id) => { const h = PLANET_AT[id]; return !h || h[0] !== P[id][1] || h[1] !== P[id][2] || (h[2] || 1) !== (P[id][5] || 1); }), lost: Object.entries(PLANETS).flatMap(([p, L]) => L.filter((id) => P[id]?.[0] !== p)), more: Object.keys(PLANET_AT).filter((id) => !P[id]) }; });
  check('A: every island of the game is on its planet, at one place on the star map and on the Holomap', !m.off.length && !m.lost.length && !m.more.length, m);
  const w = await page.waitForFunction(() => !game.title2412.town(0), null, { timeout: 16000, polling: 100 }).then(() => page.waitForTimeout(300)).then(() => page.evaluate(() => ({ town: game.title2412.town(0), calls: game.renderer.renderer.info.render.calls, towns: game.title2412.towns, ms: Math.round(performance.now() - game.title2412.since) })), () => null);
  check('A: the globe is up; the town behind it is drawn for the first seconds, then no more', a.ready && w && !w.town && w.calls < 40 && w.towns > 20 && w.ms > 3000, [w, a.tris]);
  check('A: the name in its own lettering, the fan-project line', a.logo === 'none' && a.name > 10 && /unofficial/.test(a.fan), [a.name, a.fan]);
  const r = await rows(page, '#title');
  check('A: New Game first, no Continue or Load Game; each line 44 px or more, all in view', r.map((b) => b.act).join() === 'new,settings,controls,credits' && r[0].sel && r.every((b) => b.h >= 44 && b.in), r);
  for (let i = 0; i < 3; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(120); } await page.keyboard.press('Enter');
  check('A: down to Credits, Enter: its page', await up(page, 'credits')); const s = await small(page); check('A: the small print whole, word for word', s.same && s.seen && s.long > 100, s);
  await page.keyboard.press('Escape'); check('A: Esc: the title again, on Credits', (await up(page, 'title')) && (await rows(page, '#title')).find((b) => b.sel)?.act === 'credits');
  await browser.close();
}

if (ONLY.includes('B')) {
  const { browser } = await launch({ width: 640, height: 360 });
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }); if (process.env.SERVE) await serveLocal(ctx);
  await ctx.addInitScript((v) => { window.__setup248 = 'skip'; if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ lang: 'he', langV: 1, quality: 'low', qPicked: true, qualityAuto: false, qv: 5, v: 2 })); }, SAVE);
  const page = await ctx.newPage(); watch(page); await page.goto(URL0 + '?nocine');
  await page.waitForFunction(() => window.__globe2412?.now?.at === 'desert', null, { timeout: 60000 });
  const l = await page.evaluate(() => ({ now: __globe2412.now, title: window.game?.screen || null, step: document.querySelector('.g24-step').textContent, own: ['#load-bar', '#load-title', '#load-art'].map((q) => getComputedStyle(document.querySelector(q)).display).join() }));
  check('B: the loading picture goes to Desert Island, where the save stands', l.now.at === 'desert' && l.now.seen.includes('citadel') && !l.now.seen.some((p) => /ballastra|bl_|p68/.test(p)), l.now);
  check('B: the step in Hebrew, the old bar and pictures out of the way', /[א-ת]/.test(l.step) && l.own === 'none,none,none', [l.step, l.own]);
  await page.waitForFunction(() => window.game?.screen === 'title', null, { timeout: 240000 }); await page.waitForTimeout(1000);
  const r = await rows(page, '#title'), gap = await page.evaluate(() => { const v = document.querySelector('.g24-fan').getBoundingClientRect(), b = [...document.querySelectorAll('#title .menu button')].filter((x) => x.offsetParent).at(-1).getBoundingClientRect(); return [v.top - b.bottom, innerHeight - v.bottom]; });
  check('B: 844 × 390: Continue first, every line 44 px or more and in view, the fan line under them', r[0].act === 'continue' && r[0].sel && r.some((b) => b.act === 'loadgame') && r.every((b) => b.h >= 44 && b.in) && gap.every((g) => g >= -1), [r, gap]);
  await page.touchscreen.tap(...(await page.evaluate(() => { const g = document.querySelector('[data-act="credits"]').getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2]; })));
  check('B: a tap on Credits', await up(page, 'credits')); const s = await small(page); check('B: the small print whole, in Hebrew', s.same && s.seen, s);
  await page.touchscreen.tap(...(await page.evaluate(() => { const g = document.querySelector('#credits [data-act="back"]').getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2]; }))); check('B: a tap on Back', await up(page, 'title'));
  await page.evaluate(() => { window.__pic = null; const L = document.querySelector('#loading'); new MutationObserver(() => { if (!L.classList.contains('hidden') && !window.__pic) window.__pic = { at: __globe2412.now.at, in: !!L.querySelector('#g24 canvas') }; }).observe(L, { attributes: true }); });
  await page.touchscreen.tap(...(await page.evaluate(() => { const g = document.querySelector('#btn-continue').getBoundingClientRect(); return [g.x + g.width / 2, g.y + g.height / 2]; })));
  const played = await page.waitForFunction(() => game.state === 'play' && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 120000 }).then(() => true, () => false);
  const e = await page.evaluate(() => ({ pic: window.__pic, room: game.room?.id, kept: !!game.title2412.S, state: game.state }));
  check('B: Continue: the map over Desert Island, then play there; the globe given back', played && e.room === 'desert' && e.pic?.at === 'desert' && e.pic.in && !e.kept, e);
  await browser.close();
}

if (ONLY.includes('C')) {
  const { browser, page } = await launch({ width: 960, height: 540 }); await page.goto(URL0 + '?nocine&title2412=old'); await page.waitForFunction(() => document.querySelector('#loading')?.classList.contains('art'), null, { timeout: 60000 });
  const l = await page.evaluate(() => ['#load-bar', '#load-title', '#load-art'].map((q) => getComputedStyle(document.querySelector(q)).display).join() + '|' + !!document.querySelector('#g24'));
  await page.waitForFunction(() => window.game?.screen === 'title', null, { timeout: 240000 }); await page.waitForTimeout(600);
  const o = await page.evaluate(() => ({ cls: document.documentElement.classList.contains('t2412'), logo: getComputedStyle(document.querySelector('#title .logo')).display, acts: [...document.querySelectorAll('#title .menu button')].map((b) => b.dataset.act).join(), small: document.querySelectorAll('#title .disclaimer').length, credits: !!document.querySelector('#credits'), calls: game.renderer.renderer.info.render.calls, made: !!game.title2412?.S }));
  check('C: old: the bar, the name and the pictures of the loading screen, no globe', l === 'block,block,block|false', l);
  check('C: old: the title as before, over the town', !o.cls && o.logo !== 'none' && o.acts === 'continue,loadgame,new,settings,controls,exitapp' && o.small === 2 && !o.credits && !o.made, o);
  await browser.close();
}

// D. an error in the globe (put into the served file) never stops the start, the title or the loading
if (ONLY.includes('D')) for (const [name, file, a, b] of [
  ['the title\'s globe can\'t be made', 'src/game/title2412.js', 'async prepare(rest) {', "async prepare(rest) { throw new Error('put in by the test');"],
  ['the title\'s globe breaks while it is shown', 'src/game/title2412.js', 'draw(dt) {', "draw(dt) { if (performance.now() - this.since > 3600) throw new Error('put in by the test');"],
  ['the loading globe can\'t be drawn', 'src/boot/globe2412.js', '    go(now) {', "    go(now) { throw new Error('put in by the test');"]]) {
  const { browser, page } = await launch({ width: 960, height: 540 }), src = fs.readFileSync(file, 'utf8'), put = src.split(a).length === 2; await page.route((u) => u.pathname.endsWith('/' + file), (r) => r.fulfill({ body: src.replace(a, () => b), contentType: 'text/javascript' }));
  await page.addInitScript(() => { window.__setup248 = 'skip'; }); await page.goto(URL0 + '?nocine'); const came = await page.waitForFunction(() => window.game?.screen === 'title', null, { timeout: 240000 }).then(() => page.waitForTimeout(5000)).then(() => true, () => false);
  const o = await page.evaluate(() => ({ box: ['#boot-retry', '#boot-fail'].some((q) => document.querySelector(q)?.offsetParent), globe: !!game.title2412?.S, calls: game.renderer.renderer.info.render.calls, own: document.documentElement.className, bar: getComputedStyle(document.querySelector('#load-bar')).display, lay: !!document.querySelector('#g24') })), r = await rows(page, '#title');
  if (process.env.PIC) await page.screenshot({ path: process.env.PIC + name.replace(/\W+/g, '-') + '.jpg', type: 'jpeg', quality: 85 });
  await page.keyboard.press('ArrowDown'); await page.waitForTimeout(150); await page.keyboard.press('Enter'); const works = await up(page, 'settings');
  check(`D: ${name}: the title comes, its menu works, the town behind it`, put && came && !o.box && !o.globe && o.calls > 40 && r[0]?.act === 'new' && r.every((x) => x.in) && works, [put, came, o, r.length, works]);
  if (file.includes('boot')) check('D: then both screens are as before', !o.own.includes('t2412') && o.bar === 'block' && !o.lay, o);
  await browser.close();
}
done();
