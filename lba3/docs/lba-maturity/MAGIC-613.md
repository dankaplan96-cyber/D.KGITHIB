# MAGIC-613: what made LBA1 and LBA2 magical, and where The Awakening stands

The user, 9.12: "People enjoy the game a lot. We need to make sure that what made LBA2 above all, and LBA1 too, feel
magical — so you want to play it again and again — is in this game."

A research and audit report. **No game code was changed.** The proposals in section 5 wait for the user's pick.
Base: `ccr-c1c2c4b9-dep6ed` merged at `a220bfd1a` (9.12). The Hebrew summary is `MAGIC-613.he.md`.

**Evidence labels.** *Source-reviewed*: read in our code or docs. *Automated runtime only (SwiftShader)*: headless
Chromium, positions set directly, inputs by key; nobody played. *As fetched*: an outside page read through a
summarising fetch tool. The quotes are as it returned them, not checked against the page by eye. *Unverified
recollection*: a common memory of the originals that no source here backs. Nothing in this report measures whether
players enjoy our game. "Magic" cannot be measured by a script. Every verdict on it is a design judgement awaiting
fresh players.

Original content only: nothing from LBA1 or LBA2 (files, models, maps, music, text) is copied or recreated. The
proposals adapt principles.

## 1. Sources

| Key | Source | Kind |
|---|---|---|
| S1 | John Linneman, "Little Big Adventure", Hardcore Gaming 101, 5.10.2012, https://www.hardcoregaming101.net/little-big-adventure/ | retrospective, as fetched |
| S2 | John Linneman, "Twinsen's Odyssey", Hardcore Gaming 101, 18.10.2012, https://www.hardcoregaming101.net/twinsens-odyssey/ | retrospective, as fetched |
| S3 | Wikipedia, "Little Big Adventure 2" (gameplay and reception; Computer Gaming World's "unparalleled sense of marvel and imagination"), https://en.wikipedia.org/wiki/Little_Big_Adventure_2 | encyclopedia, as fetched |
| S4 | Wikipedia, "Little Big Adventure" (gameplay and reception; PC Gamer UK "endearingly entertaining"; Next Generation found some puzzles "light"), https://en.wikipedia.org/wiki/Little_Big_Adventure | encyclopedia, as fetched |
| S5 | Interview with Didier Chanfray (LBA's artist), Gameforever, English version, https://www.gameforever.fr/littlebigadventure-english.php | developer interview, as fetched. These are Chanfray's words; where he speaks of Raynal, it says so |
| S6 | GOG user reviews of LBA2, pages 5 and 22: https://www.gog.com/en/game/little_big_adventure_2?page=5 , ?page=22 | player reviews 2012-2025, as fetched; a small sample |
| S7 | GOG forum, "music in lba 2" (2012-2013), https://www.gog.com/forum/little_big_adventure_series/music_in_lba_2 | player forum, as fetched |
| S8 | Roland Ingram, review of *Twinsen's Quest* (the 2024 LBA1 remake), Nintendo Life, 18.11.2024, https://www.nintendolife.com/reviews/switch-eshop/little-big-adventure-twinsens-quest | review; says what the remake kept and lost |
| S9 | Steam store page, *Twinsen's Little Big Adventure 2 Classic*, https://store.steampowered.com/app/398000 | store text (the 25th-anniversary update and its New Game+) |
| S10 | PC Gamer, "Revisiting the strangely sweet world of Little Big Adventure 2" | **search snippet only** (the body did not load): "a slapstick adventure with lots of heart" |
| R1 | `docs/lba3-team/ADVENTURE_DESIGN.md`: rows 1-15, LBA1 and LBA2 lines read from the user's own text banks | primary text, observed. Its interpretation column is ours |
| R2 | `KEYS-CLOVER.md` §1 (LBA2's released source: keys, clover boxes) | primary source code |
| R3 | `TALK-LBA.md` (LBA2's 88 type-9 overhead remarks; line lengths measured from the text banks) | primary text, measured |
| R4 | `MECHANICS-AUDIT.md` §3, `src/game/actors.js` ball notes (LBA2: 4 bounces, the arc set by the behaviour) | primary data via repo docs |
| R5 | `LBA2-NPCS.md` (named people; its sources S1-S4) | mixed, graded P/W/I in that file |
| R6 | `MUSIC-LBA.md`, `MUSIC-208.md` (our music against the soundtracks' general character) | project docs |

**Gaps.** No gameplay footage was watched and no original was played in this task. No English interview with
Frédérick Raynal on design intent was found. The PC Gamer article bodies did not load. "Replayability" rests on a few
player reviews and one store page: nothing measures how often people replay LBA2.

## 2. What the sources say made LBA1 and LBA2 magical

Each point has its sources and our confidence that it really drove players' affection. Points from the brief's own
list with no source are marked as unverified recollection.

| # | Point | Evidence | Confidence |
|---|---|---|---|
| M1 | **A dense, hand-made world that rewards wandering.** | S2: the world grew "in all directions … There's simply more to see around every corner". S3: "extremely large and varied for games of its time". S6 (Hecktari, 2012): "a game that rewards, no, demands exploration". S3 (CGW): "unparalleled sense of marvel and imagination". | High |
| M2 | **People with their own lives who answer you.** | S1: "Towns are full of individually animated citizens going about their day". S3/S4: "Essentially every character in the game is interactive" and responds to Twinsen. R3: 88 overhead remarks in LBA2. R1 row 7: the bowler's back cured, and his rival grumbles that he now keeps losing. *Every house enterable*: unverified recollection. | High |
| M3 | **Humour and heart, a dreamlike tone.** | S10 (snippet): "slapstick adventure with lots of heart". S9: "charm, quirkyness and humour". S6 (wolfza, 2025): "very charming, very cute game with a lot of heart". S1: an "'unhappy-happy' kind of place", guards vanish with a "BOING". S8: "boings and squeaks". S5: Chanfray says Raynal "wanted to do the opposite" of war and zombie games. R1 rows 3, 8, 11: useful information arrives with a joke. | High |
| M4 | **An ordinary man with an ordinary problem that grows.** | S5: Twinsen "was just an ordinary guy, like you and me". R1 rows 5 and 12: LBA2 opens on the sick Dino-Fly, and the errand passes from person to person into the plot. S6 (DiceOfSeven, 2012): "a story that you can get attached to that pushes you forward". | High |
| M5 | **Choosing how to behave (the four modes), and several ways through.** | S5 (Chanfray): "choosing your behavior", a mechanic that "wouldn't be done like that today". S1: modes allow "different approaches", "stealth was actually encouraged and rewarded". S8 regrets that the remake's Discreet mode "has simply vanished". R4: each mode throws the ball its own way. *Talking in Aggressive punches people (LBA1)*: unverified recollection. | High (choice); low (the silly uses) |
| M6 | **The magic ball as a toy.** | R4: 4 bounces, then it returns; the arc depends on the mode. S1/S2: aiming it was "frustrating", it "requires quite a bit of finesse". R1 row 3: "This bust makes an excellent target": the world jokes about what you throw at. | Medium. The bounce is documented; that players loved it is our inference |
| M7 | **Secrets, collectibles, optional people.** | R2: clover boxes (2 at the start, 10 at most), keys that stay in their scene. S2: a hidden room with a guest from another Adeline game. S2 and S8: the quests are often "fetch quests" (a weakness, not the magic). R1 rows 2, 6: hints spread over many people, some unreliable, some funny. | Medium |
| M8 | **Music with themes and a mood per place.** | S2: "even more memorable than his work on the original". S7: "so full of detail", hidden runs and "humorous hints"; "top soundtracks of all time". S6: "brilliant music", "weird disjointed songs". S1: the soundtrack defines the atmosphere. | High |
| M9 | **A whole planet, then two worlds, and vehicles.** | S2: switching worlds builds "a genuine sense of progression and place"; drivable vehicles make getting around "a lot more fun". S3: travel between islands once unlocked. | High |
| M10 | **Familiar places that gain a new meaning; warmth and menace side by side.** | R1 row 8: LBA1's sacred temple returns as a tourist park, and the danger hides there; friendly visitors show real benefits before their turn. S5: the clones made violence guilt-free inside a gentle world. | Medium |
| M11 | **Rules taught by people, then used by the world.** | R1 row 14: residents mention, in passing, that you can search bins or jump at a run. R1 row 1: the goal state is visible (painted crosses), failure is stated, retry is free. | High for the pattern |
| M12 | **Wanting to play again.** | S6 (harkmanarda, 2025): "sometimes still playing"; "a feeling of accomplishment". S9: the 2022 update added **New Game+** ("start the story with end-game items … and Magic Level 4"). This is a modern addition, not the 1997 game. R5 cites a speedrun walkthrough. | Low-medium (anecdotal) |

**Do not bring back** (the sources' own complaints): fiddly ball aiming (S1, S2); switching modes just to talk (S1;
LBA2 already fixed it with a use button, S2); damage from running into walls (S1); a sluggish Discreet walk (S1); jumps
between narrow moving platforms (S2); no invulnerability after a hit (S1); long loads between islands (S1); bare fetch
chains (S2, S8). Our game already avoids most of these: talk, search and fight work in any mode, the ball has
auto-aim, and every mode has a direct key.

## 3. The audit: each point against our game

"Ours" is source-reviewed unless marked. Gap: none / small / big. "Prop." is the proposal in section 5.

| # | How LBA did it | How ours does it now (where) | Gap | Prop. |
|---|---|---|---|---|
| M1 | A hand-made world, more around every corner | 167 rooms and areas, 95 outdoor doors (`door-map.md`, 8.12); Zeelich's isles alone have 55 rooms (`DEPTH-PLAN.md`); the town changes with the story (`townbusy.js` townState). The Hamalayi and the underground were brought to Citadel's bar (`hamalayi-inventory.md`, `underground-inventory.md`), then gained side quests (WAVE2 H-3, the glacier pack; H-13, the monastery's cellar; H-1/H-2 on the underground's main path). Ballastra's empty plaza was dressed (DENSE-512, row 126). Open: about 15-20 Ballastra doors say nothing (`DEADENDS-613.md` D1, owned there), and that task's runtime emptiness pass is still owed. The main island (rows 230-233, "nothing to do") is the chapter-17 place | small | (DEADENDS-613) |
| M2 | Citizens with routines; nearly all talk; overhead remarks; kindness changes someone else | Residents walk rounds and stop at places (`walkers.js`, `walkrounds.js`); heads turn as he passes; a bump gets a line (`townbusy.js`); Maro and Tilde's overheard talk follows every chapter in Citadel; minor residents answer in an overhead remark (P116); Brix's chair changes the house and the lane (`oneplace.js`); everyone has a new line after the ending (`epilogue.js`). **Residents do not answer what Twinsen does to them.** Source: the ball's hit test (`src/main.js` ballHitTest, line 3772) tries enemies, story targets, room targets, crates and the cliffs' target, never a resident; the strikes loop over `game.enemies` (`combat.js` 193, 652, 754). *Automated runtime only (SwiftShader)*, chapter 2 Citadel, one resident (Marda) 1.6 m away and faced: an Aggressive strike and the attack key gave no line and no reaction; walking into her did ("Steady! Where's the fire?") | small | 1, 5, 7 |
| M3 | Slapstick, "boings", jokes inside useful lines | Running gags that pay off (Mira's report, Gilbert's refund: `FRESH-EYES.md` §16), the Francos' tin "Great Waker" relic, Brix's radio, Arthur's boat race, the face-acting beats (FACE-ACT-2). `FRESH-EYES.md` (19.11, partly fixed since) found that the side cast all speak in one clipped three-beat voice, with repeated counting tics. The humour is mostly verbal; little of it comes from the player's own acts | small | 1, 8 |
| M4 | A sick Dino-Fly → an adventure | A tap that coughs warm → the well → the shell (`CAMPAIGN-STRENGTHEN.md` §1). The home, the cup, "back for dinner" bookends | none | — |
| M5 | Four modes, several approaches, stealth rewarded | Built (`BEHAVIOUR-MODES.md`): the mode caption, the yard's sneak to the Dino-Fly, Discreet against every enemy, "?" then "!", a stronger Aggressive strike; depots by fight or sneak; Discreet halves sight in the archive and the sandstorm. Normal still has no use of its own. Discreet's lob and overhearing were **not chosen** (24.11) | small | 1 |
| M6 | The ball bounces 4 times by mode; the world jokes about targets | The LBA2 rules (4 bounces, the arc by mode), flashes, sparks, a sound per surface (`actors.js`, ACTION-SOUND-2); a ricochet to the next enemy; bells, mills, crystals, kites and plates as targets; crates break; Tali's rebound game behind the School of Magic (`offwall.js`, Desert Island, chapter 4 on); the Dino-Fly islet's chime stones (`dome209.js`). In the busy hubs (Citadel's town, Zeelich's street, Kesh, Lhar) nothing but crates answers a casual throw (not checked exhaustively: each story's `ballHit` was listed, not read) | small | 2 |
| M7 | Clover boxes, keys, a hidden room, many hint-givers | Clover boxes (cap 9 → 13), small keys (`keysclover.js`); singing crystals; the Dark Monk's sealed door with four fragments on two planets (`temple613.js`); the Dino-Fly's secret perch; the sewers' treasure room; the Esmer base; the U1-U5 side quests; island favours. Nowhere says how much is left to find | small | 4 |
| M8 | Memorable themes, one mood per place | Music per place (`music-by-place.md`); Twinsen's theme (`themes.TWIN_*`) in eight pieces, the title's among them; the "mysterious" pass approved as the default (`CHECKLIST.he.md`, after a tester found the music "too bright"); the jukebox; Brix's radio finds the house's own tune. The finale and the homecoming are built on the Home, Adventure and Entity themes (`tools/music/tracks/finale.py`, `homecoming.py`), so the house's tune does come back at the end, but the newer Twinsen's theme, which the player hears from the title onward, does not. **Nobody has listened** to the music in this environment | small | 6 |
| M9 | Planets with their own mood; drivable vehicles | Twinsun, Zeelich and (expanded) Ballastra; the light-sail ferry, the glider, the sand yacht, Doran's boat, the town cart, the shuttles (mostly a pick and a film: `vehicles2.js`); the blue strider ridden on Desert Island; the Dino-Fly flown (`dinofly206.js`, on by default); the hop-pack | small | 10 |
| M10 | The temple as a tourist park; friendly aliens before the turn | FunFrock's fortress is the Project's station; the asylum is a workers' hostel; Vesk helps first (water, heat posts, the mill line) and is exposed later; home changes in chapter 8 | none | — |
| M11 | Residents teach verbs; visible goal states | Mode captions, tips, Gleb's nudge, the bump and remark lines. The pattern "a person mentions a trick, the world proves it" is used in puzzles (`ADVENTURE_DESIGN.md` ADV-1 to ADV-3) and in Tali's game, rarely for play outside them | small | 2 |
| M12 | Players replay; New Game+ (2022) | Keep Exploring after the ending: new lines for everyone, Vesk's cell, the boat race, Brix's meal, the jukebox. No New Game+, no chapter select, no record of finds. Chapters 17-18 are planned to continue from free roam (`CH17-30-PLAN.he.md`) | small now (it grows once the campaign ends at 30) | 4, 9 |

## 4. Chapter by chapter (1-16 and free roam)

Source-reviewed from the chapter scripts and the docs named. "Home" means a family moment at the house.

| Ch | Home and warmth | People react, humour | Modes and ball | Secrets, side, return | Mood, menace | Gap |
|---|---|---|---|---|---|---|
| 1 The Well (Citadel) | the tap, Arthur's cup, Zoé's kettle, the napping Dino-Fly | the dry-well town, overheard talk, Brix, Tim (Discreet) | all four modes asked in the yard; the bell and three crystals by ball | clover, the bay rocks, keys | the warm pool, Sendell | M2, M6: the town does not answer the ball or a strike |
| 2 The Joint Project (Citadel) | the house stays dry, then hot; Brix's chair starts | the pump room, Odile's counter, the street after | depot by sneak or fight; Zoé's office in Discreet | the Old Pump, the shipment, the sewers, Arthur's boat (2-7) | Vesk's tour and confrontation | M2, M6 (as 1) |
| 3 Zeelich | Zoé on the lighthouse radio | Mill Lane, Kell, Irsa, the street's life | the mills braked by ball; the depot | the Second Bake, the Test Pair, the Esmer line | a new planet; Vesk behind his shield | small |
| 4 The Dig (Desert) | Zoé and Arthur at home have a line | Kesh, Mother Tarra, Hesk | Discreet beats the sandstorm drones; seals by ball | Tali's game, the Wind-Catcher, the School of Magic, Bù's lower halls | the test with a cost | none |
| 5 Steam and Sand | home lines | Kesh's pump turns faster, seen (a visible consequence) | the glider's hatch by ball | the hangar, Dallan | the vent run | none |
| 6 The Pass (Hamalayi) | home lines | Lhar packs, Pim's kite, Yorna | the frozen tree and kite by ball; Athletic | the frozen chest; Lhar's life (`hamlife.js`) | cold, the winch between surges | small |
| 7 The Observatory | home lines | the monks, Brother Tenpa | mirrors, the frozen window by ball | the glacier pack (H-3), the monastery's cellar (H-13) | Sendell speaks openly | small |
| 8 Evacuation | home changed; Zoé played | the lane brought to the landing; the evacuation's pace | Zoé's run | Gilbert, Mira, Pippa recruited | the omitted district: the menace is a list | small |
| 9 The Council (Zeelich) | home lines | the petition, the street | Discreet in the archive | Kell's lift, Baldino | Vesk's standing order | small |
| 10 Borrowed Time | Gilbert's washroom; Zoé played | Mira, Gilbert, the governor's rings | valve timing | the Balance Works plate | Oren's voice | not runtime-checked here |
| 11 Ballastra | Zoé's and Arthur's send-off lines (`bl_zoe_home`, `bl_ar_home`) | Quill, Tessa, Hobb, Corvin | the jib latch by ball, the counterweight | the silent doors (DEADENDS-613 D1) | "Everything here floats" | small |
| 12 The House of Balances | no family line of its own (falls back to "Hello, Twinsen.", `prologue.js` baseTalk) | Fennick, the order book | the knock lever | the test rig | the House's records | small; not runtime-checked |
| 13 The Cradles | as 12; Wenna's brother (a family seen from outside) | Garrow, Nan Odra | — | — | the 304 sleepers | small; not runtime-checked |
| 14 Baldino's Network | Arthur counts the kitchen pipe (`nw_ar_home`) | each ally takes a station: earlier help matters (a strong M2/M4 moment) | five legs in any order | — | the allies answer | none |
| 15 The Shell | Brix's meal at home (`oneplace.js`); the family falls back to the generic line | "her" answers the knocks; Sendell | three pillars by ball, the bank shot taught | supply crates, H-1/H-2 | under the world | small |
| 16 The Core | as 15 | the allies on the radio | pylons by banked shots, the guardian | — | the finale | M8: Twinsen's theme absent from the finale |
| Free roam | dinner; Brix's table; Zoé and Arthur | everyone's new line; Vesk's cell | — | the boat race, the jukebox, the Temple door | calm | M12: nothing counts what is left, no second run |

## 5. Proposals, ordered by magic per effort

Sizes: S about a day, M a few days, L a week or more. "Now" means it fits chapters 1-16 today. "17+" means it
belongs to the chapters still being planned. Each needs its owner named; none touches the main path's flags.

| # | Proposal | Points | Size | When | Owner(s) | Acceptance |
|---|---|---|---|---|---|---|
| 1 | **The town answers what Twinsen does.** A ball landing within about 1.5 m of a resident: a flinch, a duck or a catch, and a short overhead line. An Aggressive strike near one: a step back and a line. Sneaking up in Discreet: a start ("You scared me!"). Talking in Aggressive or Discreet: an opening line that notices it. Generic sets per kind (child, adult, old), as the bump lines have now, plus a few named people with their own. No damage, no guards, never in a scene. | M2, M3, M5 | M | now, every hub | world-life (`townbusy.js`, `walkers.js` Remarks), with the combat owner for the ball's hook; dialogue for lines, Hebrew and voice | In Citadel, Zeelich, Kesh and Lhar, each verb gets a reaction within 0.5 s; a third repeat gets a different line; play never pauses; the remark and bump tests stay green |
| 2 | **Things to play with in the hubs.** In each busy hub, 3-5 objects that answer the ball just for fun: a hanging pan rings, tins topple and roll, a weather vane spins, a chime plays a phrase of the place's theme, a child throws it back once. A resident mentions one of them first (M11). Tali's court and the chime stones show the idea works; this brings it to the places the player walks most. Not puzzles; no reward needed (one may hide a coin). | M6, M11, M3 | S per hub (M for five) | now | world-life + sound | each hub's toys react with sound and motion; the ball still returns; no new collider blocks a route (`stuck-sweep.mjs`) |
| 3 | **A word from home in the late chapters.** Zoé and Arthur have home lines in chapters 1-11 and 14 (story lines, `idle_*_<chapter>`, `bl_*_home`, `nw_ar_home`). In 12, 13, 15 and 16 they fall back to "Hello, Twinsen." One line each, or one small change at the house (Arthur's drawing of where his father went, the Dino-Fly's mood). | M4, M10 | S | now | narrative + dialogue | each of those chapters has a family line of its own where they are met; Hebrew present; it is checked first that home is reachable in each |
| 4 | **What is left to find.** Once the first find of its kind is made on an island, the journal's region section shows a count (crystals, clover boxes, Temple fragments, people helped), never the places. | M7, M12 | S-M | now | UI + journal (`journal613.js`) | counts match the world; hidden kinds stay hidden until their first find; the journal tests stay green |
| 5 | **A kindness that changes someone else.** More of what Brix's chair already does: link 3-4 existing side quests so that finishing one visibly changes another person elsewhere. For example, Arthur's boat win makes Lulu train at the harbour, and the Second Bake's bread appears on the ferry's counter. | M2, M7 | S each | now | world-life + narrative | each link is seen on the next visit; an old save that already did the quest shows it |
| 6 | **Twinsen's theme at the end.** The finale and the homecoming already bring back the Home theme. Add a phrase of Twinsen's theme, the one heard from the title onward, at the last victory and at the dinner. The user listens before anything is merged. | M8 | S-M | now | music | A/B clips for the user; no level jump at the joins |
| 7 | **Overheard pairs beyond Citadel.** Not chosen on 24.11. It is re-offered only because proposal 1 would build the same bubbles: one overheard pair in each hub other than Citadel (which has Maro and Tilde), giving a rumour about the current chapter, heard in any mode. | M2, M11 | S after 1 | now | dialogue | one pair per hub; never required |
| 8 | **The side cast's own voices.** A humour and voice pass on side-cast reminder lines: looser, chattier speech for a few people, and fewer counting tics. Check first which of FRESH-EYES's notes (19.11) still stand. | M3 | S-M | now | clarity editor + dialogue | reminders stay clear (the clarity check); at least five characters sound distinct |
| 9 | **New Game+.** After the final chapter: start again with the magic level, weapons and the clover cap kept; the people who know him open with a different first line. LBA2's 2022 update did the same (S9). | M12 | M | **17+** (after the campaign's last chapter, so it does not cut chapters 17-18 off from free roam) | story + save | a finished save offers it; nothing gates on a kept item; old saves load |
| 10 | **One vehicle you drive.** The sand yacht or Doran's boat steered by the player on its own water or sand, as LBA2's car was (S2). | M9 | L | **17+** (Part B returns to every region) | locomotion + vehicles | a ride by input with no film; no stuck spots; the frame rate holds |

Order of value per effort: 1, 2, 3, 4, 5, 6, 7, 8; 9 and 10 when chapters 17+ are built.

## 6. Already built, already decided, or owned elsewhere (not proposed)

The mode caption, the yard's mode steps, Discreet against every enemy, "?"/"!", the Aggressive strike
(`BEHAVIOUR-MODES.md`); clover boxes and keys (`KEYS-CLOVER.md`); the Temple of the Dark Monk's door
(`TEMPLE-613.md`); the Dino-Fly's flight and secret perch; Tali's game; the jukebox; Brix's table and the other U1-U5
side quests; the "mysterious" music pass (approved). Discreet's lob was not chosen (24.11) and is not raised again.
Overhearing was not chosen; it appears only in the smaller form of proposal 7, which says why. Empty places and silent
doors belong to DEADENDS-613 (its runtime emptiness pass is still owed). They are not proposed a second time here.

## 7. Runtime evidence and checkpoint

- Probe: a scratch script outside the repository. It boots `tests/fixtures/campaign/base-03.save.json` (chapter 2,
  Citadel), stands Twinsen 1.6 m from the nearest resident facing her, and by key tries Aggressive Space, K, F (the
  ball), an Athletic run into her, a Discreet walk into her, and E. Only the bump and the talk answered. The ball's
  flight path was not logged, so the ball's result rests on the source (`ballHitTest`), not on the probe. The line
  after the Discreet walk was the Athletic bump's bubble still showing, not a reaction of its own. *Automated
  runtime only (SwiftShader)*; one resident, one chapter.
- Not run: chapters 10-13 and the underground in the game. Their rows rest on the source and the docs.
- Next task: the user picks from section 5. If proposal 1 is picked, its single writer is whoever owns `townbusy.js`
  and `walkers.js` Remarks; the ball's hook (`src/main.js` ballHitTest) is shared with the combat owner.
