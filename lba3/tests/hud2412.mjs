// HUD-2412 (registry row 475; src/game/quickbar2412.js; the owner's yes to the drawing, 24.12): the play HUD on from the
// start and the six places for spells and items, by real presses.
//   a new profile and one with the old default stored both get the HUD on screen, the small map off; a profile that had
//   chosen "Always on" keeps the small map; `?hud2412=old` gives each its own settings back;
//   5 and 6 cast (magic paid, the recharge, the ball stays in his hand), again at once does nothing, no magic says so;
//   7 the ward (a second press costs nothing), 8 the conch, 9 the lantern on and off, 0 the penguin; F1 shows the
//   behaviour for a moment; nothing in a talk, the inventory, as Zoé; a click on a place; a pad: RT + d-pad ↑ casts and
//   changes neither behaviour nor weapon, without RT the d-pad picks behaviours. A place he has nothing for isn't there.
// SHOTS=dir: pictures (wide, Hebrew, a phone held sideways and upright). Automated runtime only (SwiftShader). SERVE=1.
import fs from 'node:fs';
import { launch, open, menu, checker } from './lib/boot.mjs';
import { serveLocal } from './lib/serve.mjs';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-11-town.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const snap = async (p, name) => { if (!SHOTS) return; await p.evaluate(() => { game.renderer.render(); }); await p.screenshot({ path: `${SHOTS}/${name}.jpg`, type: 'jpeg', quality: 88, timeout: 180000 }); };
const look = () => ev(() => { const b = document.body.classList, vis = (q) => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== 'none'; }; return { cls: b.contains('hud2412'), lba: b.contains('hud-lba'), hud: game.settings.hud, mm: game.settings.minimap, map: vis('#minimap'), beh: vis('#behaviour'), op: getComputedStyle(document.querySelector('#stats')).opacity }; });

// ---------------------------------------------------------------- the settings: new, the old default stored, "Always on", and back
const KEY = 'sunshard_settings_v1';
await open(page, '?nocine');
const fresh = await look();
const again = async (over, q = '?nocine') => { await ev(([K, o]) => { const s = { ...JSON.parse(localStorage.getItem(K) || '{}'), ...o }; if (!('hud24' in o)) delete s.hud24; localStorage.setItem(K, JSON.stringify(s)); }, [KEY, over]); await open(page, q); return look(); };
check('a new profile: on screen, no small map, the small row of behaviours (HUD-2512)', fresh.cls && !fresh.lba && fresh.hud === 'modern' && fresh.mm === 'off' && !fresh.map && fresh.beh, fresh);
const was = await again({ hud: 'lba', minimap: 'north' });
check('the old default stored: moved to the new one', was.cls && was.hud === 'modern' && was.mm === 'off', was);
await open(page, '?nocine&hud2412=old'); const back = await look();
check('?hud2412=old: its own settings back', !back.cls && back.lba && back.hud === 'lba' && back.mm === 'north', back);
const on = await again({ hud: 'modern', minimap: 'camera' });
check('"Always on" chosen before: keeps the small map', on.cls && on.mm === 'camera' && on.map, on);
await ev(([K]) => { const s = JSON.parse(localStorage.getItem(K)); s.hud = 'lba'; localStorage.setItem(K, JSON.stringify(s)); }, [KEY]); await open(page, '?nocine');
const clean = await look();
check('"Clean" chosen after the move stays', !clean.cls && clean.lba && clean.hud === 'lba', clean);
await again({ hud: 'lba', minimap: 'north' });

