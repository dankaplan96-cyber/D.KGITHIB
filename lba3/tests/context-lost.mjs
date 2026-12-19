// Guard for FEEDBACK-REGISTRY row 71 (P264, a report on v187: "fullscreen, out, fullscreen again: black screen, and the
// game dead"). The fix (main.js 'webglcontextlost'): a lost WebGL context saves the play where saving is allowed and comes
// back through Continue on a fresh page. Here: a new game, out in the yard and played a moment, then the context dropped
// on purpose (WEBGL_lose_context, as the browser does on a resize it cannot keep): the page reloads by itself and the
// game is in play again, from the save (the same chapter), not on a black or dead page.
//   SERVE=1 node tests/context-lost.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch();
await open(page, '?nocine');
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog', null, { timeout: 600000 });
const before = await page.evaluate(() => {
  const G = game;
  for (let i = 0; i < 40 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  if (G.room) G.exitRoom({ x: -42, z: 4, a: Math.PI }, true, true);
  for (let i = 0; i < 30; i++) G.step(1 / 30);
  return { state: G.state, chapter: G.flags.chapterKey };
});
const nav = page.waitForNavigation({ timeout: 300000 }).then(() => true).catch(() => false);
const lost = await page.evaluate(() => {
  const gl = game.renderer.renderer.getContext(), ext = gl.getExtension('WEBGL_lose_context');
  if (!ext) return false; ext.loseContext(); return true;
});
const reloaded = await nav;
let after = null;
if (reloaded) {
  await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && (game.state === 'play' || game.state === 'dialog'), null, { timeout: 600000 }).catch(() => {});
  after = await page.evaluate(() => ({ state: game.state, chapter: game.flags.chapterKey, gl: !game.renderer.renderer.getContext().isContextLost() }));
}
check('1. the context dropped in play: the page reloads by itself and the game is back in play from the save (same chapter, a live context)',
  lost && reloaded && !!after && ['play', 'dialog'].includes(after.state) && after.chapter === before.chapter && after.gl, { before, lost, reloaded, after });
await browser.close();
process.exit(done());
