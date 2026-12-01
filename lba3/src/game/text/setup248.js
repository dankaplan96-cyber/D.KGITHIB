// SETUP-248 (P248, the user 30.11): the Quick Setup screen's words (src/game/setup248.js). Off by default: ?setup248=1.
// {k} / {l} / {r}: a key cap or a pad glyph, as the device chosen on the screen shows it.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  su_title: 'Quick Setup',
  su_sub_first: 'Choose how you want to play. You can change all of this later in Settings.',
  su_sub: 'The main choices, and what each one does.',
  su_lang_h: 'Only the text on screen changes. The voices stay as they are.',
  su_tsz_h: 'Dialogue, subtitles, goals and messages. This screen shows the size.',
  su_dev: 'Device', su_dev_kbd: 'Keyboard + mouse', su_dev_pad: 'Gamepad',
  su_dev_kbd_h: 'Hints show your keys. Menu: {k}',
  su_dev_pad_h: 'Hints show your gamepad\'s buttons. Menu: {k}',
  su_mv_classic_h: 'Up walks where Twinsen faces. Left and right turn him.',
  su_mv_modern_h: 'He walks the way you push, as the camera sees it.',
  su_move_keys: 'Move: {k}',
  su_cam_follow_h: 'Stays behind Twinsen and turns with him.',
  su_cam_lba_h: 'Set views for each place, as in LBA2.',
  su_cam_free_pad_h: 'You turn it with {k}.',
  su_cam_free_kbd_h: 'You turn it: right-drag or {l} / {r}.',
  su_cd_h: 'How close the Follow camera stays, and the view in big rooms.',
  su_defaults: 'Use Defaults', su_start: 'Start', su_done: 'Done',
  // Settings: the way back to this screen (a button beside Back), and its line under the panel
  su_set: 'Quick Setup', su_set_h: 'Camera, movement and device in one place, with what each choice does.',
});
