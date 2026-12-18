// TEMPLE-163 phase 2, "The Silent Bells" (ORDER-163b; story/temple163b.js). Short, played by the keys, from saves:
//   1  chapter 4, the tour's last room, the ticket his: the end bells wired; E unties them, and the ticket's marks
//   2  a wrong bell: the try starts again at once; middle, top, bottom: the tune, t163_sb
//   3  a later chapter, Odo's tour joined: his bell stop plays the tune
//   0  ?temple163b=old: no end bells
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
const bells = () => ev(() => { const O = game.rooms.bu_old?.t163b; return O ? { n: O.bells.length, tied: O.bells.map((b) => b.wire.visible) } : null; });
// every line shown from now on (the dialog box watched, as a player reads it): window.heard() in the page
const watch = () => ev(() => { window.heard = () => { const out = []; const H = game.hud, o = H.say; H.say = function (n, lines, ...a) { for (const x of [].concat(lines)) out.push(String(x).replace(/<[^>]+>/g, '').slice(0, 100)); return o.call(this, n, lines, ...a); }; return out; }; });
const ring = (n) => ev((n) => { const G = game, b = G.rooms.bu_old.t163b.bells[n]; const u = P.use(b.x, b.z, { match: 0.4 }); for (let i = 0; i < 30; i++) G.step(1 / 30); return u.r || u; }, n);

await boot('base-07.save.json');
await watch();
// ---------------------------------------------------------------- 1 the bells tied; untie: the ticket's marks
let r = await into('bu_old', [15.1, 3.4], { ...BASE, t163_ticket: true });
const b0 = await bells();
check('1 a chapter 4 save in the tour\'s last room, the ticket his: loads there; three bells, wired', r.room === 'bu_old' && r.chapter === 'dig' && b0?.n === 3 && b0.tied.every(Boolean), { ...r, b0 });
r = await ev(() => { const G = game, O = G.rooms.bu_old.t163b; const seen = window.heard();
  const u = P.use(O.bells[1].x, O.bells[1].z, { kind: 't163b' }); P.settle(); for (let i = 0; i < 90; i++) { G.step(1 / 30); if (G.state === 'dialog') P.settle(); }
  return { u: u.r || u, free: !!G.flags.t163_sbFree, wired: O.bells.some((b) => b.wire.visible), ticket: seen.some((x) => /punched/i.test(x)), seen }; });
check('1 E: he unties them; the ticket\'s marks: middle, top, bottom', r.free && !r.wired && r.ticket, r);
// ---------------------------------------------------------------- 2 a wrong bell, then the tune
r = { a: await ring(1) };
r.after = await ev(() => ({ sb: !!game.flags.t163_sb, seq: game.story.t163.side.sbSeq?.length || 0, miss: game.story.t163.side.sbMiss || 0 }));
check('2 the bottom bell first: a wrong note, the try starts again at once (no line, no wait)', !r.after.sb && r.after.seq === 0 && r.after.miss === 1, r);
for (const n of [2, 0, 1]) r['r' + n] = await ring(n);
r.end = await ev(() => { const G = game, seen = window.heard(); for (let i = 0; i < 60 * 6; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); } return { sb: !!G.flags.t163_sb, seen }; });
check('2 middle, top, bottom: the tune; t163_sb, his line', r.end.sb && r.end.seen.some((x) => /end of the tour/i.test(x)), r);
// ---------------------------------------------------------------- 3 the tune in Odo's tour (a later chapter, he joined)
r = await into('butemple', [16.0, 18.4], { ...BASE, t163_sbFree: true, t163_sb: true, t163_lt0: true, t163_lt: true, t163_ltCh: 'DIG' }, false);
r = await ev(() => { const G = game, s = G.story.t163.side; P.talk('bu_odo'); P.settle(); const odo = G.npcs.find((q) => q.def.id === 'bu_odo'); let tune = false;
  for (let i = 0; i < 60 * 90 && !tune; i++) { if (i % 60 === 0 && Math.hypot(odo.pos.x - G.hero.pos.x, odo.pos.z - G.hero.pos.z) > 3.5) P.go(odo.pos.x + 1.5, odo.pos.z + 1.5, { tol: 1.0, maxT: 4, fight: false }); G.step(1 / 60);
    if (G.state === 'dialog') { for (let k = 0; k < 60; k++) G.step(1 / 60); if (/end bells' tune/i.test(document.getElementById('dialog')?.innerText || '')) tune = true; P.settle(); } }
  return { joined: s.joined, tune }; });
check('3 chapter 5, Odo\'s tour joined: at the bell he plays the end bells\' tune', r.tune, r);
// ---------------------------------------------------------------- 0 old switch
await open(page, '?nocine&temple163b=old'); await menu(page, 'continue');
r = await into('bu_old', [15.1, 3.4], BASE);
r = await ev(() => ({ room: game.room?.id, b: !!game.rooms.bu_old?.t163b }));
check('0 ?temple163b=old: the last room without the end bells', r.room === 'bu_old' && !r.b, r);
await browser.close();
done();
