# CLUTTER-613: odd duplicates, things in odd places, things against each other, overload

Asked by the user, 8.12, after a picture of two signs side by side: "did you go over the whole game for the odd
duplicates, things standing in odd places, double signs, things standing next to each other, visual overload?" The
honest answer was no. This is that pass, area by area, Citadel first.

Evidence: **Automated runtime only (SwiftShader)**. Nobody played this. Every picture was judged by the agent, not by a
person. Sign against sign (signposts, notice boards, bins as pairs) is SIGNS-613's and is not listed here.

Switch: every fix is on by default; `?clutter613=old` gives each area exactly as before (`src/game/clutter613.js`,
`CLUTTER613`). Nothing is saved, so an old save loads into either world.

## Tools

- `SERVE=1 ONLY=<area,…> node tests/clutter613.mjs` builds each area as the game does on the way there
  (`regions.buildAsync`, Blender kits in) and writes `captures/clutter613/<area>.json`: every placed prop (kind, x, z,
  size, where it comes from) and the findings, grouped into numbered spots, worst first. `NOSHOTS=1`: no pictures.
- How props are listed: the placement recorder (`tests/lib/placerec.js`, `placecollect.js`, `placeout.js`) names every
  piece by its builder with its drawn footprint. What is placed after the build from a list has no builder name, so it
  is read from the lists: the street dressing (`W.cityDress.items`), the givers (`W.givers`, `R.givers`), DRESS-139
  (`R.dress139.placed`) and NATURE-142 (`R.nature142.placed`), each with its own collider's footprint. Every collider
  of the area is in the JSON too. No registry was added to the builders: the lists above already hold the kinds.
- Rules (`tests/lib/clutter613-judge.mjs`): `pair` two of one kind closer than max(1.2 m, 1.5 × size), not stacked;
  `row` three or more of one kind in an even line; `overlap` footprints overlapping over 25 %; `near` (outdoors) props
  of different builders under 0.3 m apart; `inwall` a prop's middle in a building's collider; `door` within 0.9 m of a
  door or exit trigger; `path` on a path's centre line (Citadel); `dense` a 4 × 4 m cell fuller than the area's 96th
  percentile (at least 6); `float` / `sunk` more than 0.12 m off the ground; `person` a person's stop inside a prop;
  `place:*` what `tests/lib/placejudge.mjs` finds, less `tests/place-scan.mjs`'s LEFT list.
- Pictures: `python3 tools/clutter613-sheet.py <area>` makes `captures/clutter613/<area>/sheet.jpg`: views from above
  (a room whole; outdoors each 12 m square holding four props or more) with the spots numbered, then each spot from
  the play camera and from nearer with the pieces outlined. `FIXES=tools/clutter613-fixes.json TAG=before|after`
  and `python3 tools/clutter613-sheet.py fixes tools/clutter613-fixes.json` make `<area>/fixes.jpg`.
- Limits: the state is a new game's (chapter 1); what a later chapter adds or shows is not seen. A piece the recorder
  cannot name (Ballastra's and p68's merged batches) is seen only by its collider. Fences, kerbs, steps, lamps in a
  row, pews and the like are not counted as pairs or rows: they are meant.

Verdicts: **fix** (done behind the switch), **keep** (with why), **ask** (a taste call for the user), **later** (in a
file another agent is editing: to fix after WEDGE-613).

## Status

<!-- STATUS -->
| Slice | Areas | State |
|---|---|---|
| Citadel outdoors | citadel | looked at, judged, fixed, swept |
| Everything else | | not looked at yet (inventory numbers only, no picture judged) |
<!-- /STATUS -->

## Citadel (outdoors)

1 918 props, 82 findings in 32 spots, all 32 pictured and judged; 34 views from above looked at.
Sheet: `captures/clutter613/citadel/sheet.jpg`. Fixes: `captures/clutter613/citadel/fixes.jpg`.

