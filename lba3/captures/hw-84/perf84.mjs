// ORDER 84: the user's FPS-drop spots (P165), 30 s each on real hardware: the lane by the blue-roof house next to
// Twinsen's, "up top" (the plateau above the town), the chapter 2 depot fight (by its pump and valve). Keys: walking and
// turning the camera as a player does; the fight: the watch turned on him, lock and throw. Per spot: game.perf.stats()
// over the window (fps, frame p50/p95, sim/render ms, GPU ms, CPU by section with the benchmark's Sections installed),
// the share of frames over 20 ms, game.autoQ.report().
// usage: node perf84.mjs <OUT> <lba3 ROOT> <tag> <high|auto> [electron-uhd]
import { chromium, _electron as electron } from 'file:///C:/Users/danka/dev/D.KGITHIB/lba3/tools/testlab/node_modules/playwright/index.mjs';
import { serve } from 'file:///C:/Users/danka/dev/D.KGITHIB/lba3/tools/testlab/engine/server.mjs';
import fs from 'node:fs';
const [OUT, ROOT, TAG, QUAL = 'high', RUNNER = 'chrome'] = process.argv.slice(2); fs.mkdirSync(OUT, { recursive: true });
const logf = `${OUT}/perf84-${TAG}.log`; fs.writeFileSync(logf, '');
const log = (...a) => { const s = a.map((x) => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); fs.appendFileSync(logf, s + '\n'); };
const SAVE = JSON.parse(fs.readFileSync(`${ROOT}/tests/fixtures/campaign/base-03.save.json`, 'utf8'));
let page, close;
if (RUNNER === 'electron-uhd') {
  const app = await electron.launch({ executablePath: 'C:/Users/danka/dev/lba3-bench/electron-uhd/electron.exe', args: ['--user-data-dir=' + OUT + '/profile-' + TAG + '-' + Date.now(), 'C:/Users/danka/dev/lba3-bench/desktop-uhd'], timeout: 120000 });
  page = await app.firstWindow(); await app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows()[0]; w.setFullScreen(false); w.setContentSize(1366, 768); w.center(); });
  await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && !window.game.preparing, null, { timeout: 400000 });
  await page.evaluate((items) => { for (const { name, value } of items) if (!/settings/i.test(name)) localStorage.setItem(name, value); }, SAVE.origins[0].localStorage);
  await page.reload(); close = () => app.close();
} else {
  const server = await serve(ROOT); const origin = new URL(server.url).origin;
  const st = JSON.parse(JSON.stringify(SAVE).replaceAll('http://localhost:9201', origin)); for (const o of st.origins || []) o.origin = origin;
  const browser = await chromium.launch({ channel: 'chrome', headless: false, args: [process.env.FULL ? '--window-size=1560,960' : '--window-size=1390,860', '--window-position=0,0', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
  page = await (await browser.newContext(process.env.FULL ? { viewport: { width: 1536, height: 864 }, deviceScaleFactor: 1.25, storageState: st } : { viewport: { width: 1366, height: 768 }, storageState: st })).newPage();
  await page.goto(server.url, { waitUntil: 'load', timeout: 180000 }); close = async () => { await browser.close(); server.close?.(); };
}
const ev = (f, a) => page.evaluate(f, a); const wait = (ms) => page.waitForTimeout(ms);
await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && !window.game.preparing, null, { timeout: 400000 });
await page.click('[data-act="continue"]'); await page.waitForFunction(() => game.state && !game.preparing && game.hero, null, { timeout: 300000 }); await wait(2000);
for (let i = 0; i < 40 && (await ev(() => game.state)) !== 'play'; i++) { await page.keyboard.press('KeyE'); await wait(300); }
await ev((Q) => { const G = game; if (Q === 'auto') G.settings.qualityAuto = true; else { G.settings.qualityAuto = false; G.settings.quality = Q; } G.settings.controls = 'modern'; G.settings.camera = 'follow'; G.applySettings(); }, QUAL);
await ev(async () => { const { Sections } = await import('./src/engine/perf.js'); if (!game.perf.sec) { const S = new Sections(); S.install(game); game.perf.sec = S; } });
log('GPU', await ev(() => game.perf.gpu), 'quality', QUAL, 'runner', RUNNER, 'buffer', await ev(() => [game.renderer.renderer.domElement.width, game.renderer.renderer.domElement.height]));
const key = async (k, ms) => { await page.keyboard.down(k); await wait(ms); await page.keyboard.up(k); };
const place = (x, z, a) => ev(({ x, z, a }) => { const G = game, h = G.hero; if (G.room) G.exitRoom({ x, z, a }, true, true); h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = a; G.camRig.snap?.(); }, { x, z, a });
const roam = async (ms) => { const t0 = Date.now(); let i = 0; while (Date.now() - t0 < ms) { const s = [['KeyW', 1500], ['KeyQ', 1200], ['KeyW', 1200], ['KeyE', 1800], ['KeyS', 900], ['KeyA', 900], ['KeyD', 900]][i++ % 7]; await key(s[0], s[1]); } };
const SPOTS = [
  ['lane by the blue-roof house', async () => { await place(-47.5, 62, Math.PI); }, roam],
  ['up top: the plateau', async () => { await place(-80, -78, 0); }, roam],
  ['the depot fight (by its pump and valve)', async () => { await ev(() => { const G = game, Y = G.world.depot.yard, h = G.hero; const x = (Y.x0 + Y.x1) / 2, z = Y.z0 + 3; if (G.room) G.exitRoom({ x, z, a: Math.PI }, true, true); h.pos.set(x, G.physics.groundAt(x, z), z); h.angle = Math.PI; G.camRig.snap?.(); const W = [G.story.cur, ...(G.story.chapters || [])].map((c) => c?.watch).find((w) => w?.goHostile); W?.goHostile(); }); },
    async (ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { await ev(() => { game.hero.hp = Math.max(game.hero.hp, 5); }); await key('KeyL', 50); await key('KeyF', 70); await key(['KeyA', 'KeyD', 'KeyQ'][Math.floor((Date.now() - t0) / 2500) % 3], 600); } }],
];
for (const [name, setup, act] of SPOTS) {
  await setup(); await wait(3000); await ev(() => game.perf.reset());
  await act(30000);
  const s = await ev(() => { const S = game.perf.stats(1800); return S && { frames: S.frames, fps: S.fps, frameMs: S.frameMs, simMs: S.simMs, renderMs: S.renderMs, gpuMs: S.gpuMs, over20pct: +(100 * S.pace.long / S.frames).toFixed(1), workP95: S.pace.workP95, calls: S.calls, callsP95: S.callsP95, tris: S.tris, cpu: S.cpu }; });
  log(`== ${name}`, s);
  log('   autoQ', await ev(() => { try { return game.autoQ.report(); } catch (e) { return String(e); } }));
}
await close(); process.exit(0);
