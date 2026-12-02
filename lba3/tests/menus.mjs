// Menus, pause, settings and input states, through the real page: clicks on the buttons and keyboard events
// (page.keyboard → the game's keydown/keyup listeners). Fresh browser profile (no saved settings, no save).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const { browser, context, page, errs } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const step = (s) => ev((s) => game.step(s), s);
const vis = (sel) => ev((sel) => { const e = document.querySelector(sel); return !!e && !e.classList.contains('hidden') && getComputedStyle(e).display !== 'none'; }, sel);
const shown = () => ev(() => [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').map((e) => e.id));

await open(page, '?nocine');
// ---- first launch: title, no save
check('first launch: the title menu is up, nothing else', JSON.stringify(await shown()) === '["title"]', await shown());
const cont = await ev(() => { const b = document.querySelector('#btn-continue'); return { disabled: b.disabled, hidden: b.classList.contains('hidden') || getComputedStyle(b).display === 'none' }; });
check('first launch: Continue is unavailable without a save', cont.disabled || cont.hidden, cont);
check('first launch: settings are the defaults (Classic controls, the Follow camera behind Twinsen, controls by device on: the user 31.10)', await ev(() => game.settings.controls === 'classic' && game.settings.camera === 'follow' && game.settings.autoControls === 'on'), await ev(() => game.settings));

// ---- settings and controls screens: open and close repeatedly
for (let i = 0; i < 5; i++) {
  await page.click('#title [data-act="settings"]'); await step(0.05);
  if (!(await vis('#settings'))) break;
  await page.click('#settings [data-act="back"]'); await step(0.05);
}
check('settings open/close ×5 from the title, back to the title', JSON.stringify(await shown()) === '["title"]', await shown());
for (let i = 0; i < 3; i++) { await page.click('#title [data-act="controls"]'); await step(0.05); await page.click('#controls [data-act="back"]'); await step(0.05); }
check('controls open/close ×3, back to the title', JSON.stringify(await shown()) === '["title"]', await shown());

// ---- keyboard navigation on the title (arrows move the selection, Enter presses)
await page.keyboard.press('ArrowDown'); await step(0.05); await page.keyboard.press('ArrowDown'); await step(0.05);
const sel = await ev(() => [...document.querySelectorAll('#title .menu button')].findIndex((b) => b.classList.contains('sel')));
check('title: the arrow keys move the selection', sel >= 1, sel);

// ---- the settings screen (SETTINGS-UI): four pages, every stored setting still there, a few rows per page
await page.click('#title [data-act="settings"]'); await step(0.05);
const layout = await ev(() => {
  const S = document.querySelector('#settings');
  const keys = [...S.querySelectorAll('[data-setting]')].map((e) => e.dataset.setting).concat([...S.querySelectorAll('[data-range]')].map((e) => e.dataset.range));
  const pages = {};
  for (const p of S.querySelectorAll('.set-page')) pages[p.dataset.page] = { shown: p.querySelectorAll(':scope > .set-row').length, advanced: p.querySelectorAll('.set-adv .set-row').length };
  return { keys: keys.sort(), pages, tabs: [...S.querySelectorAll('.set-tabs [data-tab]')].map((b) => b.textContent), open: game.setTab, sel: S.querySelector('.sel')?.className };
});
const KEYS = ['aimAssist', 'autoControls', 'autoTalk', 'camDist', 'camera', 'controls', 'difficulty', 'fps', 'hud', 'kbCamSens', 'kbInvert', 'lang', 'lockMode', 'minimap', 'music', 'padCamSens', 'padDead', 'padGlyphs', 'padInvert', 'padRumble', 'quality', 'sfx', 'shake', 'textSize', 'textSpeed', 'tips', 'visual', 'voice', 'voiceMode', 'weather'];   // (OPENING-TUT: Show control tips, on the Controls page; HE-TEXT: Language, first on the Game page)
check('settings: every stored setting has its control (SETTINGS-FEW: Edges, Resolution and the frame-rate limit removed)', JSON.stringify(layout.keys) === JSON.stringify(KEYS), layout.keys);
check('settings: four pages (Game, Controls, Display, Sound), at most 5 rows each before Advanced (Game: 5 since Dialogue Advances); opens on Game with the tabs selected', layout.tabs.join() === 'Game,Controls,Display,Sound' && Object.values(layout.pages).every((p) => p.shown <= 5) && layout.open === 'game' && /set-tabs/.test(layout.sel), layout);
// keyboard: → on the tabs turns the page, ↓ to Movement, → picks Modern (applied: Modern's keys), ← Classic again
await page.keyboard.press('ArrowRight'); await step(0.05);
await page.keyboard.press('ArrowDown'); await step(0.05);
const k0 = await ev(() => [game.setTab, document.querySelector('#settings .sel')?.querySelector('.seg')?.dataset.setting]);
await page.keyboard.press('ArrowRight'); await step(0.05);
const k1 = await ev(() => [game.settings.controls, game.keyName('up'), document.querySelector('#settings [data-hint="controls"] .set-hint').textContent]);
await page.keyboard.press('ArrowLeft'); await step(0.05);
const k2 = await ev(() => [game.settings.controls, game.keyName('up')]);
check('settings by keys: → turns to Controls, ↓ selects Movement, → Modern (WASD, its hint), ← Classic (arrows)', k0[0] === 'controls' && k0[1] === 'controls' && k1[0] === 'modern' && k1[1] === 'W' && /push/.test(k1[2]) && k2[0] === 'classic' && k2[1] === '↑', { k0, k1, k2 });
// Advanced by Enter on the fold; the free camera's hint names the keys in use
const foldAt = await ev(() => game.settingsItems().findIndex((e) => e.classList.contains('set-fold')));
for (let n = 1; n < foldAt; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
await page.keyboard.press('Enter'); await step(0.05);
const adv = await ev(() => [game.setAdv?.controls, [...document.querySelectorAll('#settings .set-page.on .set-adv .set-row')].every((r) => r.offsetParent !== null), document.querySelector('#settings .sel')?.classList.contains('set-fold')]);
await page.keyboard.press('Enter'); await step(0.05);
const adv2 = await ev(() => [game.setAdv?.controls, document.querySelector('#settings .set-page.on .set-adv').offsetParent === null]);
check('settings: Enter on Advanced opens it (its rows shown, the fold still selected) and closes it', adv[0] === true && adv[1] && adv[2] && adv2[0] === false && adv2[1], { foldAt, adv, adv2 });
// a slider by keys (Sound page), held → repeats
await page.click('#settings [data-tab="sound"]'); await step(0.05);
await page.keyboard.press('ArrowDown'); await step(0.05);
const m0 = await ev(() => game.settings.music);
await page.keyboard.press('ArrowLeft'); await step(0.05);
const m1 = await ev(() => [game.settings.music, game.audio.vol.music, document.querySelector('#settings [data-range="music"] + output').textContent]);
await page.keyboard.press('ArrowRight'); await step(0.05);
check('settings: ← / → step the music volume by 5 % (applied, the level shown)', Math.abs(m1[0] - (m0 - 0.05)) < 1e-9 && m1[1] === m1[0] && m1[2] === `${Math.round(m1[0] * 100)}%` && Math.abs(await ev(() => game.settings.music) - m0) < 1e-9, { m0, m1 });
// the mouse: hovering a row selects it (one highlight), a click on a chip sets the value
await page.click('#settings [data-tab="game"]'); await step(0.05);
await page.hover('#settings .seg[data-setting="textSize"] button[data-v="large"]'); await step(0.05);   // (HE-TEXT: Camera Shake went under the Game page's Advanced)
const hv = await ev(() => [document.querySelectorAll('#settings .sel').length, document.querySelector('#settings .sel .seg')?.dataset.setting]);
check('settings: the row under the mouse is the selected one (one highlight)', hv[0] === 1 && hv[1] === 'textSize', hv);

// ---- a setting changed in the menu is applied and kept after a reload
await page.click('#settings [data-tab="display"]');
await page.click('#settings .seg[data-setting="quality"] button[data-v="balanced"]');   // (MENU-295: Low / Balanced / High; no Medium chip)
await page.click('#settings [data-tab="game"]');
await page.click('#settings .seg[data-setting="textSpeed"] button[data-v="fast"]');
// (SETTINGS-FEW: the frame-rate limit, Edges and Resolution are no longer in Settings; FRAME-1's limit is set as code would)
await ev(() => { game.settings.fps = '30'; game.applySettings(); game.saveSettings?.(); });
const q1 = await ev(() => [game.settings.quality, game.settings.textSpeed, game.hud.textRate, game.settings.fps, Math.round(game.frameCapMs * 10) / 10, Math.round(game.renderer.budgetMs * 10) / 10]);
await page.click('#settings [data-act="back"]');
await page.reload({ timeout: 180000 }); await open(page, '?nocine');
await page.click('#title [data-act="settings"]'); await step(0.05);
const q2 = await ev(() => [game.settings.quality, game.settings.textSpeed, document.querySelector('#settings .seg[data-setting="quality"] button.on')?.dataset.v, game.settings.fps, document.querySelector('#settings .seg[data-setting="fps"] button.on')?.dataset.v, Math.round(game.frameCapMs * 10) / 10]);
await ev(() => { game.settings.fps = 'auto'; game.applySettings(); game.saveSettings?.(); });   // (back to no limit for the rest)
const q3 = await ev(() => [game.settings.fps, game.frameCapMs, Math.round(game.renderer.budgetMs * 10) / 10]);
await page.click('#settings [data-act="back"]'); await step(0.05);
check('settings: quality and text speed apply at once', q1[0] === 'balanced' && q1[1] === 'fast' && q1[2] === 95, q1);
check('settings: kept after relaunch, and the menu shows them', q2[0] === 'balanced' && q2[1] === 'fast' && q2[2] === 'balanced', q2);
check('settings: the frame-rate limit applies at once (30: 33.3 ms, the automatic resolution\'s budget too), is kept after relaunch, and Off clears it', q1[3] === '30' && q1[4] === 33.3 && q1[5] === 33.3 && q2[3] === '30' && q2[5] === 33.3 && q3[0] === 'auto' && q3[1] === 0 && q3[2] === 16.7, { q1, q2, q3 });

// ---- new game
await page.click('#title [data-act="new"]');
await ev(() => { game.testFreeze = true; P.settle(); });
check('New Game: in play, in the house, the title gone', await ev(() => game.state === 'play' && game.room?.id === 'house') && (await shown()).length === 0, await ev(() => P.state()));

// ---- pause: Esc opens it, the world stops, held keys don't leak, Esc resumes
await page.keyboard.press('Escape'); await step(0.1);
const p0 = await ev(() => [game.hero.pos.x, game.hero.pos.z, game.time]);
check('Esc pauses: the pause menu is up', await ev(() => game.state === 'pause') && await vis('#pause'), await ev(() => game.state));
await page.keyboard.down('ArrowUp'); await step(1.0); await page.keyboard.up('ArrowUp');
const p1 = await ev(() => [game.hero.pos.x, game.hero.pos.z]);
check('paused: holding Up does not move the hero', Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 1e-6, { p0, p1 });
await page.keyboard.press('Escape'); await step(0.1);
check('Esc again resumes, the menu is gone', await ev(() => game.state === 'play') && !(await vis('#pause')), await ev(() => game.state));
// rapid pause/resume
for (let i = 0; i < 20; i++) { await page.keyboard.press('Escape'); await step(0.05); }
check('20 Esc presses 50 ms apart: back in play, no screen left over', await ev(() => game.state === 'play') && (await shown()).length === 0, { st: await ev(() => game.state), sc: await shown() });
// pause → settings → back → resume (button)
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="settings"]'); await step(0.05);
await page.click('#settings [data-act="back"]'); await step(0.05);
check('pause → settings → back returns to the pause menu', JSON.stringify(await shown()) === '["pause"]', await shown());
const back1 = await ev(() => document.querySelector('#pause .menu button.sel')?.dataset.act);
check('back in the pause menu, Settings is still the selected entry', back1 === 'settings', back1);
// settings → Keys → the controls screen → Back (Keys still selected) → Back (pause, Settings selected), by keys
await page.click('#pause [data-act="settings"]'); await step(0.05);
await page.click('#settings [data-tab="controls"]'); await step(0.05);
await page.click('#settings .set-link'); await step(0.05);
const ck1 = JSON.stringify(await shown());
await page.click('#controls [data-act="back"]'); await step(0.05);
const ck2 = await ev(() => [game.screen, game.setTab, document.querySelector('#settings .sel')?.classList.contains('set-link')]);
const backAt = await ev(() => game.settingsItems().length - 1);
for (let n = 0; n < 10 && (await ev(() => game.menuSel)) !== backAt; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
await page.keyboard.press('Enter'); await step(0.05);
const ck3 = await ev(() => [game.screen, game.state, document.querySelector('#pause .menu button.sel')?.dataset.act]);
check('settings → Keys opens the controls screen; its Back returns to Settings with Keys selected; Back by Enter returns to the pause menu', ck1 === '["controls"]' && ck2[0] === 'settings' && ck2[1] === 'controls' && ck2[2] && ck3[0] === 'pause' && ck3[1] === 'pause' && ck3[2] === 'settings', { ck1, ck2, ck3 });
// a pad: B backs out of the settings; Esc does the same (UI-PASS: Back is the same everywhere), Esc on the pause menu resumes
await page.click('#pause [data-act="settings"]'); await step(0.05);
await ev(() => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; navigator.getGamepads = () => [window.__pad]; game.step(0.05); window.__pad.buttons[1] = btn(true); game.step(0.05); window.__pad.buttons[1] = btn(false); game.step(0.05); window.__pad.connected = false; game.step(0.05); });
const pb = JSON.stringify(await shown());
await page.click('#pause [data-act="settings"]'); await step(0.05);
await page.keyboard.press('Escape'); await step(0.1);
const esc = await ev(() => [game.state, game.screen, document.querySelector('#settings').classList.contains('hidden'), document.querySelector('#pause .menu button.sel')?.dataset.act]);
await page.keyboard.press('Escape'); await step(0.1);
const esc2 = await ev(() => game.state);
check('pad B in the settings returns to the pause menu; Esc there does too (Settings still selected); Esc on the pause menu resumes', pb === '["pause"]' && esc[0] === 'pause' && esc[1] === 'pause' && esc[2] && esc[3] === 'settings' && esc2 === 'play', { pb, esc, esc2 });
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="resume"]'); await step(0.1);
check('Resume button: back in play', await ev(() => game.state === 'play') && (await shown()).length === 0, await shown());

// ---- a held key is released when the window loses focus
await page.keyboard.down('ArrowUp'); await step(0.3);
await ev(() => window.dispatchEvent(new Event('blur')));
const b0 = await ev(() => [game.hero.pos.x, game.hero.pos.z]); await step(0.6);
const b1 = await ev(() => [game.hero.pos.x, game.hero.pos.z, game.input.keys.size]);
await page.keyboard.up('ArrowUp');
check('focus lost while holding Up: the hero stops, no key stays held', Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) < 0.15 && b1[2] === 0, { b0, b1 });

