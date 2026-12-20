// S28-HEIGHTS-2012: the play camera in the School's entrance hall (S28), at its raised floor's and dais's heights (a
// capture tool, no verdict on the look): the hall from the mask's door (his arrival there, the step in taken) and the
// dais (stood on it, looking over the hall).
//   SERVE=1 node tests/lib/s28heights-shots.mjs <outdir> [suffix]      (Q='&s28heights=old' for today's levels)
// As tests/lib/school1912-shots.mjs: a headed Chromium (ANGLE D3D11, the machine's GPU), Quality High, 1920x1080, a new
// game moved to chapter 4 by its flags. <outdir>/<name><suffix>.jpg (quality 85).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
const OUT = process.argv[2], SUF = process.argv[3] || ''; fs.mkdirSync(OUT, { recursive: true });
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const Q = process.env.Q || '';
const W = 1920, H = 1080;
const SHOTS = [
  { name: 'S28-hall-from-the-mask-door', room: 'schoolfoyer', from: 'spawn' },
  { name: 'S28-dais', room: 'schoolfoyer', at: [-4.6, -5.2, Math.PI / 2 - 0.5] },
];
const browser = await chromium.launch({ headless: false, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', `--window-size=${W + 20},${H + 140}`, '--window-position=0,0', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
const context = await browser.newContext({ viewport: { width: W, height: H } });
await context.addInitScript(() => {
  window.__setup248 = 'skip';
  if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: 'high', qualityAuto: false, qualityChosenByHand: true, qPicked: true, qv: 5, autoTalk: 'off' }));
});
if (process.env.SERVE) await serveLocal(context);
const page = await context.newPage();
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 300)); });
await page.goto(URL0 + '?nocine' + Q, { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 60000 });
const ev = (f, a) => page.evaluate(f, a);
console.log(JSON.stringify(await ev(() => {
  const G = game; G.testFreeze = true; G.step(0.2); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.settings.controls = 'classic'; G.story.refreshCast?.();
  for (const id of ['desert', 'schoolfoyer', 'school', 'schoolpractice']) G.regions.ensure(id, 's28heights');
  const gl = G.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
  return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality };
})));
for (const s of SHOTS) {
  const r = await ev((s) => {
    const G = game, R = G.rooms[s.room], c = R.center;
    if (s.at) {
      G.enterRoom(s.room, { x: c.x + s.at[0], z: c.z + s.at[1], a: s.at[2] }, true, true);
    } else {
      const e = s.from === 'spawn' ? R.spawn : R.entries[s.from];
      G.walkNext = true; G.enterRoom(s.room, { ...e }, true, true); G.walkNext = false;
    }
    G.time = 100;
    for (let i = 0; i < 45; i++) G.step(1 / 20);
    G.renderer.render();
    return { room: G.room?.id, at: [+(G.hero.pos.x - c.x).toFixed(2), +(G.hero.pos.z - c.z).toFixed(2)], a: +G.hero.angle.toFixed(2) };
  }, s);
  console.log(s.name, JSON.stringify(r));
  await page.screenshot({ path: `${OUT}/${s.name}${SUF}.jpg`, type: 'jpeg', quality: 85 });
}
await browser.close();
console.log('done', OUT);
