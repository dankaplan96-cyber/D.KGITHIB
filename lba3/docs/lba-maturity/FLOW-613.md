# FLOW-613: every chapter as clear as chapters 1 and 2, still a journey

Source of truth: the owner's design `docs/lba-maturity/QUEST-GUIDANCE.he.md` (Hebrew). The coordinator's brief adds
the owner's direction: "not too obvious ... at the level of LBA2 in terms of the journey; what needs to be done should
stand out more". Chapter numbers are the expanded campaign's (`story/index.js` NUMBER): 1 the well (`prologue.js`),
2 the project (`chapter1.js`), 3 Zeelich (`chapter2.js`), ... 14 the network (`network.js`), 15 the shell, 16 the core.

Evidence labels used below: **code** (read in the source), **auto** (automated runtime only: SwiftShader, headless
Chromium, the suite named), **human** (a person played it). No row here is **human** yet.

## 1. What a clear step is (the standard, from chapters 1 and 2 as built)

Read from `prologue.js`, `chapter1.js`, `openingsteps.js`, `base.js` (`goal`/`sub`/`star`/`starNpc`/`nudge`), `index.js`
(`wayStar`), `hud.js` (OBJ-613's panel and arrow), `inventory.js` (the journal).

1. **The objective names the goal, not the route.** One headline (`goal()`), and under it the open parts (`sub()`),
   each with a place word where the place is not the puzzle: "Lid key (water office)", "A rope (harbour)".
2. **A hidden prerequisite is its own line**, said by a person and kept in the objective or the journal: Mira wants
   proof (`pr_obj_proof`), Xil needs Doran's stamp (`pr_obj_doran`).
3. **The map's star is on the next destination**: a person (Mira, Zoé, Xil, Vesk), a building's door, an area. Away
   from its region, `wayStar` puts it on the travel stop that leads there.
4. **A person near the step says it again when asked**: Zoé in the yard, Gilbert at the lid, Arthur about Doran's bell.
5. **The world answers a reasonable try**: the tap knocks back behind the barrels and the near barrel rocks; a shove by
   hand gets "a knock with the ball might"; the lid squeaks at the hinge that gives.
6. **The prompt's verb is the line's verb** ("Try the tap" on the tap, "Kick" on the lid in Aggressive).

FLOW-613 adds the owner's rules on top of that (QUEST-GUIDANCE.he.md):

7. **The hand-off between quests**: a felt result, a reason to turn round, a landmark at the first junction, a response
   to a reasonable try. For each mandatory transition: "I saw ___; so I'll go to ___ and try ___".
8. **Help by the kind of stuck**: the goal (one journal line), the place (a known name, a sign, a map mark on request),
   which object (its look and its prompt; a local highlight on request), which button (at once), a failed try (the
   world says why), back after a week (the journal's last fact and direction).
9. **The notebook's one Hint button**: direction, then place or object, then a marked **Show solution**. The default
   screen stays clean.
10. **No nagging from time alone.** One offer to open the hint, only on evidence (the same thing tried again and again),
    paused in menus, talks, scenes and fights. Every voiced hint is also written.

## 2. The Hint (wave 1; `src/game/hint613.js`, on by default, `?flow613=old`)

- The journal's "Now" block (the objective at the top of the journal tab) has one button, **Hint** (key: Space; pad: Y,
  the same as the inventory's More). Press 1: a direction. Press 2: the place or the thing, and its mark (a star on the
  maps; for a thing in the yard, the opening's gold marker). Then a dashed **Show solution** button: the exact action.
- Content: each chapter's `hint()` (`base.js`, default null) for its steps; with none, a generic one built from what is
  already there: the objective's open step, then the map's star ("The gold star on your map (M) shows where") or "Ask
  the people around here", and as the solution the line of any `nudge()` whose stuck condition holds right now (so the
  29 nudge lines of chapters 4-16 are available on request at once, not only after their 25-150 s timers).
- Nothing is saved: the hint is keyed by its step (`id`); a new step starts from the top. Help is there at once after a
  load (no timer to sit out).
- The one offer: the same thing tried 3 times (a hand on it: `Story.interact`, a ball on it: `Story.ballHit`) with the
  step unchanged and no hint asked yet. A toast "Stuck? The journal (J) has a hint." once per step, waiting out talks,
  menus, scenes (`g.cine`), fades and fights (`g.inFight`). It never gives the hint itself.
- The timed nudges: unchanged in wave 1. From waves 3-5 (`nudgePolicy` in `hint613.js`, read by `base.js nudge()`),
  a nudge of chapters 5-16 no longer toasts after its time: its line is the Hint's solution while its condition holds,
  and the few whose condition is itself evidence (something tried and still not working) give the one offer instead.
  Kept as they were: the core fight's three (said mid-fight, P258), the well's lid kick and the bell's ball tip (keys,
  not answers). `?flow613c=old` (chapters 5-8) and `?flow613d=old` (9-16) restore the timed toasts.

## 3. The three examples of the design (wave 1)

"Before" is the branch head `acdae4042`; "after" this wave. Checked: **code** for all; **auto** as listed.

