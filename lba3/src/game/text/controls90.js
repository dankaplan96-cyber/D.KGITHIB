// ORDER-90 (docs/lba-maturity/CONTROLS-90.md): connecting a gamepad (its toast, the line on the Controls page, the
// pause when it is lost), its rebinding and its test strip, Vibration. {a} / {b}: the pad's own glyphs.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  pad_conn_toast: 'Controller connected: {name}',
  pad_lost_toast: 'Controller disconnected',
  pad_lost_pause: 'Controller disconnected: reconnect it, or press a key to go on with the keyboard.',
  pad_conn: 'Connected: {name} ({fam} buttons)',
  pf_xbox: 'Xbox', pf_ps: 'PlayStation', pf_generic: 'standard',
  pad_none: 'No controller yet. Connected one by Bluetooth or USB? Press any button on it: the browser shows a controller only after its first press.',
  ct_pad_hint2: 'Pick an action, then press its new button on the controller. The d-pad or Esc cancels. Menus take {a} and {b}; on this page {m} goes back.',
  ct_p_beh_s: 'behaviours',
  pad_hold_beh: 'hold {lt}: the behaviour menu',
  ct_tabs_pad: 'The other device: the tabs at the end of the list ({k} from the first row).',
  pr_wait: 'Press a button…',
  pr_set: '{a}: {k}',
  pr_swap: '{a} and {b} swapped buttons',
  pr_cancel: 'Nothing changed',
  pr_reset: "The controller's buttons are back to the defaults",
  pt_title: 'Test your buttons:', pt_move: 'Move', pt_cam: 'Camera', pt_beh: 'Behaviours',
  // (CTL613, a tester, 6.12: "the controls screen with the gamepad is too cluttered", then "too much of a list"): the
  //  controller's drawing is the page, each button's action beside it; the list opens only to change buttons
  ct_pad_hint4: 'Press a button to see what it does. {m} goes back.',
  ct_pad_hint3: 'Pick an action, then press its new button. The d-pad cancels.',
  ct_pad_edit: 'Change Buttons', ct_pad_done: 'Done',
  ct_p_behs: 'Behaviours: ↑ {n} · → {a} · ↓ {g} · ← {d}',
  ct_p_dpad: 'Behaviours',
  ct_p_dpad4: '↑ {n} · → {a} · ↓ {g} · ← {d}',
  pad_rumble: 'Vibration',
  set_h_rumble: 'A short rumble on the controller when Twinsen is hit (where the browser can).',
});
