// DESERT-POLISH-3 (docs/world-polish.md "Desert Island"): Temple Park's old well in section 67, its kiosk while the
// Project holds the island and after it has gone (the research post's own board reads CLOSED from 'after' on), the
// Hacienda's guest wing as it looks (DESERT-POLISH-2's ladder and planks; ?desertpolish2=old keeps d73_guest). Read lines only (no
// voice). The Kesh phases (story/kesh.js lifePhase) pick a variant where there is one (story/desertlife.js keyFor).
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  dl_kiosk3_dry: 'Port Ludo\'s ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORDER OF THE PROJECT.',
  dl_kiosk3_wet: 'Port Ludo\'s ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORDER OF THE PROJECT.',
  dl_kiosk3_steam: 'Port Ludo\'s ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORDER OF THE PROJECT.',
  dl_kiosk3: 'Port Ludo\'s ticket kiosk for Temple Park. The Project\'s notice is torn off; under it the old paint shows again: TOURS EVERY HOUR.',
  dl_kiosk3_home: 'Port Ludo\'s ticket kiosk for Temple Park. Chalked on the boards: TOURS AGAIN SOON. ASK AT THE HACIENDA.',
  dl_guestwing: "The Hacienda's guest wing. The rooms are under repair: new planks, a ladder at the window. The bar next door is open.",
  dl_lighthouse: 'Port Ludo\'s lighthouse. The door is barred and padlocked; the keeper\'s card beside it: NO ENTRY. LAMP UNDER REPAIR. Its lantern is dark.',
  dl_bell: 'An old ship\'s bell hangs over the way onto the jetty. Its rope is tied up short and the clapper wrapped in sacking.',
  dl_pearl: 'A cave mouth in the rock, the sea washing in under an iron grille. A rusted plate: PEARL BEDS. NO DIVING.',
  dl_well: "Temple Park's old well, boarded over and chained shut. A tin plate on the ring: SHAFT UNSAFE. NO DESCENT.",
});
