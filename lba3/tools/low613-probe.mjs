// LOW-613: what the old Low, the new Low and Balanced (and Medium, for reference) draw at three fixed views — Citadel's
// populated street (the benchmark's 'street' route), Desert Island at its arrival point, a Zeelich street — and the
// pictures for captures/low613/. Built on tools/quality294-probe.mjs (the same census).
// Automated runtime only (SwiftShader): the COUNTS are exact (draw calls in the main view and the shadow pass, their
// triangles, programs, the shadow map, the render target, the lights); the frame times are SwiftShader's on a shared CPU
// (each frame drawn and finished — a 1-pixel read — after warm-up), so they rank the configurations relative to each
// other in one run only: never a GPU's time, not measured on hardware.
//   SERVE=1 [CONFIGS=old,low,balanced,medium] [PLACES=street,desert,zeelich] [W=1280 H=720] [SHOTS=captures/low613]
//     node tools/low613-probe.mjs
// One fresh browser per configuration, the preset stored as picked by hand (qv 5: no settings migration), Resolution Full
// (no automatic resolution), the sky pinned (?sky=golden: the same light in every picture).
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env;
const CONFIGS = (E.CONFIGS || 'old,low,balanced').split(','), PLACES = (E.PLACES || 'street,desert,zeelich').split(',');
const W = +(E.W || 1280), H = +(E.H || 720), FRAMES = +(E.FRAMES || 40), SKY = E.SKY || 'golden';
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
// config → the stored preset and the URL switch
const CFG = { old: { q: 'low', query: 'low613=old' }, low: { q: 'low', query: '' }, balanced: { q: 'balanced', query: '' }, medium: { q: 'medium', query: '' }, high: { q: 'high', query: '' } };
const NAME = { old: 'old Low', low: 'new Low', balanced: 'Balanced', medium: 'Medium', high: 'High' };

const setups = {
  street: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = { drive: () => {} };`,
  desert: `G.enterRoom('desert', null, true, true); G.bench.setCamera('follow'); G.bench.camera(); window.__route = { drive: () => {} };`,
  zeelich: `
    G.enterRoom('zeelich', null, true, true);
    const h = G.hero, Ls = G.npcs.filter((n) => n.present !== false && n.pos && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 600);
    let best = null, bn = -1; for (const a of Ls) { let c = 0; for (const b of Ls) if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 15) c++; if (c > bn) { bn = c; best = a; } }
    if (best) { h.pos.set(best.pos.x + 2.5, 0, best.pos.z); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, best.pos.y + 2); }
    G.bench.setCamera('follow'); G.bench.camera(); window.__route = { drive: () => {} };`,
};

const ALL = {};
for (const cfg of CONFIGS) {
  const C = CFG[cfg]; if (!C) throw new Error('config ' + cfg);
  const { browser, page } = await launch({ width: W, height: H });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.addInitScript((qq) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: qq, qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 5, v: 2, res: 'full', fps: 'auto' })); } catch {} }, C.q);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, `?nocine&sky=${SKY}` + (C.query ? '&' + C.query : ''));
  const boot = await ev(() => ({ q: game.settings.quality, auto: !!game.settings.qualityAuto, rq: game.renderer.quality }));
  console.log(`CONFIG ${cfg} (${NAME[cfg]}) · stored ${C.q}, runs ${boot.q} (renderer key ${boot.rq}, Auto ${boot.auto}) · load ${load()}`);
  await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await ev(() => game.bench.prepareAreas());
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  await ev(() => {
    const G = game, rd = G.renderer.renderer;
    const X = (window.__X = { census: null });
    const f = rd.renderBufferDirect;
    // (each draw counted here, its triangles from three's own count around it: renderer.info is not reset per frame in
    //  the tests' fixed stepping)
    rd.renderBufferDirect = function (camera, scene) {
      const k = scene === null ? 'shadow' : 'main', t0 = rd.info.render.triangles;
      const r = f.apply(this, arguments);
      if (X.census) { X.census[k] = (X.census[k] || 0) + 1; X.census[k + 'Tris'] = (X.census[k + 'Tris'] || 0) + rd.info.render.triangles - t0; }
      return r;
    };
  });
  ALL[cfg] = {};
  for (const place of PLACES) {
    const info = await ev(({ code, FRAMES }) => {
      const G = game;
      G.state = 'play';
      (0, eval)(`(() => { const G = game; ${code} })()`);
      if (G.state !== 'play' && !G.cine) G.state = 'play';
      for (let i = 0; i < 180; i++) G.frame(1 / 60, i % 6 === 0);
      for (let i = 0; i < 200 && G.warmArms(1000); i++);
      const R = G.renderer, rd = R.renderer, gl = rd.getContext(), X = window.__X, px = new Uint8Array(4);
      // the census of one frame drawn
      X.census = {}; G.frame(1 / 60, true); const c = X.census; X.census = null;
      // frame time: each frame drawn and finished (a 1-pixel read waits for the GPU — here SwiftShader on the CPU)
      for (let i = 0; i < 10; i++) { G.frame(1 / 60, true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
      const ms = [];
      for (let i = 0; i < FRAMES; i++) { const t0 = performance.now(); G.frame(1 / 60, true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t0); }
      ms.sort((a, b) => a - b);
      const T = R.composer.renderTarget1, map = G.env.sun.shadow.mapSize.x;
      return { room: G.room?.id || 'citadel', main: c.main || 0, shadow: c.shadow || 0, mainTris: c.mainTris || 0, shadowTris: c.shadowTris || 0, programs: rd.info.programs.length,
        shadows: rd.shadowMap.enabled, map: rd.shadowMap.enabled ? map : 0, filter: rd.shadowMap.enabled ? ['basic', 'pcf', 'pcfsoft', 'vsm'][rd.shadowMap.type] : '-', rt: `${T.width}x${T.height}`, msaa: T.samples, pr: +rd.getPixelRatio().toFixed(3), bloom: !!R.bloom?.enabled,
        pool: G.lightPool.lights.length, lampTerm: window.__lamp252?.n?.() ?? null, treeNear: G.world?.detail?.treeNear, smallFar: G.world?.detail?.smallFar, small: G.world?.detail?.small, casters: G.shadowCull?.quality,
        sea: window.__w260 ? !!window.__w260.active : null, dome: !!window.__ls?.sky261?.active,
        msMedian: +ms[ms.length >> 1].toFixed(1), msP90: +ms[Math.floor(ms.length * 0.9)].toFixed(1), msMin: +ms[0].toFixed(1) };
    }, { code: setups[place], FRAMES });
    ALL[cfg][place] = info;
    console.log(`PLACE ${cfg} ${place} · load ${load()}`, JSON.stringify(info));
    if (E.SHOTS) {
      fs.mkdirSync(E.SHOTS, { recursive: true });
      // (the canvas read in the same task as the frame drawn: a page screenshot waits on the compositor, which the tests'
      //  frozen loop starves)
      const u = await ev(() => { game.frame(1 / 60, true); return game.renderer.renderer.domElement.toDataURL('image/jpeg', 0.9); });
      fs.writeFileSync(`${E.SHOTS}/${place}-${cfg}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    }
  }
  await browser.close();
}
const out = E.OUT || '/tmp/low613-probe.json';
fs.writeFileSync(out, JSON.stringify(ALL, null, 1));
console.log('wrote', out);
