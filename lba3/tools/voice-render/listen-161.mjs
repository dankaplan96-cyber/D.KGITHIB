// VOICES-161 (P161 / P163 / P153): the listening files and the numbers behind docs/lba-maturity/VOICES-161.md, rendered
// offline through the game's own Babble (tools/voice-render/scene.js: the dialogue box's typing, the voice bus), the
// conversations over their music at its in-game level, ducked as in the game. Each A/B file: A, a beep, B.
//   node tools/voice-render/listen-161.mjs <out dir> <old lba3 root (the build before P161, e.g. 64e60b33)>
// 1-twinsen-zoe-ab.mp3        the opening's Twinsen-Zoé exchange said twice: A the Expressive before P161, B now
// 2-guard-robotic-ab.mp3      the depot guard's entry complaint: A as heard when his bank was late (the old synthesis
//                             fallback, rendered with no banks), B now (his bank)
// 3-letters-ab.mp3            the same exchange now: A clips by punctuation alone, B with the letters' steer (the game)
// 4-cast-sampler.mp3          one question by twelve speakers, then Zoé concerned and relieved
// 5-conversation-1min.mp3     chapter 1's well row, Vesk and Doran, over 60 s, over well.mp3
// Prints numbers only (loudness, peaks, voices at once, how often the letters change a pick); none says how a voice
// sounds. Rendered, not auditioned.
import { writeFileSync, mkdirSync, rmSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { openRenderer, LBA3 } from './render.mjs';
import { dialog, cine, HOME, WELL, DORAN } from './scenes.mjs';

const [OUT, OLD] = process.argv.slice(2);
if (!OUT || !OLD) { console.error('usage: listen-161.mjs <out dir> <old lba3 root>'); process.exit(2); }
mkdirSync(OUT, { recursive: true });
const SR = 48000;
const R = await openRenderer({ roots: { game: LBA3, old: OLD } });

// a scene said twice, the second time after a pause (the same lines must be the same performance)
const twice = (s, gap = 1.5) => ({ len: +(s.len * 2 + gap).toFixed(2), turns: [...s.turns, ...s.turns.map((t) => ({ ...t, at: +(t.at + s.len + gap).toFixed(3), ...(t.end != null ? { end: t.end + s.len + gap } : {}) }))] });
const join2 = (...parts) => {
  const beep = new Float32Array(Math.round(SR * 1.1));
  for (let i = 0; i < SR * 0.22; i++) { const t = i / SR; beep[Math.round(SR * 0.45) + i] = 0.12 * Math.sin(2 * Math.PI * 880 * t) * Math.min(1, t / 0.01, (0.22 - t) / 0.02); }
  const seq = parts.flatMap((p, i) => (i ? [beep, p] : [p]));
  const o = new Float32Array(seq.reduce((a, p) => a + p.length, 0));
  let k = 0; for (const p of seq) { o.set(p, k); k += p.length; }
  return o;
};
const raw = (name, data) => { const p = join(OUT, name); writeFileSync(p, Buffer.from(data.buffer, data.byteOffset, data.byteLength)); return p; };
const mp3 = (name, data) => {
  const p = raw('.' + name + '.f32', data);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-c:a', 'libmp3lame', '-q:a', '2', join(OUT, name)]);
  rmSync(p);
};
const ebu = (data) => {
  const p = raw('.l.f32', data);
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', String(SR), '-ac', '1', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  rmSync(p);
  const I = r.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop()?.match(/-?[\d.]+/)[0], P = r.match(/Peak:\s+(-?[\d.]+) dBFS/g)?.pop()?.match(/-?[\d.]+/)[0];
  return { lufs: +I, truePeak: +P };
};
// the numbers of one render: loudness and peak of the voice alone and the mix, the most voices heard at once (never
// more than one) and sample jumps over 0.25 in the voice alone (a click)
const stats = (r) => {
  let jumps = 0; for (let i = 1; i < r.voice.length; i++) if (Math.abs(r.voice[i] - r.voice[i - 1]) > 0.25) jumps++;
  return { voice: ebu(r.voice), mix: ebu(r.mix), maxActive: Math.max(...r.log.map((x) => x[3])), jumps, clips: r.played.length, secs: +(r.voice.length / SR).toFixed(1) };
};
const opts = { presFromStyle: true };
const report = {};

// 1. Twinsen and Zoé, the opening's exchange (opening.js's subtitle times), twice
const HOME2 = twice(HOME);
{
  const a = await R.render({ root: 'old', scene: HOME2, opts, music: 'well.mp3', mode: 'expressive' });
  const b = await R.render({ root: 'game', scene: HOME2, opts, music: 'well.mp3', mode: 'expressive' });
  mp3('1-twinsen-zoe-ab.mp3', join2(a.mix, b.mix));
  const half = (r) => { const n = r.played.length >> 1; return { first: r.played.slice(0, n), second: r.played.slice(n), same: r.played.slice(0, n).join() === r.played.slice(n).join() }; };
  report['1-twinsen-zoe-ab'] = { before: { ...stats(a), ...half(a) }, now: { ...stats(b), ...half(b) } };
}

// 2. the depot guard's entry complaint, then his line at the gate (depotwatch.js warn)
const GUARD = dialog([['dw_guard', 'dw_warn'], ['dw_guard', 'dw_warn_out']]);
{
  const a = await R.render({ root: 'old', scene: GUARD, opts, music: 'well.mp3', mode: 'expressive', banks: false });
  const b = await R.render({ root: 'game', scene: GUARD, opts, music: 'well.mp3', mode: 'expressive' });
  mp3('2-guard-robotic-ab.mp3', join2(a.mix, b.mix));
  report['2-guard-robotic-ab'] = { before: stats(a), now: stats(b) };
}

// 3. the letters' A/B: the same exchange now, by punctuation alone, then with the letters (as the game plays it)
{
  const a = await R.render({ root: 'game', scene: HOME, opts, music: 'well.mp3', mode: 'expressive', letters: false });
  const b = await R.render({ root: 'game', scene: HOME, opts, music: 'well.mp3', mode: 'expressive' });
  mp3('3-letters-ab.mp3', join2(a.mix, b.mix));
  report['3-letters-ab'] = { punctuationOnly: { ...stats(a), played: a.played }, withLetters: { ...stats(b), played: b.played } };
}

// 4. the cast sampler: the same question by twelve speakers, then Zoé concerned and relieved (no music)
const Q = 'Where did all the water go?';
const CAST = ['hero', 'zoe', 'arthur', 'baldino', 'vesk', 'sendell', 'oren', 'gilbert', 'mira', 'doran', 'dtrader', 'tilde'];
const SAMPLER = dialog([...CAST.map((w) => [w, Q]), ['zoe', 'Twinsen, the well is dry again. Something is wrong down there.'], ['zoe', "Oh, thank goodness. You're back, and the water's running."]], { gap: 0.6 });
SAMPLER.turns.forEach((t) => { t.say = true; });
{
  const r = await R.render({ root: 'game', scene: SAMPLER, opts, mode: 'expressive' });
  mp3('4-cast-sampler.mp3', r.voice);
  report['4-cast-sampler'] = { ...stats(r), order: [...CAST, 'zoe (concerned)', 'zoe (relieved)'] };
}

// 5. a conversation over a minute: the well row, Vesk in the square, Doran at the harbour (dialogue boxes), over well.mp3
const VESK = dialog([['vesk', 'c1_vesk_1'], ['hero', 'c1_tw_vesk1'], ['vesk', 'c1_vesk_2'], ['hero', 'c1_tw_vesk2'], ['vesk', 'c1_vesk_3']]);
const chain = (...S) => { const turns = []; let t = 0; for (const s of S) { for (const u of s.turns) turns.push({ ...u, at: +(u.at + t).toFixed(3), ...(u.end != null ? { end: u.end + t } : {}) }); t += s.len; } return { len: +t.toFixed(2), turns }; };
const LONG = chain(WELL, VESK, DORAN, WELL);
{
  const r = await R.render({ root: 'game', scene: LONG, opts, music: 'well.mp3', mode: 'expressive' });
  mp3('5-conversation-1min.mp3', r.mix);
  // (repetition: how often one clip is heard, and the most often heard)
  const n = {}; for (const c of r.played) n[c] = (n[c] || 0) + 1;
  const top = Object.entries(n).sort((x, y) => y[1] - x[1]).slice(0, 5);
  report['5-conversation-1min'] = { ...stats(r), distinctClips: Object.keys(n).length, mostHeard: top, note: 'the well row is said twice (at the start and the end): the same lines, the same clips' };
}

// 6. how often the letters change a pick: every English line of the game's text (src/game/text/*.js), said by one of
// ten speakers in turn, with and without the letters' steer
const lines = [];
for (const f of readdirSync(join(LBA3, 'src/game/text')).filter((f) => f.endsWith('.js'))) {
  for (const m of readFileSync(join(LBA3, 'src/game/text', f), 'utf8').matchAll(/\b[a-z][a-zA-Z0-9_]*:\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")/g)) {
    const s = (m[1] ?? m[2]).replace(/\\(.)/g, '$1');
    if (s.length >= 12 && s.length <= 220 && /[a-z]{3}/.test(s) && !/[{<]/.test(s)) lines.push(s);
  }
}
report['6-letters'] = await R.page.evaluate(async (lines) => {
  const V = await import('http://voice.local/game/src/engine/voice.js');
  V.voiceBanks('http://voice.local/game/assets/voice/'); V.setVoiceMode('expressive'); V.setLetterSteer(true);
  await new V.Babble({ duck() {} }).prepare([], { wait: true });
  const who = ['n_hero', 'n_zoe', 'n_vesk', 'n_gilbert', 'n_baldino', 'n_arthur', 'n_mira', 'n_doran', 'n_farmer1', 'n_tilde'];
  let clauses = 0, changed = 0, likeOn = 0, likeOff = 0, lineChanged = 0, n = 0;
  lines.forEach((s, i) => {
    const v = V.voiceFor(who[i % who.length]);
    const on = V.voiceLine(v, s).clips, off = V.voiceLine(v, s, { noLetters: true }).clips;
    if (!on || !off) return;
    n++;
    if (on.sig !== off.sig) lineChanged++;
    const P = on.picks.filter((p) => p.ph), Q = off.picks.filter((p) => p.ph);
    P.forEach((p, k) => {
      const L = V.lettersOf(p.ph.s);
      clauses++; if (Q[k] && Q[k].c.id !== p.c.id) changed++;
      likeOn += V.letterLike(p.c, L); if (Q[k]) likeOff += V.letterLike(Q[k].c, L);
    });
  });
  return { lines: n, clauses, clausesChanged: changed, shareChanged: +(changed / clauses).toFixed(3), linesChanged: lineChanged, meanLikeWithLetters: +(likeOn / clauses).toFixed(3), meanLikeWithout: +(likeOff / clauses).toFixed(3) };
}, lines);

await R.close();
writeFileSync(join(OUT, 'measurements.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
