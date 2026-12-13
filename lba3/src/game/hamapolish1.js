// HAMA-POLISH-1 (docs/world-polish.md "Hamalayi"; docs/world-polish/HAMALAYI-AUDIT.he.md): the Hamalayi's world polish,
// chapters 6 and 7. Everything behind `HP1` elsewhere is on by default; `?hamapolish1=old` gives the build as it was.
// No flag, no save field: an old save loads either way (one inside a new solid is moved out by main.js applySave).
// (This module imports nothing of the game's: the region builders and the story import it for its switch.)
export const HP1 = typeof location === 'undefined' || !/[?&]hamapolish1=old\b/.test(location.search);