// ---- dialogue: movement keys don't move him while someone is talking
await ev(() => { P.settle(); });
const talk = await ev(() => {
  const s = game.room.searches[0];
  P.go(s.x, s.z, { tol: 1.0 }); P.face(s.x, s.z); return P.target();
});
await page.keyboard.press('KeyE'); await step(0.1);
// (I-24: the ball's found-object box comes first; a key after its first beat goes on to his line)
const f0 = await ev(() => game.state);
if (f0 === 'found') { await step(0.6); await page.keyboard.press('KeyE'); await step(0.6); }
check('the cupboard: the ball\'s found-object box first, then his line', f0 === 'found' && (await ev(() => game.state)) === 'dialog', f0);
const d0 = await ev(() => [game.state, game.hero.pos.x, game.hero.pos.z]);
await page.keyboard.down('ArrowUp'); await step(1.0);
const d1 = await ev(() => [game.state, game.hero.pos.x, game.hero.pos.z]);
check('dialogue: holding Up does not move the hero', d0[0] === 'dialog' && Math.hypot(d1[1] - d0[1], d1[2] - d0[2]) < 1e-6, { talk, d0, d1 });
await page.keyboard.up('ArrowUp');
for (let i = 0; i < 20 && (await ev(() => game.state)) === 'dialog'; i++) { await page.keyboard.press('KeyE'); await step(0.15); }
check('dialogue: E advances to the end, back in play with the ball', await ev(() => game.state === 'play' && game.hero.hasBall), await ev(() => [game.state, game.hero.hasBall]));

