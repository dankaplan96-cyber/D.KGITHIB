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
| S5 | Interview with Didier Chanfray (LBA's artist), Gameforever, English version, https://www.gameforever.fr/littlebigadventure-english.php | developer interview, as fetched. These are Chanfray's words, not Raynal's |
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
| M3 | **Humour and heart, a dreamlike tone.** | S10 (snippet): "slapstick adventure with lots of heart". S9: "charm, quirkyness and humour". S6 (wolfza, 2025): "very charming, very cute game with a lot of heart". S1: an "'unhappy-happy' kind of place", guards vanish with a "BOING". S8: "boings and squeaks". S5: the team "wanted to do the opposite" of war and zombie games. R1 rows 3, 8, 11: useful information arrives with a joke. | High |
| M4 | **An ordinary man with an ordinary problem that grows.** | S5: Twinsen "was just an ordinary guy, like you and me". R1 rows 5 and 12: LBA2 opens on the sick Dino-Fly, and the errand passes from person to person into the plot. S6 (DiceOfSeven, 2012): "a story that you can get attached to that pushes you forward". | High |
| M5 | **Choosing how to behave (the four modes), and several ways through.** | S5: "choosing your behavior" is what they "wouldn't do at all today". S1: modes allow "different approaches", "stealth was actually encouraged and rewarded". S8 regrets that the remake's Discreet mode "has simply vanished". R4: each mode throws the ball its own way. *Talking in Aggressive punches people (LBA1)*: unverified recollection. | High (choice); low (the silly uses) |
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

"Ours" is source-reviewed unless marked. "Gap" is none / small / big.

| # | How LBA did it | How ours does it now (where) | Gap |
|---|---|---|---|
| M1 | A hand-made world, more around every corner | 167 rooms and areas, 95 outdoor doors (`door-map.md`, 8.12); Zeelich's isles alone have 55 rooms (`DEPTH-PLAN.md`); the town changes with the story (`townbusy.js` townState). But the user's own notes: Ballastra "a very empty place" (`FEEDBACK-REGISTRY.md` row 126, 4.12); the main island "empty and boring", "nothing to do" (rows 230-233, 7.12, being fixed in stages); Tralu's cave "empty" (row 44, fixed). `DEADENDS-613.md`: about 15-20 Ballastra doors say nothing. `DEPTH-PLAN.md` (25.11, older): the Hamalayi and the underground carry little optional content | **small to big**: rich in Citadel and Zeelich, thin in the Hamalayi (6-7), Ballastra (11-13) and the underground (15-16) |
| M2 | Citizens with routines; nearly all talk; overhead remarks; kindness changes someone else | Residents walk rounds and stop at places (`walkers.js`, `walkrounds.js`); heads turn as he passes; a bump gets a line (`townbusy.js`); Maro and Tilde's overheard talk follows every chapter; minor residents answer in an overhead remark (P116); everyone has a new line after the ending (`epilogue.js`). **But residents ignore what Twinsen does to them.** The ball's hit test reads only `game.enemies` (`actors.js` armReach), and so does the strike. *Automated runtime only (SwiftShader)*, chapter 2 Citadel, one resident (Marda), positions set directly, inputs by key: an Aggressive strike, the attack key and a ball throw produced no line and no reaction. Walking into her did ("Steady! Where's the fire?"). The ball's flight path was not logged, so the throw result rests on the source | **small**: a living town, but it does not answer the player's verbs |
| M3 | Slapstick, "boings", jokes inside useful lines | Running gags that pay off (Mira's report, Gilbert's refund: `FRESH-EYES.md` §16), the Francos' tin "Great Waker" relic, Brix's radio, Arthur's boat race. `FRESH-EYES.md` (19.11, partly fixed since) found that the side cast all speak in one clipped three-beat voice, with repeated counting tics. The humour is mostly verbal; there is little physical comedy from the player's own acts | **small** |
| M4 | A sick Dino-Fly → an adventure | A tap that coughs warm → the well → the shell (`CAMPAIGN-STRENGTHEN.md` §1). The home, the cup, "back for dinner" bookends | **none** |
| M5 | Four modes, several approaches, stealth rewarded | Built (`BEHAVIOUR-MODES.md`): the mode caption, the yard's sneak to the Dino-Fly, Discreet against every enemy, "?" then "!", a stronger Aggressive strike; depots by fight or sneak; Discreet halves sight in the archive and the sandstorm. Normal still has no use of its own. Discreet's lob and overhearing were **not chosen** (24.11) | **small** |
| M6 | The ball bounces 4 times by mode; the world jokes about targets | The LBA2 rules (4 bounces, the arc by mode), flashes, sparks, a sound per surface (`actors.js`, ACTION-SOUND-2); a ricochet to the next enemy; bells, mills, crystals, kites and plates as targets. Outside puzzles and fights the ball has nothing to play with: no object reacts to it just for fun, and no person does | **small** |
| M7 | Clover boxes, keys, a hidden room, many hint-givers | Clover boxes (cap 9 → 13), small keys (`keysclover.js`); singing crystals; the Dark Monk's sealed door with four fragments on two planets (`temple613.js`); the Dino-Fly's secret perch (`dome209.js`); the sewers' treasure room; the Esmer base; the U1-U5 side quests; island favours. No count of "what is left here" anywhere | **small** |
| M8 | Memorable themes, one mood per place | Music per place (`music-by-place.md`), Twinsen's theme in eight pieces; the "mysterious" pass approved as the default (`CHECKLIST.he.md`, after a tester found the music "too bright"); the jukebox; Brix's radio finds the house's own tune. Source: `finale.py`, `homecoming.py`, `revelation.py` and `opening.py` (`tools/music/tracks/`) do not use Twinsen's theme (`themes.TWIN_*`). **Nobody has listened** to the music in this environment | **small**: the big moments do not quote the themes the player has learned |
| M9 | Planets with their own mood; drivable vehicles | Twinsun, Zeelich and (expanded) Ballastra; the light-sail ferry, the glider, the sand yacht, Doran's boat, the town cart, the shuttles (mostly a pick and a film: `vehicles2.js`); the blue strider ridden on Desert Island; the Dino-Fly flown (`dinofly206.js`, on by default); the hop-pack | **small**: most rides are films, not driven |
| M10 | The temple as a tourist park; friendly aliens before the turn | FunFrock's fortress is the Project's station; the asylum is a workers' hostel; Vesk helps first (water, heat posts, the mill line) and is exposed later; home changes in chapter 8 | **none** |
| M11 | Residents teach verbs; visible goal states | Mode captions, tips, Gleb's nudge, the bump and remark lines. The pattern "a person mentions a trick, the world proves it" is used in puzzles (`ADVENTURE_DESIGN.md` ADV-1 to ADV-3), not for play outside them | **small** |
| M12 | Players replay; New Game+ (2022) | Keep Exploring after the ending: new lines for everyone, Vesk's cell, the boat race, Brix's meal, the jukebox. No New Game+, no chapter select, no record of finds. Chapters 17-18 are planned to continue from free roam (`CH17-30-PLAN.he.md`) | **small now; big once the campaign ends at 30** |

## 4. Chapter by chapter (1-16 and free roam)

Source-reviewed from the chapter scripts and the docs named. "Home" means a family moment at the house.

| Ch | Home and warmth | People react, humour | Modes and ball | Secrets, side, return | Mood, menace | Gap |
|---|---|---|---|---|---|---|
| 1 The Well (Citadel) | the tap, Arthur's cup, Zoé's kettle, the napping Dino-Fly | the dry-well town, overheard talk, Brix, Tim (Discreet) | all four modes asked in the yard; the bell and three crystals by ball | clover, the bay rocks, keys | the warm pool, Sendell | M2, M6: the town does not answer the ball or a strike |
| 2 The Joint Project (Citadel) | the house stays dry, then hot; Brix's chair starts | the pump room, Odile's counter, the street after | depot by sneak or fight; Zoé's office in Discreet | the Old Pump, the shipment, the sewers, Arthur's boat (2-7) | Vesk's tour and confrontation | none beyond M2/M6 |
| 3 Zeelich | Zoé on the lighthouse radio | Mill Lane, Kell, Irsa, the street's life | the mills braked by ball; the depot | the Second Bake, the Test Pair, the Esmer line | a new planet; Vesk behind his shield | small |
| 4 The Dig (Desert) | Zoé and Arthur at home have a line | Kesh, Mother Tarra, Hesk | Discreet beats the sandstorm drones; seals by ball | the Wind-Catcher, the School of Magic, Bù's lower halls | the test with a cost | small |
| 5 Steam and Sand | home lines | Kesh's pump turns faster, seen (a visible consequence) | the glider's hatch by ball | the hangar, Dallan | the vent run | none |
| 6 The Pass (Hamalayi) | home lines | Lhar packs, Pim's kite, Yorna | the frozen tree and kite by ball; Athletic | **thin**: the frozen chest (`DEPTH-PLAN.md`) | cold, the winch between surges | **M1, M7** |
| 7 The Observatory | home lines | the monks, Brother Tenpa | mirrors, the frozen window by ball | **thin** | Sendell speaks openly | **M1, M7** |
| 8 Evacuation | home changed; Zoé played | the lane brought to the landing; the evacuation's pace | Zoé's run | Gilbert, Mira, Pippa recruited | the omitted district: the menace is a list | small |
| 9 The Council (Zeelich) | home lines | the petition, the street | Discreet in the archive | Kell's lift, Baldino | Vesk's standing order | small |
| 10 Borrowed Time | Gilbert's washroom | Mira, Gilbert, the governor's rings | valve timing | the Balance Works plate | Oren's voice | small (not runtime-checked here) |
| 11 Ballastra | none found in source | Quill, Tessa, Hobb, Corvin | the jib latch by ball, the counterweight | **thin**: ~15-20 silent doors (`DEADENDS-613.md` D1); "a very empty place" (row 126) | "Everything here floats" | **M1** |
| 12 The House of Balances | none found in source | Fennick, the order book | the knock lever | the test rig | the House's records | not audited in runtime |
| 13 The Cradles | Wenna's brother (a family seen from outside) | Garrow, Nan Odra | — | — | the 304 sleepers | not audited in runtime |
| 14 Baldino's Network | Arthur counts the kitchen pipe on the radio | each ally takes a station: earlier help matters (a strong M2/M4 moment) | five legs in any order | — | the allies answer | none |
| 15 The Shell | — | "her" answers the knocks; Sendell | three pillars by ball, the bank shot taught | **thin** (`DEPTH-PLAN.md`: two crates, reads) | under the world | **M1, M7** |
| 16 The Core | the allies on the radio | — | pylons by banked shots, the guardian | — | the finale | M8: the finale music does not quote Twinsen's theme (source) |
| Free roam | dinner; Brix's table; Zoé and Arthur | everyone's new line; Vesk's cell | — | the boat race, the jukebox, the Temple door | calm | **M12**: nothing to count, no reason to start again |

## 5. Proposals, ordered by magic per effort

Sizes: S about a day, M a few days, L a week or more. "Now" means it fits chapters 1-16 today. "17+" means it
belongs to the chapters still being planned. Each needs the owner named; none touches the main path's flags.

| # | Proposal | Points | Size | When | Owner(s) | Acceptance |
|---|---|---|---|---|---|---|
| 1 | **The town answers what Twinsen does.** A ball landing within about 1.5 m of a resident: a flinch, a duck or a catch, and a short overhead line. An Aggressive strike near one: a step back and a line. Sneaking up in Discreet: a start ("You scared me!"). Talking in Aggressive or Discreet: an opening line that notices it. Generic sets per kind (child, adult, old) as the bump lines have now, plus a few named people with their own. No damage, no guards, never in a scene. | M2, M3, M5, M6 | M | now, every hub | world-life + dialogue; Hebrew and voice | In Citadel, Zeelich, Kesh and Lhar: each verb gets a reaction within 0.5 s; a third repeat gets a different line; play never pauses; the existing remark and bump tests stay green |
| 2 | **Things to play with.** In each hub, 3-5 objects that answer the ball just for fun: a hanging pan rings, tins topple and roll, a weather vane spins, a chime plays a phrase of the place's theme, a child throws it back once. A resident mentions one of them first (M11). Not puzzles; no reward needed (one may hide a coin). | M6, M11, M3 | S per hub (M for five) | now | world-life + sound | each hub's toys react with sound and motion; the ball still returns; no new collider blocks a route (`stuck-sweep.mjs`) |
| 3 | **A new word from home every chapter.** Zoé, Arthur and the Dino-Fly have one new line or one small visible change at the house in every chapter where he can go home. Today the family's home lines are keyed to chapters 4-7 and 9 (`idle_zoe_*`, `idle_arthur_*`). In chapters 1-3, 8, 10 and 14 the family is in the story itself. For 11-13, none was found in the source. Examples: Arthur's drawing of where his father went, the Dino-Fly's mood, the table. | M4, M10, M2 | S | now | narrative + dialogue | every chapter with home access has a home line of its own; none repeats; Hebrew present |
| 4 | **Let the themes come home.** The finale, the homecoming and the revelation quote Twinsen's theme, and the ending dinner quotes the house tune Brix's radio finds, so the big moments are scored with tunes the player has learned. The user listens before anything is merged. | M8 | S-M | now | music | the four pieces use `themes.TWIN_*` or the home tune; A/B clips for the user; no level jump at the joins |
| 5 | **A kindness that changes someone else.** Link 3-4 existing side quests so that finishing one visibly changes another person elsewhere. For example: Arthur's boat win makes Lulu train at the harbour; Brix's radio is heard on the lane's benches; the Second Bake's bread is on the ferry's counter. | M2, M7 | S each | now | world-life + narrative | each link is seen within one later visit; an old save that already did the quest shows it |
| 6 | **One reason to stop in every thin region.** In the Hamalayi (6-7), Ballastra (11-13) and the underground (15-16), each main-path area gets one person with a small want, one find, and one funny line. Coordinate with DEADENDS-613's door lines, not a second pass over them. | M1, M7 | M per region, L in all | now | world + narrative | each listed area has at least one optional interaction; DEADENDS-613's D1 is closed with lines |
| 7 | **What is left to find.** Once the first find of its kind is made on an island, the journal's region section shows a count (crystals, clover boxes, Temple fragments, people helped), never the places. | M7, M12 | S-M | now | UI + journal | counts match the world; hidden kinds stay hidden until their first find; the journal test stays green |
| 8 | **Overheard pairs, smaller than before.** Not chosen on 24.11. Re-offered only as the cheapest form, because proposal 1 would build the same bubbles: one overheard pair per hub, giving a rumour about the current chapter, heard in any mode. | M2, M11 | S after 1 | now | dialogue | one pair per hub; never required |
| 9 | **The side cast's own voices.** A humour and voice pass on side-cast reminder lines: looser, chattier speech for a few people, and fewer counting tics. Check first which of FRESH-EYES's notes (19.11) still stand. | M3 | S-M | now | clarity editor + dialogue | reminders stay clear (the clarity check); at least five characters sound distinct |
| 10 | **New Game+.** After the final chapter: start again with the magic level, weapons and the clover cap kept; the people who know him say a different first line. LBA2's 2022 update did the same (S9). | M12 | M | **17+** (after the campaign's last chapter, so it does not cut chapters 17-18 off from free roam) | story + save | a finished save offers it; nothing gates on a kept item; old saves load |
| 11 | **One vehicle you drive.** The sand yacht or Doran's boat steered by the player on its own water or sand, as LBA2's car was (S2). | M9 | L | **17+** (Part B returns to every region) | locomotion + vehicles | a ride by input with no film; no stuck spots; the frame rate holds |

