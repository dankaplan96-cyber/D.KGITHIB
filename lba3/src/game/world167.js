// WORLD-167z (the owner, 17.12: "in the open world everything is in the right place and not just thrown around —
// compared to the original LBA2"; docs/lba-maturity/WORLD-167z.md): Zeelich's isles set in order against the original's
// layout, from the scout report world167b. Each fix is written at its cause in zislands.js (the style's w167 entry, a
// shape, a piece of props-esmer.js) and all of them are behind this one switch: on by default, `?world167=old` gives
// every isle exactly as before. Nothing is saved and no flag is added: an old save loads into either world.
//   Otringal     the plaza's four stone benches with their planter troughs (bodies 21/22: drawn as tilted brown rocks);
//                the high town's palace drums (bodies 37/42: thin beige spikes) as round plastered drums with domed caps,
//                two of them set against the clerk's house so the clinic's lane is 2 m wide
//   Platform     the gem mine's north face (seen on arrival from the lift): the old drift, boarded, with its lamp and
//                board; the tower's two hanging side slivers on 6 m rock plinths (the "rock column" in the pad's lane)
//                left out; the bell tower's pieces drawn as orange jars hanging in the air left out; the original's piles
//                in the gas off the west shore drawn as weathered mooring piles
//   Undergas     the gas jars kept in one yard by the lookout; the strays on the slopes left out
//   Lift Dock    the original's two steel lift legs and their girders round our lift tower (weathered, patched)
//   Knartas      the harbour's jars in one group on the quay; the four huts hung 3 m over the slope set down on it;
//                the moored barge in the basin raised toward the original's height (a wheelhouse, taller masts)
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('world167'); } catch { return null; } })();
export const W167 = Q !== 'old';
