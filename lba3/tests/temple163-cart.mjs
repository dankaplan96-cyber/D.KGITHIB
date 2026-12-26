// TEMPLE-163 stations א and ב (ORDER-163; story/temple163.js, temple163.js): the tour station and the cart. Short, played
// by the keys (the player harness walks him and presses E / F / Space; nothing is teleported once he is in the hall):
//   0  ?temple163=old: today's downstairs (no cart, no catacombs, the carving's prompt as before)
//   1  chapter 4 in the temple (c4_seals3, the carving not read): the brake → the cart rolls to the stop and the lever
//      shows; the lever taken; fitted in the split's box
//   2  the ticket on the seat (optional); in; the cart rolls; no ball: the loop brings it back to the split stop
//      (seconds counted); the ball on the plate from there: the points over, it rolls on; Space held under the lintel
//      (no bump); the far platform: off by himself, t163_ride
//   3  a save made mid-ride loads on a platform's floor, not on the rails
//   4  the Project's ladder: let down from the east floor, up and down; the call post at the station brings the cart back
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const fromSave = async (name, q) => {
  const v = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); });
};
// the save made into chapter 4 inside the temple: the seals done, the carving not read; him at a cell of downstairs
const intoTemple = (cell) => ev((cell) => {
  const G = game; G.save(false);
  const s = JSON.parse(localStorage.getItem('lba3_save_v1')), f = s.flags;
  f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig');
  delete f.c4_carving; delete f.c4_done; f.c4_seals3 = true; f.c4_templeSeen = true;
  for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
  G.regions?.ensure?.('butemple', 'test');
  s.room = 'butemple'; s.hero.x = cell.x; s.hero.z = cell.z; delete s.hero.floor; delete s.hero.y;
  localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle();
  return { room: G.room?.id, chapter: G.story.cur?.key, obj: G.story.objective?.() ?? null };
}, cell);
const S = () => ev(() => { const G = game, t = G.story.t163, f = G.flags, h = G.hero, c = t.cart;
  return { room: G.room?.id, x: +h.pos.x.toFixed(2), y: +h.pos.y.toFixed(2), z: +h.pos.z.toFixed(2), state: G.state, riding: !!t.ride, wait: !!t.ride?.wait,
    cart: c ? { at: c.at, route: c.route, s: +c.s.toFixed(1), moving: !!c.plan } : null, main: t.T?.split.main,
    f: Object.fromEntries(Object.entries(f).filter(([k]) => k.startsWith('t163_'))), hold: !!G.heroHold }; });

// ---------------------------------------------------------------- 0 ?temple163=old
await fromSave('base-07.save.json', '&temple163=old');
let r = await ev(() => { const G = game; G.regions?.ensure?.('butemple', 'test'); const R = G.rooms.butemple;
  return { t163: !!R.t163, cata: !!G.rooms.bu_cata, exits: R.exits.map((e) => e.room || e.to), story: !!G.story.t163?.on }; });
check('0 ?temple163=old: downstairs as today (no cart, no catacombs or old room, the court\'s stair to the maze)', !r.t163 && !r.cata && !r.story && r.exits.includes('bumaze') && !r.exits.includes('bu_old'), r);
await browser.close();

