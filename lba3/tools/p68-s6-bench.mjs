// #68 stage 6: the game's own benchmark on the island's two routes beside the street (src/engine/bench.js, opt-in routes
// 'p68' and 'p68ferry'). Prints the report. SERVE=1 node tools/p68-s6-bench.mjs   [Q=balanced] [ROUTES=p68,p68ferry,street]
// Frame times here are SwiftShader's (a CPU rasteriser): they compare routes with each other, and say nothing of a
// UHD 620. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 1280, height: 720 });
await open(page, '?nocine' + (process.env.QS || ''), { freeze: false });
await menu(page, 'new');
await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
const text = await page.evaluate(async ([q, routes]) => { game.testFreeze = false; return game.bench.run([q], { routes, breakdown: false, played: false }); }, [process.env.Q || 'balanced', (process.env.ROUTES || 'p68,p68ferry,street').split(',')]);
console.log(text); console.log('errors', errs.length, errs.slice(0, 3));
if (process.env.OUT) fs.writeFileSync(process.env.OUT, text);
await browser.close(); process.exit(0);
