// P170 (the user, 28.11): the game's characters speak with real English voices made with ElevenLabs. This tool collects
// every spoken line of a set of chapters (dialogue, film subtitles, radio lines, overhead remarks) with its speaker, maps
// the speaker to a voice (tools/voices/elevenlabs-cast.json), and renders the lines that have no current file.
//
//   node tools/voices/dub.mjs list   [--ch well,project] [--v]        the lines, speakers, the character estimate (default: every CHAPTERS key)
//   node tools/voices/dub.mjs dub    [--ch well,project] [--budget 45000] [--key <file>] [--only k1,k2] [--dry]
//                                    [--except s1,s2] [--missing] [--tier n] [--rate r] [--nopack]   (dub(): what each does)
//   node tools/voices/dub.mjs design --name <id> [--key <file>] [--out <dir>]   Voice Design: three previews of the
//                                    cast file's design.<id> description, written as mp3s to --out (for listening)
//   node tools/voices/dub.mjs save   --name <id> --pick <1-3> [--key <file>] [--out <dir>]   save that preview to the
//                                    account as 'LBA3 <Name>' and its voice id into the cast file
//   node tools/voices/dub.mjs say    --batch <json> [--key <file>]    lines outside the game's text (samplers, auditions)
//   node tools/voices/dub.mjs usage  [--offline] [--rate r] [--json] [--key <file>]   what is left to render, priced
//                                    offline (DUBMAP-283: lines and characters, missing or on an older model, the
//                                    shared lines included, and the command that renders it); then, with a key and
//                                    without --offline, the account's characters used this month
//   node tools/voices/dub.mjs pack   [--check]                        rebuild the voice packs (tools/voices/pack.mjs;
//                                    `dub` does it itself after rendering)
//
// The API key: the environment variable ELEVENLABS_API_KEY, or a file named with --key. It is only ever sent as the
// xi-api-key header; it is never printed, logged or written. Without it, `list` works and the rest stop with a message.
//
// Output: assets/voice-el/<file>.mp3 (mp3: what the game's music already plays on every browser; mp3_44100_128 for
// chapters 1-2, mp3_44100_64 from the third pass on, FORMAT) and
// assets/voice-el/manifest.json: per line its text key, the speaker, the voice id, the hash of the exact English text
// with the voice and its settings, the duration, where the sound starts and ends, the loudness gain (to LUFS_TARGET) and
// the mouth's envelope. A line is rendered again only when its hash changed, so a re-run costs nothing.
//
// Collection (static, from the chapters' own source files; docs/lba-maturity/DUB-170.md):
//   - a conversation pair ['zoe', 'key'] (or ['zoe', cond ? 'a' : 'b']) anywhere in the chapter's files;
//   - say('n_hero', t('key')) / say('n_hero', [t('key')]);
//   - the films' subtitles: opening.js say(at, 'zoe', 'key', d, ...) and nb(at, 'key', d) (Arthur reads the notebook),
//     with their time on screen (a film's line must fit before the next one);
//   - the residents' idle lines the chapter's baseTalk picks: idle_<id>_<chapter>, else idle_<id> (a list), else
//     idle_generic;
//   - tools/voices/dub-lines.json: `lines` the scan cannot see (keys built at run time), `speaker` overrides, `skip`;
//   - DUBMAP-283: dub-lines.json `shared`: lines any of several residents may say (the bump barks rb_, the children's
//     play rp_), one file per cast voice and words, speaker '@<voice>' (sharedLines; voice.js dubOf falls back to it).
// A line with a placeholder ({name}) or markup is not dubbed (its words change at run time): counted as `exempt`.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { assignment } from './dub-all.mjs';
import { glebObj } from '../../src/game/story/gleb613.js';
import { execFileSync, spawnSync } from 'node:child_process';

export const LBA3 = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CAST_FILE = join(LBA3, 'tools/voices/elevenlabs-cast.json');
const LINES_FILE = join(LBA3, 'tools/voices/dub-lines.json');
export const OUT = join(LBA3, 'assets/voice-el');
const MODEL = 'eleven_multilingual_v2';   // (the first passes' model; a line's own `model` says what it was made with)
export const V4_MODEL = 'eleven_v4';
// (third pass, 29.11: new lines at 64 kbps, half the size, as section 8 of DUB-170.md advised for speech; the first two
//  passes' files stay at 128 kbps: the hash leaves the format out, so they are not rendered again. Each line's own
//  format is in its manifest entry, `fmt`)
const FORMAT = 'mp3_44100_64';
const API = 'https://api.elevenlabs.io';
export const LUFS_TARGET = -18;   // (each file's gain brings it here; the voice bus then mixes it like the Expressive voice)

// the chapters and the source files whose lines they speak (story keys: src/game/story/index.js ORDER)
// A file is scanned whole, or as [file, /keys/]: only the lines whose key matches (a side file or a later chapter of
// which a few lines are dubbed). A chapter without `npcs` has no idle lines of its own: only what its files and
// dub-lines.json name. (The third pass, 29.11, made every chapter from 3 to the epilogue whole, in story order.)
const STEAM_DT = /^(c5_|dt_(w5_|divert|dallan_heat|dallan_sent|log|tw_gate|dallan_gate|pump_seen|sani_steam|brosk_steam|drive_hot))/;
const CORE_C3 = /^c3_(pylon_|tw_over|ilka_|pim_|vesk_|tw_down|tw_switch|bal_end|sendell_end|core_)/;
export const CHAPTERS = {
  well: { files: ['src/game/story/prologue.js', 'src/game/story/opening.js', 'src/game/story/openingsteps.js', 'src/game/story/hometap.js', 'src/game/story/well71.js'], npcs: 'src/game/story/prologue.js' },
  // (PUZZLES-206: the cliffs' old targets' lines are said from src/game/cliffs206.js)
  project: { files: ['src/game/story/chapter1.js', 'src/game/story/depotwatch.js', 'src/game/story/pumpline.js', ['src/game/story/wave4.js', /^p182_/], ['src/game/cliffs206.js', /^p206_/]], npcs: 'src/game/story/chapter1.js' },
  // (third pass, 29.11: chapter 3 whole: the story (chapter2.js), its arrival on Mill Lane (zeelift.js's zt_ lines and
  //  Kell's vk_kell_lane; its cn_ and vk_ lines are chapter 9's) and the street's own puzzle (zeelife.js))
  zeelich: { files: ['src/game/story/chapter2.js', ['src/game/story/zeelift.js', /^(zt_|vk_kell_lane$)/], 'src/game/story/zeelife.js'], npcs: 'src/game/story/chapter2.js' },
  // (chapter 4: Kesh and the dig, and the bore test at the research post (digtest.js; its chapter-5 half, Vesk on the
  //  wire, the heat line and the log, is steam's: STEAM_DT))
  dig: { files: ['src/game/story/dig.js', ['src/game/story/digtest.js', { test: (k) => !STEAM_DT.test(k) }]], npcs: 'src/game/story/dig.js' },
  // (chapter 5 whole: steam.js and digtest.js's chapter-5 half)
  steam: { files: ['src/game/story/steam.js', ['src/game/story/digtest.js', STEAM_DT]] },
  // (chapters 6 and 7, the Hamalayi: passline.js's ps_ and c6_ lines are the pass's, its ob_ lines the observatory's)
  pass: { files: ['src/game/story/pass.js', ['src/game/story/passline.js', /^(ps_|c6_)/]], npcs: 'src/game/story/pass.js' },
  observatory: { files: ['src/game/story/observatory.js', 'src/game/story/ventring.js', ['src/game/story/passline.js', /^ob_/]], npcs: 'src/game/story/observatory.js' },
  // (chapter 8: Citadel evacuated, and Zoé's lane (laneline.js))
  evacuation: { files: ['src/game/story/evacuation.js', 'src/game/story/laneline.js'], npcs: 'src/game/story/evacuation.js' },
  // (chapter 9: the council, the evidence and the stop (cnline.js), Mill Lane again (zeelift.js's cn_ and vk_ lines))
  council: { files: ['src/game/story/council.js', 'src/game/story/cnline.js', ['src/game/story/zeelift.js', /^(cn_|vk_(?!kell_lane))/]], npcs: 'src/game/story/council.js' },
  // (chapters 10-13 of the expanded campaign: Borrowed Time, Ballastra, the House of Balances and the Cradles;
  //  balances.js holds 12 (bh_), 13 (wk_), the network's payoff (nwb_) and the epilogue's (ep_))
  throttle: { files: ['src/game/story/throttle.js'] },
  ballastra: { files: ['src/game/story/ballastra.js'], npcs: 'src/game/story/ballastra.js' },
  balances: { files: [['src/game/story/balances.js', /^bh_/]] },
  survey: { files: [['src/game/story/balances.js', /^wk_/]] },
  // (chapter 14: Baldino's network (netline.js, the mill hoist, the B-8 at the valve room: balances.js nwb_))
  network: { files: ['src/game/story/network.js', 'src/game/story/netline.js', 'src/game/story/millhoist.js', ['src/game/story/balances.js', /^nwb_/]] },
  // (chapters 15 and 16, the Shell and the Core: one class, chapter3.js; its core lines by key (CORE_C3), answer.js's
  //  sh_ and co_, relays.js's rl_ and fd_)
  shell: { files: [['src/game/story/chapter3.js', { test: (k) => !CORE_C3.test(k) }], ['src/game/story/answer.js', /^sh_/], ['src/game/story/relays.js', /^rl_/]] },
  core: { files: [['src/game/story/chapter3.js', CORE_C3], ['src/game/story/answer.js', /^co_/], ['src/game/story/relays.js', /^fd_/]] },
  // (the epilogue: dinner at home, the ending film (ending.js: its lines on beats, listed in dub-lines.json), and the
  //  Ballastra people's word after it (balances.js ep_))
  home: { files: ['src/game/story/epilogue.js', 'src/game/story/ending.js', ['src/game/story/balances.js', /^ep_/]] },
};
// a file's own names for its speakers (depotwatch.js: 'guard' is the depot's guard, n_dw_guard; elsewhere the pier's)
const FILE_IDS = { 'src/game/story/depotwatch.js': { guard: 'dw_guard' } };
const NOT_SPEAKERS = new Set(['narrator', 'note', '']);   // (narration: no voice, the typing blip)