Order of value per effort: 1, 2, 3, 4, 5, then 7, 6, 9, 8; 10 and 11 when chapters 17+ are built.

## 6. Already built or already decided (not re-proposed)

The mode caption, the yard's mode steps, Discreet against every enemy, "?"/"!", the Aggressive strike
(`BEHAVIOUR-MODES.md`); clover boxes and keys (`KEYS-CLOVER.md`); the Temple of the Dark Monk's door
(`TEMPLE-613.md`); the Dino-Fly's flight and secret perch; the jukebox; Brix's table and the other U1-U5 side quests;
the "mysterious" music pass (approved). Discreet's lob was not chosen (24.11) and is not raised again. Overhearing
was not chosen; it appears here only in the smaller form of proposal 8, which says why.

## 7. Runtime evidence and checkpoint

- Probe: a scratch script outside the repository. It boots `tests/fixtures/campaign/base-03.save.json` (chapter 2,
  Citadel), stands Twinsen 1.6 m from the nearest resident, and by key tries Aggressive Space, K, F (the ball),
  an Athletic run into her, a Discreet walk into her, and E. Result: only the bump (and the talk) answered. The
  Discreet line was the Athletic bump's bubble still showing, not a reaction of its own. *Automated runtime only
  (SwiftShader)*; one resident, one chapter.
- Not run: chapters 10-13 and the underground in the game. Their rows rest on the source and the docs.
- Next task: the user picks from section 5. If proposal 1 is picked, its single writer is whoever owns `townbusy.js`
  and `walkers.js` Remarks, and the ball hook sits in `actors.js` (the ball's flight), shared with the combat owner.
