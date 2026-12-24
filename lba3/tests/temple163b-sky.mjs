// TEMPLE-163 phase 2, "The Other Sky" (ORDER-163b; story/temple163b.js). Short, played by the keys, from saves:
//   1  chapter 4 (not yet late): the lens on the tour map shows nothing new
//   2  the network's chapter (after the observatory): the lens on the tour map: the engraving (t163_sky1), his line
//   3  E at the shell's model: the stars on the wall over the relief (t163_sky), his lines; the journal's entry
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

const MAP = [12.6, 15.0];
await boot('base-07.save.json');
let r = await at('base-07-dig.save.json', 'butemple', MAP, { c4_seals3: true });
let m = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); return cellWorld('butemple', 12.6, 13.2); });
let seen = await lensAt(m.x, m.z);
r = { ...r, seen, sky1: await ev(() => !!game.flags.t163_sky1) };
check('1 chapter 4 at the tour map, the lens: no engraving yet (not a late visit)', r.room === 'butemple' && r.chapter === 'dig' && !r.sky1, r);
r = await at('base-13.save.json', 'butemple', MAP, {});
seen = await lensAt(m.x, m.z);
r = { ...r, seen, sky1: await ev(() => !!game.flags.t163_sky1), op: await ev(() => +game.rooms.butemple.t163b.engraving.mesh.material.opacity.toFixed(2)) };
check('2 the network\'s chapter at the tour map, the lens: the engraving under the paint (t163_sky1), his line', r.chapter === 'network' && r.sky1 && r.op > 0.3 && seen.some((x) => /engraving/i.test(x)), r);
r = await ev(() => { const G = game, M = G.story.t163.T.model; const u = P.use(M.x, M.z + 1.3, { kind: 't163b' }); const seen = [];
  for (let i = 0; i < 60 * 6; i++) { G.step(1 / 60); if (G.state === 'dialog') { for (let k = 0; k < 50; k++) G.step(1 / 60); seen.push((document.getElementById('dialog')?.innerText || '').replace(/\s+/g, ' ').slice(0, 90)); G.input.taps.add('KeyE'); for (let k = 0; k < 15; k++) G.step(1 / 60); } }
  P.settle(); const S = G.rooms.butemple.t163b.stars; const j = G.story.journal?.() || [];
  return { u: u.r || u, sky: !!G.flags.t163_sky, stars: S.visible, seen, journal: JSON.stringify(j).includes('t163b_j_sky') || JSON.stringify(j).includes('Other Sky') }; });
check('3 E at the shell\'s model: turned to the engraving, it throws another sky on the wall (t163_sky); the journal has it', r.sky && r.stars && r.seen.some((x) => /Another sky/i.test(x)), r);
await browser.close();
done();
