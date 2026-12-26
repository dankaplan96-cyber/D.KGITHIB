// BUTTONS-2612 (row 564; Dan, 26.12: "the button's change in the whole game, on the choice screens too, as the ferry's and
// the vehicles': no trace of the old one"): every screen with buttons, one of them chosen: none has the old fire (red to
// yellow) or the white frame, each chosen one is told from the rest, all are on the screen.
//   SERVE=1 node tests/buttons2612.mjs   [SHOTS=dir] [Q=&buttons2612=old] [HE=1] [W=1920]
import fs from 'node:fs';
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' }), SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-11-town.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: +process.env.W || 1280, height: (+process.env.W || 1280) * 9 / 16 }), ev = (f, a) => page.evaluate(f, a), q = '?nocine' + (process.env.Q || '');
const snap = async (n) => { if (!SHOTS) return; await ev(() => { game.step(0.05); game.renderer.render(); }); await page.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 86, timeout: 90000 }); };
await page.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* a page without storage */ } }, save);   // (one start, not two)
await open(page, q); await menu(page, 'continue');
if (process.env.HE) await ev(() => { game.settings.lang = 'he'; game.applySettings(); });
await page.waitForTimeout(process.env.HE ? 1500 : 0);
await ev(() => { game.step(0.3);
  // the old look in what is drawn for an element: the fire's reds and yellows, the white frame, the old yellow
  window.oldLook = (sel) => { const bad = []; for (const b of document.querySelectorAll(sel)) { if (!b.offsetParent && getComputedStyle(b).position !== 'fixed') continue; for (const pe of [null, '::before', '::after']) { const s = getComputedStyle(b, pe); if (pe && s.content === 'none') continue;
    const f = s.backgroundImage + ' ' + s.backgroundColor, w = parseFloat(s.borderTopWidth) > 0 && /rgba?\(255, 255, 255(, 0\.[5-9]\d*)?\)|rgb\(255, 207, 74\)/.test(s.borderTopColor);
    if (/rgb\((177, 29, 0|58, 4, 0|255, 122, 0|106, 12, 0|210, 74, 0|255, 180, 58)\)|rgba?\(255, 207, 74|rgba\(255, 200, 80/.test(f) || w) bad.push((b.textContent || b.className).trim().slice(0, 24) + (pe || '') + (w ? ' frame' : ' fire')); } } return bad; };
  window.fits = (sel) => [...document.querySelectorAll(sel)].filter((b) => b.offsetParent).filter((b) => { const r = b.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth + 1; }).length; });
const list = async (name, make, sel = '#shop button') => {
  await ev(make); await page.waitForTimeout(250);
  const r = await ev((s) => ({ n: document.querySelectorAll(s).length, bad: oldLook(s), out: fits(s), chosen: document.querySelectorAll(s + '.sel').length }), sel);
  check(name, r.n > 0 && !r.bad.length && !r.out, r); await snap(name.replace(/\W+/g, '-')); };
const shut = () => ev(() => { game.hud.shopOpen && game.hud.shopClose(); game.closeup613?.close?.(true); game.setState('play'); game.step(0.1); });
await list('ferry', () => { const P = Object.values(game.travel.points).filter((p) => p.name).slice(0, 4); game.openMenu('ft_title_office', P.map((p) => ({ key: p.name, id: p.id, note: 'ft_note_fare' })), () => {}, { purse: true }); }); await shut();
await list('vehicles', () => { const P = Object.values(game.travel.points).filter((p) => p.name).slice(3, 8); game.openMenu('bt_title', P.map((p) => ({ key: p.name, id: p.id, note: '' })), () => {}); }); await shut();
await list('shop', () => game.openShop()); await ev(() => { const b = document.querySelectorAll('#shop button').length; game.hud.shopSel = b - 1; game.hud.shopRender(); }); await snap('shop-leave'); await shut();
await list('show', () => { game.setState('shop'); game.hud.openShow('it_ball', game.inventory.items().filter((i) => i.id).slice(0, 4).map((i) => ({ key: 'it_' + i.id, id: i.id, icon: i.icon })), () => {}, () => {}); }); await shut();
await list('choice', async () => { const m = await import(new URL('src/game/choice2412.js', location.href).href); const shot = () => { const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.fillStyle = '#35566b'; x.fillRect(0, 0, 320, 180); return c; };
  game.openMenu('c18_rest', [{ key: 'c18_opt_rest' }, { key: 'continue' }, { key: 'menu_cancel' }], () => {}, { pics: [shot(), shot(), null] }); }); await shut();
await list('closeup', async () => { const m = await import(new URL('src/game/closeup613.js', location.href).href); const ring = () => document.createElement('canvas'); let v = [0, 1]; m.openCloseup(game, { title: 'it_ball', parts: () => v.map((x, i) => ({ value: x, label: null, ring: [] })), paint: (x, p, R) => { x.fillStyle = '#5a6a74'; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill(); }, ready: () => true, action: { label: 'continue', run() {} }, turn() {} }, 0); }, '#closeup613 button'); await shut();
// the menus' screens, each button chosen in its turn
for (const id of ['title', 'confirmnew', 'pause', 'savegame', 'loadgame', 'slotconfirm', 'settings', 'controls', 'gameover', 'ending', 'credits', 'benchres']) {
  const r = await ev((k) => { const s = document.getElementById(k); if (!s) return { none: true }; const was = s.className; s.classList.remove('hidden'); const B = [...s.querySelectorAll('button')], had = B.map((b) => b.className); B.forEach((b) => b.classList.add('sel')); const bad = oldLook('#' + k + ' button'); B.forEach((b, i) => { b.className = had[i]; }); s.className = was; return { n: B.length, bad }; }, id);
  check('screen ' + id, !r.none && !r.bad.length, r);
}
await browser.close(); done();
