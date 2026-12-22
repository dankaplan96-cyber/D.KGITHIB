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

## Pictures

`captures/wardcave-2212/`: `1-from-the-door`, `2-before-the-jets`, `3-the-pedestal`, `4-the-way-back`.
