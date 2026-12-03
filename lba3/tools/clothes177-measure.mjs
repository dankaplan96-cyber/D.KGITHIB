// CLOTHES-177 (P177; docs/lba-maturity/CLOTHES-177.md): the cost of the townspeople's new colours, before/after, with the
// game's own population: Citadel's square (the benchmark's 'street' route, the chapter-1 cast: Gilbert and two farmers of
// the changed looks within 30 m). (The Hamalayi's bench route was tried: no one stands within 30 m of its arrival point in
// that state, so it measured nothing; the second spot is the staged row of every changed look, tools/clothes177-shots.mjs.)
// Per spot: draw calls and triangles averaged over every third frame
// of 9 s (fixed 1/30 s steps, the residents stepped in full for a minute first), their maxima, the programs and the
// geometries the renderer holds, and the people within 30 m with their look and dress.
//   SERVE=1 node tools/clothes177-measure.mjs <out.json>                         as today
//   SERVE=1 QUERY=clothes177=1 node tools/clothes177-measure.mjs <out.json>      the change (the run checks it took)
// Automated runtime only (SwiftShader, headless Chromium): counts, not a GPU's time.
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [out] = process.argv.slice(2);
const want = /clothes177=1/.test(process.env.QUERY || '');
const { browser, page, errs } = await launch({ width: 1366, height: 768 });
await open(page, '?nocine');
const on = await page.evaluate(() => !!window.__clothes177?.on);
if (on !== want) { console.error(`the switch is ${on ? 'on' : 'off'}, expected ${want ? 'on' : 'off'}`); process.exit(2); }
const res = await page.evaluate(async () => {
  document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play');
  const G = game, R = G.renderer.renderer, CH = await import('./src/game/characters.js');
  Object.assign(G.flags, { prologueDone: true, intro: true });
  G.settings.quality = 'medium'; G.applySettings();
  const spots = [['street', () => { G.flags.chapter = 1; G.flags.chapterKey = 'project'; G.flags.c1_water = true; G.story.refreshCast(); }]];
  const outp = {};
  for (const [id, prep] of spots) {
    prep();
    const r = G.bench.routes().find((x) => x.id === id);
    G.state = 'play'; r.setup(); G.state = 'play';
    if (G.walkers) G.walkers.force = 0;
    for (let i = 0; i < 120; i++) G.step(0.5, 1 / 30);
    if (G.walkers) G.walkers.force = null;
    r.setup(); G.state = 'play';
    let calls = 0, tris = 0, n = 0, maxC = 0, maxT = 0;
    for (let i = 0, t = 0; i < 300; i++) {
      t += 1 / 30; r.drive(t, 1 / 30); const draw = i >= 30 && i % 3 === 0; if (draw) G.perf.beginFrame(); G.frame(1 / 30, draw);
      if (draw) { const c = R.info.render.calls, tr = R.info.render.triangles; calls += c; tris += tr; n++; maxC = Math.max(maxC, c); maxT = Math.max(maxT, tr); }
    }
    const h = G.hero.pos;
    const near = G.npcs.filter((x) => x.present && x.rig?.root.visible && Math.hypot(x.pos.x - h.x, x.pos.z - h.z) < 30);
    outp[id] = { chapter: G.story.cur?.key, area: G.area || G.regionId || null, calls: Math.round(calls / n), tris: Math.round(tris / n), maxCalls: maxC, maxTris: maxT, frames: n,
      programs: R.info.programs.length, geometries: R.info.memory.geometries, textures: R.info.memory.textures,
      peopleWithin30m: near.length, changedWithin30m: near.filter((x) => CH.C177[x.def.char] && !x.def.colors).length,
      people: near.map((x) => `${x.def.id}:${x.def.char}/${x.def.colors ? 'own' : x.def.dress ?? '-'}`) };
  }
  return outp;
});
console.log(JSON.stringify({ switch: on, ...Object.fromEntries(Object.entries(res).map(([k, v]) => [k, { ...v, people: v.people.length }])) }));
fs.writeFileSync(out, JSON.stringify({ switch: on, res, errs: errs.slice(0, 10) }, null, 1));
await browser.close();
