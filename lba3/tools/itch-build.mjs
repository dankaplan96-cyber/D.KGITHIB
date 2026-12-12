// Packs the game for itch.io as one HTML5 zip (the closed pilot, PILOT.md): the files the web version loads
// (tools/game-files.mjs), with all of src/ packed into one module (tools/bundle-artifact.mjs), so the zip stays far
// under itch's file-count limit. The page is index.html as it is (itch serves any file type, so the geometry bake
// keeps its own name, as in the desktop app), with the bundled Rubik font when it is there.
// (LOAD-613: the bundle is the leaner one, --itch, tools/lean-bundle.mjs: comments between code and the Hebrew text out;
//  and the geometry bake also ships reordered as assets/bake.pack, src/engine/bakepack.js)
//   node tools/itch-build.mjs [out.zip]        (needs tools/node_modules with rollup, as for publishing; and `zip`)
import { cpSync, mkdirSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const OUTZIP = process.argv[2] || join(ROOT, 'awakening-itch.zip');
const OUT = join(tmpdir(), 'lba3-itch-' + process.pid);
const { gameFiles } = await import(new URL('./game-files.mjs', import.meta.url));
rmSync(OUT, { recursive: true, force: true });
let n = 0, bytes = 0;
const put = (from, to) => { const d = join(OUT, to); mkdirSync(dirname(d), { recursive: true }); cpSync(from, d); n++; bytes += statSync(from).size; };
for (const [, src] of Object.entries(gameFiles())) {
  if (src.startsWith('src/') && src !== 'src/build-stamp.js') continue;   // (packed into src/main.js below)
  put(join(ROOT, src), src);
}
// the code: one module at src/main.js (three.js stays in vendor/, through the page's import map)
mkdirSync(join(OUT, 'src'), { recursive: true });
// the build's own time (title screen, pause menu, the newer-version check): stamped into src/build-stamp.js BEFORE
// bundling (the bundle inlines it; a stamp written only next to the bundle made the game call itself out of date),
// then the file put back as it was
const STAMP = join(ROOT, 'src/build-stamp.js'), stampWas = readFileSync(STAMP, 'utf-8');
writeFileSync(STAMP, stampWas.replace(/BUILT = '[^']*'/, `BUILT = '${new Date().toISOString().slice(0, 19)}Z'`));
try {
  execFileSync('node', [join(ROOT, 'tools/bundle-artifact.mjs'), join(OUT, 'src/main.js'), '--itch'], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
  cpSync(STAMP, join(OUT, 'src/build-stamp.js'));
} finally { writeFileSync(STAMP, stampWas); }
n++; bytes += statSync(join(OUT, 'src/main.js')).size;

let html = readFileSync(join(ROOT, 'index.html'), 'utf-8');
if (existsSync(join(ROOT, 'assets', 'fonts', 'rubik.css'))) {
  html = html.replace(/<link rel="preconnect"[^>]*>\s*/g, '').replace(/<link href="https:\/\/fonts\.googleapis\.com[^>]*>/, '<link rel="stylesheet" href="assets/fonts/rubik.css">');
}
// LOAD-613: the geometry bake also as assets/bake.pack (src/engine/bakepack.js: reordered to download ~40 % smaller
// gzipped), checked to give back bake.bin byte for byte before it ships; the page names it (window.LBA_BAKE_PACK) and the
// game tries it first. bake.bin stays in the package (`?load613=old`, and the fallback)
const { packBake, unpackBake } = await import(new URL('../src/engine/bakepack.js', import.meta.url));
const bakeBin = new Uint8Array(readFileSync(join(ROOT, 'assets/bake.bin'))), bakePack = packBake(bakeBin);
const bakeBack = new Uint8Array(unpackBake(bakePack.slice().buffer));
if (bakeBack.length !== bakeBin.length || !bakeBack.every((v, i) => v === bakeBin[i])) throw new Error('bake.pack does not give back bake.bin: not shipped, build stopped');
writeFileSync(join(OUT, 'assets/bake.pack'), bakePack); n++; bytes += bakePack.length;
// the pilot is English only (the user, 27.11): the language row hidden, the game held to English
html = html.replace('<head>', `<head><script>window.LBA_EN_ONLY = true; window.LBA_BAKE_PACK = 'assets/bake.pack';</script><style>.set-row[data-hint=lang]{display:none !important}</style>`);
writeFileSync(join(OUT, 'index.html'), html); n++;
put(join(ROOT, 'THIRD-PARTY-NOTICES.txt'), 'THIRD-PARTY-NOTICES.txt');
rmSync(OUTZIP, { force: true });
// (index.html first and no directory entries: itch.io's upload check looks for index.html at the zip's top)
execFileSync('zip', ['-q', '-X', '-D', OUTZIP, 'index.html'], { cwd: OUT });
execFileSync('zip', ['-q', '-X', '-D', '-r', OUTZIP, '.', '-x', 'index.html'], { cwd: OUT });
rmSync(OUT, { recursive: true, force: true });
console.log(`${OUTZIP}: ${n} files, ${(bytes / 1048576).toFixed(1)} MB before zip, ${(statSync(OUTZIP).size / 1048576).toFixed(1)} MB zipped`);
