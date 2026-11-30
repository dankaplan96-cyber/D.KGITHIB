// PUZZLES-207 (docs/lba-maturity/PUZZLES-207.md; ?puzzles207=1, src/game/puzzles207.js): the lines of the two replaced
// steps. Chapter 3: Baldino's call breaks up; Zoé reads the old keeper's marks in the lamp room (story/chapter2.js).
// Chapter 9: Nara stamps once shown something off the drill itself, the carbon of test 14 (story/council.js). New keys
// only; the old route's lines are untouched. Every spoken line here needs dubbing.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- chapter 3: the lighthouse, the old keeper's marks
  p207_radio_cut: 'Zoé, can you hear me? The dials go in order, first... the old keeper... (static)',
  p207_zoe_cut: "Baldino? He's gone. The old keeper... he must have marked the order somewhere in here.",
  p207_zoe_glint: "Hang on. Something's painted under that window.",
  p207_mark_1: "One stroke, painted under this window. It looks out where the sun comes up: the keeper's first look of the day.",
  p207_mark_2: 'Two strokes. Right below, the sea rolls in on the rocks, wave after wave.',
  p207_mark_3: "Three strokes. Nothing out this way but open sky. When the lamp is lit, that's where the stars come out.",
  p207_sub_marks: "The old keeper's marks ({n}/3)",
  // ---- chapter 9: Nara's stamp, for something off the drill
  p207_nara_want: "Words, Twinsen. The project has words too, and nicer ones. Show me something off the drill itself, something the crews would know, and you'll have my flower.",
  p207_nara_wait: "Something off the drill, Twinsen. Then you'll have my flower.",
  p207_nara_no: "That won't mean a thing to the crews. Something off the drill itself.",
  p207_tw_think: 'Off the drill itself... I had my hands on its test stand, on Desert Island.',
  p207_tw_show: "This came off the recorder at the bore's test stand. The top trace is the drill stopping. The bottom one is the ground, after it stopped.",
  p207_nara_yes: 'Three, a rest, three more... The crews talk about a knock in the ground between shifts, and the foremen call it settling. Give me that petition.',
  p207_m_title: 'Show Nara',
  p207_m_none: 'Nothing yet',
  p207_how_strip: 'Talk to Nara and show her the carbon of test 14.',
});
