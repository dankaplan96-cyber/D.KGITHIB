// WEDGE-612 (the stuck sweep, 6.12: corners that hold him, not on its known list): a gap between two things wider than a
// step and narrower than he is (0.8 m) makes a wedge he is held in while he pushes into it.
// (1) The Wannies' platform (zislands.js planIsland): a cage lamp 0.59 m from a pair of crates, moved 0.6 m off them.
// (2) The desert's old town (desertold.js): the yard's crate 0.5 m from the cart, turned 17° to it; now the two crates
//     stand square against the cart's side and each other.
// (3) Knartas (zislands.js buildIsland0, after the plan): the original's jar by the west shore stood 0.74 m from the
//     lamp beside it; their chamfer met the shore's brink at 32°. It stands 0.3 m further off, over 0.9 m from both.
// (4) The lift dock (the same place): the small crate by the north rail stood 0.78 m from the big crate; it stands 0.96 m
//     off it and 1 m off the rail now (set against it, it made a pocket behind the big crate).
// `?wedge612=old`: as before.
export const WEDGE612 = typeof location === 'undefined' || !/[?&]wedge612=old\b/.test(location.search);
