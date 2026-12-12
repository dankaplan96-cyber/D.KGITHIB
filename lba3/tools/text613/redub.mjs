// TEXT-613: the edited keys (those with an _o613 twin) that have a recorded voice file, with the new English words.
// node redub.mjs <lba3 root> [wave label] → markdown table rows on stdout. Reads the manifest only; runs no dub tool.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], only = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const f of readdirSync(join(ROOT, 'src/game/text')).sort()) if (f.endsWith('.js')) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const M = JSON.parse(readFileSync(join(ROOT, 'assets/voice-el/manifest.json'), 'utf8')).lines;
const names = Object.keys(M);
const rows = [], silent = [];
for (const k of Object.keys(STR.en).filter((k) => k.startsWith('o613_')).map((k) => k.slice(5)).sort()) {
  if (only && !only.has(k)) continue;
  const hits = names.filter((n) => n === k || n.startsWith(k + '-') || n.startsWith(k + '@'));
  const cur = STR.en[k];
  if (!hits.length) { silent.push(k); continue; }
  for (const n of hits) {
    const e = M[n], words = Array.isArray(cur) ? cur[e.i ?? 0] : cur;
    if (e.words === words) continue;   // (that part unchanged)
    rows.push(`| \`${n}\` | ${owner[k]} | ${e.speaker} | ${String(words).replace(/\|/g, '\\|')} |`);
  }
}
console.log(rows.join('\n'));
console.error(`voiced and changed: ${rows.length}; edited with no voice file (cards, journal, UI): ${silent.length}: ${silent.join(', ')}`);