// ---- inventory and journal (I), behaviour menu (Ctrl)
await page.keyboard.press('KeyI'); await step(0.1);
const inv = await ev(() => [game.state, !document.querySelector('#inventory').classList.contains('hidden'), document.querySelector('#inventory .inv-hint')?.textContent]);
check('the inventory\'s controls line names the keys in use (Classic: arrows, Shift / Esc)', inv[2] === '↑←↓→: select · Shift / Esc: close', inv[2]);
await page.keyboard.press('KeyI'); await step(0.1);
const inv2 = await ev(() => [game.state, !document.querySelector('#inventory').classList.contains('hidden')]);
check('I opens the inventory and closes it again', inv[0] === 'inventory' && inv[1] && inv2[0] === 'play' && !inv2[1], { inv, inv2 });
await page.keyboard.down('ControlLeft'); await step(0.1);
await page.keyboard.press('ArrowRight'); await step(0.1);
const beh = await ev(() => game.hero.behaviour);
await page.keyboard.up('ControlLeft'); await step(0.1);
check('Ctrl + Right switches the behaviour (Normal → Athletic)', beh === 'athletic', beh);
await page.keyboard.press('F1'); await step(0.1);
check('F1 picks Normal again', await ev(() => game.hero.behaviour === 'normal'));
// HE-LTR (the user, 17.11: in Hebrew "switching between the modes is also reversed with the arrows"): in Hebrew the page
// stays left to right and Ctrl + → / ← and the inventory's arrows do what they do in English
await ev(() => { game.settings.lang = 'he'; game.applySettings(); game.step(0.1); });
await page.keyboard.down('ControlLeft'); await step(0.1);
await page.keyboard.press('ArrowRight'); await step(0.1);
const behHe = await ev(() => { const B = [...document.querySelectorAll('#behmenu .bbox')], r = (b) => b.getBoundingClientRect().left; return { beh: game.hero.behaviour, on: B.findIndex((b) => b.classList.contains('on')), order: B.every((b, i) => !i || r(b) > r(B[i - 1])), dir: document.documentElement.dir }; });
await page.keyboard.press('ArrowLeft'); await step(0.1);
behHe.back = await ev(() => game.hero.behaviour);
await page.keyboard.up('ControlLeft'); await step(0.1);
await page.keyboard.press('KeyI'); await step(0.1);
const invHe = await ev(() => { const I = game.inventory; I.sel = 0; I.zone = 'grid'; I.render(); return 0; });
await page.keyboard.press('ArrowRight'); await step(0.1);
behHe.inv = await ev(() => game.inventory.sel);
await page.keyboard.press('KeyI'); await step(0.1);
await ev(() => { game.settings.lang = 'en'; game.applySettings(); game.step(0.1); });
check('Hebrew: the page left to right; Ctrl + → Normal → Athletic (the lit box the second from the left), ← back; → in the inventory the next item', behHe.dir === 'ltr' && behHe.beh === 'athletic' && behHe.on === 1 && behHe.order && behHe.back === 'normal' && behHe.inv === invHe + 1, behHe);

