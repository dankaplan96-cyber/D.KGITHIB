// EDGES-613: on a GPU whose name says 'low' (the user's Intel UHD 620) the game draws without MSAA and smooths the
// edges in the output pass (as Low does); any other GPU keeps MSAA. The GPU's name is made to read as the user's laptop
// reports it (WEBGL_debug_renderer_info). ?edges613=old: MSAA there too. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const UHD = 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00005917) Direct3D11 vs_5_0 ps_5_0, D3D11)';

const run = async (q, fake) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  if (fake) await page.addInitScript((name) => {
    for (const C of [WebGL2RenderingContext, WebGLRenderingContext]) {
      const g = C.prototype.getParameter;
      C.prototype.getParameter = function (p) { return p === 0x9246 ? name : g.call(this, p); };
    }
  }, fake);
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  const r = await page.evaluate(() => {
    const G = game, R = G.renderer; P.settle();
    G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings(); G.step(0.3); R.render();
    return { gpu: G.perf.gpu, flag: R.igpuEdges, ms: R.composer.renderTarget1.samples, edge: R.output.uniforms.edgeAA.value, q: G.settings.quality };
  });
  await browser.close();
  return { ...r, errors };
};

const n = await run('', UHD);
check('the UHD 620 (its name as the laptop reports it): no MSAA at Balanced, the edges smoothed in the output pass', /UHD Graphics 620/.test(n.gpu) && n.flag === true && n.ms === 0 && n.edge > 0, n);
const h = await run('', null);
check('another GPU (here the software renderer, read as High): MSAA 2× at Balanced, as before', h.flag === false && h.ms === 2 && h.edge === 0, h);
const o = await run('&edges613=old', UHD);
check('?edges613=old on the UHD 620: MSAA 2× at Balanced, as before', o.flag === false && o.ms === 2, o);
check('no page error', ![...n.errors, ...h.errors, ...o.errors].length, [...n.errors, ...h.errors, ...o.errors].slice(0, 2).join(' | '));
process.exit(done() ? 1 : 0);