| Transition | Before | After | "I saw ___; so I'll go to ___ and try ___" | Checked |
|---|---|---|---|---|
| Home: which tap | A gold cone over the tap and a star on it from the step's first frame; the panel adds "where" after 15 s, Zoé shouts which tap at 35 s and again at 90 s | No cone, no drawn star, nothing on a timer. Zoé's first word gives the reason (as before). Asked, she says which one ("The brass tap, right here by me. The one with the bucket.") and the panel adds where; asked again, the cone and the star until the tap is tried. The journal's Hint: the reason, then the place (and the cone), then "Try the brass tap by the front door (E)". The tap's place stays for E's pick (a quiet star) | I saw the kitchen tap dry; so I'll go to the garden tap Zoé named and try it | code; auto `tutor-targets` R1.6-R1.8b |
| Home: which barrel | Cone and star on the near barrel from the first frame | The tap's knock answers from behind the near barrel, which rocks while its neighbours stay (already built, TUT-MYSTERY); Zoé names the joint. No cone or drawn star until asked (Zoé twice, or the Hint's place: "The near barrel at the house's corner..."); the solution "Throw the magic ball (F) at the near barrel" behind its own button | I saw that barrel jump when the tap knocked; so I'll go to it and knock it aside with the ball | code; auto `tutor-targets` R1.10-R1.10c, R3.1 |
| The well: lid, then rope | From the first look at the locked lid: "Get the lid key from Mira and a rope from Xil", a star on Xil at the harbour | Locked: "Get the lid key from Mira at the water office", the star on Mira (and the well). The rope comes up only after he has looked down the open well ("Too deep to jump... The harbour might have one."), asked Xil, or has the stamp or rope: "Find a rope at the harbour", the star named "Harbour"; Xil's name only once met. Hint: "too deep" / the quay / "Ask Xil at the harbour for a rope." With the rope in hand the hint and its mark are the well. The journal's "too deep" line only after he has looked (or asked Xil) | I saw the lid padlocked; so I'll go to Mira by the well and ask for the key. I looked down: too deep; so I'll go to the harbour and ask for a rope | code; auto `objhead613` O10, `flow613` W1-W9 |
| Five stations | Headline "Set Baldino's relays (n/5). Nearest left: the valve room on Citadel"; the panel's "Next:" the same station | Headline "Set Baldino's relays at the five stations (n/5)"; each row names the island, the place and the friend and is struck through when set; no station is picked by the headline or "Next:" (rows marked any-order, `hud.js`; the trailing travel row and the optional garden errand too, so "Next:" is not the optional errand either). Hint: "Any order..."; then the open stations' rows and the way between islands; no solution tier (each station's own task is found there). The stars on the open stations stay (destinations) | I saw 3/5 after a load; the list shows the bore and the dome open; so I'll take the glider to Desert Island | code; auto `objhead613` O6, `flow613` S1-S2 |

The owner's four decisions on wave 1 (10.12), built as wave **1b** (`?flow613a=old`: as wave 1):
1. The bucket under the garden tap, to read from the door (`story/hometap.js`): the spout reaches 0.34 m out instead of
   0.2 m, swung a little along the wall, and the bucket stands under its nozzle, off the wall on the path's side; bigger
   (0.31 m across), light tin, its brass bail standing up; 0.36 m clear of where he stands for the handle (his hand goes
   to the handle on top of the riser, which did not move). Same draws as before (the new tin replaces the old one in
   the merged standpipe). Pictures: `wave-1b.jpg` rows 2, 2b (a 2.6x crop) and 2c (his hand on the handle). Seen honestly: in the
   automated shot the bucket sits in the house's afternoon shadow and reads as a dark shape; it reads from the path, not
   from the doorstep's first frame (the exit camera faces away from the house). If that is not enough, the next step is
   the tap's place (PLACE-325) or the exit camera, not more paint: the owner's call.
2. The resident with the rope (`walkrounds.js`, `walkers.js`): Tobb gets one stop more on his round, at the square's
   edge toward the quay, carrying a coil of rope (two tori, one material), only while the well is dry (stage 0). A
   wordless clue; no line, no star. Draw cost: two meshes on one walker while he carries it (at most +2 draws; not
   measured). Picture: `wave-1b.jpg` row 4.
   He carries the coil rather than rolling it (rolling needs a new walk animation).
