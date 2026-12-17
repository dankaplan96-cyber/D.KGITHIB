// LIFE-165 (docs/lba-maturity/LIFE-165.md, phase A; the owner 17.12: "people + one thing to do" in the rooms ROOMS-161
// rebuilt at LBA2's size): the switch, and the four Knartas homes that close their doors with a sign.
// `?life165=old` removes every person, line, thing and sign LIFE-165 adds; the rooms stay as ROOMS-161 built them.
// Its flags all start `l165_` and are optional: an old save has none, and a save with some loads under either switch.
//
// CONTRACT
//   LIFE165 (bool)
//   L165_SHUT { doorId: { ex: line key, sign: word } }   the island homes that stay shut while LIFE165 is on
//     (story/ihomes.js: no door in, the line and the sign; the room stays registered, so a save made inside still
//      loads and walks out)
import { ROOMS161 } from './rooms161.js';

export const LIFE165 = typeof location === 'undefined' || !/[?&]life165=old\b/.test(location.search);
// (the people and the things stand on ROOMS-161's plans: under ?rooms161=old nothing here appears)
export const LIFE165_ON = LIFE165 && ROOMS161;

// "A fourth plain house adds nothing" (LIFE-165, the thin rooms): the diggers are out, the fisher is out
export const L165_SHUT = LIFE165 ? {
  'knartas-25--20': { ex: 'l165_shut_dig', sign: 'AT THE DIG' },
  'knartas-36--20': { ex: 'l165_shut_dig', sign: 'AT THE DIG' },
  'knartas-16--24': { ex: 'l165_shut_dig', sign: 'AT THE DIG' },
  'knartas-38--36': { ex: 'l165_shut_fish', sign: 'GONE FISHING' },
} : {};
