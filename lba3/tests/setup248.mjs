// SETUP-248 (P248): the Quick Setup screen at the start of a new game, behind ?setup248=1 (off by default).
//   A  a fresh profile with the switch (?nocine): New Game shows it once, over the house as control comes back (the
//      world waits, held keys do nothing); every row by keys and by clicks applies the very setting Settings edits and
//      Settings shows it; Hebrew text, the page left to right; the device's keys and glyphs and the menu key; Use
//      Defaults; Settings → Quick Setup → Back (×5) with the selection restored; the pad (d-pad, A, B); a second New
//      Game does not show it; the choices kept after a reload
//   B  a fresh profile WITHOUT the switch: no screen, no Settings button, nothing stored for it; then the same profile
//      (settings stored, as a player from before) WITH the switch: New Game never shows it
//   C  a fresh profile with the switch and the real opening film: nothing over the film; skipped by holding E, the
//      screen comes after it, and the E held does not press anything on it
// ONLY=A|B|C (default ABC); SHOTS=dir: the screen in English and Hebrew, keyboard and pad (tools: the sheet is made from them)
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
const ONLY = process.env.ONLY || 'ABC', SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const SET_KEY = 'sunshard_settings_v1';
const shownList = (ev) => ev(() => [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').map((e) => e.id));

if (ONLY.includes('A')) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  const step = (s) => ev((s) => game.step(s), s);
  const key = async (k, s = 0.05) => { await page.keyboard.press(k); await step(s); };
  const st = () => ev(() => ({ state: game.state, screen: game.screen, sel: game.menuSel, selRow: document.querySelector('#setup .sel')?.dataset.su || document.querySelector('#setup .sel')?.dataset.act, s: { lang: game.settings.lang, textSize: game.settings.textSize, controls: game.settings.controls, camera: game.settings.camera, camDist: game.settings.camDist, autoControls: game.settings.autoControls, padGlyphs: game.settings.padGlyphs } }));
  // the value Settings' own chip shows for a setting (the one source of truth)
  const inSettings = (k) => ev((k) => document.querySelector(`#settings .seg[data-setting="${k}"] button.on`)?.dataset.v, k);
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, timeout: 180000 }); };
  // the screen's own layout: no option's words cut, nothing outside the window
  const fits = () => ev(() => {
    const el = document.querySelector('#setup'), bad = [];
    for (const e of el.querySelectorAll('button, .su-x, .su-label, h1, .su-sub')) {
      if (e.closest('.hidden') || e.offsetParent === null) continue;
      if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible') bad.push(['clip', e.dataset.v || e.dataset.dev || e.dataset.act || e.className, e.scrollWidth, e.clientWidth]);
      const r = e.getBoundingClientRect(); if (r.right > innerWidth + 1 || r.left < -1) bad.push(['out', e.className, Math.round(r.left), Math.round(r.right)]);
    }
    for (const b of el.querySelectorAll('.cards small')) if (b.offsetParent && b.scrollHeight > b.clientHeight + 1 && getComputedStyle(b).overflow === 'hidden') bad.push(['cut', b.textContent]);
    return bad;
  });
  const lastInView = () => ev(() => { const k = game.setup248.items().findIndex((e) => e.dataset.su === 'camDist'); game.menuSel = k; game.focusMenu(true); const p = document.querySelector('#setup .su-scroll').getBoundingClientRect(), r = document.querySelector('#setup [data-su="camDist"]').getBoundingClientRect(); const v = [Math.round(p.top), Math.round(p.bottom), Math.round(r.top), Math.round(r.bottom)]; game.menuSel = 0; game.focusMenu(true); return v; });
  const inView = (v) => v[2] >= v[0] - 1 && v[3] <= v[1] + 1;
  await open(page, '?nocine&setup248=1');
  const boot = await ev(() => ({ due: game.settings.setupDue, btn: !!document.querySelector('#settings .menu [data-act="su_open"]'), screen: !!document.querySelector('#setup') }));
  check('A: a fresh profile with the switch is due the Quick Setup; Settings has its button; the screen is built hidden', boot.due === 1 && boot.btn && boot.screen && JSON.stringify(await shownList(ev)) === '["title"]', boot);

  // ---- New Game: the screen as control comes back, once
  await menu(page, 'new');
  await ev(() => { game.testFreeze = true; game.step(0.1); });
  const a0 = await st();
  const a0b = await ev((K) => ({ hud: document.querySelector('#hud').classList.contains('busy'), room: game.room?.id, stored: JSON.parse(localStorage.getItem(K)), first: game.setup248.first, rows: game.setup248.items().map((e) => e.dataset.su || e.dataset.act) }), SET_KEY);
  check('A: New Game → the Quick Setup over the house (the world waits, the HUD hidden), the first row selected, marked seen as it opened', a0.state === 'pause' && a0.screen === 'setup' && a0.sel === 0 && a0.selRow === 'lang' && a0b.hud && a0b.room === 'house' && a0b.stored.setupSeen === 1 && a0b.stored.setupDue === undefined && a0b.first, { a0, a0b });
  check('A: the rows (keyboard): language, text size, device, movement, camera, distance, then Use Defaults and Start (no button names without a pad; no Free on the keyboard)', JSON.stringify(a0b.rows) === '["lang","textSize","dev","controls","camera","camDist","su_defaults","su_start"]' && await ev(() => document.querySelector('#setup .seg[data-setting="camera"] [data-v="free"]').classList.contains('hidden')), a0b.rows);
  check('A: the defaults are lit: English, Normal, Keyboard + mouse, Classic, Follow, Far', await ev(() => ['lang', 'textSize', 'controls', 'camera', 'camDist'].map((k) => document.querySelector(`#setup .seg[data-setting="${k}"] button.on`)?.dataset.v).join() + ',' + document.querySelector('#setup .su-dev button.on')?.dataset.dev) === 'en,normal,classic,follow,far,kbd');
  await shot('en-kbd');
  check('A: 960×540, English: nothing cut or outside the window', (await fits()).length === 0, await fits());
  const sc = await ev(() => { const p = document.querySelector('#setup .su-scroll'); return [p.scrollHeight, p.clientHeight]; });
  check('A: 960×540, keyboard, normal text: every row in view without scrolling', sc[0] <= sc[1] + 1, sc);
  // held keys do nothing to the world
  const p0 = await ev(() => [game.hero.pos.x, game.hero.pos.z]);
  await page.keyboard.down('KeyW'); await step(1.0); await page.keyboard.up('KeyW');
  await page.keyboard.down('ArrowUp'); await step(0.6); await page.keyboard.up('ArrowUp'); await step(0.1);
  const p1 = await ev(() => [game.hero.pos.x, game.hero.pos.z, game.state, game.screen]);
  check('A: keys held while it is up do not move Twinsen; it stays up', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1e-6 && p1[2] === 'pause' && p1[3] === 'setup', { p0, p1 });

  // ---- by keys: ↓ / ↑ between rows, ← → change the row's choice (applied at once)
  await ev(() => { game.menuSel = 0; game.focusMenu(); });
  await key('ArrowDown');
  const k0 = await st();
  await key('ArrowRight');
  const k1 = await ev(() => [game.settings.textSize, document.body.classList.contains('big-text')]);
  await key('ArrowLeft');
  const k2 = await ev(() => [game.settings.textSize, document.body.classList.contains('big-text')]);
  check('A: keys: ↓ selects Text Size, → Large (the page\'s large text at once), ← Normal again', k0.selRow === 'textSize' && k1[0] === 'large' && k1[1] && k2[0] === 'normal' && !k2[1], { k0, k1, k2 });
  await key('ArrowDown'); await key('ArrowDown');
  const k3 = await st();
  await key('ArrowRight');
  const k4 = await ev(() => [game.settings.controls, game.keyName('up'), game.settings.autoControls, document.querySelector('#setup [data-su="controls"] .su-x').textContent]);
  await key('Enter');
  const k5 = await ev(() => [game.settings.controls, game.keyName('up')]);
  check('A: keys: Movement → Modern (its keys: W A S D shown under it; Controls by Device off, as in Settings), Enter picks the next: Classic (the arrows)', k3.selRow === 'controls' && k4[0] === 'modern' && k4[1] === 'W' && k4[2] === 'off' && /W\s*A\s*S\s*D/.test(k4[3]) && k5[0] === 'classic' && k5[1] === '↑', { k3, k4, k5 });

  // ---- every row by a click: the very setting Settings edits
  const pickA = async (k, v) => { await page.click(`#setup .seg[data-setting="${k}"] button[data-v="${v}"]`); await step(0.05); };
  await pickA('camera', 'lba');
  const c1 = await ev(() => [game.settings.camera, game.camRig.mode]);
  await pickA('camDist', 'near');
  const c2 = await ev(() => [game.settings.camDist, game.camRig.isoMax, document.querySelector('#setup .su-cam').innerHTML.length]);
  await pickA('controls', 'modern');
  await pickA('textSize', 'xl');
  const c3 = await ev(() => [game.settings.controls, document.body.classList.contains('xl-text')]);
  check('A: clicks: Camera Fixed (the camera\'s mode at once), Distance Near, Movement Modern, Text Extra large: applied', c1[0] === 'lba' && c1[1] === 'lba' && c2[0] === 'near' && c2[2] > 100 && c3[0] === 'modern' && c3[1], { c1, c2, c3 });
  const same = {}; for (const k of ['camera', 'camDist', 'controls', 'textSize']) same[k] = await inSettings(k);
  check('A: Settings shows the same values (one source of truth)', same.camera === 'lba' && same.camDist === 'near' && same.controls === 'modern' && same.textSize === 'xl', same);
  check('A: Extra large text: nothing cut or outside the window', (await fits()).length === 0, await fits());
  const sv = await lastInView();
  check('A: Extra large text: the panel scrolls, and the selected last row is brought into view', inView(sv), sv);
  await shot('en-kbd-xl');
  await pickA('textSize', 'normal');
  // Hebrew: the screen's words in Hebrew, the page left to right
  await pickA('lang', 'he');
  const h1 = await ev(() => ({ lang: game.settings.lang, html: document.documentElement.lang, dir: document.documentElement.dir, h1: document.querySelector('#setup h1').textContent, start: document.querySelector('#setup [data-act="su_start"]').textContent, follow: document.querySelector('#setup [data-v="follow"] small').textContent, set: document.querySelector('#settings [data-act="su_open"]').textContent }));
  check('A: Hebrew: the language at once, the screen\'s and Settings\' words in Hebrew, the page stays dir=ltr', h1.lang === 'he' && h1.html === 'he' && h1.dir === 'ltr' && /[֐-׿]/.test(h1.h1 + h1.start + h1.follow + h1.set), h1);
  const ltr = await ev(() => { const x = (e) => Math.round(e.getBoundingClientRect().left); const row = document.querySelector('#setup [data-su="textSize"]'); return { chips: [...row.querySelectorAll('.seg button')].map(x), label: x(row.querySelector('.su-label')), body: x(row.querySelector('.su-body')), menu: [...document.querySelectorAll('#setup .su-menu button')].map((b) => [b.dataset.act, x(b)]) }; });
  check('A: Hebrew (HE-LTR): only the words turn: the label column left of the choices, Normal / Large / Extra large left to right, Use Defaults left of Start', ltr.chips[0] < ltr.chips[1] && ltr.chips[1] < ltr.chips[2] && ltr.label < ltr.body && ltr.menu[0][0] === 'su_defaults' && ltr.menu[0][1] < ltr.menu[1][1], ltr);
  await pickA('controls', 'modern');
  const hk = await ev(() => [...document.querySelectorAll('#setup [data-su="controls"] .su-x .su-keys kbd')].map((k) => [k.textContent, Math.round(k.getBoundingClientRect().left)]));
  check('A: Hebrew (HE-LTR): Modern\'s keys read W A S D left to right inside the Hebrew line', hk.map((k) => k[0]).join('') === 'WASD' && hk.every((k, i) => i === 0 || k[1] > hk[i - 1][1]), hk);
  // back to the defaults' look for the pictures
  await pickA('camera', 'follow'); await pickA('camDist', 'far'); await pickA('controls', 'classic');
  check('A: Hebrew: nothing cut or outside the window', (await fits()).length === 0, await fits());
  await shot('he-kbd');

  // ---- the device: Gamepad by a click: the pad's buttons named, the menu button, Button Names, Free offered
  await page.click('#setup .su-dev button[data-dev="pad"]'); await step(0.05);
  const d1 = await ev(() => ({ on: document.querySelector('#setup .su-dev button.on')?.dataset.dev, glyph: document.querySelector('#setup [data-dev="pad"] small kbd.pg')?.dataset.pg, free: !document.querySelector('#setup .seg[data-setting="camera"] [data-v="free"]').classList.contains('hidden'), names: !document.querySelector('#setup [data-su="padGlyphs"]').classList.contains('hidden'), move: document.querySelector('#setup [data-su="controls"] .su-x kbd.pg')?.dataset.pg, rows: game.setup248.items().map((e) => e.dataset.su || e.dataset.act), s: [game.settings.controls, game.settings.camera, game.settings.autoControls] }));
  check('A: Gamepad: the card lit, its Menu button as a glyph, the left stick named for moving, Button Names and the Free camera offered; Movement and Camera kept (picked by hand: Controls by Device off)', d1.on === 'pad' && d1.glyph === 'menu' && d1.move === 'ls' && d1.free && d1.names && d1.rows.includes('padGlyphs') && d1.s.join() === 'classic,follow,off', d1);
  await shot('he-pad');
  const pv = await lastInView();
  check('A: the pad\'s layout (one row more), Hebrew, 960×540: the selected last row is in view', inView(pv), pv);
  await pickA('padGlyphs', 'ps');
  const d2 = await ev(() => [game.settings.padGlyphs, document.querySelector('#setup [data-dev="pad"] small kbd.pg')?.textContent]);
  check('A: Button Names ✕ ○ □ △ (the setting, at once): the menu button reads Options', d2[0] === 'ps' && d2[1] === 'Options', d2);
  await pickA('lang', 'en');
  await shot('en-pad');
  check('A: English, gamepad: nothing cut or outside the window', (await fits()).length === 0, await fits());
  await pickA('padGlyphs', 'auto');
  await page.click('#setup .su-dev button[data-dev="kbd"]'); await step(0.05);
  await page.setViewportSize({ width: 640, height: 360 }); await step(0.1);
  const small = { fits: await fits(), last: await lastInView() };
  await shot('en-640');
  check('A: 640×360: nothing cut or outside the window, the panel scrolls and the selected last row is in view', small.fits.length === 0 && inView(small.last), small);
  await page.setViewportSize({ width: 960, height: 540 }); await step(0.1);
  // Use Defaults: the defaults back, the screen gone, play; the key that closed it does nothing in play
  await pickA('camera', 'lba'); await pickA('textSize', 'large');
  await page.click('#setup [data-act="su_defaults"]'); await step(0.1);
  const u1 = await st();
  const u2 = await ev(() => [document.body.classList.contains('big-text'), game.camRig.mode, document.querySelector('#hud').classList.contains('busy')]);
  check('A: Use Defaults: Follow, Far, Classic, Normal text, Controls by Device on, the language kept; back in play, the HUD back', u1.state === 'play' && u1.screen === null && u1.s.camera === 'follow' && u1.s.camDist === 'far' && u1.s.controls === 'classic' && u1.s.textSize === 'normal' && u1.s.autoControls === 'on' && u1.s.lang === 'en' && !u2[0] && u2[1] === 'follow' && !u2[2], { u1, u2 });
  const w = await ev(() => { const h = game.hero, x = h.pos.x, z = h.pos.z; window.P.holdFor(['ArrowUp'], 0.6); return Math.hypot(h.pos.x - x, h.pos.z - z); });
  check('A: in play after it: the arrows walk him', w > 0.2, w);

  // ---- from Settings (the pause menu's): its button opens it; Back returns with the button selected; ×5
  await key('Escape', 0.1); await page.click('#pause [data-act="settings"]'); await step(0.05);
  const descAt = await ev(() => { const k = game.settingsItems().findIndex((e) => e.dataset.act === 'su_open'); game.menuSel = k; game.focusMenu(); return [k, document.querySelector('#settings .set-desc').textContent, game.settingsItems().at(-1).dataset.act]; });
  check('A: Settings: Quick Setup is in the keys\' reach beside Back (Back still the last), its line under the panel', descAt[0] > 0 && /Camera, movement/.test(descAt[1]) && descAt[2] === 'back', descAt);
  await key('Enter', 0.4);
  const s1 = await ev(() => ({ screen: game.screen, first: game.setup248.first, sub: document.querySelector('#setup .su-sub').textContent, done: document.querySelector('#setup [data-act="su_start"]').textContent, stack: (game.menuStack || []).map((m) => m.id) }));
  check('A: Enter on it opens the Quick Setup as a child of Settings (Done, not Start)', s1.screen === 'setup' && !s1.first && s1.done === 'Done' && s1.stack.join() === 'pause,settings', s1);
  // keys: to Camera (row 5), → Fixed; Esc keeps it, back to Settings with Quick Setup selected; Settings shows Fixed
  for (let n = 0; n < 4; n++) await key('ArrowDown');
  const s2 = await st();
  await key('ArrowRight');
  await key('Escape', 0.1);
  const s3 = await ev(() => [game.screen, game.settings.camera, document.querySelector('#settings .sel')?.dataset.act, document.querySelector('#settings .seg[data-setting="camera"] button.on')?.dataset.v]);
  check('A: from Settings: ↓ to Camera, → Fixed; Esc keeps it and returns to Settings, Quick Setup still selected, Settings shows Fixed', s2.selRow === 'camera' && s3[0] === 'settings' && s3[1] === 'lba' && s3[2] === 'su_open' && s3[3] === 'lba', { s2, s3 });
  for (let n = 0; n < 5; n++) { await page.click('#settings [data-act="su_open"]'); await step(0.4); await key('Escape', 0.1); }
  const s4 = await ev(() => [game.screen, game.state, [...document.querySelectorAll('#setup')].length, document.querySelectorAll('#settings .menu [data-act="su_open"]').length, (game.menuStack || []).map((m) => m.id).join()]);
  check('A: Settings → Quick Setup → Back ×5: in Settings, one screen and one button, the stack as it was', s4[0] === 'settings' && s4[1] === 'pause' && s4[2] === 1 && s4[3] === 1 && s4[4] === 'pause', s4);

  // ---- the pad: d-pad between rows, A picks the next choice, B closes (back to Settings)
  await page.click('#settings [data-act="su_open"]'); await step(0.4);
  const pad = (i) => ev((i) => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad ||= { connected: true, id: 'test pad', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; window.__pad.connected = true; navigator.getGamepads = () => [window.__pad]; game.step(0.05); window.__pad.buttons[i] = btn(true); game.step(0.05); window.__pad.buttons[i] = btn(false); game.step(0.05); }, i);
  await pad(13);
  const g1 = await ev(() => [game.input.lastDevice, document.querySelector('#setup .su-dev button.on')?.dataset.dev, document.querySelector('#setup .sel')?.dataset.su, !document.querySelector('#setup [data-su="padGlyphs"]').classList.contains('hidden')]);
  await pad(13); await pad(13);   // (text size → device → button names)
  const g2 = await ev(() => document.querySelector('#setup .sel')?.dataset.su);
  await pad(0);
  const g3 = await ev(() => game.settings.padGlyphs);
  await pad(0); await pad(0);
  await pad(1);
  const g4 = await ev(() => [game.screen, game.settings.padGlyphs, document.querySelector('#settings .sel')?.dataset.act]);
  check('A: pad: the device in use switches the cards to Gamepad; d-pad ↓ moves between rows; A picks the next Button Names; B returns to Settings (Quick Setup selected)', g1[0] === 'pad' && g1[1] === 'pad' && g1[2] === 'textSize' && g1[3] && g2 === 'padGlyphs' && g3 === 'xbox' && g4[0] === 'settings' && g4[1] === 'auto' && g4[2] === 'su_open', { g1, g2, g3, g4 });
  await ev(() => { if (window.__pad) window.__pad.connected = false; navigator.getGamepads = () => []; game.input.lastDevice = 'kbd'; game.step(0.05); });
  await key('Escape', 0.1); await key('Escape', 0.1);

  // ---- a second New Game: not again; the choices kept after a reload
  await page.reload({ timeout: 180000 }); await open(page, '?nocine&setup248=1');
  const r1 = await ev(() => [game.settings.camera, game.settings.setupSeen, game.settings.setupDue, document.querySelector('#title .menu button.sel') !== null]);
  await menu(page, 'new');
  if (await ev(() => game.screen === 'confirmnew')) { await page.click('#confirmnew [data-act="newyes"]'); await page.waitForFunction(() => window.game && !game.preparing && (game.state === 'play' || game.state === 'pause'), null, { timeout: 300000 }).catch(() => {}); }
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const r2 = await ev(() => [game.state, game.screen, game.room?.id]);
  check('A: after a reload the choices are kept (Fixed) and a second New Game does not show it', r1[0] === 'lba' && r1[1] === 1 && r1[2] === undefined && r2[0] === 'play' && r2[1] === null, { r1, r2 });
  await browser.close();
}

