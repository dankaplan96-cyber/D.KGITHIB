# WADE-CHECK: why wade-1412 check 5 put Twinsen 69 m away (`?wadecheck=old`)

`tests/wade-1412.mjs` check 5 failed on v238 (3e0aaa4ca), 2b8f59eff, 6093fe512 and v239 (4e8bb1294). The test put
Twinsen on a "shallow" spot on Citadel and ran 150 frames. He ended 68.96 m away at y 2.72 and a save and load kept him
there.

Branch `wade-check` from `ccr-c1c2c4b9-dep6ed` at 4e8bb1294 (v239). Evidence: **automated runtime only (SwiftShader)**,
headless Chromium, the game stepped by the tests. Nobody played this.

## What moved him

The hero's position was logged every frame, and `h.pos.set` / `h.pos.copy` were wrapped to catch any jump over 1 m.

- The first spot the test finds, (-108, 24), bed -0.69, is not a shallow bed. It is the face of a sea bank, slope 3.0-3.3
  (about 72°; he can stand on up to 1.49). The sand the test walks in from, (-108, 26.5), is on the same face.
- From frame 0 he slides down the face (`Hero.slideStep`, 5 m/s), into the water to -0.75, the wading limit.
- Frame 24: the slide has got no lower for 0.8 s. SLIDE-RESCUE looks for footing to hop to (`findFooting()`, then
  `findFooting(2.6, 4)`), finds none, and calls `respawnFromFall(false)`: back to `game.lastSafe`, no life lost.
- The test never let the game set a last safe spot near the sea, so `lastSafe` was still the test's own start, (-42, 4),
  where `exitRoom` left it. That is the 69 m. Outdoors a save stores `lastSafe`, not his position (`Game.snapshot`), so
  the load put him there again.

So the 69 m itself is the test. The rescue underneath it is not.

## Can a player hit it? Yes, in a milder form

From the top of that bank (the game's own last safe spot, nothing placed by hand) Twinsen walked off toward the sea:

| | where the slide ends | what follows |
|---|---|---|
| `?wade=old` (no wading) | held at the old sea floor, -0.35 | hops back up onto the bank (2.2 m) |
| wading (v239) | goes on into the shallows, -0.75, further down the face | no footing in reach (2.6 m up from his feet): **put back on the last safe spot** |

WADE-1412 let the slide go 0.4 m deeper and further down the face, so the hop up the bank fell short. On v239 the
player slides down, waits 0.8 s in the water, and is put back where he last stood firmly. That spot is only kept on
ground over 0.4 m that is level enough (`stableSpot`), so after a walk along a low beach it can be far away. He never
gets stuck and loses no life. It is the "back to land" teleport, though, and it came with wading.

Measured on 3 faces of that bank, each walked off and also started on the face (6 runs, `tests/wade-1412.mjs` check 6):
- v239 behaviour (`?wadecheck=old`): 6 of 6 put back on the last safe spot, 0 hops.
- With the fix: 6 of 6 hop back up onto the bank (ending 0.4-4.2 m from the top, y 2.0-2.3), 0 put back, no life lost.

The real deep-sea rescue is untouched. Its code did not change: `respawnFromFall` after a fall under -3 m, and the slide's
last resort when no footing is found at all, both work as before. Seen at runtime: the fall off a 5 m cliff into the sea at
(-92.18, -47.55) is still put back on the last safe spot in both modes (slidetraps below).

A wader's own walk, real frames, at the flat shore spot (-87, 102). He walked out 4 s from the sand and then back 4 s:
- Straight out: 0 hops and 0 put-backs in both modes.
- 45° to the right: he stays on land.
- 45° to the left: on the way back he steps onto a bed too steep to stand on. On v239 (`?wadecheck=old`) he is put back
  on the last safe spot. With the fix he hops out onto the sand.

The Citadel scan for a wading-depth bed too steep to stand on next to one he can stand on found one, at (-72, 85.5).
Waded onto from the standable bed, it gives one hop onto the shore in both modes, with no put-back.

## The change (`?wadecheck=old` gives v239)

`src/game/actors.js`
- Wading is a walk. While a slide moves him (`Hero.slideStep`, flag `slideMove`), `Hero.wadeFloor` is off, so the slide
  stops at the old sea floor (-0.35) as before WADE-1412. Walking into the shallows still goes to -0.75.
- A slide that starts below -0.35 (he was already wading and stepped onto a bed too steep to stand on) cannot go deeper.
  Its hop reaches up from -0.35, as if the old floor had held him, not from his feet. This applies only where he can wade
  (outdoors, Citadel, his own body), not on a brick floor.

## The test (`tests/wade-1412.mjs`)

- Check 5 now uses the first spot whose bed he can stand on (not steep, nor 0.5 m round it): (-87, 102), bed -0.65. He
  is put on the dry sand, the game sets its own last safe spot there, then he walks in with the forward key held. He stays
  5 s (moved 0 m, y -0.58, alive, in play). A save and load put him on the sand he came from (2.5 m off, y 0.69), because
  an outdoor save keeps the last safe spot. That is how saves outdoors work, not a wading fault, so the test now expects it.
- Check 6 is new: the bank runs above, which must all hop out with no put-back and no life lost. The `?wadecheck=old` runs
  are printed as INFO.

## Checks

All automated runtime only (SwiftShader), `SERVE=1`, one browser at a time.

- `tests/wade-1412.mjs`: 7/0 PASS (before: 5/1, check 5).
- `tests/slidetraps.mjs` ONLY=citadel SHOW=1: 10 spots bad, against 11 with `?wadecheck=old`. They are the same spots,
  minus (-119.52, 34.07), a slide into the shallows that is now hopped up the bank. The full run is 9/10, as recorded
  before: the other regions are isles and rooms, where there is no wading. The bad spot (-92.18, -47.55) is a fall off a
  5 m cliff into the sea with no footing in reach. He is put back on the last safe spot in both modes.
- `tests/slidekeys.mjs`: 2/1. Two Citadel spots, (-123.91, -63.53) and (-152.63, -24.84), fail the same way under
  `?wadecheck=old`. An older registry record named only the second, so this drift predates the change.
- `tests/jetpack.mjs` 46/2: the fence and the cost check, as recorded on base. `tests/arthur-out.mjs` 4/0.
  `tests/lasse-1512.mjs` 19/0.
- `tests/feedback-guard.mjs` CHAPTERS=1,2: 20/0 PASS (chapter 2 outdoors on Citadel: WALK, TROUGH, BANK, STUCK).
  CHAPTERS=8,10 with ONLY=STUCK,TROUGH,BANK,WALK: 7/0 PASS (ch08 WALK N/A). The other chapters were not run.
- `tests/stuck-sweep.mjs` ONLY=citadel: 3/0 PASS, the same with `QS='&wadecheck=old'` (no trapped pocket, no wedge).

## Open

- Only Citadel's two scanned shore spots and one bank were measured. Other banks were not swept.
- A save made while wading loads him at the last safe spot on land. That is how outdoor saves behave everywhere, and it
  was not changed.