| # | What | Where (x, z) | Verdict |
|---|---|---|---|
| 1 | Twinsen's door: a pot each side of the door, 0.78 m from its middle; heat post by the left pot | -46.3, 78.2 | keep: the door's own flanking pots, the way in is clear between them |
| 2 | The tavern's door: a pot 0.45 m from the door's middle, at the jamb, against the awning's pole | -45.6, 26.6 | **fix**: the pot left out, its collider with it (town.js). Moved to the door's other side it pushed the heat post round and stood against it |
| 3 | Nell's lean-to: the workbench "inside" the lean-to, Nell's stop under its roof | -102.8, 33.2 | keep: one structure (place-scan LEFT) |
| 4 | The pink house's door: a flower pot standing in the door's flower tub, the heat post a third thing | -31.9, 19.4 | **fix**: the pot left out, its collider with it (town.js) |
| 5 | The bug houses' doors: a broom and bucket in the tub, between two doors' tubs and the heat post | -57.0, -11.1 | **fix**: the broom and bucket left out (citydress.js) |
| 6, 13 | The depot yard: barrels, crates and a loaded hand cart by the fence | -75, -77 | keep: a yard's stock, one builder (place-scan LEFT) |
| 7 | Dov's stop inside his desk | -4, 34.9 | keep: he sits at it |
| 8 | Corla's stop inside the kiosk | -35.2, 35.9 | keep: she is the kiosk's clerk |
| 9 | Two barrels 0.32 m apart by the Weather Wizard's tent | -92.1, -69 | not seen: nothing is drawn there in a new game (the outlines are empty); left, see "Not judged" |
| 10 | The harbour's crate stack by the Esmer building | -80, 42.8 | keep: a stack |
| 11 | The well "on a path" | -41.6, -4 | keep: the square's well |
| 12 | Two barrels at Twinsen's house corner | -48.5, 74.5 | keep: the story's barrels (the water joint behind the near one) |
| 14 | The cellar hatch flush with the paving | -27.8, -61.6 | keep: a hatch |
| 15 | A crate and a barrel at the stall's west end, on the square's rim | -47.8, 2.8 | keep: the stall's stock (place-scan LEFT) |
| 16 | A bin and a bench at the shop | -35.2, 1.2 | keep: a bench's bin |
| 17 | The customs stack: four tech crates and a flag pole | -116.9, 39.5 | keep: a stack |
| 18, 28 | The spaceport's hand cart and cargo crates | 7.6, 28.6 | keep: luggage |
| 19, 24 | The baggage hall's front: bench, bin, an original post, tub, heat post, tub along 6 m of wall; a bin at the tulip bed's end | -91, 31 | keep: a row along a wall, each thing clear of the next (0.9 m at the nearest) |
| 20 | The stall's east end: fruit crates between the info stand and the stall's heat post | -49.4, -2.1 | **fix**: the crates stand at the stall's other end, (-45.3, 1.3) (citydress.js) |
| 21, 22 | A flower tub at the foot of a house's heat post (stone house, water office) | -28.5, -19.6; -65, 12.7 | keep: the houses' motif, tub and post by the door |
| 23 | The water office: milk churns against the door's tub | -64.8, 8.5 | **fix**: set further along the wall (citydress.js) |
| 25 | The neighbour's door: a washtub against the heat post | -30.6, 77.8 | keep: tried further along, it then stood past the house's corner in the open; as it was is better |
| 26 | The customs booth, the tulip bed and the ferry's board | -108.9, 36.9 | keep (the board is SIGNS-613's) |
| 27, 29–32 | Crate stacks and barrel groups in the fort and the depot | fort, depot | keep: stacks, one builder each |

Fixed 5, kept 22 spots, not judged 1 (#9). After the fixes the inventory differs from before only by these pieces
(and the bottle crate at the pink house, which took the place the pot left, 0.8 m on): 1 918 props to 1 915, 32 spots
to 27.

Stuck sweep (`tests/stuck-sweep.mjs`, `AT=x,z,y MAXR=12` round each changed spot, reports
`captures/stuck-sweep/clutter613-citadel-*.json`): 1 254 to 1 474 cells each, 0 trapped, 0 not out fast; one listed
corner of 21° at (-51.6, 26.9), the tavern awning's far pole against the wall, there before (the pole and wall are
the same with `?clutter613=old`) and 6 m from the pot. VERDICT PASS five times.

From above (34 views): the square, the lane, the harbour and the fort read calm after CLUTTER-203 and DENSE-512; no
corner looked overloaded to the agent.
