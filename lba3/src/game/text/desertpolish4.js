// DESERT-POLISH-4 (docs/world-polish.md "Desert Island"): the town from the quay to Kesh and the School's valley. Read
// lines only (no voice: the town's new people do not talk, their places are read). The Kesh phases (story/kesh.js
// lifePhase) pick a variant where there is one (story/desertlife.js keyFor).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the town's new people (no talk: their names for the map's and the tests' lists)
  n_pl_cafe: 'Marga, the café owner', n_pl_trader: 'Ruk, the bazaar trader', n_pl_fitter: 'Ottar, the fitter', n_pl_wash: 'Sefna', n_pl_pupil: 'Tiko, a pupil',
  // Baldino's old house: an honest closure that tells where he went
  dl_baldnote: "A note under the letter box's flap, in Baldino's hand: GONE TO ZEELICH WITH THE WORKSHOP. LETTERS BY THE FERRY. DO NOT TOUCH THE TELESCOPE.",
  dl_baldwin: 'Through the open shutter: a workbench under a dust sheet, a ladder up to the roof hatch, sums chalked on the wall. The last one is crossed out.',
  // the second group of graves, east of the School's door
  dl_graves2: "The old School's own graves: masters and pupils, their hats carved on the stones. Fresh sage on the newest one.",
  // the fitter's open hatch by the fountain (before the pump runs), and the fountain's pipe (after)
  dl_hatch: "An open hatch by the fountain, a pipe at the bottom, dry as a bone. On the fitter's toolbox: NO WATER TILL THE PUMP RUNS. MIND THE HOLE.",
  dl_hatch_wet: 'The hatch by the fountain is shut again, its stone reset. Wet footprints lead to the café.',
  dl_hatch_steam: 'The hatch by the fountain is open again. A note: WARM WATER IN THE PIPE. DO NOT DRINK FROM THE SPOUT.',
  dl_hatch_after: 'The hatch by the fountain is shut, its stone reset. Chalked on it: PIPE CLEARED.',
  // the washing line by the old lodging (Hanna's): bare in the drought, sheets once there is water to wash them in
  dl_line: 'A washing line between two poles. Empty: nobody washes sheets with the pump seized.',
  dl_line_wet: 'Sheets on the line, still dripping. The first wash since the pump seized.',
  dl_line_steam: 'Sheets on the line, a little grey. Somebody washed them in warm water from the oasis.',
  dl_line_after: 'Sheets on the line, drying in the sun.',
  // the practice room's line, with the pupil who waits there for his turn
  dl_practice4: 'A worn line on the floor, three clay targets on posts. A pupil keeps the tallies on the wall: the best broke all three twelve times.',
  // the old town's boundary: where Port Ludo's warm paving meets Kesh's grey
  dl_kerb: "A kerb of old red stone across the street. Port Ludo's paving ends here; Kesh's grey begins.",
});
