# KNOWN-613: the known test breakages before v235

The coordinator's list of suites that failed before the next full feedback-guard. For each: is the game broken, or
does the test expect what a deliberate, switched change now does differently? A game fix is on by default behind a
`?name=old` switch; a stale test is updated with a comment naming the change that moved it. No check was weakened,
skipped or quarantined.

Evidence: automated runtime only (SwiftShader), headless Chromium, `SERVE=1`, one suite at a time from this worktree,
on a 4-core machine shared with another worker's browser (load 4.5-5.5). Logs: `captures/known613/`.

| # | Suite, check | Cause | Fix | Switch | Before | After |
|---|---|---|---|---|---|---|
| 1 | `chapter8`, "home: Zoé gives the plan" | Test. PX612-FIX #1 (`03ee5194`) has Zoé and Arthur wait outside the front door until he is home; the suite went in first and talked to her from the house's room, so no homecoming and 15 FAILs after it. Behind that, an intermittent: the station yard is guarded by design (the `ccyard` squad, gone once the shelter opens), and a heavy blow during the 0.4 s of a lever or pump use knocks him down and loses the use (FIX-195). Seen in 4 of 25 runs of that part; logged once as `Hero.damage` → knockdown 0.3 s into the lever pull | The plan is talked at the door, then he goes in. Each lever and pump use is repeated until it takes (4 at most, life refilled), as a player gets up and pulls again; a try lost without a blow is not excused (`bare` must be 0) | (the game's `?px612=old`) | 3 PASS, 15 FAIL | 22/22, three runs |
| 2 | `arrival-steps`, A and B desert | Game, twice. (A) `drawbatch.js` overlapRuns counted the shadow batches' proxies as draws that keep their place in the order. They write no colour and no depth, so they change no pixel of the main pass, but their materials are new at every shadow build: their ids fell among the pieces' and split runs at random. The desert's first draw-batch build in a session left 2 pieces alone and one batch more than every later build; staged and one-step builds were the same (the suite compared a first build with a second). (B) survey stake 2's tell-tale flag (`wave5world.js`) flutters every frame on the island; batched, it left its batch in view a moment after each desert arrival, its cell rebuilt then | (A) shadow proxies left out of the order's fixed draws and gaps: every build of an area the same (probe: first vs later build 5 pieces differ → 0). (B) the flag's pivot `userData.keep`, as every moving part | `?proxyord613=old`, `?stakeflag613=old` | 9/12 (A; B desert "1 piece left draw batches" at frame 21; B tavern 146 ms, load) | 12/12 |
| 4 | `opening-tutorial`, A13c and B10 | Test, both (fix written, NOT run yet). A13c: DUBALL-271 (`cd7b121a`) reworded the line overheard while sneaking past the pet; the suite still looked for the old words. B10: SNEAK-613 (`2220abe8`) lets the kids react only once he steps back out of 4.6 m after F4; the suite stayed close | A13c matches `/a bit more on the snout/` (`PET_LINE`); B10 walks him back out to 4.6 m and returns `outAt` | (the game's `?sneak613=old`) | 46 PASS, 2 FAIL (27 min at load 8) | not run |

## In progress (stopped by the wrap-up order)

- **3 `hamalayi-life` roundM (Tenpa's round).** Baseline 17 PASS, 1 FAIL (roundM 0). Probe: after talk, tea, wheel and altar Tenpa is busy (`tinker`), `backTo` set, on his track at pc 1, op `goto` to (11303.6, -702.45), standing at (11303.46, -701.89), 0.58 m off (arrival needs 0.5), and never moves again. With Twinsen moved 40 m away for 3 s he still did not move (awayMoved 0), so the hero is not the blocker. Talked to without tea, wheel or altar he walks 10.2 m. Likely game: a round stop he cannot reach (a prop or wall at it, or the backTo/turn logic), and `hamlife.js` gotos have no `near`, so a blocked `goto` (TrackRunner, `scripts.js`) pushes forever. Next: find what holds him at that stop (collision query there); fix the stop or give the round's gotos a `near`, behind a `?…=old` switch.
- **5 `under-bar` Tolli line.** Baseline 14 PASS, 1 FAIL: Tolli walked 10.8 m, talked, no enemies, but no line matched `/note from his cell/`. Next: print the lines he gave (`l5`). Candidates: `deeplife.js` talkFirst `_dpN` parity (first talk is `dp_tolli_home_helped` with `c3_veskHelped`), `quietchannel.js` talkFirst taking `dp_tolli` when `dx_qc_open`, or the remark path.
- **9 `containers` counts.** Not run. Lead: PLACE-325 `goodsSpots` drops a giver that has no wall or group, so fewer containers than `DESERT_AT` (8). Next: list the missing ids, run with `QUERY=place325=old`, check `where.skipped`.

## Done by the coordinator after the worker stopped

| # | Suite, check | Cause | Fix | Switch | After |
|---|---|---|---|---|---|
| A4 | `campaign-thread` A4, the wrong (upper) cock | Test. Failing at v234 too. The test stopped 0.5 m short of the wheel, just before the alcove's line (`pumpline.js` update: `h.pos.x > U.alcoveX + 0.2`); the alcove's thought ("a valve on each old pipe") opened on the very frame of E and took the press, and a single 3.4 s step could not finish the walk. A player who presses at that exact frame sees the thought; the next E turns the wheel. | The test steps up to the wheel first (the thought is read), then presses, and steps the walk in 0.1 s steps | none (test) | A 13 PASS (2 resource 404s were voice packs swapped by a mid-run merge; every pack the manifest names exists) |
| 3 | `hamalayi-life` roundM (Tenpa) | Game. `hamlife.js` track(): a round's `goto` had no `near`, so a stop he could not reach (0.58 m off, a piece of the room) held the round for good. | ROUNDNEAR-613: `near: 0.5` on the round's gotos; a stop not reached after 1.2 s without progress is passed | `?roundnear613=old` | 20/20 PASS |
| 5 | `under-bar` Tolli's note | Test, twice. Since TESTER-FIXES (P116) his one line of three short sentences goes over his head (walkers.js Remarks), and the suite read only the box. Since U-5 The Quiet Channel (d12dd47c) his first home talk can be Matto's shift line. | The suite reads remark text as well as the box, and talks again after the Quiet Channel's line | none (test) | 17/17 PASS |
| 7 | `second-shift` J3/J4, Wenna in the chair (fixed by a worker on the coordinator's order) | Game. `story/balances.js` `seatOn` placed the sitter from the body's sit-pose "back" (a per-session cache). For the reed people (BLPEOPLE-121) the measure taken in the live scene gave a back 0.61 m behind her, so she sat on the cradle's edge 0.47 m in front of the chair; a load that places her already seated measured 0.15 m and passed (why the two differ: not found, OPEN) | REEDSEAT-613: the reed people sit by the knees, as the canal people do (Nan Odra's stool too) | `?reedseat613=old` | Before: J3, J4 FAIL (the coordinator's run). After: J 7/7 PASS; pictures `captures/reedseat613/` |

## Not started

6 title-music D, 8 cave-stair kerb, 10 zeelich-life Bzizz/CLUTTER-613, 11 Otringal wedge (only `otrplank613.js` read: the yard plank a=[1918.3, 1844.55]; the rail brick starts 0.3 m before the land falls away).

Registry row 290 not written yet; feedback-guard `CHAPTERS=1,8,10` not run.
