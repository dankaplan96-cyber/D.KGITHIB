// TEXT-613 detectors over every English text file: node detect.mjs <lba3 root> [file filter] > detect.txt
// A "somebody has to"; C a chain turn that repeats its previous turn (shared 4-word run); D UI that describes itself;
// E a closing thank-you; F an item card opening shared with 2+ other cards; G a long talk turn (4+ sentences, 220+ chars);
// H a 5-word run in 4+ talk keys of different files; R a hero "Then/So" right after someone else's turn.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
const ROOT = process.argv[2], only = process.argv[3] || '';
const { STR } = await import(pathToFileURL(join(ROOT, 'src/game/i18n.js')));
const base = new Set(Object.keys(STR.en));
const owner = {};
for (const k of base) owner[k] = 'i18n.js';
const files = readdirSync(join(ROOT, 'src/game/text')).filter((f) => f.endsWith('.js')).sort();
for (const f of files) { const pre = new Set(Object.keys(STR.en)); await import(pathToFileURL(join(ROOT, 'src/game/text', f))); for (const k of Object.keys(STR.en)) if (!pre.has(k)) owner[k] = f; }
const flags = {};
const add = (k, c, note) => { const f = owner[k] || '?'; (flags[f] ||= []).push(`${c} ${k}: ${note}`); };
const txt = (k) => [].concat(STR.en[k] ?? '').join(' / ');
const isUI = (k) => /^(itd_|it_|p_|room_|mp_|map_|set_|su_|m296_|pad_|oh_|.*_obj_|.*_sub_|.*_j_|.*_toast|know_|chapter_|n_|sh_title|.*_title)/.test(k);
const words = (s) => s.toLowerCase().replace(/\{[^}]*\}/g, ' ').replace(/[^a-z' ]+/g, ' ').split(/\s+/).filter(Boolean);
const grams = (s, n) => { const w = words(s), o = new Set(); for (let i = 0; i + n <= w.length; i++) o.add(w.slice(i, i + n).join(' ')); return o; };
const STOP = /^(i don't know|i want to|there is a|on the other|at the end|the end of|out of the|one of the|in front of|to the left|i have to|you want to|it's time to|do you want|you have to)/;
const keys = Object.keys(STR.en).filter((k) => !k.startsWith('o613_'));
for (const k of keys) {
  const s = txt(k);
  if (/somebody (has|ought) to|someone has to/i.test(s)) add(k, 'A', s);
  if (/(in one place|with what each|this screen|here you can|lets you choose|this menu|this panel)/i.test(s)) add(k, 'D', s);
  if (/thank you for|thanks for/i.test(s) && !isUI(k)) add(k, 'E', s);
  if (!isUI(k) && !Array.isArray(STR.en[k])) { const n = (s.match(/[.!?](\s|$)/g) || []).length; if (n >= 4 && s.length >= 220) add(k, 'G', `${n} sentences, ${s.length} chars: ${s.slice(0, 120)}…`); }
}
// F: card openings
const open = {};
for (const k of keys.filter((k) => k.startsWith('itd_'))) { const w = words(txt(k)).slice(0, 3).join(' '); (open[w] ||= []).push(k); }
for (const [w, ks] of Object.entries(open)) if (ks.length >= 3) for (const k of ks) add(k, 'F', `"${w}…" also ${ks.filter((x) => x !== k).slice(0, 4).join(', ')}`);
// H: 5-grams across files, talk keys
const G5 = new Map();
for (const k of keys.filter((k) => !isUI(k))) for (const g of grams(txt(k), 5)) { if (STOP.test(g)) continue; if (!G5.has(g)) G5.set(g, new Set()); G5.get(g).add(k); }
for (const [g, ks] of G5) { const fs = new Set([...ks].map((k) => owner[k])); if (ks.size >= 4 && fs.size >= 3) for (const k of ks) add(k, 'H', `"${g}" in ${ks.size} keys`); }
// C, R: chains in story code
const sdir = join(ROOT, 'src/game/story');
for (const f of readdirSync(sdir).filter((f) => f.endsWith('.js'))) {
  for (const line of readFileSync(join(sdir, f), 'utf8').split('\n')) {
    const pairs = [...line.matchAll(/\[\s*'([a-z_0-9]+)'\s*,\s*'([a-zA-Z_0-9]+)'\s*\]/g)].map((m) => [m[1], m[2]]);
    for (let i = 1; i < pairs.length; i++) {
      const [sp0, k0] = pairs[i - 1], [sp1, k1] = pairs[i];
      if (!(k0 in STR.en) || !(k1 in STR.en) || k0 === k1) continue;
      const a = grams(txt(k0), 4), b = grams(txt(k1), 4), shared = [...b].filter((g) => a.has(g) && !STOP.test(g));
      if (shared.length && sp0 !== sp1) add(k1, 'C', `repeats ${k0} (${sp0}) "${shared[0]}" [${f}]`);
      if (sp1 === 'hero' && sp0 !== 'hero' && /^(Then|So)\b/.test(txt(k1))) add(k1, 'R', `${txt(k1)} [after ${k0}: ${txt(k0).slice(0, 70)}]`);
    }
  }
}
const all = ['i18n.js', ...files];
for (const f of all) {
  if (only && !f.includes(only)) continue;
  const n = Object.values(owner).filter((x) => x === f).length;
  const L = [...new Set(flags[f] || [])];
  console.log(`\n## ${f} (${n} keys, ${L.length} flags)`);
  for (const l of L.sort()) console.log('  ' + l.slice(0, 260));
}
