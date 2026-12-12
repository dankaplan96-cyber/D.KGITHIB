// MAREK-303 probe (a tester, 2.12: "after a manual save I opened Settings to change controls: the panel was empty, the
// game froze; after a reload it worked"): pause, Save Game into a slot, back, Settings, with the frame loop running;
// reports the open page, its rows and every page error. SERVE=1 node tools/save-settings-probe.mjs [query]
import { launch, open, menu } from '../tests/lib/boot.mjs';
const Q = process.argv[2] || '';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 300)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 300)); });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (Q ? '&' + Q : ''));
await menu(page, 'new');
await ev(() => { P.settle(); game.step(3); game.testFreeze = false; });
await page.waitForTimeout(1500);
const look = (tag) => ev((tag) => {
  const S = document.querySelector('#settings');
  const vis = (e) => e && !e.classList.contains('hidden') && e.offsetParent !== null;
  return { tag, screen: game.screen, state: game.state, shown: [...document.querySelectorAll('.screen')].filter((e) => !e.classList.contains('hidden') && e.id !== 'loading').map((e) => e.id),
    pagesOn: [...S.querySelectorAll('.set-page.on')].map((p) => p.dataset.page), rowsVisible: [...S.querySelectorAll('.set-page.on .set-row')].filter(vis).length, setTab: game.setTab };
}, tag);
const out = [];
for (const round of [1, 2]) {
  await page.keyboard.press('Escape');
  await page.waitForFunction(() => game.state === 'pause', null, { timeout: 60000 });
  await page.waitForTimeout(800);
  out.push(await look('paused ' + round));
  if (round === 1) console.log(JSON.stringify(out));
  await page.click('#pause [data-act="savegame"]', { timeout: 60000 });
  await page.waitForTimeout(800);
  await page.click(`#savegame .slot[data-slot="${round}"]`, { timeout: 60000 }).catch((e) => errors.push('slot click: ' + e.message.slice(0, 120)));
  await page.waitForTimeout(1500);
  out.push(await look('after save ' + round));
  // whatever is up now: back to the pause menu the way a player does
  for (let i = 0; i < 3 && (await ev(() => game.screen)) !== 'pause'; i++) { await page.keyboard.press('Escape'); await page.waitForTimeout(600); }
  out.push(await look('back ' + round));
  await page.click('#pause [data-act="settings"]', { timeout: 60000 }).catch((e) => errors.push('settings click: ' + e.message.slice(0, 120)));
  await page.waitForTimeout(1500);
  out.push(await look('settings ' + round));
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  await page.keyboard.press('Escape'); await page.waitForTimeout(1000);
  out.push(await look('resumed ' + round));
}
console.log(JSON.stringify({ query: Q, out, errors: errors.slice(0, 20) }, null, 1));
await browser.close();
