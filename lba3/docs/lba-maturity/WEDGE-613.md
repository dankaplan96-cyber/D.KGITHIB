# WEDGE-613: the spots where he was held between a prop and a wall

8.12. Evidence: **Automated runtime only (SwiftShader)**. Nobody played these spots.

The stuck sweep of 8.12 (`captures/stuck-sweep/all613.json`, built with the Blender kits) judged these notches: a gap
narrower than he is (0.8 m) with floor beyond it, or a corner under 60° that a turn does not free him from. The
physics' own chamfers (NOTCHES-275) did not close them. Each is fixed at its cause; none was added to the known list,
and twelve old entries of the known list (`tests/fixtures/stuck-sweep-known.json`) are removed.

Switch: `?wedge613=old` (`src/game/wedge613.js`): every prop where it stood, no added collider.

Two ways in were found. Most spots are walked into: a prop 0.2-0.8 m off a wall. Three are dropped into from above: a
low thing that can be stood on (the tent's cauldron, the upper floor's end over the asylum's east walk, the rock face
behind the goats' ledges) with a gap, or a never-stood-on fill, under its edge. A prop set flush against a low rim that
can be stood on has the same fault (the store's low stack), so that one stands clear of the rim instead.

| Area | Spot (world x, z) | Cause | Fix | Sweep |
|---|---|---|---|---|
| c3gallery | (2005, -0.3) | the survey mirror stands 31° off the far cliff, its near end 0.72 m from it: a slot on the chasm floor | `underground.js`: a rock jammed behind the mirror's post (drawn) fills the slot from the floor to under the panel; the ball passes it | gone |
| condA | (3697.9, 4.9), (3702.1, 4.6), (3692.8, 3.3), (3701.8, 3.7) | crates, two drums and the bench 0.4-1.2 m off the near wall and the side walls | `condenser.js`: a pair of crates in each near corner, the bench with its crate and the two drums against the near wall | gone |
| butemple | (3840.9, -5.6) | a stalagmite cluster 0.5 m off the east wall | `temple.js`: the cluster in the corner, against both walls | gone |
| wtent | (5401.6, -4.6) | the stone at the hearth's back had no collider; the cauldron could be jumped onto and stepped off behind | `wizards.js`: the stone is solid, the cauldron is never stood on | gone |
| sewer | (5786.4, 7.3) | a barrel 0.76 m off the west wall | `sewers.js`: in the corner of the wall and its buttress | gone |
| sewer | (5813.0, -9.1), (5813.6, -8.2), (5813.9, -11.1) | two barrels, the blue rocks and a dead lamp 0.1-0.9 m from the east rim, the corner pillar and each other | `sewers.js`: a row against the east rim; the barrels' giver (`sw_barrels`) moves with its barrel | gone |
| asylum, dormitory | (6981.4, -22.5) | the locker row began 0.84 m from the wall west of it | `asylumhostel.js`: the row begins at the wall | gone |
| asylum, larder | (6974.7, -1.7) | two barrels and two crates 0.2-0.75 m off the walls and each other | `asylumhostel.js`: in the corner, each against the next | gone |
| asylum, east walk | (7027.35, -1.7) | the cross wall stops 0.5 m short of the walk's parapet; reached from the walk and from the upper floor's end above | `lba1places.js`: the slot closed by a collider from the walk to 1.9 m over the wall's top (nothing drawn: the slot is 0.5 m wide) | gone |
| asylum, store | (6976.7, 14.8) | a stack 0.42 m from the stair's side | `asylumhostel.js`: against the stair's side | gone |
| asylum, store | (6984.4, 13.0) | a stack 0.38 m from the east rim | in the north-east corner | gone |
| asylum, store | (6975.4, 21.0), (6976.4, 21.0) | the low stack 0.56 m from the south rim | against the west wall beside the tool rack, 1.1 m clear of the south rim | gone |
| asylum, store | (6983.9, 20.3), (6983.8, 21.2) | the humming crate turned, 0.2-0.65 m from its corner | square in the south-east corner, 0.8 m from where it stood; the story's spot `hiddenCrate` moved with it | gone |
| asylum, store | (unjudged) | the stack by the boiler 0.3 m from the south rim | against the rim | - |
| desert, Hacienda | (3450.8, -122.3), (3451.5, -122.2) | two turned crates 0.6 m off the bar's north wall, 0.5 m from the yard wall's end | `desertold.js`: square against the bar's wall, the yard wall's end and each other | gone |
| desert, the mesa | (3381.4, -76.5) | the family lean-to's back board 0.25 m from the corner of the base's door surround | `bu70.js`: the board's collider carried back to the surround (nothing drawn) | gone |
| desert, break corner | (3438.9, -33.8) | three barrels 0.34-0.55 m off the fence | `desertdress.js`: two against the fence, the third against the pair | gone |
| hamalayi, the goats' ledges | (4287.2, -22.9) | the fill between the first ledge and the icefall's spur (STUCK-282) is never stood on; off the ledge's back, down the rock face, he came into it | `story/depth.js`: the slot is rock now (drawn, at the ledge's height, stood on) | gone |
| hamalayi, the goats' ledges | (4286, -23.25) | the cusp between the first two ledges on the face's side, 0.58 m under the first: too high to step back | `story/depth.js`: a small rock (drawn) at the first ledge's height in that cusp; the run at the ledges from the village is as it was | gone |
| citadel, chapters 8-12 | (-37.1, -7.8) | a segment of the square's barrier ends 0.3 m from the north-east lamp post | `story/evacuation.js`: where a segment ends that near a post the slot is closed (`physics.closeSlot`, on and off with the segment) | gone (old: fails) |

Known-list entries removed: condA (3701.8, 3.65); asylum (6976.67, 14.78), (6984.35, 13.04), (6983.95, 20.92),
(6981.39, -22.51); sewer (5813.92, -7.99); desert (3438.89, -33.79), (3450.75, -122.31), (3381.38, -76.54),
(3451.52, -122.21); hamalayi (4286, -23.25), (4287.2, -22.91).

Not touched (listed by the sweep, not judged: 60° or wider, or freed by a turn): butemple (3839.41, 4.17) 72°; asylum
(6982.68, 8.91) 60°, (7019.04, 10.73) 35° freed by a turn; sewer (5799, -0.02) freed by a turn.

## Results

All runs with `SERVE=1 KITS=1`, one at a time.

- `ONLY=c3gallery,condA,butemple,wtent,asylum,sewer,desert,hamalayi TAG=wedge613 node tests/stuck-sweep.mjs`
  (`captures/stuck-sweep/wedge613.json`): **PASS**: 8 areas, 0 trapped, 7 notches listed, 0 new, 0 judged. Per area:
  c3gallery 0 notches; condA 0; butemple 1 (72°, listed); wtent 0; asylum 2 (60° listed; 35° freed by a turn); sewer 1
  (freed by a turn); desert 2 (70° and 62°, listed, elsewhere on the island); hamalayi 1 (3°, freed by a turn, at the
  monastery). The desert and the Hamalayi have more samples than the sweep tries in one run (6000 of 17629 and of
  11057), so each fixed outdoor spot was also swept as a patch, every sample tried:
  - desert `AT=3383.5,-76.5 MAXR=14` (`wedge613-des1.json`): 461 samples, 0 notches;
  - desert `AT=3451,-125 MAXR=14` (`wedge613-des2.json`): 254 samples, 0 notches;
  - desert `AT=3438.5,-30.5 MAXR=12` (`wedge613-des3.json`): 209 samples, 1 notch listed (73°, a barrel 8 m off);
  - hamalayi `AT=4286,-20 MAXR=14` (`wedge613-ham.json`): 194 samples, 0 notches.
- Citadel, chapter 10 (`SAVE=base-13 ONLY=citadel`): the spot itself is inside the closed slot now, so the patch is
  seeded on either side of the barrier: `AT=-35.2,-9.6 MAXR=9` (outside, `wedge613-cit.json`): 97 samples, 0 notches;
  `AT=-39.6,-6.4 MAXR=9` (inside, `wedge613-cit-in.json`): 108 samples, 0 notches. With `QS='&wedge613=old'` the
  outside patch FAILS with the judged notch at the same post (-37.57, -8.42, 20°, held; `wedge613-cit-old.json`).
- `SERVE=1 node tests/doors613.mjs`: PASS (38 checks).
- `node tests/dialogue-check.mjs`: PASS.
- Not run here: `tests/feedback-guard.mjs` (another session's run of it held the one browser for over an hour).

Limits. The sweep is a model of a player: its jump onto a low wall's rim does not know the walls a jump is stopped by
(WALL512), so "reached from the rim" may not be reachable in play. The pictures show the places; nobody walked them.

Pictures, for review (not judged): `captures/wedge-613/new/` and `captures/wedge-613/old/`
(`tests/wedge613-shots.mjs`, `QS='&wedge613=old'` for the old places).
