// FERRYTICKET-2112: the lines that called the harbour's ferry the Project's ("the Project ferry", "the Project's
// ferry", Doran's "Well. The Project's.") now call her the harbour's; the Project still charters her in chapter 1 and
// requisitions her in chapter 5. Each edited line keeps its old words under `oft_<key>` (English and Hebrew).
// `?ferryticket=old`: the old words back (they still have their recorded voices). A text file that holds oft_ keys
// calls oldFerryText() at its end; with the switch off it does nothing. (No three.js here: the text checks load it in
// node.)
import { STR } from './i18n.js';

export const FERRYTEXT = typeof location === 'undefined' || !/[?&]ferryticket=old\b/.test(location.search);
export const FERRYTICKET = FERRYTEXT;   // (the ticket flow's switch: story/ferryticket.js, story/islands.js, story/shops.js)
const PRE = 'oft_';
export function oldFerryText() {
  if (FERRYTEXT) return;
  for (const L of ['en', 'he']) {
    const T = STR[L];
    for (const k of Object.keys(T)) if (k.startsWith(PRE)) T[k.slice(PRE.length)] = T[k];
  }
}
