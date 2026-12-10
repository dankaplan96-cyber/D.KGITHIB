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
- The timed nudges are unchanged in this wave (they still toast after their time). Turning them into the evidence offer
  is a game-wide change with many suites asserting the timed toasts: chapter by chapter in the next waves, each with its
  suite.

## 3. The three examples of the design (wave 1)

"Before" is the branch head `acdae4042`; "after" this wave. Checked: **code** for all; **auto** as listed.

| Transition | Before | After | "I saw ___; so I'll go to ___ and try ___" | Checked |
|---|---|---|---|---|
| Home: which tap | A gold cone over the tap and a star on it from the step's first frame; the panel adds "where" after 15 s, Zoé shouts which tap at 35 s and again at 90 s | No cone, no drawn star, nothing on a timer. Zoé's first word gives the reason (as before). Asked, she says which one ("The brass tap, right here by me. The one with the bucket.") and the panel adds where; asked again, the cone and the star until the tap is tried. The journal's Hint: the reason, then the place (and the cone), then "Try the brass tap by the front door (E)". The tap's place stays for E's pick (a quiet star) | I saw the kitchen tap dry; so I'll go to the garden tap Zoé named and try it | code; auto `tutor-targets` R1.6-R1.8b |
| Home: which barrel | Cone and star on the near barrel from the first frame | The tap's knock answers from behind the near barrel, which rocks while its neighbours stay (already built, TUT-MYSTERY); Zoé names the joint. No cone or drawn star until asked (Zoé twice, or the Hint's place: "The near barrel at the house's corner..."); the solution "Throw the magic ball (F) at the near barrel" behind its own button | I saw that barrel jump when the tap knocked; so I'll go to it and knock it aside with the ball | code; auto `tutor-targets` R1.10-R1.10c, R3.1 |
| The well: lid, then rope | From the first look at the locked lid: "Get the lid key from Mira and a rope from Xil", a star on Xil at the harbour | Locked: "Get the lid key from Mira at the water office", the star on Mira (and the well). The rope comes up only after he has looked down the open well ("Too deep to jump... The harbour might have one."), asked Xil, or has the stamp or rope: "Find a rope at the harbour", the star named "Harbour"; Xil's name only once met. Hint: "too deep" / the quay / "Ask Xil at the harbour for a rope." With the rope in hand the hint and its mark are the well. The journal's "too deep" line only after he has looked (or asked Xil) | I saw the lid padlocked; so I'll go to Mira by the well and ask for the key. I looked down: too deep; so I'll go to the harbour and ask for a rope | code; auto `objhead613` O10, `flow613` W1-W9 |
| Five stations | Headline "Set Baldino's relays (n/5). Nearest left: the valve room on Citadel"; the panel's "Next:" the same station | Headline "Set Baldino's relays at the five stations (n/5)"; each row names the island, the place and the friend and is struck through when set; no station is picked by the headline or "Next:" (rows marked any-order, `hud.js`; the trailing travel row and the optional garden errand too, so "Next:" is not the optional errand either). Hint: "Any order..."; then the open stations' rows and the way between islands; no solution tier (each station's own task is found there). The stars on the open stations stay (destinations) | I saw 3/5 after a load; the list shows the bore and the dome open; so I'll take the glider to Desert Island | code; auto `objhead613` O6, `flow613` S1-S2 |

Not done from the examples, for the owner:
- The bucket under the garden tap: QUEST-GUIDANCE asks to place it so its handle and spout show on leaving the house
  in the follow camera. See the pictures in `captures/flow613/`; a move is a visible world change and waits for a yes.
- "A resident rolling a rope toward the quay" (the second direction for the rope): a new walker, not built.
- The yard's other steps (the cupboard, the door, Zoé, the Dino-Fly, the pipe) keep their cone: each is the only one of
  its kind in view. Should they also be by request?
- OBJ-613's arrow toward the nearest drawn star and its panel returning after 20 s idle were approved before the design;
  the design asks for no pointer by default and nothing on a timer. Kept; quiet stars (asked-for only) are not pointed at.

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
