// LIFE-165 B6/B7 (docs/lba-maturity/LIFE-165.md "### B6", "### B7"): the one switch for the two caves' mini-bosses, their
// lairs, their rewards and the caves' calmer stone (rooms161m.js, story/life165g.js). `?life165g=old`, `?life165=old` or
// `?rooms161=old`: none of it; the caves as ROOMS-161m built them.
import { LIFE165_ON } from './life165.js';

export const L165G = typeof location === 'undefined' || !/[?&]life165g=old\b/.test(location.search);
export const L165G_ON = LIFE165_ON && L165G;
