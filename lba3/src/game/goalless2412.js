// GOALLESS-2412 (row 525; the owner 24.12: "give away less"; GAMECRITIC-2312.md, section 3): the goal says what is
// needed and where, not the act that solves it. Whoever is stuck still has the notebook's Hint, up to the full answer.
//   chapter 2's pump room, chapter 3's cistern lift and the lamp room's dials, chapter 6's winch, chapter 13's lever.
//   The well's lid keeps its keys in the goal: a new key, met there for the first time. ?goalless=old: as before.
import './text/goalless2412.js';
export const GOALLESS = typeof location === 'undefined' || !/[?&]goalless=old\b/.test(location.search);
