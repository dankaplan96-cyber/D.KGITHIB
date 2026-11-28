// P170 (the user, 28.11): the game's characters speak with real English voices made with ElevenLabs. This tool collects
// every spoken line of a set of chapters (dialogue, film subtitles, radio lines, overhead remarks) with its speaker, maps
// the speaker to a voice (tools/voices/elevenlabs-cast.json), and renders the lines that have no current file.
//
//   node tools/voices/dub.mjs list   [--ch well,project]            the lines, speakers and the character estimate
//   node tools/voices/dub.mjs dub    [--ch well,project] [--budget 45000] [--key <file>] [--only <key,...>] [--dry]
//   node tools/voices/dub.mjs design --name <id> [--key <file>]      Voice Design previews for one cast entry (see below)
//   node tools/voices/dub.mjs save   --name <id> --pick <n> [--key <file>]   save a designed preview as 'LBA3 <Name>'
//
// The API key: the environment variable ELEVENLABS_API_KEY, or a file named with --key. It is never printed, logged or
// written anywhere; without it, `list` still works and the other commands stop with a message.
//
// Output: assets/voice-el/<file>.mp3 (mp3_44100_128: the format the game's music already plays everywhere) and
// assets/voice-el/manifest.json: per line its text key, the speaker, the voice id, the hash of the exact English text
// and voice settings, its duration, where its sound starts and ends, its loudness gain, and the mouth's envelope. A line
// is rendered again only when its text, voice or settings changed (the hash), so a re-run costs nothing.
//
// Collection (static, from the chapters' own source files; docs/lba-maturity/DUB-170.md):
//   - a conversation pair ['zoe', 'key'] (or ['zoe', cond ? 'a' : 'b']) anywhere in the chapter's files;
//   - say('n_hero', t('key')) / say('n_hero', [t('key')]);
//   - the films' subtitles: opening.js say(at, 'zoe', 'key', ...) and nb(at, 'key', ...) (Arthur reads the notebook);
//   - the residents' idle lines the chapter's baseTalk picks: idle_<id>_<chapter>, idle_<id> (a list), idle_generic;
//   - tools/voices/dub-lines.json: lines captured from the running game that the static scan cannot see (other modules'
//     talk to the chapters' people), and per-key speaker overrides or skips.
// A line with a placeholder ({name}) or markup is not dubbed (its words change at run time).
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

export const LBA3 = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CAST_FILE = join(LBA3, 'tools/voices/elevenlabs-cast.json');
const LINES_FILE = join(LBA3, 'tools/voices/dub-lines.json');
export const OUT = join(LBA3, 'assets/voice-el');
const MODEL = 'eleven_multilingual_v2';
const FORMAT = 'mp3_44100_128';
const API = 'https://api.elevenlabs.io';

// the chapters and the source files whose lines they speak (story keys: src/game/story/index.js ORDER)
export const CHAPTERS = {
  well: { files: ['src/game/story/prologue.js', 'src/game/story/opening.js', 'src/game/story/openingsteps.js', 'src/game/story/hometap.js'], npcs: 'src/game/story/prologue.js' },
  project: { files: ['src/game/story/chapter1.js', 'src/game/story/depotwatch.js', 'src/game/story/pumpline.js'], npcs: 'src/game/story/chapter1.js' },
};
// a file's own names for its speakers (depotwatch.js: 'guard' is the depot's guard, n_dw_guard; elsewhere the pier's)
const FILE_IDS = { 'src/game/story/depotwatch.js': { guard: 'dw_guard' } };
// speaker ids in pairs that are not people (narration: no voice)
const NOT_SPEAKERS = new Set(['narrator', 'note', '']);

