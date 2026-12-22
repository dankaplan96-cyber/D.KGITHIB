# DESERTCAM-2112: the follow camera over Desert Island, chapter 4

Registry row 414. Switch: `?desertcam2112=old` (none of the below). Base: `ccr-c1c2c4b9-dep6ed` at `e660fea5a`.
Camera only: no geometry, collider, id, story or save change. Code: `src/game/desertcam2112.js`, and two lines in
`src/game/desert.js` (the import, and one call at the end of `buildDesertSteps`: the post's sign has to be marked before
the draw merges).

## How it was looked at

**Automated runtime, staged**: Playwright, SwiftShader, 960 × 540, chapter 4 (`chapterKey` 'dig'), Follow / Medium /
Classic. Twinsen is placed, then walked by held keys or the planner. Nobody played it by hand, and no motion clip was
watched. Not covered: the controller and mouse, other window sizes, the free camera (its probe did not get out of the
cave), other chapters.

"Hidden" below: frames (of 60 a second) in which the lines from the camera to both his head and his chest are cut by a
drawn opaque triangle; the longest run in brackets where it differs. His blue silhouette still shows through. All 34 + 26
walks and the door exits were measured on the final build; two walks recorded nothing (see the end).

## Fixed

| Spot | Before (`=old`) | After |
|---|---|---|
| Out of the sand-horn's cave (S184, `monsterroom`) | behind the crag: hidden 61, camera behind the rock's faces 23 frames. LBA camera: hidden 95 | hidden 0, behind a face 0. LBA camera: 0 |
| The research post's gate sign, walking on from the gate into the yard | the board over him: hidden 142 (72) in one walk, 212 (161) in the test's | hidden 0–1; the board fades to a quarter while it is in the line |

1. The camera's colliders for the crag stop lower than the rock is drawn. It now has three volumes with the drawn rock's
   own height (`roomocc.js`, as the café and the arch have). The view out of the cave is steep for the first second and
   a half, then drops to the usual one in about 0.15 s. That drop is the rig's own, but it starts from higher than
   before: the peak pitch rate was 2.0–3.3 rad/s against 1.8. **Worth a look by eye.**
2. `awningFade`, as the canvases; the sign is kept out of the draw merges. The post's gate was shut in the test's state,
   so the walks start on the gate's line, not outside it.

## Fine (hidden half a second or less, or not at all)

| Place | Hidden |
|---|---|
| Quay net to the dock; Port Ludo to the plaza | 0 |
| Fountain; bazaar (both walks) | 2; 0 |
| Café front, spin by the café; Kesh arch north / south | 0; 0 / 14 |
| Kesh street to the café (roof parapet; see the camera step below) | 13 |
| Baldino's door, the granite house | 0 |
| School: yard to door / away / along the face | 12 / 18 / 20 |
| Crater: graves, trench, both gates in and out; flight down | 0–1; 18 |
| Ilka's camp | 12 (10) |
| Bald Mountain: climb; up the spiral / down | 0; 22 / 8 |
| Temple Park: well to the temple, stair foot | 0 |
| Hacienda: approach, yard, iron door, shore; islet cove | 0–4 |
| Dig: gate to rim, three ramps, gate to floor (see the camera step below) | 0 |
| Oasis: pump, edge / round the bank (the water tower's legs) | 0 / 106 (23) |
| Great hall, condenser ruins | 0–4 |
| Door exits: `schoolfoyer`, `ih_house_s40`, `ih_hacienda`, Kesh houses 0, 1, 3, `buhall` (both), `esmerhangar` | 0 |
| Door exits: Kesh houses 2 / 4, `bu_well`, post cabins 0 / 2 | 10 / 4, 3, 5 / 11 |
| Door exit `ih_s28` (the derrick's ladder; he is seen between) | 27 |

## Left

| Spot | What | For |
|---|---|---|
| Dig gate, in from outside | the camera steps 1.5 m in one frame as it ducks the gate, and on the way to the floor its pitch jumps 0.47 rad in one frame | the shared rig (`engine/camera.js`): a global change, out of this row |
| Kesh street to the café | a 1.4 m step in one frame as he comes back into view | the same |
| Bald Mountain, down past the `esmerbase` door | the view restarts in one frame (0.42 → 1.00 rad) as he shifts 0.8 m; the door taking him in and out (logged, DESERTEDGE-2112) | none: a normal door |
| `esmerbase` way out | holding Up walks him off the landing under the rope, a 7 m fall; hidden 55 (43) | fixed in DESERTEDGE-2112 |
| Beside the harbour quay | the way from the quay to Port Ludo wades along the 2.17 m quay: hidden 208 (55) | harbour |
| Bald Mountain top, round the lid | under the shelter's roof: 43. The roof is part of the merged island mesh, so it cannot fade alone | world art |
| Crater forecourt, up the flight | 32 | world art, if it bothers |
| Temple Park's gate board | 41 (37) walking in. Tried a camera volume: 5, but the camera swung (7.6 rad/s against 0.6), so it was taken out. One mesh with four other boards: it cannot fade alone | world art |
| North of the park's well, standing | the red-leaf tree's crown over part of him all the while (both lines cut 8 frames); walking past it, 0 | world art |
| Temple Park, (48.73, −71.06) | a balustrade post stops a straight walk north (not a camera matter) | none: DESERTEDGE-2112 |

Not measured: `ih_post_cabin1`'s way out, the spin by Tarra's door, the dig from the floor back up (no frames recorded).

## Tests

From `lba3/`: `SERVE=1 node --import file:///C:/Users/danka/dev/setup/pw-hook/register.mjs tests/desertcam2112.mjs`

`desertcam2112` 7/7 (both fixes, and both faults back with `=old`), `camera-doors` 4/4, `chapter4` 61/61, `island-doors`
(`REGIONS=desert`) 16/16, `module-parse` PASS (795 files).

Pictures, before over after, the play camera: `captures/desertcam-2112/s184-exit.jpg`, `post-sign.jpg`.
