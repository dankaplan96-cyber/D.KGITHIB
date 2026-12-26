// DOME-209 (src/game/story/dome209.js; docs/lba-maturity/DOME-209.md): the slate islet off Citadel, the Dino-Fly's
// secret. The list's entry, Twinsen's two lines, the prize's toast. English.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  room_dome209in: 'The slate islet\'s shrine',   // (ROOMNAMES-2312: a room without a name showed its id)
  df_dome: 'Citadel: the slate islet',
  dome_tw_seen: 'From the air I saw a landing ring on the slate islet off the harbour. Nobody gets up there on foot.',
  dome_tw_door: 'No handle, no keyhole. Only the crystal.',
  dome_prize: 'The slate coffer: {k} kashes.',
  dome_p_out: 'Go Out', dome_p_touch: 'Touch',
});
