// CLEAR-4 (the owner, 19.12, playing chapter 4: "I'm asking you almost every step, so the game still isn't clear
// enough?"; docs/lba-maturity/CLEAR-4.md): chapter 4's steps each say where and what. The objectives and their sub-lines
// name a place he has seen and the action; Doran asleep on Hesk's rope says the way (and the Discreet key) on the first
// talk or tug; the lightning detour names the next person, the place and the ferry at every leg, and the way back; the
// stars stand on the thing to use (the bore test's lever, then its paper; Ilka at her camp); the Hint has a row for each
// of those steps. New text keys only (text/clear4.js); nothing new is saved. ?clear4=old: everything as before.
export const CLEAR4 = typeof location === 'undefined' || !/[?&]clear4=old\b/.test(location.search);
// CLEAR-4b (docs/lba-maturity/CLEAR-4.md, "Steps 27-28"): the two steps CLEAR-4 left weak, both in the Temple of Bù
// (story/temple163.js): the east floor's hidden door (the route board's ticket, then the arch) and the catacombs to the
// old room's lens. Each headline names the place and the action, the sub-line the next thing to do (the catacombs: the
// threat), the star stands on the ticket's frame (it stood on the board beside it), and the Hint's rows carry the keys.
// New text keys only (text/clear4.js); nothing new is saved. ?clear4b=old: TEMPLE-163's own lines, star and Hint.
export const CLEAR4B = typeof location === 'undefined' || !/[?&]clear4b=old\b/.test(location.search);
