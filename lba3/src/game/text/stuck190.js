// STUCK-190 (docs/lba-maturity/STUCK-190.md): a pilot tester's stuck points, fixed game-wide by kind: second and third
// hints where a puzzle had one, usage lines for the tools, "not yet" looks at things out of reach, what breaks a
// breakable. New keys only (the chapter 1–4 lines are DIALOGUE-181's). Short, plain lines in the speaker's voice; the
// toasts are Twinsen's (or Zoé's) own thought. No key names in spoken lines (the toasts carry the keys).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- B: second and third hints
  // the lighthouse's signal (Zoé), a second wrong try
  p190_c2_mic2: 'Three dials, three words. The first dial the sun, the next the wave, the last the star.',
  // the dig gate's keypad, from the second wrong code
  p190_c4_code2: "Wrong code. The last page of Ilka's notebook has it: 4 · 1 · 7.",
  p190_c4_code2n: "Wrong code. Ilka wrote it down somewhere. Her notebook, on her desk at the post.",
  // the temple door's discs, from the third cold one
  p190_c4_cold3: 'Cold again. Only the discs with crystals on them. Leave the bare ones.',
  // the hangar's roof hatch (chapter 5)
  p190_c5_hatch1: 'That roof hatch must open from up there somewhere. Too high for my hands. Not for the ball.',
  p190_c5_hatch2: 'Two red switches on the gantry. The one right over the glider: one good throw.',
  // Mira's valve room (chapter 14)
  p190_c10_valves2: 'Each valve lifts two needles. One needle too high? Shut a valve that feeds it.',
  p190_c10_valves3: 'The fourth valve only floods the fortress. Leave it shut, and open the other three.',

  // ---- C: how to use a tool, once, as it is gained (story/arsenal.js howOnce)
  p190_how_blowgun: 'Blowgun: {r} until it is in your hand (or hold {w}: the wheel). {k}: fire a dart',
  p190_how_blowtron: 'Blowtron: {r} until it is in your hand (or hold {w}: the wheel). {k}: fire',
  p190_how_laser: 'Esmer Laser: {r} until it is in your hand (or hold {w}: the wheel). {k}: shoot',
  p190_how_lightning: 'Lightning: {r} until it is in your hand (or hold {w}: the wheel). {k}: cast it at what you aim at',
  p190_how_protect: 'Protection: use it from the inventory ({i}) when a fight gets hard',
  p190_how_conch: 'Conch: use it from the inventory ({i}) to blow it',
  p190_how_lantern: 'Lantern: use it from the inventory ({i}) to light it in dark places',
  p190_how_jar: "Brosk's jar: walk up to the oasis water, anywhere along its edge, and press {e} to fill it",
  p190_how_shovel: 'Shovel: {e} at a sand drift digs through it',
  p190_how_penguin: 'Penguin: use it from the inventory ({i}) on level, open ground to set one down',
});
