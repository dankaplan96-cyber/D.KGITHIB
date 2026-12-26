# ROOMS-161m: two optional caves (LBA2 S51 the spider cave, S184 the monster room)

Code: `src/game/rooms161m.js` (the caves, their mouths, their doors). Hooks: `regions.js` (two lazy rooms, `AT`),
`story/index.js` (`cave161mDoors`, `cave161mExit`), `world.js` (the Citadel cliff rocks cut where the spider cave's
mouth stands). Test: `tests/rooms161m.mjs`. Pictures: `captures/rooms-161/spidercave/`, `captures/rooms-161/monsterroom/`
(both islands are chapter 4 or earlier).

`?rooms161=old`: no mouth, no door, the cliff rocks uncut; every other door the same (the test compares them). A save made
inside either cave still loads there and its way out lands where the mouth would be.

Both caves are empty: no people, no enemies, no story, no reward. The arena (14 × 14 m, one floor, nothing standing) and
the alcove's reward spot are given as `room.spots161m` (world coordinates) for LIFE-165 and B6/B7.

## S51 the spider cave

- Size: ours 15.2 × 35.9 m, LBA2 16.5 × 37.3 m: 92 % × 96 %.
- Plan (REF-160 plan_51, turned 180° so the way in is at the south): the entrance chamber at the door, the long hall 1.3 m
  up (the arena in it), the flight down by the east wall to the end chamber, the alcove at its far wall.
- Entrance: Citadel, in the flank of the headland east of the fort, at the end of the grass strip past the asylum hut
  (mouth at world (-7.75, -78.5), facing west; door trigger at (-7.41, -78.59), y 12.99). Chapter 1 on.
- Arena centre: world (11000.05, 2601.50), y 1.3 (plan (8.45, 19.95)), 14 × 14 m.
- Alcove reward spot: world (11001.0, 2583.3), y 0, a rock ledge behind it at y 0.5 (plan (9.4, 1.75)).
- Twelve years later: the spiders are long quiet. Grey torn webs in the corners, split egg husks, old bones, pale
  mushrooms. The Project surveyed it: a cable on pins along the west wall with caged lamps (two still lit), "SB 7" in chalk,
  a survey lamp fallen on its side near the door, a stake with a teal band outside the mouth.

## S184 the monster room

- Size: ours 28.6 × 36.0 m, LBA2 29.5 × 36.5 m: 97 % × 99 %.
- Plan (REF-160 plan_184): the way in at the south east, the cavern with the low corridor and the skeletons' corner, up a
  flight into the arena hall, the west ledge up its steps, the statue's niche and the alcove at the north wall.
- Entrance: Desert Island, the dome rock behind the Hacienda, on the side of its sandy hollow (mouth at desert-local
  (29.0, -97.0), facing west; door trigger at (29.35, -97.0), y 5.07). Chapter 4 (Desert Island).
- Arena centre: world (11101.7, 2591.25), y 1.3 (plan (16.6, 9.65)), 14 × 14 m.
- Alcove reward spot: world (11096.9, 2583.1), y 1.3, a rock ledge behind it at y 1.75 (plan (11.8, 1.5)).
- Twelve years later: the beast's statue in its niche has lost its head (it sits on the plinth beside it); the ice that
  stood along the north wall is down to pale stubs; sand has blown in through the mouth and drifted on the cavern floor;
  lanterns hang from spikes driven into the rock, one burnt out on the west ledge by a coil of rope and old bones.

## Short test (as printed, `SERVE=1 node --import …/pw-hook/register.mjs tests/rooms161m.mjs`)

16 passed, 0 failed, errors none: each mouth found on its island and walked into from the island's ground; sizes; walked
round every part, to the arena's centre and the alcove and back; arena 841 points clear; alcove spot and ledge; out by the
door and back in; `?rooms161=old` no mouth/no door, the other 34 doors the same, cliff rocks uncut, saves inside load.
`tests/module-parse.mjs`: PASS.

## Left as it is

- The mouths' rock: Citadel's uses the island's cliff-rock material and sits well in the headland; Desert Island has no
  cliff rocks, so its mouth is our own rock, a little more striped and warmer than the dome rock under it.
- From Citadel's play camera (looking north) the spider cave's mouth, facing west, shows edge on: the dark of it is a
  strip beside the near jamb; the closer look in 01-entrance shows it from the front.
