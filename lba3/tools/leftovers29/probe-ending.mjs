// LEFTOVERS-29 / P147 probe (reads only; no pictures — the ending is not shown): the ending film stepped at 1/30 s on the
// tests' fixed clock and drawn after each step from 1.2 s before the first cut to 1.5 s after the second (the fixed clock alone draws nothing; the rest is stepped undrawn, its counts are not read), the game's own job counters (game.jobCounters: programs compiled, geometries and textures made,
// draw and shadow batches built, shadow-cache rebuilds) read after every step and summed per stretch of the film by its
// cut times; once with ?endwarm=0 (before) and once as built (after). SwiftShader: counts, not GPU milliseconds.
// (slow: the drawn steps over 400 ms of wall time, [film time, ms] — SwiftShader, for where, not how long on a GPU)
// SERVE=1 node tools/leftovers29/probe-ending.mjs
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const FLAGS = { prologueDone: true, intro: true, chapter: 11, chapterKey: 'core',
  c1_started: true, c1_done: true, c1_water: true, c1_radio: true, c1_veskGone: true, c1_plan: true, c2_shield: true, c2_veskDown: true,
  c4_pump: true, c4_notebook: true, c4_carving: true, c5_planned: true, c5_vent: true, c5_glider: true,
  c6_trip1: true, c6_trip2: true, c6_up: true, c7_vent: true,
  c8_home: true, c8_gilbert: true, c8_pippa: true, c8_farmer1: true, c8_farmer2: true, c8_farmer3: true, c8_zoeDone: true, c8_vesk: true,
  c9_heard: true, c9_dallan: true, c9_vote: true,
  c10_started: true, c10_okuAsk: true, c10_miraAsk: true, c10_pim: true, c10_mill: true, c10_valves: true, c10_light: true, c10_bore: true, c10_dome: true, c10_done: true,
  c3_turned: true, c3_done: true, c3_veskHelped: true };
const run = async (q) => {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, q);
  await menu(page, 'new');
  await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 300000 });
  await ev(() => game.cine.skip());
  await page.waitForFunction(() => !game.cine && game.state === 'play', null, { timeout: 120000 });
  await ev((F) => { const G = game; G.testFreeze = true; G.step(0.5);
    const talk = () => { for (let i = 0; i < 120 && G.state === 'dialog'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } };
    talk(); Object.assign(G.flags, F); G.hero.hasBall = true; G.story.nextChapter();
    for (let i = 0; i < 60 && !G.cine; i++) { if (G.state === 'dialog') talk(); else G.step(0.1); }
    window.__t0 = performance.now(); window.__p0 = G.renderer.renderer.info.programs.length; }, FLAGS);
  await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 300000 });
  const prep = await ev(() => ({ ms: Math.round(performance.now() - window.__t0), programs: game.renderer.renderer.info.programs.length - window.__p0 }));
  const res = await ev(() => {
    const G = game, c = G.cine, S = c.ending.shots, cuts = [S[1], S[2]];
    const parts = [['0–9.6 s', 0, cuts[0] - 0.15], ['cut at 9.8 s', cuts[0] - 0.15, cuts[0] + 0.5], ['9.8–19.2 s shot', cuts[0] + 0.5, cuts[1] - 0.15], ['cut at 19.2 s', cuts[1] - 0.15, cuts[1] + 0.5], ['19.7 s – end', cuts[1] + 0.5, 99]];
    const sum = parts.map(([name]) => ({ name, steps: 0, programs: 0, geometries: 0, textures: 0, drawBatches: 0, drawMs: 0, shadowBatches: 0, shadowMs: 0, shadowCache: 0, cpuMax: 0, cpuSum: 0 }));
    let a = G.jobCounters(), guard = 0; const slow = [];
    while (G.cine && G.cine === c && c.state === 'run' && guard++ < 2400) {
      const t = c.t, t0 = performance.now(); G.step(1 / 30); if (t > cuts[0] - 1.2 && t < cuts[1] + 1.5) G.renderer.render(); const ms = performance.now() - t0, b = G.jobCounters();
      const k = parts.findIndex(([, lo, hi]) => t >= lo && t < hi), s = sum[k < 0 ? 4 : k];
      s.steps++; s.programs += b.p - a.p; s.geometries += Math.max(0, b.g - a.g); s.textures += Math.max(0, b.x - a.x); s.drawBatches += b.dbn - a.dbn; s.drawMs += b.db - a.db; s.shadowBatches += b.sbn - a.sbn; s.shadowMs += b.sb - a.sb; s.shadowCache += b.sc - a.sc; s.cpuMax = Math.max(s.cpuMax, ms); s.cpuSum += ms;
      if (ms > 400) slow.push([+t.toFixed(2), Math.round(ms)]);
      a = b;
    }
    for (const s of sum) { s.drawMs = Math.round(s.drawMs); s.shadowMs = Math.round(s.shadowMs); s.cpuMax = Math.round(s.cpuMax); s.cpuMean = Math.round(s.cpuSum / Math.max(1, s.steps)); delete s.cpuSum; }
    return { sum, slow };
  });
  await browser.close();
  return { q, prep, res: res.sum, slow: res.slow };
};
for (const q of ['?endwarm=0', '']) { const r = await run(q); console.log(JSON.stringify(r, null, 1)); }
