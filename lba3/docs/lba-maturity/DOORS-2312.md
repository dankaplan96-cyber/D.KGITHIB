# DOORS-2312: every passage and door, looked at from the play camera

The owner, 23.12, playing v250: "We need an agent to go over all the passages and doors, because right now most of them
don't look good."

Stage 1 looks at each one and changes nothing in the game. Pictures: `tests/lib/doors2312-shots.mjs`, the game's own play
camera, Twinsen put on walkable floor in front of the passage. Evidence: automated runtime only (SwiftShader); the look
judged by eye from the pictures. He was placed there, not walked there. Whether a leaf moves is read in the source.

Grades: **good**, **small fix**, **rebuild**.

## The Temple of Bù

The game at `aab0f7f5c`, just after v250. 30 pictures (some doors shown both open and shut), three sheets: `temple-1.jpg` to `temple-3.jpg`.
6 good, 6 small fix, 16 rebuild, 2 (the maze) wait for the owner's decision.
Still to be photographed again: three of the temple's outside doors (the dig's gate, the ridge front, the park's low
door). The first pictures saw them from the side, so they are not judged here.

| # | room | the passage | leads to | grade | what is wrong | group |
|---|---|---|---|---|---|---|
| T01 | bu_well | pit in the floor | buhall (he falls) | small fix | the pit is a pale stone tray; nothing shows a drop | D |
| T02 | bu_well | rope up | the park | good | | |
| T03 | buhall | west door | the park | rebuild | flat black panel, though it is day outside; the lintel stands proud of the wall; a block hides its left half | A |
| T04 | buhall | north-east door | the ridge | rebuild | flat black panel, no daylight | A |
| T05 | buhall | stair down | butemple | small fix | the steps end at a wall; no opening at their foot | D |
| T06 | butemple | the cut | the dig | rebuild | the black panel stands free in the dark, half the lintel is missing | A |
| T07 | butemple | stair up, north-east | buhall | rebuild | seen edge-on: one post, no doorway, no steps | B |
| T08 | butemple | stair down, the court | bu_old | rebuild | steps and hole are hidden; a stub pillar in a square is all there is | D |
| T09 | butemple | steel doors, open | bu_ship | rebuild | near post cut to half its height, lintel hanging from one side; the leaves vanish instead of moving | C |
| T10 | butemple | steel doors, shut | | small fix | reads as a door; it hides him when he stands before it | C |
| T11 | butemple | service door | bu_cata | good | a leaf on a hinge; painted over on purpose (a puzzle) | |
| T12 | butemple | hatch in the floor | bu_cata, by ladder | rebuild | hidden behind the near wall, open or shut | D |
| T13 | bu_ship | steel doors, open | butemple | small fix | the hall's painted wall shows right behind the opening; the leaves vanish | C |
| T14 | bu_ship | steel doors, shut | | good | | |
| T15 | bu_ship | the craft's hatch | bu_craft | rebuild | a flat black slab leaning out of the hull; no ramp | another branch |
| T16 | bu_ship | water arch, a grille | shut | rebuild | the arch is cut away; the grille stands alone on the floor | B |
| T17 | bu_craft | the way out | bu_ship | rebuild | the frame is sliced lengthwise by the cutaway and opens on a wall | B |
| T18 | bu_craft | the crystal door | nowhere (a thing to read) | rebuild | **the owner's white rectangle**: a glowing sheet with two posts, the brightest thing in the room, and not a way | another branch |
| T19 | bu_craft | opening into the cabin | same room | small fix | a gap in a low wall, no frame | B |
| T20 | bu_cata | west door | butemple | rebuild | flat black panel; outside it is an iron door, inside a bare hole | A |
| T21 | bu_cata | east door | bu_old | rebuild | cut down to two stubs: no doorway to see | B |
| T22 | bu_cata | ladder up | butemple's hatch | small fix | open, the hatch is a flat white disc on the wall's top | E |
| T23 | bu_cata | keepers' door | same room | good | a plank leaf on a hinge | |
| T24 | bu_cata | painted hatch | same room | good | hidden on purpose; turns | |
| T25 | bu_old | west door | bu_cata | rebuild | flat black panel, lintel proud of the wall | A |
| T26 | bu_old | stair up, north | butemple | rebuild | black panel; the tour's sign covers it and the steps cannot be seen | A |
| T27 | bu_old | east door | the maze | rebuild | cut down to two stubs | dropped: the maze is closed |
| T28, T29 | bumaze | both ways out | butemple | waits | photographed only | |
| T30 | the park | the well | bu_well | good | | |

