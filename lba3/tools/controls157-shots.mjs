// CONTROLS-157 (P157): the pictures for captures/controls-157/ — the HUD's hints with the keyboard and with a gamepad
// (a simulated standard pad: letters, then the PlayStation-style shapes), the Hebrew line, Settings → Controls →
// Advanced, and the controls page's two layouts. Then: python3 tools/controls157-sheet.py → sheet.png.
//   SERVE=1 node tools/controls157-shots.mjs
// Automated runtime only (SwiftShader, headless Chromium).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../captures/controls-157/', import.meta.url));
mkdirSync(OUT, { recursive: true });
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const shots = [];
const shot = async (id, label, clip) => { const file = OUT + id + '.png'; await page.waitForTimeout(600); await ev(() => { try { game.renderer.render(); } catch { /* (a menu over the game) */ } }); await page.screenshot({ path: file, timeout: 180000, ...(clip ? { clip } : {}) }); shots.push({ id, label, file: id + '.png' }); console.log('shot', id); };

await open(page, '?nocine&menu296=old');   // (MENU-296: these shots document CONTROLS-157's tabbed Settings)
await menu(page, 'new');
await ev(() => {
  const G = window.game; G.testFreeze = true; P.settle();
  const btn = (p) => ({ pressed: p, value: p ? 1 : 0 });
  window.PAD = { connected: true, id: '', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => btn(false)) };
  navigator.getGamepads = () => [window.PAD];
  window.toPad = () => { PAD.axes = [0.5, 0, 0, 0]; G.step(1 / 60); PAD.axes = [0, 0, 0, 0]; G.step(0.05); };
  window.toKbd = () => { dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyO' })); dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyO' })); G.step(0.05); };   // (an unbound key)
  window.atCupboard = () => { const s = G.room?.searches?.find((x) => x.id === 'cupboard'); if (!s) return false; const h = G.hero; h.pos.set(s.x + 0.3, 0, s.z); h.angle = -Math.PI / 2; h.vel?.set(0, 0); h.onGround = true; G.step(0.3); return true; };
  window.hints = () => {
    const G = window.game, h = G.hud;
    // the mode caption (a switch to Athletic), a toast naming keys, the prompt at the cupboard
    G.hero.setBehaviour('athletic'); h.modeCap('athletic');
    h.toast('hint_jump', { b: h.kref('b2'), k: h.kref('action') }, 60000);
    atCupboard(); G.step(0.2);
    G.hud.forceStats = true; G.hud.stats(G.hero);
  };
  G.settings.hud = 'modern'; G.applySettings();   // (the Always-on bar shows the behaviour badges)
});
// 1. keyboard
await ev(() => { toKbd(); hints(); });
await shot('hud-kbd', 'Keyboard: prompt, mode caption, toast, behaviour bar');
// 2. gamepad, letters
await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); toPad(); hints(); game.step(0.05); });
await shot('hud-pad', 'Gamepad (A B X Y): the same hints');
// 3. gamepad, PlayStation-style shapes, and the behaviour menu
await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); game.settings.padGlyphs = 'ps'; game.applySettings(); toPad(); hints(); game.step(0.05); });
await shot('hud-ps', 'Gamepad (✕ ○ □ △): the same hints');
await ev(() => { game.settings.padGlyphs = 'auto'; game.applySettings(); game.step(0.05); });
// 4. the tip panel and the inventory with a pad
await ev(() => { game.setState('inventory'); game.inventory.show(true); game.step(0.05); });
await shot('inv-pad', 'Gamepad: the inventory\'s lines');
await ev(() => { game.inventory.show(false); game.setState('play'); game.step(0.05); });
// 5. Hebrew, pad
await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); game.settings.lang = 'he'; game.applySettings(); toPad(); hints(); game.step(0.05); });
await shot('hud-pad-he', 'Hebrew, gamepad: only the text right to left');
await ev(() => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); game.settings.lang = 'en'; game.applySettings(); game.settings.hud = 'lba'; game.applySettings(); toKbd(); game.step(0.05); });
// 6. Settings → Controls → Advanced (with the pad in use)
await ev(() => { game.pause(); game.act('settings'); game.setAdv = { controls: true }; game.setTabTo('controls'); toPad(); game.syncSettingsUI();
  const it = game.settingsItems(); game.menuSel = it.findIndex((e) => e.dataset?.hint === 'padCamSens'); game.focusMenu(true); game.step(0.05); });
await shot('settings-pad', 'Settings, Controls, Advanced: each device\'s camera tuning');
// 7. the controls page: keyboard, then gamepad
await ev(() => { toKbd(); game.act('back'); game.act('controls'); game.step(0.05); });
await shot('controls-kbd', 'Controls page: keyboard + mouse');
await ev(() => { toPad(); game.ctTab('pad'); game.menuSel = 0; game.focusMenu(); game.step(0.05); });
await shot('controls-pad', 'Controls page: gamepad');
// 8. Settings' Advanced fold selected: its line (nine labels), English and Hebrew
await ev(() => { game.act('back'); game.act('settings'); game.setAdv = {}; game.setTabTo('controls');
  const it = game.settingsItems(); game.menuSel = it.findIndex((e) => e.classList.contains('set-fold')); game.focusMenu(true); game.step(0.05); });
await shot('settings-fold', 'Settings: the Advanced fold\'s line');
await ev(() => { game.settings.lang = 'he'; game.applySettings(); game.syncSettingsUI(); game.focusMenu(true); game.step(0.05); });
await shot('settings-fold-he', 'Settings (Hebrew): the Advanced fold\'s line');
await ev(() => { game.settings.lang = 'en'; game.applySettings(); game.act('back'); game.act('resume'); game.step(0.1); });
// 9. the behaviour menu (the default LBA HUD): Ctrl held on the keyboard, LT held on the pad
const behShot = async (id, label) => { await page.waitForTimeout(300); await ev(() => { game.renderer.render(); game.behMenu.render(game.renderer.renderer, 1 / 60); }); await page.screenshot({ path: OUT + id + '.png', timeout: 180000 }); shots.push({ id, label, file: id + '.png' }); console.log('shot', id); };
await ev(() => { toKbd(); dispatchEvent(new KeyboardEvent('keydown', { code: 'ControlLeft' })); game.step(0.1); });
await behShot('behmenu-kbd', 'Behaviour menu, keyboard (Ctrl held): 1-4');
await ev(() => { dispatchEvent(new KeyboardEvent('keyup', { code: 'ControlLeft' })); game.step(0.05); toPad(); PAD.buttons[6] = { pressed: true, value: 1 }; game.step(0.1); });
await behShot('behmenu-pad', 'Behaviour menu, gamepad (LT held): d-pad arms');
await ev(() => { PAD.buttons[6] = { pressed: false, value: 0 }; game.step(0.05); });
writeFileSync(OUT + 'shots.json', JSON.stringify(shots, null, 1));
console.log(errs.length ? 'ERRORS ' + errs.join(' | ') : 'no page errors');
await browser.close();
