// PERF-RESEARCH-613: two look-neutral smoothness changes, at Balanced, the game's clock stepped by hand:
// the shadow pass's depth material, one per kind of caster (src/engine/depthtwins.js; `?perf613depth=old`), and the
// chamfers' `enabled` read without garbage (src/engine/physics.js; `?perf613gc=old`). Checked:
//   - at four places the same frozen frame drawn with the depth change and without it is the same picture, the same
//     shadow draws, no program compiled (a frame drawn twice gives the noise);
//   - three works program parameters out less often in play on Citadel's street and on Zeelich's (V8's call counts), and
//     nowhere more often;
//   - every chamfer switches off and on with its solids as before (moved, turned, lowered, switched off);
//   - both `=old` switches boot with their change off.
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-smooth.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const boot = async (query) => {
  const { browser, context, page } = await launch({ width: 640, height: 360 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await open(page, '?nocine' + query);
  await page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  return { browser, context, page, errs };
};
// every chamfer of the loaded world, its solids changed one at a time and put back
const chamfers = (page) => page.evaluate(() => {
  const set = new Set(); for (const L of game.physics.grid.values()) for (const c of L) if (c.par && Object.getOwnPropertyDescriptor(c, 'enabled')?.get) set.add(c);
  let tried = 0, wrong = 0, on = 0;
  for (const f of set) {
    const was = f.enabled; if (was) on++; else continue;
    const off = (o, k, v) => { if (Object.getOwnPropertyDescriptor(o, k)?.get) return; const had = Object.prototype.hasOwnProperty.call(o, k), keep = o[k]; o[k] = v; tried++; if (f.enabled !== false) wrong++; if (had) o[k] = keep; else delete o[k]; if (f.enabled !== true) wrong++; };
    for (const c of f.par) { off(c, 'x', c.x + 0.01); off(c, 'z', c.z + 0.01); off(c, 'top', c.top + 0.01); off(c, 'rot', (c.rot || 0) + 0.01); off(c, 'enabled', false); if (c.r !== undefined) off(c, 'r', c.r + 0.01); if (c.hw !== undefined) off(c, 'hw', c.hw + 0.01); }
    off(f, 'off', true);
  }
  return { n: set.size, on, tried, wrong };
});
let CH;
{
  const { browser, context, page, errs } = await boot('');
  await page.evaluate(async () => { window.__D = (await import('/src/engine/depthtwins.js')).DEPTH613; });
  const cdp = await context.newCDPSession(page);
  await cdp.send('Profiler.enable');
  // getParameters calls in three over n frames of play at the route set up
  const calls = async (on) => {
    await page.evaluate((on) => { window.__D.on = on; for (let i = 0; i < 30; i++) window.STEP(); }, on);
    await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: false });
    await cdp.send('Profiler.takePreciseCoverage');
    await page.evaluate(() => { for (let i = 0; i < 60; i++) window.STEP(); });
    const { result } = await cdp.send('Profiler.takePreciseCoverage');
    await cdp.send('Profiler.stopPreciseCoverage');
    let n = 0; for (const s of result) if (/three\.module/.test(s.url)) for (const f of s.functions) if (f.functionName === 'getParameters') n += f.ranges[0].count;
    return n / 60;
  };
  for (const place of ['street', 'plateau', 'zstreet', 'combat']) {
    const r = await page.evaluate((place) => {
      const G = game, RD = G.renderer.renderer, gl = RD.getContext(), D = window.__D;
      G.bench.setCamera('follow');
      let t = 0, route = null;
      window.STEP = () => { G.testFreeze = false; try { route?.drive(t, 1 / 60); G.advance(1 / 60); } finally { G.testFreeze = true; } t += 1 / 60; };
      if (place === 'plateau') { G.exitRoom({ x: -46, z: -57, a: 0 }, true, true); G.bench.camera(); G.state = 'play'; G.hero.angle = 0; G.camRig.yaw = 0; } else { route = G.bench.routes().find((x) => x.id === place); route.setup(); G.state = 'play'; }
      for (let i = 0; i < 90; i++) window.STEP();
      let sh = 0; const f = RD.renderBufferDirect; RD.renderBufferDirect = function (c, scene) { if (scene === null) sh++; return f.apply(this, arguments); };
      const pix = () => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); RD.shadowMap.needsUpdate = true; G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const diff = (a, b) => { let n = 0, big = 0; for (let k = 0; k < a.length; k += 4) { const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])); if (d) n++; if (d > 16) big++; } return { n, big }; };
      const shot = (on) => { D.on = on; for (let i = 0; i < 8; i++) { RD.shadowMap.needsUpdate = true; G.renderer.render(); } const p0 = RD.info.programs.length; sh = 0; const a = pix(); const casters = sh, made = RD.info.programs.length - p0; return { a, b: pix(), casters, made }; };
      const O = shot(false), N = shot(true), O2 = shot(false);
      RD.renderBufferDirect = f; D.on = true;
      return { casters: [O.casters, N.casters], made: N.made, d: diff(O.a, N.a), noise: diff(O.a, O.b), back: diff(O.a, O2.a), of: O.a.length / 4 };
    }, place);
    const before = await calls(false), after = await calls(true);
    console.log(`INFO ${place}: shadow draws ${r.casters.join(' / ')} · differing pixels ${r.d.n} of ${r.of} (${r.d.big} large); the same frame twice ${r.noise.n}; as before again ${r.back.n} · getParameters a frame ${before.toFixed(1)} → ${after.toFixed(1)}`);
    check(`${place}: the picture is the same`, r.d.n <= Math.max(r.noise.n, r.back.n) && r.casters[0] > 0, `${r.d.n} differing pixels, ${r.d.big} large (noise ${r.noise.n}, as before again ${r.back.n}), ${r.casters.join('/')} shadow draws`);
    const target = place === 'street' || place === 'zstreet';
    check(`${place}: program parameters worked out ${target ? 'less often' : 'no more often'}`, target ? before - after >= 3 : after <= before + 0.2, `${before.toFixed(1)} → ${after.toFixed(1)} a frame`);
    check(`${place}: no program made on the frame compared`, r.made === 0, String(r.made));
  }
  CH = await chamfers(page);
  console.log(`INFO chamfers: ${CH.n} (${CH.on} on), ${CH.tried} changes tried`);
  check('every chamfer follows its solids', CH.on > 0 && CH.tried > 0 && CH.wrong === 0, `${CH.wrong} wrong of ${CH.tried} changes on ${CH.on} chamfers`);
  check('no page error', errs.length === 0, errs.slice(0, 2).join(' | '));
  await browser.close();
}
{
  const { browser, page } = await boot('&perf613depth=old&perf613gc=old');
  const off = await page.evaluate(async () => (await import('/src/engine/depthtwins.js')).DEPTH613.on);
  check('?perf613depth=old: the change is off', off === false, String(off));
  const old = await chamfers(page);
  check('?perf613gc=old: the chamfers as before, and the new ones alike', old.wrong === 0 && old.n === CH.n && old.on === CH.on && old.tried === CH.tried, `${old.n}/${CH.n} chamfers, ${old.on}/${CH.on} on, ${old.tried}/${CH.tried} changes, ${old.wrong} wrong`);
  await browser.close();
}
process.exit(done() ? 1 : 0);
