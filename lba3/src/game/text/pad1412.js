// PAD-1412 (the owner, 14.12, an Xbox pad: "B should be interaction and A jump, separately"): the Gamepad tab's rows
// and names for the new layout (A the behaviour action only, B interact, RB dodge, R3 lock-on and the switch, X the
// weapon in hand or the fists with the ball, Y the ball), and Lock-on's line for a pad. `?pad1412=old` shows the old
// rows (controls157.js, common.js).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  ct_p_a1412: 'Behaviour action: jump, strike, hide',
  ct_p_x1412: 'Attack with the weapon in hand (the ball in hand: punch and kick)',
  ct_p_r31412: 'Lock on, next target (nothing to lock: recenter)',
  kb_lockon1412: 'Lock On / Switch',
  set_h_lm_toggle1412: '{k} locks onto a target. Press it again for the next one, or to let go when there is no other; hold it to let go.',
  set_h_lm_hold1412: 'Stays locked onto a target while {k} is held. Let go and press it again at once for the next one.',
});
