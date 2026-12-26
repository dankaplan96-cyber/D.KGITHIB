// CUTDANCE-1912: the temple's cutaway, before | after on the real GPU (a capture tool, no verdict on the look).
//   SERVE=1 node tests/lib/cutdance1912-shots.mjs <outdir> [only,names]
// Runs the game twice in a headed Chromium (ANGLE D3D11, so the machine's GPU), a fresh context each, Quality High,
// 1920x1080: once with ?cutdance=old (before), once without (after). At each place he stands on a cell of a temple room
// (chapter 4 by its flags), the play camera settled on him: <outdir>/<name>-before.jpg, <name>-after.jpg (quality 85).
// Then a walk: from WALK's cell he walks ahead by the keys, a frame every 0.3 s, six frames each way, drawn into one
// contact sheet (before above, after below): <outdir>/walk-sheet.jpg.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
const OUT = process.argv[2]; fs.mkdirSync(OUT, { recursive: true });
const ONLY = process.argv[3] && process.argv[3] !== '-' ? process.argv[3].split(',') : null;
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const W = 1920, H = 1080;
// a place: his cell (i, j) in a room, his heading a (0 +z, PI/2 +x)
export const PLACES = [
  { name: 'ne-blocks', room: 'buhall', i: 58.5, j: 13.5, a: Math.PI },        // the corridor between the north-east hall's raised blocks
  { name: 'ne-hall', room: 'buhall', i: 56.5, j: 8.5, a: Math.PI / 2 },
  { name: 'mid-hall', room: 'buhall', i: 30.5, j: 40.5, a: 0 },
  { name: 'great-hall', room: 'butemple', i: 46.5, j: 24.5, a: Math.PI / 2 },
];
const WALK = { room: 'buhall', i: 36.5, j: 22.5, a: Math.PI / 2, steps: 6, dt: 0.3 };
const want = (p) => !ONLY || ONLY.includes(p.name);

async function side(query, tag) {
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
  await page.goto(URL0 + '?nocine' + query, { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 300000 });
  await page.evaluate(() => { game.testFreeze = true; });
  await page.click('[data-act="new"]', { timeout: 60000 });
  const ev = (f, a) => page.evaluate(f, a);
  const info = await ev(() => {
    const G = game; G.testFreeze = true; G.step(0.2); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.settings.controls = 'classic'; G.story.refreshCast?.();
    for (const id of ['buhall', 'butemple']) G.regions.ensure(id, 'cutdance1912');
    const gl = G.renderer.renderer.getContext(), d = gl.getExtension('WEBGL_debug_renderer_info');
    return { gpu: d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : '?', quality: G.settings.quality };
  });
  console.log(tag, JSON.stringify(info));
  const put = (s) => ev((s) => {
    const G = game, R = G.rooms[s.room], O = R.cutU.uT161O.value, CELL = 0.8672;
    G.enterRoom(s.room, { x: O.x + s.i * CELL, z: O.z + s.j * CELL, a: s.a }, true, true);
    G.hero.angle = s.a; G.time = 100;
    for (let i = 0; i < 30; i++) G.step(1 / 20);
    G.renderer.render();
    return { room: G.room?.id, cell: [Math.floor((G.hero.pos.x - O.x) / CELL), Math.floor((G.hero.pos.z - O.z) / CELL)], hall: R.t161.dance?.cur };
  }, s);
  for (const p of PLACES.filter(want)) {
    console.log(tag, p.name, JSON.stringify(await put(p)));
    await page.screenshot({ path: `${OUT}/${p.name}-${tag}.jpg`, type: 'jpeg', quality: 85 });
  }
  // the walk: six frames 0.3 s apart, ArrowUp held (Classic: Up walks)
  const frames = [];
  if (!ONLY || ONLY.includes('walk')) {
    console.log(tag, 'walk', JSON.stringify(await put(WALK)));
    for (let k = 0; k < WALK.steps; k++) {
      if (k) await ev((dt) => { const G = game; G.input.keys.add('ArrowUp'); for (let t = 0; t < dt - 1e-6; t += 1 / 30) G.step(1 / 30); G.renderer.render(); }, WALK.dt);
      frames.push((await page.screenshot({ type: 'jpeg', quality: 90 })).toString('base64'));
    }
    await ev(() => game.input.keys.clear());
  }
  await browser.close();
  return frames;
}
const before = await side('&cutdance=old', 'before');
const after = await side('', 'after');
if (before.length && after.length) {
  // the contact sheet, drawn in a page: two rows of six frames at 640 x 360, a label over each row
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const data = await page.evaluate(async ({ before, after }) => {
    const w = 640, hh = 360, lab = 40, c = document.createElement('canvas'); c.width = w * before.length; c.height = (hh + lab) * 2;
    const x = c.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, c.width, c.height);
    const load = (b) => new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = 'data:image/jpeg;base64,' + b; });
    for (const [row, list, text] of [[0, before, 'before (?cutdance=old): the cut follows his diagonal'], [1, after, 'after: the cut of the hall he is in']]) {
      x.fillStyle = '#eee'; x.font = '24px sans-serif'; x.fillText(text + '   (0.3 s apart)', 12, row * (hh + lab) + 28);
      for (let k = 0; k < list.length; k++) { const im = await load(list[k]); x.drawImage(im, k * w, row * (hh + lab) + lab, w, hh); x.fillText(`${(k * 0.3).toFixed(1)} s`, k * w + 10, row * (hh + lab) + lab + 30); }
    }
    return c.toDataURL('image/jpeg', 0.85).split(',')[1];
  }, { before, after });
  fs.writeFileSync(`${OUT}/walk-sheet.jpg`, Buffer.from(data, 'base64'));
  await browser.close();
}
console.log('done', OUT);
