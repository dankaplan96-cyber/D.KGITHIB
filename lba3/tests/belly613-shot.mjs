// BELLY-613: pictures of Bodo (lh_grum) at Lhar's hand cart, from both sides and above. node tests/belly613-shot.mjs <out prefix>; QS= appends a query.
// NO-AIR 3: the last step up to the thing a stop works at (walkers.js Resident.stepTick, roomlife.js StoryRounds.stepTick,
// workhands.js workStep), in the running game: a resident and one of the story's people are let walk their rounds with
// the hero by (the hands' layer runs only for people on screen), and what they do at a stop whose thing is out of reach
// from its slot is followed frame by frame:
//   - they reach the slot, the action is stood down there, they step up to the thing and work with their hands on it
//     (tests/lib/contact.js: the working hands within 5 cm of a drawn surface), not inside any collider, feet on the ground;
//   - they step back to the slot before going on, and the round goes on (the next stop is reached);
//   - the next visit they step up at once (no standing first);
//   - talked to while stepped up (engage / release, as story/citizens.js does) they stop, turn, and afterwards work on
//     and leave by the slot as before.
// ISO: the chapter state is set by its flags and the people are started one stop before the one watched; everything
// after is the game's own stepping. The harness steps the game without drawing it, and it is the drawing that brings
// the areas' world matrices up to date (engine/drawcull.js): they are updated here after each step, as a drawn frame
// does — without that the hands' layer reads every static mesh at the world's origin and finds nothing anywhere. Nothing of this is saved (a resident's round starts again after a load).
// GAME_URL (default http://localhost:8123/). Automated runtime only.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const { browser, page, errs } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(1800000);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new');
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/contact.js', import.meta.url)) });
await ev(async () => {
  window.WH = await import('./src/game/workhands.js');
  const G = game; P.settle();
  window.BASE = JSON.parse(JSON.stringify(G.flags));
  G.regions.ensure('hamalayi', 'test'); G.story.applyFlags(); G.step(0.2);
  window.setChapter = (key, extra = {}) => {
    const f = G.flags; P.settle();
    for (const k of Object.keys(f)) delete f[k];
    Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: true, intro: true, chapterKey: key, c1_water: true, c1_done: true }, extra);
    f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true;
    G.story.applyFlags(); G.step(0.2);
  };
  // the hero stood `d` m from (x, z), looking at it (the camera behind him: the place is on screen)
  window.heroBy = (x, z, a, d = 5) => { const h = G.hero, hx = x + Math.sin(a) * d, hz = z + Math.cos(a) * d; h.pos.set(hx, G.physics.groundAt(hx, hz), hz); h.angle = Math.atan2(x - hx, z - hz); h.onGround = true; h.vy = 0; if (G.camRig.lba) G.camRig.lba.init = false; G.step(0.5); P.settle(); };
  const TWO = new Set(['tinker', 'kneelWork', 'potting', 'search', 'use']);
  // (a one-off move — a thing set down — touches for a moment of it; a working pose all the while once it has settled)
  const SHOT = { setDown: [0.47, 0.7], pickup: [0.37, 0.55], reachHigh: [0.52, 0.76] };
  window.atContact = (anim, t) => (SHOT[anim] ? t > SHOT[anim][0] && t < SHOT[anim][1] : t > 0.7);
  window.gapOf = (n, anim) => { G.scene.updateMatrixWorld(); return Math.max(...(TWO.has(anim) ? ['R', 'L'] : ['R']).map((s) => CT.handGap(n, s, CT.roots(), 0.8).d ?? 0.8)); };
});


const OUT = process.argv[2];
const got = await ev(() => {
  const G = game; setChapter('pass', {});
  G.enterRoom('hamalayi', null, true, true); G.story.refreshCast(); G.step(0.3); P.settle();
  const r = G.npcs.find((n) => n.def.id === 'lh_grum'); G.walkers.force = 0;
  const ti = r.stops.findIndex((s) => s.id === 'grum_cart'), s = r.stops[ti], prev = r.stops[(ti + r.stops.length - 1) % r.stops.length];
  const anim = r.actAnim(s);
  r.ri = (ti + r.stops.length - 1) % r.stops.length; r.slotAt(prev); r.arrived(prev, true); r.tmr = 0.3;
  heroBy(s.x, s.z, s.a + Math.PI + 0.9, 5.5); const hp = G.hero.pos.clone();
  let hit = null;
  for (let i = 0; i < 30 * 120; i++) { G.step(1 / 30); G.hero.pos.copy(hp); if (G.state !== 'play') P.settle();
    if (r.stop === s && r.st === 'dwell') { if (r.rig.anim === anim && r.rig.actionT > 0.55) { hit = 'work'; break; } if (!hit && i > 30 * 100) { hit = 'idle'; break; } } }
  G.testFreeze = true; document.querySelectorAll('#hud, .hud, #minimap, .tip, #tips').forEach((e) => { e.style.visibility = 'hidden'; });
  window.__r = r; window.__s = s;
  return { hit, anim: r.rig.anim, why: r._wh?.why, in: r.wk?.in, d: Math.hypot(r.pos.x - s.x, r.pos.z - s.z) };
});
console.log(JSON.stringify(got));
for (const [name, da, d, h] of [['side', Math.PI / 2, 3.0, 1.2], ['side2', -Math.PI / 2, 3.0, 1.2], ['top', 0.01, 0.6, 4.2]]) {
  await ev(([da, d, h]) => { const G = game, r = __r, s = __s, a = s.a + da, C = G.camera; const mx = r.pos.x + Math.sin(s.a) * 0.4, mz = r.pos.z + Math.cos(s.a) * 0.4; C.position.set(mx + Math.sin(a) * d, r.pos.y + h, mz + Math.cos(a) * d); C.lookAt(mx, r.pos.y + 0.7, mz); C.updateMatrixWorld(); G.renderer.render(); }, [da, d, h]);
  await page.waitForTimeout(200); await ev(() => game.renderer.render());
  await page.screenshot({ path: `${OUT}-${name}.jpg`, quality: 88, timeout: 600000 });
}
await browser.close(); process.exit(0);
