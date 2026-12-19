// DUB-170 third pass (29.11): the listening files, one per group of chapters, rendered offline through the game's own
// Babble and voice bus (tools/voice-render/scene.js) over the chapters' music at its in-game level, ducked as in the
// game. Lines are spaced as a player reads and presses on, never before a dubbed line has been said. Costs no
// characters: only the game's own files are played. A line without its file is left out (and listed).
//   node tools/voices/listen-dub3.mjs [out dir, default captures/dub-3]
// 1-ch3-5-zeelich-kesh.mp3        Mill Lane's lift (Kell, Brel, Irsa, Baldino); Kesh and the dig (Ilka, Tarra, Hesk,
//                                 Dallan, Vesk on the wire); the ferry taken (chapter 5). Over two minutes: fatigue
// 2-ch6-9-hamalayi-council.mp3    Lhar (Yorna, the villagers), Sefa at his shutter, Hedda and Tobin in the lane, the
//                                 farmers, the council (the clerk, Amaru, Brum, Sela), Kell on the archive
// 3-ch10-13-oren-ballastra.mp3    Oren in the valve room and at the lever; Ballastra: Quill, Tessa, Wenna, Fennick
// 4-ch14-16-home.mp3              the network, Vesk in the core, the ending film's last lines
// Prints loudness and peaks (numbers only). Rendered, not auditioned: nothing here says how a voice sounds.
import { writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { openRenderer, LBA3 } from '../voice-render/render.mjs';
import * as D from './dub.mjs';

const OUT = process.argv[2] || join(LBA3, 'captures/dub-3');
mkdirSync(OUT, { recursive: true });
const SR = 48000;
const E = (await D.text()).en, M = D.readManifest();
const fileOf = (who, words) => { const sp = D.speakerOf('n_' + who); return sp && Object.values(M.lines).find((x) => x.speaker === sp.id && x.words.toLowerCase() === words.toLowerCase()); };
const left = [];
// a run of lines: [who, key, pause before it (s)]; each read as a player reads (0.7 s + 16 characters a second), never
// cut before its dubbed words end; a line with no file is left out
function lines(L, { start = 1.5, gap = 0.6 } = {}) {
  const turns = []; let t = start;
  for (const [who, key, before = gap] of L) {
    const s = Array.isArray(E[key]) ? E[key][0] : E[key];
    const f = typeof s === 'string' && fileOf(who, s);
    if (!f) { left.push(who + ':' + key); continue; }
    if (turns.length) t += before;
    turns.push({ key: 'n_' + who, text: s, at: +t.toFixed(3), say: true, mode: 'dialog' });
    t += Math.max(0.7 + s.length / 16, f.e + 0.45);
    turns.push({ key: '', text: '', at: +t.toFixed(3), say: true, mode: 'dialog', end: t + 0.01 });
  }
  return { len: +(t + 1.2).toFixed(2), turns };
}
const raw = (name, data) => { const p = join(OUT, name); writeFileSync(p, Buffer.from(data.buffer, data.byteOffset, data.byteLength)); return p; };
const mp3 = (name, data) => {
  const p = raw('.' + name + '.f32', data);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-c:a', 'libmp3lame', '-q:a', '4', join(OUT, name)]);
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
  if (!scene.turns.length) { report[name] = 'not rendered: none of its lines has a file'; return; }
  const r = await R.render({ root: 'game', scene, opts: { presFromStyle: true }, music, mode: 'real' });
  mp3(name, r.mix);
  const n = scene.turns.filter((t) => t.text).length, real = r.played.filter((p) => String(p).startsWith('el:')).length;
  const notReal = scene.turns.filter((t) => t.text && !r.played.includes('el:' + fileOf(t.key.slice(2), t.text)?.file.replace(/\.mp3$/, ''))).map((t) => t.key + ': ' + t.text.slice(0, 40));
  report[name] = { voice: ebu(r.voice), mix: ebu(r.mix), secs: +(r.voice.length / SR).toFixed(1), lines: n, dubbedPlayed: real, notReal };
};

await real('1-ch3-5-zeelich-kesh.mp3', lines([
  ['zl_kell', 'zt_kell_1'], ['hero', 'zt_tw_kell', 0.4], ['zl_kell', 'zt_kell_2', 0.4], ['zl_kell', 'zt_kell_3', 0.3],
  ['zl_brel', 'zt_brel_1', 1.4], ['zl_irsa', 'zt_irsa_1', 1.4], ['zl_irsa', 'zt_irsa_3', 1.2], ['hero', 'zt_tw_irsa', 0.5], ['zl_irsa', 'zt_irsa_6', 0.4],
  ['baldino', 'zt_bal_first', 1.4],   // (at most 24 lines a file: the voice keeps 24 decoded)
  ['tarra', 'c4_tarra_1', 2.0], ['ilka', 'c4_ilka_1', 1.4], ['hero', 'c4_tw_ilka1', 0.4], ['ilka', 'c4_ilka_2', 0.4], ['hesk', 'c4_hesk_1', 1.4],
  ['dallan', 'dt_hail_1', 1.6], ['vesk', 'dt_vesk_1', 1.0], ['dallan', 'dt_dallan_1', 0.4], ['vesk', 'dt_vesk_2', 0.4],
  ['dallan', 'c5_dallan_1', 1.8], ['doran', 'c5_doran_1', 0.4], ['weaver', 'c5_weaver_1', 0.4], ['dallan', 'c5_dallan_3', 0.4]]), 'zeelich.mp3');
await real('2-ch6-9-hamalayi-council.mp3', lines([
  ['yorna', 'c6_yorna_1'], ['hero', 'c6_tw_y1', 0.4], ['yorna', 'c6_yorna_2', 0.4], ['lhar1', 'c6_v1', 1.2], ['lhar2', 'c6_v2', 0.8], ['lhar3', 'c6_v3', 0.8],
  ['keeper', 'c7_keeper_1', 1.6], ['keeper', 'rf_sefa_try', 0.8], ['keeper', 'rf_sefa_none', 1.0], ['keeper', 'rf_sefa_goats', 0.8],
  ['hedda', 'ev_hedda_z0', 1.8], ['ev_tobin', 'ev_tobin_z0', 0.3], ['hedda', 'ev_hedda_z1', 0.3], ['ev_tobin', 'ev_tobin_z1', 0.3], ['farmer3', 'c8_f3_1', 1.2],
  ['clerk', 'c9_clerk_none', 1.8], ['chair', 'c9_chair_1', 1.2], ['councilC', 'c9_councilC_1', 0.5], ['councilB', 'c9_councilB_1', 0.5], ['chair', 'c9_chair_2', 0.5],
  ['zl_kell', 'cn_kell_1', 1.6], ['hero', 'cn_tw_kell', 0.4], ['zl_kell', 'cn_kell_2', 0.4]]), 'mountain.mp3');
await real('3-ch10-13-oren-ballastra.mp3', lines([
  ['oren', 'og_oren_1'], ['hero', 'og_tw_o1', 0.4], ['oren', 'og_oren_2', 0.5], ['oren', 'og_oren_3', 0.5], ['oren', 'og_oren_4', 0.5],
  ['oren', 'th_oren_hand', 1.4], ['gilbert', 'th_gil_mine', 0.4], ['oren', 'th_oren_tired', 0.5],
  ['bl_quill', 'bl_qu_hail', 1.8], ['bl_quill', 'bl_qu_1', 0.6], ['tessa', 'bl_te_1', 1.4], ['tessa', 'bl_te_2', 0.4], ['tessa', 'bl_te_3', 0.4],
  ['bl_wenna', 'bl_we_1', 1.4], ['bl_wenna', 'bl_we_2', 0.4], ['bl_fennick', 'bh_fe_1', 1.4], ['bl_fennick', 'bh_fe_2', 0.5], ['oren', 'bh_or_hold', 1.0], ['tessa', 'bh_te_five', 1.2]]), 'island.mp3');
await real('4-ch14-16-home.mp3', lines([
  ['baldino', 'c10_bal_1'], ['mira', 'c10_mira_1', 1.0], ['ilka', 'c10_ilka_1', 1.0], ['yorna', 'nw_yorna_2', 1.0], ['baldino', 'nw_bal_p2', 1.2],
  ['vesk', 'c3_core_vesk1', 1.8], ['hero', 'c3_core_tw1', 0.4], ['vesk', 'c3_core_vesk2', 0.4], ['vesk', 'c3_core_vesk3', 0.4],
  ['arthur', 'en_ar_2', 1.8], ['zoe', 'en_zoe_2', 0.3], ['hero', 'en_tw_2', 0.2], ['zoe', 'en_zoe_3', 1.0]]), 'homecoming.mp3');

await R.close();
for (const f of readdirSync(OUT)) if (f.startsWith('.')) rmSync(join(OUT, f));
writeFileSync(join(OUT, 'measurements.json'), JSON.stringify({ ...report, leftOut: left }, null, 1) + '\n');
console.log(JSON.stringify({ ...report, leftOut: left }, null, 1));
