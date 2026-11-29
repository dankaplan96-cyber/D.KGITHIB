// CONTROLS-157 (P157, docs/lba-maturity/CONTROLS-157.md): each device's camera tuning in Settings → Controls →
// Advanced, the controls page's two layouts (keyboard + mouse, gamepad), the sticks' names in the pad's glyphs.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  pad_ls: 'Left stick', pad_rs: 'Right stick',
  // Settings → Controls → Advanced: a heading per device ({u}: "in use" beside the device in use)
  set_grp_kbd: 'Keyboard + mouse', set_grp_pad: 'Gamepad', set_grp_use: 'in use',
  kb_cam_sens: 'Mouse Camera Speed', kb_invert: 'Mouse Invert',
  pad_cam_sens: 'Stick Camera Speed', pad_invert: 'Stick Invert', pad_dead: 'Stick Dead Zone', pad_glyphs: 'Button Names',
  inv_off: 'Off', inv_y: 'Up/Down', inv_x: 'Left/Right', inv_xy: 'Both',
  pg_auto: 'Auto', pg_xbox: 'A B X Y', pg_ps: '✕ ○ □ △',
  set_h_kbsens: 'How fast a mouse drag and {l} / {r} turn the Free camera.',
  set_h_kbinv: 'Turns the mouse drag the other way, for the Free camera.',
  set_h_padsens: 'How fast the right stick turns the Free camera.',
  set_h_padinv: 'Turns the right stick the other way, for the Free camera.',
  set_h_dead: 'How far a stick moves before it counts. Larger stops a worn stick drifting.',
  set_h_pg_auto: 'Named as on your gamepad: shapes on a PlayStation pad, letters on others.',
  set_h_pg_xbox: 'Buttons named A, B, X and Y.',
  set_h_pg_ps: 'Buttons named ✕, ○, □ and △.',
  // the controls page: one layout per device, a tab each
  ct_tab_kbd: 'Keyboard + mouse', ct_tab_pad: 'Gamepad', ct_tabs_k: '{k}: other device',
  ct_pad_hint: 'The buttons are fixed. Stick speed, invert and dead zone: Settings, Controls, Advanced.',
  ct_p_beh: 'Behaviour: {b}', ct_p_a: 'Behaviour action; talk or use when something is in reach',
  ct_p_lt: 'Holomap (before the Magic Ball: behaviour menu)', ct_p_r3: 'Next target (nothing focused: recenter)',
  ct_p_menus: 'Menus: move, confirm, back',
  ct_p_move: 'Move', ct_p_cam: 'Turn the camera',
});
