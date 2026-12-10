// MAGIC-1 (../townreact613.js, docs/lba-maturity/MAGIC-613-BUILD.md): what a resident says over its head when the magic
// ball bounces close to it, when Twinsen punches or kicks right by it in Aggressive mode, or creeps up behind it in
// Discreet mode. By kind (a child, the old folk, the others: townbusy.js KIDS, OLD), as the bump lines; spoken (overhead
// remarks, the residents' own voices; dub-lines.json `shared`).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the ball lands close
  mg_ball_kid_0: "Whoa! Do it again! No, wait, not at me!",
  mg_ball_kid_1: "Is that the magic ball? Can I have a go?",
  mg_ball_kid_2: "Missed me! Were you aiming at me?",
  mg_ball_adult_0: "Yikes! That thing bounces higher than the ferry prices.",
  mg_ball_adult_1: "Careful with that ball, Twinsen! I've only got the one head.",
  mg_ball_adult_2: "Throw it at the troopers, not the neighbours!",
  mg_ball_old_0: "Goodness! In my day, balls stayed on the ground.",
  mg_ball_old_1: "Ooh, my heart. The other way next time, dear.",
  mg_ball_old_2: "I ducked! Did you see that? Still got it.",
  // a punch or a kick right by them
  mg_strike_kid_0: "Whoa! Teach me that one!",
  mg_strike_kid_1: "Hey! I didn't do it! Whatever it was.",
  mg_strike_adult_0: "Easy! I'm on your side, remember?",
  mg_strike_adult_1: "Save the fists for the bad guys, hero.",
  mg_strike_adult_2: "Whoa! I'll pay the water bill, I promise!",
  mg_strike_old_0: "Mercy! My knees don't dodge like they used to.",
  mg_strike_old_1: "Hmph. In my day we settled things over a nice cup of tea.",
  // crept up on from behind
  mg_sneak_0: "Hm?",
  mg_sneak_1: "Hm? Oh. Only you, Twinsen.",
  mg_sneak_2: "Who's there? Oh! Don't do that.",
});
