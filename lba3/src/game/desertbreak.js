// DESERT-BREAK (docs/world-polish.md "Desert Island", FEEDBACK-REGISTRY row 343): the breaker's pass over the whole
// Desert Island after DESERT-POLISH-1…4. Each fix is made where the thing is built; this file holds only the switch and
// the shared rules the builders read. On by default; `?desertbreak=old` gives the build before it exactly.
export const DBRK = typeof location === 'undefined' || !/[?&]desertbreak=old\b/.test(location.search);
