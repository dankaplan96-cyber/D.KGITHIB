// NOPHONE-2512 (row 553): a phone and a tablet get one line and the game is not loaded; a computer, one with a touch screen
// too, opens the game.      node tests/nophone2512.mjs   (SHOT=file: the phone's picture)
import http from 'node:http'; import fs from 'node:fs'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright'), ROOT = new URL('../', import.meta.url);
const srv = http.createServer((q, r) => { const f = new URL('.' + (q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0]), ROOT); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': /html$/.test(f.pathname) ? 'text/html; charset=utf-8' : /js$/.test(f.pathname) ? 'text/javascript' : /css$/.test(f.pathname) ? 'text/css' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise((r) => srv.listen(0, r)); const U = `http://localhost:${srv.address().port}/`, b = await chromium.launch(); let bad = 0;
const A = 'Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36', I = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1', T = 'Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', W = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
for (const [name, ua, q, block, locale] of [['an Android phone', A, '', true, 'he-IL'], ['an iPhone', I, '', true, 'en-US'], ['an Android tablet', T, '', true, 'en-US'], ['a computer', W, '', false, 'en-US'], ['a laptop with a touch screen', W, '', false, 'en-US'], ['a phone with ?phone=on', A, '?phone=on', false, 'en-US']]) {
  const c = await b.newContext({ userAgent: ua, locale, viewport: { width: 860, height: 390 }, hasTouch: !/^a computer/.test(name) }), p = await c.newPage(); const got = []; p.on('request', (r) => got.push(r.url()));
  await p.goto(U + q, { waitUntil: 'commit' }); await p.waitForTimeout(1500);
  const s = await p.evaluate(() => ({ line: document.body?.innerText || '', game: !!document.querySelector('#title') })), files = got.filter((u) => /\/(src|vendor|assets)\//.test(u)).length;
  const ok = block ? !s.game && files < 10 /* (the browser's own look-ahead, cut off) */ && /computer|למחשב/.test(s.line) : s.game && files > 5; if (!ok) bad++;
  console.log(ok ? 'PASS' : 'FAIL', name, block ? 'gets the line, the game is not loaded' : 'opens the game', JSON.stringify({ files, game: s.game, line: block ? s.line.slice(0, 90) : undefined }));
  if (process.env.SHOT && block && locale === 'he-IL') await p.screenshot({ path: process.env.SHOT }); await c.close();
}
console.log('VERDICT: ' + (bad ? `FAIL (${bad})` : 'PASS')); await b.close(); srv.close(); process.exit(bad ? 1 : 0);