// ---------------------------------------------------------------- 1 the station: brake, lever, box
({ browser, page } = await launch());
await fromSave('base-07.save.json', '');
const deck = await ev(() => { game.regions?.ensure?.('butemple', 'test'); const R = game.rooms.butemple; const w = R.t163; return { has: !!w, cx: w.cx, cz: w.cz }; });
check('1 downstairs carries the tour line (R.t163)', deck.has, deck);
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); return cellWorld('butemple', 12.0, 17.4); });
r = await intoTemple(r);
check('1 chapter 4 in the temple loads (the carving not read): the objective is the tour cart', r.room === 'butemple' && r.chapter === 'dig', r);
r = await ev(() => { const t = game.story.t163, c = t.cart; const u = P.use(c.wx, c.wz, { kind: 't163' }); for (let i = 0; i < 300 && t.cart.plan; i++) game.step(1 / 30); P.settle(); return { u: u.r, label: u.target?.id }; });
let s = await S();
check('1 E on the braked cart: the brake off, it rolls down to the station stop', r.u === 'used' && s.f.t163_brake && s.cart.at === 'S0' && !s.cart.moving, { r, s });
r = await ev(() => { const T = game.story.t163.T, l = T.leverLying; return P.use(T.cx + l.position.x, T.cz + l.position.z, { kind: 't163' }).r; });
s = await S();
check('1 the switch lever where its wheel stood: picked up', r === 'used' && s.f.t163_lever, { r, f: s.f });
r = await ev(() => { const b = game.story.t163.T.split.box; return P.use(b.x, b.z, { kind: 't163' }).r; });
s = await S();
check('1 fitted in the box at the split (t163_fit), and the objective moves to the ride', r === 'used' && s.f.t163_fit, { r, f: s.f });

// ---------------------------------------------------------------- 2 the ride
r = await ev(() => { const G2 = game, t = game.story.t163, c = t.cart, out = [];
  // (the ticket's found box takes the next E, as for a player: press again)
  for (let k = 0; k < 4 && !t.ride; k++) { const u = P.use(c.wx, c.wz, { kind: 't163' }); out.push(u.target?.id); for (let i = 0; i < 90 && (G2.foundObj?.active || G2.state !== 'play'); i++) { if (G2.state === 'dialog') G2.input.taps.add('KeyE'); G2.step(1 / 30); } }
  for (let i = 0; i < 30 && t.ride?.phase === 'board'; i++) game.step(1 / 30);
  return { used: out, riding: !!t.ride, ticket: !!game.flags.t163_ticket }; });
check('2 the ticket from the seat, then in: he sits, the cart starts east', r.riding && r.ticket, r);
r = await ev(() => { const G = game, t = G.story.t163; let T0 = null, sp = null;
  for (let i = 0; i < 60 * 40 && !(t.ride?.wait); i++) { G.step(1 / 60); if (G.state === 'dialog') G.input.taps.add('KeyE');
    if (sp == null && t.cart.route === 'loop') sp = G.time; }
  T0 = G.time; return { wait: !!t.ride?.wait, at: t.cart.at, loopS: sp == null ? null : +(T0 - sp).toFixed(1) }; });
check('2 no ball at the plate: the points stay, the loop brings him back to the split stop, about ten seconds', r.wait && r.at === 'SS' && r.loopS != null && r.loopS <= 13, r);
r = await ev(() => { const G = game, t = G.story.t163; const before = !!t.T.split.main;
  P.tap('KeyF', 0.05); let hit = false; for (let i = 0; i < 120 && !hit; i++) { G.step(1 / 60); hit = !!t.T.split.main; }
  for (let i = 0; i < 60 && !t.cart.plan; i++) G.step(1 / 60);
  return { before, hit, rolling: !!t.cart.plan, route: t.cart.route }; });
check('2 the ball from the seat at the plate: the points thrown, it rolls on by itself', !r.before && r.hit && r.rolling, r);
r = await ev(() => { const G = game, t = G.story.t163, T = t.T; let bumps = 0, ducked = false, under = null;
  for (let i = 0; i < 60 * 30 && t.ride && t.ride.phase !== 'alight'; i++) {
    const d = Math.abs(t.cart.x - T.lintel.x), near = t.cart.route === 'main' && d < 3.0;
    if (near) { P.release(); G.input.keys?.add?.('Space'); ducked ||= !!t.ride?.duck; if (d < 0.4) under = { duck: !!t.ride.duck, y: +(G.hero.rig.root.position.y - t.cart.y).toFixed(2) }; } else G.input.keys?.delete?.('Space');
    G.step(1 / 60); bumps = t.ride?.bumps || bumps; if (G.state === 'dialog') G.input.taps.add('KeyE'); }
  G.input.keys?.delete?.('Space');
  for (let i = 0; i < 60 * 6 && (t.ride || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 60); }
  P.settle();
  return { ducked, under, bumps, riding: !!t.ride, at: t.cart.at, hold: !!G.heroHold, ride: !!G.flags.t163_ride, onDeck: Math.abs(G.hero.pos.y - T.ladder.yFoot) < 0.6 }; });
