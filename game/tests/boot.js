// Shared launcher for the smoke tests: opens the game in headless Chromium, clears saves,
// passes the boot gate and the studio splash, starts a new game and skips the opening film.
const path = require('path');
let chromium;
try { chromium = require('playwright').chromium; } catch (e) { chromium = require('/opt/node22/lib/node_modules/playwright').chromium; }
// GAME=boffiman-3d.html runs the same checks on the 3D edition
const FILE = process.env.GAME || 'index.html', IS3D = /3d/.test(FILE);
const GAME = 'file://' + path.resolve(__dirname, '..', FILE) + (IS3D ? '?q=4&px=.2' : '');
module.exports = async (opts = {}) => {
  const b = await chromium.launch(IS3D ? { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } : {});
  const p = await b.newPage(Object.assign({ viewport: { width: 900, height: 420 } }, opts));
  const errs = []; p.on('pageerror', e => errs.push(e.message + '\n' + e.stack));
  await p.goto(GAME);
  await p.evaluate(() => localStorage.clear()); await p.reload();
  await p.waitForTimeout(300); await p.mouse.click(450, 200); await p.waitForTimeout(5000); await p.mouse.click(450, 100); await p.waitForTimeout(1000);
  await p.evaluate(() => { newGame(); }); await p.waitForTimeout(300);
  await p.evaluate(() => { if (film) endFilm(); if (cutscene) cutsceneSkip(); if (dialogue) closeDialogue(); player.story.prologue_done = true; player.story.tut_done = true; });
  return { b, p, errs };
};
