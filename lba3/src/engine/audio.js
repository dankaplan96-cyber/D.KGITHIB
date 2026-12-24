// Audio: procedural sound effects and ambience (WebAudio synthesis, no original LBA sounds) plus the
// rendered orchestral soundtrack (files in assets/music, played by ./music.js).
//
// Buses: master ─┬─ music (file playback, ducked under dialogue)
//                ├─ fxDuck ─┬─ sfx (+ a little room reverb; ACTION-SOUND: play() below)
//                │          └─ ambience (rain, surf, wind; follows the effects volume)
//                └─ voice (the characters' gibberish voices, voice.js)
// then master → out (PAUSE-FADE) → the speakers. fxDuck steps the effects back under a voice line (duck).

import { Music } from './music.js';
import { Babble, voiceStyle } from './voice.js';
const VOICE_BOOST = 2.2, MUSIC_DUCK = 0.5; // VOICE-MIX
const VOICE_MAKEUP = 2.2; // VOICE-MIX-2: after the voice compressor (see the voice chain below)
const REVERB_SEC = 0.25; // AUDIO-CRACKLE-2: the effects' room (see init)
// AUDIO-FIX: what keeps the room on the audio thread is its length in frames (Chromium's ReverbConvolver hands frames
// past 8192 + 4096 to a background thread), not in seconds: 0.25 s is 12000 frames at 48 kHz but 24000 at 96 kHz and
// 48000 at 192 kHz, rates a Windows laptop's output may run at. The impulse is held under the limit at any rate.
const REVERB_MAX_FRAMES = 12000;
const VOL_GLIDE = 0.03; // s: the time constant of a volume change (MUSIC-CRACKLE; ~95 % there in 90 ms)
// PAUSE-FADE (wave 5): a story scene's pause fades the whole output out over this long before the context is suspended,
// and back in once it runs again (MUSIC-CRACKLE: an immediate ctx.suspend() cut the output mid-wave)
const PAUSE_RAMP = 0.02;
const PAUSE_LEAD = 0.02;   // s: a fade asked while the context runs starts this far ahead (see suspendSoftly)

// ACTION-SOUND (wave 6): how each effect is played (play()). pri: 3 is never skipped (an outcome or a danger: hurt,
// something gained, a door, a refusal, a telegraph), 2 actions and combat, 1 small and repeated (feet, ticks). gap:
// the least time (s) between two takes of the same group: two calls for one event (two contacts in one step, a frame
// asking again) make one sound. vary: [pitch ±fraction, level ±dB] per take, small, so a repeated sound doesn't
// machine-gun; the musical ones (pickups, finds, stingers, the interface) keep theirs exactly.
const DEF = { pri: 2, gap: 0.03, vary: [0.02, 0.8] };
const FIXED = [0, 0];
const SND = {
  step: { pri: 1, group: 'step', gap: 0.12, vary: [0.05, 1.5] }, 'step-stone': { pri: 1, group: 'step', gap: 0.12, vary: [0.05, 1.5] },
  'step-grass': { pri: 1, group: 'step', gap: 0.12, vary: [0.05, 1.5] }, 'step-dirt': { pri: 1, group: 'step', gap: 0.12, vary: [0.05, 1.5] },
  'step-wood': { pri: 1, group: 'step', gap: 0.12, vary: [0.04, 1.5] }, 'step-metal': { pri: 1, group: 'step', gap: 0.12, vary: [0.03, 1.5] },
  jump: { pri: 1, gap: 0.1, vary: [0.03, 1] }, land: { pri: 2, gap: 0.15, vary: [0.04, 1] }, dodge: { gap: 0.1, vary: [0.04, 1] },
  punch: { vary: [0.04, 1] }, swing: { gap: 0.05, vary: [0.04, 1] }, swingHeavy: { gap: 0.05, vary: [0.03, 1] },
  // (an enemy's damage() asks for 'hit' and the blow's impact() for its material in the same step: 'hit' waits 20 ms and
  //  gives way to a material sound in that time — yield — so one blow is one sound, the material's)
  hit: { group: 'impact', gap: 0.04, vary: [0.03, 1], yield: true }, hitFlesh: { group: 'impact', gap: 0.04, vary: [0.04, 1] },
  hitCrystal: { group: 'impact', gap: 0.04, vary: [0.02, 1] }, hitMachine: { group: 'impact', gap: 0.04, vary: [0.03, 1] },
  hitStone: { group: 'impact', gap: 0.04, vary: [0.04, 1] }, hitWood: { group: 'impact', gap: 0.04, vary: [0.04, 1] },
  clang: { gap: 0.05, vary: [0.015, 1] }, whoosh: { gap: 0.08, vary: [0.04, 1] }, break: { gap: 0.06, vary: [0.03, 1] },
  bounce: { group: 'bounce', gap: 0.05, vary: [0.02, 1] }, bounceWall: { group: 'bounce', gap: 0.05, vary: [0.02, 1] },
  bounceGround: { group: 'bounce', gap: 0.05, vary: [0.02, 1] }, ballHit: { gap: 0.05, vary: [0.01, 0.5] }, ballChain: { gap: 0.05, vary: FIXED },
  ballGrab: { gap: 0.1, vary: FIXED }, recall: { gap: 0.15, vary: FIXED }, catch: { pri: 3, gap: 0.2, vary: [0.01, 0.5] },
  throw: { gap: 0.1, vary: [0.02, 0.8] }, throwHeavy: { gap: 0.1, vary: FIXED }, charge: { gap: 0.3, vary: FIXED }, chargeFull: { gap: 0.3, vary: FIXED },
  hurt: { pri: 3, gap: 0.12, vary: [0.03, 1] }, die: { pri: 3, gap: 0.5, vary: FIXED }, dodged: { gap: 0.25, vary: FIXED },
  coin: { gap: 0.025, vary: [0, 0.5] }, pickLife: { pri: 3, gap: 0.1, vary: FIXED }, pickMagic: { pri: 3, gap: 0.1, vary: FIXED },
  pickClover: { pri: 3, gap: 0.2, vary: FIXED }, revive: { pri: 3, gap: 1, vary: FIXED }, heal: { pri: 3, gap: 0.15, vary: FIXED }, bonus: { pri: 1, gap: 0.06, vary: [0.03, 1] },
  chest: { pri: 3, gap: 0.3, vary: FIXED }, shard: { pri: 3, gap: 0.3, vary: FIXED }, found: { pri: 3, gap: 0.5, vary: FIXED }, victory: { pri: 3, gap: 1, vary: FIXED }, alarmBell: { pri: 3, gap: 1.5, vary: FIXED },
  rummage: { gap: 0.2, vary: [0.04, 1] }, search: { pri: 3, gap: 0.3, vary: [0.02, 0.5] }, searchEmpty: { pri: 3, gap: 0.3, vary: [0.02, 0.5] },
  doorIn: { pri: 3, gap: 0.5, vary: [0.02, 0.5] }, door: { pri: 3, gap: 0.5, vary: FIXED }, doorLocked: { pri: 3, gap: 0.3, vary: [0.02, 0.5] },
  lever: { pri: 3, gap: 0.2, vary: [0.02, 0.5] }, valve: { pri: 3, gap: 0.2, vary: [0.02, 0.5] }, valveShut: { pri: 3, gap: 0.2, vary: [0.02, 0.5] },
  paper: { gap: 0.2, vary: [0.04, 1] }, radio: { pri: 3, gap: 0.3, vary: FIXED },
  diveRise: { pri: 3, gap: 0.5, vary: FIXED }, diveLock: { pri: 3, gap: 0.5, vary: FIXED }, diveDrop: { pri: 3, gap: 0.2, vary: FIXED }, diveImpact: { pri: 3, gap: 0.3, vary: FIXED },
  // (DRONE-CHARGE, #58: a drone's wind-up, its own sound, as long as its tell and cut when the tell is: held(). gap 0:
  //  the drone asks once per wind-up; two drones winding up in one step are two sounds)
  droneCharge: { pri: 3, gap: 0, vary: [0.015, 0.5] },
  // (GUARD-CHARGE, the user's pick 26.11: a guard's rifle coming up, its aim's own sound, held() the same way: every guard
  //  with a rifle, quieter than the shot's zap)
  guardCharge: { pri: 3, gap: 0, vary: [0.012, 0.5] },
  alert: { pri: 3, gap: 0.15, vary: FIXED }, zap: { pri: 3, gap: 0.06, vary: [0.02, 0.5] }, slam: { pri: 3, gap: 0.15, vary: [0.02, 0.5] }, pulse: { gap: 0.1, vary: FIXED },
  rumble: { gap: 0.3, vary: FIXED }, thunder: { pri: 3, gap: 1, vary: FIXED }, horn: { pri: 3, gap: 1, vary: FIXED },
  blip: { pri: 1, gap: 0.025, vary: FIXED }, select: { pri: 3, gap: 0.04, vary: FIXED }, mode: { gap: 0.05, vary: FIXED },
  deny: { pri: 3, gap: 0.15, vary: FIXED }, notReady: { gap: 0.12, vary: FIXED }, lockOn: { gap: 0.08, vary: FIXED }, equip: { gap: 0.08, vary: FIXED },
  tick: { pri: 1, gap: 0.02, vary: FIXED }, put: { vary: [0.03, 1] }, clunk: { gap: 0.04, vary: [0.03, 1] }, pipeKnock: { gap: 0.04, vary: [0.04, 1] },
  wheelJoint: { pri: 3, gap: 0.4, vary: FIXED },   // (THE SECOND SHIFT: a wheel over the lift's joint, always the same: a sound to know by)
  // ACTION-SOUND-2: the ball by surface (the knock is the surface's, the rising chirp the ball's), into the sea, a throw
  // and a contact without magic (no chirp: it comes straight back), its way home; the sword drawn and put away, a blade
  // through flesh; a kick, the Wannie glove; what is taken in hand (the equip by kind); a tiptoe, hiding, a soft landing;
  // low life; a container by kind, and one already searched; the weapons and tools (weapons.js, tools.js) and story
  // machinery that asked for names nothing played. rr: round-robin takes (the noise's colour moves a step per take)
  bounceStone: { group: 'bounce', gap: 0.05, vary: [0.02, 1], rr: 3 }, bounceWood: { group: 'bounce', gap: 0.05, vary: [0.02, 1], rr: 3 },
  bounceMetal: { group: 'bounce', gap: 0.05, vary: [0.015, 1], rr: 3 }, ballSplash: { group: 'bounce', gap: 0.1, vary: [0.03, 1] },
  ballDud: { group: 'bounce', gap: 0.05, vary: [0.03, 1], rr: 3 }, throwDud: { gap: 0.1, vary: [0.02, 0.8] }, ballReturn: { pri: 1, gap: 0.3, vary: [0.02, 0.5] },
  swordDraw: { group: 'draw', gap: 0.15, vary: [0.01, 0.5] }, swordSheathe: { group: 'draw', gap: 0.15, vary: [0.01, 0.5] },
  slashFlesh: { group: 'impact', gap: 0.04, vary: [0.03, 1], rr: 3 }, kick: { gap: 0.05, vary: [0.04, 1], rr: 3 },
  gloveJab: { gap: 0.05, vary: [0.03, 1], rr: 3 }, gloveHeavy: { gap: 0.05, vary: [0.03, 1], rr: 2 },
  equipBall: { group: 'equip', gap: 0.08, vary: FIXED }, equipFists: { group: 'equip', gap: 0.08, vary: [0.02, 0.5] }, equipGlove: { group: 'equip', gap: 0.08, vary: [0.02, 0.5] },
  'step-sneak': { pri: 1, group: 'step', gap: 0.2, vary: [0.05, 1.5], rr: 3 }, hide: { gap: 0.5, vary: [0.03, 1] }, landSoft: { pri: 1, gap: 0.15, vary: [0.04, 1], rr: 3 },
  lowLife: { pri: 3, gap: 3, vary: FIXED },
  rummageBin: { group: 'rummage', gap: 0.2, vary: [0.04, 1], rr: 2 }, rummageBarrel: { group: 'rummage', gap: 0.2, vary: [0.04, 1], rr: 2 },
  rummageCrate: { group: 'rummage', gap: 0.2, vary: [0.04, 1], rr: 2 }, rummageCase: { group: 'rummage', gap: 0.2, vary: [0.04, 1], rr: 2 },
  rummageEmpty: { group: 'rummage', gap: 0.4, vary: [0.03, 0.8] },
  wDart: { gap: 0.05, vary: [0.03, 1], rr: 3 }, wLaser: { gap: 0.05, vary: [0.015, 0.8] }, wLightning: { gap: 0.1, vary: [0.02, 0.8] },
  tPip: { pri: 1, gap: 0.04, vary: FIXED }, tSqueal: { gap: 0.2, vary: FIXED }, tJet: { gap: 0.05, vary: [0.03, 1], rr: 3 }, tDry: { gap: 0.1, vary: FIXED },
  tFill: { gap: 0.3, vary: FIXED }, tSteam: { gap: 0.2, vary: [0.03, 1] }, tRing: { gap: 0.3, vary: FIXED }, tBell0: { gap: 0.15, vary: FIXED }, tBell1: { gap: 0.15, vary: FIXED }, tBell2: { gap: 0.15, vary: FIXED }, tTune: { gap: 1.5, vary: FIXED }, tCast: { gap: 0.1, vary: [0.03, 1] },
  tReel: { gap: 0.2, vary: [0.02, 0.5] }, tTwang: { gap: 0.15, vary: [0.02, 0.5] }, tSlack: { gap: 0.1, vary: [0.03, 1] }, tBlast: { gap: 0.15, vary: [0.02, 0.8] },
  tClick: { gap: 0.1, vary: FIXED }, tDraw: { gap: 0.3, vary: FIXED }, tFizz: { gap: 0.3, vary: FIXED },
  steam: { gap: 0.3, vary: [0.03, 1] }, motor: { gap: 0.5, vary: [0.02, 0.5] }, winch: { gap: 0.4, vary: [0.02, 0.5] }, trickle: { gap: 0.4, vary: [0.03, 1] },
};
// (ACTION-SOUND-2: repeated sounds take more round-robin: the steps, the hits, the swings, the punches)
for (const n of ['step', 'step-stone', 'step-grass', 'step-dirt', 'step-wood', 'step-metal', 'swing', 'punch', 'hitFlesh', 'hitStone', 'hitWood', 'hitMachine', 'bounceWall', 'bounceGround', 'land']) SND[n].rr = 3;
for (const n of ['swingHeavy', 'hitCrystal', 'clang', 'dodge']) SND[n].rr = 2;
const RR_F = [1, 1.11, 0.91];   // the noise filters' colour per round-robin take (tones keep their pitch: the signature stays)
const VOICES_MAX = 16;   // effects sounding at once before a pri-2 one is skipped (pri 3 always plays)
const VOICES_LOW = 10;   // … before a pri-1 one is (feet and ticks give way first)
const SPACE = { near: 4, far: 0.1, pan: 0.6 };   // full within 4 m, then near/d; quieter than 0.1 (40 m) skipped; side ≤ 0.6
const COIN_RUN = [0, 2, 4, 5, 7];   // semitones: kashes taken in a run (play: _coinStep)
const SFX_MAKEUP = 1.5;   // (the user, 16.11, after listening: "the sounds are good, a little too quiet": +3.5 dB on the effects bus, a limiter after it)
const FX_DUCK = 0.63;   // the effects and ambience under a voice line (-4 dB), as the music steps back (duck)

