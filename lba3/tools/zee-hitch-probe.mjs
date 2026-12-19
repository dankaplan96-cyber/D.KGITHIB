// ZEE-HITCH: chapter 3 on Zeelich, Medium: walk Twinsen around the dock and market for N frames, timing each frame
// (G.frame(1/60, true) + a 1-pixel drain), and record a CPU profile (CDP) of the walk; prints the long frames and the
// functions with the most self time. Automated runtime only (SwiftShader): relative CPU figures on a shared machine.
//   SERVE=1 [Q=medium] [N=900] [QUERY=] [OUT=dir] node tools/zee-hitch-probe.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, Q = E.Q || 'medium', N = +(E.N || 900), OUT = E.OUT || '/tmp';
const { browser, page } = await launch({ width: 640, height: 360 });
page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
await page.addInitScript((q) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: q, qPicked: true, qv: 4, v: 2, fps: 'auto' })); } catch {} }, Q);
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (E.QUERY ? '&' + E.QUERY : '')); await menu(page, 'new');
await ev(() => { P.settle(); Object.assign(game.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true }); game.hero.hasBall = true; game.story.nextChapter(); P.settle(); });
const at = await ev(() => { const G = game, h = G.hero; if (G.state !== 'play') { G.hud?.closeDialog?.(); } return { room: G.room?.id, st: G.state, x: h.pos.x, z: h.pos.z, q: G.settings.quality }; });
console.log('AT', JSON.stringify(at));
// warm 120 frames, then the walk
await ev(() => { for (let i = 0; i < 120; i++) game.frame(1 / 60, true); });
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
const R = await ev((N) => {
  const G = game, h = G.hero, gl = G.renderer.renderer?.getContext?.() || G.renderer.getContext?.(), px = new Uint8Array(4);
  const p0 = { x: h.pos.x, z: h.pos.z, y: h.pos.y }, ms = [], spikes = [];
  const info = () => ({ prog: G.renderer.renderer?.info?.programs?.length ?? G.renderer.info?.programs?.length, tex: (G.renderer.renderer?.info || G.renderer.info)?.memory?.textures, geo: (G.renderer.renderer?.info || G.renderer.info)?.memory?.geometries });
  let I0 = info();
  for (let i = 0; i < N; i++) {
    const t = i / 60, a = t * 0.35, r = 14;
    if (G.state === 'dialog') G.hud?.advance?.();
    h.pos.x = p0.x + Math.sin(a) * r - 0; h.pos.z = p0.z + (1 - Math.cos(a)) * r; h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 4); h.angle = a + Math.PI / 2; h.vel?.set?.(0, 0);
    const t0 = performance.now(); G.frame(1 / 60, true); const t1 = performance.now(); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t2 = performance.now();
    ms.push([t1 - t0, t2 - t1]);
    const I = info();
    if (t1 - t0 > 40 || I.prog !== I0.prog || I.tex !== I0.tex) spikes.push({ i, cpu: +(t1 - t0).toFixed(1), drain: +(t2 - t1).toFixed(1), prog: I.prog - I0.prog, tex: I.tex - I0.tex, geo: I.geo - I0.geo, x: +h.pos.x.toFixed(1), z: +h.pos.z.toFixed(1), st: G.state });
    I0 = I;
  }
  const c = ms.map((m) => m[0]).sort((a, b) => a - b), d = ms.map((m) => m[1]).sort((a, b) => a - b), q = (A, p) => +A[Math.floor(A.length * p)].toFixed(1);
  return { cpu: { p50: q(c, 0.5), p95: q(c, 0.95), max: q(c, 0.999) }, drain: { p50: q(d, 0.5), p95: q(d, 0.95), max: q(d, 0.999) }, spikes: spikes.slice(0, 60), nSpikes: spikes.length, perf: G.perf?.stats?.(120) && { sim: G.perf.stats(120).simMs, render: G.perf.stats(120).renderMs, calls: G.perf.stats(120).calls, tris: G.perf.stats(120).tris } };
}, N);
const { profile } = await cdp.send('Profiler.stop');
console.log('FRAMES', JSON.stringify({ cpu: R.cpu, drain: R.drain, nSpikes: R.nSpikes, perf: R.perf }));
for (const s of R.spikes) console.log('SPIKE', JSON.stringify(s));
// self time per function
const self = new Map(), byId = new Map(profile.nodes.map((n) => [n.id, n])), dts = profile.timeDeltas;
const cnt = new Map(); profile.samples.forEach((id, k) => cnt.set(id, (cnt.get(id) || 0) + (dts[k] || 0)));
let tot = 0;
for (const [id, us] of cnt) { const n = byId.get(id), cf = n.callFrame, key = `${cf.functionName || '(anon)'} ${cf.url.replace(/^.*\/lba3\//, '').replace(/^.*\/\/[^/]+\//, '')}:${cf.lineNumber + 1}`; self.set(key, (self.get(key) || 0) + us); tot += us; }
console.log('PROFILE total', (tot / 1000).toFixed(0), 'ms');
for (const [k, us] of [...self].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(((100 * us) / tot).toFixed(1).padStart(5), '%', (us / 1000).toFixed(0).padStart(6), 'ms ', k);
fs.writeFileSync(OUT + '/zee.cpuprofile', JSON.stringify(profile));
await browser.close();
