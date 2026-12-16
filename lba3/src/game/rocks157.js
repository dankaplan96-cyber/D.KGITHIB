// ROCKS-157 (an experiment, off; docs/lba-maturity/ROCKDEPTH-1612.md "The ROCKS-157 experiment"; the owner's photo from v238: by the Citadel square's south
// edge, the advert column, a big rock right in front of the camera, its texture stretched and blurry close up). The local
// agent's ORDER-157 kit (assets/poly/kit157.json, KIT-157.md: modelled strata, ledges and cracks, baked AO, no texture)
// put in place of the textured cliff rocks the player walks by (rocks157world.js). Drawn only: no collider is added,
// moved or removed; the follow camera keeps off the new pieces as it kept off the rocks (STONE-1512's camera ground).
// An experiment only, off: the owner kept Citadel's own rocks and gave them texture and depth instead (ROCKDEPTH-1612,
// rockdepth.js). `?rocks157=1` places the kit (the kit not fetched otherwise; the build is v239's).
// (constants only: props613.js reads the switch and the kit's file here)
import { ST1512 } from './stone1512.js';
const Q = typeof location === 'undefined' ? '' : location.search;
const ON = /[?&]rocks157=1\b/.test(Q);
export const R157 = ST1512 && ON;
export const KEY157 = '157', KIT157_URL = 'assets/poly/kit157.json';
