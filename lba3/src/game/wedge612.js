// WEDGE-612 (the stuck sweep, 6.12: corners that hold him, not on its known list): a gap between two things wider than a
// step and narrower than he is (0.8 m) makes a wedge he is held in while he pushes into it.
// (1) The Wannies' platform (zislands.js planIsland): a cage lamp 0.59 m from a pair of crates, moved 0.6 m off them.
// (2) The desert's old town (desertold.js): the yard's crate 0.5 m from the cart, turned 17° to it; now the two crates
//     stand square against the cart's side and each other.
// `?wedge612=old`: as before.
export const WEDGE612 = typeof location === 'undefined' || !/[?&]wedge612=old\b/.test(location.search);
