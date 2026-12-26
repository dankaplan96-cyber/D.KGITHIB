// per text file: keys, edited keys (with an o613_ twin), the edited keys: node cover.mjs <root>
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const k of Object.keys(STR.en)) owner[k] = 'i18n.js';
const files = readdirSync(join(ROOT, 'src/game/text')).filter((f) => f.endsWith('.js')).sort();
for (const f of files) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const out = {};
for (const [k, f] of Object.entries(owner)) { const o = (out[f] ||= { n: 0, ed: [] }); if (k.startsWith('o613_')) { o.ed.push(k.slice(5)); continue; } o.n++; }
for (const f of ['i18n.js', ...files]) { const o = out[f] || { n: 0, ed: [] }; console.log(`${f}\t${o.n}\t${o.ed.length}\t${o.ed.join(' ')}`); }