if (ONLY.includes('B')) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine');
  const b0 = await ev((K) => ({ due: game.settings.setupDue, screen: !!document.querySelector('#setup'), btn: !!document.querySelector('[data-act="su_open"]'), items: game.settingsItems?.().length }), SET_KEY);
  await menu(page, 'new');
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const b1 = await ev((K) => [game.state, game.screen, game.room?.id, JSON.parse(localStorage.getItem(K)).setupDue, JSON.parse(localStorage.getItem(K)).setupSeen], SET_KEY);
  check('B: without the switch: no Quick Setup screen or Settings button, nothing stored for it, New Game goes straight to play', !b0.due && !b0.screen && !b0.btn && b1[0] === 'play' && b1[1] === null && b1[2] === 'house' && b1[3] === undefined && b1[4] === undefined, { b0, b1 });
  // the same profile (its settings stored: a player from before) with the switch: never shown on New Game
  await page.reload({ timeout: 180000 }); await open(page, '?nocine&setup248=1');
  const b2 = await ev(() => [game.settings.setupDue, !!document.querySelector('[data-act="su_open"]')]);
  await menu(page, 'new');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => window.game && !game.preparing && game.state === 'play', null, { timeout: 300000 }).catch(() => {});
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const b3 = await ev(() => [game.state, game.screen]);
  check('B: a player with settings from before, with the switch: Settings offers it, New Game never shows it', b2[0] === undefined && b2[1] && b3[0] === 'play' && b3[1] === null, { b2, b3 });
  await browser.close();
}

