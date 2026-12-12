// COPY613 (the user, 8.12: "I press Copy but it doesn't copy"): on itch the game runs in a frame where the browser denies
// the clipboard API; the results' Copy then falls back to selecting the text and copying it. Here the clipboard API is
// made to refuse (as in itch's frame) and the button pressed: the copy goes through the fallback, the toast says Copied.
// ?copy613=old: the clipboard API only (nothing copied, no toast). Automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  await open(page, '?nocine' + q);
  const r = await page.evaluate(async () => {
    const G = game; let copied = null;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: () => Promise.reject(new Error('denied in a frame')) } });
    const ex = document.execCommand.bind(document);
    document.execCommand = (c, ...a) => { if (c === 'copy') { const ta = document.activeElement; copied = ta?.value?.slice(ta.selectionStart, ta.selectionEnd) ?? null; return true; } return ex(c, ...a); };
    const toasts = []; const t0 = G.hud.toast.bind(G.hud); G.hud.toast = (k, ...a) => { toasts.push(k); return t0(k, ...a); };
    document.querySelector('#bench-out').value = 'LBA3 PERF-613 laptop run\nstreet 60 fps';
    G.showScreen('benchres');
    document.querySelector('#benchres [data-act="benchcopy"]').click();
    await new Promise((res) => setTimeout(res, 300));
    return { copied, toasts };
  });
  await browser.close(); return r;
};
const n = await run('');
check('Copy with the clipboard API refused (itch\'s frame): the whole text copied by the fallback, "Copied" shown', n.copied === 'LBA3 PERF-613 laptop run\nstreet 60 fps' && n.toasts.includes('bench_copied'), n);
const o = await run('&copy613=old');
check('?copy613=old: the clipboard API only: nothing copied, no toast (as before)', o.copied === null && !o.toasts.includes('bench_copied'), o);
process.exit(done() ? 1 : 0);
