// CH1416-POLISH (docs/world-polish.md "chapters 14-16"; docs/world-polish/CH1416-AUDIT.he.md): the polish pass over the
// places chapters 14-16 play in. Every `CP16` branch is on by default; `?ch1416polish=old` gives the build as it was.
// No flag, no save field: an old save loads either way. This module holds the switch only (it is imported by the files
// that build the places, so it imports nothing of the game's):
//   - island.js: the station yard's crates stand in a row against the east wall (a strip behind them held him)
//   - story/relays.js: the galleries' survey posts G1 and G3 stand clear of the crates and against the wall (two slots held him)
//   - zlift.js: with the cart on the pit lift's deck at the terrace, the gate's side bars close the two slots at the posts
//   - esmer202.js: up the Esmer base's shaft he faces the ramp out, not the hole he climbed out of
//   - interiors.js, story/network.js: the water office's trapdoor to the valve room: shut until Mira's talk, then open,
//     the way down again (E) and where the valve room's way out puts him
//   - world.js, story/network.js: the lighthouse's lantern signals in daylight once its station is set
//   - story/network.js: an answer light on the Hamalayi dome once its station is set
export const CP16 = typeof location === 'undefined' || !/[?&]ch1416polish=old\b/.test(location.search);