if (ONLY.includes('C')) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?setup248=1');
  await menu(page, 'new');
  // the film: wait for it to run (its start loads its cue), then watch a few seconds of it
  let c = null;
  for (let i = 0; i < 240; i++) { c = await ev(() => { game.step(0.1); return { state: game.state, cine: !!game.cine, setup: !document.querySelector('#setup').classList.contains('hidden') }; }); if (c.state === 'cinematic') break; await page.waitForTimeout(250); }
  let over = false;
  for (let i = 0; i < 20; i++) { const x = await ev(() => { game.step(0.1); return !document.querySelector('#setup').classList.contains('hidden') || game.screen === 'setup'; }); over ||= x; }
  check('C: the opening film runs with nothing over it', c?.state === 'cinematic' && !over, { c, over });
  // skipped by holding E (as a player does), the E still held a moment after
  await ev(() => window.P.holdFor(['KeyE'], 1.3));
  let r = null;
  for (let i = 0; i < 120; i++) { r = await ev(() => { game.step(0.05); return { state: game.state, screen: game.screen, cine: !!game.cine, lang: game.settings.lang, textSize: game.settings.textSize }; }); if (r.screen === 'setup' && !r.cine) break; await page.waitForTimeout(100); }
  await ev(() => window.P.holdFor(['KeyE'], 0.5));
  await page.waitForTimeout(400);   // (the skip's dip to black lifts on a 40 ms timer after the end state: cinematic.js complete)
  const r2 = await ev(() => ({ state: game.state, screen: game.screen, lang: game.settings.lang, textSize: game.settings.textSize, controls: game.settings.controls, fade: document.querySelector('#fade').classList.contains('on') }));
  check('C: after the film (skipped), the Quick Setup comes up as control comes back; E held does not change or close it', r?.screen === 'setup' && !r.cine && r2.state === 'pause' && r2.screen === 'setup' && r2.lang === 'en' && r2.textSize === 'normal' && r2.controls === 'classic' && !r2.fade, { r, r2 });
  if (SHOTS) { await page.waitForTimeout(700); await page.screenshot({ path: `${SHOTS}/film.png`, timeout: 180000 }); }
  await page.click('#setup [data-act="su_start"]'); await ev(() => game.step(0.1));
  const r3 = await ev(() => [game.state, game.screen, document.querySelector('#hud').classList.contains('busy')]);
  check('C: Start closes it keeping the choices: play, the HUD back', r3[0] === 'play' && r3[1] === null && !r3[2], r3);
  await browser.close();
}
done();