3. The yard's other steps (`story/openingsteps.js`, `tutorial.js`): the cupboard, the door, the Dino-Fly and the pipe
   join the tap and the barrels: no cone or drawn star until asked (Zoé, or the Hint's place). Each has a Hint
   (direction, place, solution) and an asked "where" line.
4. OBJ-613's arrow toward the nearest star and the panel's return after 20 s idle are gone (`hud.js`). The panel shows
   on a change for its 5 s and on request (the journal, the map), nothing on a timer. Picture: `wave-1b.jpg` row 5 (25 s
   standing still: before, the panel is back; after, a clean screen).

Wave 1 evidence (automated runtime only, SwiftShader; staged states, not played by a person):
- Pictures: `captures/flow613/wave-1.jpg` (before `?flow613=old` | after), the single shots in `captures/flow613/w1-before/`
  and `w1-after/` (`SERVE=1 node tools/flow613-shots.mjs before|after`, then `python3 tools/flow613-sheet.py 1`).
- `tests/flow613.mjs` (new): W1-W9, S1-S2, G1, O1-O2 PASS; under `QS='&flow613=old'` W0/S0 PASS.
- `tests/tutor-targets.mjs`: 30 passed, 1 failed; under `QUERY=flow613=old` 27 passed, 1 failed. The one failure, R1.13
  (a hand shove on the barrel takes the lane pipe's remark instead of the shove's word), fails the same on the branch
  head before this wave: not this wave's.
- `tests/objhead613.mjs`: 55 passed, 3 failed before the O3 fix below; the three O3 failures were the branch head's (they
  expected the lift's lines before LIFTGUIDE-613). O3 now follows `?liftguide=old` (wave 2 commit).
- `dialogue-check` PASS (Hebrew 100%), `module-parse` PASS.

## 4. Audit, chapters 3-16 (waves 2-5)

(Filled wave by wave: every step of the critical path, its flag, objective text, star, prompt, who re-hints, OK/GAP.
Read in code at the branch head; "star" is what `markers()` draws. Every row also has the journal's Hint: the generic
one (the open step, the star, the live nudge) unless "Hint" names a chapter's own.)

### Chapter 3, Zeelich (`chapter2.js`, `zeelift.js`) - wave 2

| Step (flag) | Objective | Star | Who re-hints | Verdict |
|---|---|---|---|---|
| arrive (`c2_started`) | "Ask Brel the docker at the bridge where Irsa's pump works are" (O2) | Brel | Brel, Oku | OK |
| the way given (`zt_brel`) | "Find Irsa's pump works: left at the mill, under the brass wheel on a mast" | none (the brass wheel is seen from the bridge) | Brel | OK (world landmark) |
| Kell met (`zt_kell`) | "Free the water cart: hook its chain from the lift's upper landing" + the lift's step lines (LIFTGUIDE-613) | was: the stair's foot or head, then the hook, the bell, the feed switch, the deck, the cart, the cock, one by one | Kell ("Stair's round the back"), Brel | GAP fixed: one star on the lift while away from it; at the lift, the step's thing keeps a quiet star (E's pick); its mark on request. Hint: reason, where, action per step |
| bench (`zt_irsa2`) | "Irsa's bench: test the strip"; dial row, crank row | Irsa until she has the strip | Irsa | GAP fixed: the dial row was ticked as soon as the dial reached the right setting (cycling the dial read the answer off the panel). Now ticked only by the test. Hint: the strip as a record, the dial and needle, then the setting (solution tier only) |
| back to Baldino (`zt_bench`) | "Tell Baldino what the bench showed" | (workshop) | Irsa | OK |
| parts (`c2_plan`) | O7 order lines (depot locker, Oku, the mill's top) | locker, Oku or the mill's top, the mills | Oku, Baldino | OK (each star is a building or a person) |
| build / key / mills / shield / Vesk / shaft | "Bring both parts to Baldino", "Brake the three mills (n/3)", "Open the platform shield", "Stop Vesk on the platform", "Check the bore's channel..." | the workshop door; each mill's brake; the console | Baldino, Oku | OK (the mills are three landmarks, the stars are destinations) |
| Zoé's segment (`c2_zoeStart`) | "Zoé: broadcast the warning from the lighthouse" + the keeper's marks (n/3) | none | the radio | OK (one room) |

### Chapter 4, Desert Island (`dig.js`, `digtest.js`) - wave 2

| Step (flag) | Objective | Star | Who re-hints | Verdict |
|---|---|---|---|---|
| arrive (`c4_started`) | "Ask Mother Tarra in Kesh about the sacked professor" (O4) | Tarra | Brosk, Sani | OK |
| the pump (`c4_pumpTask`) | "Restart the wind-pump" + "Find the gear that grinds" once he has listened or heard Sani | the pump | Sani ("Two gears clack. One grinds"), the Listen beat (PX-613C) | OK; Hint added (watch it in a gust; one stays put and spits sand; then the middle gear) |
| the leak (`c4_gear1`) | "Stop the leak in the pipe" | was: on the joint | Tarra | GAP fixed: the star stays on the pump (the spray shows the joint); the joint keeps a quiet star. Hint: the basin dry, the low joint, push it home |
| Tarra, Hesk, rope (`c4_pump`, `c4_trust`) | "Talk to Mother Tarra"; "Find Ilka's camp under the north mesa" + Hesk / the rope from the pier | Tarra; Hesk; the rope on the pier | Hesk | OK (the rope is the pier's only one) |
| notebook (`c4_ilka`) | "Slip into the research post during a sandstorm..." / "Search the office desk..." | the post's door; inside, the desk | Ilka | OK (the storm is the hidden prerequisite, in the headline: O11) |
| bore test (`dt_*`) | "Help Dallan with the bore test" + "Pull the cutoff when the drill needle touches red" | the test stand's board | Dallan | OK (the line teaches the mechanism, not a setting) |
| the dig (`c4_notebook` to `c4_seals3`) | "Open the dig and reach the bottom", "Open the temple door's seals (n/3)" + "A cold disc shuts the others" after a cold hit | the gate; the dig; the carving (a clue to read) | the notebook, the carving | OK (the cold line only on evidence) |
| temple (`c4_seals3`) | "Enter the Temple of Bù" / "Read the great carving" | the door; inside, the carving | - | OK |

### Chapters 5-8 (`steam.js`, `pass.js`, `observatory.js` + `ventring.js`, `evacuation.js`) - wave 3

The one gap these chapters share: eleven hint toasts that came after a time alone (25-150 s at the spot, nothing tried).
Under the design each line stays, as the Hint's solution while its condition holds (`hint613.js` generic hint), and no
longer pops up by itself (`nudgePolicy`, `base.js nudge()`; `?flow613c=old`: as before). The one offer comes only from
tries, as everywhere (three balls at the tree, three pulls of the dry lever: `Story.ballHit` / `interact`), never from a
timer (the owner, 10.12: "help comes on request or after 3 tries"). Key tips and the core fight's instructions (chapter
16) are not touched.

| Step (flag) | Objective | Star | Who re-hints | Verdict |
|---|---|---|---|---|
| 5: the condenser hall (`c5_planned`, jar, shovel) | "Get into FunFrock's condenser hall" + jar / shovel rows | the hall's door; Brosk; the oasis edge (the pour spot once he has said so) | Brosk, Tarra | OK |
| 5: the valves (`c5_dug`) | "Route the steam through the condensers" + "Read the diagram" | the bore valve | the diagram | GAP fixed: "the needle over each valve" (45 s) and "never down to the aquifer" (100 s) toasted on time; now Hint-only |
| 5: relief, out, Kesh, Hesk | "Open the test bore's relief valve at the post" / "Get out of the post!" / "Go back to Kesh" / "Ask Hesk..." | the board; Tarra; Hesk | Dallan, Tarra | OK |
| 5: the hangar hatch (`c5_glider`) | "Open the hangar roof hatch" | the ruins' door | Hesk | GAP fixed: at 50 s "Not for the ball" and at 120 s "Two red switches... one good throw" (the answer) toasted on time; now Hint-only |
| 6: the gorge (`c6_started`) | "Cross the gorge" | the tree | his line when the tree rocks back | GAP fixed: "An old pole props the tree" toasted 40 s after a rock; now Hint-only (three balls at the tree: the one offer). Hint added: the tree, the pole under it, then the ball |
| 6: Lhar, heat, fuse, kite, thaw (3.5 s), winch, mites, platform | as written | Yorna, Pim, the kite, the heat post, the winch, the pad, the gate | Yorna, Pim | OK (the kite's star is the place Pim names) |
| 7: ridge, mirrors, telescope, drone | "Climb the ridge...", "Carry both suns' light to the crystal", "Turn the telescope", "Destroy the heavy drone at the vent" | the observatory door; the vent | Sefa, the keeper | OK |
| 7: the seal (`c7_sealSeen`) | "Turn the seal's arrow to where the steam pushes" (the ring) / the discs | the vent | the kicks themselves (the snow jumps along the live groove) | GAP fixed: "watch the grooves" (45 s), "turn the arrow to the groove where the snow jumps" (90 s) and the discs' two toasted on time; now Hint-only. The ring already ignores mashing |
| 8: home, Gilbert, shelters (`c8_*`) | "Open the shelters: start by asking Gilbert..." + rows | people and doors (Gilbert, Mira, Pippa, the lever, the depot) | Gilbert, Zoé | OK (each star a person or a door) |
| 8: the fortress cistern (`c8_dry`) | + "Fill the cistern with the hand pump (n/3)" | the hand pump (after his own line on seeing it) | his line | GAP fixed: "That old hand pump still has its handle" toasted 30 s after the dry lever; now Hint-only (the lever pulled three times: the one offer) |
| 8: the depot gap (`c8_gap`) | + "Someone small could slip in and lift the bar" | Lulu | the row | GAP fixed: "Tim and Lulu could fit through that gap" toasted at 45 s; now Hint-only (the row says it). Its own Hint near the depot (the bar inside, someone smaller, then the line); near the fortress the generic hint no longer borrows the depot's line for the fortress's step (`hintNudges`) |
| 8: Zoé's farms, the lighthouse, the control room, the ship | as written | each family, the lighthouse, the control room, the pad | Zoé | OK |

### Chapters 9-16 - waves 4-5 (read: every star and every timed nudge; the objective lines read where a star or a
nudge raised a question, not step by step)

| Chapter | Stars | Timed nudges | Verdict |
|---|---|---|---|
| 9 council (`council.js`) | the workshop door; Nara, Oku, the mills; the council door | none | OK (people and doors) |
| 10 throttle (`throttle.js`) | the water office door, the Project office door, the fortress shelter | "Turn a wheel just as the needles jump" (45 s while the line hammers) | GAP fixed: Hint-only (`?flow613d=old`) |
| 11 Ballastra (`ballastra.js`) | Doran, the pad, the district's way-out stars, Tessa, her shed, the tunnel hatch; **the kiln's and the sea's latches** | the latch "a target for the ball" (60 s), the bypass wheel "gives to a blow" (45 s), the pawl "look up the pier wall" (40 s) | nudges: GAP fixed, Hint-only. The two latch stars (FIX-195) point at the thing the ball must find: LEFT, for the owner (a star on the place, the latch by request, as the lift's, is the same change; not done without a look at those scenes) |
| 12-13 the House of Balances, the Cradles (`balances.js`) | the house, the gardens, the cradles' terraces | the book "says it failed. Tell Fennick" (50 s), the bands (70 s), the card "Jory's is J-17" (60 s, the answer), the flood bell (90 s) | GAP fixed: Hint-only |
| 14 network (`network.js`, `netline.js`) | the open stations (destinations); the thread's own | the valve room's two (60 s, 150 s: the answer) | the stations: wave 1. Nudges: GAP fixed, Hint-only |
| 15 shell (`chapter3.js` Chapter3, `answer.js`) | the shaft's top, each room's door; in the deep room the diagram (a thing to read), then the cooling door | the damper's knock "two" (60 s), the mirror "stand on the plate and throw" (45 s, the answer), the drain (35 s after a turn), a red relay lamp left in a hall (45 s; `relays.js` H-1) | GAP fixed: Hint-only |
| 16 core (`chapter3.js` ChapterCore) | as 15's, then the core | the fight's pylons (40 s), bleed (10 s), coil (25 s), the allies' feeds at the deck ring (45 s; `relays.js` H-2) | KEPT on their timers (P258: the tester asked mid-fight; a fight is no time to open the journal). For the owner: still timed |
| epilogue / postgame | the home's door | none | OK |

## 5. Evidence, waves 2, 1b and 3-5

All automated runtime only (SwiftShader), staged states; nothing here was played by a person. "Code" = read in code;
"auto" = a suite in the browser harness.

| Change | Checked |
|---|---|
| Lift: one star from afar, the step's thing quiet near it, its mark on request | code; auto `flow613` L1-L4 (old: L0) |
| Bench: the dial row ticked only by the test | code; auto `flow613` B1-B2 (old: B0) |
| Pump: the star on the pump while it leaks, the joint quiet | code; auto `flow613` P1-P2 (old: P0) |
| Stations: the optional errand never "Next:" | code; auto `flow613` S1; picture `wave-2.jpg` row 0 |
| 1b bucket | code; picture `wave-1b.jpg` rows 2, 2b (2b: row 2 cropped by hand, box 690,370-930,505 of 1280x720, scaled 2.6x; not judged by a person) |
| 1b Tobb's rope | code; picture `wave-1b.jpg` row 4 (Tobb carrying the coil at 12 s) |
| 1b cupboard, door, Dino-Fly, pipe by request | code; auto `tutor-targets` R1.1b, R1.6, R1.9b, R1.15 |
| 1b no arrow, no idle return | code; auto `obj613` (6/6; 7/7 with `flow613a=old`); picture `wave-1b.jpg` row 5 |
| 5-8 nudges Hint-only; the offer only from tries | code; auto `flow613` N1-N4, N3b (old: N0 x2, the toasts as before); pictures `wave-3.jpg` |
| 8 the depot's own Hint, not borrowed by the fortress's step | code; auto `flow613` N2, N2b |
| 9-16 nudges Hint-only; the fight's kept | code (every nudge id read); auto `flow613` N5 (staged: the real `nudge()` with the dam's wheels and the fight's pylons held stuck 50 s; old: N0 under `flow613d=old`) |

Suites (the final tree of this batch unless dated; rebased on `8f009ef14`):
- `SERVE=1 node tests/flow613.mjs` 30/30; `QS='&flow613b=old&flow613c=old&flow613d=old'` 21/21 (final tree).
- `tutor-targets` 31/32 (final tree); 30/31 with `QUERY=flow613a=old` (before the rebase and the spout's last move): R1.13
  (a hand shove on the barrel) fails the same at the baseline `acdae4042`.
- `walkers` 38/38 (final tree: Tobb's new stop); `place-logic` (report only, `SHOTS=0`): no finding on the garden
  standpipe.
- `obj613` 6/6, with `flow613a=old` 7/7; `objhead613` 58/58 (before the rebase; nothing they read changed since).
- `bleed-hint` PASS (node; it failed since wave 1, see row 301).
- `feedback-guard`: `CHAPTERS=1,6,8` 31/31 (final tree). Before the rebase and the last `hint613.js` / `evacuation.js`
  changes: `CHAPTERS=1,3,4,5,6,7,8` all PASS but ch07 WALK (Tam's turn, a row that varies run to run: rows 177, 250);
  `CHAPTERS=2,8,9,10,11,12,13,14,15,16` 96 passed, 2 failed, both chapter 10: WALK (Tilde's turn; passed on the two
  re-runs) and TALKVIEW (Brix behind Citadel's merged town at the talk camera), which fails the same under
  `QUERY=flow613=old` (`CHAPTERS=10`, run twice): not this work's.
- `dialogue-check` PASS (Hebrew 100%), `module-parse` PASS (final tree).

Open for the owner:
- Still on a timer (left as they were; say if they go too): the core fight's pylons (40 s), bleed valve (10 s), coil
  (25 s) and the allies' feeds at the deck ring (45 s), all said mid-fight (P258); the well's lid kick (30 s) and the
  harbour bell's ball tip (35 s), well 71's ball tip (22 s): key tips, not answers.
- The bucket reads from the path, not from the door's first frame (the exit camera faces away from the house) and sits
  in the house's shadow in the automated shot. Next would be the tap's place or the exit camera, not more paint.
- Tobb carries the rope; he does not roll it.
- Opening the journal early counts as the inventory lesson done (the tutorial's own rule, not changed).
- Ballastra's two latch stars (FIX-195): code in `c6343aeef` (wave 6, `?flow613e=old`) puts the map star on the gate's
  place and the latch only on request; not run in the browser (wave 6 was cut to the lamp-room hotfix). Still open.
- The per-task Hint in chapters with parallel tasks (8's town tasks and farms, 9's stamps, 14's stations): code in
  `c6343aeef` ("About: ...", "Other task"); not run in the browser. Still open, as are chapter 14's dials in the close-up
  and the lighthouse's three-tier Hint (chapter 14's cabinet shows the new faces and numerals, it shares the prop).

## 6. Wave 6: the lamp-room hotfix (chapter 3; DIALS-613, CLOSEUP-613; `?dials613=old`)

The owner, 11.12, stuck in chapter 3's lamp room (Zoé's segment, `chapter2.js`, PUZZLES-207): every window showed the
same sky, dials 1/2/3 could not be told apart, dial 1 half behind the lens, Zoé's stand in the way, the dials too small
to aim at. His rules for every puzzle: `PUZZLE-CLARITY.he.md` (A-I). The fix, all behind `?dials613=old`:
- **A, B (the clue drawn, numbered):** each marked window carries a framed picture at stroke height: a big sun over the
  horizon with I, big waves with II, a big star with III (`dials613.js windowCanvas`, `interiors.js` keeper marks).
- **B, C (the device shows itself):** a big numeral 1/2/3 over each dial; each face painted with sun, wave and star where
  the needle points, the needle short so the picture shows (`dials613.js dialFaceCanvas`, `props.js transmitterCabinet`).
- **D (the close-up):** E at any dial opens `closeup613.js`: the goal on top, "Window 1 = dial 1 ..." under it, the three
  dials large and numbered, the windows read so far beside them, the controls at the bottom (arrows / d-pad pick, E / A
  turns, Esc / B closes; touch: tap a dial, the X). Each turn moves the needle there and on the real dial. All three
  right: Broadcast is offered and selected. Nothing timed, nothing new saved (the dials as before).
- **E (reachable), partly:** the room's default spot for Zoé (`npcSpots.zoe`, used when she is not the one playing) is
  off the microphone's side, as chapter 14's LIGHT_CAST. Measured (the test's walker, from the stair top): dial 1 in
  4.6 m / 3.7 s and dial 2 in 5.0 m / 5.1 s, both round the west side (the east gap between the lens and the stair
  well is too narrow to pass); dial 3 was not reached on foot (stuck at the cabinet's end). E at dial 1 or 2 opens the
  close-up, which turns all three, so no dial needs to be reached by itself. Still open: the room's ring layout.
- **F (the last step):** once the dials are right the objective adds "Now press Broadcast at the microphone"; the
  microphone works as before.
- **G (the Hint):** in the lamp room, three tiers: the call broke off at "the old keeper"; the windows' strokes, the
  dials, the microphone; the exact setting by left / middle / right dial and rim colour, then Broadcast.
- Zoé reading a mark says it plainly: "One stroke: the sunrise. So dial one is the sun." (3 lines, Hebrew twins,
  `dub-lines.json` entries; not recorded yet). In the close-up her dial word is a caption, not spoken.
- `closeup613.js` is generic (a device definition in, an overlay out; the header lists the fields) for the audit of the
  other devices. Dial left/right as seen at the cabinet: code-only (the cabinet's local offsets).

Evidence (automated runtime only (SwiftShader), staged at Zoé's segment): `SERVE=1 node tests/dials613.mjs`; pictures
`captures/flow613/d613-*.jpg` from the play camera, sheet `captures/flow613/wave-6.jpg`. Results: 9/10 on the first run (the old switch included: E turns at once, no close-up); 7/8 on the re-run after two fixes (`OLD=0`: the window panel's line had been commented out by mistake; the close-up's clue column ran off screen). The FAIL in both: the walk to dial 3 (see E). Judged by eye from the play camera (rule I): the close-up reads plainly; in the room only window III's panel reads clearly (above the lens), I and II are small beside the cabinet and desk, and the numerals over the dials do not read at the room's camera distance. Still open.

Wave 6f (11.12): the per-task Hints of chapters 8, 9 and 14 and Ballastra's latches, checked in staged states and on by default (`FLOW613F` follows `FLOW613E`; `?flow613f=old` turns them off). Three things were fixed. First, chapter 11's kiln-gate star stood 0.9 m from the tunnel hatch, so walking onto it took him down the hatch; the star is now 3.1 m clear (`ballastra.js latchPlace`). Second, chapter 9's rows had no `atRoom`, so the stamp he stood by was never picked; the first open stamp was. Third, chapter 8's Hint opened on the nearest task (Mira) while the headline said "start with Gilbert"; Gilbert now leads unless he is at another task (`pickRow` lead). Chapter 14's valve line "each valve lifts two needles" was wrong (valve IV lifts one), so it now says "watch which needles each valve lifts", and the solution names the plates I-IV. Five solutions were also done through staged calls to the game's own interact or ballHit, not player input, and were accepted: the pump x3 then the lever, the brakes, valves I-III, the dial code, and the latches x2 and x1. The others were checked against the code only: the depot wheel by ball, the bore relay and the dome's relay and scope. The talk steps were read, not run. `?flow613f=old` was run once in a scratch harness: chapter 14 shows the any-order list, chapters 9 and 11 the generic hint. Results: `SERVE=1 node tests/flow613.mjs` 46/46 (F1-F15 new; S2 and N2b moved to the new behaviour); `CHAPTERS=8,9,11,14 SERVE=1 node tests/feedback-guard.mjs` PASS; sheet `captures/flow613/wave-6f.jpg`. Automated runtime only (SwiftShader). Open: staged without its opening, chapter 9 needed the council room's area built for Nara and Oku to appear (code-only question: is it always built by then in play?).

## 7. Wave 7: chapters 3-16 made as clear as 1-2 (FLOW-1512, `?flow1512=old`)

The owner, 15.12: every chapter from 3 to 16 as clear as chapters 1 and 2, the puzzle rules (`PUZZLE-CLARITY.he.md`
A-K) on every puzzle, still a journey ("not too obvious, but what has to be done should stand out more"). Read for this
wave: sections 4-6 above, `PUZZLE-CLARITY.he.md`, `CLOSEUP-INVENTORY.he.md`, `QUEST-GUIDANCE.he.md`, `world-polish.md`,
each chapter's `hint()` and timed nudges, and `tests/campaign-thread.mjs` B. The chapters' numbers are `story/index.js`
NUMBER (pass 6, evacuation 8, the Shell 15, the Core 16).

### What was still not clear, ranked (code and doc reading; the tests below confirm the fixed ones)

Blockers (a step whose way is only in a sound, or whose Hint never says what to do):
1. **Ch 16, the last act's lock** (`answer.js`): "lift the bar in the stillness after her two" was heard only; the bar
   never moved on a knock and the Hint was the generic "ask the people around here". **Fixed** for the Hint. The bar now
   jolts on every knock (measured: 0.25 rad at the peak), but at the play camera that jolt does not read in a still
   frame (sheet, last row), so the seen cue is **not shown to work**; the place line does not claim it.
2. **Ch 16, the branch's cock**: her two knocks kicked the cock back without a sign (it jolted on the shell's three only),
   so a turn in her two looked like a dead control. Generic Hint. **Fixed.**
3. **Ch 15, the deep room** (`chapter3.js`, `answer.js`): the diagram, the hoisted stair (a ball at the orange ring), the
   steam (her answer at the damper, the knocker) and the valves had the open step and a star; the solution showed only
   while a timed nudge's stuck condition held (rule G). **Fixed.** The galleries' pillars and mirror: the same. **Fixed.**
   Each hall's relay (`relays.js` H-1; the far door refuses him without one): the generic hint, the bracket never named.
   **Fixed** (once the hall's puzzle is done; the bracket only in the solution, no star: the brackets are the puzzle).
4. **Ch 8, the lane's culvert cock** (`laneline.js`): the "in the rest after the third kick" rule only in a nudge. **Fixed.**
5. **Ch 6, the rope lift's trips and the upper brake** (`passline.js`): the gauge rule only in the objective line, no
   solution tier. **Fixed.**
Confusion:
- **Ch 3, Irsa's bench** (`zeelift.js`): E at the crank opened the close-up with the dial picked (`closeup613.js` clamps
  the opening pick to the parts; Crank is the action after them), so E there turned the dial instead of cranking. The
  close-up shows what is picked, so this confused rather than blocked. It is what B8/B9 had been catching since
  CLOSEUP-613. **Fixed.** No other `openCloseup` caller asks to open on its action (code reading of the 14 calls), so the
  clamp in the shared `closeup613.js` is left as it is. B1 (the star not at the stair's foot) was a stale test: FLOW-613
  wave 2 moved that star on purpose. **Test repaired, no game change.**

Confusion (left, next wave):
- Ch 16's fight tips stay timed (the owner's call, P258).
- Ch 3's lamp room: dial 3 not reached on foot, the room's numerals small at the play camera (section 6; geometry in
  the world-art files, not touched here).
- Ch 7 (telescope, shutter), ch 9 (the network's steps), ch 10 (the hold, the crate), ch 12-13 (the House, the Cradles):
  steps still on the generic hint (rule G).
- Ch 15's shaft: the objective still lists the crew's optional test receiver (rule K); the Hint now skips it.
- Ch 15's deep room: the objective's sub-list has no line for the valves, so while the valves are the step its open
  line is the relay while the Hint (and the headline, "Open the jammed shutter") say the valves.
- Ch 15's galleries: from the start shelf's bracket a relay sees both doors (chapter3 H-1, GG where GR was meant), so
  that hall's relay may need no thought; geometry (`underground.js`), not touched.
- Ch 16's lock: the bar's jolt is measured but too small to read at the play camera (see the fixes).
- Not re-read in this wave: chapters 4, 5, 11 and 14 (their steps got their own Hints in waves 2, 3 and 6f, sections 4
  and 6 above); chapters 1-2 are the standard.

Polish (left): `CLOSEUP-INVENTORY.he.md` wave 2's one-press and timed devices (a close-up adds nothing to the lane's cock
or the core's branch and lock, whose clue is timing: recommended "not needed"); ch 6's 3.5 s thaw timer.

### The fixes (all behind `?flow1512=old`; `FLOW1512` in `hint613.js` follows `FLOW613`)

- `hint613.js`: the switch. No new saved flags: every Hint reads the flags the chapters already save, so old saves load
  where they were.
- Ch 6, `passline.js hint1512()` + `pass.js hint()`: the trips (why: three kicks and a rest; where: the gauge by the
  winch, marked; how: board, wait for green, crank), then the upper brake (marked). Not while the sword and rope steps
  of the chapter are open (their own Hints stand).
- Ch 8, `laneline.js hint1512()` + `evacuation.js hint()`: the float gate; the pump room (marked on the kiosk outdoors,
  on the culvert inside); look at the pipe, then turn the cock in the rest after the third kick.
- Ch 15, `chapter3.js hint()` + `answer.js hint1512()`: the shaft (the way on), the diagram, the stair (the ball at the
  ring, marked), the damper, the knocker, the valves (the first wrong one marked, B first), the pillars, the mirror
  (the plate marked), then each hall's relay (the catwalk's east post; the bracket by the old arch).
- Ch 16, `answer.js`: the Hint for the branch, the lock and the signal (marked each), and two cues in the knock loop:
  the cock jolts on her two as on the shell's three (`C.branch.kick()`), and while the lock is the step its bar jolts on
  every knock (`C.lock.slam()`), still once it is lifted. Rule A, partly: the bar's jolt is small at the play camera (see
  the evidence); a bigger, readable movement belongs to `underground.js` (world geometry, not touched here).
- Ch 3, `zeelift.js benchCloseup`: opened at the crank, Crank is picked.
- Texts: 48 `f1512_*` keys in `text/flow613.js`, Hebrew twins in `text/he/flow613.js`, `node tools/he-bundle.mjs` run.
  No spoken line changed.

### Evidence (automated runtime only (SwiftShader); staged states, nobody has played them)

`SERVE=1 node tests/flow1512.mjs` (and `QS='&flow1512=old'`): W ch 6, L ch 8, D and G ch 15, C ch 16, Z ch 3. Each case
sets the step's flags, enters the room (`G.enterRoom`), opens the journal by I and Tab, presses Space twice and clicks
"Show solution". C counts the cock's and the bar's jolt calls over two knock cycles and reads the bar's tilt stepping
0.05 s at a time; Z opens the bench's close-up by the thread's own call for the crank's prompt. Sheet:
`captures/flow-1512/sheet.jpg` (old left, new right; frames in `captures/flow-1512/old|new/`).

Results (the final source): flow1512 18/0 (W1-2, L1-2, D1-5, G1-2, C1-5, Z1); with `?flow1512=old` 8/0 (W0, L0, D0, G0,
C0, C5, Z0: the generic hint, the cock jolting on the shell's three only, the bar level, the dial picked at the crank).
The bar: level in the stillness, -0.249 rad 0.125 s after her first knock (old: 0 at both). The old side's valves
step showed the steam's stale nudge ("Knock two at the fitters' knocker") as its solution (sheet, row 3).
campaign-thread B 11/0 on both sides (before: 8/3, B1, B8, B9; on the new side B8 now cranks with the pick the close-up
opens on, on the old side it picks Crank as a player would); flow613 45/0 (wave 6f recorded 46 checks; the suite now has
45, not changed here); chapter8 22/0; closeup613w2 18/0; campaign-thread O 8/0; feedback-guard `CHAPTERS=8,15,16` 26/0,
`CHAPTERS=3,6` 22/0 and `CHAPTERS=3,15` 17/0; module-parse and dialogue-check PASS.

Failing, and failing the same with `?flow1512=old` (the baseline commit itself was not run): campaign-thread P1 (the cock
turned at 3.45-3.55 s of the knock clock is not kicked back; P 3/1), chapter3 H-1 (the galleries' start-shelf bracket
shows GG, not GR: from there a relay now sees both doors; chapter3 59/1), campaign-thread I1 twice (I 12/2). chapter6
25/1: its "first trip" check wants "between the kicks" in the objective, which OBJ-HEAD-613 replaced (code reading; the
old side not run).

## 8. Wave 8: the rest of section 7's "left" list (FLOW-1612, `?flow1612=old`)

The coordinator's order, 16.12: section 7's "left" list from the top. (1) The steps of chapters 7, 9, 10, 12 and 13 still
on the generic hint: each its own three tiers. (2) Ch 15: the shaft's objective and the deep room's open line agree with
the Hint (rule K). (3) Chapters 4, 5, 11 and 14 re-read against the rules; only what is clearly unclear fixed. (4) If
time allows: the timed devices' close-ups marked "not needed"; ch 16's lock bar jolt readable at the play camera.
Baseline: `ccr-c1c2c4b9-dep6ed` at 0741f52b2. Chapter numbers as section 7.

### What was still not clear, ranked (code reading, then confirmed by the staged table of `tests/flow1612.mjs`)

On the old side the table stages 70 steps of chapters 4, 5, 7, 9, 10, 11, 12, 13 and 14 (`TABLE=1`): all 70 fall to the
generic hint, and 60 of them have no solution tier at all (the generic hint's solution is a timed nudge's line, and only
while its stuck condition holds).

1. **Ch 15, the deep room** (rule K, misleading): with the steam past, the objective's first open line was the relay
   ("Set a relay where it sees both doors") while the headline and the Hint said the valves; the objective had no valves
   line. **Fixed.**
2. **Ch 4, the temple door's discs**: a cold disc shuts every open seal; the rule was only in Ilka's second word and the
   third cold toast; the generic hint's id carried the count, so each seal reset its level. **Fixed.**
3. **Counters in a step's id** (the level lost at each try): ch 10's valve room (bleeds; no solution after the first),
   ch 13's rota (the warmth's %), ch 11's silt at Dunn's door. **Fixed** (one id per step).
4. **Steps with no solution tier** (rule G): ch 5 the four valves and the hangar's hatch; ch 11 the lift, the gauges,
   the tap, the bypass and the tap shut, the gardens' gate, the spill gate (chain, pawl, wheel), Dunn's door; ch 7 the
   shutter, Sefa, the ridge, the keeper, the ice, the mirrors, the setting and its reading, the telescope, the drone, the
   seal and its ring, the way home; ch 9 the archive's cabinet and key, Brum, the lane, the bench and the isolator, the
   stop, the compare, the service door, the order, Kell, the ride; ch 10 the office, the hammer, Gilbert, the register,
   the crates, the take, the fit, the hold; ch 12 Fennick, the book, the bench, the show, the rig, the bands; ch 13 the
   hall, the card, the ledger, bay 2, Oren, the ring, the lever, the bell, the hands, Tessa; ch 14 the code line's joint
   (the rest after the fourth knock). **Fixed.**
5. **Ch 15, the shaft** (rule K): the objective listed the crew's optional test receiver. **Fixed** (the receiver still
   answers a ball; it is optional and no longer a line).
6. **Ch 4, the dig's gate**: the generic hint, the code only in the notebook. **Fixed**, only once the keypad is live: in a
   game with the bore test (`dt_v`) the keypad is dark from the notebook until the carbon is torn off, and the Hint does
   not say "press 4, 1, 7" then.
7. **Ch 16, the lock's bar**: its jolt does not read at the play camera. **Tried and reverted** (see the fixes).
8. Polish: `CLOSEUP-INVENTORY.he.md`, the lane's cock (ch 8) and the last act's branch and lock: a close-up adds nothing
   to a clue that is timing against live knocks, and it would stop the world. **Marked "not needed".**

Re-read and left as they are (code reading; not staged in this wave's table): ch 4's pump (wave 2) and its storm, rope
and Ilka steps (a person or a place, the star says where); ch 5's hall, jar and shovel (P205's own ladder); ch 11's
latches (wave 6) and its talks; ch 14's five stations and Irsa's step (wave 6, each station with a solution).

### The fixes (all behind `?flow1612=old`; `FLOW1612` in `hint613.js` follows `FLOW613`)

- `hint613.js`: the switch. No new saved flags: every Hint reads flags the chapters already save. No spoken line added.
- Each Hint is `{id, dir, place, sol, mark}`, its id stable through the step (no counter), its mark on the thing when he
  is in its room (else the step's star), its solution the action in the player's keys:
  - ch 4 `dig.js hint1612()`: the gate (only with the keypad live: `test.gateDark()`, `test.objective4()`), the way
    down, the seals (the first, middle and last disc: `desert.js` SLOTS seal, cold, seal, cold, seal).
  - ch 5 `steam.js hint()`: the valves (1, 3 and 4 open, 2 shut: `GOOD`; marks the diagram unread, then the first wrong
    valve), the hatch (the red switch over the glider). Its four nudges kept off other steps' generic hint (`hintNudges`).
  - ch 7 `observatory.js hint()`; ch 9 `cnline.js hint1612()` through `council.js hint()`; ch 10 `throttle.js hint()`;
    ch 12-13 `balances.js` Balances and Cradles `hint()`; ch 11 `ballastra.js hint1612()` (wave 6's latches first,
    `latchHint()`); ch 14 `netline.js hint1612()` through `network.js hint()`.
  - Ch 11's gardens' gate: the direction says what for (gardens and kiln both), not the positions: the game's own ladder
    keeps "gardens open, kiln half, sea shut" for its third rung; the positions are in the solution.
- Ch 15: `answer.js` (the shaft's receiver line off) and `answer.js` / `chapter3.js` (the deep room's objective gets
  "Set the valves as the diagram shows" once the steam is past, before the relay's line).
- Ch 16's lock: a 0.6 rad jolt (from 0.25) was tried in `underground.js`. Measured at the play camera with him at the
  grip, the bar's tip moved 2.3 px on screen (0.9 px at 0.25 rad). Why so little is not established (the view along
  the bar's swing, or the hinge's axis: `rotation.x` on a group also turned by `rotation.y`; not checked). Reverted;
  `underground.js` is not changed. A jolt that reads needs that cause found first (left).
- Texts: 192 `f1612_*` keys in `text/flow613.js`, Hebrew twins in `text/he/flow613.js`, `node tools/he-bundle.mjs` run.

### Evidence (automated runtime only (SwiftShader); staged states, nobody has played them)

`SERVE=1 node tests/flow1612.mjs` (and `QS='&flow1612=old'`; `TABLE=1` prints each staged step's objective and Hint,
`SHOTS=1` writes the journal frames). The table stages 80 states of chapters 4, 5, 7, 9, 10, 11, 12, 13, 14 and 15
(70 steps judged by A1-A2, three dark-keypad and bore-test states of ch 4, seven of ch 15) by their flags and room,
and reads the objective and the Hint the journal would show. Checks: A1-A3 (no staged step on the
generic hint; each has a direction, a place and a solution; all text resolved), A4-A5 and R1 (one id while a counter
climbs: the bleeds, the silt, the warmth), A6 (ch 11's water: the open line and the direction agree), A7 (ch 4 with the
bore test: no keypad Hint while it is dark), A8 (ch 14's joint), K1-K4 (ch 15: the shaft has no receiver line and the
receiver still answers a ball; the deep room's open line names the Hint's step at every step), S1-S6 (each solution
applied through the game's own calls does the thing: the mirrors light the crystal, the bands pass the rig, two turns
set the band, the valves route the steam, the three crusted discs open the door, the weight in the middle and the
latch level the lift), J1 (the journal opened by I and Tab, Space twice, "Show solution": direction, then place, then
solution). Sheet: `captures/flow-1612/sheet.jpg` (old left, new right; frames in `captures/flow-1612/old|new/`;
`tools/flow1612-sheet.py`).

Results (the final source): flow1612 21/0; with `?flow1612=old` 7/0 (A0: all 70 staged steps of chapters 4-14 on the
generic hint, 60 with no solution; A0b, A0c, R0: the id changes with the counter; K0: the receiver listed, the relay
the open line while the Hint says the valves). The lock's bar (logged, not judged): -0.238 rad at a knock's peak, its
tip 0.9 px on screen; with the tried 0.6 rad, -0.571 rad and 2.3 px. module-parse PASS, dialogue-check PASS (Hebrew
8986 of 8986). flow1512 18/0, flow613 45/0. campaign-thread E 7/0, G 5/0, M 9/0, N 4/0 on both sides, O 8/0 (N's C21 now asks for no receiver line in the
shaft's objective, and for it with `QUERY=flow1612=old`: `tests/campaign-thread.mjs`); wave1 25/0; chapter3 59/1 (H-1, the
start shelf's bracket, known since wave 7); D 7/2 (D7, D8), K 10/1 (K2)
and P 3/1 (P1): D7, D8 and K2 fail the same with `QUERY=flow1612=old` (D7 picks the keypad's old menu, which the
keypad's close-up replaced in CLOSEUP-613 wave 1: code reading; D8 follows from it); P1 failed the same on both sides in wave 7 (section 7; not re-run with the switch here).
feedback-guard `CHAPTERS=4,5,7,9,10,11,12,13,14,15,16` 110/1: ch09 TALKVIEW (zr_tuppa hidden by a Zeelich batch at
2398.4, 6.5), the intermittent one this registry already holds (row 178's notes; "not attributed"): `CHAPTERS=9`
alone passes on both sides (10/0 and, with `QUERY=flow1612=old`, 10/0). The baseline commit itself was not run.

### Left (for a later wave)

- Ch 4-5, the bore test (CAMPAIGN-4, `digtest.js`: the cut at the red, the second run, the carbon, the heat line, the
  log): its steps still have the generic hint (the step's line and the star; no solution tier). The step lines say what
  to do; the timing is in the world.
- Ch 16's lock: the bar's jolt does not read at the play camera (above); its cause first, then the lock's geometry or a
  camera beat.
- Ch 3's lamp room: dial 3 not reached on foot (geometry, section 6). Ch 15's galleries: from the start shelf's bracket
  a relay sees both doors (chapter3 H-1; geometry, `underground.js`).
- Ch 16's fight tips stay timed (the owner's call, P258); ch 6's 3.5 s thaw timer.
- campaign-thread D7 still picks the keypad's menu (stale since CLOSEUP-613 wave 1; the test, not the game).
