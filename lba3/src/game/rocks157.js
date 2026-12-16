// ROCKS-157 (FEEDBACK-REGISTRY; docs/lba-maturity/ROCKS-157.md; the owner's photo from v238: by the Citadel square's south
// edge, the advert column, a big rock right in front of the camera, its texture stretched and blurry close up). The local
// agent's ORDER-157 kit (assets/poly/kit157.json, KIT-157.md: modelled strata, ledges and cracks, baked AO, no texture)
// put in place of the textured cliff rocks the player walks by (rocks157world.js). Drawn only: no collider is added,
// moved or removed; the follow camera keeps off the new pieces as it kept off the rocks (STONE-1512's camera ground).
// Off by default (the owner on the draft: "more natural, then put it in": the kit's faces read as a laid wall): the
// build is v239's on Citadel, the kit not fetched. `?rocks157=1` puts the rocks in (with STONE-1512's look);
// `?rocks157=old` is off too.
// (constants only: props613.js reads the switch and the kit's file here)
import { ST1512 } from './stone1512.js';
const Q = typeof location === 'undefined' ? '' : location.search;
const ON = /[?&]rocks157=1\b/.test(Q) && !/[?&]rocks157=old\b/.test(Q);
export const R157 = ST1512 && ON;
// the kit's one file: ORDER-159's more natural kit (assets/poly/kit159.json, the same pieces and frames) goes in by
// this line alone once it is in the repository (not looked for at run time: a missing file is a failed request)
export const KEY157 = '157', KIT157_URL = 'assets/poly/kit157.json';
