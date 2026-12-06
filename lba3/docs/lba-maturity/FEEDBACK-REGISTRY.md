# FEEDBACK-REGISTRY (GUARD-319): every note received, its fix, its reach and its guard

Asked by the user, 3.12: "make sure every note we received was fixed, that the fixes apply in all 16 chapters, and that
they keep applying". Built on `ccr-c1c2c4b9-dep6ed` at a651d0bd (v217), branch `worktree-agent-aa49caaf9be3d9d0e`.
The guard suite is `tests/feedback-guard.mjs`; its per-chapter verdicts are at the end of this file.
Evidence: automated runtime only (SwiftShader). Nobody played these checks; no real GPU; nothing was listened to.

## What is in here, and what is not

- **Cut-off: 23.11 onward.** That is the private tester's round (`TESTER-FIXES.md`, 24.11, and its P115 the day
  before), every report in the playtest inbox from P115 to P264 (`status.md`), and the notes after P264, which exist
  only in `CHECKLIST.he.md`, `NEXT-SESSION.md`, the per-task docs and the commit log (1.12-3.12).
- **Not read for this registry:** P1-P114 (before the cut-off), `docs/lba3-production/BACKLOG.md` and `QA.md`
  (their items predate the cut-off, except QA's STRIPES-314 entry, which is row 86 here).
- **Kept out:** inbox rows that are decisions, approvals, questions, releases or orders rather than notes about the
  game (for example P118, P124, P129, P206, P219-P221, P262, P263).
- **Names**, as the sources give them. "The tester" or "the pilot tester" is Gleb, the main tester (P193 names him).
  Peto is the new player of 30.11. Marek and Melanie are the itch beta players of 2.12; their names are only in
  `CHECKLIST.he.md`, the commits say "a tester". **David:** no note under that name exists anywhere in the repository
  or the commit log of any branch. If David's notes reached the user directly, they are not recorded and are not here.
- **file:line** is from today's source (grep of a651d0bd), not from the reports.
- **Flicker and overlap** notes (z-fighting, surfaces in one plane, a cloth into a barrel) are listed as "in SWEEP-318".
  Another agent is sweeping that area, and nothing in it was touched here.

## Statuses and scope

- **Scope.** GAME-WIDE means the fix sits in a system every chapter goes through: the picker, physics, the menus, the
  lamp rule, the voice. SPOT means one place.
- **FIXED+GUARDED:** fixed, and an automated check fails if it comes back. "Proof" says how we know the check catches it:
  - *re-proved*: re-run here under the fix's own `=old` switch, and it failed;
  - *by its suite*: the suite's own report shows it failing without the fix, not re-run here.
- **FIXED-NOT-GUARDED:** fixed, but no automated check would catch a return. Probe tools under `tools/` are not guards.
  Many of these are looks: they need eyes or ears, not a script.
- **SPOT-NEEDS-GENERALISING:** fixed at one place, while the same pattern can recur elsewhere. A plan is given.
- **OPEN:** not fixed, or no fix found.
- **USER-DECIDED-KEEP:** the user chose to keep it as it is.
- **in SWEEP-318:** the flicker and overlap area, handled by SWEEP-318.

## Counts (3.12, after GUARD-319)

**The players' and the user's notes (rows 1-109):**

| Status | Rows |
|---|---|
| FIXED+GUARDED | 79 (row 100 by BANK-512, row 101 by SIGNFACE-512, row 103 by POLE-512) |
| FIXED-NOT-GUARDED | 16 |
| USER-DECIDED-KEEP | 8 |
| in SWEEP-318 | 5 |
| SPOT-NEEDS-GENERALISING | 0: all of GEN-323's plans are done (rows 46, 56 and 84 by P-A, 64 by P-B, 77 by P-C, 100 by BANK-512 (P-D), 101 by SIGNFACE-512 (P-E), 103 by POLE-512 (P-F)) |
| OPEN | 1 (row 75, the robe's blue glow) |

Many of the FIXED-NOT-GUARDED rows are looks or sounds, which need eyes or ears rather than a script.

**Found by the guard (rows 110-113):**
- 4 FIXED+GUARDED: the winch lamps lit at noon (game-wide); the wedges in chapter 1's well, chapter 2's (and 10's)
  Citadel and chapter 7's observatory (STUCK-320, `docs/lba-maturity/STUCK-320.md`).

## The private tester's round (TESTER-FIXES.md, 24.11; the 0.50.0 build)

| # | When · who | What they saw | Fix (file:line · switch) | Scope | Guard | Status |
|---|---|---|---|---|---|---|
| 1 | 23-24.11 · the tester (with P115) | E took the person beside a thing (Zoé before the tap, Mira or Gilbert at the well); a tapped key dropped the walk to a use | FACE-PICK `src/main.js:3128` (`facingPick`, from `findInteractable` :3116); STEER-HOLD `src/game/actors.js:149` · no switch | GAME-WIDE | `interact-pick.mjs` A-F and its sweep E1 (every fixture's stars). Proof by its suite: the sweep counts what the ranking alone gave ("before"). **feedback-guard EPICK** reaches a star's thing in chapters 2, 4, 5 and 11 only; in the other chapters it is N/A (no star's thing in reach from the rings) | FIXED+GUARDED |
| 2 | 24.11 · the tester | Three Benchmark buttons in the pause menu | `index.html:127` (`dev-only`), `css/style.css:621`, `src/main.js:1998` (`?bench` / `?dev`) | GAME-WIDE | `tester-fixes.mjs` A1-A2; **feedback-guard MENU** (no Benchmark row, every chapter) | FIXED+GUARDED |
| 3 | 24.11 · the tester | Quit Game ignored a click the moment the title appeared | `index.html` (title hidden until ready; `desktop` class set before first paint) | GAME-WIDE (title) | `tester-fixes.mjs` B1-B2 (a stand-in for Electron) | FIXED+GUARDED |
| 4 | 24.11 · the tester | Modern controls: a throw from a plate never banked | `src/game/combat.js` `aimDir`, `src/main.js:3606` `aimPlate()` | GAME-WIDE (all 5 plates: ch. 15-16) | `tester-fixes.mjs` C1-C4. Proof by its suite: before 0.91 rad off the line, after 0.00 | FIXED+GUARDED |
| 5 | 24.11 · the tester | Brix, Garrick and Dot opened the talk box for one-liners | `src/game/walkers.js` remark rule (3 sentences, about 90 characters) | GAME-WIDE (every minor resident) | `overhead-remarks.mjs` A13, A15 | FIXED+GUARDED (their longer story-state lines still open the box, by the rule) |
| 6 | 24.11 · the tester | In the talk with Zoé his arm drew see-through over the fence | `src/main.js:141` `SIL_OFF`, `:1941` (`setState`) | GAME-WIDE | `tester-fixes.mjs` D1; **feedback-guard TALKSIL** on each chapter's body | FIXED+GUARDED |
| 7 | 24.11 · the tester | The shop's door sill under the ground | P113 `town.js` `doorLift` / `terraceOf` | SPOT; worldfit checks every Citadel door | `worldfit.mjs` | FIXED+GUARDED (worldfit lists, does not judge, the desert School's mask door 0.25 m under the sand) |
| 8 | 24.11 · the tester | The merged wall relief: overlaps | overlap-sweep, citadel-structures, worldfit | — | — | in SWEEP-318 |
| 9 | 24.11 · the user's pick | The Zeelich depot's Grobo guard too hard | `src/game/guards.js:41` `GUARD_TUNE`, `src/game/story/chapter2.js:60` `ZGUARD_TUNE` (only `zguard1`) | SPOT (one guard, by design) | `depot.mjs` setup check pins `zguard1`'s tune to `ZGUARD_TUNE` (4.12) | FIXED+GUARDED |

## The playtest inbox (P115-P264, 23.11-1.12): the user's reports, the pilot tester (Gleb), the new player (Peto)

| # | When · who | What they saw | Fix (file:line · switch) | Scope | Guard | Status |
|---|---|---|---|---|---|---|
| 10 | P119 24.11 · user | The opening film: the hands and Arthur's rocking | OPEN-HANDS (a still `lean` pose), P122 notebook without hands | SPOT (film) | `lean-still.mjs` (the lean pose: arms held, a breath only; the notebook scene on it) | FIXED+GUARDED (the rocking; the hands' look by eye) |
| 11 | P120/126/131/134 24-25.11 · user | Zoé's hair and head shape | ZOE-HAIR, ZOE-HEAD-2..4 (`characters.js` `zoehead`) | SPOT (one model) | `zoe-hair-look.mjs`, `twinsen-zoe-look.mjs` (pictures) | FIXED-NOT-GUARDED (a look; the user's picks) |
| 12 | P121 24.11 · user | Rock outcrops pushed into each other and into the wall | ROCKS (`rocks.mjs` rules), overlap sweep rock-vs-masonry | GAME-WIDE | `rocks.mjs`, `overlap-sweep.mjs` | in SWEEP-318 (overlap) |
| 13 | P122/P123 24.11 · user | Twinsen's hand too small; a sleeve inside the tunic | hands back to v154; one sleeve (`?sleeve=old`) | SPOT (his model; hair untouched) | `char-form.mjs` (pictures) | USER-DECIDED-KEEP (v154 hands, sleeve A) |
| 14 | P130 25.11 · user | Twinsen on the pier in the opening film | `story/opening.js` `twSpot` at that cut | SPOT | `opening.mjs`; `opening-pier.mjs` (the whole film, every outdoor shot: Twinsen hidden or over 150 m from the camera, 4.12: 82 shots, none) | FIXED+GUARDED |
| 15 | P132 25.11 · user | Walls look flat | DEPTH-LOOK painted relief, on by default | GAME-WIDE | `depth-1.mjs` (pictures) | FIXED-NOT-GUARDED (a look) |
| 16 | P135/136/140/149 26-27.11 · user | Paths cut off mid-way, a kerb stops by a lamp | PATHS-135/136/140/140B and the lamp corner (FIXES-28-11) | GAME-WIDE (every outdoor area) | `path-ends.mjs` (fails on any END/GAP outside its known list) | FIXED+GUARDED (by its suite; the world is the same in every chapter) |
| 17 | P137 26.11 · user | 30 fps looks bad | FPS60-AUTO; then AUTO-316 (`src/main.js:32` `?auto316=old`: Balanced default, no Auto) | GAME-WIDE | `fps60-auto.mjs`, `auto316.mjs` | FIXED+GUARDED |
| 18 | P142 26.11 · user | Flicker on the kitchen wall behind Zoé; "in the whole game" | FLICKER-142 | GAME-WIDE | `interior-flicker.mjs` | in SWEEP-318 |
| 19 | P150 27.11 · user | The square's statue: an obscene shape from the square | the arm at his side (`statue.js`) | SPOT | `statue-150.mjs` | FIXED+GUARDED |
| 20 | P151 27.11 · user | A face sank into the head for a moment | CHARS-175's face pass ("the faces do not sink: 0%") | GAME-WIDE (every look) | `face-attach.mjs` | FIXED+GUARDED (5.12: GIRTH512, the Rabbibunnies wider below the neck only, `face-attach.mjs` PASS; 4.12: the suite does pose every expression and the talking mouths (F1). It FAILS today for the Rabbibunnies (Mira, Pippa, Ilka, Hesk): 31 % of the mouth in the skin at an open mouth under a frown or a smile, against ≤ 25 %. Bisected to ORDER-103 (ac0b76e4, the species' girth; `?species103=old` passes, every rabbit exactly at 25 %). The reading is quantized (25 / 31 %: one vertex in 16) and changed from run to run: the test now seeds Math.random in the page, and it fails the same way every run, all four at 31 %. Undoing the girth on the head bone brought Mira and Hesk to 25 % but not Pippa and Ilka (the neck turns between, so the shear is not undone): not kept. A real fix widens the body below the neck only, which changes the heads' look: for the user's eye) |
| 21 | P152 27.11 · user | Chapter 2: talking with Gilbert, who is not there | P152: Gilbert and Mira stay for the lines; an absent speaker plays off-screen and logs `[talk]` (`story/base.js:69`) | GAME-WIDE (every `say`) | `chapter2.mjs`; **feedback-guard TALKS** (no `[talk]` line in any chapter) | FIXED+GUARDED |
| 22 | P153/P161/P163 27-28.11 · user | Robotic voices; the same line sounding different | VOICES-161, then real dubbing (DUB-ALL) | GAME-WIDE | `voice-161.mjs`, `dub-all.mjs` | FIXED+GUARDED |
| 23 | P154/P164 28.11 · user | Arthur both in the house and by the pond; his radio call never came | `src/game/story/wave4.js:87` `boatOpen` waits for the call | SPOT | `chapter1.mjs` 33/33 | FIXED+GUARDED (by its suite). Generalising plan: the unmerged game-wide one-place guard (branch `worktree-agent-a807fdb648c0770b7`) |
| 24 | P155 28.11 · user | A black square flickering on the left | `src/engine/renderer.js:446` (the bloom's input made finite) | GAME-WIDE | none here (real GPU only; the local agent's 120 s scan) | FIXED-NOT-GUARDED (hardware) |
| 25 | P156 28.11 · user | Title music late on itch | `src/engine/music.js:83` `prefetchTitleMusic` | GAME-WIDE (title) | `title-music.mjs` | FIXED+GUARDED |
| 26 | P162 28.11 · user | Crates and doors need an exact stance | REACH-274 (`src/main.js:134`), P190's along-the-object reach | GAME-WIDE | `reach-approach.mjs`, `reach274.mjs`; **feedback-guard EPICK** rings 1.0-2.2 m round every star | FIXED+GUARDED |
| 27 | P165 28.11 · user | FPS drops on the gaming PC | PERF-200, CPU-RELIEF, ZEE-300; ORDER-114: 60 fps on the GTX 1050 | GAME-WIDE | real GPU only (the local agent) | FIXED-NOT-GUARDED (hardware) |
| 28 | P166 28.11 · user | Zoé's room too bright | the pump room darker (`src/game/pumproom.js:31` `?pump277=old`) | SPOT | none (4.12: a brightness guard tried and dropped: the pump room's mean 0.047 now vs 0.055 with `?pump277=old`, too close to judge) | FIXED-NOT-GUARDED (a look) |
| 29 | P168/P169 28.11 · Peto | Characters look plastic; low-poly in close shots | CHARS-168, CHARS-SOFT (gentle) | GAME-WIDE | pictures | USER-DECIDED-KEEP (the gentle form, approved 29.11) |
| 30 | P172 28.11 · the pilot tester | The pause menu soft-locked in the cellar | `src/main.js:128`, `:1924` (a state change waits for Resume), `css/style.css:11` | GAME-WIDE | `pause-anywhere.mjs`; **feedback-guard MENU** (Esc, Settings, back, Resume in each chapter) | FIXED+GUARDED |
| 31 | P175/176/177/183 28.11 · the pilot tester | Quetch, Rabbibunny, Grobo, Wannie proportions; Arthur's design | CHARS-175 (all rows approved), ORDER-96 clothes | GAME-WIDE (the cast) | pictures | FIXED-NOT-GUARDED (a look, approved) |
| 32 | P178 28.11 · the pilot tester | Too many NPCs | the middle way: a quarter fewer generic walkers | GAME-WIDE | `world-consistency.mjs` guards a minimum, not this cut; the cut itself was undone by the user's approvals of 29.11 (0bb2441e: Oda, Marda and Granny Ume back on Citadel's streets; seen in a new game 4.12: Oda and Marda walk there) | USER-DECIDED-KEEP (the walkers back) |
| 33 | P179/P180 28.11 · the pilot tester | More of LBA2's named NPCs and interiors | NPCS-179 (12 + Old Tim, Gleb), #72 shops and homes | content | `wave4.mjs` and others | FIXED-NOT-GUARDED (content added; nothing to regress) |
| 34 | P181/P185 28.11 · the pilot tester | Script: introduce the Project; "twelve years" in the LBA1 cell | DIALOGUE-181; `src/game/text/common.js:17` "All these years" | GAME-WIDE (text) | `dialogue-check.mjs` (keys, Hebrew); `tests/cell-years.mjs` (the LBA1 cell's lines count no years, 4.12); `tests/project-intro.mjs` (the four chapter-1 lines that introduce the Project: their words, Hebrew, still used, 4.12) | FIXED+GUARDED |
| 35 | P182/P189/P190 28.11 · the pilot tester | Four puzzles he could not solve; Brosk's jar filled from one spot only | PUZZLES-182 hints; `src/game/story/steam.js:114` `c5fill` along the rim; STUCK-190: 8 actions along their object, second and third hints | GAME-WIDE (the pattern) | `puzzles-182.mjs` 20/20, `chapter5.mjs`, `reach-approach.mjs` | FIXED+GUARDED |
| 36 | P186/P212 28-29.11 · tester, then user | Make the run like LBA's; then "too bouncy, back to the old one" | the previous run is the default (`?run186=new`) | GAME-WIDE | — | USER-DECIDED-KEEP |
| 37 | P188 28.11 · the pilot tester | The first cutscene should be special | the cold open, the notebook frame | SPOT (film) | `opening.mjs` | FIXED-NOT-GUARDED (a look) |
| 38 | P191 28.11 · the pilot tester | Let Twinsen run faster | vehicles instead (the user) | — | `vehicles2-191.mjs`, `cart-191.mjs` | USER-DECIDED-KEEP (no faster run) |
| 39 | P192/P196/P207 28-29.11 · the pilot tester | The hangar's hatch unclear; the glider's cover from one tiny spot; Hesk "meet me in the hangar" | `steam.js:213` objective; `desertlife.js:20` `alongPoint` (reach along wing and fuselage); P207 Hesk's step-in-hand lines | GAME-WIDE (edge reach) / SPOT (lines) | `chapter5.mjs`; `hesk-hangar.mjs` (asked again after the promise: the hatch, then boarding; "Meet me in the hangar" only before; the words, English and Hebrew) | FIXED+GUARDED |
| 40 | P195 29.11 · the pilot tester | Stuck over an hour in the Water Gardens | FIX-195 (teach, readable board, glints, three hints) | SPOT + patterns G-I | `exp-ballastra.mjs`, `gardens-flow.mjs` | FIXED+GUARDED |
| 41 | P197/P238 29-30.11 · the pilot tester | The Hamalayi winch showed no prompt until a reload; the lift up from the bottom | `actors.js` walkTo/act cancel; `hamlift.js:1` HAMALAYI-238 | GAME-WIDE (26 places, the cancel) | `guard-lint.mjs` (source check of every story `busy` + `handTo`), `hamalayi-238.mjs` | FIXED+GUARDED |
| 42 | P198 29.11 · the pilot tester | The snow jumps with Twinsen | `src/engine/environment.js:463` (world-anchored flakes, rain, dust) | GAME-WIDE | `tests/snow-anchored.mjs` (a 1.5 m jump: the motes' median rise 1 cm; the rain keeps falling, not up with the camera; no `=old` switch to show a failure), 4.12 | FIXED+GUARDED |
| 43 | P204 29.11 · user | Crystals in near-black surroundings | the brighter night and cave pass (sheet-4) | GAME-WIDE | pictures | FIXED-NOT-GUARDED (a look) |
| 44 | P211 29.11 · the pilot tester | Tralu's cave feels empty | TRALU-211 side quest | SPOT | `tralu-211.mjs` | FIXED+GUARDED |
| 45 | P213 29.11 · user | No Load Game in the pause menu | Load Game with a confirm | GAME-WIDE | `saveslots.mjs`; **feedback-guard MENU** (the button in every chapter) | FIXED+GUARDED |
| 46 | P218 30.11 · the tester | Chapter 14: Baldino's plan never replayed after a cut-short load; the mill door from the stair-stones | `src/game/story/network.js:206`, `keysclover.js:237` | SPOT; **GAME-WIDE since GEN-323** (`src/game/scene323.js`, `?gen323=old`: a save during a scene holds the game as the scene began; a chapter's opening is marked and starts again after a load) | `stuck218.mjs` 7/7 after a real page reload (the opening replays by itself); **feedback-guard SCENE** in every chapter. Re-proved: chapters 2 and 14 FAIL with `QUERY=gen323=old` | FIXED+GUARDED (P-A done, GEN-323) |
| 47 | P223/P256 30.11 · user, Peto | Twinsunian at the start and in Baldino's house; "the WHOLE game dubbed" | DUB-ALL (every line in `src/` scanned); the last 404 lines dubbed 3.12 | GAME-WIDE | `dub-all.mjs`, `duball-271.mjs` | FIXED+GUARDED |
| 48 | P224 30.11 · user | "Still can't climb the step" under the tavern | `src/game/sewers.js:232` STUCK-230 (treads overlap their neighbour); WORLD-SENSE swept every step meeting edge to edge | GAME-WIDE | `sewer-steps.mjs`, `world-sense.mjs` | FIXED+GUARDED |
| 49 | P228 30.11 · user | Under the Project's pipe only his outline shows | `src/engine/camera.js:238` (`?pipecam=0`) | GAME-WIDE (every marked pipe) | `pipecam.mjs` | FIXED+GUARDED |
| 50 | P229 30.11 · user | Signs he walks through | `signcol` (`citydress.js:23`, `hamalayi.js:47`, `island.js:27`) | GAME-WIDE (every sign census) | `world-sense.mjs` (signs) 15/15 | FIXED+GUARDED |
| 51 | P232 30.11-1.12 · user | The well lid: two halves, then folding to the far side | `src/game/story/prologue.js:42` (LID-HALVES) | SPOT | `well-71.mjs`, `puzzles206.mjs` | FIXED+GUARDED |
| 52 | P233 30.11 · user | Things standing on each other; the jukebox | WORLD-SENSE; the jukebox (`story/jukebox.js`) | GAME-WIDE | `world-sense.mjs`; `place-scan.mjs` fails on 4 Esmer base findings, the same under `=old` | FIXED+GUARDED (world-sense) · the 4 place-scan findings: in SWEEP-318 (overlap) |
| 53 | P234(1) 30.11 · Peto | Stuck by the Dino-Fly, the camera spinning | `src/game/dinofly.js:241` (DINOFLY-STUCK); NOTCHES-275 chamfers game-wide | GAME-WIDE (wedges) | `dinofly-stuck.mjs` (BEFORE=1 the A/B), `stuck-sweep.mjs`; **feedback-guard STUCK** | FIXED+GUARDED |
| 54 | P234(2)/P235 30.11 · Peto, user | No way to the menu: Esc only leaves fullscreen | `src/main.js:2194` (leaving fullscreen opens the menu), the ≡ button (MENU-BTN) | GAME-WIDE | `menus.mjs`; **feedback-guard MENU** | FIXED+GUARDED |
| 55 | P234(3) 30.11 · Peto | A black square once a minute | ORDER-97: the sun's glow at the horizon (`sky261.js`) | GAME-WIDE (sky) | real GPU only | FIXED-NOT-GUARDED (hardware) |
| 56 | P237 30.11 · the tester | Chapter 14: no Mira, no way to the valves | `src/game/story/network.js:181`, `netline.js:99` | SPOT; the save part GAME-WIDE since GEN-323 (`scene323.js`: a save over her talk holds the office before it) | `stuck237.mjs` 3/3 (not re-run in GEN-323); **feedback-guard SCENE** (a) in every chapter | FIXED+GUARDED (P-A done, GEN-323) |
| 57 | P239 30.11 · Peto | The asylum's wall walk: "I cannot jump back" | `src/game/lba1places.js:29` (a way back) | SPOT; the pattern (a drop with no way back) is in the stuck sweep's reach | `asylum-239.mjs`, `stuck-sweep.mjs` | FIXED+GUARDED |
| 58 | P240 30.11 · the tester | People pop in close by | `src/game/popin240.js:29` (`?popin240=old`) | GAME-WIDE | `popin240.mjs` | FIXED+GUARDED |
| 59 | P241/P242 30.11 · Peto, user | Stuck in a crystal room; "nobody gets stuck anywhere in the whole game" | STUCK-SWEEP; NOTCHES-275 and STUCK-282/285/287/288/111/301 (`src/engine/physics.js:8-28`, each with its `=old`); the I'm-stuck button removed (the user) | GAME-WIDE | `stuck-sweep.mjs` (every area, known list); **feedback-guard STUCK** (patches round him and the stars, every chapter) | FIXED+GUARDED (the known list's open wedges stay listed in `STUCK-SWEEP.md`). The guard found 3 more that the new-game sweep never sampled: rows 110-112, fixed by STUCK-320 |
| 60 | P243 30.11 · Peto | Too few hearts, nearly dying on Gentle | `src/game/hearts243.js:4` (`?hearts243=old`) | GAME-WIDE | `hearts243.mjs` A/B | FIXED+GUARDED |
| 61 | P244 30.11 · user | The screen jumps at the lift's end | `src/engine/camera.js:68` (`?liftcam244=old`), every lift | GAME-WIDE | `liftcam244.mjs` | FIXED+GUARDED |
| 62 | P245/P261 30.11-1.12 · user | Richer skies | SKY-261/279 | GAME-WIDE | `sky261.mjs` | USER-DECIDED-KEEP (2.12: "the sky stays as it is") |
| 63 | P246/P247 30.11 · user | A Franco's head looks detached; Twinsen's mouth from the side | ORDER-112, ORDER-113 (the local agent, approved) | GAME-WIDE (every Franco) / SPOT | pictures | FIXED-NOT-GUARDED (a look) |
| 64 | P250/P251/P254 30.11 · the tester | Crystal galleries: stones too small, the 3rd covered by a pillar | `src/game/underground.js:1352` (stones 0.65 → 0.85 m, filler stones, the pillar turns to glass) | SPOT | `chapter3.mjs` (the galleries), `jumpview.mjs` | FIXED+GUARDED · GAME-WIDE (P-B, GEN-323 5.12): `jumpview.mjs` judges every stepping-stone run (cliffs, mill, galleries, goats' ledges) from the play camera, 13 points per top; `PROOF=1` pillar makes it FAIL; KNOWN: goats' first ledge behind the icefall spur (seeThrough by design) |
| 65 | P252 30.11 · user | Lamp light like a painted disc | LAMP-252 real lamp light | GAME-WIDE | `lamp-fade.mjs` | FIXED+GUARDED |
| 66 | P253 30.11 · Peto | The UFO is ugly | the new shuttle (ORDER-102) | SPOT | pictures | FIXED-NOT-GUARDED (a look) |
| 67 | P255 30.11 · user | The well: Sendell's talk came without waking the crystals | `src/game/story/well71.js:89` (`?wellnodes=old`) | SPOT | `well-71.mjs` | FIXED+GUARDED |
| 68 | P257 30.11 · test round | Chapter 16's lock: E went to Vesk, no retry | `src/main.js:3133` LOCK-252 (a `firm` prompt keeps the key) | GAME-WIDE (the rule) | `chapter3.mjs` 56/56 (by its suite). feedback-guard EPICK is N/A in chapter 16 (no star in the fixture's room), so it does not guard this | FIXED+GUARDED |
| 69 | P258 30.11 · the tester | Is the drone boss immortal; Vesk's choice unclear | the bleed hint at 10 s, the objective names the valve, the choice reworded | SPOT | `chapter3.mjs`, `bleed-hint.mjs` (the nudge rule run on a stand-in: the hint at 10 s stuck, not before, once; the chapter's call at 10 s; the words, English and Hebrew) | FIXED+GUARDED (the bleed hint) / FIXED-NOT-GUARDED (Vesk's choice wording) |
| 70 | P259 30.11 · the tester | Talk to Vesk after the ending | VESK-CELL | SPOT | `vesk-cell.mjs` | FIXED+GUARDED |
| 71 | P264 1.12 · a report | Fullscreen, out, in again: black screen | `src/main.js:2202` (a lost WebGL context recovers through Continue) | GAME-WIDE | `tests/context-lost.mjs` (the context dropped in play: the page reloads and is back in play from the save), 4.12 | FIXED+GUARDED |

## After P264 (1.12-3.12): the user's photos, the itch beta players (Marek, Melanie), Peto, the local agent's playthroughs

| # | When · who | What they saw | Fix (file:line · switch) | Scope | Guard | Status |
|---|---|---|---|---|---|---|
| 72 | 1.12 · user | Talking to Lulu in the square played the boats scene | v196 "Lulu's race only at the pond" | SPOT | `tests/lulu-pond.mjs` (in the square: b267_lu_pond; `?lulu267=old` starts the race, w4b_lu_go), 4.12 | FIXED+GUARDED |
| 73 | 1.12 · user | The children sound adult | KIDVOICE-270 re-cast; DUB 3.12 | GAME-WIDE (child speakers) | `kid-voices.mjs` (the cast's young voices, all 157 of their dubbed lines rendered with them, no KID_RATE); the sound itself: listening | FIXED+GUARDED (the casting) |
| 74 | 1.12 · user | Stripes round Twinsen's head in close talk shots | v195: no outline stripes in close shots (CHAR-SHARP's outline faded near the lens) | GAME-WIDE | `outline-near.mjs` (the shader's near fade from its constants at the Follow lens: none for a head 1.5 m off, full at 7–11 m; `=old` never fades) | FIXED+GUARDED (computed, not a rendered frame) |
| 75 | 1.12 · user | A floor-length robe fading into blue glow, feet gone | no fix found in the log | — | — | OPEN, NOT REPRODUCED (4.12: Twinsen's ankle-length robe is his LBA2 look by design, characters.js `twinsen` hem 0.1; on Citadel's square at noon, Balanced and High with bloom, the hem is opaque with no glow (tools/chars168-shots.mjs, automated runtime only, SwiftShader); POPIN-240's fade discards pixels, it does not glow. Waiting on the user: where and when it was seen) |
| 76 | 1.12 · user | Talks start with a delay | `src/engine/voice.js:762` (`?talkdelay268=old`) | GAME-WIDE | `talkdelay-268.mjs` | FIXED+GUARDED |
| 77 | 1.12 · user | Vesk's harbour speech shot cluttered | v195 clearer talk shots | GAME-WIDE: TALKRAY-512 `src/engine/camera.js` `_batchOver` (every talk shot's spot tried against the merged draw batches too, `?talkray512=old`) | `tests/feedback-guard.mjs` TALKVIEW (every chapter, every person out there), `tests/talkray512.mjs` | FIXED+GUARDED (generalised, P-C done 5.12) |
| 78 | 1.12 · user | The deep water's painted streaks | WATER-265 | GAME-WIDE | `water260.mjs`; `water-streaks.mjs` (the shader: the painted texture read only in a storm and mixed by its strength; the depth tint a smooth exp) | FIXED+GUARDED (the look itself by eye) |
| 79 | 1.12 · user | The Dino-Fly's loose harness pieces | `src/game/dinofly.js:109` (`?tack266=old`) | SPOT | `tests/dinofly-tack.mjs` (no vertex in the tack's colour on the garden's Dino-Fly; `?tack266=old` 468), 4.12 | FIXED+GUARDED |
| 80 | 1.12 · user | The ticket kiosk's awning meets his head | kiosks 35 cm taller (`citydress.js:124`), every kiosk | GAME-WIDE (kiosks) | `tests/kiosk-head.mjs` (the spaceport kiosk's awning clears his head by ≥ 30 cm; today 45 cm, before the fix 10 cm), 4.12 | FIXED+GUARDED |
| 81 | 1.12 · user | A Zeelich hooded head; the floating isle | CHARS-276 cloth hood; ORDER-105 | SPOT | pictures | FIXED-NOT-GUARDED (a look) |
| 82 | 2.12 · user | Doran asleep at the pier turns to Twinsen | sleepers keep still, LBA1's Zzz | GAME-WIDE (sleepers) | `tests/sleeper-still.mjs` (asleep and spoken to: 0° turn; `?zzz=old` 82°), 4.12 | FIXED+GUARDED |
| 83 | 2.12, 3.12 · user (photos) | Street lamps lit by day ("again a lamp lit in the morning") | LAMPDAY-289 `src/engine/lightlamps.js:94`; LAMPS-315 `:109`, `off315` `:473` (`?lamps315=old`, `?lampday289=old`) | GAME-WIDE (every open-air lamp, builders' lights adopted); generalised here, row 113 | **feedback-guard LAMPS**: an open census at noon in every chapter's open air (chapters 2-13). Re-proved: with `QUERY=lamps315=old` chapter 2 FAILS (the square's builder lights at 6 and 14.4, the harbour's and the spaceport's warm glass); with the defaults it passes | FIXED+GUARDED |
| 84 | 2.12 · user | Chapter 1's third crystal not hit; a save before Sendell's call lost the chapter | `src/game/interiors.js:1195`, `story/prologue.js:1168`, `wellworks.js:16` (`?ch1291=old`) | SPOT; the save-mid-scene part GAME-WIDE since GEN-323 (`scene323.js`: a flag set the moment a scene begins, as `sendellHeard`, is not kept by a save during it) | `well-71.mjs` 31/31, `chapter1.mjs` 36/36 (neither re-run in GEN-323); **feedback-guard SCENE** (a) in every chapter, chapter 1 included | FIXED+GUARDED (P-A done, GEN-323) |
| 85 | 2.12 · user | Mira's hands small; the people's outline | HANDS-292 (`?hands292=old`), CONTOUR-293 (`?contour293=old`) | GAME-WIDE (that family; every outline) | pictures | FIXED-NOT-GUARDED (a look, the user's picks) |
| 86 | 2.12, 3.12 · user | Striped flicker in the house; window light on the rug | STRIPES-314 (`src/engine/lightspec.js:394`, `?stripes314=old`) | GAME-WIDE | — | in SWEEP-318 |
| 87 | 2.12 · user | The Strainer Tick: why fight and how to win | `src/game/story/well71.js:606` TICK-290 | SPOT | `tick-why.mjs` (the trigger once on guard; the line's why and how, English and Hebrew), `tick-hints.mjs` (the hints during the fight) | FIXED+GUARDED |
| 88 | 2.12 · user | Freezes in chapter 3 on Zeelich | ZEE-300 (`src/engine/shadowcache.js:28`, `?shadow300=old`); ORDER-114: the freezes were a benchmark run beside the game | GAME-WIDE | real GPU only | FIXED-NOT-GUARDED (hardware) |
| 89 | 2.12 · user | Simpler settings and menus | MENU-296 (`src/game/menu296.js:16`, `?menu296=old`) | GAME-WIDE | `menus.mjs` 67/67 | FIXED+GUARDED |
| 90 | 2.12 · Peto (via the user) | Gleb's nudge in Twinsunian; Doran's snore | `src/engine/voice.js:724` (`?gleb299=old`); the snore read unvoiced | GAME-WIDE (lines built at run time) | `tests/gleb-lead.mjs` (the filled-in nudge finds gl_nudge_lead; `?gleb299=old` none); the snore's narration not checked, 4.12 | FIXED+GUARDED |
| 91 | 2.12 · Peto | The pliers in the inventory in pieces | `src/game/itemlook.js:25`, `asylumhostel.js:132` (`?props300=old`) | SPOT | `tests/pliers-one.mjs` (the jaws' tips 2 mm apart; `?props300=old` 7.2 mm fails), 4.12 | FIXED+GUARDED |
| 92 | 2.12 · Peto | The loft barrel's linen clipping and flickering | the linen moved | SPOT | — | in SWEEP-318 |
| 93 | 2.12 · Peto | A two-GPU laptop on built-in graphics | `src/game/gpuhint297.js:6` (`?gpuhint297=old`) | GAME-WIDE | `gpu-hint.mjs` (the rule on GPU strings: the note for built-in graphics on Windows, none on a Mac, a dedicated card, the software renderer or under automation; 'high-performance' asked; the text in English and Hebrew) | FIXED+GUARDED (no real two-GPU laptop) |
| 94 | 2.12 · Peto | "The elephant started shaking fast"; spinning at a stop | `src/game/walk298.js:20` (`?walk298=old`), the calm turn (v211) | GAME-WIDE (every resident) | `walk298.mjs` (A/B with `WALK298=old`, by its suite). feedback-guard WALK (20 s near residents, every chapter that has them) is a cheap repeat; it did **not** fail under `QUERY=walk298=old` in chapter 2, so it alone proves nothing | FIXED+GUARDED (by `walk298.mjs`) |
| 95 | 2.12 · Marek | "Classic: tank controls": the movement and camera lines unclear | plain lines in Settings and Quick Setup (68b1b21f) | GAME-WIDE (text) | `dialogue-check.mjs` (Hebrew present), `controls-words.mjs` (the six plain lines, English and Hebrew: tank controls, Up walks forward, a fixed angle for each place, stays behind him) | FIXED+GUARDED |
| 96 | 2.12 · Melanie | "Some characters talk in another language, Chinese maybe" | VOICE-302 `src/engine/voice.js:766` (an undubbed line is silent, never the babble; `?voice302=old`) | GAME-WIDE | `tests/voice-undubbed.mjs` (English: an undubbed line is 'silent'; `?voice302=old` plays the babble), 4.12 | FIXED+GUARDED |
| 97 | 2.12 · Melanie | The Strainer Tick fight: what to do | `src/game/story/well71.js:22` (`?tick302=old`) | SPOT | `tests/tick-hints.mjs` (the hint rule on a STAGED fight: the current's hint after 30 s, 12 s after a fall; the clasp's when pinned; the call site), 4.12 | FIXED+GUARDED |
| 98 | 2.12 · Marek | An invisible wall in the harbour: "moving forward I'm stuck; a jump gets me over" | `src/game/island.js:769` (`?harbour304=old`): the wall top as a floor at the land's level | SPOT; **generalised as a detector here** (feedback-guard TROUGH: every standable brick's edge where the land is a step up and his move refuses it) | **feedback-guard TROUGH**, in every outdoor chapter's area within 260 m. Re-proved: with `QUERY=harbour304=old` chapter 2 FAILS at the trading house's south face, (-116.57, 52.55) and (-115.55, 52.55), wall top 1.62 against land 1.80; with the defaults it passes in chapters 2-13 | FIXED+GUARDED (the detector is the generalisation; nothing else found) |
| 99 | 2.12 · user | A thin fence round the whole area | `src/game/island.js:826` (`?fence305=old`) | SPOT | none | FIXED-NOT-GUARDED (a look, nothing to regress) |
| 100 | 2.12 · found by the harbour worker | A black band under the platform | `src/game/island.js:803` (`?wall306=old`): the face moved out over the bank; generalised by BANK-512 `src/engine/bank512.js` (`?bank512=old`): every steep grid triangle in front of a textured wall face drawn as that wall's masonry, in every outdoor area (`docs/lba-maturity/BANK-512.md`) | GAME-WIDE (every outdoor area) | `tests/bank-face.mjs` (17 areas); **feedback-guard BANK** (the area each chapter stands in) | FIXED+GUARDED (re-proved: `?bank512=old` 108 bank cells in 6 areas, FAIL; with `?wall306=old` alone the general rule clears row 100's own band) |
| 101 | 2.12 · Marek | Nell's chalk board shows its back to the quay | `src/game/story/wave5.js:58` (`?easel304=old`); made general by SIGNFACE-512 (`docs/lba-maturity/SIGNFACE-512.md`): boards on their posts carry their face on both sides (`travel.js` boardMesh, `props.js` streetNoticeBoard), the baggage hall's board faces the hall (`baggage.js`) (`?signface512=old`) | GAME-WIDE (every built area's boards; Ballastra and p68 not in the census) | `signface512.mjs` 4/4, re-proved: FAIL under `?signface512=old` (4 boards), FAIL under `?easel304=old` (this row's easel) | FIXED+GUARDED |
| 102 | 2.12 · Marek | Twinsen's pupils over the eyelid when facing a tall person | `src/engine/rig.js:477`, `src/game/characters.js:1785` (`?eyes304=old`) | GAME-WIDE (every rigged eye) | `tests/eyes304.mjs` (gaze fully up: the iris at or under its lid limit; `?eyes304=old` fails it), 4.12 | FIXED+GUARDED |
| 103 | 2.12-3.12 · Marek, then the user | "The storefront awnings do not match the poles"; poles through the cloth; "for ALL elements of this kind" | AWNING-304 `src/game/town.js:19`; AWNING-317 `src/game/fittings.js:6` (`?awning317=old`) at every pole-meets-cover joint found; POLE-512 (`docs/lba-maturity/SIGNFACE-512.md`, `?pole512=old`): the joints the hand sweep missed, found by a ray up every pole: the 7 travel boards' posts (`travel.js`), Zeelich #29's awning struts (`zeelich29.js`), the desert wind pump's legs (`desert.js`), Doran's resting rod under the shed's eave (`harbourlife.js`) | GAME-WIDE (every built area; poles composed into one geometry with their cover are not seen) | `pole512.mjs` 2/2, re-proved: FAIL under `?pole512=old` (29 poles), FAIL under `?awning317=old` (20: Ballastra's stalls, the Citadel awning arms, Pippa's stall, the desert tarp) | FIXED+GUARDED |
| 104 | 2.12 · Marek | The settings panel empty after a manual save | not reproduced; a safety net for an empty Settings | GAME-WIDE | **feedback-guard MENU** (Settings has its rows in every chapter) | FIXED+GUARDED (not reproduced) |
| 105 | 2.12 · the local agent (PIER-301) | The pier pocket still holds him in Normal | `src/engine/physics.js:27` (`?stuck301=old`) | SPOT (the last net) | `tests/pier-pocket.mjs` (Normal: ≥ 0.9 m out in all 8 headings; `?stuck301=old` held at 0.17 m), 4.12 | FIXED+GUARDED |
| 106 | 2.12-3.12 · the local agent's playthrough (PLAY-101, ORDER-110) | The spaceport ship covers half the view; the goal panel faint in dark rooms; the third crystal swallowed a press; a freeze on the first preset switch | PORT-312 (`src/game/travel.js:69`), HUD-310 (`src/game/hud310.js:8`), NODE-308 (`src/game/combat.js:25`), WARM-309 (`src/engine/warm309.js:23`) | SPOT / GAME-WIDE / SPOT / GAME-WIDE | `port312.mjs`, `node-308.mjs`, `warm309.mjs`; HUD-310 only `tools/hud310-shots.mjs` | FIXED+GUARDED (312, 308, 309) · FIXED-NOT-GUARDED (310) |
| 107 | 3.12 · user's pick | A heal before Zeelich's depot fight | `src/game/flask313.js:8` (`?flask313=old`) | SPOT (by design) | `flask313.mjs` | FIXED+GUARDED |
| 108 | 3.12 · user | Keep the awnings as they are; keep the fall at the Whispering Cliffs | — | — | — | USER-DECIDED-KEEP |
| 109 | 3.12 · user | Keep the reading corner's wood grain and the shop's dark globe sign | — | — | — | USER-DECIDED-KEEP |
| 114 | 3.12 · user (PLACE-324) | "The tap at the entrance to Twinsen's house is in a strange spot"; with it, goods standing alone in the open | `src/game/story/hometap.js` YARD on the house's east wall (`?place325=old`); the placers: `src/game/place325.js`, `zislands.js` goodsSpot, `containers.js` goodsSpots | GAME-WIDE (goods: isles' plan, givers, Citadel, Ballastra) | `tests/place-logic.mjs` (report), `interact-pick.mjs` F | FIXED-NOT-GUARDED (a report, no FAIL) |
| 115 | 5.12 · itch tester | The gadget shop's ten darts showed the cog icon | `src/game/itemlook.js` BY_ID `darts10` | GAME-WIDE (every shop good) | `tests/shop-looks.mjs` | FIXED+GUARDED |
| 116 | 5.12 · itch tester | A figure standing in the clouds (Granny Ume on Zeelich's cloud sea) | `src/game/walkrounds.js` (Ume back in Citadel's roster) | GAME-WIDE (every visible rig on the ground) | `tests/stray-figures.mjs` | FIXED+GUARDED |
| 117 | 5.12 · itch tester | Brix sat inside Twinsen at the meal; the lamp across his face | BRIX512 `src/game/oneplace.js`, `story/oneplace.js`, `interiors.js` (`?brix512=old`) | SPOT | `tests/brix-meal.mjs` | FIXED+GUARDED |
| 118 | 5.12 · itch tester | "Error creating WebGL context" entering the pump room after a long session | CTX-512 `src/main.js` (`?ctx512=old`) | GAME-WIDE | `tests/ctx-loss.mjs` (simulated loss) | FIXED+GUARDED (the tester's real cause not known) |
| 119 | 5.12 · itch tester; the user | The black lines between the stones too dark ("keep the lines as they are") | MORTAR512 `src/engine/textures.js`, `src/game/props.js` (`?mortar512=old`) | GAME-WIDE | pictures | FIXED-NOT-GUARDED (a look, the user's pick) |
| 120 | 5.12 · itch tester; the user (pick C) | "Textures look pasted"; the square's round steps "don't follow their outline, cut in the middle" | ROUND512 `src/game/island.js` (`?round512=old`) | SPOT (Citadel's square) | pictures | FIXED-NOT-GUARDED (a look, the user confirmed) |
| 121 | 5.12 · itch tester | Bram (the Grobo by the pump) frightened, his hands detached; faces not readable | ORDER-120 (the local agent, merged after the user approved the pictures; `?grobo120=old`) and FACE-ACT-1 (`?acting=old`) | GAME-WIDE (six Grobos; every face) | `tests/face-attach.mjs`, `tests/faces.mjs` | FIXED+GUARDED |
| 122 | 4.12 · user (row 20 follow-up) | Widen the Rabbibunnies below the neck only | GIRTH512 `src/game/characters.js` (`?girth512=old`) | GAME-WIDE (the Rabbibunnies) | `tests/face-attach.mjs` | FIXED+GUARDED |
| 123 | 4.12 · user | Undergas and the lift dock too dark: "brighten a little" | BRIGHT512 `src/engine/lightspec.js` (`?bright512=old`) | SPOT (two isles) | pictures | FIXED-NOT-GUARDED (a look) |
| 124 | 4.12 · user | The follow camera jumps out of the house door: "a way round the roof" | ROOF512 `src/engine/camera.js` (`?roofpath=old`) | GAME-WIDE (any eave) | `tests/camsteady.mjs` (follow · out of the house door: 0.55 m) | FIXED+GUARDED |
| 125 | 4.12 · user | #68: Hessa too close to Hedda | the name Ondine (`src/game/text/principal68.js`) | SPOT | `tests/dialogue-check.mjs` | FIXED+GUARDED |
| 126 | 4.12 · user (DENSE-512) | "No area too crowded or too empty: several signs right next to each other makes no sense"; "a very empty place in Ballastra" | Signs: `src/game/zislands.js` `api.signs` (a landing's post at least `SIGN_GAP` 5 m from the departures board, every island; Celebration's moved), `citydress.js` (the lane's HARBOUR board off the junction), `island.js` (the duplicate HARBOUR pictogram post gone). Empty: `ballastra/gardens.js` west plaza dressed. `?dense512=old` (`src/game/dense512.js`) | GAME-WIDE for the island placer; SPOT for the Citadel junction and the plaza. Surveyed: Citadel and the islands by builders' lists, every built area by sign colliders and by the placement recorder; Ballastra not by a census (`DENSE-512.md`) | `tests/dense512.mjs` (no two signs of one area within 4 m; the lane board still read; the plaza's marks clear of colliders; an old save's spot inside a new piece gets out); `QUERY='&dense512=old'` FAILS it (3.72 m and 3.29 m), 5.12 | FIXED+GUARDED, re-proved |
| 127 | 5.12 · itch tester | Stuck near the new wall by the green double doors (the asylum's upper hall) | WALL512-1 `src/game/lba1room.js` (`rimWalls`, `plugs`), `lba1places.js` (`?wall512=old`) | SPOT (the asylum's x 36 rims, the porch slot) | `tests/wall512-rim.mjs` | FIXED+GUARDED |
| 128 | 5.12 · itch tester | Out of the room by run-jumping against a wall (green ceiling, red carpet) | WALL512-2 `src/engine/physics.js` (`_wallUp`, airborne wall push), `lba1room.js` (walk-reach flood) (`?wall512=old`) | GAME-WIDE in cut LBA1 rooms (today the asylum) | `tests/wall512-jump.mjs` (17,280 run-jumps) | FIXED+GUARDED |
| 129 | 5.12 · itch tester | Into the sea right after a door with stairs outside, no key pressed | WALL512-3 `src/main.js` `transWalk` (still under the black, ledge look-ahead by distance, motion reset on arrival) (`?wall512=old`) | GAME-WIDE (every door's arrival) | `tests/wall512-arrival.mjs` (161 room exits, 30/60/144 fps) | FIXED+GUARDED |
| 130 | 5.12 · the user | "Zeelich and Twinsun should have all the peoples, to show peace and friendship between the two planets; Ballastra only the peoples built for it, at least 2-3 kinds" | `src/game/peoples512.js` (PEOPLES-512, `?peoples512=old`): 11 residents with no story role take a body and voice of the other planet's peoples (Twinsun: 2 Mosquibees, 2 Wannies, 2 Francos; Zeelich street: 2 Spheros, 2 Rabbibunnies, 1 Grobo); same ids, rounds, lines, count; no other dress changed | GAME-WIDE | `feedback-guard.mjs` PEOPLES (every chapter: both planets ≥2 of each of 8 peoples out in the open air, Ballastra its own only; FAILs with `=old`), `peoples512.mjs` | FIXED+GUARDED (Twinsun/Zeelich) · OPEN: Ballastra has one people (canal dwellers, 2 builds); 2 more to be built behind a switch, pictures for the user first |
| 131 | 6.12 · found by the BANK-512 agent's stuck sweeps | Wedges that hold him: the desert yard's crate by the cart, the platform isle's lamp by the crates; later the same day Knartas' shore jar by its lamp and the lift dock's small crate by the big one, both taken off the known list | `src/game/desertold.js`, `src/game/zislands.js` (`?wedge612=old`); `docs/lba-maturity/WEDGE-612.md` | SPOT | `tests/stuck-sweep.mjs` (FAIL under `?wedge612=old` with each wedge, PASS by default; automated runtime only, SwiftShader) | FIXED+GUARDED (4) |
| 132 | 5.12 · FIX-TESTS (solidnpc's bench sit, the user's note of 29.10: "a Rabbibunny sat inside a bench") | Broad sitters 2.6–3.3 cm into the seat's front edge: Brix and Zed (Grobos), Felix and Tilde (Rabbibunnies since GIRTH512). Their height on the seat came from the thighs' underside between the legs only; the outer hip hangs lower | SITFIT-512 `src/game/walkers.js:58` (`sitShape` profile of every vertex, `seatPose:478` rests the lowest point over the seat's depth on it; lifts only, at most 10 cm; a carried basket set down with it) (`?sitfit=old`) | GAME-WIDE (every resident's bench sit, Citadel and Zeelich) | `tests/solidnpc.mjs` bench sit (FAILs with `=old`: rest −0.026/−0.033, PASS by default: +0.006/+0.008); pictures `captures/sitfit512/sheet.jpg` | FIXED+GUARDED |
| 133 | 5.12 · FIX-TESTS (solidnpc's two minutes of the town; SOLID-NPC, 29.10) | Zed and Granny Ume, Felix and Marda inside each other at a bench: two rounds share it since Ume and Marda came back (29.11), and the sitter got up into the one standing by it (the stand's slide to the slot ignored everyone; also the sit's slide onto the seat) | SHAREBENCH-512 `src/game/walkers.js:68` (`roomToSit`, `slideFree`, `standSpot:528`, `seatedTick:964`: up to the slot or the nearest free place round it, waiting seated up to a minute) (`?sharebench=old`) | GAME-WIDE (every shared bench) | `tests/solidnpc.mjs` town (FAILs with `=old`: worst −0.47 m, zed/ume, felix/marda; PASS by default) | FIXED+GUARDED |
| 134 | 5.12 · FIX-TESTS (solidnpc's shared bench) | Brix stood by his lane-top bench for the rest of the session: a stop not reached once (no route in time) was replaced in the round by a stand-in without its bench, door or pair, for good | GAVE-512 `src/game/walkers.js:73` (`arrivedElsewhere` keeps the stop, `leave:444` puts it back) (`?gave512=old`) | GAME-WIDE (every resident's round) | `tests/solidnpc.mjs` "a bench stop not reached once…" (the case given directly: FAILs with `=old`, PASS by default; the shared-bench check caught it only when a route timed out) | FIXED+GUARDED |
| 135 | 6.12 · found on BANK-512's own sheet (rows 11-12, the user approved it 5.12 with the strips noted) | Mosquibee's hill terrace and lower step: v223's re-skinned banks took a plank's edge (2 cm), a deck's edge or a lamp plinth 3 m up the slope as their wall, and read as pale plank slivers on the hill | BANKFIT-612 `src/engine/bank512.js` `fits` (only a face at least 0.3 m across and 0.5 m tall, its foot within 2.5 m of the bank's, lends masonry) (`?bankfit=old`) | GAME-WIDE (every area's banks: the Citadel and Otringal quays lose one hidden triangle each, nothing seen) | `tests/bank-face.mjs` (the same rule: a bank behind only such a face is reported as `small`, not judged; default and `?bankfit=old` PASS 68/0, `?bank512=old` FAILs); captures/bankfit-612/sheet.jpg | FIXED+GUARDED |
| 136 | 6.12 · SUITE-SWEEP-612 (interior-life, new on v224) | In the evacuation's queue Pell stood still on the spot Twinsen reads the terminal's departures board from: her queue place taken, WALK-298 had her stand where she was held, a metre off it | USESPOT-612 `src/game/walkers.js` (a held arrival, and SHAREBENCH-512's stand spot off a bench, never within 1 m of a terminal's counter or board spot: `roomlife.js` `useSpotNear`) (`?usespot612=old`) | GAME-WIDE (every room resident, both terminals) | `tests/interior-life.mjs` "nobody (and no stop) on the counter's or the board's spot" (FAIL 3 of 3 on v224, PASS twice with the fix) | FIXED+GUARDED |

## Found by the guard itself (GUARD-319, 3.12)

| # | Where | What the guard found | Confirmed by | Scope | Status |
|---|---|---|---|---|---|
| 110 | Chapter 2 start, Citadel, by the house at (-68.7, 11) | A wedge: an inner corner of 20° between a house wall (box 3.15 × 2.45) and a cylinder of r 0.82, 0.63 m high, at (-66.31, 14.11). He is held there, and a 30° turn does not free him. **Traced (STUCK-320): the cylinder is a boulder of the island's scatter (`world.js`, the rock filter), not a street tub**; the scatter kept boulders only 0.2 m off a house | `SERVE=1 ONLY=citadel AT=-62.6,11.0 MAXR=7 SAMPLESMAX=20000 node tests/stuck-sweep.mjs`: FAIL with `QS='&stuck320=old'`, PASS by default. Automated runtime only (SwiftShader) | **GAME-WIDE for Citadel's placers** (STUCK-320, `?stuck320=old`): one rule, `physics.js` `WALL_SHUT`/`WALL_OPEN`: a placed piece leaves a wall no gap or room for him (0.9 m). Boulders: `world.js` rock filter (3 of 65 left out). Street pieces: `citydress.js` `place()` (plan P-G; 15 of 30 moved, 5 visibly, 0 dropped). A crate the refit let the sweep reach (`island.js` CRATES, the ninth) square against its wall. `docs/lba-maturity/STUCK-320.md` | FIXED+GUARDED, re-proved: feedback-guard STUCK ch2 and ch10 FAIL with `QUERY=stuck320=old`, PASS by default; the full Citadel sweep PASSES old and new with the same 10 listed notches |
| 111 | Chapter 7 start (`base-10`), the Hamalayi observatory, (4336.73, -34.83) | A gap narrower than him with floor beyond (34°, "through", not held) between a gate pillar (box 0.45 × 0.45) and a lantern post (cyl r 0.20), and its mirror twin at (4331.24, -34.8) on the known list | `SERVE=1 SAVE=base-10 ONLY=hamalayi AT=4334,-38,21.84 MAXR=7 SAMPLESMAX=20000 node tests/stuck-sweep.mjs`: 0 notches by default. Automated runtime only (SwiftShader) | SPOT, both twins (STUCK-320, `?stuck320=old`): `hamalayi.js` `gateLantern` 0.25 m further into the yard (0.94 m off the pillar, 1.0 m off the wall, 0.95 m off the gate leaf). The twin's entry is removed from `tests/fixtures/stuck-sweep-known.json` | FIXED+GUARDED, re-proved: feedback-guard STUCK ch7 FAILS with `QUERY=stuck320=old` (both twins), PASSES by default |
| 112 | Chapter 1 (`base-01`), the well's far wall | Three notches in the state chapter 1's save holds: (1087.06, 6.28), (1108.75, 6.8), (1098.66, 6.01). **Traced (STUCK-320): not a terrain bank (the floor is flat)**: the far wall's dressing rocks (`interiors.js`): two rocks 0.44 m apart with the railing behind; two rocks 0.77 m apart against the back wall; a slate rock 0.03 m off the cleft's edge, where every push out of the rock ended over the cleft and was refused | `SERVE=1 SAVE=base-01 ONLY=well SAMPLESMAX=20000 node tests/stuck-sweep.mjs`: PASS, 0 new (also as a new game). Automated runtime only (SwiftShader) | SPOT (STUCK-320, `?stuck320=old`): three rocks moved (0.7, 0.9 and 0.15 m) so each meets its neighbour or wall, or clears it by 0.9 m. The near bank's known notches are left | FIXED+GUARDED, re-proved: feedback-guard STUCK ch1 FAILS with `QUERY=stuck320=old` (the 3 wedges), PASSES by default |
| 113 | Chapters 6-7 (`base-09`, `base-10`), the Hamalayi rope lift | The winch line's three lamps glowed at noon (emissive 1.25, amber): `winchline.js:169` writes the glass's strength every frame for its swing flicker, after the lamp rule has dimmed it for the hour. This is the user's "a lamp lit in the morning" again, in another region | Found by feedback-guard LAMPS (chapters 6 and 7 FAIL) | **GAME-WIDE fix at the cause**, `src/engine/lightlamps.js:137` `hourly319` (`?guard319=old`): once the rule sees a builder write a lamp glass's strength, every later write goes through the hour, for any builder in any area | FIXED+GUARDED, re-proved: chapter 6 LAMPS FAILS with `QUERY=guard319=old`, PASSES with the defaults (chapters 6 and 7). A picture of the lamps at dusk and night is not checked |

## Found by the suite sweep (SUITE-SWEEP-612, 6.12)

Found by running the suites under `tests/` on v223 (`docs/lba-maturity/SUITE-SWEEP-612.md`). Evidence: automated runtime
only (SwiftShader). Each fix is on by default; its switch brings back v223.

| # | Where | What the suite found | Fix (file · switch) | Guard | Status |
|---|---|---|---|---|---|
| 137 | Citadel, the harbour path's mouth (-53, 29.6) | Marda stood inside the lane's HARBOUR notice board: DENSE-512 (5.12) stood the board on her `marda_sign` stop and took away the pictogram post she read | `src/game/walkrounds.js` marda_sign: she reads the board from 1 m behind it (`?signread612=old`) | `tests/walkers.mjs` "never inside a collider" (Marda 18 samples with the switch old, 0 by default); `captures/signread612/` | FIXED+GUARDED (re-proved) |
| 138 | Citadel, the bench by the lane's planter (-43.3, 43.4) | Residents through each other: since Granny Ume came back to Citadel (5.12) three rounds share that bench (Zed, Brix, Ume) and Pico walks past it; the one standing by the taken bench stood where the sitter stands up (0.47 m inside) | `src/game/walkrounds.js` Ume's round without that bench (her other bench, her look, the pump) (`?ume612=old`) | `tests/walk298.mjs` town (with the switch old -0.47 m; by default PASS x2); `captures/ume612/` | FIXED+GUARDED (re-proved) |
| 139 | Citadel's terminal, the ticket counter | Vrell (NPCS-179, the Esmer traveller) had her asking stop on the spot Twinsen uses the counter from (0.8 m from it), in every chapter she is there | `src/game/roomlife.js` vrell_ask: she waits her turn 2.5 m along the counter (`?vrell612=old`) | `tests/interior-life.mjs` terminal "no stop on the counter's spot" (with the switch old FAIL in all 7 terminal chapters; by default PASS); `captures/vrell612/` | FIXED+GUARDED (re-proved) |
| 140 | Zeelich Spaceport, the shuttle pad's edge | Since PORT-312 moved the pad 4 m south, Oshra's way from the clouds to the bridge ran along the pad's 14 cm edge (her middle 5.68 m from the pad's, whose edge is 5.68 m out): her foot on its slope. The planner does not see a step that low | `src/game/roomlife.js` port_zeelich: the pad's 6 m ring kept out of the deck's planner, as the test already asks of anyone standing; with PORT-312 only (`?padring612=old`) | `tests/interior-life.mjs` Zeelich Spaceport "clear of the pad's ring" (with the switch old FAIL; by default PASS); closest pass 5.68 m with the switch old, 6.01 m by default; `captures/padring612/` | FIXED+GUARDED (re-proved) |
| 141 | Lhar's camp by the monastery (chapters 6 after the column, 7) | NPCS-179 stood Colonel Kroptman at (47.8, −38.0), 1.5 m from the first child's dash stop `k1_c`: the child dwelt at his elbow (1.45 m from his mark, the rule 1.5 m) | `src/game/storylife.js` k1_c half a metre further from him, 2.1 m (`?kidc612=old`) | `tests/residents.mjs` chapter 7 free play (with the switch old FAIL in 3 of 3 full runs; by default PASS); `captures/kidc612/` | FIXED+GUARDED (re-proved) |
| 142 | Every interior (the rooms' fixed camera) | FACE-ACT (5.12) stops a face's eye and mouth-curve updates when it is more than 30 m from the camera; the rooms' camera stands 90 m off with a narrow lens, so in every room no face looked at anyone and no mouth changed its curve, Twinsen's included (75 m in his house). Found by `tests/eyes304.mjs` (row 102's guard): its check 1 passed without moving the iris at all | `src/main.js` FACE_VIEW.s and `src/engine/rig.js` faceOff: the distance weighed by the lens against the follow camera's 55° (`?faceview612=old`) | `tests/eyes304.mjs` (with the switch old FAIL: the iris does not move; by default PASS 2/2, the iris up to its lid limit); `tests/faces.mjs`, `tests/face-2.mjs` PASS. No pictures: a few pixels at the rooms' camera | FIXED+GUARDED (re-proved) |

## Found by the player-experience audit (PX-AUDIT-612, 6.12)

From `docs/lba-maturity/PX-AUDIT-612.md` (its rows #1, #2, #4, #5, #11, #12, #17). Evidence: automated runtime only
(SwiftShader); nobody played or listened. One switch, `?px612=old` (`src/game/px612.js`), brings back the behaviour
from before; text-only changes are not switched.

| # | Where | What the audit found | Fix (file · switch) | Guard | Status |
|---|---|---|---|---|---|
| 150 | Chapter 8, Citadel (the town's errands, the farms, the station) | Once Zoé sent him out, most steps had no star and no clue in the world. The hand pump by the dry cistern was never named, the farms had no sign, and Zoé waited indoors (the audit's bot took 198 s) | `src/game/story/evacuation.js` stepStars(): the objective's star follows the step (the person, the lever, the pump, the depot's door, a room's street door). Zoé and Arthur wait at the front door until he is home. c8_pump_see names the pump and c8_sub_pump counts its strokes. The pump gets a slab, a brass cap, a spout and a bucket. A HILL FARMS board stands on the lane (`?px612=old`) | `tests/px612.mjs` MODE=route (FX=base-11, then FX=base-11-relay; BOARDED=1 FX=new-11-landing for the lane thread's hand-off to the station) needs the step's own star on each step (15 from home to the lighthouse, then the control room and the ship), each step done; walk times are logged. The lane thread's own steps (laneline.js) were not followed. With the switch old the control room step has no star. feedback-guard ch8 EPICK PASS (N/A before); `captures/px612/` | FIXED+GUARDED |
| 151 | Chapters 3, 14, 16: the lighthouse dials | Chapter 3 taught sun, wave, star, but chapters 14 and 16 asked for star, sun, wave while Zoé said "the same as always" | `src/game/story/network.js`, `netline.js`, `relays.js`: sun, wave, star. The dials start on wave, star, sun. A save whose Zoé already gave the old order still accepts it (px612_ask, px612_dial). Zoé's lines are new `_612` keys (`?px612=old`) | `tests/campaign-thread.mjs` M3/M4 and `tests/wave1.mjs` B2/B3 read the code from the chapter; feedback-guard ch3, ch14, ch16 | FIXED+GUARDED |
| 152 | Chapters 3, 9: Baldino | He spoke in person while away: c9_bal_c1 at the first hearing, and the platform lines after the stop (cn_bal_stop2, cn_bal_stop3), where the scene's mid-way refreshCast had already sent him to his bench. Both were absent speakers | `src/game/story/council.js`, `cnline.js`, `chapter2.js`: balradio unless game.speakerHere puts him in the scene. In cnline.js he stays by the console until the stop's scene ends (`?px612=old`) | playthrough 12-council (base-12): three `[talk] absent speaker baldino (elsewhere)` lines with the switch old (c9_bal_c1, cn_bal_stop2, cn_bal_stop3), none by default. `tests/px612.mjs` MODE=toshell (base-05) for chapter 3's sealed-shaft lines: two absent with the switch old, none by default (n_balradio). feedback-guard TALKS ch3, ch9 PASS | FIXED+GUARDED |
| 153 | Citadel's square, Pippa's stall (every chapter) | From chapter 8 the project's tape ring round the well (5.6 m) ran through Pippa's place (5.2 m) | `src/game/town.js`: the stall moves 1.3 m out along its line. `citydress.js` and `containers.js`: her kept-clear place moves with it; `walkrounds.js`: Oda's and Dot's stops at the stall and its heat post move with it (town.js W.stallShift) (`?px612=old`) | feedback-guard ch1, ch2, ch8 PASS; `tests/walkers.mjs`: its FAIL "no resident gave a stop up" (Dot) is the same on a44e9b6d5 and with the switch old; OPEN: since the stops moved with the stall, 2 runs in 3 FAIL "the hero was never moved" (0.21 m, at 288.5 to 289.8 s of its 300 s walk, Brix walking by 1.17 m off, nothing within reach of him; 0 in 3 before the stops moved, on a44e9b6d5 and with the switch old; cause not found); `captures/px612/*-stall*.png` | FIXED+GUARDED |
| 154 | Chapter 8, the station's control room | Vesk's broadcast was spoken by his hidden body: an absent speaker | `src/game/story/evacuation.js`: speaker veskwire, with the radio sound (`?px612=old`) | `tests/px612.mjs` route (FX=base-11-relay): no `[talk]` line | FIXED+GUARDED |
| 155 | Chapters 8, 14 | c8_vesk_1 (262 characters) and nw_bal_iso (240) filled the box | `src/game/text/ch8.js`, `netline.js`: each split into two lines (text) | `tests/dialogue-check.mjs` PASS, neither warned | FIXED |
| 156 | Chapter 8, Pippa | "They owe me for the stone business" assumed the optional chapter 1 errand | `src/game/story/evacuation.js`: c8_pippa_1b when pr_stones is not set (text) | `tests/dialogue-check.mjs` PASS | FIXED |

## Plans for the SPOT fixes whose pattern can recur

- **P-A: DONE in GEN-323** (`docs/lba-maturity/GEN-323.md`, `src/game/scene323.js`, `?gen323=old`; guard: feedback-guard
  SCENE in every chapter). Not by marking scenes in each story file, as planned below, but at the save: a save made
  during any scene holds the game as that scene began, an autosave asked for during it is made at its end, and a
  chapter's opening is marked so a load starts the chapter again. The plan as it was written:
- **P-A (the plan): a chapter saved mid-scene that never replays** (rows 46, 56, 84). Each time, a fix went into that one chapter:
  P218 replays Baldino's plan, CH1-291 brings Sendell's call back after a load, and STUCK-237 makes Mira wait.
  - The cause is the same each time: a required talk or call is kept only in memory, while the save keeps the step
    after it.
  - The general fix is in the story base. Every `say` / scene that a chapter marks `required` sets a flag on its start
    and clears it on its end. `applyFlags` replays any required scene whose start flag is set and whose end is not.
  - Guard: for each chapter fixture, save in the middle of each required scene, load, and check that the scene comes
    back.
  - Not done here. It touches every story file, and the chapter 15-16 story files are owned elsewhere.
- **P-B: a jump target hidden from the play camera** (row 64). STUCK-251's glass pillar is one place.
  - Detector: for every stepping-stone run (the bridges' and platforms' list), render the play camera at the stone
    before it. Fail when the next stone's top is covered by more than half. `camcover.mjs` has the cover measure.
- **P-C: a talk shot cluttered by props in front of the speaker** (row 77).
  - Detector: for every scripted talk's camera, read the id buffer (`tests/lib/camscan.js`). Fail when the speaker's
    head covers less than X px or a prop covers more than Y % of the speaker.
- **P-D: a terrain bank standing in front of a wall face** (row 100). **Done in BANK-512** (`?bank512=old`,
  `docs/lba-maturity/BANK-512.md`): `tests/bank-face.mjs` samples every textured upright face over the terrain in
  all 17 outdoor areas (108 bank cells in 6 areas before, 0 after; no surface in the ground, no hole); the fix
  (`src/engine/bank512.js`, at build) draws each steep bank triangle in front of a wall as that wall's masonry,
  appended to the wall's own geometry (no draw call, no collider changed). feedback-guard BANK checks the area of
  each chapter.
- **P-E: a board or sign showing its back to the way players come** (row 101). **Done in SIGNFACE-512**
  (`?signface512=old`, `tests/signface512.mjs`, `docs/lba-maturity/SIGNFACE-512.md`). The plan as it was:
  - Detector: for every sign and notice board (WORLD-SENSE's `signcol` census), take the normal of its face and the
    nearest path or door. Fail when the face points away from it.
- **P-F: a pole or brace through a cover** (row 103). **Done in POLE-512** (`?pole512=old`, `tests/pole512.mjs`,
  `docs/lba-maturity/SIGNFACE-512.md`). The plan as it was: AWNING-317 swept every joint it could find by hand.
  - Detector: in every builder that adds a pole under a canvas, tag the pair, then check that the pole's top lies within
    the canvas's under-surface and its fittings' collar, not above it.

- **P-G: street dressing leaving a gap narrower than Twinsen against a wall** (row 110). **Done in STUCK-320**
  (`?stuck320=old`): `citydress.js` `place()` and the boulder scatter (`world.js`) keep the rule `physics.js`
  `WALL_SHUT`/`WALL_OPEN`. Row 110's cylinder turned out to be a boulder, so the scatter got the rule too. Counted:
  3 boulders left out, 15 street pieces moved (5 visibly), 0 dropped; the full Citadel sweep PASSES old and new.
  Other towns' and rooms' placers do not have the rule yet.

## The guard's verdict per chapter

`SERVE=1 node tests/feedback-guard.mjs`, all 16 chapters in one page, 433 s on 4 shared cores (SwiftShader), at
the commit that adds this table, with the defaults. The STUCK column of chapters 1, 2, 7 and 10 is STUCK-320's run
(`CHAPTERS=1,2,7,10`); the rest of the table is GUARD-319's. Automated runtime only (SwiftShader). N/A is not a pass. The reason is printed with each N/A.

| ch | key | MENU | EN | TALKSIL | EPICK | LAMPS | WALK | TALKS | TROUGH | STUCK |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | well | PASS | PASS | PASS | N/A | N/A (a room) | N/A | PASS | N/A | PASS (FAIL before STUCK-320, row 112) |
| 2 | project | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS (FAIL before STUCK-320, row 110) |
| 3 | zeelich | PASS | PASS | PASS | N/A | PASS | PASS | PASS | N/A | PASS |
| 4 | dig | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 5 | steam | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 6 | pass | PASS | PASS | PASS | N/A | PASS (FAIL before row 113) | PASS | PASS | PASS | PASS |
| 7 | observatory | PASS | PASS | PASS | N/A | PASS (FAIL before row 113) | PASS | PASS | PASS | PASS (FAIL before STUCK-320, row 111) |
| 8 | evacuation | PASS | PASS | PASS | N/A | PASS | N/A | PASS | PASS | PASS |
| 9 | council | PASS | PASS | PASS | N/A | PASS | PASS | PASS | N/A | PASS |
| 10 | throttle (staged) | PASS | PASS | PASS | N/A | PASS | PASS | PASS | PASS | PASS (FAIL before STUCK-320, row 110) |
| 11 | ballastra (staged) | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS | PASS |
| 12 | balances (staged) | PASS | PASS | PASS | N/A | PASS | N/A | PASS | N/A | PASS |
| 13 | survey (staged) | PASS | PASS | PASS | N/A | PASS | N/A | PASS | N/A | PASS |
| 14 | network | PASS | PASS | PASS | N/A | N/A (a room) | N/A | PASS | N/A | PASS |
| 15 | shell | PASS | PASS | PASS | N/A | N/A (a room) | N/A | PASS | N/A | PASS |
| 16 | core | PASS | PASS | PASS | N/A | N/A (a room) | N/A | PASS | N/A | PASS |

109 passed, 4 failed in GUARD-319's run. The 4 FAILs were the three wedges the guard found (rows 110-112), fixed since
by STUCK-320. None is a regression of a fixed note. No check disturbed the game, and no click had to be forced. LAMPS also asks that lamps are lit at night;
in chapters 6 and 7 the night's lamp glass is the same with and without `guard319=old`.

**Old against new, where behaviour changed** (each run narrowly, one browser at a time):

| Switch | Run | Old | New (the defaults) |
|---|---|---|---|
| `lamps315=old` | `CHAPTERS=2 ONLY=LAMPS` | FAIL: the square's two builder lights lit at noon (6 and 14.4) and two more, at (-116, 37.4) and (-44, 52.2); warm and globe glass glowing | PASS |
| `guard319=old` | `CHAPTERS=6 ONLY=LAMPS` | FAIL: the winch line's lamp glass at 0.45-0.54 at noon | PASS (chapters 6 and 7) |
| `harbour304=old` | `CHAPTERS=2 ONLY=TROUGH` | FAIL: 2 one-way edges at the trading house's south face | PASS |
| `stuck320=old` | `CHAPTERS=1,2,7,10 ONLY=STUCK` | FAIL x4: ch1 the 3 well wedges, ch2 and ch10 (-66.31, 14.11), ch7 (4336.73, -34.83) and (4331.24, -34.8) | PASS x4 |
| `walk298=old` | `CHAPTERS=2 ONLY=WALK` | PASS (20 s did not show the shake) | PASS. The guard here is `walk298.mjs`, not this check |
| `bank512=old` | `ONLY=BANK` (BANK-512, a check added after the table above) | FAIL x6: ch2, 8, 10, 11 Citadel 42 bank cells each (the asylum climb's 2.42 m worst); ch4, 5 the Desert 5 each; ch6, 7 the Hamalayi PASS (no bank there) | PASS x8 (ch2, 4-8, 10, 11); N/A x8 (a room, or an area with no terrain) |

**What the checks reach, and what they do not:**
- **EPICK** finds an objective star's thing in reach only in chapters 2, 4, 5 and 11. In chapter 11, the ranking alone
  would have picked wrong at 3 spots, and the facing pick took the right one at all of them.
  - Elsewhere the fixture's one star marks a way out of the area (the marker's `edge`), with nothing to press E on, or
    there is no star in the room.
  - The rows 1, 26 and 68 rest on their own suites.
- **LAMPS** and **TROUGH** run only in the open air (chapters 2-13). TROUGH is N/A where no brick has land a step up
  beyond it (chapters 3, 9, 12, 13). WALK needs at least 2 residents near him.
- **Chapters 10-13** have no campaign fixture. They are staged by the exp-* suites' flags:
  - chapter 11 at its start in Citadel, before the trip out;
  - chapter 12 after Tessa's opening lines.
- **The fixtures `base-13`, `base-14` and `base-15`** have no `exp` flag, so the game numbers them 10, 11 and 12 (the
  campaign without the expansion). The guard calls them chapters 14-16 by the expanded campaign's order. Chapters
  10-13 are the expansion.
- **STUCK** sweeps a 7 m patch round him and round up to 3 objective stars in the open air, and a room whole. It is not
  the full sweep of every area: `tests/stuck-sweep.mjs` stays the full one.

**SCENE (GEN-323, P-A), 3.12, on 0d4d613b + GEN-323:**
- SCENE PASSES in all 16 chapters. Part (a) is asked in every chapter. Part (b), the opening, is asked in chapters
  2-15; chapter 1 has no chapter before it, and chapter 16's fixture has no opening scene.
- It was re-proved on the first form of the check: chapters 2 and 14 FAIL with `QUERY=gen323=old`.
- In the same runs, chapter 7's **WALK FAILED** (`lh_mira`, a 28° swing at 18.7 s). It fails the same way under
  `gen323=old`, so it is on this head, not from GEN-323. By this table's own note, WALK alone proves nothing.
- Details: `docs/lba-maturity/GEN-323.md`.

**Resume:** `cd lba3 && SERVE=1 node tests/feedback-guard.mjs` (one browser; check `uptime` first).
