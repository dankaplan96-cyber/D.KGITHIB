# CLEAR-4: chapter 4 clear enough to play without asking

The owner, 19.12, playing chapter 4 (Desert Island): "you understand I'm asking you almost every step, so the game still
isn't clear enough?" His questions that day: the bore test stand had no close-up (CU-1912), "tear off the carbon" where
(the objective), "open the dig and reach the bottom" how (the objective, KP-1912's keypad), and Doran asleep against
Hesk's rope: "how do I wake him?". The coordinator added: the lightning detour (Ilka, Rector Hougo at the School of
Magic, the ferry to Citadel, Bersimon's tent, back by ferry) must be clear at every leg, and Doran's way must be said
on the FIRST talk.

Switch: `src/game/clear4.js`, **`?clear4=old`** turns all of it off (old texts, old stars, old prompts). New text keys
only (`text/clear4.js`, Hebrew `text/he/clear4.js`); nothing new is saved, so every save loads either way.
Test: `SERVE=1 node tests/clear4.mjs`. Evidence: automated runtime only (SwiftShader); nobody played this.

## How the table was made

Each step of the chapter as a first-time player meets it: what the objective says (headline, then sub-line), what he
sees, what he must do (place, button, mode), and whether he would know. Read from the code (story/dig.js, digtest.js,
spells613.js, sweep35.js, temple163.js, the text files) and checked in the browser where marked (tests/clear4.mjs).
"Know?" is a judgement for a player who never read the code: **yes**, **weak** (he can find it, but by luck or the
journal), **no** (the owner or a player would have to ask).

The owner's rule of 10.12 (hint613.js): nothing on a timer; help on request (the journal's Hint) or after three tries
with nothing changing (one toast offering the Hint). The brief's "if he stands at a step for a while" is done through
that mechanism, not a timed toast: each step that had no solution in the Hint now has its own row with the place and
the key.

## The steps

Keys: E = the use/talk key, F = the ball, 4 = Discreet. The game shows the keys of the controls in use (keyboard, pad or
touch): with the default Classic keyboard the test's HUD read W for talk/use and F4 for Discreet (the digit 4 also works).

