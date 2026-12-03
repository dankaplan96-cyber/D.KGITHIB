// SWEEP-318 (docs/lba-maturity/SWEEP-318.md): surfaces drawn in one plane, found by a sweep of every room and outdoor
// area (tests/interior-flicker.mjs, OUTDOOR=1 too; tests/overlap-sweep.mjs (h)), fixed where they are made, for every
// use of the maker. On by default; `?sweep318=old` puts every one back exactly as it was.
export const SWEEP318 = !(typeof location !== 'undefined' && /[?&]sweep318=old\b/.test(location.search));

// How far apart two faces must stand not to fight, per kind (each 0 with ?sweep318=old at its use):
// FACE: outdoors. tests/interior-flicker.mjs counts a gap under ~1.6 mm there (the 24-bit depth step at 40 m with the
//   cameras' 0.1 m near plane); 3 mm stays apart to ~71 m with that plane, and much further with the Follow camera's.
// SINK: a see-through box (glass, a jar) standing on something: its floor 3 mm into that top, hidden under it.
// ROOM_FACE: in rooms the room camera is ~90 m off: the scan counts up to 8 mm on a wall seen edge-on; 1 cm.
// LILY: floating things laid over each other (lily pads): each 2 mm over the highest it overlaps.
export const FACE = 0.003, SINK = 0.003, ROOM_FACE = 0.01, LILY = 0.002;

// One post where two lengths meet. A railing or a fence is drawn length by length; where the original lays two lengths
// end to end, each drew its own end post: two posts in one spot, a few millimetres apart, fighting face to face. A
// list per island (or per builder) of the posts drawn so far: shared(list, x, y, z) is true when one already stands
// within POST_SHARE m of (x, z) at about that height (a post is then not drawn again; its collider is untouched).
export const POST_SHARE = 0.06;
export function sharedPost(list, x, y, z) {
  if (!SWEEP318 || !list) return false;
  for (const p of list) if (Math.abs(p[0] - x) < POST_SHARE && Math.abs(p[2] - z) < POST_SHARE && Math.abs(p[1] - y) < 0.3) return true;
  list.push([x, y, z]);
  return false;
}

// Runs laid as overlapping lengths. A wall, coping or kerb built length by length, each a little longer than its step so
// no seam shows, puts two lengths' side faces in one plane over the overlap. Every other length stands ALT m proud on
// each side (scaled about its own centre, so the box geometry, its cache key and the collider are unchanged): the
// neighbours' faces are then ALT apart, never one plane. alt(i, size) is the scale for length i across size m.
export const ALT = FACE;
export function alt(i, size) { return SWEEP318 && (i & 1) ? (size + 2 * ALT) / size : 1; }
