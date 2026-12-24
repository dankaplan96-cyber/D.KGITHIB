// ITEMS-2312 (src/game/items2312.js, the owner 23.12): no tool without a use of its own. Automated runtime only.
//   node tests/items2312.mjs      (SERVE=1: serves this checkout; PICS=<dir>: pictures too)
//   1. an old save with the laser, the heat flask and the Cold Flask: gone or joined, the kashes back once, a free hand
//   2. the pocket set until the fork, then one tool: it hears, and its ring throws a drone off
//   3. the lance with Mira's flask: the spray chills, cools the story's hot things, spends the lance's tank, fills at water
//   4. the monks' frozen chest: the wind spell from behind the brazier frees it; from another side it does not
//   5. Nara sells no pistol and no cells; ?items=old: everything as before
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const PICS = process.env.PICS; if (PICS) fs.mkdirSync(PICS, { recursive: true });
const { browser, page } = await launch(); const errs = []; page.on('pageerror', (e) => errs.push(e.message));
const { check: ok } = checker();
const ev = (f, a) => page.evaluate(f, a);
const RAW = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const ALL = { pocketset: true, lance: true, water: 5, fork: true, line: true, laser: true, charge: 12, heatflask: true, heat: 40, lightning: true, protect: true, wind: true, blowgun: true, blowtron: true, darts: 9, glove: true, conch: true, lantern: true, penguins: 1 };
async function load(arms, { q = '', weapon = 'ball', prev = 'fists', flags = {} } = {}) {
  const s = JSON.parse(RAW); s.hero.coins = 100; s.hero.arms = { ...(s.hero.arms || {}), ...arms }; s.hero.weapon = weapon; s.hero.prevWeapon = prev; Object.assign(s.flags, flags);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.stringify(s)); await open(page, '?nocine' + q); await menu(page, 'continue');
  return ev(() => { window.TT = []; const o = game.hud.toast.bind(game.hud); game.hud.toast = (k, v) => { TT.push([k, v?.n]); return o(k, v); }; P.settle(); for (let i = 0; i < 60; i++) game.step(0.05); const h = game.hero, a = h.arms; return { coins: h.coins, w: h.combat.weapon, prev: h.prevWeapon, laser: a.laser, heat: a.heatflask, lance: a.lance, water: a.water, cold: a.coldflask, owns: ['pocketset', 'fork', 'lance', 'laser', 'heatflask', 'coldflask'].filter((k) => h.combat.has(k)), items: game.inventory.items().map((i) => i.id), toasts: TT }; });
}
async function pic(name) { if (!PICS) return; await ev(() => game.renderer.render()); await page.waitForTimeout(300); await page.screenshot({ path: `${PICS}/${name}.jpg`, type: 'jpeg', quality: 85 }); }

// 1.
const a1 = await load({ ...ALL, lance: false, coldflask: true, cold: 3 }, { weapon: 'laser', prev: 'pocketset', flags: { w5n_flask: true } });
ok('an old save: laser and heat flask gone, 100 + 30 + 10 + 20 kashes back, said once', !a1.laser && !a1.heat && a1.coins === 160 && a1.toasts.filter((t) => t[0] === 'it23_toast_back').length === 1, a1);
ok('… and the hand is on a tool he has; a Cold Flask with no lance brings one', a1.w === 'ball' && a1.prev === 'fork' && a1.lance && a1.cold && a1.water === 8, [a1.w, a1.prev, a1.water]);
ok('… the wheel and the bag hold one fork and one lance', a1.owns) === '["fork","lance"]' && !a1.items.some((i) => ['pocketset', 'laser', 'heatflask', 'coldflask'].includes(i)), JSON.stringify(a1.items);
const again = await ev(() => { game.save(false); return JSON.parse(localStorage.getItem('lba3_save_v1')); });
const again2 = await (async () => { await open(page, '?nocine'); await menu(page, 'continue'); return ev(() => { window.TT = []; const o = game.hud.toast.bind(game.hud); game.hud.toast = (k, v) => { TT.push([k]); return o(k, v); }; P.settle(); for (let i = 0; i < 60; i++) game.step(0.05); return { coins: game.hero.coins, n: TT.filter((t) => t[0] === 'it23_toast_back').length }; }); })();
ok('… a second load gives nothing more', again.hero.coins === 160 && again2.coins === 160 && again2.n === 0, again2);

