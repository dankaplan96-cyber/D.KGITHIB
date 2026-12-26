// Gibberish voices (in the spirit of LBA2's babble): when a character takes a turn they "talk" in a voice of their
// own: original made-up words, performed offline (Piper, the LibriTTS-R voice model, CC BY 4.0) and played from phrase
// banks. No speech engine runs in the game.
//
// VOICE-PHRASE (the user, 3.11): the phrase is the unit of speech, not the typed letter. A line is planned whole when it
// starts (voiceplan.js: its clauses at the punctuation, each clause's intention and pause) and is played from the
// speaker's pre-rendered phrases, one clip per clause; the typing no longer drives the voice; skipping the text or
// closing the box releases it (a 25 ms fade).
//
// VOICE-2 (the user, 14.11): Settings → Sound → Voice Style, two ways to speak (setVoiceMode):
//   - 'expressive' (the default): the phrase banks of assets/voice2 (tools/voice-render/piper-expressive.py): natural
//     performances of a made-up language (open syllables, pure vowels, each people's consonants), each clip one
//     connected phrase performed for an intention (neutral, a clause that goes on, curious, uncertain, pleased,
//     concerned, urgent, annoyed), chosen from several renderings by its measured melody, its accent measured. Each
//     clause of a line gets its intention from the line's metadata (src/game/text/voicemeta.js, by the line's text) or
//     from its words and punctuation (voiceplan.js intentOf); the pauses between clauses as planned, never stretched;
//   - 'classic': the Piper banks of VOICES-PIPER (assets/voice), the speaker's own sounds.
//   A new line never starts over the fading tail of the last one (quietAt).
//
// P161 / P163 / P153 (the user, 27-28.11: "the same sentence must not sound different each time"; "there are still
// robotic voices: the guard, when you enter, complains in a robotic voice and then there is a normal voice"; "delete
// the robotic speech files"; docs/lba-maturity/VOICES-161.md):
//   - one line, one performance: a line's clips are a pure function of the speaker, the line's English text and the
//     time it must fit (lineClips); the clips used lately and who spoke last no longer change it;
//   - the clauses follow the line's punctuation, and among a clause's variants the clip whose syllables come nearest
//     to the clause's own English letters is taken (lettersOf);
//   - nothing is synthesised any more: the live formant synthesis (the old fallback when a bank was not decoded within
//     0.3 s, and the voice of the peoples without banks) and the Words engine (voicewords.js, voicesynth.js and its
//     worker) are gone. A line waits for its bank (BANK_WAIT), the banks are fetched ahead once the game is up
//     (prefetch), the peoples without banks speak from the nearest people's family, and a line that still has no
//     bank is silent with its text box.
//
// A voice = its race's colour (RACES) + the character's own values (VOICES): pitch f0 (Hz), which picks and moves a
// family speaker's bank, the race (its family), a fixed seed, the manner (hesitate, momentum, clipped, spacious,
// sharp: the timing between clauses) and for a resident who speaks from a family's phrases, optionally which of its
// speakers (spk). The rest of the values shape the plan's clause timing.
//
// Cost: nothing per frame (pump only checks a line waiting for its bank). A bank is fetched and decoded once, off the
// main thread; a line makes one buffer source per clause.
import { CONS, MOUTH_OPEN, MOUTH_ROUND, planLine, hashStr, setVoiceMode as setPlanMode, voiceMode } from './voiceplan.js';
import { metaFor } from '../game/text/voicemeta.js';
import { spoken } from '../game/i18n.js';   // (HE-TEXT: a Hebrew line on screen is voiced from its English source)
export { voiceMode };

// Race colours. Fields: k formant scale, vowel [F1, F2] multipliers (rounded / closed mouths), f3 third-formant
// weight, tilt (source roll-off exponent), breath, bright (lowpass Hz), nasal (0–1: hum + anti-formant), rate
// (syllables), legato (voiced share of a syllable), swing (long-short alternation), foot (stress every n),
// contour, range (semitones), jit (melodic randomness), quant (snap the melody to a scale), vib [Hz, cents],
// trem [Hz, depth], glide (portamento s), atk / rel (s), level, mouth (how wide the talking mouth opens, 0-1: FACES-HANDS).
// (VOICE-SOFT, the user 2.11: "too annoying, too robotic, a clipped voice": softer edges and smoother glides; every voice's
//  syllables join at least 60 % (Babble.syllable))
const BASE = { k: 1, vowel: [1, 1], f3: 1, tilt: 1.75, breath: 0.07, bright: 3800, nasal: 0.15, rate: 1, legato: 0.72, swing: 0.12, foot: 2,
  contour: 'arc', range: 4, jit: 0.45, quant: null, vib: [5.2, 12], trem: null, glide: 0.035, atk: 0.032, rel: 0.05, level: 1, mouth: 1 };
export const RACES = {
  // Quetch (Twinsen's people): the plain, warm speaking voice everyone else is heard against
  quetch: {},
  // Grobos: big heads and chests, low formants, slow and heavy, statements that fall
  grobo: { k: 0.8, tilt: 2.1, breath: 0.05, bright: 2500, nasal: 0.35, rate: 0.8, legato: 0.86, swing: 0.22, foot: 3, contour: 'fall', range: 3, jit: 0.35, vib: [4.2, 9], glide: 0.06, level: 1.1 },
  // Rabbibunnies: small and quick, bright, a little nasal and breathy, hopping up and down
  bunny: { k: 1.22, tilt: 1.55, breath: 0.12, bright: 5000, nasal: 0.3, rate: 1.18, legato: 0.5, swing: 0.28, contour: 'bounce', range: 5, jit: 0.4, vib: [6.2, 15], glide: 0.02, level: 1.15 },
  // Spheros: round "oo"/"oh" vowels, smooth, every syllable a little upward bounce
  sphero: { k: 1.08, vowel: [0.95, 0.72], tilt: 2.0, breath: 0.03, bright: 2000, nasal: 0.2, rate: 1.25, legato: 0.5, swing: 0.3, contour: 'boing', range: 10, jit: 0.3, vib: [5, 10], glide: 0.07, level: 0.9 },
  // Esmers: airy and chiming (a strong third formant), sung rather than spoken, on a five-note scale
  esmer: { k: 1.06, f3: 1.8, tilt: 1.5, breath: 0.17, bright: 5400, nasal: 0.05, rate: 0.88, legato: 1.05, swing: 0.06, foot: 3, contour: 'sing', range: 5, quant: 'penta', jit: 0.45, vib: [5.6, 22], glide: 0.05, level: 1 },
  // Mosquibees: high and fast with a soft wing flutter (tremolo), not a square-wave buzz
  bee: { k: 1.38, tilt: 1.5, breath: 0.09, bright: 5200, nasal: 0.1, rate: 1.4, legato: 0.62, swing: 0.15, contour: 'bounce', range: 4, jit: 0.5, vib: [7, 16], trem: [26, 0.35], glide: 0.015, level: 1.15 },
  // the moles: a closed-mouth, snuffly hum, dark, a sniff at the start of a phrase
  mole: { k: 0.95, vowel: [0.8, 0.78], tilt: 2.3, breath: 0.1, bright: 1700, nasal: 0.85, rate: 0.85, legato: 0.82, swing: 0.2, foot: 3, contour: 'fall', range: 3, jit: 0.4, vib: [4.5, 12], glide: 0.05, snuffle: true, level: 0.6, mouth: 0.4 },
  // elves and gnomes: small, quick, sharp up-and-down jumps
  elf: { k: 1.3, tilt: 1.6, breath: 0.08, bright: 4800, nasal: 0.25, rate: 1.25, legato: 0.55, swing: 0.2, contour: 'zigzag', range: 6, jit: 0.4, vib: [6, 14], glide: 0.02, level: 0.95 },
  // Zeelich's triangle-heads: clipped, even, stepping between whole tones
  tri: { k: 1.02, tilt: 1.8, breath: 0.05, bright: 3600, nasal: 0.1, rate: 1.1, legato: 0.45, swing: 0.05, foot: 3, contour: 'step', quant: 'whole', range: 4, jit: 0.5, vib: [5, 8], glide: 0.025, level: 1.4 },
  // Ballastra's arch dwellers (ORDER-121): calm and unhurried, low and even, statements that settle
  arch: { k: 0.92, tilt: 2.0, breath: 0.06, bright: 2800, nasal: 0.15, rate: 0.86, legato: 0.85, swing: 0.1, contour: 'fall', range: 3, jit: 0.35, vib: [4.8, 10], glide: 0.05, level: 1.0 },
  // Ballastra's reed people (ORDER-121): open and quick like the gardens' birds, bright, bobbing up and down
  reed: { k: 1.15, tilt: 1.6, breath: 0.1, bright: 4600, nasal: 0.2, rate: 1.15, legato: 0.55, swing: 0.25, contour: 'bounce', range: 6, jit: 0.4, vib: [6, 14], glide: 0.02, level: 1.05 },
  // machines: a pure, dark tone in exact steps, no vibrato
  robot: { k: 1, tilt: 2.6, breath: 0, bright: 3000, nasal: 0, rate: 1.3, legato: 0.45, swing: 0, foot: 4, contour: 'step', quant: 'whole', range: 5, jit: 0.6, vib: [0, 0], glide: 0.004, level: 0.8 },
  // Sendell: not quite of this world: slow, breathy, sung, long soft edges
  spirit: { mouth: 0.6, k: 1.3, tilt: 2.6, breath: 0.28, bright: 4200, nasal: 0, rate: 0.6, legato: 1.3, swing: 0, foot: 4, contour: 'sing', quant: 'penta', range: 7, jit: 0.3, vib: [4.5, 25], glide: 0.12, atk: 0.06, rel: 0.12, level: 0.5 },
  // a big, sleepy creature's rumble
  beast: { k: 0.7, tilt: 2.4, breath: 0.08, bright: 1300, nasal: 0.6, rate: 0.55, legato: 0.95, swing: 0.2, contour: 'fall', range: 4, jit: 0.3, vib: [3.5, 30], glide: 0.1, level: 1.2 },
};

// VOICE-STYLE (the user, 3.11: "the characters' voices are still not pleasant to the ear"): how every voice is rendered,
// on top of its own values. bw: formant bandwidth scale (wider = rounder, less whistly), cons: consonant noise (0 none),
// tilt: added source roll-off, bright: a ceiling on the lowpass (Hz), rate: syllable rate scale, legato: a floor,
// atk / rel: edge scale, vib: vibrato depth scale, range: melody range scale, breath: scale, level: scale, pres: the voice
// bus's presence lift in dB (audio.js). Of the three heard side by side the user found `soft` "the closest to the
// direction": it is the default, and the base the phrases (VOICE-PHRASE) are rendered on. (classic: the voice before.)
export const STYLES = {
  classic: { bw: 1, cons: 1, tilt: 0, bright: 99999, rate: 1, legato: 0, atk: 1, rel: 1, vib: 1, range: 1, breath: 1, level: 1, pres: 3 },
  soft: { bw: 2.2, cons: 0.35, tilt: 0.4, bright: 2600, brightK: 0.62, rate: 0.9, legato: 0.8, legAdd: 0.08, atk: 1.6, rel: 1.6, vib: 0.7, range: 1, breath: 0.6, level: 0.8, pres: 0 },
  hum: { bw: 3.2, cons: 0, tilt: 1.1, bright: 1500, rate: 0.68, legato: 0.92, atk: 2.2, rel: 2.2, vib: 0.55, range: 0.75, breath: 0.25, level: 0.28, pres: -2, hum: true },
};
let STYLE = STYLES.soft;   // (the user, 3.11, of A classic, B soft, C hum: "B is the closest to the direction")
export function setVoiceStyle(name) { STYLE = STYLES[name] || STYLES.soft; return STYLE; }
export function voiceStyle() { return STYLE; }
function styled(v) {
  const S = STYLE;
  v.consLvl = S.cons; v.bwScale = S.bw / 2.2;   // (the offline phrase synthesiser's consonant noise and formant widths)
  if (S === STYLES.classic) return v;
  // (soft keeps the voices apart: brightness and legato move by the same ratio or step for everyone, not to one ceiling or
  //  floor, so the voices test's distances between speakers survive; the hum flattens them on purpose)
  v.tilt += S.tilt; v.rate *= S.rate;
  if (S.brightK) v.bright = Math.min(v.bright * S.brightK, 3400); else v.bright = Math.min(v.bright, S.bright * Math.sqrt(v.k));
  v.legato = S.legAdd ? Math.min(1.3, v.legato + S.legAdd) : Math.max(v.legato, S.legato);
  v.atk *= S.atk; v.rel *= S.rel; v.vib = [v.vib[0], v.vib[1] * S.vib]; v.range *= S.range; v.breath *= S.breath; v.level *= S.level;
  if (S.hum) { v.vowel = [v.vowel[0] * 0.85, v.vowel[1] * 0.8]; v.f3 *= 0.4; v.jit *= 0.7; }
  return v;
}

