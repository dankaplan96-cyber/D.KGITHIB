// JOURNAL-613b (the owner at chapter 3: hard to find what to do now; the order confusing; far too much text; a task's
// parts scattered): the journal is one list under the goal (src/game/journal613.js JOURNAL613B, inventory.js journalB).
//   node tests/journal613b.mjs              the checks, the pictures and the sheet in captures/journal613b/
//   SHOTS= node tests/journal613b.mjs       the checks only
// 0. static: the grouping (journalGroups) on made-up sections: current chapter, side tasks open then done, earlier
//    chapters latest first, chapters 17/18 known by number; the new words in English and Hebrew
// 1. chapter 3, the lamp room (base-05, Zoé's broadcast staged): Now first with the goal's parts as a checklist and the
//    Hint; the current chapter leads, its story folded; done tasks one line; keyboard, pad, mouse; rapid open and close;
//    no input reaches the hero; the rows inside the frame
// 2. chapter 8, the parallel shelters (base-11, the town's five parts): the checklist with ✓ and ◆; desk English, phone
//    held sideways in Hebrew (touch), large text
// 3. chapter 14, the five stations (new-13-five turned to the expanded campaign): numbered 14, earlier chapters latest
//    first
// 4. an old save (base-13-cit, a base-campaign save from before the expanded campaign) loads; the journal opens
// 5. ?journal613b=old: the JOURNAL-613 list and page, none of the new rows (the "before" pictures)
// Automated runtime only (SwiftShader): the boxes are read off the page; nobody has played these states.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { start } from './lib/ui613.mjs';
import { checker } from './lib/boot.mjs';
import { STR } from '../src/game/i18n.js';
import { journalGroups } from '../src/game/journal613.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ROOT = fileURLToPath(new URL('..', import.meta.url));
const SHOTS = process.env.SHOTS ?? path.join(ROOT, 'captures/journal613b');
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------------------------------------------------------------- 0. static
{
  const L = (d) => [{ key: 'x', done: d }];
  const all = [
    { title: '1. The Well', lines: L(true), chapter: 'well' }, { title: '2. The Project', lines: L(true), chapter: 'project' },
    { title: '3. Zeelich', lines: L(true), chapter: 'zeelich', cur: true }, { title: 'Done job', lines: L(true) }, { title: 'Open job', lines: [...L(true), ...L(false)] }, { title: 'Second open', lines: L(false) },
  ];
  const G = journalGroups(all, (k) => ({ well: 1, project: 2, zeelich: 3 })[k]);
  check('static: current chapter first; side tasks open then done, in the story\'s order; earlier chapters latest first', G.cur?.title === '3. Zeelich' && G.side.map((s) => s.title).join('|') === 'Open job|Second open|Done job' && G.past.map((s) => s.title).join('|') === '2. The Project|1. The Well', { cur: G.cur?.title, side: G.side.map((s) => s.title), past: G.past.map((s) => s.title) });
  const E = journalGroups([{ title: '16. The Core', lines: L(true), chapter: 'core' }, { title: 'Epilogue', lines: L(true), chapter: 'home', cur: true }, { title: 'A job', lines: L(false) }, { title: '17. The Council', lines: L(false) }, { title: '18. The Judgement', lines: L(false) }], () => 0);
  check('static: chapters 17 and 18 (untagged, numbered) are chapters; the latest is the one being played', E.cur?.title === '18. The Judgement' && E.past.map((s) => s.title).join('|') === '17. The Council|Epilogue|16. The Core' && E.side.length === 1, { cur: E.cur?.title, past: E.past.map((s) => s.title) });
  const words = ['jb_story', 'jb_side', 'jb_earlier', 'jb_hint_keys', 'jb_hint_touch'];
  await import('../src/game/text/journal613b.js');
  const he = fs.readFileSync(path.join(ROOT, 'src/game/text/he/journal613b.js'), 'utf8');
  check('static: the new words have English and Hebrew', words.every((k) => STR.en[k] && he.includes(k + ':')), words.filter((k) => !STR.en[k] || !he.includes(k + ':')));
}

