// TEMPLE-163 phase 2: the lens outside and the world's changes (ORDER-163b; story/temple163b.js). Short, from saves:
//   1  the Hamalayi, chapter 6, before the heat: the lens on the heat line: why nothing flows; chapter 7: warm all the way
//   2  Citadel's square, the network's chapter: the lens by the well: the Water Works' cover; E: the slab aside; E: down the shaft
//      to the sewers' hall
//   3  the temple: chapter 4: the Project's crates on the platform; chapter 5: gone, pale squares where they stood; an
//      aftershock swings the station bell now and then; after the crisis (c3_done) none
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine&rlens=old&bumaze=old' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine&rlens=old&bumaze=old' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// a save from a fixture with these flags, him at (room, cell) or outdoors at (x, z); the lens his
const at = (fix, room, where, flags) => ev(async ({ base, room, where, flags }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false);
  const s = JSON.parse(base), f = s.flags;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  s.hero.arms = { ...(s.hero.arms || {}), rlens: true };
  const w = room ? cellWorld(room, where[0], where[1]) : { x: where[0], z: where[1] };
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); for (let i = 0; i < 90; i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
  return { room: G.room?.id ?? null, chapter: G.story.cur?.key, lens: !!G.hero.arms?.rlens };
}, { base: fixture(fix), room, where, flags });
// the lens in hand (picked in the weapons menu), a few steps toward the thing, the attack key; the lines read
const lensAt = (x, z) => ev(({ x, z }) => { const G = game, h = G.hero; h.combat.equip('rlens', true);
  const d = Math.hypot(x - h.pos.x, z - h.pos.z); if (d > 3.5) P.go(x, z, { tol: 3.0, maxT: 20, fight: false }); else h.angle = Math.atan2(x - h.pos.x, z - h.pos.z);
  h.angle = Math.atan2(x - h.pos.x, z - h.pos.z);
  P.tap('KeyK', 0.15); const seen = [];
  for (let i = 0; i < 60 * 6; i++) { G.step(1 / 60); if (G.state === 'dialog') { for (let k = 0; k < 50; k++) G.step(1 / 60); seen.push((document.getElementById('dialog')?.innerText || '').replace(/\s+/g, ' ').slice(0, 90)); G.input.taps.add('KeyE'); for (let k = 0; k < 15; k++) G.step(1 / 60); } }
  P.settle(); return seen; }, { x, z });

await boot('base-07.save.json');
// ---------------------------------------------------------------- 1 the heat line
// (STUTTER-2212: from Citadel into the Hamalayi as the game enters it, in the room 'hamalayi'; before, these two checks put
//  him there without a room, which play never does, and the lens showed nothing there in play)
const toLine = () => ev(async () => { const G = game; G.enterRoom('hamalayi', null, true); for (let i = 0; i < 30; i++) G.step(1 / 30); P.settle();
  const M = G.room, h = G.hero, p = { x: M.heatPost.x + 1.5, z: M.heatPost.z + 3.5 }; h.pos.set(p.x, G.physics.groundAt(p.x, p.z), p.z); for (let i = 0; i < 10; i++) G.step(1 / 30);
  return { a: M.pipeA, room: M.id }; });
let r = await at('base-09.save.json', null, [-42, 2], {});
let P0 = await toLine();
let seen = await lensAt(P0.a.x, P0.a.z);
check('1 the Hamalayi before the heat: the lens on the heat line: it stops at the post, the fuse box empty', r.chapter === 'pass' && seen.some((x) => /fuse box/i.test(x)) && await ev(() => !!game.flags.t163_lxPipe0), { ...r, seen });
r = await at('base-10.save.json', null, [-42, 2], {});
P0 = await toLine();
seen = await lensAt(P0.a.x, P0.a.z);
check('1 the heat on (chapter 7): warm all the way', seen.some((x) => /Warm all the way/i.test(x)), { ...r, seen });
// ---------------------------------------------------------------- 2 the cover by the well
r = await at('base-13.save.json', null, [-36.0, 2.4], {});
let S = await ev(() => { const G = game; for (let i = 0; i < 10; i++) G.step(1 / 30); const s = G.story.t163.side.slab; return s ? { x: s.x, z: s.z } : null; });
seen = S ? await lensAt(S.x, S.z) : [];
check('2 Citadel\'s square: the lens by the well shows the Water Works\' cover (t163_lxSeal)', !!S && seen.some((x) => /Water Works cover/i.test(x)) && !seen.some((x) => /seal|Bù/i.test(x)) && await ev(() => !!game.flags.t163_lxSeal), { ...r, S, seen });
r = await ev(() => { const G = game, s = G.story.t163.side.slab; const u = P.use(s.x, s.z, { kind: 't163b', maxT: 15 }); P.settle(); const open = s.open;
  const d = P.use(s.x, s.z, { kind: 't163b', maxT: 15 }); for (let i = 0; i < 300 && (G.trans || G.room?.id !== 'sewer'); i++) G.step(1 / 30); P.settle();
  return { u: u.r || u, open, flag: !!G.flags.t163_lxOpen, room: G.room?.id }; });
check('2 E: the slab pushed aside; E: down the old shaft to the sewers\' hall', r.open && r.flag && r.room === 'sewer', r);
// ---------------------------------------------------------------- 3 the temple's world
r = await at('base-07-dig.save.json', 'butemple', [30.0, 17.6], { c4_seals3: true });
r = { ...r, ...(await ev(() => { const C = game.rooms.butemple.t163b.crates; return { crates: C.g.visible, pale: C.pale.visible }; })) };
check('3 chapter 4: the Project\'s crates on the station\'s platform', r.chapter === 'dig' && r.crates && !r.pale, r);
r = await at('base-07.save.json', 'butemple', [30.0, 17.6], {});
r = { ...r, ...(await ev(() => { const C = game.rooms.butemple.t163b.crates; return { crates: C.g.visible, pale: C.pale.visible }; })) };
check('3 chapter 5: the crates cleared, pale squares where they stood', r.chapter === 'steam' && !r.crates && r.pale, r);
r = await ev(() => { const G = game, s = G.story.t163.side; let rings = 0; const play = G.audio.play.bind(G.audio); G.audio.play = (n, ...a) => { if (n === 'tRing') rings++; return play(n, ...a); };
  for (let i = 0; i < 60 * 45; i++) G.step(1 / 60); const before = rings; G.flags.c3_done = true; rings = 0; for (let i = 0; i < 60 * 45; i++) G.step(1 / 60); G.audio.play = play; delete G.flags.c3_done; return { before, after: rings }; });
check('3 chapter 5: an aftershock swings the station bell now and then; after the crisis (c3_done) it is still', r.before >= 1 && r.after === 0, r);
await browser.close();
done();
