// SWEEP-35 (src/game/sweep35.js): the night sweep of chapters 3-5.
//  A. Chapter 3: a save made just before or during Zoé's lamp-room segment (the key built, no broadcast yet) and then
//     Continue: her segment starts again by itself (Zoé in the lamp room, her objective), not Twinsen in the workshop
//     sent to the platform console. With ?sweep35=old: as before (Twinsen in the workshop, "Open the platform shield").
//  B. Chapter 4 (fixture new-07-notebook, the notebook just taken): Ilka at the dig's rim, talked to by input
//     (tests/lib/player.js P.talk): after the gate's mites scene (sp_c4ask, staged) she points to the School, then (the
//     pearl in hand, staged) to Bersimon's tent; never "Go on down" while the gate refuses. The fork's lines are not
//     followed by a second "My notebook!". With ?sweep35=old: her old line.
// Run: SERVE=1 node tests/sweep35.mjs
// Automated runtime only (SwiftShader): staged flags (labelled ISO), saves through the game's own Save, Continue by a
// click on the title menu, talk walked and pressed by the test player; not a person's hands.
import { launch, open, menu, checker } from './lib/boot.mjs';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const ORIGIN = new URL(process.env.GAME_URL || 'http://localhost:8123/').origin;
const FIX = fileURLToPath(new URL('./fixtures/campaign/new-07-notebook.save.json', import.meta.url));
const fixture = () => { const j = JSON.parse(readFileSync(FIX, 'utf8')); for (const o of j.origins || []) o.origin = ORIGIN; return j; };
const errs = [];

// ---------------------------------------------------------------- A. chapter 3, Continue around Zoé's segment
async function partA(old) {
  const qs = '?nocine' + (old ? '&sweep35=old' : '');
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.on('pageerror', (e) => errs.push(String(e.message || e)));
  await open(page, qs);
  await page.click('[data-act="new"]');
  if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  // ISO: chapter 3 with the parts, the mills and the key done, Twinsen in Baldino's workshop (as buildKey's own save)
  const st = await page.evaluate(() => {
    const G = game, f = G.flags; G.testFreeze = true;
    Object.assign(f, { hasBall: true, prologueDone: true, intro: true, chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1, c2_plan: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true });
    G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 10; i++) G.step(0.05);
    G.enterRoom('workshop', null, true); for (let i = 0; i < 20; i++) G.step(0.05);
    G.save(false);
    return { room: G.room?.id, cur: G.story.cur.key };
  });
  const keyRun = async (label) => {
    await open(page, qs);
    await menu(page, 'continue');
    return page.evaluate(() => { const G = game; for (let i = 0; i < 60; i++) { G.step(0.1); if (G.state === 'dialog') { G.input.taps.add('KeyE'); } } return { room: G.room?.id, body: G.hero.body ?? 'twinsen', zoe: !!G.flags.c2_zoeStart, bc: !!G.flags.c2_broadcast, obj: document.querySelector('#pause-objective')?.textContent || '' }; });
  };
  const a1 = await keyRun();
  if (!old) {
    check('A1 chapter 3: Continue from the save before Zoé\'s segment: her segment starts again (Zoé in the lamp room, her objective)', st.room === 'workshop' && a1.room === 'lighttop' && a1.body === 'zoe' && a1.zoe && /Zo/.test(a1.obj), { st, a1 });
    // a save in the lamp room (as Zoé), then Continue: back in her segment again
    await page.evaluate(() => { game.save(false); });
    const a2 = await keyRun();
    check('A2 chapter 3: a save made in the lamp room, Continue: Zoé\'s segment again, not Twinsen sent to the console', a2.room === 'lighttop' && a2.body === 'zoe' && !a2.bc, a2);
  } else {
    check('A-old (?sweep35=old): as before, Twinsen in the workshop, the shield next, no broadcast', a1.room !== 'lighttop' && a1.body === 'twinsen' && !a1.bc && /shield/i.test(a1.obj), { st, a1 });
  }
  await browser.close();
}

// ---------------------------------------------------------------- B. chapter 4, Ilka at the rim
async function partB(old) {
  const { browser, page } = await launch({ width: 960, height: 540, storageState: fixture() });
  page.on('pageerror', (e) => errs.push(String(e.message || e)));
  await open(page, '?nocine' + (old ? '&sweep35=old' : ''));
  await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...(Array.isArray(lines) ? lines : [lines])); return sv.call(this, n, lines, ...a); }; });
  const said = () => page.evaluate(() => { const s = window._said.slice(); window._said.length = 0; return s; });
  const talk = () => page.evaluate(() => { const r = P.talk('ilka'); P.settle(); return { r: r.r, to: r.to, key: game.story.cur.key, need: !!game.story.sp613?.c4Need?.(), fork: !!game.hero.arms.fork, open: !!game.flags.c4_digOpen }; });
  // ISO: the gate's mites scene seen (sp_c4ask), the lightning not his
  await page.evaluate(() => { game.flags.sp_c4ask = true; game.hero.arms.lightning = false; game.updateObjective(); });
  // (on the way from the post, Dallan's hail at the test stand can take the first walk: then Ilka again)
  let b1 = await talk(), s1 = await said();
  if (b1.to !== 'ilka') { b1 = await talk(); s1 = await said(); }
  if (!old) {
    check('B1 chapter 4: Ilka (fork first if not given) then points to the School while the lightning is the step; no "Go on down", no second "My notebook!" (INPUT talk)', b1.r === 'talked' && b1.need && s1.some((l) => /Rector Hougo/.test(l)) && !s1.some((l) => /Go on down|My notebook!/.test(l)), { b1, s1 });
    await page.evaluate(() => { game.flags.a_pearl = true; });   // ISO: the pearl from the Rector
    const b2 = await talk(), s2 = await said();
    check('B2 chapter 4: with the pearl, Ilka sends him to Bersimon\'s tent (INPUT talk)', b2.r === 'talked' && s2.some((l) => /Bersimon's tent/.test(l)) && !s2.some((l) => /Go on down/.test(l)), { b2, s2 });
    await page.evaluate(() => { game.flags.a_pearl = false; game.flags.sp_c4ask = false; });   // ISO: before the gate's scene
    const b3 = await talk(), s3 = await said();
    check('B3 chapter 4: before the gate\'s scene, the fork already given: "The code is on the last page. Go on down." without "My notebook!" (INPUT talk)', b3.r === 'talked' && b3.fork && s3.some((l) => /^The code is on the last page/.test(l)) && !s3.some((l) => /My notebook!/.test(l)), { b3, s3 });
  } else {
    check('B-old (?sweep35=old): her old line "My notebook! ... Go on down." while the lightning is the step', b1.r === 'talked' && s1.some((l) => /My notebook! The code/.test(l)), { b1, s1 });
  }
  await browser.close();
}

await partA(false);
await partA(true);
await partB(false);
await partB(true);
check('no page error', errs.length === 0, errs);
const fails = done();
process.exit(fails ? 1 : 0);
