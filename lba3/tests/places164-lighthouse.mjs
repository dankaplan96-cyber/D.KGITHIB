// PLACES-164 §5 (the owner's brief, 16.12): the lighthouse lamp room.
//  - chapter 2 (Zoé's broadcast): while the transmitter is off, each dial set right lights a share of its valves
//    (R.transmitter.setPartial: 0 right → none, 3 right → all five)
//  - the network chapter: Arthur's paper slip of Zoé's marks over the dial bank once Zoé has asked; the valves again by
//    how many dials are right
//  - ?places164=old: no slip, no glows while off
// SHOTS=<dir>: a chapter 2 picture (the cloud's SwiftShader may show chapters 1–2 only).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const SHOTS = process.env.SHOTS || '';
const { check, done } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (fn, arg) => page.evaluate(fn, arg);
const snap = async (n) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${n}.png` }); };
await open(page, '?nocine');
await menu(page, 'new');

const a = await ev(() => {
  const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
  for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
  const ch2 = S.chapters.find((c) => typeof c.turnDial === 'function' && typeof c.startZoe === 'function');
  const i2 = S.chapters.indexOf(ch2); f.chapterKey = S.keyOf(i2); f.chapter = i2;
  f.c2_key = true; ch2.startZoe();   // (Zoé's segment, as the game starts it)
  for (let k = 0; k < 40 && G.room?.id !== 'lighttop'; k++) G.step(0.1);
  for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.2); }
  const L = G.rooms.lighttop, T = L.transmitter;
  const lit = () => { for (let k = 0; k < 6; k++) G.step(1 / 30); return T.glows.slice(0, 5).filter((g) => g.visible).length; };
  ch2.dials = [1, 2, 0]; T.setPartial(0);
  const r = { room: G.room?.id, slip: L.noteSlip ? L.noteSlip.visible : 'none', n: [lit()] };
  ch2.turnDial(0); ch2.turnDial(0); r.n.push(lit());   // [0,2,0]: 1 right
  ch2.turnDial(1); ch2.turnDial(1); r.n.push(lit());   // [0,1,0]: 2
  r.two = { partial: T.partial, face: +T.glows.length };
  return r;
});
check('chapter 2: each dial set right lights more of the transmitter valves (0 → 1 → 2 right)', a.room === 'lighttop' && a.n[0] === 0 && a.n[1] > 0 && a.n[2] > a.n[1], a);
check('chapter 2: no slip over the dials yet', a.slip === false, a);
await snap('ch2-two-right');
const b = await ev(() => {
  const G = game, S = G.story, L = G.rooms.lighttop, T = L.transmitter;
  const ch2 = S.chapters.find((c) => typeof c.turnDial === 'function' && typeof c.startZoe === 'function');
  ch2.turnDial(2); ch2.turnDial(2);   // [0,1,2]: 3
  for (let k = 0; k < 6; k++) G.step(1 / 30);
  return { d: ch2.dials.slice(), lit: T.glows.slice(0, 5).filter((g) => g.visible).length, partial: T.partial };
});
check('all three right: all five valves lit', b.partial === 3 && b.lit === 5, b);
await snap('ch2-three-right');

const c = await ev(() => {
  const G = game, S = G.story, f = G.flags;
  const net = S.chapters.find((c) => c.key === 'network'), i = S.chapters.indexOf(net);
  f.chapterKey = S.keyOf(i); f.chapter = i;
  G.exitRoom({ x: -6, z: -65, a: 0 }, true, true); G.step(0.3);
  G.enterRoom('lighttop', null, true, true); G.frame(1 / 60, false); G.step(0.5);
  const L = G.rooms.lighttop, before = L.noteSlip.visible;
  f.c10_zoeAsk = true; f.c10_dials = net.light.code.slice(); f.c10_dials[2] = (f.c10_dials[2] + 1) % 3;   // two right
  G.enterRoom('lighttop', null, true, false); G.frame(1 / 60, false); G.step(0.5);   // (in again, not quiet: setupRoom on entering)
  return { room: G.room?.id, cur: net.isCur(), before, after: L.noteSlip.visible, partial: L.transmitter.partial };
});
check('network chapter: Arthur\'s slip shows once Zoé has asked (not before); the valves by the dials (2 right)', c.cur && c.before === false && c.after === true && c.partial === 2, c);

await browser.close();
({ browser, page } = await launch());
await open(page, '?nocine&places164=old');
await menu(page, 'new');
const o = await ev(() => {
  const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
  for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
  const ch2 = S.chapters.find((c) => typeof c.turnDial === 'function' && typeof c.startZoe === 'function');
  const i2 = S.chapters.indexOf(ch2); f.chapterKey = S.keyOf(i2); f.chapter = i2;
  G.enterRoom('lighttop', null, true, true); G.frame(1 / 60, false); G.step(0.5);
  const L = G.rooms.lighttop;
  f.c2_key = true; ch2.startZoe(); for (let k = 0; k < 40 && G.room?.id !== 'lighttop'; k++) G.step(0.1);
  ch2.dials = [0, 1, 1]; ch2.turnDial(2); for (let k = 0; k < 6; k++) G.step(1 / 30);
  return { room: G.room?.id, slip: !!L.noteSlip, lit: L.transmitter.glows.filter((g) => g.visible).length };
});
check('?places164=old: no slip, no valves lit while off', o.room === 'lighttop' && !o.slip && o.lit === 0, o);
await browser.close();
done();
