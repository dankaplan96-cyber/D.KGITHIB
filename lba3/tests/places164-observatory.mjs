// PLACES-164 §10, the observatory part (the owner's brief, 16.12): "see the reflection before the source".
//  - before the ice is broken: one spot of the second sun's light caught in the frozen slit
//  - broken: that spot gone, a second one by Sefa's place (her hands lit); no light added (sprites)
//  - ?places164=old: no spots
// No pictures: the observatory is chapter 7 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate((ROOM) => {
    const G = game; G.flags.prologueDone = true; G.flags.intro = true;
    G.enterRoom(ROOM, null, true, true); G.frame(1 / 60, false); G.step(0.3);
    const R = G.rooms[ROOM], I = R.ice; if (!I?.spots) return { none: true, lights: R.lights.length };
    I.setBroken(false); const before = I.spots.map((s) => s.visible);
    I.setBroken(true); for (let i = 0; i < 60; i++) G.step(1 / 30);
    const after = I.spots.map((s) => s.visible), op = +I.spots[1].material.opacity.toFixed(2);
    const k = R.npcSpots.keeper, p = I.spots[1].getWorldPosition(I.spots[1].position.clone());
    return { before, after, op, nearKeeper: +Math.hypot(p.x - k.x, p.z - k.z).toFixed(2), lights: R.lights.length };
  }, 'obsv');
  await browser.close(); return r;
};
const a = await run('');
check('before: one spot in the ice; broken: a second one by Sefa, the first gone', a.before?.[0] === true && a.before[1] === false && a.after[0] === false && a.after[1] === true && a.op > 0.5 && a.nearKeeper < 1.0, a);
const o = await run('&places164=old');
check('?places164=old: no spots, the same lights', o.none === true && o.lights === a.lights, o);
done();
