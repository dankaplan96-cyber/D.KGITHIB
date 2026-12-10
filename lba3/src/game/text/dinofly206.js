// DINOFLY-206 (src/game/dinofly206.js, src/game/story/dinofly206.js; docs/lba-maturity/DINOFLY-206.md): the Dino-Fly's
// played flight, ?dinofly206=1 only. The prompts, the perches, the flight's strip and score card, Baldino's harness in
// chapter 10, Twinsen's line after the first flight. English.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  p_dfly: 'Fly',
  p_dfcall: 'Call the Dino-Fly',
  df_title: 'The Dino-Fly: where to?',
  df_citadel: 'Citadel: the garden',
  df_desert: 'Desert Island: the glider field',
  df_hamalayi: 'The Hamalayi: the foothills',
  df_principal: 'Principal Island',
  df_busy: 'Not in the middle of a fight.',
  mp_dfly: 'Dino-Fly perch',
  // the flight's strip (not spoken)
  df_hint: '{lr} steer · {up} beat the wings and climb · {down} dive · hold {skip} to skip',
  df_wings: 'Wings',
  df_low: 'Tired wings: glide to the warm air',
  df_seen_x: 'Below: the X on Bald Mountain',
  df_card: 'Landed',
  df_score: 'Cloud flowers: {n} of {m}',
  df_best: 'Best on this way: {b} of {m}',
  df_perfect: 'Every flower! Baldino pays {k} kashes.',
  df_perfect_again: 'Every flower, again.',
  df_x_card: 'You saw the X on Bald Mountain.',
  df_prize: 'A perfect flight: {k} kashes from Baldino.',
  // chapter 10: Baldino's harness (spoken)
  df_bal_open: "And your Dino-Fly: I made him a harness from Hesk's spare glider parts. I'll meet you in your garden on Citadel.", o613_df_bal_open: "One more thing. I made your Dino-Fly a harness from Hesk's spare glider parts. I'll meet you in your garden on Citadel.",
  df_sub: 'Optional: Baldino waits in your garden with a harness',
  df_bal_1: "There you are. Spare wings from the glider, strapped on. He didn't even snap at me.",
  df_tw_1: "He hasn't flown in twelve years.",
  df_bal_2: 'Then he is overdue. Beat the wings to climb, glide to rest them. Warm air over the sea lifts you for free.', o613_df_bal_2: 'Then he is overdue. Beat the wings to climb, glide to rest them. Warm air over the sea lifts you for free.' /* (TEXT-613: the Hebrew changed, the English as it was) */,
  df_bal_3: "And catch a cloud flower or two. Nobody's caught them all yet.",
  df_ready: '(The Dino-Fly stamps, spreads his new wings and looks at the sky.)',
  df_tw_land: 'He remembered every wingbeat.',
  // DUBALL-271: the Dino-Fly's own words at the harness and after a landing (spoken, his voice)
  df_dino_ready: 'Twelve years on the ground. Hold on tight, Twinsen. I may have forgotten how to stop.',
  df_dino_land: 'Ha. My wings remember. My knees will complain tomorrow.',
  df_tw_self: 'Baldino\'s harness still fits. Ready, old friend?',
});
old613();