// 2.
const b1 = await load({ ...ALL, fork: false, laser: false, heatflask: false });
ok('before the fork Arthur\'s set is there as it was', b1.owns.includes('pocketset') && !b1.owns.includes('fork'), b1.owns);
const b2 = await ev(() => {
  const g = game, h = g.hero, T = g.gadgets.tools; h.arms.fork = true; h.combat.equip('fork', true); for (let i = 0; i < 5; i++) g.step(0.05);
  const hums = g.story.kit2.hums; g.story.kit2.hums = () => [{ room: g.room?.id ?? 'citadel', id: 'zz', x: h.pos.x + 4, y: h.pos.y, z: h.pos.z }]; for (let i = 0; i < 20; i++) g.step(0.05); const sense = T.sense?.d; g.story.kit2.hums = hums;
  let deaf = 0; const e = { alive: true, present: true, pos: h.pos.clone(), squeal: (t) => { deaf = t; return true; }, update() {}, id: 'zz' }; e.pos.x += 3; const list = g.enemies; g.enemies = [e]; T.ring({ x: 1, z: 0 }); const cool = T.forkCool; g.enemies = list;
  return { sense, deaf, cool, held: Object.entries(g.weapons.models).filter(([, m]) => m.visible).map(([k]) => k), owns: h.combat.has('pocketset') };
});
ok('with the fork: one tool, the set on its handle; held out it hears a hum; struck, it deafens a drone', b2.sense > 3 && b2.sense < 5 && b2.deaf === 3 && b2.held.join() === 'forkset' && !b2.owns, b2);
await pic('fork-hand');

// 3.
const c1 = await ev(() => {
  const g = game, h = g.hero, a = h.arms, T = g.gadgets.tools; a.lance = true; a.coldflask = true; a.water = 8; h.combat.equip('lance', true); T.jetCool = 0; for (let i = 0; i < 5; i++) g.step(0.05);
  let chill = 0, cold = 0, jet = 0; const f = { x: Math.sin(h.angle), z: Math.cos(h.angle) };
  const e = { alive: true, present: true, pos: h.pos.clone(), radius: 0.5, chill: () => { chill++; return true; }, update() {}, id: 'zz' }; e.pos.x += f.x * 1.6; e.pos.z += f.z * 1.6;
  const list = g.enemies; g.enemies = [e]; const r1 = T.fire('lance', f); g.enemies = list; const w1 = a.water; T.jetCool = 0;
  const S = g.story, ch = S.coldHit, jh = S.jetHit; S.coldHit = () => { cold++; return true; }; S.jetHit = () => { jet++; return true; }; T.fire('lance', f); T.jetCool = 0; S.coldHit = () => false; T.fire('lance', f); S.coldHit = ch; S.jetHit = jh; const w3 = a.water;
  a.water = 0; T.jetCool = 0; TT.length = 0; T.fire('lance', f); const dry = TT.map((t) => t[0]); const filled = T.coldFill(); return { r1, chill, cold, jet, w1, w3, dry, filled, water: a.water, held: Object.entries(g.weapons.models).filter(([, m]) => m.visible).map(([k]) => k) };
});
ok('the Cold Lance: chills up close; the story\'s hot things take the cold, else the jet goes on; the lance\'s tank; dry says where to fill; filled', c1.chill === 1 && c1.cold === 1 && c1.jet === 1 && c1.w1 === 7 && c1.w3 === 5 && c1.dry.includes('it23_toast_dry') && c1.filled && c1.water === 8 && c1.held.join() === 'coldlance', c1);
await pic('lance-hand');
if (PICS) for (const id of ['fork', 'lance']) { await ev((id) => { const I = game.inventory; game.setState('inventory'); I.show(true); const k = I.items().findIndex((x) => x.id === id); I.sel = k; I.render?.(); }, id); await page.waitForTimeout(900); await page.screenshot({ path: `${PICS}/bag-${id}.jpg`, type: 'jpeg', quality: 88 }); await ev(() => { game.inventory.show(false); game.setState('play'); for (let i = 0; i < 4; i++) game.step(0.05); }); }
if (PICS) { await ev(() => { game.hud.weaponSelect(true, game.hero, game.input); }); await page.waitForTimeout(300); await page.screenshot({ path: `${PICS}/wheel.jpg`, type: 'jpeg', quality: 88 }); await ev(() => game.hud.weaponSelect(false, game.hero, game.input)); }

