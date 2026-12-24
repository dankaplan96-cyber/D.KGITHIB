// Menus, pause, settings and input states, through the real page: clicks on the buttons and keyboard events
// (page.keyboard → the game's keydown/keyup listeners). Fresh browser profile (no saved settings, no save).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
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
check('first launch: settings are the defaults (Classic controls, the Follow camera behind Twinsen, both following the device: the user 31.10; MENU-296: Movement and Camera on Auto, Volume full, the overlay\'s switch off)', await ev(() => game.settings.controls === 'classic' && game.settings.camera === 'follow' && game.settings.autoControls === 'on' && game.settings.moveAuto === 'on' && game.settings.camAuto === 'on' && game.settings.volume === 1 && game.settings.perf === 'off' && game.settings.menuV === 1), await ev(() => game.settings));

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

// ---- the settings screen (MENU-296, the user 2.12): one page of seven rows, the Keys and buttons link, the More settings
//      fold with every other row in three groups; the mouse's and the stick's rows on the Controls screen. Every stored
//      setting still has its control (Controls by Device's row is replaced by the Auto chips; Volume and the overlay's switch new)
await page.click('#title [data-act="settings"]'); await step(0.05);
const layout = await ev(() => {
  const S = document.querySelector('#settings'), C = document.querySelector('#controls');
  const keys = [...S.querySelectorAll('[data-setting]'), ...C.querySelectorAll('[data-setting]')].map((e) => e.dataset.setting).concat([...S.querySelectorAll('[data-range]'), ...C.querySelectorAll('[data-range]')].map((e) => e.dataset.range));
  const page = S.querySelector('.set-page');
  return { keys: keys.sort(), pages: S.querySelectorAll('.set-page').length, tabs: S.querySelectorAll('.set-tabs').length,
    main: [...page.querySelectorAll(':scope > .set-row:not(.set-link)')].map((r) => r.dataset.hint), groups: [...page.querySelectorAll('.set-adv .set-group')].map((h) => h.textContent),
    more: [...page.querySelectorAll('.set-adv .set-row')].map((r) => r.dataset.hint), kbd: [...C.querySelectorAll('.ct-tune.ct-kbd .set-row')].map((r) => r.dataset.hint), pad: [...C.querySelectorAll('.ct-tune.ct-pad .set-row')].map((r) => r.dataset.hint),
    links: [...page.querySelectorAll(':scope > .set-link, :scope > .set-fold')].map((e) => e.textContent.trim()), moreShown: page.querySelector('.set-adv').offsetParent !== null,
    chips: ['controls', 'camera', 'quality'].map((k) => [...S.querySelectorAll(`.seg[data-setting="${k}"] button`)].map((b) => b.dataset.v + (b.classList.contains('on') ? '*' : '')).join()),
    sel: S.querySelector('.sel')?.dataset.hint };
});
const KEYS = ['aimAssist', 'autoTalk', 'camDist', 'camReturn', 'camera', 'controls', 'difficulty', 'fps', 'hud', 'kbCamSens', 'kbInvert', 'lang', 'lockMode', 'minimap', 'music', 'padCamSens', 'padDead', 'padGlyphs', 'padInvert', 'padRumble', 'perf', 'quality', 'sfx', 'shake', 'stutter', 'textSize', 'textSpeed', 'tips', 'visual', 'voice', 'voiceMode', 'volume', 'weather'];   // (stutter: STUTTER-2212's recorder; camReturn: PADCAM-2312's Camera returns behind you)
check('settings: every stored setting has its control in Settings or on the Controls screen (MENU-296: Controls by Device replaced by the Auto chips; Volume and the overlay\'s switch added)', JSON.stringify(layout.keys) === JSON.stringify(KEYS), layout.keys);
check('settings: one page, no tabs; seven rows (Language, Text Size, Difficulty, Movement, Camera, Graphics, Volume), then Keys and buttons and More settings (closed); opens on Language',
  layout.pages === 1 && layout.tabs === 0 && layout.main.join() === 'lang,textSize,difficulty,controls,camera,quality,volume' && layout.links.join('|') === 'Keys and buttonsChange|More settings' && !layout.moreShown && layout.sel === 'lang', layout);
