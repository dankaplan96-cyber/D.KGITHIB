// TEXT-613 (the owner's text audit, docs/lba-maturity/TEXT-AUDIT.he.md; what changed and why: docs/lba-maturity/TEXT-613.md).
// Lines where several people delivered the same conclusion, item cards that all opened with the same how-to, a summary
// where a question would do: edited in place in src/game/text/*.js and their Hebrew twins. Each edited line keeps its old
// words under `o613_<key>` (English and Hebrew), and a turn moved or taken out of a scene stays in its chain behind TEXT613.
// (The old words lead with o613_, not end with it: a key built from a prefix in code, 'rs_' + id, would take in a
// `<key>_o613` as one more of its lines, for the voices too.)
// `?text613=old`: every old line and every removed turn back, as before (the old words still have their recorded voices).
// A text file that holds o613_ keys calls old613() at its end; with the switch off it does nothing.
import { STR } from './i18n.js';

export const TEXT613 = typeof location === 'undefined' || !/[?&]text613=old\b/.test(location.search);
const PRE = 'o613_';
export function old613() {
  if (TEXT613) return;
  for (const L of ['en', 'he']) {
    const T = STR[L];
    for (const k of Object.keys(T)) if (k.startsWith(PRE)) T[k.slice(PRE.length)] = T[k];
  }
}
