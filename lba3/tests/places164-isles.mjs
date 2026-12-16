// PLACES-164 §13 (the owner's brief, 16.12): Zeelich's islands, each its own answer.
//  - Knartas: a skiff waits off the harbour's open mouth while the quay light is dark; the lens fitted (pp_light), it
//    comes in by the light to a berth in the basin, and is moored there on later visits
//  - Mosquibee: a shuttle's shadow now and then: low over the hives (the bees up) while the Orchard's beacon is dark;
//    paler, along the meadow's far side, once it is lit (pp_beacon)
//  - Celebration: no figure there knelt: left as it is (the brief: "if there is none, keep the quiet")
//  - ?places164=old: neither
// No pictures: the islands are past chapter 2 (the Acer's).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  const r = await page.evaluate(() => {
    const G = game, S = G.story, f = G.flags, IP = S.ipeople; f.prologueDone = true; f.intro = true;
    for (let i = 0; i < 60 && G.state !== 'play'; i++) { G.step(0.6); G.input.taps.add('KeyE'); G.step(0.05); }
    const dig = S.chapters.findIndex((c) => c.key === 'dig'); f.chapterKey = S.keyOf(dig + 1); f.chapter = dig + 1;
    const toIsle = (n) => { const reg = 'isle_' + n; G.regions.ensure(reg, 'test'); const R = G.rooms[reg]; G.enterRoom(reg, R.spawn, true); P.settle(); S.refreshCast(); G.step(0.3); IP.applyThings(); return R; };
    const r2 = (v) => +(+v).toFixed(2), out = {};
    // Knartas
    f.pp_lens = true; f.pp_light = false; toIsle('knartas');
    const K = { x: 2230, z: 1800 }, B = IP.T('knartas').boat;
    out.boat = !!B;
    if (B) {
      const p = () => { const w = B.g.getWorldPosition(B.g.position.clone()); return [r2(w.x - K.x), r2(w.y), r2(w.z - K.z)]; };
      out.dark = p(); out.u0 = B.u;
      out.floor = [r2(G.physics.groundAt(K.x - 51.5, K.z - 27.6)), r2(G.physics.groundAt(K.x - 36.2, K.z - 27.6))];
      IP.fitLens(); for (let i = 0; i < 130; i++) IP.update(0.1);
      out.lit = p(); out.u1 = B.u;
      toIsle('otringal'); toIsle('knartas'); out.again = p();
    }
    // Mosquibee
    const M = { x: 2230 + 330, z: 1800 }, sh = IP.T('mosquibee').shadow;
    toIsle('mosquibee'); out.shadow = !!sh;
    if (sh) {
      const runS = () => { let vis = 0, maxO = 0, bees = 0, ys = []; sh.t = 0; const bz = G.particles.burst; G.particles.burst = (...a) => { bees++; return bz.apply(G.particles, a); };
        for (let i = 0; i < 300; i++) { IP.update(0.1); if (sh.mesh.visible) { vis++; maxO = Math.max(maxO, sh.mesh.material.opacity); const w = sh.mesh.getWorldPosition(sh.mesh.position.clone()); ys.push(r2(w.y)); } }
        G.particles.burst = bz; return { vis, maxO: r2(maxO), bees, minY: Math.min(...ys), maxY: Math.max(...ys) }; };
      f.pp_beacon = false; IP.applyThings(); out.low = runS();
      f.pp_beacon = true; IP.applyThings(); out.wide = runS();
    }
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
check('Knartas: the skiff waits off the mouth on the water while the light is dark', a.boat && a.u0 === 0 && a.dark[0] < -50 && a.floor[0] < -0.2 && a.floor[1] < -0.2, a);
check('the lens fitted: it comes in to its berth in the basin, and is there on the next visit', a.u1 === 1 && a.lit[0] > -37 && a.again[0] === a.lit[0], a);
check('Mosquibee: the shadow passes low over the hives (the bees up) while the beacon is dark; paler, wide, none up once it is lit', a.low?.vis > 10 && a.low.bees >= 1 && a.wide?.vis > 10 && a.wide.bees === 0 && a.wide.maxO < a.low.maxO && a.wide.minY > -1.5 && a.low.minY > -1.5, a);
const o = await run('&places164=old');
check('?places164=old: no skiff, no shadow', !o.boat && !o.shadow, o);
done();