check('settings: More settings holds the rest in three groups; the mouse\'s rows under Controls → Keyboard + mouse, the stick\'s under Gamepad',
  layout.groups.join() === 'Dialogue and sound,Comfort,Picture' && layout.more.join() === 'autoTalk,textSpeed,voiceMode,music,sfx,voice,shake,camDist,aimAssist,lockMode,tips,fps,hud,weather,visual,minimap,perf,bench,stutter,stuttersave'
  && layout.kbd.join() === 'kbCamSens,kbInvert' && layout.pad.join() === 'padCamSens,padInvert,camReturn,padDead,padRumble,padGlyphs', layout);
// (AUTO-316, the user 3.12: Graphics has no Auto; a new player starts on Balanced; `?auto316=old` Auto as before)
const AUTO316 = !/auto316=old/.test(process.env.QUERY || '');
check(`settings: Movement Auto / Classic / Modern and Camera Auto / Fixed / Follow / Free, Auto lit (the defaults); Graphics ${AUTO316 ? 'Low / Balanced / High, Balanced lit (AUTO-316)' : 'Auto / Low / Balanced / High'}`,
  layout.chips[0] === 'auto*,classic,modern' && layout.chips[1] === 'auto*,lba,follow,free' && layout.chips[2] === (AUTO316 ? 'low,balanced*,high' : 'auto*,low,balanced,high'), layout.chips);
