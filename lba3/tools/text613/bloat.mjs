// talk lines over N characters (default 200), not cards/journal/UI/notes/signs/narration in brackets: node bloat.mjs <root> [N]
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], N = +(process.argv[3] || 200);
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const f of readdirSync(join(ROOT, 'src/game/text')).filter((f) => f.endsWith('.js')).sort()) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const UI = /^(o613_|itd_|it_|p_|room_|mp_|map_|set_|su_|m296_|pad_|oh_|know_|chapter_|n_|tut_|ct_|q_|bench_|fit_|boot_)|_(obj|sub|j|toast|title|sign|board|read|plate|note|info|card|h|hint|look)(_|$|\d)|_j_|ep_end_text|_look|_read|_note|_sign|_board|_plate|_card|_log|_cab_|_book|_reg/;
const rows = [];
for (const [k, v] of Object.entries(STR.en)) {
  if (UI.test(k) || typeof v !== 'string' || /^\(/.test(v) || /^[A-Z ·.:'0-9-]{12,}/.test(v)) continue;
  if (v.length >= N) rows.push([owner[k], k, v]);
}
rows.sort((a, b) => (a[0] > b[0] ? 1 : -1));
const per = {};
for (const [f] of rows) per[f] = (per[f] || 0) + 1;
console.log(rows.length, JSON.stringify(per));
for (const [f, k, v] of rows) console.log(`${f} ${k} (${v.length}): ${v}`);
