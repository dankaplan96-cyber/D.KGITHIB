// BENCH-613 (the user, 7.12): the benchmark under Settings → Display → Advanced, for everyone (no ?bench / F12).
// Checks: the row is there and says what it does; from the title it only asks for a game; in a game it starts the
// benchmark at the menu's presets; `?bench613=old` leaves the row out. Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';

const { check } = checker({ info: 'always' });
const openAdvanced = async (page) => {
  // (MENU-296: one page, "More settings" folds open in place; the four tabbed pages under ?menu296=old: Display's Advanced)
  await page.evaluate(() => { document.querySelector('#settings [data-tab="display"]')?.click(); });
  await page.evaluate(() => { const f = document.querySelector('#settings .set-page.on .set-fold') || document.querySelector('#settings .set-fold'); if (f && f.getAttribute('aria-expanded') !== 'true') f.click(); });
};

{
  const { browser, page } = await launch();
  await open(page, '?nocine');
  // from the title
  await page.click('[data-act="settings"]', { timeout: 60000 });
  await openAdvanced(page);
  const row = await page.evaluate(() => { const r = document.getElementById('set-bench'); return r ? { shown: r.offsetParent !== null, label: r.textContent.trim() } : null; });
  check('the Benchmark row is in More settings → Picture', !!row && row.shown, JSON.stringify(row));
  const hint = await page.evaluate(() => game._setHint?.bench?.() || '');
  check('the row says what it does', /smoothly/.test(hint), hint.slice(0, 80));
  await page.click('#set-bench');
  await page.waitForTimeout(500);
  const t = await page.evaluate(() => ({ running: !!game.bench.running, prep: !!game.bench.prep, state: game.state }));
  check('from the title it does not start (no game yet)', !t.running && !t.prep, JSON.stringify(t));
  await page.evaluate(() => game.closeChild());
  // in a game
  await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play' || game.screen === 'confirmnew', null, { timeout: 120000 }).catch(() => {});
  if (await page.evaluate(() => game.screen === 'confirmnew')) await menu(page, 'newyes');
  await page.waitForFunction(() => game.state === 'play' && !game.cine, null, { timeout: 120000 });
  await page.evaluate(() => { game.testFreeze = false; game.setState('pause'); game.showScreen('pause'); });
  await page.click('#pause [data-act="settings"]', { timeout: 60000 });
  await openAdvanced(page);
  await page.click('#set-bench');
  await page.waitForFunction(() => game.bench.running || game.bench.prep, null, { timeout: 60000 }).catch(() => {});
  const g = await page.evaluate(() => ({ running: !!game.bench.running, prep: !!game.bench.prep, settingsHidden: document.getElementById('settings').classList.contains('hidden') }));
  check('in a game it starts the benchmark and closes Settings', (g.running || g.prep) && g.settingsHidden, JSON.stringify(g));
  await browser.close();
}
{
  const { browser, page } = await launch();
  await open(page, '?nocine&bench613=old');
  const gone = await page.evaluate(() => !document.getElementById('set-bench'));
  check('?bench613=old: no Benchmark row', gone, String(gone));
  await browser.close();
}
process.exit(done() ? 1 : 0);
