# SUITE-SWEEP-612: the test suite's health on v223

Head: `ccr-c1c2c4b9-dep6ed` at c86206ec (v223). Each suite run as `SERVE=1 timeout 900 node tests/<name>.mjs`, at most two
at a time, on 4 shared cores (another agent's browsers running too). Evidence: automated runtime only (SwiftShader).

Classes: STALE (the test expects behaviour that was changed on purpose and approved), FLAKY (passes on a re-run; rate
given), REAL (a defect a player could see), TIMEOUT (the 900 s cap, not judged). Skipped (covered elsewhere):
feedback-guard, solidnpc, townlife, signface512, pole512, bank-face, peoples512, jumpview, stuck-sweep (the coordinator, mid-sweep).

| test | verdict | class | evidence | fix |
|---|---|---|---|---|
| walkers | FAIL 35/38 (head x3) | REAL + REAL listed + FLAKY | (1) Marda inside a collider, 18 samples, every run: DENSE-512 stood the lane's HARBOUR board at (-53.0, 29.6) over her `marda_sign` stop (-52.6, 29.4) and removed the pictogram post she read; `QUERY=dense512=old` PASS 38/38. (2) "nobody pushes the hero": 0.1-0.4 m in 5 of 9 runs on head-like trees (3/3 head, 2/2 trees from before Ume and before DENSE-512; 0/2 head with a logging copy, 0/1 dense512=old), 0 of 3 runs with the fixes: intermittent, the pusher not caught (FLAKY, cause unknown). (3) Dot gives up her `dot_a` stop at t 290-310 s, stuck at (-44.0, 7.5) beside Twinsen standing at (-42, 8): 6 of 8 head runs and every fix run; with Twinsen at (-30, 20) she does not (probe) | (1) `?signread612=old` (walkrounds.js): she reads the board from 1 m behind it. Default: Marda 0 samples (x3); `signread612=old`: 18. With (1) and the Ume fix the suite FAILs on (3) alone (37/38, x2). (3) listed, not fixed |
| walk298 | FAIL 4/5 (head x2) | REAL | "town 150s": Zed (dwell) 0.47 m inside Granny Ume (sitout). Three rounds share the bench at (-43.3, 43.4) since Ume came back to Citadel (33d1de61, 5.12), and Pico walks past it; the tree from before Ume PASSes x2. A first fix (a sitter keeps its seat while someone stands on its slot) was dropped: the overlap moved to Pico walking past Ume sliding onto the seat (-0.42 m) | `?ume612=old` (walkrounds.js): Ume's round without that bench. Default PASS 5/5 x2; `ume612=old` FAIL (-0.47 m). Note: the case "real stops: Marda at the sign, Tobb to his breather" now has the two stops 2.4 m apart (was 1.6 m), by the Marda fix |
| overhead-remarks | FAIL 16/17 | REAL listed (minor) | A15: Pico's `rs_pico_home` ("Everybody's outside! Best day ever. Tag! You're it!") is four sentences, so by the remark rule (three at most, TESTER-FIXES 5) it opens the box instead of going over his head. Pico replaced Oda in the check at NPCS-179 (28.11); failing since. Not fixed: the line's real voice (assets/voice-el, P170) is found by its exact words (voice.js dubKey), so rewording it would silence his dubbed line; it needs a re-dub or the user's choice | none |
| purposes | FAIL 21/23 | STALE x2 | (1) S40: Leya answers over her head (P116), which bypasses the test's `game.say` hook. (2) t5, the stone house's door: CITADEL-72 (approved 29.11 as the default) opened it into Citadel's school, so Tibbo's note on a locked door is gone; and a new game's house keeps Twinsen in until he has the magic ball (prologue.js), so the walk stopped at his own door | (1) the test reads the remark's text (s2). (2) the ball given; with C72 the door must lead into `cschool`, with `QUERY=citadel72=old` the note as before. Default PASS 23/23; `citadel72=old` PASS 23/23 |
| island-doors | FAIL 91/92 | STALE | 73 rooms entered, the check wants 72: the Hacienda's café (DESERT-73, approved 29.11 as the default) is the 73rd; every room passes | count 73 (72 with `QUERY=desert73=old`) |
| interior-life | FAIL 123/144 (head x3; crashes under load, run alone) | STALE + REAL x2 + FLAKY | STALE: the street's count 49 → 52 (Oda and Marda back 29.11, Ume 5.12); Tosk on Citadel's apron and Ferdi, Vrell, Maun in Citadel's terminal (NPCS-179) missing from the expected lists; the school's room only with `QUERY=citadel72=new` (CITADEL-72 is the default since 29.11); Gilbert's office round set before the task, when P152 (27.11) has him on the quay. REAL (1): Vrell's `vrell_ask` stop on the counter's spot, all 7 terminal chapters. REAL (2): Oshra at Zeelich Spaceport with her body over the pad's edge, chapter 3 in 3/3 head runs (sampled walking, 5.75 m from the pad's middle; its edge 5.68): her way from the clouds to the bridge hugs the pad since PORT-312. FLAKY: the evacuation's queue in the terminal, "each answers a talk": one walking member gets no line from the E press (Ressa in 3 of 8 runs, Rollo in a probe with either Vrell setting); which one, and whether, follows the moment | test lists and counts updated (comments name NPCS-179, P152, CITADEL-72). (1) `?vrell612=old` (roomlife.js): she asks 2.5 m along the counter; `vrell612=old` FAIL 7 checks, default PASS. (2) `?padring612=old` (roomlife.js): the pad's 6 m ring kept out of the deck's planner (PORT-312 only); probe: closest 5.68 m old, 6.01 m default, her round unchanged (3 legs in 120 s); `padring612=old` FAIL (chapter 9), default PASS. With all fixes: 153/154, the FLAKY talk alone. FLAKY, the test's bot: a probe caught the press: Rollo, giving way in the queue, had walked out of reach, nothing was in reach and no prompt up when the bot pressed E after its 5 s wait (tests/lib/player.js P.talk); the press only closed the last person's remark. A player would press again on the prompt; not fixed (the shared bot) |
| residents | FAIL 182/184 (head x2, the same both times) | REAL + REAL listed | (1) chapter 7: Lhar's first child dwells 1.45 m from Colonel Kroptman's mark (rule 1.5 m): NPCS-179 (28.11) stood him at (47.8, -38.0) beside her `k1_c` stop. (2) chapter 9, the council's antechamber: the courier talked to while walking goes back to its round and then stands still behind Twinsen (1.0 m in its way to the counter) for the rest of the 15 s, `walk` with no progress; `QUERY=walk298=old` PASS (WALK-298, 2.12: its hard rule keeps it where nothing of its way is left); `QUERY=orbit=old` FAIL as well | (1) `?kidc612=old` (storylife.js): the stop half a metre further from him (2.1 m). Default 183/184 (the courier alone); `kidc612=old` FAIL on the child (x1, and both head runs). (2) listed, not fixed: the walk steering of WALK-298, a change for every resident |
| zeelich-life | head PASS 44/44 then FAIL 43/44; worktree FAIL 43/44 twice (once also 42/44: Yarra's talk "no-dialog:arrived"); worktree with all six SUITE-SWEEP-612 switches old PASS, with signread612/ume612 old PASS; before DENSE-512 FAIL 43/44 | FLAKY (4 of 7 runs, three trees) + listed | "never before a house door": Rezz in house 3's front strip for 6-8 samples of 600 (3-4 s), the same on the tree before DENSE-512 and on the frozen head without this sweep's fixes, so not caused by them; whether it shows depends on where his round stands in the 300 s window (a scratch probe from chapter 9 by flags saw none in 1,200 s). The stops are moved off the doors (story/zeelife.js clearOfDoors); his legs past house 3 are not traced | not fixed (cause not traced): listed. The worktree's PADRING612 (spaceport interior) and the rest leave the street untouched |
| second-shift | TIMEOUT x2 (head; run alone too: 16 checks passed, none failed, at 900 s) | TIMEOUT | killed at the cap | not judged |
| dub-170 | FAIL 23/24 (head) | REAL listed (minor) | case 0: the well's cheers (`rp_well_0..3`, townplay.js) have no file in voice "lily": Granny Ume, cast as lily (tools/voices/elevenlabs-cast.json), came back to Citadel 5.12 and joins the well's gathering, which says them in its members' own voices; the other 4662 lines pass. At runtime a line with no file falls back to Expressive (voice.js) | none: the four lines need rendering in her voice (the dub tool and its key) |
| wave4 | TIMEOUT (head; 36 checks passed, none failed, at 900 s) | TIMEOUT | killed at the cap | not judged |
| ctx-loss | PASS 7/7 (head) | | | |
| wall512-jump | PASS 7/7 (head) | | | |
| wall512-rim | PASS 6/6 (head) | | | |
| dense512 | PASS 9/9 (head) | | | |
| wall512-arrival | PASS 5/5 (head; a first run's page crashed under load) | | | |
| brix-meal | PASS 3/3 (head) | | | |
| face-attach | PASS 5/5 (head) | | | |
| talkray512 | PASS 3/3 (head) | | | |
| face-3 | PASS 6/6 (head) | | | |
| stray-figures | PASS (head) | | | |
| zeelich-doors | PASS 24/24 (head) | | | |
| hamalayi-life | PASS 18/18 (head); PASS 18/18 (worktree, with KIDC612) | | | |
| desert-life | PASS 30/30 (head) | | | |
| guard-charge | PASS 28/28 (head) | | | |
| isles-bar | PASS 13/13 (head) | | | |
| combat | PASS 84/84 (head) | | | |
| keys-clover | PASS 36/36 (head) | | | |
| solidenemy | PASS 143/143 (head) | | | |
| stability | PASS 16/16 (head) | | | |
| depth-wave3 | FAIL 45/46 (head x2; a first run's page crashed after it) | test route (STALE kind) | H-6's last step, the store's look: the bot's walk from Grumm's cap to the store crosses the doorway of Baldino's workshop and goes in (`go:transition`, the hero in `workshop`); the same on the tree before DENSE-512, the change that put the doorway on that way not pinned. A player crossing a doorway goes in too: no game defect | the test walks out and on, once, as a player would (comment in the test). Default PASS 46/46 |
| arm-clear | FAIL 0/1 (head; `girth512=old` and the tree before DENSE-512 the same) | REAL listed | hands or forearms more than 3 cm inside their own body in 14-18 look × pose pairs, most 3.1-4.3 cm (runs, farmers, Gilbert, Pippa; the set moves a little run to run, the pose sampled), and kneeling at work deep: the weaver's `kneelWork` 17.8-25.2 cm, Lhar's elder 7.6-9.4 cm. Not GIRTH512 (as bad with it off); the same on the tree before DENSE-512 | none: the rig's arm clearance (P111 GROBO-ARM), a change for every look |
| cast-rounds | FAIL 208/213, 209/213 (head x2); 207/213 before DENSE-512 | REAL listed + FLAKY | deterministic, the same on the tree before DENSE-512: three cast stops too near a prompt: Hesk's `runner` 2.19 m from the yacht's line stop (reach 2.2), Lhar 3's `trough` 0.76 m from the bucket to take and 0.86 m from the trough's look (wave 5's pieces), Lulu's `kneel` 1.61 m from the flag's look (castrounds.js); with each person held at each stop on chapter 8's quay, the bot cannot reach the isle ferry's prompt past Tim at his crate, Lulu kneeling or Xil at the sea (all 3 runs; one run also unreachable with nobody there). FLAKY: Tim's or Lulu's talk while walking (1 of 2 head runs, both on the older tree) | none in this sweep: each stop needs a new spot cleared against its chapter's prompts, doors and talk reaches, and one try is an 8-minute run; Lhar 3's stop is at the trough wave 5 made a puzzle piece (its own look prompt), so it needs another place or act, a design choice |
| techart-zeelich | FAIL (1 page error; head x2, and before DENSE-512) | under study | a page error in three.js, "Cannot read properties of undefined (reading 'isReady')", every run; its 4 checks pass | none |
| reach-approach | PASS 5/5 (head) | | | |
| reach274 | FAIL 3/4 (head; the worktree too, with `signread612=old` too) | test (dialogue left open) + under study | K, the valve at (-55.2, -36.6), "no approach with room": a probe logged each start: put down north of the valve the hero is moved about 1 m and a dialogue opens (state `dialog`, the hero in `talk`); the sweep never read it, so at every later start he stood still with Up held (d 3.00). With `dense512=old` the same dialogue came at another moment and the valve passed (the timing, not the board: nothing of DENSE-512 is near). With the test settling the dialogue the valve passes; then the sign's approach from the north offers the bug barrel's Search instead of the sign (d 2.72, 15° off), a pick REACH-274's own rule may allow; not judged | the test reads an open dialogue before each start (comment). The sign's pick left under study |
| depot | PASS 30/30 (head) | | | |
| voice-161 | PASS 15/15 (head) | | | |
| wave5 | PASS 45/45 (head) | | | |
| camsteady | TIMEOUT (head, 900 s) with 3 FAILs captured | TIMEOUT + known | the street and house-wall jitter counts (4 against 3), which the checklist notes vary run to run since ROOF512; one recording of 78 frames, 0 s (load) | not judged |
| eyes304 | FAIL 1/2 (head); PASS 2/2 before DENSE-512 | REAL | check 2 failed and check 1 passed without proof: pushing Twinsen's gaze fully up no longer moved his iris (dy 0; 0.0012, the lid limit, before). `acting=old` PASS, `grobo120=old` FAIL: FACE-ACT (5.12) culls faces more than 30 m from the camera, and the rooms' fixed camera stands 90 m off (75 m from Twinsen in his house, probe): no gaze and no mouth curve in any interior | `?faceview612=old` (main.js, rig.js): the distance weighed by the camera's lens. Default PASS 2/2; `faceview612=old` FAIL; faces 7/7 and face-2 9/9 PASS with it |
| camfollow | FAIL 25/29 (head; the same before DENSE-512 and before Ume's return); worktree with the test fixed: FAIL 28/31 (a run that read the file before the edit), then PASS 31/31 | STALE x2 fixed + FLAKY (wall, 4 of 5 runs) | (1) the Camera row now starts with Auto (MENU-296, approved), the test wanted exactly three choices; (2) "a mite to lock on to": none since WELL-71 (#71) took the well's standing mites away (its mites now come out of the Tick's crack); (3) the two wall checks, Twinsen "unseen" 17 and 190 frames by the house wall at (-64.25, 11) on 4 runs of 5 across three trees, seen in every frame on the fifth run at the same spot | test: the row read up to its first repeat, Auto expected first (MENU-296 comment); the game's own Mite made with createEnemy when none stands (WELL-71 comment). The wall flake is not fixed (cause not obvious) |
| camclear | FAIL 14/15 (head; the same before DENSE-512) → PASS 15/15 (worktree) | STALE fixed | "ch1 the well: a crystal node" threw TypeError reading 'lit': WELL-71 added the bucket, the clasp and the Tick's body to the well's ball targets, none with a crystal node | test: only targets with a node are read (WELL-71 comment) |
| fight58 | rc 0, no verdict (head) | PASS (a measuring run) | the file says it is a measuring run, not a pass/fail suite; every ch2 fight ended "valve open", none dead | |
| campaign-hands | TIMEOUT (head, 900 s) | TIMEOUT | no FAIL line before the cap | |
| lba1rooms | not run (head, 1 s): the page at localhost:8123 refused the connection | harness | the suite boots its own browser and opens GAME_URL or localhost:8123; it does not go through tests/lib/boot.mjs's launch, so SERVE=1 serves it nothing | none: it needs a server on 8123 (or GAME_URL) to run |
| flask313 | PASS 7/7 (head) | | | |
| liftcam244 | PASS 28/28 (head) | | | |
| faces | PASS 7/7 (worktree, with FACEVIEW612) | | | |
| face-2 | PASS 9/9 (worktree, with FACEVIEW612) | | | |
| module-parse | PASS (worktree) | | | |
| dialogue-check | PASS (worktree) | | | |
| menus | FAIL (head): the page crashed after 3 passes, with another agent's browsers running; the re-run was cut by the container restart | not judged (page crash) | | |

## After the rebase onto v224 (origin at bf7d04ff8)

The container restarted mid-sweep; the worktree was rebased onto `origin/ccr-c1c2c4b9-dep6ed` (v224: BANKFIT-612, WEDGE-612
(3)/(4), SITFIT/SHAREBENCH/GAVE-512, the local agent's ORDER-118/119/121, FACE-ACT-2, FACE-CAST, TRAILER-1, R1.13) with no
conflict, and the suites this sweep touched were run again on it, at most two at a time. Two other agents' feedback-guard
runs shared the machine (load 16-18 on 4 cores, memory near its limit): the kernel killed processes, so crashes and
timeouts below are not judged. The sweep's registry rows were renumbered 137-142 (the branch's own 131-135 came first).

| test | v224 + this sweep | reading |
|---|---|---|
| walkers | FAIL 36/38 | as on v223 with the fixes: Dot's stop given up beside Twinsen (listed) and the hero nudged 0.13 m (FLAKY); Marda's collider check passes (SIGNREAD612 holds) |
| walk298 | PASS 5/5 | UME612 holds |
| eyes304 | PASS 2/2 | FACEVIEW612 holds with FACE-ACT-2 |
| faces | PASS 7/7 | |
| residents | FAIL 183/184 | the WALK-298 courier only (listed); the child at the monastery camp passes (KIDC612 holds with SITFIT/SHAREBENCH/GAVE-512) |
| reach274 | FAIL 3/4 | as on v223 (under study) |
| camfollow | PASS 31/31 | the two STALE fixes hold; the wall flake did not show |
| purposes | page crash, then PASS 23/23 | |
| island-doors | PASS 92/92 | |
| interior-life | FAIL 153/154 (and a first run cut by a page crash) | NEW on v224: `pell_q@board`: Pell, in the evacuation's queue, stands still on the spot Twinsen reads the terminal's board from. 3 of 3 runs on v224 (one on a clean v224 tree without this sweep, 21 FAILs there, the rest the STALE checks this sweep updated); 0 of 11 runs on v223. `gave512=old` still FAILs (not GAVE-512). With `sharebench=old` the board check passes (1 run; that run failed only the known evacuation-talk flake): SHAREBENCH-512 (walkers.js, v224) most likely makes her get up from her shared terminal seat to a spot beside it that is the board's spot. REAL, from v224, listed, not fixed here: the change is another agent's and a day old; its switch `?sharebench=old` brings back v223 |
| camclear | TIMEOUT 900 s (passed in 593 s on v223 with the fix) | load, not judged |
| depth-wave3 | TIMEOUT, then page crash | load, not judged |
| module-parse, dialogue-check | PASS | |

## SUITE-SWEEP-612b: the listed defects fixed (6.12)

The defects this sweep listed as not fixed, fixed on the v224 tree (base 9600a2fd0), each on by default behind its own
switch in `src/game/sweep612.js`; registry rows 143-149. Evidence: automated runtime only (SwiftShader), with other
agents' runs on the same 4-core machine (load 8-20), so the suites ran one at a time.

| defect | cause | fix (switch) | before → after |
|---|---|---|---|
| walkers: Dot gives her stop up beside Twinsen | WALK-298 held her behind him without counting her stuck; each replan sent her the same way into him; the seventh gave the stop up | `?roundhero612b=old`: held up over 3 s and not moving counts as stuck; the replans go round whoever holds it (`walknav.js` `avoid`) | FAIL "no resident gave a stop up ... [0,0,0,0,0,0,0,0,1,0,0,0,0,0]" → PASS 38/38 (on the final tree, and twice before the door cost) |
| residents: the courier stands behind Twinsen | round him with equal room it took the right-hand side, his side | `?passside612b=old`: Twinsen half a metre or more right of its line, it steps left | FAIL `walkedOn 0.28` (switch old) → PASS 184/184 |
| zeelich-life: Rezz before house 3's door | the walk planner kept routes off Citadel's doors only; his way from beside the gate to the ship crossed house 3's front | `?zdoors612b=old`: Zeelich's door fronts cost a route a long way round; still walkable | FAIL `zr_rezz@house3: 6` → PASS 44/44 (and 43/43 in a run cut by the 1500 s timeout at its last stage); legs from points round each stop over a door front: 25/487 → 2/487 (both starting beside house 1's door), the same without SOFTCAST612B |
| (found tracing Rezz) | the story's people kept 2 m from residents' routes on Citadel only | `?softcast612b=old`: the island the hero is on; off Citadel the smoothed legs too | Rezz's leg 0.1 m from a Mosquibee → about 2 m |
| techart-zeelich: page error 'isReady' | three's compileAsync threw on a material disposed while it waited and never settled: the settings hold never ended | `?safecompile612b=old`: the renderer's `whenReady` wait | VERDICT FAIL (1 error) → PASS, errors: none |
| cast-rounds: stops near prompts | Hesk's runner, Lhar 3's trough, Yorna's bench (new: the brazier's look), Lulu's kneel | `?caststops612b=old`: each stop moved clear | FAIL 54/58 (switch old, the four stops) → PASS 58/58 twice (chapters 5 Kesh, 7 yard, 8 quay) |
| cast-rounds: the quay's ferry way | a test fault: the hero started in the alley behind the harbour sheds, with no way out north even with the quay empty; the check failed or passed by luck | `tests/cast-rounds.mjs` goTo: a start he can walk to the first person from | with the start fix the ferry is reached with each stop held, switch old or not |

| feedback-guard TALKVIEW: a face out of the frame (Kira ch3, Safi ch4, Tuppa ch9 in one run) | a test fault: the staged talk set the dialog state but did not engage the resident, as the game's talk does (`story/citizens.js`), so its round went on through the 1.5 s shot. Seen only in default runs (3 of 8 chapter 3/4 judgements, 0 of 7 with the switches old): most likely the new side step round Twinsen (PASSSIDE612B) walked the talker on past him, not traced | `tests/feedback-guard.mjs`: the talker engaged for the shot, released after | with the fix chapters 2-4 PASS twice, 9-10 PASS (default and switches old); Kira, Safi and Tuppa pinned where they failed PASS with the switches old and by default; the game's own talk (story.talk) engages all three, and they stay put through 1.5 s of it (0 m) |

Other suites on the final tree: walk298 5/5, residents 184/184, solidnpc 55/55, interior-life 154/154, warm309 27/27,
module-parse and dialogue-check PASS; cast-rounds every case through chapter 10 PASS (two runs, each cut by a page crash
from memory, the second at the epilogue's case); feedback-guard chapters 1-16 with no FAIL but the TALKVIEW above
(before its fix), once Brix's face behind the town's merged batch in chapter 10 (a different cause: hidden, not out of the frame; not seen again), one STUCK wedge on Citadel in chapter 10 at (-37.6, -8.4), not in the known list, seen once in four runs (three
reruns PASS), and SCENE page crashes in chapters 10, 11 and 13 under load (each again alone: PASS). townlife FAIL 63/64,
"walked into, a resident steps aside and says a short line" (Tibbo, no bubble), the same with every 612b switch old:
not caused here, listed (two earlier runs crashed from memory).

Not fixed: chapter 8's "a talk stops them" for Tim (and once Lulu and Xil), FLAKY as listed above: E sometimes went to
the shed's door beside them. A resident with no way round Twinsen at all now waits about 4 s, replans round him, and in
the end gives the stop up in view or is moved on unseen, as before.
