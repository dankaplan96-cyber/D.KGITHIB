// print every literal chain ([['speaker','key'], ...]) in story files with its English, for reading scenes in order
// node chains.mjs <lba3 root> <story file substring> [minTurns]
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], pat = process.argv[3] || '', MIN = +(process.argv[4] || 3);
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
for (const f of readdirSync(join(ROOT, 'src/game/text')).sort()) if (f.endsWith('.js')) await import(pathToFileURL(join(ROOT, 'src/game/text', f)));
const dir = join(ROOT, 'src/game/story');
for (const f of readdirSync(dir).sort()) {
  if (!f.endsWith('.js') || !f.includes(pat)) continue;
  const src = readFileSync(join(dir, f), 'utf8').split('\n');
  src.forEach((line, i) => {
    const pairs = [...line.matchAll(/\[\s*'([a-z_0-9]+)'\s*,\s*'([a-zA-Z_0-9]+)'\s*\]/g)];
    if (pairs.length < MIN) return;
    console.log(`\n== ${f}:${i + 1}`);
    for (const [, sp, k] of pairs) { const v = STR.en[k]; console.log(`  ${sp.padEnd(12)} ${k.padEnd(22)} ${v === undefined ? '??' : [].concat(v).join(' / ')}`); }
  });
}
