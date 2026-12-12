// The itch build is English only (the user, 27.11 and 3.12: "the published game is English, Hebrew hidden"): with
// window.LBA_EN_ONLY (set by tools/itch-build.mjs) no language control shows anywhere: not on Settings, not in Quick Setup's corner.
//   SERVE=1 node tests/en-only.mjs
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, context, page } = await launch();
await context.addInitScript(() => { window.LBA_EN_ONLY = true; localStorage.setItem('sunshard_settings_v1', JSON.stringify({ lang: 'he' })); });
await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.set-row[data-hint=lang]{display:none !important}'; document.head.append(s); }));
await open(page, '?nocine');
const ev = (f, a) => page.evaluate(f, a);
const vis = () => ev(() => [...document.querySelectorAll('[data-setting="lang"] button[data-v="he"]')].filter((b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(b).visibility !== 'hidden'; }).map((b) => b.closest('[id]')?.id));
const lang = await ev(() => game.settings.lang);

await page.click('#title [data-act="settings"]'); await ev((s) => game.step(s), 0.05);
await ev(() => document.querySelectorAll('#settings .set-fold').forEach((f) => f.click()));
const onSettings = await vis();
await page.click('#settings [data-act="su_open"]'); await ev((s) => game.step(s), 0.4);
const onSetup = await vis();
check('1. a saved Hebrew loads as English under LBA_EN_ONLY', lang === 'en', { lang });
check('2. Settings shows no Hebrew button', onSettings.length === 0, { onSettings });
check('3. Quick Setup shows no language switch in its corner', onSetup.length === 0, { onSetup });
await browser.close();
process.exit(done());
