// TEMPLE-163 phase 2, "The Broken Cart" (ORDER-163b; story/temple163b.js, temple163b.js). Short, played by the keys (the
// player harness walks him and presses E; each part starts from a save, nothing teleported after the load):
//   1  chapter 4, the tour cart round the miss loop, then the ball at the plate and on to the far platform: off the cart
//      he remarks on the siding he passed (t163_bcSeen); nothing said at the split stop, where he aims
//   2  in the siding's pocket: E rights the service cart onto the hoist's platform (t163_bcUp); it stays down below
//   3  the upper hall: the hoist's brake (E, a lever, not a ball): the winch brings the cart up (t163_bcStop, at 'up')
//   4  E on the platform: down to the station's pocket; E: back up; the cord at the far end calls it
//   0  ?temple163b=old: none of it (phase 1 only); the switch stays off for old saves without the flags
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fixture = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const boot = async (name, q = '') => { const v = fixture(name); await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(() => { P.settle(); }); };
// a save in chapter 4 (the seals done, the carving not read) with these flags, him at (room, cell)
const into = (room, cell, flags) => ev(async ({ room, cell, flags }) => {
  const { cellWorld } = await import('/src/game/temple161plan.js');
  const G = game; G.save(false); G.regions?.ensure?.('butemple', 'test');
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags;
  f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig');
  delete f.c4_done; delete f.c4_carving; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  Object.assign(f, flags);
  const w = cellWorld(room, cell[0], cell[1]);
  s.room = room; s.hero.x = w.x; s.hero.z = w.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  return { room: G.room?.id, chapter: G.story.cur?.key };
}, { room, cell, flags });
const RODE = { t163_brake: true, t163_lever: true, t163_fit: true, t163_ticket: true, t163_cart: 'S0' };
const said = () => ev(() => { const d = document.getElementById('dialog'); return game.state === 'dialog' && d ? d.innerText.replace(/\s+/g, ' ').slice(0, 90) : ''; });

await boot('base-07.save.json');
// ---------------------------------------------------------------- 1 the siding seen from the miss loop
let r = await into('butemple', [11.5, 16.4], RODE);
check('1 a chapter 4 save at the station, the cart at the stop: loads there', r.room === 'butemple' && r.chapter === 'dig', r);
r = await ev(() => { const G = game, t = G.story.t163, c = t.cart; P.use(c.wx, c.wz, { kind: 't163' });
  let line = '', loop = false, quiet = null;
  for (let i = 0; i < 60 * 30 && !t.ride?.wait; i++) { G.step(1 / 60); if (t.cart.route === 'loop') loop = true; if (G.state === 'dialog') P.settle(); }
  for (let i = 0; i < 30; i++) G.step(1 / 60); quiet = G.state === 'play';
  const said = [], H = G.hud, o = H.say; H.say = function (n, lines, ...a) { for (const x of [].concat(lines)) said.push(String(x).replace(/<[^>]+>/g, '').slice(0, 90)); return o.call(this, n, lines, ...a); };
  P.tap('KeyF', 0.05);
  for (let i = 0; i < 60 * 60 && !G.flags.t163_bcSeen; i++) { G.step(1 / 60); if (G.state === 'dialog' && !G.flags.t163_bcSeen) P.settle(); }
  for (let k = 0; k < 90; k++) G.step(1 / 60);
  H.say = o; line = said.find((x) => /siding/i.test(x)) || said.join(' | ');
  P.settle(); return { loop, quiet, seen: !!G.flags.t163_bcSeen, off: !t.ride, line }; });
