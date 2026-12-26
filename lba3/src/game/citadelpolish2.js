// CITADEL-POLISH-2 (docs/world-polish.md "Citadel"): the second pass over Citadel Island, chapters 8 and 10 and the
// first pass's open items. Every `CP2` branch is on by default; `?citadelpolish2=old` gives the build as it was. No
// flag, no save field: an old save loads either way. This module holds the switch only (it is imported by the files
// that build the places, so it imports nothing of the game's):
//   - citadelpolish1.js: the harbour office's board hangs across its arm, facing the quay (it hung edge-on to the way in)
//   - wave7world.js: the ending's delivery crates and cask by Pippa's stall stand on the square's flat, not on the ring's step
//   - town.js: Twinsen's bench stands 12 cm further from the wall (its back was in the window's flower box)
//   - citydress.js: the shop's broom and bucket stand against the awning's pole (a 0.33 m slot there held him)
//   - island.js: the barge's crate sits on the deck (it was 4 cm in it); the mooring bitt stands clear of the pier's crate
// CITADEL-POLISH-3 (same switch):
//   - world.js: the stepping stones' three nooks are closed by boulders that are seen (they were unseen fills)
//   - citydress.js: no bottle crate by the pink house's heat post; containers.js: the path crate against Mr Bazoo's wall;
//     spaceport.js: the deck's north-west lamp in the corner of the wall and the rail (corners that held him, walked by input:
//     tests/citadel-polish3-corners.mjs)
export const CP2 = typeof location === 'undefined' || !/[?&]citadelpolish2=old\b/.test(location.search);
