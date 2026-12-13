// CITADEL-POLISH-4 (docs/world-polish.md "Citadel", row 344): a follow-up over Citadel's open checks. Every `CITPOLISH4`
// branch is on by default; `?citpolish4=old` gives the build as it was. No flag, no save field: an old save loads either
// way. This module holds the switch only (the files that build the places import it, so it imports nothing of the game's):
//   - walkrounds.js: Brix's warm stop at the shop's heat post, and Felix's and Marda's at the quay house's, moved round
//     the post away from the door (tests/walkers.mjs: they stood 1.4-1.8 m from the door's point, on its doorway)
//   - island.js: the water main's trestle east of the depot's east gate, its leg in the gate's open leaf, left out (no
//     clear spot for it between the leaf and the path) (tests/citadel-polish3-corners.mjs: the corner at (-64.33, -72.16)
//     held him)
export const CITPOLISH4 = typeof location === 'undefined' || !/[?&]citpolish4=old\b/.test(location.search);
