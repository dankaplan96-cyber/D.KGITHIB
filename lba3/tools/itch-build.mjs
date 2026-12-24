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
const { LEAVE_OUT, leftOut } = await import(new URL('./itch-leave-out.mjs', import.meta.url));   // (PKGCUT-2312)
rmSync(OUT, { recursive: true, force: true });
let n = 0, bytes = 0;
const put = (from, to) => { const d = join(OUT, to); mkdirSync(dirname(d), { recursive: true }); cpSync(from, d); n++; bytes += statSync(from).size; };
// ITCH-SIZE (17.12: v242/v243 were 504.8 MB unpacked and itch refused them, "Extracted zip too large (max 500.00 MB)"):
// the itch zip only (the repository's files stay as they are):
//   - the models (assets/poly/*.json) written without their whitespace (the same data, ~16 MB less);
//   - the geometry bake ships as assets/bake.pack alone (bake.bin was its fallback; without it a failed pack sculpts);
//   - the music re-encoded at 96 kbps stereo (was 112; ~6 MB less) where ffmpeg is there;
//   - the dubbed voices at 56 kbps mono (were 64; ~30 MB less), the packs and their index re-made to match;
//   - the build stops when the unpacked game passes MAX_MB, so a zip itch would refuse is never pushed.
const MAX_MB = 470;
const VOICE_KBPS = 56;   // (the voices' bitrate in the itch zip; 0: as they are)
const putText = (from, to, text) => { const d = join(OUT, to); mkdirSync(dirname(d), { recursive: true }); writeFileSync(d, text); n++; bytes += Buffer.byteLength(text); };
let cut = 0;
let ffmpeg = false;
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); ffmpeg = true; } catch { console.warn('itch-build: no ffmpeg, the music ships as it is'); }
for (const [, src] of Object.entries(gameFiles())) {
  if (src.startsWith('src/') && src !== 'src/build-stamp.js') continue;   // (packed into src/main.js below)
  if (src === 'assets/bake.bin') continue;   // (ITCH-SIZE: bake.pack below)
  { const r = leftOut(src); if (r) { r.n = (r.n || 0) + 1; cut += statSync(join(ROOT, src)).size; continue; } }   // (PKGCUT-2312: asked for only with an ?…=old switch)
  if (src.startsWith('assets/poly/') && src.endsWith('.json')) { putText(join(ROOT, src), src, JSON.stringify(JSON.parse(readFileSync(join(ROOT, src), 'utf-8')))); continue; }
  if (ffmpeg && src.startsWith('assets/music/') && src.endsWith('.mp3')) {
    const d = join(OUT, src); mkdirSync(dirname(d), { recursive: true });
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(ROOT, src), '-map', '0:a', '-map_metadata', '0', '-c:a', 'libmp3lame', '-b:a', '96k', d]);
    if (statSync(d).size >= statSync(join(ROOT, src)).size) cpSync(join(ROOT, src), d);   // (never larger than it was)
    n++; bytes += statSync(d).size; continue;
  }
  if (ffmpeg && VOICE_KBPS && src.startsWith('assets/voice-el/')) continue;   // (ITCH-SIZE: the packs re-made below)
  put(join(ROOT, src), src);
}
for (const r of LEAVE_OUT) if (!r.n) throw new Error(`PKGCUT-2312: ${r.re} matches no file: the list (tools/itch-leave-out.mjs) is out of date`);
console.log(`itch-build: left out ${LEAVE_OUT.reduce((a, r) => a + r.n, 0)} files only an ?…=old switch asks for, ${(cut / 1048576).toFixed(1)} MB as they lie in the repository`);
// ITCH-SIZE: the dubbed voices re-encoded at VOICE_KBPS mono (they are 64), each line on its own as in the repository's
// packs (tools/voices/pack.mjs: a pack is its lines' mp3 files back to back), the packs written again line by line in
// the same order and the index (manifest.json packs.files[].bytes, packs.at[].o/.n) set to the new bytes, so the game
// slices them as before. Only the itch zip: the repository's packs and the other builds stay at 64.
if (ffmpeg && VOICE_KBPS) {
  const VD = 'assets/voice-el', man = JSON.parse(readFileSync(join(ROOT, VD, 'manifest.json'), 'utf-8'));
  const byPack = {};
  for (const [line, a] of Object.entries(man.packs.at)) (byPack[a.p] ??= []).push([line, a]);
  for (const lines of Object.values(byPack)) lines.sort((x, y) => x[1].o - y[1].o);   // (in the pack's own order, before the jobs are made: res[] follows it)
  const tmp = join(OUT, '.voice-tmp'); mkdirSync(tmp, { recursive: true });
  const { spawn } = await import('node:child_process');
  const enc = (from, to) => new Promise((ok, no) => { const p = spawn('ffmpeg', ['-v', 'error', '-y', '-i', from, '-map', '0:a', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-b:a', VOICE_KBPS + 'k', '-ac', '1', to]); p.on('error', no); p.on('close', (c) => (c ? no(new Error('ffmpeg ' + from)) : ok())); });
  const jobs = [];
  for (const lines of Object.values(byPack)) for (const [line, a] of lines) {
    const own = join(ROOT, VD, man.lines[line]?.file || line + '.mp3');
    // (a line file missing or not the one packed: its packed bytes as they are)
    jobs.push(async () => {
      const out = join(tmp, line.replace(/[^\w@.-]/g, '_') + '.mp3');
      let same = false;
      try { same = existsSync(own) && statSync(own).size === a.n; } catch {}
      if (same) { try { await enc(own, out); if (statSync(out).size < a.n) return out; } catch {} }
      return null;
    });
  }
  const res = new Array(jobs.length); let next = 0;
  await Promise.all(Array.from({ length: 8 }, async () => { while (next < jobs.length) { const i = next++; res[i] = await jobs[i](); } }));
  let j = 0, before = 0, after = 0;
  for (const [id, lines] of Object.entries(byPack)) {
    const f = man.packs.files[id], old = readFileSync(join(ROOT, VD, f.file)), parts = [];
    let o = 0;
    for (const [, a] of lines) {
      const re = res[j++], buf = re ? readFileSync(re) : old.subarray(a.o, a.o + a.n);
      a.o = o; a.n = buf.length; o += buf.length; parts.push(buf);
    }
    const pack = Buffer.concat(parts);
    before += old.length; after += pack.length;
    f.bytes = pack.length;
    mkdirSync(join(OUT, VD), { recursive: true });
    writeFileSync(join(OUT, VD, f.file), pack); n++; bytes += pack.length;
  }
  rmSync(tmp, { recursive: true, force: true });
  const mtext = JSON.stringify(man);
  writeFileSync(join(OUT, VD, 'manifest.json'), mtext); n++; bytes += Buffer.byteLength(mtext);
  console.log(`itch-build: voices at ${VOICE_KBPS} kbps, ${(before / 1048576).toFixed(1)} → ${(after / 1048576).toFixed(1)} MB`);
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
put(join(ROOT, 'src/boot/globe2412.js'), 'src/boot/globe2412.js'); html = html.replace('<script type="module" src="src/main.js"></script>', `<script>code24(${statSync(join(OUT, 'src/main.js')).size});</script>`);   // (TITLE-2412: the loading globe's own file; the code asked for with its size, so the bar goes by what has come)
writeFileSync(join(OUT, 'index.html'), html); n++;
put(join(ROOT, 'THIRD-PARTY-NOTICES.txt'), 'THIRD-PARTY-NOTICES.txt');
bytes += Buffer.byteLength(html);
if (bytes / 1048576 > MAX_MB) { rmSync(OUT, { recursive: true, force: true }); throw new Error(`ITCH-SIZE: the game is ${(bytes / 1048576).toFixed(1)} MB unpacked, over ${MAX_MB} (itch refuses past 500): not built`); }
rmSync(OUTZIP, { force: true });
// (index.html first and no directory entries: itch.io's upload check looks for index.html at the zip's top)
execFileSync('zip', ['-q', '-X', '-D', OUTZIP, 'index.html'], { cwd: OUT });
execFileSync('zip', ['-q', '-X', '-D', '-r', OUTZIP, '.', '-x', 'index.html'], { cwd: OUT });
rmSync(OUT, { recursive: true, force: true });
console.log(`${OUTZIP}: ${n} files, ${(bytes / 1048576).toFixed(1)} MB before zip, ${(statSync(OUTZIP).size / 1048576).toFixed(1)} MB zipped`);
