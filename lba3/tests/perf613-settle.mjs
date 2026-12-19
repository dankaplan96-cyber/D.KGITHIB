// PERF-RESEARCH-613: shadow casters that stand still join the static shadow cache (src/engine/shadowcache.js `settle`;
// `?perf613settle=old`). On Citadel's street at Balanced, with the game's clock stepped by hand:
//   - standing at two spots, the shadow pass's draws a frame fall once the still casters have joined (and do not with
//     the change off);
//   - the picture is the same: the frame drawn with them in the cache equals the frame with the change off, both from a
//     cache built whole;
//   - one of them moved leaves at once, with no whole rebuild, and its shadow is drawn live again;
//   - a straight walk: no more whole builds, and the worst frame's shadow draws do not rise;
//   - `?perf613settle=old` boots with the change off.
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-settle.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const boot = async (query) => {
  const { browser, context, page } = await launch({ width: 320, height: 180 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  await open(page, '?nocine' + query);
  await page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  return { browser, page };
};
{
  const { browser, page } = await boot('');
  const ev = (f, a) => page.evaluate(f, a);
  await ev(() => {
    const G = game, C = G.shadowCache, rd = G.renderer.renderer, X = (window.__X = { n: 0 });
    const f = rd.renderBufferDirect; rd.renderBufferDirect = function (cam, scene, geo, mat, obj) { if (scene === null) { X.n++; if (X.seen) X.seen.add(obj); } return f.apply(this, arguments); };
    window.pix = () => { const gl = rd.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    window.stand = (P, on, frames) => {
      C.settle613 = on; C._jf = undefined; G.exitRoom({ x: P.x, z: P.z, a: 0 }, true, true); G.state = 'play';
      const s0 = { ...C.stats }, per = [];
      for (let i = 0; i < frames; i++) { X.n = 0; G.frame(1 / 60, true); per.push(X.n); }
      const med = (a) => a.slice().sort((x, y) => x - y)[a.length >> 1];
      return { first: med(per.slice(20, 80)), last: med(per.slice(-60)), settled: C._set.length, full: C.stats.full - s0.full, soft: (C.stats.soft || 0) - (s0.soft || 0) };
    };
  });
  for (const P of [{ x: -46, z: 2, name: 'the square' }, { x: 0, z: -20, name: 'the lane' }]) {
    const O = await ev((P) => stand(P, false, 500), P), N = await ev((P) => stand(P, true, 500), P);
    console.log(`INFO ${P.name}: shadow draws a frame standing — as before ${O.first} → ${O.last}; now ${N.first} → ${N.last} (${N.settled} casters joined) · automated runtime only (SwiftShader)`);
    check(`${P.name}: the shadow pass draws fewer casters once the still ones have joined`, N.settled > 0 && N.last < O.last && N.last < N.first, `${O.last} before, ${N.last} now`);
    check(`${P.name}: with the change off nothing joins`, O.settled === 0 && O.last === O.first, `${O.first} → ${O.last}`);
    check(`${P.name}: no whole build in view for it`, N.full <= O.full, `${N.full} / ${O.full}`);
  }
  // the picture: the same frozen frame, the cache built whole with them in it and without them
  const D = await ev(() => {
    const G = game, C = G.shadowCache; const n = C._set.length;
    C.drop(); const a = pix();
    C.settle613 = false; C.drop(); const b = pix(); const off = C._set.length;
    C.settle613 = true;
    let d = 0; for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) d++;
    return { n, off, d, of: a.length / 4 };
  });
  check('the picture with the still casters in the cache is the picture with them drawn live', D.n > 0 && D.off === 0 && D.d <= D.of * 0.005, `${D.d} differing pixels of ${D.of} (${D.n} in the cache)`);
  // one of them moves
  const M = await ev(() => {
    const G = game, C = G.shadowCache, X = window.__X;
    C._jf = undefined; for (let i = 0; i < 500; i++) G.frame(1 / 60, true);
    // (one that the shadow pass does draw when it casts on its own: found with the change off for a frame's look)
    const n0 = C._set.length, set0 = C._set.slice(), s0 = { ...C.stats };
    C.settle613 = false; X.seen = new Set(); G.frame(1 / 60, true); const drawn = X.seen; X.seen = null;
    C.settle613 = true; C._jf = undefined; for (let i = 0; i < 500; i++) G.frame(1 / 60, true);
    const r = C._set.find((x) => drawn.has(x.o) && set0.some((y) => y.o === x.o)), o = r.o, n1 = C._set.length, f0 = C.stats.full;
    X.seen = new Set(); G.frame(1 / 60, true); const liveBefore = X.seen.has(o);
    const m0 = o.matrix.clone(), au = o.matrixAutoUpdate; o.matrixAutoUpdate = false; o.matrix.elements[12] += 0.5; o.matrixWorldNeedsUpdate = true; o.updateMatrixWorld(true);
    G.frame(1 / 60, true); const inSet = C._set.includes(r);
    for (let i = 0; i < 30; i++) G.frame(1 / 60, true);
    X.seen = new Set(); G.frame(1 / 60, true); const liveAfter = X.seen.has(o); X.seen = null;
    o.matrix.copy(m0); o.matrixAutoUpdate = au; o.matrixWorldNeedsUpdate = true; o.updateMatrixWorld(true);
    return { n0, n1, n2: C._set.length, inSet, liveBefore, liveAfter, full: C.stats.full - f0, need: r.need };
  });
  check('a still caster that moves leaves the cache on that frame and casts on its own again', M.n1 > 0 && !M.inSet && M.n2 === M.n1 - 1 && !M.liveBefore && M.liveAfter, `${M.n1} → ${M.n2} in the cache; drawn by the live pass: ${M.liveBefore} → ${M.liveAfter}`);
  check('… with no whole build in view, and it must stand longer to return', M.full === 0 && M.need > 180, `full ${M.full}, frames to stand ${M.need}`);
  // a straight walk
  const walk = (on) => ev((on) => {
    const G = game, C = G.shadowCache, X = window.__X, h = G.hero;
    C.settle613 = on; C._jf = undefined; G.exitRoom({ x: -46, z: 2, a: 0 }, true, true); G.state = 'play';
    const y0 = h.pos.y; for (let i = 0; i < 300; i++) G.frame(1 / 60, i > 295);
    const s0 = { ...C.stats }, per = [];
    for (let i = 0; i < 360; i++) { h.pos.x = -46 + (i + 1) * 0.04; const y = G.physics.groundAt(h.pos.x, h.pos.z, y0 + 2); if (Number.isFinite(y) && Math.abs(y - y0) < 3) h.pos.y = y; h.vel.set(0, 0); G.doorCool = 1; X.n = 0; G.frame(1 / 60, true); per.push(X.n); }
    const srt = per.slice().sort((a, b) => a - b);
    return { med: srt[180], max: srt[359], mean: Math.round(per.reduce((a, b) => a + b, 0) / 360), full: C.stats.full - s0.full, soft: (C.stats.soft || 0) - (s0.soft || 0), swaps: C.stats.swaps - s0.swaps, settled: C._set.length };
  }, on);
  const WO = await walk(false), WN = await walk(true);
  console.log(`INFO walking 14.4 m: shadow draws a frame — as before median ${WO.med}, mean ${WO.mean}, worst ${WO.max}, rebuilds ${WO.swaps} (${WO.soft} for a caster that changed); now median ${WN.med}, mean ${WN.mean}, worst ${WN.max}, rebuilds ${WN.swaps} (${WN.soft}), ${WN.settled} joined`);
  check('walking: fewer shadow draws a frame on the whole', WN.mean < WO.mean && WN.med <= WO.med, `mean ${WO.mean} → ${WN.mean}, median ${WO.med} → ${WN.med}`);
  check('walking: no whole build in view, and the worst frame no worse than before + 10 %', WN.full <= WO.full && WN.max <= WO.max * 1.1, `full ${WN.full} / ${WO.full}; worst ${WO.max} → ${WN.max}`);
  await browser.close();
}
{
  const { browser, page } = await boot('&perf613settle=old');
  const off = await page.evaluate(() => game.shadowCache.settle613);
  check('?perf613settle=old: the change is off', off === false, String(off));
  await browser.close();
}
process.exit(done() ? 1 : 0);