// keyboard: ↓ ↓ ↓ to Movement; → Classic by hand, → Modern (applied: Modern's keys, its hint), ← Classic, ← Auto (the keyboard's Classic, the line says so)
for (let n = 0; n < 3; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
const k0 = await ev(() => [document.querySelector('#settings .sel')?.dataset.hint, game.settings.moveAuto]);
await page.keyboard.press('ArrowRight'); await step(0.05);
const k1a = await ev(() => [game.settings.controls, game.settings.moveAuto, game.settings.autoControls]);
await page.keyboard.press('ArrowRight'); await step(0.05);
const k1 = await ev(() => [game.settings.controls, game.keyName('up'), document.querySelector('#settings .set-desc').textContent, game.settings.moveAuto]);
await page.keyboard.press('ArrowLeft'); await step(0.05);
await page.keyboard.press('ArrowLeft'); await step(0.05);
const k2 = await ev(() => [game.settings.controls, game.keyName('up'), game.settings.moveAuto, game.settings.autoControls, document.querySelector('#settings .set-desc').textContent, document.querySelector('#settings .seg[data-setting="controls"] .on')?.dataset.v]);
check('settings by keys: ↓ ×3 selects Movement; → Classic by hand (Auto off, the old switch off too), → Modern (WASD, its line), ← ← Auto again (the keyboard\'s Classic, arrows; the line names it)',
  k0[0] === 'controls' && k0[1] === 'on' && k1a[0] === 'classic' && k1a[1] === 'off' && k1a[2] === 'off' && k1[0] === 'modern' && k1[1] === 'W' && /push/.test(k1[2]) && k2[0] === 'classic' && k2[1] === '↑' && k2[2] === 'on' && k2[3] === 'on' && /Now: Classic/.test(k2[4]) && k2[5] === 'auto', { k0, k1a, k1, k2 });
// Graphics' line on Auto: plain words, no profile name
const gq = await ev(() => { const k = game.settingsItems().findIndex((e) => e.dataset.hint === 'quality'); game.menuSel = k; game.focusMenu(); return document.querySelector('#settings .set-desc').textContent; });
if (AUTO316) check('settings: Graphics on a preset says it plainly, never a profile\'s own name (AUTO-316: no Auto line)', !/^Auto:/.test(gq) && !/lean|eco|%|Medium-|CPU/.test(gq), gq);
else check('settings: Graphics on Auto says it in plain words (a detail level), never a profile\'s own name', /^Auto: chosen for this computer/.test(gq) && /Now: (high|medium|low) detail\./.test(gq) && !/lean|eco|%|Medium-|CPU/.test(gq), gq);
// the master Volume by keys: ← steps it by 5 %, the master bus follows; the music's own level stays
await page.keyboard.press('ArrowDown'); await step(0.05);
const m0 = await ev(() => [game.settings.volume, game.audio.vol.master, game.settings.music, document.querySelector('#settings .sel')?.dataset.hint]);
await page.keyboard.press('ArrowLeft'); await step(0.05);
const m1 = await ev(() => [game.settings.volume, game.audio.vol.master, game.settings.music, game.audio.vol.music, document.querySelector('#settings [data-range="volume"] + output').textContent]);
await page.keyboard.press('ArrowRight'); await step(0.05);
check('settings: ← / → step the Volume by 5 % (the master bus scaled; Music\'s own level untouched; the level shown)', m0[3] === 'volume' && Math.abs(m1[0] - (m0[0] - 0.05)) < 1e-9 && Math.abs(m1[1] - m0[1] * m1[0] / m0[0]) < 1e-9 && m1[2] === m0[2] && m1[3] === m1[2] && m1[4] === `${Math.round(m1[0] * 100)}%` && Math.abs(await ev(() => game.settings.volume) - m0[0]) < 1e-9, { m0, m1 });
// More settings by Enter on the fold; the fold stays selected; ↓ reaches its rows; Enter on it again closes it
const foldAt = await ev(() => game.settingsItems().findIndex((e) => e.classList.contains('set-fold')));
for (let n = await ev(() => game.menuSel); n < foldAt; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
const fd = await ev(() => document.querySelector('#settings .set-desc').textContent);
await page.keyboard.press('Enter'); await step(0.05);
const adv = await ev(() => [game.setAdv?.all, [...document.querySelectorAll('#settings .set-adv .set-row')].every((r) => r.offsetParent !== null), document.querySelector('#settings .sel')?.classList.contains('set-fold'), document.querySelector('#settings .set-fold').getAttribute('aria-expanded')]);
await page.keyboard.press('ArrowDown'); await step(0.05);
const adv1 = await ev(() => document.querySelector('#settings .sel')?.dataset.hint);
// a slider in More by keys: the music volume
for (let n = 0; n < 3; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
const mu0 = await ev(() => [document.querySelector('#settings .sel')?.dataset.hint, game.settings.music]);
await page.keyboard.press('ArrowLeft'); await step(0.05);
const mu1 = await ev(() => [game.settings.music, game.audio.vol.music]);
await page.keyboard.press('ArrowRight'); await step(0.05);
await page.keyboard.press('ArrowUp'); await step(0.05); await page.keyboard.press('ArrowUp'); await step(0.05); await page.keyboard.press('ArrowUp'); await step(0.05); await page.keyboard.press('ArrowUp'); await step(0.05);
await page.keyboard.press('Enter'); await step(0.05);
const adv2 = await ev(() => [game.setAdv?.all, document.querySelector('#settings .set-adv').offsetParent === null, document.querySelector('#settings .sel')?.classList.contains('set-fold')]);
check('settings: More settings\' line names its groups; Enter opens it (its rows shown, the fold still selected), ↓ reaches Dialogue Advances, a slider in it steps (Music −5 %), and Enter on the fold closes it',
  /Dialogue and sound, Comfort, Picture/.test(fd) && adv[0] === true && adv[1] && adv[2] && adv[3] === 'true' && adv1 === 'autoTalk' && mu0[0] === 'music' && Math.abs(mu1[0] - (mu0[1] - 0.05)) < 1e-9 && mu1[1] === mu1[0] && adv2[0] === false && adv2[1] && adv2[2], { foldAt, fd, adv, adv1, mu0, mu1, adv2 });
// the mouse: hovering a row selects it (one highlight), a click on a chip sets the value
await page.hover('#settings .seg[data-setting="textSize"] button[data-v="large"]'); await step(0.05);
const hv = await ev(() => [document.querySelectorAll('#settings .sel').length, document.querySelector('#settings .sel .seg')?.dataset.setting]);
check('settings: the row under the mouse is the selected one (one highlight)', hv[0] === 1 && hv[1] === 'textSize', hv);
// Tab, Shift+Tab and a pad's LB / RB turn nothing (no pages); the selection stays where it was
const tb0 = await ev(() => game.menuSel);
await page.keyboard.press('Tab'); await step(0.05);
check('settings: Tab turns no page and keeps the selection', await ev(() => game.menuSel) === tb0 && await ev(() => game.screen) === 'settings', tb0);

// ---- a setting changed in the menu is applied and kept after a reload
await page.click('#settings .seg[data-setting="quality"] button[data-v="balanced"]');   // (MENU-295: Low / Balanced / High; no Medium chip)
await page.click('#settings .set-fold'); await step(0.05);   // (MENU-296: Text Speed is under More settings)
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
await page.click('#settings .set-link'); await step(0.05);
const ck1 = JSON.stringify(await shown());
await page.click('#controls [data-act="back"]'); await step(0.05);
const ck2 = await ev(() => [game.screen, game.setTab, document.querySelector('#settings .sel')?.classList.contains('set-link')]);   // (MENU-296: the one page, 'all')
const backAt = await ev(() => game.settingsItems().length - 1);
for (let n = 0; n < 10 && (await ev(() => game.menuSel)) !== backAt; n++) { await page.keyboard.press('ArrowDown'); await step(0.05); }
await page.keyboard.press('Enter'); await step(0.05);
const ck3 = await ev(() => [game.screen, game.state, document.querySelector('#pause .menu button.sel')?.dataset.act]);
check('settings → Keys opens the controls screen; its Back returns to Settings with Keys selected; Back by Enter returns to the pause menu', ck1 === '["controls"]' && ck2[0] === 'settings' && ck2[1] === 'all' && ck2[2] && ck3[0] === 'pause' && ck3[1] === 'pause' && ck3[2] === 'settings', { ck1, ck2, ck3 });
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
check('MENU-BTN: in play (the default HUD, on screen: HUD-2412) the menu button shows in the top-right corner with its key P ("Menu (P)")', mb.vis === 'visible' && mb.disp !== 'none' && mb.right < 24 && mb.top < 24 && mb.w >= 32 && mb.key === 'P' && mb.title === 'Menu (P)' && mb.aria === 'Menu (P)' && mb.tab === -1 && mb.hud === 'modern', mb);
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
const SHOT_DIR = fileURLToPath(new URL('../captures/menu-btn/', import.meta.url));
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

// ---- MENU-296: the Controls screen's device rows, by keys and by a pad; focus kept; the F9 switch
{
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.keyboard.press('Escape'); await step(0.1);
  await page.click('#pause [data-act="controls"]'); await step(0.05);
  await ev(() => { game.ctTab('kbd'); game.menuSel = 0; game.focusMenu(); });
  const it = () => ev(() => { const b = game.menuButtons(), e = b[game.menuSel]; return { hint: e?.dataset.hint || e?.dataset.action || e?.dataset.act, desc: document.querySelector('#controls .ct-desc').textContent, n: b.length }; });
  // ↓ from the last key reaches Mouse Camera Speed; → steps it; ↓ Mouse Invert; Enter its next chip; the line under them says what each does
  const lastKey = await ev(() => game.menuButtons().filter((b) => b.classList.contains('keybtn')).length - 1);
  await ev((k) => { game.menuSel = k; game.focusMenu(true); }, lastKey);
  await page.keyboard.press('ArrowDown'); await step(0.05);
  const c0 = await it(), s0 = await ev(() => game.settings.kbCamSens);
  await page.keyboard.press('ArrowRight'); await step(0.05);
  const s1 = await ev(() => [game.settings.kbCamSens, game.input.tune.kbd.sens, document.querySelector('#controls [data-range="kbCamSens"] + output').textContent]);
  await page.keyboard.press('ArrowLeft'); await step(0.05);
  await page.keyboard.press('ArrowDown'); await step(0.05);
  const c1 = await it();
  await page.keyboard.press('Enter'); await step(0.05);
  const inv = await ev(() => [game.settings.kbInvert, game.input.tune.kbd.invY, document.querySelector('#controls .seg[data-setting="kbInvert"] .on')?.dataset.v]);
  await page.keyboard.press('ArrowLeft'); await step(0.05);
  const inv2 = await ev(() => game.settings.kbInvert);
  check('MENU-296 Controls (keyboard + mouse): ↓ from the last key selects Mouse Camera Speed (its line shown), → steps it (applied, shown), ↓ Mouse Invert, Enter its next chip (applied), ← back to Off',
    c0.hint === 'kbCamSens' && /Free camera/.test(c0.desc) && Math.abs(s1[0] - (s0 + 0.05)) < 1e-9 && s1[1] === s1[0] && s1[2] === `${Math.round(s1[0] * 100)}%` && c1.hint === 'kbInvert' && inv[0] === 'y' && inv[1] === true && inv[2] === 'y' && inv2 === 'off', { c0, s0, s1, c1, inv, inv2 });
  // a pad on the pad's tab: the d-pad walks to Stick Dead Zone, right steps it; A on Vibration turns it off; B is the test strip's (nothing goes back); Menu goes back to the pause menu, Controls selected
  await ev(() => { const btn = (p) => ({ pressed: p, value: p ? 1 : 0 }); window.__pad = { connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) }; navigator.getGamepads = () => [window.__pad]; window.__tap = (i) => { window.__pad.buttons[i] = btn(true); game.step(0.05); window.__pad.buttons[i] = btn(false); game.step(0.05); }; window.__tap(13); window.__tap(12); game.ctTab('pad'); game.menuSel = 0; game.focusMenu(); });
  const padRows = await ev(() => game.menuButtons().map((b) => b.dataset.hint || b.dataset.pact || b.dataset.act || b.dataset.ctab));
  const dz = await ev(() => { const B = game.menuButtons(), k = B.findIndex((b) => b.dataset.hint === 'padDead'); let n = 0; while (game.menuSel !== k && n++ < 40) window.__tap(13); return { at: game.menuSel === k, d0: game.settings.padDead }; });
  await ev(() => window.__tap(15));
  const dz1 = await ev(() => [game.settings.padDead, game.input.tune.pad.dead, document.querySelector('#controls .ct-desc').textContent]);
  await ev(() => { window.__tap(14); window.__tap(13); window.__tap(0); });
  const rum = await ev(() => [game.menuButtons()[game.menuSel]?.dataset.hint, game.settings.padRumble, game.input.rumbleOn]);
  // (CTL-613, 6.12: the twelve buttons' list opens from its own row, Change Buttons: its words, A opens it, A on it again shuts it)
  const edit = await ev(() => { const at = () => game.menuButtons().findIndex((b) => b.dataset.act === 'padedit'), go = () => { let n = 0; while (game.menuSel !== at() && n++ < 60) window.__tap(13); return game.menuSel === at(); }, rows = () => game.menuButtons().filter((b) => b.dataset.pact).length; const r = { words: game.menuButtons()[at()]?.textContent.trim(), before: rows(), there: go() }; window.__tap(0); r.open = rows(); r.words2 = game.menuButtons()[at()]?.textContent.trim(); r.again = go(); window.__tap(0); r.shut = rows(); const k = game.menuButtons().findIndex((b) => b.dataset.hint === 'padRumble'); let n = 0; while (game.menuSel !== k && n++ < 60) window.__tap(13); return r; });
  check('CTL-613 Controls (gamepad tab, a pad): Change Buttons has its words; A opens the twelve buttons\' list, A again shuts it', edit.words?.length > 3 && edit.before === 0 && edit.there && edit.open === 12 && edit.words2 !== edit.words && edit.again && edit.shut === 0, edit);
  await ev(() => { window.__tap(0); window.__tap(1); });
  const stay = await ev(() => game.screen);
  await ev(() => window.__tap(9));
  const back = await ev(() => [game.screen, document.querySelector('#pause .menu button.sel')?.dataset.act]);
  await ev(() => { window.__pad.connected = false; navigator.getGamepads = () => []; game.input.lastDevice = 'kbd'; game.step(0.05); });
  check('MENU-296 Controls (gamepad tab, a pad): its rows, then Change Buttons; the d-pad reaches Stick Dead Zone, right steps it (applied, its line shown); A on Vibration turns it off; B stays (the test strip\'s); Menu returns to the pause menu with Controls selected',
    padRows.slice(0, 7).join() === 'padCamSens,padInvert,camReturn,padDead,padRumble,padGlyphs,padedit' && dz.at && Math.abs(dz1[0] - (dz.d0 + 0.01)) < 1e-9 && dz1[1] === dz1[0] && /stick/.test(dz1[2]) && rum[0] === 'padRumble' && rum[1] === 'off' && rum[2] === false && stay === 'controls' && back[0] === 'pause' && back[1] === 'controls', { padRows, dz, dz1, rum, stay, back });
  await ev(() => { game.settings.padDead = 0.18; game.settings.padRumble = 'on'; game.settings.kbCamSens = 1; game.applySettings(); });
  // F9: nothing for a player; with Performance Overlay On it shows at once and F9 hides / shows it; Off hides it
  await page.keyboard.press('Escape'); await step(0.1);
  await page.keyboard.press('F9'); await step(0.05);
  const f0 = await ev(() => !!document.querySelector('#perf'));
  await page.keyboard.press('Escape'); await step(0.1);
  await page.click('#pause [data-act="settings"]'); await step(0.05);
  await page.click('#settings .set-fold'); await step(0.05);
  await page.click('#settings .seg[data-setting="perf"] button[data-v="on"]'); await step(0.05);
  const f1 = await ev(() => [!!document.querySelector('#perf'), JSON.parse(localStorage.getItem('sunshard_settings_v1')).perf]);
  await page.keyboard.press('F9'); await step(0.05);
  const f2 = await ev(() => !!document.querySelector('#perf'));
  await page.keyboard.press('F9'); await step(0.05);
  const f3 = await ev(() => !!document.querySelector('#perf'));
  await page.click('#settings .seg[data-setting="perf"] button[data-v="off"]'); await step(0.05);
  await page.keyboard.press('F9'); await step(0.05);
  const f4 = await ev(() => !!document.querySelector('#perf'));
  await page.keyboard.press('Escape'); await step(0.1); await page.keyboard.press('Escape'); await step(0.1);
  check('MENU-296 F9: a player\'s F9 opens nothing; Performance Overlay On shows it (stored), F9 then hides and shows it; Off hides it and F9 opens nothing again', !f0 && f1[0] && f1[1] === 'on' && !f2 && f3 && !f4 && await ev(() => game.state) === 'play', { f0, f1, f2, f3, f4 });
}
// ---- MENU-296: Quick Setup asks three things (camera, movement, text size); the language a switch in its corner, first for
//      the keys; no device, button names or distance rows; Use Defaults resets only those; Back returns to Settings
{
  await page.keyboard.press('Escape'); await step(0.1);
  await page.click('#pause [data-act="settings"]'); await step(0.05);
  await ev(() => { game.settings.camDist = 'near'; game.settings.moveAuto = 'off'; game.settings.camAuto = 'off'; game.settings.camera = 'lba'; game.applySettings(); });
  await page.click('#settings [data-act="su_open"]'); await step(0.4);   // (Quick Setup ignores presses for 0.3 s after opening)
  const su = await ev(() => { const E = document.querySelector('#setup'), r = (e) => e.getBoundingClientRect(), c = r(E.querySelector('.su-corner')), p = r(E.querySelector('.su-panel'));
    return { rows: game.setup248.items().map((e) => e.dataset.su || e.dataset.act), corner: { right: Math.round(innerWidth - c.right), top: Math.round(c.top), clear: c.bottom <= p.top + 1 || c.left >= p.right - 1 }, sel: E.querySelector('.sel')?.dataset.su, draw: !!E.querySelector('[data-su="camera"] .su-cam'), line: E.querySelector('[data-su="textSize"] .su-x').textContent }; });
  await page.keyboard.press('ArrowDown'); await step(0.05);
  const su1 = await ev(() => document.querySelector('#setup .sel')?.dataset.su);
  await ev(() => { const k = game.setup248.items().findIndex((e) => e.dataset.act === 'su_defaults'); game.menuSel = k; game.focusMenu(); });
  await page.keyboard.press('Enter'); await step(0.1);
  const su2 = await ev(() => ({ screen: game.screen, sel: document.querySelector('#settings .sel')?.dataset.act, s: [game.settings.camera, game.settings.controls, game.settings.moveAuto, game.settings.camAuto, game.settings.textSize, game.settings.camDist] }));
  await page.keyboard.press('Escape'); await step(0.1); await page.keyboard.press('Escape'); await step(0.1);
  await ev(() => { game.settings.camDist = 'far'; game.applySettings(); });
  check('MENU-296 Quick Setup: the language switch (in the top-right corner, clear of the panel), then Camera (with its drawing), Movement, Text size, Use Defaults, Done; opened from Settings on the switch; ↓ Camera; Use Defaults: Follow, Classic, both Auto, Normal text, the distance untouched; back to Settings on Quick Setup',
    su.rows.join() === 'lang,camera,controls,textSize,su_defaults,su_start' && su.corner.right < 40 && su.corner.top < 40 && su.corner.clear && su.sel === 'lang' && su.draw && /Settings, More settings/.test(su.line) && su1 === 'camera'
    && su2.screen === 'settings' && su2.sel === 'su_open' && su2.s.join() === 'follow,classic,on,on,normal,near', { su, su1, su2 });
}
// ---- MENU-296: stored settings keep their meaning (a fresh page per case); the escape shows today's page exactly
{
  const KEY = 'sunshard_settings_v1';
  const load = async (set, q = '?nocine') => { await ev(([k, v]) => { if (v === 'keep') return; if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }, [KEY, set]); await open(page, q); return ev(() => (game.syncSettingsUI(), { c: game.settings.controls, cam: game.settings.camera, mv: game.settings.moveAuto, ca: game.settings.camAuto, ac: game.settings.autoControls, vol: game.settings.volume, mvChip: document.querySelector('#settings .seg[data-setting="controls"] .on')?.dataset.v, camChip: document.querySelector('#settings .seg[data-setting="camera"] .on')?.dataset.v })); };
  const base = { v: 2, langV: 1, voiceV: 5, rumbleV: 1, camDistV2: 1, camDistV3: 1, qv: 4 };
  const on = await load({ ...base, controls: 'classic', camera: 'follow', autoControls: 'on' });
  const off = await load({ ...base, controls: 'modern', camera: 'lba', autoControls: 'off' });
  const none = await load({ ...base, controls: 'classic', camera: 'follow' });
  check('MENU-296 migration: Controls by Device on → both Auto; off → Modern and Fixed by hand, kept; missing → Auto (the old default); Volume full in each',
    on.mv === 'on' && on.ca === 'on' && on.mvChip === 'auto' && on.camChip === 'auto' && off.mv === 'off' && off.ca === 'off' && off.c === 'modern' && off.cam === 'lba' && off.mvChip === 'modern' && off.camChip === 'lba' && none.mv === 'on' && none.ca === 'on' && [on, off, none].every((x) => x.vol === 1), { on, off, none });
  // a pad with Movement Auto and Camera by hand (Follow): Modern movement, the Follow camera kept; the keyboard again: Classic
  const mix = await ev(() => { const s = game.settings; s.moveAuto = 'on'; s.camAuto = 'off'; s.camera = 'follow'; game.applySettings(); game._ctrlDev = null;
    game.input.lastDevice = 'pad'; game.controlsByDevice(); const a = [s.controls, s.camera]; game.input.lastDevice = 'kbd'; game.controlsByDevice(); return { pad: a, kbd: [s.controls, s.camera] }; });
  check('MENU-296 a device change with Movement Auto and Camera by hand: a pad gives Modern and keeps Follow; the keyboard Classic and Follow', mix.pad.join() === 'modern,follow' && mix.kbd.join() === 'classic,follow', mix);
  // Performance Overlay stored On: the overlay is up from the start (as its line says), F9 hides it, the switch stays On
  await load({ ...base, menuV: 1, perf: 'on' });
  const pOn = [await ev(() => !!document.querySelector('#perf'))];
  await page.keyboard.press('F9'); await step(0.05);
  pOn.push(await ev(() => [!!document.querySelector('#perf'), game.settings.perf]));
  check('MENU-296 Performance Overlay stored On: shown from the start; F9 hides it, the switch stays On', pOn[0] && !pOn[1][0] && pOn[1][1] === 'on', pOn);
  // the escape: today's four tabs, Controls by Device with the stored meaning, the seven-row Quick Setup, F9 for everyone
  const old = await load({ ...base, controls: 'modern', camera: 'lba', autoControls: 'off', menuV: 1, moveAuto: 'off', camAuto: 'off', volume: 0.5 }, '?nocine&menu296=old');
  const oldUI = await ev(() => { const S = document.querySelector('#settings'); game.setup248.open(true); game.step(0.05);
    const r = { tabs: [...S.querySelectorAll('.set-tabs [data-tab]')].map((b) => b.dataset.tab).join(), keys: [...S.querySelectorAll('[data-setting], [data-range]')].map((e) => e.dataset.setting || e.dataset.range).sort().join(), ac: S.querySelector('.seg[data-setting="autoControls"] .on')?.dataset.v,
      auto: !!S.querySelector('.seg[data-setting="controls"] [data-v="auto"]'), tune: document.querySelectorAll('#controls .ct-tune').length, setup: [...document.querySelectorAll('#setup .su-row')].map((e) => e.dataset.su).join(), master: game.audio.vol.master };
    game.setup248.close(true); game.step(0.05); return r; });
  await page.keyboard.press('F9'); await step(0.05);
  const oldF9 = await ev(() => !!document.querySelector('#perf'));
  await page.keyboard.press('F9'); await step(0.05);
  check('MENU-296 escape ?menu296=old: four tabs, every old row (Controls by Device off, as stored), no Auto chip, no device rows on Controls, no master Volume applied; Quick Setup\'s seven rows; F9 opens the overlay for anyone',
    oldUI.tabs === 'game,controls,display,sound' && oldUI.keys === 'aimAssist,autoControls,autoTalk,camDist,camera,controls,difficulty,fps,hud,kbCamSens,kbInvert,lang,lockMode,minimap,music,padCamSens,padDead,padGlyphs,padInvert,padRumble,quality,sfx,shake,textSize,textSpeed,tips,visual,voice,voiceMode,weather'
    && oldUI.ac === 'off' && !oldUI.auto && oldUI.tune === 0 && oldUI.setup === 'lang,textSize,dev,padGlyphs,controls,camera,camDist' && oldF9 && old.c === 'modern' && old.cam === 'lba' && Math.abs(oldUI.master - 0.8) < 1e-9, { old, oldUI, oldF9 });
  // Controls by Device turned on under the escape: back on the new page, both rows on Auto
  await ev(() => document.querySelector('#settings .seg[data-setting="autoControls"] button[data-v="on"]').click());
  const back = await load('keep');   // (the settings as the escape left them)
  check('MENU-296: Controls by Device turned on under the escape reads as both Auto on the new page', back.mv === 'on' && back.ca === 'on' && back.mvChip === 'auto' && back.camChip === 'auto' && back.vol === 0.5, back);
}

const fails = done(errs);
await browser.close();
process.exit(fails ? 1 : 0);
