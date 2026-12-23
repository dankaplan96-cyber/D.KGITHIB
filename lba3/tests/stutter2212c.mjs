// STUTTER-2212 (docs/lba-maturity/STUTTER-2212.md): what fades while it stands between the camera and Twinsen (a canvas, a
// porch roof, a mast) has its see-through program ready before it is in view (src/engine/warmup.js warmFade).
//   1  desert: every fading material shown, switched to its other state for one drawn frame, asks for no new program
//   2  the same on Zeelich
//   3  ?stutter2212=old-fade: the desert's needs one (as before: the check above can see it)
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const idle = (page) => page.waitForFunction(() => ['play', 'dialog'].includes(game.state) && !game.trans && !game.preparing, null, { timeout: 180000 });
const probe = (page) => page.evaluate(async () => {
  const { fadeMaterials } = await import('./src/engine/warmup.js'), R = game.renderer, info = R.renderer.info, F = fadeMaterials(), T = new Map();
  game.scene.traverse((o) => { for (const m of [].concat(o.material || [])) if (F.includes(m) && !T.has(m)) { let on = true; for (let q = o; q; q = q.parent) if (!q.visible) on = false; if (on) T.set(m, o); } });
  const made = [];
  for (const [m, o] of T) await new Promise((res) => {
    const draw = R.render;   // (its own update sets the state each frame: switched after it, for the draw only)
    R.render = function (...a) { R.render = draw; const s = m.transparent, op = m.opacity, fc = o.frustumCulled, p0 = info.programs.length; m.transparent = !s; m.opacity = 0.5; m.needsUpdate = true; o.frustumCulled = false; const r = draw.apply(this, a); m.transparent = s; m.opacity = op; m.needsUpdate = true; o.frustumCulled = fc; made.push(info.programs.length - p0); setTimeout(res, 50); return r; };
  });
  return { area: game.room?.id, shown: T.size, made };
});
async function session(q, areas) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await open(page, '?nocine' + q, { freeze: false }); await page.click('[data-act="continue"]', { timeout: 60000 }); await page.waitForTimeout(1000); await idle(page);   // (not menu(): it stops the game's own frames, and a stopped game prepares nothing) await page.waitForTimeout(1500);
  const r = [await probe(page)];
  for (const id of areas) { await page.evaluate((id) => { game.enterRoom(id, null, false, true); }, id); await page.waitForTimeout(900); await idle(page); await page.waitForTimeout(1500); r.push(await probe(page)); }
  await browser.close(); return r;
}
const none = (r) => r.made.every((n) => n === 0), [d, z] = await session('', ['zeelich']), [o] = await session('&stutter2212=old-fade', []);
check('1 desert: what fades has its other program ready', d.area === 'desert' && d.shown >= 4 && none(d), d);
check('2 Zeelich: the same', z.area === 'zeelich' && z.shown >= 4 && none(z), z);
check('3 ?stutter2212=old-fade: the desert asks for one in view, as before', o.area === 'desert' && o.shown === d.shown && !none(o), o);
process.exit(done() ? 1 : 0);
