// LEFTOVERS-29 / P147 probe, the 9.8–19.2 s shot alone (drawn 10.4–16.6 s, each slow frame with what changed in it:
// draw calls, triangles, lamps, the shadow cache's counters, the game's jobs). From probe-ending.mjs.
// Its parent's notes: (reads only; no pictures — the ending is not shown): the ending film stepped at 1/30 s on the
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
    const G = game, c = G.cine, R = G.renderer.renderer, SC = G.shadowCache, out = [], all = [];
    const snap = () => ({ calls: R.info.render.calls, tris: R.info.render.triangles, sc: { ...(SC?.stats || {}) }, live: G.lightPool?.lights.filter((l) => l.intensity > 0).length ?? 0, ...G.jobCounters() });
    let guard = 0;
    while (G.cine === c && c.state === 'run' && c.t < 10.4 && guard++ < 2000) G.step(1 / 30);
    let prev = snap();
    while (G.cine === c && c.state === 'run' && c.t < 16.6 && guard++ < 4000) {
      const t = c.t, t0 = performance.now(); G.step(1 / 30); const t1 = performance.now(); G.renderer.render(); const t2 = performance.now(); const s = snap();
      const scd = Object.fromEntries(Object.keys(s.sc).filter((k) => typeof s.sc[k] === 'number' && s.sc[k] !== prev.sc[k]).map((k) => [k, s.sc[k] - (prev.sc[k] || 0)]));
      const row = { t: +t.toFixed(2), step: Math.round(t1 - t0), draw: Math.round(t2 - t1), calls: s.calls - prev.calls, tris: s.tris - prev.tris, lamps: s.live, sc: scd, jobs: G.jobsBetween(prev, s) };
      all.push(row); prev = s;
    }
    const med = (k) => { const v = all.map((r) => r[k]).sort((x, y) => x - y); return v[v.length >> 1]; };
    return { frames: all.length, medStep: med('step'), medDraw: med('draw'), medCalls: med('calls'), medTris: med('tris'), around: all.filter((r, i) => all.slice(Math.max(0, i - 2), i + 3).some((q) => q.draw + q.step > 300)).map((r) => [r.t, r.draw, r.calls, r.tris]), slow: all.filter((r) => r.draw + r.step > 300) };
  });
  await browser.close();
  return { q, prep, res };
};
for (const q of ['']) { const r = await run(q); console.log(JSON.stringify(r, null, 1)); }
