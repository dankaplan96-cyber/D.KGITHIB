// CRITIC-2412 (docs/lba-maturity/GAMECRITIC-2312.md; `?critic=old`: as before): the critic's small finds that are one line each.
//   P1  chapter 2's three valves are named from the easiest to the hardest: the orchard, the cliffs, the depot (its guard and drones)
//   A5  the card after the dinner closes a part, not the game: chapters 17 to 19 follow. "The End" is chapter 18's card alone.
export const CRITIC = typeof location === 'undefined' || !/[?&]critic=old\b/.test(location.search);
const VALVES = ['orchard', 'cliff', 'depot'];
export const easyFirst = (valves) => (CRITIC ? [...valves].sort((a, b) => VALVES.indexOf(a.id) - VALVES.indexOf(b.id)) : valves);