| # | Step | Objective (headline · sub) before | What he sees | What he must do | Know? before | Fix (CLEAR-4) | Know? after |
|---|---|---|---|---|---|---|---|
| 1 | Arrival at the pier | Ask Mother Tarra in Kesh about the sacked professor | Doran, the pier, Kesh beyond; star on Tarra | walk to Kesh, E on Tarra | yes | none | yes |
| 2 | Tarra's task | Restart the wind-pump · (nothing until a clue) | the tower over the oasis; Tarra: "ask Brosk or Sani, or listen" | Listen (E) at the tower, or talk to Brosk/Sani | weak: the headline gave no place or first action | headline **Restart Kesh's wind-pump** · **Listen at its tower, or ask Brosk and Sani** | yes |
| 3 | The grinding gear | … · Find the gear that grinds | a gust: two gears rock, one shudders and spits sand | F at the jammed gear | yes (Sani, Listen's camera beat, Hint tiers) | none (the gear is the puzzle: not named) | yes |
| 4 | The leak | … · Stop the leak in the pipe | water spraying from a joint; star on the pump, quiet star on the joint | E (Push) at the joint | weak: "stop the leak" is not an action | **Push the spraying pipe joint back in** | yes |
| 5 | Back to Tarra | Talk to Mother Tarra | the oasis filling; star on Tarra | E on Tarra | yes | **Tell Mother Tarra the pump runs** (the why) | yes |
| 6 | Ride to Ilka | Find Ilka's camp under the north mesa · Hesk can take you on his sand-yacht | star on Hesk | E on Hesk | weak: the sub-line was a fact, not where or what | sub **Ask Hesk in Kesh for a ride on his sand-yacht** | yes |
| 7 | The rope | … · Bring Hesk the rope from the pier | star on the coil; Doran asleep against it | go to the pier | yes | none | yes |
| 8 | **Doran asleep on the rope** | (same) | "Zzz... no boat... no business..." and "Doran's dozed off against Hesk's rope. Of course he has." | Discreet (4), then E at the rope: Ease Out (or three tugs) | **no**: the Discreet key showed only after the second failed tug; talking to him gave no way | first talk: Twinsen **"…I'll slip it out from under him, quietly."** and a toast **"4: Discreet. Then E at the rope to ease it out"** (every talk while not Discreet; at the first tug too); first sub-line (the one the HUD shows) **Doran sleeps on the pier's rope: Discreet (4), then ease it out**; Hint row (rope, pier, Discreet key, E) | yes |
| 9 | The ride to the camp | (rope ticked) | Hesk; star on Hesk | E on Hesk: Ride | yes | none | yes |
| 10 | At Ilka's camp | Find Ilka's camp under the north mesa | the camp; **star still on Hesk** | E on Ilka | weak: the star pointed at the driver, not the person | star on **Ilka** once the yacht is at the camp | yes |
| 11 | The notebook | Slip into the research post during a sandstorm for Ilka's notebook | toast "A sandstorm is coming"; the guard goes in; star on the office door | walk in during a storm | yes | Hint row (the post, the storm, the desk, E) | yes |
| 12 | The desk | Search the office desk for Ilka's notebook | the office; star on the desk | E (Search) | yes | none | yes |
| 13 | Dallan's hail | Help Dallan with the bore test · Pull the cutoff when the drill needle touches red | Dallan at the stand; **star on the board**, the lever beside it | E at the lever (close-up, CU-1912) | weak: where the stand is in the headline; the star on the board | headline **Help Dallan at the post's test stand**; star on the **cutoff lever**; Hint row | yes |
| 14 | The second run | Run the test again · Lever up · Cut at the red | (as 13) | E at the lever: run, then cut at the red | weak | **Run the test again at the stand's lever**; star on the lever; Hint row | yes |
| 15 | The carbon | Tear off the carbon: the recorder's paper at the front of the stand's desk (b96eb8a84) | star on the board | E (Tear Off) at the paper | weak: the star on the board, not the paper | star on the **paper**; Hint row | yes |
| 16 | The keypad (dark during the test) | (the test's) | the tag "POWER OFF · BORE TEST IN PROGRESS" | finish the test | yes | none | yes |
| 17 | The keypad, the mites | Open the dig's gate with the code from Ilka's notebook, then go down (b96eb8a84) | the keypad close-up (KP-1912); the gate scene: mites, Ilka names Bersimon's lightning and Rector Hougo | (the detour) | yes | none | yes |
| 18 | **Leg 1: the pearl** | Get a pearl from Rector Hougo at the School of Magic on Desert Island · Bring it to Bersimon's tent (Citadel's north plateau) | toast "The School of Magic is on this island. Its star is on your map."; stars through the School's rooms to Hougo | walk to the School, E on Hougo | yes | Hint row (School, study hall, E); went to Bersimon first and is on Citadel: sub **Take the ferry from Citadel's harbour** | yes |
| 19 | **Leg 2: Bersimon** | Bring the pearl to Bersimon's tent on Citadel's north plateau · (pearl ticked) | Hougo: "The ferry's at the dock"; a way-star "To Citadel Island" on the pier's ferry stop | E (Board) at the pier's ferry, Citadel; up to the north plateau; E on Bersimon | weak: the ferry was in one spoken line only | sub **Take the ferry from Desert Island's pier** while on the island (gone on Citadel); Hint row (tent, plateau, the ferry from the pier) | yes |
| 20 | **Leg 3: the way back** | Open the dig's gate with the code from Ilka's notebook, then go down (read on Citadel, in the tent) | Bersimon's lightning; a way-star "To Desert Island" at Citadel's harbour | ferry back from Citadel's harbour, walk to the dig's gate | **no**: nothing said the way back; the headline named a gate on another island | Twinsen after the lightning: **"Lightning in my hand. Back to the ferry, then, and down to the dig."**; on Citadel the headline **Take the ferry back to Desert Island** · **Board it at Citadel's harbour, then open the dig's gate**; Hint row | yes |
| 21 | The gate, the mites | Open the dig's gate … | Ilka at the rim; the keypad; the lightning toast (keys) on the terraces | 4-1-7 on the keypad; the lightning at the mites | yes | none | yes |
| 22 | Down the dig | Go down to the temple's door | three terraces, ramps; star on the door | walk down | yes | **Go down the dig's ramps to the temple's door** (how) | yes |
| 23 | The five discs | Open the temple door's seals (n/3) · (after a cold one) A cold disc shuts the others | five discs, three crusted with crystals, a warm crack on the way down | F at the three crusted discs | weak: the headline did not say the tool or the thing | **Open the door's seals: strike its discs with the ball (n/3)** (which discs stays the puzzle: Ilka, the crack, Hint tier 3) | yes |
| 24 | Into the temple | Enter the Temple of Bù | the open door; star on it | walk in | yes | none | yes |
| 25 | The tour cart (TEMPLE-163; rows 25-31 graded from the text, not played here) | Get the tour cart going · The cart's brake · The switch lever | the station hall, the cart, Odo | the brake, the lever, fit it | yes (sub-lines, stars, Hint) | none (not changed: TEMPLE-163's own suite) | yes |
| 26 | The ride, the points | Ride the cart to the far side · Throw the points | the split stop's toast with its keys | F at the plate | yes | none | yes |
| 27 | The east floor | Find the way on from the east floor · The route board | the route board, the ticket close-up | turn the ticket, push the iron door | weak (the headline is vague; the sub-line and star carry it) | CLEAR-4b: see "Steps 27-28" below | yes |
| 28 | Catacombs, old room, lens | Get through the catacombs · Look round the old room | mites; the old room; the lens toast with its keys | the lens | weak (as 27) | CLEAR-4b: see "Steps 27-28" below | yes |
| 29 | The guardian | Free the stone guardian · Both buttresses | the court | both buttresses | yes | none | yes |
| 30 | The model, the relief | Try Ilka's model by the relief · Read the relief | the relief, the model | E | yes | none | yes |
| 31 | Dallan, the end | (scene) | Dallan throws them out | none | yes | none | yes |

