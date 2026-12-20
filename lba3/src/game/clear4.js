// CLEAR-4 (the owner, 19.12, playing chapter 4: "I'm asking you almost every step, so the game still isn't clear
// enough?"; docs/lba-maturity/CLEAR-4.md): chapter 4's steps each say where and what. The objectives and their sub-lines
// name a place he has seen and the action; Doran asleep on Hesk's rope says the way (and the Discreet key) on the first
// talk or tug; the lightning detour names the next person, the place and the ferry at every leg, and the way back; the
// stars stand on the thing to use (the bore test's lever, then its paper; Ilka at her camp); the Hint has a row for each
// of those steps. New text keys only (text/clear4.js); nothing new is saved. ?clear4=old: everything as before.
export const CLEAR4 = typeof location === 'undefined' || !/[?&]clear4=old\b/.test(location.search);
