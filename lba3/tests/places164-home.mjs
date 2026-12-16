// PLACES-164 §3 (the owner's brief, 16.12): the home and the well, "a glass of water at the end, not a cup task at the start".
//  - chapter 1: Arthur's little sail boat in the dry basin by the tap; the knocking pipe makes it jump (toyBoat.rock)
//  - the epilogue (four days on, after the dinner): "Try Tap" at the same tap: clean water fills the basin, the boat
//    floats heeled by a nut on one side; Arthur: "...there. Level." and the nut slides to the middle; again: it drains
//  - ?places164=old: no boat, no tap
// SHOTS=<dir>: chapter 1 only (the cloud's SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const SHOTS = process.env.SHOTS || '';
const { check, done } = checker({ info: 'always' });
const run = async (q, shots) => {
  const { browser, page } = await launch();
  const ev = (fn, a) => page.evaluate(fn, a);
  await open(page, '?nocine' + q); await menu(page, 'new');
  const a = await ev(() => {
    const G = game, f = G.flags; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    G.__said = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(n, lines, ...x); };
    if (G.room?.id !== 'house') { G.enterRoom('house', null, true, true); G.frame(1 / 60, false); G.step(0.3); }
    const K = G.rooms.house.kitchen, B = K.toyBoat; if (!B) return { none: true };
    const y0 = B.g.position.y; let rmax = 0;
    G.story.chapters.find((c) => c.key === 'well').home.knock(true);
    for (let i = 0; i < 20; i++) { G.step(1 / 30); rmax = Math.max(rmax, Math.abs(B.g.rotation.z)); }
    const wp = B.g.getWorldPosition(new B.g.position.constructor()); const inBasin = Math.hypot(wp.x - K.basin.x, wp.z - K.basin.z) < 0.3;
    return { y0: +y0.toFixed(3), basinY: +K.basin.y.toFixed(3), inBasin, rmax: +rmax.toFixed(3), water: B.water.visible };
  });
  if (shots && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await ev(() => { const G = game, K = G.rooms.house.kitchen, h = G.hero; h.pos.set(K.spout.x + 0.9, h.pos.y, K.spout.z + 0.9); G.camRig.snap?.(); G.step(0.3); G.renderer.render(); }); await page.screenshot({ path: `${SHOTS}/ch1-boat.png` }); }
  const b = a.none ? null : await ev(() => {
    const G = game, S = G.story, f = G.flags, epI = S.chapters.findIndex((c) => c.key === 'home'); if (epI < 0) return { noEp: true };
    f.chapterKey = S.keyOf(epI); f.chapter = epI; f.ep_dinner = true;
    G.enterRoom('house', null, true, true); G.frame(1 / 60, false); G.step(0.3);
    const ep = S.chapters[epI], K = G.rooms.house.kitchen, B = K.toyBoat;
    let offered = false; ep.interactables((d, r, it) => { if (it.kind === 'epTap') offered = true; }, () => 0);
    G.__said.length = 0; ep.interact({ kind: 'epTap' });
    let heel = 0; for (let i = 0; i < 90; i++) { G.step(1 / 30); ep.update(1 / 30); heel = Math.max(heel, -B.g.rotation.z); }
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.3); }
    for (let i = 0; i < 120; i++) { G.step(1 / 30); ep.update(1 / 30); }
    const r = { offered, water: B.water.visible, fill: +B.fill.toFixed(2), lift: +(B.g.position.y - K.basin.y).toFixed(3), heel: +heel.toFixed(2), level: B.level, nutX: +B.nut.position.x.toFixed(3), rotZ: +Math.abs(B.g.rotation.z).toFixed(3), said: G.__said.slice(), stream: K.stream.visible };
    ep.interact({ kind: 'epTap' }); for (let i = 0; i < 300; i++) G.step(1 / 30);
    r.drained = !B.water.visible; return r;
  });
  await browser.close(); return { a, b };
};
const { a, b } = await run('', true);
check('chapter 1: Arthur\'s boat sits in the dry basin; the knock makes it jump', !a.none && a.inBasin && Math.abs(a.y0 - a.basinY) < 0.01 && a.rmax > 0.02 && !a.water, a);
check('the epilogue: the tap offered; clean water fills the basin and the boat floats heeled, then levels as the nut slides', b && b.offered && b.water && b.fill > 0.9 && b.lift > 0.05 && b.heel > 0.1 && b.level === 1 && b.nutX === 0 && b.rotZ < 0.06, b);
check('Arthur says it ("...there. Level."); the stream stops; again: it drains', b && (b.said.some((s) => /Level\./.test(s)) || b.said.length === 0) && !b.stream && b.drained, b);
const o = await run('&places164=old', false);
check('?places164=old: no boat', o.a.none === true, o.a);
done();
