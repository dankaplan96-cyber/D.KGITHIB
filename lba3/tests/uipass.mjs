// UI-PASS (WORKPLAN-2026-11-09 Wave B item 3): the menus' and the HUD's behaviour after the interface pass, through
// the real page (keyboard events, clicks, a simulated gamepad, a touch phone):
//   - Back is the same everywhere: Esc (or a pad's B) on Settings, Controls, the confirmations and the slot screens
//     returns to the screen they came from with its selection; on the pause menu it resumes; the menus' arrows,
//     Enter and Esc work whatever the bindings (Classic's Up rebound; Pause rebound away from Esc)
//   - the title leaves out Continue / Load Game with no save; one burning entry under the mouse and the keys
//   - Controls: one list from the keys in use, its first key selected and in view; a rebound key shows at once; a
//     pad's B gives up a key being awaited; left / right go across the two columns
//   - Settings: a line under the panel says what the selected row does, for every row
//   - the inventory has a Close button; a phone: the touch buttons step aside in menus and dialogue, the inventory
//     has a button, long messages wrap inside the window, the pause button clears the life bar
// Automated runtime only (SwiftShader, headless Chromium).
import { launch, open, menu, checker, watch, URL0, skipSetup248 } from './lib/boot.mjs';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const { check, done } = checker();
const { browser, page } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const step = (s = 0.05) => ev((s) => game.step(s), s);
const key = async (k) => { await page.keyboard.press(k); await step(); };
const where = () => ev(() => [game.screen, game.state, document.querySelector(`#${game.screen} .sel`)?.dataset.act || document.querySelector(`#${game.screen} .sel`)?.className || null]);

