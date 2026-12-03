// VOICE-PACKS (release 179): the dubbed lines (assets/voice-el/<line>.mp3, tools/voices/dub.mjs) packed into a few
// files, so the artifact (at most 512 files) and the itch zip carry a handful of packs instead of one file per line.
//
//   node tools/voices/pack.mjs           rebuild what changed (idempotent: a second run changes nothing)
//   node tools/voices/pack.mjs --check   change nothing; exit 1 if the packs or their index are out of date
//
// A pack is the lines' mp3 files back to back (assets/voice-el/pack-<group>-<n>-<hash>.mp3; served as audio/mpeg,
// which the artifact accepts; the game never plays a pack as a whole, it slices one line's bytes out and decodes them).
// The index is manifest.json's top-level `packs`, owned by this tool alone:
//   packs.files[id] = { file, g, bytes, n }            (g: the group, n: lines in it)
//   packs.at[line]  = { p: id, o: offset, n: length, h: the line file's sha256 (16 hex) }
// and (DUBMAP-283) `sharedVoice`, { speaker id: '@<cast voice>' }: the voice a resident's shared lines are filed under
// (dub.mjs sharedLines; `dub` writes it too); --check reports it out of date like the index
// The groups: one per chapter (the line's `ch`), the film subtitles (lines with a `slot`) apart in a small pack of
// their own (a film does not wait for its lines: its pack must come in fast). A new group's lines are put in PLAY
// ORDER (dub.mjs collect(): the chapter's story files in the order they are played, PLAY_FILES, each in source order;
// then the residents' idle lines and dub-lines.json's), then split: a first pack of about FIRST bytes (it is what a
// slow connection waits for when the chapter starts), the rest evenly into packs of about TARGET. Afterwards a line
// keeps its pack: a re-dubbed or removed line makes only its own pack be written again (with the group's new lines
// appended, up to MAX), and new lines go to the group's last pack while it has room, else to a new one. LAYOUT is
// the split's version: a change of it rebuilds every pack once. The file name carries the content's hash, so a browser never pairs an old pack with a
// new index; the game also checks each pack's length and falls back to the line's own file on any mismatch.
// voice.js reads the index; tools/game-files.mjs ships the packs (not the line files) for the artifact, itch and the
// desktop app; dev servers and tests may still serve the line files (the fallback).
import { readFileSync, writeFileSync, existsSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { OUT, LBA3, CHAPTERS, readManifest, writeManifest, collect } from './dub.mjs';

export const LAYOUT = 2;               // (1: 12 MB packs by name; 2: play order, a small first pack, 3.5 MB packs)
export const FIRST = 2e6;              // a new group's first pack: about this size
export const TARGET = 3.5e6;           // its other packs: about this size (the coordinator, 29.11: 3-4 MB)
export const STUB = 0.5e6;             // a group's packs below this, with new lines to come, are laid out afresh (plan())
export const MAX = 4e6;             // a pack grows by appended lines up to this (fourth pass, 29.11: 4 MB, was 4.5; the user: packs about 3-4 MB. The artifact's own cap: 32 MiB a file)
// the order a chapter's story files are played in, where it is not CHAPTERS' own (the well: the yard after the opening
// film, the kitchen, the town and the well, the well's bottom)
// (DUB-ALL, 30.11: the yard's own side lines with it: the Dino-Fly's talk (dinofly.js) is heard in the first minutes,
//  so it belongs in the well's first packs, not after the residents' chatter)
const PLAY_FILES = { well: ['src/game/story/opening.js', 'src/game/story/openingsteps.js', 'src/game/dinofly.js', 'src/game/story/hometap.js', 'src/game/story/prologue.js', 'src/game/story/well71.js'] };
// every line's place in play order (lines the collection no longer finds go last, by name)
// (DUBMAP-283: and the collection's speaker -> cast voice map for the shared lines, the manifest's `sharedVoice`)
let VOICES = null;
async function playOrder() {
  const { lines, voices } = await collect(Object.keys(CHAPTERS));
  VOICES = voices || {};
  // (DUB-ALL: a dub-lines.json line ranks with the play file that names its key, or the key's prefix ('t2_call_' + x):
  //  Zoé's yard calls with openingsteps.js, not after every other line of the chapter)
  const SRC = new Map();
  const src = (f) => { if (!SRC.has(f)) SRC.set(f, existsSync(join(LBA3, f)) ? readFileSync(join(LBA3, f), 'utf8') : ''); return SRC.get(f); };
  const fileRank = (ch, grp, key) => {
    const files = (PLAY_FILES[ch] || CHAPTERS[ch].files.map((f) => (Array.isArray(f) ? f[0] : f)));
    let i = files.findIndex((f) => grp.startsWith(f + ':'));
    if (i < 0 && grp.startsWith('extra:') && key) { const pre = key.replace(/[a-z0-9]+$/, ''); i = files.findIndex((f) => src(f).includes(`'${key}'`) || (pre.split('_').length > 2 && src(f).includes(`'${pre}'`))); }
    return i >= 0 ? i : files.length + (grp.startsWith('idle:') ? 0 : 1);
  };
  const sorted = lines.map((e, j) => ({ name: e.name, r: [fileRank(e.ch, e.group || '', e.key), e.at || 0, j] }))
    .sort((a, b) => a.r[0] - b.r[0] || a.r[1] - b.r[1] || a.r[2] - b.r[2]);
  return new Map(sorted.map((x, i) => [x.name, i]));
}
const sha = (b, n = 16) => createHash('sha256').update(b).digest('hex').slice(0, n);
const group = (e) => (e.ch || 'misc') + (e.slot ? '-film' : '');
const PACK_RE = /^pack-.+\.mp3$/;

// the packs and index the current line files call for, given the manifest's previous index
// (relayout: groups laid out afresh in play order, as a new group is: `pack.mjs --relayout well` (DUB-ALL, 30.11: the
//  well's side lines had gone to its last packs, the Dino-Fly's talk in its seventh))
export async function plan(M = readManifest(), { relayout = [] } = {}) {
  const relay = new Set(relayout);
  const prev = M.packs?.layout === LAYOUT ? M.packs : { files: {}, at: {} };
  const rank = await playOrder();
  const byPlay = (a, b) => (rank.get(a) ?? 1e9) - (rank.get(b) ?? 1e9) || a.localeCompare(b);
  const cur = new Map();   // line -> { buf, h, g }
  for (const [name, e] of Object.entries(M.lines).sort(([a], [b]) => a.localeCompare(b))) {
    const f = join(OUT, e.file);
    if (!existsSync(f)) continue;   // (dub-170's sweep reports a missing file; a pack cannot hold it)
    const buf = readFileSync(f);
    cur.set(name, { buf, h: sha(buf), g: group(e) });
  }
  // the previous packs: their surviving lines in their order; dirty when any line left or changed, or the file is off
  const packs = new Map(), placed = new Set();
  // (third pass, 29.11: a group that was only a stub, a few lines of a chapter not yet dubbed (zeelich, steam and
  //  council held 0.1-0.4 MB), is laid out afresh in play order once its chapter's lines come, as a new group is,
  //  so that its first pack is the chapter's start and not the stub grown to MAX)
  const gBytes = {}, gNew = new Set();
  for (const pf of Object.values(prev.files || {})) gBytes[pf.g] = (gBytes[pf.g] || 0) + pf.bytes;
  for (const [n, c] of cur) if (!prev.at?.[n]) gNew.add(c.g);
  const stub = (g) => gNew.has(g) && (gBytes[g] || 0) < STUB;
  for (const id of Object.keys(prev.files || {}).sort(byId)) {
    const pf = prev.files[id];
    if (stub(pf.g) || relay.has(pf.g)) continue;
    const was = Object.entries(prev.at || {}).filter(([, a]) => a.p === id).sort((x, y) => x[1].o - y[1].o);
    const keep = was.filter(([n, a]) => { const c = cur.get(n); return c && c.g === pf.g && c.h === a.h; }).map(([n]) => n);
    const f = join(OUT, pf.file);
    const fileOk = existsSync(f) && (() => { const b = readFileSync(f); return b.length === pf.bytes && sha(b, 8) === pf.file.slice(-12, -4); })();
    if (!keep.length) continue;
    packs.set(id, { g: pf.g, names: keep, dirty: keep.length !== was.length || !fileOk, file: pf.file });
    keep.forEach((n) => placed.add(n));
  }
  // the new and re-dubbed lines, by group
  const fresh = new Map();
  for (const [n, c] of cur) if (!placed.has(n)) { if (!fresh.has(c.g)) fresh.set(c.g, []); fresh.get(c.g).push(n); }
  for (const names of fresh.values()) names.sort(byPlay);
  const size = (names) => names.reduce((s, n) => s + cur.get(n).buf.length, 0);
  for (const [g, names] of [...fresh].sort(([a], [b]) => a.localeCompare(b))) {
    const mine = [...packs].filter(([, p]) => p.g === g).sort(([a], [b]) => byId(a, b));
    let next = mine.length ? Math.max(...mine.map(([id]) => +id.split('-').pop())) + 1 : 1;
    let todo = [...names];
    if (!mine.length) {
      // a new group, in play order: a small first pack, then the rest evenly into packs of about TARGET
      const total = size(todo), ends = [];
      if (total <= TARGET) ends.push(total);
      else { const k = Math.max(1, Math.ceil((total - FIRST) / TARGET)), each = (total - FIRST) / k; ends.push(FIRST); for (let i = 1; i <= k; i++) ends.push(FIRST + each * i); }
      let p = null, s = 0, j = -1;
      for (const n of todo) {
        const b = cur.get(n).buf.length;
        if (!p || (s + b / 2 > ends[j] && j < ends.length - 1)) { p = { g, names: [], dirty: true }; packs.set(`${g}-${next++}`, p); j++; }
        p.names.push(n); s += b;
      }
      continue;
    }
    // an existing group: into the packs being written anyway, then the last pack, then new packs
    const last = mine[mine.length - 1][1];
    const open = [...mine.filter(([, p]) => p.dirty).map(([, p]) => p), ...(last.dirty ? [] : [last])];
    for (const p of open) {
      let s = size(p.names);
      while (todo.length && s + cur.get(todo[0]).buf.length <= MAX) { const n = todo.shift(); p.names.push(n); s += cur.get(n).buf.length; p.dirty = true; }
    }
    while (todo.length) {
      const p = { g, names: [], dirty: true }; packs.set(`${g}-${next++}`, p);
      let s = 0;
      while (todo.length && (!p.names.length || s + cur.get(todo[0]).buf.length <= TARGET)) { const n = todo.shift(); p.names.push(n); s += cur.get(n).buf.length; }
    }
  }
  // the files and the index
  const files = {}, at = {}, write = new Map();
  for (const id of [...packs.keys()].sort(byId)) {
    const p = packs.get(id);
    let o = 0;
    const bufs = [];
    for (const n of p.names) { const c = cur.get(n); at[n] = { p: id, o, n: c.buf.length, h: c.h }; o += c.buf.length; bufs.push(c.buf); }
    const file = p.dirty ? `pack-${id}-${sha(Buffer.concat(bufs), 8)}.mp3` : p.file;
    if (p.dirty) write.set(file, Buffer.concat(bufs));
    files[id] = { file, g: p.g, bytes: o, n: p.names.length };
  }
  const sortedAt = Object.fromEntries(Object.entries(at).sort(([a], [b]) => a.localeCompare(b)));
  const keepFiles = new Set(Object.values(files).map((f) => f.file));
  const stale = readdirSync(OUT).filter((f) => PACK_RE.test(f) && !keepFiles.has(f));
  // (a pack whose content came out the same as the file already there is not written again)
  for (const [f, b] of [...write]) if (existsSync(join(OUT, f)) && readFileSync(join(OUT, f)).equals(b)) write.delete(f);
  const index = { layout: LAYOUT, files, at: sortedAt };
  // (DUBMAP-283: voice.js finds a shared line (a bump bark, the children's play) through `sharedVoice`; kept with the index)
  const voicesOff = JSON.stringify(VOICES || {}) !== JSON.stringify(M.sharedVoice || {});
  const changed = write.size > 0 || stale.length > 0 || voicesOff || JSON.stringify(index) !== JSON.stringify(M.packs || null);
  return { M, index, write, stale, changed, voicesOff, voices: VOICES || {}, lines: cur.size };
}
function byId(a, b) {
  const [ga, na] = [a.replace(/-\d+$/, ''), +a.split('-').pop()], [gb, nb] = [b.replace(/-\d+$/, ''), +b.split('-').pop()];
  return ga.localeCompare(gb) || na - nb;
}

export async function repack({ check = false, quiet = false, relayout = [] } = {}) {
  const r = await plan(undefined, { relayout });
  const say = (s) => { if (!quiet) console.log(s); };
  const sum = Object.entries(r.index.files).map(([id, f]) => `${id} ${f.n} lines ${(f.bytes / 1e6).toFixed(1)} MB`).join('; ');
  if (check) { say(r.changed ? `packs out of date: ${r.write.size} to write, ${r.stale.length} to remove${r.voicesOff ? ', the shared lines\' voice map to write' : ''}` : `packs up to date (${r.lines} lines): ${sum}`); return r; }
  if (!r.changed) { say(`packs up to date (${r.lines} lines): ${sum}`); return r; }
  for (const [f, b] of r.write) writeFileSync(join(OUT, f), b);
  for (const f of r.stale) unlinkSync(join(OUT, f));
  writeManifest({ ...r.M, packs: r.index, sharedVoice: r.voices });
  say(`packs: ${r.write.size} written, ${r.stale.length} removed (${r.lines} lines)${r.voicesOff ? ', the shared lines\' voice map written' : ''}: ${sum}`);
  return r;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  const i = process.argv.indexOf('--relayout'), relayout = i > 0 ? String(process.argv[i + 1] || '').split(',').filter(Boolean) : [];
  const r = await repack({ check, relayout });
  if (check && r.changed) process.exit(1);
}