// ---------------------------------------------------------------- the game's English text
let STR = null, voiceFor = null;
export async function text() {
  if (STR) return STR;
  const T = join(LBA3, 'src/game/text');
  for (const f of readdirSync(T).filter((x) => x.endsWith('.js'))) await import(pathToFileURL(join(T, f)).href);   // (a file: address: import() takes no Windows drive path)
  ({ STR } = await import(pathToFileURL(join(LBA3, 'src/game/i18n.js')).href));
  ({ voiceFor } = await import(pathToFileURL(join(LBA3, 'src/engine/voice.js')).href));
  // (DUB-ALL, 30.11: a module outside src/game/text that adds English lines of its own, Object.assign(STR.en, {...})
  //  (dinofly.js: df_hi, df_rest), cannot be imported here (three.js, the DOM): its object literal is read from the
  //  source and evaluated alone. Before this, those lines were not in the text and never dubbed)
  for (const f of srcFiles()) {
    if (f.startsWith('src/game/text/') || f === 'src/game/i18n.js') continue;
    const src = readFileSync(join(LBA3, f), 'utf8');
    for (const m of src.matchAll(/Object\.assign\(STR\.en,\s*\{/g)) {
      const lit = objectLiteral(src, m.index + m[0].length - 1);
      try { for (const [k, v] of Object.entries(Function('return (' + lit + ')')())) if (!(k in STR.en)) STR.en[k] = v; } catch (e) { console.warn('text of ' + f + ' not read: ' + e.message); }
    }
  }
  return STR;
}
// every source file of the game, sorted (src/**/*.js)
export function srcFiles(dir = 'src') {
  const out = [];
  for (const n of readdirSync(join(LBA3, dir))) { const p = dir + '/' + n; if (statSync(join(LBA3, p)).isDirectory()) out.push(...srcFiles(p)); else if (n.endsWith('.js')) out.push(p); }
  return out.sort();
}
// the source of the object literal whose '{' is at i (strings, templates and comments skipped)
function objectLiteral(src, i) {
  let d = 0, j = i;
  for (; j < src.length; j++) {
    const c = src[j];
    if (c === '"' || c === "'" || c === '`') { for (j++; j < src.length && src[j] !== c; j++) if (src[j] === '\\') j++; continue; }
    if (c === '/' && src[j + 1] === '/') { j = src.indexOf('\n', j); continue; }
    if (c === '/' && src[j + 1] === '*') { j = src.indexOf('*/', j) + 1; continue; }
    if (c === '{') d++;
    else if (c === '}' && --d === 0) break;
  }
  return src.slice(i, j + 1);
}
const hasWords = (s) => typeof s === 'string' && /[A-Za-z]/.test(s);
const sayable = (s) => hasWords(s) && !/[{}<>]/.test(s);
// the speaker a name key ('n_balradio', 'n_veskhorn') is voiced as: voice.js voiceFor's id (radio and aliases resolved)
export function speakerOf(nameKey) { const v = voiceFor(nameKey); return v ? { id: v.id, radio: !!v.radio } : null; }
// the key the game looks a dubbed line up by: the speaker and the exact English words (voice.js dubKey: the same rule)
export const lineKey = (speaker, words) => speaker + '|' + words.replace(/\s+/g, ' ').trim().toLowerCase();

// ---------------------------------------------------------------- collection
export function scan(entry, E) {
  const [file, only] = Array.isArray(entry) ? entry : [entry, null];
  const src = readFileSync(join(LBA3, file), 'utf8');
  const ids = FILE_IDS[file] || {};
  const out = [];   // { id, key, at (offset in the file), group (one array literal or one call), slot? }
  const isKey = (k) => k in E && (!only || only.test(k)) && (hasWords(E[k]) || (Array.isArray(E[k]) && E[k].some(hasWords)));
  const k0 = (k) => k in E && (hasWords(E[k]) || (Array.isArray(E[k]) && E[k].some(hasWords)));
  // (third pass: a speaker is a name the game has, n_<id>; a list of other words, ['pause', 'inventory', ...], is not)
  const push = (id, key, at, group, slot) => { if (!NOT_SPEAKERS.has(id) && ('n_' + (ids[id] || id)) in E && isKey(key)) out.push({ id: ids[id] || id, key, at, group, slot, file }); };
  let m;
  // conversation pairs ['id', <expression naming one or more keys>]; the pairs of one conversation stand in one
  // bracketed list on one source line: that line is their group (their neighbours for previous_text / next_text)
  const lineOf = (i) => src.slice(0, i).split('\n').length;
  // (third pass: a pair whose speaker is a variable, [bal, 'key'] after `const bal = here ? 'baldino' : 'balradio'`:
  //  the variable's last assignment within the 2,000 characters before it names the speaker, its first quoted name
  //  the game has; a variable with no quoted name there, [id, ...], is listed in dub-lines.json instead)
  const varOf = (v, at) => {
    const back = src.slice(Math.max(0, at - 2000), at);
    const as = [...back.matchAll(new RegExp('(?<![=!<>])\\b' + v + '\\s*=(?!=)\\s*([^;,\\n]*)', 'g'))].pop();
    // (only a name, or a choice of two names: `here ? 'baldino' : 'balradio'`)
    const ch = as && /(?:^|\?)\s*'([a-z0-9_]+)'(?:\s*:\s*'([a-z0-9_]+)')?\s*$/.exec(as[1].trim());
    if (!ch) return null;
    const q = [ch[1], ch[2]].find((x) => x && 'n_' + x in E);
    return q || null;
  };
  // (third pass: a speaker's id may hold capitals, 'councilC')
  const P = /\[\s*(?:'([a-z][a-zA-Z0-9_]*)'|([a-z][a-zA-Z0-9]*))\s*,\s*([^\[\]]*?)\]/g;
  while ((m = P.exec(src))) {
    if (m[2] && !(m[2] = varOf(m[2], m.index))) continue;
    m.splice(1, 2, m[1] || m[2]);
    const id = m[1];
    if (k0(id) && !('n_' + id in E)) continue;   // (a list of keys, not a pair)
    for (const k of m[2].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) push(id, k[1], m.index, file + ':' + lineOf(m.index));
    // (third pass: a key held in a variable, ['hero', key] after `const key = a ? 'k1' : b ? 'k2' : 'k3'`: the keys
    //  quoted in that variable's assignments within the 1,500 characters before it)
    if (/^\s*[a-z][a-zA-Z0-9]*\s*$/.test(m[2])) {
      const v = m[2].trim(), back = src.slice(Math.max(0, m.index - 1500), m.index);
      for (const as of back.matchAll(new RegExp('(?<![=!<>.\\w])' + v + '\\s*=(?!=)\\s*([^;\\n]*)', 'g'))) for (const k of as[1].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) push(id, k[1], m.index, file + ':' + lineOf(m.index));
      // (DUBALL-271: `const line = AFTER[k]` (oneplace.js): the values of the table AFTER, wherever the file defines it)
      const st = assignment(src, v, m.index, 1500), tb = st && /^\s*([A-Za-z_$][\w$]*)\[/.exec(st);
      if (tb) for (const k of tableValues(src, tb[1])) push(id, k, m.index, file + ':' + lineOf(m.index));
    }
    // (a key built at run time, 'ct_feel_' + it.which: every key of that prefix and one more word; a prefix of two
    //  words at least, so 'c1_' + id is not every chapter line: those are listed in dub-lines.json)
    // (DUBALL-271: any prefix of two words or more, 'k_brosk_i_' + ph, 'dx_way_s' + s, and one with a suffix,
    //  'dx_far_' + C.id + '_over': the keys of that prefix, one word between it and the suffix)
    for (const k of m[2].matchAll(/'([a-z][a-z0-9]*_[a-z0-9_]*)'\s*\+(?:\s*[\w.$]+\s*\+\s*'([a-z0-9_]+)')?/g)) {
      if (k[1].split('_').filter(Boolean).length < 2) continue;
      const suf = k[2] || '';
      for (const key of Object.keys(E)) if (key.startsWith(k[1]) && key.endsWith(suf) && key.length > k[1].length + suf.length && /^[a-z0-9]+$/.test(key.slice(k[1].length, key.length - suf.length))) push(id, key, m.index, file + ':' + lineOf(m.index) + ':' + key);
    }
  }
  // DUBALL-271: a key read from a table in the pair itself, [['ow_tali', PRAISE[f.dx_ow_rings]]] (offwall.js)
  for (const x of src.matchAll(/\[\s*'([a-z][a-zA-Z0-9_]*)'\s*,\s*([A-Za-z_$][\w$]*)\[/g)) for (const k of tableValues(src, x[2])) push(x[1], k, x.index, file + ':' + lineOf(x.index));
  // DUBALL-271: three ways a file hands keys to a speaker that the pairs above miss.
  // (1) a list of keys held in a variable and given to one speaker: `const lines = { desk: ['l_desk_0'], ... }[what];
  //     this.chain(lines.map((k) => ['hero', k]))` (life.js home(): the house's inspect lines, Twinsen's): every key
  //     quoted in that variable's last assignment within the 3,000 characters before
  for (const x of src.matchAll(/\b([a-zA-Z_$][\w$]*)\.map\(\(?\s*(\w+)\s*\)?\s*=>\s*\[\s*'([a-z][a-zA-Z0-9_]*)'\s*,\s*\2\s*\]\s*\)/g)) {
    const st = assignment(src, x[1], x.index, 3000);
    if (st) for (const k of st.matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) push(x[3], k[1], x.index, file + ':' + lineOf(x.index));
    // (and what is pushed onto it before: `lines.push('dx_mir_turn1')` (depth.js))
    for (const p of src.slice(Math.max(0, x.index - 1500), x.index).matchAll(new RegExp('(?<![\\w$.])' + x[1] + "\\.(?:push|unshift)\\(([^)]*)\\)", 'g'))) for (const k of p[1].matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) push(x[3], k[1], x.index, file + ':' + lineOf(x.index));
  }
  // (2) a key built from the speaker's own id: `[id, 'w8t_' + id]`, `[id, `w8t_${id}`]` (wave8.js's thanks): each key of
  //     that prefix whose rest is a speaker the game names is that speaker's
  for (const x of src.matchAll(/\[\s*([a-zA-Z_$][\w$]*)\s*,\s*(?:'([a-z][a-zA-Z0-9_]*_)'\s*\+\s*\1|`([a-z][a-zA-Z0-9_]*_)\$\{\1\}`)\s*\]/g)) {
    const pre = x[2] || x[3];
    for (const key of Object.keys(E)) if (key.startsWith(pre) && ('n_' + key.slice(pre.length)) in E) push(key.slice(pre.length), key, x.index, file + ':' + lineOf(x.index) + ':' + key);
  }
  // (3) a table from a speaker's id to their key, `const k = { bl_fennick: 'bh_fe_later', tessa: 'wk_te_later' }[id];
  //     this.chain([[id, k]])` (balances.js talkLater): each entry whose name is a speaker the game names
  for (const x of src.matchAll(/\[\s*([a-zA-Z_$][\w$]*)\s*,\s*([a-zA-Z_$][\w$]*)\s*\]/g)) {
    if (x[1].startsWith('n_') || ('n_' + x[1]) in E) continue;
    const st = assignment(src, x[2], x.index, 2000);
    if (st) for (const e of st.matchAll(/(?:^|[{,]\s*)'?([a-z][a-zA-Z0-9_]*)'?\s*:\s*'([a-z][a-zA-Z0-9_]*)'/g)) if (('n_' + e[1]) in E) push(e[1], e[2], x.index, file + ':' + lineOf(x.index));
  }
  // (4) a speaker and a key read from a table: `[tm.clerk, tm.grounded]`, `[tm.clerk, 'tm_pilot']` with
  //     `zterminal: { ..., clerk: 'velo', grounded: 'zt_grounded' }` (islands.js: the spaceports' clerks): every object
  //     literal of the file holding that speaker property (and that key property) gives a pair
  const objs = [...src.matchAll(/\{[^{}]*\}/g)].map((o) => o[0]);
  const prop = (o, p) => new RegExp('\\b' + p + ":\\s*'([a-z][a-zA-Z0-9_]*)'").exec(o)?.[1];
  for (const x of src.matchAll(/\[\s*[a-zA-Z_$][\w$]*\.([a-zA-Z_$][\w$]*)\s*,\s*(?:[a-zA-Z_$][\w$]*\.([a-zA-Z_$][\w$]*)|'([a-z][a-zA-Z0-9_]*)')\s*\]/g)) {
    for (const o of objs) {
      const who = prop(o, x[1]);
      if (!who || !(('n_' + who) in E)) continue;
      const key = x[3] || prop(o, x[2]);
      if (key) push(who, key, x.index, file + ':' + lineOf(x.index));
    }
  }
  // say('n_id', t('key')) / say('n_id', [t('key'), ...])
  const S = /say\(\s*'n_([a-z0-9_]+)'\s*,\s*\[?\s*((?:t\('[a-z][a-zA-Z0-9_]*'\)\s*,?\s*)+)/g;
  while ((m = S.exec(src))) for (const k of m[2].matchAll(/t\('([a-z][a-zA-Z0-9_]*)'\)/g)) push(m[1], k[1], m.index, file + ':s' + m.index);
  // the films: say(at, 'id', 'key', d, ...), nb(at, 'key', d): one film is one group, in time order
  const film = [];
  // (a time or length written as a switch's choice, `C188 ? 16.75 : 16.95`, counts as its first value, the one the game
  //  plays by default; before 16.12 such a line was not collected at all: op_wk_1, op_res_2 stayed on their pilot render)
  const NUM = String.raw`((?:[A-Za-z_$][\w$]*\s*\?\s*)?[\d.]+(?:\s*:\s*[\d.]+)?)`, num = (v) => +String(v).replace(/^[^?]*\?\s*/, '').split(':')[0];
  for (const x of src.matchAll(new RegExp(String.raw`\bsay\(\s*` + NUM + String.raw`\s*,\s*'([a-z0-9_]+)'\s*,\s*'([a-z][a-zA-Z0-9_]*)'\s*,\s*` + NUM, 'g'))) film.push({ t: num(x[1]), id: x[2], key: x[3], d: num(x[4]), at: x.index });
  for (const x of src.matchAll(/\bnb\(\s*([\d.]+)\s*,\s*'([a-z][a-zA-Z0-9_]*)'\s*,\s*([\d.]+)/g)) film.push({ t: +x[1], id: 'arthur', key: x[2], d: +x[3], at: x.index, nb: true });
  // (the notebook's lines run on the film's new clock from 0, the rest on the classic clock: two groups)
  for (const grp of [film.filter((x) => x.nb), film.filter((x) => !x.nb)]) {
    grp.sort((a, b) => a.t - b.t);
    grp.forEach((x, i) => { const nx = grp[i + 1]; push(x.id, x.key, x.t * 1000, file + (x.nb ? ':nb' : ':film'), { d: x.d, room: nx ? +(nx.t - x.t).toFixed(2) : x.d + 1.5 }); });
  }
  return out;
}
// DUBALL-271: the quoted values of the table `const NAME = { a: 'k1', b: 'k2' }` (anywhere in the file)
function tableValues(src, name) {
  const m = new RegExp('(?:const|let|var)\\s+' + name.replace(/\$/g, '\\$') + '\\s*=\\s*\\{').exec(src);
  if (!m) return [];
  const body = src.slice(m.index, src.indexOf('}', m.index) + 1);
  return [...body.matchAll(/:\s*'([a-z][a-zA-Z0-9_]*)'/g)].map((x) => x[1]);
}
// the chapter's people (npcDefs ids) for the idle lines of baseTalk
function npcIds(file) {
  const src = readFileSync(join(LBA3, file), 'utf8');
  const a = src.indexOf('npcDefs()');
  if (a < 0) return [];
  const body = src.slice(a, src.indexOf('\n  }\n', a));
  return [...body.matchAll(/\{\s*id:\s*'([a-z0-9_]+)'/g)].map((x) => x[1]);
}

// GLEB-613: Gleb's nudge with each objective whole, "My notes say you're after this: <objective>" (story/npcs179.js
// glebTalk; the words from story/gleb613.js, as the game builds them). One line per objective key (<key>_obj<...>) a
// chapter's files name, under the first chapter in story order that names it, so it rides in that chapter's packs.
// Its key is 'gln_' + the objective's key (the tool's own: the game never asks for it, voice.js finds it by its words).
// An objective whose words are filled in at run time beyond a counter ("Warm J-17: {n}%") is left out: the lead plays.
// (GLEB17-2312, row 460: the files no chapter above scans, whose objectives Gleb names too: chapters 17 to 19, played
//  after the ending, the spells' and the Temple of Bù's. They ride in the packs of the chapter they are met in.)
const GLEB_MORE = [
  ...['ch17entry', 'ch17evidence', 'ch17heat', 'ch17restore', 'ch18trial', 'ch18fest', 'ch19'].map((n) => ['home', `src/game/story/${n}.js`]),
  ['dig', 'src/game/story/spells613.js', /^(sp|su)_c4_/], ['network', 'src/game/story/spells613.js', /^sp_c10_/], ['dig', 'src/game/story/temple163.js'],
];
export function gleb613Lines(E) {
  const owner = new Map();   // objective key -> chapter
  const all = Object.keys(CHAPTERS).flatMap((ch) => CHAPTERS[ch].files.map((f) => [ch, ...(Array.isArray(f) ? f : [f])]));
  for (const [ch, file, only] of [...all, ...GLEB_MORE]) {
    const src = readFileSync(join(LBA3, file), 'utf8');
    for (const m of src.matchAll(/'([a-z0-9]+(?:_[a-z0-9]+)*_obj(?:_[a-z0-9]+)*)'/g)) {
      const k = m[1];
      if (typeof E[k] !== 'string' || (only && !only.test(k)) || owner.has(k)) continue;
      owner.set(k, ch);
    }
  }
  const out = [];
  for (const [k, ch] of owner) {
    const obj = glebObj(E[k]);
    if (!obj || /[{}<>]/.test(obj)) continue;
    E['gln_' + k] = String(E.gl_nudge).split('{obj}').join(obj);
    out.push({ id: 'gleb', key: 'gln_' + k, at: 0, group: 'gleb613:' + k, file: 'gleb613', ch, obj: k });
  }
  return out;
}

// every spoken line of the chapters: [{ name (the file's stem), key, i (index in a list, or null), speaker, nameKey,
// radio, words, ch, group, prev, next, slot }], and the exempt ones (placeholders: words that change at run time)
export async function collect(chs, o = {}) {
  const E = (await text()).en;
  const extra = existsSync(LINES_FILE) ? JSON.parse(readFileSync(LINES_FILE, 'utf8')) : {};
  const skip = new Set(extra.skip || []), force = extra.speaker || {};
  const found = [];
  for (const ch of chs) {
    const C = CHAPTERS[ch];
    if (!C) throw new Error('unknown chapter ' + ch);
    for (const f of C.files) for (const x of scan(f, E)) found.push({ ...x, ch });
    for (const id of C.npcs ? npcIds(C.npcs) : []) {
      if (['zoe', 'arthur', 'vesk', 'worker', 'guard', 'pippa'].includes(id)) continue;   // (their lines are their chapter's own)
      const own = 'idle_' + id + '_' + ch, list = 'idle_' + id;
      const key = own in E ? own : Array.isArray(E[list]) ? list : 'idle_generic';
      found.push({ id, key, at: 0, group: 'idle:' + id + ':' + key, file: 'idle', ch });
    }
    // (fourth pass, 29.11: npcIds() reads only literal `{ id: '…' }` defs, so where a chapter builds its people with a
    //  helper (dig, pass, evacuation, council, the network, the Shell) their idle lines were missed: 68 lines. Now every
    //  idle_<id>_<chapter> of a speaker the game names is collected for that chapter (baseTalk says it whenever the
    //  chapter has nothing of its own for them; the cast's included, unlike the npcIds skip above), and a resident's
    //  list idle_<id> where the chapter's npcs file names the id ('councilC' in council.js, ZFOLK's 'zbee1' in chapter2.js))
    const npcSrc = C.npcs ? readFileSync(join(LBA3, C.npcs), 'utf8') : '';
    for (const k of Object.keys(E)) {
      if (!k.startsWith('idle_')) continue;
      const id = k.endsWith('_' + ch) ? k.slice(5, -ch.length - 1) : null;
      if (id && ('n_' + id) in E) { found.push({ id, key: k, at: 0, group: 'idle:' + id + ':' + k, file: 'idle', ch }); continue; }
      const lid = k.slice(5);
      if (Array.isArray(E[k]) && ('n_' + lid) in E && npcSrc.includes(`'${lid}'`) && !(('idle_' + lid + '_' + ch) in E)) found.push({ id: lid, key: k, at: 0, group: 'idle:' + lid + ':' + k, file: 'idle', ch });
    }
    for (const x of extra.lines || []) if (!x.ch || x.ch === ch) found.push({ id: x.id, key: x.key, at: 0, group: 'extra:' + x.id + ':' + x.key, file: 'extra', ch });
    // (NARRATOR-1412: dub-lines.json `narrator`: the signs, notice boards, notes and locked-door texts the Dino-Fly reads
    //  aloud, each alone (no neighbours), marked `narr` in the manifest (voice.js narrOf); a key Twinsen also says keeps
    //  his file under its own name, for ?narrator=old)
    for (const x of extra.narrator || []) if (x.ch === ch) found.push({ id: 'dinofly', key: x.key, at: 0, group: 'narr:' + x.key, file: 'narrator', ch, narr: x.since === '1612' ? 2 : true });   // (NARR-1612: the second batch, narr 2: its own switch, voice.js)
    for (const x of gleb613Lines(E)) if (x.ch === ch) found.push(x);
    // (DUBALL-271: `match`: the keys a pattern names, said by one speaker, where the source decides at run time in a way
    //  the scan cannot follow (ferry.js's sailing lines by the crew member's letter, isleslife.js's looks that share a
    //  prefix with its signs); each rule names its file and why)
    //  (a key whose ending names a story chapter, zr_fen_council, goes to that chapter's packs unless the rule names one)
    const chOfMatch = (x, k) => { const end = /_([a-z]+)(?:[-_]?\d)?$/.exec(k)?.[1]; return x.ch || (['evac', 'home', 'council', 'network', 'steam'].includes(end) ? KEY_CH[end] : null) || SIDE_CH[x.file] || 'home'; };
    for (const x of extra.match || []) for (const k of Object.keys(E)) if (new RegExp(x.keys).test(k) && chOfMatch(x, k) === ch) found.push({ id: x.id, key: k, at: 0, group: 'match:' + x.id + ':' + x.keys, file: x.file, ch, side: x.file, tier: 1 });
  }
  // DUB-ALL (30.11): with every chapter asked for, the rest of the game's source too (dub-all.mjs sideScan: the side
  // quests, residents, shops, the Dino-Fly ...); a line the chapters already hold keeps its chapter's entry (seen, below)
  const side = o.side ?? chs.length === Object.keys(CHAPTERS).length;
  if (side) found.push(...(await sideLines(E)).lines);
  // (DUBALL-271: `variants`: a file that says each of its keys with a suffix in some chapter (wave7.js hk(): key + 'h'
  //  in the epilogue): that key, by the same speaker, wherever the file's own key is found)
  for (const v of extra.variants || []) for (const x of [...found]) if ((x.file === v.file || x.side === v.file || String(x.group).startsWith(v.file)) && (x.key + v.suffix) in E) found.push({ ...x, key: x.key + v.suffix, group: x.group + v.suffix });
  const staged = [];
  const lines = [], exempt = [], seen = new Map(), users = {};
  const M0 = readManifest(), had = new Map();
  for (const [n, m] of Object.entries(M0.lines)) if (typeof m.words === 'string') had.set(m.key + '|' + lineKey(m.speaker, m.words), n);
  // (DUBALL-271: the same words of the same speaker under another key (zr_oma_late and zr_oma_network share a line)
  //  keep the file they already have, whichever key is met first)
  const hadWords = new Map();
  for (const [n, m] of Object.entries(M0.lines)) if (typeof m.words === 'string' && !hadWords.has(lineKey(m.speaker, m.words))) hadWords.set(lineKey(m.speaker, m.words), n);
  for (const x of found) (users[x.key] ||= new Set()).add(force[x.key] || x.id);
  for (const x of found) {
    const id0 = force[x.key] || x.id;
    // (DUBALL-271: a skip may name one speaker's use of a key, 'tm_pilot@velo': the key stays for the others)
    if (skip.has(x.key) || skip.has(x.key + '@' + id0)) continue;
    const sp = speakerOf('n_' + id0);
    if (!sp) continue;   // (no voice: signs, notes, machines)
    const v = E[x.key], list = Array.isArray(v) ? v : [v];
    list.forEach((words, i) => {
      if (!hasWords(words)) return;
      if (!sayable(words)) { exempt.push({ key: x.key, speaker: sp.id, words }); return; }
      const k = lineKey(sp.id, words);
      // (DUB-ALL: a side file's stage direction, a whole line in parentheses under someone who is not Twinsen or Zoé
      //  thinking aloud ("(A deep, happy rumble. He nudges Twinsen's hand with his snout.)"), is not words to say: it
      //  keeps the Twinsunian voice, as the game gives it now (voice.js: an aside under the breath). The chapters'
      //  own dubbed lines are kept as they are)
      if (x.side && /^\s*\(.*\)\s*$/s.test(words) && !['hero', 'zoe'].includes(sp.id) && !seen.has(k) && !had.has(x.key + '|' + k)) { staged.push({ key: x.key, speaker: sp.id, words, file: x.file }); return; }
      if (seen.has(k)) { const e = seen.get(k); if (x.slot && !e.slot) e.slot = x.slot; return; }
      // (third pass: a line keeps the name its file already has (the same key, speaker and words), so that dubbing
      //  one chapter, or a later chapter's speaker taking up the same key, never renames a file or makes it again; a
      //  new name that another speaker's file already holds gets the '@speaker' ending, so nothing is overwritten)
      let name = had.get(x.key + '|' + k) || hadWords.get(k) || x.key + (Array.isArray(v) ? '-' + (i + 1) : '') + (users[x.key].size > 1 ? '@' + sp.id : '');
      if (!had.has(x.key + '|' + k) && !hadWords.has(k) && M0.lines[name] && M0.lines[name].speaker !== sp.id) name += '@' + sp.id;
      const e = { name, key: x.key, i: Array.isArray(v) ? i : null, speaker: sp.id, nameKey: 'n_' + id0, radio: sp.radio, words, ch: x.ch, group: x.group + (Array.isArray(v) ? '' : ''), at: x.at + i * 0.001, slot: x.slot || null, ...(x.side ? { side: x.file, tier: x.tier } : {}), ...(x.narr ? { narr: x.narr } : {}) };
      seen.set(k, e); lines.push(e);
    });
  }
  // DUBMAP-283: the lines any of several residents may say (dub-lines.json `shared`: the bump barks, the children's
  // play): one file per cast VOICE and words, spoken as '@<voice>' (voice.js dubOf: a speaker with no file of their own
  // for the words plays their cast voice's, manifest.json `sharedVoice`). A voice whose every speaker of the line already
  // has their own line with these words needs none. (Each key and voice its own group: a bark is said alone, with no
  // previous_text / next_text; one group per key gave each voice's copy the same words as its neighbours)
  const SH = sharedLines(E, extra.shared || []);
  for (const x of SH.lines) {
    const k = lineKey(x.speaker, x.words);
    if (!chs.includes(x.ch) || seen.has(k) || x.ids.every((id) => seen.has(lineKey(speakerOf('n_' + id).id, x.words)))) continue;
    const name = had.get(x.key + '|' + k) || hadWords.get(k) || x.name;
    const e = { name, key: x.key, i: x.i, speaker: x.speaker, nameKey: 'n_' + x.speaker, radio: false, words: x.words, ch: x.ch, group: 'shared:' + x.key + ':' + x.speaker, at: 0, slot: null, side: x.file, tier: 2, shared: x.ids };
    seen.set(k, e); lines.push(e);
  }
  // previous_text / next_text: only within one conversation (one bracketed list on one source line, one film, the
  // lines of one list-valued key); idle lines and extra lines have no neighbours but their own list's
  const groups = {};
  for (const e of lines) (groups[e.group] ||= []).push(e);
  for (const G of Object.values(groups)) {
    G.sort((a, b) => a.at - b.at);
    for (let j = 0; j < G.length; j++) { if (G[j - 1]) G[j].prev = G[j - 1].words; if (G[j + 1]) G[j].next = G[j + 1].words; }
  }
  return { lines, exempt, staged, voices: SH.voices };
}

// ---------------------------------------------------------------- DUBMAP-283: lines several speakers share
// The street's residents (walkrounds.js: Citadel's, Zeelich's and Kesh's rosters) and who among them is a child or old
// (townbusy.js KIDS, OLD), read from the source: { id: { area, carry: Set of what their round has them carry } }, and
// the groups a `shared` rule names: 'all', an area ('citadel', 'zeelich', 'desert'), 'kids', 'old', 'adults' (the rest),
// 'carry' (the kind the key ends with: rb_crate, whoever carries a crate), or a list of ids
const ROSTER_FILE = 'src/game/walkrounds.js', BUSY_FILE = 'src/game/townbusy.js';
const AREA_CH = { citadel: 'well', zeelich: 'zeelich', desert: 'dig' };   // (the chapter each street is first walked in)
export function residents() {
  const src = readFileSync(join(LBA3, ROSTER_FILE), 'utf8');
  const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + 1); if (i < 0 || j < 0) throw new Error(`DUBMAP-283: ${ROSTER_FILE} has no ${i < 0 ? a : b}: the residents cannot be read`); return src.slice(i, j); };
  const parts = { citadel: cut('export function citadelRoster', 'export const ZEELICH_ROSTER_IDS'), zeelich: cut('export function zeelichRoster', 'export const DESERT_ROSTER_IDS'), desert: cut('export function desertRoster', 'export function ambientDefs') };
  const R = {};
  for (const [area, s] of Object.entries(parts)) {
    const at = [...s.matchAll(/\{\s*id:\s*'([a-z0-9_]+)',\s*char:/g)];
    if (!at.length) throw new Error(`DUBMAP-283: no residents read from ${ROSTER_FILE}'s ${area} roster`);
    at.forEach((m, i) => { const body = s.slice(m.index, at[i + 1]?.index ?? s.length); R[m[1]] = { area, carry: new Set([...body.matchAll(/carry:\s*'([a-z]+)'/g)].map((x) => x[1])) }; });
  }
  const busy = readFileSync(join(LBA3, BUSY_FILE), 'utf8');
  const set = (n) => { const m = new RegExp('\\b' + n + "\\s*=\\s*new Set\\(\\[([^\\]]*)\\]\\)").exec(busy); if (!m) throw new Error(`DUBMAP-283: ${BUSY_FILE} has no ${n} set`); return new Set([...m[1].matchAll(/'([a-z0-9_]+)'/g)].map((x) => x[1])); };
  const kids = set('KIDS'), old = set('OLD');
  for (const [id, r] of Object.entries(R)) r.kind = kids.has(id) ? 'kid' : old.has(id) ? 'old' : 'adult';
  return R;
}
function groupOf(R, who, key) {
  const all = Object.keys(R);
  if (Array.isArray(who)) return who.filter((id) => R[id]);
  if (who === 'all') return all;
  if (who === 'kids') return all.filter((id) => R[id].kind === 'kid');
  if (who === 'old') return all.filter((id) => R[id].kind === 'old');
  if (who === 'adults') return all.filter((id) => R[id].kind === 'adult');
  if (who === 'carry') { const k = /_([a-z]+)$/.exec(key)?.[1]; return all.filter((id) => R[id].carry.has(k)); }
  if (AREA_CH[who]) return all.filter((id) => R[id].area === who);
  throw new Error('DUBMAP-283: unknown `who` in dub-lines.json shared: ' + JSON.stringify(who));
}
// the shared lines, one per key (and list item) and cast voice: { name, key, i, speaker: '@<voice>', words, ch, file,
// ids (the residents of that voice who may say it) }, and voices: { speaker id: '@<voice>' } (the manifest's
// `sharedVoice`, what voice.js looks the words up under when the speaker has no file of their own)
export function sharedLines(E, rules) {
  const out = [], voices = {};
  if (!rules.length) return { lines: out, voices };
  const R = residents(), C = cast();
  for (const rule of rules) {
    const re = new RegExp(rule.keys), keys = Object.keys(E).filter((k) => re.test(k)).sort();
    if (!keys.length) throw new Error(`DUBMAP-283: the shared rule ${rule.keys} names no key`);
    for (const key of keys) {
      const ids = groupOf(R, rule.who, key);
      if (!ids.length) throw new Error(`DUBMAP-283: nobody may say ${key} (shared rule ${rule.keys}, who ${JSON.stringify(rule.who)})`);
      const byVoice = new Map();
      for (const id of ids) {
        const sp = speakerOf('n_' + id), V = sp && voiceOf(C, sp.id);
        if (!V) throw new Error(`DUBMAP-283: ${id} (a speaker of ${key}) has no cast voice`);
        voices[sp.id] = '@' + V.as;
        const b = byVoice.get(V.as) || { ids: [], ch: null };
        b.ids.push(id);
        const ch = AREA_CH[R[id].area];
        if (!b.ch || storyRank(ch) < storyRank(b.ch)) b.ch = ch;
        byVoice.set(V.as, b);
      }
      const v = E[key], list = Array.isArray(v) ? v : [v];
      list.forEach((words, i) => {
        if (!sayable(words)) return;
        for (const [as, b] of [...byVoice].sort(([a], [c]) => a.localeCompare(c))) out.push({ name: key + (Array.isArray(v) ? '-' + (i + 1) : '') + '@voice-' + as, key, i: Array.isArray(v) ? i : null, speaker: '@' + as, words, ch: b.ch, file: rule.file, ids: b.ids });
      });
    }
  }
  return { lines: out, voices: Object.fromEntries(Object.entries(voices).sort(([a], [b]) => a.localeCompare(b))) };
}

// DUB-ALL: the lines of the source files outside CHAPTERS (dub-all.mjs sideScan), each with the chapter it is first
// heard in (its pack: the chapter's packs are fetched ahead while it is played): a key's own ending (rs_<id>_evac,
// idle_<id>_home), else its file's first chapter (SIDE_CH, from the file's own header); `tier` orders the rendering
// (0 the first two chapters, 1 the side quests and systems, 2 the residents' chatter)
const STORY = ['well', 'project', 'zeelich', 'dig', 'steam', 'pass', 'observatory', 'evacuation', 'council', 'throttle', 'ballastra', 'balances', 'survey', 'network', 'shell', 'core', 'home'];
export const storyRank = (ch) => { const i = STORY.indexOf(ch); return i < 0 ? STORY.length : i; };
const SIDE_CH = {
  'src/game/dinofly.js': 'well', 'src/game/story/prologue.js': 'well', 'src/game/story/sewers.js': 'well', 'src/game/story/citizens.js': 'well', 'src/game/story/stands.js': 'well', 'src/game/story/shops.js': 'well', 'src/game/story/magic.js': 'well', 'src/game/story/islands.js': 'well', 'src/game/story/hostel.js': 'well', 'src/game/story/npcs179.js': 'well', 'src/game/townbusy.js': 'well', 'src/game/harbourlife.js': 'well', 'src/game/townplay.js': 'well', 'src/main.js': 'well', 'src/game/story/keysclover.js': 'well', 'src/game/story/interiors.js': 'well',
  'src/game/story/life.js': 'project', 'src/game/story/arsenal.js': 'project', 'src/game/story/kit2.js': 'project', 'src/game/story/oneplace.js': 'project', 'src/game/story/wave4.js': 'project', 'src/game/story/kit2b.js': 'project', 'src/game/story/vehicles2.js': 'zeelich',
  'src/game/story/zeelife.js': 'zeelich', 'src/game/story/ferry.js': 'zeelich', 'src/game/story/workshop.js': 'zeelich', 'src/game/story/yearslate.js': 'zeelich', 'src/game/story/wave8.js': 'zeelich', 'src/game/story/isleslife.js': 'zeelich', 'src/game/story/quietchannel.js': 'zeelich',
  'src/game/story/depth.js': 'dig', 'src/game/story/kesh.js': 'dig', 'src/game/story/liftbelow.js': 'dig', 'src/game/story/offwall.js': 'dig', 'src/game/story/purposes.js': 'dig', 'src/game/story/francos.js': 'dig', 'src/game/story/bu70.js': 'dig', 'src/game/story/ihomes.js': 'dig', 'src/game/story/wave5.js': 'dig',
  'src/game/story/dinofly206.js': 'network', 'src/game/dinofly206.js': 'network',
  'src/game/story/desertlife.js': 'pass', 'src/game/story/hamlife.js': 'pass',
  'src/game/story/wave7.js': 'evacuation', 'src/game/story/p68.js': 'evacuation', 'src/game/story/islandpeople.js': 'council', 'src/game/story/deeplife.js': 'ballastra',
};
const KEY_CH = { dry: 'well', hot: 'project', gone: 'project', evac: 'evacuation', home: 'home', steam: 'steam', council: 'council', network: 'network' };
// (interface words a helper's argument can hold: a toast, an objective, a journal line, a marker, an item's name)
const UI_KEY = /(^|_)(toast|obj|j|sub|mk|goal|where|it|room|ihn|lbl|label|title|hint|prompt|card|log|tip)(_|$)|^(p|it|n|t2_n)_/;
const UI_HARD = /(^|_)(toast|obj|j|sub|mk|goal|it|itd|room|ihn|lbl|label|title)(_|$)|^(p|it|n|t2_n)_/;
// (a resident's own lines, keys built from the speaker's id: rs_<id>_<state> (citizens.js), ip_<id>_<state>
//  (islandpeople.js): their speaker is that id; the residents' chatter)
const OWN_ID = /^(rs|ip)_/;
const CHATTER = /^(rs|ip|idle|ro|rm|hb)_|_(after|later|idle|again)(_|\d|$)/;
// (speakers a file picks by its own logic. Not here: townbusy.js's bubbles (Maro and Tilde overheard, ro_, and Doran at
//  his rod, harbourlife.js rf_: dub-lines.json `match`; the bumps, rb_, and the children's play, townplay.js rp_, said
//  by whichever resident it is: dub-lines.json `shared`, one file per cast voice, sharedLines() below)
const SIDE_RULES = [
  // (ferry.js: its crew speak by NAME (Oshra as n_oshra); deeplife.js talkFirst: the crew's `${id}_home`, Baldino's
  //  dp_bal_ in chapters 15-16, Vesk's dp_vesk_ at the core)
  { file: 'src/game/story/ferry.js', key: /^lf_(oshra|ossel|wick)_/, id: (m) => (m[1] === 'oshra' ? 'oshra' : 'lf_' + m[1]) },
  { file: 'src/game/story/deeplife.js', key: /^dp_bal_/, id: () => 'baldino' },
  { file: 'src/game/story/deeplife.js', key: /^dp_vesk_/, id: () => 'vesk' },
  { file: 'src/game/story/deeplife.js', key: /^(dp_(?:guard|tolli|sala))_home/, id: (m) => m[1] },
  // (ihomes.js: a room's own look (its id's key, ih_<room>, with lookKey's _<state> and _after) and its kind's
  //  (ihk_<piece>) are Twinsen's, story/ihomes.js interact 'ihlook'; a shut door's line (ih_shut_, ex:) is narration)
  { file: 'src/game/ihomes.js', key: /^(ihk_[a-z0-9_]+|ih_(?!shut)[a-z0-9_]+)$/, id: () => 'hero' },
];
const SWITCHED = /(^|\/)(p68|bu70|dinofly206)\.js$/;   // (?principal68=1, ?bu70=new, ?dinofly206=1)
let SIDE = null;
export async function sideLines(E) {
  if (SIDE) return SIDE;
  const { sideScan } = await import('./dub-all.mjs');
  const covered = new Set(Object.values(CHAPTERS).flatMap((C) => C.files.map((f) => (Array.isArray(f) ? null : f))).filter(Boolean));
  const R = sideScan(E, srcFiles().filter((f) => !covered.has(f)), scan, LBA3);
  const lines = [], ownId = [];
  const chOf = (file, key) => { const m = /_([a-z]+)$/.exec(key); return (m && KEY_CH[m[1]]) || (/^idle_.*_([a-z]+)$/.exec(key)?.[1]) || SIDE_CH[file] || 'home'; };
  for (const x of R.resolved) {
    // (DUBALL-271: a key a speaking helper says (look(key), say1(npc, key), T(key)) is a line whatever its name: Tali's
    //  ow_c1_hint, Twinsen's w4r_card. Only interface words named so are left: a key built from a prefix, or one whose
    //  name says toast, item, journal, marker. The helpers' toasts and items are no longer taken for lines at all:
    //  dub-all.mjs reads only the helper's own key argument, and stops at an arrow function's body)
    if (x.how !== 'pair' && (x.how === 'prefix' ? UI_KEY : UI_HARD).test(x.key)) continue;
    lines.push({ id: x.id, key: x.key, at: x.at, group: x.group, slot: x.slot, file: x.file, ch: STORY.includes(chOf(x.file, x.key)) ? chOf(x.file, x.key) : 'home', side: true });
  }
  const got = new Set(lines.map((x) => x.key));
  for (const x of R.unresolved) {
    if (got.has(x.key) || !OWN_ID.test(x.key) || UI_KEY.test(x.key)) continue;
    const parts = x.key.split('_');
    let id = null;
    for (let j = parts.length; j > 1 && !id; j--) { const c = parts.slice(1, j).join('_'); if (('n_' + c) in E && speakerOf('n_' + c)) id = c; }
    if (!id) continue;
    got.add(x.key);
    const e = { id, key: x.key, at: x.line * 100, group: 'own:' + id + ':' + x.key, file: x.file, ch: chOf(x.file, x.key), side: true };
    lines.push(e); ownId.push(e);
  }
  // DUBALL-271: a resident's lines keyed from their own id by a template the scan cannot read, `hs_${k}_${ph}` (the
  // hostel), `${id}_${st}` (isleslife.js), ih_<keeper>_<state> (ihomes.js), hl_monk_<phase>_2: a key with no literal
  // use, or one whose use is unresolved, that begins with a speaker's id (the longest), where that id is a person the
  // source defines (quoted somewhere outside the text files): that person's
  const quoted = new Set(), home = {};   // (home: id -> the chapter of the file (and island home) that defines the person)
  const IH_CH = (door) => (/^(kesh-|post-|hacienda|hall|house s|s\d)/.test(door) ? 'dig' : /^ham-/.test(door) ? 'pass' : 'zeelich');
  for (const f of srcFiles()) {
    if (f.startsWith('src/game/text/') || /he-text/.test(f)) continue;
    const src = readFileSync(join(LBA3, f), 'utf8');
    for (const m of src.matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) { quoted.add(m[1]); if (('n_' + m[1]) in E && SIDE_CH[f] && !home[m[1]]) home[m[1]] = SIDE_CH[f]; }
    for (const m of src.matchAll(/^\s*([a-z][a-zA-Z0-9_]*):\s*\{/gm)) if (('n_' + m[1]) in E) { quoted.add(m[1]); if (SIDE_CH[f]) home[m[1]] ||= SIDE_CH[f]; }
    // (ihomes.js: a keeper's island home, `'kesh-…': { …, keeper: 'ih_dela' }`: the Kesh homes are chapter 4's, the
    //  Hamalayi's chapter 6's, the islands' from chapter 3 on)
    if (f === 'src/game/ihomes.js') for (const m of src.matchAll(/^\s*'([^']+)':\s*\{[^\n]*keeper:\s*'([a-z_]+)'/gm)) home[m[2]] = IH_CH(m[1]);
  }
  const unres = new Set(R.unresolved.map((x) => x.key)), used = new Set([...R.resolved, ...R.unvoiced, ...R.unresolved].map((x) => x.key));
  for (const k of Object.keys(E)) {
    if (got.has(k) || k.startsWith('n_') || UI_KEY.test(k) || (used.has(k) && !unres.has(k)) || quoted.has(k)) continue;
    if (![].concat(E[k]).some((s) => typeof s === 'string' && /[A-Za-z]/.test(s))) continue;
    const p = k.split('_');
    let id = null;
    for (let j = p.length - 1; j >= 1 && !id; j--) { const c = p.slice(0, j).join('_'); if (('n_' + c) in E && quoted.has(c) && speakerOf('n_' + c)) id = c; }
    if (!id) continue;
    got.add(k);
    const file = R.unresolved.find((x) => x.key === k)?.file || 'src/game/text';
    // (its chapter: a key ending that names one where it is a story chapter's (evac, home, council, network, steam), else
    //  where the person lives; not dry/hot/gone, Citadel's states, which for a Kesh keeper say nothing of the chapter)
    const end = /_([a-z]+)$/.exec(k)?.[1], kc = ['evac', 'home', 'council', 'network', 'steam'].includes(end) ? KEY_CH[end] : null;
    const e = { id, key: k, at: 0, group: 'own:' + id + ':' + k, file, ch: kc || home[id] || chOf(file, k), side: true };
    lines.push(e); ownId.push(e);
  }
  // (the speakers a file decides from its own data, read from the source: SIDE_RULES; an `of:` table, isleslife.js's
  //  INDOOR: il_ulla: { ..., of: 'ot_ulla' }: the keys il_ulla, il_ulla_2, il_ulla_<state> are Ulla's)
  const all = [...R.unresolved, ...R.unvoiced];
  for (const f of new Set(all.map((x) => x.file))) {
    const src = readFileSync(join(LBA3, f), 'utf8'), own = {};
    for (const m of src.matchAll(/^\s*([a-z][a-z0-9_]*):\s*\{[^\n}]*\bof:\s*'([a-z][a-z0-9_]*)'/gm)) if (('n_' + m[2]) in E) own[m[1]] = m[2];
    // (a talk method the file dispatches by the npc's id: `if (id === 'il_jaspa') return this.jaspaTalk(npc)`, `case
    //  'x': return this.xTalk(npc)`: a line its helpers say as the npc (after(npc, keys), say1(npc, key)) is that id's)
    const disp = {};
    for (const m of src.matchAll(/(?:id === '([a-z][a-z0-9_]*)'\)|case '([a-z][a-z0-9_]*)':)\s*return this\.([A-Za-z_$][\w$]*)\(npc/g)) if (('n_' + (m[1] || m[2])) in E) disp[m[3]] = m[1] || m[2];
    const lines0 = src.split('\n');
    const methodAt = (ln) => { for (let i = ln - 1; i >= 0; i--) { const m = /^ {2}([A-Za-z_$][\w$]*)\(npc\b[^)]*\)\s*\{/.exec(lines0[i]); if (m) return m[1]; if (/^ {2}[A-Za-z_$][\w$]*\([^)]*\)\s*\{/.test(lines0[i])) return null; } return null; };
    for (const x of all.filter((y) => y.file === f)) {
      if (got.has(x.key) || UI_KEY.test(x.key)) continue;
      let id = null;
      for (const R0 of SIDE_RULES) { const m = R0.file === f && R0.key.exec(x.key); if (m) { id = R0.id(m); break; } }
      if (!id) { const p = x.key.split('_'); for (let j = p.length; j >= 2 && !id; j--) id = own[p.slice(0, j).join('_')] || null; }
      if (!id && x.line && /the npc$|^after$/.test(x.ctx || '')) id = disp[methodAt(x.line)] || null;
      // (a helper that speaks as the npc talked to (say1(npc, key), one(key) with the npc's own name): the speaker whose
      //  id the key holds, lf_oshra_tea Oshra's (n_lf_oshra), dx_jaspa_1 Jaspa's)
      if (!id && /the npc$|^after$/.test(x.ctx || '')) { const p = x.key.split('_'); for (let i = 0; i < p.length && !id; i++) for (let j = p.length; j > i && !id; j--) { const c = p.slice(i, j).join('_'); if (c.length > 2 && ('n_' + c) in E && speakerOf('n_' + c)) id = c; } }
      if (!id || !speakerOf('n_' + id)) continue;
      got.add(x.key);
      lines.push({ id, key: x.key, at: (x.line || 0) * 100, group: 'rule:' + f + ':' + id, file: f, ch: chOf(f, x.key), side: true });
    }
  }
  // (tier 3: places behind a URL switch that is off by default, ?principal68=1 and ?bu70=new: rendered last)
  for (const e of lines) e.tier = SWITCHED.test(e.file) ? 3 : storyRank(e.ch) <= 1 ? 0 : CHATTER.test(e.key) ? 2 : 1;
  // (story order: the opening and the first hours, the side quests and systems, the residents' chatter; each by chapter)
  lines.sort((a, b) => a.tier - b.tier || storyRank(a.ch) - storyRank(b.ch) || a.file.localeCompare(b.file) || a.at - b.at);
  return (SIDE = { lines, R, ownId });
}

// DUBALL-271: what the collection cannot place: the side scan's unresolved keys, in a file that gives lines to speakers,
// with words no dubbed file speaks, that are no collected line and not interface (UI_KEY). tests/dub-all.mjs check 3
// fails on any of these not named in dub-lines.json `silent`: a spoken line the scan misses shows up there
// (DUBMAP-283: and a file that puts a resident's line in a bubble over the head, townbusy.js say(n, key) and its callers
//  B.say(r, key) (townplay.js, harbourlife.js): their keys were not checked before, and the children's play hid there)
const SPEAKS = /say\(\s*'n_|\.chain\(|say\(\s*(?:npc|n|NAME|who|name)\b|'n_'\s*\+|\.say\(\s*(?:r|n)\s*,/;
const speaksFile = (f) => SPEAKS.test(readFileSync(join(LBA3, f), 'utf8'));
export async function unplaced() {
  const E = (await text()).en, { lines: L } = await collect(Object.keys(CHAPTERS)), { R } = await sideLines(E), M = readManifest();
  const norm = (s) => String(s).replace(/\s+/g, ' ').trim().toLowerCase();
  const dubbed = new Set(Object.values(M.lines).map((m) => norm(m.words))), got = new Set(L.map((e) => e.key)), seen = new Set(), out = [];
  // (DUBMAP-283: a key a `shared` rule names is placed, also when its words are another shared key's in the same voice
  //  (rp_tag_0 is rb_kid_1's "Tag! You're it!": one file serves both))
  const extra = existsSync(LINES_FILE) ? JSON.parse(readFileSync(LINES_FILE, 'utf8')) : {};
  for (const r of extra.shared || []) { const re = new RegExp(r.keys); for (const k of Object.keys(E)) if (re.test(k)) got.add(k); }
  for (const x of R.unresolved) {
    if (got.has(x.key) || seen.has(x.key) || UI_KEY.test(x.key)) continue;
    seen.add(x.key);
    const w = [].concat(E[x.key]).filter((s) => sayable(s) && !dubbed.has(norm(s)));
    if (w.length && speaksFile(x.file)) out.push({ file: x.file, key: x.key, words: w[0] });
  }
  // (and every key with words that no source file names at all, not even as a prefix the scan saw: built at run time
  //  in a way no rule reads, or not used. The weekly dinner's om_m0_* hid here before a `match` took them)
  const used = new Set([...R.resolved, ...R.unvoiced, ...R.unresolved].map((x) => x.key));
  const quoted = new Set();
  for (const f of srcFiles()) { if (f.startsWith('src/game/text/') || /he-text/.test(f)) continue; for (const m of readFileSync(join(LBA3, f), 'utf8').matchAll(/'([a-z][a-zA-Z0-9_]*)'/g)) quoted.add(m[1]); }
  for (const k of Object.keys(E)) {
    if (got.has(k) || seen.has(k) || used.has(k) || quoted.has(k) || k.startsWith('n_') || UI_KEY.test(k)) continue;
    const w = [].concat(E[k]).filter((s) => sayable(s) && !dubbed.has(norm(s)));
    if (w.length) out.push({ file: 'src/game/text', key: k, words: w[0] });
  }
  return out;
}

// ---------------------------------------------------------------- the cast
export function cast() { return JSON.parse(readFileSync(CAST_FILE, 'utf8')); }
const DEFAULT_SETTINGS = { stability: 0.5, similarity_boost: 0.8, style: 0.3, use_speaker_boost: true, speed: 1 };
// the voice and its settings for a speaker id: the cast's own entry (aliases: hero -> twinsen), else the `cast` map (a
// resident -> a library voice of `voices`); null: not cast yet (the line keeps the Expressive voice)
export function voiceOf(C, id) {
  // (DUBMAP-283: '@<voice>', a shared line's speaker: that cast voice itself, a character's own entry or a library voice)
  if (typeof id === 'string' && id.startsWith('@')) {
    const as = id.slice(1), own = C[as] && C[as].voice_id ? C[as] : null, e = own || C.voices?.[as];
    return e ? { voice_id: e.voice_id, settings: { ...DEFAULT_SETTINGS, ...(e.settings || {}) }, as, model: e.model || V4_MODEL } : null;
  }
  const cid = C.aliases?.[id] || id;
  const own = C[cid] && C[cid].voice_id ? C[cid] : null;
  const ref = !own && C.cast?.[cid];
  const e = own || (ref && C.voices?.[ref]) || null;
  if (!e) return null;
  // (DUBALL-271, the user: every character on eleven_v4: a voice without a model of its own speaks on V4_MODEL, so a
  //  line still on eleven_multilingual_v2 no longer matches its hash and is rendered again)
  return { voice_id: e.voice_id, settings: { ...DEFAULT_SETTINGS, ...(e.settings || {}) }, as: own ? cid : ref, model: e.model || V4_MODEL };
}

// ---------------------------------------------------------------- the API (the key is read here and only sent as a header)
function apiKey(args) {
  let k = process.env.ELEVENLABS_API_KEY || '';
  if (!k && typeof args.key === 'string' && existsSync(args.key)) k = readFileSync(args.key, 'utf8');
  if (!k.trim()) { console.error('No ElevenLabs key: set ELEVENLABS_API_KEY or pass --key <file>. Nothing was sent.'); process.exit(2); }
  return k.trim();
}
async function api(key, path, body, { binary = false, method = 'POST' } = {}) {
  for (let attempt = 0; ; attempt++) {
    const r = await fetch(API + path, { method, headers: { 'xi-api-key': key, 'content-type': 'application/json', accept: binary ? 'audio/mpeg' : 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.ok) return binary ? Buffer.from(await r.arrayBuffer()) : r.json();
    const msg = (await r.text()).slice(0, 300).replace(/[A-Za-z0-9_]{32,}/g, '…');   // (never echo anything key-like)
    if ((r.status === 429 || r.status >= 500) && attempt < 4) { await new Promise((res) => setTimeout(res, 2500 * (attempt + 1))); continue; }
    throw new Error(`ElevenLabs ${path.split('?')[0]}: ${r.status} ${msg}`);
  }
}
// (a key without the user_read permission cannot read the account's counter: the counter is then unknown (0 of ∞), the
//  budget guards the run, and the API itself refuses a render past the account's limit)
async function used(key) {
  try { const s = await api(key, '/v1/user/subscription', null, { method: 'GET' }); return { used: s.character_count, limit: s.character_limit }; }
  catch (e) { if (!/user_read|missing_permissions/.test(String(e?.message || e))) throw e; console.log('(the key cannot read the account counter: user_read missing; going on within the budget)'); return { used: 0, limit: Infinity }; }
}

// ---------------------------------------------------------------- measuring a file (ffmpeg)
export function measure(file) {
  const dur = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim();
  // (ebur128 writes its summary to stderr and exits 0)
  const err = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr || '';
  const sum = err.slice(err.lastIndexOf('Summary'));
  const I = /I:\s+(-?[\d.]+) LUFS/.exec(sum), P = /Peak:\s+(-?[\d.]+) dBFS/.exec(sum);
  const lufs = I ? +I[1] : null, peak = P ? +P[1] : null;
  // the envelope (the mouth): 50 ms RMS frames of the mono signal, 0-35 (one base-36 character each), 40 dB of range
  const raw = execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', '-i', file, '-ac', '1', '-ar', '8000', '-f', 'f32le', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + (raw.length & ~3)));
  const N = 400, fr = [];
  for (let i = 0; i < x.length; i += N) { let s = 0, n = 0; for (let j = i; j < Math.min(x.length, i + N); j++) { s += x[j] * x[j]; n++; } fr.push(Math.sqrt(s / Math.max(1, n))); }
  const top = Math.max(1e-6, ...fr);
  const env = fr.map((r) => Math.max(0, Math.min(35, Math.round(((20 * Math.log10(r / top + 1e-9) + 40) / 40) * 35))));
  const on = env.findIndex((e) => e > 8), off = env.length - 1 - [...env].reverse().findIndex((e) => e > 8);
  // (the gain to LUFS_TARGET, kept so the true peak stays under -1 dBFS)
  let gain = lufs == null ? 1 : Math.pow(10, (LUFS_TARGET - lufs) / 20);
  if (peak != null) gain = Math.min(gain, Math.pow(10, (-1 - peak) / 20));
  return { dur: +dur.toFixed(3), lufs, peak, gain: +gain.toFixed(3), a: on < 0 ? 0 : +(on * 0.05).toFixed(2), e: on < 0 ? +dur.toFixed(2) : +Math.min(dur, (off + 1) * 0.05).toFixed(2), env: env.map((e) => e.toString(36)).join('') };
}

// ---------------------------------------------------------------- the manifest
const hash = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16);
// what a file was made from: the exact English words, the voice, its settings, the model (and a film line's speed)
// (29.11: a voice may name its own model, the cast entry's `model` (the user: the main characters on eleven_v4); the
//  others keep MODEL, so their hashes are unchanged)
export const lineHash = (e, V, speed = V.settings.speed) => hash(JSON.stringify([e.words, V.voice_id, { ...V.settings, speed }, V.model || MODEL]));
export function readManifest() {
  const f = join(OUT, 'manifest.json');
  return existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : { version: 1, model: MODEL, format: FORMAT, lufs: LUFS_TARGET, lines: {} };
}
export function writeManifest(M) {
  mkdirSync(OUT, { recursive: true });
  const lines = Object.fromEntries(Object.entries(M.lines).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(join(OUT, 'manifest.json'), JSON.stringify({ ...M, lines }, null, 0).replace(/\},"/g, '},\n"') + '\n');
}
// the words as sent: a thought in parentheses is said without them
const ttsText = (w) => w.replace(/^\((.*)\)$/s, '$1').replace(/[()]/g, '');

// ---------------------------------------------------------------- commands
function parse(argv) {
  const a = { _: [] };
  for (let i = 0; i < argv.length; i++) { const s = argv[i]; if (s.startsWith('--')) { const k = s.slice(2); a[k] = argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[++i] : true; } else a._.push(s); }
  return a;
}
function todoOf(L, C, M) {
  return L.filter((e) => { const V = voiceOf(C, e.speaker); if (!V) return false; const m = M.lines[e.name];
    // (a case-only change, e.g. "project" → "Project" (28.11), sounds the same: the file is kept, nothing is sent)
    if (m && m.voice === V.voice_id && (m.model || null) === (V.model || null) && typeof m.words === 'string' && m.words.toLowerCase() === e.words.toLowerCase() && existsSync(join(OUT, m.file))) return false;
    return !m || (m.hash !== lineHash(e, V) && m.hash !== lineHash(e, V, m.speed)) || !existsSync(join(OUT, m.file)); });
}

// (DUBALL-271) a line with a file already (made by an older voice or model: rendered again, but after the missing ones)
const hasFile = (M, e) => { const m = M.lines[e.name]; return !!m && existsSync(join(OUT, m.file)); };
const MAIN_CAST = new Set(['hero', 'zoe', 'baldino', 'vesk', 'sendell', 'oren', 'arthur', 'gilbert', 'mira']);
// the order lines are rendered in: missing before re-made; the main cast's story lines, the rest of the story's, the
// side lines (tier 0 the first chapters, 1 the side quests, 2 the residents' chatter, 3 behind a switch); each in story order
export function priority(e, M) {
  const miss = M && !hasFile(M, e) ? 0 : 100;
  const band = !e.side ? (MAIN_CAST.has(e.speaker) ? 0 : 1) : 2 + (e.tier ?? 1);
  return miss + band * 20 + storyRank(e.ch) / 20;
}
async function dub(args, chs) {
  const { lines: L, voices } = await collect(chs), C = cast(), M = readManifest();
  // (DUBMAP-283: the speaker -> cast voice map voice.js finds the shared lines by, written with them; with --ch, the
  //  whole game's map is kept and this collection's entries put over it)
  if (!args.dry) M.sharedVoice = Object.fromEntries(Object.entries({ ...(M.sharedVoice || {}), ...voices }).sort(([a], [b]) => a.localeCompare(b)));
  const budget = +(args.budget || 45000);
  const only = args.only ? new Set(String(args.only).split(',')) : null;
  // (DUB-ALL: --tier n renders the side lines up to that tier only: 0 the first two chapters' side lines, 1 the side
  //  quests and systems, 2 the residents' chatter; the chapters' own lines have no tier and always count)
  const tier = args.tier === undefined ? Infinity : +args.tier;
  // (DUBALL-271: --except a,b leaves those speakers out (the children, re-cast by KIDVOICE-270); --missing renders only
  //  lines with no file yet, not the ones made again for a new voice or model; the order: lines with no file first,
  //  then by priority(): the main cast's story lines, the other story lines, the side lines by tier)
  const except = args.except ? new Set(String(args.except).split(',')) : new Set();
  // (NBPACE-1612: --redo renders the --only lines again even when their file is current, and --nofit keeps them at the
  //  voice's own speed: no faster retry for a film slot they overrun; for a line whose film plays it at its own length)
  const todo = (args.redo && only ? L.filter((e) => voiceOf(C, e.speaker) && (only.has(e.key) || only.has(e.name))) : todoOf(L, C, M)).filter((e) => (!only || only.has(e.key) || only.has(e.name) || only.has(e.speaker)) && !(e.tier > tier) && !except.has(e.speaker) && !(args.missing && hasFile(M, e)))
    .map((e, i) => ({ e, i, p: priority(e, M) })).sort((a, b) => a.p - b.p || a.i - b.i).map((x) => x.e);
  const est = todo.reduce((s, e) => s + ttsText(e.words).length, 0);
  console.log(`to render: ${todo.length} lines, about ${est} characters (budget ${budget})`);
  if (args.dry) return;
  if (!todo.length) { await (await import('./pack.mjs')).repack(); return; }
  const key = apiKey(args);
  const u0 = await used(key);
  console.log(`account: ${u0.used} of ${u0.limit} characters used this month`);
  // (--rate r: the share of the characters sent that the account is actually charged, as its history shows (about 0.44
  //  on 29.11); the guard then counts est × r. Without it, every character counts)
  const rate = Math.min(1, Math.max(0.1, +args.rate || 1));
  if (u0.used + Math.min(est, budget) * rate > u0.limit) { console.error('Not enough characters left this month; nothing sent.'); process.exit(3); }
  mkdirSync(OUT, { recursive: true });
  let sent = 0, n = 0, stop = null;
  // (REDUB-V4-280: the file is overwritten as soon as the API answers, so the manifest is written after every line: a
  //  stop between the two (an API error such as the month's credits running out, or a killed run) can no longer leave a
  //  new file under the entry of the old one; an API error ends the run cleanly, with what was rendered kept)
  for (const e of todo) {
    const V = voiceOf(C, e.speaker);
    const words = ttsText(e.words);
    if (sent + words.length > budget) { console.log(`budget reached (${sent} sent); stopping. Re-run to continue.`); break; }
    // (a film's line must end before the next one starts: rendered again a little faster if it does not, at most 1.15)
    let speed = V.settings.speed, buf = null, meas = null, made = speed;
    for (let pass = 0; pass < 2; pass++) {
      const body = { text: words, model_id: V.model || MODEL, voice_settings: { ...V.settings, speed }, seed: parseInt(hash(e.name).slice(0, 7), 16) };
      if (e.prev) body.previous_text = ttsText(e.prev);
      if (e.next) body.next_text = ttsText(e.next);
      try { buf = await api(key, `/v1/text-to-speech/${V.voice_id}?output_format=${FORMAT}`, body, { binary: true }); } catch (err) { stop = err; break; }
      sent += words.length;
      const f = join(OUT, e.name + '.mp3');
      writeFileSync(f, buf);
      meas = measure(f);
      made = speed;
      const room = e.slot && !args.nofit ? e.slot.room - 0.1 : Infinity;
      if (pass === 0 && meas.e > room && speed < 1.15 && sent + words.length <= budget) { speed = Math.min(1.15, +(speed * Math.min(1.15, (meas.e / room) * 1.02)).toFixed(3)); continue; }
      break;
    }
    if (stop && !meas) break;   // (the first request failed: the old file and its entry are untouched)
    // (a retry at a faster speed failed: the file on disk is the first pass's, measured; keep that)
    M.lines[e.name] = { file: e.name + '.mp3', key: e.key, i: e.i, speaker: e.speaker, voice: V.voice_id, as: V.as, ch: e.ch, words: e.words, hash: lineHash(e, V, made), speed: made, fmt: FORMAT, ...(V.model ? { model: V.model } : {}), bytes: buf.length, ...meas, ...(e.slot ? { slot: e.slot } : {}), ...(e.narr ? { narr: e.narr === 2 ? 2 : 1 } : {}) };
    n++;
    writeManifest(M);
    if (n % 10 === 0) console.log(`${n}/${todo.length} lines, ${sent} characters sent`);
    if (stop) break;
  }
  writeManifest(M);
  if (stop) console.log(`stopped by the API after ${n} lines (${sent} characters sent): ${String(stop.message || stop).slice(0, 300)}`);
  // (VOICE-PACKS: the packs the artifact and itch ship, rebuilt for what changed; tools/voices/pack.mjs. --nopack leaves
  //  them for a later `dub.mjs pack`, when a long render runs in several parts)
  if (!args.nopack) await (await import('./pack.mjs')).repack();
  const u1 = await used(key);
  console.log(`done: ${n} lines rendered, ${sent} characters sent; the account's counter moved ${u1.used - u0.used} (now ${u1.used} of ${u1.limit})`);
}

// DUBMAP-283: what is left to render, priced offline (no key read, nothing sent): the lines `dub` would send now
// (todoOf: no file yet, or a file made from other words, voice, settings or model, eleven_multilingual_v2 among them),
// split into the shared lines (bump barks, the children's play: one per cast voice), Arthur, Tim and Lulu, and the
// rest; each as missing (no file) or remade (a file on an older voice or model); the characters are those sent
// (ttsText), the account's estimate at --rate (default 0.44, REDUB-V4-280's measured share). tests/dub-all.mjs check 3's
// own counts (no file, not on eleven_v4) beside it.
const CHILD_IDS = new Set(['arthur', 'tim', 'lulu']);
export async function gapOf() {
  const { lines: L } = await collect(Object.keys(CHAPTERS)), C = cast(), M = readManifest();
  const todo = todoOf(L, C, M);
  const part = (e) => (e.shared ? 'shared (rb_, rp_: one per cast voice)' : CHILD_IDS.has(e.speaker) ? 'Arthur, Tim, Lulu' : 'everyone else');
  const rows = {}, z = () => ({ missing: 0, missingChars: 0, remake: 0, remakeChars: 0 });
  for (const e of todo) { const r = (rows[part(e)] ||= z()), n = ttsText(e.words).length; if (hasFile(M, e)) { r.remake++; r.remakeChars += n; } else { r.missing++; r.missingChars += n; } }
  const total = Object.values(rows).reduce((t, r) => { for (const k in r) t[k] += r[k]; return t; }, z());
  const noFile = L.filter((e) => { const m = M.lines[e.name]; return !m || !existsSync(join(OUT, m.file)) || m.words.toLowerCase() !== e.words.toLowerCase() || m.speaker !== e.speaker; });
  const notV4 = L.filter((e) => { const m = M.lines[e.name]; return m && m.model !== V4_MODEL; });
  const sum = (A) => A.reduce((s, e) => s + e.words.length, 0);
  return { lines: L.length, todo: todo.length, todoChars: todo.reduce((s, e) => s + ttsText(e.words).length, 0), rows, total, check3: { noFile: noFile.length, noFileChars: sum(noFile), notV4: notV4.length, notV4Chars: sum(notV4) } };
}
async function usage(args) {
  const G = await gapOf(), rate = +args.rate || 0.44;
  if (args.json) { console.log(JSON.stringify({ ...G, rate, account: Math.round(G.todoChars * rate) }, null, 1)); }
  else {
    console.log(`${G.lines} spoken lines collected; to render now (dub): ${G.todo} lines, ${G.todoChars} characters sent, about ${Math.round(G.todoChars * rate)} account characters at ${rate}`);
    console.log('| Part | No file yet | On an older voice or model | Together |\n|---|---|---|---|');
    for (const [n, r] of [...Object.entries(G.rows), ['**all**', G.total]]) console.log(`| ${n} | ${r.missing} (${r.missingChars}) | ${r.remake} (${r.remakeChars}) | ${r.missing + r.remake} (${r.missingChars + r.remakeChars}) |`);
    console.log(`tests/dub-all.mjs check 3: ${G.check3.noFile} lines without their file (${G.check3.noFileChars} characters), ${G.check3.notV4} not on ${V4_MODEL} (${G.check3.notV4Chars})`);
    const budget = Math.max(45000, Math.ceil((G.todoChars + 500) / 1000) * 1000);
    console.log(`render it all: node tools/voices/dub.mjs dub --rate ${rate}${budget > 45000 ? ' --budget ' + budget : ''}`);
  }
  // (the account's counter only when a key is there and not --offline; without one, nothing more and exit 0)
  if (args.offline) return;
  let k = process.env.ELEVENLABS_API_KEY || '';
  if (!k && typeof args.key === 'string' && existsSync(args.key)) k = readFileSync(args.key, 'utf8');
  if (!k.trim()) { console.log('(no key: the account\'s counter was not read)'); return; }
  const u = await used(k.trim());
  console.log(`${u.used} of ${u.limit} characters used this month`);
}

// DUB-ALL: the audit (docs/lba-maturity/DUB-ALL.md): every voiced line the collection finds, by source file and by
// speaker, dubbed or not, against an earlier manifest (--before <manifest.json>: what was dubbed then); the lines the
// side scan could not give a speaker, and those it found unvoiced (narration, interface). --json <file> writes it all.
async function audit(args) {
  const { lines: L, exempt, staged } = await collect(Object.keys(CHAPTERS));
  const M = readManifest(), B = args.before ? JSON.parse(readFileSync(args.before, 'utf8')) : { lines: {} };
  const now = new Set(Object.values(M.lines).map((e) => lineKey(e.speaker, e.words)));
  const was = new Set(Object.values(B.lines).map((e) => lineKey(e.speaker, e.words)));
  const fileOf = (e) => e.side || (/^(src\/[^:]+)/.exec(e.group || '')?.[1]) || (e.group?.startsWith('idle:') ? '(chapter idle lines)' : e.group?.startsWith('extra:') ? '(dub-lines.json)' : '(other)');
  const area = (e) => (e.side ? 'side' : 'chapters');
  const T = { files: {}, speakers: {}, areas: {}, total: { lines: 0, chars: 0, before: 0, beforeChars: 0, now: 0, nowChars: 0 } };
  const add = (o, e) => { o.lines++; o.chars += e.words.length; const k = lineKey(e.speaker, e.words); if (was.has(k)) { o.before++; o.beforeChars += e.words.length; } if (now.has(k)) { o.now++; o.nowChars += e.words.length; } else (o.missing ||= []).push(e.name); };
  const z = () => ({ lines: 0, chars: 0, before: 0, beforeChars: 0, now: 0, nowChars: 0 });
  for (const e of L) { add(T.files[fileOf(e)] ||= z(), e); add(T.speakers[e.speaker] ||= z(), e); add(T.areas[area(e) + (e.side ? ' tier ' + e.tier : '')] ||= z(), e); add(T.total, e); }
  const { R } = await sideLines((await text()).en);
  const E = (await text()).en;
  const words = (k) => [].concat(E[k]).filter((s) => typeof s === 'string' && /[A-Za-z]/.test(s));
  const dub0 = new Set(Object.values(M.lines).map((e) => String(e.words).replace(/\s+/g, ' ').trim().toLowerCase()));
  const resolved = new Set(L.map((e) => e.key));
  const left = (list) => { const by = {}; const seen = new Set(); for (const x of list) { if (resolved.has(x.key) || seen.has(x.key)) continue; seen.add(x.key); const w = words(x.key).filter((s) => !dub0.has(s.replace(/\s+/g, ' ').trim().toLowerCase())); if (!w.length) continue; const b = (by[x.file] ||= { keys: 0, chars: 0 }); b.keys++; b.chars += w.reduce((s, y) => s + y.length, 0); } return by; };
  const out = { ...T, exempt, staged, unresolved: left(R.unresolved), unvoiced: left(R.unvoiced) };
  for (const o of Object.values(out.files)) if (o.missing) o.missing = o.missing.slice(0, 400);
  if (args.json) writeFileSync(args.json, JSON.stringify(out, null, 1) + '\n');
  const row = (n, o) => `| ${n} | ${o.lines} | ${o.chars} | ${o.before} (${o.beforeChars}) | ${o.now} (${o.nowChars}) | ${o.lines - o.now} (${o.chars - o.nowChars}) |`;
  console.log('| Area | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |\n|---|---|---|---|---|---|');
  for (const [n, o] of Object.entries(T.areas).sort()) console.log(row(n, o));
  console.log(row('**all**', T.total));
  console.log('\n| Source file | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |\n|---|---|---|---|---|---|');
  for (const [n, o] of Object.entries(T.files).sort((a, b) => b[1].chars - a[1].chars)) console.log(row('`' + n.replace(/^src\/game\//, '') + '`', o));
  console.log('\n| Speaker | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |\n|---|---|---|---|---|---|');
  for (const [n, o] of Object.entries(T.speakers).sort((a, b) => b[1].chars - a[1].chars)) console.log(row(n, o));
  const tab = (t, by) => { console.log(`\n| ${t} | Keys | Characters |\n|---|---|---|`); for (const [f, b] of Object.entries(by).sort((a, b) => b[1].chars - a[1].chars)) console.log(`| \`${f.replace(/^src\/game\//, '')}\` | ${b.keys} | ${b.chars} |`); };
  // (a file that never gives a line to a speaker (no say('n_…'), chain(), say(npc…), a speaker's name key) only shows
  //  its words: the inventory, the HUD, the map, the tutorial panel ...)
  const speaks = speaksFile;
  const split = (by, yes) => Object.fromEntries(Object.entries(by).filter(([f]) => speaks(f) === yes));
  tab('Unresolved, in files that give lines to speakers (the runtime hook covers what is heard)', split(out.unresolved, true));
  tab('Unresolved, in files that only show words (interface: never voiced)', split(out.unresolved, false));
  tab('Unvoiced (narration, interface)', out.unvoiced);
}

async function design(args) {
  const C = cast(), id = args.name, desc = C.design?.[id];
  if (!desc) throw new Error('no design.' + id + ' description in the cast file');
  const key = apiKey(args), out = args.out || join(LBA3, 'captures/dub-170/design');
  mkdirSync(out, { recursive: true });
  const u0 = await used(key);
  // (the preview's words: the character's own first lines, at least 100 characters)
  const { lines } = await collect(Object.keys(CHAPTERS));
  let sample = lines.filter((e) => e.speaker === id).map((e) => ttsText(e.words)).join(' ');
  if (sample.length < 100) sample = (sample + ' Well, well. Good morning to you. What can I do for you today, then? Mind the step on your way out.').slice(0, 300);
  sample = sample.slice(0, 600).replace(/\s+\S*$/, '');
  const r = await api(key, '/v1/text-to-voice/create-previews', { voice_description: desc, text: sample });
  const ids = [];
  (r.previews || []).forEach((p, i) => { writeFileSync(join(out, `${id}-${i + 1}.mp3`), Buffer.from(p.audio_base_64, 'base64')); ids.push(p.generated_voice_id); });
  writeFileSync(join(out, `${id}.json`), JSON.stringify({ desc, ids, text: sample }, null, 1));   // (the words, for measuring the rate)
  const u1 = await used(key);
  console.log(`${ids.length} previews for ${id} in ${out}; the account's counter moved ${u1.used - u0.used}`);
}
async function save(args) {
  const C = cast(), id = args.name, out = args.out || join(LBA3, 'captures/dub-170/design');
  const P = JSON.parse(readFileSync(join(out, `${id}.json`), 'utf8'));
  const gid = P.ids[(+args.pick || 1) - 1];
  const key = apiKey(args);
  // (the account's name for it: the character's English name, 'LBA3 Kell' for zl_kell; the first passes' as they were)
  const E = (await text()).en;
  const name = 'LBA3 ' + (id === 'dw_guard' ? 'Depot guard' : String(E['n_' + id] || id).replace(/^./, (c) => c.toUpperCase()));
  const r = await api(key, '/v1/text-to-voice', { voice_name: name, voice_description: P.desc, generated_voice_id: gid });
  C[id] = { voice_id: r.voice_id, option: +args.pick || 1, description: P.desc, settings: C[id]?.settings || { stability: 0.5, similarity_boost: 0.8, style: 0.3, speed: 1 } };
  delete C.cast?.[id];
  writeFileSync(CAST_FILE, JSON.stringify(C, null, 1) + '\n');
  console.log(`saved ${name} (option ${args.pick || 1}) for ${id}`);
}

// a few lines outside the game's text (the cast sampler, auditions): [{ speaker, text, out }] in --batch <json>; written
// where `out` says, never into assets/voice-el; the characters they cost are printed
async function say(args) {
  const C = cast(), list = JSON.parse(readFileSync(args.batch, 'utf8'));
  const key = apiKey(args), u0 = await used(key);
  let sent = 0;
  for (const x of list) {
    const V = voiceOf(C, x.speaker);
    if (!V) { console.log('not cast: ' + x.speaker); continue; }
    if (existsSync(x.out)) continue;
    const settings = { ...V.settings, ...(x.settings || {}) };
    const buf = await api(key, `/v1/text-to-speech/${V.voice_id}?output_format=${FORMAT}`, { text: x.text, model_id: V.model || MODEL, voice_settings: settings, seed: parseInt(hash(x.speaker + x.text).slice(0, 7), 16) }, { binary: true });
    mkdirSync(dirname(x.out), { recursive: true });
    writeFileSync(x.out, buf);
    sent += x.text.length;
  }
  const u1 = await used(key);
  console.log(`${list.length} lines, ${sent} characters sent; the account's counter moved ${u1.used - u0.used}`);
}

async function main() {
  const args = parse(process.argv.slice(2));
  const cmd = args._[0] || 'list';
  const chs = args.ch ? String(args.ch).split(',') : Object.keys(CHAPTERS);
  if (cmd === 'list') {
    const { lines: L, exempt } = await collect(chs), C = cast(), M = readManifest();
    const by = {};
    for (const e of L) { const V = voiceOf(C, e.speaker); const b = (by[e.speaker] ||= { lines: 0, chars: 0, voice: V ? V.as : '(not cast: Expressive)' }); b.lines++; b.chars += e.words.length; }
    const todo = todoOf(L, C, M);
    console.log(JSON.stringify({ chapters: chs, lines: L.length, chars: L.reduce((s, e) => s + e.words.length, 0), exempt: exempt.length, toRender: todo.length, toRenderChars: todo.reduce((s, e) => s + ttsText(e.words).length, 0), speakers: by }, null, 1));
    if (args.v) for (const e of L) console.log(`${e.ch}\t${e.speaker}\t${e.name}\t${e.slot ? `[${e.slot.d}s/${e.slot.room}s] ` : ''}${e.words}`);
    if (args.v) for (const e of exempt) console.log(`exempt\t${e.speaker}\t${e.key}\t${e.words}`);
    return;
  }
  if (cmd === 'dub') return dub(args, chs);
  if (cmd === 'audit') return audit(args);
  if (cmd === 'pack') { await (await import('./pack.mjs')).repack({ check: !!args.check }); return; }
  if (cmd === 'design') { for (const name of String(args.name).split(',')) await design({ ...args, name }); return; }
  if (cmd === 'save') return save(args);
  if (cmd === 'say') return say(args);
  if (cmd === 'usage') return usage(args);
  throw new Error('unknown command ' + cmd);
}
// (third pass: not a top-level await: pack.mjs imports this module, and `dub` imports pack.mjs at its end; with the
//  await, that import waited for this module, which waited for it, and the run ended unsettled before repacking)
if (process.argv[1] === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(String(e?.message || e)); process.exit(1); });
