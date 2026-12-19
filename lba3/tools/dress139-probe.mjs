// DRESS-139: what the town's dressing placed of ORDER-139's kit, and what it left out. SERVE=1 node tools/dress139-probe.mjs
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new');
const out = await page.evaluate(() => { const W = game.world; return { placed: W.dress139, skipped: (W.cityDress?.skipped || []).filter((s) => /d139/.test(s)), all: W.cityDress?.placed, calls: (game.renderer.render(), game.renderer.renderer.info.render.calls) }; });
console.log(JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{')); console.log('errors', errs.length, errs.slice(0, 4));
await browser.close(); process.exit(0);
