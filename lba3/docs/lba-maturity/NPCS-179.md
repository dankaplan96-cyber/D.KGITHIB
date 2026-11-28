# NPCS-179: the character pass, stage 2 (P179, P184, P178), and Gleb the Chronicler

Branch `npcs179`. Base: `05ef5e8b` (ccr-c1c2c4b9-dep6ed, "CHARS-175 merged as default; NPC wave started").

**Evidence label: automated runtime only (SwiftShader, headless Chromium).** Nobody played these people. The pictures
and numbers come from scripted runs that set each chapter's flags and put the hero next to each person.

**The sheet:** `captures/npcs-179/sheet.png`: one frame per new person in place, the spaceport's Zeelichians, and the
busiest square before and after.

## What changed, in short

- **The first wave of LBA2's people (P179), plus Old Tim and Gleb.** Thirteen people from LBA2 (Anatole and Carlo are
  two of the twelve), plus Gleb the Chronicler. All are additions. They use existing race bodies (CHARS-175's) in their
  own clothes (`colors`: a recolour of the shared model, never a new model) with one or two small pieces each
  (`src/game/npckit179.js`).
- **Zeelichians at Citadel Spaceport (P184).** Three Esmers: Vrell, a traveller in the terminal (stuck while flights are
  grounded); Maun, ship crew in the terminal (while ships fly); Tosk, a loader on the apron beside Gurt (every phase).
- **A quarter fewer generic walkers (P178).** Citadel's street roster goes from 12 to 9 generic residents: Oda (the
  market-goer), Marda (the harbour walker) and Granny Ume (the old woman on the benches) leave. These are the three
  "candidate slots" LBA2-NPCS.md §6 names. Zed and Felix walk part of what they walked. Every story person and every
  named LBA2 person stays.
- **Two small side stories**, as LBA2-NPCS.md proposes: Miss Bloop's case and Amos's note. Neither touches a main-path
  flag.
- **New flags only** (an old save loads; every new story starts as for a new player): `n179_bloopAsk`, `n179_bulb`,
  `n179_bloopDone`, `n179_bloopSaid`, `n179_amosNote`, `n179_raphKnew`, `n179_amosRead`, `n179_amosDone`, `n179_oldTim`,
  `n179_timName`, `n179_gleb`.

## Who, where, when (the three states)

Chapters are the 16-chapter order. "Ord" means the everyday. "Crisis" means Citadel's evacuation (ch 8) and the council
(ch 9). "After" means chapter 10 on and the epilogue.

