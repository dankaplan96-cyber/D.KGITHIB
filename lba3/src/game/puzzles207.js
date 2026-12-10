// PUZZLES-207 (P80 round 2, "more interesting puzzles": docs/lba-maturity/PUZZLES-207.md): two more told-or-asked steps
// replaced by puzzles, the story beat and its outcome kept, only the way there changed. On by default (APPROVALS-1, the user approved 1.12):
// nothing (or `?puzzles207=1`) on; `?puzzles207=old` off, exactly the game as it was. Read once, at load.
//   story/chapter2.js  chapter 3, Zoé at the lighthouse: Baldino's call breaks up; she reads the old keeper's marks
//                      painted on three windows (the order) and what each window looks out on (the dial)
//   interiors.js       the lamp room: the keeper's three marks (painted strokes on the glass; built only with the switch on)
//   story/council.js   chapter 9, Nara's stamp: she wants something off the drill itself; shown the carbon of test 14
// The words: text/puzzles207.js (+ he/puzzles207.js). The flags: the old ones carry the outcome (c2_broadcast, c9_nara),
// so a save from either mode, before, during or after either puzzle, loads in the other; new ones (p207_*) only count.
// (Default since APPROVALS-1; before, the line was  /[?&]puzzles207=(1|on|new)\b/.test(Q))
const Q = typeof location !== 'undefined' ? location.search : '';
export const P207 = !/[?&]puzzles207=old\b/.test(Q);
