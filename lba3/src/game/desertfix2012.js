// DESERTFIX-2012 (docs/lba-maturity/DESERTFIX-2012.md): Desert Island faults the tests found that predate the D1-D6 and
// CRATER-1912 work. Each fix is made where the thing is built; this file holds only the switch. On by default;
// `?desertfix2012=old` gives the build before it exactly.
export const DF2012 = typeof location === 'undefined' || !/[?&]desertfix2012=old\b/.test(location.search);
