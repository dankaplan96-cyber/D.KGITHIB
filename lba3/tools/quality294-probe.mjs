// QUALITY-294: what each graphics preset draws, per place — Citadel's square at dusk, a Zeelich street at dusk, a room.
// Automated runtime only (SwiftShader): COUNTS (draw calls in the main view and the shadow pass, triangles, programs,
// textures, the shadow map, the render target, the lights), never a GPU time. One fresh browser per preset, the preset
// stored as picked by hand (qv 4, so no settings migration turns Auto on), Resolution Full (no automatic resolution).
//   SERVE=1 [QS=low,medium,balanced,high] [PLACES=square,zeelich,room] [W=1280 H=720] node tools/quality294-probe.mjs
//   SERVE=1 MODE=dpr node tools/quality294-probe.mjs      the pixel ratio, MSAA and render target per preset at dPR 1.5 and 2,
//                                                         discrete and integrated (title screen only, no places)
//   QUERY=quality294=old  the escape: a stored Balanced runs as High
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env, QS = (E.QS || 'low,medium,balanced,high').split(','), PLACES = (E.PLACES || 'square,zeelich,room').split(',');
const W = +(E.W || 1280), H = +(E.H || 720), MODE = E.MODE || 'places', WALK = +(E.WALK || 120);
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');

if (MODE === 'dpr') {
  for (const scale of [1.5, 2]) for (const q of QS) {
    const { browser, page } = await launch({ width: 960, height: 540, scale });
    await page.addInitScript((qq) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: qq, qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 4, v: 2, res: 'full', fps: 'auto' })); } catch {} }, q);
    await open(page, E.QUERY ? '?' + E.QUERY : '');
    const r = await page.evaluate(() => {
      const G = game, R = G.renderer, out = {};
      for (const ig of [false, true]) { R.setIntegrated(ig); R.applyResize(); const T = R.composer.renderTarget1; out[ig ? 'integrated' : 'discrete'] = { pr: +R.basePixelRatio().toFixed(3), msaa: T.samples, rt: `${T.width}x${T.height}`, px: T.width * T.height }; }
      return { q: G.settings.quality, dpr: devicePixelRatio, ...out };
    });
    console.log(`DPR ${scale} ${q}`, JSON.stringify(r));
    await browser.close();
  }
  process.exit(0);
}