### The causes, and the fix prepared for each

On the branch `cloud/doors-2312`, on by default, `?doors=old` for the game before it. All of it is in one file,
`src/game/doors2312.js`; `temple161.js` and `temple163.js` hold small hooks. Exits, arrival spots and lamps are as they were. So is
what he can walk on: 87,000 points over the seven rooms give the same floor height and the same blocked or free as `?doors=old`
(node, no browser). A few walls are now stored as more, smaller boxes (1420 against 1410), with the same outline.

- **A. A black sheet for a doorway** (T03, T04, T06, T20, T25, T26). `T.portal` drew two posts, a lintel and one flat dark
  plane 25 cm behind them: no depth, no light, the same picture whether it leads to the desert at noon or to a catacomb,
  its lintel higher than the wall. *Now:* a frame in the wall's own height and a passage he can see into, its floor going on,
  lit by where it leads: daylight falling in, dim, or steps going up.
- **B. The cutaway sliced the doorway with the wall** (T07, T16, T17, T19, T21). *Now:* a near doorway is two low piers that
  always stand, a clear gap, a threshold and the floor (or steps) going on past the wall. The frame over them is cut in one piece
  with its wall. A whole tall frame there would stand between the camera and Twinsen. T16 is not a way (the story keeps it shut), so it is a
  channel of water under the wall with a low padlocked gate.
- **C. The steel doors** (T09, T10, T13). The leaves vanished, and a painted wall stood right behind the opening. *Now:* the leaves
  sink into a slot in the floor, the way is shut until they are down, and behind them is a dark passage. On the lower hall's side the doors
  are low while their wall is cut, so they no longer hide him.
- **D. Holes and stairs that did not show** (T01, T05, T08, T12). *Now:* real shafts and steps in place of black squares. T08 and T12
  had a second cause: the cutaway knew walls only beside the hall's largest floor, so the raised blocks round the east floor and the
  snakes' court were never cut, and hid the stair and the hatch. A second large floor now counts too. The scaffold in the upper hall
  stood in front of the stair's foot (T05): it is about 3 cells further off.
- **E. T22**, a flat white disc for the open hatch. *Now:* a plank lid when shut; when open the ladder goes on up, with a soft light.

Not here: **T15** (the craft's hatch) and **T18** (the crystal door, the owner's white rectangle) are fixed in the ship and craft
round, on another branch. **T27, T28, T29**: the maze is closed by the owner's decision, so its doors go.

### Before and after, the temple

Five sheets, 18 of the ways, the same spots and camera in both: `temple-after-1.jpg` to `temple-after-5.jpg`. Every pair looked at.
Cost, new against `?doors=old`, 36 pictures: 2 to 10 more draws in most, 24 in the one that looks at the water gate and the steel
doors at once; triangles 25,000 to 40,000 fewer in most lower-hall pictures, up to 9,000 more in most others.
Nothing is merged before the owner has answered.

## Desert Island

20 doors outside, 36 ways inside its rooms, the game at `aab0f7f5c`. Sheets: `desert-today-1.jpg` to `desert-today-3.jpg`. Ranked by how much they
bother the eye, those met most often first. Nothing here is changed yet: the owner chooses.