// ---------------------------------------------------------------- play
await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine'); await menu(page, 'continue');
await ev(() => {
  const G = game, h = G.hero, a = h.arms; P.settle(); 
  Object.assign(a, { lightning: false, wind: false, protect: false, conch: false, lantern: false, lanternOn: false, penguins: 0 });
  h.hp = h.maxHp; h.mp = h.mpMax; h.hasBall = true; h.combat.equip('ball', true); G.step(0.3);
  window.Q = () => Object.fromEntries([...document.querySelectorAll('#quickbar .qslot')].map((b) => [b.dataset.q, b.classList.contains('none') ? null : { n: b.querySelector('.qn').textContent, k: b.querySelector('.qk').textContent, cool: b.classList.contains('cool'), on: b.classList.contains('on'), out: b.classList.contains('out') }]));
  window.toasts = () => [...document.querySelectorAll('#toast .toast')].map((x) => x.textContent).join(' | ');
  window.S = () => ({ mp: h.mp, w: h.combat.weapon, cool: +h.combat.shotCool.toFixed(2), beh: h.behaviour, q: Q() });
});
const none = await ev(() => ({ any: document.querySelector('#quickbar').classList.contains('any'), q: Q() }));
check('nothing learned yet: no row at all', !none.any && Object.values(none.q).every((x) => x === null), none);
// (this save knows the lightning already: forgotten here, so that learning it is news)
const got = await ev(() => { const a = game.hero.arms; game.quick.had = new Set(); a.lightning = true; game.step(0.1); const one = Q(), news = document.querySelector('.qslot[data-q=lightning]').classList.contains('new'); Object.assign(a, { wind: true, protect: true, conch: true, lantern: true, penguins: 2 }); game.step(0.1); return { one, news, all: Q() }; });
check('lightning learned: its place alone, marked as new, named 5', got.one.lightning?.k === '5' && got.one.wind === null && got.news, got.one);
check('all six: the keys 5 6 7 8 9 0, the penguins counted', Object.values(got.all).map((x) => x?.k).join('') === '567890' && got.all.penguin.n === '2' && got.all.conch.n === '', got.all);
await snap(page, 'wide');
// HUD-2512 (row 547): nothing lies on anything else, on a wide and a small window; faint at rest, whole for a moment after a use
const calm = await ev(() => { game.step(7); return !document.querySelector('#quickbar').classList.contains('awake'); });
for (const [w, hh] of [[1280, 720], [1024, 768], [1920, 1080]]) {
  await page.setViewportSize({ width: w, height: hh });
  const over = await ev(() => { document.querySelector('#weapon .alt').textContent; const L = ['#stats', '#behaviour', '#quickbar', '#weapon', '#minimap', '#objective.show', '#prompt.show'].map((s) => [s, document.querySelector(s)]).filter(([, e]) => e && getComputedStyle(e).display !== 'none').map(([s, e]) => [s, e.getBoundingClientRect()]), bad = []; for (const [a, p] of L) { if (p.left < 0 || p.top < 0 || p.right > innerWidth || p.bottom > innerHeight) bad.push(a + ' off the window'); for (const [b, q] of L) if (a < b && p.left < q.right && q.left < p.right && p.top < q.bottom && q.top < p.bottom) bad.push(a + ' on ' + b); } return bad; });
  check(`${w} x ${hh}: nothing lies on anything else`, !over.length, over);
}
await page.setViewportSize({ width: 1280, height: 720 });
const woke = await ev(() => { P.tap('Digit9', 0.1); const r = document.querySelector('#quickbar').classList.contains('awake'); P.tap('Digit9', 0.1); game.step(4); return r; });
check('faint at rest, whole when a place is used', calm && woke, { calm, woke });

const c5n = await ev(() => { const h = game.hero, m = h.mp; P.tap('Digit5', 0.1); const r = { paid: m - h.mp, toast: toasts(), cool: Q().lightning.cool }; game.step(3); return r; });
check('5 with nobody in reach: nothing spent, and it is said', c5n.paid === 0 && !c5n.cool && /close enough/.test(c5n.toast), c5n);
// (a mite put before him, taken away after)
const c5 = await ev(async () => { const { createEnemy } = await import('./src/game/enemies.js'); const h = game.hero, e = createEnemy(game, { id: 'mite_hud', kind: 'mite', x: h.pos.x, z: h.pos.z + 3, hp: 9 }); game.enemies.push(e);
  const was = h.invuln; h.angle = 0; h.invuln = 99; h.combat.lastAim = { x: 0, z: 1 };
  const f0 = game.weapons.stats.fired, m = h.mp, r = { id: e.id }; P.tap('Digit5', 0.1); r.paid = m - h.mp; r.fired = game.weapons.stats.fired - f0; r.w = h.combat.weapon; r.cool = Q().lightning.cool; r.n = Q().lightning.n;
  P.tap('Digit5', 0.05); r.again = m - h.mp; game.step(1.3); r.coolEnd = Q().lightning.cool; e.setPresent?.(false); game.enemies.splice(game.enemies.indexOf(e), 1); h.invuln = was; h.mp = h.mpMax; h.combat.equip('ball', true); game.step(0.2); return r; });
