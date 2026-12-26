// TEMPLE-163 phase 2, "The Missing Explorer" (ORDER-163b; story/temple163b.js). Short, played by the keys, from saves:
//   1  chapter 6, the upper hall: Vera's note by a cold cup: gone down to the catacombs
//   2  the burial room: the bell rung with the ball; knocks answer
//   3  the landing: the lens finds the painted-over hatch; E; through it, Vera; E on the latch: out, the chalk
//   0  ?temple163b=old: no little room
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
// ---------------------------------------------------------------- 1 upstairs, Odo
let r = await at('base-09.save.json', 'buhall', [56.5, 10.4], { t163_odo: true, t163_odoT: true });
r = { ...r, ...(await ev(() => { const G = game, v = G.room.npcSpots.vera; const u = P.use(v.x, v.z, { kind: 't163b' }); P.settle(); return { u: u.r || u, heard: !!G.flags.t163_exHeard }; })) };
check('1 chapter 6, the upper hall: Vera\'s note on the store\'s counter: gone down, back in an hour (t163_exHeard)', r.room === 'buhall' && r.heard, r);
// ---------------------------------------------------------------- 2 the bell, the knocks
r = await at('base-09.save.json', 'bu_cata', [25.5, 10.5], { t163_exHeard: true });
r = { ...r, ...(await ev(() => { const G = game, C = G.rooms.bu_cata.t163, v = G.npcs.find((n) => n.def.id === 'bu_vera'); const seen = [];
  P.throwAt(C.bellTarget.x, C.bellTarget.z);
  for (let i = 0; i < 60 * 6; i++) { G.step(1 / 60); if (G.state === 'dialog') { for (let k = 0; k < 50; k++) G.step(1 / 60); seen.push((document.getElementById('dialog')?.innerText || '').replace(/\s+/g, ' ').slice(0, 90)); G.input.taps.add('KeyE'); for (let k = 0; k < 15; k++) G.step(1 / 60); } }
  P.settle(); return { knock: !!G.flags.t163_exKnock, seen, vera: !!v?.present, door: G.rooms.bu_cata.t163b.door.open }; })) };
check('2 chapter 6 in the burial room: the bell rung with the ball; knocks answer from the north wall (t163_exKnock); the door shut', r.room === 'bu_cata' && r.knock && r.vera && !r.door && r.seen.some((x) => /Knocks/i.test(x)), r);
// ---------------------------------------------------------------- 3 the lens, the hatch, the little room
r = await at('base-09.save.json', 'bu_cata', [34.5, 6.0], { t163_exHeard: true, t163_exKnock: true });
let H = await ev(() => game.rooms.bu_cata.t163b.hatch.mark);
let seen = await lensAt(H.x, H.z);
r = { ...r, seen, lens: await ev(() => !!game.flags.t163_exHatch) };
check('3 the landing: the lens on its west wall: a hatch painted the stone\'s colour (t163_exHatch)', r.lens && seen.some((x) => /hatch/i.test(x)), r);
r = await ev(() => { const G = game, C = G.rooms.bu_cata.t163b; const u = P.use(C.hatch.x, C.hatch.z, { kind: 't163b' }); P.settle();
  const v = G.npcs.find((n) => n.def.id === 'bu_vera'); const t = P.talk('bu_vera'); P.settle();
  return { u: u.r || u, open: C.hatch.open, t: t.r, met: !!G.flags.t163_exMet, inRoom: G.hero.pos.z < C.door.z }; });
check('3 E: the hatch open; through the service way, E on Vera in the keepers\' room: her story (t163_exMet)', r.open && r.met, r);
r = await ev(() => { const G = game, C = G.rooms.bu_cata.t163b; const u = P.use(C.door.x, C.door.z - 0.5, { kind: 't163b' }); const seen = [];
  for (let i = 0; i < 60 * 8; i++) { G.step(1 / 60); if (G.state === 'dialog') { for (let k = 0; k < 50; k++) G.step(1 / 60); seen.push((document.getElementById('dialog')?.innerText || '').replace(/\s+/g, ' ').slice(0, 90)); G.input.taps.add('KeyE'); for (let k = 0; k < 15; k++) G.step(1 / 60); } }
  P.settle(); const v = G.npcs.find((n) => n.def.id === 'bu_vera');
  return { u: u.r || u, ex: !!G.flags.t163_ex, door: C.door.open, outside: v ? v.pos.z > C.door.z : null, seen }; });
check('3 E on the latch: the door open (t163_ex), Vera out into the burial room; she chalks the ways', r.ex && r.door && r.outside && r.seen.some((x) => /mark both ways/i.test(x)), r);
// ---------------------------------------------------------------- 0 old switch
await open(page, '?nocine&temple163b=old'); await menu(page, 'continue');
r = await at('base-09.save.json', 'bu_cata', [25.5, 10.5], {});
r = await ev(() => ({ room: game.room?.id, b: !!game.rooms.bu_cata?.t163b, vera: !!game.npcs.find((n) => n.def.id === 'bu_vera')?.present }));
check('0 ?temple163b=old: the catacombs without the little room; Vera nowhere downstairs', r.room === 'bu_cata' && !r.b, r);
await browser.close();
done();
