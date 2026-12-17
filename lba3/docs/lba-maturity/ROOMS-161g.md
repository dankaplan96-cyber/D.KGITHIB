# ROOMS-161g: Twinsen's house at LBA2's size (ORDER-161 step 4)

Source: `REF-160.md`, plan `captures/ref-160/plan_0.png` (LBA2 scene 0). Code: `src/game/rooms161g.js`.
Switch: `?rooms161=old` gives today's house exactly (interiors.js `buildHouse`, untouched).
Test: `tests/rooms161g.mjs` (short). Pictures: `captures/rooms-161/house/` (RTX 4060, ANGLE D3D11, High, 1920×1080).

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

## Tests (short)

`tests/module-parse.mjs`: PASS (697 files). `tests/rooms161g.mjs`: VERDICT PASS (new game starts in the house with
"Take your magic ball from the cupboard"; the cupboard gives the ball; size 23.0 × 17.4; 23 spots walked; stage and
story spots unchanged; front door and cellar both ways; five old saves load on the floor; `?rooms161=old` = 18 × 15,
2 doors). The opening film was looked at in both houses at 70 s and 82.5 s: same frames, same stage.

Long suites possibly affected (not run, short tests only): chapter1, opening, opening-tutorial, opening-pier,
homelife/roomlife ones, kit2/valve (tube spot), char-form, clarity, controls, action-sound, crosssystem,
campaign-thread, place-scan, dinofly-stuck.

## Visual notes left

- The old front-door sunlight patch is still there (G1-QUEST feature), reads a little like a light blob from above.
- Twinsen is partly hidden behind the bath's low wall from some spots (as before).
- Arthur's height marks are small at play-camera distance; a detail for close looks.