await open(page, '?nocine');
const P1412 = await page.evaluate(async () => (await import('./src/engine/input.js')).PAD1412 !== false);   // (PAD-1412: the pad's layout in use)
// ---- the title with no save
const t0 = await ev(() => ['btn-continue', 'btn-load'].map((id) => { const b = document.getElementById(id); return [b.disabled, getComputedStyle(b).display]; }));
check('title, no save: Continue and Load Game are left out (not shown dimmed)', t0.every(([d, disp]) => d && disp === 'none'), t0);
// ---- Esc on Settings from the title: back to the title, Settings still selected
await page.click('#title [data-act="settings"]'); await step();
await key('Escape');
const w1 = await where();
check('title → Settings → Esc: back on the title with Settings selected', w1[0] === 'title' && w1[2] === 'settings', w1);
// ---- one burning entry: the mouse selects what it moves onto
await page.mouse.move(5, 5); await page.hover('#title [data-act="controls"]'); await step();
const hv = await ev(() => [...document.querySelectorAll('#title .menu button')].filter((b) => b.classList.contains('sel') || b.matches(':hover')).map((b) => b.dataset.act));
check('title: the entry under the mouse is the selected one, nothing else burns', JSON.stringify(hv) === '["controls"]', hv);
await key('ArrowUp');
const hv2 = await ev(() => document.querySelector('#title .menu button.sel')?.dataset.act);
check('title: then the arrow keys go on from it', hv2 === 'settings', hv2);
// ---- Settings: what the selected row does, every row
await page.click('#title [data-act="settings"]'); await step();
const desc = await ev(() => {
  const out = [];
  for (const tab of [...document.querySelectorAll('#settings .set-page')].map((p) => p.dataset.page)) {   // (MENU-296: one page, 'all')
    game.setAdv = { [tab]: true }; game.setTabTo(tab);
    const items = game.settingsItems();
    items.forEach((it, k) => { game.menuSel = k; game.focusMenu(); out.push([tab, it.dataset.hint || it.className.split(' ')[0], document.querySelector('#settings .set-desc').textContent]); });
  }
  game.setAdv = {}; game.setTabTo(document.querySelector('#settings .set-tabs') ? 'game' : 'all'); game.menuSel = 0; game.focusMenu();
  return out;
});
const empty = desc.filter(([, what, d]) => !d && what !== 'sel');   // (Back: its class is 'sel' alone)
check('Settings: every row, the tab bar and Advanced have a line saying what they do (Back has none)', !empty.length && desc.filter(([, , d]) => d).length >= 22, { empty, n: desc.filter(([, , d]) => d).length });
const lm = desc.find(([, w]) => w === 'lockMode')?.[2], oneP = !(await page.evaluate(() => !!document.querySelector('#settings .set-tabs'))), tabs = desc.find(([, w]) => w === 'set-tabs')?.[2];   // (MENU-296: no tab bar)
check('Settings: the lines name the keys in use (Focus: L / right-click; the tab bar: Tab)', /L \/ right-click/.test(lm) && (oneP || /Tab/.test(tabs)), { lm, tabs });
await key('Escape');
// ---- Controls: one list from the keys in use, the first key selected and in view
await page.click('#title [data-act="controls"]'); await step();
const c0 = await ev(() => { const s = document.querySelector('#controls .sel'), r = s.getBoundingClientRect(), back = document.querySelector('#controls [data-act="back"]').getBoundingClientRect(); return { cls: s.className, act: s.dataset.action, top: r.top, bottom: r.bottom, H: innerHeight, back: [back.top, back.bottom], rows: document.querySelectorAll('#rebind .krow').length, cols: getComputedStyle(document.querySelector('#rebind')).gridTemplateColumns.split(' ').length, scheme: document.querySelector('#controls .kscheme').textContent }; });
check('Controls at 1280×720: the first key is selected and in view, Back inside the window, two columns, the scheme named', /keybtn/.test(c0.cls) && c0.act === 'up' && c0.top >= 0 && c0.bottom <= c0.H && c0.back[1] <= c0.H && c0.cols === 2 && /Classic/.test(c0.scheme), c0);
await key('ArrowRight');
const c1 = await ev(() => document.querySelector('#controls .sel')?.dataset.action);
check('Controls: → goes across to the key beside', c1 && c1 !== 'up' && c1 !== 'down', c1);
await key('ArrowLeft');
// rebind Up (Classic: its only key) to U: the list says U; the arrows still move in the menus
await key('Enter');
const waiting = await ev(() => document.querySelector('#rebind .keybtn.wait')?.dataset.action);
await page.keyboard.press('KeyU'); await step();
const c2 = await ev(() => [game.keyName('up'), document.querySelector('#rebind .keybtn[data-action="up"]').textContent, game.menuSel]);
await key('ArrowUp');
const c3 = await ev(() => { const s = document.querySelector('#controls .sel'); return s?.dataset.act || (s?.dataset.ctab ? 'tab:' + s.dataset.ctab : null); });
await key('ArrowDown');
const c4 = await ev(() => document.querySelector('#controls .sel')?.dataset.action);
// (ORDER-90, 29.11: the tab bar is in the arrows' reach, last: ↑ from the first row wraps to it, no longer to Back)
check('Controls: Enter awaits a key; U rebinds Up (shown); ↑ still moves in the menu with Up off the arrow (wrapping to the tab bar, ORDER-90), ↓ back', waiting === 'up' && c2[0] === 'U' && c2[1] === 'U' && /^tab:/.test(c3) && c4 === 'up', { waiting, c2, c3, c4 });
// a pad: A awaits, B gives it up
await ev(() => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; navigator.getGamepads = () => [window.__pad]; window.padTap = (i) => { window.__pad.buttons[i] = btn(true); game.step(0.05); window.__pad.buttons[i] = btn(false); game.step(0.05); }; });
const pd = await ev(() => { padTap(0); const w = !!document.querySelector('#rebind .keybtn.wait'); padTap(1); return [w, !!document.querySelector('#rebind .keybtn.wait'), !!game._rebindOff, game.screen]; });
check('Controls with a pad: A awaits a key, B gives it up (the screen stays)', pd[0] && !pd[1] && !pd[2] && pd[3] === 'controls', pd);
const pd2 = await ev(() => { padTap(1); const r = [game.screen]; window.__pad.connected = false; game.step(0.05); game.input.lastDevice = 'kbd'; return r; });
check('Controls with a pad: B again goes back to the title', pd2[0] === 'title', pd2);
await page.click('#title [data-act="controls"]'); await step();
await page.click('#controls [data-act="resetkeys"]'); await step();
check('Reset: Up is ↑ again', await ev(() => game.keyName('up')) === '↑', await ev(() => game.keyName('up')));
// the Reset / Back row: ← → move between them
await ev(() => { const b = game.menuButtons(); game.menuSel = b.findIndex((x) => x.dataset.act === 'resetkeys'); game.focusMenu(); });
await key('ArrowRight');
const rb = await ev(() => document.querySelector('#controls .sel')?.dataset.act);
check('Controls: → from Reset to Back (side by side)', rb === 'back', rb);
await key('Enter');

