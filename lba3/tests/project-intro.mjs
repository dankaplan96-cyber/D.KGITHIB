// Guard for FEEDBACK-REGISTRY row 34, its second half (P181, the pilot tester: introduce the Project). DIALOGUE-181:
// no new scene; four lines the player meets anyway in chapter 1 carry it (docs/lba-maturity/DIALOGUE-181.md): Arthur in
// the film (the full name, it drills), Zoé at the yard's pipe step (its heat pipes), Xil at the harbour (what it promises:
// drills and pipes, for both worlds), and the harbour worker's "Every home" before them. Here, node only: each line still
// says so in English, has its Hebrew, and is still used by the game (its key named outside the text files).
//   node tests/project-intro.mjs
// Evidence: the text and the source read, not the film or the talks played.
import fs from 'node:fs';
import path from 'node:path';
import { checker, done } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const { check } = checker({ info: 'always' });
const ROOT = fileURLToPath(new URL('../src/', import.meta.url));
const files = []; (function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (f.endsWith('.js')) files.push(p); } })(ROOT);
const src = Object.fromEntries(files.map((p) => [p, fs.readFileSync(p, 'utf8')]));
const isText = (p) => /\/game\/text\//.test(p) || /\/game\/(he-text|i18n)\.js$/.test(p);
const val = (k, he) => { for (const [p, s] of Object.entries(src)) { if (he !== /\/text\/he\/|he-text\.js$/.test(p)) continue; const m = new RegExp(`\\b${k}:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`).exec(s); if (m) return m[2]; } return null; };
const used = (k) => Object.entries(src).some(([p, s]) => !isText(p) && new RegExp(`['"\`]${k}['"\`]`).test(s));
const LINES = [
  ['op_wk_1', /Every home/, 'the harbour worker in the film: heat for every home'],
  ['op_ar_2', /Sunbridge Project's drilling/, 'Arthur in the film: the full name, it drills'],
  ['t2_ask_pipe', /the Project's heat pipe/, 'Zoé at the pipe step: its heat pipes'],
  ['pr_xil_3', /Drills and pipes for the Sunbridge Project/, 'Xil at the harbour: what it promises'],
];
for (const [k, re, what] of LINES) {
  const en = val(k, false), he = val(k, true);
  check(`${k} (${what}): says so in English, has Hebrew, the game uses it`, !!en && re.test(en) && !!he && used(k), { en, he: he && he.slice(0, 60), used: used(k) });
}
process.exit(done());
