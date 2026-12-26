// TEXT-613 detectors, part 2: node detect2.mjs <lba3 root> > detect2.txt
// O  three or more talk keys opening with the same four words
// J  a journal line (_j_) sharing a six-word run with a talk line (a transcript, not a note)
// M  in one literal chain, a turn sharing a content 3-word run with an EARLIER turn by another speaker
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2];
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const owner = {};
for (const k of Object.keys(STR.en)) owner[k] = 'i18n.js';
for (const f of readdirSync(join(ROOT, 'src/game/text')).filter((f) => f.endsWith('.js')).sort()) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const keys = Object.keys(STR.en).filter((k) => !k.startsWith('o613_'));
const txt = (k) => [].concat(STR.en[k] ?? '').join(' / ');
const UI = /^(itd_|it_|p_|room_|mp_|map_|set_|su_|m296_|pad_|oh_|know_|chapter_|n_|tut_|p190_how|e2_toast|sp_how)|_(obj|sub|j|toast|title|sign|board|read|plate|note|info|card)(_|$)|_j_|ep_end_text/;
const words = (s) => s.toLowerCase().replace(/\{[^}]*\}/g, ' ').replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
const SW = new Set("a an the and or but of to in on at for with by from up down it its it's is are was were be been i you he she we they me him her us them my your his our their this that these those there here what who not no so then now just all one".split(' '));
const cgrams = (s, n) => { const w = words(s), o = new Set(); for (let i = 0; i + n <= w.length; i++) { const g = w.slice(i, i + n); if (g.filter((x) => !SW.has(x)).length >= 2) o.add(g.join(' ')); } return o; };
const out = [];
// O
const op = {};
for (const k of keys.filter((k) => !UI.test(k))) for (const s of [].concat(STR.en[k])) { const w = words(String(s)).slice(0, 4); if (w.length === 4) (op[w.join(' ')] ||= new Set()).add(k); }
for (const [w, ks] of Object.entries(op)) if (ks.size >= 3) out.push(`O "${w}…" ${[...ks].map((k) => `${k}(${owner[k]})`).join(' ')}`);
// J
const talk6 = new Map();
for (const k of keys.filter((k) => !UI.test(k))) for (const g of cgrams(txt(k), 6)) { if (!talk6.has(g)) talk6.set(g, k); }
for (const k of keys.filter((k) => /_j_|^know_/.test(k))) { for (const g of cgrams(txt(k), 6)) if (talk6.has(g)) { out.push(`J ${k}(${owner[k]}) copies ${talk6.get(g)}: "${g}"`); break; } }
// M
const sdir = join(ROOT, 'src/game/story');
for (const f of readdirSync(sdir).filter((f) => f.endsWith('.js'))) {
  readFileSync(join(sdir, f), 'utf8').split('\n').forEach((line, ln) => {
    const pairs = [...line.matchAll(/\[\s*'([a-z_0-9]+)'\s*,\s*'([a-zA-Z_0-9]+)'\s*\]/g)].map((m) => [m[1], m[2]]).filter(([, k]) => k in STR.en);
    for (let i = 1; i < pairs.length; i++) for (let j = 0; j < i; j++) {
      const [s0, k0] = pairs[j], [s1, k1] = pairs[i];
      if (s0 === s1 || k0 === k1 || s0 === 'narrator' || s1 === 'narrator') continue;
      const a = cgrams(txt(k0), 3), sh = [...cgrams(txt(k1), 3)].filter((g) => a.has(g));
      if (sh.length) { out.push(`M ${k1}(${s1}) ← ${k0}(${s0}): "${sh[0]}" [${f}:${ln + 1}]`); break; }
    }
  });
}
console.log([...new Set(out)].join('\n'));
