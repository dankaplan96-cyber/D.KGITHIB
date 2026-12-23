// KITZIP-2312 (node, no browser): every packed kit in assets/poly comes out of src/game/kitzip.js as the kit the Blender
// scripts wrote, to the last byte (its print is in the file, `sha`), and the arrays the game takes are those same bytes.
//   node tests/kitzip2312.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { unzipKit } from '../src/game/kitzip.js';
import { sha } from '../tools/kit-zip.mjs';
const DIR = new URL('../assets/poly/', import.meta.url); let bad = 0, n = 0;
const check = (name, ok, more = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${more}`); };
for (const f of readdirSync(DIR).filter((q) => q.endsWith('.json'))) {
  const text = readFileSync(new URL(f, DIR), 'utf8'); if (!text.startsWith('{"z":')) continue; n++;
  const plain = await unzipKit(JSON.parse(text), true), game = await unzipKit(JSON.parse(text));
  check(`${f}: the plain kit again`, sha(plain) === JSON.parse(text).sha, `${(text.length / 1024).toFixed(0)} KB for ${(JSON.stringify(plain).length / 1024).toFixed(0)}`);
  let slots = 0, wrong = [];
  for (const [p, P] of Object.entries(plain.pieces)) for (const [k, s] of Object.entries(P.slots)) { slots++; const g = game.pieces[p].slots[k];
    for (const a of ['p', 'q', 'c', 'i', 'a', 'u']) if ((a in s) !== (a in g) || (a in s && Buffer.compare(Buffer.from(s[a], 'base64'), Buffer.from(g[a].buffer)))) wrong.push(`${p}.${k}.${a}`); }
  for (const [i, r] of (plain.ring || []).entries()) for (const [j, v] of r.entries()) { const g = game.ring[i][j]; if (g instanceof Uint8Array ? Buffer.compare(Buffer.from(v, 'base64'), Buffer.from(g)) : g !== v) wrong.push(`ring ${i}/${j}`); }
  check(`${f}: the game's arrays the same bytes`, slots > 0 && !wrong.length, `${slots} slots ${wrong.slice(0, 5)}`);
}
check('the packed kits are there', n >= 2, `${n}`);
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
