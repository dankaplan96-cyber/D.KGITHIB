# DESERTSEAM-2112: five faults from the merged Desert Island walk

22.12. DESERTMERGE-2112 walked chapter 4's Desert Island on the merged branches from the play camera. Five of its finds are fixed here, each at its cause. Registry row 416. Branch `local/desertseam-2112`, from `12ec39160`. Code: `src/game/desertseam2112.js`.

Switch: `?desertseam2112=old` (all), or `=old-exit`, `old-ledge`, `old-mud`, `old-roof`, `old-coping` (several joined by commas).

Evidence: automated runtime (headless Chromium) and play-camera pictures. Not played by hand. Positions are desert-local metres.

| # | Where | Fault | Cause | Fix |
|---|---|---|---|---|
| 1 exit | Bald Mountain's lid, the way out of the Esmer hangar | He came out facing the rim; Up stopped dead at (−14, −77.3) | `EB.hatchOut` was 0.2 m west of the ramp's mouth | `hatchOut.dx` −0.6 (was −1.4): in line with the ramp. Straight on past its head the top's edge is a 10 m fall, so a low steel guard rail (0.85 m, 3.1 m wide, the base's iron and teal) stands across that line, 0.45 m in from the edge. **Up held 5 s ends at (−13.2, 10.52, −73.34), at the rail.** Both ends are open; he walks round it |
| 2 ledge | The mesa's south-west corner (−19, −72.4) | The concrete slab ran out over the climb path as a bare 0.3 m plate in the air | The slab is a square; the rock under that corner is cut away for the climb | The rock carries it: a shoulder in the mesa's own rock from the slab's two edges down into the cliff. No collider. The slab, the shelter and the post are where they were |
| 3 mud | The oasis's south tip | Dark slivers on the sand round the water | The mud sheet runs 0.7 m past the pool's outline and 4 cm under the falling beach; its cells and the ground's differ, so it cut through | Past the outline, and where the ground falls to the beach, the sheet lies 0.35 m under the sand. Material, colours and water levels untouched |
| 4 roof | East of the cool room (−71, −7), facing west | A stone bar, or a whole parapet, across the picture | The follow camera stood 0.73 m from S39's parapet; its near plane is 1 m, so it cut the house open | A camera volume over that roof (`roomocc.js`), 0.6 m past its walls and 1.8 m over it: the camera keeps off it. Nothing he can touch; `engine/camera.js` not edited |
| 5 coping | The quay ring's head by the FERRY board | A jagged dark line | The copings lay 1 cm over the floor and the lip broke up at a distance; at the head the coping was a 2.7 m strip of narrower stones that stopped at the white blocks | All the ring's copings flush with the floor. At the head there is no coping strip: the floor's own stones run on to the edge, as over the arm's end (2112g) |

Notes:

- The guard rail is new. Without it the corrected heading walks him off the edge.
- An old save at the old exit spot loads there, free, and walks out up the ramp.
- With the pool low, the thin mud strips that ran on past the south tip are gone too. They were the same sheet coming through the sand.

Not this pass: the sand strip at z −47.6, the FERRY TICKETS sign (both with the cloud), the temple's back wall.

## Tests

Automated runtime, headless, one at a time, on this branch: `tests/desertseam2112.mjs` 8/8 (a check or more per fix, and the old switch; the rock is 2.63 m or more over the climb path); desertown2112 17/17, harbourflat2012 6/6, desertwalk2112 9/9, desertleft2112 13/13, ch1416-polish 21/21 (the hatch's way out), chapter4 61/61, module-parse PASS.

Pictures: `captures/desertseam-2112/`, before on top: `exit-stack.jpg` (after 5 s of Up), `ledge-stack.jpg`, `mud-stack.jpg` (full pool), `dry-stack.jpg` (low pool), `roof-stack.jpg`, `cop-stack.jpg`.
