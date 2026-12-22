# DESERTRIM-2112: the north-west plain's rock ring and earth, as LBA2 has them

The owner, 22.12 (approved from the compare sheets): the plain beyond the harbour gets back LBA2's rock rim and earth
ground. Registry row 420. Branch `local/desertrim-2112`, on DESERTTOWN2-2112 merged with 484bfc551. Switch
`?desertrim2112=old` (also off under `?desert1812=old` and `?harbourflat=old`). Positions are desert-local metres.

Files: `src/game/desertrim2112.js` (the plan, the ground, the paint), `src/game/desertrim2112build.js` (the crags and
colliders), one-line hooks in `desert.js`.

## What was built

- **The ring:** three runs of jagged rock, x −129 to −89, z −89 to −30, up to 3.1 m high. The ground itself rises there,
  steep on both sides and into the water on the sea side. Broken-faced crags stand in it, in the cliff's own texture at
  the terrain's scale and tint, so the ring and the big rock beside it read as one stone.
- **The gaps are the original's:** at the north end (z −92), at the bell deck (z −67), at x −101 by the breakwater's end,
  and by the arm's tip.
- **The plain:** trodden brown earth, the same as the town's beds (DESERTTOWN2-2112), painted into the terrain. It fades
  to sand at the shore, in the gaps and at the arm's foot. No second surface.
- **The big rock's foot:** its lower west and south slopes are painted rock out to the original's edge. They were sand
  over slopes of 2 to 5 m, with sand patches in the rock.

The outlines are rows of numbers read from the original's own ground every metre, and its peaks. Nothing of LBA2's
textures or models is in the repo.

## What did not change

- The plain keeps its levels: 0.5 m, and 1.3 m north of z −64 (HARBOURFLAT-2012). Only the ring rises.
- The glider's landing at (−89.5, −52.5): the ground 6 m round it is the same to the millimetre.
- The bell deck, the ferry's water, the lighthouses.
- The low mound at (−95, −45.6) stays, for a find (`story/depth.js`; a spoiler, so not named here). LBA2 has nothing
  there. On the brown earth it stood out as a lone yellow dome, so its foot takes the earth's tone and a little of its sand
  lies blown round it. Its shape, place and collider are as before.

## Different on purpose

- The first run's peaks are 0.3 m higher than the original's (2.4 to 3.3 m): our plain is 1.3 m there, and at the
  original's heights the ring would have read as a low hump.
- The sea side runs 1.4 m further into the water, so no strip of sand is left behind the ring.
- The two slots between the bell deck and the rock (0.6 to 0.8 m wide) are shut where the beach drops to the water, with
  colliders only; nothing is drawn. He could slide into the south one and not come back up. He steps off the deck's root
  on both sides, and reaches the shore by the three other gaps.
- The ring is solid: round colliders cover its outline, so nobody climbs onto it or falls between two crags.

## Tests

TESTS

## Pictures

`lba3/captures/desertrim-2112/`, before on top, after below. The sheet with the original is study material only:
`C:\Users\danka\dev\setup\lba2study\desert\review\2212\12-desertrim-original-before-after.jpg`.
