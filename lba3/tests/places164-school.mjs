// PLACES-164 §8 (the owner's brief; the owner chose the practice sheet, 16.12): the School of Magic's practice room.
//  - the west back window's shutter propped open: pennants stream, a practice sheet held high on the back wall
//  - "Shut" at its cord: the shutter drops, the pennants hang, the sheet slides to the floor; "Take": the sheet's line,
//    Tiko: "Mine was quicker."; his chalk sketch on the left wall; the next visit he says his way
//  - ?places164=old: none of it
// No pictures: the Desert Island is chapter 4 on (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    G.__said = []; const say = G.say.bind(G); G.say = (n, lines, ...x) => { for (const l of [].concat(lines)) G.__said.push(String(l)); return say(n, lines, ...x); };
    const i = S.chapters.findIndex((c) => c.key === 'dig'); f.chapterKey = S.keyOf(i); f.chapter = i;
    const enter = () => { G.enterRoom('schoolpractice', null, true, false); G.frame(1 / 60, false); for (let k = 0; k < 20; k++) G.step(1 / 30); };
    enter();
    const R = G.rooms.schoolpractice, Dr = R.p164; if (!Dr) return { none: true };
    const offers = () => { const o = []; S.dp1.interactables((d, r, it) => { if (d <= r) o.push(it.kind); }, (x, z) => Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z)); return o; };
    const put = (p) => { G.hero.pos.x = p.x; G.hero.pos.z = p.z; G.step(0.05); };
    const flagRot = () => { let m = 0; R.group.traverse((o) => { if (o.isMesh && o.geometry?.attributes?.position?.count === 3 && o.position.y > 3.2 && o.position.y < 3.4) m = Math.max(m, Math.abs(o.rotation.x)); }); return +m.toFixed(2); };
    const out = { open: Dr.open, flags0: flagRot() };
    put(Dr.cord); out.cordOffer = offers().includes('p164_cord');
    S.dp1.interact({ kind: 'p164_cord' }); for (let k = 0; k < 75; k++) G.step(1 / 30);
    out.down = Dr.down; out.flags1 = flagRot();
    put(Dr.sheetAt); out.takeOffer = offers().includes('p164_sheet');
    G.__said.length = 0; S.dp1.interact({ kind: 'p164_sheet' }); for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.3); }
    out.said1 = G.__said.slice(); out.sketch = Dr.sketch.visible;
    G.__said.length = 0; G.enterRoom('schoolfoyer', null, true, false); G.step(0.3); enter(); for (let k = 0; k < 40 && G.state !== 'play'; k++) { G.input.taps.add('KeyE'); G.step(0.3); }
    out.said2 = G.__said.slice(); out.sketch2 = R.p164.sketch.visible;
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
check('the shutter open: the pennants stream; its cord offers "Shut"', a.open && a.flags0 > 0.5 && a.cordOffer, a);
check('shut: the pennants hang still, the sheet comes down and can be taken', a.down && a.flags1 < 0.05 && a.takeOffer, a);
check('taken: the sheet\'s line, Tiko "Mine was quicker."; his sketch on the wall; the next visit his way', a.said1.some((s) => /shorter way/.test(s)) && a.said1.some((s) => /Mine was quicker/.test(s)) && a.sketch && a.said2.some((s) => /Off the left wall/.test(s)) && a.sketch2, a);
const o = await run('&places164=old');
check('?places164=old: none of it', o.none === true, o);
done();