check('5: the lightning strikes, 3 magic, the ball still in his hand, recharging; again at once: nothing', c5.paid === 3 && c5.fired === 1 && c5.again === 3 && c5.w === 'ball' && c5.cool && !c5.coolEnd && c5.n === '3', c5);
const c6 = await ev(() => { const r = {}, n0 = game.wind.stats.casts + game.wind.stats.puffs; P.tap('Digit6', 0.2); r.n = game.wind.stats.casts + game.wind.stats.puffs - n0; r.b = S(); game.step(1.3); return r; });
check('6: the wind, the ball still in his hand', c6.n === 1 && c6.b.w === 'ball', c6);
const mid = await ev(() => { const h = game.hero, n0 = game.weapons.stats.fired; P.tap('KeyF', 0.05); const busy = h.combat.busy; for (let i = 0; i < 40 && h.combat.busy; i++) game.step(1 / 60); P.tap('Digit6', 0.1); return { busy, n: game.weapons.stats.fired - n0 }; });
check('6 right after a throw: cast as soon as he is free', mid.n === 1, mid);
const c7 = await ev(() => { const h = game.hero, r = {}; h.mp = h.mpMax; game.step(1.2); const m0 = h.mp; P.tap('Digit7', 0.3); r.paid = m0 - h.mp; r.t = game.gadgets.protectT; r.on = Q().protect.on; game.step(0.8); P.tap('Digit7', 0.3); r.paid2 = m0 - h.mp; return r; });
check('7: the ward, 3 magic; again while it holds costs nothing', c7.paid === 3 && c7.t > 14 && c7.on && c7.paid2 === 3, c7);
const c8 = await ev(() => { game.step(1); P.tap('Digit8', 0.2); const q = Q().conch, l = !!game.gadgets.lastConch; game.step(2.5); return { q, l }; });
check('8: the conch blown, recharging', c8.l && c8.q.cool && c8.q.on, c8);
const c9 = await ev(() => { P.tap('Digit9', 0.2); const a = game.hero.arms.lanternOn, q = Q().lantern.on; P.tap('Digit9', 0.2); return { a, q, b: game.hero.arms.lanternOn }; });
check('9: the lantern lit and out', c9.a && c9.q && !c9.b, c9);
// (he stands by a stall: turned until the ground ahead is level and open, as a player would)
const c0 = await ev(() => { game.step(1); const h = game.hero, F = game.physics; for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, X = Math.sin(a), Z = Math.cos(a), x = h.pos.x + X * 0.9, z = h.pos.z + Z * 0.9, y = F.groundAt(x, z, h.pos.y + 0.6); if (Math.abs(y - h.pos.y) < 0.2 && !F.blockedAt(x, z, y, 0.4) && !F.blockedAt(x + X * 0.8, z + Z * 0.8, y, 0.4)) { h.angle = a; break; } } P.tap('Digit0', 0.3); const q = Q().penguin; const r = { left: game.hero.arms.penguins, out: !!game.gadgets.penguin, q, toast: toasts() }; game.step(8.5); return r; });
check('0: a penguin set down, one left', c0.left === 1 && c0.out && c0.q.n === '1' && c0.q.on, c0);
const poor = await ev(() => { const h = game.hero, n0 = game.weapons.stats.fired; h.mp = 1; game.step(0.1); const q = Q(); P.tap('Digit5', 0.15); const r = { q: q.lightning, n: game.weapons.stats.fired - n0, toast: toasts() }; h.mp = h.mpMax; game.step(0.1); return r; });
check('no magic: the place is dim with 0, a press says why', poor.q.out && poor.q.n === '0' && poor.n === 0 && poor.toast.length > 0, poor);
const f1 = await ev(() => { const r = {}; P.tap(game.hero.behaviour === 'athletic' ? 'F1' : 'F2', 0.2); r.now = game.hud.modeShown; game.step(3); r.later = game.hud.modeShown; return r; });
check('a behaviour switched: shown for a moment, then gone', !!f1.now && !f1.later, f1);
const shut = await ev(() => { const h = game.hero, r = {}; const n0 = game.weapons.stats.fired; P.tap('KeyI', 0.3); r.st = game.state; P.tap('Digit5', 0.2); P.tap('KeyI', 0.3); P.settle(); r.inv = game.weapons.stats.fired - n0; const body = h.body; h.body = 'zoe'; game.step(0.05); r.any = document.querySelector('#quickbar').classList.contains('any'); P.tap('Digit5', 0.2); r.zoe = game.weapons.stats.fired - n0; h.body = body; game.step(0.05); return r; });
check('nothing in the inventory, nothing as Zoé', shut.st === 'inventory' && shut.inv === 0 && !shut.any && shut.zoe === 0, shut);
const mv = await ev(() => { const h = game.hero, n0 = game.weapons.stats.fired; game.step(1.2); game.input.keys.add('ArrowUp'); game.step(0.3); P.tap('Digit5', 0.15); game.input.keys.delete('ArrowUp'); game.step(1.2); return { n: game.weapons.stats.fired - n0, st: game.state }; });
check('5 while walking', mv.n === 1, mv);
const n0 = await ev(() => game.weapons.stats.fired);
const box = await page.locator('.qslot[data-q=lightning]').boundingBox(); await page.mouse.click(box.x + 20, box.y + 20);
const cl = await ev((n0) => { const thrown = game.ball.state; game.step(0.2); return { n: game.weapons.stats.fired - n0, ball: thrown, w: game.hero.combat.weapon }; }, n0);
check('a click on the place casts, throws no ball', cl.n === 1 && cl.ball === 'idle' && cl.w === 'ball', cl);
const wheel = await ev(() => { game.step(1.2); const n0 = game.weapons.stats.fired; game.input.keys.add('KeyG'); game.step(0.2); const o = game.hud.wselOpen; P.tap('Digit6', 0.05); game.input.keys.delete('KeyG'); game.step(0.4); return { o, n: game.weapons.stats.fired - n0, w: game.hero.combat.weapon }; });
check('with the wheel open: cast, and the weapon as it was', wheel.o && wheel.n === 1 && wheel.w === 'ball', wheel);