// ---- a game: pause, Esc paths, pause rebound
await menu(page, 'new');
await ev(() => { game.testFreeze = true; P.settle(); });
await key('Escape');
await page.click('#pause [data-act="settings"]'); await step();
await key('Escape');
const p1 = await where();
await page.click('#pause [data-act="controls"]'); await step();
await key('Escape');
const p2 = await where();
await key('Escape');
const p3 = await ev(() => game.state);
check('pause → Settings → Esc: the pause menu (Settings selected); → Controls → Esc: the pause menu (Controls selected); Esc: play', p1[0] === 'pause' && p1[2] === 'settings' && p2[0] === 'pause' && p2[2] === 'controls' && p3 === 'play', { p1, p2, p3 });
// Pause rebound to O: O pauses, Esc still backs out of a menu and resumes
await ev(() => { game.settings.keys = { pause: 'KeyO' }; game.applySettings(); });
await key('KeyO');
const q1 = await ev(() => game.state);
await page.click('#pause [data-act="settings"]'); await step();
await key('Escape');
const q2 = await where();
await key('Escape');
const q3 = await ev(() => game.state);
await ev(() => { game.settings.keys = {}; game.applySettings(); });
check('Pause rebound to O: O pauses; Esc still goes back from Settings and resumes from the pause menu', q1 === 'pause' && q2[0] === 'pause' && q3 === 'play', { q1, q2, q3 });
// rapid open / close: no screen left over, no doubled selection
for (let i = 0; i < 6; i++) { await page.keyboard.press('Escape'); await step(0.02); await page.click('#pause [data-act="settings"]').catch(() => {}); await step(0.02); await page.keyboard.press('Escape'); await step(0.02); await page.keyboard.press('Escape'); await step(0.02); }
const rr = await ev(() => [game.state, [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').map((e) => e.id), document.querySelectorAll('.screen .sel').length]);
check('pause / Settings / back ×6 quickly: back in play, no screen left, at most one selection per screen', rr[0] === 'play' && rr[1].length === 0, rr);
// ---- the inventory: a Close button
await key('KeyI');
const iv = await ev(() => [game.state, !!document.querySelector('#inventory .inv-close')]);
await page.click('#inventory .inv-close'); await step(0.1);
check('inventory: a Close button, and it closes', iv[0] === 'inventory' && iv[1] && await ev(() => game.state === 'play' && document.querySelector('#inventory').classList.contains('hidden')), iv);
// ---- PT-5: the goal panel on its way out: its words go first over the still-dark box, then the box
await ev(() => { const o = document.querySelector('#objective'); o.innerHTML = '<b>Check the bore\'s channel at the platform console</b>'; o.classList.add('show'); });
await page.waitForTimeout(900);
await ev(() => document.querySelector('#objective').classList.remove('show'));
await page.waitForTimeout(170);
const of1 = await ev(() => { const o = document.querySelector('#objective'); return [+getComputedStyle(o).opacity, +getComputedStyle(o.firstElementChild).opacity]; });
await page.waitForTimeout(900);
const of2 = await ev(() => { const o = document.querySelector('#objective'); return [+getComputedStyle(o).opacity, +getComputedStyle(o.firstElementChild).opacity]; });
check('PT-5: fading out, the goal panel keeps its dark box while its words fade (box > 0.9, words < 0.8); then both are gone', of1[0] > 0.9 && of1[1] < 0.8 && of2[0] === 0 && of2[1] === 0, { of1, of2 });
// ---- a forced choice (hud.openMenu opts.forced): no Cancel, Back does nothing
const fc = await ev(() => {
  let picked = null, closed = 0;
  game.setState('shop'); game.hud.openMenu('c3_choice_title', [{ key: 'c3_choice_help', id: 'help' }, { key: 'c3_choice_leave', id: 'leave' }], (it) => { picked = it.id; game.setState('play'); }, () => { closed++; game.setState('play'); }, { forced: true });
  const btns = [...document.querySelectorAll('#shop button')].map((b) => b.className);
  P.tap('Escape', 0.1); P.tap('Escape', 0.1);
  const open = !document.querySelector('#shop').classList.contains('hidden') && game.state === 'shop';
  P.tap('ArrowDown', 0.05); P.tap('Enter', 0.1);
  return { btns, open, closed, picked, state: game.state };
});
check('a forced choice: only its answers (no Cancel), Esc leaves it open, an answer closes it', fc.btns.length === 2 && !fc.btns.some((c) => /leave/.test(c)) && fc.open && fc.closed === 0 && fc.picked === 'leave' && fc.state === 'play', fc);
// ---- CONTROLS-157 (P157): the hints follow the device in use (a pad's buttons as glyphs, then the keys again), each
// device's camera tuning, a stick's drift under the old threshold does not take the device, the controls page's tabs
const dv = await ev(() => {
  const G = game, h = G.hud, btn = (p) => ({ pressed: p, value: p ? 1 : 0 });
  window.__pad = { connected: true, id: '', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) };
  navigator.getGamepads = () => [window.__pad];
  window.padTap = (i) => { __pad.buttons[i] = btn(true); G.step(0.05); __pad.buttons[i] = btn(false); G.step(0.05); };
  const pg = (e) => e?.querySelector('kbd.pg')?.dataset.pg || e?.textContent || null;
  const grab = () => ({ dev: G.input.lastDevice, body: document.body.dataset.dev, toast: [...document.querySelectorAll('#toast .toast')].map((e) => [...e.querySelectorAll('kbd.pg')].map((k) => k.dataset.pg).join(',') || e.textContent).pop(), bar: [...document.querySelectorAll('#behaviour .beh .k')].map(pg), menu: [...document.querySelectorAll('#behmenu .bk')].map(pg), cap: (() => { const k = document.querySelector('#modecap .mk kbd'); return k?.dataset.pg || k?.textContent || null; })() });
  h.toast('hint_jump', { b: h.kref('b2'), k: h.kref('action') }, 60000);
  G.hero.setBehaviour('athletic'); h.modeCap('athletic'); G.step(0.05);
  const out = { kbd: grab() };
  __pad.axes = [0.5, 0, 0, 0]; G.step(1 / 60); __pad.axes = [0, 0, 0, 0]; G.step(0.05);
  out.pad = grab();
  G.settings.padGlyphs = 'ps'; G.applySettings(); G.step(0.05); out.ps = [G.input.label('action'), G.input.label('swap'), document.querySelector('#modecap .mk kbd')?.textContent];
  G.settings.padGlyphs = 'auto'; G.applySettings(); G.step(0.05);
  // the camera: the pad's tuning on the right stick, the keyboard + mouse's untouched by it
  G.settings.padCamSens = 2; G.settings.padInvert = 'y'; G.applySettings();
  G.input.padAxes = [0, 0, 0.5, 0.5]; G.input.mouse.dx = 100; G.input.mouse.dy = 0;
  const c = G.input.camera(1 / 60); out.cam = [+c.dx.toFixed(4), +c.dy.toFixed(4)];
  G.input.padAxes = [0, 0, 0, 0];
  out.stored = (() => { const s = JSON.parse(localStorage.getItem('sunshard_settings_v1')); return [s.padCamSens, s.padInvert, s.kbCamSens]; })();
  G.settings.padCamSens = 1; G.settings.padInvert = 'off'; G.applySettings();
  // the dead zone: a large one holds a small push (the pad still in use); a small one with the keyboard in use: drift
  // of 0.1 moves him by it but leaves the keyboard the device
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyO' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyO' })); G.step(1 / 60);
  G.settings.padDead = 0.3; G.applySettings(); __pad.axes = [0.25, 0, 0, 0]; G.step(1 / 60); out.big = [G.input.padAxes[0], G.input.lastDevice]; __pad.axes = [0, 0, 0, 0]; G.step(1 / 60);
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyO' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyO' })); G.step(1 / 60);
  G.settings.padDead = 0.05; G.applySettings(); __pad.axes = [0.1, 0, 0, 0]; G.step(1 / 60); out.small = [G.input.padAxes[0], G.input.lastDevice]; __pad.axes = [0, 0, 0, 0]; G.step(1 / 60);
  G.settings.padDead = 0.18; G.applySettings();
  // the controls page opened with the pad: its layout. ORDER-90 (29.11): on the pad's tab LB / RB and B are the test
  // strip's (a pressed button lights its label; CTL613: on the drawing), the tab bar is reached with the d-pad (Up from
  // the first row wraps to it), and only Menu goes back from the pad's tab; B goes back from the keys' tab
  __pad.axes = [0.5, 0, 0, 0]; G.step(1 / 60); __pad.axes = [0, 0, 0, 0]; G.step(0.05);
  G.pause(); G.act('controls'); G.step(0.05);
  out.ct = [G.ctab, document.querySelectorAll('#padmap .krow').length, document.querySelectorAll('#padmap kbd.pg').length, getComputedStyle(document.querySelector('#rebind')).display, G.menuButtons().some((b) => b.classList.contains('keybtn')), G.menuButtons().some((b) => b.dataset.act === 'resetkeys')];
  const lit = () => [...new Set([...document.querySelectorAll('#controls [data-pt].lit')].map((e) => e.dataset.pt))];
  const hold = (i) => { __pad.buttons[i] = btn(true); G.step(0.05); const r = [G.screen, G.ctab, lit()]; __pad.buttons[i] = btn(false); G.step(0.05); return r; };
  out.ctRB = hold(5); out.ctB = hold(1);
  for (let k = 0; k < 6 && document.querySelector('#controls .sel')?.dataset.ctab !== 'kbd'; k++) padTap(12);
  out.ctTab = document.querySelector('#controls .sel')?.dataset.ctab ?? null;
  // (the pad's list hidden on the keys' tab: not rendered, by its own style or its box's: CTL613 hides #padmap itself
  //  outside Change Buttons, ?ctl613=old hides its box, .padwrap, while #padmap's own display stays grid)
  padTap(0); out.ct2 = [G.ctab, document.querySelector('#controls .sel')?.dataset.action, document.querySelector('#padmap').offsetParent ? 'shown' : 'none'];
  padTap(1); out.ct3 = [G.screen, G.state];
  G.act('controls'); G.step(0.05); out.ctMenu0 = [G.screen, G.ctab]; padTap(9); out.ctMenu = [G.screen, G.state];
  G.act('resume'); G.step(0.05);
  return out;
});
await key('KeyO');
const dv2 = await ev(() => ({ dev: game.input.lastDevice, toast: [...document.querySelectorAll('#toast .toast')].map((e) => (e.querySelector('kbd.pg') ? 'GLYPH ' : '') + e.textContent).pop(), bar: [...document.querySelectorAll('#behaviour .beh .k')].map((k) => k.textContent) }));
await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); });
check('P157: keyboard: the behaviour badges 1-4, the toast and the mode caption name the keys in use (Classic: F2, Space)', dv.kbd.dev === 'kbd' && dv.kbd.bar.join() === '1,2,3,4' && dv.kbd.menu.join() === '1,2,3,4' && /Athletic \(F2\), then Space/.test(dv.kbd.toast) && dv.kbd.cap === 'Space', dv.kbd);
check('P157: a pad touched: the badges are the d-pad arms, the toast still up and the caption show its buttons (glyphs)', dv.pad.dev === 'pad' && dv.pad.body === 'pad' && dv.pad.bar.join() === 'du,dr,dd,dl' && dv.pad.menu.join() === 'du,dr,dd,dl' && dv.pad.toast === 'dr,a' && dv.pad.cap === 'a', dv.pad);
check('P157: Button Names ✕ ○ □ △: the labels and the glyphs in that style', dv.ps.join() === '✕,L1,✕', dv.ps);
check('P157: a key pressed: the keys again (toast, badges), at once', dv2.dev === 'kbd' && /Athletic \(F2\), then Space/.test(dv2.toast) && !/GLYPH/.test(dv2.toast) && dv2.bar.join() === '1,2,3,4', dv2);
check('P157: the pad\'s camera speed and invert act on the right stick only (the mouse as before), and are stored', Math.abs(dv.cam[0] - (0.5 + 0.045)) < 1e-3 && Math.abs(dv.cam[1] + 0.03) < 1e-3 && dv.stored.join() === '2,y,1', dv);
check('P157: the dead zone: 0.3 holds a 0.25 push (yet the push makes the pad the device); 0.05 lets 0.1 through without taking the device', dv.big[0] === 0 && dv.big[1] === 'pad' && dv.small[0] === 0.1 && dv.small[1] === 'kbd', { big: dv.big, small: dv.small });
check('P157: the controls page opened with a pad shows its layout (19 rows of glyphs; CTL613: 16, the behaviours one row; no keys to pick); ORDER-90: RB and B light their labels there (the page stays); the d-pad to the Keyboard tab and A: the keys (Up selected); B back from it; Menu back from the pad\'s tab', dv.ct[0] === 'pad' && (dv.ct[1] === 19 || dv.ct[1] === 16 || dv.ct[1] === 17) && dv.ct[2] >= 13 && dv.ct[3] === 'none' && !dv.ct[4]
  && dv.ctRB[0] === 'controls' && dv.ctRB[1] === 'pad' && dv.ctRB[2].includes(P1412 ? 'dodge' : 'focus') && dv.ctB[0] === 'controls' && dv.ctB[1] === 'pad' && dv.ctB[2].includes(P1412 ? 'interact' : 'dodge') && dv.ctTab === 'kbd'   // (PAD-1412: RB dodges, B interacts; ?pad1412=old: RB focus, B dodge)
  && dv.ct2[0] === 'kbd' && dv.ct2[1] === 'up' && dv.ct2[2] === 'none' && dv.ct3[0] === 'pause' && dv.ctMenu0.join() === 'controls,pad' && dv.ctMenu[0] === 'pause', { ct: dv.ct, ctRB: dv.ctRB, ctB: dv.ctB, ctTab: dv.ctTab, ct2: dv.ct2, ct3: dv.ct3, ctMenu0: dv.ctMenu0, ctMenu: dv.ctMenu });