// Every named speaker: race, a fixed seed and what sets them apart inside the race.
export const VOICES = {
  // --- the family and the friends who must be unmistakable
  // Twinsen and Zoé keep the original's median pitch (measured from the English voices: about 195 and 254 Hz)
  // (VOICE-PHRASE: cons / vow: their own sounds, most used first; manner; ask: how a question goes)
  hero: { race: 'quetch', seed: 101, f0: 195, cons: 'mnldbvt', vow: 'aeoi', manner: 'hesitate', ask: 'rise' },   // warm, direct, lightly curious; may hesitate before an answer
  zoe: { race: 'quetch', seed: 102, f0: 252, k: 1.14, contour: 'sing', range: 6, rate: 1.08, legato: 0.86, breath: 0.1, tilt: 1.55, bright: 4800, vib: [5.8, 14], swing: 0.08, level: 0.8,
    cons: 'lndmvs', vow: 'eaiy', manner: 'sharp', ask: 'mix' },                    // clear and assured, connected; concern sharpens her, never shrill
  arthur: { race: 'quetch', seed: 103, kid: true, f0: 335, k: 1.32, contour: 'bounce', range: 4, rate: 1.18, legato: 0.62, swing: 0.3, tilt: 1.6, bright: 6000, vib: [6.5, 12], level: 1.2,
    cons: 'pbtdkn', vow: 'aieo', ask: 'rise' },                                    // lively and quick, a comfortable pitch (no squeaks)
  baldino: { race: 'grobo', seed: 104, f0: 132, k: 0.9, nasal: 0.6, contour: 'zigzag', range: 6, rate: 1.3, legato: 0.3, swing: 0.08, foot: 2, tilt: 1.7, bright: 3200, vib: [6.2, 18], glide: 0.03, level: 0.85,
    cons: 'bdgmnrz', vow: 'oaei', manner: 'momentum', ask: 'rise' },               // gathers speed on an idea, stops short before the awkward part
  vesk: { race: 'quetch', seed: 105, f0: 98, k: 0.86, contour: 'flat', range: 3, rate: 0.7, legato: 0.95, swing: 0.02, foot: 4, tilt: 2.25, breath: 0.12, bright: 2100, nasal: 0.1, vib: [3.8, 5], glide: 0.09, jit: 0.2, level: 1.5,
    cons: 'vsnmrlt', vow: 'aeo', manner: 'clipped', ask: 'high' },                 // measured, persuasive; clipped and decisive when challenged
  // --- Quetch villagers
  gilbert: { race: 'quetch', seed: 106, f0: 132, k: 0.97, contour: 'fall', rate: 0.95 },
  tim: { race: 'quetch', seed: 107, kid: true, f0: 318, k: 1.27, rate: 1.15, contour: 'zigzag', range: 6, legato: 0.6 },
  lulu: { race: 'quetch', seed: 108, kid: true, f0: 305, k: 1.26, rate: 1.15, contour: 'sing', range: 7, breath: 0.12 },
  nilo: { race: 'quetch', seed: 109, kid: true, f0: 282, k: 1.2, rate: 1.1, contour: 'bounce' },
  dkid: { race: 'quetch', seed: 110, kid: true, f0: 335, k: 1.3, rate: 1.15, contour: 'bounce', range: 6 },          // Sani
  worker: { race: 'quetch', seed: 111, f0: 138, k: 0.98, rate: 1.05, legato: 0.6, contour: 'fall' },
  archivist: { race: 'quetch', seed: 112, f0: 150, rate: 0.82, legato: 0.85, contour: 'flat', range: 3, tilt: 1.9 },
  councilB: { race: 'quetch', seed: 113, f0: 205, k: 1.08, contour: 'arc', rate: 0.9 },                           // Councillor Sela
  farmer1: { race: 'quetch', seed: 114, f0: 128, k: 0.96, rate: 1.15, contour: 'fall', swing: 0.2, legato: 0.28},             // Farmer Harro
  lhar1: { race: 'quetch', seed: 115, f0: 152, k: 1.0, rate: 1.0, contour: 'sing', range: 4 },                    // Tashi
  lhar2: { race: 'quetch', seed: 116, f0: 215, k: 1.1, contour: 'sing', range: 5, breath: 0.1 },                  // Dawa
  tarra: { race: 'quetch', seed: 117, f0: 222, k: 1.12, rate: 0.95, contour: 'arc', range: 5 },
  dallan: { race: 'quetch', seed: 118, f0: 144, k: 1.0, rate: 1.05, contour: 'arc' },
  nell: { race: 'quetch', seed: 119, f0: 210, k: 1.1, rate: 1.1, legato: 0.6, contour: 'bounce', range: 5 },
  sage: { race: 'quetch', seed: 120, f0: 112, k: 0.95, rate: 0.75, vib: [5.5, 28], contour: 'fall', tilt: 2.0 },
  radio: { race: 'quetch', seed: 121, f0: 160 },
  resident: { race: 'quetch', seed: 122, f0: 172, k: 1.04, rate: 1.1, legato: 0.6, contour: 'bounce', range: 5, swing: 0.2 }, // the opening's harbour-row resident (OPEN-2)
  // --- Grobos
  doran: { race: 'grobo', seed: 201, f0: 92, k: 0.78, rate: 0.75, vib: [4.8, 26], legato: 0.7, range: 6 },                                 // old harbour master
  guard: { race: 'grobo', seed: 202, f0: 118, k: 0.78, rate: 0.95, legato: 0.55, contour: 'flat', range: 2, swing: 0.05, foot: 2 }, // clipped orders
  councilC: { race: 'grobo', seed: 203, f0: 122, k: 0.82, rate: 0.82 },                                             // Councillor Brum
  farmer3: { race: 'grobo', seed: 204, f0: 110, k: 0.8, vib: [4.6, 18] },                                            // Grull
  yorna: { race: 'grobo', seed: 205, f0: 190, k: 0.9, rate: 0.9, contour: 'arc', range: 4 },
  pim: { race: 'grobo', seed: 206, kid: true, f0: 285, k: 1.05, rate: 1.05, contour: 'bounce', range: 5 },
  hesk: { race: 'grobo', seed: 207, f0: 150, k: 0.86, rate: 0.95, legato: 0.75 },
  dtrader: { race: 'grobo', seed: 208, f0: 115, k: 0.8, rate: 1.0, contour: 'arc' },                                // Brosk
  bram: { race: 'grobo', seed: 209, f0: 104, k: 0.79, rate: 0.85 },
  // --- WORLD-LIFE: the people who walk round Citadel (src/game/walkrounds.js)
  oda: { race: 'quetch', seed: 131, f0: 218, k: 1.1, rate: 1.05, contour: 'arc', range: 5 },
  garrick: { race: 'quetch', seed: 132, f0: 124, k: 0.96, rate: 0.9, contour: 'fall' },
  pico: { race: 'quetch', seed: 133, kid: true, f0: 330, k: 1.3, rate: 1.2, contour: 'bounce', range: 7, legato: 0.55 },
  brix: { race: 'grobo', seed: 231, f0: 100, k: 0.8, rate: 0.7, vib: [4.8, 22], legato: 0.75 },
  dot: { race: 'grobo', seed: 232, kid: true, f0: 292, k: 1.05, rate: 1.1, contour: 'zigzag', range: 6 },
  marda: { race: 'grobo', seed: 233, f0: 184, k: 0.9, rate: 0.95, contour: 'arc', range: 4 },
  tobb: { race: 'grobo', seed: 234, f0: 108, k: 0.82, rate: 0.85, contour: 'fall', legato: 0.7 },
  maro: { race: 'bunny', seed: 331, f0: 212, k: 1.2, rate: 1.0, contour: 'bounce', legato: 0.55 },
  tilde: { race: 'bunny', seed: 332, f0: 188, k: 1.14, rate: 1.1, contour: 'zigzag', range: 4, legato: 0.5 },
  ilo: { race: 'esmer', seed: 531, f0: 252, k: 1.14, rate: 1.0, legato: 0.7 },
  aven: { race: 'esmer', seed: 532, f0: 148, k: 0.96, rate: 0.9, legato: 0.8, contour: 'flat' },
  kira: { race: 'quetch', seed: 134, f0: 198, k: 1.08, rate: 1.0, contour: 'arc', range: 5 },
  safi: { race: 'quetch', seed: 135, kid: true, f0: 300, k: 1.22, rate: 1.1, contour: 'sing', range: 6, breath: 0.1 },
  tamu: { race: 'quetch', seed: 136, kid: true, f0: 322, k: 1.28, rate: 1.2, contour: 'zigzag', range: 7, legato: 0.55 },
  bashir: { race: 'quetch', seed: 137, f0: 118, k: 0.94, rate: 0.78, contour: 'fall', vib: [5, 20], tilt: 2.0 },
  ume: { race: 'bunny', seed: 333, f0: 158, k: 1.06, rate: 0.75, vib: [5.2, 26], contour: 'fall', legato: 0.8 },
  // --- INTERIOR-LIFE's people and Sefa (VOICE-OWN: each named speaker its own voice and seed; the sex lists shape them)
  luc: { race: 'quetch', seed: 940, f0: 112, k: 0.94, rate: 0.8, contour: 'fall', legato: 0.45 },
  hobb: { race: 'grobo', seed: 941, f0: 123, k: 1.07, rate: 0.97, contour: 'sing', legato: 0.52 },
  sanna: { race: 'quetch', seed: 942, f0: 226, k: 1.2, rate: 1.14, contour: 'zigzag', legato: 0.59 },
  fenn: { race: 'bunny', seed: 943, f0: 145, k: 1.03, rate: 0.91, contour: 'bounce', legato: 0.66 },
  kip: { race: 'quetch', seed: 944, f0: 156, k: 1.16, rate: 1.08, contour: 'fall', legato: 0.73 },
  mrbazoo: { race: 'grobo', seed: 945, f0: 115, k: 0.99, rate: 0.85, contour: 'sing', legato: 0.8 },
  pell: { race: 'quetch', seed: 946, f0: 220, k: 1.12, rate: 1.02, contour: 'zigzag', legato: 0.47 },
  ines: { race: 'quetch', seed: 947, f0: 227, k: 0.95, rate: 1.19, contour: 'bounce', legato: 0.54 },
  rollo: { race: 'grobo', seed: 948, f0: 148, k: 1.08, rate: 0.96, contour: 'fall', legato: 0.61 },
  pharmacist: { race: 'bunny', seed: 949, f0: 241, k: 1.21, rate: 1.13, contour: 'sing', legato: 0.68 },
  hedda: { race: 'bunny', seed: 950, f0: 214, k: 1.04, rate: 0.9, contour: 'zigzag', legato: 0.75 },
  wim: { race: 'quetch', seed: 951, f0: 129, k: 1.17, rate: 1.07, contour: 'bounce', legato: 0.82 },
  osk: { race: 'quetch', seed: 952, f0: 140, k: 1.0, rate: 0.84, contour: 'fall', legato: 0.49 },
  ama: { race: 'quetch', seed: 953, f0: 235, k: 1.13, rate: 1.01, contour: 'sing', legato: 0.56 },
  gurt: { race: 'grobo', seed: 954, f0: 162, k: 0.96, rate: 1.18, contour: 'zigzag', legato: 0.63 },
  bern: { race: 'quetch', seed: 955, f0: 121, k: 1.09, rate: 0.95, contour: 'bounce', legato: 0.7 },
  lomba: { race: 'bunny', seed: 956, f0: 222, k: 1.22, rate: 1.12, contour: 'fall', legato: 0.77 },
  dov: { race: 'quetch', seed: 957, f0: 143, k: 1.05, rate: 0.89, contour: 'sing', legato: 0.84 },
  ressa: { race: 'quetch', seed: 958, f0: 236, k: 1.18, rate: 1.06, contour: 'zigzag', legato: 0.51 },
  ollo: { race: 'quetch', seed: 959, f0: 113, k: 1.01, rate: 0.83, contour: 'bounce', legato: 0.58 },
  esren: { race: 'esmer', seed: 960, f0: 124, k: 1.14, rate: 1.0, contour: 'fall', legato: 0.65 },
  gunda: { race: 'grobo', seed: 961, f0: 223, k: 0.97, rate: 1.17, contour: 'sing', legato: 0.72 },
  bibi: { race: 'grobo', seed: 962, kid: true, f0: 310, k: 1.1, rate: 0.94, contour: 'zigzag', legato: 0.79 },
  velo: { race: 'esmer', seed: 963, f0: 157, k: 1.23, rate: 1.11, contour: 'bounce', legato: 0.46 },
  ennu: { race: 'esmer', seed: 964, f0: 116, k: 1.06, rate: 0.88, contour: 'fall', legato: 0.53 },
  oshra: { race: 'esmer', seed: 965, f0: 217, k: 1.19, rate: 1.05, contour: 'sing', legato: 0.6 },
  sefa: { race: 'esmer', seed: 966, f0: 224, k: 1.02, rate: 0.82, contour: 'zigzag', legato: 0.67 },
  tavi: { race: 'quetch', seed: 968, f0: 226, k: 1.12, rate: 1.1, contour: 'bounce', legato: 0.55 },   // the terminal's cafe keeper
  pask: { race: 'esmer', seed: 969, f0: 131, k: 1.0, rate: 0.86, contour: 'fall', legato: 0.7 },        // the Zeelich terminal's porter
  // --- WC-4: the council's guards in Zeelich Spaceport's terminal (chapter 9)
  zt_guard: { race: 'esmer', seed: 1133, f0: 124, k: 0.92, rate: 0.84, contour: 'fall', legato: 0.46 },
  zt_guard2: { race: 'esmer', seed: 1134, f0: 145, k: 1.04, rate: 0.98, contour: 'arc', legato: 0.58 },
  // --- WC-3: the residents where the story goes (src/game/storylife.js)
  dg_surv: { race: 'quetch', seed: 1101, f0: 138, k: 0.98, rate: 0.92, contour: 'flat', legato: 0.62 },
  dg_rod: { race: 'quetch', seed: 1102, f0: 116, k: 0.93, rate: 1.04, contour: 'bounce', legato: 0.5 },
  dg_cook: { race: 'bunny', seed: 1103, f0: 228, k: 1.17, rate: 1.08, contour: 'sing', legato: 0.6 },
  dg_haul: { race: 'grobo', seed: 1104, f0: 96, k: 0.8, rate: 0.78, contour: 'fall', legato: 0.74 },
  dg_porter: { race: 'quetch', seed: 1105, f0: 150, k: 1.02, rate: 1.16, contour: 'zigzag', legato: 0.48 },
  dg_mech: { race: 'quetch', seed: 1106, f0: 109, k: 0.95, rate: 0.88, contour: 'arc', legato: 0.68 },
  dg_dig: { race: 'quetch', seed: 1107, f0: 126, k: 0.9, rate: 0.98, contour: 'fall', legato: 0.56 },
  dg_clerk: { race: 'quetch', seed: 1108, f0: 145, k: 1.06, rate: 1.2, contour: 'flat', legato: 0.44 },
  sc_master: { race: 'bunny', seed: 1109, f0: 118, k: 1.0, rate: 0.8, contour: 'sing', legato: 0.8, vib: [5, 18] },
  sc_pupa: { race: 'quetch', seed: 1110, kid: true, f0: 312, k: 1.25, rate: 1.12, contour: 'sing', legato: 0.6 },
  sc_pupb: { race: 'quetch', seed: 1111, kid: true, f0: 284, k: 1.18, rate: 1.18, contour: 'bounce', legato: 0.5 },
  sc_pupc: { race: 'quetch', seed: 1112, kid: true, f0: 296, k: 1.21, rate: 1.24, contour: 'zigzag', legato: 0.46 },
  sc_in1: { race: 'quetch', seed: 1113, kid: true, f0: 318, k: 1.27, rate: 1.04, contour: 'arc', legato: 0.62 },
  sc_in2: { race: 'quetch', seed: 1114, kid: true, f0: 276, k: 1.16, rate: 1.0, contour: 'fall', legato: 0.58 },
  sc_in3: { race: 'quetch', seed: 1115, kid: true, f0: 326, k: 1.3, rate: 1.14, contour: 'bounce', legato: 0.54 },
  // PURPOSES (3.11.2026): Tibbo at his counter, Marl at her dog yard, Oni at the dormitory
  tibbo: { race: 'quetch', seed: 1301, f0: 132, k: 0.97, rate: 1.22, contour: 'zigzag', legato: 0.42, range: 6 },
  marl: { race: 'esmer', seed: 1302, f0: 236, k: 1.1, rate: 0.92, contour: 'fall', legato: 0.78, vib: [4.5, 16] },
  oni: { race: 'quetch', seed: 1303, kid: true, f0: 302, k: 1.23, rate: 0.94, contour: 'fall', legato: 0.7 },
  // --- PEOPLE-1: the people of Zeelich's islands (src/game/islandlife.js; Mosquibees and Wannies keep synthesis)
  ot_ulla: { race: 'esmer', seed: 1401, f0: 232, k: 1.21, rate: 1.09, contour: 'bounce', legato: 0.43 },
  ot_tanek: { race: 'tri', seed: 1402, f0: 146, k: 0.93, rate: 1.21, contour: 'arc', legato: 0.49 },
  ot_sweep: { race: 'esmer', seed: 1403, f0: 113, k: 0.95, rate: 0.89, contour: 'arc', legato: 0.63 },
  ot_porter: { race: 'esmer', seed: 1404, f0: 111, k: 1.03, rate: 1.23, contour: 'arc', legato: 0.66 },
  ot_keep: { race: 'esmer', seed: 1405, f0: 145, k: 1.05, rate: 1.06, contour: 'zigzag', legato: 0.42 },
  ot_boss: { race: 'esmer', seed: 1406, f0: 229, k: 1.12, rate: 0.92, contour: 'fall', legato: 0.46 },
  ot_clerk: { race: 'esmer', seed: 1407, f0: 225, k: 1.18, rate: 1.16, contour: 'zigzag', legato: 0.48 },
  ot_guest: { race: 'bee', seed: 1408, f0: 294, k: 1.16, rate: 1.54, contour: 'arc', legato: 0.66 },
  kn_quill: { race: 'esmer', seed: 1409, f0: 139, k: 1.0, rate: 1.15, contour: 'bounce', legato: 0.6 },
  kn_nets: { race: 'esmer', seed: 1410, f0: 236, k: 1.16, rate: 1.15, contour: 'fall', legato: 0.69 },
  kn_fisher: { race: 'esmer', seed: 1411, f0: 123, k: 0.88, rate: 1.03, contour: 'flat', legato: 0.77 },
  kn_mother: { race: 'esmer', seed: 1412, f0: 245, k: 1.16, rate: 1.24, contour: 'zigzag', legato: 0.45 },
  kn_kid: { race: 'esmer', seed: 1413, kid: true, f0: 303, k: 1.14, rate: 0.85, contour: 'flat', legato: 0.61 },
  mb_bzzra: { race: 'bee', seed: 1414, f0: 275, k: 1.02, rate: 1.54, contour: 'zigzag', legato: 0.77 },
  mb_tend1: { race: 'bee', seed: 1415, f0: 420, k: 1.11, rate: 1.55, contour: 'bounce', legato: 0.59 },
  mb_tend2: { race: 'bee', seed: 1416, f0: 391, k: 1.14, rate: 1.24, contour: 'sing', legato: 0.71 },
  mb_flier: { race: 'bee', seed: 1417, f0: 419, k: 1.3, rate: 1.37, contour: 'bounce', legato: 0.56 },
  or_pell: { race: 'esmer', seed: 1418, f0: 150, k: 0.93, rate: 0.95, contour: 'bounce', legato: 0.66 },
  or_pick1: { race: 'esmer', seed: 1419, f0: 237, k: 1.13, rate: 0.84, contour: 'flat', legato: 0.5 },
  or_pick2: { race: 'esmer', seed: 1420, f0: 133, k: 1.04, rate: 0.82, contour: 'bounce', legato: 0.59 },
  or_carter: { race: 'bee', seed: 1421, f0: 450, k: 1.04, rate: 1.72, contour: 'bounce', legato: 0.52 },
  ce_steward: { race: 'tri', seed: 1422, f0: 166, k: 1.06, rate: 1.2, contour: 'sing', legato: 0.8 },
  ce_dancer1: { race: 'esmer', seed: 1423, f0: 226, k: 1.13, rate: 0.89, contour: 'fall', legato: 0.5 },
  ce_dancer2: { race: 'esmer', seed: 1424, f0: 139, k: 1.03, rate: 0.9, contour: 'fall', legato: 0.4 },
  ce_lanterns: { race: 'bee', seed: 1425, f0: 323, k: 1.18, rate: 1.77, contour: 'flat', legato: 0.69 },
  ug_foreman: { race: 'mole', seed: 1426, f0: 142, k: 1.05, rate: 1.1, contour: 'sing', legato: 0.42 },
  ug_fitter: { race: 'mole', seed: 1427, f0: 145, k: 0.94, rate: 0.97, contour: 'bounce', legato: 0.6 },
  ug_carrier: { race: 'mole', seed: 1428, f0: 265, k: 1.13, rate: 1.24, contour: 'arc', legato: 0.59 },
  ug_gauge: { race: 'mole', seed: 1429, f0: 117, k: 0.93, rate: 0.83, contour: 'arc', legato: 0.64 },
  pf_foreman: { race: 'mole', seed: 1430, f0: 144, k: 0.88, rate: 1.07, contour: 'flat', legato: 0.43 },
  pf_miner1: { race: 'mole', seed: 1431, f0: 123, k: 0.98, rate: 1.08, contour: 'fall', legato: 0.8 },
  pf_miner2: { race: 'mole', seed: 1432, f0: 148, k: 0.93, rate: 0.83, contour: 'arc', legato: 0.6 },
  pf_vill1: { race: 'mole', seed: 1433, f0: 269, k: 1.17, rate: 0.82, contour: 'flat', legato: 0.44 },
  pf_vill2: { race: 'mole', seed: 1434, f0: 131, k: 1.01, rate: 1.17, contour: 'bounce', legato: 0.47 },
  pf_chaplain: { race: 'mole', seed: 1435, f0: 111, k: 0.9, rate: 0.95, contour: 'zigzag', legato: 0.69 },
  ld_op: { race: 'esmer', seed: 1436, f0: 109, k: 1.01, rate: 1.24, contour: 'flat', legato: 0.76 },
  ld_crane: { race: 'tri', seed: 1437, f0: 156, k: 0.96, rate: 0.95, contour: 'fall', legato: 0.49 },
  ld_load1: { race: 'esmer', seed: 1438, f0: 142, k: 1.02, rate: 1.08, contour: 'flat', legato: 0.66 },
  ld_load2: { race: 'bee', seed: 1439, f0: 480, k: 1.26, rate: 1.69, contour: 'fall', legato: 0.71 },
  ow_oumi: { race: 'esmer', seed: 1440, f0: 229, k: 1.14, rate: 0.95, contour: 'bounce', legato: 0.41 },
  ow_mason: { race: 'tri', seed: 1441, f0: 141, k: 1.02, rate: 0.9, contour: 'bounce', legato: 0.69 },
  ow_sketch: { race: 'esmer', seed: 1442, f0: 233, k: 1.16, rate: 1.24, contour: 'sing', legato: 0.8 },
  ow_kid: { race: 'esmer', seed: 1443, kid: true, f0: 301, k: 1.13, rate: 0.89, contour: 'arc', legato: 0.48 },
  lh_bero: { race: 'quetch', seed: 1116, f0: 112, k: 0.92, rate: 0.9, contour: 'arc', legato: 0.66 },
  lh_sana: { race: 'quetch', seed: 1117, f0: 232, k: 1.14, rate: 1.0, contour: 'fall', legato: 0.64 },
  lh_old: { race: 'bunny', seed: 1118, f0: 132, k: 1.04, rate: 0.72, contour: 'fall', legato: 0.82, vib: [5.4, 24] },
  lh_tam: { race: 'quetch', seed: 1119, f0: 154, k: 0.97, rate: 1.1, contour: 'bounce', legato: 0.52 },
  lh_kid1: { race: 'quetch', seed: 1120, kid: true, f0: 306, k: 1.24, rate: 1.26, contour: 'zigzag', legato: 0.5 },
  lh_kid2: { race: 'grobo', seed: 1121, kid: true, f0: 298, k: 1.08, rate: 1.16, contour: 'sing', legato: 0.56 },
  lh_mira: { race: 'bunny', seed: 1122, f0: 238, k: 1.2, rate: 0.98, contour: 'arc', legato: 0.7 },
  lh_grum: { race: 'grobo', seed: 1123, f0: 101, k: 0.82, rate: 0.84, contour: 'flat', legato: 0.6 },
  zc_guard: { race: 'esmer', seed: 1124, f0: 120, k: 0.94, rate: 0.82, contour: 'flat', legato: 0.5 },
  zc_clerk: { race: 'esmer', seed: 1125, f0: 152, k: 1.08, rate: 1.14, contour: 'zigzag', legato: 0.72 },
  zc_courier: { race: 'esmer', seed: 1126, f0: 236, k: 1.16, rate: 1.22, contour: 'bounce', legato: 0.56 },
  zc_petit: { race: 'quetch', seed: 1127, f0: 224, k: 1.1, rate: 1.06, contour: 'zigzag', legato: 0.66 },
  up_clerk: { race: 'esmer', seed: 1128, f0: 160, k: 1.12, rate: 1.18, contour: 'sing', legato: 0.62 },
  up_courier: { race: 'esmer', seed: 1129, f0: 141, k: 1.02, rate: 1.08, contour: 'arc', legato: 0.48 },
  up_wait: { race: 'bunny', seed: 1130, f0: 219, k: 1.13, rate: 0.86, contour: 'flat', legato: 0.74 },
  up_esmer: { race: 'esmer', seed: 1131, f0: 112, k: 0.98, rate: 0.74, contour: 'fall', legato: 0.84, vib: [4.8, 22] },
  fosse: { race: 'grobo', seed: 1135, f0: 98, k: 0.8, rate: 0.82, contour: 'fall', range: 3, legato: 0.6 },   // the sewer man: a grumble
  up_guard: { race: 'esmer', seed: 1132, f0: 130, k: 0.9, rate: 0.88, contour: 'flat', legato: 0.42 },
  // --- VOICE-CAST-5: the speakers added since (they fell back to a hashed Quetch voice: Esmers, a mole and a
  // triangle-head heard as Quetch, Liwa, Brem, Wenna and Oma with the other sex's voice, the depot guard with a woman's).
  // Race from their look, sex from the story; spk: which of their family's phrase speakers they use (1-3: bankOf), so
  // nobody shares a speaker at the same pitch with someone who talks in the same place.
  cs_corla: { race: 'esmer', seed: 1501, f0: 226, k: 1.12, rate: 1.08, contour: 'arc', range: 5, legato: 0.62, spk: 1 },              // spaceport kiosk: brisk, helpful
  ih_ossa: { race: 'tri', seed: 1502, f0: 196, k: 1.12, rate: 0.92, contour: 'step', range: 5, legato: 0.62 },                        // Otringal's market (synthesised, as the triangle-heads are)
  ih_liwa: { race: 'esmer', seed: 1503, f0: 214, k: 0.92, tilt: 2.2, rate: 0.62, contour: 'sing', range: 5, legato: 0.95, spk: 1 },                         // the tea room: nobody hurries
  ih_dobb: { race: 'esmer', seed: 1504, f0: 128, k: 0.95, rate: 0.84, contour: 'flat', range: 3, legato: 0.55, spk: 2 },             // the post office: dry, level
  ih_brem: { race: 'esmer', seed: 1505, f0: 168, k: 1.0, rate: 1.12, contour: 'zigzag', range: 6, legato: 0.5, spk: 3 },             // the trading post: quick patter
  ih_gorrin: { race: 'esmer', seed: 1506, f0: 98, k: 0.9, rate: 0.82, contour: 'fall', range: 6, legato: 0.7, vib: [4.6, 14], spk: 1 },        // the diggers' canteen: gruff, dry
  ih_tesk: { race: 'mole', seed: 1507, f0: 205, k: 1.06, rate: 1.2, contour: 'step', range: 3, legato: 0.5 },                         // the Platform's office clerk: precise
  zh_lissa: { race: 'esmer', seed: 1508, f0: 236, k: 1.2, rate: 1.12, contour: 'bounce', range: 6, legato: 0.6, spk: 1 },             // Nara's niece: young, lively
  zh_wenna: { race: 'esmer', seed: 1509, f0: 210, k: 1.0, tilt: 2.0, rate: 0.74, contour: 'fall', range: 3, legato: 1.0, vib: [5, 18], spk: 2 },          // Oku's wife: older, settled
  // (ISLES-BAR: the islands' indoor people of their own; the indoor selves of the residents speak as them, n_ot_ulla …)
  il_avra: { race: 'esmer', seed: 1711, f0: 228, k: 1.1, rate: 0.96, contour: 'arc', range: 5, legato: 0.6, sex: 'f' },     // Otringal's terrace school: clear, patient
  il_ione: { race: 'esmer', seed: 1712, f0: 205, k: 1.0, tilt: 2.0, rate: 0.8, contour: 'fall', range: 3, legato: 0.8, sex: 'f' },   // the high town's clinic: calm
  il_jaspa: { race: 'esmer', seed: 1713, f0: 104, k: 0.9, rate: 0.86, contour: 'step', range: 4, legato: 0.6, sex: 'm' },   // Knartas's gem sorter: dry
  il_zuzz: { race: 'bee', seed: 1714, f0: 440, k: 1.08, rate: 1.5, contour: 'bounce', legato: 0.55 },                      // Mosquibee's honey room
  il_zett: { race: 'bee', seed: 1715, f0: 395, k: 1.02, rate: 1.35, contour: 'arc', legato: 0.6 },                        // the Orchard's press house
  hl_monk: { race: 'bunny', seed: 1601, f0: 118, k: 1.0, rate: 0.78, contour: 'fall', legato: 0.86, sex: 'm' },   // Brother Tenpa, the monks' hall (HAMALAYI-LIFE): slow, warm
  dp_guard: { race: 'esmer', seed: 1701, f0: 116, k: 0.9, rate: 0.84, contour: 'flat', range: 2.5, legato: 0.5, spk: 3, sex: 'm' },              // Guard Harl at the shaft's lift (UNDER-BAR): even, slow
  dp_tolli: { race: 'quetch', seed: 1702, f0: 150, k: 1.0, rate: 1.12, contour: 'bounce', legato: 0.55, spk: 1 },                     // Tolli of the shield crew: brisk
  dp_sala: { race: 'esmer', seed: 1703, f0: 228, k: 1.12, rate: 0.96, contour: 'arc', range: 4, legato: 0.7, spk: 1 },                // Sala, Zeelich's half of the crew: light
  zr_fennick: { race: 'quetch', seed: 1510, f0: 132, k: 0.96, rate: 1.08, contour: 'bounce', legato: 0.56, spk: 3 },                  // the heat fitter: busy
  zr_rezz: { race: 'esmer', seed: 1511, f0: 112, k: 0.82, tilt: 2.1, rate: 1.4, contour: 'arc', legato: 0.4, spk: 2 },                           // the grounded shuttle pilot
  // (CAMPAIGN-3, Mill Lane's cistern lift: story/zeelift.js)
  zl_kell: { race: 'esmer', seed: 1801, f0: 124, k: 0.86, rate: 0.82, contour: 'fall', range: 3, legato: 0.8, spk: 1, sex: 'm' },                // the lift's operator: steady, a hand on the brake
  zl_brel: { race: 'quetch', seed: 1802, f0: 146, k: 0.99, rate: 1.16, contour: 'bounce', range: 5, legato: 0.5, spk: 2, sex: 'm' },             // the docker: quick, out of breath
  ev_tobin: { race: 'quetch', seed: 1804, f0: 142, k: 0.98, rate: 1.04, contour: 'arc', range: 4, legato: 0.62, spk: 2, sex: 'm' },     // Tobin in the lane's queue (CAMPAIGN-6, laneline.js; P18: he had no voice of his own)
  zl_irsa: { race: 'esmer', seed: 1803, f0: 222, k: 1.1, rate: 0.98, contour: 'step', range: 4, legato: 0.62, spk: 3, sex: 'f' },                // the pumpwright: dry, exact
  zr_oma: { race: 'quetch', seed: 1512, f0: 214, k: 1.14, rate: 0.88, contour: 'flat', range: 3, legato: 0.72, spk: 1 },              // keeps the council's notices: even, careful
  dw_guard: { race: 'quetch', seed: 1513, f0: 118, k: 0.95, rate: 1.0, contour: 'flat', range: 2.5, legato: 0.5, swing: 0.05, spk: 2 }, // the depot's Quetch guard (chapter 1): clipped
  // (DESERT-BAR's keepers, 8.11: Kesh's homes, the bunkhouse, the dormitory, S40; Quetch, each apart from Kesh's walkers)
  ih_dela: { race: 'quetch', seed: 1620, f0: 206, k: 1.1, rate: 1.04, contour: 'zigzag', range: 5, legato: 0.6, spk: 2 },      // Brosk's wife: counts the stock aloud
  ih_jorr: { race: 'quetch', seed: 1621, f0: 140, k: 0.98, rate: 0.9, contour: 'step', range: 3, legato: 0.6, spk: 1 },        // Mother Tarra's son: the water tally, careful
  ih_nima: { race: 'quetch', seed: 1622, f0: 236, k: 1.16, rate: 1.0, contour: 'arc', range: 6, legato: 0.8, spk: 3 },         // Safi's mother: warm
  ih_hanna: { race: 'quetch', seed: 1623, f0: 190, k: 1.06, rate: 0.7, contour: 'fall', range: 6, legato: 0.85, vib: [4.8, 18], tilt: 2.0 },   // Old Hanna: slow, kindly
  ih_brann: { race: 'quetch', seed: 1624, f0: 104, k: 0.9, rate: 1.1, contour: 'flat', range: 3, legato: 0.45, spk: 2 },       // the dig crew's bunkhouse: blunt
  ih_joss: { race: 'quetch', seed: 1625, kid: true, f0: 290, k: 1.2, rate: 1.06, contour: 'bounce', range: 5, legato: 0.6 },  // a School pupil
  ih_leya: { race: 'quetch', seed: 1626, kid: true, f0: 340, k: 1.3, rate: 1.0, contour: 'sing', range: 6, legato: 0.7 },     // Bashir's granddaughter
  hs_foreman: { race: 'tri', seed: 1514, f0: 130, k: 0.98, rate: 1.2, contour: 'step', range: 3, legato: 0.4 },                       // the hostel: Foreman Ordo
  hs_cook: { race: 'mole', seed: 1515, f0: 240, k: 1.08, rate: 0.82, contour: 'sing', legato: 0.88, vib: [5, 20] },                   // Mama Pufa
  hs_worker1: { race: 'bee', seed: 1516, f0: 380, k: 1.3, rate: 1.45, contour: 'zigzag', legato: 0.6 },                               // Zizi
  hs_worker2: { race: 'tri', seed: 1517, f0: 176, k: 1.08, rate: 0.88, contour: 'arc', legato: 0.66 },                                // Tellem
  hs_worker3: { race: 'mole', seed: 1518, f0: 118, k: 0.92, rate: 0.8, contour: 'fall', legato: 0.75 },                               // Gorro
  hs_worker4: { race: 'esmer', seed: 1519, f0: 118, k: 0.94, rate: 0.74, contour: 'fall', legato: 0.82, vib: [4.8, 24], spk: 1 },    // Old Kesso
  hs_sleeper: { race: 'bee', seed: 1520, f0: 300, k: 1.24, rate: 1.0, contour: 'fall', legato: 0.75 },                                // Wix (asleep: no lines yet)
  // --- NPCS-179: LBA2's people twelve years on, the Zeelichians at Citadel Spaceport, Gleb the Chronicler
  zed: { race: 'grobo', seed: 1601, f0: 104, k: 0.86, rate: 0.78, contour: 'fall', legato: 0.82 },                                  // slow, content
  felix: { race: 'bunny', seed: 1602, f0: 158, k: 1.1, rate: 1.12, contour: 'zigzag', range: 3, legato: 0.4 },                      // timid
  amos: { race: 'quetch', seed: 1603, f0: 136, k: 1.02, rate: 0.86, contour: 'fall', legato: 0.7, range: 3 },                      // shy, wistful
  missbloop: { race: 'grobo', seed: 1604, f0: 214, k: 1.04, rate: 1.22, contour: 'arc', legato: 0.5 },                              // proud, brisk
  oldtim: { race: 'bunny', seed: 1605, f0: 132, k: 1.06, rate: 0.82, vib: [5.0, 22], contour: 'flat', legato: 0.6 },                // the old waiter
  ferdi: { race: 'grobo', seed: 1606, f0: 148, k: 1.0, rate: 1.24, contour: 'bounce', legato: 0.48 },                               // young, eager
  leone: { race: 'sphero', seed: 1607, f0: 236, k: 1.16, rate: 1.05, range: 5 },                                                    // brisk housekeeper
  tabata: { race: 'quetch', seed: 1608, f0: 228, k: 1.16, rate: 1.0, contour: 'sing', legato: 0.6 },
  anatole: { race: 'sphero', seed: 1609, f0: 196, k: 0.96, rate: 0.85, range: 9, legato: 0.5 },
  carlo: { race: 'quetch', seed: 1610, f0: 118, k: 0.92, rate: 1.1, contour: 'zigzag', legato: 0.42, vib: [5.4, 18] },
  johnny: { race: 'tri', seed: 1611, f0: 142, k: 1.06, rate: 1.0, contour: 'sing', legato: 0.62 },                                 // the star, at ease
  mb_astrid: { race: 'bee', seed: 1612, f0: 232, k: 1.08, rate: 0.9, contour: 'flat', legato: 0.7 },                                 // regal, dry
  kroptman: { race: 'sphero', seed: 1613, f0: 176, k: 0.9, rate: 1.06, range: 4, legato: 0.35 },                                     // clipped
  gleb: { race: 'sphero', seed: 1614, f0: 212, k: 1.02, rate: 0.98, range: 8, legato: 0.55 },                                        // curious, warm
  // (CITADEL-72: Citadel's school, ?citadel72=new: LBA2's teacher and four pupils)
  cs_teacher: { race: 'bunny', seed: 1720, f0: 222, k: 1.12, rate: 0.9, contour: 'arc', range: 4, legato: 0.7, sex: 'f' },       // patient, clear
  cs_pim: { race: 'quetch', seed: 1721, kid: true, f0: 300, k: 1.22, rate: 1.14, contour: 'bounce', range: 5, legato: 0.55 },
  cs_rosa: { race: 'quetch', seed: 1722, kid: true, f0: 350, k: 1.3, rate: 1.04, contour: 'sing', range: 6, legato: 0.66 },
  cs_teo: { race: 'quetch', seed: 1723, kid: true, f0: 284, k: 1.2, rate: 1.0, contour: 'zigzag', range: 5, legato: 0.5 },
  cs_mina: { race: 'quetch', seed: 1724, kid: true, f0: 330, k: 1.28, rate: 0.95, contour: 'arc', range: 6, legato: 0.72 },
  zp_vrell: { race: 'esmer', seed: 1615, f0: 232, k: 1.14, rate: 1.04, contour: 'arc', legato: 0.6 },
  zp_maun: { race: 'esmer', seed: 1616, f0: 128, k: 0.98, rate: 0.96, contour: 'flat', legato: 0.5 },
  zp_tosk: { race: 'esmer', seed: 1617, f0: 112, k: 0.9, rate: 1.1, contour: 'bounce', legato: 0.55 },
  // --- Rabbibunnies
  mira: { race: 'bunny', seed: 301, f0: 236, k: 1.25, rate: 1.6, contour: 'bounce', legato: 0.25, bright: 5600, range: 2, vol: 1.12 },
  pippa: { race: 'bunny', seed: 302, f0: 210, k: 1.22, rate: 1.4, contour: 'zigzag', range: 8, legato: 0.45, vol: 1.1 },                     // the merchant: quick patter
  bersimon: { race: 'bunny', seed: 303, f0: 150, k: 1.1, rate: 0.95, vib: [5.8, 26], contour: 'sing' },
  magus: { race: 'bunny', seed: 304, f0: 125, k: 1.06, rate: 0.85, legato: 0.75, contour: 'fall' },                 // Rector Hougo
  farmer2: { race: 'bunny', seed: 305, f0: 214, k: 1.16, rate: 1.05 },                                               // Mother Bryn
  lhar3: { race: 'bunny', seed: 306, f0: 128, k: 1.08, rate: 0.85, vib: [5.2, 24], contour: 'fall' },               // Old Norbu
  ilka: { race: 'bunny', seed: 307, f0: 205, k: 1.15, rate: 1.0, legato: 0.65, contour: 'arc' },
  weaver: { race: 'bunny', seed: 308, f0: 180, k: 1.14, rate: 0.95, contour: 'sing' },                              // Lumi
  odile: { race: 'bunny', seed: 309, f0: 198, k: 1.16, rate: 1.1, legato: 0.45, contour: 'flat', range: 3 },         // the officer
  // --- Spheros
  sphero1: { race: 'sphero', seed: 401, f0: 250, rate: 1.15, range: 14, legato: 0.2},                                                       // Pom
  sphero2: { race: 'sphero', seed: 402, f0: 250, k: 1.18, rate: 1.0, range: 7 },                                     // Madam Rondo
  // --- Esmers
  nara: { race: 'esmer', seed: 501, f0: 330, k: 1.16 },
  oku: { race: 'esmer', seed: 502, f0: 128, k: 0.92, rate: 0.75, vib: [5, 26], level: 1.4 },
  xil: { race: 'esmer', seed: 503, f0: 178, k: 1.04, rate: 1.0 },
  chair: { race: 'esmer', seed: 504, f0: 134, k: 0.98, rate: 0.8 },                                                 // Councillor Amaru
  clerk: { race: 'esmer', seed: 505, f0: 168, k: 1.03, rate: 1.1, legato: 0.75 },                                  // Clerk Ottavo
  keeper: { race: 'esmer', seed: 506, f0: 126, k: 0.96, rate: 0.85, vib: [5, 20] },                               // Sefa
  // --- Mosquibees
  zbee1: { race: 'bee', seed: 601, f0: 470, rate: 1.8, range: 7 },                                                            // Bzizz
  zbee2: { race: 'bee', seed: 602, f0: 280, k: 1.3, rate: 1.25, contour: 'arc' },                                   // Madam Zuzzara
  // --- the moles
  zmole1: { race: 'mole', seed: 701, f0: 128, k: 0.9, rate: 0.8, vib: [4.5, 18] },                                  // Old Grumm
  zmole2: { race: 'mole', seed: 702, f0: 270, k: 1.05, rate: 0.95, contour: 'arc' },                               // Mother Snuff
  // (U-1 THE LAST FERRY's speakers: the ferry's captain (a Tri, Pelleck's model) and the deckhand (a mole); own seeds, set apart from ztri1/zmole1)
  lf_ossel: { race: 'tri', seed: 1811, f0: 150, k: 1.0, rate: 0.95, contour: 'fall', range: 3, legato: 0.6 },
  lf_wick: { race: 'mole', seed: 1812, f0: 150, k: 0.95, rate: 1.1, contour: 'bounce', range: 5, legato: 0.45 },
  ow_tali: { race: 'quetch', seed: 1813, kid: true, f0: 290, k: 1.22, rate: 1.2, contour: 'bounce', range: 6, legato: 0.5, swing: 0.2, sex: 'f' },   // (U-3: Tali, the School's pupil with the bell; set apart from Lulu's sing-song)
  tyl_ysel: { race: 'esmer', seed: 1814, f0: 206, k: 1.04, rate: 0.78, contour: 'fall', range: 4, legato: 0.82, vib: [4.6, 22], tilt: 1.6, sex: 'f' },   // (U-4: Ysel, Nara's mother, the street's old photographer: slow, dry, warm)
  qc_matto: { race: 'quetch', seed: 1815, f0: 128, k: 0.95, rate: 0.9, contour: 'arc', range: 4, legato: 0.62, tilt: 1.3, sex: 'm' },   // (U-5: Matto of Pump Two, Tolli's brother: lower and slower than him, warm; heard mostly through a pipe)
  // --- elves, gnomes and wizards
  joe: { race: 'elf', seed: 801, f0: 230, rate: 1.25, vib: [6, 20], legato: 0.7, range: 7, nasal: 0.5 },
  keraooc: { race: 'elf', seed: 802, f0: 175, k: 1.15, rate: 1.05, contour: 'sing', vib: [5.5, 22] },
  // --- Zeelich's triangle-heads
  ztri1: { race: 'tri', seed: 901, f0: 165, rate: 1.45, k: 1.2, legato: 0.35 },                                                           // Mr Pelleck
  ztri2: { race: 'tri', seed: 902, f0: 170, k: 1.06, rate: 1.0, contour: 'arc', quant: null },                      // Tavo
  // --- others
  sendell: { race: 'spirit', seed: 1001, f0: 410, manner: 'spacious', ask: 'high', vol: 0.72 },   // calm and spacious, clear even when quiet (no echo)
  drones: { race: 'robot', seed: 1002, f0: 300 },
  dinofly: { race: 'beast', seed: 1003, f0: 86 },
  // OREN-GUARDIAN: Oren, Ballastra's keeper, speaking through a glazed part: low on his bowl tone's 98 Hz, level and
  // slow, no vibrato (calm, plain, a number or a state; not Sendell's light)
  oren: { race: 'spirit', spk: 1, seed: 1004, f0: 98, k: 0.86, contour: 'flat', range: 2, rate: 0.7, legato: 1.1, vib: [0, 0], breath: 0.12, bright: 2600, level: 0.7 },
  // --- EXP-2: Ballastra's canal dwellers (chapter 11). Spoken from the families that have phrase banks (Quetch, Grobo),
  // each set apart by pitch, pace and melody; a seed of their own
  tessa: { race: 'quetch', seed: 1901, f0: 214, k: 1.1, rate: 0.97, contour: 'fall', range: 8, legato: 0.6, swing: 0.15, sex: 'f' },   // the mechanic: brisk, dry, falling
  bl_quill: { race: 'grobo', seed: 1902, f0: 112, k: 0.84, rate: 0.97, contour: 'flat', range: 2, legato: 0.7, sex: 'm' },   // the harbourmaster: level, by the form
  bl_hobb: { race: 'grobo', seed: 1903, f0: 118, k: 0.8, rate: 0.95, contour: 'arc', range: 6, swing: 0.25, sex: 'm' },   // the docker: heavy and cheerful
  bl_ferro: { race: 'quetch', seed: 1904, f0: 136, k: 0.95, rate: 1.15, contour: 'bounce', range: 6, legato: 0.5, sex: 'm' },   // the boatman: quick, up and down
  bl_wenna: { race: 'quetch', seed: 1905, f0: 226, k: 1.14, rate: 0.95, contour: 'arc', range: 5, breath: 0.1, legato: 0.57, sex: 'f' },   // the grower: warm, a little tired
  bl_corvin: { race: 'grobo', seed: 1906, f0: 124, k: 0.86, rate: 1.1, contour: 'zigzag', range: 6, sex: 'm' },   // the kiln's owner: fussy, quick
  bl_halden: { race: 'quetch', seed: 1907, f0: 112, k: 0.92, rate: 0.72, contour: 'fall', range: 3, legato: 0.85, tilt: 2.0, sex: 'm' },   // the old engineer: slow, dark
  bl_mags: { race: 'quetch', seed: 1908, f0: 205, k: 1.08, rate: 1.0, contour: 'fall', range: 2, legato: 0.7, sex: 'f' },   // the lower row's: firm, clipped
  bl_dunn: { race: 'grobo', seed: 1909, f0: 96, k: 0.78, rate: 0.87, range: 6, vib: [4.6, 24], legato: 0.75, sex: 'm' },   // old Dunn: low, a wobble
  bl_sorrel: { race: 'quetch', seed: 1910, f0: 150, k: 0.98, rate: 1.0, contour: 'sing', range: 5, sex: 'm' },
  bl_brin: { race: 'quetch', seed: 1911, f0: 142, k: 0.96, rate: 1.05, contour: 'arc', sex: 'm' },
  bl_ottie: { race: 'quetch', seed: 1912, f0: 238, k: 1.18, rate: 1.1, contour: 'zigzag', range: 8, sex: 'f' },
  bl_nuna: { race: 'grobo', seed: 1913, f0: 190, k: 0.92, rate: 1.3, contour: 'bounce', range: 4, legato: 0.87, sex: 'f' },
  // LBA3-SOUND: the speakers added after the last voice pass (EXP-3's chapters 12-13, SPACEPORT-3's apron) had none of
  // their own: a voice made from the name's hash, its sex a coin toss (Nan Odra could come out a man's)
  bl_fennick: { race: 'quetch', seed: 1914, f0: 104, k: 0.9, rate: 0.85, contour: 'flat', range: 3, legato: 0.78, sex: 'm' },   // the House's seller: measured, guarded
  bl_garrow: { race: 'grobo', seed: 1915, f0: 100, k: 0.8, rate: 0.92, contour: 'fall', range: 5, sex: 'm' },   // a hall hand: gruff, plain
  bl_odra: { race: 'quetch', seed: 1916, f0: 196, k: 1.06, rate: 0.8, contour: 'arc', range: 6, vib: [5.2, 30], breath: 0.11, legato: 0.72, sex: 'f' },   // Nan Odra: old, a little tremor
  bl_jory: { race: 'quetch', seed: 1917, f0: 158, k: 1.02, rate: 1.12, contour: 'bounce', range: 7, legato: 0.55, sex: 'm' },   // young, quick
  rhun: { race: 'quetch', seed: 1918, f0: 128, k: 0.96, rate: 1.0, contour: 'fall', range: 3, legato: 0.65, sex: 'm' },   // the apron crew's checker: level
  pema: { race: 'quetch', seed: 1919, f0: 112, k: 0.92, rate: 0.9, contour: 'arc', range: 5, legato: 0.72, sex: 'm' },   // Ambo, the fuel hand: heavier, easy
  kesa: { race: 'quetch', seed: 1920, f0: 218, k: 1.13, rate: 1.02, contour: 'sing', range: 6, legato: 0.62, sex: 'f' },   // a traveller in the queue
  brin: { race: 'quetch', seed: 1921, f0: 134, k: 0.97, rate: 0.94, contour: 'bounce', range: 4, swing: 0.2, sex: 'm' },   // a traveller behind her
};
// other spellings of the same speaker (n_balradio is Baldino on the radio)
const ALIAS = { vc_guard: 'up_guard', veskhorn: 'vesk', veskwire: 'vesk', bal: 'baldino', rollo_q: 'rollo', pell_q: 'pell', ev_hedda: 'hedda', qc_pipe: 'qc_matto',
  mq_astrid: 'mb_astrid', mq_bzzra: 'mb_bzzra', mq_w1: 'mb_tend1', mq_w2: 'mb_tend2', mq_guard1: 'mb_flier', mq_guard2: 'mb_flier' };   // (MOSQIN-2112: the hive's inside: Astrid and Bzzra as outdoors, the tenders and the guards as the island's own)
     // (CAMPAIGN-6: Hedda in the lane is Hedda indoors)   // (U-5: the voice in the pipe is Matto's)   // (WC-4: Rollo and Mrs Pell in the evacuation's queue, roomlife.js)
