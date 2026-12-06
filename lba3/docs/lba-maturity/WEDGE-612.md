# WEDGE-612: three corners that held him, found by the stuck sweep after v223

6.12, night. Evidence: **automated runtime only (SwiftShader)**. Nobody played these spots.

The BANK-512 agent's stuck sweeps (citadel and five isles) listed three wedges that are not on the known list. They
appear with and without `?bank512=old`, so they predate v223. A wedge is a corner, or a gap wider than a step and
narrower than he is (0.8 m), that holds him while he pushes into it. Nobody is trapped: each one lets go when he turns.

| Area | Spot | What | Fix |
|---|---|---|---|
| desert (old town yard) | (3369.6, -41.7) | a crate 0.5 m from the cart, turned 17° to it (a gap he is pushed into) | `desertold.js`: the yard's two crates stand square against the cart's side and against each other |
| isle_platform (the Wannies) | (3923.4, 1808.7) | a cage lamp 0.59 m from a pair of crates | `zislands.js` planIsland: the lamp stands 0.92 m behind the crates' long side. PLACE-325 keeps the crates while a piece is near; moved further, the crates were dropped, so it stays this close |
| isle_knartas | (2194.4, 1763.9) | 32° between a shore brink cell and a layout jar's auto chamfer | **left open** (in `tests/fixtures/stuck-sweep-known.json`): layout data, not a placed piece |
| isle_liftdock | (4201.8, 1806.9) | 10° between two layout boxes by the rail (found in this round's isles sweep) | **left open**, the same |

Switch: `?wedge612=old` (`src/game/wedge612.js`).

A general pass was tried and dropped. It moved every thin piece (a lamp or a post) standing 0.45-0.9 m from another
piece out to 0.92 m, which was 19 pieces on 6 isles. That pass made a new corner on the lift dock (a warning sign pushed
toward the rail) and dropped the platform's crates. Spot fixes were kept instead.

## Results

- `tests/stuck-sweep.mjs ONLY=desert,isle_knartas,isle_platform,isle_liftdock`:
  - default: PASS (0 trapped, 0 new notches);
  - `?wedge612=old`: FAIL with the desert and platform wedges.
  - Reports: `captures/stuck-sweep/w612-new.json` and `w612-old.json`.
- Dense sweeps at each fixed spot (`AT=… MAXR=5`): 0 notches.
- The ten areas (desert and nine isles), default: 0 trapped. The only new notches are the two left open.
- Picture: `captures/wedge-612/sheet.jpg`. Top row: the desert crates, before and after. Bottom row: the platform lamp,
  before and after.
- Not checked: old saves (nothing saved changes), and a person walking into the spots.