// 4.
const d1 = await ev(async () => {
  const g = game, h = g.hero; g.enterRoom('hamalayi'); for (let i = 0; i < 400 && (g.trans || g.state !== 'play'); i++) { if (g.state === 'dialog') g.input.taps.add('KeyE'); g.step(1 / 30); }
  const K = g.story.kit2b, B = K.brazier, C = K.chest; if (!B || !C) return { none: true };
  const l = Math.hypot(B.x - C.x, B.z - C.z), u = { x: (B.x - C.x) / l, z: (B.z - C.z) / l }; h.arms.wind = true; h.mp = 40;
  const go = (x, z) => { h.pos.set(x, g.physics.groundAt(x, z, B.y + 2), z); g.step(1 / 60); };
  const sy = [u.z, -u.x]; go(B.x + sy[0] * 1.6, B.z + sy[1] * 1.6); const side = g.wind.cast({ x: -sy[0], z: -sy[1] }), f0 = !!K.f.e2b_chestFree; for (let i = 0; i < 40; i++) g.step(0.05);
  go(B.x + u.x * 1.7, B.z + u.z * 1.7); const free = g.physics.overlapAt?.(h.pos.x, h.pos.z, h.pos.y, 0.4); const behind = g.wind.cast({ x: -u.x, z: -u.z }); window.ZZ = { B, C };
  return { l: +l.toFixed(2), side, f0, behind, f1: !!K.f.e2b_chestFree, wall: free, up: +(h.pos.y - B.y).toFixed(2) };
});
ok('the frozen chest: a gust across the brazier does nothing, one from behind it carries the heat over and frees it', d1.f0 === false && d1.behind && d1.f1 && d1.wall < 0.05 && Math.abs(d1.up) < 0.6, d1);
await ev(() => { for (let i = 0; i < 6; i++) game.step(1 / 30); }); await pic('chest-gust');
await ev(() => { for (let i = 0; i < 80; i++) { if (game.state === 'dialog') game.input.taps.add('KeyE'); game.step(0.05); } });
const d2 = await ev(() => { const g = game, C = ZZ.C, c0 = g.hero.coins, r = g.story.kit2b.interact({ kind: 'e2b_chest' }); for (let i = 0; i < 120; i++) { if (g.state === 'dialog') g.input.taps.add('KeyE'); g.step(0.05); } return { r, got: g.hero.coins - c0, f: !!g.story.kit2b.f.e2b_chest }; });
ok('… and it opens: the purse', d2.f && d2.got > 0, d2);

// 5.
const shop = () => ev(() => { const A = game.story.arsenal, all = []; for (const w of ['citadel', 'zeelich']) for (const i of A.shopItems(w)) all.push(i.id); return [...new Set(all)]; });
const s1 = await shop();
const o1 = await load({ ...ALL, coldflask: true, cold: 3 }, { q: '&items=old', weapon: 'heatflask' }), s2 = await shop();
ok('no pistol and no cells on sale', !s1.includes('laser') && !s1.includes('cell') && (s2.includes('cell') || s2.includes('laser')), [s1, s2]);
ok('?items=old: all six tools as they were, no kashes moved', o1.owns.length === 6 && o1.coins === 100 && o1.w === 'heatflask', o1.owns.concat(o1.coins));
ok('no page errors', !errs.length, errs.slice(0, 3).join(' | '));
if (PICS) { await ev(() => game.hud.weaponSelect(true, game.hero, game.input)); await page.waitForTimeout(300); await page.screenshot({ path: `${PICS}/wheel-old.jpg`, type: 'jpeg', quality: 88 }); }
await browser.close(); done();
