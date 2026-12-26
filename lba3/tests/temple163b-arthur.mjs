// TEMPLE-163 phase 2, "A Message for Arthur" (ORDER-163b; story/temple163b.js). Short, played by the keys, from saves:
//   1  chapter 4 at the souvenir kiosk: E takes the tin cart (t163_toy)
//   2  at home, chapter 5: E on Arthur: he takes it (t163_modelAsk); out and in again: the model on his desk
//   3  E at the desk: it runs; the network's stations light the grid's beads on it
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// a save with these flags, him at (room, cell); dig: chapter 4 in the temple, else the save's own chapter (5)
const BASE07 = fixture('base-07.save.json');
const into = (room, cell, flags, dig = true) => ev(async ({ room, cell, flags, dig, base }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(base), f = s.flags;
  if (dig) { f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true; }
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  for (const [k, v] of Object.entries(flags)) f[k] = v === 'DIG' ? G.story.chapters.findIndex((c) => c.key === 'dig') : v;
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); for (let i = 0; i < 90; i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }   // (a room's own remark on coming in, read)
  return { room: G.room?.id, chapter: G.story.cur?.key };
}, { room, cell, flags, dig, base: BASE07 });
const BASE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_cart: 'S0', t163_odo: true, t163_odoT: true };
// a save in the house by Arthur's spot (the house is not a temple room: its spot read from the built room)
const home = (flags, near = 'arthur') => ev(async ({ flags, base, near }) => {
  const G = game; G.save(false); G.regions?.ensure?.('house', 'test');
  const R = G.rooms.house, s = JSON.parse(base), f = s.flags;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  const p = near === 'desk' ? { x: R.artDesk163.x + 0.4, z: R.artDesk163.z + 1.6 } : { x: R.npcSpots.arthur.x + 1.6, z: R.npcSpots.arthur.z + 1.2 };
  s.room = 'house'; s.hero.x = p.x; s.hero.z = p.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  const a = G.npcs.find((n) => n.def.id === 'arthur');
  return { room: G.room?.id, chapter: G.story.cur?.key, arthur: !!a?.present && Math.hypot(a.pos.x - R.center.x, a.pos.z - R.center.z) < 30, inv: (G.story.t163.items?.() || []).map((i) => i.id) };
}, { flags, base: BASE07, near });

await boot('base-07.save.json');
// ---------------------------------------------------------------- 1 the toy at the kiosk
let r = await into('butemple', [30.6, 4.4], BASE);
check('1 a chapter 4 save at the souvenir kiosk: loads there; the tin cart on the counter', r.room === 'butemple' && await ev(() => game.rooms.butemple.t163b.toy.g.visible), r);
r = await ev(() => { const G = game, T = G.rooms.butemple.t163b.toy; const u = P.use(T.x, T.z, { kind: 't163b' }); const s = P.settle(); return { u: u.r || u, toy: !!G.flags.t163_toy, shown: T.g.visible, inv: G.story.t163.items().map((i) => i.id) }; });
check('1 E: the tin cart taken (t163_toy), in his pocket', r.toy && !r.shown && r.inv.includes('t163toy'), r);
// ---------------------------------------------------------------- 2 at home: Arthur takes it; next time in, the model
r = await home({ ...BASE, t163_toy: true });
check('2 a chapter 5 save at home, the toy his: Arthur is home', r.room === 'house' && r.arthur, r);
r = await ev(() => { const G = game; const t = P.talk('arthur'); const s = P.settle(); return { t: t.r, ask: !!G.flags.t163_modelAsk, inv: G.story.t163.items().map((i) => i.id), speakers: s.speakers }; });
check('2 E on Arthur: he takes the cart, "give me a little while" (t163_modelAsk); the toy leaves the pocket', r.ask && !r.inv.includes('t163toy'), r);
r = await ev(() => { const G = game, R = G.rooms.house; const door = R.exits.find((e) => !e.room || e.room === 'outside') || R.exits[0]; P.through(door.x, door.z); P.settle(); for (let i = 0; i < 120; i++) G.step(1 / 30);
  const out = G.room?.id ?? 'outdoors'; const e = P.enter('house'); P.settle();
  return { out, e: e?.r, back: G.room?.id, model: !!G.flags.t163_model, shown: !!R.t163model?.g.visible }; });
check('2 out of the house and in again: the model on his desk (t163_model)', r.out !== 'house' && r.back === 'house' && r.model && r.shown, r);
// ---------------------------------------------------------------- 3 the model runs; the grid's beads
r = await home({ ...BASE, t163_toy: true, t163_modelAsk: true, t163_model: true }, 'desk');
r = await ev(() => { const G = game, M = G.rooms.house.t163model, D = G.rooms.house.artDesk163; const p0 = M.g.children.length; const c0 = null;
  const u = P.use(D.x, D.z + 0.8, { kind: 't163b' }); const s = G.story.t163.side; let spur = false, maxx = -1;
  for (let i = 0; i < 60 * 5; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  return { u: u.r || u, runs: G.flags.t163_modelRuns || 0, seen: !!G.flags.t163_modelSeen, beadsLit: 0 }; });
check('3 E at his desk: the model runs (the cart round and off on the spur)', r.runs === 1 && r.seen, r);
r = await home({ ...BASE, t163_toy: true, t163_modelAsk: true, t163_model: true, c10_mill: true, c10_valves: true }, 'desk');
r = await ev(() => { const M = game.rooms.house.t163model; const lit = M.g.children.filter((m) => m.geometry?.type === 'SphereGeometry' && m.material?.emissive && m.material.emissive.getHex() !== 0 && m.position.z < -0.15).length; return { lit }; });
check('3 two of the network\'s stations back: two beads of the grid lit on the model', r.lit === 2, r);
await browser.close();
done();
