// P211 (the user, 29.11: "Raph plays a short song"): Raph's tune, the one he sings when Twinsen brings his guitar case
// back (story/wave4.js raph(): its four sung lines are his dialogue, ♪ w211_song_1…4) and again by Citadel's lighthouse
// in the ending. A plucked guitar of our own, made from WebAudio tones on the effects bus (its volume is the Effects
// setting; dialogue lowers it a little, as it does every effect): eight bars of three, G major, about 11 s. Nothing
// from LBA1/LBA2 and no rendered file: tones only, like the game's other musical effects (engine/audio.js stingers).
//
// CONTRACT
//   playRaphSong(audio) → true when it starts; false when the audio is not running (muted page, no context) or the
//                         tune is still playing (a second talk never stacks a second tune)
//   stopRaphSong(audio, fade = 0.6)   fades a playing tune out (the talk ended early)
//   RAPH_SONG                         { log: [{ t, ok, why }], until } for the tests (not a listening test)
export const RAPH_SONG = { log: [], until: 0, out: null };

const BEAT = 60 / 132;   // s
// the chords, a bar each: the bass note and the three notes of the strum (Hz)
const G = { bass: 98.0, tones: [196.0, 246.9, 293.7] }, D = { bass: 146.8, tones: [220.0, 293.7, 370.0] };
const Em = { bass: 82.4, tones: [196.0, 246.9, 329.6] }, C = { bass: 130.8, tones: [196.0, 261.6, 329.6] };
const BARS = [G, D, Em, C, G, D, [C, D], G];
// the tune: [beat (from 0), Hz, length in beats]
const MEL = [
  [0, 493.9, 1], [1, 587.3, 1], [2, 587.3, 1],
  [3, 523.3, 1], [4, 440.0, 1], [5, 370.0, 1],
  [6, 392.0, 1], [7, 493.9, 1], [8, 659.3, 1],
  [9, 587.3, 2], [11, 523.3, 1],
  [12, 493.9, 1], [13, 392.0, 1], [14, 493.9, 1],
  [15, 440.0, 1], [16, 370.0, 1], [17, 440.0, 1],
  [18, 392.0, 1], [19, 329.6, 1], [20, 370.0, 1],
  [21, 392.0, 3],
];
const LEN = 24 * BEAT;

// one plucked string: a bright attack that dulls as it rings (a low-pass closing), a triangle with a quieter octave
function pluck(ctx, out, f, t, { vol = 0.06, ring = 1.1, bright = 3200 } = {}) {
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7;
  lp.frequency.setValueAtTime(bright, t); lp.frequency.exponentialRampToValueAtTime(Math.max(300, f * 1.6), t + 0.35);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0005, t + ring);
  lp.connect(g).connect(out);
  for (const [type, mul, lv] of [['triangle', 1, 1], ['sine', 2, 0.25]]) {
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f * mul, t);
    const og = ctx.createGain(); og.gain.value = lv;
    o.connect(og).connect(lp); o.start(t); o.stop(t + ring + 0.05);
  }
}

export function playRaphSong(audio) {
  const ctx = audio?.ctx, bus = audio?.sfxBus, now = ctx?.currentTime ?? 0;
  const note = (ok, why) => { RAPH_SONG.log.push({ t: +now.toFixed(2), ok, why }); if (RAPH_SONG.log.length > 20) RAPH_SONG.log.shift(); return ok; };
  if (!ctx || !bus || ctx.state !== 'running') return note(false, 'audio not running');
  if (RAPH_SONG.until > now) return note(false, 'still playing');
  const out = ctx.createGain(); out.gain.value = 1; out.connect(bus);
  const t0 = now + 0.08;
  BARS.forEach((bar, b) => {
    const at = t0 + b * 3 * BEAT;
    const [c1, c2] = Array.isArray(bar) ? bar : [bar, bar];
    pluck(ctx, out, c1.bass, at, { vol: 0.055, ring: 1.4, bright: 900 });
    // the strum on beats two and three (the second chord of a split bar on beat three), each string 18 ms after the last
    [[1, c1], [2, c2]].forEach(([beat, c]) => c.tones.forEach((f, i) => pluck(ctx, out, f, at + beat * BEAT + i * 0.018, { vol: 0.02, ring: 0.6, bright: 2200 })));
    if (Array.isArray(bar)) pluck(ctx, out, c2.bass, at + 2 * BEAT, { vol: 0.045, ring: 0.9, bright: 900 });
  });
  for (const [beat, f, len] of MEL) pluck(ctx, out, f, t0 + beat * BEAT, { vol: 0.065, ring: 0.5 + len * BEAT * 0.9 });
  RAPH_SONG.until = t0 + LEN + 0.6; RAPH_SONG.out = out;
  // (let go once the audio clock is past its end: a pause suspends the clock, so a wall-clock timer alone would cut it)
  const end = t0 + LEN + 2;
  const free = () => { if (ctx.currentTime < end) { setTimeout(free, 1000); return; } try { out.disconnect(); } catch { /* gone */ } if (RAPH_SONG.out === out) RAPH_SONG.out = null; };
  setTimeout(free, (LEN + 2.2) * 1000);
  return note(true, 'played');
}

export function stopRaphSong(audio, fade = 0.6) {
  const ctx = audio?.ctx, out = RAPH_SONG.out;
  if (!ctx || !out) return;
  const t = ctx.currentTime;
  out.gain.cancelScheduledValues(t); out.gain.setValueAtTime(out.gain.value, t); out.gain.linearRampToValueAtTime(0.0001, t + fade);
  RAPH_SONG.until = Math.min(RAPH_SONG.until, t + fade);
}