// names that are not people (signs, notes, places): no voice
// (cn_iso: chapter 9's isolator, a device's name on its prompt, not a speaker)
const SILENT = new Set(['note', 'cn_iso', 'search_nothing', 'taken', 'sealed', 'idle', 'back', 'after', 'snore', 'village', 'town', 'harbour', 'quay',
  'lighthouse', 'cliffs', 'orchard', 'depot', 'station', 'fort', 'pipe', 'camp']);

// the voice for a speaker's name key ('n_zoe', 'n_zoeradio', ''), or null
// VOICE-SEX (the user 2.11: "tell men and women apart more"): the grown women and men among the named speakers. A woman's
// voice in the ambiguous middle moves up (to at least about 215 Hz) with a smaller head's formants and a little more
// breath; a man's moves down (to about 170 Hz at most) with a slightly bigger head's. Children keep their own voices; Twinsen and Zoé keep the original's measured pitch.
const WOMEN = new Set(['councilB', 'lhar2', 'tarra', 'nell', 'yorna', 'marda', 'oda', 'tilde', 'ilo', 'kira', 'ume', 'mira', 'pippa', 'farmer2', 'ilka',
  'weaver', 'odile', 'nara', 'maro',
  // (those still without a voice of their own: the fallback below gives them a woman's)
  'sanna', 'pell', 'ines', 'hedda', 'ama', 'lomba', 'ressa', 'gunda', 'oshra', 'bibi', 'tavi',
  'dg_cook', 'lh_sana', 'lh_mira', 'zc_courier', 'zc_petit', 'up_wait', 'marl',
  'ot_ulla', 'ot_boss', 'ot_clerk', 'ot_guest', 'kn_nets', 'kn_mother', 'mb_bzzra', 'or_pick1', 'ce_dancer1', 'ce_lanterns', 'ug_carrier', 'pf_vill1', 'ow_oumi', 'ow_sketch',
  'pema', 'kesa',
  'cs_corla', 'ih_liwa', 'zh_lissa', 'zh_wenna', 'zr_oma', 'hs_cook', 'ih_dela', 'ih_nima', 'ih_hanna', 'missbloop', 'tabata', 'zp_vrell', 'bu_vera', 'bu_dunya', 'p68_hessa']);   // (#68: Ondine, once Hessa)
