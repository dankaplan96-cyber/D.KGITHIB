// ESMERBASE-202 (the default; ?esmer202=old turns it off; docs/lba-maturity/ESMERBASE-202.md): the Esmers' old base under the mesa south-west of the
// Hacienda. A blockout: the rooms' names and four short reads (story/esmer202.js), the lid's (story/desertlife.js).
// Nothing here says why the Esmers left, who left the console on or who still comes in: open on purpose. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_esmerbase: 'The old Esmer base',
  room_esmerdorm: 'The old Esmer base, dormitory',
  room_esmerlobby: 'The old Esmer base, lift lobby',
  room_esmerhangar: 'The old Esmer base, hangar',
  dl_e202_lid: 'A square lid, sunk into the top, a cross painted on it. One quarter is torn up. A ladder goes down into the dark.',
  e202_log: 'One console still hums. Its last entry blinks: a date twelve years old, and one word nobody here can read.',
  e202_drawing: 'A chalk drawing on a locker: a round ship over a square pad, and a lamp, lit. The chalk is fresh.',
  e202_shuttle: "A round ship, on three legs. One of them's bent, and there's sand in every seam. This hasn't flown in years.",
  e202_shaft: "The launch shaft. The lid's hanging broken up there, and it's been letting the sand in. But there's a ladder up the side.",

  // ESMER-613 (?esmer613=old: none of these): the console's keys, the bulkhead's bolts, the yard's iron door. The word is
  // read by Neska (text/shops.js). Still nothing on why the Esmers left or who still comes in.
  p_e613_keys: 'Press the keys', p_e613_bolt: 'Draw the bolts',
  e613_console: 'One console still hums. Its last entry blinks: a date twelve years old, and one word nobody here can read. Under it, four worn keys: a square, a circle, a wave and a lamp.',
  e613_keys: 'Four worn keys',
  e613_k_square: 'The square', e613_k_circle: 'The circle', e613_k_wave: 'The wave', e613_k_lamp: 'The lamp',
  e613_down: 'down',
  e613_wrong: 'Click, click, clack. All three keys spring back up. The word goes on blinking.',
  e613_hint: 'That chalk drawing in the dormitory had arrows on it. Maybe the order matters.',
  e613_solved: 'The third key stays down. The word stops blinking and holds, bright and still. Under the desk a drawer clicks open: an old tea tin, fifteen kashes inside.',
  e613_tw_copy: 'Twelve years, and nobody spent the tea money. I\'ll copy the word down. Neska at the Esmer trading house might read it.',
  e613_console_done: 'The word holds, bright and still. You have it copied down.',
  e613_toast_word: 'Copied: the console\'s word',
  e613_drawing: "Somebody's chalked on this locker. A square pad, an arrow up to a round ship, then an arrow to a lamp, lit. And the chalk's fresh.",
  e613_bolt: 'Bolted from this side. The bolts are stiff, but they go. The plate slides aside on a long passage, climbing toward daylight.',
  e613_yard: 'An iron door in the wall, Esmer work. It doesn\'t give an inch: bolted from the other side.',
});
