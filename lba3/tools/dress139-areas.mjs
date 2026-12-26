// DRESS-139 beyond Citadel: every outdoor area built, and what the dressing placed and left out in each
// (R.dress139). Automated runtime only (SwiftShader). SERVE=1 serves this checkout. QS=<query> appended.
import { launch, open } from '../tests/lib/boot.mjs';
const { browser, page } = await launch({ width: 640, height: 360 });
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e))); page.on('console', (m) => { if (/dress139/.test(m.text())) errs.push(m.text()); });
await open(page, '?nocine' + (process.env.QS || ''));
const r = await page.evaluate(async () => {
  const G = game, ids = [...G.regions.groups.keys()];
  await G.regions.buildAsync(ids, 'probe');
  const out = {};
  for (const [id, R] of Object.entries(G.regions.rooms_)) if (R?.outdoor) out[id] = R.dress139 ? { n: R.dress139.placed.length, placed: R.dress139.placed.map((p) => `${p.name}(${(p.x - R.group.position.x).toFixed(1)},${(p.z - R.group.position.z).toFixed(1)})`).join(' '), skipped: R.dress139.skipped } : null;
  return out;
});
let n = 0; for (const [id, v] of Object.entries(r)) { console.log(id, v ? `${v.n} placed: ${v.placed}` + (v.skipped.length ? '\n    left out: ' + v.skipped.join('; ') : '') : 'none'); n += v?.n || 0; }
console.log('total', n, 'errors', errs.length, errs.slice(0, 5));
await browser.close(); process.exit(0);
