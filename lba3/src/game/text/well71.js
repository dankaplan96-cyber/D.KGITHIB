// WELL-71 (docs/lba-maturity/WELL-71-SPEC.md): the well's bottom, "Where Does the Water Go?" (story/well71.js). Few words:
// the water, the wheel and the tick are told by what they do. English only (the Hebrew: text/he/well71.js).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  w71_bucket: '(The water dragged the bucket under that arch. Something clanged on the other side.)',
  w71_lifted: "(The water came back and set me on the ledge. Next time I go while it's low.)",
  w71_wheel: '(There is the bucket. Jammed in a little waterwheel.)',
  w71_lean: '(Every crystal down here leans toward that pipe when the pump runs. Someone up there is drawing the water.)',
  w71_tick: "(It won't let me by. I'll lure it into the current, then try the ball while it's stuck.)",
  w71_nudge_ball: 'Ready the magic ball ({ball})',
  w71_boss_name: 'Strainer Tick',
  // TICK-302: the way, told again while the fight is hard (story/well71.js tickHints)
  w71_hint_current: 'Tip: wait for the water to run, and stand so the channel is between you. When it charges through the water, the current pins it to the grate.',
  w71_hint_clasp: "It's stuck! Throw the magic ball ({ball}) at the glowing clasp on its back.",
  // NODE-308: after two throws in the recess that woke no crystal (story/well71.js aimStep)
  w71_aim_hint: 'Face a dark crystal straight on, then throw the magic ball ({ball}).',
});
