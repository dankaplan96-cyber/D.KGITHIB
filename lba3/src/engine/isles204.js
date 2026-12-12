// ISLES-204 (docs/lba-maturity/ISLES-204.md): each Zeelich isle its own mix of the weather's states, and Ballastra's
// hours (morning → noon → golden hour → sunset → night, its lamps lit at dusk). Off by default until the user approves
// the pictures: `?isles204=1` on, `?isles204=old` (or nothing) off — exactly the game as before.
// To make it the default: the line below becomes  !/[?&]isles204=old\b/.test(Q)
const Q = typeof location !== 'undefined' ? location.search : '';
export const ISLES204 = !/[?&]isles204=old\b/.test(Q);   // (the user approved the pictures 30.11: the default)