| # | the passage | grade | what is wrong |
|---|---|---|---|
| D1 | far doors of nine rooms to the open air: Keshar 0, 1 and 3, post cabins 0 to 2, the office S28, the pupils' dormitory, the Esmer base's round door | rebuild | a good frame with a black hole in it, in daytime, beside a window full of sky. Outside the same door has a wooden leaf standing open; inside it has none |
| D2 | far doors into another room (7): Hacienda to court, court to both baths, the School's foyer to the school, the school to the practice hall, the Esmer base to the lobby and to the dormitory | rebuild | the same black hole, though the room behind is lit |
| D3 | the monster cave's mouth | rebuild | a square black hole on the rock; the stones round it end in the air |
| D4 | the Temple of Bù's door in the park | rebuild | a flat brown sheet in the middle of a grand front |
| D5 | the ward cave's mouth | rebuild | a flat dark sheet; the water stops at it |
| D6 | the Esmer base's round door, outside | rebuild | a round lid, and behind it a flat brown sheet |
| D7 | the School of Magic's crypt door | rebuild | a flat dark sheet with a crystal floating on it |
| D8 | the Esmer hangar to the lobby | rebuild | a bare black rectangle in the rock, no frame |
| D9 | the Esmer dormitory to the base | rebuild | no doorway to see at all |
| D10 | the Esmer lobby to the base | rebuild | a gap in the rim, no post, no sill |
| D11 | the monster cave's way out | rebuild | nothing shows where it is |
| D12 | the ward cave's way out | rebuild | nothing shows where it is |
| D13 | the Esmer hangar's hatch, outside | small fix | a flat brown sheet at the bottom of the pit |
| D14 | post cabins 0, 1 and 2, outside | small fix | the door cannot be made out: dark on dark under the awning, behind the derrick or the cabin's own roof |
| D15 | the office S28, outside | small fix | a dark leaf in a dark frame |
| D16 | near doors of the rooms (11) | small fix | two low posts and a sill, one family, clear enough; but the floor stops at the sill, so the way reads as a balcony |
| | the houses' doors outside (S40, Hacienda, Keshar 0 to 4), the low barred door, the well, the bath's lift, the lobby's lift, the hangar's hatch from inside | good | |

Causes: **D1 and D2 are one drawing**, `RoomBuilder.opening()` in `src/game/interiors.js`: a frame, a sill, and nothing behind unless a room
asks for a leaf or a view, or has a flat dark plane there. Built in node, every room of the game: **121 plain doorways**; the repair
(`src/game/fardoors2312.js`) gives 109 of them what lies behind, 93 the open air and 16 another room. Twelve stay as they were (listed below). One repair there reaches them all. D16 is a second
shared drawing (`shellOf()` in `rooms161.js`, `rooms161c.js`, `rooms161d.js`). D3 to D7 and D13 are each their own drawing, all with the same
fault: a flat dark plane. D8 to D12 have no doorway drawn.

## The rest of the Desert list: what was built (24.12)

All of it behind `?doors=old`. Exits, arrival spots, colliders, lights and floor are the same in all 156 rooms built in node
(`node tests/fardoors2312.mjs`); 112 rooms draw one mesh more, 7 draw two, at most 784 triangles more.

| list | what stands there now | where |
|---|---|---|
| D1, D2, D8 | behind the frame, the ground outside by the hour, or the next room's floor and wall in lamplight | `fardoors2312.js` |
| D3 to D7 | the flat sheet stays where it was and shows a passage with depth, worked out for each pixel from the eye's line; no hole cut, no collider touched | `waysin2312.js` |
| D9, D10, D16 | the floor or the ground goes on past the gap in the near wall and fades; the light falls in over the sill. The Esmer dormitory and lobby get two low posts and a sill | `fardoors2312.js` `nearWay()` |
| D11, D12 | the day lies on the cave's floor from the mouth; the sand, or the cove's water, goes on outside | `nearWay()` |
| D13 | a shaft with light at its foot | `waysin2312.js` |
| D14, D15 | left: the awnings and the camera's place hide these doors, not their drawing | |

Far doorways left as they were:

- `condA`, the hangar door: shut until the steam runs.
- `baggage`, the goods lift: the lift stands behind it.
- `baggage`, the back store: its own leaf stands in it.
- `terminal`, the gate: its own daylight stands behind it.
- `zterminal`, the gate: its own painted landing pad.
- `otrhotel`, the front: its own painted plaza.
- `otrhotel`, two tall doors to the hotel: no way through.
- `otrbar`, the way out: its own painted harbour.
- `celtemple`, the way out: its own painted stair up.
- `hc_secret`, the passage of the plan: no way through.
- `kc_tunnel`, the iron-framed side way: no way through.

Near ones left: the house's front door (its own daylight and step), the School foyer's (its own passage goes on behind it), the Hacienda
court's street gate (barred).

Checked (automated runtime only, SwiftShader; the node test needs no browser):

- `tests/fardoors2312.mjs`: PASS, 156 rooms and Desert Island itself. It found nothing of the fault below at first, because it did not build
  the island; it does now.
- `tests/doors2312.mjs`: PASS, the temple's ways in and back by the keys (T08 too), the steel doors, the exits as `?doors=old`.
- `tests/templedoors1912.mjs`: first run FAIL, a real fault: the passage behind the Esmer base's round door stopped the whole island from
  building. Mended; every check PASS in two short runs (the test takes longer than the five minutes a browser turn may take).
- The cutaway's comparison (tests/cutdance1912.mjs's own walk and limits): upper hall 25 changes against 260, lower hall 9 against 125; cells
  flipped near him 505 against 1,430 and 227 against 942; nothing hidden.
- Pictures before and after: six rooms, one by night, seven ways outside, five ways inside. Not walked by a person.

Left at the monster cave: the slope cuts the jambs' feet to points. Broken rock at their feet was tried and looked worse.

## The Citadel (24.12)

Listed on `cloud/doors-2312`, built on `cloud/doors-citadel-2412` (what was built: below the list). Outside as the game is today (`?doors=old`); inside as the branch is, so the ways the
shared repair already gave their ground count as good. Sheets: `citadel-today-1.jpg` to `citadel-today-3.jpg`. Ranked by how much they bother the eye.

| # | the passage | grade | what is wrong | cause |
|---|---|---|---|---|
| C1 | the Weather Wizard's tent, outside | rebuild | a flat black hole between two gold cones; the sign's words run off its board | `wizards.js` buildTentOutside: a dark slab on the cloth, three-sided cones for curtains |
| C2 | the workers' hostel, the back way, outside | rebuild | a flat black sheet; red side posts of two heights, no beam, no floor | `lba1places.js` asylumDoor: a dark sheet |
| C3 | the spider cave's mouth, outside | rebuild | a black hole in the rock; the camera is pressed close there by the fort's wall | `rooms161m.js` buildMouth: the passage is in the branch already, still to be looked at here |
| C4 | the spider cave, the way out | rebuild | nothing shows where it is | as the monster cave's was: daylight on the floor (`nearWay`) |
| C5 | the fort tunnel, the way out to the north | rebuild | a white slit | `keyrooms.js` buildKcTunnel: two of the wall's ribs stand inside the doorway |
| C6 | the tent, the way out | rebuild | an arch with the low wall running on under it | `rooms161d.js` buildTent161: its own walls, no gap |
| C7 | the sewer, the ways to the tent and to the treasure room | rebuild | flat dark blue behind the arch and behind the bars | `rooms161j.js`: the blue wash behind the hall's walls stood 0.3 m behind both openings |
| C8 | the globe room, the way back to the sewer | small fix | a narrow gap; the floor drawn past it is too dark to see | `rooms161b.js` planRoom: the gap was not registered, and the sewer's floor tone in `fardoors2312.js` |
| C9 | the Water Office, the way out | small fix | two posts, then black | `rooms161b.js`: its own walls, the gap not registered |
| C10 | the tavern, outside | small fix | the awning covers the upper half of the door | the awning hangs across the door |
| C11 | the pump room, outside | small fix | a plain plank with no frame, the only one of its kind in town | `pumproom.js` |
| C12 | the spaceport terminal, both sides | small fix | a window with a sill: reads as a ticket booth | `spaceport.js`: no handle, the glass too low and wide |
| | outside: the town's shops, office and school, Twinsen's house and the neighbours', the hostel's front, the round cave, the street's hatch, the well, the trapdoor in the fort's yard. Inside: the ways out of ten rooms, the cellar stair, the tavern's cellar door, the lift below the baggage hall, the terminal's two ways, the bottom of the well | good | | |