// ---- holomap (H in Classic) needs the ball; opens and closes
await page.keyboard.press('KeyH'); await step(0.1);
const hm = await ev(() => [game.state, !document.querySelector('#holomap').classList.contains('hidden')]);
await page.keyboard.press('KeyH'); await step(0.1);
check('H opens the holomap and closes it', hm[0] === 'map' && hm[1] && await ev(() => game.state === 'play' && document.querySelector('#holomap').classList.contains('hidden')), hm);

// ---- rebinding: interact → G; the prompt shows it; reset restores
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="controls"]'); await step(0.05);
const idx = await ev(() => { const labs = [...document.querySelectorAll('#rebind label')].map((l) => l.textContent); return labs.findIndex((t) => /talk|interact|search/i.test(t)); });
await page.click(`#rebind button.keybtn >> nth=${idx}`);
await page.keyboard.press('KeyG');
const rb = await ev(() => [game.settings.keys, game.keyName('interact')]);
check('rebinding: interact → G is stored and named', rb[1] === 'G', rb);
// the inventory's line follows a rebound key (inventory → U)
const invAt = await ev(() => [...document.querySelectorAll('#rebind label')].findIndex((l) => /inventory/i.test(l.textContent)));
await page.click(`#rebind button.keybtn >> nth=${invAt}`); await page.keyboard.press('KeyU');
await page.click('#controls [data-act="back"]'); await page.click('#pause [data-act="resume"]'); await step(0.1);
await page.keyboard.press('KeyU'); await step(0.1);
const invU = await ev(() => [game.state, document.querySelector('#inventory .inv-hint')?.textContent]);
await page.keyboard.press('KeyU'); await step(0.1);
check('rebound inventory key U: it opens the inventory and its line says U', invU[0] === 'inventory' && /U \/ Esc: close/.test(invU[1]), invU);
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="controls"]'); await step(0.05);
// one key awaited at a time; leaving the screen cancels it (a later key press rebinds nothing)
const before = await ev(() => JSON.stringify(game.settings.keys));
await page.click('#rebind button.keybtn >> nth=0'); await page.click('#rebind button.keybtn >> nth=1');
const waiting = await ev(() => document.querySelectorAll('#rebind .keybtn.wait').length);
await page.click('#controls [data-act="back"]'); await step(0.05);
await page.keyboard.press('KeyY'); await step(0.05);
const after = await ev(() => JSON.stringify(game.settings.keys));
check('rebinding: a second click replaces the first wait; leaving the screen cancels it (Y bound to nothing)', waiting === 1 && after === before && !after.includes('KeyY'), { before, after, waiting });
await page.click('#pause [data-act="controls"]'); await step(0.05);
await page.click('#controls [data-act="resetkeys"]');
check('reset keys: back to the defaults', await ev(() => game.keyName('interact') !== 'G' && Object.keys(game.settings.keys || {}).length === 0), await ev(() => [game.settings.keys, game.keyName('interact')]));
await page.click('#controls [data-act="back"]'); await page.click('#pause [data-act="resume"]'); await step(0.1);
check('after the menus: in play, no overlay', await ev(() => game.state === 'play') && (await shown()).length === 0, await shown());

