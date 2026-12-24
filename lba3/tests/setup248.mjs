// SETUP-248 (P248): the Quick Setup screen at the start of a new game, on by default (?setup248=old: the game before
// it), shown BEFORE the opening film (the user, 1.12). These parts launch with the harness's skip off
// (launch({ setup248: true }): tests/lib/boot.mjs).
//   A  a fresh profile (?nocine): New Game shows it once, over the title's backdrop before anything of the game starts
//      (the title's state, music and camera; no room; the autosave untouched), Start selected; held keys do nothing;
//      every row by keys and by clicks applies the very setting Settings edits and Settings shows it; Hebrew text in an
//      LTR page; the device's keys and glyphs and the menu key; Use Defaults starts the game; Settings -> Quick Setup ->
//      Back (x5) with the selection restored; the pad (d-pad, A, B); the choices kept after a reload and a second New
//      Game does not show it
//   B  ?setup248=old: no screen, no Settings button, nothing stored for it; the same profile (settings stored, as a
//      player from before) on the default: New Game never shows it; the harness's skip: no screen, the button there
//   C  the real opening film: the screen comes before it (no film running under it); Hebrew and Extra large picked,
//      Start: the film's subtitles are Hebrew at Extra large; nothing over the film; skipped by holding E: play, no
//      screen after it
//   D  a quick Enter as it opens: nothing changed (the language English), the game starts; Esc on it: back to the
//      title menu (New Game selected), nothing started, the autosave as it was; New Game again: straight into the game
// MENU-296 (the user, 2.12): the default Quick Setup asks three things (tests/menus.mjs checks it); this suite checks the
// seven-row screen it replaced, kept under ?menu296=old, so every open() here adds that switch.
// ONLY=A|B|C|D (default ABCD); SHOTS=dir: the screen in English and Hebrew, keyboard and pad (tools: the sheet is made from them)
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
const { check, done } = checker();
const ONLY = process.env.ONLY || 'ABCD', SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const SET_KEY = 'sunshard_settings_v1';
const TITLE = (st) => st === 'title' || st === 'loading';   // (the title's own state: main.js runs both alike)
const shownList = (ev) => ev(() => [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').map((e) => e.id));

if (ONLY.includes('A')) {
  const { browser, page } = await launch({ setup248: true });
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
  await open(page, '?nocine&menu296=old');
  const boot = await ev(() => ({ due: game.settings.setupDue, btn: !!document.querySelector('#settings .menu [data-act="su_open"]'), screen: !!document.querySelector('#setup') }));
  check('A: a fresh profile (the default: on) is due the Quick Setup; Settings has its button; the screen is built hidden', boot.due === 1 && boot.btn && boot.screen && JSON.stringify(await shownList(ev)) === '["title"]', boot);

  // ---- New Game: the screen before anything of the game starts, once
  await menu(page, 'new');
  await ev(() => { game.testFreeze = true; game.step(0.1); });
  const a0 = await st();
  const a0b = await ev((K) => ({ room: game.room?.id || null, intro: !!game.story?.f?.intro, mood: game.audio.mood, title: !document.querySelector('#title').classList.contains('hidden'), stored: JSON.parse(localStorage.getItem(K)), first: game.setup248.first, rows: game.setup248.items().map((e) => e.dataset.su || e.dataset.act) }), SET_KEY);
  check('A: New Game -> the Quick Setup over the title\'s backdrop before the game (the title\'s state and music, no room, no story started, the title menu gone), Start selected, marked seen as it opened', TITLE(a0.state) && a0.screen === 'setup' && a0.selRow === 'su_start' && a0.sel === a0b.rows.indexOf('su_start') && a0b.room === null && !a0b.intro && a0b.mood === 'title' && !a0b.title && a0b.stored.setupSeen === 1 && a0b.stored.setupDue === undefined && a0b.first, { a0, a0b });
  check('A: the rows (keyboard): language, text size, device, movement, camera, distance, then Use Defaults and Start (no button names without a pad; no Free on the keyboard)', JSON.stringify(a0b.rows) === '["lang","textSize","dev","controls","camera","camDist","su_defaults","su_start"]' && await ev(() => document.querySelector('#setup .seg[data-setting="camera"] [data-v="free"]').classList.contains('hidden')), a0b.rows);
  check('A: the defaults are lit: English, Normal, Keyboard + mouse, Classic, Follow, Far', await ev(() => ['lang', 'textSize', 'controls', 'camera', 'camDist'].map((k) => document.querySelector(`#setup .seg[data-setting="${k}"] button.on`)?.dataset.v).join() + ',' + document.querySelector('#setup .su-dev button.on')?.dataset.dev) === 'en,normal,classic,follow,far,kbd');
  await shot('en-kbd');
  check('A: 960x540, English: nothing cut or outside the window', (await fits()).length === 0, await fits());
  const sc = await ev(() => { const p = document.querySelector('#setup .su-scroll'); return [p.scrollHeight, p.clientHeight]; });
  check('A: 960x540, keyboard, normal text: every row in view without scrolling', sc[0] <= sc[1] + 1, sc);
  // held keys that are no menu key (the attack K, Shift) do nothing to the world; the game has not started
  const p0 = await ev(() => [game.hero.pos.x, game.hero.pos.z]);
  await page.keyboard.down('KeyK'); await page.keyboard.down('ShiftLeft'); await step(1.0); await page.keyboard.up('KeyK'); await page.keyboard.up('ShiftLeft'); await step(0.1);
  const p1 = await ev(() => [game.hero.pos.x, game.hero.pos.z, game.state, game.screen, !!game.story?.f?.intro]);
  check('A: keys held while it is up do not move Twinsen or start anything; it stays up', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1e-6 && TITLE(p1[2]) && p1[3] === 'setup' && !p1[4], { p0, p1 });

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
  // ANSWERS-269 (the user 1.12): two distances here (Near, Far); a Medium chosen in Settings stays stored and is lit as
  // Far; a key press from it stores one of the two. The text setting is named Text Size, here and in Settings
  const cdA = await ev(() => { const lit = () => [...document.querySelectorAll('#setup .seg[data-setting="camDist"] button')].map((b) => b.dataset.v + (b.classList.contains('on') ? '*' : '')).join(); const two = lit(); game.settings.camDist = 'medium'; game.applySettings(); game.syncSettingsUI(); const med = [lit(), game.settings.camDist, document.querySelector('#settings .seg[data-setting="camDist"] button.on')?.dataset.v]; return { two, med }; });
  const cdK = await ev(() => { const k = game.setup248.items().findIndex((e) => e.dataset.su === 'camDist'); game.menuSel = k; game.focusMenu(true); return k; });
  await key('Enter');
  const cdB = await ev(() => game.settings.camDist);
  await pickA('camDist', 'near');
  const tsz = await ev(() => [document.querySelector('#setup [data-su="textSize"] .su-label').textContent, document.querySelector('#settings .set-row[data-hint="textSize"] .set-label')?.textContent || '']);
  check('A: Distance: two choices, Near and Far; a stored Medium (Settings\' third) lit as Far and kept, Settings still Medium; Enter from it: Near', cdA.two === 'near*,far' && cdA.med[0] === 'near,far*' && cdA.med[1] === 'medium' && cdA.med[2] === 'medium' && cdK >= 0 && cdB === 'near', { cdA, cdK, cdB });
  check('A: the text row is "Text Size" (Quick Setup and Settings), no "Subtitle Size"', tsz[0] === 'Text Size' && tsz[1] === 'Text Size', tsz);
  check('A: Extra large text: nothing cut or outside the window', (await fits()).length === 0, await fits());
  const sv = await lastInView();
  check('A: Extra large text: the panel scrolls, and the selected last row is brought into view', inView(sv), sv);
  await shot('en-kbd-xl');
  await pickA('textSize', 'normal');
  // Hebrew: the screen's words in Hebrew, the page left to right
  await pickA('lang', 'he');
  const h1 = await ev(() => ({ lang: game.settings.lang, html: document.documentElement.lang, dir: document.documentElement.dir, h1: document.querySelector('#setup h1').textContent, start: document.querySelector('#setup [data-act="su_start"]').textContent, follow: document.querySelector('#setup [data-v="follow"] small').textContent, set: document.querySelector('#settings [data-act="su_open"]').textContent }));
  check('A: Hebrew: the language at once, the screen\'s and Settings\' words in Hebrew, the page stays dir=ltr', h1.lang === 'he' && h1.html === 'he' && h1.dir === 'ltr' && /[֐-׿]/.test(h1.h1 + h1.start + h1.follow + h1.set), h1);
  const htsz = await ev(() => [document.querySelector('#setup [data-su="textSize"] .su-label').textContent, document.querySelector('#settings .set-row[data-hint="textSize"] .set-label').textContent]);
  check('A: Hebrew: the text row is "גודל הטקסט" (Quick Setup and Settings)', htsz[0] === 'גודל הטקסט' && htsz[1] === 'גודל הטקסט', htsz);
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
  const u3 = await ev(() => [game.room?.id, !!game.story?.f?.intro]);
  check('A: Use Defaults: Follow, Far, Classic, Normal text, Controls by Device on, the language kept; the game starts (?nocine: the house, play, the HUD there)', u3[0] === 'house' && u3[1] && u1.state === 'play' && u1.screen === null && u1.s.camera === 'follow' && u1.s.camDist === 'far' && u1.s.controls === 'classic' && u1.s.textSize === 'normal' && u1.s.autoControls === 'on' && u1.s.lang === 'en' && !u2[0] && u2[1] === 'follow' && !u2[2], { u1, u2, u3 });
  const w = await ev(() => { const h = game.hero, x = h.pos.x, z = h.pos.z; window.P.holdFor(['ArrowUp'], 0.6); return Math.hypot(h.pos.x - x, h.pos.z - z); });
  check('A: in play after it: the arrows walk him', w > 0.2, w);

  // ---- from Settings (the pause menu's): its button opens it; Back returns with the button selected; ×5
  await key('Escape', 0.1); await page.click('#pause [data-act="settings"]'); await step(0.05);
  const descAt = await ev(() => { const k = game.settingsItems().findIndex((e) => e.dataset.act === 'su_open'); game.menuSel = k; game.focusMenu(); return [k, document.querySelector('#settings .set-desc').textContent, game.settingsItems().at(-1).dataset.act]; });
  check('A: Settings: Quick Setup is in the keys\' reach beside Back (Back still the last), its line under the panel', descAt[0] > 0 && /camera, movement/i.test(descAt[1]) && descAt[2] === 'back', descAt);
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
  for (let n = 0; n < 5; n++) { await page.click('#settings [data-act="su_open"]', { timeout: 180000 }); await step(0.4); await key('Escape', 0.1); }
  const s4 = await ev(() => [game.screen, game.state, [...document.querySelectorAll('#setup')].length, document.querySelectorAll('#settings .menu [data-act="su_open"]').length, (game.menuStack || []).map((m) => m.id).join()]);
  check('A: Settings → Quick Setup → Back ×5: in Settings, one screen and one button, the stack as it was', s4[0] === 'settings' && s4[1] === 'pause' && s4[2] === 1 && s4[3] === 1 && s4[4] === 'pause', s4);

  // ---- the pad: d-pad between rows, A picks the next choice, B closes (back to Settings)
  await page.click('#settings [data-act="su_open"]', { timeout: 180000 }); await step(0.4);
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
  await page.reload({ timeout: 180000 }); await open(page, '?nocine&menu296=old');
  const r1 = await ev(() => [game.settings.camera, game.settings.setupSeen, game.settings.setupDue, document.querySelector('#title .menu button.sel') !== null]);
  await menu(page, 'new');
  if (await ev(() => game.screen === 'confirmnew')) { await page.click('#confirmnew [data-act="newyes"]'); await page.waitForFunction(() => window.game && !game.preparing && (game.state === 'play' || game.state === 'pause'), null, { timeout: 300000 }).catch(() => {}); }
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const r2 = await ev(() => [game.state, game.screen, game.room?.id]);
  check('A: after a reload the choices are kept (Fixed) and a second New Game does not show it', r1[0] === 'lba' && r1[1] === 1 && r1[2] === undefined && r2[0] === 'play' && r2[1] === null, { r1, r2 });
  await browser.close();
}

if (ONLY.includes('B')) {
  const { browser, page } = await launch({ setup248: true });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&setup248=old&menu296=old');
  const b0 = await ev((K) => ({ due: game.settings.setupDue, screen: !!document.querySelector('#setup'), btn: !!document.querySelector('[data-act="su_open"]'), items: game.settingsItems?.().length }), SET_KEY);
  await menu(page, 'new');
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const b1 = await ev((K) => [game.state, game.screen, game.room?.id, JSON.parse(localStorage.getItem(K)).setupDue, JSON.parse(localStorage.getItem(K)).setupSeen], SET_KEY);
  check('B: ?setup248=old: no Quick Setup screen or Settings button, nothing stored for it, New Game goes straight to play', !b0.due && !b0.screen && !b0.btn && b1[0] === 'play' && b1[1] === null && b1[2] === 'house' && b1[3] === undefined && b1[4] === undefined, { b0, b1 });
  // the same profile (its settings stored: a player from before) on the default: never shown on New Game
  await page.reload({ timeout: 180000 }); await open(page, '?nocine&menu296=old');
  const b2 = await ev(() => [game.settings.setupDue, !!document.querySelector('[data-act="su_open"]')]);
  await menu(page, 'new');
  if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => window.game && !game.preparing && game.state === 'play', null, { timeout: 300000 }).catch(() => {});
  await ev(() => { game.testFreeze = true; game.step(0.2); });
  const b3 = await ev(() => [game.state, game.screen]);
  check('B: a player with settings from before, on the default: Settings offers it, New Game never shows it', b2[0] === undefined && b2[1] && b3[0] === 'play' && b3[1] === null, { b2, b3 });
  await browser.close();
  // the harness's skip (every other suite: launch() without setup248): a fresh profile, no screen, the button there
  const H = await launch();
  await open(H.page, '?nocine');
  const h0 = await H.page.evaluate(() => [game.settings.setupDue, !!document.querySelector('#settings [data-act="su_open"]'), window.__setup248]);
  await menu(H.page, 'new');
  await H.page.evaluate(() => { game.testFreeze = true; game.step(0.2); });
  const h1 = await H.page.evaluate(() => [game.state, game.screen, game.room?.id]);
  check('B: the test harness\'s skip (window.__setup248 = \'skip\'): a fresh profile is not due it, the Settings button is there, New Game goes straight to the house', h0[0] === undefined && h0[1] && h0[2] === 'skip' && h1[0] === 'play' && h1[1] === null && h1[2] === 'house', { h0, h1 });
  await H.browser.close();
}

if (ONLY.includes('C')) {
  const { browser, page } = await launch({ setup248: true });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?menu296=old');
  await menu(page, 'new');
  await ev(() => { game.testFreeze = true; game.step(0.1); });
  // before the film: the screen, the title's state, no film loading or running under it
  let pre = null;
  for (let i = 0; i < 20; i++) { pre = await ev(() => { game.step(0.1); return { state: game.state, screen: game.screen, cine: !!game.cine, opening: !!game.story?.chapters?.[0]?.opening, mood: game.audio.mood }; }); if (pre.cine || !TITLE(pre.state)) break; }
  check('C: New Game -> the Quick Setup comes BEFORE the opening film: the title\'s state and music, no film started under it (2 s)', TITLE(pre.state) && pre.screen === 'setup' && !pre.cine && !pre.opening && pre.mood === 'title', pre);
  // Hebrew and Extra large, then Start (by the mouse); the film's subtitles take both
  await page.click('#setup .seg[data-setting="lang"] button[data-v="he"]'); await ev(() => game.step(0.05));
  await page.click('#setup .seg[data-setting="textSize"] button[data-v="xl"]'); await ev(() => game.step(0.05));
  await page.waitForTimeout(400);   // (past the screen's grace, wall clock and game clock both)
  await page.click('#setup [data-act="su_start"]'); await ev(() => game.step(0.1));
  let c = null;
  for (let i = 0; i < 240; i++) { c = await ev(() => { game.step(0.1); return { state: game.state, cine: !!game.cine, screen: game.screen }; }); if (c.state === 'cinematic') break; await page.waitForTimeout(250); }
  // the film's first subtitle with words in it (the film's own clock: steps of 0.1 s)
  let sub = null, over = false;
  for (let i = 0; i < 900 && !sub; i++) {
    const x = await ev(() => { game.step(0.1); const el = document.querySelector('#cine-sub'), t = el?.textContent?.trim() || ''; const shown = !!el && t && el.offsetParent !== null && getComputedStyle(el).opacity !== '0'; return { t, shown, setup: !document.querySelector('#setup').classList.contains('hidden') || game.screen === 'setup', xl: document.body.classList.contains('xl-text'), lang: game.settings.lang, fs: el ? parseFloat(getComputedStyle(el).fontSize) : 0, state: game.state }; });
    over ||= x.setup;
    if (x.shown && x.t.length > 3) sub = x;
    if (x.state !== 'cinematic') break;
  }
  check('C: the film runs after Start, nothing over it', c?.state === 'cinematic' && !over, { c, over });
  check('C: the film\'s subtitles take the choices made before it: Hebrew words, Extra large text', !!sub && /[֐-׿]/.test(sub.t) && sub.xl && sub.lang === 'he', sub);
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/film-he-xl.png`, timeout: 180000 });
  // skipped by holding E (as a player does): play, and the screen does not come again after it
  await ev(() => window.P.holdFor(['KeyE'], 1.3));
  let r = null;
  for (let i = 0; i < 160; i++) { r = await ev(() => { game.step(0.05); return { state: game.state, screen: game.screen, cine: !!game.cine }; }); if (r.state === 'play' && !r.cine) break; await page.waitForTimeout(100); }
  for (let i = 0; i < 20; i++) await ev(() => game.step(0.1));
  const r2 = await ev(() => ({ state: game.state, screen: game.screen, room: game.room?.id, lang: game.settings.lang, textSize: game.settings.textSize }));
  check('C: the film skipped by holding E: play in the house, no Quick Setup after the film, the choices kept', r?.state === 'play' && r2.state === 'play' && r2.screen === null && r2.room === 'house' && r2.lang === 'he' && r2.textSize === 'xl', { r, r2 });
  await browser.close();
}

if (ONLY.includes('D')) {
  // a quick Enter as it opens (the key that pressed New Game, or an impatient one): Start is selected, so the game
  // starts with the settings untouched; never the language row's next choice
  {
    const { browser, page } = await launch({ setup248: true });
    const ev = (f, a) => page.evaluate(f, a);
    await open(page, '?nocine&menu296=old');
    await ev(() => { game.menuSel = game.menuButtons().findIndex((b) => b.dataset.act === 'new'); game.focusMenu(); });
    await page.keyboard.press('Enter'); await ev(() => { game.testFreeze = true; game.step(0.05); });
    const d0 = await ev(() => [game.screen, game.state, document.querySelector('#setup .sel')?.dataset.act]);
    await page.keyboard.press('Enter'); await ev(() => game.step(0.05));   // (inside the grace: ignored)
    const d1 = await ev(() => [game.screen, game.settings.lang]);
    await ev(() => game.step(0.4));
    await page.keyboard.press('Enter'); await ev(() => game.step(0.2));
    const d2 = await ev(() => [game.state, game.screen, game.room?.id, game.settings.lang, game.settings.textSize, document.documentElement.lang]);
    check('D: Enter on New Game opens it on Start; an Enter at once is ignored (the grace); the next Enter starts the game, the language still English', d0[0] === 'setup' && TITLE(d0[1]) && d0[2] === 'su_start' && d1[0] === 'setup' && d1[1] === 'en' && d2[0] === 'play' && d2[1] === null && d2[2] === 'house' && d2[3] === 'en' && d2[4] === 'normal' && d2[5] === 'en', { d0, d1, d2 });
    await browser.close();
  }
  // Esc on it: back to the title menu, nothing started, the autosave as it was; New Game: straight into the game
  {
    const { browser, page } = await launch({ setup248: true });
    const ev = (f, a) => page.evaluate(f, a);
    await open(page, '?nocine&menu296=old');
    await ev(() => localStorage.setItem('lba3_save_v1', JSON.stringify({ v: 0, probe: 'kept' })));   // (a stand-in autosave: New Game asks first, and nothing may touch it before the game starts)
    await menu(page, 'new');
    const e0 = await ev(() => game.screen);
    if (e0 === 'confirmnew') { await page.click('#confirmnew [data-act="newyes"]'); await ev(() => game.step(0.1)); }
    const e1 = await ev(() => [game.screen, game.state]);
    await ev(() => game.step(0.4));
    await page.keyboard.press('Escape'); await ev(() => game.step(0.1));
    const e2 = await ev(() => [game.screen, game.state, document.querySelector('#title .sel')?.dataset.act, !!game.story?.f?.intro, game.room?.id || null, JSON.parse(localStorage.getItem('lba3_save_v1') || 'null')?.probe]);
    check('D: an autosave there: New Game asks first, yes -> the Quick Setup; Esc: back to the title menu (New Game selected), nothing started, the autosave untouched', e0 === 'confirmnew' && e1[0] === 'setup' && TITLE(e1[1]) && e2[0] === 'title' && TITLE(e2[1]) && e2[2] === 'new' && !e2[3] && e2[4] === null && e2[5] === 'kept', { e0, e1, e2 });
    await menu(page, 'new');
    if (await ev(() => game.screen === 'confirmnew')) { await page.click('#confirmnew [data-act="newyes"]'); }
    await page.waitForFunction(() => window.game && !game.preparing && game.state === 'play', null, { timeout: 300000 }).catch(() => {});
    await ev(() => { game.testFreeze = true; game.step(0.2); });
    const e3 = await ev(() => [game.state, game.screen, game.room?.id, game.settings.setupSeen]);
    check('D: New Game again: straight into the game (seen once), no second screen', e3[0] === 'play' && e3[1] === null && e3[2] === 'house' && e3[3] === 1, e3);
    await browser.close();
  }
}
done();