// ---------------------------------------------------------------- the game's English text
let STR = null, voiceFor = null;
async function text() {
  if (STR) return STR;
  const T = join(LBA3, 'src/game/text');
  for (const f of readdirSync(T).filter((x) => x.endsWith('.js'))) await import(join(T, f));
  ({ STR } = await import(join(LBA3, 'src/game/i18n.js')));
  ({ voiceFor } = await import(join(LBA3, 'src/engine/voice.js')));
  return STR;
}
const sayable = (s) => typeof s === 'string' && /[A-Za-z]/.test(s) && !/[{}<>]/.test(s);
// the speaker a name key ('n_balradio', 'n_veskhorn') is voiced as: voice.js voiceFor's id (radio and aliases resolved)
export function speakerOf(nameKey) { const v = voiceFor(nameKey); return v ? { id: v.id, radio: !!v.radio } : null; }
// the key the game looks a dubbed line up by: the speaker and the exact English words (voice.js dubKey: the same)
export const lineKey = (speaker, words) => speaker + '|' + words.replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- collection
function scan(file, E) {
  const src = readFileSync(join(LBA3, file), 'utf8');
  const ids = FILE_IDS[file] || {};
  const out = [];   // { id, key, at }
  const isKey = (k) => k in E && (sayable(E[k]) || (Array.isArray(E[k]) && E[k].some(sayable)));
  const push = (id, key, at) => { if (!NOT_SPEAKERS.has(id) && isKey(key)) out.push({ id: ids[id] || id, key, at, file }); };
  let m;
  // conversation pairs ['id', <expression naming one or more keys>]
  const P = /\[\s*'([a-z][a-z0-9_]*)'\s*,\s*([^\[\]]*?)\]/g;
  while ((m = P.exec(src))) {
    const id = m[1];
    if (isKey(id) && !('n_' + id in E)) continue;   // (a list of keys, not a pair)
    for (const k of m[2].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) push(id, k[1], m.index);
  }
  // say('n_id', t('key')) / say('n_id', [t('key'), ...])
  const S = /say\(\s*'n_([a-z0-9_]+)'\s*,\s*\[?\s*((?:t\('[a-z][a-zA-Z0-9_]*'\)\s*,?\s*)+)/g;
  while ((m = S.exec(src))) for (const k of m[2].matchAll(/t\('([a-z][a-zA-Z0-9_]*)'\)/g)) push(m[1], k[1], m.index);
  // the films: say(at, 'id', 'key', ...), nb(at, 'key', ...) (Arthur reads his dad's notebook)
  const F = /\bsay\(\s*[\d.]+\s*,\s*'([a-z0-9_]+)'\s*,\s*'([a-z][a-zA-Z0-9_]*)'/g;
  while ((m = F.exec(src))) push(m[1], m[2], m.index);
  const N = /\bnb\(\s*[\d.]+\s*,\s*'([a-z][a-zA-Z0-9_]*)'/g;
  while ((m = N.exec(src))) push('arthur', m[1], m.index);
  return out;
}
// the chapter's people (npcDefs ids) for the idle lines of baseTalk
function npcIds(file) {
  const src = readFileSync(join(LBA3, file), 'utf8');
  const a = src.indexOf('npcDefs()');
  if (a < 0) return [];
  const body = src.slice(a, src.indexOf('\n  }\n', a));
  return [...body.matchAll(/\{\s*id:\s*'([a-z0-9_]+)'/g)].map((x) => x[1]);
}

// every spoken line of the chapters: [{ name (file stem), key, i (index in a list or null), speaker, radio, words, ch,
// prev, next }]
export async function collect(chs) {
  const E = (await text()).en;
  const extra = existsSync(LINES_FILE) ? JSON.parse(readFileSync(LINES_FILE, 'utf8')) : {};
  const skip = new Set(extra.skip || []), force = extra.speaker || {};
  const found = [];
  for (const ch of chs) {
    const C = CHAPTERS[ch];
    if (!C) throw new Error('unknown chapter ' + ch);
    for (const f of C.files) for (const x of scan(f, E)) found.push({ ...x, ch });
    for (const id of npcIds(C.npcs)) {
      if (['zoe', 'arthur', 'vesk', 'worker', 'guard'].includes(id)) continue;   // (the cast's lines are their chapter's own)
      const own = 'idle_' + id + '_' + ch, list = 'idle_' + id;
      if (own in E) found.push({ id, key: own, at: 0, file: 'idle', ch });
      else if (Array.isArray(E[list])) found.push({ id, key: list, at: 0, file: 'idle', ch });
      else found.push({ id, key: 'idle_generic', at: 0, file: 'idle', ch });
    }
    for (const x of extra.lines || []) if (!x.ch || x.ch === ch) found.push({ id: x.id, key: x.key, at: 0, file: 'capture', ch });
  }
  // one entry per (speaker, line)
  const lines = [], seen = new Map();
  const byKeyUsers = {};
  for (const x of found) (byKeyUsers[x.key] ||= new Set()).add(force[x.key] || x.id);
  for (const x of found) {
    if (skip.has(x.key)) continue;
    const id0 = force[x.key] || x.id;
    const sp = speakerOf('n_' + id0);
    if (!sp) continue;   // (no voice: signs, notes, machines)
    const v = E[x.key], list = Array.isArray(v) ? v : [v];
    list.forEach((words, i) => {
      if (!sayable(words)) return;
      const k = lineKey(sp.id, words);
      if (seen.has(k)) return;
      const shared = byKeyUsers[x.key].size > 1;
      const name = x.key + (Array.isArray(v) ? '-' + (i + 1) : '') + (shared ? '@' + sp.id : '');
      const e = { name, key: x.key, i: Array.isArray(v) ? i : null, speaker: sp.id, nameKey: 'n_' + id0, radio: sp.radio, words, ch: x.ch, file: x.file, at: x.at };
      seen.set(k, e); lines.push(e);
    });
  }
  // the neighbouring lines of a conversation (previous_text / next_text): the lines of a list, and the pairs that stand
  // next to each other in the same source (within a few hundred characters)
  const byFile = {};
  for (const e of lines) (byFile[e.file] ||= []).push(e);
  for (const L of Object.values(byFile)) {
    L.sort((a, b) => a.at - b.at || (a.i ?? 0) - (b.i ?? 0));
    for (let j = 0; j < L.length; j++) {
      const a = L[j - 1], b = L[j + 1], e = L[j];
      if (a && (e.at - a.at < 400)) e.prev = a.words;
      if (b && (b.at - e.at < 400)) e.next = b.words;
    }
  }
  return lines;
}

// ---------------------------------------------------------------- the cast
export function cast() { return JSON.parse(readFileSync(CAST_FILE, 'utf8')); }
// the voice and its settings for a speaker id: the cast's own entry, else the `cast` map (a resident -> a voice entry)
export function voiceOf(C, id) {
  const own = C[id] && C[id].voice_id ? C[id] : null;
  const ref = !own && C.cast?.[id];
  const e = own || (ref && C.voices?.[ref]) || (C.cast?.['*'] && C.voices?.[C.cast['*']]) || null;
  if (!e) return null;
  return { voice_id: e.voice_id, settings: { ...DEFAULT_SETTINGS, ...(e.settings || {}) }, as: own ? id : ref || C.cast['*'] };
}
const DEFAULT_SETTINGS = { stability: 0.45, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true, speed: 1 };

// ---------------------------------------------------------------- the API (the key is read here and only sent as a header)
function apiKey(args) {
  const k = process.env.ELEVENLABS_API_KEY || (args.key && existsSync(args.key) ? readFileSync(args.key, 'utf8') : '');
  if (!k.trim()) { console.error('No ElevenLabs key: set ELEVENLABS_API_KEY or pass --key <file>. Nothing was sent.'); process.exit(2); }
  return k.trim();
}
async function api(key, path, body, { binary = false, method = 'POST' } = {}) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path, { method, headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: binary ? 'audio/mpeg' : 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.ok) return binary ? Buffer.from(await r.arrayBuffer()) : r.json();
    const msg = (await r.text()).slice(0, 400);
    if ((r.status === 429 || r.status >= 500) && attempt < 4) { await new Promise((res) => setTimeout(res, 2000 * (attempt + 1))); continue; }
    throw new Error(`ElevenLabs ${path.split('?')[0]}: ${r.status} ${msg}`);
  }
}

// ---------------------------------------------------------------- measuring a file (ffmpeg)
const LUFS_TARGET = -18;   // (each file's gain brings it here; the voice bus then mixes it as the Expressive voice)
export function measure(file) {
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
  let lufs = null, peak = null;
  try {
    const log = execFileSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { stdio: ['ignore', 'pipe', 'pipe'] }).toString();
    void log;
  } catch { /* ffmpeg writes its summary to stderr: read below */ }
  const err = spawnStderr(['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(err.slice(err.lastIndexOf('Summary'))), P = /Peak:\s+(-?[\d.]+) dBFS/.exec(err.slice(err.lastIndexOf('Summary')));
  if (I) lufs = +I[1]; if (P) peak = +P[1];
  // the envelope (the mouth): 50 ms RMS frames of the decoded mono signal, 0-35 as one character each
  const raw = execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.length >> 2);
  const N = 400, fr = [];
  for (let i = 0; i < x.length; i += N) { let s = 0, n = 0; for (let j = i; j < Math.min(x.length, i + N); j++) { s += x[j] * x[j]; n++; } fr.push(Math.sqrt(s / Math.max(1, n))); }
  const top = Math.max(1e-6, ...fr);
  const env = fr.map((r) => { const db = 20 * Math.log10(r / top + 1e-9); return Math.max(0, Math.min(35, Math.round(((db + 40) / 40) * 35))); });
  const on = env.findIndex((e) => e > 6), off = env.length - 1 - [...env].reverse().findIndex((e) => e > 6);
  return { dur: +dur.toFixed(3), lufs, peak, a: on < 0 ? 0 : +(on * 0.05).toFixed(2), e: on < 0 ? dur : +Math.min(dur, (off + 1) * 0.05).toFixed(2), env: env.map((e) => e.toString(36)).join('') };
}
function spawnStderr(args) {
  try { execFileSync('ffmpeg', args, { stdio: ['ignore', 'ignore', 'pipe'] }); return ''; } catch (e) { return e.stderr?.toString() || ''; }
}
function stderrOf(args) {
  // (ffmpeg exits 0 and writes ebur128's summary to stderr: run it with stderr captured)
  const { spawnSync } = requireChild();
  return spawnSync('ffmpeg', args, { encoding: 'utf8' }).stderr || '';
}
let _child = null;
function requireChild() { return _child; }

// ---------------------------------------------------------------- commands
function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) { const s = argv[i]; if (s.startsWith('--')) { const k = s.slice(2); a[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else a._.push(s); }
  return a;
}
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
export function lineHash(e, V) { return hash(JSON.stringify([e.words, V.voice_id, V.settings, MODEL, e.speed || 1])); }
export function readManifest() { const f = join(OUT, 'manifest.json'); return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { version: 1, model: MODEL, format: FORMAT, lufs: LUFS_TARGET, lines: {} }; }

async function main() {
  const args = parse(process.argv.slice(2));
  const cmd = args._[0] || 'list';
  const chs = String(args.ch || 'well,project').split(',');
  if (cmd === 'list') {
    const L = await collect(chs), C = cast();
    const by = {};
    for (const e of L) { const V = voiceOf(C, e.speaker); const b = (by[e.speaker] ||= { lines: 0, chars: 0, voice: V ? V.as : '(none)' }); b.lines++; b.chars += e.words.length; }
    const M = readManifest();
    const todo = L.filter((e) => { const V = voiceOf(C, e.speaker); return V && M.lines[e.name]?.hash !== lineHash(e, V); });
    console.log(JSON.stringify({ chapters: chs, lines: L.length, chars: L.reduce((s, e) => s + e.words.length, 0), toRender: todo.length, toRenderChars: todo.reduce((s, e) => s + e.words.length, 0), speakers: by }, null, 1));
    if (args.v) for (const e of L) console.log(`${e.ch}\t${e.speaker}\t${e.name}\t${e.words}`);
    return;
  }
  throw new Error('unknown command ' + cmd);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
