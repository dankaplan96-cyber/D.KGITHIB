// ZPOLISH (WORLD-POLISH 12.12, Zeelich): before/after pictures from the game camera (deviceScaleFactor 2) of each Zeelich
// fix, the same frames with `?zpolish=old` (before) and without (after). OUT=<dir> (default captures/zpolish/raw).
// Chapter 3's landing save (tests/fixtures/campaign/new-05), its lift thread finished by its flags; the isles entered
// directly. Pictures only: nothing judged. Automated runtime only (SwiftShader).
import { launch, open, menu, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
const OUT = process.env.OUT || 'captures/zpolish/raw';
fs.mkdirSync(OUT, { recursive: true });
for (const [tag, qs] of [['before', '&zpolish=old'], ['after', '']]) {
  const st = JSON.parse(fs.readFileSync('tests/fixtures/campaign/new-05.save.json', 'utf8')); for (const o of st.origins || []) o.origin = new URL(URL0).origin;
  const { browser, page } = await launch({ storageState: st, scale: 2, width: 800, height: 450 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + qs); await menu(page, 'continue'); await ev(() => { P.settle(); });
  const shot = async (n) => { await ev(() => { for (let i = 0; i < 6; i++) game.frame(1 / 30, false); game.renderer.render(); }); await page.screenshot({ path: path.join(OUT, `${n}-${tag}.png`) }); console.log('shot', n, tag); };
  // the hero at a world spot facing (fx, fz), in a region, the camera snapped and settled
  await ev(() => {
    window.zpAt = (rid, x, z, fx, fz) => {
      const G = game, h = G.hero;
      if (G.room?.id !== rid) { G.regions.ensure(rid, 'zpolish'); G.enterRoom(rid, { x, z, a: 0 }, true, true); P.settle(); }
      h.pos.set(x, G.physics.groundAt(x, z, h.pos.y + 3), z); h.angle = Math.atan2(fx - x, fz - z); h.onGround = true; h.vy = 0;
      G.camRig.snap(); for (let i = 0; i < 60; i++) G.frame(1 / 30, i % 6 === 5);
      return [h.pos.x, h.pos.y, h.pos.z];
    };
  });
  // the deck stuck half way (chapter 3 before the bell): Brel carrying to the hatch under it (before: his head in its frame)
  console.log(tag, 'stuck', JSON.stringify(await ev(() => {
    const L = game.regions.built('zeelich').lift, d = L.deck, b = L.spots.brelB, n = P.npc('zl_brel');
    zpAt('zeelich', d.x + 3.2, d.z + 2.6, d.x, d.z);
    for (let i = 0; i < 400 && !(n && Math.hypot(n.pos.x - b.x, n.pos.z - b.z) < 0.35); i++) game.step(0.1);
    game.camRig.snap(); for (let i = 0; i < 20; i++) game.frame(1 / 30, false);
    return { deckY: L.deckY, brel: n && [n.pos.x, n.pos.y, n.pos.z] };
  })));
  await shot('lift-0-stuck');
  // the lift: the story done (flags), he on the lane at the bay, the deck up (before: nothing offered; after: Call)
  console.log(tag, 'lane', JSON.stringify(await ev(() => {
    Object.assign(game.flags, { zt_seen: true, zt_brel: true, zt_kell: true, zt_hook: true, zt_bell: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_kellThanks: true, zt_irsa: true, zt_irsa2: true, zt_bench: true, zt_lunchCall: true, zt_lunchGo: true, zt_lunch: true });
    game.story.applyFlags(); game.story.refreshCast?.(); for (let i = 0; i < 20; i++) game.step(0.1); P.settle();
    const L = game.regions.built('zeelich').lift, d = L.deck, x = d.x + 2.4, z = d.z + 0.2;
    zpAt('zeelich', x, z, d.x, d.z); game.step(0.3);
    return { prompt: document.querySelector('#prompt')?.textContent, deckY: L.deckY };
  })));
  await shot('lift-1-lane');
  if (tag === 'after') {
    console.log(tag, 'call', JSON.stringify(await ev(() => {
      const L = game.regions.built('zeelich').lift, zl = game.story.zlife.zlift; zl.interact({ kind: 'zp_lift', act: 'call' });
      for (let i = 0; i < 60 && (L.moving || game.hero.actT > 0); i++) game.step(0.1); P.settle();
      P.go(L.deck.x, L.deck.z, { tol: 0.3, fight: false }); P.settle(); game.camRig.snap(); for (let i = 0; i < 30; i++) game.frame(1 / 30, false);
      return { deckY: L.deckY, y: game.hero.pos.y, prompt: document.querySelector('#prompt')?.textContent };
    })));
    await shot('lift-2-ondeck-low');
    console.log(tag, 'up', JSON.stringify(await ev(() => {
      const L = game.regions.built('zeelich').lift, zl = game.story.zlife.zlift; zl.interact({ kind: 'zp_lift', act: 'up' });
      for (let i = 0; i < 80 && (L.moving || game.state !== 'play'); i++) game.step(0.1); P.settle(); for (let i = 0; i < 30; i++) game.frame(1 / 30, false);
      return { deckY: L.deckY, y: game.hero.pos.y, top: L.top };
    })));
    await shot('lift-3-top');
  }
  // the isles: Knartas' moored skiffs, Undergas' barrels by the jars, the Orchard's crate by the press house's door, Otringal's crate
  for (const [n, rid, x, z, fx, fz] of [['isle-knartas-skiffs', 'isle_knartas', 2205.5, 1782.5, 2204.5, 1772], ['isle-undergas-barrels', 'isle_undergas', 3242.5, 1793.5, 3239.7, 1797.7],
    ['isle-orchard-door', 'isle_orchard', 4880.5, 1825.5, 4877.9, 1828.7], ['isle-otringal-crate', 'isle_otringal', 1918.5, 1840.0, 1915.6, 1842.7]]) {
    console.log(tag, n, JSON.stringify(await ev(([rid, x, z, fx, fz]) => zpAt(rid, x, z, fx, fz), [rid, x, z, fx, fz]).catch((e) => 'ERR ' + e.message)));
    await shot(n);
  }
  await browser.close();
}
