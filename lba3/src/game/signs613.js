// SIGNS-613 (the user, 8.12, a photo by Twinsen's garden fence: "why 2 signs next to each other?"): one sign where two
// stood within a few metres on the same path. The "Bug St." street sign stood 3.7 m from the LIGHTHOUSE · SQUARE finger
// post at the lighthouse junction: the street's name is an arm of that post now (citydress.js), the separate sign and
// its two solids are not built (town.js). ?signs613=old: both, as they stood.
export const SIGNS613 = !/[?&]signs613=old\b/.test(globalThis.location?.search || '');
// (part 2, the general pass: docs/lba-maturity/SIGNS-613.md lists every pair found and what was done with each)
// the least distance between two litter bins the islands' street rules place (zislands.js put)
export const BIN_GAP = 6;