const setups = {
  square: { sky: 'dusk', setup: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;` },
  zeelich: { sky: 'dusk', setup: `
    G.enterRoom('zeelich', null, true, true);
    const h = G.hero, Ls = G.npcs.filter((n) => n.present !== false && n.pos && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 600);
    let best = null, bn = -1; for (const a of Ls) { let c = 0; for (const b of Ls) if (Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z) < 15) c++; if (c > bn) { bn = c; best = a; } }
    if (best) { h.pos.set(best.pos.x + 2.5, 0, best.pos.z); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, best.pos.y + 2); }
    G.bench.setCamera('follow'); G.bench.camera();
    let w = null; window.__route = { drive: (t) => { const p0 = (w ??= { x: h.pos.x, z: h.pos.z, y: h.pos.y }); const k = (t * 0.4) % 4, i = Math.floor(k), f = k - i, C = [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]], a = C[i], b = C[(i + 1) % 4];
      h.pos.set(p0.x + a[0] + (b[0] - a[0]) * f, 0, p0.z + a[1] + (b[1] - a[1]) * f); h.pos.y = G.physics.groundAt(h.pos.x, h.pos.z, p0.y + 2); h.angle = Math.atan2(b[0] - a[0], b[1] - a[1]); h.vel.set(0, 0); G.doorCool = Math.max(G.doorCool || 0, 0.5); } };` },
  room: { sky: 'dusk', setup: `const r = G.bench.routes().find((x) => x.id === 'interior'); G.bench.setCamera('follow'); r.setup(); G.bench.camera(); window.__route = r;` },
};

const ALL = {};
for (const q of QS) {
  while (+load().split(' ')[0] > +(E.LOADMAX || 11)) { console.log('load', load(), '— waiting'); await new Promise((r) => setTimeout(r, 20000)); }
  const { browser, page } = await launch({ width: W, height: H });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.addInitScript((qq) => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: qq, qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 4, v: 2, res: 'full', fps: 'auto' })); } catch {} }, q);
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + (E.QUERY ? '&' + E.QUERY : ''));
  const boot = await ev(() => ({ q: game.settings.quality, auto: !!game.settings.qualityAuto, chips: [...document.querySelectorAll('#settings .seg[data-setting="quality"] button')].map((b) => b.dataset.v).join(), programs: game.renderer.renderer.info.programs.length }));
  console.log(`PRESET ${q} · stored ${q}, runs ${boot.q} (Auto ${boot.auto}) · chips ${boot.chips} · programs at the title ${boot.programs} · load ${load()}`);
  await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await ev(() => game.bench.prepareAreas());
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  await ev(() => {
    const G = game, rd = G.renderer.renderer;
    const X = (window.__X = { census: null, frame: null });
    const f = rd.renderBufferDirect;
    // (each draw counted here, its triangles from three's own count around it: renderer.info is not reset per frame
    //  in the tests' fixed stepping — perf.js sets autoReset off — so its totals are not one frame's)
    rd.renderBufferDirect = function (camera, scene) {
      const k = scene === null ? 'shadow' : 'main', t0 = rd.info.render.triangles;
      const r = f.apply(this, arguments);
      const dt = rd.info.render.triangles - t0;
      if (X.census) { X.census[k] = (X.census[k] || 0) + 1; X.census[k + 'Tris'] = (X.census[k + 'Tris'] || 0) + dt; }
      if (X.frame) X.frame[k] = (X.frame[k] || 0) + 1;
      return r;
    };
  });
  ALL[q] = {};
  for (const place of PLACES) {
    const S = setups[place];
    const info = await ev(({ code, sky, WALK }) => {
      const G = game;
      window.__ls?.sky?.pin?.(sky);
      G.state = 'play';
      (0, eval)(`(() => { const G = game; ${code} })()`);
      if (G.state !== 'play' && !G.cine) G.state = 'play';
      window.__t = 0;
      for (let i = 0; i < 180; i++) { window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60); G.frame(1 / 60, i % 6 === 0); }
      for (let i = 0; i < 200 && G.warmArms(1000); i++);
      const R = G.renderer, rd = R.renderer, X = window.__X;
      X.census = {};
      rd.info.reset(); G.frame(1 / 60, true);
      const i = rd.info, c = X.census; X.census = null;
      // WALK walking frames (120): the shadow pass's calls per frame (the static cache refilled: a frame with many)
      const sh = [];
      for (let k = 0; k < WALK; k++) { X.frame = {}; window.__t += 1 / 60; window.__route.drive?.(window.__t, 1 / 60); G.frame(1 / 60, true); sh.push(X.frame.shadow || 0); }
      X.frame = null;
      const s = sh.slice().sort((a, b) => a - b), T = R.composer.renderTarget1, map = G.env.sun.shadow.mapSize.x, cam = G.env.sun.shadow.camera;
      const lights = {}; G.scene.traverseVisible((o) => { if (o.isLight && o.intensity > 0) lights[o.type] = (lights[o.type] || 0) + 1; });
      return { room: G.room?.id || 'citadel', main: c.main || 0, shadow: c.shadow || 0, mainTris: c.mainTris || 0, shadowTris: c.shadowTris || 0, programs: i.programs.length, textures: i.memory.textures, geometries: i.memory.geometries,
        map, box: cam.right, mapOn: rd.shadowMap.enabled, filter: ['basic', 'pcf', 'pcfsoft', 'vsm'][rd.shadowMap.type], rt: `${T.width}x${T.height}`, msaa: T.samples, pr: +rd.getPixelRatio().toFixed(3), bloom: !!R.bloom?.enabled,
        pool: G.lightPool.lights.length, lampTerm: window.__lamp252?.n?.() ?? null, lights, treeNear: G.world?.detail?.treeNear, smallFar: G.world?.detail?.smallFar, casters: G.shadowCull?.quality, cell: G.shadowCull?.cell,
        fish: window.__w260 ? [...window.__w260.fish, ...window.__w260.fishR].reduce((n, f) => n + f.mesh.geometry.instanceCount, 0) : null, seabed: window.__w260?.U?.uW1?.value?.x ?? null,
        motes: G.env.moteCap, grain: window.__c168?.grain?.value ?? null,
        walk: { frames: sh.length, shadowCallsMedian: s[s.length >> 1], shadowCallsMax: s[s.length - 1], framesWithShadowCalls: sh.filter((x) => x > 0).length, framesOver40: sh.filter((x) => x > 40).length } };
    }, { code: S.setup, sky: S.sky, WALK });
    ALL[q][place] = info;
    console.log(`PLACE ${q} ${place} · load ${load()}`, JSON.stringify(info));
    // SHOTS=dir: the place's picture at this preset (High also without its bloom: the one knob Balanced leaves at Medium's)
    if (E.SHOTS) {
      fs.mkdirSync(E.SHOTS, { recursive: true });
      // (the canvas read in the same task as the frame drawn: a page screenshot waits on the compositor, which the
      //  tests' frozen loop starves)
      const shot = (nobloom) => ev((nb) => { const R = game.renderer; if (nb) { R.bloomOn = false; R.applyDerived(); } game.frame(1 / 60, true); const u = R.renderer.domElement.toDataURL('image/jpeg', 0.85); if (nb) { R.bloomOn = true; R.applyDerived(); } return u; }, nobloom);
      const put = (name, u) => fs.writeFileSync(`${E.SHOTS}/q294-${place}-${name}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
      put(q, await shot(false));
      if (q === 'high') put('high-nobloom', await shot(true));
    }
  }
  // switches through this preset, both ways: the programs each adds, the time the change takes in this browser (CPU here:
  // SwiftShader compiles on the CPU — relative only)
  const sw = await ev(async (q) => {
    const G = game, rd = G.renderer.renderer, out = [];
    const seq = q === 'balanced' ? ['medium', 'balanced', 'high', 'balanced', 'medium', 'balanced'] : [];
    for (const to of seq) {
      const p0 = rd.info.programs.length, t0 = performance.now();
      G.settings.quality = to; G.applySettings(); await G.renderer.precompile().catch(() => {}); G.frame(1 / 60, true);
      out.push({ to, addedPrograms: rd.info.programs.length - p0, ms: Math.round(performance.now() - t0), map: G.env.sun.shadow.mapSize.x, pool: G.lightPool.lights.length });
    }
    return out;
  }, q);
  if (sw.length) console.log(`SWITCHES ${q}`, JSON.stringify(sw));
  await browser.close();
}
fs.writeFileSync(E.OUT || '/tmp/quality294-probe.json', JSON.stringify(ALL, null, 1));
console.log('wrote', E.OUT || '/tmp/quality294-probe.json');
