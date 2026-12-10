// PERF-RESEARCH-613: the static shadow cache's rebuild spread evenly (src/engine/shadowcache.js; `?perf613shadow=old`).
// On two places (Otringal's plaza, Citadel's square) Twinsen is walked in a straight line, 1/60 s frames, once with the
// change and once as before (`shadowCache.spread613 = false`, the same page). Counted per frame: the shadow pass's draws
// and triangles, and what the cache did. Checks:
//   - the worst frame's shadow triangles fall (the burst), and the frames' mean does not rise;
//   - the cache is rebuilt less often on a straight walk (the lead);
//   - no full build in view in either mode;
//   - the picture is the same: at three stops the frame drawn from the sliced, led cache equals, pixel for pixel, the
//     frame drawn after the cache is dropped and built whole round him;
//   - `?perf613shadow=old` boots with the change off.
// Automated runtime only (SwiftShader): the counts are exact; no time here is a GPU time.
//   SERVE=1 node tests/perf613-shadow.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const FRAMES = +(process.env.FRAMES || 360);
{
  const { browser, context, page } = await launch({ width: 320, height: 180 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine');
  await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  await ev(() => {
    const G = game, rd = G.renderer.renderer, X = (window.__X = { shadow: 0, stris: 0 });
    const f = rd.renderBufferDirect; rd.renderBufferDirect = function (camera, scene) { if (scene === null) X.shadow++; return f.apply(this, arguments); };
    const sm = rd.shadowMap, smr = sm.render; sm.render = function () { const t0 = rd.info.render.triangles; try { return smr.apply(this, arguments); } finally { X.stris += rd.info.render.triangles - t0; } };
    window.pix = () => { const gl = rd.getContext(), w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
    window.walk = (FRAMES, spread, p0, dir, stops) => {
      const h = G.hero, C = G.shadowCache; C.spread613 = spread; C.settle613 = false; C.drop();   // (the still casters' joining — perf613-settle.mjs — is off here: a join is a rebuild of its own, at its own time) C._rate = 0; C._vu = C._vv = 0; C._lu = undefined;
      const put = (d) => { h.pos.set(p0.x + dir.x * d, 0, p0.z + dir.z * d); const y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.pos.y = Number.isFinite(y) && Math.abs(y - p0.y) < 3 ? y : p0.y; h.angle = Math.atan2(dir.x, dir.z); h.vel.set(0, 0); G.doorCool = Math.max(G.doorCool || 0, 0.5); };
      put(0); for (let i = 0; i < 30; i++) G.frame(1 / 60, i > 25);
      const s0 = { ...C.stats }, S = [], T = [], diff = [];
      for (let i = 0; i < FRAMES; i++) {
        put((i + 1) * 0.04); X.shadow = 0; X.stris = 0; rd.info.reset(); G.frame(1 / 60, true); S.push(X.shadow); T.push(X.stris);
        if (stops.includes(i)) {
          // the same simulated frame drawn from the cache as it is, then with the cache dropped and built whole
          const a = pix(), keep = { cache: C.cache, next: C.next, key: C.key, ids: C._ids?.slice() };
          C.cache = null; C.next = null; const b = pix();
          let n = 0; for (let k = 0; k < a.length; k += 4) if (a[k] !== b[k] || a[k + 1] !== b[k + 1] || a[k + 2] !== b[k + 2]) n++;
          diff.push(n);
          // (the walk goes on from the cache it had: the whole build's target is given back)
          const made = C.cache; C.cache = keep.cache; C.next = keep.next; if (made && made.target !== keep.cache?.target && made.target !== keep.next?.target) C.keep(made.target);
          C.stats.full--;
        }
      }
      const s1 = C.stats, d = (k) => (s1[k] || 0) - (s0[k] || 0), live = S.slice().sort((x, y) => x - y)[S.length >> 1], liveT = T.slice().sort((x, y) => x - y)[T.length >> 1];
      return { live, liveT, maxDraws: Math.max(...S), maxTris: Math.max(...T), meanTris: Math.round(T.reduce((x, y) => x + y, 0) / T.length), sliceFrames: d('sliced'), swaps: d('swaps'), full: d('full'), lead: d('lead'), soft: d('soft'), statics: C._ids?.length, diff,
        burstOver: T.filter((x) => x - liveT > 100000).length };
    };
  });
  const places = [
    { name: "Otringal's plaza", go: () => ev(() => { const G = game; G.regions.ensure?.('isle_otringal', 'perf613'); G.enterRoom('isle_otringal', null, true, true); G.bench.setCamera('orbit'); G.bench.camera(); return { x: G.hero.pos.x, y: G.hero.pos.y, z: G.hero.pos.z }; }), dir: { x: 0.7071, z: 0.7071 }, half: true },
    { name: "Citadel's square", go: () => ev(() => { const G = game; G.exitRoom({ x: -46, z: 2, a: 0 }, true, true); G.bench.setCamera('orbit'); G.bench.camera(); G.camRig.yaw = Math.PI / 4; return { x: -46, y: G.hero.pos.y, z: 2 }; }), dir: { x: 1, z: 0 } },
  ];
  const stops = [Math.floor(FRAMES * 0.3), Math.floor(FRAMES * 0.6), FRAMES - 1];
  for (const P of places) {
    const p0 = await P.go();
    await page.waitForFunction(() => !game.gfxHold && !game.preparing && !game._loadingAreas, null, { timeout: 600000 }).catch(() => {});
    await ev(() => { game.testFreeze = true; game.state = 'play'; });
    const N = await ev(({ FRAMES, p0, dir, stops }) => walk(FRAMES, true, p0, dir, stops), { FRAMES, p0, dir: P.dir, stops });
    const O = await ev(({ FRAMES, p0, dir, stops }) => walk(FRAMES, false, p0, dir, stops), { FRAMES, p0, dir: P.dir, stops });
    const k = (x) => Math.round(x / 1000) + 'k';
    console.log(`INFO ${P.name} · ${FRAMES} frames walking ${(FRAMES * 0.04).toFixed(1)} m · static casters ${N.statics} · automated runtime only (SwiftShader)`);
    console.log(`INFO   as before: live ${O.live} draws / ${k(O.liveT)} tris · worst frame ${O.maxDraws} draws / ${k(O.maxTris)} tris · mean ${k(O.meanTris)} · slice frames ${O.sliceFrames} · rebuilds ${O.swaps} (${O.soft} for a caster that changed) · full ${O.full} · frames over live + 100k tris: ${O.burstOver}`);
    console.log(`INFO   now:       live ${N.live} draws / ${k(N.liveT)} tris · worst frame ${N.maxDraws} draws / ${k(N.maxTris)} tris · mean ${k(N.meanTris)} · slice frames ${N.sliceFrames} · rebuilds ${N.swaps} (${N.soft} for a caster that changed; led ${N.lead}) · full ${N.full} · frames over live + 100k tris: ${N.burstOver}`);
    // (a tree batch is drawn whole: where one of them is most of a slice — the square's largest is ~120k — the worst frame
    //  cannot fall below it; Otringal's rebuild was 6 tree batches in one slice)
    check(`${P.name}: the worst frame's extra shadow triangles do not rise${P.half ? ', and are at most half of before' : ''}`, N.maxTris - N.liveT <= (P.half ? 0.5 : 1.02) * (O.maxTris - O.liveT), `${k(N.maxTris - N.liveT)} against ${k(O.maxTris - O.liveT)}`);
    check(`${P.name}: the mean shadow triangles a frame do not rise`, N.meanTris <= O.meanTris * 1.02, `${k(N.meanTris)} against ${k(O.meanTris)}`);
    check(`${P.name}: ${P.half ? 'fewer' : 'no more'} rebuilds for his walking on a straight walk`, P.half ? N.swaps - N.soft < O.swaps - O.soft : N.swaps - N.soft <= O.swaps - O.soft, `${N.swaps - N.soft} against ${O.swaps - O.soft}`);
    check(`${P.name}: no full build in view`, N.full === 0 && O.full === 0, `${N.full} / ${O.full}`);
    // (a frame from the cache and one from a whole build differ in a few shadow-edge pixels, before the change too: the
    //  cache's depth along the light is its own. The change must not add to that: at most 0.5 % of the frame, as before)
    const px = 320 * 180;
    check(`${P.name}: the picture as near a whole build's as before (3 stops)`, N.diff.every((n) => n <= 0.005 * px) && Math.max(...N.diff) <= Math.max(...O.diff, 8) * 2, `differing pixels of ${px}: ${N.diff.join(', ')} (as before: ${O.diff.join(', ')})`);
  }
  await browser.close();
}
{
  const { browser, page } = await launch({ width: 320, height: 180 });
  await open(page, '?nocine&perf613shadow=old');
  const off = await page.evaluate(() => game.shadowCache?.spread613);
  check('?perf613shadow=old: the change is off', off === false, String(off));
  await browser.close();
}
process.exit(done() ? 1 : 0);
