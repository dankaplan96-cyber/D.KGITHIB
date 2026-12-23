// SPELLS-UNIQUE-2112: each spell's own use (src/game/spellsunique.js, story/spells613.js). English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- chapter 4: the shelled mites, their nest on the dig's last ramp
  su_bounce_ball: 'The ball just bounces off the crystal.',
  su_bounce_hand: "That shell won't crack. Not by hand.",
  su_c4_clear: "Their nest's gone dull. The way down is open.",
  su_c4_obj: 'Break the crystal mites at the last ramp',
  su_c4_sub: 'the ball bounces off them: the lightning',
  su_c4_ilka_mp: 'Out of magic? Drink this. Crystal water, it brings it back.',
  su_c4_mp_obj: 'Get magic from Ilka',
  su_c4_mp_sub: 'up at the rim of the dig',
  su_c4_mp_toast: 'Out of magic for the lightning. Ilka has crystal water, up at the rim.',
  su_h_mp_dir: 'The lightning needs magic.',
  su_h_mp_pl: 'Ilka, up at the rim of the dig.',
  su_h_mp_sol: 'Talk to her ({k}): her crystal water fills your magic. Then back down to the mites.',
  su_h_nest_dir: 'The crystal mites hold the last ramp down.',
  su_h_nest_pl: 'The second terrace, at the head of the last ramp.',
  su_h_nest_sol: 'Take the lightning in hand ({r}) and cast it at them ({k}). It jumps from one to the next.',
  // ---- chapter 6: the ward and the ice mites' slide
  su_ward_need: "That slide floors me. Ker'aooc's ward would turn it.",
  su_ward_turned: 'Ha. It slid right off the ward.',
  // ---- chapter 10: the ball at the shelter's straw and fan
  su_c10_ball_fire: 'The ball just scatters the sparks. It needs blowing out.',
  su_c10_ball_fan: 'One knock won\'t turn it. It wants a steady wind.',
});