// ==== MENU-BTN (the user, 30.11; docs/lba-maturity/MENU-BTN.md): the HUD's menu button, leaving fullscreen
const box = (sel) => ev((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const hits = (a, b) => !!a && !!b && a.w > 0 && b.w > 0 && a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b;
const mb = await ev(() => { const b = document.querySelector('#pausebtn'), r = b.getBoundingClientRect(), cs = getComputedStyle(b); return { vis: cs.visibility, disp: cs.display, right: innerWidth - r.right, top: r.top, w: r.width, key: b.querySelector('.mb-key')?.textContent, title: b.title, aria: b.getAttribute('aria-label'), tab: b.tabIndex, hud: game.settings.hud }; });
check('MENU-BTN: in play (the default Minimal HUD) the menu button shows in the top-right corner with its key P ("Menu (P)")', mb.vis === 'visible' && mb.disp !== 'none' && mb.right < 24 && mb.top < 24 && mb.w >= 32 && mb.key === 'P' && mb.title === 'Menu (P)' && mb.aria === 'Menu (P)' && mb.tab === -1 && mb.hud === 'lba', mb);
await ev(() => { game.hud.forceStats = true; game.hud.stats(game.hero); game.hud.objT = 60; game.step(0.6); });
const ov = { btn: await box('#pausebtn'), stats: await box('#stats'), obj: await box('#objective'), objOn: await ev(() => document.querySelector('#objective').classList.contains('show')) };
await ev(() => { game.hud.forceStats = false; game.hud.objT = 0; game.step(0.1); });
check('MENU-BTN: the button clears the life bars and the goal panel (shown)', ov.objOn && !hits(ov.btn, ov.stats) && !hits(ov.btn, ov.obj), ov);
// a click opens the pause menu (Resume selected); Resume; the button keeps no focus: Enter / Space stay in play
await page.click('#pausebtn'); await step(0.1);
const pm = await ev(() => ({ st: game.state, sc: game.screen, order: game.menuButtons().map((b) => b.dataset.act).slice(0, 2), sel: document.querySelector('#pause .menu button.sel')?.dataset.act, btnVis: getComputedStyle(document.querySelector('#pausebtn')).visibility }));
check('MENU-BTN: a click on the button opens the pause menu (Resume selected); the button steps aside under the menu', pm.st === 'pause' && pm.sc === 'pause' && pm.order.join() === 'resume,journal' && pm.sel === 'resume' && pm.btnVis === 'hidden', pm);
await page.click('#pause [data-act="resume"]'); await step(0.1);
await page.keyboard.press('Enter'); await step(0.1); await page.keyboard.press('Space'); await step(0.3);
const fo = await ev(() => ({ st: game.state, focus: document.activeElement?.id || document.activeElement?.tagName }));
check('MENU-BTN: after Resume, Enter and Space do not reopen the menu (the button holds no focus)', fo.st === 'play' && fo.focus !== 'pausebtn', fo);
// the label follows a rebind of Pause (O), and back
await ev(() => { game.settings.keys = { pause: 'KeyO' }; game.applySettings(); });
const rbO = await ev(() => [document.querySelector('#pausebtn .mb-key').textContent, document.querySelector('#pausebtn').title]);
await page.keyboard.press('KeyO'); await step(0.1);
const rbO2 = await ev(() => game.state);
await page.keyboard.press('Escape'); await step(0.1);
await ev(() => { game.settings.keys = {}; game.applySettings(); });
const rbP = await ev(() => document.querySelector('#pausebtn .mb-key').textContent);
check('MENU-BTN: Pause rebound to O: the button says O (and O pauses); reset: P again', rbO[0] === 'O' && rbO[1] === 'Menu (O)' && rbO2 === 'pause' && rbP === 'P', { rbO, rbO2, rbP });
// leaving fullscreen in play pauses (document.fullscreenElement is null in the test: the event as the browser sends it on the way out)
await ev(() => document.dispatchEvent(new Event('fullscreenchange'))); await step(0.1);
const fs1 = await ev(() => [game.state, game.screen, document.fullscreenElement]);
await page.waitForTimeout(450); await page.keyboard.press('Escape'); await step(0.1);   // (main.js FS_ESC_MS: an Esc this soon after is the one that left fullscreen)
await ev(() => document.dispatchEvent(new Event('webkitfullscreenchange'))); await step(0.1);
const fs2 = await ev(() => game.state);
await page.waitForTimeout(450); await page.keyboard.press('Escape'); await step(0.1);
// ... but not over another screen: the inventory, the settings under the pause menu
await page.keyboard.press('KeyI'); await step(0.1);
await ev(() => document.dispatchEvent(new Event('fullscreenchange'))); await step(0.1);
const fs3 = await ev(() => [game.state, game.screen]);
await page.keyboard.press('KeyI'); await step(0.1);
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="settings"]'); await step(0.05);
await ev(() => document.dispatchEvent(new Event('fullscreenchange'))); await step(0.1);
const fs4 = await ev(() => [game.state, game.screen, (game.menuStack || []).length]);
await page.keyboard.press('Escape'); await step(0.1); await page.keyboard.press('Escape'); await step(0.1);
const fs5 = await ev(() => [game.state, game.screen]);
check('MENU-BTN: leaving fullscreen in play opens the pause menu (fullscreenchange and webkitfullscreenchange); not over the inventory or the settings (one level deep, Back still works)', fs1[0] === 'pause' && fs1[1] === 'pause' && fs1[2] === null && fs2 === 'pause' && fs3[0] === 'inventory' && fs3[1] === null && fs4[0] === 'pause' && fs4[1] === 'settings' && fs4[2] === 1 && fs5[0] === 'play' && fs5[1] === null, { fs1, fs2, fs3, fs4, fs5 });
// a browser that also hands the page the Esc that left fullscreen, before the event or after it: the menu stays open
await page.keyboard.down('Escape'); await ev(() => document.dispatchEvent(new Event('fullscreenchange'))); await page.keyboard.up('Escape'); await step(0.1); await step(0.1);
const fe1 = await ev(() => game.state);
await page.waitForTimeout(450); await page.keyboard.press('Escape'); await step(0.1);
const fe1b = await ev(() => game.state);
await ev(() => document.dispatchEvent(new Event('fullscreenchange'))); await page.keyboard.press('Escape'); await step(0.1); await step(0.1);
const fe2 = await ev(() => game.state);
await page.waitForTimeout(450); await page.keyboard.press('Escape'); await step(0.1);
const fe2b = await ev(() => game.state);
check('MENU-BTN: the Esc that left fullscreen, delivered just before or just after the event, does not close the menu it opened; a later Esc does', fe1 === 'pause' && fe1b === 'play' && fe2 === 'pause' && fe2b === 'play', { fe1, fe1b, fe2, fe2b });
// ==== P172 (the main tester, 28.11: the pause menu in Twinsen's cellar "didn't open properly and nothing worked"):
// open and close by every way in, in the cellar, during a door's fade, over a talk and over a story scene
const padBtn = (i) => ev((i) => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; navigator.getGamepads = () => [window.__pad]; game.step(0.05); window.__pad.buttons[i] = btn(true); game.step(0.05); window.__pad.buttons[i] = btn(false); game.step(0.05); }, i);
const padOff = () => ev(() => { if (window.__pad) window.__pad.connected = false; navigator.getGamepads = () => []; game.input.lastDevice = 'kbd'; game.step(0.05); });
const pst = () => ev(() => ({ st: game.state, sc: game.screen, shown: !document.querySelector('#pause').classList.contains('hidden'), sel: !!document.querySelector('#pause .menu button.sel'), room: game.room?.id, trans: !!game.trans }));
const walks = () => ev(() => { const h = game.hero, x = h.pos.x, z = h.pos.z; window.P.holdFor(['ArrowUp'], 0.6); return Math.hypot(h.pos.x - x, h.pos.z - z) > 0.2; });
await ev(() => { const G = game; G.enterRoom('cellar', null, true, true); G.step(0.8); for (let i = 0; i < 40 && G.state !== 'play'; i++) { if (G.state === 'dialog') window.P.tap('KeyE', 0.1); else G.step(0.2); } });
const cel = [];
const ways = [['Esc', () => page.keyboard.press('Escape'), () => page.keyboard.press('Escape')], ['P', () => page.keyboard.press('KeyP'), () => page.keyboard.press('KeyP')], ['the button', () => page.click('#pausebtn'), () => page.click('#pause [data-act="resume"]')], ['pad Menu', () => padBtn(9), () => padBtn(9)]];
for (const [how, openIt, closeIt] of ways) {
  await openIt(); await step(0.1);
  const a = await pst();
  await closeIt(); await step(0.1);
  const b = await pst();
  if (how === 'pad Menu') await padOff();
  cel.push({ how, a, b, w: b.st === 'play' ? await walks() : null });
}
check('P172 the cellar: Esc, P, the menu button and the pad\'s Menu each open the menu (shown, a button selected) and close it; he walks after each', cel.every((c) => c.a.room === 'cellar' && c.a.st === 'pause' && c.a.shown && c.a.sel && c.b.st === 'play' && !c.b.shown && c.w === true), cel);
// a door's fade (cellar → house): the menu button clicked under the black opens the menu once the house is there
const tr = await ev(() => { const G = game; const e = G.room.exits?.find((x) => x.room === 'house'); if (!e) return { noExit: true };
  G.hero.pos.x = e.x; G.hero.pos.z = e.z; G.walkNext = true; G.enterRoom('house', (R2) => R2.entries?.cellar || R2.spawn); G.walkNext = false; G.step(1 / 30);
  const inFade = !!G.trans, btn = getComputedStyle(document.querySelector('#pausebtn')).visibility;
  document.querySelector('#pausebtn').click();
  return { inFade, btn }; });
