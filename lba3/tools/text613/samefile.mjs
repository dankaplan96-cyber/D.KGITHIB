// within one text file: talk keys of different stems sharing a content 4-word run (two people, same words)
// node samefile.mjs <root> > samefile.txt
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const f of readdirSync(join(ROOT, 'src/game/text')).filter((f) => f.endsWith('.js')).sort()) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const UI = /^(o613_|itd_|it_|p_|room_|mp_|map_|set_|su_|m296_|pad_|oh_|know_|chapter_|n_|tut_|p190_how|e2_toast|sp_how)|_(obj|sub|j|toast|title|sign|board|read|plate|note|info|card)(_|$)|_j_|ep_end_text|^(dl|cs|w)_(post|board|survey|sign|door)/;
const words = (s) => s.toLowerCase().replace(/\{[^}]*\}/g, ' ').replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
const SW = new Set("a an the and or but of to in on at for with by from up down it its it's is are was were be been i you he she we they me him her us them my your his our their this that these those there here what who not no so then now just all one i'm you're it's don't".split(' '));
const stem = (k) => k.replace(/^idle_/, '').replace(/(_(dry|wet|steam|late|home|after|evac|crisis|council|network|net|mid|pre|post|done|again|wait|[0-9a-z]?[0-9]+[a-z]?|b|c|x|h|l|alt|old|new|back|any|all|first|end|evacuation))+$/, '');
const byFile = {};
for (const k of Object.keys(STR.en)) { if (UI.test(k)) continue; (byFile[owner[k]] ||= []).push(k); }
for (const [f, ks] of Object.entries(byFile)) {
  const G = new Map();
  for (const k of ks) for (const s of [].concat(STR.en[k])) { const w = words(String(s)); for (let i = 0; i + 4 <= w.length; i++) { const g = w.slice(i, i + 4); if (g.filter((x) => !SW.has(x)).length < 2) continue; const key = g.join(' '); if (!G.has(key)) G.set(key, new Set()); G.get(key).add(k); } }
  const hits = [];
  for (const [g, set] of G) { const st = new Set([...set].map(stem)); if (st.size >= 2) hits.push(`"${g}": ${[...set].join(' ')}`); }
  if (hits.length) { console.log(`## ${f} ${hits.length}`); for (const h of hits.slice(0, 40)) console.log('  ' + h.slice(0, 220)); }
}
