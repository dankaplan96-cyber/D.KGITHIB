// DIALS-613 and CLOSEUP-613 (FLOW-613 wave 6; src/game/dials613.js, src/game/closeup613.js): the lamp room's dials made
// readable, and the close-up screen. English; the Hebrew in he/dials613.js. The cu613_ keys are on screen only; the
// lg613_zoe_* lines are Zoé's, spoken (tools/voices/dub-lines.json `lines`). LOGBOOK-613: the keeper's log on his desk
// holds the order (the window marks and their p207_mark_*d lines are gone; ?dials613=old: PUZZLES-207's windows).
import { STR } from '../i18n.js';
import '../he-text.js';

Object.assign(STR.en, {
  // the close-up (on screen)
  cu613_title_c2: "Set the dials in the keeper's order, then broadcast",
  cu613_title_c2b: "Set the dials in Baldino's order, then broadcast",
  cu613_title_c10: "Set the dials to Zoé's warning. Arthur watches the needle",
  cu613_map: 'Window 1 = dial 1, window 2 = dial 2, window 3 = dial 3',
  cu613_clue: 'Window {n}: the {sym}',
  cu613_ready: 'All three are right.',
  cu613_broadcast: 'Broadcast',
  cu613_close: 'Close',
  cu613_ctrl_kbd: '← → pick a dial    {k} turn it    Esc close',
  cu613_ctrl_pad: '◀ ▶ pick a dial    A turn it    B close',
  cu613_sub_dials: 'Dials in the order',
  cu613_sub_mic: 'Now press Broadcast at the microphone',
  cu613_ctrl_touch: 'Tap a dial to turn it    ✕ close',
  cu613_ctrl_page_kbd: '{k} or Esc close',
  cu613_ctrl_page_pad: 'A or B close',
  cu613_ctrl_page_touch: 'Tap to close',
  // LOGBOOK-613: the keeper's log (the prompt, its page, the dial close-up's clue, the objective, the Hint; on screen)
  lg613_read: 'Read',
  lg613_title: "The old keeper's log",
  lg613_page_title: 'Warning signal',
  lg613_page_foot: "The transmitter's dials, left to right",
  lg613_clue: '{n}: the {sym}',
  lg613_map: "The log's rows 1, 2, 3 = the dials, left to right",
  lg613_unread: "Read the keeper's log on the desk",
  lg613_sub_log: "The keeper's log",
  lg613_lamp_dir: 'Baldino\'s call broke off at "the old keeper". The old keeper wrote the warning down.',
  lg613_lamp_pl: 'His logbook lies open on his desk by the west wall. Read it ({k}): the warning is written there.',
  lg613_lamp_sol: 'The log says {a}, {b}, {c}. Left dial (green rim) to the {a}, middle dial (gold rim) to the {b}, right dial (red rim) to the {c}. Then press Broadcast at the microphone ({k}).',
  // Zoé (spoken)
  lg613_zoe_log: 'His log: sun, wave, star. Dials one, two, three, left to right.',
  lg613_zoe_glint: "Hang on. His logbook's lying open on the desk.",
});