**31 steps; 13 weak or failing before (2 failing outright: Doran's rope, the way back from Citadel); 11 fixed**:
7 objective lines (place and action), 2 spoken lines (Twinsen's way at Doran, and the way back), 3 stars moved to the
thing to use (the lever, the paper, Ilka), 1 key toast moved to the first talk and tug, 1 ferry sub-line per leg,
7 Hint rows (the post, the bore test's lever and paper, the rope, the pearl, Bersimon, the way back). No new places, objects or saved flags. **2 left weak**
(steps 27-28, the temple's own steps), fixed since by CLEAR-4b (the section "Steps 27-28" below).

## Change log (nothing essential removed)

- Doran: "Of course he has." is kept, now followed by the way ("I'll slip it out from under him, quietly."). It is
  said on the first talk only (also when he tugged before talking); later talks snore and show the key toast. The three-tug route and Aggressive still work.
- The Discreet toast is CLEAR-4's own (`cl4_toast_doran`: the Discreet key and the use key), not the general
  `tut_discreet`; under `?clear4=old` the old one at the second tug.
- Spoken lines carry no key names (STUCK-190): the keys are in the toast, the sub-line and the Hint.
- Off the island in chapter 4 (before the dig opens) the headline is the ferry back (story/dig.js `onDesert`, which
  reads the area he was last out in: travel.js's `regionOf` counts the School's entrance hall and practice room as
  Citadel's, a fault in that function left alone).

## Evidence limits

- The detour's legs (rows 18-20) were checked staged: the flags set, the two ferry crossings by travel.js `travelTo`,
  Bersimon's scene called at the harbour (the walk to the tent and the School not played). The tent's and the School's
  own rooms were not entered in the test.
- Two new spoken lines are not voiced yet: `cl4_tw_asleep`, `cl4_tw_back` (for the next dubbing pass, as DUB-1912).

## Not fixed

- ~~Steps 27-28~~: done by CLEAR-4b (below), with TEMPLE-163's suites run and the ticket's clue kept.
- No timed hint: the owner's rule of 10.12 (see above). The Hint offer after three tries covers the tugs and the keypad.

## Tests (automated runtime only, SwiftShader; after merging the branch's CU-1912 lever walk)

- `tests/clear4.mjs` 39/39; `tests/chapter4.mjs` 61/61 (three regexes widened to the new headlines, their intent kept);
  `tests/puzzles205.mjs` 29/29 (the second tug's toast: `tut_discreet` or CLEAR-4's own); `tests/cu1912.mjs` 5/5 (all on the tree merged with the branch at 89d52f2b9, DESERT-1812 included);
  `tests/dialogue-check.mjs` and `tests/module-parse.mjs` PASS.
- `tests/_ct.mjs ONLY=D`: 7/9; the same two FAILs (D7, D8: the keypad's code does not open the gate) with CLEAR-4 on,
  with `?clear4=old` and with `?cu1912=old`. No run from before CLEAR-4 finished, so the cause is not established; the
  local copy of that untracked suite dates from 10.12 and picks the keypad's old menu, where the gate now runs the mites
  scene (SPELLS-613) and the close-up (CLOSEUP-613).

## Steps 27-28: the east floor, the catacombs, the lens (CLEAR-4b, 20.12)

Steps 27-28 were the two CLEAR-4 left weak, in the Temple of Bù (`story/temple163.js`). Switch: **`?clear4b=old`**
(`CLEAR4B` in `src/game/clear4.js`) brings back TEMPLE-163's own lines, its star on the board and its Hint rows. New text
keys only (`cl4b_*` in `text/clear4.js`, Hebrew in `text/he/clear4.js`). Nothing new is saved, so every save loads either
way. The HUD panel shows the headline and "Next:" with the first sub-line not yet ticked (OBJ-613); the pause menu and
the map show all of them. Test: `SERVE=1 node tests/clear4b2012.mjs`. Evidence: automated runtime only (SwiftShader).
Nobody has played it.

| # | Step | Objective (headline · sub) before | What he sees | What he must do | Know? before | Fix (CLEAR-4b) | Know? after |
|---|---|---|---|---|---|---|---|
| 27a | East floor, board not read | Find the way on from the east floor · The route board | the far platform; the route board with a ticket in a frame hanging from it; three painted arches on the west wall south of it, a wheel and a jar on the floor; "The far side. The ramp is gone…"; the star on the board | E at the frame (Turn the ticket), then turn it in the close-up until a wheel, a jar and an arch show | weak: "the way on" names no thing, "The route board" is a noun with no action, and the star stood on the board while the prompt was on the frame beside it | headline **Find the hidden door on the east floor** · **Turn the ticket on the route board**; the star on the **ticket's frame**; Hint row with the keys (dir: a hidden door; place: the board on the far platform, the arches on the west wall; sol: turn the ticket ({k}), then push the arch in line ({k})) | yes |
| 27b | Board read | (the sub-line ticked: nothing left to do) | "A wheel, a jar, an arch. In a row, like the floor here."; the star on the middle arch | push the arch in line with the wheel and the jar | weak: the objective said nothing after the read; only the star and the spoken line pointed on | sub **Push the arch past the wheel and the jar**, shown only after the read (before it, it would give away the ticket's answer; the north arch also has a jar before it, so the line names both; "in line with the wheel and the jar" wrapped the HUD panel to two lines) | yes |
| 27c | A decoy arch | (as 27a or 27b) | "Solid rock behind the paint." | try another | yes | none | yes |
| 27d | The door without the board | (as 27a) | "Iron under the paint. A door!" | go on | yes | none (the step moves on to 28a) | yes |
| 28a | Door open, still on the east floor | Get through the catacombs | the open iron door; the star on it | go through it | weak: "the catacombs" was a place he had not seen, and it said nothing about how to reach them | headline **Cross the catacombs to their far door** · **Go through the iron door** | yes |
| 28b | In the catacombs | Get through the catacombs | a stone falls on the plank walk and a crystal mite turns to it; the sand walk north, the planks south, the bell in the burial room; the toast with the lightning's keys; the star on the far door | draw the mites with the ball on the bell (TEMPLE-163's way), cross the planks to the burial room and on to the far door in the east, quietly in Discreet, or fight them with the lightning | weak: nothing named the threat or the way past it; the Hint's solution had no keys | sub **Ring the bell ({ball}): the mites go to it** (the key as the HUD shows it, Alt with the Classic keyboard; not ticked once rung, as the mites come back); Hint row (dir: the far door at the east end; place: through the iron door, two crystal mites inside; sol: the ball ({ball}) on the bell, in reach from the quiet sand walk; Discreet ({d}) keeps the planks quiet) | yes (see the finding below) |
| 28c | The old room | Look round the old room | the benches, the END OF THE TOUR board, the lens on its mount; the star on the mount; after 3 quiet seconds "I remember this room." | E: Turn the lens (to the cracked wall), E: Take the lens | weak: "look round" is not an action; the lens was not named | headline **Take the lens from its mount in the old room** · **Turn it to the cracked wall first** (ticked once turned); "I remember this room." kept; the Hint's lens row kept (it already had the key) | yes |
| 28d | The lens taken | Free the stone guardian · Both buttresses | the found popup; the toast with the weapon wheel's key and the attack key | (step 29) | yes | none | yes |

**8 points; 5 weak before; all 5 fixed**: 3 headlines and 5 sub-lines (27: 1 and 2; 28: 2 and 3), 1 star moved (the board → the ticket's frame; the other stars already stood on the thing to use: the
middle arch, the iron door, the far door, the mount), 2 Hint rows with the keys (the door, the catacombs). **No new
spoken line**: the existing lines (`t163_tw_far`, `t163_tw_board`, `t163_tw_door`, `t163_tw_remember`) already speak at
these points, and the keys are in the sub-lines and the Hint (STUCK-190). No new places, objects or saved flags.

**Found, not fixed (TEMPLE-163's layout; for the coordinator):** the sand walk does not lead through to the burial
room. A probe walked by the keys from the walk's east end stuck at cell 22.2-22.5, 6.4, and the path planner went back
round by the planks (automated runtime only, SwiftShader). The cause is not established. The plan links the two by a
single cell (C163, cell 22, 6, 0.87 m wide, about as wide as the hero), and the north sarcophagus's collider (radius 0.95
m at cell 24.2, 7.0) stands beside it. Either may close it. The result: TEMPLE-163's quiet way (along the sand, ring the
bell, slip past) ends at a dead end. In `clear4b2012` the ball on the bell from the sand walk draws both mites to it, but
on the way back round by the planks, in Discreet, both mites gave chase. He took no hit and reached the far door. So the
sub-line names only what the room keeps: the bell draws the mites. It does not promise a quiet crossing, and it does not
send him along the sand. TEMPLE-163's old solution line ("The sand is quiet, the planks knock") is kept under
`?clear4b=old`. Opening the link is a layout change for the temple's owner. After it, the sub-line could name the sand.

Change log (nothing essential removed): TEMPLE-163's keys (`t163_obj_door`, `t163_obj_cata`, `t163_obj_lens`,
`t163_sub_board`, `t163_h_door_*`, `t163_h_cata_*`) are kept and read under `?clear4b=old`. The puzzle stays a puzzle: the
board's answer (which arch) is named only after the ticket has been read; before that only the Hint's last tier gives it,
as before. The Hint's ids stay `t163:door`, `t163:cata`, `t163:lens`, so a hint level already asked for is kept.

Tests (automated runtime only, SwiftShader; nobody played this): `tests/clear4b2012.mjs` 30/30. It walks points 27a-28d by
the keys twice, with the switch on and with `?clear4b=old`, and checks the HUD's headline and "Next:", the star and the
Hint at each point. It also covers loads mid-step (board read; in the catacombs), the door found without the board, the
ball on the bell from the sand walk (both mites go to it), the crossing in Discreet over the planks with no plank knocked
(the mites' states and his health logged), "I remember this room.", Hebrew at the east floor and in the catacombs, and
P.fits with no overflow.
Also, all on the final code: `temple163-ways` 12/12, `temple163b-tour` 8/8, `templedoors1912` 19/19, `clear4` 39/39, `chapter4` 61/61;
`dialogue-check` and `module-parse` PASS. Screens before and after: the HUD panel at the east floor, after the read, in
the catacombs and in the old room (`SHOTS=dir`). The "Next:" lines fit on one line at 960 × 540. "Push the arch in line
with the wheel and the jar" wrapped, so it was shortened.

### בעברית (קצר)

שלבים 27-28 במקדש בו, השניים ש-CLEAR-4 השאיר חלשים, תוקנו (CLEAR-4b, מתג `?clear4b=old`). הקומה המזרחית: הכותרת
"למצוא את הדלת הנסתרת בקומה המזרחית", ותחתיה "לסובב את הכרטיס על לוח המסלולים". רק אחרי שהכרטיס נקרא מופיע "לדחוף את
הקשת שאחרי הגלגל והכד", כדי לא לגלות את פתרון החידה מראש. הכוכב עבר מהלוח למסגרת הכרטיס, שם מופיעה ההנחיה.
הקטקומבות: "לחצות את הקטקומבות עד הדלת הרחוקה שלהן", ובפנים "לצלצל בפעמון: הקרדיות הולכות אליו" עם המקש של הכדור.
ממצא לרכז: מעבר החול לא מגיע לחדר הקבורה. הסיבה לא ידועה: המעבר הצר ברוחב תא אחד, או ארון האבן הצפוני שלידו. לכן
השורה לא שולחת אותו לחול, ולא מבטיחה מעבר שקט. זה תיקון מבנה לבעלים של המקדש, ולא תוקן כאן. החדר הישן:
"לקחת את העדשה מהמעמד שלה בחדר הישן", ותחתיה "קודם לסובב אותה אל הקיר הסדוק". שורות הרמז של הדלת ושל הקטקומבות
מציגות עכשיו את המקשים. אין שורות דיבור חדשות, ושום דבר חדש לא נשמר. בדיקה אוטומטית בלבד (SwiftShader).
