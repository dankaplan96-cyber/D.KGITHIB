// GEARAIM-2212 (docs/lba-maturity/FEEDBACK-REGISTRY.md, row 427): Kesh's wind-pump in chapter 4. Its three gears stand
// 1.35 m apart and each answers a ball within 0.85 m of its middle, so their reaches overlap. The gear that answered was
// the first one the ball came near, not the one it was thrown at: thrown from the side at the gear that grinds, with the
// marker on it, the ball passed a sound gear on the way and the game said "Not that one" (tests/gearaim2212.mjs).
// Now (on by default), as the dig's discs since DISCAIM-2012: a throw the game aims at a gear is answered by that gear
// alone and bent to it alone. A throw with no target is as before: the nearest gear it reaches.
// `?gearaim2212=old`: as before.
export const GEARAIM = typeof location === 'undefined' || !/[?&]gearaim2212=old\b/.test(location.search);
export const isPumpGear = (t) => !!t && !t.pos && !t.enemy && (t.gear != null || t.gearOk != null);
