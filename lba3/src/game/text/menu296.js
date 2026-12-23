// MENU-296 (the user, 2.12, deciding MENU-295): the words of the one-page Settings, its More settings fold, the
// device rows on the Controls screen, the Auto chips on Movement and Camera, the master Volume, the Graphics Auto line
// in plain words, the performance overlay's switch and the three-question Quick Setup (src/game/menu296.js).
// `?menu296=old`: none of it is used.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)
import { old613 } from '../text613.js';   // (TEXT-613: ?text613=old puts the old lines back)

Object.assign(STR.en, {
  m296_keys: 'Keys and buttons',
  m296_more: 'More settings',
  m296_g_dialogue: 'Dialogue and sound', m296_g_comfort: 'Comfort', m296_g_picture: 'Picture',
  m296_volume: 'Volume',
  m296_h_volume: 'Music, voices and effects together. Each has its own level under More settings.',
  m296_h_keys: 'Every key and gamepad button, and the mouse and stick settings.',
  // Movement and Camera on Auto: what each device gets, and what is in use now ({now}: the chip's own name)
  m296_h_mv_auto: 'Follows the device: Classic with the keyboard, Modern with a gamepad. Now: {now}.',
  m296_h_cam_auto: 'Follows the device: Follow with the keyboard, Free with a gamepad. Now: {now}.',
  // Graphics on Auto, in plain words (never a profile's own name)
  m296_q_auto: 'Auto: chosen for this computer in the first minute or so of play to hold {f} fps, then kept.',
  m296_q_now_high: 'Now: high detail.', m296_q_now_medium: 'Now: medium detail.', m296_q_now_low: 'Now: low detail.',
  m296_q_settling: 'Still adjusting.',
  // the performance overlay (F9): off for players, a switch for testers
  // STUTTER-2212: the stutter recorder (src/engine/stutterlog.js)
  st_label: 'Stutter Recorder', st_savelabel: 'Stutter Record', st_go: 'Save',
  st_h_off: 'Turn it on, play as usual, and press F8 each time you feel a stutter. It notes the long frames and what the game was doing at that moment.',
  st_h_on: 'Recording. Press F8 each time you feel a stutter. Save it here before you close the game.',
  st_h_save: 'Shows what was recorded and saves it as a file in Downloads. Nothing is sent anywhere.',
  st_sign: '● Recording · F8: a stutter', st_marked: '● Marked', st_none: 'Nothing recorded yet.', st_saved: 'Saved in Downloads.',
  m296_camret: 'Camera returns behind you',   // (PADCAM-2312)
  m296_h_camret: 'As you walk, the view comes round behind you by itself. The right stick always takes over.',
  m296_perf: 'Performance Overlay', m296_perf_off: 'Off', m296_perf_on: 'On',
  m296_h_perf_off: 'For testing. Turn it on to show frame times; then F9 shows or hides them.',
  m296_h_perf_on: 'Frame times in the top-left corner. F9 shows or hides them.',
  // the Controls screen: the selected device row's line
  m296_ct_tune: 'Camera and stick settings',
  // Quick Setup's three questions
  m296_su_tsz_h: 'Dialogue, subtitles, goals and messages. Lines move on by themselves; change that in Settings, More settings.',
  m296_su_set_h: 'Choose camera, movement and text size again.', o613_m296_su_set_h: 'Camera, movement and text size in one place, with what each choice does.',
  m296_su_lang: 'Language',
});
old613();
