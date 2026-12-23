// OLDSHIP-2312 (the owner, 23.12: "the old spaceship does not look good"): the Esmers' old transport in the Temple of Bù's
// ship hall, a model of its own (tools/blender/oldship2312_poly.py; its .blend in art/blender/oldship2312/). A cockpit, two
// engines, a hatch with its ramp down; a tail panel gone to the ribs, one leg given way and temple stones under that corner.
// The nose looks to the room's +z, the hatch to its +x. `?oldship=old`: the ball-shaped hull as before.
import { makeKit, kitMaterial } from './kitpack.js';

export const OLDSHIP = typeof location === 'undefined' || !/[?&]oldship=old\b/.test(location.search);
export const KEYSHIP = 'oldship2312', OLDSHIP_URL = 'assets/poly/oldship2312.json', OLDSHIP_KIT = makeKit(OLDSHIP_URL, 'oldship2312');
export const SHIP_AT = { i: 13.3, j: 18.5, foot: 4.15, lamp: [3.07, 2.95] };   // (its cell in the hall; metres east of its middle: the ramp's foot, the lamp over the hatch)

// into a room's batch, at the origin; false: the kit is not here (the old hull is drawn)
export function drawShip(kk) {
  const E = OLDSHIP && OLDSHIP_KIT.data()?.pieces?.oldship;
  if (!E) return false;
  for (const kind of Object.keys(E.slots)) kk.add(OLDSHIP_KIT.geometry('oldship', kind), kitMaterial(kind), 0, 0, 0);
  return true;
}
// what he bumps into: the hull, the two engines, the hatch's frame and its ramp: [x, z, half width, half depth, top]
export const SHIP_SOLID = [[0, 0, 2.35, 3.45, 3.3], [2.85, -2.1, 0.62, 1.2, 2.5], [-2.85, -2.1, 0.62, 1.2, 2.5], [2.55, 0, 0.45, 1.0, 3.1], [3.4, 0, 0.55, 0.72, 0.9]];
