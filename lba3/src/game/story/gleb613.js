// GLEB-613 (the user, 6.12: "let's record the missing lines, and Gleb's too"). Gleb's nudge, "My notes say you're after
// this: <the objective>", had a dubbed file only for its fixed words (GLEB-299's lead); the objective after it was
// silent. Each objective is now recorded whole in his voice, "My notes say you're after this: Brake the three mills",
// one file per objective (tools/voices/dub.mjs gleb613Lines). voice.js plays a line's own file before any lead, so a
// recorded objective plays whole and one not recorded yet keeps the lead, as before. No playback code changes.
// The words he says are built here, once, for the game and for the dub tool alike, so the recorded words are the words
// the game asks for:
//   - the objective's main line only: the HUD's <b>, without its ◆ steps (<span>) or other markup;
//   - without a counter: "(2/3)", "(3/5 discs breathing)": Gleb's notes say what you're after, not the tally (the HUD
//     still shows it). That makes a counted objective fixed words, which can be recorded.
// An objective with other words filled in at run time ("Warm J-17: {n}%") has no file: the lead plays, as before.
// ?gleb613=old: as before (the counter kept; the lead file always, never a whole line's).
// This module imports nothing, so the dub tool can import it under node.
export const GLEB613 = typeof location === 'undefined' || !/[?&]gleb613=old\b/.test(location.search);
const COUNTER = /\s*\((?:\d+|\{n\})\s*\/\s*\d+[^)]*\)/g;
// the objective as Gleb says it, from the HUD's objective html (or, for the dub tool, the English objective text)
export function glebObj(html) {
  let s = String(html || '').replace(/<span[^>]*>.*$/s, '').replace(/<[^>]+>/g, '').trim();
  if (GLEB613) s = s.replace(COUNTER, '').replace(/\s*\(([^()]*)\)/g, ', $1').replace(/\s+/g, ' ').trim();   // (SPOKEN-2612: where it is, "(the pump room)", is said after a comma)
  return s;
}