const tr1 = await pst();
await ev(() => { for (let i = 0; i < 300 && game.state !== 'pause'; i++) game.step(1 / 30); });
const tr2 = await pst();
await page.keyboard.press('Escape'); await step(0.1);
const tr3 = await pst();
check('P172 a door\'s fade (cellar → house): the button clicked under the black opens the menu once the house is there (not under the black), Esc closes it, he walks', tr.inFade && !tr1.shown && tr2.st === 'pause' && tr2.shown && !tr2.trans && tr2.room === 'house' && tr3.st === 'play' && !tr3.shown && await walks(), { tr, tr1, tr2, tr3 });
// over a talk: P opens and P returns to the talk; over a story scene: the pad's Menu opens and closes
await ev(() => { game.say('n_hero', 'Test line.', null, game.hero); game.step(0.3); });
await page.keyboard.press('KeyP'); await step(0.1);
const tk1 = await pst();
await page.keyboard.press('KeyP'); await step(0.1);
const tk2 = await pst();
for (let i = 0; i < 10 && (await ev(() => game.state)) === 'dialog'; i++) { await page.keyboard.press('KeyE'); await step(0.3); }
await ev(() => { window.__cs = 0; game.cutscene = (dt) => { window.__cs += dt; }; game.setState('cutscene'); game.step(0.2); });
await padBtn(9);
const cs1 = await pst();
const csT = await ev(() => { const t0 = window.__cs; game.step(0.4); return window.__cs === t0; });
await padBtn(9); await padOff();
const cs2 = await pst();
await ev(() => { game.cutscene = null; game.setState('play'); game.step(0.1); });
check('P172 over a talk (P / P) and over a story scene (the pad\'s Menu twice): the menu opens, the scene waits under it, and it closes back to the talk / the scene; then play', tk1.st === 'pause' && tk1.shown && tk2.st === 'dialog' && !tk2.shown && cs1.st === 'pause' && cs1.shown && csT && cs2.st === 'cutscene' && !cs2.shown && await ev(() => game.state === 'play') && await walks(), { tk1, tk2, cs1, csT, cs2 });
// rapid: the button and Esc, 12 times, 50 ms apart; then pause → Settings → Controls, Esc ×3
for (let i = 0; i < 12; i++) { if (i % 2) await page.keyboard.press('Escape'); else await ev(() => document.querySelector('#pausebtn').click()); await step(0.05); }
const rp1 = await pst();
await page.keyboard.press('Escape'); await step(0.1);
await page.click('#pause [data-act="settings"]'); await step(0.05);
await page.click('#settings [data-tab="controls"]'); await step(0.05);
await page.click('#settings .set-link'); await step(0.05);
const rp0 = await ev(() => [game.screen, (game.menuStack || []).length]);
for (let i = 0; i < 3; i++) { await page.keyboard.press('Escape'); await step(0.1); }
const rp2 = await ev(() => [game.state, [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').length, (game.menuStack || []).length]);
check('P172 rapid: the button and Esc ×12 → play, nothing left open; pause → Settings → Controls, Esc ×3 → play, the menu stack empty', rp1.st === 'play' && !rp1.shown && rp0[0] === 'controls' && rp2[0] === 'play' && rp2[1] === 0 && rp2[2] === 0 && await walks(), { rp1, rp0, rp2 });

// P172 on the tester's own path: a chapter 2 save (fixture new-04) loaded by Continue, into the house (a door's transition), then
// down the real stairs to the cellar and back up, twice each way: each time the menu is asked for under the door's
// fade (Esc, P, the button, the pad's Menu in turn) and must open once the room is there; over any arrival talk it is
// opened and closed again; then he walks
{
  const fsm = await import('node:fs');
  const save = JSON.parse(fsm.readFileSync(new URL('./fixtures/campaign/new-04.save.json', import.meta.url), 'utf8'));
  for (const o of save.origins || []) o.origin = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
  const L2 = await launch({ width: 960, height: 540, storageState: save });
  const pg = L2.page, ev2 = (f, a) => pg.evaluate(f, a);
  await open(pg, '?nocine'); await menu(pg, 'continue');
  const inHouse = await ev2(() => { P.settle(); game.enterRoom('house'); for (let i = 0; i < 200 && game.trans; i++) game.step(1 / 30); P.settle(); for (let i = 0; i < 30 && game.state === 'dialog'; i++) P.tap('KeyE', 0.3); return [game.room?.id, game.state, game.flags.chapterKey]; });   // (into the house by a door's own transition, its story hooks and fade: the harness's walk from this save's spot across town is not what is tested)
  const pad2 = (i) => ev2((i) => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; navigator.getGamepads = () => [window.__pad]; game.step(0.05); window.__pad.buttons[i] = btn(true); game.step(0.05); window.__pad.buttons[i] = btn(false); game.step(0.05); }, i);
  const pad2Off = () => ev2(() => { if (window.__pad) window.__pad.connected = false; navigator.getGamepads = () => []; game.input.lastDevice = 'kbd'; game.step(0.05); });
  const st2 = () => ev2(() => ({ st: game.state, sc: game.screen, shown: !document.querySelector('#pause').classList.contains('hidden'), sel: !!document.querySelector('#pause .menu button.sel'), room: game.room?.id, trans: !!game.trans, from: game.pausedFrom }));
  const OPEN = { Esc: () => pg.keyboard.press('Escape'), P: () => pg.keyboard.press('KeyP'), button: () => ev2(() => document.querySelector('#pausebtn').click()), pad: () => pad2(9) };
  const CLOSE = { Esc: () => pg.keyboard.press('Escape'), P: () => pg.keyboard.press('KeyP'), button: () => pg.click('#pause [data-act="resume"]'), pad: () => pad2(9) };
  const legs = [];
  for (const [how, to] of [['Esc', 'cellar'], ['P', 'house'], ['button', 'cellar'], ['pad', 'house']]) {
    const go = await ev2((to) => { const G = game, e = G.room?.exits?.find((x) => x.room === to); if (!e) return { noExit: to, room: G.room?.id }; P.go(e.x, e.z, { tol: 0.25, stopOnTrans: true }); return { from: G.room.id, trans: !!G.trans }; }, to);
    await OPEN[how]();
    const during = await st2();
    await ev2(() => { for (let i = 0; i < 300 && game.state !== 'pause'; i++) game.step(1 / 30); });
    const opened = await st2();
    await CLOSE[how](); await ev2(() => game.step(0.1));
    const closed = await st2();
    // an arrival talk (the room's remark): the menu over it too, then the talk to its end
    let talk = null;
    await ev2(() => game.step(1.0));
    if (how !== 'button' && (await ev2(() => game.state)) === 'dialog') {   // (the button is not shown over a talk)
      await OPEN[how](); await ev2(() => game.step(0.1)); const a = await st2();
      await CLOSE[how](); await ev2(() => game.step(0.1)); const b = await st2();
      await ev2(() => { for (let i = 0; i < 30 && game.state === 'dialog'; i++) P.tap('KeyE', 0.3); });
      talk = { a: a.st + '/' + a.shown, b: b.st + '/' + b.shown };
    }
    await ev2(() => { for (let i = 0; i < 30 && game.state === 'dialog'; i++) P.tap('KeyE', 0.3); });
    if (how === 'pad') await pad2Off();
    const walks2 = await ev2(() => { for (let i = 0; i < 20 && game.state !== 'play'; i++) game.step(0.2); if (game.state !== 'play') return 'state ' + game.state; const h = game.hero, x = h.pos.x, z = h.pos.z; P.holdFor(['ArrowUp'], 0.6); return Math.hypot(h.pos.x - x, h.pos.z - z) > 0.2; });
    legs.push({ how, to, go, during: during.trans + '/' + during.shown, opened, closed: closed.st + '/' + closed.shown + '/' + closed.room, talk, walks: walks2 });
  }
  const okLeg = (l) => l.go.trans && l.during === 'true/false' && l.opened.st === 'pause' && l.opened.shown && l.opened.sel && !l.opened.trans && l.opened.room === l.to && l.closed.startsWith('play/false/') && (!l.talk || (l.talk.a === 'pause/true' && l.talk.b === 'dialog/false')) && l.walks === true;
  check('P172 on the tester\'s path (chapter 2 save, Continue, the house\'s real stairs down to the cellar and up, ×2): the menu asked for under the door\'s fade by Esc / P / the button / the pad\'s Menu opens once the room is there and closes; over an arrival talk too; he walks', inHouse[0] === 'house' && legs.length === 4 && legs.every(okLeg), { inHouse, legs });
  await L2.browser.close();
}

// ==== MENU-BTN at 1366×768 (both HUD styles, English and Hebrew) and a phone's width; SHOTS=1: captures/menu-btn/
await ev(() => { const G = game; if (G.room?.id !== 'house') G.enterRoom('house', null, true, true); G.step(0.5); });
const geo = [];
const SHOT_DIR = new URL('../captures/menu-btn/', import.meta.url).pathname;
if (process.env.SHOTS) (await import('node:fs')).mkdirSync(SHOT_DIR, { recursive: true });
for (const [lang, hud, vw, vh] of [['en', 'lba', 1366, 768], ['en', 'modern', 1366, 768], ['he', 'lba', 1366, 768], ['he', 'modern', 1366, 768], ['en', 'modern', 390, 844], ['en', 'lba', 390, 844]]) {
  await page.setViewportSize({ width: vw, height: vh });
  await ev(([lang, hud]) => { game.settings.lang = lang; game.settings.hud = hud; game.applySettings(); game.hud.forceStats = true; game.hud.stats(game.hero); game.hud.objT = 60; game.step(0.7); }, [lang, hud]);
  const g = { lang, hud, vw, btn: await box('#pausebtn'), title: await ev(() => document.querySelector('#pausebtn').title) };
  const others = {};
  for (const s of ['#stats', '#objective', '#minimap', '#behaviour', '#weapon']) {
    const b = await box(s);
    const shown = await ev((s) => { const e = document.querySelector(s); const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden' && +cs.opacity > 0.05; }, s);
    if (shown) others[s] = hits(g.btn, b);
  }
  g.hits = others; g.inside = g.btn.l >= 0 && g.btn.t >= 0 && g.btn.r <= vw && g.btn.b <= vh;
  geo.push(g);
  if (process.env.SHOTS && vw === 1366 && hud === 'lba') { await page.waitForTimeout(800); await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOT_DIR}hud-${lang}-1366.jpg`, type: 'jpeg', quality: 62 }); }
}
await ev(() => { game.settings.lang = 'en'; game.settings.hud = 'lba'; game.applySettings(); game.hud.forceStats = false; game.hud.objT = 0; game.step(0.2); });
check('MENU-BTN geometry: at 1366×768 (both HUD styles, English and Hebrew) and 390×844 the button is inside the window and clear of the life bars, the goal panel, the minimap, the behaviour bar and the weapon; Hebrew tooltip "תפריט (P)"', geo.every((g) => g.inside && Object.values(g.hits).every((h) => !h)) && geo.filter((g) => g.lang === 'he').every((g) => g.title.replace(/[\u2066-\u2069\u200e\u200f]/g, '') === 'תפריט (P)'), geo.map((g) => [g.lang, g.hud, g.vw, Math.round(g.btn.l), Math.round(g.btn.t), Object.keys(g.hits).filter((k) => g.hits[k]).join('+') || 'clear'].join(' ')));
if (process.env.SHOTS) {
  await page.setViewportSize({ width: 1366, height: 768 }); await step(0.2);
  await page.click('#pausebtn'); await step(0.2);
  await page.screenshot({ path: `${SHOT_DIR}pause-en-1366.jpg`, type: 'jpeg', quality: 62 });
  await page.keyboard.press('Escape'); await step(0.1);
}

// MENU-BTN: the one tip, in town after the yard's steps (the first open play): "P or the ≡ button: Menu"; P completes it
const tip = await ev(() => {
  const G = game, T = G.tutorial;
  G.flags.pr_yardOk = true; G.hero.hasBall = true; T.finish('move'); T.done.delete('menu'); T.gone.delete('menu');
  G.exitRoom({ x: -42, z: -4 }, true); G.step(0.5);
  let seen = '';
  for (let i = 0; i < 12 && !seen; i++) { G.step(0.25); const el = document.querySelector('#tip'); if (el?.classList.contains('show') && T.cur === 'menu') seen = el.textContent; }
  window.P.tap('KeyP', 0.1); const st = G.state; window.P.tap('Escape', 0.1);
  return { where: T.where(), seen, st, done: T.done.has('menu'), back: G.state };
});
check('MENU-BTN tip: in town after the yard the panel says "P or the ≡ button: Menu"; opening the menu completes it', tip.where === 'town' && tip.seen === 'P or the ≡ button: Menu' && tip.st === 'pause' && tip.done && tip.back === 'play', tip);

const fails = done(errs);
await browser.close();
process.exit(fails ? 1 : 0);
