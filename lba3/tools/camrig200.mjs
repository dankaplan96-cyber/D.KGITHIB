// PERF-200 (3): camRig.update's one-frame spikes at the plateau while backing up and turning (ORDER-86: 83–88 ms on
// the UHD 630). Automated runtime only (SwiftShader): per frame, camRig.update's time (indicative only: a shared
// machine, a software renderer's CPU) and the calls it made to the camera's sight and space queries (counts: the same
// on any machine). Prints the worst frames with their counts.
// Also: the frames in which the scenery volumes' list grew (camera.js vgrid: before PERF-200 the camera's whole volume
// grid was built again on each growth, inside camRig.update), and what one such whole rebuild costs at the list's final
// size (the old code, copied here and timed in the page) against the frames' own camRig time now.
//   SERVE=1 node tools/camrig200.mjs
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript(() => { try { if (!localStorage.getItem('cr_init')) { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qPicked: true, qv: 4, v: 2, fps: 'auto', camera: 'follow', autoControls: 'off' })); localStorage.setItem('cr_init', '1'); } } catch {} });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine');
await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
const runs = ['now'];
for (const mode of runs) {
  const r = await ev(async ({ mode }) => {
    const G = game, C = G.camRig, P = Object.getPrototypeOf(C), yieldNow = (ms = 0) => new Promise((res) => setTimeout(res, ms));
    const len = () => C.occ?.()?.list.length ?? 0, grew = [];
    const names = ['_chaseOK', '_chaseSearch', '_chaseKeep', '_walkClears', '_sees', '_line', '_overGround', '_overTall', '_solidAt', 'occluded', '_clearance', '_sideYaw', '_scenePitch', '_tallFree', '_keepOut', '_chaseClear', '_segCands', '_clutter', '_pipeCut', '_fvProps', '_postProps'];
    const cnt = {}, orig = {};
    for (const n of names) if (typeof P[n] === 'function') { orig[n] = P[n]; C[n] = function (...a) { cnt[n] = (cnt[n] || 0) + 1; return orig[n].apply(this, a); }; }
    const up = C.update; let ms = 0;
    C.update = function (...a) { const t0 = performance.now(); try { return up.apply(this, a); } finally { ms = performance.now() - t0; } };
    const frames = [], keys = G.input.keys;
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
          const n0 = len();
          G.frame(1 / 60, i % 6 === 0);
          if (len() !== n0) grew.push({ ms: +ms.toFixed(1), from: n0, to: len(), at: `${x},${z} h${h} ${k} #${i}` });
          frames.push({ ms, at: `${x},${z} h${h} ${k} #${i}`, c: { ...cnt }, why: { ...C.why } });
          if (f % 30 === 29) await yieldNow(0);
        }
      }
      keys.clear();
    }
    C.update = up; for (const n in orig) delete C[n];
    const all = frames.map((F) => F.ms).sort((a, b) => a - b);
    frames.sort((a, b) => b.ms - a.ms);
    const tot = {}; for (const F of frames) for (const [k, v] of Object.entries(F.c)) tot[k] = Math.max(tot[k] || 0, v);
    // the old whole rebuild (camera.js vgrid before PERF-200), timed at the final list size, 3 times
    const occ = C.occ?.() || G.world.occ, VG = 4, vkey = (i, j) => (i * 73856093) ^ (j * 19349663), old = [];
    for (let r = 0; r < 3; r++) {
      const t0 = performance.now(), map = new Map();
      for (const v of occ.list) {
        const R = v.kind === 'rev' ? v.R : Math.hypot(v.hw, v.hd);
        for (let i = Math.floor((v.x - R) / VG); i <= Math.floor((v.x + R) / VG); i++) for (let j = Math.floor((v.z - R) / VG); j <= Math.floor((v.z + R) / VG); j++) { const k = vkey(i, j); let a = map.get(k); if (!a) map.set(k, (a = [])); if (!a.includes(v)) a.push(v); }
      }
      old.push(+(performance.now() - t0).toFixed(1));
    }
    return { mode, volumes: len(), oldRebuildMs: old, grew, n: frames.length, p50: +all[all.length >> 1].toFixed(2), p99: +all[Math.floor(all.length * 0.99)].toFixed(2), over20: all.filter((v) => v > 20).length,
      top: frames.slice(0, 8).map((F) => ({ ms: +F.ms.toFixed(1), at: F.at, c: Object.fromEntries(Object.entries(F.c).filter(([, v]) => v)), why: Object.fromEntries(Object.entries(F.why).filter(([, v]) => v)) })), maxCalls: tot };
  }, { mode });
  console.log(`CAM volumes ${r.volumes}; one whole rebuild of the camera's volume grid (the old code) ${r.oldRebuildMs.join(' / ')} ms; the list grew in ${r.grew.length} frames: ${r.grew.map((g) => `${g.at} ${g.from}→${g.to} (camRig ${g.ms} ms)`).join('; ')}`);
  console.log(`CAM ${r.mode}: ${r.n} frames, camRig.update p50 ${r.p50} ms, p99 ${r.p99} ms, ${r.over20} over 20 ms (SwiftShader, indicative)`);
  for (const t of r.top) console.log(`  ${t.ms} ms  ${t.at}  ${JSON.stringify(t.c)}  why ${JSON.stringify(t.why)}`);
  console.log(`  most calls in one frame: ${JSON.stringify(r.maxCalls)}`);
}
await browser.close();
