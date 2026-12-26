// #68 stage 7: what stage 7 placed and refused, the earlier stages' warnings and places, the residents' stops, the fog.
//   SERVE=1 [QS='&p68s7=old'] node tools/p68-s7-probe.mjs
// Automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
const { browser, page, errs } = await launch({ width: 960, height: 540 });
await open(page, '?nocine' + (process.env.QS || ''));
await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game; G.testFreeze = true;
  G.regions.ensure('p68', 'probe'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 40; i++) G.step(0.05);
  const R = G.regions.built('p68');
  for (let k = 0; k < 120 && !(R.p68s3?.ready?.()); k++) { await new Promise((r) => setTimeout(r, 1000)); G.step(0.1); }
  for (let i = 0; i < 40; i++) G.step(0.1);
  const nav = G.walkers?.nav;
  const p7 = R.p68s7, ids = G.npcs.filter((n) => n.def.area === 'p68').map((n) => n.def.id);
  const bad = [];
  for (const n of G.npcs.filter((n) => n.def.area === 'p68')) for (const [k, r] of Object.entries(n.def.rounds || {})) for (const s of r) if (s.unresolved || (!s.door && nav && !nav.walkable(s.x, s.z)) || s.moved > 1.2) bad.push(`${n.def.id}/${k}/${s.id}${s.unresolved ? ' unresolved' : ''}${s.moved ? ' moved ' + s.moved.toFixed(1) : ''}`);
  return { s7: p7 ? { warn: p7.warn, count: p7.count, pave: p7.pave, at: p7.at } : null, w3: R.p68s3?.warn, w4: R.p68s4?.warn, w5: R.p68s5?.warn, w6: R.p68s6?.warn, places4: R.p68s4?.places, places5: R.p68s5?.places, count4: R.p68s4?.count, count5: R.p68s5?.count, count6: R.p68s6?.count,
    n: ids.length, ids: ids.filter((i) => /baker|grocer|potter|shopper|marketkid|oldman|docker|mender|laundress|millhand|farmhand|eastkid/.test(i)), bad, fog: [G.env.fog.near, G.env.fog.far], givers: R.p68s5?.givers?.length };
});
console.log(JSON.stringify(out, null, 1));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 900));
await browser.close(); process.exit(0);