check('2 Space held under the fallen lintel: he ducks, no bump', r.ducked && r.under?.duck && !r.bumps, r);
check('2 the far platform: the cart stops, he gets off by himself onto the east floor (t163_ride)', !r.riding && !r.hold && r.at === 'FP' && r.ride && r.onDeck, r);

// ---------------------------------------------------------------- 3 a save mid-ride
r = await ev(() => { const G = game, t = G.story.t163, c = t.cart; P.use(c.wx, c.wz, { kind: 't163' });
  for (let i = 0; i < 90; i++) G.step(1 / 60);
  const was = { riding: !!t.ride, rs: G.rideSafe?.by };
  G.save(false); G.startContinue();
  for (let i = 0; i < 900 && (G.trans || G.state !== 'play'); i++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); }
  P.settle(); const h = G.hero, gy = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1);
  return { was, room: G.room?.id, riding: !!t.ride, hold: !!G.heroHold, y: +h.pos.y.toFixed(2), gy: +gy.toFixed(2), cart: t.cart.at, onFloor: G.onRoomFloor(G.room, { x: h.pos.x, z: h.pos.z }) }; });
check('3 saved riding back: it loads with him on a platform\'s floor, not in the cart nor on the rails', r.was.riding && r.was.rs === 't163' && r.room === 'butemple' && !r.riding && !r.hold && Math.abs(r.y - r.gy) < 0.3 && r.onFloor, r);

// ---------------------------------------------------------------- 4 the Project's ladder and the call post
r = await ev(() => { const G = game, t = G.story.t163, L = t.T.ladder; const out = {};
  if (G.hero.pos.y > L.yFoot + 1) { P.use(L.top.x, L.top.z, { kind: 't163' }); P.settle(); }   // (loaded up at the station: down first)
  out.down0 = +G.hero.pos.y.toFixed(2);
  P.use(L.foot.x, L.foot.z, { kind: 't163' }); out.opened = !!G.flags.t163_ladder;   // (from the east floor: once open, again to climb)
  if (G.hero.pos.y < L.yTop - 1) P.use(L.foot.x, L.foot.z, { kind: 't163' });
  P.settle(); out.up = +G.hero.pos.y.toFixed(2);
  P.use(L.top.x, L.top.z, { kind: 't163' }); P.settle(); out.down = +G.hero.pos.y.toFixed(2);
  P.use(L.foot.x, L.foot.z, { kind: 't163' }); P.settle(); out.up2 = +G.hero.pos.y.toFixed(2);
  return { ...out, yTop: +L.yTop.toFixed(2), yFoot: +L.yFoot.toFixed(2) }; });
check('4 the Project\'s ladder let down from the east floor; up, down and up again by it', r.opened && Math.abs(r.up - r.yTop) < 0.6 && Math.abs(r.down - r.yFoot) < 0.6 && Math.abs(r.up2 - r.yTop) < 0.6, r);
r = await ev(async () => { const { cellWorld } = await import('/src/game/temple161plan.js'); const { P163 } = await import('/src/game/temple163.js');
  const G = game, t = G.story.t163; const was = t.cart.at; const c = cellWorld('butemple', P163.callS[0], P163.callS[1]);
  const u = P.use(c.x, c.z, { kind: 't163' }); let T = 0; for (; T < 40 && t.cart.plan; T += 1 / 30) G.step(1 / 30); P.settle();
  return { was, u: u.r, at: t.cart.at, s: +T.toFixed(1) }; });
check('4 the call post at the station: the empty cart comes back from wherever it stood', r.u === 'used' && r.at === 'S0' && r.was !== 'S0', r);
await browser.close();
done();
