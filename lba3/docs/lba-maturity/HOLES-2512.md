# HOLES-2512: an opening is a real opening

Dan, 25.12, with a photo of the shaft in Citadel's square: "doesn't look good"; then: "send an agent to make sure there are
no such things in the game, and fix them". And on the seal on its cover: "what has the Temple of Bù to do with Citadel? It is
on the Desert Island".

**The fault.** A hole drawn as one flat dark sheet laid on the floor or the wall: no depth, no walls, no rim, a lid that does
not fit it, a thing at its "bottom" standing on the floor.

**The way.** `src/game/holes2512.js` `opening()`: the opening's outline marks where it is seen, and a lined box that goes down
and darkens is drawn only there; what stands inside (a ladder, a tin, a pipe) is drawn after it and is hidden by the walls as it
should be. No floor is cut, so no collider and no floor changes. `?holes2512=old`: everything as it was.

## Mended

| place | was | now |
|---|---|---|
| Citadel's square, the shaft (`story/temple163b.js`) | a black sheet; a Bù seal on a slab wider than it, lying over its edge | a stone frame, a lined shaft with a ladder over its edge; the Water Works' cover fits the frame and lies beside it when open. He cannot walk over the open shaft; prompts and flags as before |
| the wizard's tent, the trapdoor (`rooms161d.js`) | a black square | a wooden frame, stone walls, a ladder |
| the Water Office, the valve room's hatch (`rooms161b.js`) | black, black rungs on it | lined walls, a ladder that is seen |
| Desert Island, the survey's hatch (`story/depth.js`) | a dark sheet with the tin standing on it | a lined box half a metre deep, the tin at its bottom |
| Kesh, the fitter's hatch by the fountain (`desertpolish4.js`) | a dark square, the pipe half through the floor | a lined pit, the pipe along its bottom |
| the park's old well (`desertpolish3.js`) | a black disc on the ring's top | the shaft, the ladder over the south side where he climbs in |
| Twinsen's cellar, the loose tile (`story/kit2.js`) | a dark board, the tin on it, the tile over its corner | a hollow in the earth, the tin in it, the tile beside it |
| Zeelich, the inn's cellar hatch (`wave8world.js`) | a black sheet under the leaf | the cellar's shaft with a ladder |
| the Francos' dig: open holes, his own holes, the box's hole (`francosworld.js`) | black discs, the box standing out | holes dug in the earth, the box down in its hole |
| the temple's upper hall, the hoist (`temple163b.js`) | a dark board under the deck | the shaft the deck goes down |
| the tavern's cellar, the drop to the sewers (`tavcellar.js`) | one flat brown shape | the rubble going down |
| the well's cave, the ticks' split in the wall (`wellworks.js`) | two black boards on the wall | a ragged split that goes in |
| the temple's catacombs, twelve burial niches (`temple163.js`) | black boards standing in the air over the cut wall | hollows low in the wall, a jar and a skull in each |

The cover's words: "A Water Works cover. The old well-house shaft, down to the sewers." (`t163b_tw_cover`, and in Hebrew.) A new
key, because the recorded voice of the old key says the old words; the new line has no recording yet.

## Looked at and left

A scan of every built area for dark surfaces (2,332), then pictures of the 75 that could be openings.

- **Mended by DOORS-2312 / DOORS-CITADEL-2412** (in the game's head since 26.12): the temple's stair to the maze, the pit under
  the park's well, the catacombs' hatch (the last two looked at again after joining: real shafts), and the black doorways of rooms
  and caves (temple, Hacienda, baths, School, Esmer base, sewers, dormitory).
- **Good as they are**: the grates (the reactor's drain, sewers, vault, Hamalayi, pump room), the sewers' own hatches, the
  cistern the pipe goes into, the lighthouse's spiral, the mine's tunnels and the bees' gate (walls seen inside), barred gates and
  lattices, shut windows, the bread oven.
- **Asked for as it is**: Citadel's dry well, black inside (WELLDARK-1612).
- **Left**: the hotel lobby's two tall dark doorways (no way through; DOORS-2312 moved their frame), the old rooms that only
  `?rooms161=old` shows.

Test: `tests/holes2512.mjs` (`OLD=1`: the faults as they were).
