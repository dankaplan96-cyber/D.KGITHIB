# DESERTPOOLS-2112: the original's sand paths dry again (Desert Island)

Switch: `?desertpools2112=old` (the sea water as before). Code: `src/game/desertpools2112.js`, five lines in
`desert.js`. Ground only: no path surface was laid (that is the owner's decision).

## The fault

A comparison with LBA2 found sea water where the original has a dry sand path, round the Hacienda and down the east
coast, up to 1.5 m deep: (60, −103), (76, −85), (39, −135), (60, −123), (69, −100) (desert-local).

Cause, checked: `desert-layout.js` keeps the original's heights, and both its sea and its low paths are at 0.
`buildCoast` counted land as height over 0.05 m, so the paths became sea, with a sea bed and a surf line of their own.

## Telling the path from the sea

Ground at height 0 is the sea only where it is joined to the open sea through the sides of the 1 m grid's cells. What
the island shuts in is land. This was checked against the original's own marking (its sea is the part of the ground it
does not draw): every shut-in basin of three points or more is drawn ground (1,750 m² in all), and none of the open
water is. No list of places is used.

## The fix

- `dryBasins` marks the shut-in basins; `withBasins` adds them to the ground's coast and fills the notches of one or two
  points their outer bank leaves by the sea.
- In `heightFn` a point that is water, or the wet rim of one of these basins, is raised to 0.05 m. That is the level of
  the paths' parts that were already dry, 0.25 m over the sea's sheet (−0.2). By the open sea it is held to the beach's
  own slope, so the coast line runs outside the path.
- Ground is only raised here. The dressing's coast (`coastDist`) is unchanged, so every rock, plant and prop keeps its
  place.

## What changed (1 m grid, against the old switch)

485 m² of water became dry, all in x 31..79, z −139..−67; no dry point went under water. 756 grid points moved:

| Place (desert-local) | Points | Change (m) | What |
|---|---|---|---|
| x 31..79, z −139..−68 | 685 | −0.56..+1.79 | the pools and their rims; two points at (57, −95) are lower: a ramp the walk-back check had raised out of the pool |
| x 33..43, z −87..−74 | 41 | −0.25..+0.31 | the sand skirt at the forecourt's west end (dry before) |
| x 52..58, z −76..−74 | 19 | +0.02..+0.22 | the sand skirt before the forecourt (dry before) |
| x −26..−24, z −76..−73 | 6 | +0.07..+0.20 | Bald Mountain's foot (dry before) |
| (36, −54), (36, −53), (77, −48), (19, −64), (18, −60) | 5 | −0.03..−0.09 | single path points (dry before) |

The harbour, the breakwater, the north-west coast, the oasis, the islet and the south are the same to the centimetre.

An earlier text called (57, −104) an inlet or a cove of the original (DESERTWALK-2112.md part 1, `desert-polish2.mjs`).
It is LBA2's dry path; both texts are corrected.

## Pictures

`captures/desertpools-2112/`, before over after: `hacienda-east-stack.jpg`, `hacienda-north-stack.jpg`,
`east-coast-stack.jpg` (play camera), `topdown-stack.jpg`.

## Tests

`tests/desertpools2112.mjs` (SERVE=1, headless Chromium, chapter 4), 12/12:

- the five spots dry and stood on, and no water left shut in;
- the path walked by the keys round the Hacienda and down the east coast, dry all the way;
- the ground against the old switch on a 1 m grid, every changed place listed; the harbour, breakwater, oasis, islet and
  south unchanged;
- the ferry's water and the sand-yacht's ways: no sea point deeper than 2 m changed; the nearest changed point is 32.8 m
  from the ferry's berth and the yacht's ways;
- a save made standing in each pool loads on the dry ground, free to walk;
- wading (WADE-1912) at 13 places along the new shore: out to the wade floor (0.75 m) and straight back, no snag;
- the 159 places the island and the story keep there (reads, doors, exits, people, enemies, finds, story spots) are where
  they were and as high over their ground; none of them stands on ground that changed;
- the palms and posts in the ground; the old switch.

Others, on the same source: module-parse PASS, desert-polish2 17/17, desertwalk2112 9/9, harbourflat2012 6/6, chapter4
61/61. breakwater2012 6/7: check 4 (`?breakwater2012=old` shows the old flagstones) fails the same way on 12ec39160
without this change. FINISH-2112's paving of the breakwater is the likely cause; it is not touched here.

Evidence: automated runtime and pictures; not played by hand.