// MUSIC-274 (P156 again, PLAN-NEXT stage 6: on itch.io the title's music still starts late): a browser lets a page start
// sound only on an input that counts as the user's own — a key (not Esc), a mouse button down, and for a touch or a pen
// its lift (pointerup / touchend), not its touch-down. Only pointerdown / keydown / touchstart were listened to, so on a
// touch screen no tap ever started the sound (pointerdown and touchstart of a finger do not count), and a key released or a
// click that only reached the page as its up got nothing. Now every such input, its down and its up, resumes the context
// at once (the title's track is decoded and waiting on it: it sounds within a frame); a pad's button asks too
// (AudioEngine.padPress). ?music274=old: the three events as before, no pad.
const MUSIC274 = typeof location === 'undefined' || !/[?&]music274=old\b/.test(location.search);
const UNLOCK = MUSIC274 ? ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'click', 'keydown', 'keyup', 'touchstart', 'touchend'] : ['pointerdown', 'keydown', 'touchstart'];

export class AudioEngine {
  constructor() {
    this._targets = new Map();   // (AUDIO-CRACKLE-2: _glide's last target per parameter)
    this.ctx = null;
    this.storm = 1;
    this.mood = 'title';
    this.combat = 0;
    this.vol = { master: 0.8, music: 0.55, sfx: 0.8, voice: 0.8 };
    this.babble = new Babble(this); // the characters' gibberish voices (voice.js)
    this.music = new Music(this);
    // browsers only start audio after a user gesture: the first click / key / touch anywhere starts it
    if (typeof addEventListener === 'function') {
      const unlock = () => { this.init(); if (this.ctx?.state === 'running') for (const e of UNLOCK) removeEventListener(e, unlock, true); };
      for (const e of UNLOCK) addEventListener(e, unlock, true);
    }
  }
  // MUSIC-274: a pad's button pressed (input.js poll / update) while the sound is still held: the same as a key. (Whether a
  // browser lets a pad's press start sound is its own rule: asked, never assumed)
  padPress() {
    if (!MUSIC274 || this.ctx?.state === 'running') return;
    this.init();
  }

