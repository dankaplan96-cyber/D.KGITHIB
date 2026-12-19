// PLACES-164 §4 (the owner's brief, 16.12): the Whispering Cliffs, "know the way by its motion".
//  - the cliffs' stepping stones (chapter 1): sand runs off each stone's rim before it moves (sandcue.js), then it rises
//  - the crystal gallery's (c3gallery): the same sign, bigger, before each set rises
//  - ?places164=old: no sand, the old timing
// Counted from the particles' bursts; no pictures (a puff is a frame's worth).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  const r = await page.evaluate(() => {
    const G = game, f = G.flags, W = G.world; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    const log = []; const burst = G.particles.burst.bind(G.particles); G.particles.burst = (x, y, z, c, ...a) => { log.push({ x, z, c, t: G.time }); return burst(x, y, z, c, ...a); };
    // the cliffs
    const s0 = W.stones[0], y0 = s0.grp.position.y; W.raiseStones();
    let firstSand = -1, firstMove = -1;
    for (let i = 0; i < 300; i++) { W.updaters.forEach((u) => u(1 / 30)); const sand = log.filter((l) => l.c === '#cdb98a').length; if (sand && firstSand < 0) firstSand = i; if (firstMove < 0 && s0.grp.position.y > y0 + 0.01) firstMove = i; }
    const cliffs = { sand: log.filter((l) => l.c === '#cdb98a').length, firstSand, firstMove, risen: W.stones.every((s) => s.t > 1.4) };
    // the gallery
    log.length = 0;
    G.enterRoom('c3gallery', null, true, true); G.frame(1 / 60, false); G.step(0.2);
    const R = G.rooms.c3gallery, st = R.stones.sets[0][0], low = st.g.position.y;
    R.stones.raise(0);
    let gSand = -1, gMove = -1;
    for (let i = 0; i < 120; i++) { R.updaters.forEach((u) => u(1 / 30, i / 30)); if (gSand < 0 && log.length) gSand = i; if (gMove < 0 && st.g.position.y > low + 0.05) gMove = i; }
    const near = log.length ? Math.hypot(log[0].x - (st.g.position.x + R.group.position.x), log[0].z - (st.g.position.z + R.group.position.z)) : -1;
    return { cliffs, gallery: { sand: log.length, gSand, gMove, near: +near.toFixed(2) } };
  });
  await browser.close(); return r;
};
const a = await run('');
check('the cliffs: sand off the rims first, then the stones rise (all up)', a.cliffs.sand >= 8 && a.cliffs.firstSand >= 0 && a.cliffs.firstMove > a.cliffs.firstSand + 8 && a.cliffs.risen, a.cliffs);
check('the gallery: the same sign before the set rises, at the stone (bigger)', a.gallery.sand >= 8 && a.gallery.gSand >= 0 && a.gallery.gMove > a.gallery.gSand + 8 && a.gallery.near >= 0 && a.gallery.near < 1.2, a.gallery);
const o = await run('&places164=old');
check('?places164=old: no sand; the stones move at once', o.cliffs.sand === 0 && o.cliffs.firstMove >= 0 && o.cliffs.firstMove <= 2 && o.gallery.sand === 0, o);
done();
