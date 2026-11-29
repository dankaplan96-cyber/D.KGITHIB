// Guard (release 179): every ES module under src/ parses as a module. `node --check` reads .js files as CommonJS
// scripts and misses module-only errors (and a page that cannot parse one module does not boot at all: 0bb2441e's
// lightspec.js, a comment that swallowed the rest of its line). No browser, a second or two; run it first in a round.
//   node tests/module-parse.mjs
import vm from 'node:vm';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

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
console.log(`VERDICT: ${bad.length ? 'FAIL' : 'PASS'}`);
process.exit(bad.length ? 1 : 0);
