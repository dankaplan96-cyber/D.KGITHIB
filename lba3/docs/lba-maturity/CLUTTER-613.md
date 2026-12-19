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
| Cloud isles outdoors | 9 isles | part 1: spot lists, 25 spots close, 17 views; parts 4-5: every view and spot (see Part 5); fixed: 2 (part 1), 1 (part 4), 4 (part 5, one a z-fight); swept |
| Ballastra outdoors | ballastra, bl_arches, bl_gardens | every view and spot (Part 5); nothing to fix |
| Part 2: the other rooms | 98 rooms (`ih_*` homes, `ham_hall`, `bl_*`, `wm_*`, `esmer*`, `condA/B`, `butemple`, `buhall`, `bumaze`, `obsv`, `arena`, `dome209in`) | every room seen from above, spots close where found; 5 fixed; swept |
| Part 2: later chapters | every area at chapter 11 (`base-11-town`) and chapter 15 (`base-15`) against a new game | inventories compared; each outdoor difference pictured in Citadel; 1 fixed (a ch. 11 bale); swept |
| Part 3: the user's answers (9.12) | the seven Otringal homes, the two shelf rooms, Bero's line | homes varied, the tall-piece rule (3 rooms change), "Sacks by the wall"; swept |
| Part 4: every chapter's state (9.12) | every area in the 16 chapters' states (13 fixtures, 4 staged) against a new game; `celtemple`, `isle_mosquibee`; what a state hides | differences pictured; 5 fixed (Ione, Rudd, the gather point's cart, the first farm's cart, Mosquibee's jars); swept |
| Part 5 (9.12) | the 11 fixture variants against their bases; the 8 other isles and Ballastra outdoors, new views; worldfit's z-fights | variants' differences pictured, nothing to fix; every isle view and spot opened; 6 fixed (2 z-fights, 3 pieces on the isles, the Zeelich wheel's collider); swept |
| Part 6: Principal Island (10.12) | p68 and its five rooms (`p68_tavern`, `p68_library`, `p68_lock`, `p68_embassy`, `p68_hq`), new game, chapter 7 and chapter 13 with the island's story done | judge tuned for the island; every spot, 95 views and every room looked at; 4 fixed (a ladder, a buried basket, a tank's collider, a bedroll in the library's doorway); 1 asked; swept |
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
ordered to the agent. Whether the street's planters are too many is a taste call: **ask** → the user said keep (9.12).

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
| 10, 11 | The monastery yard's corner: a cart, crates, a sledge, a barrel, a snowman's balls by the fire | 4327, -38 | keep: a working yard's corner, the yard's middle is clear. Whether it is one thing too many is a taste call: **ask** → the user said keep (9.12) |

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

## Part 2: the other rooms and later chapters

Evidence: **Automated runtime only (SwiftShader)**, as above. Same switch: `?clutter613=old` gives every room and
area exactly as before.

### The rooms (new game)

98 rooms, every one seen from above (`captures/clutter613b/rooms-00.jpg` … `rooms-16.jpg`, six to a sheet), each
finding's spot seen close where the judge listed one. Otringal homes 23, Knartas homes 20, the other isles' homes 12
(Mosquibee 2, Celebration 1, Under-gas 1, Platform 7, Orchard 1), the desert's homes 12 (Kesh 5, the post's cabins 3,
`ih_s28`, `ih_hall`, `ih_house_s40`, `ih_hacienda`), the Hamalayi's 8 (`ih_ham_*` 7, `ham_hall`), Ballastra's 8 (`bl_*`),
the Wannie mine 3 (`wm_*`), the Esmer base 4 (`esmer*`), others 8 (`condA`, `condB`, `butemple`, `buhall`, `bumaze`,
`obsv`, `arena`, `dome209in`). Six of the last eight record no props (their pieces are merged): judged from above only.

Fixes (sheet `captures/clutter613b/sheet.jpg`, left `?clutter613=old`, right default; `tools/clutter613b-fixes.json`):

| # | Room | What | Fix (file) |
|---|---|---|---|
| 1 | `ih_otringal_3_m59` (Ulla's home) | ORDER-140's dish rack hung in the air 0.32 m off the back wall, before a pilaster: the planner's pilaster fallback pulled it off the wall | a piece hung on a wall is not set out before a pilaster; left out (the log basket takes the free wall) (`ihomes.js`) |
| 2 | `ih_otringal_59_m60` (the horn player's) | the same, before the corner pilaster | the same: left out |
| 3 | `ih_otringal_12_43` (the old couple's) | the same | the same: left out |
| 4 | `ih_kesh_house1` (Lumi's weaving room) | the sleeping mat lay under the loom's bench: the drawn loom reaches 0.43 m past the footprint the planner used | the planner keeps a piece's drawn reach clear when it passes the footprint by over 0.1 m (`ihomes.js`, `rooms140.js` `ihBox`); the mat 0.4 m clear |
| 5 | `ih_ham_lhar3` (Bero's house, Lhar) | the moving-day bundles stood in the log basket: the Lhar dressing did not know the corner pieces | the corner pieces are listed (`IH[room].extras`) and kept clear; with no floor for the crate as well, the bundles alone at the right wall (`hamrooms.js`) |

The planner changes reach only these five rooms: every room's inventory was compared before and after, and with
`?clutter613=old` it equals the base. A first version that used every piece's drawn reach moved floor plants and log
baskets in about 18 rooms; the pictures showed those moves were no better, so the corner pieces keep their places.

Kept, with why: the Esmer rooms' sinks 7 cm into the counter (the counter's own basin); `condB`'s glider tarp by the
gantry (the story's); the plank on `esmerhangar`'s platform; the warehouse crates; bunk beds in pairs; the table between
two mats in `ih_kesh_house2` (a shared meal). Nothing else was found to fix.

### Later chapters

Every area's inventory (`NOSHOTS=1`, with the new `SAVE=<fixture>` of `tests/clutter613.mjs`) at chapter 11
(`base-11-town`) and chapter 15 (`base-15`), compared with a new game's. No room differs. Outdoors, Citadel, the
desert, the Hamalayi, Zeelich and p68 differ. Citadel's chapter-11 differences (the evacuation), the Hamalayi's winch
and Zeelich's chapter-15 pieces were pictured; the desert's were read as numbers only.

| # | What | Where (x, z) | Verdict |
|---|---|---|---|
| 6 | Ch. 11: the second farm's second hay bale stood half over the cliff above the spaceport's footbridge, 1.7 m of air under one side: its height was read 1.6 m away | -24.0, 45.9 | **fix**: it stands west of the first bale, inland, at (-25.6, 45.9), as the other farms' bales do (`evacuation.js`) |
| | Ch. 11: a cart with sacks by the Weather Wizard's tent | -91, -66 | keep |
| | Ch. 11: a segment of the evacuation fence through the square's north-west lamp post | -47, 1 | left: the fence is the story's barrier (WEDGE-613 closed its gaps; OREN's gate is in it), not this pass's to move |
| | Ch. 11: the depot's barrels; a cart on a path; the pump kiosk at its door; the other bales | | keep |
| | Ch. 11: the Hamalayi's cable winch against the cliff | 4329, -20 | keep |
| | Ch. 11: the gather point's cart on a slope | -85.7, 100.2 | not judged: not drawn in this state |
| | Ch. 15: Zeelich's small key and decoration | | keep |

p68's differences (flower boxes) are on an island that is off by default: not looked at.

### Checks

- Stuck sweep (`tests/stuck-sweep.mjs`, `KITS=1`) of the five rooms: VERDICT PASS, 0 trapped; 131, 221, 82, 71 and 35
  cells; one listed notch in `ih_otringal_3_m59`, there before. Report `captures/stuck-sweep/clutter613b-rooms.json`.
  Bero's room again on its own: 35 cells, 0 notches; with `?clutter613=old` 24 cells and 1 notch (the bundles stood in
  the way). The moving-day set and its collider are live in that state: a new game counts as before chapter 6's
  trip, and a probe read `shown: 'pack'` with the bundles' box enabled. A try with the bundles nearest the door (the
  room's look reads "Sacks by the door") left 8 cells: dropped. The look's "by the door" is now loose (they stand at
  the right wall, 3 m from it); the text was not changed.
- Stuck sweep round the moved bale (`SAVE=base-11-town AT=-25.6,45.9 MAXR=10`): VERDICT PASS, 639 cells, 0 trapped, 0 not out fast, 0 notches.
  Report `captures/stuck-sweep/clutter613b-bale.json`. (A bale has no collider; the sweep checks the ground round it.)
  The judge at chapter 11 (`SAVE=base-11-town ONLY=citadel NOSHOTS=1`), both ways: the bale's spot (one side 172 cm
  over the ground) is gone and nothing new is found within 6 m. The bale stands 0.4 m from the farm's cart and 1 m from
  its bundle. 37 spots to 32; the other four are part 1's fixes, which the switch also reverts.
- `tests/island-doors.mjs` with `ROOMS=` the four isle and Kesh rooms: 20 PASS, 2 FAIL, the four rooms among the PASS.
  The same 20 and the same 2 FAILs with `?clutter613=old`: they come from the `ROOMS=` limit (the Knartas walk had
  nothing to walk, the keepers' rooms were not built), not from this pass.
- `tests/hamalayi-life.mjs`: 17 PASS, 1 FAIL (Tenpa `roundM 0`); the same FAIL with `?clutter613=old`, so it is not
  this pass's (`ham_hall` is not changed).
- Saves: the moved and removed pieces hold no saved state. An `ih_*` room's pieces are dressing. Its two looks are
  lines keyed by the room id and the piece's kind, not by index or place, and nothing in these rooms is searched or
  looted. The bale is evacuation dressing. An old save loads into either world.
- ORDER-140 has no checking suite (`tests/rooms140-shots.mjs` is a survey). Its pieces were judged in the pictures.
- No new text. The full feedback guard (GUARD-319) was not run, on the coordinator's instruction, though chapter 11 was
  touched.

### Taste questions (not changed)

Answered by the user on 9.12 and done in Part 3 below.

- **Ask 1**: the Otringal homes are furnished alike: the same bed, stove, chest, shelf, plant and dish rack from one
  planner. `captures/clutter613b/ask1-alike-homes.jpg` (six of them).
- **Ask 2**: a tall goods shelf 0.25 m behind the bed's long side, in `ih_platform_m24_m27` and `ih_knartas_19_m22`.
  `captures/clutter613b/ask2-shelf-by-bed.jpg`.

### Part 2: not looked at

- Principal Island (p68 and its rooms): off by default (`?principal68=1`), last in the order; not reached.
- `celtemple`, `isle_mosquibee`: other passes' to touch; listed only.
- Every chapter state other than 1, 11 and 15; at 11 and 15 the desert's differences were read as numbers only.
- Props that a state hides or shows at run time: the recorder lists what is built, visible or not.
- The isles and Ballastra outdoors are still only partly looked at (part 1's status).

## Part 3: the user's answers (9.12)

The user answered part 2's three questions: "vary them" (the Otringal homes), "move the shelf" (ask 2), and change
Bero's line to "Sacks by the wall". All three are done behind the same switch: `?clutter613=old` gives every room and
line exactly as before. Evidence: **Automated runtime only (SwiftShader)**; the pictures were judged by the agent, not a
person. Nothing is saved and no flag is added: an old save loads into either world.

Sheets: `captures/clutter613c/sheet.jpg` (left `?clutter613=old`, right default, 1x, one row per changed room, from
`tools/clutter613c-fixes.json`: `TAG=before|after` runs of `tests/clutter613.mjs`, then `python3 tools/clutter613c-sheet.py`)
and `captures/clutter613c/homes-above.jpg` (the nine isle homes from above, both ways: `tools/clutter613c-tops.mjs`, then
`python3 tools/clutter613c-sheet.py tops <old dir> <new dir>`).

### 1. The Otringal homes, varied

The seven `k: 'home'` rooms on Otringal (the other 16 Otringal rooms are shops, offices and so on, each its own kind)
were all bed, stove, chest, goods shelf, plant, dish rack and log basket from `KIND.home`. Each now has its own list
(`ihomes.js OTR_HOME`, by room id, so it is the same every time), from pieces the planner already has and ORDER-140's
corner pieces (`rooms140.js ihCorners`, new: the corner pieces by name). Nothing new is modelled. The bed and the table
stay first in the list, so the room's own look stays at the bed and the kind's look at the second piece. The Knartas,
Platform, Lhar and other homes keep `KIND.home` as before.

| Room | Who | Now (corner pieces after `+`) | Out |
|---|---|---|---|
| `ih_otringal_6_m29` | the tile-setter | bed, stove, glass-block shelf (his glazed tiles), crates + log basket | chest, goods shelf, plant, dish rack |
| `ih_otringal_3_m59` | Ulla, fruit seller | bed, stove, chest, goods shelf, crates + log basket | plant |
| `ih_otringal_17_m71` | the sweeper | bed, table, stove, chest + broom, log basket (a bare, tidy room) | goods shelf, plant |
| `ih_otringal_55_m47` | a big family | bed, table, stove, dresser, the children's sleeping mat, chest + log basket | goods shelf, plant |
| `ih_otringal_59_m60` | the horn player | bed, pot-bellied stove, drums, wardrobe, plant + candle stand | stove, chest, goods shelf, log basket |
| `ih_otringal_m49_55` | a dock worker's family | bed, table, pot-bellied stove, barrels, chest + dish rack, log basket | goods shelf, plant |
| `ih_otringal_12_43` | the old couple | bed, table, stove, dresser (their two cups), plant + floor plant, log basket | chest, goods shelf |

(The tile-setter's, Ulla's and the horn player's rooms had no table before either: the planner finds it no room.)

Weight, measured in the built room (`R.group`, visible meshes and their triangles; the room is merged per material, so
the mesh count stands in for its draw calls; shadow passes not counted):

| Room | Meshes before → after | Triangles before → after |
|---|---|---|
| `ih_otringal_6_m29` | 34 → 28 | 33 386 → 32 504 |
| `ih_otringal_3_m59` | 33 → 31 | 40 298 → 39 722 |
| `ih_otringal_17_m71` | 32 → 27 | 39 840 → 31 660 |
| `ih_otringal_55_m47` | 35 → 31 | 51 146 → 45 338 |
| `ih_otringal_59_m60` | 32 → 24 | 40 226 → 36 574 |
| `ih_otringal_m49_55` | 38 → 27 | 48 990 → 41 388 |
| `ih_otringal_12_43` | 33 → 31 | 40 974 → 40 748 |
| the seven | 237 → 199 | 294 860 → 267 934 |

Tried and dropped: a workbench for the tile-setter (its tool board hung 0.3 m off the wall in front of the pilasters), a
bunk bed for the big family (1.8 m tall at the near rim, in front of the camera), a cot instead (57 848 triangles, +13 %),
a bookcase for the horn player (+13 %).

What uses these rooms is kept: the room's own look (`ih_<room>`) is at the bed, in the same place, in all seven; the
kind's look is at the same piece in the same place in six; in the horn player's it is at the pot-bellied stove, 0.3 m from
where the stove stood, and reads `ihk_potstove` ("A pot-bellied stove, ticking as it cools."). Ulla (`il_ulla`) still has
her goods shelf and stove to work at, the sweeper (`il_obo`) his stove and chest (`story/isleslife.js`). Nothing in these
rooms is searched, looted or given; no keeper stands in them.

### 2. The tall shelf off the bed's long side

A general planner rule (`ihomes.js bedSide`): a tall piece (goods shelf and its kinds, bookcase, wardrobe, dresser,
lockers, fish rack) does not stand within 0.6 m of a bed's long side (bed, cot, bunk), nor a bed with its long side that
near a tall piece. The head and the foot may still stand by one (the bed's last 0.15 m at each end is not counted).
Where the rule leaves a tall piece no wall, the planner tries it earlier in the list, one step at a time, until the room
holds every piece of its own it held before (trial plans draw their pieces nowhere, only their random numbers; a corner
piece may give way to another). The pieces keep the list's order afterwards, so the two looks stay at the first two.

Over all 74 isle, desert and Hamalayi rooms, the rule changes three rooms:
- `ih_platform_m24_m27`: the goods shelf stands in the far corner, the stove on the left wall; the chest and the plant
  move along the near wall, and the dish rack now finds room (meshes 26 → 32, triangles 32 664 → 32 934).
- `ih_knartas_19_m22` (the net-mender's): the shelf stands on the back wall by the bed's foot (its edge 0.14 m past
  the foot), the stove on the left wall; the dish rack hangs above the bed and the log basket gives way. The net-mender
  (`il_nessa`) stands where she stood before. This room is 4.2 × 3.6 m: there is no wall left where the shelf is
  clear of the bed entirely.
- `ih_hall` (the School's dormitory): the second bunk moves 0.4 m along the wall, off the bookcase's front.
In the first two the kind's look moves with the stove (still `ihk_stove`). No other room moved, so the rule was not
narrowed.

### 3. Bero's line

`ih_ham_lhar3_pack` ("Sacks by the door. …") is Bero's alone, but with `?clutter613=old` the bundles stand on the door's
side again, so the old line stays and a new key is used only where the bundles were placed alone at a wall more than
2 m from the door (`hamrooms.js` reports it as `packWall`; `story/hamlife.js` picks `<key>_wall` where it exists):
`ih_ham_lhar3_pack_wall` "Sacks by the wall. Bero is carrying the house up the cliff one sack at a time." Hebrew:
"שקים ליד הקיר. ברו סוחב את הבית במעלה הצוק שק אחרי שק." (`text/he/hamlife.js`, bundled by `node tools/he-bundle.mjs`).
The line is not dubbed; no voice was made.

Read by input on moving day (a probe, chapter 6 by its flags): default "Sacks by the wall. …", `?clutter613=old` "Sacks
by the door. …". Only Bero's room takes the wall placement. Lhamo's (`lhar0`: "the cauldron by the door") and Sana's
(`lhar4`: "her wool is in a sack by the door") moving-day sets also stand 3.3 to 4.4 m from the door, on the room's right
side (not alone at a wall, so they keep the old line); their lines were not changed (not asked).

### Checks (part 3)

- Room inventories (every placed piece, corner piece, look, keeper spot, collider count, mesh and triangle count) of all
  74 rooms the planner builds (`ih_*`), before and after, both ways: by default only the ten rooms above differ (the seven
  Otringal homes, `ih_platform_m24_m27`, `ih_knartas_19_m22`, `ih_hall`); with `?clutter613=old` all 74 equal the base.
  Every room's looks and keeper spot are unchanged but the three kind's looks named above. After Ulla's last list change
  only her room was read again (default: the pieces above, the looks unchanged); only her `OTR_HOME` row changed.
- Stuck sweep (`tests/stuck-sweep.mjs`, `KITS=1`) of the ten rooms, after the last change: VERDICT PASS, 0 trapped,
  0 not out fast; 69, 122, 64, 166, 218, 93, 79, 21, 45 and 150 cells; 3 notches, 0 new, all there before at the same
  place and between the same pieces (the tile-setter's stove by the wall, Ulla's goods shelf by the wall, on the known
  list, the dock worker's bed by the table). An earlier list for Ulla with sacks on her back wall made a new notch
  between them and the shelf, so the sacks were left out. With `?clutter613=old`: PASS, 0 trapped,
  5 notches. Reports `captures/stuck-sweep/clutter613c-rooms.json`, `clutter613c-rooms-old.json`.
- Old saves: a hero put where a moved piece now stands (on free floor before) and stepped 2 s: in five rooms
  (Platform's stove, the net-mender's stove, the tile-setter's shelf, the big family's dresser, the dock worker's
  barrels) he is put out of it, 0.59 to 0.82 m (the barrels 0.72 m); the drums and the children's mat are low, he stands
  on them and walks off. In all of them he then walks out through the door by input. Nothing in these rooms is saved.
- Residents (`story/isleslife.js`): the standing spot the game picks for each in their room (they were not on stage at
  the probe's hour): Ulla (`il_ulla`) 0.66 m from her goods shelf (default, after her last change), the sweeper (`il_obo`)
  and the net-mender (`il_nessa`) at the same spots both ways. Room build time was measured but too noisy
  under SwiftShader to show a change either way.
- `tests/island-doors.mjs` with `ROOMS=` the nine isle rooms: 26 PASS, 1 FAIL (the keepers: their rooms are not in the
  `ROOMS=` list); rerun by default after Ulla's last change, the same; with `?clutter613=old` the same (before it).
- `tests/hamalayi-life.mjs`: 17 PASS, 1 FAIL (Brother Tenpa `roundM 0`), the same FAIL as the base (part 2).
- `tests/clutter613.mjs` (`NOSHOTS=1`) on the ten rooms and Bero's, both ways: the new findings are three `pair`s, each
  the two crates or barrels of one piece (a set, as drawn everywhere), and one `dense` cell (the old couple's table, its
  chairs and two plants), judged in the pictures and kept. Bero's `place:inside` (part 2's fix) is gone by default.
- `node tests/dialogue-check.mjs`: PASS (7 734 of 7 734 keys in Hebrew).
- Not run: the full feedback guard (GUARD-319), on the user's rule; no chapter's story or path was touched.

### Part 3: left

- Lhamo's and Sana's moving-day lines ("by the door") with their sets 3.3 to 4.4 m from it: not asked.
- Ulla's room is the least varied of the seven: crates for the plant. Her goods shelf has to stay where she works at
  it, and sacks on the free back wall made a new notch; a different piece there is the next step if wanted.
- The net-mender's room is too small for the shelf to stand fully clear of the bed: it stands by the bed's foot.

## Part 4: every other chapter's state (9.12)

Asked by the coordinator for the user, 9.12: every chapter state 2-16 compared with a new game's, then `celtemple` and
`isle_mosquibee`, then the isles and Ballastra outdoors, then what a state hides or shows. Principal Island stays out.
Evidence: **Automated runtime only (SwiftShader)**; the pictures were judged by the agent, not a person. Same switch:
`?clutter613=old` gives every place exactly as before. Nothing is saved and no flag is added.

Note: parts 2 and 3 named states by fixture ("chapter 11" = `base-11-town`, "chapter 15" = `base-15`). Part 4 uses the
expanded campaign's chapter numbers, as the feedback guard does: `base-11-town` is chapter 8, `base-15` chapter 16.

### Tools (part 4)

- `tests/clutter613.mjs` `STAGE=throttle|ballastra|balances|survey`: the expanded campaign's chapters 10-13, which have
  no fixture, staged from `base-12` with `tests/exp-survey.mjs`'s flags, as the feedback guard does. The run stops if
  the loaded save's `chapterKey` is not the stage. Every report now carries `state` (chapter key, chapter, room, save,
  stage).
- What a state hides: after entering the area, `CL.vis` (`tests/lib/clutter613.js`) lists each recorded piece whose
  group is hidden (`hid: 1` on the piece, and on a spot holding one) and the area's colliders that are switched off
  (`colsOff`). Outdoor merged meshes hidden in the state are counted (`counts.hiddenOut`). Limits: a single hidden mesh
  inside a piece is not seen; about 66 hidden merged Citadel parts are shown after chapter 1 but have no builder name;
  the farm and plateau groups are shown by distance (`evacuation.js near`), so their pieces read as hidden when
  Twinsen enters elsewhere.
- Chapter and fixture: 1 `base-01`, 2 `base-03`, 3 `base-05`, 4 `base-06`, 5 `base-07`, 6 `base-09`, 7 `base-10`,
  8 `base-11` and `base-11-town`, 9 `base-12`, 10-13 `STAGE=` as above, 14 `base-13`, 15 `base-14`, 16 `base-15`.
  `base-01` against a new game showed only animation noise (the ferry, the fishing boat, Zeelich's cistern, the snow
  rocks' kinds): the control for the rest.

### What each chapter changes (against a new game)

Every area's inventory (`NOSHOTS=1`) in each state. Rooms not listed are the same as in a new game.

| Chapter (state) | Areas that differ | What |
|---|---|---|
| 2 (`base-03`) | citadel, zeelich | the story's pieces; Zeelich's scatter |
| 3 (`base-05`) | + asylum, zh_nara | Zeelich's scatter removed (94 pieces); the asylum's 10 pieces hidden |
| 4 (`base-06`) | + desert, house, ih_otringal_52_m60, isle_otringal | the station's pieces, a chair in Twinsen's house, a crate on Otringal, the desert's scoreboard and Kesh stall; **Sister Ione in a cot** (to 16) |
| 5 (`base-07`) | + buhall, butemple | the desert's story pieces moved; the two rooms record no props |
| 6 (`base-09`) | + condA, condB, hamalayi | the Hamalayi's story pieces; the two rooms record no props |
| 7 (`base-10`) | + ham_hall, ih_ham_lhar0-4 | the Hamalayi's winch by the cliff, the monastery hall's mats, the Lhar moving-day sets |
| 8 (`base-11`, `-town`) | + ih_undergas_8_m39 | the evacuation (ch. 8-16): 42-54 Citadel pieces; **Rudd in his desk** (8-9); **the gather point's cart unseen, its collider on the beach**; **the first farm's cart on Tobb's rest stop** |
| 9 (`base-12`) | the same less ham's sets | Zeelich's scatter removed again |
| 10 (`throttle`) | | Zeelich's bench and bin pairs (SIGNS-613's) |
| 11 (`ballastra`) | + bl_gardens | |
| 12-13 (`balances`, `survey`) | + ballastra, bl_arches, bl_pump | the arches' market raft (stalls, crates, gangway), the gardens' steps, Ferro's boat moored with its crates |
| 14 (`base-13`) | + terminal | the seat rows' people sitting |
| 15-16 (`base-14`, `base-15`) | + c3deep, c3gallery | nothing new to judge |

Variants not run: `base-04`, `base-07-dig`, `base-09-trip1`, `base-10-scope`, `base-11-relay`, `base-12-heard`,
`base-12-plans`, `base-13-cit`, `base-13-desert`, `base-14-deep`, `base-14-gal`.

### Fixes (part 4)

Sheet `captures/clutter613d/sheet.jpg` (left `?clutter613=old`, right default, 1x; rows 1-4 in chapter 8's state, row 5 a new game;
`tools/clutter613d-fixes.json`, `python3 tools/clutter613d-sheet.py`).

| # | Where (chapters) | What | Fix (file) |
|---|---|---|---|
| 1 | Otringal's clinic `ih_otringal_52_m60` (4-16) | Sister Ione stood inside a cot, 0.44 m deep | an indoor person's spot is checked against the room's plan (`ihomes.js ihClear`, margin 0.1 m), not the colliders, which are off until Twinsen enters (`story/isleslife.js`) |
| 2 | Under-gas `ih_undergas_8_m39` (8-9) | Rudd stood inside his desk, 0.56 m deep | the same; the free-floor scan uses the plan too. Where nothing is free, the last resort was the room's middle: there he shut the corner between the desk and the barrels (the sweep found Twinsen trapped behind him). It is now the clear floor (0.3 m from every piece) nearest a wall, out of the door's way, facing the room: at the desk's end by the side wall |
| 3 | Citadel, the gather point by the lighthouse (8-16) | the cart and three bundles were in the plateau's batch, drawn only near the plateau 160 m away: never seen where they stand, while the cart's collider stood there, an invisible block on the beach's slope (-85.6, 100.1) | a group of their own, drawn within 45 m of the point; the cart on the flat east of the families (-84.5, 97.0), its shafts toward them (`story/evacuation.js`) |
| 4 | Citadel, the first farm (8-16) | the cart stood on the lane on Tobb's rest stop (`walkrounds.js tobb_back`, -52.5, 31.0); he stood pushed against it, 1.09 m from his stop, about 14 s each round | the cart and its bundle in the farm's yard west of the house (-55.6, 27.6) (`story/evacuation.js`) |
| 5 | Mosquibee, by the giant flowers (every chapter) | two thin orange "jars" (the original's pieces of a frame whose other parts are not drawn here) hung 0.5 and 1.0 m over the ground, one over the island's edge: more than 1.2 m over the lowest ground under them, so PLACE-2's seating left them where they were. Close and level views: `captures/clutter613d/sheet.jpg` row 5, `captures/clutter613d/mosquibee-jars-side.jpg` (each from four sides, the second row the 1.0 m one) | left out (`zislands.js`, the CLUTTER-613 table of the original's objects). Over all nine isles' inventories these were the only floating original objects (the others the judge lists are door signs on walls) |

`story/hamlife.js` takes the same check: its last resort, the room's middle, moves to the nearest clear floor only where
the middle is in a piece. In chapter 8's state no Hamalayi spot moved. Only Ione's and Rudd's spots changed among the
17 indoor people (probe, both ways). A first version with a 0.3 m margin on every spot also moved three people whose
spots were clear (the net-mender, Sana, Dorje): narrowed to 0.1 m (a spot in a piece), they stay where they were.

### Kept (pictured, not changed)

`captures/clutter613d/taste-a.jpg` (Citadel and Zeelich, chapters 2-16), `taste-b.jpg` (chapters 4-7),
`taste-c.jpg` (Ballastra, chapters 12-13). Each row: the play camera and a nearer look.

- Ch. 8: the depot's sacks cart by the Weather Wizard's tent: on flat ground, clear of the sign. Keep.
- Ch. 8: the second farm's cart "floats": the judge read the load's height. Keep.
- Ch. 2-16: the pump kiosk at its door; ch. 8+: a crate on the square by the stall. Keep.
- Ch. 10-13: Zeelich's bench with its bin beside it: SIGNS-613's pair. Keep.
- Ch. 4+: the station's pieces, a chair in Twinsen's house, a crate on Otringal used as a seat, the desert's
  scoreboard and Kesh stall. Keep.
- Ch. 7+: the Hamalayi's cable winch by the cliff, the monastery hall's mats, the Lhar moving-day sets (Lhamo's
  "inside a sack pile" is a hidden piece: the judge's person rule does not skip hidden pieces). Keep.
- Ch. 12-13: the arches' two lanterns "on the walkway" (they hang on the house walls), the market raft, the gardens'
  steps. Keep.
- Ch. 12-13: Ferro's boat moored with its crates (3014.2, -3021.5), stacked on its deck by the quay. Keep. (The first
  picture had Twinsen in the water; taken again from the quay, `taste-c.jpg` row 114.)
- Ch. 14: the terminal's seat rows with people sitting. Keep.

### Taste questions (part 4)

Placements this pass chose where several would do. Pictures: `captures/clutter613d/sheet.jpg` rows 1-4.
- **Ask 1**: Sister Ione now stands on the free floor 3.6 m from the cot she stood in, working with her hands (the
  room's plan gives her no free spot at a piece). Should she stand at a cot's side instead (tending)?
- **Ask 2**: Rudd stands at his desk's end by the side wall, facing the room, the desk's chair beside him. Should he
  stand at the gauges instead?
- **Ask 3**: the gather point's cart east of where the families wait, its shafts toward them; the first farm's cart in
  the yard west of the house. Other places would do in both.

### Listed, not moved

- Ch. 8-16: a segment of the evacuation fence ring round the well runs through the square's north-west lamp post
  (-46.85, -1.2). The ring is the story's barrier (OREN's gate is one of its segments; WEDGE-613 closes its slots), not
  this pass's to move. Pictured (`taste-a.jpg`, row 105).
- Ch. 8-16: the first farm's bales on the lane's edge have no collider, as before.

### `celtemple` and `isle_mosquibee` (new game; no chapter state changes them)

Pictures: `captures/clutter613d/celtemple-above.jpg`, `captures/clutter613d/mosquibee-spots.jpg` (from above with the
spots numbered, then each spot: the play camera and a nearer look; these show the jars before the fix).

- `celtemple`: 14 props, no finding; seen from above: the pads, the altar and the lamps stand clear. Nothing to fix.
- `isle_mosquibee`: 284 props, 21 findings in 9 spots, every spot seen close. Fixed: the two floating jars (fix 5).
  Kept: the crates by the hives and the honey stall in twos and stacks (#1-#4, sets as drawn on the other isles), the
  honey stall's two jar sets (#9), the two door signs "floating" (#7, #8: signs on the tower doors, 0.56 m up, as
  Otringal's).

### Checks (part 4)

- Stuck sweep (`tests/stuck-sweep.mjs`, `KITS=1`, chapter 8's state `base-11-town`; reports
  `captures/stuck-sweep/clutter613d-*.json`): the gather point (`AT=-87.5,94.5 MAXR=10`) 833 cells; the first farm's
  yard (`AT=-57.9,27.6`) 1005 cells; the lane where the cart stood (`AT=-52.6,30.9 MAXR=6`) 341 cells; all three
  VERDICT PASS, 0 trapped, 0 not out fast, 0 notches. The clinic and Under-gas: PASS, 0 trapped, 221 and 32 cells,
  1 notch in the clinic, the same with `?clutter613=old` (there before). The first try at Rudd's spot (the room's
  middle) failed here: 1 trapped behind him; the wall spot passes. Mosquibee whole (new game): 9995 cells, 0 trapped,
  0 notches, both ways. (A first gather and farm run started inside the moved carts and swept 0 cells: rerun from
  free ground beside them.)
- Indoor people (probe, chapter 8's state, 60 s of their round): Ione and Rudd in no piece (before: 0.44 and 0.56 m
  deep in the cot and the desk). Spots of all 17 indoor people, both ways: only those two differ.
  With Rudd home, each of Under-gas's two looks still gives its own prompt at its spot (Rudd 1.04 and 2.22 m off).
- The moved carts (probe, chapter 8's state): their colliders stand at the new places, none at the old. A hero put
  inside each (an old save standing there) is pushed out 1.1 and 1.4 m in 2 s and walks off by input (6.6 and 8.8 m in
  2 s). Over 300 s no person outdoors comes within 2.5 m of either cart.
- Tobb (probe, chapter 16's state `base-15`, 600 s): he now reaches his rest stop, 0.34 m from it (before: 1.09 m,
  held against the cart, about 14 s each round). The old cart's collider at the gather point's slope is gone.
- Inventories: Mosquibee, Knartas and the Lift Dock (new game): by default only Mosquibee's two jars are gone; with
  `?clutter613=old` Mosquibee equals the base (Knartas and the Lift Dock show part 1's own two moves undone, as
  expected). Chapter 8's (`base-11-town`: Citadel, the clinic, Under-gas, the Lhar homes, the hall), against the
  inventory taken before part 4: with `?clutter613=old` only parts 1-2's own pieces differ (the pots, the broom and
  bucket, the bottle crate, the churns, the fruit crates, the bale), every evacuation piece as before; by default only
  the first farm's cart and bundle (moved) and the gather point's cart and bundles differ. The latter are now drawn only
  within 45 m of the point, so the recorder, entering at the well, counts them among the hidden; their collider stands at
  the new place (the cart probe below). The fishing boat is animation noise.
- Suites: `tests/mosq812.mjs` PASS (8). `tests/island-doors.mjs` with `ROOMS=` the clinic and Under-gas: 18 PASS,
  2 FAIL (the Knartas walk had nothing to walk, the keepers' rooms were not built: the `ROOMS=` limit, as in part 2),
  the same with every CLUTTER-613 change off. `tests/hamalayi-life.mjs`: 17 PASS, 1 FAIL (Brother Tenpa `roundM`, the
  base's). Zeelich's four new spots in chapters 11-13 are all bench and bin pairs (SIGNS-613's).
  `tests/chapter8.mjs` (the evacuation): 3 PASS, 15 FAIL, stopping at "home: Zoé gives the plan" (the room is
  entered, the plan's flag is not set), before any changed place; exactly the same 3 and 15 with every CLUTTER-613
  change off (the flag forced false for that run and put back), so it is the suite's, not this pass's. It is not in
  `KNOWN-FAILING.md`: reported to the coordinator. So chapter 8's story past "home" (the farms, the gather board) is
  not walked by that suite with the moved carts; see the guard run below.
- The feedback guard (GUARD-319) on chapters 8 and 16 only (`CHAPTERS=8,16`, the evacuation's first and last;
  not the full guard): VERDICT PASS, 19 passed, 0 failed (ch. 8's STUCK 772 cells over 2 patches, 0 trapped). Its
  checks are its fixed spots, so this still does not walk the farms run or the gather board as a story.
- Old saves: nothing moved holds saved state (the carts and bundles are evacuation dressing; the people's spots are
  chosen at build; the jars are dressing). An old save loads into either world.
- No new text. `dialogue-check` not needed. The full feedback guard (GUARD-319) not run, on the user's rule; chapters 8 and 16 only, above.

### Part 4: not looked at

- The fixture variants (`base-04`, `base-07-dig`, `base-09-trip1`, `base-10-scope`, `base-11-relay`, `base-12-heard`,
  `base-12-plans`, `base-13-cit`, `base-13-desert`, `base-14-deep`, `base-14-gal`): not run.
- The isles other than Mosquibee and Ballastra outdoors: still part 1's "partly looked at" (spot lists and some views);
  their chapter differences were compared (none on the isles but a crate on Otringal) but no new views were taken.
- About 66 hidden merged Citadel parts shown after chapter 1 have no builder name; the farm and plateau pieces are
  shown by distance, so their inventories depend on where Twinsen enters.
- Lhamo's and Sana's moving-day lines (part 3) and the evacuation fence through the lamp post: listed, not changed.
- Principal Island: out of scope.

## Part 5: what parts 1-4 left (9.12)

Asked by the coordinator for the user, 9.12: the 11 fixture variants, then the other isles and Ballastra outdoors with
new views, then worldfit's z-fights at the dome perch and Mosquibee's hive frames. Evidence: **Automated runtime only
(SwiftShader)**; the pictures were judged by the agent, not a person. The clutter fixes sit behind `?clutter613=old`
as before; the z-fight fixes behind their own `?zfight613=old` (`src/game/zfight613.js`). Nothing is saved and no
flag is added: an old save loads into either world. No person moved in this part.

### The fixture variants (against their base fixture)

Every area's inventory (`tests/clutter613.mjs NOSHOTS=1 SAVE=<variant>`) compared with its base fixture's (the same
chapter), each difference pictured (`FIXES=` looks in the variant's state). Chapter numbers as in part 4.

| Variant (chapter) | Differences | Verdict |
|---|---|---|
| `base-04` (2) | the Whispering Cliffs' 14 stepping stones risen (colliders r 1.15); a cairn by the pipeline (-56.6, -57.9); the chair in Twinsen's house; the pump kiosk and the depot's spots | all drawn where their colliders are; the rest part 4's keeps. Keep |
| `base-07-dig` (5) | the sand yacht parked at the dig camp (3392, -40) | clear of the camp's pieces. Keep |
| `base-09-trip1` (6) | the log bridge's collider (4294, 43); two trees; the steps by the cable winch; the Lhar packs hidden with their colliders off | the bridge and trees drawn; the "steps into the winch" are the lift platform beside it; hidden packs have no collider. Keep |
| `base-10-scope` (7) | five colliders with no recorded piece (4364.8, 90.5), (4224.9, 13.2), (4321.5, 64), (4327, 58), (4223.8, 75.1) | looked at in the state: four trees and a boulder, drawn (the recorder does not see the Hamalayi's batched trees and rocks). Keep; the boulder see "Listed" |
| `base-11-relay` (8) | the shelters and the depot cart (unrecorded where Twinsen entered: drawn by distance); the fence by the lamp post; the second farm's cart "floats"; the gather point's cart beside a farmer | all drawn when near; the fence is part 4's listed item; the cart float is the judge reading the load. The farmer (the elephant, gather spot 3 at (-87.4, 97.5)) faces the cart's shafts: by `story/shelters.js addCart` their crossbar ends at x -86.15, 1.25 m from his spot, so clear by about 0.7 m less his body (taste sheet row 1). Keep |
| `base-12-heard`, `base-12-plans` (9) | Zeelich's scatter shown (as in a new game); the mill; a collider at (-21.9, -30.2) | the scatter and mill drawn; the collider is the inventory's area filter (it depends on the pieces), present in both. Keep |
| `base-13-cit` (14) | the spaceport column; 69 rock-toe colliders; Zeelich's relay on the mill tower | the column drawn; the rock toes the area filter again; the relay is the story's. Keep |
| `base-13-desert` (14) | the bore relay box in the derrick; the Kesh shade moved, Lumi at her loom under the torn shade | both the story's dressing, standing clear (taste rows 2-3). Keep |
| `base-14-deep` (15) | none but animation noise | Nothing to judge |
| `base-14-gal` (15) | six stair colliders in `c3deep` (1894, -1.9 .. -5.3) | the drawn ladder and stairs. Keep |

### The isles and Ballastra outdoors (new views, new game)

`tests/clutter613.mjs MAXSPOTS=30 ONLY=<the 11 areas>`: every area from above (tilted views over the whole area) and
each spot close (the play camera and a nearer look). Every view grid and every spot page was opened (79 isle spots,
10 Ballastra spots).

| Area | Props | Spots | Views | Found |
|---|---|---|---|---|
| `isle_otringal` | 2429 | 19 | 20 | the searched jar by the quay steps 0.17 m into the striped barrier's end: **fixed** (4) |
| `isle_knartas` | 352 | 23 | 22 | a crate stack in the corner of the north pen, against its rail (kept: a stack in a corner) |
| `isle_celebration` | 110 | 1 | 3 | nothing |
| `isle_undergas` | 323 | 13 | 13 | two barrel sets against a big jar's belly (#1, #5): by the jar's profile they touch it at the barrels' top, or stand 0.1 m clear (part 1's keep) |
| `isle_platform` | 902 | 8 | 12 | nothing to see: #4 an original jar inside the corner of a wall and the rock under it (not drawn outside it); one view's camera inside a wall (the view, not the place) |
| `isle_liftdock` | 178 | 7 | 4 | two jars on the upper deck's rail line, the rail through their middles and half of each over the edge: **fixed** (3) |
| `isle_orchard` | 121 | 7 | 5 | nothing |
| `isle_oldwatch` | 27 | 1 | 1 | a bench 0.26 m into a block of the old wall: **fixed** (5) |
| `ballastra` | 172 | 6 | 9 | crates in pairs, a sack in a barrow, a pot on the steps: sets. Nothing |
| `bl_arches` | 260 | 2 | 3 | a net pile partly under a stall's counter: a set. Nothing |
| `bl_gardens` | 143 | 2 | 6 | a sack in a barrow, latches on the steps' posts: sets. Nothing |

Besides the pictures, every pair of small pieces whose footprints cut each other by more than 0.12 m was listed for
the 11 areas (houses, fences and terrain pieces left out) and each was judged: stall goods under their counters,
railings meeting posts, trees in their beds and planters with their plants are sets; the three fixed above were the
only pieces set into another.

### Fixes (part 5)

Sheet `captures/clutter613e/sheet.jpg` (left `?clutter613=old&zfight613=old`, right default, 1x, each row its place
and chapters; `tools/clutter613e-fixes.json`, `python3 tools/clutter613e-sheet.py`).

| # | Where (chapters) | What | Fix (file) |
|---|---|---|---|
| 1 | Citadel, the perch on the dome (every chapter with the dome) | flagstones laid over each other shared one top plane: 8 z-fights in `tests/worldfit.mjs` (3), the largest 0.21 m² (it FAILs at 0.15) | each stone over an earlier one lies 4 mm higher (at most 3 steps, 12 mm, under the chalk ring); at load for the shipped model (`zfight613.js dome118Plates`, from `dome118.js`), in the source for the next export (`tools/blender/dome118_poly.py`). `?zfight613=old` |
| 2 | Mosquibee, the hive frames by the house (every chapter) | the comb's faces lay in its frame's faces: 4 z-fights of 0.17-0.34 m² | the comb 4 cm thick, 7.5 mm proud of its frame on each side; at load (`zfight613.js kitSlot613`, from `props613.js merged`), and in `tools/blender/dress139_poly.py`. `?zfight613=old` |
| 3 | the Lift Dock, upper deck (every chapter) | two jars on the rail line, the rail through their middles, half of each over the deck's edge | 0.8 m in, 0.1-0.2 m off the rail, clear of the crates (`zislands.js`, the CLUTTER-613 table of the original's objects) |
| 4 | Otringal, by the quay steps (every chapter) | a searched jar 0.17 m into the striped barrier's end | 0.65 m along the barrier, clear (the same table; its search follows the jar) |
| 5 | the Old Watch (every chapter) | the second bench, set against a block of the old wall as against a wall, 0.26 m into the block's end | 0.35 m along, its end 9 cm clear (`zislands.js`, a table of planned pieces) |
| 6 | Zeelich, Baldino's workshop (every chapter) | part 1's collider for the cart wheel was a brick: its top read as ground 0.78 m over the workshop's plinth (`tests/worldfit.mjs` (1) FAIL "the wall swallowed" by default since part 1), and a jump could land on the wheel's rim | a block, as DRESS-139's pieces: solid, never stood on (`zeelich.js`). No picture: nothing drawn changes |

### Taste questions (part 5)

Pictures: `captures/clutter613e/taste.jpg` (each row: the play camera and a nearer look, in its state).
- **Ask 1** (chapter 8, `base-11-relay`): the gather point's farmer faces the cart's shafts; their crossbar is 1.25 m
  from his spot (clear). Should the cart turn its shafts away from the families?
- **Ask 2** (chapter 14, `base-13-desert`): Lumi at her loom under the torn shade by Kesh; the shade's pole stands
  close in front of her from the play camera. Keep, or set the loom a step out?
- **Ask 3** (chapter 14, `base-13-desert`): the bore relay box stands inside the derrick beside the pump. Keep?
- **Ask 4** (every chapter): Knartas's crate stack in the corner of the north pen, against its rail. Keep?

**Decided (10.12; the user: "you choose", the coordinator looked at the taste sheet):** all four kept as they are.
1: a farmer beside his own cart reads natural. 2: the torn shade around Lumi is the story's (WAVE7 H-18, torn then
rigged again); she stays readable, and moving her loom would move a story place. 3: the relay box is the story's and
stands clear. 4: a crate stack in a pen corner is ordinary. The Hamalayi boulder stays listed (not floating by placement).

### Listed, not moved

- Chapter 7 (`base-10-scope`): a boulder in the Hamalayi snow (4223.8, 75.1) reads lifted off its shadow from above
  (taste row 5). By the build (`hamalayi.js`, the rocks) it stands 0.1 m under the ground and its body reaches 0.3 m
  lower still: not floating by placement; the gap is most likely the shadow's offset (not measured on screen). Kept.
- The Platform: an original jar (3866.2, 1780.7) inside a wall's corner, nothing of it outside (listed).
- The evacuation fence through the square's north-west lamp post (chapters 8-16): left, as asked.

### Checks (part 5)

- `tests/worldfit.mjs` (`AREAS=citadel,isle_mosquibee,zeelich`): with `QUERY='zfight613=old&clutter613=old'` (3)
  FAIL, 5 judged z-fights (8 at the perch, 4 at the hive frames, 26 smaller listed); by default at v234 (1) FAIL
  (Baldino's workshop "swallowed" 0.78 m, the wheel's collider) and (3) FAIL; now by default VERDICT PASS: (1) 0
  swallowed, (3) 0 judged z-fights, none at the perch or the hive frames (45 smaller listed elsewhere, all under
  0.15 m²).
- Stuck sweeps (`KITS=1`, new game; reports `captures/stuck-sweep/clutter613e-*.json`): the Lift Dock, Otringal and
  the Old Watch whole: 1010, 31945 (capped) and 4564 cells, 0 trapped; VERDICT FAIL on one wedge, Otringal
  (1918.4, 1846.0), 37°, 70 m from the moved jar: the same wedge is in DEADENDS-613's whole-game sweep before this
  part (`captures/stuck-sweep/all613.json`), not this part's. Otringal round the moved jar (`AT=1847.35,1817.0,2.34
  MAXR=12`, as Otringal's whole sweep was capped): 866 cells, 0 trapped, 0 notches, PASS. Zeelich round the wheel
  (`AT=2394.16,10.38,6 MAXR=12`): 1217 cells, 0 trapped, 0 notches, PASS.
- People (`SAVE=base-12`, the council, the three isles): nobody stands within 8.9 m of a piece moved here (the nearest,
  the Lift Dock's crane hand, 8.98 m from a jar); in a new game the three isles have no people.
- Close looks after the fixes (`look7`): the Old Watch's other bench (5200.8, 1814.3), left, has a gap to its block;
  the two Lift Dock jars inside the rail, the Otringal jar off the barrier, the moved bench clear.
- Inventories after the fixes (the three isles): exactly the four moved pieces and their colliders differ, each 0.35 to
  0.8 m as intended; nothing else.
- Suites (default): `dome209` PASS 24/0, `mosq812` PASS 8/0, `zislands` PASS 13/0, `props613`
  (`ONLY=zeelich,islands`) PASS 16/0, `island-doors` (`REGIONS=isle_otringal`) PASS 28/0. `zeelich-life`: open, cause
  not established. By default 42/2 and then 44/0; with the wheel's collider a brick (part 1's, a trial) 41/3; with
  both switches old 44/0 three times. The 2 FAILs are one event: after the roof shove Bzizz is not talked to (no line
  at all), so his line comes later instead (the third FAIL of the trial is chapter 9's Tuppa, "no-dialog"). A probe
  (chapter 3 after the shove, Bzizz forced to stay, take off, fly up, stand on the roof, leave it, fly down) talks
  to him with his line in all 6 cases, by default and with both switches old. The only CLUTTER-613 change in Zeelich
  is the workshop wheel's collider, 22 m from Bzizz's place and off the roof's stair; the suite's talk result is not
  printed, so the failing step is not known. `containers`: 38/3; the 3 FAILs are
  counts (Desert 5 of 8 containers, 46 of 50 outdoor containers, the isles' line) and are the same with both switches
  old (that run reached its time limit after 30 checks, the 3 among them), so not CLUTTER-613's; every search,
  reward and repeat check passes, Otringal's moved jar included.
- The sheet: `tests/clutter613.mjs` with `FIXES=tools/clutter613e-fixes.json`, before and after, each PASS.
- No new text. `dialogue-check` not needed. The full feedback guard not run (the user's rule).

### Part 5: not looked at

- Principal Island: out of scope here; looked at in Part 6.
- The perch and the hive frames: the z-fight fix is measured (worldfit) and pictured still; flicker is a moving
  effect, not judged from a still.
- The variants' rooms other than those the inventory showed different.

## Part 6: Principal Island (10.12)

Asked by the coordinator for the user: the island (`p68`, on by default since PRINCIPAL-68; `?principal68=old` turns
it off) and its rooms `p68_tavern`, `p68_library`, `p68_lock`, `p68_embassy`, `p68_hq`. Evidence: **Automated runtime
only (SwiftShader)**; the pictures were judged by the agent, not a person. The fixes sit behind `?clutter613=old` as
before. Nothing is saved and no flag is added: an old save loads into either world. No person, round or stop moved;
HQ-613's gate, Brannoc's, Tull's and Pember's spots untouched.

### Tools (part 6): the judge tuned for the island

The first run listed 8,667 props and 97 findings, most of them false: the island's pieces were not where they stand.
- **Pieces in the wrong frame.** Stage 1's merge ran while the island group's world matrix was stale, so 698 merged
  pieces were recorded in the island's own frame, 5.2 km from where they are drawn. The recorder keeps the group's
  matrix at merge time (`placerec.js`) and `placeout.js` lifts each merged part by the change since; an area merged
  with a current matrix is unchanged (other areas' inventories may move by the same correction where it applied).
- **Kit pieces had no name.** Every kit piece is made by `kitpack.js piece()`, so all read "piece" and pieces of one
  kind fused into one footprint. `tests/clutter613.mjs` serves `principal68s2.js` with its placer loop tagging each
  placed kit by its name and number (the test throws if that source line changes); a tagged whole kit is one piece.
- **The rooms** are furnished from kits too: their pieces are read like the outdoors' (`tests/lib/clutter613.js`).
- **Sets** (`SET68` in the judge): flames and their lanterns, lamps, stalls and their goods, carts and their wheels and
  loads, flags and poles, a ladder and its shelf, the council's chairs and table, the heat pipes; two unnamed pieces
  of one builder file. Hung pieces (`HUNG68`: valve panels and wheels, gauges, pipe runs, the sun bridge's boards,
  wall lanterns, flags) are not "floating". Small unnamed pieces of the dressing under 0.32 x 0.32 x 0.6 m are the
  flowers (ground cover).
- **The residents** load after the build: the run waits for them (`R.p68s3.ready()`, up to 120 s).
- `FLAGS=<json>` merges flags into the `SAVE` fixture (the island's story flags); `LOOKGRID=<m>` an overview over
  every m-square square holding a standing piece.

After tuning, new game: 7,775 props (7,772 outdoor pieces, 3 givers), 18 people; 52 findings in 19 spots.

### What was looked at

| Area | Props | Findings / spots | Looked at |
|---|---|---|---|
| `p68` new game | 7,775 | 52 / 19 | every spot (play camera and nearer); 95 overviews (`LOOKGRID=24`), each opened |
| `p68` chapter 7 (`base-11-town`, `p68_sent`, `p68_met`) | 7,777 | 52 / 19 | against the new game: Doran's boat at the quay (pictured, clear of the quay and of Hessa and Lio 4 m off), Hessa and Lio added |
| `p68` chapter 13 (`base-13`, every `p68_*` flag through `p68_hq_heard`) | 7,772 | 52 / 19 | against the new game: two boats on the water, the old headquarters' gate open (HQ-613's), each pictured; see "Listed" for the movers |
| `p68_tavern` | 20 | 3 / 2 | from above, both spots: stools in pairs at the tables (sets) |
| `p68_library` | 23 (32 with the families) | 0 (1 at chapter 13) | from above both states; the chapter-13 finding fixed (4) |
| `p68_lock` | 8 | 0 | from above |
| `p68_embassy` | 19 | 3 / 2 | from above: the council's chairs in pairs (sets) |
| `p68_hq` | 15 | 0 | from above, both states: desk, chair, cot, the crate stack (four small pieces on the desk sit 0.3 m off their new-game place at chapter 13: the story's) |

### Fixes (part 6)

Sheets: `captures/clutter613/p68/fixes.jpg` (1-3, new game) and `captures/clutter613/p68_library/fixes.jpg` (4,
chapter 13): left `?clutter613=old`, right default, each the play camera and a nearer look
(`tools/clutter613f-fixes.json`, `tools/clutter613f-fixes-lib.json`).

| # | Where (chapters) | What | Fix (file) |
|---|---|---|---|
| 1 | the west village (5152.9, -2358.9), every chapter | the mender's ladder leant across the side window's flower box | its foot 0.6 m the other way along the wall (5152.9, -2360.1), beside the window, between the box and the toolbox; the same house, the mender's spot kept. A first try (1.2 m along, through the house choice) moved the ladder, toolbox and the mender's stop to another house: replaced by the house chosen as before (`principal68s7.js`) |
| 2 | the orchard (5291.15, -2348.97), every chapter | the basket of picked fruit at the ladder's foot buried whole (103 % of its height): the kit's origin is its grip, 0.37 m over its base | set on the ground (`principal68s7b.js`) |
| 3 | the old grounds (5287, -2389), every chapter | the lying tank's collider lay across it: the tank lies along z (z -2391 to -2387, 2.4 m across), the box along x (4 m by 2.6 m, z -2392.3 to -2389.7): its north half walked through (the fixes run put Twinsen inside it at (5287, -2387.3)), an invisible box 0.8 m out at each side and 1.3 m past its south end | the box is the tank's own (1.2 x 2 m half sizes, top at its crown, 1.8 m) (`principal68.js`). Nothing drawn changes |
| 4 | the library, chapters with the families in the hall (`p68_shelter`) | the sixth bedroll lay in the doorway, 0.28 m from the exit, where Twinsen is put down on entering | laid between the reading tables and the back shelves (local (0.4, -2.5)) (`principal68s2.js`); no collider (as before) |

Inventories after the fixes (new game, default against `?clutter613=old`): exactly the ladder and its collider (1.2 m
along the wall) and the tank's collider differ (the basket by its height only); every person and every stop the same.
The judge: 53 findings in 20 spots with `?clutter613=old` (the basket's `sunk`), 52 in 19 by default.

### Kept (pictured, not changed)

- Flowers inside the footprints of benches, a back bench, a well, carts and baskets (ground cover, not seen through).
- Three sacks heaped by the windmill (5110, -2354); hay in the hand cart (5111.3, -2347.9): sets.
- Crates under the awning stall's counter (5254.9, -2384.5), 8 cm into its leg: the stall's stock.
- Market stalls with their goods in a row (5203.6, -2347.3; 5184.6, -2354.7): sets.
- A pole 0.15 m over a slope (5085.4, -2392.6); benches, a wash tub, a sack, a flower box, a back bench, fences "one
  side in the air" on slopes: small, under 0.15 m.
- Broom buckets at the row houses' back wall (5233.1, -2344.7) and on the upper terrace (5171.5, -2416.3): the broom
  leans on the wall by design.
- The drinking well before a house wall with a crate giver beside it (5174.2, -2449.5); two herb pots 0.47 m apart
  (5254.4, -2368.4): a pair.
- A lying grey cylinder and a pale slab by the haycocks at the old grounds: the tank (fix 3) and a fallen ruin stone.
- The rooms: tavern tables and stools, library tables, chairs, shelves and ladder, the lock's counter, crates and
  stool, the embassy's council table and chairs, benches and counter, the guardroom's desk, chair, cot and crate stack.

### Taste question (part 6)

Picture: `captures/clutter613/p68/ask.jpg` (the play camera and a nearer look, new game).
- **Ask 1** (every chapter): a shore-ruin wall (5 x 3 m, `principal68.js`, at (5305, -2367)) stands 0.3 m off the
  front corner of a stage-5 house (`principal68s5.js S5_HOUSES`, (5310, -2366)), by the lane; the house was set down
  beside it later. From the lane it hides the house's side and reads as a blank slab leant on it. Recommendation:
  leave this one ruin wall out (the arch and the other three stay), or set it about 3 m toward the shore.

### Listed, not moved

- Chapter 13: the island's movers (hens, cans, smoke; 113 pieces) were recorded at the island's origin, 5 m under the
  ground, not where they go; the pictures at that spot show nothing. Either their first update had not run when the
  recorder read them or they are parked there in that state; not established.
- The overview over the old headquarters had its camera inside the building (the view, not the place).

### Checks (part 6)

- Stuck sweeps (`KITS=1`; reports `captures/stuck-sweep/clutter613f-*.json`, not committed), each by default and with
  `QS='&clutter613=old'`: the ladder (`AT=5150.68,-2358.54,3 MAXR=12`) 1443 / 1443 cells, 0 trapped, 0 notches, PASS;
  the basket (`AT=5290.48,-2347.52,1`) 1644 / 1644, 0, 0, PASS; the tank (`AT=5283.5,-2389,3.5`) 1645 / 1651, 0, 0,
  PASS; the library whole at chapter 13 (`SAVE=base-13`) 760 / 760, 0, 0, PASS.
- `dialogue-check`: PASS (no new text). `p68-s3`, `p68-s4`, `p68-s5`, `p68-s7`, `p68-s7b`, `p68-saves`, `p68-talk`,
  `hq613`: VERDICT PASS each (`SERVE=1`, by default). `clutter613` (`ONLY=p68`): PASS.
- The fixes sheet: `tests/clutter613.mjs` with `FIXES=`, before and after, each PASS; the four rows looked at.
- The full feedback guard not run (as in parts 2-5).

### Part 6: not looked at

- Played: nothing; every look is the recorder's camera (SwiftShader).
- Other island states than the three above (chapter 8's dock hands mid-carry, the island at night).
- Movers (hens, cans, smoke) and people as they walk: only their recorded spots.
- Overview spot pages 9-12 of the grid run repeat spots 1-19 seen in the first run's pages; not reopened.
