// P182 (docs/lba-maturity/PUZZLES-182.md): the hints added to four puzzles a pilot tester could not solve: the boarded
// coal chute in the house cellar (story/arsenal.js), Arthur's boat against Lulu's (story/wave4.js), Tali's third game
// (story/offwall.js), Baldino's lilac tins and the Esmer line (story/wave5.js, story/kit2b.js, story/arsenal.js).
// New keys only (the chapter 1–4 lines are another pass's). English only; short, plain lines; no key names in spoken
// lines (the toasts carry the keys).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  // ---- the cellar's boarded coal chute: after a punch that only thuds
  p182_boards_fist: 'Ow. My knuckles lose that one. The Wannie miners had gloves made for punching rock. One of those would do it.',
  p182_boards_glove: "Not with bare knuckles. That's what my Wannie glove is for.",
  p182_j_boards: "The cellar's boarded coal chute: fists won't do. A Wannie miner's glove, made for punching rock, would",
  p182_j_boards_glove: "The cellar's boarded coal chute: put the Wannie glove on and punch it",

  // ---- Arthur's boat: where to look after the first race; the keel on and the sail never set; a plainer word
  p182_tw_lookhers: "Her boat's up on the rim now. I want a closer look at what's under it.",
  p182_ar_trim: "It's not tipping! But it still won't go straight!",
  p182_tw_trim: "The weight works. Now the sail. It's still set the way Arthur left it.",
  p182_tw_plain: 'Pulled in tight, it turns. Let all the way out, it flaps. Somewhere in between, then.',

  // ---- Tali's third game: the second, plainer word
  p182_ow_c3_hint2: 'Past the end of the board, off the wall. Joss gave up after a day.',
  p182_ow_c3_think: "That gap is thinner than a kash. But her board stops a ball just as well as the wall does.",
  p182_ow_c3b_hint2: 'Over by the slope, with the bell between you and my board. Aim just beside the bell, at the board.',

  // ---- Baldino's lilac tins, before the hop-pack; the Esmer line cast at one; Baldino asked; his test step
  p182_tin_low: "A lilac tin on top of the rock, in Baldino's colour. Too high to jump, and nothing up there for a line to hold. Baldino might know how it got up there.",
  p182_toast_tintied: 'The cord slips off: the tin is wired down. Free it from up there', o613_p182_toast_tintied: 'The cord slips off: the tin is wired down. Someone has to go up there',
  p182_bal_tin: "My lilac tins? Bits of my first flying prototype. Leave them up there till the new one's ready: then you can fetch them yourself.",
  p182_step_nopack: "No ladder, no handholds. Whatever Baldino is testing, it isn't my climbing.",

  // ---- the Esmer line: the tip at the purchase when Nara is away (her card by the jar)
  p182_line_note: 'A card by the jar, in Nara\'s hand: LINES STICK TO CORD RINGS. TRY THE OLD CLOUD CANAL. - N.',
});
old613();
