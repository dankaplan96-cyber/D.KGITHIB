// PUZZLES-205 (P80, "more interesting puzzles, not only clear ones": docs/lba-maturity/PUZZLES-205.md): two fetch
// errands replaced by puzzles, the story beat and its outcome kept, only the way there changed. Off by default until the
// user has seen them: `?puzzles205=1` on, `?puzzles205=old` (or nothing) off, exactly the game as before. Read once, at load.
//   story/dig.js    chapter 4, Hesk's rope: Doran has dozed off against the coil on the pier (read a person; Discreet)
//   story/steam.js  chapter 5, Brosk's jar: the pond is warmed from underneath; cool water is caught at the pump's pipe
//   desert.js       the pipe's pour into the pond (one small mesh, built only with the switch on)
// The words: text/puzzles205.js (+ he/puzzles205.js). The flags: the old ones carry the outcome (c4_rope, c5_water), so
// a save from either mode, before, during or after either puzzle, loads in the other; new ones only count tries.
// To make it the default: the line below becomes  !/[?&]puzzles205=old\b/.test(Q)
const Q = typeof location !== 'undefined' ? location.search : '';
export const P205 = !/[?&]puzzles205=old\b/.test(Q);   // (the user approved 30.11: the default)
