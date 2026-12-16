// PLACES-164 §11 (the owner's brief, the small version, 16.12): the Hamalayi monastery.
//  - once Pim has his kite back (c6_fuse), its tail is tied to the gate's east pillar and streams toward the observatory's
//    way (the ridge path); not before; no prompt
//  - ?places164=old: none
// No pictures: the Hamalayi is chapter 6 on (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
    const i = S.chapters.findIndex((c) => c.key === 'pass'); f.chapterKey = S.keyOf(i); f.chapter = i;
    G.enterRoom('hamalayi', null, true, true); G.frame(1 / 60, false); G.step(0.3);
    const M = G.rooms.hamalayi, find = () => M.group.getObjectByName('p164-kite-tail');
    S.hlife.apply(true); const before = find() ? find().visible : 'none';
    f.c6_fuse = true; S.hlife.apply(true); for (let k = 0; k < 10; k++) S.hlife.update(1 / 30);
    const T = find(); if (!T) return { none: true, before };
    const p = T.getWorldPosition(T.position.clone()), Gt = M.monastery.gate, O = M.observatory.door;
    const end = T.children[7].getWorldPosition(T.children[7].position.clone());
    const toObs = Math.atan2(O.x - Gt.x, O.z - Gt.z), way = Math.atan2(end.x - p.x, end.z - p.z);
    const dA = Math.abs(Math.atan2(Math.sin(toObs - way), Math.cos(toObs - way)));
    return { before, after: T.visible, gate: +Math.hypot(p.x - Gt.x, p.z - Gt.z).toFixed(2), dA: +dA.toFixed(2), y: +(p.y - G.physics.groundAt(p.x, p.z)).toFixed(2) };
  });
  await browser.close(); return r;
};
const a = await run('');
check('the kite tail: hidden before Pim has it; then on the gate, streaming the observatory\'s way', a.before === false && a.after === true && a.gate < 3.2 && a.dA < 0.3 && a.y > 2 && a.y < 3.5, a);
const o = await run('&places164=old');
check('?places164=old: no tail', o.none === true, o);
done();
