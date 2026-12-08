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
| Citadel outdoors | citadel | every spot and view looked at; 5 fixed; swept |
| Citadel's rooms | 36 rooms | every sheet or view looked at; nothing to fix |
| Zeelich outdoors | zeelich | every spot and view looked at; 1 fixed; swept |
| Zeelich's rooms | 12 rooms | every room seen from above, four close; nothing to fix |
| Desert outdoors | desert | every spot and view looked at; nothing to fix |
| Hamalayi outdoors | hamalayi | every spot and view looked at; nothing to fix |
| Cloud isles outdoors | 9 isles | spot lists, 25 spots close, 17 views: **partly looked at**; 2 fixed; swept |
| Ballastra outdoors | ballastra, bl_arches, bl_gardens | spot lists, 2 spots close, 6 views: **partly looked at**; nothing to fix |
| **Not looked at** | Principal Island (p68 and its rooms); the desert's, the Hamalayi's, the isles' and Ballastra's rooms (the `ih_*` houses, `ham_hall`, `bl_*` rooms, `wm_*`, `esmer*`, `obsv`, `butemple`, `condA/B`, `buhall`, `bumaze`, `arena`, `dome209in`) | inventory numbers only (`NOSHOTS=1`), no picture judged. Later chapters' states nowhere |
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

## Citadel's rooms

36 rooms pictured (`captures/clutter613/<room>/sheet.jpg`), every sheet or view from above looked at. No fix: what the
rules found is furniture standing as furniture does. 25 rooms judged, 11 in files WEDGE-613 is editing (looked at,
listed, nothing to fix there either).

| Room | Props / findings / spots | What was found | Verdict |
|---|---|---|---|
| house | 75 / 2 / 2 | the coat stand 0.9 m beside the front door; the toy corner (9 pieces in 4 × 4 m) | keep: a coat stand by a door; the play corner is the story's |
| office | 33 / 6 / 3 | the corner plant 0.5 m from the door's trigger, behind the open door leaf; three filing cabinets side by side; the desk's cell | keep: the plant is in the corner, not in the way in; a cabinet block |
| projoffice | 57 / 7 / 5 | cargo crates by a desk; two desks pushed together; two cabinets | keep: a double desk, a store corner. The room is dark in the pictures: judged from above and by outline only |
| control | 26 / 3 / 2 | two cargo crates; the three consoles | keep: one console desk in three parts |
| workshop | 34 / 3 / 3 | the helix model "inside" the drafting table; the stove corner; the flying machine's corner | keep: the model stands on the table; a workshop is full by intent, the middle is clear |
| lighttop | 22 / 1 / 1 | two barrels 0.5 m apart at the rail | keep |
| cellar | 18 / 2 / 2 | two bookcases side by side; two crates and a barrel in the corner | keep |
| tavern | 64 / 5 / 5 | the jukebox 0.8 m beside the cellar door; a plant 0.8 m beside the way out; tables and chairs; the bar's two counters; two barrels | keep: both stand beside their door against the wall, not before it |
| bazoo | 39 / 2 / 2 | the till's cell; three goods tables along the back wall | keep: a shop |
| ticket | 25 / 1 / 1 | the waiting chairs, coat stand, umbrella stand | keep |
| pharmacy | 28 / 4 / 3 | a basket touching the bauble tree on the counter; two shelves in the corner; two jars | keep: counter goods |
| baggage | 25 / 2 / 2 | two crates; two drums | keep |
| tralucave | 39 / 3 / 1 | three barrels in a corner | keep: a store |
| cschool | 20 / 1 / 1 | four tables with benches | keep: a class |
| terminal | 18 / 5 / 2 | Lomba's stop in the seat row; seats, plants and a table in one cell | keep: he sits there |
| valves | 3 / 1 / 1 | two cargo crates | keep |
| archive | 16 / 6 / 6 | bookcases back to back (four times); three cabinets in a line; two crates | keep: library stacks |
| well, tavcellar, nbrhouse, pumproom, nellhouse, upper, council, kc_tunnel | 8, 18, 26, 8, 21, 4, 15, 10 / 0 | nothing found; seen from above | keep |
| **later** (WEDGE-613's files): sewer, sewervault, sewerglobe, wtent, school, asylum, c3shaft, c3deep, c3gallery, c3sendell, c3core | 6, 4, 2, 4, 39, 123, 60, 63, 23, 16, 42 / 1, 0, 0, 0, 6, 9, 4, 2, 0, 0, 1 | sewer: two barrels; school: refectory tables in rows; asylum: two glass tanks side by side, a sleeper's stop on his bed, lockers in pairs; c3shaft: pipes through each other at the column (one machine), a crate at the crystals; c3deep: three barrels; c3core: the core's seven parts | nothing to fix after WEDGE-613 by this pass: all read as one machine, one set or a row of furniture |

No stuck sweep: nothing changed in a room.

## Zeelich (outdoors)

560 props, 17 findings in 11 spots, all 11 pictured and judged; 24 views from above looked at.
Sheet: `captures/clutter613/zeelich/sheet.jpg`.

| # | What | Where (x, z) | Verdict |
|---|---|---|---|
| 1 | The market stall with its two crates | 2419.7, -7.4 | keep: the stall's stock |
| 2 | A DRESS-139 fruit crate set into the cart wheel that leans on a house wall; two barrels beside | 2392.1, 11 | **fix**: the wheel had no collider, so DRESS-139's placer saw a free wall. The wheel is solid now (zeelich.js); the crate stands at another wall |
| 3–6 | A bench with its bin, four times along the street | 2385.5, 4.7 … | keep: a bench's bin (bins are SIGNS-613's) |
| 7 | A planter and a board | 2356, 5.6 | SIGNS-613's (the board) |
| 8 | A DRESS-139 drum planter at the foot of a cage lamp, against the house | 2380.8, -10.3 | keep: a planter by a wall lamp, 0.5 m clear of its post; the same motif as Citadel's tub and heat post |
| 9–11 | Barrels in twos (the yard, the hut) | 2404.9, 13 … | keep |

