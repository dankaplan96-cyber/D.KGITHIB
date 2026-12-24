// HUD-2412 (quickbar2412.js): the settings' names and lines for the play HUD that is on from the start, and the six
// places' row on the two key pages. The names replace the old ones only while the new HUD is on (?hud2412=old).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  hud24_modern: 'On screen', hud24_lba: 'Clean',
  set_h_hud24_modern: 'Life, magic, money, what is in your hand and your spells and items stay on screen.',
  set_h_hud24_lba: 'Life and magic appear only when they change. The spell and item keys still work.',
  mm_off: 'Off', set_h_mm_hud24: 'Shown when HUD is On screen.',
  ct_quick: 'Spells and items: lightning, wind, protection, conch, lantern, penguin',
  ct_p_quick: 'Hold, then ↑ → ↓ ← {x} {y}: lightning, wind, protection, conch, lantern, penguin',
});
