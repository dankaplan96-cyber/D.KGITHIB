// DESERTOWN-2112 (docs/lba-maturity/DESERTOWN-2112.md): five faults the owner found playing Desert Island, 21.12.
// Plain switches, no imports: every builder can read them without a cycle.
//   FERRYQUAY2112   ?ferryquay2112=old   the basin's north quay round the moored boat paved as the arm is (desertquay2112.js)
//   DORANBOAT2112   ?doranboat2112=old   one ferry model on every ferry route: Desert Island's moored boat (where Doran
//                                         dozes), Citadel's and Port-Belooga's (ferry2112.js); the films fly their twins
//   ODDSTEPS2112    ?oddsteps2112=old    the plaza's stair up the north bank one proper flight between the two levels
//   CRATES2112      ?crates2112=old      the crane's quay: the three crates only, not the old fallen stone cubes on the same spots
const sw = (k) => { try { return new URLSearchParams(globalThis.location?.search || '').get(k) !== 'old'; } catch { return true; } };
export const FERRYQUAY2112 = sw('ferryquay2112');
export const DORANBOAT2112 = sw('doranboat2112');
export const ODDSTEPS2112 = sw('oddsteps2112');
export const CRATES2112 = sw('crates2112');
