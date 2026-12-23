# DESERTFIX-2312: old faults of Desert Island, found by an independent walk

23.12. Registry row 445. `src/game/desertfix2312.js`; `?desertfix2312=old` (all of it), or `=old-<part>` (several joined by commas). Coordinates are the island's own (world x - 3400).

| # | Part | Was | Now |
| --- | --- | --- | --- |
| 1 | `school` | The School's lane: its cobbles were ground paint, stretched up the banks as spikes | One level slab from the inner gate's step to the door; the banks are plain rock |
| 2 | `sign` | The SCHOOL OF MAGIC board stood half inside the bank | At the lane's bend, clear of the rock, facing the inner gate. The gate's wall hides it just inside the gate; it reads about two steps in |
| 3 | `store` | The core store's south doorway: the ridge's slope came up through it | The ground is cut to the sill, only as deep as the front's own body |
| 4 | `dig` | He walked through the dig's board walls | The two inner walls are solid up and down, and reach past the sand's step behind them, so he cannot slide in and stay there. The ramps are the way; the ball flies over as before. Saves on a wall load beside it |
| 5 | `crag` | The boulders over the monster cave: solid lower than drawn | Solid as high as they are drawn |
| 6 | `billboard` | Temple Park's billboard had no back | A plain wooden back |
| 7 | `tarra` | Mother Tarra's house: an open slit under the roof's edge and at the door frame's corners | Closed |
| 8 | `mast` | The research post's lamp mast: walked through | Solid. It is the post's lamp mast, not a derrick leg; the legs already were |
| 9 | `tours` | The tours board's line ran out over both ends | The same words, sized to the board |
| 10 | `ridge` | The ridge behind the town's spotted rocks: a thin grey V on sand | Rock over its crest, as the original's. Paint only |
| 11 | `ropestop` | Before the code an Athletic jump cleared the dig's rope (23 of 69 places), and the guard put him back at the gate in mid-air, up to 36 m, in one frame | See below |

## The dig's rope before the code (part 11)

- A second stop stands over the ropes and the gate's pole. It is gone once the gate is open, and the ball, the camera and the eye meet nothing new.
- The guard at 16.6 m (`story/dig.js`) stays behind it. If it ever moves him, it does so under a fade, and he says his line at the shut gate (`c4_gate_locked`).
- **For the cloud to choose, if it wants:** that line says he is without the code. When he already has Ilka's notebook he gets the fade and no line.
- A save inside the rope before the code loads at the gate. After the code it loads where it was made.

## Left as it was

- **The dig's outer board wall can still be walked through.** Solid, it needs the rope further out, and that was tried and dropped. On the rim's east side (angles 5.2 to 5.6 and 0.6 to 1.1) the sand right behind the wall is too steep to walk, so he stuck on the way from the gate to the first ramp. The moved rope also came so close to the digger's sieve that it pushed him through.
- The ridge east of the town has some sand slivers in its crest; it reads as broad rock.
- The crater's south forecourt and flight have gentle ground.

## Cost

Seven views, the same before and after (`?desertfix2312=old`), draws / triangles by `renderer.info`, RTX 4060: the lane 86 / 316,396 to 85 / 316,507; the School's board 101 / 345,080 to 100 / 345,191; the core store 294 / 718,036 to 294 / 718,193; the dig 133 / 432,760, the same; Tarra's house 110 / 307,495 to 110 / 308,712; the town 118 / 248,690 to 118 / 249,907; the monster cave 227 / 605,506 to 225 / 605,445. Geometries (1,968) and textures (730) are the same. In the source the parts add about 40 triangles, so the larger differences are most likely people on their rounds. No frame times were measured.

## Tests

Automated runtime, RTX 4060, one browser at a time. `tests/desertfix2312.mjs` 18/18 (by his own held keys; `ONLY=11` the rope, `ALL=1` 69 places in every mode). desert-break 12/12, desertbits2112 12/12, desertrim2112 12/12, deserttown2 11/11, p68-saves 128/128, desert-polish3 25/25, chapter4 62/62, module-parse PASS. After the merge with 7016f44c2: desertfix2312 with `ALL=1`, chapter4 and module-parse, all passed.

**feedback-guard, chapter 9 TALKVIEW, `zr_tuppa` at (2398.4, 6.5) on Zeelich: cause found, not from this branch.** On the merge with 7016f44c2 the full run passes 190 of 190, twice: in the first she was on her way to the fruit stall, in the second, at the same game time (452.6 s), at the line with 2 of 5 rays cut (3 is a FAIL). Before the merge this branch failed 3 of 3, 1 of 1 with `?desertfix2312=old`, and b23c570ca passed 4 of 4. It depends on the moment the check looks.

- Where: `zeelich29.js` asks for the washing line at z 7.6. The placer finds the south house's post (2398.9, 9.05) too near and moves the line 0.9 m, to z 6.7. Her stop `tup_wash` (`story/zeelife.js`) stayed at z 6.5, so she stands 0.2 m from the line, the cloths (7.11 to 8.16 m) before and through her head (face at 7.5 m).
- When: her stop there is about 50 s of the game's time in this check (talks hold her). The guard meets her there or elsewhere on her round, by the time the loads and steps before took: so the earlier split between the versions is read as chance of the moment (those runs were not recorded).
- The same on both sides, chapter 9, 70 looks along her round: this branch 11 of 26 hidden at the line and 0 of 44 elsewhere; 7016f44c2 alone 9 of 26 and 0 of 44.
- A player: she sticks through the cloths whenever she works there. Of her ten lines only one is long enough for the dialogue box and the talk camera (chapters 4 to 8, every second talk); the rest are remarks over her head. With the box forced (`remarks.on = false`), 4 camera starts a side: her face is clear from behind and from both sides (hidden in 3 of 189 looks, one start, its first moment), and hidden all through in 2 of 4 from across the line.
- The camera sees it (`hidBatch: 'face'`): no spot within `FV_FACE` of her front is clear, and it keeps the best one. The first search then tries the plain two-shot (`_talkPose`); the second look at `FV_CHECK` (camera.js) does not.
- Tried in a separate folder, not in this branch: her stop at z 5.6 facing z 6.7: 0 of 70. The two-shot tried at the second look too: 4 of 26 at the line.

`TVREC=zr_tuppa` on the guard writes down what is before her face, passed or failed.

Before and after pictures: `captures/desertfix-2312/`, parts 1 to 10 (part 11 shows nothing).