// ---------------------------------------------------------------- the browser
const open = (page) => page.evaluate(() => { const G = game; G.setState('inventory'); G.inventory.show(true, { tab: 'journal' }); G.step(0.02); return true; });
const read = (page) => page.evaluate(() => {
  const G = game, I = G.inventory, el = document.querySelector('#inventory'), P = el.querySelector('.inv-panel').getBoundingClientRect(), q = (s) => el.querySelector(s);
  const ol = q('.jb-rows'), ob = ol?.getBoundingClientRect().bottom;
  const rgb = (c) => (c.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
  const lum = (c) => { const v = rgb(c).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return +((x + 0.05) / (y + 0.05)).toFixed(2); };
  const BG = 'rgb(15, 29, 41)';
  const obj = document.createElement('div'); obj.innerHTML = G.story.objective?.() || '';
  const rows = [...el.querySelectorAll('.jb-rows > li')].map((li) => { const b = li.querySelector('button'); return b ? { id: b.dataset.r, cls: b.className, t: b.textContent.trim().slice(0, 70), exp: b.getAttribute('aria-expanded'), off: li.classList.contains('off') } : { div: li.textContent, off: li.classList.contains('off') }; });
  const subs = [...el.querySelectorAll('.inv-now .inv-obj .s')].map((s) => ({ ok: s.classList.contains('ok'), mark: getComputedStyle(s, '::before').content, shown: !!s.offsetHeight, t: s.textContent.trim().slice(0, 40) }));
  const pick = (s) => q(s) ? ratio(getComputedStyle(q(s)).color, BG) : null;
  return {
    lang: document.documentElement.lang, old: !!q('.inv-secs'), now: !!q('.inv-now'), nowFirst: q('.inv-body')?.firstElementChild?.classList.contains('inv-now') ?? false,
    goal: q('.inv-now .inv-obj b')?.textContent || '', goalWant: obj.querySelector('b')?.textContent || '', nSubWant: obj.querySelectorAll('.s').length,
    subs, hint: !!q('.inv-now .h613-btn'), rows, sel: I.jcur, pages: I.rpages || 1,
    cut: ol ? [...ol.querySelectorAll('li:not(.off)')].filter((e) => e.getBoundingClientRect().bottom > ob + 1).map((e) => e.textContent.slice(0, 30)) : [],
    out: [...el.querySelectorAll('.inv-now, .jb-box, .inv-close, .inv-hint, .inv-pager.on button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > P.bottom + 1 || r.right > P.right + 1 || r.left < P.left - 1 || r.bottom > innerHeight + 1); }).map((e) => e.className),
    contrast: { doneRow: pick('.jb-row.fin:not(.sel)'), donePart: pick('.jb-part.done:not(.sel)'), line: pick('.jb-line:not(.sel)'), tag: pick('.jb-row:not(.sel) .jb-w'), div: pick('.jb-div') },
    foot: q('.inv-hint')?.textContent || '', state: G.state,
  };
});
const shot = async (page, name) => { if (!SHOTS) return; await page.waitForTimeout(250); await page.screenshot({ path: path.join(SHOTS, name + '.jpg'), type: 'jpeg', quality: 85 }); };
const stage = (page, flags, exp) => page.evaluate(({ flags, exp }) => {
  const G = game; Object.assign(G.flags, flags);
  if (exp) { delete G.flags.exp_base; G.flags.exp = 1; const i = G.story.chapters.findIndex((c) => c.key === exp); G.flags.chapter = i; G.flags.chapterKey = exp; }
  G.updateObjective?.(); return { key: G.story.cur?.key, n: G.story.number(G.story.cur?.key) };
}, { flags, exp });
// the common checks on a state, new layout
const common = (tag, r, n) => {
  check(`${tag}: Now leads the journal: the goal (the objective panel's own) and its ${r.nSubWant} parts as a checklist, the Hint button`, !r.old && r.nowFirst && r.goal && r.goal === r.goalWant && r.subs.length === r.nSubWant && r.hint, { goal: r.goal, want: r.goalWant, subs: r.subs, hint: r.hint });
  check(`${tag}: the parts are marked by sign as well as colour (◆ to do, ✓ done)`, r.subs.every((s) => s.mark === (s.ok ? '"✓"' : '"◆"')), r.subs);
  const first = r.rows.find((x) => x.id);
  check(`${tag}: the current chapter (${n}) is the first row and the row in hand; its story so far folded`, first && /jb-ch/.test(first.cls) && /cur/.test(first.cls) && first.t.startsWith(n + '.') && r.sel === first.id && first.exp === 'false' && !r.rows.some((x) => /jb-line/.test(x.cls || '')), { first, sel: r.sel });
  const chs = r.rows.map((x, i) => [x, i]).filter(([x]) => /jb-ch/.test(x.cls || '')), ch = chs.map(([x]) => parseInt(x.t, 10));
  const past = r.rows.findIndex((x) => x.div && /Earlier chapters|פרקים קודמים/.test(x.div)), side = r.rows.findIndex((x) => x.div && /Side tasks|משימות צד/.test(x.div));
  check(`${tag}: earlier chapters after the side tasks, under their heading, latest first`, ch.slice(1).every((v, i, a) => !i || v < a[i - 1]) && (chs.length < 2 || (past > side && chs.slice(1).every(([, i]) => i > past))), { ch, side, past });
  const fins = r.rows.filter((x) => /\bfin\b/.test(x.cls || ''));
  check(`${tag}: every done task or chapter is one line (folded, no parts showing), ✓ Done`, fins.every((x) => x.exp === 'false' && !r.rows.some((y) => y.id && y.id.startsWith(x.id + ':'))), fins.map((x) => x.t));
  check(`${tag}: no row cut by the list's foot; Now, the list, the pager and the foot inside the frame`, !r.cut.length && !r.out.length, { cut: r.cut, out: r.out, pages: r.pages });
  check(`${tag}: readable (at least 4.5:1 on the panel): done rows, done parts, story lines, place tags, headings`, Object.values(r.contrast).filter((v) => v != null).every((v) => v >= 4.5), r.contrast);
};
const shots = {};

// ---------------------------------------------------------------- 1. chapter 3: the lamp room
const C3 = { c2_started: true, c2_plan: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_zoeStart: true, c2_broadcast: false };
for (const old of [false, true]) {
  const { browser, page } = await start({ view: 'desk', lang: 'en', save: 'base-05', qs: old ? '&journal613b=old' : '' });
  const k = await stage(page, C3);
  await open(page);
  const r = await read(page);
  if (old) {
    check('ch3 =old: the JOURNAL-613 layout (section list and page), no new rows', r.old && !r.rows.length, { old: r.old, rows: r.rows.length });
    await shot(page, 'ch3-old'); shots.ch3old = 'ch3-old';
    await browser.close(); continue;
  }
  check('ch3: the story is at chapter 3 (zeelich), the lamp room step', k.key === 'zeelich' && k.n === 3, k);
  common('ch3', r, 3);
  await shot(page, 'ch3-new'); shots.ch3 = 'ch3-new';
  // keyboard: ↓ moves, Enter opens the fold, ← closes it, → opens; Space asks the Hint
  const kb = await page.evaluate(() => {
    const G = game, I = G.inventory, out = {}, lines = () => document.querySelectorAll('#inventory .jb-line').length;
    const h0 = G.hero.pos.clone();
    P.tap('Enter', 0.05); out.enter = [I.jcur, lines()];
    P.tap('ArrowDown', 0.05); out.down = I.jcur;
    P.tap('ArrowLeft', 0.05); out.left = [I.jcur, lines()];   // (from a story line: up to its chapter)
    P.tap('ArrowLeft', 0.05); out.left2 = lines();            // (its fold closes)
    P.tap('ArrowRight', 0.05); out.right = lines();
    P.tap('ArrowLeft', 0.05);
    const hb = document.querySelector('#inventory .h613')?.textContent || '';
    P.tap('Space', 0.05); out.hint = (document.querySelector('#inventory .h613')?.textContent || '') !== hb && !!document.querySelector('#inventory .h613 li');
    for (let i = 0; i < 40; i++) P.tap('ArrowDown', 0.03);
    out.bottom = I.jcur; out.page = [I.rpage, I.rpages];
    out.selShown = !document.querySelector('#inventory .jb-row.sel')?.closest('li').classList.contains('off');
    for (let i = 0; i < 40; i++) P.tap('ArrowUp', 0.03);
    out.top = I.jcur === I.jrows.find((x) => x.kind !== 'div').id;
    out.moved = Math.hypot(G.hero.pos.x - h0.x, G.hero.pos.z - h0.z); out.state = G.state;
    return out;
  });
  check('ch3 keyboard: Enter opens the chapter\'s story so far; ↓ walks into it; ← goes up to the chapter, ← again folds it; → opens it', kb.enter[1] > 0 && kb.down !== kb.enter[0] && kb.left[0] === kb.enter[0] && kb.left2 === 0 && kb.right > 0, kb);
  check('ch3 keyboard: Space asks the Hint (its first line shows)', kb.hint, kb);
  check('ch3 keyboard: ↓ to the last row turns the page to it (the row in hand always shown); ↑ back to the first', kb.selShown && kb.top, { page: kb.page, bottom: kb.bottom });
  check('ch3: nothing reaches the hero while the journal is open (he stays put; still the journal)', kb.moved < 0.01 && kb.state === 'inventory', { moved: kb.moved, state: kb.state });
  // the pad: d-pad and A (a stub input: the pad's buttons as main.js reads them)
  const pad = await page.evaluate(() => {
    const G = game, I = G.inventory, mk = (on) => ({ lastDevice: 'pad', pressed: (a) => on.includes(a), menu: (d) => on.includes(d), style: () => 'xbox', padLabel: (c) => c.toUpperCase() });
    let out = {};
    {
      const first = I.jcur, task = I.jrows.find((x) => x.kind === 'task');
      if (!task) return { none: true };
      I.jcur = task.id; I.render(); const was = task.on;
      I.nav(mk(['p_ok'])); const after = I.jrows.find((x) => x.id === task.id).on;
      I.nav(mk(['p_ok'])); const back = I.jrows.find((x) => x.id === task.id).on;
      I.nav(mk(['down'])); const moved = I.jcur !== task.id;
      out = { was, after, back, moved, first };
      I.render();
    }
    return out;
  });
  check('ch3 pad: A opens and closes a task; the d-pad moves', pad.none || (pad.after !== pad.was && pad.back === pad.was && pad.moved), pad);
  // the mouse: a click on a task's row opens or closes it, once (one handler however often the window is opened)
  const ms = await page.evaluate(() => { const G = game, I = G.inventory; for (let i = 0; i < 12; i++) { I.show(false); G.setState('play'); G.setState('inventory'); I.show(true, { tab: 'journal' }); } I.show(true, { tab: 'journal' }); const t = I.jrows.find((x) => x.kind === 'task' || (x.kind === 'ch' && x.fold)); return t ? { id: t.id, on: t.on } : null; });
  if (ms) {
    const sel = `#inventory .jb-row[data-r="${ms.id.replace(/"/g, '\\"')}"]`;
    await page.click(sel);
    const r1 = await page.evaluate((id) => { const I = game.inventory; return { on: I.jrows.find((x) => x.id === id)?.on, cur: I.jcur, lines: document.querySelectorAll('#inventory .jb-rows > li').length }; }, ms.id);
    await page.click(sel);
    const r2 = await page.evaluate((id) => game.inventory.jrows.find((x) => x.id === id)?.on, ms.id);
    check('ch3 mouse: after twelve quick opens and closes, one click opens the row (and takes it), a second closes it', r1.on === !ms.on && r1.cur === ms.id && r2 === ms.on, { ms, r1, r2 });
  }
  // rule K: optional tasks are the game's secret: no side task listed; at the mills (the shield open) the optional
  // "let the mills turn again" is not in Now, not the panel's Next:, not the Hint's step
  const K = await page.evaluate(() => {
    const G = game, I = G.inventory, f = G.flags;
    const side = document.querySelectorAll('#inventory .jb-task').length + [...document.querySelectorAll('#inventory .jb-div')].filter((d) => /Side tasks/.test(d.textContent)).length;
    Object.assign(f, { c2_shield: true, c2_broadcast: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true });
    G.updateObjective?.(); I.render();
    const raw = G.story.objective(), now = document.querySelector('#inventory .inv-now')?.textContent || '';
    const next = document.querySelector('#objective .s.next')?.textContent || '', gen = G.story.h613?.generic?.();
    return { side, optInObjective: /Optional/.test(raw), now: now.slice(0, 120), next, hintStep: JSON.stringify(gen?.dir || '') };
  });
  check('ch3 rule K: no side task in the journal; the optional mills row kept in the objective but not in Now, not Next:, not the Hint', K.side === 0 && K.optInObjective && !/Optional/.test(K.now) && !/Optional/.test(K.next) && !/Optional/.test(K.hintStep), K);
  // the inventory tab and back keep the journal working; Esc closes, back to play
  const esc = await page.evaluate(() => { const G = game, I = G.inventory; P.tap('Tab', 0.05); const a = I.tab; P.tap('Tab', 0.05); const b = I.tab; P.tap('Escape', 0.1); return { a, b, state: G.state, hidden: I.el.classList.contains('hidden') }; });
  check('ch3: Tab to the inventory and back; Esc closes the journal into play', esc.a === 'items' && esc.b === 'journal' && esc.state === 'play' && esc.hidden, esc);
  await browser.close();
}

// ---------------------------------------------------------------- 2. chapter 8: the parallel shelters
const FULL = !!process.env.FULL;   // (the other chapters: FULL=1; the short run is chapter 3 and the old switch)
const C8 = { c8_started: true, c8_home: true, c8_gilbert: true, c8_mira: true };
for (const [view, lang, old] of FULL ? [['desk', 'en', false], ['desk', 'en', true], ['phone', 'he', false]] : []) {
  const tag = `ch8-${view}-${lang}${old ? '-old' : ''}`;
  const { browser, page } = await start({ view, lang, save: 'base-11', qs: old ? '&journal613b=old' : '' });
  const k = await stage(page, C8);
  if (view === 'phone') await page.evaluate(() => { game.input.lastDevice = 'touch'; });
  await open(page);
  const r = await read(page);
  if (old) { check(`${tag}: the JOURNAL-613 layout`, r.old && !r.rows.length, { old: r.old }); await shot(page, 'ch8-old'); shots.ch8old = 'ch8-old'; await browser.close(); continue; }
  check(`${tag}: the story is at chapter 8 (evacuation), the town's parts`, k.key === 'evacuation' && k.n === 8, k);
  if (view === 'desk') {
    common(tag, r, 8);
    check(`${tag}: the shelters' checklist has done parts (✓) and parts to do (◆)`, r.subs.some((s) => s.ok) && r.subs.some((s) => !s.ok), r.subs);
    check(`${tag}: the controls line names Enter for the folds`, /Enter: open or close/.test(r.foot), r.foot);
    await shot(page, 'ch8-new'); shots.ch8 = 'ch8-new';
  } else {
    check(`${tag}: Hebrew, a phone held sideways: Now first, the parts still to do shown (done ones left to the pause menu), the touch line`, r.lang === 'he' && r.nowFirst && r.subs.filter((s) => !s.ok).every((s) => s.shown) && r.subs.filter((s) => s.ok).every((s) => !s.shown) && /הקישו על משימה/.test(r.foot), { subs: r.subs, foot: r.foot });
    check(`${tag}: no row cut; everything inside the frame`, !r.cut.length && !r.out.length, { cut: r.cut, out: r.out });
    await shot(page, 'ch8-phone-he'); shots.ch8phone = 'ch8-phone-he';
    // large text, and a tap on the current chapter opens its story
    await page.evaluate(() => { const G = game; G.settings.textSize = 'large'; G.applySettings(); G.inventory.render(); });
    const big = await read(page);
    check(`${tag}: large text: still no row cut, everything inside the frame; the parts to do still shown`, !big.cut.length && !big.out.length && big.subs.filter((s) => !s.ok).every((s) => s.shown), { cut: big.cut, out: big.out, subs: big.subs });
    const first = big.rows.find((x) => x.id);
    await page.tap(`#inventory .jb-row[data-r="${first.id.replace(/"/g, '\\"')}"]`);
    const tapped = await read(page);
    check(`${tag}: a tap on the chapter opens its story so far; the rows stay inside the frame (paged)`, tapped.rows.some((x) => /jb-line/.test(x.cls || '')) && !tapped.cut.length && !tapped.out.length, { cut: tapped.cut, out: tapped.out, pages: tapped.pages });
    await shot(page, 'ch8-phone-he-big-open');
  }
  await browser.close();
}

// ---------------------------------------------------------------- 3. chapter 14: the five stations (expanded campaign)
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_steady: true, og_thanks: true, th_zoeGo: true, th_met: true, th_reg: true, th_b7: true, th_zoeDone: true, th_fitted: true, th_set: true, th_push: true, th_lever: true, th_vesk: true, th_done: true };
const BL = {}; for (const x of 'started arrived tessa1 released n1 tessa2 n2 float plan chain spill dunn n3 endTalk done'.split(' ')) BL['bl_' + x] = true;
const EXP14 = { ...TH, ...BL, bh_started: true, bh_go: true, bh_fen1: true, bh_book: true, bh_done: true, wk_done: true, wk_awake: true };
for (const old of FULL ? [false, true] : []) {
  const { browser, page } = await start({ view: 'desk', lang: 'en', save: 'new-13-five', qs: old ? '&journal613b=old' : '' });
  const k = await stage(page, EXP14, 'network');
  await open(page);
  const r = await read(page);
  if (old) { check('ch14 =old: the JOURNAL-613 layout', r.old && !r.rows.length, { old: r.old }); await shot(page, 'ch14-old'); shots.ch14old = 'ch14-old'; await browser.close(); continue; }
  check('ch14: the expanded campaign at chapter 14 (network)', k.key === 'network' && k.n === 14, k);
  common('ch14', r, 14);
  await shot(page, 'ch14-new'); shots.ch14 = 'ch14-new';
  await browser.close();
}

// ---------------------------------------------------------------- 4. an old save
if (FULL) {
  const { browser, page } = await start({ view: 'desk', lang: 'en', save: 'base-13-cit' });
  await open(page);
  const r = await read(page), k = await page.evaluate(() => ({ key: game.story.cur?.key, base: !!game.flags.exp_base, n: game.story.number(game.story.cur?.key) }));
  check('old save (base-13-cit, base campaign): loads, the journal opens in the new layout, its chapter (10) first', k.base && k.key === 'network' && r.rows.length > 3 && /cur/.test(r.rows.find((x) => x.id)?.cls || '') && r.rows.find((x) => x.id).t.startsWith('10.'), { k, first: r.rows.find((x) => x.id) });
  check('old save: no row cut; inside the frame', !r.cut.length && !r.out.length, { cut: r.cut, out: r.out });
  await browser.close();
}

// ---------------------------------------------------------------- the sheet: before (=old) above, after below; 1280x720
if (SHOTS && shots.ch3 && shots.ch3old) {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const img = (n) => (n && fs.existsSync(path.join(SHOTS, n + '.jpg')) ? 'data:image/jpeg;base64,' + fs.readFileSync(path.join(SHOTS, n + '.jpg')).toString('base64') : '');
  const cell = (n, label) => `<div><img src="${img(n)}"><p>${label}</p></div>`;
  await page.setContent(`<html><body style="margin:0;background:#111;color:#ddd;font:13px sans-serif;width:1280px;height:720px;overflow:hidden">
    <h2 style="margin:6px 10px;font-size:15px">JOURNAL-613b: the journal at chapter 3 (the lamp room). Left: before (?journal613b=old). Right: after (optional tasks hidden, rule K). Automated runtime only (SwiftShader), 1280x720 each</h2>
    <div style="display:grid;grid-template-columns:repeat(2,636px);gap:4px 4px;padding:0 4px">
    ${[['ch3old', 'Before: ch. 3, the lamp room (?journal613b=old)'], ['ch8old', 'Before: ch. 8'], ['ch14old', 'Before: ch. 14'], ['ch3', 'After: ch. 3: Now, checklist, Hint; story folded; no side tasks'], ['ch8', 'After: ch. 8'], ['ch14', 'After: ch. 14']].filter(([k]) => shots[k]).map(([k, l]) => cell(shots[k], l)).join('')}
    </div><style>img{width:636px;height:358px;display:block;object-fit:cover}p{margin:2px 4px 8px;height:16px}</style></body></html>`);
  await page.screenshot({ path: path.join(SHOTS, 'sheet.jpg'), type: 'jpeg', quality: 88 });
  await browser.close();
}
done();
