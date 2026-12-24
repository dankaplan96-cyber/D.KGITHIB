// BIGCH-2412 (row 527): the story's chapters shown as seven big ones. The numbers and names of every part in both
// campaigns; the large card (number, big name, the first part) and a part's small card, read off the page; the notebook
// and a save slot by the seven; a new game's film ends in the first card, then play with the goal up.
// SHOTS=dir: the cards, English and Hebrew. Run: SERVE=1 node tests/bigch2412.mjs
// Automated runtime only (headless Chromium, SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
const SHOTS = process.env.SHOTS || ''; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');

const m = await ev(async () => {
  const B = await import('/src/game/bigchapters2412.js'), S = await import('/src/game/story/index.js');
  const all = [...S.ORDER, 'c17', 'c18', 'c19'], base = [...S.BASE_ORDER, 'c17', 'c18', 'c19'];
  return { flat: B.BIGS.flat().join() === all.join(), exp: all.map((k) => B.bigNumber(k, { exp: 1 })).join(''), base: base.map((k) => B.bigNumber(k, { exp_base: 1 })).join(''), names: all.map((k) => B.partTitle(k)), kept: S.chapterNumber('core', {}) };
});
check('every chapter of the story is in one big chapter, in the story\'s order; 7 in the full campaign, 6 in the base game\'s; the story\'s own numbers as they were', m.flat && m.exp === '11122223344445555667' && m.base === '1112222334444556' && m.kept === 16 && m.names.every((n) => n && !/^c1|chapter_/.test(n)), m);

const card = (key) => ev(async (key) => { const B = await import('/src/game/bigchapters2412.js'), h = game.hud; h.chapterCard('', ''); B.bigCard(game, key); h.chapterCardHold(); await new Promise((r) => setTimeout(r, 1100)); const e = document.querySelector('#chapter'), v = (q) => { const x = e.querySelector(q); return x.offsetParent !== null || getComputedStyle(x).display !== 'none' ? x.textContent : null; }; return { small: v('small'), h2: v('h2'), p: v('p'), part: e.classList.contains('part'), px: parseFloat(getComputedStyle(e.querySelector('h2')).fontSize), op: +getComputedStyle(e).opacity }; }, key);
const pic = async (n) => { if (SHOTS) { await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${n}.png` }); } };
const a = await card('dig'); await pic('big-en');
const b = await card('steam'); await pic('part-en');
const c = await card('c19');
check('a big chapter opens with its number, its name and the first part\'s name; a part with its own name alone, smaller; the seventh, of one part, has no third line', a.small === 'Chapter 2' && a.h2 === 'The World Breathes' && a.p === 'The Dig' && !a.part && a.op > 0.95 && b.small === null && b.h2 === 'Steam and Sand' && b.p === null && b.part && b.px < a.px * 0.7 && c.small === 'Chapter 7' && c.h2 === 'The Boat That Comes Back' && c.p === null, { a, b, c });
await ev(async () => { (await import('/src/game/i18n.js')).setLang('he'); });
const he = await card('dig'); await pic('big-he'); await card('steam'); await pic('part-he');
check('in Hebrew', he.small === 'פרק 2' && he.h2 === 'העולם נושם' && he.p === 'החפירה', he);
await ev(async () => { (await import('/src/game/i18n.js')).setLang('en'); game.hud.chapterCardHide(); });

const j = await ev(async () => { const G = game, f = G.flags; Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'steam' }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'steam'); const B = await import('/src/game/bigchapters2412.js'); return { t: G.story.journal().filter((s) => s.chapter).map((s) => s.title), late: [B.partOf('home', { c17_council_open: true }), B.partOf('home', { c17_council_open: true, c18_on: true, c19_on: true }), B.partOf('home', {}), B.partOf('dig', { c19_on: true })].join() }; });
check('the notebook\'s pages carry the big chapter\'s number; a save after the end of the main story is named by the part it stands in', j.t.join('|') === '1. The Well|1. The Sunbridge Project|1. Zeelich|2. The Dig|2. Steam and Sand' && j.late === 'c17,c19,home,dig', j);

// a new game with its film: skipped, the first card comes, then play, the goal up
await open(page, ''); await menu(page, 'new');
const film = await ev(async () => { for (let i = 0; i < 600 && !(game.cine && game.cine.state === 'run'); i++) { game.step?.(0.05); await new Promise((r) => setTimeout(r, 5)); } const was = game.cine?.state; game.cine?.skip(); let shown = null; for (let i = 0; i < 400 && !shown; i++) { game.step(0.05); const e = document.querySelector('#chapter'); if (e.classList.contains('show')) shown = { h2: e.querySelector('h2').textContent, p: e.querySelector('p').textContent, state: game.state }; } let n = 0; while (game.state !== 'play' && n++ < 200) game.step(0.05); return { was, shown, s: n * 0.05, state: game.state, room: game.room?.id, up: document.querySelector('#chapter').classList.contains('show'), goal: document.querySelector('#objective')?.textContent || '' }; });
check('a new game: the film over, "Warm Water / The Well", then control with the goal up', film.shown?.h2 === 'Warm Water' && film.shown.p === 'The Well' && film.shown.state === 'cutscene' && film.state === 'play' && film.s > 2 && film.s < 6 && film.room === 'house' && !film.up && film.goal.length > 3, film);
check('no page errors', !errs.length, errs.slice(0, 3));
const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
