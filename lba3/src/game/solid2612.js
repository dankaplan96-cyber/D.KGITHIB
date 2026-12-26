// SOLID-2612 (registry row 560; Dan, 26.12: "collision for every object", and Twinsen sunk to the waist in the sand heap at
// the buried door on Desert Island). ?solid2612=old: the game before it.
export const SOLID2612 = typeof location === 'undefined' || !/[?&]solid2612=old\b/.test(location.search);
