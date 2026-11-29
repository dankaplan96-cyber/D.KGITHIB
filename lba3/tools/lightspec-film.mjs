// LIGHTING-SPEC / P201: frames of the new-game opening film (a film camera that sees the sky), before/after.
//   SERVE=1 TAG=before QUERY=light=old node tools/lightspec-film.mjs <out dir>
//   SERVE=1 TAG=after node tools/lightspec-film.mjs <out dir>          TIMES=16,21,34 (the film's seconds)
// Automated runtime only (SwiftShader).
import { launch } from '../tests/lib/boot.mjs';
import fs from 'node:fs'; import path from 'node:path';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const TAG = process.env.TAG || 'after', TIMES = (process.env.TIMES || '16,21,34').split(',').map(Number);
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const ev = (f, a) => page.evaluate(f, a);
const q = process.env.QUERY ? '?' + process.env.QUERY : '';
await page.goto((process.env.GAME_URL || 'http://localhost:8123/') + q, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 300000 });
await ev(() => { localStorage.clear(); game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 180000 });
if (await ev(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]', { timeout: 180000 });
await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 300000 });
for (const t of TIMES) {
  const r = await ev((t) => { for (let i = 0; i < 6000 && game.cine && game.cine.t < t; i++) game.frame(1 / 30, false); game.renderer.render(); return { t: game.cine?.t, sky: window.__ls?.info?.()?.sky ?? null }; }, t);
  console.log('film', t, JSON.stringify(r));
  await page.screenshot({ path: path.join(OUT, `film${t}-${TAG}.png`), timeout: 600000 });
}
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 5)).slice(0, 800));
await browser.close();
