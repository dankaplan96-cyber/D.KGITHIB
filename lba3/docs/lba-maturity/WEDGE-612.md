# WEDGE-612: three corners that held him, found by the stuck sweep after v223

6.12, night. Evidence: **automated runtime only (SwiftShader)**. Nobody played these spots.

The BANK-512 agent's stuck sweeps (citadel and five isles) listed three wedges that are not on the known list. They
appear with and without `?bank512=old`, so they predate v223. A wedge is a corner, or a gap wider than a step and
narrower than he is (0.8 m), that holds him while he pushes into it. Nobody is trapped: each one lets go when he turns.

| Area | Spot | What | Fix |
|---|---|---|---|
| desert (old town yard) | (3369.6, -41.7) | a crate 0.5 m from the cart, turned 17° to it (a gap he is pushed into) | `desertold.js`: the yard's two crates stand square against the cart's side and against each other |
| isle_platform (the Wannies) | (3923.4, 1808.7) | a cage lamp 0.59 m from a pair of crates | `zislands.js` planIsland: the lamp stands 0.92 m behind the crates' long side. PLACE-325 keeps the crates while a piece is near; moved further, the crates were dropped, so it stays this close |
| isle_knartas | (2194.4, 1763.9) | 32° between a shore brink cell and a layout jar's auto chamfer | left open at first (layout data, not a placed piece); **closed later**, see (3) below |
| isle_liftdock | (4201.8, 1806.9) | 10° between two layout boxes by the rail (found in this round's isles sweep) | left open at first; **closed later**, see (4) below |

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

## (3) and (4): Knartas and the lift dock, closed (6.12, later)

Evidence: **automated runtime only (SwiftShader)**. Nobody played these spots.

Both pieces come from the original's layout data. Each is moved in `zislands.js` buildIsland0 just after the plan is made,
behind the same switch. No planned piece moves for them, and PLACE-325 keeps the same goods.

| Area | Spot | What | Fix |
|---|---|---|---|
| isle_knartas | (2194.4, 1763.9) | the jar by the west shore (body 33) stood 0.74 m from the lamp beside it, and their chamfer met the shore's brink cell at 32° | the jar stands 0.3 m further off (local (-34.5, -36.95)), 1.04 m from the lamp and 1.05 m from the brink, so that chamfer is gone. The lamp gets a second small chamfer to the brink on its south side, and no corner there is judged |
| isle_liftdock | (4201.8, 1806.9) | the small crate by the north rail (body 20, 1.1 m) stood 0.78 m from the big crate (1.7 m) | the small crate stands 0.96 m off the big one and 1.02 m off the rail, at local (-7.1, 6.5), moved from (-7.28, 7.49). It is at least 1.1 m from the stairs' rail and 1.3 m from the lift tower |

The first try set the small crate against the big one, which closed the gap and kept it clear of the stairs' head. It
was dropped. The crate shut one end of the 0.53 m slot between the big crate and the rail, which is narrower than he is,
and that slot lost its fill. A step north-west off the small crate's top (1.11 m, standable) then put him in the slot.
From there a search over real moves found no way out. Neither the sweep, nor the A/B, nor the goods check sees this: the
sweep's jump reach is 1.10 m, so it never stands him on that crate.

The two lines are removed from `tests/fixtures/stuck-sweep-known.json`.

### Results

- `tests/stuck-sweep.mjs ONLY=isle_knartas,isle_liftdock MAXMS=200000` (at the default 60 s, a busy machine capped the Knartas sweep before it reached the spot):
  - default: PASS (0 trapped, 0 new notches);
  - `QS='&wedge612=old'`: FAIL with exactly these two notches, both HELD, esc 0.
  - Reports: `captures/stuck-sweep/w612b-new.json` and `w612b-old.json`.
  - The other notches listed in both areas are the same in both modes: the known 8° one, plus 60°, 70° and 12° ones that are listed, not judged. Cells: 12442 vs 12441 on Knartas, 1021 vs 1027 on the lift dock (the crate now stands on open deck).
- Lift dock spot sweep (`AT=4201.9,1805.9,6.74 MAXR=6`): the 10° notch with `=old`, none with the first try.
- Lift dock slot, by a search over real moves (Hero.update; 8 ways, 0.4 s per move):
  - Starts: stepping off the small crate's top in each of 8 ways, and walking west into the slot's mouth from 3 places.
  - Every start reaches the open deck. Walking west, he stops at the slot's mouth, where a chamfer is built.
  - With the first try, the north-west step off the crate left him in the slot with no way out.
- Twinsen put at each old spot (as an old save might stand him there): he walks out from both.
- Knartas PLACE-325: `place325` (moved 4, grouped 1, dropped 4, kept 5) and `leftOut` (18) are the same in both modes. The lift dock has no PLACE-325 step, and its `leftOut` (2) is unchanged.
- `tests/bank-face.mjs ONLY=isle_knartas,isle_liftdock`: PASS.
- `ONLY=STUCK tests/feedback-guard.mjs`: PASS in all 16 chapters.
- Picture: `captures/wedge-612b/sheet.jpg`. Top row: the Knartas jar, before and after. Bottom row: the lift dock crates, before and after. Made with `tools/wedge612b-shots.mjs` and `tools/wedge612b-sheet.py`.
- Not checked: a person walking into the spots.