  // FIRST-BUILD: the AudioContext itself, made ahead (the loading screen) and left alone until init(). Making one took
  // 385–446 ms of the main thread on the user's laptop (Windows' audio device opened in the constructor), on the click
  // that started New Game. Where the browser wants a click or key first it is made suspended, and init() — called on
  // that click or key, as before — resumes it. Nothing is connected or played until init(): the same context, the same
  // buffer size (latencyHint), the same graph built at the same moment as before.
  prepare() {
    if (this.ctx || this._pre) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this._pre = this._make(AC); } catch (e) { this._pre = null; console.warn('audio context', e); }
  }
  _make(AC) {
    // AUDIO-BUFFER (the user, 28.10: "the music has become a bit crackly on every computer"): the default
    // ('interactive') buffer is ~10 ms, and when the game keeps the CPU busy (battery, the street) the audio thread
    // misses it and the output crackles. ~50 ms of buffer is still well under what a sound effect can be heard late by
    // AUDIO-CRACKLE-2 (the user, 30.10: "the music crackles again; other music on the computer doesn't"; the files are
    // clean: peaks -1.6 to -5.6 dBFS, nothing clipped): 50 → 80 ms of buffer, more room for a busy battery CPU
    try { return new AC({ latencyHint: 0.08 }); } catch { return new AC(); }
  }

  init() {
    if (this.ctx) { if (this.ctx.state !== 'running' && !this.pauseHeld) this.ctx.resume().catch?.(() => {}); return; }   // (PAUSE-HUSH: a click in the pause menu doesn't wake the held sound)
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ctx = this._pre; this._pre = null;
    if (ctx && ctx.state === 'closed') ctx = null;
    if (!ctx) ctx = this._make(AC);
    else if (ctx.state !== 'running') ctx.resume().catch(() => {});
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.out = ctx.createGain();   // (PAUSE-FADE: after the master volume; only a pause moves it)
    this.master.connect(this.out).connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.ambBus = ctx.createGain();
    this.voiceBus = ctx.createGain();
    this.reverb = ctx.createConvolver();
    // AUDIO-CRACKLE-2: Chromium's ConvolverNode runs an impulse longer than ~12k frames (~0.25 s) partly on a
    // background thread of normal priority; on a busy CPU that thread falls behind and the whole mix crackles. 2.8 s
    // → 0.25 s keeps the effects' room entirely on the audio thread (a shorter tail on the effects; the music has none)
    this.reverb.buffer = this._impulse(REVERB_SEC);
    const revGain = ctx.createGain();
    revGain.gain.value = 0.35;
    // ACTION-SOUND: the effects, their room and the ambience pass one more stage, which steps back under a voice line
    // (duck: FX_DUCK) the way the music does; the sliders stay on the buses
    this.fxDuck = ctx.createGain();
    this.fxDuck.connect(this.master);
    this.reverb.connect(revGain).connect(this.fxDuck);
    this.musicBus.connect(this.master);
    // (the effects' limiter: SFX_MAKEUP's louder hits don't clip when several land at once)
    this.sfxLim = ctx.createDynamicsCompressor();
    this.sfxLim.threshold.value = -6; this.sfxLim.knee.value = 6; this.sfxLim.ratio.value = 12;
    this.sfxLim.attack.value = 0.003; this.sfxLim.release.value = 0.15;
    this.sfxBus.connect(this.sfxLim).connect(this.fxDuck);
    this.ambBus.connect(this.fxDuck);
    // the voices (VOICE-MIX, the user: "too quiet against the music, even with the music turned down"): louder,
    // through a gentle compressor so loud syllables don't clip; the music ducks while someone speaks (duck)
    this.voiceComp = ctx.createDynamicsCompressor();
    this.voiceComp.threshold.value = -20; this.voiceComp.knee.value = 12; this.voiceComp.ratio.value = 3.5;
    this.voiceComp.attack.value = 0.004; this.voiceComp.release.value = 0.18;
    // VOICE-MIX-2 (the user, 28.10: "the voices are still too quiet"): measured, the compressor squashed VOICE-MIX's
    // boost back down (lines at about -27 dBFS RMS). The gain now comes after it, with a little presence for laptop
    // speakers and a limiter so peaks stay under -3 dBFS: about +8 dB, lines at about -17 to -19 dBFS RMS
    this.voicePres = ctx.createBiquadFilter(); this.voicePres.type = 'peaking';
    this.voicePres.frequency.value = 2500; this.voicePres.Q.value = 0.8; this.voicePres.gain.value = voiceStyle().pres;   // (VOICE-STYLE: soft takes no lift)
    this.voiceMakeup = ctx.createGain(); this.voiceMakeup.gain.value = VOICE_MAKEUP;
    this.voiceLim = ctx.createDynamicsCompressor();
    this.voiceLim.threshold.value = -4; this.voiceLim.knee.value = 4; this.voiceLim.ratio.value = 12;
    this.voiceLim.attack.value = 0.003; this.voiceLim.release.value = 0.15; // (soft: a hard 1 ms limiter rasps)
    this.voiceBus.connect(this.voiceComp).connect(this.voicePres).connect(this.voiceMakeup).connect(this.voiceLim).connect(this.master);
    this.ducked = false;
    this.sfxBus.connect(this.reverb); // the music files carry their own room
    this.noiseBuf = this._noise(2);
    this.applyVolumes();
    this._watchPlayout();
    this._ambient();
    this.music.start();
    this.music.setMood(this.mood);
  }

  // AUDIO-FIX: the crackle measured where it happens. Chromium counts the output's underruns (frames the device had to
  // fill because the page's audio came late: AudioContext.playoutStats, on in the desktop build, desktop/main.js;
  // behind a flag in Chrome). Every 5 s the count is read; a rise is logged once with what the context runs at, and
  // stats() gives the totals (tests, the user's console: game.audio.stats()).
  _watchPlayout() {
    const ps = this.ctx.playoutStats;
    this.playout = { supported: !!ps, events: 0, ms: 0, at: [] };
    if (!ps) return;
    const base = { e: ps.fallbackFramesEvents || 0, ms: ps.fallbackFramesDuration || 0 };
    setInterval(() => {
      const e = (ps.fallbackFramesEvents || 0) - base.e, ms = (ps.fallbackFramesDuration || 0) - base.ms;
      if (e > this.playout.events) {
        this.playout.at.push({ t: +this.ctx.currentTime.toFixed(1), n: e - this.playout.events });
        if (this.playout.at.length > 50) this.playout.at.shift();
        console.info(`audio: ${e} underruns (${ms.toFixed(0)} ms) since start; ${this.ctx.sampleRate} Hz, buffer ${(this.ctx.baseLatency * 1000).toFixed(0)} ms, output ${((ps.averageLatency || 0)).toFixed(0)} ms`);
      }
      this.playout.events = e; this.playout.ms = ms;
    }, 5000);
  }
  // PAUSE-FADE: suspend the context without cutting the output mid-wave. The output fades to silence over PAUSE_RAMP
  // (20 ms) on the audio clock; the suspend follows once the fade has been rendered and has had time to reach the
  // speakers (the output's latency, at most 0.1 s more), so what is still in the device's buffer when it stops is
  // silence. Resuming fades back in from silence. A resume before the suspend has happened calls the suspend off.
  // Returns true when a suspend is on its way.
  // LBA3-SOUND (23.11): the resume's fade-in was a step: the output jumped from silence to 86–88 % of its level in one
  // sample at every resume of a story scene (measured in the game's output bus; _ramp says why). The fade-in is now set
  // on the stopped clock, from silence, before the resume, so the first frames rendered after it are the fade's first;
  // a fade asked while the context runs starts PAUSE_LEAD ahead, past what may already be rendered (a fade that lands
  // in the past starts part-way: a smaller step, ~4 % of asks made at currentTime in a bare context).
  suspendSoftly() {
    const c = this.ctx;
    if (!c || c.state !== 'running') return false;
    const tok = (this._pauseTok = (this._pauseTok || 0) + 1);
    this._ramp(0, PAUSE_LEAD);
    const wait = PAUSE_LEAD + PAUSE_RAMP + Math.min(0.1, (c.outputLatency || 0) + (c.baseLatency || 0));
    setTimeout(() => {
      if (this._pauseTok !== tok || c.state !== 'running') return;
      // (a resume asked while the suspend was on its way: resumed as soon as it has happened)
      c.suspend().then(() => { if (this._pauseTok !== tok) this.resumeSoftly(); }, () => {});
    }, Math.ceil(wait * 1000) + 5);
    return true;
  }
  resumeSoftly() {
    const c = this.ctx;
    if (!c) return;
    this._pauseTok = (this._pauseTok || 0) + 1;
    if (c.state === 'running') { this._ramp(1, PAUSE_LEAD); return; }   // (the suspend called off before it happened)
    this._ramp(1);   // (on the stopped clock: the first frames rendered after the resume are the fade's)
    c.resume().catch(() => {});
  }
  // (a linear ramp runs from the event before it: after a finished fade-out that is the fade's end, so without a value
  //  set at t the fade-in ran from there — across the frames rendered silent before the suspend — and was 86–88 % up
  //  at its first audible frame. The value at t is set first: the last fade's own value there, worked out from it)
  _ramp(to, lead = 0) {
    const g = this.out?.gain, t = this.ctx.currentTime + lead;
    if (!g) return;
    const F = this._fade, v = !F ? g.value : t >= F.t1 ? F.v1 : t <= F.t0 ? F.v0 : F.v0 + ((F.v1 - F.v0) * (t - F.t0)) / (F.t1 - F.t0);
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else g.cancelScheduledValues(t);
    g.setValueAtTime(v, t);
    g.linearRampToValueAtTime(to, t + PAUSE_RAMP);
    this._fade = { t0: t, v0: v, t1: t + PAUSE_RAMP, v1: to };
  }
  stats() {
    const c = this.ctx;
    return c ? { sampleRate: c.sampleRate, baseLatency: c.baseLatency, outputLatency: c.outputLatency, reverbFrames: this.reverb?.buffer?.length, ...this.playout } : null;
  }

  // MUSIC-CRACKLE (CLOUD_ORDERS 27b): after the first setting (init, nothing playing yet) a volume change glides over
  // ~90 ms instead of jumping. Each input event of a settings slider set a bus gain directly: a step in the waveform of
  // everything on that bus, a click per event while the slider is dragged (measured on the music bus: one gain step per
  // move, none after this change; tools/music/crackle/).
  applyVolumes() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, first = !this._volSet;
    const set = (p, v) => { if (first) { p.value = v; this._targets.set(p, v); } else this._glide(p, v, t, VOL_GLIDE); };
    set(this.master.gain, this.vol.master);
    set(this.musicBus.gain, this.vol.music); // (the ducking is a stage of its own in music.js: the slider never fights it)
    set(this.sfxBus.gain, this.vol.sfx * SFX_MAKEUP);
    set(this.ambBus.gain, this.vol.sfx * 0.6);
    set(this.voiceBus.gain, (this.vol.voice ?? 0.8) * VOICE_BOOST);
    this._volSet = true;
  }

  _noise(sec) {
    const b = this.ctx.createBuffer(1, this.ctx.sampleRate * sec, this.ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  }

  _impulse(sec) {
    const ctx = this.ctx;
    const len = Math.min(Math.round(ctx.sampleRate * sec), REVERB_MAX_FRAMES);
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    return b;
  }

  _ambient() {
    const ctx = this.ctx;
    // rain: high-passed noise
    const rain = ctx.createBufferSource();
    rain.buffer = this.noiseBuf; rain.loop = true;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
    this.rainGain = ctx.createGain(); this.rainGain.gain.value = 0;
    rain.connect(hp).connect(this.rainGain).connect(this.ambBus);
    rain.start();
    // surf: low-passed noise with slow swell
    const surf = ctx.createBufferSource();
    surf.buffer = this.noiseBuf; surf.loop = true; surf.playbackRate.value = 0.7;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    this.surfGain = ctx.createGain(); this.surfGain.gain.value = 0.15;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.1;
    lfo.connect(lfoG).connect(this.surfGain.gain);
    lfo.start();
    this.surfPlace = ctx.createGain(); // 1 by the sea, 0 indoors / above the clouds
    surf.connect(lp).connect(this.surfGain).connect(this.surfPlace).connect(this.ambBus);
    surf.start();
    // wind
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuf; wind.loop = true; wind.playbackRate.value = 0.4;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = 0.8;
    const wlfo = ctx.createOscillator(); wlfo.frequency.value = 0.07;
    const wlfoG = ctx.createGain(); wlfoG.gain.value = 250;
    wlfo.connect(wlfoG).connect(bp.frequency); wlfo.start();
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0;
    wind.connect(bp).connect(this.windGain).connect(this.ambBus);
    wind.start();
    this.setStorm(this.storm, this.rainAmt ?? this.storm, this.windAmt ?? this.storm);
    // positional loops: running water and machinery, faded by distance (see setSources / updateSources)
    this.loops = {};
    {
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true; n.playbackRate.value = 1.3;
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1.4;
      const wob = ctx.createOscillator(); wob.frequency.value = 5.5; const wobG = ctx.createGain(); wobG.gain.value = 500;
      wob.connect(wobG).connect(f.frequency); wob.start();
      const g = ctx.createGain(); g.gain.value = 0;
      n.connect(f).connect(g).connect(this.ambBus); n.start();
      this.loops.water = g;
    }
    {
      const g = ctx.createGain(); g.gain.value = 0;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260;
      for (const [fq, v] of [[55, 0.5], [110.6, 0.3], [165, 0.12]]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fq; const og = ctx.createGain(); og.gain.value = v; o.connect(og).connect(lp); o.start(); }
      const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true; n.playbackRate.value = 0.5;
      const ng = ctx.createGain(); ng.gain.value = 0.35; n.connect(ng).connect(lp); n.start();
      const thr = ctx.createOscillator(); thr.frequency.value = 1.6; const thrG = ctx.createGain(); thrG.gain.value = 0.25;
      const amp = ctx.createGain(); amp.gain.value = 0.75; thr.connect(thrG).connect(amp.gain); thr.start();
      lp.connect(amp).connect(g).connect(this.ambBus);
      this.loops.machine = g;
    }
    this.setPlace(this.place || 'island');
  }

  // where the listener is: 'island' (sea surf), 'sky' (Zeelich: wind, no surf), 'interior', 'under'
  setPlace(kind) {
    this.place = kind;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.surfPlace.gain.setTargetAtTime(kind === 'island' ? 1 : 0, t, 0.6);
    this.music.placeChanged(); // (indoors a silence between two pieces ends)
    this.placeWind = kind === 'sky' ? 0.12 : 0;
    this._glide(this.windGain.gain, 0.25 * (this.windAmt ?? this.storm) + 0.03 + this.placeWind, t, 0.6);
  }
  // sources: [{kind: 'water'|'machine', x, z, r, vol}] near the listener; louder as it gets closer
  updateSources(sources, pos) {
    if (!this.ctx || !this.loops) return;
    const t = this.ctx.currentTime, lvl = { water: 0, machine: 0 };
    for (const s of sources) {
      const d = Math.hypot(pos.x - s.x, pos.z - s.z);
      if (d < s.r) lvl[s.kind] = Math.max(lvl[s.kind], (1 - d / s.r) ** 2 * (s.vol ?? 1));
    }
    this._glide(this.loops.water.gain, lvl.water * 0.16, t, 0.3);
    this._glide(this.loops.machine.gain, lvl.machine * 0.22, t, 0.3);
  }
  // AUDIO-CRACKLE-2: a new target only when it has really changed. These run every frame; each call adds an event to
  // the parameter's timeline under a lock the audio thread only tries to take, and a block that can't take it plays
  // without the automation (a click). Steady values now add nothing; a change still glides as before.
  _glide(param, v, t, tc) {
    const last = this._targets.get(param);
    if (last !== undefined && Math.abs(last - v) < 0.002) return;
    this._targets.set(param, v);
    param.setTargetAtTime(v, t, tc);
  }

  // f: the storm (0 clear … 1 tempest). WEATHER-1: rain and wind, the weather's own (src/game/weather.js: a light rain,
  // a gust), each the storm's when not given — as before
  setStorm(f, rain = f, wind = f) {
    this.storm = f; this.rainAmt = rain; this.windAmt = wind;
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this._glide(this.rainGain.gain, 0.22 * rain, t, 0.5);
    this._glide(this.windGain.gain, 0.25 * wind + 0.03 + (this.placeWind || 0), t, 0.5);
  }

  // ---- music (see music.js) ----
  setMood(m) { this.mood = m; if (this.ctx) this.music.setMood(m); }
  cue(name) { if (this.ctx) this.music.cue(name); }
  endCue() { if (this.ctx) this.music.endCue(); }
  setCombat(c) { this.combat = c; if (this.ctx) this.music.setCombat(c); }
  // the game is held over a fight that will go on (the pause menu, the holomap, the inventory: main.js setState): the
  // combat music is not handed back as it is when setCombat stops for a dialogue or a scene (music.js hold)
  hold(on) { this.music.hold(on); }
  // the music steps back to MUSIC_DUCK while a character speaks, and comes back after (music.js: 0.25 s down; up over
  // 0.9 s, 0.45 s after the last line, so consecutive lines do not pump). (MUSIC-2: this was defined twice; the later
  // definition, ducking to 0.55, was the one in force and VOICE-MIX's 0.5 never applied.)
  // ACTION-SOUND: the effects and ambience step back too (-4 dB: an effect never masks a line), down in ~0.15 s, up
  // over ~0.9 s once the music's own 0.45 s has passed
  duck(on) {
    this.ducked = on; this.music.duck(on, MUSIC_DUCK);
    const g = this.fxDuck?.gain;
    if (!g) return;
    clearTimeout(this._fxDuckT);
    const to = (v, tc) => { const t = this.ctx.currentTime; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); } g.setTargetAtTime(v, t, tc); };
    if (on) to(FX_DUCK, 0.05); else this._fxDuckT = setTimeout(() => to(1, 0.3), 450);
  }
  // outdoors on Citadel island the music follows the area (village / open island / project station)
  setOutdoorArea(pos, POI) { this.setMood(this.music.outdoorMood(pos, POI)); }

  // ---- sound effects ----
  // ACTION-SOUND (wave 6): every effect is tones and filtered noise. play() shapes each take: a small spread of pitch
  // (_pv) and level (_gv) for the repeated ones, distance and side for those placed in the world (_dest), and how long
  // it sounds (_end, for the count of effects playing). Every tone and burst starts with a few ms of attack (a tone
  // switched on at full level clicks), and the effects pass a gentle shelf above 5.5 kHz (_in: no harsh highs).
  _tone({ type = 'sine', f0, f1 = f0, dur = 0.15, vol = 0.3, at = 0, atk = 0.004 }) {
    const ctx = this.ctx, pv = this._pv || 1, v = vol * (this._gv ?? 1);
    if (!(v > 1e-5)) return;   // (a silent layer: nothing to make)
    const t = ctx.currentTime + at + (this._delay || 0);
    const o = ctx.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(f0 * pv, t);
    o.frequency.exponentialRampToValueAtTime(Math.max(20, f1 * pv), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(atk, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(Math.max(1e-6, Math.min(0.001, v * 0.02)), t + dur);
    o.connect(g).connect(this._dest || this._in());
    o.start(t); o.stop(t + dur + 0.02);
    this._nodes?.push(g);
    this._end = Math.max(this._end || 0, at + dur);
  }

  _burst({ dur = 0.1, vol = 0.3, type = 'lowpass', f = 1000, f1 = f, q = 1, at = 0, atk = 0.003 }) {
    const ctx = this.ctx, pv = (this._pv || 1) * (this._rrF || 1), v = vol * (this._gv ?? 1);
    if (!(v > 1e-5)) return;   // (a silent layer: nothing to make)
    const t = ctx.currentTime + at + (this._delay || 0);
    const n = ctx.createBufferSource(); n.buffer = this.noiseBuf;
    const fl = ctx.createBiquadFilter(); fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f * pv, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1 * pv), t + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + Math.min(atk, dur * 0.5));
    g.gain.exponentialRampToValueAtTime(Math.max(1e-6, Math.min(0.001, v * 0.02)), t + dur);
    n.connect(fl).connect(g).connect(this._dest || this._in());
    n.start(t, Math.random() * 1.5); n.stop(t + dur + 0.02);
    this._nodes?.push(g);
    this._end = Math.max(this._end || 0, at + dur);
  }
  // a struck, rounded body (wood, rubber, a hand): a sine that drops fast, with a short dull click on top
  _knock({ f = 200, drop = 0.6, dur = 0.09, vol = 0.12, click = 1400, cv = 0.5, at = 0 }) {
    this._tone({ f0: f, f1: f * drop, dur, vol, at, atk: 0.002 });
    this._burst({ dur: Math.min(0.04, dur), vol: vol * cv, f: click, f1: click * 0.4, at });
  }
  // a soft bell: a sine and a quieter triangle an octave up, a fast attack and a long fall
  _bell(f, at = 0, dur = 0.35, vol = 0.07) {
    this._tone({ f0: f, dur, vol, at, atk: 0.006 });
    this._tone({ type: 'triangle', f0: f * 2, dur: dur * 0.55, vol: vol * 0.22, at, atk: 0.004 });
  }
  // the input of the effects: a gentle shelf over the highs, then the effects bus (made on first use)
  _in() {
    if (!this._shelf) {
      const s = this.ctx.createBiquadFilter(); s.type = 'highshelf'; s.frequency.value = 5500; s.gain.value = -5;
      s.connect(this.sfxBus); this._shelf = s;
    }
    return this._shelf;
  }

  // where the listener is: Twinsen's position, and the camera's right for the side (main.js, each frame of play)
  listen(p, cam) {
    const L = (this.listener ??= { x: 0, z: 0, rx: 1, rz: 0 }), e = cam?.matrixWorld?.elements;
    L.x = p.x; L.z = p.z;
    if (e) { const r = Math.hypot(e[0], e[2]) || 1; L.rx = e[0] / r; L.rz = e[2] / r; }
  }
  // how a sound at `at` ({x, z}) is heard: full within SPACE.near m, then falling as near/d (-6 dB per doubling); the
  // side follows the camera, never more than SPACE.pan
  _space(at) {
    const L = this.listener;
    if (!at || !L || !Number.isFinite(at.x) || !Number.isFinite(at.z)) return null;
    const dx = at.x - L.x, dz = at.z - L.z, d = Math.hypot(dx, dz);
    const gain = d <= SPACE.near ? 1 : SPACE.near / d;
    const pan = d < 0.5 ? 0 : Math.max(-SPACE.pan, Math.min(SPACE.pan, ((dx * L.rx + dz * L.rz) / d) * Math.min(1, d / SPACE.near) * SPACE.pan));
    return { gain, pan, d };
  }
  _coinStep(now) {
    // coins taken in a run climb a pentatonic step each (a little scale, never a machine gun), back to the root after a pause
    this._coinN = now - (this._coinT ?? -9) < 0.35 ? Math.min(COIN_RUN.length - 1, (this._coinN || 0) + 1) : 0;
    this._coinT = now;
    return Math.pow(2, COIN_RUN[this._coinN] / 12);
  }


  // A sound that runs until stopped (story scenes): returns { name, stop(fade) }. Synthesised like the rest.
  loop(name, opts = {}) {
    const ctx = this.ctx;
    if (!ctx) return null;
    const out = ctx.createGain(); out.gain.value = 0; out.connect(this.sfxBus);
    const nodes = [], timers = [];
    const noise = (type, f, q) => { const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; n.loop = true; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; n.connect(fl); n.start(0, Math.random()); nodes.push(n); return fl; };
    const lfo = (param, rate, depth) => { const o = ctx.createOscillator(); o.frequency.value = rate; const gg = ctx.createGain(); gg.gain.value = depth; o.connect(gg).connect(param); o.start(); nodes.push(o); };
    const osc = (type, f) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); nodes.push(o); return o; };
    let level = 0.2;
    switch (name) {
      case 'lap': { // water lapping against piles and a hull
        const f = noise('lowpass', 420, 0.7), g1 = ctx.createGain(); g1.gain.value = 0.55;
        f.connect(g1).connect(out); lfo(g1.gain, 0.37, 0.45); lfo(f.frequency, 0.21, 170);
        const f2 = noise('bandpass', 1400, 1.2), g2 = ctx.createGain(); g2.gain.value = 0.12;
        f2.connect(g2).connect(out); lfo(g2.gain, 0.53, 0.12);
        level = 0.32; break;
      }
      case 'motor': case 'winch': { // the lift's electric motor (the winch: the same, idling)
        const o = osc('sawtooth', name === 'motor' ? 62 : 84), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420;
        o.connect(f).connect(out); lfo(o.frequency, 5.5, 1.2);
        const w = noise('bandpass', 1300, 4), gw = ctx.createGain(); gw.gain.value = 0.25; w.connect(gw).connect(out);
        level = name === 'motor' ? 0.075 : 0.03; break;
      }
      case 'trickle': { // a thin stream into a stone basin
        const f = noise('bandpass', 2600, 1.8), g1 = ctx.createGain(); g1.gain.value = 0.6;
        f.connect(g1).connect(out); lfo(g1.gain, 7, 0.35); lfo(f.frequency, 3.1, 500);
        level = 0.11; break;
      }
      case 'room': { // a quiet room: the stove ticking and crackling, a low hum of the house
        const f = noise('lowpass', 180, 0.5), g1 = ctx.createGain(); g1.gain.value = 0.5; f.connect(g1).connect(out);
        timers.push(setInterval(() => { if (Math.random() < 0.45 && ctx.state === 'running') this._burst({ dur: 0.025, vol: 0.025, f: 2600, f1: 1200, type: 'bandpass', q: 4 }); }, 230));
        level = 0.05; break;
      }
      default: out.disconnect(); return null;
    }
    const t = ctx.currentTime, lv = opts.quiet ? level * 0.5 : level;
    out.gain.setValueAtTime(0, t); out.gain.linearRampToValueAtTime(lv, t + (opts.fade ?? 0.6));
    const h = {
      name,
      stop: (fade = 0.6) => {
        if (h.stopped) return;
        h.stopped = true;
        const t2 = ctx.currentTime;
        out.gain.cancelScheduledValues(t2); out.gain.setValueAtTime(out.gain.value, t2); out.gain.linearRampToValueAtTime(0, t2 + fade);
        timers.forEach(clearInterval);
        setTimeout(() => { nodes.forEach((n) => { try { n.stop(); } catch { /* */ } }); out.disconnect(); }, (fade + 0.15) * 1000);
      },
    };
    return h;
  }

  // play(name, at?): one sound for one event. at: where it happens ({x, z}; the hero's own sounds and the interface
  // leave it out). Returns true if it sounded. A second call for the same event (two contacts in one step, a sound a
  // frame asks for again) falls inside the sound's gap and is merged; a crowd of small sounds is thinned before an
  // important one is ever skipped (SND: pri). The counts are in sfxStats, the last takes in sfxRecent (tests).
  // held(name, at, opt): play() for a sound that may have to stop early (DRONE-CHARGE: a drone's wind-up lasts its tell
  // and stops with it). Returns { stop(fade), place(at) } or null when it did not sound. The sound runs through a gain
  // and a panner of its own: stop() fades that gain out (25 ms: no click), place() follows the source as it moves (a
  // new target only when the level or side has really moved: AUDIO-CRACKLE-2). cutHeld() stops every one (a scene change)
  held(name, at = null, opt = null) {
    this._holdReq = true;
    try { return this.play(name, at, opt) ? this._held : null; } finally { this._holdReq = false; this._held = null; }
  }
  cutHeld() { for (const h of [...(this._helds || [])]) h.stop(); }
  _hold(sp) {
    const ctx = this.ctx, vg = ctx.createGain(), pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    const g0 = sp ? sp.gain : 1;   // (the level the sound was built at: place() scales from it)
    if (pan) { pan.pan.value = sp ? sp.pan : 0; vg.connect(pan).connect(this._in()); } else vg.connect(this._in());
    const S = (this._helds ??= new Set()), last = { g: 1, p: sp ? sp.pan : 0 };
    const h = {
      live: 0,
      stop: (fade = 0.025) => {
        if (h.done) return;
        h.done = true; S.delete(h);
        const t = ctx.currentTime, p = vg.gain;
        if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); }
        p.linearRampToValueAtTime(0, t + fade);
        const i = (this._live || []).indexOf(h.live); if (i >= 0) this._live[i] = t + fade;   // (no longer counted once it is cut)
        setTimeout(() => { vg.disconnect(); pan?.disconnect(); }, (fade + 0.1) * 1000);
      },
      place: (at) => {
        if (h.done || !at) return;
        const s = this._space(at); if (!s) return;
        const g = s.gain / (g0 || 1), t = ctx.currentTime;
        if (Math.abs(g - last.g) > 0.03) { last.g = g; vg.gain.setTargetAtTime(g, t, 0.05); }
        if (pan && Math.abs(s.pan - last.p) > 0.03) { last.p = s.pan; pan.pan.setTargetAtTime(s.pan, t, 0.05); }
      },
    };
    S.add(h); this._held = h; this._dest = vg;
    return h;
  }

  play(name, at = null, opt = null) {
    if (!this.ctx || this.ctx.state !== 'running') return false;
    const m = SND[name] || DEF, ctx = this.ctx, pri = m.pri ?? DEF.pri;
    const S = (this.sfxStats ??= { played: 0, merged: 0, dropped: 0, far: 0 });
    const now = this.clock ? this.clock() : performance.now() / 1000;
    const grp = m.group || name, last = (this._last ??= new Map()).get(grp);
    if (last && now >= last.t && now - last.t < (m.gap ?? DEF.gap)) {
      if (!last.nodes || m.yield || now - last.t > 0.015) { S.merged++; return false; }   // (not once it has begun)
      for (const g of last.nodes) g.disconnect();   // (a waiting 'hit' gives way to the material: yield)
      last.nodes = null; S.merged++;
    }
    const tc = ctx.currentTime;
    this._live = (this._live || []).filter((e) => e > tc);
    if (pri < 3 && this._live.length >= (pri <= 1 ? VOICES_LOW : VOICES_MAX)) { S.dropped++; return false; }
    const sp = this._space(at);
    if (sp && sp.gain < SPACE.far && pri < 3) { S.far++; return false; }
    const take = { t: now, nodes: m.yield ? [] : null };
    this._last.set(grp, take);
    const [pv, gv] = m.vary ?? DEF.vary;
    this._pv = (1 + (Math.random() * 2 - 1) * pv) * (name === 'coin' ? this._coinStep(now) : 1);
    this._gv = Math.pow(10, ((Math.random() * 2 - 1) * gv) / 20) * (sp ? sp.gain : 1);
    let chain = null, hold = null;
    if (this._holdReq) hold = this._hold(sp);
    else if (sp && (Math.abs(sp.pan) > 0.04) && ctx.createStereoPanner) {
      chain = ctx.createStereoPanner(); chain.pan.value = sp.pan; chain.connect(this._in()); this._dest = chain;
    }
    this._end = 0; this._nodes = take.nodes; this._delay = m.yield ? 0.02 : 0;
    // (ACTION-SOUND-2: round-robin: a sound with rr takes its next colour, never the same twice running)
    if (m.rr) { const R = (this._rrN ??= new Map()), k = ((R.get(name) ?? -1) + 1) % m.rr; R.set(name, k); this._rrF = RR_F[k]; }
    this._opt = opt;
    // (a sound that fails to build must never stop the game: it is skipped and named once)
    try { this._synth(name); } catch (e) { if (!this._synthErr) { this._synthErr = true; console.warn('sound', name, e.message); } } finally { this._pv = 1; this._gv = 1; this._dest = null; this._nodes = null; this._delay = 0; this._rrF = 1; this._opt = null; }
    this._live.push(tc + this._end + 0.03);
    if (hold) { hold.live = tc + this._end + 0.03; const h = hold; setTimeout(() => { if (!h.done) { h.done = true; this._helds.delete(h); } }, (this._end + 0.6) * 1000); }
    if (chain) setTimeout(() => chain.disconnect(), (this._end + 0.6) * 1000);
    S.played++;
    const R = (this.sfxRecent ??= []);
    R.push({ name, t: +now.toFixed(3), gain: +(sp ? sp.gain : 1).toFixed(2), pan: +(sp ? sp.pan : 0).toFixed(2) });
    if (R.length > 64) R.shift();
    return true;
  }

  _synth(name) {
    switch (name) {
      // story scenes (the opening): rope, lift, tap, small household sounds
      case 'ropeCreak': this._tone({ type: 'triangle', f0: 340, f1: 270, dur: 0.38, vol: 0.035 }); this._burst({ dur: 0.3, vol: 0.05, f: 900, f1: 700, type: 'bandpass', q: 7 }); break;
      case 'bark': [0, 0.17].forEach((at) => { this._tone({ type: 'sawtooth', f0: 430, f1: 230, dur: 0.1, vol: 0.06, at }); this._burst({ dur: 0.08, vol: 0.1, f: 1100, f1: 450, type: 'bandpass', q: 2.5, at }); }); break;
      case 'yap': [0, 0.12, 0.24].forEach((at) => { this._tone({ type: 'triangle', f0: 980, f1: 640, dur: 0.06, vol: 0.035, at }); this._burst({ dur: 0.05, vol: 0.06, f: 2200, f1: 1200, type: 'bandpass', q: 3, at }); }); break;
      case 'yelp': this._tone({ type: 'triangle', f0: 1300, f1: 700, dur: 0.16, vol: 0.06 }); this._burst({ dur: 0.1, vol: 0.06, f: 2400, f1: 1200, type: 'bandpass', q: 3 }); break;
      case 'growl': this._tone({ type: 'sawtooth', f0: 95, f1: 110, dur: 0.5, vol: 0.07 }); this._burst({ dur: 0.5, vol: 0.06, f: 420, f1: 300, type: 'bandpass', q: 4 }); break;
      // OREN-GUARDIAN: Oren's tone, a low struck bowl (two partials and a faint octave, a long fall)
      case 'orenTone': this._tone({ f0: 98, dur: 2.8, vol: 0.12 }); this._tone({ f0: 147, dur: 2.2, vol: 0.07, at: 0.05 }); this._tone({ f0: 294, dur: 1.2, vol: 0.025, at: 0.05 }); break;
      case 'clunk': this._tone({ f0: 150, f1: 90, dur: 0.12, vol: 0.12 }); this._burst({ dur: 0.08, vol: 0.12, f: 1800, f1: 400 }); break;
      // SEWER-LIFT: the old lift's winch, ~1.6 s: the brake let go (a clunk), the chain clanking link by link over
      // the pulleys, a low grinding drum under it, a heavier clunk as it stops
      case 'liftWinch': {
        this._tone({ f0: 140, f1: 80, dur: 0.14, vol: 0.12 }); this._burst({ dur: 0.1, vol: 0.12, f: 1600, f1: 400 });
        for (let i = 0; i < 12; i++) {
          const at = 0.16 + i * 0.12 + (i % 2) * 0.015;
          this._tone({ type: 'triangle', f0: 720 - (i % 3) * 70, f1: 480, dur: 0.05, vol: 0.045, at });
          this._burst({ dur: 0.045, vol: 0.07, f: 3200, f1: 1700, type: 'bandpass', q: 5, at });
        }
        for (let i = 0; i < 5; i++) { this._tone({ type: 'sawtooth', f0: 60, f1: 54, dur: 0.34, vol: 0.04, at: 0.12 + i * 0.29 }); this._burst({ dur: 0.3, vol: 0.05, f: 650, f1: 520, type: 'bandpass', q: 2.5, at: 0.12 + i * 0.29 }); }
        this._tone({ f0: 110, f1: 65, dur: 0.2, vol: 0.12, at: 1.6 }); this._burst({ dur: 0.12, vol: 0.1, f: 1200, f1: 300, at: 1.6 });
        break;
      }
      // the wind-pump at a gust (chapter 4): two sound gears clack, then the jammed one grinds against its sand
      case 'gearClack': [0, 0.16].forEach((at) => { this._tone({ type: 'triangle', f0: 620, f1: 480, dur: 0.06, vol: 0.06, at }); this._burst({ dur: 0.05, vol: 0.1, f: 2600, f1: 1400, type: 'bandpass', q: 3, at }); }); break;
      case 'grind': this._burst({ dur: 0.55, vol: 0.16, f: 1500, f1: 700, type: 'bandpass', q: 1.6, at: 0.3 }); this._tone({ type: 'sawtooth', f0: 72, f1: 64, dur: 0.5, vol: 0.05, at: 0.3 }); break;
      case 'thump': this._burst({ dur: 0.25, vol: 0.3, f: 320, f1: 60 }); this._tone({ f0: 85, f1: 45, dur: 0.22, vol: 0.14 }); break;
      case 'hum': {
        const ctx = this.ctx, t = ctx.currentTime, o = ctx.createOscillator(), gg = ctx.createGain();
        o.frequency.setValueAtTime(44, t); o.frequency.linearRampToValueAtTime(41, t + 2.2);
        gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(0.09 * (this._gv ?? 1), t + 0.7); gg.gain.linearRampToValueAtTime(0, t + 2.4);
        o.connect(gg).connect(this._dest || this._in()); o.start(t); o.stop(t + 2.5); this._end = 2.4;
        break;
      }
      case 'buzz': for (let i = 0; i < 9; i++) this._tone({ type: 'sawtooth', f0: 165 + i * 4, f1: 190 + i * 3, dur: 0.07, vol: 0.016, at: i * 0.075, atk: 0.01 }); break;   // (POPULATION: a Mosquibee's wings: a short reedy buzz, pulsed)
      case 'rattle': for (let i = 0; i < 8; i++) this._tone({ type: 'triangle', f0: 2200 + Math.random() * 600, dur: 0.02, vol: 0.012, at: i * 0.07 + Math.random() * 0.02 }); break;
      case 'tapSqueak': this._tone({ type: 'triangle', f0: 880, f1: 1240, dur: 0.22, vol: 0.035 }); this._tone({ type: 'triangle', f0: 1180, f1: 820, dur: 0.18, vol: 0.03, at: 0.12 }); break;
      case 'pipeKnock': this._tone({ f0: 115, f1: 70, dur: 0.14, vol: 0.18 }); this._burst({ dur: 0.1, vol: 0.14, f: 650, f1: 160 }); break;
      // THE SECOND SHIFT: a loaded wheel rolls over the steel joint between the lift's deck and the landing, level: a short
      // rumble of the rolling, then a crisp, bright "ta-tick" (the tyre over the joint's two edges) with a little ring of the
      // plate; unlike the knocks (dull, low, single) and the clunk (one hit)
      case 'wheelJoint':
        this._burst({ dur: 0.34, vol: 0.07, f: 420, f1: 300, type: 'bandpass', q: 1.8 });
        this._knock({ f: 300, drop: 0.75, dur: 0.05, vol: 0.06, click: 2600, cv: 0.7, at: 0.3 });
        this._knock({ f: 340, drop: 0.75, dur: 0.05, vol: 0.07, click: 3000, cv: 0.8, at: 0.39 });
        this._tone({ type: 'triangle', f0: 1480, f1: 1440, dur: 0.3, vol: 0.012, at: 0.39 });
        this._burst({ dur: 0.22, vol: 0.05, f: 380, f1: 260, type: 'bandpass', q: 1.8, at: 0.42 });
        break;
      case 'waterRun': this._burst({ dur: 0.7, vol: 0.16, f: 2300, f1: 1700, type: 'bandpass', q: 1.2 }); break;
      case 'gurgle': [320, 410, 360, 520, 450].forEach((f, i) => this._tone({ f0: f, f1: f * 1.3, dur: 0.05, vol: 0.04, at: i * 0.06 })); this._burst({ dur: 0.3, vol: 0.06, f: 500, f1: 200 }); break;
      case 'tick': this._tone({ type: 'triangle', f0: 1600, dur: 0.03, vol: 0.04 }); break;
      case 'put': this._tone({ type: 'triangle', f0: 300, f1: 200, dur: 0.06, vol: 0.09 }); this._burst({ dur: 0.05, vol: 0.07, f: 1500, f1: 500 }); break;
      // ---- the hero's feet: a soft heel and the surface's own grain, well under a voice (they never lead the mix)
      case 'step': this._burst({ dur: 0.05, vol: 0.18, f: 650, f1: 220 }); break;
      case 'step-stone': this._burst({ dur: 0.04, vol: 0.17, f: 520, f1: 180 }); this._burst({ dur: 0.035, vol: 0.09, f: 2000, f1: 900, type: 'bandpass', q: 1.4 }); break;
      case 'step-grass': this._burst({ dur: 0.05, vol: 0.09, f: 420, f1: 160 }); this._burst({ dur: 0.08, vol: 0.055, f: 2600, f1: 1500, type: 'bandpass', q: 0.9 }); break;
      case 'step-dirt': this._burst({ dur: 0.06, vol: 0.17, f: 600, f1: 220 }); this._burst({ dur: 0.05, vol: 0.06, f: 1500, f1: 800, type: 'bandpass', q: 1.2 }); break;
      case 'step-wood': this._knock({ f: 170, drop: 0.7, dur: 0.06, vol: 0.03, click: 1000, cv: 0.6 }); break;
      case 'step-metal': this._knock({ f: 230, drop: 0.8, dur: 0.05, vol: 0.024, click: 1600, cv: 0.5 }); this._tone({ type: 'triangle', f0: 880, f1: 860, dur: 0.12, vol: 0.006 }); break;
      case 'jump': this._tone({ type: 'triangle', f0: 240, f1: 430, dur: 0.12, vol: 0.05 }); this._burst({ dur: 0.08, vol: 0.03, f: 700, f1: 1400, type: 'bandpass', q: 1.2 }); break;
      case 'land': this._burst({ dur: 0.11, vol: 0.15, f: 520, f1: 110 }); this._tone({ f0: 110, f1: 60, dur: 0.1, vol: 0.06 }); break;
      case 'dodge': this._burst({ dur: 0.18, vol: 0.16, f: 420, f1: 1400, type: 'bandpass', q: 1.2 }); this._burst({ dur: 0.07, vol: 0.09, f: 500, f1: 160, at: 0.12 }); break;
      // ---- fists and the sword: the air, then what was struck (impact by material)
      case 'punch': this._burst({ dur: 0.08, vol: 0.14, f: 1500, f1: 350, type: 'bandpass', q: 1.6 }); this._tone({ f0: 150, f1: 90, dur: 0.06, vol: 0.05 }); break;
      case 'swing': this._burst({ dur: 0.14, vol: 0.26, f: 700, f1: 2300, type: 'bandpass', q: 2.2 }); break;
      case 'swingHeavy': this._burst({ dur: 0.22, vol: 0.17, f: 420, f1: 1800, type: 'bandpass', q: 1.8 }); this._tone({ f0: 130, f1: 85, dur: 0.18, vol: 0.06 }); break;
      case 'hit': this._knock({ f: 210, drop: 0.45, dur: 0.11, vol: 0.13, click: 1300, cv: 1.3 }); break;
      case 'hitFlesh': this._burst({ dur: 0.1, vol: 0.27, f: 800, f1: 170 }); this._tone({ f0: 150, f1: 70, dur: 0.1, vol: 0.14 }); break;
      case 'hitCrystal': this._bell(1568, 0, 0.22, 0.05); this._tone({ type: 'triangle', f0: 2350, f1: 2200, dur: 0.12, vol: 0.025 }); this._burst({ dur: 0.06, vol: 0.12, f: 3200, f1: 1400, type: 'bandpass', q: 1.5 }); break;
      case 'hitMachine': this._tone({ type: 'triangle', f0: 440, f1: 300, dur: 0.1, vol: 0.06 }); this._burst({ dur: 0.11, vol: 0.16, f: 2200, f1: 600, type: 'bandpass', q: 2.5 }); this._knock({ f: 160, drop: 0.6, dur: 0.08, vol: 0.07 }); break;
      // a blocked blow: a rounded metal ring (partials 1 : 1.5 : 2.7, lower than a bell) over a short bright scrape
      case 'clang': this._tone({ type: 'triangle', f0: 990, f1: 960, dur: 0.32, vol: 0.075 }); this._tone({ type: 'triangle', f0: 1485, f1: 1450, dur: 0.22, vol: 0.04 }); this._tone({ f0: 2670, dur: 0.12, vol: 0.015 }); this._burst({ dur: 0.05, vol: 0.14, f: 3000, f1: 1600, type: 'bandpass', q: 1.4 }); break;
      case 'hitStone': this._burst({ dur: 0.13, vol: 0.24, f: 560, f1: 120 }); this._knock({ f: 120, drop: 0.6, dur: 0.08, vol: 0.06, cv: 0 }); break;
      case 'hitWood': this._knock({ f: 250, drop: 0.62, dur: 0.09, vol: 0.12, click: 1300, cv: 1.2 }); break;
      case 'whoosh': this._burst({ dur: 0.2, vol: 0.12, f: 380, f1: 1500, type: 'bandpass', q: 1.5 }); break;
      // (PUZZLES-206: a gust whistling through the Whispering Cliffs' rock: overlapping soft rushes (the noise buffer is 2 s, so
      //  each under 0.5 s) and a faint whistle rising and falling)
      case 'gust': for (let i = 0; i < 4; i++) this._burst({ dur: 0.48, vol: 0.06 - i * 0.008, f: 520 + i * 160, f1: 900 + i * 120, type: 'bandpass', q: 1.2, at: i * 0.26, atk: 0.2 }); this._tone({ type: 'triangle', f0: 880, f1: 1260, dur: 0.6, vol: 0.012, atk: 0.25 }); this._tone({ type: 'triangle', f0: 1260, f1: 940, dur: 0.5, vol: 0.01, at: 0.55, atk: 0.1 }); break;
      case 'dodged': this._tone({ f0: 1100, f1: 1500, dur: 0.12, vol: 0.05 }); break;
      case 'lockOn': this._tone({ type: 'triangle', f0: 880, f1: 1320, dur: 0.07, vol: 0.05 }); break;
      case 'equip': this._knock({ f: 420, drop: 0.85, dur: 0.04, vol: 0.05, click: 2600, cv: 1.2 }); this._knock({ f: 620, drop: 0.85, dur: 0.05, vol: 0.05, click: 2400, cv: 0.9, at: 0.07 }); break;
      case 'notReady': this._tone({ type: 'triangle', f0: 247, dur: 0.05, vol: 0.06 }); this._tone({ type: 'triangle', f0: 208, dur: 0.07, vol: 0.06, at: 0.07 }); break;
      // ---- the magic ball: the release, its bounces (a rubbery knock and its rising chirp, the ball's signature; the
      // wall firmer than the ground), striking an enemy or a switch (its own bright 'pling' over the material), going on
      // to the next enemy, a bonus caught on the way, back in the hand
      case 'charge': this._tone({ f0: 300, f1: 760, dur: 0.75, vol: 0.05, atk: 0.08 }); this._tone({ type: 'triangle', f0: 600, f1: 1520, dur: 0.75, vol: 0.012, atk: 0.1 }); break;
      case 'chargeFull': this._bell(1568, 0, 0.14, 0.06); this._bell(2093, 0.06, 0.2, 0.045); break;
      case 'throw': this._burst({ dur: 0.22, vol: 0.12, f: 520, f1: 1900, type: 'bandpass', q: 2.4 }); this._tone({ f0: 520, f1: 780, dur: 0.06, vol: 0.04 }); break;
      case 'throwHeavy': this._burst({ dur: 0.3, vol: 0.16, f: 450, f1: 2300, type: 'bandpass', q: 2.4 }); this._tone({ f0: 600, f1: 1300, dur: 0.2, vol: 0.05 }); this._tone({ f0: 300, f1: 420, dur: 0.12, vol: 0.04 }); break;
      case 'bounce': // (the old name: a wall)
      case 'bounceWall': this._knock({ f: 300, drop: 0.62, dur: 0.08, vol: 0.1, click: 1700, cv: 0.7 }); this._tone({ f0: 780, f1: 1200, dur: 0.07, vol: 0.07, at: 0.01 }); break;
      case 'bounceGround': this._knock({ f: 220, drop: 0.65, dur: 0.07, vol: 0.075, click: 1000, cv: 0.5 }); this._tone({ f0: 650, f1: 980, dur: 0.06, vol: 0.045, at: 0.01 }); break;
      case 'ballHit': this._bell(1319, 0, 0.18, 0.062); this._tone({ type: 'triangle', f0: 1760, f1: 1175, dur: 0.12, vol: 0.037 }); break;
      case 'ballChain': this._tone({ f0: 900, f1: 1700, dur: 0.1, vol: 0.06 }); this._tone({ type: 'triangle', f0: 1350, f1: 2400, dur: 0.08, vol: 0.02, at: 0.03 }); break;
      case 'ballGrab': this._tone({ type: 'triangle', f0: 990, f1: 1180, dur: 0.07, vol: 0.05 }); break;
      case 'recall': this._tone({ f0: 1400, f1: 700, dur: 0.18, vol: 0.06 }); break;
      case 'catch': this._burst({ dur: 0.035, vol: 0.09, f: 900, f1: 300 }); this._tone({ f0: 880, f1: 1320, dur: 0.09, vol: 0.07, at: 0.005 }); break;
      // ACTION-SOUND-2: the bounce by surface. Every one keeps the ball's rising chirp (its signature); the knock under it
      // is the surface's: stone hard and short, wood hollow, metal with a small ring, soft ground (bounceGround) dull
      case 'bounceStone': this._knock({ f: 340, drop: 0.6, dur: 0.06, vol: 0.09, click: 2000, cv: 0.8 }); this._tone({ f0: 820, f1: 1260, dur: 0.065, vol: 0.065, at: 0.01 }); break;
      case 'bounceWood': this._knock({ f: 235, drop: 0.7, dur: 0.11, vol: 0.11, click: 1100, cv: 0.6 }); this._tone({ type: 'triangle', f0: 470, f1: 430, dur: 0.07, vol: 0.025 }); this._tone({ f0: 760, f1: 1150, dur: 0.065, vol: 0.06, at: 0.012 }); break;
      case 'bounceMetal': this._knock({ f: 300, drop: 0.75, dur: 0.07, vol: 0.08, click: 1800, cv: 0.6 }); this._tone({ type: 'triangle', f0: 1180, f1: 1165, dur: 0.24, vol: 0.022 }); this._tone({ type: 'triangle', f0: 1770, f1: 1750, dur: 0.15, vol: 0.01 }); this._tone({ f0: 800, f1: 1220, dur: 0.065, vol: 0.06, at: 0.01 }); break;
      // into the sea: a plop and a bubble that rises (it comes home with no bounce)
      case 'ballSplash': this._burst({ dur: 0.22, vol: 0.13, f: 1300, f1: 350 }); this._tone({ f0: 320, f1: 950, dur: 0.09, vol: 0.05, at: 0.02 }); this._tone({ f0: 520, f1: 1300, dur: 0.06, vol: 0.025, at: 0.13 }); break;
      // without magic: the contact is a dull knock with no chirp, a little sag after it (it turns for home at once)
      case 'ballDud': this._knock({ f: 180, drop: 0.55, dur: 0.07, vol: 0.085, click: 750, cv: 0.4 }); this._tone({ type: 'triangle', f0: 520, f1: 380, dur: 0.06, vol: 0.018, at: 0.03 }); break;
      // a throw without magic: the air only, softer, and a short falling note instead of the bright pop
      case 'throwDud': this._burst({ dur: 0.18, vol: 0.085, f: 480, f1: 1300, type: 'bandpass', q: 2.2 }); this._tone({ type: 'triangle', f0: 440, f1: 330, dur: 0.09, vol: 0.022, at: 0.02 }); break;
      // on its way home by itself (the last bounce spent, a hit, out of range): a soft drawn-in breath, quiet (pri 1)
      case 'ballReturn': this._burst({ dur: 0.2, vol: 0.045, f: 600, f1: 1500, type: 'bandpass', q: 2, atk: 0.09 }); this._tone({ f0: 990, f1: 1180, dur: 0.12, vol: 0.012, at: 0.06, atk: 0.05 }); break;
      // ---- the sword taken out and put away: a blade sliding on its scabbard's mouth, a small ring / a clack at the end
      case 'swordDraw': this._burst({ dur: 0.26, vol: 0.08, f: 1500, f1: 2600, type: 'bandpass', q: 5, atk: 0.03 }); this._tone({ type: 'triangle', f0: 1320, f1: 1310, dur: 0.28, vol: 0.035, at: 0.22 }); this._tone({ type: 'triangle', f0: 1980, f1: 1970, dur: 0.16, vol: 0.012, at: 0.22 }); break;
      case 'swordSheathe': this._burst({ dur: 0.2, vol: 0.045, f: 2300, f1: 1300, type: 'bandpass', q: 5, atk: 0.02 }); this._knock({ f: 260, drop: 0.7, dur: 0.06, vol: 0.06, click: 1500, cv: 0.9, at: 0.19 }); break;
      // a blade through flesh: the body's thud and a short dry 'shk' over it (a fist's blow is the thud alone)
      case 'slashFlesh': this._synth('hitFlesh'); this._burst({ dur: 0.06, vol: 0.07, f: 2300, f1: 1300, type: 'bandpass', q: 2.5 }); break;
      // ---- a kick (bigger and lower than a jab), the Wannie glove: leather and weight
      case 'kick': this._burst({ dur: 0.13, vol: 0.15, f: 950, f1: 260, type: 'bandpass', q: 1.2 }); this._tone({ f0: 115, f1: 65, dur: 0.09, vol: 0.065 }); break;
      case 'gloveJab': this._burst({ dur: 0.1, vol: 0.16, f: 900, f1: 240 }); this._tone({ f0: 125, f1: 70, dur: 0.08, vol: 0.07 }); this._burst({ dur: 0.05, vol: 0.03, f: 1400, f1: 900, type: 'bandpass', q: 3, at: 0.01 }); break;
      case 'gloveHeavy': this._burst({ dur: 0.21, vol: 0.12, f: 480, f1: 1250, type: 'bandpass', q: 1.4 }); this._tone({ f0: 95, f1: 55, dur: 0.16, vol: 0.08, at: 0.06 }); break;
      // ---- taken in hand: the ball (a glint), the fists (two knuckle taps), the glove (leather pulled on, a strap)
      case 'equipBall': this._bell(1175, 0, 0.12, 0.03); this._bell(1568, 0.06, 0.16, 0.025); break;
      case 'equipFists': this._knock({ f: 300, drop: 0.8, dur: 0.035, vol: 0.035, click: 1500, cv: 1 }); this._knock({ f: 280, drop: 0.8, dur: 0.04, vol: 0.04, click: 1300, cv: 1, at: 0.07 }); break;
      case 'equipGlove': this._burst({ dur: 0.15, vol: 0.05, f: 950, f1: 600, type: 'bandpass', q: 1.5, atk: 0.02 }); this._knock({ f: 200, drop: 0.7, dur: 0.06, vol: 0.055, click: 1200, cv: 0.9, at: 0.14 }); break;
      // ---- moves: a tiptoe (Discreet, far under a step), hiding (cloth drawn in), a light landing (a short jump)
      case 'step-sneak': this._burst({ dur: 0.04, vol: 0.11, f: 420, f1: 160 }); break;
      case 'hide': this._burst({ dur: 0.26, vol: 0.04, f: 1100, f1: 650, type: 'bandpass', q: 0.9, atk: 0.06 }); this._burst({ dur: 0.08, vol: 0.05, f: 300, f1: 140, at: 0.16 }); break;
      case 'landSoft': this._burst({ dur: 0.06, vol: 0.19, f: 480, f1: 160 }); this._burst({ dur: 0.05, vol: 0.13, f: 420, f1: 150, at: 0.05 }); break;
      // ---- low life: two soft low heartbeats and a low note under them, once as his life falls under a third
      case 'lowLife': [0, 0.24].forEach((at, i) => this._knock({ f: 72 - i * 6, drop: 0.7, dur: 0.12, vol: 0.095 - i * 0.02, click: 300, cv: 0.2, at })); this._tone({ type: 'triangle', f0: 196, f1: 185, dur: 0.45, vol: 0.018, at: 0.02, atk: 0.06 }); break;
      // ---- hurt and death
      case 'hurt': this._burst({ dur: 0.1, vol: 0.18, f: 700, f1: 150 }); this._tone({ type: 'triangle', f0: 420, f1: 170, dur: 0.22, vol: 0.09 }); this._tone({ f0: 240, f1: 150, dur: 0.16, vol: 0.06 }); break;
      case 'die': this._tone({ type: 'triangle', f0: 300, f1: 45, dur: 0.7, vol: 0.11 }); this._burst({ dur: 0.5, vol: 0.18, f: 700, f1: 60 }); break;
      // ---- pickups, each its own: a kash a two-note ring (a run of them climbs), life a warm rise, magic a sparkle up,
      // a clover a little leaf of four; a bonus popping out a 'boing'; a refill by someone (heal) the old triad
      case 'coin': this._bell(988, 0, 0.09, 0.045); this._bell(1319, 0.065, 0.2, 0.05); break;
      case 'pickLife': this._bell(659, 0, 0.16, 0.07); this._bell(880, 0.08, 0.3, 0.07); this._tone({ f0: 330, dur: 0.3, vol: 0.03, at: 0.08, atk: 0.04 }); break;
      case 'pickMagic': [784, 988, 1175, 1568].forEach((f, i) => this._bell(f, i * 0.045, 0.22 - i * 0.02, 0.045)); this._burst({ dur: 0.25, vol: 0.025, f: 3000, f1: 5000, type: 'bandpass', q: 3, at: 0.05 }); break;
      case 'pickClover': [784, 988, 1175, 1568].forEach((f, i) => this._bell(f, i * 0.075, i === 3 ? 0.4 : 0.16, 0.06)); break;
      case 'revive': [392, 494, 587, 784].forEach((f, i) => this._bell(f, i * 0.11, i === 3 ? 0.7 : 0.22, 0.07)); this._tone({ f0: 196, f1: 392, dur: 0.5, vol: 0.04, atk: 0.2 }); break;
      case 'bonus': this._tone({ type: 'triangle', f0: 420, f1: 880, dur: 0.16, vol: 0.06 }); this._tone({ f0: 1180, f1: 1240, dur: 0.12, vol: 0.035, at: 0.1 }); break;
      case 'heal': [523, 659, 784].forEach((f, i) => this._bell(f, i * 0.07, 0.22, 0.075)); break;
      // ---- something gained: a done task or a small treasure (chest, the old four notes), a story's power (shard), and
      // a real object received (found, I-24's box): a short rising gesture onto a held chord, ~1.2 s, never a fanfare
      case 'chest': [392, 494, 587, 784].forEach((f, i) => this._bell(f, i * 0.09, 0.32, 0.075)); break;
      case 'shard': [523, 659, 784, 1047, 1319].forEach((f, i) => this._bell(f, i * 0.1, 0.6, 0.065)); break;
      case 'found': {
        [523, 659, 784].forEach((f, i) => this._bell(f, i * 0.07, 0.22, 0.07));
        [1047, 1319, 1568].forEach((f) => this._bell(f, 0.22, 1.0, 0.04));
        this._tone({ f0: 262, dur: 1.0, vol: 0.05, at: 0.22, atk: 0.03 });
        this._burst({ dur: 0.6, vol: 0.018, f: 2500, f1: 4500, type: 'bandpass', q: 4, at: 0.24 });
        break;
      }
      // (H-15: the Francos' Great Waker, a tin alarm clock: its hammer between two small bells, quick, a second and a half)
      case 'alarmBell': for (let i = 0; i < 26; i++) this._bell(i % 2 ? 2093 : 1865, i * 0.055, 0.08, 0.045); break;
      case 'victory': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this._bell(f, i * 0.14, 0.5, 0.085)); break;
      // ---- searching: a rummage (cause), then the outcome: something there (a little 'pop'), or nothing (two soft
      // falling notes, a shrug); rummage alone: a hop into a bin or planter (its bonus pops out with 'bonus')
      case 'rummage': [0, 0.07, 0.15].forEach((at, i) => this._knock({ f: 190 + i * 30, drop: 0.7, dur: 0.06, vol: 0.05, click: 1100, cv: 1, at })); this._burst({ dur: 0.2, vol: 0.03, f: 1800, f1: 1200, type: 'bandpass', q: 1, at: 0.02 }); break;
      // ACTION-SOUND-2: the container's own: a litter bin's lid (a tin knock and a small ring), a barrel (hollow, low),
      // a crate or trunk (wood), a suitcase (two latches, cloth); one already searched: a lighter rummage and the shrug
      case 'rummageBin': [0, 0.09].forEach((at, i) => this._knock({ f: 360 - i * 30, drop: 0.8, dur: 0.05, vol: 0.05, click: 1600, cv: 1, at })); this._tone({ type: 'triangle', f0: 880, f1: 860, dur: 0.18, vol: 0.012, at: 0.01 }); this._burst({ dur: 0.18, vol: 0.03, f: 1700, f1: 1100, type: 'bandpass', q: 1, at: 0.12 }); break;
      case 'rummageBarrel': [0, 0.11].forEach((at, i) => this._knock({ f: 140 + i * 15, drop: 0.65, dur: 0.11, vol: 0.06, click: 700, cv: 0.6, at })); this._burst({ dur: 0.18, vol: 0.028, f: 1500, f1: 1000, type: 'bandpass', q: 1, at: 0.06 }); break;
      case 'rummageCrate': [0, 0.08, 0.15].forEach((at, i) => this._knock({ f: 230 + i * 20, drop: 0.7, dur: 0.07, vol: 0.055, click: 1100, cv: 0.9, at })); this._burst({ dur: 0.16, vol: 0.025, f: 1600, f1: 1000, type: 'bandpass', q: 1, at: 0.05 }); break;
      case 'rummageCase': [0, 0.06].forEach((at) => this._knock({ f: 700, drop: 0.85, dur: 0.02, vol: 0.05, click: 2200, cv: 1.1, at })); this._burst({ dur: 0.22, vol: 0.07, f: 1300, f1: 800, type: 'bandpass', q: 0.9, at: 0.1, atk: 0.03 }); break;
      case 'rummageEmpty': [0, 0.08].forEach((at, i) => this._knock({ f: 200 + i * 25, drop: 0.7, dur: 0.05, vol: 0.035, click: 1000, cv: 0.8, at })); this._tone({ f0: 392, dur: 0.1, vol: 0.022, at: 0.2, atk: 0.01 }); this._tone({ f0: 294, dur: 0.16, vol: 0.022, at: 0.31, atk: 0.01 }); break;
      case 'search': this._synth('rummage'); this._tone({ type: 'triangle', f0: 660, f1: 990, dur: 0.1, vol: 0.08, at: 0.26 }); this._bell(1319, 0.33, 0.25, 0.05); break;
      case 'searchEmpty': this._synth('rummage'); this._tone({ f0: 392, dur: 0.12, vol: 0.035, at: 0.27, atk: 0.01 }); this._tone({ f0: 294, dur: 0.2, vol: 0.035, at: 0.4, atk: 0.01 }); break;
      // ---- doors: walked through (a latch, the leaf on its hinges, the leaf shut behind), a heavy door or gate a
      // mechanism opens (door), and a door that will not open (the handle rattles against its lock)
      case 'doorIn': this._knock({ f: 520, drop: 0.8, dur: 0.03, vol: 0.05, click: 2200, cv: 1.2 }); this._tone({ type: 'triangle', f0: 240, f1: 300, dur: 0.24, vol: 0.02, at: 0.05, atk: 0.06 }); this._burst({ dur: 0.25, vol: 0.04, f: 500, f1: 300, type: 'bandpass', q: 3, at: 0.05 }); this._knock({ f: 120, drop: 0.6, dur: 0.12, vol: 0.09, click: 700, cv: 0.8, at: 0.42 }); break;
      case 'door': this._burst({ dur: 1.0, vol: 0.2, f: 280, f1: 80 }); this._tone({ f0: 70, f1: 50, dur: 1.0, vol: 0.07 }); this._knock({ f: 110, drop: 0.6, dur: 0.15, vol: 0.08, click: 600, at: 0.85 }); break;
      case 'doorLocked': [0, 0.09, 0.16].forEach((at, i) => this._knock({ f: 300 - i * 15, drop: 0.85, dur: 0.04, vol: 0.06, click: 1900, cv: 1.1, at })); this._knock({ f: 140, drop: 0.7, dur: 0.1, vol: 0.07, click: 800, at: 0.26 }); break;
      // ---- world machinery
      case 'lever': [0, 0.05, 0.1].forEach((at) => this._knock({ f: 600, drop: 0.85, dur: 0.025, vol: 0.03, click: 2400, cv: 1.3, at })); this._knock({ f: 140, drop: 0.6, dur: 0.12, vol: 0.085, click: 1000, cv: 1, at: 0.17 }); break;
      case 'valve': this._tone({ type: 'triangle', f0: 520, f1: 760, dur: 0.3, vol: 0.022, atk: 0.04 }); this._knock({ f: 180, drop: 0.7, dur: 0.08, vol: 0.07, at: 0.3 }); this._burst({ dur: 0.55, vol: 0.05, f: 2600, f1: 1800, type: 'bandpass', q: 0.9, at: 0.32, atk: 0.06 }); break;
      case 'valveShut': this._tone({ type: 'triangle', f0: 760, f1: 520, dur: 0.28, vol: 0.022, atk: 0.04 }); this._knock({ f: 150, drop: 0.65, dur: 0.1, vol: 0.08, at: 0.28 }); break;
      case 'paper': [0, 0.08].forEach((at) => this._burst({ dur: 0.07, vol: 0.07, f: 1700, f1: 1100, type: 'bandpass', q: 0.8, at })); this._knock({ f: 200, drop: 0.7, dur: 0.05, vol: 0.03, cv: 0, at: 0.02 }); break;
      case 'radio': this._knock({ f: 900, drop: 0.9, dur: 0.02, vol: 0.05, click: 2500, cv: 1 }); this._burst({ dur: 0.22, vol: 0.12, f: 1500, f1: 1300, type: 'bandpass', q: 2.5, at: 0.02 }); this._tone({ type: 'triangle', f0: 1046, dur: 0.07, vol: 0.05, at: 0.25 }); break;
      // ---- the guardian's dive (chapter 3): its own telegraph, unlike the hero's charge: a low engine climbing while
      // it rises (rise, 1 s), a low two-tone warning while the ring is set (lock, 0.9 s), a falling whistle (drop,
      // 0.2 s), the blow (a heavy thud and a ringing hull)
      case 'diveRise': this._tone({ type: 'sawtooth', f0: 70, f1: 140, dur: 1.0, vol: 0.05, atk: 0.2 }); this._burst({ dur: 1.0, vol: 0.06, f: 300, f1: 700, type: 'bandpass', q: 2, atk: 0.2 }); break;
      case 'diveLock': [0, 0.3, 0.6].forEach((at) => { this._tone({ type: 'triangle', f0: 392, dur: 0.13, vol: 0.1, at }); this._tone({ type: 'triangle', f0: 294, dur: 0.13, vol: 0.1, at: at + 0.14 }); }); break;
      case 'diveDrop': this._tone({ f0: 1100, f1: 320, dur: 0.22, vol: 0.05 }); this._burst({ dur: 0.22, vol: 0.1, f: 1500, f1: 400, type: 'bandpass', q: 1.5 }); break;
      case 'diveImpact': this._burst({ dur: 0.6, vol: 0.32, f: 280, f1: 45 }); this._tone({ f0: 85, f1: 38, dur: 0.45, vol: 0.18 }); this._tone({ type: 'triangle', f0: 620, f1: 600, dur: 0.4, vol: 0.03, at: 0.02 }); break;
      // ---- ACTION-SOUND-2: the weapons (weapons.js) and the tools (tools.js), played as every other effect (gaps, the
      // count of voices, distance); the blowgun's dart, the laser (a triangle sweep, no saw edge), the lightning spell
      // (its crack under 3 kHz, a triangle under it: no square)
      case 'wDart': this._burst({ dur: 0.08, vol: 0.11, f: 2200, f1: 800, type: 'bandpass', q: 2 }); this._tone({ type: 'triangle', f0: 700, f1: 420, dur: 0.05, vol: 0.03 }); break;
      case 'wLaser': this._tone({ type: 'triangle', f0: 1500, f1: 480, dur: 0.16, vol: 0.07 }); this._tone({ f0: 2100, f1: 1100, dur: 0.1, vol: 0.025 }); break;
      case 'wLightning': this._burst({ dur: 0.32, vol: 0.22, f: 2800, f1: 500, type: 'bandpass', q: 0.8, atk: 0.008 }); this._tone({ type: 'triangle', f0: 140, f1: 60, dur: 0.3, vol: 0.08 }); this._burst({ dur: 0.04, vol: 0.08, f: 3000, f1: 1500, type: 'bandpass', q: 1.5, at: 0.08 }); break;
      case 'tPip': { const k = Math.max(0, Math.min(1, this._opt?.k ?? 0)); this._tone({ f0: 820 + 900 * k, f1: 860 + 940 * k, dur: 0.07, vol: 0.018 + 0.03 * k }); break; }
      case 'tSqueal': this._tone({ type: 'triangle', f0: 1800, f1: 3200, dur: 0.45, vol: 0.05 }); this._tone({ type: 'triangle', f0: 2400, f1: 1900, dur: 0.5, vol: 0.025, at: 0.05 }); this._burst({ dur: 0.4, vol: 0.04, f: 3200, f1: 2200, type: 'bandpass', q: 6 }); break;
      case 'tJet': this._tone({ type: 'triangle', f0: 170, f1: 90, dur: 0.08, vol: 0.06 }); this._burst({ dur: 0.32, vol: 0.12, f: 2200, f1: 900, type: 'bandpass', q: 1.2, at: 0.03 }); break;
      case 'tDry': this._tone({ type: 'triangle', f0: 170, f1: 120, dur: 0.07, vol: 0.05 }); this._burst({ dur: 0.08, vol: 0.04, f: 700, type: 'bandpass', q: 3, at: 0.05 }); break;
      case 'tFill': for (let i = 0; i < 5; i++) this._tone({ f0: 210 + i * 30, f1: 320 + i * 35, dur: 0.09, vol: 0.05, at: i * 0.11 }); this._burst({ dur: 0.6, vol: 0.05, f: 900, f1: 500 }); break;
      case 'tSteam': case 'steam': this._burst({ dur: 0.7, vol: 0.08, f: 3600, f1: 2200, type: 'bandpass', q: 0.7, atk: 0.04 }); break;
      // (TEMPLE-163 phase 2: the end bells, three hand bells of their own notes, and their tune as the tour rang it)
      case 'tBell0': this._bell(1046.5, 0, 1.1, 0.06); break;
      case 'tBell1': this._bell(784, 0, 1.3, 0.065); break;
      case 'tBell2': this._bell(1318.5, 0, 0.9, 0.055); break;
      case 'tTune': this._bell(1318.5, 0, 0.9, 0.05); this._bell(1046.5, 0.45, 1.0, 0.05); this._bell(784, 0.9, 1.4, 0.055); break;
      case 'tRing': this._tone({ type: 'triangle', f0: 2600, f1: 2400, dur: 0.04, vol: 0.03 }); this._tone({ f0: 1318, f1: 1312, dur: 1.4, vol: 0.045, at: 0.01 }); this._tone({ f0: 1976, f1: 1970, dur: 0.9, vol: 0.02, at: 0.01 }); break;
      case 'tCast': this._burst({ dur: 0.18, vol: 0.07, f: 1800, f1: 600, type: 'bandpass', q: 2 }); this._tone({ type: 'triangle', f0: 320, f1: 180, dur: 0.07, vol: 0.04 }); break;
      case 'tReel': for (let i = 0; i < 6; i++) this._tone({ type: 'triangle', f0: 900, f1: 860, dur: 0.02, vol: 0.03, at: i * 0.05 }); break;
      case 'tTwang': this._tone({ type: 'triangle', f0: 150, f1: 110, dur: 0.3, vol: 0.05 }); this._tone({ f0: 300, f1: 220, dur: 0.25, vol: 0.02 }); break;
      case 'tSlack': this._burst({ dur: 0.15, vol: 0.03, f: 500, f1: 500 }); break;
      case 'tBlast': this._burst({ dur: 0.5, vol: 0.12, f: 900, f1: 200, q: 0.8 }); this._tone({ f0: 90, f1: 50, dur: 0.35, vol: 0.08 }); break;
      case 'tClick': this._tone({ type: 'triangle', f0: 1200, f1: 1100, dur: 0.03, vol: 0.03 }); this._burst({ dur: 0.05, vol: 0.02, f: 2000, type: 'bandpass', q: 3, at: 0.02 }); break;
      case 'tDraw': this._tone({ f0: 180, f1: 420, dur: 0.5, vol: 0.04 }); this._burst({ dur: 0.5, vol: 0.04, f: 1200, f1: 2400, type: 'bandpass', q: 1.5 }); break;
      case 'tFizz': this._burst({ dur: 0.6, vol: 0.03, f: 3200, f1: 1800, type: 'bandpass', q: 0.7, atk: 0.04 }); break;
      // story machinery that asked for these names (zeelift, netline, digtest, answer): nothing played before. Short
      // one-shots (the running loops stay story loops): an electric motor's whirr, a winch's ratchet, a thin stream
      case 'motor': this._tone({ type: 'sawtooth', f0: 55, f1: 68, dur: 1.1, vol: 0.035, atk: 0.15 }); this._burst({ dur: 1.1, vol: 0.04, f: 900, f1: 1300, type: 'bandpass', q: 4, atk: 0.15 }); break;
      case 'winch': for (let i = 0; i < 8; i++) this._knock({ f: 520 - (i % 2) * 40, drop: 0.85, dur: 0.03, vol: 0.035, click: 2000, cv: 1, at: i * 0.11 }); this._tone({ type: 'sawtooth', f0: 70, f1: 62, dur: 0.9, vol: 0.025, atk: 0.1 }); break;
      case 'trickle': for (let i = 0; i < 6; i++) this._tone({ f0: 900 + ((i * 397) % 500), f1: 1300 + ((i * 251) % 400), dur: 0.04, vol: 0.02, at: i * 0.09 }); this._burst({ dur: 0.7, vol: 0.05, f: 2200, f1: 1800, type: 'bandpass', q: 1.5, atk: 0.08 }); break;
      // ---- enemies and danger
      case 'alert': this._tone({ type: 'triangle', f0: 660, dur: 0.08, vol: 0.07 }); this._tone({ type: 'triangle', f0: 990, dur: 0.12, vol: 0.07, at: 0.09 }); break;
      // DRONE-CHARGE (#58): a drone charging its bolt, the tell's own sound (the shot keeps 'zap'). A buzzing hum that
      // climbs an octave and a fifth through the tell (opt.dur, s) while its flutter quickens (16 → 38 a second), a thin
      // whine a twelfth above it and a faint crackle in the prongs; it swells to the end of the tell and is gone as the
      // bolt leaves. Rising where the zap falls; buzzing where the hero's own charge is a smooth sine. opt.low: the
      // bore's guardian, a bigger body (a fourth lower)
      case 'droneCharge': {
        const ctx = this.ctx, dur = Math.max(0.15, this._opt?.dur ?? 0.75), pv = (this._pv || 1) * (this._opt?.low ? 0.75 : 1);
        const v = this._gv ?? 1, t = ctx.currentTime, end = t + dur, out = this._dest || this._in(), src = [];
        const osc = (type, f0, f1) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0 * pv, t); o.frequency.exponentialRampToValueAtTime(f1 * pv, end); src.push(o); return o; };
        const am = ctx.createGain(); am.gain.value = 0.62;   // (the flutter: 0.62 ± 0.38)
        const lfo = ctx.createOscillator(); lfo.frequency.setValueAtTime(16, t); lfo.frequency.exponentialRampToValueAtTime(38, end); src.push(lfo);
        const lg = ctx.createGain(); lg.gain.value = 0.38; lfo.connect(lg).connect(am.gain);
        const hum = osc('triangle', 170, 510), hg = ctx.createGain(); hg.gain.value = 0.06; hum.connect(hg).connect(am);
        const wh = osc('sine', 510, 1530), wg = ctx.createGain(); wg.gain.setValueAtTime(0.004, t); wg.gain.linearRampToValueAtTime(0.02, end); wh.connect(wg).connect(am);
        const n = ctx.createBufferSource(); n.buffer = this.noiseBuf; src.push(n);
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 6; bp.frequency.setValueAtTime(1500 * pv, t); bp.frequency.exponentialRampToValueAtTime(3200 * pv, end);
        const ng = ctx.createGain(); ng.gain.value = 0.05; n.connect(bp).connect(ng).connect(am);
        // the swell: in over 40 ms to a third, up to full at 85 % of the tell, out by its end (the zap lands on silence)
        const eg = ctx.createGain(), e = eg.gain, rel = Math.min(0.08, dur * 0.12);
        e.setValueAtTime(0, t); e.linearRampToValueAtTime(0.33 * v, t + 0.04); e.linearRampToValueAtTime(v, end - rel); e.linearRampToValueAtTime(0, end);
        am.connect(eg).connect(out);
        for (const s of src) { if (s === n) s.start(t, Math.random() * 1.5); else s.start(t); s.stop(end + 0.02); }
        this._nodes?.push(eg);
        this._end = Math.max(this._end || 0, dur);
        break;
      }
      // GUARD-CHARGE (the user's pick 26.11): a guard's stun rifle powering up through its aim (opt.dur, s: the tell), the
      // aim's own sound (the shot keeps 'zap'). A dry two-part click as the rifle is brought up (the catch, then the cell
      // seating), then a smooth, low rising tone: a sine with a soft sawtooth under a low-pass that opens as it climbs,
      // 90 → 270 Hz on a charging curve (fast at first, settling toward the top: a cell filling, where the drone's buzz
      // climbs evenly and flutters). No flutter, no crackle. It swells to the end of the aim and is gone as the bolt
      // leaves. opt.low: the heavier Grobo and FunFrock troopers, a tone lower
      case 'guardCharge': {
        const ctx = this.ctx, dur = Math.max(0.15, this._opt?.dur ?? 0.8), pv = (this._pv || 1) * (this._opt?.low ? 0.89 : 1);
        const v = this._gv ?? 1, t = ctx.currentTime, end = t + dur, out = this._dest || this._in(), src = [];
        // the click: a short bright tick, then a lower one 45 ms later (one-shots through the same held gain: cut with it)
        this._burst({ dur: 0.018, vol: 0.07, f: 3400, f1: 2200, type: 'bandpass', q: 5 }); this._tone({ type: 'triangle', f0: 2300, f1: 1500, dur: 0.016, vol: 0.018 });
        this._burst({ dur: 0.025, vol: 0.05, f: 1700, f1: 1100, type: 'bandpass', q: 4, at: 0.045 }); this._tone({ f0: 620, f1: 420, dur: 0.03, vol: 0.025, at: 0.045 });
        const glide = (p, f0, f1) => { p.setValueAtTime(f0 * pv, t + 0.03); p.setTargetAtTime(f1 * pv * 1.06, t + 0.03, dur / 2.6); };   // (≈ f1 at the end)
        const sine = ctx.createOscillator(); glide(sine.frequency, 90, 270); src.push(sine);
        const saw = ctx.createOscillator(); saw.type = 'sawtooth'; glide(saw.frequency, 90, 270); src.push(saw);
        const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3; glide(lp.frequency, 240, 1200);
        const sg = ctx.createGain(); sg.gain.value = 0.019; sine.connect(sg);
        const wg = ctx.createGain(); wg.gain.value = 0.0085; saw.connect(lp).connect(wg);
        const sub = ctx.createOscillator(); glide(sub.frequency, 45, 135); src.push(sub);   // (an octave under: the body)
        const ug = ctx.createGain(); ug.gain.value = 0.0075; sub.connect(ug);
        // the swell: from the click's end to 0.4, up to full at 90 % of the aim, out by its end (the zap lands on silence)
        const eg = ctx.createGain(), e = eg.gain, rel = Math.min(0.06, dur * 0.08);
        e.setValueAtTime(0, t); e.setValueAtTime(0, t + 0.03); e.linearRampToValueAtTime(0.4 * v, t + 0.09); e.linearRampToValueAtTime(v, end - rel); e.linearRampToValueAtTime(0, end);
        sg.connect(eg); wg.connect(eg); ug.connect(eg); eg.connect(out);
        for (const s of src) { s.start(t); s.stop(end + 0.02); }
        this._nodes?.push(eg);
        this._end = Math.max(this._end || 0, dur);
        break;
      }
      case 'zap': this._tone({ type: 'triangle', f0: 1100, f1: 260, dur: 0.18, vol: 0.06 }); this._burst({ dur: 0.14, vol: 0.05, f: 2000, f1: 700, type: 'bandpass', q: 3 }); break;
      case 'break': this._burst({ dur: 0.28, vol: 0.24, f: 2400, f1: 200 }); this._tone({ f0: 120, f1: 50, dur: 0.2, vol: 0.17 }); break;
      case 'pulse': this._tone({ type: 'sawtooth', f0: 90, f1: 60, dur: 0.35, vol: 0.08 }); this._tone({ f0: 1600, f1: 300, dur: 0.3, vol: 0.05 }); this._burst({ dur: 0.25, vol: 0.15, f: 2600, f1: 400, type: 'bandpass', q: 2 }); break;
      case 'slam': this._burst({ dur: 0.5, vol: 0.34, f: 300, f1: 50 }); this._tone({ f0: 90, f1: 40, dur: 0.4, vol: 0.18 }); break;
      case 'gStep': this._burst({ dur: 0.22, vol: 0.2, f: 240, f1: 55 }); this._tone({ f0: 70, f1: 36, dur: 0.16, vol: 0.1 }); this._burst({ dur: 0.05, vol: 0.05, f: 1500, f1: 700, type: 'bandpass', q: 1.2, at: 0.02 }); break;   // (GUARDIAN-2312: a stone foot)
      case 'rumble': this._burst({ dur: 1.5, vol: 0.28, f: 200, f1: 60 }); break;
      // (OPENING-188: a drop of water falling into a pool in a cave: a short rising plip and its ring)
      case 'drip': this._tone({ f0: 980, f1: 1900, dur: 0.05, vol: 0.05 }); this._tone({ f0: 1900, f1: 1750, dur: 0.35, vol: 0.012, at: 0.04 }); break;
      case 'thunder': this._burst({ dur: 2.8, vol: 0.45, f: 400, f1: 40 }); this._burst({ dur: 0.3, vol: 0.2, f: 2400, f1: 300 }); break;
      case 'horn': this._tone({ type: 'sawtooth', f0: 147, f1: 140, dur: 1.4, vol: 0.1, atk: 0.06 }); this._tone({ type: 'sawtooth', f0: 220, f1: 210, dur: 1.4, vol: 0.065, atk: 0.06 }); break;
      // ---- the interface (no place, no spread)
      case 'blip': this._tone({ type: 'triangle', f0: 520 + Math.random() * 80, dur: 0.03, vol: 0.03 }); break;
      case 'select': this._tone({ type: 'triangle', f0: 660, f1: 880, dur: 0.08, vol: 0.08 }); break;
      case 'mode': this._tone({ type: 'triangle', f0: 440, f1: 880, dur: 0.12, vol: 0.08 }); break;
      case 'deny': this._tone({ type: 'triangle', f0: 311, f1: 290, dur: 0.1, vol: 0.07 }); this._tone({ type: 'triangle', f0: 233, f1: 220, dur: 0.16, vol: 0.07, at: 0.09 }); break;
    }
  }
}
