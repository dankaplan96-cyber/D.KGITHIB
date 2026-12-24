// TITLE-2412: the star map's title: the Credits page and the short fan-project line (the whole small print is the
// Credits page's: i18n.js disclaimer, voice_credit, title_sub, word for word).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  t24_credits: 'Credits',
  t24_fan: 'An unofficial, non-commercial fan project',
});
