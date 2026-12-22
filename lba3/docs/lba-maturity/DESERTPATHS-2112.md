# DESERTPATHS-2112: the original's pale sand paths (Desert Island)

Registry row 419. The owner approved it from the compare sheet (22.12). Switch: `?desertpaths2112=old` (the five brown
tracks as before; also under `?desert1812=old`). Code: `src/game/desertpaths2112.js` (the lines, the weight), small hunks
in `desert.js` (`colorFn`, `splatFn`, `placeClear`). Positions are desert-local metres.

## The lines

They follow the original's drawn ground: its path tiles were laid out from above, and their middle line and width
measured every 4 m. The numbers in the code are our own polylines after those measures. Nothing of LBA2 is in the repo.

| Line | Way | Width |
|---|---|---|
| round | the landing's east edge (−41, −81.5), north round Bald Mountain, the north shore, round the Hacienda, down the east coast, past the dig's rim, up to the park's gate | 3.6–7 m |
| dunes | the landing, south of Bald Mountain, across the dunes to the park | 3.8–5 m |
| temple | the park, west of the temple's forecourt, north to the shore | 3.8–5.4 m |
| gate | past the kiosk to the park's gate (the original's court) | 4–4.8 m |
| crater | the original's fainter way to the crater's gate | 2.8–3 m |

2,710 m² of path in all, our own ways included (the original's path tiles: 2,640 m², 3,250 m² with their worn edges). Of 145 points of the first three
lines, 138 lie on the original's path or within 0.3 m of it. The other seven:

- one point is the join to the landing's kerb (our landing ends 3 m short of the original's path);
- three, up to 2.5 m west: the temple's forecourt stands on the original's line there;
- two, 0.5 and 1 m north: a bench and a tripod stand by the dig's rim;
- one, 0.7 m: the temple's back corner.

## The look

The path is the ground itself: a paler, warmer tone in the terrain's vertex colours, with about two fifths of its texture turned
to the calm earth grain so the sand's ripples are quieter. No second surface, so nothing can flicker. The edge fades over
about 1.6 m and wanders by up to 0.35 m. In the low parts (0.05 m) the wet sand's brown is left out. No height changed.

## The five brown tracks

| Track | Now |
|---|---|
| 1. The old pier (−86, 4) to the fork (0, 9) | From the town's terrace (−41, 5) east: **kept** in the path look, as the way to the dig. West of the town: removed (it led to the pier that is gone) |
| 2. The fork to the dig (50, 27) | **Kept**: the original has no dig |
| 3. (−22, 7) to Ilka's camp | Removed. The dunes path passes 8 m north of the camp; a 2 m spur turns off to it |
| 4. The fork to the condenser hall (10, 44) | **Kept**: a place of ours no original path reaches |
| 5. The plaza to the School's old place by the harbour | Removed: DESERTTOWN2's lanes and the landing are the way there |

The research post and the pump had no track, and none was made. The post's gate is on its west side, behind the rock; the
original's path passes 10 m east of its fence.

## Kept as it was

- The sand-yacht's ways. Its way to the camp ran along track 3 and now crosses plain sand; the ground under it is the
  same, and Hesk's stops are unchanged.
- Every building, door, read, person and solid. One stone at (99.9, −22.4) that lay on the path is cleared
  (`pathClear`, filtered after the island's draws, so the rest keep their places).
- `trackDist` and `paths.js` still hold the old tracks: the ground was eased along them, and the scatter keeps clear of
  them. Only the paint changed.

## Tests

TESTS_HERE

## Pictures

`captures/desertpaths-2112/`, before over after: `1-harbour-join`, `2-bald-mountain`, `3-park-gate`, `4-hacienda` (play
camera), `5-from-above`. The sheet with the original is study material only:
`C:\Users\danka\dev\setup\lba2study\desert\review\2212\12-desertpaths-original-before-after.jpg`.