const MEN = new Set(['p68_guard', 'p68_lock', 'p68_merrow',   // (#68: Corporal Tull, Brannoc, Merrow)
  'baldino', 'vesk', 'gilbert', 'worker', 'archivist', 'farmer1', 'lhar1', 'dallan', 'sage', 'resident', 'doran', 'guard', 'councilC',
  'farmer3', 'hesk', 'dtrader', 'bram', 'garrick', 'brix', 'tobb', 'aven', 'bashir', 'bersimon', 'magus', 'lhar3', 'oku', 'xil', 'chair',
  'clerk', 'keeper', 'joe', 'keraooc', 'ztri1', 'ztri2',
  'luc', 'hobb', 'fenn', 'fosse', 'mrbazoo', 'rollo', 'wim', 'osk', 'gurt', 'bern', 'dov', 'ollo', 'pask', 'rhun', 'brin',
  'dg_surv', 'dg_rod', 'dg_haul', 'dg_porter', 'dg_mech', 'dg_dig', 'dg_clerk', 'sc_master', 'lh_bero', 'lh_old', 'lh_tam', 'lh_grum',
  'zc_guard', 'zc_clerk', 'up_clerk', 'up_courier', 'up_esmer', 'up_guard', 'zt_guard', 'zt_guard2', 'tibbo',
  'ot_tanek', 'ot_sweep', 'ot_porter', 'ot_keep', 'kn_quill', 'kn_fisher', 'or_pell', 'or_pick2', 'ce_steward', 'ce_dancer2', 'ld_op', 'ld_crane', 'ld_load1', 'ow_mason',
  'ev_tobin', 'ih_dobb', 'ih_brem', 'ih_gorrin', 'ih_tesk', 'zr_fennick', 'zr_rezz', 'dw_guard', 'ih_jorr', 'ih_brann', 'hs_foreman', 'hs_worker2', 'hs_worker3', 'hs_worker4', 'zed', 'felix', 'amos', 'oldtim', 'ferdi', 'carlo', 'johnny', 'zp_maun', 'zp_tosk', 'bu_odo']);
const PEOPLE = new Set(['quetch', 'grobo', 'bunny', 'esmer', 'elf', 'tri']);   // (Spheros, Mosquibees and moles keep their own kind of voice)
function sexed(v, sex) {
  if (v.kid || v.id === 'hero' || v.id === 'zoe' || !PEOPLE.has(v.race)) return v;
  // (only a voice in the ambiguous middle moves; the others already read as a woman or a man and keep their place)
  if (sex === 'f' && v.f0 < 210) { v.f0 = Math.round(215 + (v.f0 - 175) * 0.6); v.k = Math.max(v.k, 1.12); v.breath += 0.02; }
  else if (sex === 'm' && v.f0 > 160) { v.f0 = Math.round(160 + (v.f0 - 160) * 0.4); v.k *= 0.97; }
  return v;
}

export function voiceFor(nameKey) {
  if (!nameKey || !nameKey.startsWith('n_')) return null;
  let id = nameKey.slice(2);
  const radio = id.endsWith('radio') && id !== 'radio';
  if (radio) id = id.slice(0, -5);
  id = ALIAS[id] || id;
  if (SILENT.has(id)) return null;
  let own = VOICES[id];
  if (!own) { // someone without a voice of their own: a Quetch voice from the name, stable
    const h = hashStr(id);
    // (VOICE-SEX: a clearly male or a clearly female voice, never the ambiguous middle)
    const f = WOMEN.has(id) ? 1 : MEN.has(id) ? 0 : (h >>> 27) & 1;
    own = { race: 'quetch', seed: h, f0: f ? 212 + (h % 44) : 105 + (h % 45), k: f ? 1.13 + ((h >>> 8) % 8) / 100 : 0.9 + ((h >>> 8) % 9) / 100,
      rate: 0.9 + ((h >>> 16) % 25) / 100, contour: ['arc', 'fall', 'sing', 'bounce'][(h >>> 20) % 4], sex: f ? 'f' : 'm' };
  }
  const v = sexed({ ...BASE, ...RACES[own.race || 'quetch'], ...own, id, radio: radio || id === 'radio' }, own.sex || (WOMEN.has(id) ? 'f' : MEN.has(id) ? 'm' : null));
  if (v.radio) v.level *= 0.9;
  return styled(v);
}
// a voice from values of its own (the phrase banks' resident families, the cast sampler): as voiceFor makes one
export function makeVoice(own, id = 'custom') {
  return styled(sexed({ ...BASE, ...RACES[own.race || 'quetch'], ...own, id, radio: false }, own.sex || null));
}

