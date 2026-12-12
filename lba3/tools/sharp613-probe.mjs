// SHARP-613: Balanced before and after, on the user's kind of screen — an integrated GPU (forced: R.setIntegrated) on a
// devicePixelRatio 1.475 window (his UHD 620 laptop's, recorded earlier), so Balanced draws at pixel ratio 1.0 and the
// browser stretches it. Three views (Citadel's street, Desert Island's arrival, Zeelich's street), and per view:
//   old (`?sharp613=old`): Balanced at full scene resolution (no sharpening), and at its old automatic-resolution floor,
//        85 % (what it dropped to under load; the output pass's own sharpening of that drop on)
//   new: Balanced at full resolution, sharpened (its floor is now 1.0: it does not drop)
//   cost: the new run's frame time with the sharpening on and off, alternated in blocks on the same view (SwiftShader on a
//        shared CPU: relative only, not measured on hardware)
// The pictures are the canvas as drawn (its backing store, 1280×720 at pixel ratio 1.0): the browser's stretch to the
// screen is not in them; the sheet's zoomed crops are enlarged 2× (bilinear, as a stretch) to show the detail.
//   SERVE=1 [PLACES=street,desert,zeelich] [SHOTS=captures/low613] node tools/sharp613-probe.mjs
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const E = process.env;
const PLACES = (E.PLACES || 'street,desert,zeelich').split(','), SHOTS = E.SHOTS || 'captures/low613', BLOCK = +(E.BLOCK || 12), ROUNDS = +(E.ROUNDS || 4);
const load = () => fs.readFileSync('/proc/loadavg', 'utf8').split(' ').slice(0, 3).join(' ');
const setups = {
  street: `const r = G.bench.routes().find((x) => x.id === 'street'); G.bench.setCamera('follow'); r.setup(); G.bench.camera();`,
  desert: `G.enterRoom('desert', null, true, true); G.bench.setCamera('follow'); G.bench.camera();`,
  // (Zeelich at its arrival point, as Desert: the same framing in both runs — the busiest-spot search follows people who move)
  zeelich: `G.enterRoom('zeelich', null, true, true); G.bench.setCamera('follow'); G.bench.camera();`,
};
fs.mkdirSync(SHOTS, { recursive: true });
const OUTF = E.OUT || `${SHOTS}/sharp613-probe.json`;
const ALL = fs.existsSync(OUTF) ? JSON.parse(fs.readFileSync(OUTF, 'utf8')) : {};   // (a run of some PLACES updates their rows)
for (const mode of ['old', 'new']) {
  const { browser, page } = await launch({ width: 1280, height: 720, scale: 1.475 });
  page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
  await page.addInitScript(() => { try { localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'balanced', qPicked: true, qualityAuto: false, qualityChosenByHand: true, qv: 5, v: 2, res: 'auto', fps: 'auto' })); } catch {} });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine&sky=golden' + (mode === 'old' ? '&sharp613=old' : ''));
  await ev(() => { document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3); game.setState('play'); game.renderer.setIntegrated(true); });
  await ev(() => game.bench.prepareAreas());
  await page.waitForFunction(() => !game.gfxHold && !game.preparing, null, { timeout: 600000 }).catch(() => {});
  ALL[mode] ??= {};
  for (const place of PLACES) {
    const info = await ev(({ code, mode, BLOCK, ROUNDS }) => {
      const G = game, R = G.renderer, gl = R.renderer.getContext(), px = new Uint8Array(4);
      G.state = 'play';
      (0, eval)(`(() => { const G = game; ${code} })()`);
      if (G.state !== 'play' && !G.cine) G.state = 'play';
      for (let i = 0; i < 180; i++) G.frame(1 / 60, i % 6 === 0);
      for (let i = 0; i < 200 && G.warmArms(1000); i++);
      R.setDyn(1);
      const shot = () => { G.frame(1 / 60, true); return R.renderer.domElement.toDataURL('image/jpeg', 0.95); };
      const st = () => ({ pr: +R.renderer.getPixelRatio().toFixed(3), dpr: devicePixelRatio, scale: R.effScale(), floor: +R.minDyn().toFixed(3), sharpen: +R.output.uniforms.sharpen.value.toFixed(3), rt: `${R.composer.renderTarget1.width}x${R.composer.renderTarget1.height}`, msaa: R.composer.renderTarget1.samples });
      const out = { full: st(), shots: { full: shot() } };
      if (mode === 'old') { R.setDyn(R.minDyn()); out.floorState = st(); out.shots.floor = shot(); R.setDyn(1); }
      else {
        // the sharpening's cost: the same view, the same frames, on and off in alternate blocks, each frame finished
        const t = { on: [], off: [] };
        for (let k = 0; k < 6; k++) { G.frame(1 / 60, true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); }
        for (let r = 0; r < ROUNDS; r++) for (const on of [true, false]) {
          R.sharpenOn = on; R.applyScale();
          for (let i = 0; i < BLOCK; i++) { const t0 = performance.now(); G.frame(1 / 60, true); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t[on ? 'on' : 'off'].push(performance.now() - t0); }
        }
        R.sharpenOn = true; R.applyScale();
        const med = (a) => { const s = a.slice().sort((x, y) => x - y); return +s[s.length >> 1].toFixed(1); };
        out.cost = { onMedian: med(t.on), offMedian: med(t.off), frames: t.on.length };
      }
      return out;
    }, { code: setups[place], mode, BLOCK, ROUNDS });
    for (const [k, u] of Object.entries(info.shots)) fs.writeFileSync(`${SHOTS}/sharp-${place}-${mode}-${k}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
    delete info.shots;
    ALL[mode][place] = info;
    console.log(`PLACE ${mode} ${place} · load ${load()}`, JSON.stringify(info));
  }
  await browser.close();
}
fs.writeFileSync(OUTF, JSON.stringify(ALL, null, 1));
console.log('wrote', OUTF);
