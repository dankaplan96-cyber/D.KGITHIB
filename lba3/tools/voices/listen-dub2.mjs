// DUB-170 second pass (28.11 night): three listening files, rendered offline through the game's own Babble and voice
// bus (tools/voice-render/scene.js) over the town's music at its in-game level, ducked as in the game. Lines are spaced
// as a player reads and presses on, never before a dubbed line has been said. Costs no characters (the game's files).
//   node tools/voices/listen-dub2.mjs [out dir, default captures/dub-2]
// 1-gleb.mp3                   Gleb the Chronicler: his introduction, his "nothing pressing", and his notes
// 2-lba2-cast-sampler.mp3      NPCS-179's new people in chapters 1-2, one line each; Pico and Dot; then Miss Bloop's
//                              case with Tibbo's bulb, and Tim on Old Tim
// 3-zoe-yard-calls.mp3         Zoé's calls across the yard in the tutorial's order (the bubbles), over village.mp3
//                              (mono: the game pans the call toward where she stands; this file cannot show that)
// Prints loudness and peaks (numbers only). Rendered, not auditioned: nothing here says how a voice sounds.
import { writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { openRenderer, LBA3 } from '../voice-render/render.mjs';
import * as D from './dub.mjs';

const OUT = process.argv[2] || join(LBA3, 'captures/dub-2');
mkdirSync(OUT, { recursive: true });
const SR = 48000;
const E = (await D.text()).en, M = D.readManifest();
const dubLen = (who, words) => { const sp = D.speakerOf('n_' + who); const e = sp && Object.values(M.lines).find((x) => x.speaker === sp.id && x.words.toLowerCase() === words.toLowerCase()); return e ? e.e : 0; };
// a run of lines: [who, key, pause before it (s)]; each read as a player reads (0.7 s + 16 characters a second), never
// cut before its dubbed words end
function lines(L, { start = 0.5, gap = 0.6 } = {}) {
  const turns = []; let t = start;
  for (const [who, key, before = gap] of L) {
    const s = E[key];
    if (turns.length) t += before;
    turns.push({ key: 'n_' + who, text: s, at: +t.toFixed(3), say: true, mode: 'dialog' });
    t += Math.max(0.7 + s.length / 16, dubLen(who, s) + 0.45);
    turns.push({ key: '', text: '', at: +t.toFixed(3), say: true, mode: 'dialog', end: t + 0.01 });
  }
  return { len: +(t + 1.2).toFixed(2), turns };
}
const raw = (name, data) => { const p = join(OUT, name); writeFileSync(p, Buffer.from(data.buffer, data.byteOffset, data.byteLength)); return p; };
const mp3 = (name, data) => {
  const p = raw('.' + name + '.f32', data);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-c:a', 'libmp3lame', '-q:a', '3', join(OUT, name)]);
  rmSync(p);
};
const ebu = (data) => {
  const p = raw('.l.f32', data);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  rmSync(p);
  const I = r.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)[0], P = r.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)[0];
  return { lufs: +I, truePeak: +P };
};

const R = await openRenderer({ roots: { game: LBA3 } });
const report = {};
const real = async (name, scene, music) => {
  const r = await R.render({ root: 'game', scene, opts: { presFromStyle: true }, music, mode: 'real' });
  mp3(name, r.mix);
  const n = scene.turns.filter((t) => t.text).length, real = r.played.filter((p) => String(p).startsWith('el:')).length;
  report[name] = { voice: ebu(r.voice), mix: ebu(r.mix), secs: +(r.voice.length / SR).toFixed(1), lines: n, dubbedPlayed: real };
};

await real('1-gleb.mp3', lines([['gleb', 'gl_0'], ['gleb', 'gl_nudge_none', 0.5], ['gleb', 'gl_1', 1.4], ['gleb', 'gl_2', 1.4], ['gleb', 'gl_bloop', 1.4], ['gleb', 'gl_square', 1.4]]), 'village.mp3');
await real('2-lba2-cast-sampler.mp3', lines([
  ['zed', 'rs_zed_0'], ['felix', 'rs_felix_0', 1.2], ['amos', 'am_0', 1.2], ['missbloop', 'rs_missbloop_0', 1.2], ['oldtim', 'rs_oldtim_0', 1.2],
  ['ferdi', 'rs_ferdi_g1', 1.2], ['zp_vrell', 'rs_zp_vrell_g1', 1.2], ['zp_tosk', 'rs_zp_tosk_g1', 1.2], ['pico', 'rs_pico_0', 1.2], ['dot', 'rs_dot_0', 1.2],
  ['missbloop', 'mb179_ask1', 2.0], ['missbloop', 'mb179_ask2', 0.5], ['tibbo', 'tb179_bulb1', 1.6], ['tibbo', 'tb179_bulb2', 0.5], ['missbloop', 'mb179_give1', 1.6], ['missbloop', 'mb179_give2', 0.5],
  ['tim', 'tim179_name', 1.6]]), 'village.mp3');
await real('3-zoe-yard-calls.mp3', lines([
  ['zoe', 't2_zoe_call'], ['zoe', 't2_ask_inv', 2.5], ['zoe', 't2_hint_tap', 3.0], ['zoe', 't2_ask_barrels', 3.0], ['zoe', 't2_ask_dino', 3.0],
  ['zoe', 't2_dino_woke', 2.5], ['zoe', 't2_hint_dino', 3.0], ['zoe', 't2_ask_pipe', 3.0], ['zoe', 't2_zoe_done', 3.0], ['zoe', 't2_call_kettle', 3.0]]), 'village.mp3');

await R.close();
for (const f of readdirSync(OUT)) if (f.startsWith('.')) rmSync(join(OUT, f));
writeFileSync(join(OUT, 'measurements.json'), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
