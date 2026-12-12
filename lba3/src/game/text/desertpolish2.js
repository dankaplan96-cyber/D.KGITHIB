// DESERT-POLISH-2 (docs/world-polish.md "Desert Island"): the dorm garden behind the pool bridge, the Hacienda's
// telescope, Temple-Park's old ticket kiosk. Read lines only (no voice). The Kesh phases (story/kesh.js lifePhase) pick
// the _dry variant where there is one (story/desertlife.js keyFor).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  dl_garden: "The pupils' garden. A name is chalked on each bed's kerb; the north bed is nothing but mint.",
  dl_garden_dry: "The pupils' garden. A name is chalked on each bed's kerb. In the drought they water it one cup at a time.",
  dl_scope: "The Hacienda's old telescope, still trained on the islet across the strait. Through it: rock, gulls, and nobody.",
  dl_kiosk: 'Port Ludo\'s ticket kiosk for Temple-Park. TOURS EVERY HOUR, painted over: CLOSED BY ORDER OF THE PROJECT.',
});
