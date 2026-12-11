// DIALS-613 and CLOSEUP-613 (FLOW-613 wave 6; src/game/dials613.js, src/game/closeup613.js): the lamp room's dials made
// readable, and the close-up screen. English; the Hebrew in he/dials613.js. The cu613_ keys are on screen only; the
// p207_mark_*d lines are Zoé's, spoken (tools/voices/dub-lines.json `lines`).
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
  // Zoé reading a keeper's mark, plainly (spoken; ?dials613=old: PUZZLES-207's p207_mark_1-3)
  p207_mark_1d: 'One stroke: the sunrise. So dial one is the sun.',
  p207_mark_2d: 'Two strokes: the sea. So dial two is the wave.',
  p207_mark_3d: 'Three strokes: the open sky, where the stars come out. So dial three is the star.',
});
