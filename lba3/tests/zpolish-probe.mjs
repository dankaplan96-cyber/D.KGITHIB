// ZPOLISH probe (exploration, not a suite): loads a save, reports the Cistern Rise lift and what is offered round it.
// SAVE=<fixture> QS=<query> OUT=<dir for pictures>. Automated runtime only (SwiftShader).
import { launch, open, menu, URL0 } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const SAVE = process.env.SAVE || 'new-05';
const OUT = process.env.OUT || '/tmp/zp';
fs.mkdirSync(OUT, { recursive: true });
const st = JSON.parse(fs.readFileSync(`tests/fixtures/campaign/${SAVE}.save.json`, 'utf8')); for (const o of st.origins || []) o.origin = new URL(URL0).origin;
const { browser, page } = await launch({ storageState: st, scale: +process.env.SCALE || 1 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'continue'); await ev(() => { P.settle(); });
await page.addScriptTag({ path: fileURLToPath(new URL('./lib/zpolish.js', import.meta.url)) });
const shot = async (n) => { await ev(() => { for (let i = 0; i < 10; i++) game.frame(1 / 30, false); game.renderer.render(); }); await page.screenshot({ path: path.join(OUT, n + '.png') }); };
const log = (k, v) => console.log(k, JSON.stringify(v));
log('start', await ev(() => ({ room: game.room?.id, ch: game.flags.chapterKey, pos: game.hero.pos, f: Object.fromEntries(Object.entries(game.flags).filter(([k]) => /^zt_|^cn_|^zl_/.test(k))) })));
if (process.env.EVAL) log('eval', await ev(new Function(process.env.EVAL)));
const STEPS = process.env.STEPSFILE ? fs.readFileSync(process.env.STEPSFILE, 'utf8') : process.env.STEPS;
if (STEPS) {
  for (const s of STEPS.split(';;').map((x) => x.trim()).filter(Boolean)) {
    const [name, code] = s.split('::');
    log(name, await ev(new Function(code)).catch((e) => 'ERR ' + e.message));
    await shot(name);
  }
}
await browser.close();
