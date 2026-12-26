// P170: the listening files for docs/lba-maturity/DUB-170.md, rendered offline through the game's own Babble and voice
// bus (tools/voice-render/scene.js), the conversations over their music at its in-game level, ducked as in the game.
// The dialogue boxes are timed as a player reads and presses on, never before a dubbed line has finished (its file's
// length); the films keep their subtitles' order and lengths, each line given room for its words.
//   SERVE is not needed:  node tools/voices/listen-170.mjs [out dir, default captures/dub-170]
// 1-opening.mp3                 the opening film's spoken lines (Arthur reads the notebook; the harbour; at home)
// 2-zoe-twinsen-home-ab.mp3     the opening's Twinsen-Zoé exchange: A the Expressive voice (before), a beep, B Real
// 3-vesk-arrival.mp3            Vesk's speech on the quay, Gilbert's answer, Vesk meets Twinsen
// 4-radio.mp3                   Arthur's radio: Baldino calls from Zeelich
// 5-pump-room.mp3               the pump room: the worker, Twinsen and the pipes
// 6-sendell.mp3                 the bottom of the well: Sendell
// 7-cast-sampler.mp3            "Where did all the water go?" by twelve speakers, then Zoé concerned and relieved
// 8-conversation-1min.mp3       the well row, Vesk, Doran: over a minute, over well.mp3 (repetition and fatigue)
// Prints loudness, peaks and sample jumps (numbers only). Rendered, not auditioned: nothing here says how a voice sounds.
import { writeFileSync, mkdirSync, rmSync, readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { openRenderer, LBA3 } from '../voice-render/render.mjs';
import * as D from './dub.mjs';

const OUT = process.argv[2] || join(LBA3, 'captures/dub-170');
const SAMPLER = process.argv[3] || null;   // (the sampler's lines, from dub.mjs say --batch: a directory of mp3s in order)
mkdirSync(OUT, { recursive: true });
const SR = 48000;
const E = (await D.text()).en, M = D.readManifest();
const dubLen = (who, words) => { const sp = D.speakerOf('n_' + who); const e = sp && Object.values(M.lines).find((x) => x.speaker === sp.id && x.words === words); return e ? e.e : 0; };
const words = (k) => (E[k] === undefined ? [k] : [].concat(E[k]));

// a dialogue box: types at 50 characters a second; the player reads it (0.7 s + 16 characters a second) and presses on,
// never before a dubbed line has been said (+0.45 s)
function dialog(lines, { gap = 0.5, start = 0.4 } = {}) {
  const turns = []; let t = start, prev = null;
  for (const [who, key] of lines) for (const s of words(key)) {
    const say = who !== prev;
    if (say && prev) t += gap;
    turns.push({ key: 'n_' + who, text: s, at: +t.toFixed(3), say, mode: 'dialog' });
    t += Math.max(s.length / 50 + 0.3, 0.7 + s.length / 16, dubLen(who, s) + 0.45);
    prev = who;
  }
  turns.push({ key: '', text: '', at: +t.toFixed(3), say: true, mode: 'dialog', end: t + 0.01 });
  return { len: +(t + 1.2).toFixed(2), turns };
}
// a film: [who, key, at, d] at the film's own times; a long silence shortened to 0.9 s, but never under the line's words
function cine(lines, { start = 0.4, maxGap = 0.9 } = {}) {
  const turns = []; let t = start, last = null;
  for (const [who, key, at, d] of lines) {
    const s = words(key)[0];
    if (last) t += Math.max(Math.min(at - last.at, last.d + maxGap), last.dub + 0.25);
    turns.push({ key: 'n_' + who, text: s, at: +t.toFixed(3), d, mode: 'cine' });
    last = { at, d, dub: dubLen(who, s) };
  }
  return { len: +(t + Math.max(last.d, last.dub) + 1.0).toFixed(2), turns };
}
const chain = (...S) => { const turns = []; let t = 0; for (const s of S) { for (const u of s.turns) turns.push({ ...u, at: +(u.at + t).toFixed(3), ...(u.end != null ? { end: u.end + t } : {}) }); t += s.len; } return { len: +t.toFixed(2), turns }; };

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
const stats = (r) => { let jumps = 0; for (let i = 1; i < r.voice.length; i++) if (Math.abs(r.voice[i] - r.voice[i - 1]) > 0.25) jumps++; return { voice: ebu(r.voice), mix: ebu(r.mix), jumps, played: r.played.length, secs: +(r.voice.length / SR).toFixed(1) }; };
const join2 = (...parts) => {
  const beep = new Float32Array(Math.round(SR * 1.1));
  for (let i = 0; i < SR * 0.22; i++) { const t = i / SR; beep[Math.round(SR * 0.45) + i] = 0.12 * Math.sin(2 * Math.PI * 880 * t) * Math.min(1, t / 0.01, (0.22 - t) / 0.02); }
  const seq = parts.flatMap((p, i) => (i ? [beep, p] : [p]));
  const o = new Float32Array(seq.reduce((a, p) => a + p.length, 0)); let k = 0; for (const p of seq) { o.set(p, k); k += p.length; }
  return o;
};

const R = await openRenderer({ roots: { game: LBA3 } });
const opts = { presFromStyle: true };
const report = {};
const real = async (name, scene, music) => { const r = await R.render({ root: 'game', scene, opts, music, mode: 'real' }); mp3(name, r.mix); report[name] = { ...stats(r), lines: scene.turns.filter((t) => t.text).length }; return r; };

// 1. the opening (opening.js: the notebook on the film's new clock, then the classic clock)
const NB = cine([['arthur', 'op_nb_1', 0.35, 3.5], ['arthur', 'op_nb_2', 4.0, 3.8], ['arthur', 'op_nb_3', 7.95, 2.6], ['arthur', 'op_nb_4', 10.75, 2.65]]);
const HARBOUR = cine([['resident', 'op_res_1', 14.6, 2.3], ['worker', 'op_wk_1', 16.95, 2.6], ['resident', 'op_res_2', 24.0, 1.7], ['worker', 'op_wk_2', 25.8, 2.4], ['arthur', 'op_ar_1', 31.3, 1.8], ['hero', 'op_tw_0', 33.2, 1.9]]);
const HOME = cine([['zoe', 'op_zoe_1', 45.4, 2.5], ['hero', 'op_tw_1', 48.3, 2.4], ['zoe', 'op_zoe_2', 51.0, 1.8], ['arthur', 'op_ar_2', 54.8, 3.8], ['zoe', 'op_zoe_3', 60.4, 2.0], ['hero', 'op_tw_2', 67.9, 1.7], ['zoe', 'op_zoe_4', 69.6, 1.7], ['zoe', 'op_zoe_5', 72.3, 2.55]]);
await real('1-opening.mp3', chain(NB, HARBOUR, HOME), 'opening.mp3');

// 2. the A/B: the same exchange, the same timing, Expressive then Real
{
  const a = await R.render({ root: 'game', scene: HOME, opts, music: 'well.mp3', mode: 'expressive' });
  const b = await R.render({ root: 'game', scene: HOME, opts, music: 'well.mp3', mode: 'real' });
  mp3('2-zoe-twinsen-home-ab.mp3', join2(a.mix, b.mix));
  report['2-zoe-twinsen-home-ab.mp3'] = { A_expressive: stats(a), B_real: stats(b) };
}
// 3-6. the chapters' scenes
await real('3-vesk-arrival.mp3', dialog([['vesk', 'c1_vesk_speech'], ['gilbert', 'c1_gil_speech'], ['vesk', 'c1_vesk_1'], ['hero', 'c1_tw_vesk1'], ['vesk', 'c1_vesk_2'], ['hero', 'c1_tw_vesk2'], ['vesk', 'c1_vesk_3']]), 'village.mp3');
await real('4-radio.mp3', dialog([['arthur', 'c1_ar_radio1'], ['balradio', 'c1_baldino_1'], ['hero', 'c1_tw_radio'], ['balradio', 'c1_baldino_2'], ['arthur', 'c1_ar_radio2'], ['zoe', 'c1_zoe_radio']]), 'home.mp3');
await real('5-pump-room.mp3', dialog([['worker', 'ct_worker_1'], ['hero', 'ct_tw_worker'], ['worker', 'ct_worker_2'], ['hero', 'ct_feel_upper'], ['hero', 'ct_feel_copper'], ['worker', 'ct_worker_3']]), 'facility.mp3');
await real('6-sendell.mp3', dialog([['hero', 'pr_tw_ball'], ['sendell', 'pr_sendell_1'], ['hero', 'pr_tw_sendell'], ['sendell', 'pr_sendell_2']]), 'well.mp3');

// 7. the cast sampler: the files as rendered, each brought to the dub's loudness, 0.6 s apart
if (SAMPLER && existsSync(SAMPLER)) {
  const files = readdirSync(SAMPLER).filter((f) => f.endsWith('.mp3')).sort();
  const parts = files.map((f) => { const m = D.measure(join(SAMPLER, f)); return `-i ${JSON.stringify(join(SAMPLER, f))}|${m.gain}`; });
  const args = ['-y', '-loglevel', 'error'];
  files.forEach((f) => args.push('-i', join(SAMPLER, f)));
  const gains = parts.map((p) => +p.split('|')[1]);
  const fl = files.map((f, i) => `[${i}:a]aresample=${SR},aformat=channel_layouts=mono,volume=${gains[i]},apad=pad_dur=0.6[a${i}]`).join(';') + ';' + files.map((f, i) => `[a${i}]`).join('') + `concat=n=${files.length}:v=0:a=1[o]`;
  args.push('-filter_complex', fl, '-map', '[o]', '-c:a', 'libmp3lame', '-q:a', '3', join(OUT, '7-cast-sampler.mp3'));
  execFileSync('ffmpeg', args);
  report['7-cast-sampler.mp3'] = { order: files.map((f) => f.replace(/^\d+-|\.mp3$/g, '')), note: 'each file at its loudness gain (LUFS ' + D.LUFS_TARGET + '), no voice bus' };
}

// 8. over a minute: the well row, Vesk, Doran
const WELL = dialog([['mira', 'pr_mira_no'], ['gilbert', 'pr_gil_no'], ['hero', 'pr_tw_kettle2'], ['mira', 'pr_mira_kettle'], ['mira', 'pr_mira_2b'], ['gilbert', 'pr_gil_kick'], ['mira', 'pr_mira_kick']]);
const VESK = dialog([['vesk', 'c1_vesk_1'], ['hero', 'c1_tw_vesk1'], ['vesk', 'c1_vesk_2'], ['hero', 'c1_tw_vesk2'], ['vesk', 'c1_vesk_3']]);
const DORAN = dialog([['doran', 'c1_doran_drones'], ['doran', 'c1_doran_ferry1']]);
await real('8-conversation-1min.mp3', chain(WELL, VESK, DORAN), 'well.mp3');

await R.close();
for (const f of readdirSync(OUT)) if (f.startsWith('.')) rmSync(join(OUT, f));
writeFileSync(join(OUT, 'measurements.json'), JSON.stringify(report, null, 1) + '\n');
console.log(JSON.stringify(report, null, 1));