### What was built (24.12, registry row 502, `?doorscit=old`)

New pieces in `src/game/doorscit2412.js`: a case of dressed stone, a plank leaf with straps and a ring, a step, a cloth opening, stone in lamplight.

- C1: an opening in the canvas with a gold band and two hangings drawn aside to their ties; within, the cloth and boards of the tent's way in, in lamplight. The sign's words fit its board. The black triangle at its foot was the canvas itself, coming through the slab.
- C2: a stone arch with a middle stone, planks, two straps, a ring, a step. The case is a pale cut stone: the first try, in the wall's own grey, could not be told from the wall. The painted-out emblem is smaller, over the arch.
- C3: the passage from the first round, and a sill of rock up to its floor; a dark bar and a strip of grass had lain across the way in.
- C4, C6, C8, C9: what lies past the way out is drawn and the day (or the sewer's lamps) falls in over the sill. C8 and C9 were one fault: rooms laid out by `planRoom` never told the builder about the gaps in their near walls.
- C5: the two ribs in the doorway are one now, and it stands beside the door, opposite the other.
- C7: the blue sheet is cut out behind both openings. Behind it the passage to the treasure room, its two candles (they had stood behind the sheet, unseen) and the stair, two treads longer, in lamplight.
- C10: the awning is 4.6 m wide, not 6.6: it covers the windows and ends 11 cm before the door's stone. Same cloth, same two posts; the east one stands 2 m further west. The tavern's sign hangs beside the door now, not past the canvas.
- C11: sides and a lintel of the same pale cut stone; the sign hangs on the lintel. Nothing else.
- C12: two leaves down to the deck, a small pane high in each, a raised panel, kick plates, two upright pulls. The wall's stone foot had run across the door's bottom.

The same with and without the switch (node): the exits, arrivals, colliders and floors of all 156 rooms; the ways in outside and 996 of the island's 997 colliders (the other is the awning's post). Cost: 5 rooms with one or two draws more and up to 430 triangles; the island 3 meshes and 5813 triangles more, counting both sides of the terminal.

Looked at in the second round and left as they are: the hostel's two ways from inside (steps down with a rail and a WAY OUT board; a doorway with a curtain), the hatch on the terrace, the shrine on the west islet. The fort's barred north mouth was seen only edge on: a player reaches it along the cliff and the camera never stands before it.

Pictures: `citadel-after-1.jpg`, before and after from the same camera (SwiftShader).

### On the head after v252 (25.12)

Merged into a branch from the head e3e1e8992 without a conflict; not joined, that waits for the owner.

- **`doorscit-walk2412` and its game over: the test's own start, not the guards and not the game.** 2.6 m before the fort's passage is past the cliff's edge. Set down there he fell, lost 2, was put back on that same spot (his last safe one) and fell again, five times over; every way after it then failed too. Someone who walks off that ledge falls once, loses 2 and stands on the ledge again, the same with and without the doors. The test starts on the arrival spot's own level now, and wants every way walked unhurt: 12 of 12.
- Passed: `module-parse`, `doorscit2412`, `fardoors2312` (also `OLD=doorscit`), `doors2312` parts 1 and 2, the new half of `templedoors1912`, `temple163-ways`, `places2512`, `sewer-steps`, `feedback-guard` 1, 2 and 4 but for its MENU row.
- The same with and without the doors: `door-levels` (5 sills, none of them the Citadel's), `spaceport-2` (its row about the hall's security pillars), and MENU, which reads the page's layout.
- Not run to the end: `sewers-ways`, `doors2312` part 3 and the old half of `templedoors1912`.
- How: the game itself run in node, without a browser: a page without layout, and for the pictures a software GL. So no real browser and no graphics card yet.
