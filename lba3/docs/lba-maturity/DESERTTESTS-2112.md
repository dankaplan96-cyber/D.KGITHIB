# DESERTTESTS-2112: every Desert Island suite green on the current tip

Status, 22.12: **done** on `local/deserttests-2112` (from `origin/ccr-c1c2c4b9-dep6ed` at 0e9654ac9). Registry row 411.

Evidence: **Automated runtime** (SwiftShader, headless, `SERVE=1`, one suite at a time, on the local laptop). Not played by hand. Positions are desert-local metres (the group's origin is world (3400, 0)).

"Real" means a fault in the game. "Stale" means the suite checked something that a later, approved change moved on purpose, or walked a route that no longer exists. Those suites now check the intended state, and the reason is given below. No check was loosened just to pass. Each changed check still tests what it was written for, at the place where that thing now is.

**No world fault was fixed here.** Every failure was a stale suite or a renderer flake. One small world item was found along the way: the bunkhouse's exit landing is cramped. It is set in files outside this task, so it is reported under Left. Nothing in the game changed, and `?deserttests2112=old` has nothing to switch. Only tests changed.

## Before: the 21 suites on 0e9654ac9

| Suite | Result | FAIL |
|---|---|---|
| chapter4 | 57 PASS, then the page crashed; no verdict (hung to the 900 s timeout) | `page crashed` after "old save with the notebook: the bore test is ahead of it" |
| desert-bar | 18/18 | |
| desert-break | 11/12 | D: `ih_s28` `"again": false` (in and out fine, straight back in failed) |
| desert-life | 30/30 | |
| desert-polish1 | 21/21 | |
| desert-polish1-break | 16/16 | |
| desert-polish2 | 8 PASS, 1 FAIL, then a TypeError in section 3; no verdict | 1e: `path {"r":"stuck","at":[53.34,3.37,-87]}`; 3a: `TypeError: Cannot read properties of undefined (reading 'x') at doorTwice` |
| desert-polish3 | 23/25 | 3d: `past {"r":"stuck","at":[46.48,5,26.91]}`; "no stuck point": `{"x":46.7,"z":27.2}` |
| desert-polish4 | 25/25 | |
| desert1812d0 | 2/2 | |
| desert1812d1 | 14/15 | 1: the ground at the old pool's place, worst −1.26 m at (−38, −22), 134 points |
| desert1812d2 | 22/22 | |
| desert1812d3 | 14/15 | 1: `{"poles":[0,9],"troughs":[1,3]}` (expected 2 troughs now) |
| desert1812d4 | 15/15 | |
| desert1812d5 | 16/16 | |
| desert1812d6 | 14/14 | |
| desert1812kit | 9/9 | |
| desert1812t | 12/12 | |
| desertfix2012 | 6/6 | |
| places164-desert | 4/4 | |
| rooms161-hacienda | 17/18 | 2: under the baths, the walk to (3.3, −7.5) ended `state:dialog` |

## Each failure

| Suite · check | Real or stale | Cause | Fix |
|---|---|---|---|
| desert1812d1 · 1, the old pool's ground | **Stale** | HARBOURFLAT-2012 (20.12, the owner: "wherever there is paving it should be level") laid Kesh's paved block (`desertflat.js` PAVED `town`, x −64.5…−39, z −46…−15) at one level, 1.85 m, and blended it 2.5 m past its edge. The old pool's disc (r 8 round (−40, −15)) reaches into the block's north-east corner and that blend. (−38, −22) is 1 m outside the block, in the blend. HARBOURFLAT's commit did not run d1. With `QUERY=harbourflat=old` the old check passes on all 134 points (worst −0.5 m at (−35, −15), outside the paving), so HARBOURFLAT is the only cause. | Points inside the paved block are checked against its level (37 points, worst 0.00 m). The 28 points in its blend are left to `harbourflat2012`. The other 69 are checked against the original as before (at most 0.5 m off, with a floor of 60 points so the check cannot quietly shrink). With `?harbourflat=old`, the whole disc is checked against the original. |
| desert1812d3 · 1, the corral's troughs | **Stale** | D3 cut the second trough (3 → 2). D6 then took the corral down for the original's Temple Park and kept one trough, moved out of the gate's fence line (`park.js` PARK_TROUGHS; DESERT-1812-D6.md: "R.troughs: one now", the lance's only water). | Now 1; 3 with `?desert1812=old` (which turns D3 and D6 off together). |
| desert-polish3 · 3d and the stuck point | **Stale** | Past the old southern gate the walk went on to (50, 27), inside the dig's rim rope, through the gap that DIGGATE-2112 (21.12, the owner: "I could get past before I put in the code") closed. The stuck point (46.7, 27.2) is the same walk held against the rope. The suite is in chapter 4, with the dig still shut. | Past the gate, the track ends at the dig's barrier, before its keypad (`R.digGateSpot`, the gate's own stand). The check also requires the gate to be shut. With `?diggate2112=old`, the old walk into the rim. |
| rooms161-hacienda · 2, under the baths | **Stale** | LIFE-165 B1 (18.12) put the cistern tick under the baths for chapter 4 (`story/life165d.js`). That came after the suite (16.12). Coming down, Twinsen's two lines about it ("So that's the knocking…") opened a dialog, and the walk round the floor stopped. | The room's walk runs as after the fight, with `l165_b_tick` set. The fight is `tests/life165d.mjs`'s. |
| desert-polish2 · 1e, 3a | **Stale** | ROOMS-161 step 2 (16.12) gave the upper hall a second way out, the low door to Temple-Park (`temple161.js` 'bu161-park', `story/bu70.js doors()`), which exists also with `?desert1812=old`. `P.enter('desert')` left by it. So 1e started on the park's landing, not the hall's front, and got stuck on the old terrace at (53.3, −87). 3a learnt the front door's outward way from the park's landing, 136 m south, so the walk up to the front never reached the door. It then read the exits of a room it was not in (the TypeError). | 1d and 3a leave by the front (`bu70-out`), and 3a goes in by the front door itself. From the Hacienda, the nearest hall door is the park's, which is behind its grille until chapter 4. |
| desert-polish2 · the Hacienda east path (also CLOUD_ORDERS 19.12's 1e/2c question) | **Stale** (route) | The waypoint (57, −104) lies in an inlet of the sea. The ground there is −1.2 m, under the wade floor (`actors.js` WADE_FLOOR −0.75), and the same on both layouts. Walks to it ended wading at its west edge (56.3, −103.9). The walks that followed started in the water, and the harness's planner found no way out. **Not a snag:** from (56.3, −103.9), held keys take him 1.95 m in 1 s to the N, S, SW, W and NW, and 1.58 m to the NE. Only the deeper water to the east stops him (the wade floor). | The waypoint is the inlet's dry west bank (53.5, −104), on the path, ground 1.1 m. 2c's 165 m walk from the kiosk goes by the temple's forecourt (55, −86), as every walk from the north does, with 1e's time limit. |
| desert-break · D, `ih_s28` straight back in | **Stale** (test harness), and a cramped landing reported | He comes out of the bunkhouse at (83.1–83.6, −13.65…−13.85), 2 m before its door. That spot is 0.7 m from the post cabin's porch corner post (82.9, −13.14) and 2.2 m from that cabin's door ring (`ih_post_cabin1`, (81.7, −12.15), r 0.85). `P.enter`'s planner set off west, round the door's stoop collider (85.36, −13.9), and walked into the cabin's ring. In the full suite, a turn on the spot followed by Up (`P.face` and then Up) grazed the porch post, and he slid into the same ring. No person stood near, and no walk was ordered by the game (`walkTo` traced). It depends on the exact landing: run with only D, it went straight in. | D's "straight back in" is now walked as a player does it: Up held, steering at the door he came out of (Classic Left/Right while he walks). "In" and "out" still use `P.enter`. Two A–D runs gave 12/12 doors, and the full suite gave the result below. The landing itself is set in `ihomes.js`, which is outside this task's files, so it is reported under Left. |
| chapter4 · page crashed | **Flake** (renderer) | SwiftShader's renderer crashed near the end, after many reloads. | Rerun once: 61/61 PASS (987 s). |
| desert-polish2 · page crashed (in the fixed run) | **Flake** (renderer) | Twice, at the last section's fresh browser (`?desertpolish2=old`). That section alone passed, and the next full run passed. | Rerun: 17/17. |

## After

Only tests changed, no game file. The suites that passed before were not rerun, because the code they test is the same.

| Suite | Before | After |
|---|---|---|
| chapter4 | crash (57 PASS) | **61/61** (rerun, flake) |
| desert-break | 11/12 | **12/12** |
| desert-polish2 | 8 PASS + crash | **17/17** |
| desert-polish3 | 23/25 | **25/25** |
| desert1812d1 | 14/15 | **15/15** (and 15/15 with `QUERY=harbourflat=old`) |
| desert1812d3 | 14/15 | **15/15** |
| rooms161-hacienda | 17/18 | **18/18** |
| the other 14 | all PASS | unchanged |

All 21 desert suites PASS on 0e9654ac9 plus this branch's test changes.

## Left for others

- **FINISH (stairs and paths)**: none found by the suites.
- **DIGGATE**: none. polish3 now checks that the track ends at the barrier while the dig is shut.
- **DESERTPLAY**: the inlet east of the Hacienda's yard (x 56–62, z −110…−96, ground −0.3 to −1.5 m). A player can wade into its west edge and walk out. Worth one look in play, to see whether it reads as sea or as a path that floods.
- **Buildings (the bunkhouse `s28` on D4's research post; `ihomes.js` and `desert1812/extras.js` are outside this task)**: the bunkhouse's exit landing (83.1–83.6, −13.7) is cramped. It sits 0.7 m from the post cabin's porch corner post (82.9, −13.14) and 2.2 m from that cabin's door ring (81.7, −12.15). A player who comes out and turns back can graze the post and step into the cabin instead. It is not a trap. A landing 1 m further south, or the door's own stand (84.76, −13.9), would avoid it. Not changed here.
- **Harness (whoever owns `tests/lib/player.js`)**: the planner finds no way out from a start in wading water, and from the bunkhouse's landing it detours round the stoop.
- The old pool's disc still has −0.5 m at (−35, −15), outside the paving and its blend. That is exactly at d1's limit, the same with `?harbourflat=old`, and it predates this work.

## DESERTTESTS2-2212: three checks moved since (22.12)

Registry row 429. Branch `local/deserttests2-2212`, on af0a94fd0. `desert1812d2` and `desert1812d4` were green on 0e9654ac9 and had
three failing checks on af0a94fd0. **All three were stale: an approved change had moved the thing on purpose.** No fault in the
game, so no switch: only the two tests changed. Each check still tests what it was written for, and each got stricter.

| Check | Commit and switch that moved it | What stands there | The check now |
|---|---|---|---|
| `desert1812d4` 1, the harbour's old forecourt: 14 colliders | dbf81352c, FERRYQUAY-2112h; none of them with `?ferryquay2112=old`, all 14 with `?deserttown2=old` | One thing: the built ramp from the crane yard (1.3 m) down to the plaza (0.3 m), x -68 to -66. Its treads are 0.1 m deep, 20 in all, 14 inside the box the check counts in. No leftovers, and none of DESERTTOWN2's pieces | The ramp's treads are told apart by their exact length and place; anything else there still counts, and there is nothing. New: the treads fall in even steps, and he walks up the ramp and down again |
| `desert1812d2` 5, the letter box and the kerb | bbf36cedd, FINISH-2112; `?finish2112=old` has the old place | The kerb. The street's paving ends at x -66.4 now, where the flight to the arch starts, and the kerb lies on that end (-66.55). The letter box had not moved | The kerb on the paving's new end, and the flight reaching to within 1 m of the arch. New: by the keys he reads the letter box from the terrace, reads the kerb, and goes on over it through the arch |
| `desert1812d2` 3, the old save at (-50, 2) | 8e29ad3cf, DESERTTOWN2-2112; `?deserttown2=old` sends it to the plaza | One of the original's two rocks on Baldino's terrace stands on that spot. The save steps out beside it, 1 m away, on the terrace, clear | Beside the rock, on the terrace, clear, and by the keys on to the plaza. A second save, on the old plaza's open ground (-52, 2), still goes to the new plaza, as the check was written |

Seven more old saves round the two rocks were tried once, outside the suites: each loaded clear and walked to the plaza.

**Seen once, not from here:** in one of five runs of `desert1812d4` the walk to the bunkhouse's door (`s28`) went into the post
cabin beside it. That is the cramped landing under Left above, still open with its owner.

Results on this branch: `desert1812d4` 15/15, `desert1812d2` 24/24, `module-parse` pass. Automated runtime only (headless Chromium on
the desktop's RTX 4060).