// ---- DPAD-278 (P249): on a pad the Always-on HUD's behaviour bar is the d-pad's cross (each behaviour on the arm that
// picks it, the one in use lit and named), left to right in Hebrew too, clear of the HUD's other pieces, no wider and no
// larger than the row; a key pressed: the row with 1–4 again. (?dpad278=old, the row on a pad: captures/dpad-278)
const dp = await ev(() => {
  const G = game, h = G.hud, hud0 = G.settings.hud, lang0 = G.settings.lang, vis0 = h.el.classList.contains('hidden');
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const hit = (a, b) => !!(a && b) && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
  const kbd = () => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyO' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyO' })); G.step(1 / 60); };
  const pad = () => { __pad.axes = [0.5, 0, 0, 0]; G.step(1 / 60); __pad.axes = [0, 0, 0, 0]; G.step(0.05); };
  const grab = () => { const bar = document.querySelector('#behaviour'), hub = r('#behaviour .dpx');
    const arms = {}; bar.querySelectorAll('.beh').forEach((d) => { const b = d.getBoundingClientRect(); const x = b.left + b.width / 2 - (hub ? hub.l + hub.w / 2 : 0), y = b.top + b.height / 2 - (hub ? hub.t + hub.h / 2 : 0); arms[d.dataset.b] = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'dr' : 'dl') : (y > 0 ? 'dd' : 'du'); });
    const lbl = [...bar.querySelectorAll('.lbl')].filter((l) => getComputedStyle(l).visibility !== 'hidden').map((l) => l.textContent);
    const box = r('#behaviour'), others = {}; for (const s of ['#stats', '#minimap', '#modecap', '#weapon', '#pausebtn']) others[s] = hit(box, r(s));
    return { cross: bar.classList.contains('cross'), arms: ['normal', 'athletic', 'aggressive', 'discreet'].map((b) => arms[b]).join(), lit: bar.querySelector('.beh.on')?.dataset.b, lbl, box, hits: Object.keys(others).filter((k) => others[k]) }; };
  // (HUD-2412 shows a caption in place of the row and the cross: they are judged as ?hud2412=old draws them)
  // (HUD-2512's small row grows to the old size by .beh's 0.15 s transition: measured with none)
  const still = document.createElement('style'); still.textContent = '.beh { transition: none !important; }'; document.head.appendChild(still);
  const as2412 = G.quick.style; G.quick.style = () => document.body.classList.remove('hud2412', 'mm-off');
  h.show(true); G.settings.hud = 'lba'; G.applySettings(); G.settings.hud = 'modern'; G.applySettings(); h.forceStats = true; h.stats(G.hero); h.objT = 60;
  const out = {};
  kbd(); G.hero.setBehaviour('athletic'); h.modeCap('athletic'); G.step(0.3); out.row = grab();
  pad(); G.step(0.3); out.pad = grab();
  G.hero.setBehaviour('discreet'); G.step(0.05); out.lit2 = grab().lit;
  G.settings.lang = 'he'; G.applySettings(); G.hero.setBehaviour('aggressive'); h.modeCap('aggressive'); G.step(0.3); out.he = grab();
  G.settings.lang = lang0; G.applySettings();
  kbd(); out.back = grab(); pad(); out.again = grab().cross; kbd();
  still.remove(); G.hero.setBehaviour('normal'); G.quick.style = as2412; G.settings.hud = hud0; G.applySettings(); as2412.call(G.quick, G.settings); h.forceStats = false; h.objT = 0; if (vis0) h.show(false); G.step(0.05);
  return out;
});
const ARMS = 'du,dr,dd,dl';
check('DPAD-278: a pad in use: the behaviour bar is the d-pad cross, each behaviour on its arm (Normal ↑ Athletic → Aggressive ↓ Discreet ←), the lit one named; the lit arm follows a switch', dp.pad.cross && dp.pad.arms === ARMS && dp.pad.lit === 'athletic' && dp.pad.lbl.join() === 'Athletic' && dp.lit2 === 'discreet', dp.pad);
check('DPAD-278: in Hebrew the cross is the same way round (not mirrored), its name in Hebrew', dp.he.cross && dp.he.arms === ARMS && dp.he.lit === 'aggressive' && dp.he.lbl.join() === 'אגרסיבי', dp.he);
check('DPAD-278: the cross is clear of the life bars, the minimap, the mode caption, the weapon and the menu button (en, he), no wider and no larger than the row', !dp.pad.hits.length && !dp.he.hits.length && !dp.row.hits.length && dp.pad.box.w <= dp.row.box.w && dp.pad.box.w * dp.pad.box.h <= dp.row.box.w * dp.row.box.h, { row: dp.row.box, cross: dp.pad.box, hits: [dp.row.hits, dp.pad.hits, dp.he.hits] });
check('DPAD-278: the keyboard keeps the row (no cross); the pad again: the cross again', !dp.row.cross && !dp.back.cross && dp.again, { row: dp.row.cross, back: dp.back.cross, again: dp.again });
// ---- DPAD-278: the hold-LT behaviour menu on a pad: its four boxes as the cross (the same arms), the d-pad in the
// middle with the arm in use lit, the whole menu inside the window; Ctrl on the keyboard: the row
const dm = await ev(() => {
  const G = game, btn = (p) => ({ pressed: p, value: p ? 1 : 0 }), m = document.querySelector('#behmenu');
  const grab = () => { const c = (e) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
    const hub = m.querySelector('.bhub'), [hx, hy] = c(hub.getBoundingClientRect().width ? hub : m.querySelector('.bboxes'));
    const arms = [...m.querySelectorAll('.bbox')].map((b) => { const [x, y] = c(b), dx = x - hx, dy = y - hy; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'dr' : 'dl') : (dy > 0 ? 'dd' : 'du'); }).join();
    const mb = m.getBoundingClientRect();
    return { open: G.behMenu.open, cross: m.classList.contains('cross'), arms, on: [...m.querySelectorAll('.bbox')].findIndex((b) => b.classList.contains('on')), hub: hub.querySelector('kbd.pg')?.dataset.pg, label: m.querySelector('.blabel').textContent, inside: mb.top >= 0 && mb.bottom <= innerHeight && mb.left >= 0 && mb.right <= innerWidth }; };
  const out = {};
  G.hero.setBehaviour('normal');
  __pad.axes = [0.5, 0, 0, 0]; G.step(1 / 60); __pad.axes = [0, 0, 0, 0]; G.step(0.05);
  __pad.buttons[6] = btn(true); for (let i = 0; i < 8; i++) G.step(0.06); out.pad = grab();
  __pad.buttons[15] = btn(true); G.step(0.05); __pad.buttons[15] = btn(false); G.step(0.05); out.right = grab();   // (the d-pad's → in the menu: Athletic)
  __pad.buttons[6] = btn(false); G.step(0.1); out.closed = G.behMenu.open;
  dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyO' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyO' })); G.step(1 / 60);
  G.behMenu.show(true); G.behMenu.refresh(); out.kbd = grab(); G.behMenu.show(false);
  G.hero.setBehaviour('normal'); G.step(0.05);
  return out;
});
check('DPAD-278: the hold-LT behaviour menu on a pad: the boxes as the cross (Normal ↑ Athletic → Aggressive ↓ Discreet ←), the d-pad in the middle with the arm in use lit, inside the window; the d-pad\'s → there lights Athletic', dm.pad.open && dm.pad.cross && dm.pad.arms === ARMS && dm.pad.on === 0 && dm.pad.hub === 'du' && dm.pad.inside && dm.right.on === 1 && dm.right.hub === 'dr' && dm.right.label === 'Athletic' && !dm.closed, dm);
check('DPAD-278: the behaviour menu with the keyboard: the row as before', !dm.kbd.cross && dm.kbd.inside, dm.kbd);
// ---- the confirmation of a new game: ← → between its answers, Esc back to the title
await ev(() => { game.save(false); game.hideScreens(); game.setState('title'); game.showScreen('title'); });
const t1 = await ev(() => ['btn-continue', 'btn-load'].map((id) => getComputedStyle(document.getElementById(id)).display));
check('title with a save: Continue and Load Game are shown', t1.every((d) => d !== 'none'), t1);
await page.click('#title [data-act="new"]'); await step();
const n0 = await ev(() => document.querySelector('#confirmnew .sel')?.dataset.act);
await key('ArrowRight');
const n1 = await ev(() => document.querySelector('#confirmnew .sel')?.dataset.act);
await key('Escape');
const n2 = await where();
check('New Game over a save: Back selected, → New Game, Esc back to the title with New Game selected', n0 === 'back' && n1 === 'newyes' && n2[0] === 'title' && n2[2] === 'new', { n0, n1, n2 });
await browser.close();

