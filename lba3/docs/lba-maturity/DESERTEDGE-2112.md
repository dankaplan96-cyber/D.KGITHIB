# DESERTEDGE-2112: the Esmer base's landing, and the park post

Registry row 415. Switch: `?desertedge2112=old`. Code: `src/game/desertedge2112.js`, called from the climb's rope loop in
`src/game/esmer202.js`. Evidence: **automated runtime** (headless Chromium, SwiftShader), staged; not played by hand.

## 1. The round door on Bald Mountain: fixed

The way out faces the landing's outer edge. The climb was approved with "rope posts on the outer edge and no jump"
(ESMERBASE-202.md), so the edge is not a way down. No piece of rope is missing: the rope was only drawn, and between the
posts he walked under it, 7 m down.

The rope between the landing's four posts (three spans) now stops him. Nothing new is drawn, and the ball and the camera's
sight pass it as before. The path is open both ways.

- Out of the door, Up held 3 s: he stays at 7 m. With Left or Right added he walks off along the landing.
- Pushed at the rope from 24 spots and headings, and beside the door: never through it, never held.
- A save on the rope's line or up to about half a metre outside it loads him on the landing, free to walk. Further out the
  cliff is too steep to stand on.

## The rest of the rope: for the owner to decide

Everywhere else on the climb the rope is still only drawn. Walking straight out under it from the middle of the path
(measured before the fix; the posts are counted from the foot, 0 to 14):

| Between posts | Path height | Ends up |
|---|---|---|
| 0–1 | 2.9 m | on the sand beside it, no fall |
| 1–2 | 3.5 m | 1.3 m down |
| 2–3 | 4.1 m | 3.3 m down |
| 3–4 | 4.6 m | 4.3 m down |
| 4–5 | 5.2 m | 5.1 m down |
| 5–6 | 5.7 m | 5.7 m down |
| 6–7 | 6.3 m | 6.2 m down |
| 7–10 | 7 m | the landing: closed now (was 6.8–6.9 m) |
| 10–11 | 7.5 m | 7.4 m down |
| 11–12 | 8.3 m | 7.8 m down |
| 12–13 | 9.0 m | 8.3 m down |
| 13–14 | 10.5 m | 9.5 m down |

He lost no health in any of these falls. The same collider would close the rest.

One more open edge, reported by the cloud's probe and not measured here: Up held 5 s from the hangar's ladder takes him up
the X lid's ramp and over the top's edge, from 10.5 m down to (−10.33, 2.74, −68.78). The same with the old switches.
Nothing built there.

## 2. Temple Park, (48.73, −71.06): left

It is a drawn balustrade post, the end of the fence west of the well. Its collider is the post's own size (0.8 × 0.8 m), so
there is nothing to trim.

Straight past it to the east is not free either: Odo's flower bed (PARK-170) stands at x 49.5–51.6, a story prop, its
collider 5 cm over its kerb. The way north is between the bed and the east fence, about 2 m wide; walked at x 53.

## 3. The view's restart at the `esmerbase` door: the normal door

Logged on the walk down the climb: he passes through the door's zone, goes into `esmerbase` (one restart) and comes out
again (one restart). No fix.

## 4. The bunkhouse's way out (`ih_s28`): no change made

The report: a player who comes out and turns back can walk into the post cabin beside it. That is real. The landing is
(84.3, −13.9), and the game then walks him about a metre on, west, toward the cabin's porch post. Four landings were tried,
36 times each: out, Up held on for 0 to 1 s, turned round to within 20° either way, Up held 3 s.

| Landing | Back in the bunkhouse | Into the cabin | Neither |
|---|---|---|---|
| (84.3, −13.9), today's | 17 | 7 | 12 |
| (84.76, −13.9), the door's stand | 14 | 3 | 19 |
| (84.3, −14.9), 1 m south | 4 | 0 | 32 |
| (84.3, −14.4), half a metre south | 7 | 2 | 27 |

The door's stand is inside the bunkhouse's own door ring (0.55 m from its middle, the ring 0.85 m) and the gain is within
the trials' noise. A metre south never leads into the cabin, but straight back from there is the wall, not the door. The
turns are simulated keys, clumsier than a player who looks where he goes.

## Tests

From `lba3/`: `SERVE=1 node --import file:///C:/Users/danka/dev/setup/pw-hook/register.mjs tests/desertedge2112.mjs`

`desertedge2112` 8/8 (with `=old` the fall is back), `desertwalk2112` 9/9, `desertcam2112` 7/7, `chapter4` 61/61,
`module-parse` PASS.

`desertrooms2112` stops for the known planner reason: 32 checks pass (the whole door tour), then the test's walker cuts the
corner of the X lid's ramp over DESERTWALK's west cheek and sticks, and the test ends without a verdict. The same with
`?desertedge2112=old`. The cloud found the cause and changes the test on its merge candidate; not changed here.

Picture, before over after, the play camera after 3 s of Up out of the door: `captures/desertedge-2112/esmer-door-up3s.jpg`.