check('1 round the miss loop (nothing said at the split stop); on to the far platform: off the cart he remarks on the siding', r.loop && r.quiet && r.seen && r.off && /siding/i.test(r.line), r);
await ev(() => { P.tap('Space', 0.1); for (let i = 0; i < 60; i++) game.step(1 / 60); P.settle(); });
// ---------------------------------------------------------------- 2 the cart righted in the pocket
r = await into('butemple', [26.5, 12.8], { ...RODE, t163_bcSeen: true });
r = await ev(() => { const G = game, D = G.rooms.butemple.t163b; const u = P.use(D.tipW.x, D.tipW.z, { kind: 't163b' });
  for (let i = 0; i < 60 * 3; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  const c = D.cart.g; return { u: u.r, up: !!G.flags.t163_bcUp, at: G.flags.t163_bcAt ?? 'down', onDeck: Math.hypot(c.position.x - D.hoist.x, c.position.z - D.hoist.z) < 0.05 && Math.abs(c.rotation.z) < 0.01, spill: D.spill.visible }; });
check('2 E by the tipped service cart: back on its wheels on the hoist\'s platform; it stays down (the brake is on above)', r.up && r.at === 'down' && r.onDeck && !r.spill, r);
// ---------------------------------------------------------------- 3 the brake in the upper hall
r = await into('buhall', [42.5, 14.5], { ...RODE, t163_bcSeen: true, t163_bcUp: true });
check('3 a save in the upper hall by the ride\'s west lane: loads there', r.room === 'buhall', r);
r = await ev(() => { const G = game, U = G.rooms.buhall.t163b; const shut = U.hoist.plat.visible === false;
  const u = P.use(U.lever.x, U.lever.z, { kind: 't163b' }); let line = '';
  for (let i = 0; i < 60 * 8 && G.flags.t163_bcAt !== 'up'; i++) { G.step(1 / 60); if (G.state === 'dialog') P.settle(); }
  for (let i = 0; i < 60 * 2; i++) { G.step(1 / 60); if (G.state === 'dialog') { const d = document.getElementById('dialog'); line = line || (d?.innerText || '').replace(/\s+/g, ' ').slice(0, 80); P.settle(); } }
  return { u: u.r, shutBefore: shut, stop: !!G.flags.t163_bcStop, at: G.flags.t163_bcAt, cart: U.cart.g.visible, plat: U.hoist.plat.visible, line }; });
check('3 E on the brake (a lever): the winch hauls the service cart up out of the shaft', r.shutBefore && r.stop && r.at === 'up' && r.cart && r.plat, r);
// ---------------------------------------------------------------- 4 the hoist as a way down and up
r = await ev(() => { const G = game, U = G.rooms.buhall.t163b; const u = P.use(U.hoistW.x, U.hoistW.z, { kind: 't163b' }); P.settle();
  for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) G.step(1 / 30); P.settle();
  const D = G.rooms.butemple.t163b; return { u: u.r, room: G.room?.id, at: G.flags.t163_bcAt, near: +Math.hypot(G.hero.pos.x - D.hoistW.x, G.hero.pos.z - D.hoistW.z).toFixed(1), cart: D.cart.g.visible }; });
check('4 E on the platform: down to the station\'s pocket beside the hoist, the cart with him', r.room === 'butemple' && r.at === 'down' && r.near < 3 && r.cart, r);
r = await ev(() => { const G = game, D = G.rooms.butemple.t163b; const u = P.use(D.hoistW.x, D.hoistW.z, { kind: 't163b' }); P.settle();
  for (let i = 0; i < 300 && (G.trans || G.state !== 'play'); i++) G.step(1 / 30); P.settle();
  return { u: u.r, room: G.room?.id, at: G.flags.t163_bcAt }; });
check('4 E on it again: back up in the upper hall', r.room === 'buhall' && r.at === 'up', r);
r = await into('butemple', [24.5, 12.9], { ...RODE, t163_bcSeen: true, t163_bcUp: true, t163_bcStop: true, t163_bcAt: 'up' });
r = await ev(async () => { const { P163B } = await import('/src/game/temple163b.js'); const G = game, D = G.rooms.butemple.t163b, w = D.world(P163B.cordD);
  const before = D.hoist.plat.visible; const u = P.use(w.x, w.z, { kind: 't163b' });
  for (let i = 0; i < 60 * 6 && G.flags.t163_bcAt !== 'down'; i++) G.step(1 / 60); P.settle();
  return { before, u: u.r, at: G.flags.t163_bcAt, plat: D.hoist.plat.visible, cart: D.cart.g.visible }; });
check('4 the platform up above: the cord in the pocket calls it down, cart and all', !r.before && r.at === 'down' && r.plat && r.cart, r);
await browser.close();
// ---------------------------------------------------------------- 0 the switch
({ browser, page } = await launch());
await boot('base-07.save.json', '&temple163b=old');
r = await ev(() => { const G = game; G.regions?.ensure?.('butemple', 'test'); G.regions?.ensure?.('buhall', 'test'); return { d: !!G.rooms.butemple?.t163b, u: !!G.rooms.buhall?.t163b, t163: !!G.rooms.butemple?.t163 }; });
check('0 ?temple163b=old: phase 1 only (no hoist, no service cart)', !r.d && !r.u && r.t163, r);
await browser.close();
done();
