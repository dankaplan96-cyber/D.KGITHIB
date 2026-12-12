// PERF613MENU (the user, 8.12: "the perf run does nothing" — on itch the game runs in a frame inside the page, so
// `?perf613run` added to the page's address never reaches it): Settings → Benchmark → Run starts the laptop run
// (game.bench.run613, Balanced), shows its table and saves the file to Downloads. By input: Escape (the pause menu),
// Settings, the Benchmark row, Run. The run is shortened here (two routes, one A/B line) through run613's own options;
// the menu's path, the table and the file are what is checked. ?perf613menu=old: the old benchmark there, no file.
// Automated runtime only (SwiftShader).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

const run = async (q) => {
  const { browser, page } = await launch({ width: 960, height: 540 });
  page.setDefaultTimeout(900000);
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  let file = null; page.on('download', (d) => { file = d.suggestedFilename(); });
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 180000 });
  const r = await page.evaluate(async () => {
    const G = game; P.settle(); G.testFreeze = false;
    // (shortened: the menu's own call, with fewer routes)
    const o613 = G.bench.run613.bind(G.bench), oRun = G.bench.run.bind(G.bench); let used = null;
    G.bench.run613 = (opts = {}) => { used = 'run613:' + (opts.quality || '?'); return o613({ ...opts, routes: ['street', 'interior'], extra: [{ q: 'balanced', r: 'street', v: 'no shadows' }] }); };
    G.bench.run = (qs, opts = {}) => { if (!opts.report613) { used = 'run'; return oRun(['balanced'], { ...opts, routes: ['street'] }); } return oRun(qs, opts); };
    P.tap('Escape', 0.1); const paused = G.state;
    document.querySelector('#pause [data-act="settings"]').click(); G.step(0.1);
    const row = document.querySelector('#set-bench'); const hint = (G._setHint?.bench?.() ?? '');
    row.click();
    for (let i = 0; i < 2400 && !document.querySelector('#benchres:not(.hidden)'); i++) await new Promise((res) => setTimeout(res, 250));
    const out = document.querySelector('#bench-out').value;
    return { paused, used, hint, shown: !!document.querySelector('#benchres:not(.hidden)'), head: out.split('\n').slice(0, 3).join(' / '), len: out.length };
  });
  await page.waitForTimeout(1500);
  await browser.close();
  return { ...r, file, errors };
};

const n = await run('');
check('the pause menu (Escape), Settings, Benchmark, Run: the laptop run (run613 at Balanced) (INPUT)', n.paused === 'pause' && n.used === 'run613:balanced', n);
check('its table is shown, the PERF-613 report', n.shown && /PERF-613 laptop run/.test(n.head), n.head);
check('the file is saved to Downloads (lba3-perf613-….txt)', /^lba3-perf613-.*\.txt$/.test(n.file || ''), n.file);
check('the row\'s hint says about four minutes and the file', /four minutes/.test(n.hint) && /Downloads/.test(n.hint), n.hint);
check('no page error', !n.errors.length, n.errors.slice(0, 2).join(' | '));
const o = await run('&perf613menu=old');
check('?perf613menu=old: the old benchmark there (bench.run), no file', o.used === 'run' && o.shown && !o.file, { used: o.used, file: o.file, head: o.head });
process.exit(done() ? 1 : 0);
