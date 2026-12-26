// BPOLISH (WORLD-POLISH, Ballastra; docs/world-polish.md "Ballastra"): the fixes from the Ballastra world tour, on by
// default; ?bpolish=old gives the build as it was (each change says what it switches).
export const BPOLISH = typeof location === 'undefined' || !/[?&]bpolish=old\b/.test(location.search);
