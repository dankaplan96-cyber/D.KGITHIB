// Guard (release 179): every ES module under src/ parses as a module. `node --check` reads .js files as CommonJS
// scripts and misses module-only errors (and a page that cannot parse one module does not boot at all: 0bb2441e's
// lightspec.js, a comment that swallowed the rest of its line). No browser, a second or two; run it first in a round.
// PATHBITS-2412 (row 504): and no line under src/ has lost code to a comment put in its middle (tests/lib/commentcode.mjs;
// a comment that is meant to hold code goes in its ACCEPTED list, with the reason).
//   node tests/module-parse.mjs
import vm from 'node:vm';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { swallowed, codeAt } from './lib/commentcode.mjs';

if (!vm.SourceTextModule) {
  // (vm.SourceTextModule needs --experimental-vm-modules: run again with it)
  const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', fileURLToPath(import.meta.url)], { stdio: 'inherit' });
  process.exit(r.status ?? 1);
}
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : /\.m?js$/.test(f) ? [p] : []; });
const files = walk(join(ROOT, 'src')), bad = [];
for (const f of files) {
  try { new vm.SourceTextModule(readFileSync(f, 'utf8'), { identifier: f }); } catch (e) { bad.push(`${relative(ROOT, f)}: ${e.message}`); }
}
console.log(`${bad.length ? 'FAIL' : 'PASS'} every module under src/ parses as an ES module (${files.length} files)${bad.length ? '' : ''}`);
for (const b of bad) console.log('  ' + b);
// the guard on itself first: the line that lost Citadel's tufts is found, a note that names code is not
const known = !!codeAt('(EDGELIP-1612: no lip) why.pebbles = put(still(geoPeb, pebs), pebs);') && !codeAt('(kept: put(geo, list) lays them, the walk is free;)') && !codeAt('enemies being pushed back by a jet: { e, x, z (unit), left (m) }');
const lost = swallowed(files.map((f) => [relative(join(ROOT, 'src'), f).replace(/\\/g, '/'), readFileSync(f, 'utf8')])), ok = known && lost.looked > 1000 && !lost.bad.length && !lost.stale.length;
console.log(`${ok ? 'PASS' : 'FAIL'} no code behind a comment in the middle of a line (${lost.looked} comments behind code)`);
for (const b of [...(known ? [] : ['the guard no longer finds the known case']), ...lost.bad, ...lost.stale]) console.log('  ' + b);
console.log(`VERDICT: ${bad.length || !ok ? 'FAIL' : 'PASS'}`);
process.exit(bad.length || !ok ? 1 : 0);
