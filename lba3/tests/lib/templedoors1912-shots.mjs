// TEMPLE-DOORS-1912: the play camera at each moved arrival of the Temple of Bù (a capture tool, no verdict on the look).
//   SERVE=1 node tests/lib/templedoors1912-shots.mjs <outdir>
// A headed Chromium (ANGLE D3D11, so the machine's GPU), a fresh context, Quality High, 1920x1080, a new game moved to
// chapter 4 by its flags, the temple's stair and steel doors opened. At each arrival he is put on the room's entry spot
// as the door puts him there, takes his step in, and the play camera settles: <outdir>/<name>.jpg (quality 85).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
// an arrival: the room and its entry (by the room it comes from; spawn: the room's own spawn)
const ARRIVALS = [
  { name: 'S10-park-door-in', room: 'buhall', from: 'park' },
  { name: 'S10-pit-drop', room: 'buhall', from: 'bu_well' },
  { name: 'S10-stair-top-from-S11', room: 'buhall', from: 'butemple' },
  { name: 'S10-ridge-door-in-NE', room: 'buhall', from: 'spawn' },
  { name: 'S11-NE-stair-from-S10', room: 'butemple', from: 'buhall' },
  { name: 'S11-steel-doors-from-S12', room: 'butemple', from: 'bu_ship' },
  { name: 'S12-east-room-from-S11', room: 'bu_ship', from: 'butemple' },
  { name: 'S12-walkway-from-craft', room: 'bu_ship', from: 'bu_craft' },
  { name: 'S114-craft-south-door', room: 'bu_craft', from: 'bu_ship' },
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
await page.goto(URL0 + '?nocine', { waitUntil: 'load', timeout: 300000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
await page.evaluate(() => { game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 60000 });
const ev = (f, a) => page.evaluate(f, a);
console.log(JSON.stringify(await ev(() => {
  const G = game; G.testFreeze = true; G.step(0.2); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.settings.controls = 'classic'; G.story.refreshCast?.();
  for (const id of ['buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well']) G.regions.ensure(id, 'templedoors1912');
  const gl = G.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
  return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality };
})));
for (const s of ARRIVALS) {
  const r = await ev((s) => {
    const G = game, R = G.rooms[s.room];
    G.rooms.buhall.down?.setOpen(true); G.rooms.butemple.up?.setOpen(true); G.rooms.butemple.steel?.setOpen(true); G.rooms.bu_ship.steel?.setOpen(true);
    const e = s.from === 'spawn' ? R.spawn : R.entries[s.from];
    G.walkNext = true; G.enterRoom(s.room, { ...e }, true, true); G.walkNext = false; G.time = 100;
    for (let i = 0; i < 45; i++) G.step(1 / 20);
    G.renderer.render();
    const O = R.cutU.uT161O.value, CELL = 0.8672;
    return { room: G.room?.id, cell: [+((G.hero.pos.x - O.x) / CELL).toFixed(2), +((G.hero.pos.z - O.z) / CELL).toFixed(2)], a: +G.hero.angle.toFixed(2) };
  }, s);
  console.log(s.name, JSON.stringify(r));
  await page.screenshot({ path: `${OUT}/${s.name}.jpg`, type: 'jpeg', quality: 85 });
}
await browser.close();
console.log('done', OUT);
