// LOAD-613: what a player's browser downloads before the title and before play. Opens a served build as a player does
// (no webdriver flag: the MEA logo and the loading screen run), optionally on a throttled connection, and records every
// request (URL, bytes on the wire as sent, start and end) until the title is ready (#loading hidden), then clicks New
// Game (or Continue, with --save) and records until play (no loading screen, no area being built), then --after s more.
//   node tools/itch-build.mjs /tmp/x.zip && unzip /tmp/x.zip -d /tmp/x && node tools/load613/itch-serve.mjs /tmp/x 8703 &
//   node tools/load613/measure.mjs http://127.0.0.1:8703/ out.json [--throttle=4 --latency=100] [--save=<storage.json>] [--after=20]
// --save: a Playwright storage-state file (tests/fixtures/campaign/*.save.json) whose lba3_save_v1 is put in place first.
// tBuild: when the loading screen first says "Building…" (every download the start waits for is in, +1.2 s of the
// logo's own pause); tTitle / tPlay: seconds from navigation. Automated runtime only (SwiftShader): the build's own CPU
// time is SwiftShader's, far slower than a player's GPU; the download side is what this measures.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const [url, out] = process.argv.slice(2);
if (!url || !out) { console.error('usage: node tools/load613/measure.mjs <url> <out.json> [--throttle=Mbit] [--latency=ms] [--save=file] [--after=s]'); process.exit(2); }
const opt = Object.fromEntries(process.argv.slice(4).map((a) => a.replace(/^--/, '').split('=')));
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-blink-features=AutomationControlled'] });
const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
await context.addInitScript(() => {
  window.__setup248 = 'skip';   // (the Quick Setup screen before a first New Game: skipped, as the test harness does)
  new MutationObserver(() => { const t = document.getElementById('loading-step')?.textContent || ''; if (!window.__built && /Building/.test(t)) window.__built = performance.now(); })
    .observe(document, { subtree: true, childList: true, characterData: true });
});
if (opt.save) {
  const kv = JSON.parse(fs.readFileSync(opt.save, 'utf8')).origins.flatMap((o) => o.localStorage).filter((k) => /^lba3_save|^sunshard_settings/.test(k.name));
  await context.addInitScript((kv) => { if (!sessionStorage.getItem('__seeded')) { for (const { name, value } of kv) localStorage.setItem(name, value); sessionStorage.setItem('__seeded', '1'); } }, kv);
}
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console ' + m.text()); });
const cdp = await context.newCDPSession(page);
await cdp.send('Network.enable');
if (opt.throttle) await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: +(opt.latency || 100), downloadThroughput: (+opt.throttle * 1e6) / 8, uploadThroughput: 1e6 / 8 });
const reqs = new Map(), root = url.replace(/\?.*$/, '');
let T0 = 0;
cdp.on('Network.requestWillBeSent', (e) => { if (!T0) T0 = e.timestamp; reqs.set(e.requestId, { url: e.request.url.replace(root, '').replace(/\?.*$/, ''), t0: e.timestamp }); });
cdp.on('Network.responseReceived', (e) => { const r = reqs.get(e.requestId); if (r) { r.status = e.response.status; r.enc = e.response.headers['content-encoding'] || ''; } });
cdp.on('Network.loadingFinished', (e) => { const r = reqs.get(e.requestId); if (r) { r.bytes = e.encodedDataLength; r.t1 = e.timestamp; } });
cdp.on('Network.loadingFailed', (e) => { const r = reqs.get(e.requestId); if (r) { r.failed = e.errorText; r.t1 = e.timestamp; } });
const wall0 = Date.now();
await page.goto(url, { waitUntil: 'commit', timeout: 600000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading')?.classList.contains('hidden') && !window.game.preparing, null, { timeout: 900000, polling: 100 });
const tTitle = (Date.now() - wall0) / 1000, tBuild = await page.evaluate(() => (window.__built || 0) / 1000);
const titleReqs = new Set(reqs.keys());
await page.waitForTimeout(500);
const wPlay0 = Date.now();
await page.click(`#title [data-act="${opt.save ? 'continue' : 'new'}"]`, { timeout: 60000 });
await page.waitForFunction(() => ['play', 'cinematic', 'dialog', 'cutscene'].includes(window.game?.state) && document.querySelector('#loading')?.classList.contains('hidden') && !window.game._loadingAreas && !window.game.trans, null, { timeout: 900000, polling: 100 });
const tPlay = (Date.now() - wall0) / 1000, tPlayFromClick = (Date.now() - wPlay0) / 1000;
const playReqs = new Set(reqs.keys());
const state = await page.evaluate(() => ({ state: game.state, room: game.room?.id ?? null, chapter: game.flags?.chapterKey ?? null }));
await page.waitForTimeout(+(opt.after || 20) * 1000);
const rows = [...reqs.entries()].map(([id, r]) => ({ ...r, phase: titleReqs.has(id) ? 'title' : playReqs.has(id) ? 'play' : 'after', t0: +(r.t0 - T0).toFixed(3), t1: r.t1 ? +(r.t1 - T0).toFixed(3) : null }));
const sum = (ph) => rows.filter((r) => ph.includes(r.phase)).reduce((a, r) => a + (r.bytes || 0), 0);
const res = { url, opt, tBuild, tTitle, tPlay, tPlayFromClick, state, errors, bytesTitle: sum(['title']), reqTitle: rows.filter((r) => r.phase === 'title').length, bytesPlay: sum(['title', 'play']), reqPlay: rows.filter((r) => r.phase !== 'after').length, bytesAfter: sum(['after']), rows };
fs.writeFileSync(out, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ tBuild, tTitle, tPlay, tPlayFromClick, state, bytesTitle: res.bytesTitle, reqTitle: res.reqTitle, bytesPlay: res.bytesPlay, reqPlay: res.reqPlay, bytesAfter: res.bytesAfter, errors: errors.slice(0, 8) }));
await browser.close();
process.exitCode = errors.length ? 1 : 0;