// ---------------------------------------------------------------- the pre-rendered phrases
// assets/voice2/manifest.json (Expressive) and assets/voice/manifest.json (Classic) list one bank per voice: the main
// cast's own, and the residents' families (a resident speaks with the family of their people, sex and age, moved
// toward their own pitch: the same person every visit). A bank is one Ogg Opus file of short phrases (a "sprite"),
// fetched when its speaker is first heard of (prepare), or ahead by the background prefetch below, and decoded off the
// main thread at the game's own sample rate; at most BANKS_KEPT stay decoded (about 12-30 MB a main-cast bank, 6-8 MB
// a family speaker's, at 48 kHz). Both sets are made-up words spoken by Piper (offline, the LibriTTS-R voice model,
// CC BY 4.0; tools/voice-render/piper-banks.py, piper-expressive.py).
// P163: a voice whose bank is not ready waits for it (BANK_WAIT); a line that cannot be voiced from a bank is silent
// with its text box. Nothing is ever synthesised.
const BANKS_KEPT = 5;
const BANK_WAIT = 2.5;   // (P163: a line whose bank is still loading waits this long for it, then stays silent)
let BANK_URL = (typeof window !== 'undefined' && window.LBA_VOICE_URL) || 'assets/voice/';
let MANIFEST = null, MANIFEST_P = null;
const BANKS = new Map();  // id ('x:<id>' for an Expressive bank) -> { state: 'loading' | 'ready' | 'failed', buf, used, p }
const BYTES = new Map();  // the same keys -> a bank's file (fetched ahead by prefetch, or when first wanted; kept): Promise<ArrayBuffer>
const DECODERS = new Map();   // sample rate -> an OfflineAudioContext that only decodes
// where the banks are (tests and the tools; null: none, every line silent)
export function voiceBanks(url) { BANK_URL = url; MANIFEST = null; MANIFEST_P = null; BANKS.clear(); BYTES.clear(); BANK2_URL = url ? url.replace(/voice\/?$/, 'voice2/') : null; MAN2 = null; MAN2_P = null; MAN_DONE.clear(); PREFETCHED.clear(); }
// (tests: every bank forgotten, decoded and fetched, the manifests kept: the next line of any speaker is a cold one)
export function forgetBanks() { BANKS.clear(); BYTES.clear(); }
// VOICE-2: the Expressive banks (assets/voice2), their own manifest; their banks share BANKS, keyed 'x:<id>'
let BANK2_URL = (typeof window !== 'undefined' && window.LBA_VOICE2_URL) || 'assets/voice2/';
let MAN2 = null, MAN2_P = null;
function manifest2() {
  if (MAN2 || MAN2_P || !BANK2_URL || typeof fetch !== 'function') return MAN2_P;
  MAN2_P = fetch(BANK2_URL + 'manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null).then((m) => { MAN_DONE.add('x'); return (MAN2 = m); });
  return MAN2_P;
}
// the Expressive bank a voice speaks from: [bank id, playback rate] or null (a resident moved toward their own pitch
// by at most a semitone: the banks' speakers already sit where the families should)
export function exprBankOf(v) {
  if (!v || !MAN2) return null;
  const b = bankOf(v, MAN2);
  if (!b) return null;
  const st = Math.max(-1, Math.min(1, 12 * Math.log2(b[1])));
  return [b[0], Math.pow(2, st / 12)];
}
function manifest() {
  if (MANIFEST || MANIFEST_P || !BANK_URL || typeof fetch !== 'function') return MANIFEST_P;
  MANIFEST_P = fetch(BANK_URL + 'manifest.json').then((r) => (r.ok ? r.json() : null)).catch(() => null).then((m) => { MAN_DONE.add('c'); return (MANIFEST = m); });
  return MANIFEST_P;
}
// the family a people speaks from. P163: the peoples without phrase banks of their own (Mosquibees, moles, Spheros,
// elves, Zeelich's triangle-heads, Oren, the big creature) were synthesised: now they speak from the nearest people's
// family, moved toward their own pitch (bankOf). Machines (robot) have no voice.
const FAMILY_OF = { quetch: 'quetch', grobo: 'grobo', bunny: 'bunny', esmer: 'esmer', elf: 'bunny', tri: 'esmer', sphero: 'bunny', bee: 'bunny', mole: 'grobo', spirit: 'quetch', beast: 'grobo' };
// the bank a voice speaks from: [bank id, playback rate] or null
export function bankOf(v, MAN = MANIFEST) {
  if (!v || !MAN) return null;
  const B = MAN.banks;
  if (B[v.id] && !B[v.id].family) return [v.id, 1];
  const people = FAMILY_OF[v.race];
  if (!people) return null;
  const sex = v.kid ? 'kid' : v.sex === 'f' || WOMEN.has(v.id) ? 'f' : v.sex === 'm' || MEN.has(v.id) ? 'm' : v.f0 >= 190 ? 'f' : 'm';
  // VOICES-PIPER: a family has several speakers (manifest.families); the resident's id picks one, the same every visit
  const F = MAN.families || {};
  let fam = `${people}-${sex}`;
  if (!F[fam] && !B[fam]) fam = sex === 'kid' ? 'quetch-kid' : `quetch-${sex}`;
  const list = (F[fam] || [fam]).filter((b) => B[b]);
  if (!list.length) return null;
  // (VOICE-CAST-5: a voice may name its speaker, spk 1-3, to stay apart from its neighbours; else its id's hash picks)
  const bid = v.spk && B[`${fam}-${v.spk}`] ? `${fam}-${v.spk}` : list[(hashStr(v.id) >>> 3) % list.length];
  // (moved toward the resident's own pitch, within a semitone and a half of the speaker's: a recorded voice moved
  //  further begins to sound sped up)
  const st = Math.max(-1.5, Math.min(1.5, 12 * Math.log2(v.f0 / (B[bid].f0 || v.f0))));
  return [bid, Math.pow(2, st / 12)];
}
// the bank a voice speaks from in the mode in use: [id, rate, set ('x' Expressive, 'c' Classic)] or null
function modeBank(v) {
  if (voiceMode() === 'expressive') { const b = exprBankOf(v); return b && [b[0], b[1], 'x']; }
  const b = bankOf(v); return b && [b[0], b[1], 'c'];
}
const modeReady = () => (voiceMode() === 'expressive' ? MAN2 : MANIFEST);
// (a manifest asked for and answered with nothing: the banks are not there, e.g. a package without them; the lines are silent at once)
const MAN_DONE = new Set();
const modeGone = () => !modeReady() && MAN_DONE.has(voiceMode() === 'expressive' ? 'x' : 'c');
const modeManifest = () => (voiceMode() === 'expressive' ? manifest2() : manifest());

// the plan a speaker's line gets in the mode in use (cinematic.js voiceSeconds: how long the voice is heard): the
// clauses of planLine, and the length of the clips the line will play from its bank (P161: the same choice the line
// makes when it is spoken, so the film's timing is the voice's own)
export function planVoiceLine(v, text, o = {}) {
  const D = dubOf(v, text);   // (P170: a dubbed line is heard for its file's sound, from its start)
  if (D) { const p = planLine(v, spoken(text), { ...o }); return { ...p, dur: D.e, dub: D.name }; }
  const L = voiceLine(v, text, o);
  if (L.clips?.picks.length) L.plan.dur = o.maxDur ? Math.min(L.clips.dur, o.maxDur) : L.clips.dur;
  return L.plan;
}
// a line as it will be voiced in the mode in use, without playing it: { plan, clips: { picks, dur, sig } or null (no
// bank, or the manifest not in yet) }. (tests and tools: sig, the line's fingerprint; o.noLetters: the choice without
// the letters, for the measurements in VOICES-161.md)
export function voiceLine(v, text, o = {}) {
  text = spoken(text);   // (HE-TEXT: the English words, whatever the box shows)
  const meta = metaFor(text), plan = planLine(v, text, { ...o, meta, hesitate: hesitates(v, text, meta) });
  const b = v && modeReady() && modeBank(v);
  if (!b || !plan.phrases.length) return { plan, clips: null };
  const info = (b[2] === 'x' ? MAN2 : MANIFEST).banks[b[0]];
  return { plan, clips: lineClips(info, b, v, text, plan, meta || {}, o.maxDur, o.noLetters) };
}
// (tests and tools: how long a speaker's line is heard in Classic, from their bank's clips, else its plan)
export function classicLength(v, text, o = {}) {
  const b = v && MANIFEST && bankOf(v);
  const p = planLine(v, text, { ...o, mode: 'classic' });
  if (!b || !p.phrases.length) return p.dur;
  return lineClips(MANIFEST.banks[b[0]], [b[0], b[1], 'c'], v, text, p, {}, o.maxDur).dur;
}
// (P170: 'real' plays the dubbed files where a line has one, and plans and voices the rest as Expressive)
export function setVoiceMode(m) { REAL = m === 'real'; if (REAL) dubManifest(); return setPlanMode(REAL ? 'expressive' : m); }

const RETRY_FAILED = 20000;   // (ms: a bank that failed, e.g. the network dropped, is asked for again after this)
function loadBank(id, sr = 48000, set = 'c') {
  const key = set === 'x' ? 'x:' + id : id;
  let e = BANKS.get(key);
  if (e && e.state === 'failed' && Date.now() - e.failedAt > RETRY_FAILED) { BANKS.delete(key); BYTES.delete(key); e = null; }
  if (e) { e.used = Date.now(); return e.p; }
  const info = (set === 'x' ? MAN2 : MANIFEST)?.banks?.[id];
  if (!info) return Promise.resolve(null);
  e = { state: 'loading', buf: null, used: Date.now() };
  // (the file's bytes are kept once fetched (7 MB for every Expressive bank): a bank evicted below decodes again from
  //  them when its speaker comes back, never from the network; decodeAudioData takes its buffer, so it gets a copy)
  const pre = BYTES.get(key);
  const bytes = pre ? pre.then((ab) => ab || fetchBank(set, info)) : fetchBank(set, info);
  BYTES.set(key, bytes.catch(() => null));
  e.p = bytes.then((ab) => {
    // (decoded by a context of its own, off the main thread, at the rate it will play at: played from 16 kHz, the
    //  browser's linear resampling left images at 12-20 kHz, about 52 dB down)
    let D = DECODERS.get(sr);
    if (!D) DECODERS.set(sr, (D = new OfflineAudioContext(1, 1, sr)));
    return new Promise((res, rej) => D.decodeAudioData(ab.slice(0), res, rej));
  })
    .then((buf) => { e.buf = buf; e.state = 'ready'; evict(); return buf; })
    .catch((err) => { console.warn('voice bank failed', id, err); e.state = 'failed'; e.failedAt = Date.now(); BYTES.delete(key); return null; });
  BANKS.set(key, e);
  return e.p;
}
function fetchBank(set, info) {
  return fetch((set === 'x' ? BANK2_URL : BANK_URL) + info.file).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
}
function evict() {
  // (the least recently wanted go first, and only those nobody asked for in the last half minute: a scene's whole cast
  //  stays, however large)
  const now = Date.now(), ready = [...BANKS.entries()].filter(([, b]) => b.state === 'ready');
  const old = ready.filter(([, b]) => now - b.used > 30000).sort((x, y) => x[1].used - y[1].used);
  for (const [k] of old.slice(0, Math.max(0, ready.length - BANKS_KEPT))) BANKS.delete(k);
}
// P163: the files of every bank of the mode in use, fetched ahead one after another once the game is up (not decoded:
// a bank's decode then takes tens of milliseconds when its speaker first talks). The cause of the robotic lines: a bank
// first asked for when its speaker began (the depot's guard, whom nothing loaded ahead; Vesk and Gilbert, 0.5-0.6 MB
// over the network) was not decoded within the 0.3 s a line waited, and the line was synthesised instead. The families
// first (small; residents and enemies), then the main cast.
const PREFETCHED = new Set();
function prefetch() {
  const set = voiceMode() === 'expressive' ? 'x' : 'c', M = set === 'x' ? MAN2 : MANIFEST;
  if (!M || PREFETCHED.has(set) || typeof fetch !== 'function') return;
  PREFETCHED.add(set);
  const ids = Object.keys(M.banks).sort((a, b) => (!!M.banks[b].family - !!M.banks[a].family) || a.localeCompare(b));
  // (a few seconds after the first lines, so the scene's own files and the speakers in view come first)
  let chain = new Promise((r) => setTimeout(r, 3000));
  for (const id of ids) {
    const key = set === 'x' ? 'x:' + id : id;
    chain = chain.then(() => {
      if (BANKS.has(key) || BYTES.has(key)) return null;
      const p = fetchBank(set, M.banks[id]).catch(() => null);   // (a failed one is fetched again when it is wanted)
      BYTES.set(key, p);
      return p;
    });
  }
}

// ---------------------------------------------------------------- P170: the real English voices (assets/voice-el)
// The user, 28.11: the characters speak real English voices recorded with ElevenLabs (tools/voices/dub.mjs; the cast:
// tools/voices/elevenlabs-cast.json; docs/lba-maturity/DUB-170.md). Voice Style 'real' (the default): a line that has a
// dubbed file plays that file, once, from its start (the same line is always the same file); a line without one keeps
// the Expressive voice (the game is dubbed a few chapters at a time). The file is found by the speaker (voiceFor's id:
// radio and aliases resolved) and the line's exact English words (spoken(): a Hebrew subtitle plays the English voice).
// assets/voice-el/manifest.json: per line its file, duration, sound start and end (a, e), loudness gain and the mouth's
// envelope (50 ms frames, base 36). A file is fetched when its line is about to be said (Babble.prepareLines: a dialogue
// box's lines, a film's subtitles), or ahead: the files of the speakers near Twinsen in the chapter being played
// (dubAhead, one at a time, bytes only); decoded when wanted (tens of milliseconds, off the main thread), at most
// DUBS_KEPT kept decoded.
// VOICE-PACKS (release 179): the artifact holds at most 512 files, so the lines ship packed (tools/voices/pack.mjs):
// a few packs per chapter, the film subtitles in a small pack of their own; the manifest's `packs` says where each
// line's bytes are (pack, offset, length); a chapter's packs are in play order, its first pack small (about 2 MB, the
// rest 3-4 MB). A pack is fetched once: ahead (dubPrefetch, from driveMouth: on the title and load screens the film
// pack and the first pack of a new game's chapter and of the saved one; in play, the chapter's film and first packs at
// once, its other packs one by one when the page is idle), or when one of its lines is wanted; a line is sliced out
// of it and decoded. A pack that fails (or whose length is not the index's) falls back to the lines' own files (dev
// servers and the tests serve them; the published builds ship only the packs, tools/game-files.mjs), and is asked
// for again after RETRY_FAILED. window.LBA_VOICE_PACKS = false (or dubPacks(false)) uses the line files only.
let REAL = true;
export const realVoice = () => REAL;
let DUB_URL = (typeof window !== 'undefined' && window.LBA_VOICE_EL_URL) || 'assets/voice-el/';
let DUB = null, DUB_P = null, DUB_DONE = false;
const DUB_IDX = new Map();   // 'speaker|words' -> the manifest's entry (with its name)
let DUB_VOICE = {};          // DUBMAP-283: speaker id -> '@<cast voice>', the shared lines' speaker (manifest `sharedVoice`)
const DM283_OLD = typeof location !== 'undefined' && /[?&]dubmap283=old\b/.test(location.search);
// NARRATOR-1412 (the owner, 15.12): signs, notice boards, notes and locked-door texts are read aloud by the Dino-Fly's
// voice. Their files are the manifest's entries marked `narr` (speaker 'dinofly'; tools/voices/dub-lines.json
// `narrator`). A line in a box with no speaker (narration) or in Twinsen's box whose words are such an entry is spoken
// by the Dino-Fly, line by line (Babble._narrate); every other line is as before. Voice Style English only (Twinsunian
// keeps the typing blip). ?narrator=old: as before (narration silent, Twinsen reads the signs he read)
const NARR1412 = typeof location === 'undefined' || !/[?&]narrator=old\b/.test(location.search);
// NARR-1612 (the owner, 16.12: "there are still lines nobody reads"): the second batch, the event narration, murals and
// chapter openers still silent (manifest `narr: 2`; dub-lines.json `since: '1612'`). `?narr1612=old`: those stay silent
const NARR1612 = typeof location === 'undefined' || !/[?&]narr1612=old\b/.test(location.search);
const NARR_IDX = new Map();  // the words (dubKey's normal form) -> the Dino-Fly's entry
const NARR_BOX = new Set(['', 'n_hero']);   // the boxes whose lines it may read: narration, and Twinsen's
const NARR_KEY = 'n_dinofly';
export const narrOn = () => NARR1412;
// the name key a box's line is spoken under: the Dino-Fly's for a sign, board, note or locked door read in a narration
// box or Twinsen's (Voice Style English, the manifest in), else null (the box's own speaker)
export function narrOf(nameKey, text) {
  if (!NARR1412 || !REAL || !NARR_IDX.size || !NARR_BOX.has(nameKey ?? '') || typeof text !== 'string') return null;
  return NARR_IDX.has(dubKey('', spoken(text)).slice(1)) ? NARR_KEY : null;
}
const DUBS = new Map();     // name -> { state: 'loading' | 'ready' | 'failed', buf, used, p, failedAt }
const DUB_BYTES = new Map(); // name -> Promise<ArrayBuffer | null> (a line's own file, kept once fetched)
const PACKS = new Map();     // pack id -> { p: Promise<ArrayBuffer>, failedAt } (kept once fetched; lines are sliced from it)
let PACKS_ON = !(typeof window !== 'undefined' && window.LBA_VOICE_PACKS === false);
let DUB_CH = null;           // the chapter whose packs were last fetched ahead
const DUB_START = new Set(); // chapters whose film and first packs were fetched ahead from the title screen
let PF_T = 0, TITLE_CH = undefined;
const DUBS_KEPT = 24;
const DUB_WAIT = 2.5;        // (a line whose file is still coming waits this long; then it is voiced as Expressive)
// (KIDVOICE-270, 1.12: the children's x1.14 stopgap (KID_RATE) is gone: Arthur, Tim and Lulu were re-cast with young voices
//  (tools/voices/elevenlabs-cast.json flags) and play at their own rate; the old renders are in git history, before it)
const DUB_LEVEL = 0.16;      // the files' gain into the voice bus (each file brought to the manifest's LUFS first; 0.16: a scene about as loud as the Expressive voice through the bus, DUB-170 §5)
// (case ignored, 28.11: "project" → "Project" sounds the same, so a case-only text change keeps its file)
export const dubKey = (id, words) => id + '|' + String(words).replace(/\s+/g, ' ').trim().toLowerCase();
// (tests and tools: where the dubbed files are; null: none, every line Expressive)
export function dubFiles(url) { DUB_URL = url; DUB = null; DUB_P = null; DUB_DONE = false; DUB_IDX.clear(); NARR_IDX.clear(); DUB_VOICE = {}; SPK_PACKS = null; RANGES = null; forgetDubs(); }
export function forgetDubs() { DUBS.clear(); DUB_BYTES.clear(); DUB_AHEAD.clear(); PACKS.clear(); DUB_CH = null; DUB_START.clear(); PROBE.clear(); BG.q = []; BG.busy = null; BG.ch = null; BG.rank = null; Object.assign(AH, { size: 0, q: [], fam: [], order: null, room: undefined, started: false }); AH.lines.clear(); AH.asked.clear(); }
// (tests and dev: false, every line from its own file; true, from the packs where the manifest has them)
export function dubPacks(on) { PACKS_ON = !!on; forgetDubs(); return PACKS_ON; }
function dubManifest() {
  if (DUB || DUB_P || !DUB_URL || typeof fetch !== 'function') return DUB_P;
  const get = V1212 ? fetchWatched(DUB_URL + 'manifest.json').then(({ r, ab }) => (r.ok && ab ? JSON.parse(new TextDecoder().decode(ab)) : null))
    : fetch(DUB_URL + 'manifest.json').then((r) => (r.ok ? r.json() : null));
  DUB_P = get.catch(() => null).then((m) => {
    // (VOICE-1212: no manifest (the network dropped, a stall): asked for again, VOICE_RETRY ms on; the lines meanwhile
    //  as before without it)
    if (V1212 && !m) { DUB_DONE = true; setTimeout(() => { if (!DUB) { DUB_P = null; dubManifest(); } }, VOICE_RETRY); return null; }
    DUB_DONE = true;
    if (m?.lines) for (const [name, e] of Object.entries(m.lines)) {
      DUB_IDX.set(dubKey(e.speaker, e.words), { ...e, name });
      if (NARR1412 && e.narr && (NARR1612 || e.narr !== 2)) NARR_IDX.set(dubKey('', e.words).slice(1), DUB_IDX.get(dubKey(e.speaker, e.words)));   // (NARRATOR-1412)
    }
    DUB_VOICE = (!DM283_OLD && m?.sharedVoice) || {};
    return (DUB = m);
  });
  return DUB_P;
}
// the dubbed file of a voice's line (its English words), or null (none, the manifest not in yet, or Voice Style isn't Real)
// DUBMAP-283: a line any of several residents may say (a bump bark, the children's play) is made once per cast voice,
// filed under '@<voice>' (tools/voices/dub.mjs sharedLines); the manifest's `sharedVoice` gives each such speaker's
// voice. The speaker's own file comes first; with neither, null, as before (the bubble alone). ?dubmap283=old: own only
export function dubOf(v, text) {
  if (!REAL || !v || !DUB) return null;
  const w = spoken(text), sv = DUB_VOICE[v.id];
  return leadOf(v, w, true) || DUB_IDX.get(dubKey(v.id, w)) || (sv && DUB_IDX.get(dubKey(sv, w))) || leadOf(v, w) || null;
}
// GLEB-299 (a tester, 2.12: "if you repeatedly talk to this guy, the 2nd or 3rd dialogue is in Twinsunian"): a line with
// words filled in at run time (Gleb's "My notes say you're after this: <the objective>") can't have a file of its own, so
// it was voiced as Twinsunian. A lead: lines matching `re` play the file of the fixed words before the filled-in part
// (`words`, dubbed as a line of its own: tools/voices/dub-lines.json). `?gleb299=old`: none (Twinsunian, as before).
const LEADS = [];
const LEAD_OFF = typeof location !== 'undefined' && /[?&]gleb299=old\b/.test(location.search);
// (GLEB-613: a line matching a lead plays its own file when it has one; `first`: the lead always, as before GLEB-613)
export function dubLead(re, words, o = {}) { if (!LEAD_OFF && words) LEADS.push({ re, words, first: !!o.first }); }
function leadOf(v, w, first = false) {
  for (const L of LEADS) if ((!first || L.first) && L.re.test(w)) { const e = DUB_IDX.get(dubKey(v.id, L.words)); if (e) return e; }
  return null;
}
// (the manifest asked for and answered: nothing more to wait for)
const dubSettled = () => !REAL || !DUB_URL || DUB_DONE || typeof fetch !== 'function';
// a line's own file (kept once fetched)
function fileBytes(e) {
  let p = DUB_BYTES.get(e.name);
  if (!p) {
    p = (V1212 ? fetchWatched(DUB_URL + e.file).then(({ r, ab }) => { if (!r.ok || !ab) throw new Error(r.status); return ab; })
      : fetch(DUB_URL + e.file).then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })).catch((err) => { DUB_BYTES.delete(e.name); throw err; });
    DUB_BYTES.set(e.name, p);
  }
  return p;
}
// VOICE-PACKS: where a line's bytes are in its pack, or null (packs off, none in the manifest, the line not in one)
function packOf(e) {
  const P = PACKS_ON && DUB?.packs, at = P?.at?.[e.name], f = at && P.files?.[at.p];
  return f ? { id: at.p, file: f.file, bytes: f.bytes, o: at.o, n: at.n } : null;
}
const packDown = (id) => { const k = PACKS.get(id); return !!(k && k.failedAt && !(Date.now() - k.failedAt > heldFor())); };
// TALKDELAY-268 (the user on itch, 1.12: "talks with some characters start with a delay"; PLAN-NEXT stage 1 item 2).
// The box and its text always showed at once; the voice did not: a resident's line is in one of the chapter's later
// packs (3-4 MB each, play order), fetched one after another in the background, so on a cold cache the line asked for
// its whole pack, shared the line with the background fetch, waited DUB_WAIT (2.5 s) in silence and was then heard in
// the Expressive voice (measured: 2.46-2.53 s at 2 MB/s, the first ~10 s of the well's chapter). Now:
//   - a line whose pack is not in yet is asked for by its own bytes (an HTTP Range of its pack: ~50 KB, a tenth of a
//     second); a host that ignores the range answers with the whole pack, kept as the pack (never a second download:
//     until the first answer says whether ranges work, the other lines of that pack wait for it);
//   - the background stops starting packs while a line is waiting for its bytes (URGENT), so the line has the bandwidth;
//   - the chapter's packs are fetched in the background one at a time when the page is idle, those with the lines of
//     the people within ~15 m first (then within 40 m), then the rest in play order (only the chapter's: VOICE-PACKS 1b);
//   - a line waiting for its voice keeps it through a key that reveals the text, and the box's auto-advance waits for
//     it (DUB_WAIT at most: the line then falls back as before).
// ?talkdelay268=old: as before (the whole pack for a line, the background chain in play order, no Range).
const TD_OLD = typeof location !== 'undefined' && /[?&]talkdelay268=old\b/.test(location.search);
// VOICE-302 (a tester, 2.12: "some characters randomly talk in another language, Chinese maybe"): in Voice Style Real a
// line with no dubbed file of its own (a resident's bump bark, the children's play, a file that failed or came late) is
// silent, its words on screen, never the Twinsunian babble in the middle of English voices. `?voice302=old`: the
// Expressive voice, as before
const V302_OLD = typeof location !== 'undefined' && /[?&]voice302=old\b/.test(location.search);
const quietUndubbed = () => !V302_OLD && REAL && !!DUB_URL;
// MEMVOICE-2312 (registry row 468, docs/lba-maturity/MEMVOICE-2312.md): so with English voices no phrase bank is ever heard:
// every way to one (_expr, from _line and from pump) stands behind quietUndubbed. They were unpacked all the same, once a
// second for Twinsen, Zoé, Arthur and everyone within 20 m: 115 to 255 MB. Now they stay packed (their files are fetched
// ahead as before, 7 MB in all), and those unpacked are let go when English voices are chosen in play; with Expressive voices
// everything is as before, from the first frame after the choice (driveMouth). `?memvoice=old`: unpacked always; the title's
// tune, too, is kept for the whole game (main.js)
export const MEMVOICE = typeof location === 'undefined' || !/[?&]memvoice=old\b/.test(location.search);
const banksRest = () => MEMVOICE && quietUndubbed();
export const banksUnpacked = () => [...BANKS].filter(([, b]) => b.buf).map(([k]) => k);   // (tests)
export const talkDelayOld = () => TD_OLD;
// VOICE-1212 (the owner's play 12.12: "in chapter 4 nobody speaks, text but no voices; after I refreshed the page the
// voices came back"). Nothing here gave up on a request that never answered: a pack's fetch that stalls (a dropped
// connection, a laptop's network waking, a host that sits on a request) stayed pending for good. Every later line of
// that pack waited on the same promise (DUB_WAIT, then silent), the background stood on it (BG.busy) and never asked for
// the chapter's other packs, a line counted URGENT kept the background waiting, and a failed pack or line was held
// failed for 20 s. A new chapter's packs are all cold, so its first minutes are where a stall shows; a reload starts
// clean. Now:
//   - every voice request has a watchdog: no answer, or no bytes for VOICE_STALL ms, aborts it; it counts as failed
//     and is asked for again at the next line (a failure is held VOICE_RETRY ms, not 20 s; the manifest too);
//   - a line whose pack is still coming after its first wait asks for its own bytes (its range, then its own file)
//     instead of waiting on the pack again;
//   - a chapter change starts the new chapter clean: the background re-armed (a wait left from the last chapter, a
//     stalled pack let go), the waiting count reset, the host's range answer asked again, failed and stalled entries
//     dropped so they are asked for at once; the line's pack set is not the chapter's alone (two chapter-4 lines are in
//     zeelich-4 and well-6): any pack a line is in is asked for.
// ?voice1212=old: as before.
const V1212 = !(typeof location !== 'undefined' && /[?&]voice1212=old\b/.test(location.search));
const VOICE_STALL = 8000, VOICE_RETRY = 3000;
const nowMs = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
// (VOICE-1212: how long a failure is held before the next ask goes out again)
const heldFor = () => (V1212 ? VOICE_RETRY : RETRY_FAILED);
// VOICE-1212: fetch(url) with a watchdog (no answer, or no bytes, for VOICE_STALL ms: aborted). Resolves to
// { r, ab } (the response and its bytes); `ctl` an AbortController of the caller's own (TALKDELAY-268's let-go) or a new one
function fetchWatched(url, init = {}, ctl = null) {
  ctl ??= typeof AbortController === 'function' ? new AbortController() : null;
  let timer = null, stalled = false;
  const arm = () => { if (!ctl) return; clearTimeout(timer); timer = setTimeout(() => { stalled = true; ctl.abort(); }, VOICE_STALL); };
  arm();
  const read = async (r) => {
    const rd = r.body?.getReader?.();
    if (!rd) return r.arrayBuffer();
    const parts = []; let n = 0;
    for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.byteLength; arm(); }
    const out = new Uint8Array(n); let o = 0; for (const c of parts) { out.set(c, o); o += c.byteLength; }
    return out.buffer;
  };
  return fetch(url, ctl ? { ...init, signal: ctl.signal } : init)
    .then((r) => { arm(); return r.ok ? read(r).then((ab) => ({ r, ab })) : { r, ab: null }; })
    .catch((err) => { throw stalled ? new Error('stalled ' + VOICE_STALL + ' ms: ' + url) : err; })
    .finally(() => clearTimeout(timer));
}
let RANGES = null;            // does the host answer a byte range with 206: null (not known yet), true, false (it sent the whole pack)
const PROBE = new Map();      // pack id -> the first ranged ask of it while the host's answer is not known (the others wait)
let URGENT = 0;               // lines asked for (a box's, a film's) whose bytes are still coming: the background waits
const BG = { q: [], busy: null, ch: null, rank: null };   // the background: the chapter's packs, the one being fetched, the near people's ranks
let SPK_PACKS = null;         // speaker id -> Map(pack id -> lines of theirs in it)
function noteRanges(r) { const a = r.headers?.get?.('accept-ranges'); if (RANGES == null && a) RANGES = /bytes/i.test(a) ? true : /none/i.test(a) ? false : null; }
// VOICEAHEAD-2312: the packs kept on the player's disk (Cache Storage), by their content's name and length. Those the game's
// index no longer has are deleted. No storage (a private window, a page's frame that is refused it): as without it
const KEPT = new Set(), KEPT_NAME = 'lba3-voice', KEPT_AT = 'https://voice.invalid/';
const keptKey = (pk) => pk.file + '-' + pk.bytes;
const keptOn = () => VAHEAD && typeof caches !== 'undefined' && typeof location !== 'undefined' && (location.protocol === 'https:' || /[?&]voicekeep=on\b/.test(location.search));
function keptList() {
  if (!keptOn()) return Promise.resolve();
  const live = new Set(Object.values(DUB?.packs?.files || {}).map(keptKey));
  return caches.open(KEPT_NAME).then((c) => c.keys().then((K) => { for (const r of K) { const k = r.url.slice(KEPT_AT.length); if (live.has(k)) KEPT.add(k); else c.delete(r).catch(() => {}); } })).catch(() => {});
}
function keepPack(pk, ab) {
  if (!keptOn() || ab.byteLength !== pk.bytes || KEPT.has(keptKey(pk))) return;
  caches.open(KEPT_NAME).then((c) => c.put(KEPT_AT + keptKey(pk), new Response(ab.slice(0)))).then(() => KEPT.add(keptKey(pk))).catch(() => {});
}
function keptPack(pk) {
  return caches.open(KEPT_NAME).then((c) => c.match(KEPT_AT + keptKey(pk))).then((r) => (r ? r.arrayBuffer() : null)).then((ab) => { if (ab && ab.byteLength === pk.bytes) return ab; KEPT.delete(keptKey(pk)); return null; }).catch(() => { KEPT.delete(keptKey(pk)); return null; });
}
function packBytes(pk, o = {}) {
  let k = PACKS.get(pk.id);
  if (k && k.failedAt && Date.now() - k.failedAt > heldFor()) { PACKS.delete(pk.id); k = null; }
  if (k) { if (o.line) k.bg = false; return k.p; }
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  k = { p: null, failedAt: 0, done: false, bg: !!o.bg, t0: now(), bytes: pk.bytes, ctl: (V1212 || (o.bg && !TD_OLD)) && typeof AbortController === 'function' ? new AbortController() : null };
  const net = () => fetchWatched(DUB_URL + pk.file, {}, k.ctl).then(({ r, ab }) => { if (!r.ok || !ab) throw new Error(r.status); noteRanges(r); keepPack(pk, ab); return ab; });
  const got = V1212 ? (KEPT.has(keptKey(pk)) ? keptPack(pk).then((ab) => ab || net()) : net())
    : fetch(DUB_URL + pk.file, k.ctl ? { signal: k.ctl.signal } : undefined).then((r) => { if (!r.ok) throw new Error(r.status); noteRanges(r); return r.arrayBuffer(); });
  k.p = got
    .then((ab) => { if (ab.byteLength !== pk.bytes) throw new Error(`pack ${pk.id}: ${ab.byteLength} bytes, the index says ${pk.bytes}`); k.done = true; rate(ab.byteLength, now() - k.t0); return ab; })
    .catch((err) => {
      // (TALKDELAY-268: a background pack let go for a line that waits: not failed, fetched again later)
      if (k.aborted) { if (PACKS.get(pk.id) === k) PACKS.delete(pk.id); throw err; }
      console.warn('voice pack failed', pk.id, err); k.failedAt = Date.now(); throw err;
    });
  k.p.catch(() => {});
  PACKS.set(pk.id, k);
  return k.p;
}
// TALKDELAY-268: the voice files' bandwidth (bytes a ms, from the packs fetched whole) and the background pack let go
// when a line waits for another pack's bytes on a host that sends whole packs, if it would hold those back > 0.5 s
// and more than half of it is still to come (measured at 2 MB/s with no ranges: the line's voice 1.6-2.2 s, not 2.5 s
// of silence and then the Expressive voice; letting go of every one pushed the rest of the chapter late)
let BW = 0;
function rate(bytes, ms) { if (bytes > 200000 && ms > 0) BW = BW ? (BW + bytes / ms) / 2 : bytes / ms; }
function bgYield(id) {
  const k = BG.busy && BG.busy !== id && PACKS.get(BG.busy);
  if (!k || !k.bg || k.done || !k.ctl || RANGES === true || !BW) return;
  const left = k.bytes - BW * ((typeof performance !== 'undefined' ? performance.now() : Date.now()) - k.t0);
  if (left / BW > 500 && left > k.bytes / 2) { k.aborted = true; k.ctl.abort(); }   // (more than half of it still to come: let go; else it ends first)
}
// TALKDELAY-268: a line's bytes from its pack: the pack's when it is in (or coming and the host's ranges are not known),
// else the line's own range of it
function lineFromPack(pk) {
  const cut = (ab) => ab.slice(pk.o, pk.o + pk.n);
  const k = PACKS.get(pk.id);
  // (VOICE-1212: a pack still coming after a line's whole wait, on a host whose ranges are not known: this line asks for
  //  its own range rather than wait on it again; a host that sends the whole pack for it gives the pack, as below)
  const slow = V1212 && k && !k.done && !k.failedAt && RANGES !== false && nowMs() - (k.t0 ?? nowMs()) > DUB_WAIT * 1000;
  if (RANGES === false || k?.done || KEPT.has(keptKey(pk)) || (k && !k.failedAt && RANGES !== true && !slow)) return packBytes(pk, { line: true }).then(cut);   // (VOICEAHEAD-2312: or its pack is on the disk from an earlier visit)
  const pr = PROBE.get(pk.id);
  if (pr && RANGES !== true) return pr.then(() => lineFromPack(pk));
  // (the pack itself still coming: the range under its own address, or the browser's cache holds it back until the
  //  whole pack is in: measured, 1.1-1.8 s)
  const url = DUB_URL + pk.file + (k && !k.failedAt ? '?line=' + pk.o : '');
  const rangeInit = { headers: { Range: `bytes=${pk.o}-${pk.o + pk.n - 1}` } };
  // (VOICE-1212: watched; the bytes read with the answer)
  const ask = V1212 ? fetchWatched(url, rangeInit).then(({ r, ab }) => { r.__ab = ab; return r; }) : fetch(url, rangeInit);
  const body = (r) => (r.__ab !== undefined ? Promise.resolve(r.__ab) : r.arrayBuffer());
  const p = ask.then((r) => {
    if (!r.ok) throw new Error(r.status);
    if (r.status === 206) {
      RANGES = true;
      return body(r).then((ab) => { if (ab.byteLength !== pk.n) throw new Error(`pack ${pk.id} range: ${ab.byteLength} bytes, the index says ${pk.n}`); return ab; });
    }
    // (the host sent the whole pack: kept as the pack, as packBytes would have)
    RANGES = false;
    const w = { p: null, failedAt: 0, done: false, bg: false };
    w.p = body(r).then((ab) => { if (ab.byteLength !== pk.bytes) throw new Error(`pack ${pk.id}: ${ab.byteLength} bytes, the index says ${pk.bytes}`); w.done = true; return ab; })
      .catch((err) => { w.failedAt = Date.now(); throw err; });
    w.p.catch(() => {});
    if (!PACKS.get(pk.id) || PACKS.get(pk.id).failedAt) PACKS.set(pk.id, w);
    return w.p.then(cut);
  }).catch((err) => {
    // (the pack is not there, or the network dropped: as a failed pack, the line's own file next)
    console.warn('voice pack failed', pk.id, err);
    if (!PACKS.has(pk.id)) { const f = { p: Promise.reject(err), failedAt: Date.now(), done: false, bg: false }; f.p.catch(() => {}); PACKS.set(pk.id, f); }
    throw err;
  });
  if (RANGES !== true && !pr) { PROBE.set(pk.id, p.catch(() => null).then(() => { PROBE.delete(pk.id); })); }
  return p;
}
// a line's bytes, a copy of its own (decodeAudioData takes the buffer it is given): sliced from its pack, else its file
function dubBytes(e) {
  const pk = packOf(e);
  const own = () => fileBytes(e).then((ab) => ab.slice(0));
  if (!pk || packDown(pk.id)) return own();
  if (TD_OLD) return packBytes(pk).then((ab) => ab.slice(pk.o, pk.o + pk.n), own);
  const came = aheadBytes(e, pk); if (came) return came.catch(own);   // (VOICEAHEAD-2312: it is here already, or on its way)
  if (PACKS.get(pk.id)?.done) return packBytes(pk).then((ab) => ab.slice(pk.o, pk.o + pk.n), own);
  URGENT++;
  bgYield(pk.id);
  const free = () => { URGENT = Math.max(0, URGENT - 1); bgNext(); if (VAHEAD) aheadGo(); };
  const p = lineFromPack(pk).catch(own);
  p.then(free, free);
  return p;
}
// VOICEAHEAD-2312 (the owner, 23.12, in the Temple of Bù: "there is a delay of about 3 seconds in the sound of the speech, this
// must get better"). A line whose chapter's pack was in came at once; a line filed under another chapter was never fetched
// ahead: everything written beside the campaign (the temple's tour, the houses, the islands' errands) is filed where it was
// recorded, most of it under the last chapter ("home"), whatever chapter it is heard in; and Twinsen's and the Dino-Fly's own
// lines weighed nothing in what comes first (TALKDELAY-268 looks at the people standing near). Those waited for the host at the
// moment they were said, on a host that has them cold: up to DUB_WAIT, 2.5 s. Now, by small ranges of the packs (runs of lines,
// AH_SPAN at most; two at a time; they wait while a line being said waits):
//   - the people within 15 m: their own lines, whatever chapter they are filed under (a main character's: the chapter's and
//     those of the errand under way);
//   - a line said: the lines recorded round it (the same scene's), and all of its errand's when it is a small one;
//   - a room with an errand of its own (AH_ROOMS): that errand's lines as he comes in;
//   - Continue: the lines round the last one heard (kept in the browser), from the title screen on;
//   - on a host that sends whole packs only: the same lines' packs go first in the background.
// And a pack fetched whole is kept on the player's disk (Cache Storage) under its content's name: a new version of the game or
// another day finds it there. ?voiceahead=old: as before.
export const VAHEAD = !(typeof location !== 'undefined' && /[?&]voiceahead=old\b/.test(location.search)) && !TD_OLD && V1212;
const AH_SPAN = 700e3, AH_GAP = 60e3, AH_ALL = 1.2e6, AH_FAM = 3e6, AH_KEEP = 36e6, AH_TWO = 2, AH_NEAR = 5, AH_NEAR_GAP = 150e3;
const AH_ROOMS = { butemple: ['t163', 't163b', 'l165e'], bu_cata: ['t163', 't163b'], bu_old: ['t163', 't163b'] };
const AH = { lines: new Map(), size: 0, q: [], on: 0, firsts: 0, asked: new Set(), fam: [], order: null, by: null, famOf: null, room: undefined, started: false, stats: { spans: 0, bytes: 0, hits: 0 } };
export const voiceAhead = () => ({ ...AH.stats, waiting: AH.q.length, on: AH.on, held: AH.size, kept: KEPT.size, ranges: RANGES });   // (tests, the test overlay)
const famKey = (name) => name.replace(/@.*$/, '').split('_')[0];
// every line in the order it was recorded (its pack's group and number, its place in it), by speaker and by errand
function aheadIndex() {
  if (AH.order) return;
  const at = DUB.packs.at || {}, F = DUB.packs.files || {};
  AH.order = [...DUB_IDX.values()].filter((e) => at[e.name] && F[at[e.name].p]).map((e) => ({ e, name: e.name, p: at[e.name].p, g: F[at[e.name].p].g, k: +(/(\d+)$/.exec(at[e.name].p)?.[1] || 0), o: at[e.name].o, n: at[e.name].n }))
    .sort((a, b) => (a.g < b.g ? -1 : a.g > b.g ? 1 : a.k - b.k || a.o - b.o));
  AH.by = new Map(); AH.famOf = new Map(); AH.ix = new Map();
  AH.order.forEach((x, i) => { AH.ix.set(x.name, i); const sp = x.e.speaker, f = famKey(x.name); (AH.by.get(sp) || AH.by.set(sp, []).get(sp)).push(x); (AH.famOf.get(f) || AH.famOf.set(f, []).get(f)).push(x); });
}
const bytesOf = (L) => L.reduce((s, x) => s + x.n, 0);
// ask for these lines, in runs; `first`: before what is waiting
function aheadAsk(L, first = false, gap = AH_GAP, most = 99) {
  const by = new Map();
  for (const x of L) if (!AH.lines.has(x.name) && !PACKS.get(x.p)?.done && !AH.asked.has(x.name)) { AH.asked.add(x.name); (by.get(x.p) || by.set(x.p, []).get(x.p)).push(x); }
  const runs = [];
  for (const [p, X] of by) {
    if (KEPT.has(keptKey({ file: DUB.packs.files[p].file, bytes: DUB.packs.files[p].bytes }))) { runs.push({ p, X, whole: true }); continue; }
    X.sort((a, b) => a.o - b.o);
    let r = null;
    for (const x of X) { if (r && x.o - r.end <= gap && x.o + x.n - r.o <= AH_SPAN) { r.X.push(x); r.end = x.o + x.n; } else runs.push(r = { p, X: [x], o: x.o, end: x.o + x.n }); }
  }
  // (a person's lines lie scattered through the packs: the runs with the most of them, the rest let be)
  if (runs.length > most) { runs.sort((a, b) => b.X.length - a.X.length); for (const r of runs.splice(most)) for (const x of r.X) AH.asked.delete(x.name); }
  // (what is said here goes before the people's own lines, and before the background's whole packs, which wait for it)
  if (first && runs.length) { for (const r of runs) r.first = true; bgYield(null); }
  if (first) AH.q.unshift(...runs); else AH.q.push(...runs);
  aheadGo();
}
function aheadGo() {
  while (AH.on < AH_TWO && AH.q.length && !(URGENT > 0)) {
    const r = AH.q.shift(), f = DUB.packs.files[r.p], pk = { id: r.p, file: f.file, bytes: f.bytes };
    if (PACKS.get(r.p)?.done) continue;
    if (packDown(r.p)) { for (const x of r.X) AH.asked.delete(x.name); continue; }
    AH.on++; if (r.first) AH.firsts++;
    const free = () => { AH.on--; if (r.first) AH.firsts--; aheadGo(); bgNext(); };
    // (the pack is on the disk, or the host sends whole packs only: the pack)
    if (r.whole || RANGES === false) { packBytes(pk, { bg: true }).catch(() => { for (const x of r.X) AH.asked.delete(x.name); }).then(free); continue; }
    const t0 = nowMs(), p = lineFromPack({ ...pk, o: r.o, n: r.end - r.o });
    AH.stats.spans++;
    for (const x of r.X) { AH.lines.set(x.name, { t0, n: x.n, done: false, p: p.then((ab) => ab.slice(x.o - r.o, x.o - r.o + x.n)) }); AH.lines.get(x.name).p.catch(() => {}); }
    p.then((ab) => {
      AH.stats.bytes += ab.byteLength;
      for (const x of r.X) { const l = AH.lines.get(x.name); if (l) { l.done = true; AH.size += x.n; } }
      for (const [name, l] of AH.lines) { if (AH.size <= AH_KEEP) break; if (l.done) { AH.lines.delete(name); AH.asked.delete(name); AH.size -= l.n; } }   // (the oldest let go)
    }, () => { for (const x of r.X) { AH.lines.delete(x.name); AH.asked.delete(x.name); } }).then(free);
  }
}
// a line's bytes that came ahead: a copy; still on their way: they have 0.35 s more, then the line asks for its own as well
function aheadBytes(e, pk) {
  const l = VAHEAD && AH.lines.get(e.name);
  if (!l) return null;
  AH.stats.hits++;
  const copy = l.p.then((ab) => ab.slice(0));
  if (l.done) return copy;
  URGENT++;
  const own = new Promise((r) => setTimeout(r, 350)).then(() => (l.done ? copy : lineFromPack(pk)));
  const p = Promise.any([copy, own]), free = () => { URGENT = Math.max(0, URGENT - 1); bgNext(); aheadGo(); };
  p.then(free, free);
  return p;
}
// the people near him (dubNear's second, driveMouth)
function aheadNear(ids, chapter) {
  if (!packsOn()) return;
  aheadIndex();
  for (const id of ids) for (const sp of DUB_VOICE[id] ? [id, DUB_VOICE[id]] : [id]) {
    const L = AH.by.get(sp); if (!L) continue;
    const key = sp + '|' + chapter + '|' + AH.fam.join(); if (AH.asked.has(key)) continue;
    AH.asked.add(key);
    if (bytesOf(L) <= AH_ALL) { aheadAsk(L, false, AH_NEAR_GAP, AH_NEAR); continue; }
    let n = 0; const mine = L.filter((x) => AH.fam.includes(famKey(x.name))).concat(L.filter((x) => x.e.ch === chapter && !AH.fam.includes(famKey(x.name))));
    aheadAsk(mine.filter((x) => (n += x.n) <= AH_ALL), false, AH_NEAR_GAP, AH_NEAR);
  }
}
function aheadFam(f, first) {
  if (AH.fam[0] !== f) { AH.fam = [f, ...AH.fam.filter((x) => x !== f)].slice(0, 3); }
  const L = AH.famOf.get(f); if (L && bytesOf(L) <= AH_FAM) aheadAsk(L, first);
}
// a line said: those round it, then its errand's
function aheadSaid(D) {
  if (!VAHEAD || !packsOn()) return;
  aheadIndex();
  const i = AH.ix.get(D.name); if (i == null) return;
  aheadFam(famKey(D.name), true);
  aheadAsk(AH.order.slice(Math.max(0, i - 4), i + 15).filter((x) => x.g === AH.order[i].g), true);
  try { if (AH.last !== D.name) { AH.last = D.name; localStorage.setItem('lba3_voice_last', D.name); } } catch { /* no storage */ }
}
function aheadRoom(id) {
  if (id === AH.room) return;
  AH.room = id;
  if (!AH_ROOMS[id] || !packsOn()) return;
  aheadIndex();
  for (const f of [...AH_ROOMS[id]].reverse()) aheadFam(f, true);   // (the first of them ends up first)
}
// once, from the title screen: the packs on the disk counted, the lines round the last one heard asked for
function aheadStart() {
  if (AH.started) return;
  AH.started = true;
  keptList().then(() => {
    let last = null; try { last = localStorage.getItem('lba3_voice_last'); } catch { /* no storage */ }
    if (!last || !packsOn()) return;
    aheadIndex();
    const i = AH.ix.get(last); if (i == null) return;
    aheadAsk(AH.order.slice(Math.max(0, i - 6), i + 20).filter((x) => x.g === AH.order[i].g));
  });
}
// a chapter's packs in the order they are wanted: its film pack, then its own in play order
function chapterPacks(chapter) {
  return Object.entries(DUB?.packs?.files || {}).filter(([, f]) => f.g === chapter || f.g === chapter + '-film')
    .sort(([a, x], [b, y]) => (y.g.endsWith('-film') - x.g.endsWith('-film')) || a.localeCompare(b, 'en', { numeric: true }))
    .map(([id, f]) => ({ id, file: f.file, bytes: f.bytes, film: f.g.endsWith('-film') }));
}
const packsOn = () => REAL && PACKS_ON && !!DUB?.packs;
// (the chapter's start: its film pack and its first pack, fetched now, side by side)
function dubStart(chapter) {
  if (!packsOn() || !chapter || DUB_START.has(chapter)) return;
  DUB_START.add(chapter);
  const P = chapterPacks(chapter);
  for (const pk of [P.find((x) => x.film), P.find((x) => !x.film)]) if (pk) packBytes(pk).catch(() => null);
}
const idle = () => new Promise((r) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(() => r(), { timeout: 3000 }) : setTimeout(r, 500)));
// the chapter being played: its start now, then its other packs one after another, each when the page is idle
export function dubChapter(chapter) {
  if (!packsOn() || !chapter || chapter === DUB_CH) return;
  const was = DUB_CH;
  DUB_CH = chapter;
  if (V1212 && was) freshChapter();
  dubStart(chapter);
  if (!TD_OLD) { BG.ch = chapter; BG.q = chapterPacks(chapter); BG.rank = null; bgNext(); return; }
  for (const pk of chapterPacks(chapter)) DUB_CHAIN = DUB_CHAIN.then(() => (PACKS.has(pk.id) || DUB_CH !== chapter ? null : idle().then(() => packBytes(pk)).catch(() => null)));
}
// VOICE-1212: a new chapter (not the first one played): nothing left over from the last holds its voices back
function freshChapter() {
  const t = nowMs(), stale = VOICE_STALL * 2;
  URGENT = 0; PROBE.clear(); if (!VAHEAD) RANGES = null;
  for (const [id, k] of [...PACKS]) {
    if (k.failedAt) PACKS.delete(id);
    else if (!k.done && t - (k.t0 ?? t) > stale) { k.aborted = true; k.ctl?.abort?.(); PACKS.delete(id); }
  }
  for (const [name, d] of [...DUBS]) if (d.state === 'failed' || (d.state === 'loading' && t - (d.t0 ?? t) > stale)) DUBS.delete(name);
  BG.busy = null; BG.rank = null;
}
// TALKDELAY-268: the background, one pack at a time when the page is idle and no line is waiting for its bytes: the
// packs with the most lines of the people near Twinsen first (BG.rank), then the chapter's in play order
function bgNext() {
  if (TD_OLD || BG.busy || URGENT > 0 || !BG.q.length || !packsOn() || (VAHEAD && (AH.firsts > 0 || AH.q[0]?.first))) return;
  BG.busy = 'idle';
  const ch = BG.ch;
  idle().then(() => {
    if (BG.busy !== 'idle' || BG.ch !== ch) { if (V1212 && BG.busy === 'idle') { BG.busy = null; bgNext(); } return; }   // (VOICE-1212: the chapter changed while it waited: on with the new one's, not stuck on 'idle')
    BG.busy = null;
    if (URGENT > 0) return;   // (called again when the line is in)
    const left = BG.q.filter((pk) => !PACKS.has(pk.id) && !PROBE.has(pk.id));   // (a pack a line's range is asking for on a host not known yet: it may come whole)
    if (!left.length) { BG.q = []; return; }
    const R = BG.rank, pk = R ? left.reduce((a, b) => ((R.get(b.id) || 0) > (R.get(a.id) || 0) ? b : a)) : left[0];
    BG.busy = pk.id;
    packBytes(pk, { bg: true }).catch(() => null).then(() => { if (BG.busy === pk.id) { BG.busy = null; bgNext(); } });
  });
}
// TALKDELAY-268: the people near Twinsen (once a second, driveMouth): ids within 15 m and within 40 m; their lines'
// packs in the chapter being fetched are ranked first (10 a line within 15 m, 1 within 40 m)
export function dubNear(near, around = []) {
  if (TD_OLD || !packsOn() || !BG.q.length) return;
  if (!SPK_PACKS) {
    SPK_PACKS = new Map();
    for (const [, e] of DUB_IDX) {
      const at = DUB.packs.at?.[e.name];
      if (!at || e.narr) continue;   // (NARRATOR-1412: the signs the Dino-Fly reads are not the pet's own lines: no weight for it being near)
      let m = SPK_PACKS.get(e.speaker); if (!m) SPK_PACKS.set(e.speaker, (m = new Map()));
      m.set(at.p, (m.get(at.p) || 0) + 1);
    }
  }
  const R = new Map();
  // (DUBMAP-283: and their cast voice's shared lines, one count each: a few short barks)
  for (const [ids, w] of [[near, 10], [around, 1]]) for (const id of ids) for (const sp of DUB_VOICE[id] ? [id, DUB_VOICE[id]] : [id]) for (const [p, n] of SPK_PACKS.get(sp) || []) R.set(p, (R.get(p) || 0) + n * w);
  BG.rank = R.size ? R : null;
}
// (the saved game's chapter, read once from the save's text: the title screen's Continue)
function savedChapter() {
  if (TITLE_CH !== undefined) return TITLE_CH;
  TITLE_CH = null;
  try { const s = typeof localStorage !== 'undefined' && localStorage.getItem('lba3_save_v1'); const m = s && /"chapterKey"\s*:\s*"([a-z0-9_]+)"/.exec(s); TITLE_CH = m ? m[1] : null; } catch { /* no storage */ }
  return TITLE_CH;
}
// VOICE-PACKS: called every frame (driveMouth); once a second: on the title and load screens, the start of a new game's
// chapter and of the saved one; in play, the chapter being played (no audio context needed: bytes only)
export function dubPrefetch(game) {
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (now < PF_T || !REAL || !DUB_URL || !PACKS_ON || typeof fetch !== 'function') return;
  PF_T = now + 1000;
  if (!DUB) { if (!DUB_P) dubManifest(); return; }
  if (!DUB.packs) return;
  if (VAHEAD) aheadStart();
  if (game.state === 'title' || game.state === 'loading') { const c = savedChapter(); if (c) dubStart(c); dubStart(game.story?.keyOf?.(0) || 'well'); return; }
  dubChapter(game.story?.cur?.key);
  if (VAHEAD) aheadRoom(game.room?.id || null);
}
function loadDub(e, sr = 48000) {
  let d = DUBS.get(e.name);
  if (d && d.state === 'failed' && Date.now() - d.failedAt > heldFor()) { DUBS.delete(e.name); d = null; }
  if (V1212 && d && d.state === 'loading' && nowMs() - (d.t0 ?? nowMs()) > VOICE_STALL * 2) { DUBS.delete(e.name); d = null; }   // (VOICE-1212: a load that never settled: asked again)
  if (d) { d.used = Date.now(); return d.p; }
  d = { state: 'loading', buf: null, used: Date.now(), t0: nowMs() };
  d.p = dubBytes(e).then((ab) => {
    let D = DECODERS.get(sr);
    if (!D) DECODERS.set(sr, (D = new OfflineAudioContext(1, 1, sr)));
    return new Promise((res, rej) => D.decodeAudioData(ab, res, rej));
  }).then((buf) => {
    d.buf = buf; d.state = 'ready';
    const ready = [...DUBS.entries()].filter(([, x]) => x.state === 'ready').sort((x, y) => x[1].used - y[1].used);
    for (const [k] of ready.slice(0, Math.max(0, ready.length - DUBS_KEPT))) DUBS.delete(k);
    return buf;
  }).catch((err) => { console.warn('dubbed line failed', e.name, err); d.state = 'failed'; d.failedAt = Date.now(); return null; });
  DUBS.set(e.name, d);
  return d.p;
}
// the files of these speakers' lines in this chapter, fetched ahead one after another (bytes only: decoding waits for the line)
const DUB_AHEAD = new Set();
let DUB_CHAIN = Promise.resolve();
export function dubAhead(chapter, keys) {
  if (!REAL || !DUB) return;
  const ids = new Set(keys.map((k) => voiceFor(k)?.id).filter(Boolean));
  for (const id of [...ids]) if (DUB_VOICE[id]) ids.add(DUB_VOICE[id]);   // (DUBMAP-283: their shared lines too)
  for (const [, e] of DUB_IDX) {
    if (!ids.has(e.speaker) || e.narr || (chapter && e.ch && e.ch !== chapter) || DUB_AHEAD.has(e.name) || DUB_BYTES.has(e.name)) continue;   // (NARRATOR-1412: a sign's file comes with its box, prepareLines)
    // (VOICE-PACKS: a packed line comes with its chapter's packs, dubPrefetch: in play, not from the title screen)
    const pk = packOf(e);
    if (pk && !packDown(pk.id)) continue;
    DUB_AHEAD.add(e.name);
    DUB_CHAIN = DUB_CHAIN.then(() => (DUB_BYTES.has(e.name) ? null : fileBytes(e).catch(() => null)));
  }
}
// DUB-ALL (30.11): a debug record, off by default. With window.__undubbed set to an array, every line a speaker says
// in Voice Style 'real' with no dubbed file is pushed to it once: { speaker (voiceFor's id), name (the name key), words
// (the English), how: 'babble' (voiced Twinsunian), 'call' (an overhead call, only read), 'early' (the manifest was not
// in yet: check it against the manifest) }. tools/voices/dub-heard.mjs runs the suites with it and lists what it found.
const UNDUB_SEEN = new Set();
function undubbed(v, name, text, how) {
  if (typeof window === 'undefined' || !Array.isArray(window.__undubbed) || !v) return;
  const words = spoken(text), k = dubKey(v.id, words);
  if (UNDUB_SEEN.has(k)) return;
  UNDUB_SEEN.add(k);
  const e = { speaker: v.id, name, words, how };
  window.__undubbed.push(e);
  if (window.__undubbedLog) console.log('[undubbed] ' + JSON.stringify(e));   // (tests/lib/boot.mjs UNDUBBED=<file> collects these)
}
// syllables in the words (the cinematic's count of what was voiced; the mouth comes from the file's envelope)
const sylCount = (w) => Math.max(1, (String(w).toLowerCase().match(/[aeiouy]+/g) || []).length);

