// UI-613: the interface says a thing once, its boxes do not meet, and nothing lies over the hero; what left the play
// screen is in the menu. Each configuration (a desktop window 1280x720, a phone held sideways 844x390 with touch; English
// and Hebrew) goes through the states of tests/lib/ui613.mjs: a new game at home, Citadel outdoors, a prompt, a
// conversation, a shop, then a late save (chapter 10) with its pause menu, settings, controls, save and load screens,
// the journal, the inventory and the Holomap. docs/lba-maturity/UI-613.md.
//   SERVE=1 node tests/ui613.mjs                       all four configurations
//   SERVE=1 CFG=phone-he,desk-en node tests/ui613.mjs  some of them
//   SERVE=1 QS='&ui613=old' node tests/ui613.mjs       the old interface: the old faults are back (the switch works)
//   SERVE=1 QS='&ui613b=old' node tests/ui613.mjs      part 2 (the user's yes to ask 1-3) off: those three are back
//     (QUERY=ui613b=old works the same)
// Automated runtime only (SwiftShader): boxes read off the page; nobody has played these states.
import { start, boxes, overlaps, overHero, heroBox, asTouch, smallTaps, saidTwice, STATES_NEW, STATES_LATE } from './lib/ui613.mjs';
import { checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const QS = (process.env.QS || '') + (process.env.QUERY ? '&' + process.env.QUERY : ''), OLD = /ui613=old/.test(QS), OLDB = /ui613b=old/.test(QS);
const CFG = (process.env.CFG || 'desk-en,desk-he,phone-en,phone-he').split(',');
const SAVE = 'base-13-cit';
// the Modern HUD on a phone: its minimap lay under the touch buttons and its behaviour row touched the stick (UI-613.md,
// "ask the user" 2). Part 2 fixed it; under ?ui613b=old it is judged apart (it must be back), never hidden
const KNOWN = OLDB ? { modern: /^#(behaviour|minimap) x (#stick|\.tbtns)/, modern_prompt: /^#(behaviour|minimap|modecap|prompt) x (#stick|\.tbtns|#prompt|#behaviour|#modecap)/ } : {};

for (const cfg of CFG) {
  const [view, lang] = cfg.split('-'), T = (s) => `${cfg}: ${s}`;
  const seen = {};
  for (const [states, save] of [[STATES_NEW, null], [STATES_LATE, SAVE]]) {
    let title = null;
    const { browser, page } = await start({ view, lang, save, qs: QS, onTitle: async (page) => { title = await page.evaluate(() => { const v = document.querySelector('#ver').getBoundingClientRect();
      return [...document.querySelectorAll('#title .disclaimer, #title .menu button, #title .logo > *')].filter((e) => { const g = document.createRange(); g.selectNodeContents(e); const r = g.getBoundingClientRect();   /* (the words' own box, not the full-width block's) */ return r.width && v.width && r.right > v.left && r.left < v.right && r.bottom > v.top && r.top < v.bottom; }).map((e) => e.className || e.textContent.trim()); }); } });
    if (save && view === 'phone') check(T(OLD ? 'old: the title\'s version line lies over the credits' : 'the title: the version line lies over nothing'), (title.length > 0) === OLD, title);
    const ev = (f, a) => page.evaluate(f, a);
    if (!save) check(T(OLD ? 'old: the switch is off (no body.ui613)' : 'the switch is on (body.ui613)'), (await ev(() => document.body.classList.contains('ui613'))) === !OLD);
    for (const [name, f] of Object.entries(states)) {
      await f(page); await asTouch(page);
      const B = await boxes(page); B.hero = await heroBox(page);
      B.dom = await ev(() => { const q = (s) => document.querySelector(s), vis = (e) => !!e && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).display !== 'none';
        return { next: q('#objective .s.next')?.textContent || '', head: q('#objective b')?.textContent || '', objShown: q('#objective').classList.contains('show'), pauseObj: q('#pause-objective').innerText, tip: q('#tip.show')?.innerText || '',
          toastVis: vis(q('#toast')) && q('#toast').children.length > 0, compass: !!q('#obj-compass.show'), mark: !!game.tutorial?.markAt, now: q('#inventory .inv-now')?.innerText || '',
          invOut: (() => { const p = q('#inventory .inv-panel')?.getBoundingClientRect(); if (!p || !p.width) return []; return [...document.querySelectorAll('#inventory .inv-close, #inventory .inv-hint, #inventory .inv-pager.on button')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.bottom > p.bottom + 1 || r.bottom > innerHeight + 1 || r.top < p.top - 1); }).map((e) => (e.className || e.tagName) + ' ' + Math.round(e.getBoundingClientRect().bottom) + '>' + Math.round(p.bottom)); })(),
          cutRows: (() => { const L = q('#inventory .inv-secs'); if (!L) return []; const b = L.getBoundingClientRect().bottom; return [...L.querySelectorAll('li:not(.off)')].filter((e) => e.getBoundingClientRect().bottom > b + 1).map((e) => e.textContent.trim().slice(0, 24)); })(),
          tipKeys: q('#tip.show .tkeys')?.textContent || '', prompt: q('#prompt.show')?.textContent.trim() || '', promptFor: game.promptFor ? game.promptFor.kind : '', modecap: !!q('#modecap.show'), mini: vis(q('#minimap')),
          mmRow: getComputedStyle(q('#settings .set-row[data-hint="minimap"]')).display !== 'none',   /* (its own rule: the row sits under More settings, folded) */
          menuH: [...document.querySelectorAll('.screen:not(.hidden) .menu button')].filter((b) => b.offsetParent && b.getBoundingClientRect().height > 1).map((b) => (String(b.className).split(' ').find((c) => /^slot/.test(c)) || 'button') + ' ' + Math.round(b.getBoundingClientRect().height)),
          set: (() => { const S = q('#settings'); if (!S || S.classList.contains('hidden')) return null; const pg = S.querySelector('.set-page.on'), chips = [...S.querySelectorAll('.set-page.on .seg button')].filter((b) => b.offsetParent);
            const r = (e) => e.getBoundingClientRect(), H = innerHeight, keep = pg.scrollTop; pg.scrollTop = pg.scrollHeight; const rows = [...pg.querySelectorAll('.set-row, .set-fold')].filter((e) => e.offsetParent), last = rows[rows.length - 1], lastIn = r(last).bottom <= r(pg).bottom + 1 && r(last).top >= r(pg).top - 1; pg.scrollTop = keep;
            return { minChip: Math.round(Math.min(...chips.map((b) => r(b).height))), chips: chips.length, scrolls: pg.scrollHeight > pg.clientHeight + 4, lastIn, desc: [r(S.querySelector('.set-desc')).top, r(S.querySelector('.set-desc')).bottom].map(Math.round), menu: [r(S.querySelector('.menu')).top, r(S.querySelector('.menu')).bottom].map(Math.round), H }; })(),
          menuOut: [...document.querySelectorAll('.screen:not(.hidden) .menu button')].filter((b) => getComputedStyle(b).display !== 'none' && (b.getBoundingClientRect().bottom > innerHeight + 1 || b.getBoundingClientRect().top < -1)).map((b) => b.textContent.trim()) }; });
      B.small = view === 'phone' ? await smallTaps(page) : [];
      // (part 2: Settings on the phone scrolls by a finger, not only by the keys: a real touch drag up the page)
      if (name === 'settings' && view === 'phone' && !OLD) {
        const g = await ev(() => { const r = document.querySelector('#settings .set-page.on').getBoundingClientRect(); return { x: Math.round(r.left + r.width * 0.2), y0: Math.round(r.bottom - 20), y1: Math.round(r.top + 30) }; });
        const cdp = await page.context().newCDPSession(page), tp = (type, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: g.x, y }] });
        await tp('touchStart', g.y0); for (let k = 1; k <= 8; k++) await tp('touchMove', g.y0 + (g.y1 - g.y0) * k / 8); await tp('touchEnd'); await page.waitForTimeout(400);
        B.drag = await ev(() => { const pg = document.querySelector('#settings .set-page.on'), s = pg.scrollTop; pg.scrollTop = 0; return { scrollTop: Math.round(s), max: pg.scrollHeight - pg.clientHeight, state: game.state, screen: game.screen }; });
        if (!OLDB) check(T('Settings on a phone held sideways: a finger dragged up the page scrolls it (Settings stays open)'), B.drag.scrollTop > 20 && B.drag.screen === 'settings', B.drag);
      }
      seen[name] = B;
      const play = B.state === 'play';
      if (OLD) continue;
      // (a message floats over an open overlay on purpose: the shop's "not enough kashes", an item's use in the inventory)
      if (OLDB && KNOWN[name] && view === 'phone') check(T(`old (ui613b): ${name}: the Modern HUD's minimap or row meets the touch controls again`), overlaps(B, 1).some((o) => KNOWN[name].test(o)), overlaps(B, 1));
      const ov = overlaps(B, 1).filter((o) => !(KNOWN[name] && view === 'phone' && KNOWN[name].test(o)) && !/^\.toast x (\.inv|\.frame|\.shop|#dialog)|^(\.inv\S*|\.frame|\.shop\S*|#dialog) x \.toast/.test(o));
      check(T(`${name}: no two interface boxes meet`), ov.length === 0, ov);
      if (name === 'journal' || name === 'inventory') check(T(`${name}: the panel's foot (hint, pages, Close) is inside its frame`), B.dom.invOut.length === 0, B.dom.invOut);
      if (name === 'journal') check(T('journal: no chapter in the list is cut by the page row'), B.dom.cutRows.length === 0, B.dom.cutRows);
      if (play) check(T(`${name}: nothing lies over the hero`), overHero(B, B.hero).length === 0, { over: overHero(B, B.hero), hero: B.hero });
      if (play) check(T(`${name}: nothing is said in two boxes at once`), saidTwice(B).length === 0, saidTwice(B));
      if (play) check(T(`${name}: one pointer at a time (no goal arrow while the opening's marker points)`), !(B.dom.compass && B.dom.mark), B.dom);
    }
    // a long message while the goal panel is up: it sits clear of the panel
    if (save) {
      await ev(() => { const G = game, H = G.hud; H.closeHolomap?.(); G.setState('play'); document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); H.objT = 5; G.step(0.05);
        H.toast('toast_saved'); H.toastEl.lastChild.textContent = 'W'.repeat(60); H._toastPlace?.(); G.step(0.05); });
      await page.waitForTimeout(800);   // (the panel's and the message's own way in, on the clock)
      const tp2 = await ev(() => { const H = game.hud; const o = document.querySelector('#objective').getBoundingClientRect(), r = H.toastEl.lastChild.getBoundingClientRect();
        return { shown: document.querySelector('#objective').classList.contains('show'), meet: r.right > o.left && r.left < o.right && r.top < o.bottom && r.bottom > o.top, obj: [o.left, o.top, o.right, o.bottom].map(Math.round), toast: [r.left, r.top, r.right, r.bottom].map(Math.round) }; });
      check(T(OLD ? 'old: a wide message lies over the goal panel' : 'a wide message sits clear of the goal panel'), tp2.shown && tp2.meet === OLD, tp2);
    }
    await browser.close();
  }
  const S = seen;
  // 1. the goal panel and the opening's step panel
  check(T(OLD ? 'old: at home the goal panel repeats the step panel ("Next:")' : 'at home the goal panel names the goal only; the step is in its own panel'), !!S.house.dom.tip && (S.house.dom.next !== '') === OLD, { head: S.house.dom.head, next: S.house.dom.next, tip: S.house.dom.tip });
  // 2. a step the headline already says
  check(T(OLD ? 'old: the late goal says its nearest step twice' : 'the late goal: the step its headline names is not said again'), !!S.late_play.dom.head && (S.late_play.dom.next !== '') === OLD, { head: S.late_play.dom.head, next: S.late_play.dom.next });
  // 3. nothing lost: the steps are whole in the pause menu and in the journal
  const steps = S.pause.dom.pauseObj.split('\n').filter(Boolean).length;
  check(T('the pause menu keeps the goal with every step'), steps >= 4 && S.pause.dom.pauseObj.includes(S.late_play.dom.head.slice(0, 20)), { steps, first: S.pause.dom.pauseObj.slice(0, 80) });
  check(T('the journal keeps the goal with every step'), S.journal.dom.now.split('\n').filter(Boolean).length >= 4, S.journal.dom.now.slice(0, 80));
  // 4. messages under the pause menu
  check(T(OLD ? 'old: a message shows through the pause menu' : 'messages step aside under the pause menu and its screens'), ['pause', 'settings'].every((n) => S[n].dom.toastVis === OLD) || (OLD && S.pause.dom.toastVis), { pause: S.pause.dom.toastVis, settings: S.settings.dom.toastVis });
  if (OLD && view === 'phone') check(T('old: the journal\'s list had an entry cut by its page row'), S.journal.dom.cutRows.length > 0, S.journal.dom.cutRows);
  // UI-613 part 2 (the user's yes to UI-613.md's ask 1 to 3)
  {
    // ask 1: beside Zoé in the opening the key is named once, in the prompt; the step panel keeps its goal
    const D = S.citadel_prompt.dom;
    check(T(OLDB ? 'old (ui613b): beside Zoé the step panel names the key the prompt names' : 'beside Zoé: the key named once, in the prompt; the step panel keeps its goal with no key line'), !!D.prompt && !!D.tip && D.promptFor === 'npc' && (D.tipKeys !== '') === OLDB, { prompt: D.prompt, tip: D.tip, keys: D.tipKeys });
    if (view === 'phone') {
      // ask 2: the Modern HUD on touch: no minimap, the row clear of the stick (and of the prompt and the caption)
      const M = S.modern.dom, MP = S.modern_prompt;
      check(T(OLDB ? 'old (ui613b): the Modern HUD on touch shows the minimap and Settings its row' : 'the Modern HUD on touch: no minimap; Settings\' Minimap row not shown'), M.mini === OLDB && S.settings.dom.mmRow === OLDB, { mini: M.mini, row: S.settings.dom.mmRow });
      if (!OLDB) {
        const bh = S.modern.boxes.find((b) => b.id === '#behaviour'), st = S.modern.boxes.find((b) => b.id === '#stick'), qb = S.modern.boxes.find((b) => b.id === '#quickbar');
        check(T('the HUD on touch: no behaviour row (HUD-2412: a caption for a moment); the six places right of the stick'), !bh && !!st && !!qb && qb.x >= st.x + st.w + 8, { row: bh, places: qb, stick: st });
        check(T('the Modern HUD on touch, beside somebody, a behaviour just switched: the prompt and the caption up, no two boxes meet'), !!MP.dom.prompt && MP.dom.modecap && overlaps(MP, 1).length === 0, { prompt: MP.dom.prompt, cap: MP.dom.modecap, ov: overlaps(MP, 1) });
      }
      // ask 3: Settings' choices 40 px high; the page scrolls, its last row reachable; the line and the buttons on the screen
      const Z = S.settings.dom.set;
      check(T(OLDB ? 'old (ui613b): Settings\' choices under 40 px on a phone held sideways' : 'Settings on a phone held sideways: every choice 40 px high or more'), !!Z && (Z.minChip >= 40) === !OLDB, Z);
      if (!OLDB) check(T('Settings on a phone held sideways: the page scrolls, its last row comes into view, the line and Back on the screen'), Z.scrolls && Z.lastIn && Z.desc[0] >= 0 && Z.menu[1] <= Z.H, Z);
      // and the pause menu's and the save screens' buttons no smaller than part 1 left them (36, 37 and 32 px)
      const hs = (n, re) => S[n].dom.menuH.filter((x) => re.test(x)).map((x) => +x.split(' ').pop());
      const reg = { pause: Math.min(...hs('pause', /^button/)), save: Math.min(...hs('savegame', /^slot /)), load: Math.min(...hs('loadgame', /^slot(-exp|-back)? /)) };
      check(T('the pause menu\'s and the save screens\' buttons not smaller than before (36, 37, 32 px)'), reg.pause >= 36 && reg.save >= 37 && reg.load >= 32, { reg, pause: S.pause.dom.menuH, save: S.savegame.dom.menuH, load: S.loadgame.dom.menuH });
    }
  }
  if (view === 'phone') {
    // 5. the phone held sideways
    const meets = (n, re) => overlaps(S[n]).filter((o) => re.test(o));
    check(T(OLD ? 'old: the step panel lies on the stick' : 'the step panel is clear of the stick'), (meets('house', /#tip x #stick|#stick x #tip/).length > 0) === OLD, overlaps(S.house));
    check(T(OLD ? 'old: the pause menu has buttons off the screen' : 'the pause menu: every button on the screen'), (S.pause.dom.menuOut.length > 0) === OLD, S.pause.dom.menuOut);
    const hb = S.citadel_prompt.hero, p = S.citadel_prompt.boxes.find((b) => b.id === '#prompt');
    check(T(OLD ? 'old: the prompt lies on the hero' : 'the prompt is under the hero, not on him'), !!p && (overHero(S.citadel_prompt, hb).includes('#prompt')) === OLD, { prompt: p, hero: hb });
    if (!OLD) {
      const tiny = Object.entries(S).flatMap(([n, B]) => B.small.filter((x) => !/input|range/.test(x) && Math.min(...x.match(/(\d+)x(\d+)$/).slice(1).map(Number)) < 28 && !/ "" /.test(x)).map((x) => n + ': ' + x));
      check(T('nothing to tap is under 28 px (the list of those under 40 px is printed)'), tiny.length === 0, tiny);
      console.log('NOTE', cfg, 'under 40 px:', JSON.stringify([...new Set(Object.values(S).flatMap((B) => B.small.map((x) => x.replace(/"[^"]*"/, '').replace(/\s+/g, ' '))))].slice(0, 40)));
      const km = overlaps(S.modern).filter((o) => KNOWN.modern.test(o));
      console.log('NOTE', cfg, 'Modern HUD on a phone (UI-613.md, ask the user 2):', JSON.stringify(km));
    }
  }
}
done();
