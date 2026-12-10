// DUB-ALL (30.11): the runtime side of the audit. The suites run with UNDUBBED=<file> (tests/lib/boot.mjs: voice.js's
// window.__undubbed record, one JSON line per line voiced with no dubbed file); this reads those files and sorts what
// was heard into
//   - dubbed after all (a file exists now, or the line was heard before the manifest came in: 'early');
//   - static: the collection (dub.mjs collect(), every chapter and the side files) already has it: it will be rendered;
//   - runtime only: the static scan missed it (a key built at run time, a speaker decided by data). With --write those
//     go into tools/voices/dub-lines.json `lines` ({ ch, id, key }), so the next `dub` renders them;
//   - no key: words the English text does not hold whole (a placeholder filled in, two lines joined): not dubbable.
//   node tools/voices/dub-heard.mjs <file.jsonl> [more.jsonl ...] [--write] [--ch <chapter for new lines>]
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { LBA3, collect, CHAPTERS, readManifest, lineKey, text, speakerOf } from './dub.mjs';

const args = process.argv.slice(2), files = args.filter((a) => !a.startsWith('--') && existsSync(a));
const write = args.includes('--write');
const E = (await text()).en;
const M = readManifest();
const dubbed = new Set(Object.values(M.lines).map((e) => lineKey(e.speaker, e.words)));
const { lines, staged } = await collect(Object.keys(CHAPTERS));
const known = new Set(lines.map((e) => lineKey(e.speaker, e.words)));
// (DUBMAP-283: a shared line is filed under its cast voice, '@<voice>', and heard from a resident of that voice: known
//  and dubbed under the resident's own id too)
for (const e of lines) for (const id of e.shared || []) known.add(lineKey(speakerOf('n_' + id)?.id || id, e.words));
for (const [id, sv] of Object.entries(M.sharedVoice || {})) for (const e of Object.values(M.lines)) if (e.speaker === sv) dubbed.add(lineKey(id, e.words));
const stagedK = new Set(staged.map((e) => lineKey(e.speaker, e.words)));
const rev = new Map();
for (const [k, v] of Object.entries(E)) for (const s of [].concat(v)) if (typeof s === 'string' && !rev.has(s.replace(/\s+/g, ' ').trim().toLowerCase())) rev.set(s.replace(/\s+/g, ' ').trim().toLowerCase(), k);
const heard = new Map();
for (const f of files) for (const l of readFileSync(f, 'utf8').split('\n')) {
  if (!l.trim()) continue;
  let e; try { e = JSON.parse(l); } catch { continue; }
  const k = lineKey(e.speaker, e.words);
  if (!heard.has(k)) heard.set(k, { ...e, suites: new Set() });
  heard.get(k).suites.add(e.suite);
}
const out = { dubbed: [], static: [], staged: [], runtime: [], nokey: [] };
for (const [k, e] of heard) {
  const words = e.words.replace(/\s+/g, ' ').trim().toLowerCase();
  if (dubbed.has(k)) out.dubbed.push(e);
  else if (known.has(k)) out.static.push(e);
  else if (stagedK.has(k)) out.staged.push(e);
  else if (rev.has(words)) out.runtime.push({ ...e, key: rev.get(words) });
  else out.nokey.push(e);
}
const sum = (a) => a.reduce((s, e) => s + e.words.length, 0);
for (const [n, a] of Object.entries(out)) console.log(`${n}: ${a.length} lines, ${sum(a)} characters`);
for (const e of out.runtime) console.log(`  runtime\t${e.speaker}\t${e.key}\t${[...e.suites].join(',')}\t${e.words.slice(0, 90)}`);
for (const e of out.nokey) console.log(`  no key\t${e.speaker}\t${e.how}\t${[...e.suites].join(',')}\t${e.words.slice(0, 90)}`);
if (write && out.runtime.length) {
  const F = join(LBA3, 'tools/voices/dub-lines.json'), J = JSON.parse(readFileSync(F, 'utf8'));
  const has = new Set(J.lines.map((x) => x.id + '|' + x.key));
  const ch = args.includes('--ch') ? args[args.indexOf('--ch') + 1] : 'well';
  let n = 0;
  for (const e of out.runtime) {
    // (the id the speaker is named by: the name key's id; voice.js resolves radio and aliases to the same speaker)
    const id = (e.name || 'n_' + e.speaker).replace(/^n_/, '');
    if (!speakerOf('n_' + id) || has.has(id + '|' + e.key)) continue;
    J.lines.push({ ch: e.ch || ch, id, key: e.key, heard: 'DUB-ALL' }); has.add(id + '|' + e.key); n++;
  }
  writeFileSync(F, JSON.stringify(J, null, 1) + '\n');
  console.log(`wrote ${n} lines to dub-lines.json`);
}
