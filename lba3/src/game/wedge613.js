// WEDGE-613 (the stuck sweep of 8.12, captures/stuck-sweep/all613.json: spots where he was held between a prop and a
// wall or another prop): a prop that stood 0.2-0.8 m off a wall, a gap narrower than he is (0.8 m), now stands against
// the wall or the thing beside it with no gap, or clear of it; where the pieces are the room's own (a mirror on its
// post, a parapet's end, a board behind a doorway) the slot is closed by a collider. Each spot, its cause and its sweep:
// docs/lba-maturity/WEDGE-613.md. `?wedge613=old`: every prop where it stood.
export const WEDGE613 = typeof location === 'undefined' || !/[?&]wedge613=old\b/.test(location.search);
