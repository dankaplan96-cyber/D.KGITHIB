// JOURNAL-613 (the tester Peto's two ideas for the journal, src/game/journal613.js): a finished section is struck through
// in the list and its page says Done; every section says where it takes place (a short tag in the list, the planet and
// the place under the page's title). `?journal613=old`: the journal as it was.
//   SERVE=1 node tests/journal613.mjs              the checks, and the pictures in captures/journal613/
//   SHOTS= SERVE=1 node tests/journal613.mjs       the checks only
// 0. static: every chapter key and every place has its words in English and Hebrew; every section the story and the
//    side stories make carries `where`
// 1. chapter 3 (base-05, the tester's case: The Well behind us, every line ✓): The Well is struck through and its page
//    says Done; the current chapter (3. Zeelich, its two lines ✓) is not; every section has a place
// 2. a base-campaign save at chapter 10 (base-13-cit) with many side stories started, and the same game turned to the
//    expanded campaign's chapter 12: every section has a place; the current chapter first (the old count by position
//    put "Principal Island" first there); the list's entries as tall as under =old and as many to a page (the tags wrap
//    nothing): desk and phone, English and Hebrew, normal and large text; the finished marks readable (contrast)
// 3. =old: no marks, no tags, no place line, and the old order
// (JOURNAL-613b made the journal one grouped list by default: these checks run with ?journal613b=old, its list and page)
// Automated runtime only (SwiftShader): the boxes are read off the page; nobody has played these states.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { start } from './lib/ui613.mjs';
import { checker } from './lib/boot.mjs';
import { STR } from '../src/game/i18n.js';
import { PLACES, CHAPTER_WHERE, LINE, whereLabel, whereTag, whereOf } from '../src/game/journal613.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ROOT = fileURLToPath(new URL('..', import.meta.url));
// (the story's chapter keys, read from its source: the story module itself needs the browser)
const ORDER = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/game/story/index.js'), 'utf8').match(/export const ORDER = (\[[^\]]*\])/)[1].replace(/'/g, '"'));
const SHOTS = process.env.SHOTS ?? path.join(ROOT, 'captures/journal613');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------------------------------------------------------------- 0. static
{
  const missCh = ORDER.filter((k) => !CHAPTER_WHERE[k]);
  check('every chapter key has its place', missCh.length === 0, { missing: missCh, chapters: CHAPTER_WHERE });
  const words = [...new Set(Object.values(PLACES).flatMap(([pl, a, b]) => ['map_' + pl, a, b]).concat(['jw_several', 'jw_and', 'jw_s_two', 'jw_s_three', 'jw_done']))];
  const noEn = words.filter((k) => !STR.en[k]), noHe = words.filter((k) => !STR.he[k]);
  check('every place, planet and journal word has English and Hebrew', !noEn.length && !noHe.length, { noEn, noHe, n: words.length });
  // (all the game's text, as tests/dialogue-check.mjs loads it: the lines live in many files)
  for (const f of fs.readdirSync(path.join(ROOT, 'src/game/text')).filter((n) => n.endsWith('.js'))) await import(pathToFileURL(path.join(ROOT, 'src/game/text', f)));
  const badLine = Object.keys(LINE).filter((k) => !STR.en[k] && !/_n$/.test(k));
  check('every line the place table names is a journal line', badLine.length === 0, badLine);
  const ex = { citadel: whereLabel('citadel'), two: whereLabel('citadel+desert'), many: whereLabel('bl_harbor+bl_gardens+bl_arches'), planets: whereLabel('zeelich+citadel+desert+hamalayi'), tag2: whereTag('zeelich+citadel'), mix: whereOf('', [{ key: 'w4l_j_ask' }, { key: 'w4l_j_carry' }]) };
  check('the labels read as "Twinsun · Citadel Island", "Ballastra · several places", "Twinsun and Zeelich"', ex.citadel === 'Twinsun · Citadel Island' && ex.two === 'Twinsun · Citadel Island and Desert Island' && ex.many === 'Ballastra · several places' && ex.planets === 'Twinsun and Zeelich' && ex.tag2 === 'Two planets' && ex.mix === 'citadel+knartas', ex);
  // every section object the story and the side stories make carries `where` (the module-pushed ones too, whatever
  // switch or flag keeps them out of a given save)
  const src = (f) => fs.readFileSync(path.join(ROOT, 'src/game/story', f), 'utf8');
  const idx = src('index.js'), body = idx.slice(idx.indexOf('  journal() {'), idx.indexOf('    return out;', idx.indexOf('  journal() {')));
  const pushes = [...body.matchAll(/out\.push\(\{ title:[^\n]*/g)].map((m) => m[0]);
  const mods = ['wave8.js', 'wave4.js', 'francos.js', 'bu70.js', 'p68.js', 'npcs179.js', 'temple613.js', 'wave7.js'].flatMap((f) => src(f).split('\n').filter((l) => /title: t\(/.test(l) && /lines/.test(l)).map((l) => f + ': ' + l.trim()));
  const noWhere = [...pushes, ...mods].filter((l) => !/where: /.test(l));
  check('every section object made carries a place (index.js and the eight side-story modules)', pushes.length >= 17 && mods.length >= 14 && noWhere.length === 0, { pushes: pushes.length, modules: mods.length, noWhere });
}

// ---------------------------------------------------------------- the browser
// side stories started (display only: the journal reads flags; nothing here moves the world)
const SIDE = { w8q_slate: true, w8d_woke: true, w8c_seen: true, w8a_seen: true, l_pumpAsk: true, l_crateAsk: true, w_ask: true, w_pair: true, k_ask: true, k_done: true, k_paid: true, zl_ask: true,
  sw_hatch: true, hs_heard: true, sh_sefaAsk: true, pp_oniAsk: true, pp_marlAsk: true, pp_quill: true, pp_bzzra: true, dx_lf_ask: true, dx_om_ask: true, dx_ow_met: true, dx_tyl_card: true,
  dx_qc_heard: true, zo_heard: true, dx_jaspa_ask: true, dx_way_ask: true, w4l_ask: true, w4r_card: true, fr_hook: true, n179_bloopAsk: true, n179_amosNote: true, t6_lectern: true, w7d_need: true };
// chapter 12 of the expanded campaign (tests/exp-survey.mjs's flags up to chapter 12's start)
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_b7: true, th_zoeDone: true, th_fitted: true, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = {}; for (const k of 'started arrived tessa1 released n1 tessa2 n2 float plan chain spill dunn n3 endTalk done'.split(' ')) BL['bl_' + k] = true;
const EXP12 = { ...TH, ...BL, bh_started: true, bh_go: true, bh_fen1: true, bh_book: true };

// the journal open on the journal tab, its first section selected (or the chapter keyed, or the section titled, `pick`)
const openJournal = (page, pick) => page.evaluate((p) => {
  const G = game, I = G.inventory;
  G.setState('inventory'); I.show(true, { tab: 'journal' });
  if (p) { const i = I.sections().findIndex((s) => s.chapter === p || s.title.startsWith(p)); if (i >= 0) { I.jsec = i; I.jpage = 0; I.render(); } }
  return true;
}, pick);
// what the journal shows now
const read = (page) => page.evaluate(() => {
  const G = game, I = G.inventory, el = document.querySelector('#inventory'), P = el.querySelector('.inv-panel').getBoundingClientRect();
  const secs = I.sections(), q = (s) => el.querySelector(s);
  const L = q('.inv-secs'), lb = L?.getBoundingClientRect().bottom;
  const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const lum = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const BG = 'rgb(15, 29, 41)', SEL = 'rgb(39, 52, 62)';   // (--panel-solid; with the selected entry's 10% white)
  const fin = q('.inv-secs button.fin:not(.sel)'), sfin = q('.inv-secs button.sel.fin'), tag = q('.inv-secs button[data-where]');
  // every entry's height with every page shown and none selected (the selected one is bold: the two orders select
  // different entries), then the list as it was
  const lis = [...el.querySelectorAll('.inv-secs li')], was = lis.map((li) => [li.className, li.firstElementChild.className]);
  lis.forEach((li) => { li.classList.remove('off'); li.firstElementChild.classList.remove('sel'); });
  const hs = lis.map((li) => Math.round(li.getBoundingClientRect().height));
  lis.forEach((li, i) => { li.className = was[i][0]; li.firstElementChild.className = was[i][1]; });
  return {
    edges: q('.inv-where') ? (() => { const g = document.createRange(); g.selectNodeContents(q('.inv-where')); const w = g.getBoundingClientRect(), b = q('.inv-lines').getBoundingClientRect(); return [Math.round(w.left - b.left), Math.round(b.right - w.right)]; })() : null,
    shown: q('.inv-where') ? (getComputedStyle(q('.inv-where'), '::before').content.replace(/^none$|"/g, '') || (q('.inv-where .lw')?.offsetWidth ? q('.inv-where .lw').textContent : '')) : '',
    tagShown: [...el.querySelectorAll('.inv-secs button[data-where]')].filter((b) => getComputedStyle(b, '::after').content !== 'none').length,
    titles: secs.map((s) => s.title), where: secs.map((s) => s.where || ''), cur: secs.findIndex((s) => s.cur), chapters: secs.map((s) => s.chapter || ''),
    entries: [...el.querySelectorAll('.inv-secs button')].map((b, i) => ({ t: b.textContent, fin: b.classList.contains('fin'), tag: b.dataset.where || '', h: hs[i] })),
    spages: I.spages, secOf: I.secOf, h3: q('.inv-lines h3')?.textContent || '', at: q('.inv-where')?.textContent || '', h3fin: !!q('.inv-lines h3.fin'),
    cut: L ? [...L.querySelectorAll('li:not(.off)')].filter((e) => e.getBoundingClientRect().bottom > lb + 1).map((e) => e.textContent.slice(0, 24)) : [],
    out: [...el.querySelectorAll('.inv-close, .inv-hint, .inv-pager.on button, .inv-where')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > P.bottom + 1 || r.bottom > innerHeight + 1 || r.right > P.right + 1); }).map((e) => e.className),
    contrast: { fin: fin ? ratio(getComputedStyle(fin).color, BG) : null, selFin: sfin ? ratio(getComputedStyle(sfin).color, SEL) : null, tag: tag ? ratio(getComputedStyle(tag, '::after').color, BG) : null, at: q('.inv-where') ? ratio(getComputedStyle(q('.inv-where')).color, BG) : null },
    strike: fin ? getComputedStyle(fin.querySelector('.t') || fin).textDecorationLine : '', lang: document.documentElement.lang,
  };
});
const shot = async (page, name) => { if (!SHOTS) return; await page.waitForTimeout(250); await page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 85 }); };
const toLate = (page, exp) => page.evaluate(({ side, exp }) => {
  const G = game; Object.assign(G.flags, side);
  if (exp) { delete G.flags.exp_base; Object.assign(G.flags, exp, { exp: 1 }); const i = G.story.chapters.findIndex((c) => c.key === 'balances'); G.flags.chapter = i; G.flags.chapterKey = 'balances'; }
  return G.story.cur?.key;
}, { side: SIDE, exp });
const shots = [];

// ---------------------------------------------------------------- 1. chapter 3 (the tester's case)
{
  const { browser, page } = await start({ view: 'desk', lang: 'en', save: 'base-05', qs: '&journal613b=old' });   // (JOURNAL-613b: this test checks the list-and-page layout it keeps behind its switch)
  await openJournal(page, '1. The Well');
  const r = await read(page);
  const well = r.entries.find((e) => e.t === '1. The Well'), cur = r.entries[0];
  check('chapter 3: the current chapter (3. Zeelich, its lines all ✓) leads the list and is not struck through', r.titles[0] === '3. Zeelich' && r.cur === 0 && !cur.fin, { first: r.titles[0], cur: r.cur, entry: cur });
  check('chapter 3: The Well (behind us, every line ✓) is struck through, its page says Done', !!well?.fin && r.strike === 'line-through' && r.h3fin && /Done/.test(r.at), { well, strike: r.strike, at: r.at });
  check('chapter 3: every section has a place, a tag in the list, and its page the planet and place', r.where.every(Boolean) && r.entries.every((e) => e.tag) && r.at.startsWith('Twinsun · Citadel Island'), { where: r.where, tags: r.entries.map((e) => e.tag), at: r.at });
  check('chapter 3: the finished entry, the tag and the place line are readable on the panel (at least 4.5:1)', Object.values(r.contrast).filter((v) => v != null).every((v) => v >= 4.5), r.contrast);
  await shot(page, 'ch3-the-well-en'); shots.push(['ch3-the-well-en', 'Chapter 3 (base-05): The Well, past and all done, selected. English, 1280x720']);
  await openJournal(page); const r0 = await read(page);
  check('chapter 3: the current chapter\'s own page has no Done mark', !r0.h3fin && !/Done/.test(r0.at) && r0.at === 'Zeelich · The spaceport island', { h3: r0.h3, at: r0.at });
  await shot(page, 'ch3-current-en'); shots.push(['ch3-current-en', 'Chapter 3: the current chapter, not marked though its lines are ✓']);
  await browser.close();
}

// ---------------------------------------------------------------- 2./3. late saves, new against =old
const late = {};
for (const exp of [false, true]) for (const [view, lang] of [['desk', 'en'], ['phone', 'he'], ['desk', 'he']]) for (const old of [false, true]) {
  if (!exp && view === 'desk' && lang === 'he') continue;   // (the base save in two looks, the expanded one in three)
  const tag = `${exp ? 'ch12' : 'ch10'}-${view}-${lang}${old ? '-old' : ''}`;
  const { browser, page } = await start({ view, lang, save: 'base-13-cit', qs: old ? '&journal613=old' : '&journal613b=old' });
  const key = await toLate(page, exp ? EXP12 : null);
  await openJournal(page);
  const r = await read(page);
  // large text: the list again
  const big = await page.evaluate(() => { const G = game; G.settings.textSize = 'large'; G.applySettings(); G.inventory.render(); return true; }).then(() => read(page));
  await page.evaluate(() => { const G = game; G.settings.textSize = 'normal'; G.applySettings(); G.inventory.render(); });
  late[tag] = { r, big, key };
  if (!old) {
    check(`${tag}: the chapter being played (${key}) leads the list; every chapter behind it is listed after the side stories`, r.cur === 0 && r.chapters[0] === key && r.chapters.filter(Boolean).length === (exp ? 12 : 10), { first: r.titles[0], chapters: r.chapters.filter(Boolean) });
    check(`${tag}: every section has a place and a tag (${r.titles.length} sections)`, r.where.every(Boolean) && r.entries.every((e) => e.tag) && r.titles.length >= 25, r.titles.map((s, i) => `${s} → ${r.where[i]} [${r.entries[i]?.tag}]`));
    check(`${tag}: finished = every line done and not current (the marks agree with the lines)`, await page.evaluate(() => { const I = game.inventory, S = I.sections(); return [...document.querySelectorAll('#inventory .inv-secs button')].every((b, i) => b.classList.contains('fin') === (!S[i].cur && S[i].lines.every((l) => l.done))); }), r.entries.filter((e) => e.fin).map((e) => e.t));
    check(`${tag}: no entry cut by the page row, the foot and the place line inside the frame (normal and large text)`, !r.cut.length && !r.out.length && !big.cut.length && !big.out.length, { cut: r.cut, out: r.out, bigCut: big.cut, bigOut: big.out });
    if (view === 'desk') check(`${tag}: the place line starts where the language's lines start (${lang === 'he' ? 'right' : 'left'})`, !!r.edges && (lang === 'he' ? r.edges[1] : r.edges[0]) <= 4, { edges: r.edges });
    check(`${tag}: the marks are readable (at least 4.5:1 on the panel)`, Object.values(r.contrast).filter((v) => v != null).every((v) => v >= 4.5), r.contrast);
    check(`${tag}: ${view === 'desk' ? 'the list shows the tags (one left out only where it would cost a line)' : 'a phone held sideways: no tag in the narrow list; the page\'s header names the place (its short name)'}`, (view === 'desk' ? r.tagShown >= r.entries.length - 2 : r.tagShown === 0) && !!r.shown, { tagShown: r.tagShown, entries: r.entries.length, shown: r.shown });
  } else {
    check(`${tag}: =old: no marks, no tags, no place line`, r.entries.every((e) => !e.fin && !e.tag) && !r.at && !r.h3fin, { entries: r.entries.slice(0, 3), at: r.at });
  }
  if (old) {
    // the same game under both: the entries as tall, as many to a page (the old order differs on the base save: compare by title)
    const n = late[tag.replace(/-old$/, '')], H = (x) => Object.fromEntries(x.entries.map((e) => [e.t, e.h]));
    for (const [k, a, b] of [['normal', n.r, r], ['large text', n.big, big]]) {
      const hn = H(a), ho = H(b), diff = Object.keys(ho).filter((t) => hn[t] !== ho[t]).map((t) => `${t}: ${hn[t]} vs ${ho[t]}`);
      check(`${tag.replace(/-old$/, '')}: ${k}: every entry as tall as under =old (the tag wraps nothing), as many pages (${a.spages} / ${b.spages})`, !diff.length && a.spages === b.spages && Object.keys(hn).length === Object.keys(ho).length, { diff, pages: [a.spages, b.spages] });
    }
    if (!exp && view === 'desk' && lang === 'en') check('ch10 (base campaign): under =old the current chapter was not first (the position count, fixed under the switch)', r.titles[0] !== '10. Baldino\'s Network' && n.r.titles[0] === '10. Baldino\'s Network', { old: r.titles.slice(0, 5), now: n.r.titles.slice(0, 5) });
  }
  // the pictures: the late chapter in English (a past chapter selected), in Hebrew, and =old
  if (view === 'desk' && (exp || old) && !(exp && old && lang === 'he')) {
    if (exp && !old) await openJournal(page, 'ballastra');
    await shot(page, tag); shots.push([tag, `${exp ? 'Chapter 12 (expanded campaign)' : 'Chapter 10 (base-13-cit)'}${exp && !old ? ', 11. Ballastra (finished) selected' : ''}. ${lang === 'he' ? 'Hebrew' : 'English'}${old ? ', ?journal613=old' : ''}, 1280x720`]);
  }
  if (view === 'phone' && !old && lang === 'he' && exp) { await shot(page, tag); shots.push([tag, 'Chapter 12, phone held sideways (844x390, touch), Hebrew']); }
  await browser.close();
}

// ---------------------------------------------------------------- the sheet
if (SHOTS && shots.length) {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 400 }, deviceScaleFactor: 1 });
  const img = (n) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(SHOTS, n + '.jpg')).toString('base64');
  const cells = shots.map(([n, label]) => `<div><img src="${img(n)}"><p>${label}</p></div>`).join('');
  await page.setContent(`<html><body style="margin:0;background:#111;color:#ddd;font:15px sans-serif"><h2 style="margin:8px 12px;font-size:18px">JOURNAL-613: finished sections struck through, where each takes place. Automated runtime only (SwiftShader), deviceScaleFactor 1</h2><div style="display:grid;grid-template-columns:repeat(2,640px)">${cells}</div><style>img{width:640px;display:block}p{margin:3px 8px 12px}</style></body></html>`);
  await page.screenshot({ path: path.join(SHOTS, 'sheet.jpg'), type: 'jpeg', quality: 82, fullPage: true });
  await browser.close();
}
done();
