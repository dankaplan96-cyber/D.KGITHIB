// FINISH-2112 (the owner, 21.12: "check that stairs are connected properly, and that paths are built and marked
// properly", region by region): the switch. ?finish2112=old gives the game before this work, exactly.
// docs/lba-maturity/FINISH-2112.md lists every fix and where it is.
export const FINISH2112 = typeof location === 'undefined' || !/[?&]finish2112=old\b/.test(location.search);