| Who (LBA2) | Body, look | Where | Ord | Crisis | After |
|---|---|---|---|---|---|
| **Zed** (Grobo mushroom picker) | `hesk`; rust shirt, olive trousers, a straw hat, a basket | Citadel: his two warm mushroom rings (one by the lane's top, one by the pink house's heat post), the lane-top bench, his door (the pink house) | ch 1 on; dry-well and hot-water lines | stays (with Maro and Tilde): his basket packed, on a plaza bench | his bench in the sun |
| **Felix** (Rabbibunny, only catches crabs) | `ilka`; yellow oilskin over navy, a rod | Citadel quay: rod over the south edge, his crab pot, crabs to Neska at the trading house, a bench, the quay house's heat post (ch 2); no door of his own (the houses by the quay are Nell's shop and the baggage claim) | ch 1 on | stays: at his fishing place offering his boat ("holds six"), then a bench | "a whole fish" |
| **Amos** (the Quetch in love) | `lharMan`; a rumpled brown jacket, a bag of cough drops | sits on a stone under the plateau's tree (static) | ch 1 on | at the tree: "I'll go when she goes" | epilogue line; after the note, "we walked round the square" |
| **Miss Bloop** (museum manager) | `yorna`; lilac dress, half-moon glasses, a rosette | Mr Bazoo's shop (LBA2's museum building): at her case (the bust and the tunic beside it), a word with Mr Bazoo; her corner is 1.3 m and more off the door's arrival point | ch 1 on | not there (the room keeps Mr Bazoo only) | her `_home` line in the epilogue |
| **Old Tim** (LBA2's waiter) | `lharElder`; white jacket, black bow tie, a tray | Chez Luc: two tables, the bar's end | ch 1 on | not there (the room keeps Luc only) | `_home` line |
| **Ferdi** (the boy who wanted to be a spaceman) | `farmerC_b` (a young Grobo); pilot's jacket, leather cap with goggles, scarf | Citadel Spaceport terminal: a back-row seat, a coffee, the ticket counter | grounded (ch 1–3) / flying (ch 4 on) | evacuation and council lines | `_a0` |
| **Leone** (Ker'aooc's housekeeper) | `sphero2`; rose apron dress, the umbrella (furled, a cane) | beside Ker'aooc in the School's hall (static) | ch 4 on | `le_crisis` | `le_after` |
| **Tabata** (Quetch wizard) | `nell`; deep blue with gold, a tall star hat | the School's classroom: the blackboard, the second bench group, the open edge | ch 4 on | same | same |
| **Anatole** (Sphero bowler) and **Carlo** (Quetch bowler) | `sphero1` in cream with a sailor's cap; `lharMan_b` in a waistcoat and flat cap | Kesh, a bowls pitch beside the yacht stop's board (Port-Ludo is #73's, later): the jack and six balls; every 11 s one of them kneels to measure (static) | ch 4 on; ch 5 with the ferry taken: "No ferry? Good." | ch 8 lines | epilogue: "One point. Out of kindness." |
| **Johnny Rocket** (Sup explorer) | `ztri1`, **new outfit**: white suit, gold tie, white silk scarf, dark glasses | the Imperial Hotel, Otringal: on the far deck chair by the pool (static) | ch 4 on | `jr_crisis` | `jr_after` |
| **Queen Astrid** (Mosquibee queen) | `zbee2`; royal purple, a big gold crown | Mosquibee Island: by the great hive, the tended hives | ch 4 on (`ip_..._0/1`) | `_crisis` | `_after` |
| **Colonel Kroptman** (LBA1 rebel colonel) | `sphero1`; faded olive, beret, medals, a walking stick | Lhar's shrine (ch 6 until the second trip), then the monastery camp's fire (static) | ch 6–7 | `kr_mend` (Lhar being mended) | epilogue back in Lhar |
| **Vrell** (P184, Esmer traveller) | `nara_b` in teal, with her case | terminal: by the west wall, the counter, the luggage trolley | grounded: stuck on Twinsun; flying: home and back | not there (the project's ships carry Twinsunians) | `_a0` |
| **Maun** (P184, Esmer ship crew) | `oku_b` in white and blue | terminal: the counter's end, by the seats | flying only | (council: there, flying lines) | `_a0` |
| **Tosk** (P184, Esmer loader) | `xil` in rust | apron: the cargo stack's far side, the trolley, the cargo stacks (clear of the walkway and the pad's ring) | every phase | `_e0` | `_a0` |
| **Gleb the Chronicler** (thanks to Gleb, pilot tester) | `sphero2` in slate blue; round glasses, pencil, a red notebook, a satchel of notebooks | by Citadel's notice board (ch 1–3 and the epilogue), Kesh beside the yacht stop's board (ch 4–5), Zeelich's street by the plaza (ch 6 on) (static) | see below | `gl_crisis` among his notes | — |

The Tim line: Old Tim says a boy in town is named after him (`rs_oldtim_1`). Once Twinsen has spoken to Old Tim, our Quetch
boy Tim says once: "Old Tim at Luc's? I'm named after him. He saves me the cherry off every glass." It is held back while
a chapter waits on Tim (`pendingTalk`) and is said only on Citadel.

### Gleb the Chronicler

He is the user's thank-you to the pilot tester whose notes shaped P175–P192. He is a Sphero traveller writing *The
Chronicle of Twinsun*. Spoken to, he says one note (he remembers faces, counts what changed, points to Miss Bloop, the
bowlers, Zeelich's prices), then a gentle word toward what the player is doing now. That word is the HUD's own objective
line ("My notes say you're after this: …"), so it never says more than the game already shows. With no objective he
says "nothing pressing". No flag but `n179_gleb` (his introduction said once).

**Credit:** the ending card now ends with a small line under its thanks: "Gleb the Chronicler — with thanks to Gleb,
pilot tester" (`ep_credit_gleb`, `story/epilogue.js showEnd`). The first name only; the user decides about a full name.

## The side stories

**The Project Years** (Miss Bloop, from the water's return in ch 2).
1. Miss Bloop asks for "one real thing from these years" for her new case.
2. If she is asked again, she hints at Tibbo.
3. Tibbo (the Fix and Fill: a repair kept, LBA-style) gives the first heat-post bulb on Citadel to burn out. He was told
   to throw it away and didn't.
4. Back at Miss Bloop: 15 kashes (CLOVER-BALANCE: kashes, no leaf), and the bulb stands in her case from then on.
5. The case's label can be read (E at the case).

The bulb is a new item. No main-path item is used.

**The note under the tree** (Amos, once Raph has his guitar back: `w4r_found`, H-11).
1. Amos gives a note for the pharmacist.
2. Optionally, Raph on Otringal: "She's known for years."
3. The pharmacist reads it: "He could just say hello."
4. Amos: "She said hello. I said cough drops. It's a start." His epilogue line changes.

No reward, as the research proposes.

## Lines (English; the Hebrew is in `text/he/npcs179.js`)

All the keys are new, in `src/game/text/npcs179.js`. No chapter 1–4 line was edited.

- **Zed:** "No rain for a month, and look: mushrooms. Warm ones. I'm not complaining." · "They come up round the heat posts now. Mushrooms like the Project. I'm not sure the Project likes mushrooms." · "Don't swim off the headland. It gets deep all at once. Ask me how I know." · "Sun on my back, a basket on my arm. Some people want more from life. I've met them. They look tired." · "Shh. You have to sneak up on a mushroom." · (ch 8) "Packed? I'm packed. The basket comes. The basket always comes." · (epilogue) "Back on my bench, back in the sun. The mushrooms waited for me. Good mushrooms."
- **Felix:** "No water in the well, plenty in the harbour. The crabs won't share it." · "The water by the quay is warm now. The crabs come up to sit in it. So do I." · "Twelve years, and still nothing but crabs. Now the Esmers pay double for them. I don't understand money." · "Tralu Rock? They named an island after it? Then I'm staying on this one." · "I used to throw the crabs back. Now Neska buys them. The crabs liked it better before." · "Quiet, please. Something's nibbling. It's a crab. It's always a crab." · (ch 8) "My boat holds six. Tell Zoé. Six, if they don't mind crabs." · (epilogue) "A whole fish today. A real one. I let it go. I didn't know what to do with it."
- **Amos:** "I bought cough drops today. I don't have a cough. I have a pharmacist." · "Every day I go in. Every day I buy something. I'm the most cured man on Citadel." · "Her brother plays that tune on Otringal now. The cliffs have been very quiet." · "Would you take her this? It's a note. A short note. I wrote it forty times." · "Don't read it. It's not interesting. It's very interesting. Don't read it." · "Did she read it yet? Don't tell me. No, tell me." · "She said hello. I said cough drops. It's a start." · (ch 8) "Everyone's at the depot. I'll go when she goes. I can carry jars." · (epilogue) "One day I'll just say hello. Today I said nothing, very bravely." / "We walked round the square twice. She talked. I nodded. I'm very good at nodding."
- **The pharmacist:** "From Amos? He was in this morning. For cough drops. Again." · "He could just say hello. He comes in every day. I'll tell him that. Myself." **Raph:** "A note for my sister, from the cough-drop man? She's known for years. Go on. She'll laugh. Kindly."
- **Miss Bloop:** "Admission is fifteen kashes. Not for you, of course. For you, ten." · "My old clerk retired. He still comes in and asks me for the fee." · "That bust is Twinsen. People say it looks like nobody. Nobody has complained." · (epilogue) "We reopen on Monday. Admission free. Don't tell anyone. They'd come." · (the case) "I'm opening a new case: The Project Years. All I need is one real thing from these years. Something that was there." · "Not a souvenir from the spaceport. They sell those by the crate. A real one." · "Still nothing for my case? The label is ready. The label is lonely." · "Ask Tibbo. He fixes half of Citadel and keeps the other half in his drawers." · "A dead bulb! From the first heat post! Look at the soot. That soot is history." · "Fifteen kashes, and your name on the label. Small print. Very small." · "Have you seen my new case? People stop to look at a bulb. That's a museum." **Tibbo:** "A souvenir for Miss Bloop? Here. The first heat-post bulb on Citadel to burn out. The Project said to throw it away." · "I didn't. I never throw anything away. That's how you run a repair shop."
- **Old Tim:** "No water in the well. Luc's making the soup with lemonade. Don't order the soup." · "Fifty years at Luc's tables. The tables are newer. I'm not." · "There's a boy in town named after me. He's quicker with a tray. He's quicker with everything." · "Soup of the day is soup. It's been soup for fifty years. Nobody has asked for the menu." · "Mind the tray. Mind the glasses. Mind your elbows." · (epilogue) "A party in Bug Street, and they still come here after. Good. I'd miss them." **Tim:** "Old Tim at Luc's? I'm named after him. He saves me the cherry off every glass."
- **Ferdi:** (grounded) "Grounded. Project order. I've polished the same lever four times." · "The last time I flew to Zeelich I was eight and nobody asked me. This time I'll be driving." · (flying) "Daily to Zeelich. My old class flies free. Every one of them said no, thank you." · "Second pilot. I sit on the right, and the first pilot tells me what I did wrong." · (ch 8) "Project ships only. They let me carry the bags. I'm a very qualified bag carrier." · (ch 9) "The council counts everyone on every flight now. I don't mind. Somebody should." · (after) "Flights again. A window seat for anyone who asks. They all ask."
- **Vrell:** "Stuck on Twinsun until the flights run. My family thinks I'm on holiday. I am, now." · "Your suns are very loud. I mean bright. In Esmer it's the same word." · "Home, then back next month. I've started buying your soap. Don't tell anyone above the clouds." · "I came for a week, twelve years ago. I still have the return ticket somewhere." **Maun:** "Ship crew. I check the seats, the belts and the faces. The faces are the hard part." · "Twinsunians always ask if we have rain on Zeelich. We have clouds. They're below us." · "Full ships both ways again. We count the cases twice. People bring presents." **Tosk:** "No passengers, but the cargo still flies. Glaze, spice and someone's piano." · "Gurt lifts with his back. I lift with my head. We both get there." · "Twinsun crabs, packed in seaweed. Very fresh. Very angry." · "Project cargo only, and people's bags. The bags are heavier. They're full of homes." · "Cases on, cases off. I'd say I'm bored, but the piano came back."
- **Leone:** "Mr Ker'aooc sees everybody for everything. The appointments are mine." · "This umbrella has been stolen once. Once." · "The bowls players come every week. Their backs are fine. They come for his tea." · (crisis) "Half of Citadel is on the waiting list. I've put them in order of complaining." · (after) "Mr Ker'aooc took a day off. He spent it treating me. I wasn't ill. He insisted."
- **Tabata:** "The last time Zeelich offered wizards a free trip, I spent it inside a statue." · "A plan that saves thirty in a hundred. I've seen a list like that before. I was on it." · "I read every offer from Zeelich twice. The second time upside down. You'd be surprised." · "I told Zoé about the kiss myself, years ago. We get on very well."
- **Anatole:** "My back is perfect. Ker'aooc says so. Carlo says it's unsporting." · "Thirty years with the same partner. Spheros don't change partners. Or scores." · (ferry taken) "Carlo is delighted. He's never been delighted before. It's unsettling." · (ch 8) "Citadel's packing? We'll keep the pitch warm. Somebody has to." · (epilogue) "Carlo gave me a point. I'm worried about him." **Carlo:** "Mr Twinsen! Mind the jack. Last time, you stood on the jack." · "Twelve years, and he still claims that point. The point is mine." · "No ferry? Good. Fewer people walking through the game." · "They're moving a whole town, and nobody has touched the jack. That's civilisation." · "One point. Out of kindness. Don't write it down."
- **Johnny Rocket:** "Johnny Rocket. Yes, that one. First Zeelichian on Twinsun. Also the first to get sunburnt there." · "The Project pays me to smile on its posters. One day I'll read what I'm smiling at." · "Haskel went down a mine. I went to another planet. We don't discuss it." · "My memoirs. Chapter one. Still chapter one. A lot happened before breakfast." · (crisis) "Everyone wants a word from me about Twinsun. For once, I'm listening first." · (after) "They've taken my poster down. I asked to keep it. It's in my room, smiling at me."
- **Queen Astrid:** "Everyone with a plan for Zeelich comes to this hive first. I listen. Then I count my bees." · "The last time Zeelich held a grand ceremony, I stayed home. They came and fetched me anyway." · (crisis) "The bees won't land on the east side. They're never wrong. I'd like them to be." · (after) "The bees land everywhere again. I've stopped counting them. Mostly."
- **Colonel Kroptman:** "Colonel Kroptman, retired. The last time I crossed this pass, I came back in a tank. You'll walk. Listen to Yorna." · "FunFrock's fortress is ice to the roof now. Good. I never liked the wallpaper." · (camp) "A camp, a fire, a roll call. I've missed this. Don't tell my knees." · (mending) "Half of us go down to mend Lhar. I supervise. Somebody has to point." · (epilogue) "Home in Lhar. I've hung up the beret. It keeps falling down again."
- **Gleb:** "Gleb, chronicler. I'm writing The Chronicle of Twinsun. Twelve years of it. I'm on page four." · "I remember every face from twelve years ago. Some have new hats. I write the hats down too." · "I've counted the purple tins. I haven't reached one either." · "Miss Bloop? Bazoo's shop, the corner case. She'll talk your ear off." · "Noted: the well. Everyone stands round it now, just to listen." · "Two old friends by the yacht stop, arguing over one point. Twelve years. Still one point." · "Zeelich changes slower than Twinsun. Except the prices. I write those in pencil." · "Everyone's packing, so I'm writing faster. Somebody should remember how it looked." · "My notes say you're after this: {the objective}" · "My notes say nothing pressing. Take a walk. I'll write it down."

Every speaker has a voice (`src/engine/voice.js`, NPCS-179 block; women and men in the VOICE-SEX lists).

## The walkers removed, per place (P178)

| Place | Generic walkers before | Removed | After | Filled by |
|---|---|---|---|---|
| Citadel's streets (`walkrounds.js` citadelRoster) | 12 (Oda, Brix, Maro, Tilde, Garrick, Pico, Dot, Marda, Tobb, Neska, Tibbo, Ume) | Oda, Marda, Granny Ume (25%) | 9 | Zed (the lane's top, the square's edge) and Felix (the harbour), named LBA2 people with rounds of their own |
| Zeelich's street, Kesh, the terminals, the islands | unchanged | — | — | additions only, as listed above |

Their lines stay in `text/walkers.js`. To restore one, put its roster entry back from `05ef5e8b`. Sana's and Old Dorje's
dress numbers are pinned, so the shift in DRESS-1's numbering left nobody else's clothes changed. This was checked: the
dress numbers of all 199 base cast entries were dumped and compared.

**Decision for the user:** the coordinator's brief said "every named NPC stays". Every resident on the street roster has
a first name (`n_oda`...), and LBA2-NPCS.md calls these three the "candidate slots" with the fewest story hooks. They were
read as the generic walkers P178 means. If the user counts them as named, putting them back is the one change above.

## Cost (the busiest Citadel spot)

The tool is `SERVE=1 node tools/npcs179-measure.mjs <out.json>`. It runs the benchmark's `street` route: the square, the
shop and its people, the camera turning. Settings: chapter 2 with the water back, quality Medium, 1366×768. The residents
are stepped in full for a minute first. Then every third frame of 9 s is counted (90 frames). The base is `05ef5e8b`,
run before any change.

| | Draw calls (avg / max) | Triangles (avg / max) |
|---|---|---|
| Before (base) | 159 / 255 | 502,464 / 897,616 |
| After, Gleb hidden (`HIDE=gleb`): the wave and the cut alone | **159 / 256** | 503,714 / 899,620 (+0.25%) |
| After, everything (Gleb by the square's notice board) | 162 / 258 (+1.9%) | 506,333 / 905,076 (+0.8%) |

- **The wave is flat.** At the square, the three retired walkers pay for Zed, Felix, their hats and rods, and the props.
- **Gleb costs about 3 calls** on average over the turning view (when he is in frame: his body, eyes, mouth and two kit
  meshes).
  - His kit is merged per bone: glasses and satchel on his body, notebook and pencil in his hand. That is two meshes, down
    from the first build's four.
  - He stands where the coordinator placed him, at the square's notice board. The user can move him to the harbour path's
    notice board to make it exactly flat.

**Density.** Street residents within 30 m of the square's middle, sampled every 0.5 s for 2 minutes after a minute's run
(`tools/npcs179-shots.mjs … square`):

| | Average | Max |
|---|---|---|
| Before | 6.95 | 9 |
| After | 6.23 | 8 |

Citadel's street roster goes from 12 generic residents to 9 generic plus 2 named LBA2 people.

**What is cheap by design:**
- Each new piece is one merged mesh per bone on the game's shared vertex-colour material, with no shadow pass.
- The props in the world are one Kit per place.
- The people who stay at one place (Amos, Leone, Anatole, Carlo, Johnny, Kroptman, Gleb) have no walker, no planner and
  no round.
- The walkers among the new people (Zed, Felix, the room people, Astrid, Tabata) use the existing LOD:
  - The walkers suite measured the whole street population at 0.282 ms a frame with most residents far off.
  - In full, it measured 1.20 ms a frame with every resident simulated.
  - Both are CPU figures in headless Chromium.

## Tests (the user's rule: `walkers` once, `dialogue-check`)

- **`node tests/dialogue-check.mjs`: PASS** (6847 keys; Hebrew 6852 of 6852, 100%).
- **`SERVE=1 node tests/walkers.mjs`**, run once: **36 PASS, 1 FAIL.**
  - The failure is the check "in the evacuation the streets are empty but for Maro and Tilde". Zed and Felix now stay
    too, as designed (LBA2-NPCS.md: Zed will not leave without his basket; Felix offers his boat).
  - The run reported `{"during":4,"stayed":"felix,maro,tilde,zed","after":11}`.
  - The check's literal was updated after the run to expect the four. It was not run again (the user's rule: once).
  - After the run, Felix lost his door stop (the quay's houses are Nell's and the baggage claim) and Miss Bloop's corner
    moved. A scratch probe re-checked them: Felix's stops are walkable, off the doors and places, and every leg of the 11
    rounds has a route. The suite was not rerun.
- Every other check passed:
  - The 11 Citadel residents, their 65 legs routed.
  - Nobody inside a collider, on a doorway or pushing the hero.
  - Zed is talked to while walking.
  - Felix is the stuck-and-replan case.
  - Zeelich's street and Kesh are unchanged.
  - No page errors.
- **Scripted probes** (scratch, not kept), automated runtime only:
  - Every new person appears in each place and chapter listed above, with no page error.
  - Zed's and Felix's stops are walkable and off the story's doors and places.
  - The dress numbers of all 199 base cast entries are unchanged, once Sana's and Old Dorje's were pinned.
  - Both side stories were played by talk through the story's own talk path, with the lines checked:
    - Miss Bloop asks, then Tibbo gives the bulb (an item).
    - Miss Bloop takes it: 15 kashes and a journal entry.
    - Amos gives the note (an item), the pharmacist reads it, and Amos's after-line follows.
  - Gleb said his introduction, then "My notes say you're after this:" with the chapter's own objective line.
  - The new flags were in the save that followed.
  - This was staged: the chapter was set by flags, not reached by play.

**Edited, not run** (they named the retired residents; the coordinator's full round runs them):
- `tests/overhead-remarks.mjs`: Pico for Oda.
- `tests/townlife.mjs`: Brix, Pico, Tobb and Maro for the `_gone` lines.
- `tests/solidnpc.mjs`: Zed's bench for Ume's shared bench.
- `tests/interior-life.mjs`: the cast count, 48 → 55 room and port people, pending 39 → 45, street 47 → 46.

**Touched, neither run nor edited** (the coordinator's round):
- `tests/island-people.mjs`: Queen Astrid is a fifth person on Mosquibee Island.
- `tests/residents.mjs`: Tabata joins the School classroom's group.
- `tests/interior-life.mjs` room audits: the new room people stand off the furniture. A scratch sweep put each one at every
  stop after its work step and found none inside a collider. Miss Bloop's case stop is 1.75 m from the shop's arrival
  point, and Maun is off the luggage scale.
- Any suite that asserts only Maro and Tilde stay on the streets in chapter 8.

## Files

- New: `src/game/npckit179.js` (the pieces), `src/game/npcs179world.js` (places, props), `src/game/story/npcs179.js`
  (the static people, the two side stories, Gleb), `src/game/text/npcs179.js`, `src/game/text/he/npcs179.js`,
  `tools/npcs179-measure.mjs`, `tools/npcs179-shots.mjs`, `tools/npcs179-sheet.py`, this file.
- Changed:
  - `src/game/actors.js`: `def.colors`, `def.kit`.
  - `src/game/walkrounds.js`: the cut, Zed, Felix.
  - `src/game/roomlife.js`: Old Tim, Miss Bloop, Ferdi, Vrell, Maun, Tosk.
  - `src/game/storylife.js`: Tabata, the two pinned dresses.
  - `src/game/islandlife.js`: Queen Astrid.
  - `src/game/story/citizens.js`: Zed and Felix stay in the evacuation.
  - `src/game/story/index.js`: the module registered.
  - `src/game/story/epilogue.js`: the credit line.
  - `src/engine/voice.js`: the voices.
  - `src/game/he-text.js`: regenerated.
  - `tests/walkers.mjs`, plus the three edited suites above.

## Open, for later

- Johnny's new outfit is a recolour of `ztri1` plus a scarf and glasses. It is not a new `cast_poly` model. A white-suit
  model of his own is an M-cost follow-up if the user wants it.
- Amos and the pharmacist do not walk the square together in the epilogue. Amos's line says they did. A walk needs a
  round for the pharmacist outdoors.
- Anatole and Carlo move to Port-Ludo's pitch when #73 builds it.
- Wave 2 (LBA2-NPCS.md §8) is untouched.