// ---------------------------------------------------------------- P161: one line, one performance
// A line's clips are chosen by a pure function of the bank, the speaker, the line's English text, its plan and
// metadata, and the time it must fit: the same line from the same speaker is always the same performance (P161: "the
// same sentence must not sound different each time"). Nothing that happened before (the clips used lately, who spoke
// last) enters the choice. Within a line no clip is used twice.
// Each clause plays one clip: the clause's intention (punctuation, words, metadata; one the bank lacks: the nearest it
// has) and the nearest length are fixed; among that length's variants, the one whose syllables come nearest to the
// clause's own English letters (lettersOf: each written syllable's onset consonant and vowel, against the clip's
// measured syllables), its measured accent nearest to the line's emphasis word, a breath or a hesitation when the
// metadata asks; a hash of the speaker and the line breaks a tie. A phrase bank holds 1-4 variants of each intention
// and length, so the letters steer the choice only roughly; the punctuation (clauses, pauses, intentions, endings)
// is followed fully.
const EXPR_NEAR = { unsure: 'worry', worry: 'tell', warm: 'tell', excl: 'tell', no: 'tell', cont: 'tell', ask: 'tell', hm: null };
// consonant classes (lips, tongue tip stops and nasals, hiss, liquids and glides, back of the mouth) and vowels
const CCLASS = { m: 1, b: 1, p: 1, f: 1, v: 1, w: 1, t: 2, d: 2, n: 2, s: 3, z: 3, c: 3, x: 3, j: 3, l: 4, r: 4, y: 4, k: 5, g: 5, q: 5, h: 5 };
const VCLASS = { a: 'a', e: 'e', i: 'i', y: 'i', o: 'o', u: 'u' };
// a clause's written syllables: [onset consonant class (0 none), vowel] each (a vowel group a syllable; a silent final e
// dropped; digraphs by their sound: th/sh/ch hiss, ph lips, ck/gh back)
export function lettersOf(s) {
  const out = [];
  for (let w of (s || '').toLowerCase().match(/[a-z']+/g) || []) {
    w = w.replace(/'/g, '').replace(/([^aeiouy])e$/, '$1').replace(/th|sh|ch/g, 's').replace(/ph/g, 'f').replace(/ck|gh/g, 'k').replace(/qu/g, 'k');
    const re = /([^aeiouy]*)([aeiouy]+)/g;
    let m, any = false;
    while ((m = re.exec(w))) { any = true; const on = m[1]; out.push([on ? CCLASS[on[on.length - 1]] || 0 : 0, VCLASS[m[2][0]] || 'a']); }
    if (!any && w) out.push([CCLASS[w[0]] || 0, 'a']);
  }
  return out;
}
// how near a clip's syllables are to a clause's letters: 0 (nothing alike) to 1 (every onset and vowel alike), the
// letters laid evenly over the clip's syllables
export function letterLike(clip, L) {
  const S = clip.s || [];
  if (!S.length || !L.length) return 0;
  let sum = 0;
  for (let j = 0; j < S.length; j++) {
    const e = L[Math.min(L.length - 1, Math.round(S.length > 1 ? (j * (L.length - 1)) / (S.length - 1) : 0))];
    const vk = VCLASS[S[j][3]] || S[j][3], c0 = S[j][4] ? CCLASS[S[j][4][0]] || 0 : 0;
    sum += (vk === e[1] ? 0.6 : 0) + (c0 === e[0] ? 0.4 : 0);
  }
  return sum / S.length;
}
// the clip for one clause (pure): see above. o: { acc (0 the first word to 1 the last), breath, hes, letters, used }
function exprClip(bank, intent, n, seed, o = {}) {
  let key = intent;
  while (key && !bank.len[key]) key = EXPR_NEAR[key];
  if (!key) return null;
  // (the nearest length; when each of its variants is already in this line, the next nearest, so no clip is heard twice
  //  in one line while the bank has another)
  const L = [...bank.len[key]].sort((x, y) => Math.abs(x - n) - Math.abs(y - n) || x - y);
  const nv = bank.var[key] || 1, cands = [];
  const free = (l) => { for (let k = 0; k < nv; k++) { const id = `${key}.${l}.${k}`; if (bank.clips[id] && !o.used?.has(id)) return true; } return false; };
  const best = L.find(free) ?? L[0];
  for (let k = 0; k < nv; k++) {
    const id = `${key}.${best}.${k}`, c = bank.clips[id];
    if (!c) continue;
    let cost = o.used?.has(id) ? 4 : 0;
    if (o.acc != null && c.acc != null) cost += Math.abs(c.acc - o.acc) * 2;
    if (o.breath != null || o.hes != null) cost += (!!c.br !== !!o.breath ? 1.5 : 0) + (key === 'unsure' ? 0 : !!c.hes !== !!o.hes ? 1.5 : 0);
    if (o.letters?.length) cost += (1 - letterLike(c, o.letters)) * 1.2;
    cands.push({ id, c, cost: cost + (((seed >>> (k * 3)) & 7) / 7) * 0.05 });
  }
  if (!cands.length) return null;
  const pick = cands.reduce((a, b) => (b.cost < a.cost ? b : a));
  o.used?.add(pick.id);
  return { id: pick.id, ...pick.c, a: pick.c.a ?? 0, e: pick.c.e ?? pick.c.sp };
}
// VOICE-2: the speaker's own timing between clauses (the brief: Vesk's tension in his pauses and delivery, not his
// pitch): Vesk measured, longer pauses, but short and decisive before a refusal or an urgent order; Baldino quick
// between clauses, then a beat before the last one (the awkward part); Zoé's concern quickens her; Twinsen as planned
function mannerGap(manner, ph, next, beforeLast) {
  if (manner === 'clipped') return next.intent === 'no' || next.intent === 'excl' ? 0.75 : 1.3;
  if (manner === 'momentum') return beforeLast ? 1.6 : 0.75;
  if (manner === 'sharp') return ph.intent === 'worry' || next.intent === 'worry' ? 0.85 : 1;
  return 1;
}
// where in a clause (0 its first word, 1 its last) the word that carries the accent is
function accentAt(s, word) {
  const W = (s || '').toLowerCase().match(/[\p{L}\d']+/gu) || [];
  const w = String(word).toLowerCase().replace(/[^\p{L}\d']/gu, '');
  const i = W.indexOf(w);
  return i < 0 || W.length < 2 ? null : i / (W.length - 1);
}
// P161: Twinsen's short "hm" before his line, from the line itself (it opens as a hesitation: "Well...", "Hm", "Er",
// "Maybe", "I think", "I don't know"; or its metadata asks for one), never from who spoke before: the same line is the
// same each time
const HESITANT = /^\s*(well\b|hm+|er+\b|um+\b|uh\b|maybe\b|i think\b|i guess\b|i suppose\b|i don'?t know\b|i\.\.\.)/i;
function hesitates(v, text, meta) { return !!v && v.manner === 'hesitate' && !meta?.breath && (!!meta?.hesitate || HESITANT.test(text)); }
// the whole line's clips (pure): [{ c, gap, ph }], the line's length (s), and its fingerprint (the bank, the clips, the
// gaps and the rate: tests compare two sayings of a line by it). b: [bank id, rate, set]. The line is fitted to maxDur (a
// cinematic's subtitle): each clause a shorter clip first, longest first, then its last clauses are left out; the clips
// are never stretched.
// (tools: the letters' steer off, for the listening A/B of VOICES-161: the same lines chosen by punctuation alone)
let LETTERS = true;
export function setLetterSteer(on) { LETTERS = !!on; }
function lineClips(info, b, v, text, plan, meta, maxDur, noLetters = !LETTERS) {
  const [id, rate, set] = b, seed = hashStr(`${set}:${id}:${v.id}|${text}`), used = new Set(), picks = [];
  const x = set === 'x';
  if (plan.phrases[0]?.g.syl[0]?.hum && info.len.hm) { const c = exprClip(info, 'hm', 1, seed, { used }); if (c) picks.push({ c, gap: HM_GAP }); }
  plan.phrases.forEach((ph, i) => {
    const next = plan.phrases[i + 1];
    const o = { used, letters: noLetters ? null : lettersOf(ph.s) };
    if (x) Object.assign(o, { acc: ph.emph ? accentAt(ph.s, ph.emph) : null, breath: i === 0 && !!meta.breath, hes: i === 0 && !!meta.hesitate });
    const c = exprClip(info, ph.intent, ph.n, (seed + i * 31) >>> 0, o);
    const pause = next ? next.t0 - (ph.t0 + ph.g.dur) : 0;
    if (c) picks.push({ c, gap: next ? Math.max(MIN_JOIN, pause * (x ? mannerGap(v.manner, ph, next, i === plan.phrases.length - 2) : 1)) : 0, ph });
  });
  const total = () => picks.reduce((a, p, i) => a + (p.c.e - p.c.a) / rate + (i < picks.length - 1 ? p.gap : 0), 0);
  if (maxDur) {
    for (let k = 0; k < 8 && total() > maxDur; k++) {
      const p = picks.filter((q) => q.ph && q.ph.n > 1).sort((q, r) => (r.c.e - r.c.a) - (q.c.e - q.c.a))[0];
      if (!p) break;
      p.ph = { ...p.ph, n: Math.max(1, Math.floor(p.ph.n * 0.7)) };
      used.delete(p.c.id);
      const c = exprClip(info, p.ph.intent, p.ph.n, (seed + 97 * k) >>> 0, { used, letters: noLetters ? null : lettersOf(p.ph.s) });
      if (c) p.c = c; else used.add(p.c.id);
    }
    while (picks.length > 1 && total() > maxDur) picks.pop();
  }
  const sig = `${set}:${id}@${rate.toFixed(4)}|` + picks.map((p) => `${p.c.id}+${p.gap.toFixed(3)}`).join(',');
  return { picks, dur: total(), sig };
}

// ---------------------------------------------------------------- the voices
const CLIP_LEVEL = 0.23;  // the pre-rendered phrases' gain into the voice bus (they are normalised alike, tools/voice-render; VOICES-PIPER: 0.21 -> 0.23 keeps a chapter-1 conversation as loud as before, -16.8 LUFS)
const LEAD = 0.03;        // schedule this far ahead of the audio clock (never in the past: no clicks)
const FADE = 0.025;       // a line cut short (skipped, closed) fades with this time constant, its sources end 0.15 s later
const MIN_JOIN = 0.1;     // VOICE-FLOW: the least silence between two clauses' phrases (a comma's pause is 0.13 s)
const HM_GAP = 0.28;      // the beat between Twinsen's "hm" and his answer (as heard before VOICE-FLOW)

export class Babble {
  constructor(audio) {
    this.audio = audio;
    this.v = null; this.count = 0; this.key = null; this.text = null; this.opts = {};
    this.utt = null; this.waiting = null;
    this.mev = []; this.mt = 0;   // (FACES-HANDS: the talking mouth's syllables; the game clock, set each frame by driveMouth)
    this.clips = new Set();       // clip sources alive
    this.lines = 0;               // lines spoken (tests)
    this.played = [];             // the last phrases played (bank.clip ids; tests and the tools)
    this.heard = [];              // P161: the last lines, how each was voiced: { i (the count), key, text, how ('expr' |
                                  //  'classic' | 'silent' | 'muted'), why (silent: 'no bank' | 'late' | 'failed'), sig }
    this.heardN = 0;
  }

  // a new speaker (a dialogue box opens, a subtitle starts): the previous voice is released softly.
  // opts.maxDur: the line must fit this many seconds (a cinematic's subtitle)
  start(nameKey, opts = {}) {
    this.hush();
    this.key = nameKey;
    this.base = nameKey; this.narr = false; this._nt = null;   // (NARRATOR-1412: the box's own speaker; a line may be the Dino-Fly's)
    this.v = voiceFor(nameKey);
    this.text = null; this.opts = opts;
    this.audio.duck?.(!!this.v);
    if (this.v) this.prepare([nameKey]);
  }
  // the speaker is done (dialogue closed, scene over): silence now, softly
  // (o.ring, P170: a film's subtitle has gone: a dubbed line still being said finishes its words; the next line, or the
  //  film's end, releases it)
  stop(o = {}) {
    // (the speaker kept: the mouth goes on with the words; when the file ends, the speaker goes and the music comes back)
    if (o.ring && this.dubbing) { this.waiting = null; this.utt.ring = true; return; }
    this.hush(); this.v = null; this.narr = false; this.audio.duck?.(false);
  }
  // P170: the dubbed files of a dialogue box's or a film's lines, fetched and decoded now (the box opens with its first)
  // (returns a promise for the tools' offline renders: resolved once those files are decoded)
  prepareLines(nameKey, texts) {
    if (!REAL) return Promise.resolve();
    const v = voiceFor(nameKey), sr = this.audio.ctx?.sampleRate ?? this.audio._pre?.sampleRate;
    // (NARRATOR-1412: a sign, board, note or locked door among them: the Dino-Fly's file)
    const go = () => Promise.all([].concat(texts).map((t) => { const n = narrOf(nameKey, t), D = dubOf(n ? voiceFor(n) : v, t); return D ? loadDub(D, sr) : null; }));
    return DUB ? go() : (dubManifest()?.then(go) ?? Promise.resolve());
  }
  // P170, second pass (the user, 28.11): a call over a speaker's head with no dialogue box (Zoé across the yard,
  // openingsteps.js speak). Only its dubbed file, at a remark's level, to the side where she stands (o.at: audio._space's
  // pan); no file, or Voice Style not Real: nothing, the words are only read, as before. Never over other speech: a voice
  // already speaking or waiting keeps the floor. Returns the call's opts (whose they are: `this.opts === ` it) or null.
  call(nameKey, text, o = {}) {
    const v = voiceFor(nameKey);
    if (REAL && v && DUB && !dubOf(v, text)) undubbed(v, nameKey, text, 'call');
    if (!REAL || !v || !dubOf(v, text) || (this.v && (this.speaking || this.dubbing || this.waiting))) return null;
    const opts = { at: o.at || null, dubOnly: true };
    this.start(nameKey, opts);
    this.chars(text, 0, 1);
    return opts;
  }
  // is a dubbed line still being heard (not released)
  get dubbing() { const u = this.utt, c = this.audio.ctx; return !!(u && u.dub && !u.released && c && u.end > c.currentTime); }
  // load the banks these speakers will need (a scene's people, a cinematic's cast); { wait: true } resolves when ready
  prepare(keys, o = {}) {
    const sr = this.audio.ctx?.sampleRate ?? this.audio._pre?.sampleRate;   // (AUDIO-FIX: before init, the rate of the context made ahead, not 48 kHz)
    const mp = modeManifest();
    if (REAL) dubManifest();
    const go = () => {
      // (in the game, once the manifest is in: every bank's file fetched ahead, one after another; P163)
      if (this.audio.ctx && !isOffline(this.audio.ctx)) prefetch();
      if (banksRest()) { for (const [k, b] of BANKS) if (b.state === 'ready') BANKS.delete(k); return Promise.resolve([]); }   // (MEMVOICE-2312)
      return Promise.all(keys.map((k) => { const b = modeBank(voiceFor(k)); return b ? loadBank(b[0], sr, b[2]) : null; }));
    };
    if (modeReady()) return o.wait ? go() : (go(), null);
    return mp ? (o.wait ? mp.then(go) : (mp.then(go), null)) : null;
  }
  // FACES-HANDS: the clock the voice is scheduled on: the audio clock while the voice can be heard, the game clock (mt)
  // when it can't (muted, a suspended or missing audio context), so the mouth moves in time with the line either way
  _live() { const A = this.audio, c = A.ctx; return !!(c && c.state === 'running' && A.vol.voice > 0 && A.voiceBus); }

  // the line `text` has typed out from `from` to `to` characters. VOICE-PHRASE: the typing no longer drives the voice:
  // the first characters of a line start its whole utterance, planned at once; later calls change nothing (P161: a
  // line revealed at once, or typed on, is never voiced again).
  // Returns true when this speaker has a voice (the plain typing blip is then not needed).
  chars(text, from, to) {
    if (NARR1412 && (from === 0 || text !== this._nt)) this._narrate(text);
    if (!this.v) return false;
    // (HE-TEXT: the voice is planned from the line's English source; this.said: what was voiced, for the tests)
    if (text !== this.text || from === 0) { this.text = text; this.said = spoken(text); this._line(this.said); }
    return true;
  }
  // NARRATOR-1412: a new line of the box: spoken by the Dino-Fly when it is a sign, board, note or locked door read in
  // a narration box or Twinsen's (narrOf), else by the box's own speaker. A change of voice releases the last line's
  // (hush, as a new line does) and ducks the music while a voice speaks, as start() does
  _narrate(text) {
    this._nt = text;
    const n = narrOf(this.base, text), key = n || this.base;
    this.narr = !!n;
    if (key === this.key) return;
    this.hush();
    this.key = key; this.v = voiceFor(key); this.text = null;
    this.audio.duck?.(!!this.v);
  }
  // called every frame while a line is up: a line waiting for its manifest or bank starts as soon as it is ready
  // (BANK_WAIT at most; then it stays silent)
  pump() {
    const W = this.waiting;
    if (!W) return;
    const live = this._live(), now = live ? this.audio.ctx.currentTime : this.mt;
    if (W.dub !== undefined) {
      // (P170: the manifest or the line's file still coming: it waits DUB_WAIT at most, then the line is Expressive)
      if (!DUB && !dubSettled() && now - W.t < DUB_WAIT) return;
      const D = W.dub || dubOf(this.v, W.text);
      if (D) {
        const d = DUBS.get(D.name);
        if (!d) { loadDub(D, this.audio.ctx.sampleRate); if (now - W.t < DUB_WAIT) { W.dub = D; return; } }
        else if (d.state === 'loading' && now - W.t < DUB_WAIT) { W.dub = D; return; }
        else if (d.state === 'ready') { this.waiting = null; this._speakDub(W.text, D, d.buf, now - W.t); return; }
      }
      this.waiting = null;
      if (this.opts.dubOnly || W.revealed || quietUndubbed()) { this._note(W.text, 'silent', D ? 'late' : 'undubbed'); return; }   // (a call: never the Expressive voice; TALKDELAY-268: nor a line already revealed)
      this._expr(W.text, now); return;
    }
    if (!modeReady()) { if (now - W.t >= BANK_WAIT || modeGone() || !modeManifest()) { this.waiting = null; this._note(W.text, 'silent', 'no manifest'); } return; }
    const b = modeBank(this.v);
    if (!b) { this.waiting = null; this._note(W.text, 'silent', 'no bank'); return; }
    const e = BANKS.get(b[2] === 'x' ? 'x:' + b[0] : b[0]);
    if (!e) { if (live) loadBank(b[0], this.audio.ctx.sampleRate, b[2]); if (now - W.t >= BANK_WAIT) { this.waiting = null; this._note(W.text, 'silent', 'late'); } return; }
    if (e.state === 'loading' && now - W.t < BANK_WAIT) return;
    this.waiting = null;
    if (e.state !== 'ready') { this._note(W.text, 'silent', e.state === 'failed' ? 'failed' : 'late'); return; }
    // (a cinematic's line with too little of its subtitle left is not begun; otherwise it is the same performance as
    //  with its bank at hand (P161: fitted to the whole subtitle, not to what is left), released when the subtitle ends)
    const left = this.opts.maxDur ? this.opts.maxDur - (now - W.t) : null;
    if (left != null && left < 0.5) { this._note(W.text, 'silent', 'late'); return; }
    this._speak(W.text, b, e, this.opts.maxDur);
  }
  // the talking mouth now: {o: how open (0-1), r: how round}; the visible syllables are the audible ones, same timing
  mouth(now = this.mt) {
    const L = this.mev;
    while (L.length && L[0].a + L[0].d < now - 0.2) L.shift();
    let o = 0, r = 0;
    for (const e of L) {
      if (e.a > now) break;
      const u = (now - e.a) / e.d;
      if (u >= 1) continue;
      const k = Math.pow(Math.sin(Math.PI * u), 0.75) * e.o;
      if (k > o) { o = k; r = e.r; }
    }
    return { o, r };
  }
  // is a line being spoken (or about to be)
  get speaking() { return !!this.v && (!!this.waiting || this.mev.some((e) => e.a + e.d > this.mt)); }
  // stop the sound but keep the speaker (the text was skipped to its end, the game paused)
  hush() {
    this.mev.length = 0; this.waiting = null;
    const ctx = this.audio.ctx;
    if (this.utt && ctx) {
      // (VOICE-2: a voice still sounding fades over about 90 ms; the next line starts after that, never over it)
      if (!this.utt.released && this.utt.end > ctx.currentTime) this.quietAt = ctx.currentTime + 0.09;
      this._release(this.utt, ctx.currentTime);
    }
    this.utt = null;
  }
  // the text shown at once (the player's key while it types): the gibberish stops with it, as before; a dubbed line goes
  // on to its end (P170: the words are the line's own; the next key moves on and releases it)
  // (TALKDELAY-268: a dubbed line still waiting for its bytes is kept too: it starts when they come; if they do not
  //  come in DUB_WAIT, the line stays silent, as revealed gibberish would)
  reveal() { if (this.dubPending) { this.waiting.revealed = true; return; } if (!this.dubbing) this.hush(); }
  // TALKDELAY-268: a dubbed line waiting for its bytes (DUB_WAIT at most): the box's auto-advance waits for it
  get dubPending() { return !TD_OLD && !!(this.v && this.waiting && this.waiting.dub !== undefined); }
  // sources alive (for tests: 0 a moment after stop / hush): the phrases playing
  get live() { return this.clips.size; }
  // utterances that can still be heard, not fading (for tests: never more than one)
  get active() { const t = this.audio.ctx?.currentTime ?? 0; return (this.utt && !this.utt.released && this.utt.end > t ? 1 : 0); }

  // ---------------------------------------------------------------- a line
  _line(text) {
    this.hush();   // (a new line of the same speaker: the last one's voice is released)
    this.lines++;
    if (REAL && !dubOf(this.v, text)) undubbed(this.v, this.key, text, DUB ? 'babble' : 'early');
    const live = this._live();
    if (!live) { this._mutedLine(text); return; }
    const t = this.audio.ctx.currentTime;
    // P170: Voice Style Real: the line's dubbed file, when it has one (the manifest still coming: the line waits for it)
    if (REAL && DUB_URL) {
      if (!DUB && !dubSettled()) { dubManifest(); this.waiting = { text, t, dub: null }; return; }
      const D = dubOf(this.v, text);
      if (D) {
        const d = DUBS.get(D.name);
        if (d?.state === 'ready') { this._speakDub(text, D, d.buf, 0); return; }
        if (!(d?.state === 'failed' && !(Date.now() - d.failedAt > heldFor()))) { loadDub(D, this.audio.ctx.sampleRate); this.waiting = { text, t, dub: D }; return; }
        // (its file failed lately: the Expressive voice, below; a call is only read)
        if (this.opts.dubOnly) { this._note(text, 'silent', 'failed'); return; }
      }
      if (quietUndubbed()) { this._note(text, 'silent', D ? 'failed' : 'undubbed'); return; }
    }
    this._expr(text, t);
  }
  // the line in the Expressive (or Classic) voice, from its phrase bank (P170: also a dubbed line whose file failed or came late)
  _expr(text, t = this.audio.ctx.currentTime) {
    if (!modeReady()) { if (modeManifest() && !modeGone()) this.waiting = { text, t }; else this._note(text, 'silent', 'no manifest'); return; }
    const b = modeBank(this.v);
    if (!b) { this._note(text, 'silent', 'no bank'); return; }
    const e = BANKS.get(b[2] === 'x' ? 'x:' + b[0] : b[0]);
    if (e?.state === 'ready') { this._speak(text, b, e, this.opts.maxDur); return; }
    if (e?.state === 'failed' && !(Date.now() - e.failedAt > RETRY_FAILED)) { this._note(text, 'silent', 'failed'); return; }
    if (!e || e.state === 'failed') loadBank(b[0], this.audio.ctx.sampleRate, b[2]);
    this.waiting = { text, t };   // (pump: it starts once its bank is decoded)
  }
  // the voice can't be heard (muted, the audio suspended): the mouth still moves with the line's plan
  _mutedLine(text) {
    const D = dubOf(this.v, text);
    if (D) { this._note(text, 'muted', null, D.name); this._dubMouth(D, this.mt, 0); this.count += sylCount(D.words); return; }
    const meta = this.opts.meta || metaFor(text);
    const plan = planLine(this.v, text, { maxDur: this.opts.maxDur, hesitate: hesitates(this.v, text, meta), meta });
    this._note(text, 'muted');
    this._mouth(plan.syl, this.mt, this.mt);
  }
  _note(text, how, why = null, sig = null) {
    this.heard.push({ i: this.heardN++, key: this.key, text, how, why, sig });
    if (this.heard.length > 64) this.heard.shift();
  }
  // the line from its bank (ready): planned (its clauses, intentions, the metadata), its clips chosen (lineClips) and
  // scheduled at once
  _speak(text, b, e, maxDur) {
    const v = this.v, meta = this.opts.meta || metaFor(text);   // (opts.meta: the audition view's chosen intention)
    const plan = planLine(v, text, { maxDur, hesitate: hesitates(v, text, meta), meta });
    if (!plan.phrases.length) { this._note(text, 'silent', 'no words'); return; }
    const ctx = this.audio.ctx, now = ctx.currentTime;
    const T0 = Math.max(now + LEAD, this.quietAt || 0);   // (VOICE-2: never over the last line's fading tail)
    e.used = Date.now();
    const info = (b[2] === 'x' ? MAN2 : MANIFEST).banks[b[0]];
    const L = lineClips(info, b, v, text, plan, meta || {}, maxDur);
    const syl = this._play(L, b, e, info, plan, T0);
    this._note(text, b[2] === 'x' ? 'expr' : 'classic', null, L.sig);
    this.count += syl.filter((s) => !s.hum).length;
    this._mouth(syl, T0, now);
  }
  // P170: a dubbed line: its file, once, from its start (late: from where it would be, for a film's line that waited),
  // at the file's loudness gain into the voice bus; one utterance, released as the gibberish's (hush: a 25 ms fade)
  _speakDub(text, D, buf, late = 0) {
    aheadSaid(D);   // (VOICEAHEAD-2312: what is said next to it comes now)
    const ctx = this.audio.ctx, now = ctx.currentTime;
    const T0 = Math.max(now + LEAD, this.quietAt || 0);
    // (a film's line that waited for its file starts at most where its words start: never clipped into its first word)
    const off = this.opts.maxDur ? Math.min(late, D.a ?? 0) : 0;
    if (this.opts.maxDur && off > 0 && buf.duration - off < 0.6) { this._note(text, 'silent', 'late'); return; }
    const out = ctx.createGain(); out.gain.value = DUB_LEVEL * (D.gain ?? 1) * (this.v.radio ? 1.25 : 1);
    let dest = out;
    const nodes = [out];
    if (this.v.radio) {
      // (a radio voice: the band of a small speaker, as the gibberish's radio)
      const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 320; hp.Q.value = 0.7;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 0.7;
      out.connect(hp).connect(lp); dest = lp; nodes.push(hp, lp);
    }
    // (a call from where the speaker stands: the side only, as the effects' pan; the level stays a remark's)
    const sp = this.opts.at && this.audio._space?.(this.opts.at);
    if (sp && Math.abs(sp.pan) > 0.04 && ctx.createStereoPanner) { const pn = ctx.createStereoPanner(); pn.pan.value = sp.pan; dest.connect(pn); dest = pn; nodes.push(pn); }
    dest.connect(this.audio.voiceBus);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const rt = this.opts.rate || 1; if (rt !== 1) s.playbackRate.value = rt;   // (NBTIME-1612: a film's line a touch quicker)
    s.connect(out);
    s.start(T0, off);
    // (end: where its words end (the manifest's e) and a short tail, not the file's trailing silence: the box's
    //  auto-advance, a film's ring and a remark wait for the words only)
    const utt = { gain: out, srcs: [s], released: false, end: T0 + (Math.min(buf.duration, (D.e ?? buf.duration) + 0.15) - off) / rt, nodes, dub: D.name };
    this.clips.add(s);
    s.onended = () => {
      s.disconnect(); this.clips.delete(s); for (const n of utt.nodes) n.disconnect();
      if (utt.ring && this.utt === utt && !utt.released) { this.utt = null; this.v = null; this.mev.length = 0; this.audio.duck?.(false); }
    };
    this.utt = utt;
    this.played.push('el:' + D.name); if (this.played.length > 128) this.played.shift();
    this._note(text, 'real', null, D.name);
    this.count += sylCount(D.words);
    this._dubMouth(D, this.mt + (T0 - now), off, rt);
  }
  // the mouth from the file's envelope (50 ms frames): open as loud as the voice is, shut in its pauses
  _dubMouth(D, wall, off = 0, rt = 1) {
    const env = D.env || '', m = this.v.mouth ?? 1;
    for (let i = Math.floor(off / 0.05); i < env.length; i++) {
      const k = parseInt(env[i], 36);
      if (k < 12) continue;
      this.mev.push({ a: wall + (i * 0.05 - off) / rt - 0.025, d: 0.12 / rt, o: Math.pow((k - 10) / 25, 1.1) * m * 0.9, r: 0.15 });
    }
  }
  // the talking mouth: one open-and-close per syllable, as far as its vowel opens it, lips shut on m b p v w
  _mouth(syl, T0, now) {
    const wall = this.mt + (T0 - now), v = this.v;
    for (const s of syl) {
      const C = s.c && CONS[s.c];
      this.mev.push({ a: wall + s.t + s.cd * 0.5, d: Math.max(0.07, s.vd + s.cd * 0.5), o: (MOUTH_OPEN[s.vk] ?? 0.6) * (C?.lips ? 0.55 : 1) * (s.stress ? 1 : 0.88) * Math.min(1, 0.7 + 0.3 * s.amp) * v.mouth, r: MOUTH_ROUND[s.vk] ?? 0 });
    }
  }
  // the chosen clips, one after another with each clause's pause between their measured sound edges (VOICE-FLOW), one
  // playback rate for the whole line (a resident's small pitch move), so its clauses stay in one voice; one utterance
  // (one gain) for the line, released as one. Returns the syllables (the mouth), timed from T0.
  _play(L, [id, rate, set], bank, info, plan, T0) {
    const ctx = this.audio.ctx;
    const out = ctx.createGain(); out.gain.value = CLIP_LEVEL * (info.gain ?? 1) * (this.v.radio ? 1.6 : 1) * (plan.phrases[0]?.quiet ? 0.72 : 1);   // (an aside in parentheses, under the breath)
    let dest = out;
    if (this.v.radio) { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1700; bp.Q.value = 0.9; out.connect(bp); dest = bp; }
    dest.connect(this.audio.voiceBus);
    const utt = { gain: out, srcs: [], released: false, end: T0, nodes: dest === out ? [out] : [out, dest] };
    let t = 0, heard = null, gap = 0, alive = 0, last = 0;
    const syl = [];
    for (const p of L.picks) {
      const c = p.c;
      if (heard != null) t = Math.max(t, heard + gap - c.a / rate);
      const s = ctx.createBufferSource(); s.buffer = bank.buf; s.playbackRate.value = rate;
      s.connect(out);
      s.start(T0 + t, c.o, c.d);
      last = Math.max(last, t + c.d / rate);
      this.clips.add(s); alive++;
      // (the utterance's own nodes go when its last phrase has ended)
      s.onended = () => { s.disconnect(); this.clips.delete(s); if (--alive === 0) for (const n of utt.nodes) n.disconnect(); };
      utt.srcs.push(s);
      this.played.push(`${set === 'x' ? 'x:' : ''}${id}:${c.id}`); if (this.played.length > 128) this.played.shift();
      for (const [st, cd, vd, vk, c0, amp] of c.s) syl.push({ t: t + st / rate, cd: cd / rate, vd: vd / rate, vk, c: c0, amp, stress: amp > 1, hum: vk === 'm' && !c0 });
      heard = t + c.e / rate; gap = p.gap;
    }
    if (!alive) for (const n of utt.nodes) n.disconnect();
    utt.end = T0 + Math.max(t, last - 0.1) + 0.25;
    this.utt = utt;
    return syl;
  }
  // fade an utterance out and let its sources end (never revive an ended one)
  _release(u, now) {
    if (u.released) return;
    u.released = true;
    // (held where it is now, then faded: reading .value and setting it again jumped when the value read was a render
    //  quantum stale, e.g. a line released just as it began; a click)
    const g = u.gain.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(now); else g.cancelScheduledValues(now);
    g.setTargetAtTime(0, now, FADE);
    const until = now + 0.15;
    for (const s of u.srcs) { if (!s.until || s.until > until) { s.until = until; try { s.stop(until); } catch { /* not started */ } } }
  }
}
const isOffline = (ctx) => typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext;

// FACES-HANDS: whoever is speaking opens and closes their mouth with the voice's syllables (rig.speakMouth; the rig eases it
// and closes it the moment nothing drives it). Called once a frame. The speaker is the actor a dialogue line was given
// (game.say), else the one the voice's name key names ('n_zoe' -> the NPC with id 'zoe', 'n_hero' -> Twinsen): a cinematic's
// subtitles speak by key only. A radio voice has no mouth in the room.
export function driveMouth(game) {
  dubPrefetch(game);   // (VOICE-PACKS: the voice packs of the chapter about to be played, fetched ahead)
  const B = game.audio?.babble, v = B?.v;
  if (B) B.mt = game.time;
  if (B && B._rest !== banksRest()) { B._rest = banksRest(); B._nearT = 0; }   // (MEMVOICE-2312: the Voice Style chosen in play: at once, not within the second)
  // VOICE-PHRASE: once a second, the phrase banks of the family and of the people near Twinsen load ahead of their lines
  // (P163: by the name their lines are said under, def.name, where it differs from n_<id>)
  if (B && game.audio.ctx && !(game.time < (B._nearT ?? 0))) {
    B._nearT = game.time + 1;
    const h = game.hero?.pos, keys = ['n_hero', 'n_zoe', 'n_arthur'], near = [], around = [];
    const nameOf = (n) => (typeof n.def.name === 'string' && n.def.name.startsWith('n_') ? n.def.name : 'n_' + n.def.id);
    if (h) for (const n of game.npcs || []) {
      if (!n.present || !n.def?.id || !n.pos) continue;
      const d2 = n.pos.distanceToSquared?.(h);
      if (d2 < 400) keys.push(nameOf(n));
      if (!TD_OLD && d2 < 1600) { const id = voiceFor(nameOf(n))?.id; if (id) (d2 < 225 ? near : around).push(id); }
    }
    B.prepare(keys);
    dubAhead(game.story?.cur?.key, keys);   // (P170: their dubbed lines in this chapter, fetched ahead)
    if (VAHEAD) aheadNear(near, game.story?.cur?.key);
    dubNear(near, around);   // (TALKDELAY-268: the packs of the people within 15 m first, then within 40 m)
  }
  // (NARRATOR-1412: the Dino-Fly reading a sign in Twinsen's box moves nobody's mouth: the reader is not on screen)
  if (!v || v.radio || B.narr || !B.mev.length) return;
  const { o, r } = B.mouth();
  let a = game.state === 'dialog' ? game.speaker : null;
  // (OPEN-FILM: a scene's own cast, who are not the world's NPCs — the opening's harbour worker and resident — are named by
  // the scene: cine.speakers { n_worker: actor }; their mouths stayed shut while their lines were heard)
  if (!a && B.key) a = game.cine?.speakers?.[B.key] || null;
  if (!a && B.key?.startsWith('n_')) {
    const id = B.key.slice(2);
    a = id === 'hero' ? game.hero : game.npcs?.find((n) => n.def?.id === id && n.present);
  }
  a?.rig?.speakMouth?.(o, r);
}
