// TEXT-613 (the owner's text audit, docs/lba-maturity/TEXT-AUDIT.he.md; what changed and why: docs/lba-maturity/TEXT-613.md).
// Lines where several people delivered the same conclusion, item cards that all opened with the same how-to, a summary
// where a question would do: edited in place in src/game/text/*.js and their Hebrew twins. Each edited line keeps its old
// words under `<key>_o613` (English and Hebrew), and a turn taken out of a scene stays in its chain behind TEXT613.
// `?text613=old`: every old line and every removed turn back, as before (the old words still have their recorded voices).
// A text file that holds `_o613` keys calls old613() at its end; with the switch off it does nothing.
import { STR } from './i18n.js';

export const TEXT613 = typeof location === 'undefined' || !/[?&]text613=old\b/.test(location.search);
const SUF = '_o613';
export function old613() {
  if (TEXT613) return;
  for (const L of ['en', 'he']) {
    const T = STR[L];
    for (const k of Object.keys(T)) if (k.endsWith(SUF)) T[k.slice(0, -SUF.length)] = T[k];
  }
}
