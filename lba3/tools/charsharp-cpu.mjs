// CHAR-SHARP (docs/lba-maturity/CHAR-SHARP.md): the cost at the busy Citadel square, the same route with and without the
// switch. High picked by hand, 1366×768, a new game, out to the square by the well (its walkers, the stalls, the dogs),
// the play camera (Follow, Far) behind Twinsen at four headings. Per heading: WARM frames, then N frames of the game's own
// frame(dt, render) timed on the main thread (the simulation, the people's animation, the culls and three's submission:
// the CPU's share; SwiftShader rasterises in its own process, so the GPU's work is not in it), plus one frame's draws,
// triangles and programs.
//   SERVE=1 node tools/charsharp-cpu.mjs                       the game as it is
//   SERVE=1 QUERY=charsharp=1 node tools/charsharp-cpu.mjs     the switch on
// Automated runtime only (SwiftShader, a machine shared with other workers): compare runs made back to back, alternated.
import { launch, open, menu } from '../tests/lib/boot.mjs';
const N = +(process.env.N || 90), WARM = +(process.env.WARM || 20);
const { browser, page, errs } = await launch({ width: 1366, height: 768 });
const ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto', camDist: 'far', camDistV2: 1, camDistV3: 1 })); } catch {} });
await open(page, '?nocine');
await menu(page, 'new');
const r = await ev(async ({ N, WARM }) => {
  const G = game, R = G.renderer.renderer;
  G.settings.qualityAuto = false; G.settings.quality = 'high'; G.applySettings(); G.renderer.setAutoRes?.(false);
  G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true); G.state = 'play';
  for (let i = 0; i < 60; i++) G.step(1 / 30);
  const out = { heads: [] }, all = [];
  for (let k = 0; k < 4; k++) {
    const a = Math.PI + k * Math.PI / 2, h = G.hero;
    G.camRig.yaw = a + Math.PI; G.camRig.snap?.();
    const one = () => { h.angle = a; h.vel.set(0, 0); G.doorCool = 1; h.hp = h.maxHp; h.dead = false; G.testFreeze = false; try { G.frame(1 / 60, true); } finally { G.testFreeze = true; } };
    for (let i = 0; i < WARM; i++) one();
    const t = [];
    for (let i = 0; i < N; i++) { const t0 = performance.now(); one(); t.push(performance.now() - t0); }
    R.info.autoReset = false; R.info.reset(); one(); const inf = { calls: R.info.render.calls, tris: R.info.render.triangles }; R.info.autoReset = true;
    t.sort((x, y) => x - y); all.push(...t);
    out.heads.push({ heading: k * 90, ...inf, med: +t[t.length >> 1].toFixed(2), p90: +t[Math.floor(t.length * 0.9)].toFixed(2) });
  }
  all.sort((x, y) => x - y);
  out.median = +all[all.length >> 1].toFixed(2); out.mean = +(all.reduce((s, x) => s + x, 0) / all.length).toFixed(2); out.p90 = +all[Math.floor(all.length * 0.9)].toFixed(2);
  // (the switch's only per-frame script: charsharp.js frame, timed alone over 20 000 calls)
  if (window.__charsharp?.on) { const t0 = performance.now(); for (let i = 0; i < 20000; i++) window.__charsharp.frame(G); out.csFrameUs = +((performance.now() - t0) / 20000 * 1000).toFixed(3); }
  out.programs = R.info.programs.length; out.cs = !!window.__charsharp?.on; out.people = G.walkers?.list?.length ?? null;
  return out;
}, { N, WARM });
console.log('CPU', process.env.QUERY || 'as is', JSON.stringify(r));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 3)).slice(0, 600));
await browser.close();
