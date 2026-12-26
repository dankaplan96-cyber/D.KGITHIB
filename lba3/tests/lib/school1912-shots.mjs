// SCHOOL-1912: the play camera at each arrival of the School of Magic's three rooms, and a view of each room (a capture
// tool, no verdict on the look).
//   SERVE=1 node tests/lib/school1912-shots.mjs <outdir>
// A headed Chromium (ANGLE D3D11, so the machine's GPU), a fresh context, Quality High, 1920x1080, a new game moved to
// chapter 4 by its flags. At each arrival he is put on the room's entry spot as the door puts him there, takes his step
// in, and the play camera settles; each view: walked to a spot, the camera settled. <outdir>/<name>.jpg (quality 85).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const Q = process.env.Q || '';
const W = 1920, H = 1080;
// an arrival: the room and its entry (by the room it comes from; spawn: the room's own, the chin door's)
const SHOTS = [
  { name: 'S28-in-from-the-mask', room: 'schoolfoyer', from: 'spawn' },
  { name: 'S28-in-from-S27', room: 'schoolfoyer', from: 'school' },
  { name: 'S27-in-from-S28', room: 'school', from: 'schoolfoyer' },
  { name: 'S27-in-from-S33', room: 'school', from: 'schoolpractice' },
  { name: 'S33-in-from-S27', room: 'schoolpractice', from: 'school' },
  // views: [room-metres x, z, facing]
  { name: 'S28-view-west-wall', room: 'schoolfoyer', at: [-3.0, 2.0, -Math.PI / 2 - 0.6] },
  { name: 'S28-view-back-door', room: 'schoolfoyer', at: [4.0, -1.0, Math.PI] },
  { name: 'S27-view-west-door', room: 'school', at: [-14.6, -10.6, -Math.PI / 2] },
  { name: 'S33-view-east-door', room: 'schoolpractice', at: [3.2, -1.4, Math.PI / 2] },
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
  for (const id of ['desert', 'schoolfoyer', 'school', 'schoolpractice']) G.regions.ensure(id, 'school1912');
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
  await page.screenshot({ path: `${OUT}/${s.name}.jpg`, type: 'jpeg', quality: 85 });
}
await browser.close();
console.log('done', OUT);
