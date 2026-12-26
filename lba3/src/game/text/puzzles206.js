// PUZZLES-206 (docs/lba-maturity/PUZZLES-206A.md; ?puzzles206=1, src/game/puzzles206.js): the lines of the two replaced
// beats. Chapter 1: the well's rusted lid gives at the hinge that squeaks (story/prologue.js). Chapter 2: three old
// targets under the Whispering Cliffs; a gust shows which one is still tied to the stones (story/cliffs206.js). New keys
// only; the old route's lines are untouched. Every spoken line here needs dubbing.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- chapter 1: the rusted lid (spoken)
  p206_lid_squeak: "One hinge squeaked when I pulled. The other one didn't budge.",
  p206_lid_tug: 'Still stuck. And that same hinge squeaks again.',
  p206_lid_miss1: "Solid. That side hasn't moved in years.",
  p206_lid_miss2: "The squeaky hinge is the weak one. I'll kick there.",
  p206_lid_floor: 'That shook the weak hinge loose.',
  p206_gil_hinge: 'Not just anywhere! Kick the one that complains. Works on pipes.',
  // (not spoken: the journal, the keys' toast)
  p206_j_lid: 'The lid is rusted to the rim. One hinge squeaks when I pull. Gilbert swears by a kick.',
  p206_nudge_kick: "Aggressive ({b}), then {k} by the lid's weak spot",

  // ---- chapter 2: the Whispering Cliffs' old targets (spoken)
  p206_mira_map: ["I've marked them on your holomap. And mind the cliffs!", "Doran's grandad said the stones stand up if you hit the right old target. He never said which."],
  p206_cl_arrive: "Three old targets. Which one did Doran's grandad mean?",
  p206_cl_gust: "The wind's whispering in the rock. And something's grinding, under the edge.",
  p206_cl_dud1: "Hollow. That one's just an old board.",
  p206_cl_dud2: "Nothing. The rope's rotted through. So which one tugs when the wind blows?",
  p206_cl_dud3: "That one jumped with the wind. So it's still tied to something.",
  p206_cl_look_live: "An old target. This one's rope is tight, and it runs down into the rock.",
  p206_cl_look_dead: "An old target. The rope's hanging loose. Rotted right through.",
  // (not spoken: the objective's line)
  p206_valve_cliff: 'The Whispering Cliffs (the right old target)',
});