// ---------------------------------------------------------------- a pad: RT and a place's button
const pad = await ev(() => {
  const G = game, h = G.hero, r = {}; G.step(1.2); h.mp = h.mpMax;
  window.PAD = { connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
  navigator.getGamepads = () => [PAD];
  const set = (i, on) => { PAD.buttons[i] = { pressed: on, value: on ? 1 : 0 }; }, tap = (i) => { set(i, true); G.step(1 / 60); G.step(1 / 60); set(i, false); G.step(1 / 60); };
  PAD.axes = [0.6, 0, 0, 0]; G.step(0.05); PAD.axes = [0, 0, 0, 0]; G.step(0.1);
  r.dev = G.input.lastDevice; r.caps0 = Q().lightning.k;
  tap(13); r.behD = h.behaviour; tap(12); r.beh0 = h.behaviour; tap(15); r.beh1 = h.behaviour; G.step(0.5);
  const n0 = G.weapons.stats.fired; set(7, true); G.step(0.1); r.open = G.hud.wselOpen; r.caps = Object.values(Q()).map((x) => x.k); 
  window.padShot = () => 0;
  tap(12); r.shut = !G.hud.wselOpen; G.step(0.2); r.n = G.weapons.stats.fired - n0; r.beh = h.behaviour; r.still = !G.hud.wselOpen; set(7, false); G.step(0.3); r.w = h.combat.weapon; r.stop = G.input.lastDevice;
  set(7, true); G.step(0.1); const l0 = h.arms.lanternOn; tap(2); r.lant = h.arms.lanternOn !== l0; r.move = !!h.combat.move; set(7, false); G.step(0.3); if (h.arms.lanternOn) h.arms.lanternOn = false;
  set(7, true); G.step(0.2);
  return r; });
await snap(page, 'pad');
const signs = await ev(() => [...document.querySelectorAll('#quickbar .qslot')].filter((b) => { const k = b.querySelector('.qk').getBoundingClientRect(), i = b.querySelector('.qi').getBoundingClientRect(); return !k.height || k.bottom > i.top + 2; }).length);
check('RT held: the pad\'s signs stand over the places, none on a picture', signs === 0, signs);
await ev(() => { PAD.buttons[7] = { pressed: false }; game.step(0.2); });
check('a pad: the d-pad alone picks behaviours, the places show no button until RT is held', pad.dev === 'pad' && pad.caps0 === '' && pad.beh0 === 'normal' && pad.beh1 === 'athletic', pad);
check('RT held: the places name ↑ → ↓ ← X Y; ↑ casts, shuts the wheel, changes neither behaviour nor weapon; X is the lantern, no blow', pad.open && pad.caps.every((k) => k) && pad.shut && pad.still && pad.n === 1 && pad.beh === 'athletic' && pad.w === 'ball' && pad.lant && !pad.move, pad);
await ev(() => { navigator.getGamepads = () => []; game.input.lastDevice = 'kbd'; P.tap('F1', 0.2); });

// ---------------------------------------------------------------- the pill, Hebrew, the key page, the clean screen
const pill = await ev(() => { game.step(3); const w = document.querySelector('#weapon'), a = w.getBoundingClientRect(), b = document.querySelector('#quickbar').getBoundingClientRect(); return { cap: w.querySelector('.cap').textContent, name: w.querySelector('.name').textContent, op: getComputedStyle(w).opacity, apart: a.left - b.right }; });
check('bottom right: what he holds and its key, all the time, clear of the row', pill.cap === 'R' && pill.op === '1' && pill.apart > 20, pill);
await ev(() => { P.tap('KeyR', 0.05); }); await snap(page, 'switch');
const late = await ev(() => { const G = game, C = G.hero.combat, b = document.querySelector('.qslot[data-q="wind"]'); G.hero.mp = G.hero.mpMax; G.step(3); const n0 = G.weapons.stats.fired; const marks = [], mk = G.quick.mark; G.quick.mark = function (i, c) { marks.push(i + c); return mk.call(this, i, c); }; G.hero.hurtT = 9; P.tap('Digit6', 0); G.step(1.2); G.hero.hurtT = 0; G.step(0.1); G.quick.mark = mk; return { n: G.weapons.stats.fired - n0, no: marks.at(-1) === '1no', marks, quick: C.quick }; });
check('a press while he cannot, too long ago: not cast late, the place says so', late.n === 0 && late.no && !late.quick, late);
if (SHOTS) for (const [w, key] of [['wind', 'Digit6'], ['lightning', 'Digit5']]) {
  const e = await ev(async ({ w, key }) => { const G = game, h = G.hero; h.arms.sword = true; h.mp = h.mpMax;
    // (open ground towards the camera, side on to it)
    const c = G.camera.position, L = Math.hypot(c.x - h.pos.x, c.z - h.pos.z), dx = (c.x - h.pos.x) / L, dz = (c.z - h.pos.z) / L, free = (x, z) => { for (let k = 0; k <= 4; k++) if (G.physics.blockedAt(x + dz * k, z - dx * k, h.pos.y, 0.9)) return false; return true; };
    seek: for (let a = 2; a < 9; a++) for (let b = -6; b <= 6; b++) { const x = h.pos.x + dx * a + dz * b, z = h.pos.z + dz * a - dx * b; if (free(x, z)) { h.pos.set(x, G.physics.groundAt(x, z, h.pos.y + 1), z); break seek; } }
    h.angle = Math.atan2(dz, -dx); G.step(3); h.combat.equip('sword'); h.combat.lastAim = { x: dz, z: -dx }; h.angle = Math.atan2(dz, -dx); G.step(1);
    if (w === 'lightning') { const { createEnemy } = await import('./src/game/enemies.js'); const m = createEnemy(G, { id: 'mite_sw', kind: 'mite', x: h.pos.x + Math.sin(h.angle) * 3, z: h.pos.z + Math.cos(h.angle) * 3, hp: 60 }); G.enemies.push(m); G.step(0.2); }
    P.tap(key, 0.14); G.hud.toastEl?.replaceChildren?.(); return { w: h.combat.weapon, fired: G.weapons.stats.fired }; }, { w, key });
  check('cast with the sword in hand, still in it after: ' + w, e.w === 'sword', e); await snap(page, 'sword-' + w);
}
const cleanPlay = await ev(() => { const G = game; G.settings.hud = 'lba'; G.hero.mp = G.hero.mpMax; G.applySettings(); G.step(3); const n0 = G.weapons.stats.fired; P.tap('Digit5', 0.2); const r = { bar: getComputedStyle(document.querySelector('#quickbar')).display, n: G.weapons.stats.fired - n0 }; G.settings.hud = 'modern'; G.settings.lang = 'he'; G.applySettings(); G.step(3); return r; });
check('Clean: no row on screen, 5 still casts', cleanPlay.bar === 'none' && cleanPlay.n === 1, cleanPlay);
await snap(page, 'hebrew');
// the settings' own buttons, clicked as he clicks them (both rows lie under the page's "more")
await ev(() => { game.pause(); game.showScreen('settings'); }); await page.click('#settings .set-fold', { timeout: 60000 });
const row = (k) => page.locator(`#settings [data-setting="${k}"]`), pick = async (k, v) => { await row(k).locator(`[data-v="${v}"]`).click({ timeout: 60000 }); return look(); };
const order = await ev(() => [...document.querySelectorAll('#settings [data-setting="hud"] [data-v]')].map((b) => b.dataset.v + ':' + b.textContent));
await row('hud').scrollIntoViewIfNeeded(); if (SHOTS) await page.screenshot({ path: `${SHOTS}/settings.jpg`, type: 'jpeg', quality: 88, timeout: 180000 });
const s1 = await pick('hud', 'lba'), hint1 = await row('hud').locator('xpath=..').locator('.set-hint').textContent(), s2 = await pick('hud', 'modern');
const s3 = await pick('minimap', 'camera'), s4 = await pick('minimap', 'off');
check('the settings clicked: "On screen" first, Clean hides, back shows, the small map on and off, kept', order[0].startsWith('modern:') && order[1].startsWith('lba:') && s1.hud === 'lba' && !s1.cls && s2.hud === 'modern' && s2.cls && s3.mm === 'camera' && s4.mm === 'off' && await ev((k) => JSON.parse(localStorage.getItem(k)).minimap === 'off', KEY), { order, s1, hint1, s2, s3, s4 });
// a key he gave to something else is that thing's alone: no key on the place, the old way told, a click still casts
const reb = await ev(async () => {
  const I = await import('./src/engine/input.js'), Q = await import('./src/game/quickbar2412.js'), G = game; I.applyBindings({ map: 'Digit6' }); G.hideScreens?.(); G.setState('play'); G.hud.toasts?.splice?.(0); G.hero.mp = G.hero.mpMax; G.step(2);
  const s = document.querySelector('.qslot[data-q="wind"]'), n0 = G.weapons.stats.fired, r = { key: s.querySelector('.qk').textContent, five: document.querySelector('.qslot[data-q="lightning"] .qk').textContent, how: Q.quickToast(G.hud, 'sp_how_wind')[0], card: Q.quickCard('wind', () => '', false) };
  P.tap('Digit6', 0.3); r.fired = G.weapons.stats.fired - n0; I.applyBindings({}); return r; });
check('a key given to the map: not the wind\'s any more, its place without a key, the old way told', reb.key === '' && reb.five === '5' && reb.how === 'sp_how_wind' && reb.card === '' && reb.fired === 0, reb);
check('no page errors', !errs?.length, errs);
await browser.close();

if (SHOTS) for (const [n, w, h] of [['phone-side', 844, 390], ['phone-up', 390, 844]]) {
  const L = await launch({ width: 960, height: 540 }); const ctx = await L.browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); await ctx.addInitScript(() => { window.__setup248 = 'skip'; });
  if (process.env.SERVE) await serveLocal(ctx); const p = await ctx.newPage(); await open(p, '?nocine'); await p.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(p, '?nocine'); await menu(p, 'continue');
  await p.evaluate(() => { const G = game; P.settle();  Object.assign(G.hero.arms, { lightning: true, wind: true, protect: true, conch: true, lantern: true, penguins: 2 }); G.input.lastDevice = 'touch'; document.querySelector('#touch').classList.remove('hidden'); G.step(5); });
  await snap(p, n); await L.browser.close();
}
done();
