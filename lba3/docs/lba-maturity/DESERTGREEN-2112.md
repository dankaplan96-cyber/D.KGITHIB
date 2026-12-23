# DESERTGREEN-2112: the original's plants and grass on Desert Island

Registry row 423. The owner approved it. Switch: `?desertgreen2112=old` (none of it; also under `?desert1812=old`). Code:
`src/game/desertgreen2112.js`, small hunks in `desert.js`. Positions are desert-local metres, read from the original's
object list and its drawn ground. Nothing of LBA2 is in the repo: the positions are numbers, the models are ours.

## The plants: 30 set, 11 left out

| Plant | Set | At |
|---|---|---|
| Palm, straw (the original's straight one) | 8 | (−100.1, −115.7), (−51.6, −110.6), (−19.3, 42.3), (−9.7, 40), (2.9, −45.7), (9.7, −103.5), (103.6, 12.1), (107.1, −47.8) |
| Palm, green (its leaning one) | 4 | (−61.4, −28.3) in the town, (101.7, 53), and the islet's two: (119.8, −123.9), (118.3, −107.1) |
| Cactus | 10 | (−77.9, 24.4), (−47.4, 38.3), (−64.5, 56.5), (−27.9, 32.3), (32, 4.8), (68.8, −22.9), (27.1, −28.3), (70.2, −38.2), (74.1, −43.1), (64.9, −116.1) |
| Agave | 3 | (−74.2, 41.9), (−68.4, 35.5), (65.4, −109.2) |
| Green bush | 5 | (−23.3, −51.6), (10.9, −89), (71.6, −15.7), (67.4, −76.2), (69.8, −112.3) |

Two of the cacti are ours, moved: the ones at (−76, 19.9) and (−64, 48.3) stood 5 and 8 m from the original's spots by the
oasis. All stand within 0.5 m of the original's spot.

Left out, because something of ours is there:

| Plant | Spot | What is there |
|---|---|---|
| Palm | (−66.3, −0.4) | the Port Ludo arch: its kerb's read, the fitter, the flight's foot |
| Palm | (81.2, 31.6) | the dig's rim wall |
| Palm | (40.6, 14.3) | one of the dig's crew walks there |
| Palms | (60.4, −82.9), (56.1, −80.9) | the temple's stair and forecourt |
| Cactus | (−0.9, 27.7) | the stone blocks east of the pupils' dormitory |
| Cactus | (47, 9.6) | the sand-yacht's way to the test stand |
| Agave | (−117.2, −61.9) | DESERTRIM's crags |
| Agave | (−59.6, 39.6) | the wind-pump's pad |
| Bush | (−13.5, 24.2) | the pupils' dormitory |
| Bush | (11.1, 37.5) | the boulder by the way to the condenser hall |

The palms and cacti are the island's own models. The agave (15 thick leaves in two rings) and the bush (150 leaves over a
dark dome) are new and our own (`agaveGeometry`, `bushGeometry`): the kit's shrub, scaled up, looked like a boulder. All go
into the island's existing batches. Solids: a palm's is its trunk's (0.26 m), a cactus's 0.35 m, an agave's 0.55 m, a
bush's 0.85 m.

## The grass

Painted into the terrain (texture weight and tint), in the original's outline, its edge broken and fading over about a
metre. No second surface, no height changed.

- **Round the pool**, about 130 m². It follows the water (`R.oasis.setLevel` calls `greenLevel`): straw and sparse while
  the pool is dry, green when it is full, in five steps as it fills. The pool's level, its mud and its palms are as before.
  None grows down in the sea's wash, though the original's south-west patch reaches the water.
- **On the islet's top**, about 180 m², always green.

## The islet's cove, not changed

The original has sea up to the cave's door; ours has sand. The difference is 43 m² (x 111–118, z −125…−118), 0.6 m high on
average. Making it water means lowering it by about 1.3 m (58 m³), removing the floor held there on purpose (`coveAt`,
`desertold.js`), and deciding how he reaches the door: by wading (0.75 m at most) or not at all.

## Tests

`tests/desertgreen2112.mjs` (chapter 4), 15/15:

- the 30 plants drawn at their spots, feet in the ground, solids as wide as their trunks; the two moved cacti gone from
  their old spots;
- none on a path, the sand-yacht's ways or the glider's landing, nor within reach of a read, a door, an exit, a person or
  an enemy; past them by the keys; in 90 s of play nobody of the island's people walks into one;
- the palm by the crater's gate: he passes it 1.8 to 3.7 m away, in and out, and the camera is never behind its trunk; no
  plant in front of the camera at the six talks and reads nearest one;
- the grass with the pool: straw in a save from before the pump runs, green once the pool has filled, green after saving
  and loading, straw again with the first save; the pool's level and mud as before;
- saves made where a palm, an agave and a bush stand now load beside them, free;
- no ground height changed; the old switch.

The first run found two plants in the wrong place, both now left out: the cactus on the yacht's way, the palm in the dig
crew's way.

Others: module-parse PASS, desertpaths2112 11/11, desertrim2112 11/11, desertleft2112 13/13, desert-polish2 17/17,
chapter4 61/61 on the third run (below). desertseam2112 is on another branch: on a scratch copy of both together it passes 8/8, and desertgreen2112
15/15. Evidence: automated runtime (headless Chromium on the desktop's graphics card) and pictures; not played by hand.

chapter4 failed twice first, each time at another place, neither near a plant. Once a third line of talk on the dig's
ramps used up the walk's four tries. Once the ball struck the gear beside the marked one on the wind-pump, and the test
took any gear's ring for the jammed one's (it had happened in the DESERTPATHS round too, before the plants). The test now
walks on after a line, and throws again until the jammed gear itself is struck, printing each stray throw. In the passing
run no throw strayed, so that repeat has not been seen at work. That a throw with the marker on one gear can strike its
neighbour is the game's own (`story/dig.js`, not touched here).

## Pictures

`captures/desertgreen-2112/`, before over after: `1-oasis-dry`, `2-oasis-full`, `3-islet`, `4-east-cacti`,
`5-hacienda-shore`, `6-crater-palm`, `7-from-above`. The sheet with the original is study material only:
`C:\Users\danka\dev\setup\lba2study\desert\review\2212\13-desertgreen-original-before-after.jpg`.
