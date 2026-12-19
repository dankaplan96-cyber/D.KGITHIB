// PUZZLES-206 (P80 round 2, docs/lba-maturity/PUZZLES-206A.md): two "told, then one press" beats made into watch-then-act
// puzzles, the story beat and its outcome kept, only the way there changed. On by default (APPROVALS-1, the user approved 1.12):
// nothing (or `?puzzles206=1`) on; `?puzzles206=old` off, exactly the game as it was. Read once, at load.
//   story/prologue.js   chapter 1, the well's rusted lid: one hinge squeaks when the lid is pulled; the kick goes there
//   story/cliffs206.js  chapter 2, the Whispering Cliffs: three old targets; a gust shows which one is still tied to the
//                       stones (world.js builds the two old ones; main.js asks it about the ball)
// The words: text/puzzles206.js (+ he/puzzles206.js). The flags: the old ones carry the outcome (pr_lidOpen, target), so a
// save from either mode, before, during or after either puzzle, loads in the other; new ones only count tries.
// (Default since APPROVALS-1; before, the line was  /[?&]puzzles206=1\b/.test(Q))
const Q = typeof location !== 'undefined' ? location.search : '';
export const P206 = !/[?&]puzzles206=old\b/.test(Q);
