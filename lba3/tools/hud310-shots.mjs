// HUD-310 (docs/lba-maturity/HUD-310.md): the goal panel over two dark rooms and a bright outdoor spot, and the Quick
// Setup after a switch to Hebrew, at 1366 x 768, for the before | after sheet (tools/hud310-sheet.py).
//   SERVE=1 TAG=before QUERY=hud310=old node tools/hud310-shots.mjs <out dir>
//   SERVE=1 TAG=after                   node tools/hud310-shots.mjs <out dir>
// One browser at a time; automated runtime only (SwiftShader): the pictures show the look, no number is a GPU's.
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'after', W = 1366, H = 768;
const info = { tag: TAG, query: process.env.QUERY || '', spots: {}, setup: {} };
const SPOTS = [
  ['pumproom', { room: 'pumproom' }],
  ['projoffice', { room: 'projoffice' }],
  ['archive', { room: 'archive' }],
  ['square', { at: [-42, 4, Math.PI] }],   // Citadel's square by the well, noon, clear: the bright outdoor spot
];
{
  const { browser, page, errs } = await launch({ width: W, height: H });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine');
  await page.click('[data-act="new"]', { timeout: 60000 });
  await ev(() => { game.testFreeze = true; for (let i = 0; i < 60; i++) game.step(1 / 30); P.settle(); });
  for (const [name, s] of SPOTS) {
    const r = await ev((s) => {
      const G = game, h = G.hero;
      if (G.weather?.enabled()) { G.weather.force('clear', 0, 'twinsun'); G.weather.setPhase(0.3, 'twinsun'); }
      if (s.room) { if (G.room?.id !== s.room) G.enterRoom(s.room, null, true, true); }
      else { if (G.room) G.exitRoom({ x: s.at[0], z: s.at[1], a: s.at[2] }, true, true); h.angle = s.at[2]; }
      if (G.camRig) { G.camRig.yaw = h.angle + Math.PI; G.camRig.snap?.(); }
      for (let i = 0; i < 45; i++) G.step(1 / 30);
      P.settle();
      // the goal panel up, as just after a new goal (the story's own goal at this point of a new game)
      G.updateObjective(); G.hud._goal = null; G.updateObjective(); G.hud.objT = 60;
      for (let i = 0; i < 6; i++) G.step(1 / 30);
      return { room: G.room?.id || null, goal: document.querySelector('#objective')?.textContent };
    }, s);
    await page.waitForTimeout(900);   // (the panel's CSS fade-in runs on the page's clock)
    const m = await ev(() => {
      game.renderer.render();
      const o = document.querySelector('#objective'), cs = getComputedStyle(o), b = o.getBoundingClientRect();
      return { show: o.classList.contains('show'), opacity: cs.opacity, bg: cs.backgroundColor, box: [b.left, b.top, b.width, b.height].map(Math.round), textShadow: getComputedStyle(o.firstElementChild || o).textShadow };
    });
    await page.screenshot({ path: path.join(OUT, `${TAG}-${name}.jpg`), type: 'jpeg', quality: 82, timeout: 600000 });
    // the same panel frozen FADE ms into its fade-in (as after a goal set during a talk, back in play): the panel's own
    // CSS transitions paused at that time, the words' effective strength measured (the box's opacity × the words')
    const FADE = +(process.env.FADE || 150);
    const f = await ev((ms) => {
      const G = game, o = document.querySelector('#objective'), kids = [o, ...o.children];
      const anims = () => kids.flatMap((e) => e.getAnimations());
      G.hud.objT = 0; G.step(1 / 30); kids.forEach((e) => getComputedStyle(e).opacity); anims().forEach((a) => a.finish());
      G.hud.objT = 60; G.step(1 / 30); kids.forEach((e) => getComputedStyle(e).opacity);
      anims().forEach((a) => { a.pause(); a.currentTime = ms; });
      G.renderer.render();
      const op = (e) => +getComputedStyle(e).opacity;
      return { fadeMs: ms, box: op(o), words: op(o.firstElementChild || o), wordsEff: +(op(o) * op(o.firstElementChild || o)).toFixed(3) };
    }, FADE);
    await page.screenshot({ path: path.join(OUT, `${TAG}-${name}-fade.jpg`), type: 'jpeg', quality: 82, timeout: 600000 });
    await ev(() => { const o = document.querySelector('#objective'); [o, ...o.children].flatMap((e) => e.getAnimations()).forEach((a) => a.finish()); });
    info.spots[name] = { ...r, ...m, fade: f };
  }
  info.errs = errs.slice(0, 10);
  await browser.close();
}
// the Quick Setup (a fresh profile's first New Game), switched to Hebrew with the mouse, the pointer then moved off
{
  const { browser, page, errs } = await launch({ width: W, height: H, setup248: true });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine');
  await page.click('[data-act="new"]', { timeout: 60000 });
  await ev(() => { game.testFreeze = true; game.step(0.6); });
  const selOf = () => ev(() => { const e = document.querySelector('#setup .sel'); return e ? (e.dataset.su || e.dataset.act) : null; });
  info.setup.opened = await selOf();
  await page.click('#setup .seg[data-setting="lang"] [data-v="he"]');
  await ev(() => game.step(0.2));
  info.setup.afterClick = await selOf();
  await page.mouse.move(683, 760);   // (off every row and button)
  await ev(() => game.step(0.2));
  info.setup.lang = await ev(() => game.settings.lang);
  info.setup.afterMove = await selOf();
  await page.waitForTimeout(500);
  await ev(() => game.renderer.render());
  await page.screenshot({ path: path.join(OUT, `${TAG}-setup-he.jpg`), type: 'jpeg', quality: 82, timeout: 600000 });
  // back to English with the mouse; then the keys: ↑ ×5 from Start to the switch, → Hebrew (the switch stays selected),
  // ← English; then a language set with no pointer at all (Start selected first)
  await page.click('#setup .seg[data-setting="lang"] [data-v="en"]'); await ev(() => game.step(0.2));
  info.setup.backToEn = [await ev(() => game.settings.lang), await selOf()];
  await page.mouse.move(683, 760);
  await ev(() => { const G = game; G.menuSel = G.setup248.items().findIndex((e) => e.dataset.act === 'su_start'); G.focusMenu(); });
  for (let i = 0; i < 5; i++) { await page.keyboard.press('ArrowUp'); await ev(() => game.step(0.05)); }
  info.setup.keysAt = await selOf();
  await page.keyboard.press('ArrowRight'); await ev(() => game.step(0.1));
  info.setup.keysHe = [await ev(() => game.settings.lang), await selOf()];
  await page.keyboard.press('ArrowLeft'); await ev(() => game.step(0.1));
  info.setup.keysEn = [await ev(() => game.settings.lang), await selOf()];
  info.setup.noPointer = await ev(() => { const G = game; G.menuSel = G.setup248.items().findIndex((e) => e.dataset.act === 'su_start'); G.focusMenu();
    G.settings.lang = 'he'; G.applySettings(); G.syncSettingsUI(); G.step(0.1); const a = document.querySelector('#setup .sel')?.dataset.act;
    G.settings.lang = 'en'; G.applySettings(); G.syncSettingsUI(); G.step(0.1); return [a, document.querySelector('#setup .sel')?.dataset.act]; });
  info.setup.errs = errs.slice(0, 10);
  await browser.close();
}
fs.writeFileSync(path.join(OUT, `info-${TAG}.json`), JSON.stringify(info, null, 1));
console.log(JSON.stringify(info, null, 1));
