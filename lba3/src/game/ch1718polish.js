// CH1718-POLISH (docs/world-polish.md "chapters 17-18"; docs/world-polish/CH1718-AUDIT.he.md): the polish pass over
// Principal Island as chapters 17 and 18 play on it. Every `CP18` branch is on by default; `?ch1718polish=old` gives the
// build as it was. No flag, no save field: an old save loads either way. This module holds the switch only (it is
// imported by the files that build and stage the places, so it imports nothing of the game's):
//   - story/ch18trial.js: the hearing's morning: Vesk's two guards stand in the aisle, clear of the benches' ends (the
//     first stood with his body in the front bench, the second against the back one)
//   - principal68.js, story/p68.js, story/ch17restore.js: the Library once chapter 17's new water list is written
//     (c17_wl_done): chapter 8's bedrolls are gone and a paler patch of floor lies where each was (one merged draw)
//     and Ondine and Lio no longer stand there (story/p68.js place)
//   - story/ch17heat.js: the column's joint, against the Library's wall where the game's camera sees wall and tree, is
//     enlarged first (closeup613.js's screen, one collar); its one turn is the hand on it as before
export const CP18 = typeof location === 'undefined' || !/[?&]ch1718polish=old\b/.test(location.search);
