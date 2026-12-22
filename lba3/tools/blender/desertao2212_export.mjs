// DESERTAO-2212, step 1 of 2: the pieces to shade, as the running game builds them (src/game/aobake.js), to one JSON.
//   SERVE=1 node tools/blender/desertao2212_export.mjs <out.json, outside the repo>          (from lba3/)
//   blender -b --factory-startup -P tools/blender/desertao2212_bake.py -- <out.json> [<report.json>]   (step 2: writes src/game/desertao2212data.js)
import fs from 'node:fs';
import { launch, open, menu } from '../../tests/lib/boot.mjs';
const save = JSON.parse(fs.readFileSync(new URL('../../tests/fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const sets = [];
for (const q of ['&hachouse2212=old', '']) {   // (the courtyard alone, and with the two houses)
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => { globalThis.__AO = {}; globalThis.__AO_REC = (s) => { globalThis.__AO[s.id] = s; }; });
await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
await ev(async () => { await game.regions.buildAsync(['desert'], 'export'); });
const now = await ev(() => Object.values(globalThis.__AO)); sets.push(...now);
for (const s of now) for (const i of s.items) console.log(s.id, i.key, i.pos.length / 3, 'points', i.idx.length / 3, 'triangles, built as', i.was);
console.log(await ev(() => { const { solids, floors, ...r } = game.rooms.desert.hac; return JSON.stringify(r.ao); }));
await browser.close();
}
fs.writeFileSync(process.argv[2], JSON.stringify(sets));