From above: the street has a planter, a lamp, a bench with a bin and bunting every few metres; it reads busy but
ordered to the agent. Whether the street's planters are too many is a taste call: **ask**.

Fixed 1 (#2), kept 9, SIGNS-613's 1. After the fix the wheel has a collider and the fruit crate stands at
(2385.5, 8.6), where the hover scooter stood; the scooter found no other free wall and is left out (DRESS-139 lists
it as skipped): Zeelich has 11 of the 12 pieces. Fixes: `captures/clutter613/zeelich/fixes.jpg`.

## Zeelich's rooms

12 rooms pictured, each seen from above; the spots of otrbar, otrhotel, zh_bakery and zh_pelleck seen close. No fix.

| Room | Props / findings / spots | What was found | Verdict |
|---|---|---|---|
| zh_pelleck | 18 / 3 / 1 | the crates of tiles 0.66 m from the door's trigger | keep: the story's crates, in the corner between the door and the wall (0.25 m of room to move), beside the way in, not in it |
| zh_nara | 12 / 3 / 1 | cloud flowers in a row on the shelf | keep: a flower shop's shelf |
| zh_oku | 14 / 2 / 1 | three sacks in a heap | keep |
| zh_bakery | 11 / 4 / 1 | three baskets in a line by the counter | keep: a bakery's baskets |
| otrbar | 26 / 11 / 4 | booths and tables "inside" the gallery's railing; stools at the counter; three booths in a line | keep: booths along a rail, a bar's stools |
| otrhotel | 29 / 7 / 5 | stools in threes at two tables; round tables; two coin machines | keep |
| zterminal | 12 / 1 / 1 | two seat rows | keep |
| kc_goats | 9 / 1 / 1 | the bed corner | keep |
| zcell, kc_pump, kc_mill, celtemple | 10, 6, 6, 14 / 0 | nothing found; seen from above (celtemple is not this pass's to touch) | keep |

## Desert (outdoors)

802 props, 29 findings in 20 spots, all 20 pictured and judged; 19 views from above looked at.
Sheet: `captures/clutter613/desert/sheet.jpg`. No fix.

| # | What | Where (x, z) | Verdict |
|---|---|---|---|
| 1, 10 | A shut door's sign "floating" on its door | 3349.3, -2.4; 3439.4, -115.5 | keep: a board on a door (rule noise) |
| 2–9 | The two camps' tents: a tent's corner "floating", barrels and a stool by a tent | 3388, -47; 3441, -31 | keep: guy ropes and pegs; camp goods beside the tent, not in it |
| 11 | A crate, barrels and a sack on the dune | 3384.6, 4.7 | keep: one camp's goods |
| 12, 17–19 | Jars in twos by house walls; a crate by a jar | 3353.4, 19.4 … | keep |
| 13 | Three jars on a wall top, 1.8 m apart | 3363.8, -44.3 | keep: a wall's jars |
| 14–16, 20 | Barrels and drums in twos and threes at the fence and the pen | 3456.3, -14.5 … | keep |

From above the desert reads sparse; nothing looked overloaded to the agent.

## Hamalayi (outdoors)

455 props, 26 findings in 12 spots, all 12 pictured and judged; 27 views from above looked at.
Sheet: `captures/clutter613/hamalayi/sheet.jpg`. No fix.

| # | What | Where (x, z) | Verdict |
|---|---|---|---|
| 1, 3, 5, 7 | A house's woodpile or hay rack against its wall (the rule read the house as a prop); a DRESS-139 chopping block by the woodpile | 4289.8, 78.7 … | keep: where a woodpile stands; the block belongs by it |
| 2 | Hesk's kit and a crate at the windsock | 4312.8, 89.4 | keep |
| 4, 6, 12 | A crate and barrels by a house wall | 4301.6, -0.9 … | keep |
| 8 | Freight at the cable lift: crates, a barrel, a sledge | 4330.6, -22.5 | keep: the lift's freight |
| 9 | The monastery's prayer wheels either side of the door | 4334, -45.6 | keep |
| 10, 11 | The monastery yard's corner: a cart, crates, a sledge, a barrel, a snowman's balls by the fire | 4327, -38 | keep: a working yard's corner, the yard's middle is clear. Whether it is one thing too many is a taste call: **ask** |

## The cloud isles (outdoors)

Nine isles. Looked at: every spot list, 25 spots close (the worst of each isle), 17 views from above (4 of Otringal's
18, 3 of Knartas's, 2 each of Mosquibee, Under-gas and the Platform, 1 each of the rest). **Not every spot picture was
opened**: what is not named below was judged from its finding's text and its place in the views, not from its own
close picture. `isle_mosquibee` is not this pass's to touch: listed only.

| Isle | Props / findings / spots | Seen close | Verdict |
|---|---|---|---|
| isle_otringal | 2 430 / 36 / 19 | all 12 pictured spots (#1–12): #1 a tower by a door (rule noise); #2 a planter beside the hotel's door; #3–9 crates in twos and threes by walls; #10 a door's sign; #11, #12 stalls with their crates | keep: all beside their door or their stall. #3–9 crates in twos and threes on the quays: stacks. #12–16 bench with bin, pole with signpost: SIGNS-613's |
| isle_knartas | 352 / 46 / 22 | #2 **a big jar before the door of the hut at (44, 37)**; #1 a jar beside the next hut's door; #3 a bench beside a door; #11 a DRESS-139 water butt against Franco's hut; #12 a crate by the zeppelin mast | **fix** #2: the jar set 1.1 m along, beside the next jar, the door clear (zislands.js). The rest keep. #6–10 fence panels "inside" their poles: one fence |
| isle_mosquibee | 284 / 21 / 9 | none | listed only: crates in twos by the hives, two jars and two door signs read as floating (not judged) |
| isle_celebration | 111 / 1 / 1 | none | a bench's bin: SIGNS-613's |
| isle_undergas | 325 / 32 / 13 | #1 a barrel beside the big jars on the slope | keep. #9–13 crates in threes in the yard: stacks |
| isle_platform | 902 / 14 / 8 | #5 a bench on a slope, its low end in the turf | keep: 0.15 m, on sloping ground |
| isle_liftdock | 178 / 15 / 8 | #1 **a 1.5 m crate standing through the deck's corner rail** | **fix**: the crate set 0.4 m in, clear of the rail (zislands.js). The dock is stacked with cargo by intent |
| isle_orchard | 121 / 22 / 7 | #1 crates beside the farmhouse door | keep: beside it |
| isle_oldwatch | 26 / 1 / 1 | none | a bench's bin: SIGNS-613's |

Fixes: `captures/clutter613/isle_knartas/fixes.jpg`, `captures/clutter613/isle_liftdock/fixes.jpg`.

## Ballastra (outdoors)

ballastra 172 props / 10 findings / 6 spots; bl_arches 260 / 6 / 2; bl_gardens 143 / 4 / 2. Looked at: the spot lists,
2 spots close (ballastra #1, #2), 6 views from above (2 of each). Not every spot picture was opened. No fix.

| Area | What | Verdict |
|---|---|---|
| ballastra | #1 a crate at the foot of the quay steps; #2 a sack in a barrow; #3–6 crates in twos and threes | keep: a loaded barrow; quay goods |
| bl_arches | crates by a stall; crates, a sack and a jar crate | keep |
| bl_gardens | a sack in a barrow; crates and a sack | keep |

## Sweeps and checks after Citadel

<!-- SWEEPS -->
Stuck sweeps (`tests/stuck-sweep.mjs`, `KITS=1`), all VERDICT PASS, 0 trapped, 0 not out fast:
- Zeelich, round the wheel (`AT=2394.16,10.38,6 MAXR=12`): 1 225 cells, 0 notches.
- Knartas, the whole isle: 8 894 cells; 2 listed corners, neither at the jar: (2255.0, 1813.3) is on the known list;
  (2259.7, 1825.5), 60°, is the bench beside the door of the hut at (28, 29) (spot #3, not moved by this pass).
- The lift dock, the whole isle: 556 cells; 2 listed corners, at (4204.8, 1817.3) and (4189.7, 1809.5), 13 m and 28 m
  from the moved crate, both between rails that this pass did not touch.
The inventory after the fixes differs from before only by the moved pieces (Zeelich: the fruit crate moved, the hover
scooter left out; Knartas: the jar; the lift dock: the crate). `node tests/dialogue-check.mjs`: PASS.
`SERVE=1 node tests/feedback-guard.mjs` (GUARD-319), all 16 chapters, once, with every fix on: 163 passed, 2 failed.
- ch09 TALKVIEW: `zr_tuppa` at (2398.4, 6.5) on Zeelich behind a merged batch 2.5 m from the lens. The registry
  already names this one as failing in long runs only (its notes under row 209). The nearest piece this pass moved
  is 6 m away (the wheel's collider; a collider is not drawn).
- ch16 SCENE: the core's opening scene was not live when the check looked (`said: 0`). No piece of this pass is in
  the core or its rooms.
**Neither was shown to be independent of this pass**: the re-run of chapters 9 and 16 (and a run with
`?clutter613=old`) did not get the shared browser before this pass stopped. To do next.
<!-- /SWEEPS -->
