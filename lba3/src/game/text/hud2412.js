// HUD-2412 (quickbar2412.js): the settings' names and lines for the play HUD that is on from the start, and the six
// places' row on the two key pages. The names replace the old ones only while the new HUD is on (?hud2412=old).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  hud24_modern: 'On screen', hud24_lba: 'Clean',
  set_h_hud24_modern: 'Life, magic, money, what is in your hand and your spells and items stay on screen.',
  set_h_hud24_lba: 'Life and magic appear only when they change. The spell and item keys still work.',
  mm_off: 'Off', set_h_mm_hud24: 'Shown when HUD is On screen.', set_h_mm24: 'A small round map of the place, at the lower right.',
  // how a spell or an item is used ({q} its key), in place of the lines of the same name without q24_
  q24_p190_how_lightning: 'Lightning: {q} casts it at what you aim at',
  q24_sp_c4_toast_mites: 'Lightning: {q} at a mite. It jumps to two more nearby.',
  q24_sp_how_wind: 'Wind Gust: {q} blows at whatever is in front of you',
  q24_sp_l_toast_ridge: 'A narrow ridge, and mites on it. Wind Gust ({q}) pushes them back.',
  q24_p190_how_protect: 'Protection: {q} when a fight gets hard',
  q24_p190_how_conch: 'Conch: {q} blows it',
  q24_p190_how_lantern: 'Lantern: {q} lights it in dark places',
  q24_p190_how_penguin: 'Penguin: {q} sets one down, on level, open ground',
  q24_far: 'Nobody close enough for the lightning',
  q24_touch: '{n}: tap it at the bottom of the screen',
  q24_card: 'In play, {q} uses it at once.', q24_card_touch: 'In play, tap it at the bottom of the screen.',
  ct_quick: 'Spells and items: lightning, wind, protection, conch, lantern, penguin',
  ct_p_quick: 'Hold, then ↑ → ↓ ← {x} {y}: lightning, wind, protection, conch, lantern, penguin',
});
