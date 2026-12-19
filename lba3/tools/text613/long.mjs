// talk lines with N+ sentences (not cards, journal, UI, signs): node long.mjs <root> [N] [file]
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], N = +(process.argv[3] || 4), only = process.argv[4] || '';
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const f of readdirSync(join(ROOT, 'src/game/text')).sort()) if (f.endsWith('.js')) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const UI = /^(o613_|itd_|it_|p_|room_|mp_|map_|set_|su_|m296_|pad_|oh_|know_|chapter_|n_)|_(obj|sub|j|toast|title|sign|board|read|plate|note|info)(_|$)|_j_|_toast|_sign|_board|_info|_note|_read|_plate|_card|ep_end_text/;
const sc = (s) => String(s).split(/(?<=\.\.\.|[.!?])["')]?\s+/).filter((x) => x.trim()).length;
const byFile = {};
for (const [k, v] of Object.entries(STR.en)) {
  if (UI.test(k) || Array.isArray(v) || typeof v !== 'string' || /^\(/.test(v)) continue;
  const n = sc(v); if (n < N) continue;
  (byFile[owner[k]] ||= []).push(`${n} ${k}: ${v}`);
}
for (const [f, L] of Object.entries(byFile).sort((a, b) => b[1].length - a[1].length)) {
  if (only && f !== only) { console.log(f, L.length); continue; }
  console.log(`## ${f} ${L.length}`); for (const l of L) console.log('  ' + l);
}
