# DESERTCOVE-2212: the islet's cove is the sea, waded to the cave (Desert Island)

Registry row 431, for the version after v249. The owner chose shallow water he wades. Switch: `?desertcove2212=old` (the
sand floor). Code: `src/game/desertcove2212.js`, small hunks in `desert.js` and `desertpolish3.js`. Desert-local metres.

## Why the sand was held there

`COVE` / `coveAt` (`desertold.js`) held the floor at 0.75 m, from before he could wade: water over 0.35 m deep was closed to
him, and `groundGrid` puts a strip of beach at a cliff's foot under the water, so the cove would have been out of reach.
WADE-1412 and WADE-1912 let him wade to 0.75 m, so the reason is gone. `coveAt` still marks the place for the passes that
fill stray pools; only the raising of the floor is off.

## What changed

- **The outline** is the original's: the points of its ground at height 0 that it does not draw, a row a metre, x 104–118,
  z −124…−118. 59 grid points are lower, none higher, none outside that box. Water in the cove and its way in: 49 m²
  (14 m² before, and that was not drawn).
- **The depth:** the bed lies 0.55 to 0.7 m down, so 0.35 to 0.5 m under the water, never under his wade floor (−0.75). It
  slopes up at the sand and is a little shallower by the rock. Outside, west of x 104, the sea's bed is untouched: he stops
  at x 103 and cannot slip into deep water.
- **The drawn water:** the clear water's shore line is softened over 1.6 m each way, for beaches. It drew the cove as a small
  oval and left the narrow way in dry. `coveShore` puts the line where the ground crosses the water, for this cove only.
- **The rock** runs down into the water at the cove's back; sand spikes stood there.
- **The cave** is view only, as before, with no read (there was none at the cave; the Hacienda's telescope looks at it).
  Its sill is at the waterline, its jambs go down to the bed, and its dark front is solid now: he stops before it. He could
  walk into the dark before.

## A save made while wading (`?wadeload=old`, its own commit)

`jetpack.js` `afterLoad` took any water over 0.35 m deep for the sea and put him at the island's arrival point. Since he
wades to 0.75 m, a save made standing in the shallows of any island but Citadel loaded him far from where he stood. It now
uses his own wade floor. On Citadel the game saves his last safe spot instead, so such a save loads on the sand beside the
water, before and after this. A save in deep water still brings him to dry ground (`tests/desertcove2212-save.mjs`).

## Getting there

Nothing in the game takes him to the islet today, before this change or after it: the strait is 25 m wide and deeper than
he wades, the hop-pack does not cross the sea (its own rule), and no ferry, yacht or flight lands there. The cove was tried by
placing him on the islet. (Since WARDSHOAL-2212 he can wade there: `WARDCAVE-2212.md`.)

## Tests

All automated runtime (headless Chrome on the RTX 4060), run one at a time.

- `tests/desertcove2212.mjs` 11/11: the ground on the grid, the drawn shore line, in to the door and out by the keys, off the
  rim, round the rock, the open sea's edge, saves on the old sand, the old switch.
- `tests/desertcove2212-save.mjs` 4/4: saves made while wading and in deep water on Citadel, Desert Island and Principal
  Island, with and without `?wadeload=old`.
- desertgreen2112 15/15, desertpools2112 12/12, desert-polish2 17/17, chapter4 61/61, wade-1412 7/7, wade-1912 5/5,
  module-parse PASS.
- desert-polish3 23/25: 4b2 and 4c at the north-west jetty, 240 m from here. With `?desertrim2112=old` 25/25: DESERTRIM's rocks
  stand on the test's way there; not this change. Solved after this branch was cut (e1920c60d and after: the slot beside the
  jetty closed, the two checks moved to where there is beach); it comes with the next merge.
- jetpack 46/48: the depot's fence on Zeelich fails with `?wadeload=old` too; the cost line is a timing, taken while other
  work ran.

## Pictures

`captures/desertcove-2212/`, before over after: `1-from-the-top`, `2-from-the-water`, `3-at-the-door`, `4-from-above`. The
original is study material only: `C:\Users\danka\dev\setup\lba2study\desert\review\2212\14-desertcove-original-before-after.jpg`.
