// #68 stage 6: where one resident is and what she is doing. SERVE=1 WHO=p68_wash node tools/p68-s6-who.mjs
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await open(page, '?nocine&principal68=1' + (process.env.QS || ''));
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await page.evaluate(() => { game.testFreeze = true; game.step(0.5); });
const out = await page.evaluate(async (who) => {
  const G = game; G.enterRoom('p68', null, true); for (let i = 0; i < 40; i++) G.step(0.05);
  let waited = 0; while (waited < 40 && !G.npcs.some((q) => q.def.id === who)) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.2); waited++; }
  await new Promise((r) => setTimeout(r, 2000)); G.step(1);
  const n = G.npcs.find((q) => q.def.id === who), R = G.regions.built('p68'), nav = G.walkers.nav;
  const f = (v) => +v.toFixed(2);
  if (!n) return { waited, room: G.room?.id, cast: G.npcs.map((q) => q.def.id).filter((i) => /^p68/.test(i)), s3: !!R?.p68s3 };
  return { waited, present: n.present, away: n.away, inside: n.inside, st: n.st, pos: [f(n.pos.x - 5200), f(n.pos.z + 2400)], stop: n.stop?.id,
    stops: (n.def.rounds?.ord || []).map((s) => [s.id, f(s.x - 5200), f(s.z + 2400), !!s.unresolved, nav.walkable(s.x, s.z)]),
    near: R.colliders.filter((c) => Math.hypot((c.x ?? (c.minX + c.maxX) / 2) - n.pos.x, (c.z ?? (c.minZ + c.maxZ) / 2) - n.pos.z) < 3).map((c) => JSON.stringify(c).slice(0, 120)) };
}, process.env.WHO || 'p68_wash');
console.log(JSON.stringify(out, null, 1)); console.log('errors', errs.slice(0, 4)); await browser.close(); process.exit(0);
