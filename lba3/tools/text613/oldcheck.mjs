// ?text613=old: every edited key shows its old words again (EN and HE); default: the new words.
// node oldcheck.mjs <lba3 root> [old]
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], OLD = process.argv[3] === 'old';
if (OLD) globalThis.location = { search: '?text613=old' };
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
for (const f of readdirSync(join(ROOT, 'src/game/text')).sort()) if (f.endsWith('.js')) await import(pathToFileURL(join(ROOT, 'src/game/text', f)));
let bad = 0, n = 0;
for (const L of ['en', 'he']) for (const k of Object.keys(STR[L])) {
  if (!k.startsWith('o613_')) continue;
  n++;
  const base = k.slice(5), same = JSON.stringify(STR[L][base]) === JSON.stringify(STR[L][k]);
  if (OLD ? !same : same) { bad++; console.log('MISMATCH', L, base); }
}
console.log(`${OLD ? 'old' : 'new'}: ${n} o613_ keys, ${bad} wrong`);
process.exit(bad ? 1 : 0);
