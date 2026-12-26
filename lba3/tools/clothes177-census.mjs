// CLOTHES-177 (P177; docs/lba-maturity/CLOTHES-177.md): who wears the changed looks. From the game's whole cast
// (G.story.npcDefs(), DRESS-1's dress numbers as the game assigns them): per changed look, each person's id, name key,
// dress number and whether they have colours of their own; and what each one wears as today and with ?clothes177=1
// (tunic / trim / trousers: dress 0 = the look's own colours, or C177's; dress n = dressVariant(look, n)).
//   SERVE=1 node tools/clothes177-census.mjs <out.json>
// Automated runtime only (headless Chromium): read from the code's data, nothing drawn.
import { launch, open } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [out] = process.argv.slice(2);
const { browser, page } = await launch({ width: 960, height: 540 });
await open(page, '?nocine');
const res = await page.evaluate(async () => {
  document.querySelector('[data-act="new"]').click(); game.testFreeze = true; game.step(0.3);
  const CH = await import('./src/game/characters.js');
  const defs = game.story.npcDefs(), was = CH.CLOTHES177.on, o = {};
  const wear = (d, on) => {
    CH.CLOTHES177.on = on;
    const c = d.colors ? { ...CH.LOOKS[d.char], ...d.colors } : d.dress ? { ...CH.LOOKS[d.char], ...CH.dressVariant(d.char, d.dress) } : { ...CH.LOOKS[d.char], ...(on ? CH.C177[d.char] : {}) };
    return [c.tunic, c.tunicTrim, c.pants].join(' ');
  };
  for (const n of Object.keys(CH.C177)) o[n] = defs.filter((d) => d.char === n).map((d) => ({ id: d.id, dress: d.colors ? 'own' : d.dress ?? 0, today: wear(d, false), switched: wear(d, true) }));
  CH.CLOTHES177.on = was;
  return o;
});
fs.writeFileSync(out, JSON.stringify(res, null, 1));
for (const [n, ps] of Object.entries(res)) {
  console.log(`== ${n} (${ps.length})`);
  for (const p of ps) console.log(`  ${p.id.padEnd(12)} dress ${String(p.dress).padEnd(4)} today ${p.today}   switched ${p.switched}${p.today === p.switched ? '  (same)' : ''}`);
}
await browser.close();
