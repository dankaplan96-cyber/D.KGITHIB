// GLEB-613 guard (offline, node): every objective Gleb can name has a whole line for the dub tool, and its words are
// the words the game asks for, in English and from a Hebrew screen.
//   node tests/gleb613.mjs
// Checks:
//   1. the dub tool's lines (tools/voices/dub.mjs gleb613Lines) cover every objective key the story's chapter files
//      name, except those with words filled in at run time beyond a counter (listed);
//   2. for each, the game's words (npcs179.js glebTalk: glebObj of the HUD's html, ch.goal(key, { n }) plus a ◆ step)
//      in English are exactly the tool's words, whatever the counter;
//   3. the same objective on a Hebrew screen is voiced from those English words (i18n.js spoken()), counter or not;
//   4. the voice lookup prefers the whole line and keeps the lead for the rest (voice.js dubOf/leadOf, read from the
//      source: its order).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LBA3 = join(dirname(fileURLToPath(import.meta.url)), '..');
const D = await import(join(LBA3, 'tools/voices/dub.mjs'));
const { glebObj } = await import(join(LBA3, 'src/game/story/gleb613.js'));
const I = await import(join(LBA3, 'src/game/i18n.js'));
const E = (await D.text()).en;
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) pass++; else { fail++; console.log('FAIL ' + m); } };

const L = D.gleb613Lines(E);
const got = new Set(L.map((x) => x.obj));
// (1) every objective key named in story code
const used = new Set();
for (const f of D.srcFiles('src/game')) {
  if (f.includes('/text/') || f.endsWith('he-text.js')) continue;
  for (const m of readFileSync(join(LBA3, f), 'utf8').matchAll(/'([a-z0-9]+(?:_[a-z0-9]+)*_obj(?:_[a-z0-9]+)*)'/g)) if (typeof E[m[1]] === 'string') used.add(m[1]);
}
const dynamic = [...used].filter((k) => /[{}]/.test(glebObj(E[k])));
const missing = [...used].filter((k) => !got.has(k) && !dynamic.includes(k));
ok(missing.length === 0, 'objectives with no whole line: ' + missing.join(' '));
console.log(`lines: ${L.length}; objectives in the code: ${used.size}; left to the lead (filled in at run time): ${dynamic.join(' ') || 'none'}`);

// (2) English: the game's words are the tool's
const goal = (k, n) => `<b>${String(E[k]).split('{n}').join(String(n))}</b><span class="s ok">◆ a step</span>`;
let bad2 = 0;
for (const x of L) {
  const k = x.obj;
  for (const n of [0, 2]) {
    const words = String(E.gl_nudge).split('{obj}').join(glebObj(goal(k, n)));
    if (words !== E[x.key]) { bad2++; if (bad2 < 5) console.log('FAIL en ' + k + ': ' + JSON.stringify(words) + ' vs ' + JSON.stringify(E[x.key])); }
  }
}
ok(bad2 === 0, `English words differ from the recorded ones (${bad2})`);

// (3) Hebrew screen: voiced from the same English words
I.setLang('he');
let bad3 = 0, he = 0;
for (const x of L) {
  const k = x.obj, h = I.STR.he[k];
  if (typeof h !== 'string') continue;
  he++;
  const html = `<b>${I.t(k, { n: 2 })}</b><span class="s">◆ x</span>`;
  const line = I.t('gl_nudge', { obj: glebObj(html) });
  const en = I.spoken(line);
  if (en !== E[x.key]) { bad3++; if (bad3 < 5) console.log('FAIL he ' + k + ': ' + JSON.stringify(en)); }
}
I.setLang('en');
ok(he > 100 && bad3 === 0, `Hebrew objectives not voiced from the English (${bad3} of ${he})`);

// (4) the lookup order in voice.js
const V = readFileSync(join(LBA3, 'src/engine/voice.js'), 'utf8');
ok(/return leadOf\(v, w, true\) \|\| DUB_IDX\.get\(dubKey\(v\.id, w\)\)[^\n]*\|\| leadOf\(v, w\) \|\| null;/.test(V), 'voice.js dubOf: the whole line first, the lead after');
const N = readFileSync(join(LBA3, 'src/game/story/npcs179.js'), 'utf8');
ok(/const obj = glebObj\(this\.story\.objective\?\.\(\)\)/.test(N), 'npcs179.js glebTalk builds its words with glebObj');

console.log(`functional: ${pass} passed, ${fail} failed`);
console.log('VERDICT: ' + (fail ? 'FAIL' : 'PASS'));
process.exit(fail ? 1 : 0);
