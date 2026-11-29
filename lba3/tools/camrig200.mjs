// PERF-200 (3): camRig.update's one-frame spikes at the plateau while backing up and turning (ORDER-86: 83–88 ms on
// the UHD 630). Automated runtime only (SwiftShader, headless Chromium): per frame, camRig.update's time (indicative
// only: a shared machine) and the calls it made to the camera's sight and space queries (counts: the same on any
// machine); and a sampling CPU profile of the whole walk, in which every stretch of 20 ms or more spent inside
// camRig.update (garbage collection inside it included) is broken down by the functions the samples landed in.
//   SERVE=1 node tools/camrig200.mjs
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript(() => { try { if (!localStorage.getItem('cr_init')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto', camera: 'follow', autoControls: 'off' })); localStorage.setItem('cr_init', '1'); } } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
const cdp = await page.context().newCDPSession(page);
await cdp.send('Profiler.enable');
await cdp.send('Profiler.setSamplingInterval', { interval: 250 });
await cdp.send('Profiler.start');
const r = await ev(async () => {
  const G = game, C = G.camRig, P = Object.getPrototypeOf(C), yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
  const names = ['_chaseOK', '_chaseSearch', '_chaseKeep', '_walkClears', '_sees', '_line', '_overGround', '_overTall', '_solidAt', 'occluded', '_clearance', '_sideYaw', '_scenePitch', '_tallFree', '_keepOut', '_chaseClear', '_segCands', '_clutter', '_pipeCut'];
  const cnt = {}, orig = {};
  for (const n of names) if (typeof P[n] === 'function') { orig[n] = P[n]; C[n] = function (...a) { cnt[n] = (cnt[n] || 0) + 1; return orig[n].apply(this, a); }; }
  const up = C.update; let ms = 0;
  C.update = function camRigUpdateTimed(...a) { const t0 = performance.now(); try { return up.apply(this, a); } finally { ms = performance.now() - t0; } };
  const frames = [], keys = G.input.keys, heap = () => performance.memory?.usedJSHeapSize ?? 0;
  // the plateau (ORDER-86's spot) and the plateau toward the town: walk in, back up, turn, back up while turning
  const SPOTS = [[-80, -78], [-46, -57]];
  const PLAN = [['ArrowUp', 40], ['ArrowDown', 60], ['ArrowLeft', 40], ['ArrowDown+ArrowLeft', 50], ['ArrowRight', 40], ['ArrowDown+ArrowRight', 50], ['ArrowUp', 30], ['ArrowDown', 60]];
  for (const [x, z] of SPOTS) for (let h = 0; h < 4; h++) {
    G.exitRoom({ x, z, a: h * Math.PI / 2 }, true, true); G.state = 'play'; C.snap?.();
    for (let i = 0; i < 10; i++) G.frame(1 / 60, false);
    let f = 0;
    for (const [k, n] of PLAN) {
      keys.clear(); for (const c of k.split('+')) keys.add(c);
      for (let i = 0; i < n; i++, f++) {
        for (const q in cnt) cnt[q] = 0;
        G.doorCool = 1; G.hero.hp = G.hero.maxHp; G.hero.dead = false;
        const h0 = heap();
        G.frame(1 / 60, i % 6 === 0);
        frames.push({ ms, at: `${x},${z} h${h} ${k} #${i}`, c: { ...cnt }, heap: Math.round((heap() - h0) / 1e6) });
        if (f % 30 === 29) await yieldNow(0);
      }
    }
    keys.clear();
  }
  C.update = up; for (const n in orig) delete C[n];
  const all = frames.map((F) => F.ms).sort((a, b) => a - b);
  frames.sort((a, b) => b.ms - a.ms);
  return { n: frames.length, p50: +all[all.length >> 1].toFixed(2), p99: +all[Math.floor(all.length * 0.99)].toFixed(2), over20: all.filter((v) => v > 20).length,
    top: frames.slice(0, 6).map((F) => ({ ms: +F.ms.toFixed(1), at: F.at, heapMB: F.heap, c: Object.fromEntries(Object.entries(F.c).filter(([, v]) => v)) })) };
});
const { profile } = await cdp.send('Profiler.stop');
console.log(`CAM ${r.n} frames, camRig.update p50 ${r.p50} ms, p99 ${r.p99} ms, ${r.over20} over 20 ms (SwiftShader, indicative)`);
for (const t of r.top) console.log(`  ${t.ms} ms  ${t.at}  heap ${t.heapMB >= 0 ? '+' : ''}${t.heapMB} MB  ${JSON.stringify(t.c)}`);
// the profile: stretches of samples inside camRigUpdateTimed (GC / program samples between two such samples count in)
const byId = new Map(profile.nodes.map((n) => [n.id, n])), parent = new Map();
for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
const inUpdate = new Map(), label = (n) => `${n.callFrame.functionName || '(anon)'} ${n.callFrame.url.split('/').pop()}:${n.callFrame.lineNumber + 1}`;
const isIn = (id) => { if (inUpdate.has(id)) return inUpdate.get(id); let k = id, v = false; while (k != null) { const n = byId.get(k); if (n.callFrame.functionName === 'camRigUpdateTimed') { v = true; break; } k = parent.get(k); } inUpdate.set(id, v); return v; };
const S = profile.samples, D = profile.timeDeltas, runs = [];
let cur = null, gap = [];
for (let i = 0; i < S.length; i++) {
  const n = byId.get(S[i]), dt = (D[i + 1] ?? 0) / 1000, name = n.callFrame.functionName;
  if (isIn(S[i])) {
    if (!cur) cur = { ms: 0, n: 0, big: 0, self: new Map(), stack: new Map() };
    cur.n++; if (dt > cur.big) cur.big = dt;
    for (const g of gap) { cur.ms += g.dt; cur.self.set(g.l, (cur.self.get(g.l) || 0) + g.dt); }
    gap = []; cur.ms += dt;
    const l = label(n); cur.self.set(l, (cur.self.get(l) || 0) + dt);
    // (the camera function nearest the sample: where in the rig it was)
    let k = S[i]; while (k != null) { const m = byId.get(k); if (/camera\.js$/.test(m.callFrame.url)) { const L = label(m); cur.stack.set(L, (cur.stack.get(L) || 0) + dt); break; } k = parent.get(k); }
  } else if (cur && (name === '(garbage collector)' || name === '(program)') && gap.length < 400) gap.push({ dt, l: name });
  else { if (cur && cur.ms >= 20) runs.push(cur); cur = null; gap = []; }
}
runs.sort((a, b) => b.ms - a.ms);
for (const R of runs.slice(0, 4)) {
  console.log(`PROFILE a stretch of ${R.ms.toFixed(1)} ms inside camRig.update (${R.n} samples, the longest ${R.big.toFixed(1)} ms); samples by function:`);
  for (const [l, v] of [...R.self].sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(`    ${v.toFixed(1)} ms  ${l}`);
  console.log('  by the nearest camera.js function: ' + [...R.stack].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([l, v]) => `${l} ${v.toFixed(1)} ms`).join(' · '));
}
if (!runs.length) console.log('PROFILE no stretch of 20 ms or more inside camRig.update');
await browser.close();
