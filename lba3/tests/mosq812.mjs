// MOSQ-812 (a player on itch, 8.12, stuck on Mosquibee's plank bridge; the user: "at the bridge's end it isn't clear
// where to go, it isn't a path"): the bridge's east end stood in a rock pocket under the island's top with no way up.
// By input (Classic: turned, Up held): from the bridge's middle to its east end, right to the new steps and up them to the
// island's top; and back down and over the bridge without a fall. The flood fill (tests/lib/stucksweep.js) from the
// steps reaches the shuttle's spot. ?mosq812=old: no steps, he stays in the pocket. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker({ info: 'always' });
const SHOTS = process.env.SHOTS || '';
const run = async (q) => {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  const go = (pts, shot) => page.evaluate(([pts]) => {
    const G = game, H = G.hero; let minY = 99; const hp0 = H.hp;
    for (const [x, z] of pts) {
      for (let i = 0; i < 300; i++) {
        const d = Math.hypot(x - H.pos.x, z - H.pos.z); if (d < 0.3) break;
        H.angle = Math.atan2(x - H.pos.x, z - H.pos.z); G.input.keys.add('ArrowUp'); G.step(1 / 30); minY = Math.min(minY, H.pos.y);
      }
      G.input.keys.delete('ArrowUp');
    }
    G.step(0.2); return { at: [H.pos.x, H.pos.y, H.pos.z].map((v) => +v.toFixed(2)), minY: +minY.toFixed(2), hurt: hp0 - H.hp };
  }, [pts]);
  await page.evaluate(() => { const G = game; P.settle(); Object.assign(G.flags, { prologueDone: true, intro: true }); G.settings.controls = 'classic';
    G.regions.ensure('isle_mosquibee', 'mosq812'); G.enterRoom('isle_mosquibee', null, true); P.settle();
    const H = G.hero; H.pos.set(2560.5, G.physics.groundAt(2560.5, 1828.25, 30), 1828.25); H.onGround = true; H.vy = 0; H.angle = Math.PI / 2; G.camRig.snap?.(); G.step(0.2); });
  const up = await go([[2570.6, 1828.25], [2570.6, 1830.3], [2576, 1830.3], [2583, 1830.3]]);
  if (SHOTS && !q) { await page.evaluate(() => { const G = game, H = G.hero; H.pos.set(2574.5, G.physics.groundAt(2574.5, 1830.3, 30), 1830.3); H.angle = Math.PI / 2; G.camRig.snap?.(); G.step(0.3); P.settle(); G.renderer.render(); }); await page.screenshot({ path: SHOTS + '/steps-on.png' }); }
  const down = up.at[1] > 16.5 ? await go([[2576, 1830.3], [2570.6, 1830.3], [2570.6, 1828.25], [2556, 1828.25]]) : null;
  if (SHOTS) { await page.evaluate(() => { const G = game, H = G.hero; H.pos.set(2567.5, G.physics.groundAt(2567.5, 1828.25, 30), 1828.25); H.angle = Math.PI / 2; G.camRig.snap?.(); G.step(0.3); P.settle(); G.renderer.render(); }); await page.screenshot({ path: SHOTS + (q ? '/end-old.png' : '/end-new.png') }); }
  await browser.close();
  return { up, down };
};
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const n = await run('');
check('from the bridge\'s middle to its east end, right to the steps and up them to the island\'s top (by input)', n.up.at[1] > 16.5 && n.up.at[0] > 2580 && n.up.hurt <= 0, n.up);
check('back down the steps and west over the bridge: no fall, unhurt', !!n.down && n.down.at[0] < 2557 && n.down.minY > 9.5 && n.down.hurt <= 0, n.down);
// HONEY-812 (the user: "why go there at all?"): Bzzra's errand by input (talk, walk, E): she asks for the royal comb on the
// honey islet; it waits by the hive's pot; brought back, her thanks and 12 kashes. ?honey812=old: no errand
const errand = async (q) => {
  const { browser, page } = await launch({ width: 1280, height: 720 });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game, f = G.flags, h = G.hero; P.settle();
    Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'dig', c1_water: true, c1_done: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'dig'); h.hasBall = true; G.story.applyFlags(); G.step(0.2);
    const to = (x, z) => { G.enterRoom('isle_mosquibee', { x, z, a: 0 }, true, true); h.pos.set(x, G.physics.groundAt(x, z, 40), z); h.onGround = true; h.vy = 0; G.story.refreshCast(); G.step(0.4); P.settle(); };
    const shut = () => { document.querySelector('#shop .leave')?.click(); G.step(0.2); P.settle(); };
    G.enterRoom('isle_mosquibee', null, true, true); G.story.refreshCast(); G.step(0.4); P.settle();
    const t1 = P.talk('mb_bzzra'); shut();
    const ask = !!f.pp_combAsk;
    to(2547.6, 1823.2); h.hp = 2;
    const u = P.use(2549.4, 1822.6, { kind: 'dx_farthing', near: 1.3 }); for (let i = 0; i < 30; i++) G.step(0.1); P.settle();
    const got = !!f.pp_combGot, healed = h.hp === h.maxHp, carried = (G.story.islandPeople ?? G.story.chapters?.find?.((c) => c.items && c.journal && c.key == null))?.items?.().some((i) => i.id === 'comb') ?? null;
    G.enterRoom('isle_mosquibee', null, true, true); G.story.refreshCast(); G.step(0.4); P.settle();
    const c0 = h.coins; const t2 = P.talk('mb_bzzra'); shut();
    return { t1: t1.r, ask, use: u.r, got, healed, carried, t2: t2.r, done: !!f.pp_combDone, paid: h.coins - c0 };
  });
  await browser.close();
  return r;
};
const e = await errand('');
check('HONEY-812: Bzzra asks for the royal comb from the honey islet (INPUT: talk)', e.ask, e);
check('the comb by the hive\'s pot on the islet (INPUT: walk, E): taken, with the spoonful (a full heal)', e.got && e.healed, e);
check('back at Bzzra: her thanks and 12 kashes', e.done && e.paid === 12, e);
const eo = await errand('&honey812=old');
check('?honey812=old: no errand (as before)', !eo.ask && !eo.got, eo);
const o = await run('&mosq812=old');
check('?mosq812=old: no way up from the bridge\'s end (as before)', o.up.at[1] < 12.5, o.up);
process.exit(done() ? 1 : 0);