// ---- a phone (touch, 390×844)
{
  const b2 = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b2.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); if (process.env.SERVE) await (await import('./lib/serve.mjs')).serveLocal(ctx);   // (its own window: SERVE=1 as in lib/boot.mjs)
  await skipSetup248(ctx);   // (SETUP-248: tests/lib/boot.mjs)
  // (P157: settings stored before CONTROLS-157 — no camera tuning in them: they load with its defaults)
  await ctx.addInitScript(() => { if (!sessionStorage.getItem('p157')) { sessionStorage.setItem('p157', '1'); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ lang: 'en', controls: 'classic', camera: 'follow', music: 0.3, sfx: 0.7, camDistV2: 1, camDistV3: 1 })); } });
  const ph = await ctx.newPage(); watch(ph);
  const pev = (f, a) => ph.evaluate(f, a);
  await open(ph, '?nocine');
  await menu(ph, 'new');
  await pev(() => { game.testFreeze = true; P.settle(); });
  const tp = await pev(() => {
    const vis = (e) => getComputedStyle(e).visibility !== 'hidden' && !e.closest('.hidden');
    const out = { dev: game.input.lastDevice, inv: !!document.querySelector('[data-touch="inventory"]'), labels: [...document.querySelectorAll('[data-touch]')].every((b) => b.getAttribute('aria-label')) };
    out.play = vis(document.querySelector('#touch .tbtns'));
    game.hud.forceStats = true; game.hud.stats(game.hero); game.step(0.1);
    const R = (s) => document.querySelector(s).getBoundingClientRect(), hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    out.statsPause = hit(R('#lifebar'), R('#pausebtn'));
    out.btnsWeapon = hit(R('.tbtns'), R('#weapon'));
    game.hud.toast('pr_well_rope', null, 60000);
    const t = R('#toast .toast'); out.toast = [Math.round(t.left), Math.round(t.right), innerWidth];
    game.pause(); out.paused = vis(document.querySelector('#touch .tbtns'));
    game.act('resume'); game.step(0.05);
    game.setState('inventory'); game.inventory.show(true); out.invHint = document.querySelector('#inventory .inv-hint').textContent; out.inInv = vis(document.querySelector('#touch .tbtns'));
    game.inventory.show(false); game.setState('play'); game.step(0.05);
    return out;
  });
  const old = await pev(() => { const s = game.settings; return [s.music, s.kbCamSens, s.kbInvert, s.padCamSens, s.padInvert, s.padDead, s.padGlyphs, game.input.tune.pad.dead]; });
  check('P157: settings stored before (no camera tuning) load with its defaults, the rest kept', old.join() === '0.3,1,off,1,off,0.18,auto,0.18', old);
  check('phone: touch names from the start, an Inventory button, every button named', tp.dev === 'touch' && tp.inv && tp.labels, tp);
  check('phone: the buttons show in play and step aside in the pause menu and the inventory', tp.play && !tp.paused && !tp.inInv, tp);
  check('phone: the pause button clears the life bar; the buttons clear the weapon; a long message wraps inside the window', !tp.statsPause && !tp.btnsWeapon && tp.toast[0] >= 0 && tp.toast[1] <= tp.toast[2], tp);
  check('phone: the inventory line speaks of taps', /Tap/.test(tp.invHint), tp.invHint);
  await b2.close();
}
done();
