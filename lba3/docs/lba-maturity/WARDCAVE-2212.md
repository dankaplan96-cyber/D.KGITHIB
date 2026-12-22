# WARDCAVE-2212: the small room in the islet's cave (Desert Island)

Registry row 435, on top of DESERTCOVE-2212, for the version after v249. The plan is the cloud's (`tools/testlab/CLOUD_ORDERS.md`,
"The islet's cave: a reason for it"); the owner approved the plan and the look. Switch: `?wardcave=old` (no door, as before; a save
made inside still loads). Code: `src/game/wardcave2212.js` (the room), `src/game/story/wardcave2212.js` (its rules),
`src/game/text/wardcave2212.js` and its Hebrew, small hunks in `story/index.js`, `regions.js`, `gadgets.js`, `inventory.js`,
`desert.js`, `desertpolish3.js`.

## The room

The one place that Protection opens. Optional: no people, no enemies, never an objective. One chamber, 9.4 x 11.6 m. LBA2's scene
183 (32 x 56 m) gave its character only: two levels, cut steps, saws in slots, an opening in the roof; the shapes are ours. From
the door the shallows, the jets and the ward-stone in its shaft of daylight stand on one line.

- **The rock** is one sculpted surface: floor, shore, the spur across the middle, the ledge and the low front crest are one
  height over the plan; the two far walls are layered beds of the same rock. The light is baked into its colours.
- **Twelve years:** the saw rusted in its slot, snapped spikes, rust under the iron, weed and salt at the water's line, drifted sand.
- **Cost:** 12 meshes, 21,144 triangles; a frame in the room 37 draw calls and 41,041 triangles (the monster room 40 and 91,438,
  the spider cave 63 and 125,498). Counts, not a speed measurement.

## The way across: the shoal (`?wardshoal=old`; off with `?wardcave=old` too)

Nothing in the game led to the islet: the strait is 25 m wide and deeper than he wades, the hop-pack does not cross the sea, no
boat or flight lands there. Of three ways the coordinator, to whom the owner left the choice, took this one.

- A sandbar wholly under the water (`src/game/desertshoal2212.js`), about 37 m along, from the beach below the Hacienda (79.5, -89) to the strip
  of beach at (104.6, -113.2), 7 m south of the cove's mouth. 0.38 m of water on it, about 3 m wide to his wade floor, soft sides.
  It does not end at (107, -96), the nearest point: the shore there is too steep to climb.
- It is found, not signposted: a sandy streak in the sea, seen from the beach. It bends round the deep, past one low rock; two
  more rocks lie under the water. The Hacienda's telescope does not show it.
- LBA2 has deep sea here. No new ground stands above the water but the one rock, so the coastline stays the original's.
- The deep stops him at its edges as at any shore. People and enemies do not wade, so they do not use it.
- **Cost:** the bar itself adds nothing (the terrain's grid is the same). The three rocks are one small mesh: one draw call and 396
  triangles. From the shore 40 calls and 96,861 triangles, 39 and 96,465 without it. (In the island's batches they made the shore
  view draw a whole cell of the island it had not drawn before, 2,287 triangles.)

## The rules

- **The jets** blow all the time and only the ward takes him through; timing, running and jumping do not. The spur has no way
  over or round.
- **Without the ward** he is thrown back and loses one life point, never the last one. Pressing on costs nothing more: the next
  point is lost only after he has stepped back about 2 m and tried again. (The plan says "one life point at most"; held against
  the water he would have lost one every 1.2 s.)
- **The ward ending in the jets:** he is pushed out by the nearer side.
- **The valve** on the west wall, behind the jets, shuts them for good (`wc_shut`).
- **The ward-stone** (`wc_stone`): Protection lasts 20 s, not 15, saved. Taken before he knows the spell, it counts once he does.
  The spell's message and its inventory card then say twenty.
- **Saves:** in each half where he stood; in the jets' gap on the entry side; an old save in the sand where the cave's mouth now
  stands, before it in the cove.
- The reads are the cloud's words, English and Hebrew, not voiced.

## Tests

`tests/wardcave2212.mjs` (automated runtime, headless Chrome on the RTX 4060): 14/14: in and
out by the keys in chapters 4, 6 and 10, the jets (12 tries), the spur, the ward ending in the gap, the valve, the stone before and
after a load, the saves, every spot of the floor, the dead traps, the old switch.

`tests/wardshoal2212.mjs` (the same): 7/7: by the held keys from below the Hacienda over the bar, into the cave to the stone
and all the way back, no life lost; 36 tries off its sides, walking, running and jumping, stopped at the edge and back; saves on the
bar; somebody who does not wade stays ashore; the ground raised by the bar only; `?wardcave=old` has no bar.

The round on the final code (22.12, one suite at a time): wardcave2212 14/14, wardshoal2212 7/7, desertcove2212-save 4/4,
desertgreen2112 15/15, desertpools2112 12/12, desert-polish2 17/17, wade-1912 8/8, chapter4 61/61, p68-saves 128/128, module-parse
PASS. desertcove2212 10/11: its check 5 still expected a save against the cave's mouth to load on its spot, and since the room was
built such a save loads 1.8 m before the mouth, in the cove. The check now expects that; run again: 11/11.

Not run: `feedback-guard`; the speed on a weak machine (the costs above are counts).

## Pictures

`captures/wardcave-2212/`: `1-from-the-door`, `2-before-the-jets`, `3-the-pedestal`, `4-the-way-back`;
`6-on-the-shoal`; before over after `5-the-shoal-from-the-shore` and `7-the-shoal-from-above`.
