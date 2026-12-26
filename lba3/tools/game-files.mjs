// Every file the game loads, as { published path: source path } (for publishing and for the desktop app).
//   node tools/game-files.mjs > files.json
//
// Follows the ES-module imports from src/main.js (relative paths, 'three' and 'three/addons/...', including
// three's own relative imports such as build/three.core.min.js), then adds what is fetched at run time:
// the stylesheet, the bundled Rubik font (index.html links assets/fonts/rubik.css since R8), the character models, LBA1's room layouts, the music, the voices' phrase banks (assets/voice) and the geometry bake (published as assets/bake.wasm,
// because artifact hosting serves only web media types; the published page sets window.LBA_BAKE_URL).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, normalize, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SPEC = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"\n]+)['"]/g;

function resolve(spec, here) {
  if (spec === 'three') return 'vendor/three/build/three.module.min.js';
  if (spec.startsWith('three/addons/')) return 'vendor/three/addons/' + spec.slice('three/addons/'.length);
  if (spec.startsWith('./') || spec.startsWith('../')) return posix.normalize(posix.join(posix.dirname(here), spec));
  return null;
}
const list = (dir, re) => existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => re.test(f)).sort().map((f) => `${dir}/${f}`) : [];
// VOICE-PACKS (release 179): the dubbed voices ship as the packs their manifest names (tools/voices/pack.mjs), not one
// file per line (522 files: past the artifact's 512 alone). The line files stay in the repository: dev servers and the
// tests use them, and the game falls back to them where a pack fails. A manifest without packs ships the line files.
function voiceEl() {
  const dir = 'assets/voice-el', mf = join(ROOT, dir, 'manifest.json');
  if (!existsSync(mf)) return [];
  const packs = JSON.parse(readFileSync(mf, 'utf-8')).packs?.files;
  if (!packs) return list(dir, /\.(mp3|json)$/);
  const files = Object.values(packs).map((p) => `${dir}/${p.file}`);
  for (const f of files) if (!existsSync(join(ROOT, f))) throw new Error('missing voice pack: ' + f + ' (run node tools/voices/pack.mjs)');
  return [`${dir}/manifest.json`, ...files.sort()];
}

export function gameFiles() {
  const files = {}, todo = ['src/main.js'], seen = new Set();
  while (todo.length) {
    const p = todo.pop();
    if (seen.has(p)) continue;
    seen.add(p);
    if (!existsSync(join(ROOT, p))) throw new Error('missing module: ' + p);
    files[p] = p;
    for (const m of readFileSync(join(ROOT, p), 'utf-8').matchAll(SPEC)) { const r = resolve(m[1], p); if (r) todo.push(r); }
  }
  for (const p of [...list('css', /\.css$/), ...list('assets/fonts', /\.(css|woff2|txt)$/), ...list('assets/poly', /\.json$/), ...list('assets/tex2612', /\.webp$/), ...list('assets/lba1', /\.json$/), ...list('assets/lba2/islands', /\.json$/), ...list('assets/music', /\.mp3$/), 'assets/music/manifest.json', ...list('assets/voice', /\.(ogg|json)$/), ...list('assets/voice2', /\.(ogg|json)$/), ...voiceEl(),   // (P170: the real English voices, tools/voices/dub.mjs; VOICE-PACKS: as packs)
   // (RELEASE-AUDIT-v96 A-2: the Expressive banks; without them every desktop build fell back to Classic)
 'src/boot/globe2412.js', 'assets/globe2412.json',   // (TITLE-2412: the loading globe, loaded by the page itself)
 'assets/ui-load109-1.jpg', 'assets/ui-load109-2.jpg', 'assets/ui-load109-3.jpg', 'assets/ui-load109-4.jpg', 'assets/ui-load109-5.jpg']) files[p] = p;
  files['assets/bake.wasm'] = 'assets/bake.bin';
  return Object.fromEntries(Object.entries(files).sort());
}

if (process.argv[1] && normalize(process.argv[1]) === normalize(fileURLToPath(import.meta.url))) {
  const f = gameFiles();
  process.stdout.write(JSON.stringify(f, null, 0) + '\n');
  const mb = Object.values(f).reduce((a, p) => a + statSync(join(ROOT, p)).size, 0) / 1e6;
  process.stderr.write(`${Object.keys(f).length} files, ${mb.toFixed(1)} MB\n`);
}
