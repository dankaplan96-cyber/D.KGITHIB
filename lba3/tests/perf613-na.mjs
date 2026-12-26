// PERF-RESEARCH-613: the normal-mapped pieces folded into the texture arrays (src/engine/texarray.js arrayTwinNA,
// drawbatch.js recipe; `?perf613na=old`). On Citadel at Balanced, the Follow camera, the game's clock stepped by hand,
// the same frozen frame drawn with the change and without it (the area's batches rebuilt in between, one page):
//   - fewer main-pass draws at the street's and the plateau's worst headings;
//   - the picture is the same (differing pixels counted; a frame drawn twice the same way gives the noise);
//   - no program is compiled on a frame in view after the batches are built;
//   - `?perf613na=old` boots with the change off.
// Automated runtime only (SwiftShader): counts and pixels, no times.
//   SERVE=1 node tests/perf613-na.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const boot = async (query) => {
  const { browser, context, page } = await launch({ width: 640, height: 360 });
  await context.addInitScript(() => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qv: 5, v: 2, fps: 'auto' })); } catch { /* */ } });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (m.type() === 'error' || /texarray:/.test(m.text())) errs.push(m.text()); });
  await open(page, '?nocine' + query);
  await page.evaluate(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); });
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  return { browser, page, errs };
};
{
  const { browser, page, errs } = await boot('');
  await page.evaluate(async () => { window.__TA = await import('/src/engine/texarray.js'); });
  for (const [name, x, z, yaw] of [['the street', -42, 2, 315], ['the plateau', -46, -57, 0]]) {
    const r = await page.evaluate(({ x, z, yaw }) => {
      const G = game, RD = G.renderer.renderer, gl = RD.getContext(), TA = window.__TA;
      G.exitRoom({ x, z, a: 0 }, true, true); G.bench.setCamera('follow'); G.bench.camera(); G.state = 'play'; G.hero.angle = (yaw * Math.PI) / 180; G.camRig.yaw = G.hero.angle;
      for (let i = 0; i < 60; i++) G.frame(1 / 60, i > 50);   // (the arrival settled: the camera in its place, the world on show)
      let main = 0, na = 0; const f = RD.renderBufferDirect; RD.renderBufferDirect = function (c, scene, geo, mat) { if (scene !== null && !c.isOrthographicCamera) { main++; if (mat.userData?.na) na++; } return f.apply(this, arguments); };
      const pix = () => { const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, a = new Uint8Array(w * h * 4); G.renderer.render(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, a); return a; };
      const diff = (a, b) => { let n = 0, big = 0; for (let k = 0; k < a.length; k += 4) { const d = Math.max(Math.abs(a[k] - b[k]), Math.abs(a[k + 1] - b[k + 1]), Math.abs(a[k + 2] - b[k + 2])); if (d) n++; if (d > 16) big++; } return { n, big }; };
      const shot = (on) => {
        TA.NA613.on = on; G.drawBatch.reset(); G.shadowCull?.prepare?.(G.world.root); G.drawBatch.prepare(G.world.root);
        for (let i = 0; i < 6; i++) G.renderer.render();   // (the same simulated frame: the batches built, the arrays sent, the programs made)
        const p0 = RD.info.programs.length; main = 0; na = 0; const a = pix(); const m = main, n = na, made = RD.info.programs.length - p0; const b = pix();
        return { a, b, m, n, made };
      };
      const O = shot(false), N = shot(true), O2 = shot(false);
      RD.renderBufferDirect = f;
      return { old: O.m, now: N.m, naDraws: N.n, naOld: O.n, made: N.made, d: diff(O.a, N.a), noise: diff(O.a, O.b), back: diff(O.a, O2.a), of: O.a.length / 4 };
    }, { x, z, yaw });
    console.log(`INFO ${name}: main draws ${r.old} → ${r.now} (${r.naDraws} of them the arrays' normal-mapped batches) · differing pixels ${r.d.n} of ${r.of} (${r.d.big} by more than 16 levels); the same frame twice ${r.noise.n}; as before again ${r.back.n} · automated runtime only (SwiftShader)`);
    check(`${name}: fewer main-pass draws`, r.now < r.old && r.naDraws > 0 && r.naOld === 0, `${r.old} → ${r.now}`);
    check(`${name}: the picture is the same`, r.d.n <= Math.max(r.noise.n, r.back.n) + r.of * 0.0005 && r.d.big === 0, `${r.d.n} differing pixels of ${r.of}, ${r.d.big} large (noise ${r.noise.n}, rebuilt as before ${r.back.n})`);
    check(`${name}: no program made on the frame in view`, r.made === 0, String(r.made));
  }
  check('no page error, the shader chunks as expected', errs.length === 0, errs.slice(0, 2).join(' | '));
  await browser.close();
}
{
  const { browser, page } = await boot('&perf613na=old');
  const off = await page.evaluate(async () => (await import('/src/engine/texarray.js')).NA613.on);
  check('?perf613na=old: the change is off', off === false, String(off));
  await browser.close();
}
process.exit(done() ? 1 : 0);
