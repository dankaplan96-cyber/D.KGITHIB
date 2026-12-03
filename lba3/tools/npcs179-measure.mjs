// NPCS-179: draw calls and triangles in the busiest Citadel spot (the benchmark's 'street' route: the square, the shop,
// its people, the camera turning), averaged over every third frame of 9 s, and a picture of the square for the density sheet.
//   SERVE=1 node tools/npcs179-measure.mjs <out.json> [shot.png] [chapter: well|project]
// Automated runtime only (SwiftShader, headless Chromium). The residents are stepped in full (walkers.force = 0) for a
// minute before the frames are counted, so they are spread over their rounds.
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [out, shot, ch = 'project'] = process.argv.slice(2);
const HIDE = (process.env.HIDE || '').split(',').filter(Boolean);   // (HIDE=gleb: the same frames without those people, to split the cost)
const { browser, page } = await launch({ width: 1366, height: 768 });
await open(page, '?nocine');
const res = await page.evaluate(async ({ ch, HIDE }) => {
  document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play');
  const G = game, R = G.renderer.renderer;
  Object.assign(G.flags, { prologueDone: true, intro: true });
  if (ch === 'project') { G.flags.chapter = 1; G.flags.chapterKey = 'project'; G.flags.c1_water = true; G.story.refreshCast(); }
  G.settings.quality = 'medium'; G.applySettings();
  const r = G.bench.routes().find((x) => x.id === 'street');
  G.state = 'play'; r.setup(); G.state = 'play';
  if (G.walkers) G.walkers.force = 0;
  for (let i = 0; i < 120; i++) G.step(0.5, 1 / 30);
  if (G.walkers) G.walkers.force = null;
  r.setup(); G.state = 'play';
  for (const n of G.npcs) if (HIDE.includes(n.def.id)) n.setPresent(false);
  let calls = 0, tris = 0, n = 0, maxC = 0, maxT = 0;
  for (let i = 0, t = 0; i < 300; i++) {
    t += 1 / 30; r.drive(t, 1 / 30); const draw = i >= 30 && i % 3 === 0; if (draw) G.perf.beginFrame(); G.frame(1 / 30, draw);
    if (draw) { const c = R.info.render.calls, tr = R.info.render.triangles; calls += c; tris += tr; n++; maxC = Math.max(maxC, c); maxT = Math.max(maxT, tr); }
  }
  const cit = (G.walkers?.res || []).filter((x) => x.stops.length && Math.abs(x.stops[0].x) < 300 && x.present && !x.away);
  const near = G.npcs.filter((x) => x.present && x.rig?.root.visible && Math.hypot(x.pos.x + 42, x.pos.z - 2) < 30);
  return { chapter: G.story.cur.key, calls: Math.round(calls / n), tris: Math.round(tris / n), maxCalls: maxC, maxTris: maxT, frames: n,
    citadelResidents: cit.map((x) => x.def.id), peopleWithin30m: near.length, ids30: near.map((x) => x.def.id),
    cast: G.story.npcDefs().map((d) => [d.id, d.char, d.dress]) };
}, { ch, HIDE });
console.log(JSON.stringify({ ...res, cast: res.cast.length }));
fs.writeFileSync(out, JSON.stringify(res, null, 1));
if (shot) {
  await page.evaluate(() => { const G = game; G.exitRoom({ x: -44, z: 6, a: 0 }, true, true); G.step(0.3); G.camRig.yaw = Math.PI * 0.75; for (let i = 0; i < 20; i++) G.frame(1 / 30, i === 19); });
  await page.screenshot({ path: shot });
}
await browser.close();
