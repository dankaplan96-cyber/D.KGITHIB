# ROOMS-161g: Twinsen's house and Tralü's cave at LBA2's size (ORDER-161 step 4)

Source: `REF-160.md`, plan `captures/ref-160/plan_0.png` (LBA2 scene 0). Code: `src/game/rooms161g.js`.
Switch: `?rooms161=old` gives today's house and cave exactly (interiors.js `buildHouse`, tralucave.js `buildTraluCaveRoom`,
both untouched).
Test: `tests/rooms161g.mjs` (short). Pictures: `captures/rooms-161/house/` and `captures/rooms-161/tralucave/` (RTX 4060, ANGLE D3D11, High, 1920×1080).

## The house (`house`)

- Size: LBA2 25.2 × 17.4 m wall to wall (3.8 m of that is a window niche outside the west wall); ours was 18 × 15,
  first 21.4 × 17.4 (85 % of S0's width); by the owner's 17.12 rule (each side 90–100 % of LBA2's) now **23.0 × 17.4 m**
  (91 % × 100 %; x −13.5…9.5, z −3.5…13.9 house-local), floor 400 m² against LBA2's ~352 m² inside the walls.
- How: the opening's stage (kitchen, table, cupboard, toy corner, Zoé's/Arthur's/Twinsen's spots, north bedroom with
  the cellar-key nightstand) stays exactly where it was; the house grows 5.0 m east and the long divider with the
  three south rooms (Arthur's room, bath, hall) moves 2.4 m south, as in S0 where the north rooms are the deep ones.
  The south rooms are drawn by the same code in their old frame (one set of batches); their story spots
  (homelife corners, Arthur's bench, the valve's coat stand, room rounds) move with them.
- Size concern: Twinsen 2.1 m against doors 2.2 m and walls 3 m as before; the family room is now 12.9 × 9.4 m,
  like S0's big NE living room.
- Not empty: the new east part has a stone hearth (fire, mantel, drawings, clock), two armchairs and a footstool on a
  rug before it, a round table with a draughts game; the hall's new east end a boot bench with three pairs of boots,
  an umbrella stand, a runner and a plant; the bedroom's new south part a wardrobe, a rug, Zoé's chair and mending basket.
- Likeness to plan: four quarters as in S0 (big living room NE, bedroom NW, Arthur's room SW, hall SE with the front
  door in the south wall), a long east-west divider with doorways and a north-south one; ~80 %.
  Kept differences: the cellar stairs stay in the hall (S0 has the cellar door in the NW bedroom; moving it would
  move the cellar's way up and the chapter-1 key scene); no west window niche.
- Ways in/out: front door (south wall, x 1.2) out to Citadel and back; stairwell down to the cellar and the cellar's
  stairs back up to the hall; doorways between all rooms (west divider 1.0 and 10.9, long divider 4.5 from the west
  wall and 0.2…3.2, hall to family room). Near walls stay the low cutaway rims of before.
- Twelve years later: the house got a hearth on the old north wall, the family's winter room; Arthur's height is
  chalked on its side from six to twelve, the last line nearly his mother's height; his drawings hang over the
  mantel; his boots by the door are nearly Zoé's size; his old tunic waits in Zoé's basket, let down again; a draughts
  game stands half played on the hall table.

## Tralü's cave (`tralucave`)

Source: plan `captures/ref-160/plan_2.png` (LBA2 scene 2). Code: `buildTraluCave161` in `src/game/rooms161g.js`, drawn with
tralucave.js's own rock and pieces (one export line added there).

- Size: LBA2 55.6 × 44.3 m; ours was 27 × 21 (49 % × 47 %), now **55.6 × 44.3 m** (100 % × 100 %), floor ~1 350 m² in
  eleven halls and passages (the plan's grey), the rest rock.
- Layout (plan metres): the beast's hall north-west (19.5 × 18.8, its floor 1.8 m up, S2's "Rocks ×5" as five big
  rocks), a flight down out of its south-east corner; Raph's cell south-west behind bars with the jail gate; the
  jailers' post east of it (the gate's opener on the bars); the corridor east with S2's barrels and the blocking stack;
  the walled pocket north of the corridor (S2's way to the raph gate) with its field of spikes; the gate niche at the
  top with the barred gate and the old switch; the long east hall; the fork's hall south; the spring pool in its
  south-west pocket; the way in/out at the south-east (S2's door to S45). Likeness ~80 %.
  Kept differences: S2's doors to S19 and S20 are bare rock (those caves are not ours); no stairs to a ledge in the east
  hall; the pool (ours since LBA-CITADEL-9) stands in the south-west pocket.
- Size concern: Twinsen 2.1 m against the far walls' 5.4 m rock, the flight's 0.3 m steps, the cell's bars 2.6 m.
- Not empty: shells and the whole egg, 28 clusters of spikes, the rocks, globe posts, flagstone patches, barrels,
  the table and bench, candle stands, a crate with a lantern, rope, Raph's straw and case, the signpost, rubble.
- Rock, not brick: the far walls are tralucave.js's faceted rock faces with courses of rock masses and a ragged crest;
  rock between two halls is cut low (0.9–2.0 m) with an uneven top of broken rock, lit along its edges, and stones on it (FIXES-1712c), so it never hides him on the
  far side; the near sides are low rock rims; the west wall of the fork's hall steps down toward the jailers' post.
- Ways in/out: one door, as before (the plateau's door, `tralucave-out`), now in the south rim at the south-east; all
  halls joined by open passages, the flight, the cell's gate (open).
- Story spots kept: Raph's case (`R.cache.case`, in his cell now), the crate (`R.cache.crate`, at the jailers' post), the
  whole egg (`R.cache.egg`, 1.8 m up in the beast's hall), the gate's line (`quiet613 tralu_gate`, the barred gate in the
  niche), the dust hollow (`R.spots161.cave`, read by story/temple613.js before its old CAVE_L).
- Twelve years later: the brood's shells all broken (the one whole egg aside); the jail gate hangs open off one hinge and
  Raph's case still leans in his cell by his flattened straw; the jailers' post is a store and a hiding place; the iron
  is rust and the jailers' paving worn through to the rock; a painted arrow on a post at the fork shows the way out,
  put up since the plateau's door opened.
- Visual notes left: the floors are large and the camera close (R.view 12.5 as before), so each play shot shows one
  hall. The dust heap itself is story/temple613.js's (pale, as before); the room now scoops a sandy hollow round it.

## Tests (short)

`tests/module-parse.mjs`: PASS (697 files). `tests/rooms161g.mjs`: VERDICT PASS (new game starts in the house with
"Take your magic ball from the cupboard"; the cupboard gives the ball; size 23.0 × 17.4; 23 spots walked; stage and
story spots unchanged; front door and cellar both ways; five old saves load on the floor. The cave: in by the
plateau's door; 55.6 × 44.3; 41 spots walked through every hall (up and down the flight, through the cell's gate,
round the pool, the spikes, the east hall); the case, crate, egg and dust hollow on their floors and clear; the case
goes with Twinsen; out and back by its door; five old saves load on the floor. `?rooms161=old`: house 18 × 15,
2 doors; cave 27 × 21, 1 door). The opening film was looked at in both houses at 70 s and 82.5 s: same frames, same stage.

Long suites possibly affected (not run, short tests only): chapter1, opening, opening-tutorial, opening-pier,
homelife/roomlife ones, kit2/valve (tube spot), char-form, clarity, controls, action-sound, crosssystem,
campaign-thread, place-scan, dinofly-stuck; for the cave: wave4/Raph's case, sewers (the cache), temple613 (the
cave fragment), doors613, rocksettle/place-scan.

## Visual notes left

- Twinsen still shows as the see-through ghost behind the tall pieces (the cupboard, the wardrobes, the shower's glass),
  as everywhere in the game.

## Fixes after the reviews (17.12, FIXES-1712c)

Before | after pictures, RTX 4060, High, 1920×1080, play camera: `captures/rooms-161/fixes-1712c/<room>-<n>.jpg`.
`?rooms161=old` builds the old house and cave exactly as before (none of this is in them). The opening's stage
(kitchen, table, cupboard, toy corner, family spots, north bedroom) and every story spot are unchanged.

The house:
- **Arthur's height marks (house-1).** They were chalk lines on the narrow side of the chimney breast, too small to read.
  Now they are on a painted measuring board on the wall beside the breast, facing the room: ARTHUR at the top,
  decimetre ticks, a coloured line for each birthday from six to twelve with his age beside it (the last at 1.74 m).
- **The front door's light (house-2).** The long soft patch read as a blob from above. Now the doorway's own shape lies
  on the floor: a straight-edged parallelogram of late sun over the threshold and the rug, fading toward its far end,
  with a fainter threshold and step and less haze in the doorway.
- **The bathroom's walls (house-3, house-4).** They were 1.15 m and hid Twinsen in Arthur's room north and west of
  them. Now they are a 0.5 m rim of panelling under the dark cap, like the near rims; the tiles and the door leaf are cut
  to the same height (the leaf still swings), and the towels hang on a small brass stand. The house's own dividers stay.
- **Unreachable cells (the second review).** The two cells at about (−5, 0) and (−5, 6) from the room's centre are
  grid points of the review's 2 m sweep at x = −4.5, exactly on the divider between the family room and the west rooms
  (inside its collider), not floor. Walking checks from the front door to the west rooms (−11, 0), (−11, 8), (−11, 12.5),
  the bathroom and the bedroom's north-east corner all arrive.
- **The "pinch" beside the wardrobe at (−6.4, −3.1) (the second review).** Not moved: that wardrobe is the opening's
  cupboard (the magic ball, the tutorial's marker), which stays where it is. There is no pinch: about 2.2 m of free floor
  between the parents' nightstand and the divider, and a walk to that corner arrives. Twinsen shows as the ghost there
  because the 2.15 m cupboard is between him and the camera.

The cave:
- **The floor (all).** It was dark and blotched, with hard pentagon seams like smears. It is the cave's own floor now:
  worn grey-buff rock in broad slabs with fine seams and lit grit, and a calmer, lighter baked light. The shaft's
  texture stays with the old cave.
- **The rock between the halls (tralucave-1, -2, -5).** The flat dark tops read as a dark band. Now they are broken
  rock: large slabs of fallen rock in grit (our own texture), lit along the edges where they break off to the floors,
  a little shade in the middle, with the stones on them lighter too.
- **The tall walls' ends (tralucave-3, -4, -6).** Where the cutaway stops a tall wall (the beast's hall over the drop,
  the east hall, Raph's cell, the pocket by the pool), its end was the body's flat cut. Each ends in a broken rock face
  now, from the section up to its crest.
- **The globe posts (all).** Their pale pool on the floor is smaller (3 m instead of 4.8 m, weaker).
- **The way out (tralucave-1).** It was a small brick patch at the cut edge. Now it is a lit gate in the rim: two dressed
  stone posts with a lantern each, a thin iron arch over the gap with a third lantern under its crown, a warm light, and
  a board on the east post (the day's sun over an arrow), put up with the fork's arrow since the plateau's door
  opened. The exit's trigger and the spawn are where they were.
- **The dust hollow (tralucave-5).** The story's pale heap lay on the bare floor as a disc. The room now scoops a sandy
  hollow round it: a low rim of sand and grit 0.56–1.18 m from its centre, with shell crumbs. Same spot
  (`R.spots161.cave`), same trigger (story/temple613.js's, radius 0.7, untouched).

Short tests: `tests/module-parse.mjs` PASS (698 files); `tests/rooms161g.mjs` VERDICT PASS, 25 passed, 0 failed.
