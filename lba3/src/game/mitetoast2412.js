// MITETOAST-2412 (row 523; the owner 24.12: "yes, a short message"): the ice mites climbing out in chapter 6, the winch
// tried with some left, and the first blow that glances off a shell are said as a short message on the screen. A talk
// window stopped the fight in its middle. ?mitetoast=old: the talk windows.
export const MITETOAST = typeof location === 'undefined' || !/[?&]mitetoast=old\b/.test(location.search);
