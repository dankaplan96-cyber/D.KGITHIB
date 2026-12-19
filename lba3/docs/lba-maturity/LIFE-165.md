# LIFE-165: life in the enlarged rooms (a plan; phase A built, and from phase B the Water Office's quest and B3, the Hacienda's quest and B1, the Temple of Bù's quest and B2, B5 in Bersimon's tent, and B6/B7 in the two caves)

The owner (17.12): the rooms rebuilt at LBA2/LBA1 size (ORDER-161, branch `origin/local/order-161`, docs ROOMS-161 to
ROOMS-161e) must not feel empty. His choice: **people + one thing to do**. In every enlarged room, 2–3 people whose lines
follow the chapter, and ONE thing to find or do. The big rooms also get ONE small quest, and some get a mini-boss.
Built after the merge of order-161; this file is the order for that build.

**Read first.**
- Sources: ROOMS-161 to 161e and the tail of `tools/testlab/WORLD_ART_REQUESTS.md` (order-161); `docs/TWELVE_YEARS.md`,
  `STORY_BIBLE.md`, `docs/COMBAT.md`, `CLOUD_ORDERS.md` (17.12 decisions) and PLACES-164 (current branch); the cast and
  their lines in `src/game/text/` and `src/game/story/`.
- Everything here is **code-read and planned, not played.** Nothing claims anything about LBA1/LBA2's people, ships or
  history beyond what the game already says. All of it is ours, and no asset or text is copied from the originals.
- **"Big room" quests.** The list is read as six: the Hacienda and the Temple of Bù (each one quest through its rooms),
  `office`, and the School's `school`, `schoolfoyer` and `schoolpractice` (three links of one chain, each link with its
  own payoff). That makes four quest lines.
  - 12 of the 14 big rooms carry a quest step. `bu_ship` and `bu_craft` carry mini-boss B2 and its reward instead.
- **Chapters.** ORDER is well(1), project(2), zeelich(3), dig(4), steam(5), pass(6), observatory(7), evacuation(8),
  council(9), throttle–survey(10–13, the expanded campaign), network(14), shell(15), core(16), home. Lines use the keys
  that already exist:
  - Citadel people: `_dry` (ch. 1 before the water), `_hot` and `_gone` (ch. 2), `_evac` (ch. 8), `_home` (the epilogue);
    any other chapter says the plain lines (story/citizens.js).
  - Desert Island people: Kesh's `dry / wet / steam / after` (story/kesh.js lifePhase; ihomes.js keepers).
  - The Temple: BU-70's `_steam / _evac / _net / _home`.
- **Flags.** One prefix, `l165_`, all new and optional; an old save has none. A fight's progress is never saved, only
  its result (`l165_b_<id>`). A save made mid-fight loads with the boss back at its start.
- **One switch.** `?life165=old` removes every placement, line, thing, quest and boss below, and the rooms stay as
  ROOMS-161 built them. Under `?rooms161=old` the new rooms do not exist, so nothing here appears. Shared rooms (tavern,
  office…) keep their old people at their old spots. A save with a half-done `l165_` quest loads under either switch; the
  flags are kept but not read, and taking the switch off again resumes the quest where it was.
- **Cost rule (bounded activation).** Every person here exists only while their room is the active scene (the keepers'
  and roomlife's existing rule). A boss is created only on entering its room in its chapter window and removed on
  leaving. Nothing runs offscreen.
- **Never** move a main-path NPC away from their story spot in a chapter that needs them, block a door, or put a boss
  between a door and the way on. People keep the doorways, the counters' fronts and the lift plates clear.
- **Name collisions found (for the narrative owner, not fixed here):**
  - "Old Fenn" is both the Chez Luc regular (`n_fenn`) and the Hacienda sweeper (`n_ih_hcfenn`), and Principal Island has
    a fiddler Fenn. Suggestion: the sweeper becomes **Old Fennet**.
  - "Dov" is both the spaceport's `n_dov` and the Hacienda fitter `ih_hcdov`.
  - The Hacienda's "Mirra" sits beside the Water Office's "Mira".
  - The Citadel school's pupil "Pim" (`n_cs_pim`) shares a name with Yorna's grandson.
- **New characters: three** (Pava, Marit, Orla), each in one room where no existing person can stand without leaving a
  story spot empty. CLOUD_ORDERS of 17.12 tells the room builder to add none; the people are this plan's job.
- **One person, one place.**
  - A keeper (`ihomes.js` KEEPERS) stays in their one room.
  - Anyone else shown in a second room is there only in the chapters given, and their first spot is empty then.
  - The marks "(spot: checked)" or "(spot: not checked)" say whether that was confirmed in code for this plan. Every
    "not checked" placement needs its owner's OK at build.
  - Checked: Dallan is on the main path all through chapter 5 (`story/steam.js`), so he is not placed in the Temple's
    upper hall. Bram stands at his pump in every chapter (`story/life.js`), so he is not placed indoors. Tim and Lulu are
    cast in chapter 1 (`chapter1.js`), on the quay in the evacuation (`castrounds.js`) and in the epilogue.
- **Rooms with fewer than two people, on purpose:**
  - the two small baths (9.6 × 8.7 m), each with its keeper and a quest step;
  - `nbrhouse`, a widow's home;
  - `sewervault`, a child's hideout;
  - `sewerglobe`, a sealed hall;
  - `bu_craft`, `bu_well` and `hc_secret`, places nobody goes.
  Each has its thing to do instead.
- **Rooms are entered with an autosave** (checked: `main.js` enterRoom calls `save(false)` unless a cinematic changes
  scenes), which the bosses' "Lost" lines rely on.

---

## The Hacienda (Desert Island, from chapter 4; `?desert73=old` has no Hacienda)

**Quest: "Who Rides the Plate"** (chapter 4 on, optional; flags `l165_hc1` to `l165_hc5`). Its parts are already planted
in the rooms: Dov's polished rail, the new chain on the grille, the owner's "drain", Mirra's buckets and Fenn's dry
fountain.
1. **Bar.** Tomas complains that the drinks are warm at the cold price. The owner: "The cold room's shut. Repairs."
2. **Courtyard.** Fenn: the owner used to go down "for ice", and since the Project cut into the Temple (chapter 4)
   nobody goes down but Mirra.
3. **Women's bath.** Mirra admits she rides the plate to fetch cistern water while Kesh's line is dry. On her last trips
   something knocked past the grille, and the water came up warm.
4. **Men's bath.** Dov: "Stand on the plate. It goes down. That's all it does." He keeps the lever; the lift never locks.
5. **Under the baths.** A strainer-tick has come along the water channel under the grille. It has wedged itself in the
   cistern basin's outflow grate, so the basin's water stands and warms while the channel beside it runs on (mini-boss
   B1). Once it is beaten, the basin drains into the channel again and its water is cool.

Payoff:
- The owner pays 10 kashes "for the repair".
- From then, a cold drink at the counter (talk to the owner) restores a little life once per visit. No shop is added.
- Mirra's bucket is cool again.
- In Kesh's `after` state, the courtyard fountain runs a thin trickle. That pays off Fenn's "maybe this fountain runs
  again".
- Two jars stamped HACIENDA stand on Kesh's cool room shelf (keshlife.js; needs the Kesh owner's OK).
- The grille's chain stays on; its look now says the owner put it there after the knocking.

### `ih_hacienda`: the bar (18.2 × 17.4 m)
1. Why go: the Hacienda's front room, the way to the courtyard; chapters 4 to the end.
2. People:
   - **The owner** (`ih_hacowner`) behind the counter at his new spot, facing the room.
     - dry: "Cold drinks! Well. Drinks."
     - steam: "Everyone wants a cold one. So do I."
     - after quest: "Cold from the cistern again. Don't tell the Project. They'll want a meter on it."
   - **Tomas** at the high table (existing lines), plus the quest's line: "Warm drink, cold-drink price. I'm a miner, not a
     fool. Mostly."
   - **Sabi** by the west wall (existing lines; a keeper, so she stays). Quest line:
     - "Downstairs? I sell sand-proof things. Not water-proof. Ask Mirra."
3. Thing to do: **the notice board** on the west wall. Read, it lists the Hacienda's "lost and found": one lost item, "a
   left boot, size: big". The boot lies under the long table in the south half. Taken to Fenn in the courtyard, he trades
   it for the right one he has kept for years ("Now I have a pair. Of what, I'll think about"), and gives 3 kashes.
4. Quest: step 1.
5. `?life165=old`: the owner and Tomas say only their existing lines; no boot; no quest line.

### `hc_court`: the courtyard
1. Why go: between the bar and the two baths; chapters 4 to the end.
2. People:
   - **Fenn** (Old Fennet if renamed), 1 m north of the fountain's rim, with his broom (existing lines). Quest lines:
     - dry: "The owner used to go down for ice. Twelve years, no ice. Lots of going down."
     - after: "It trickles! I'm sweeping round it now. Very carefully."
   - **Pava** (new), the owner's niece, at the table in the shade folding cloths (all of Kesh's states):
     - dry: "My uncle says the cold room is shut for repairs. My uncle says many things."
     - wet: "Kesh has water and we have a dry fountain. Visitors find it charming. I find it sandy."
     - after quest: "It trickles! Fenn hasn't stopped smiling. It's unsettling."
3. Thing to do: **the barred street gate.** The new planks stacked by it are the start of the guest wing's repair. Once
   the quest is done (Kesh `after`), the owner has the planks used: the gate opens onto the street as a short way out.
   That needs the room builder's gate state; otherwise the line only.
4. Quest: step 2.
5. `?life165=old`: Fenn's existing lines only; the gate stays barred; no trickle.

### `hc_wbath`: the women's bath
1. Why go: the filled pool, the KESH LINE pipe; a quest step; chapters 4 to the end.
2. People:
   - **Mirra** on the west step with her bucket (existing lines). Quest lines:
     - "Fine. I ride the plate. The owner says it's a drain. Drains don't have rails."
     - "Last two trips, something knocked down there. And the water came up warm. Water down there is never warm."
     - after: "Cold again. I'll still carry it. Habit."
3. Thing to do: **the red valve wheel on the KESH LINE.** Turned in Kesh's `wet` state or later, the brass tap pours and
   Mirra puts her bucket down: "My arms thank you. The rest of me will write." A drink at the tap restores life once per
   visit. In `dry` the wheel turns and nothing comes: "The line's as dry as Kesh."
4. Quest: step 3.
5. `?life165=old`: Mirra's existing lines; the wheel is a look again.

### `hc_mbath`: the men's bath
1. Why go: the lift down; a quest step; chapters 4 to the end.
2. People:
   - **Dov** at the workbench's west end (existing lines). Quest line:
     - "It goes down, it comes up. I've oiled it. Mirra rides it. Don't tell anyone I said so."
   - **The owner** comes down to the bath's door once, right after B1 is beaten:
     - "You went down. You came up. The cistern's running. I'll put a sign on the plate. A nicer one."
3. Thing to do: **the tool board.** One hook is empty, labelled CISTERN KEY. The key hangs at the guard's table under
   the baths. Brought back, it unlocks Dov's locker, which holds his spare lamp oil (one flask of magic) and his note:
   "If you're reading this, you found the key. Put it back."
4. Quest: step 4 (the ride itself; already built).
5. `?life165=old`: Dov's existing lines; no key, no locker.

### `hc_secret`: under the baths (18.2 × 20.0 m)
1. Why go: the cistern, the boat and the chained grille west; the quest's end and B1; chapters 4 to the end.
2. People: nobody before the fight; the room is the tick's.
   - **Mirra** after it, at the landing's water edge with her bucket, on the first visit after B1 only; her bath spot is
     empty then (a keeper's one-off scene, needs the keepers' owner):
     - "See? It's water again. Not soup."
     - "Cold enough to make your teeth complain. Perfect."
3. Thing to do: **the guard's table** (nobody guards it now): the cistern key (above) and the owner's tally slate, "ICE:
   0. BUCKETS: MIRRA". After B1, the boat can be poled once along the east water to the grille: a look through it at the
   ship hall's dark (the Temple's way), "Something big passed this way. It isn't coming back. I hope."
4. Quest: step 5 and B1.
5. `?life165=old`: the room as built (empty), the grille shut, no tick.

### Built (18.12, phase B): "Who Rides the Plate" and B1
`src/game/story/life165d.js`, text `text/life165d.js` and `text/he/life165d.js`, test `tests/life165d.mjs`. On by
default; `?life165=old` or `?life165d=old` turn it off. Window: Kesh open (chapter 4) to the end. Flags only
`l165_hc1` (Tomas and the owner), `l165_hc2` (Fennet), `l165_hc3` (Tamsin), `l165_hc4` (Doval), `l165_hc5` (1 the
cistern runs, 2 the owner has paid) and `l165_b_tick`. Choices made where the plan was open:
- **Names.** The lines use the shown names: Tamsin, Doval, Old Fennet.
- **Order.** Each talk opens the next: Tomas → Fennet → Tamsin → Doval. Sabi's line comes after step 1. The tick is
  under the baths from chapter 4 whatever was heard, and the payoff needs only the fight. Steps 1–4 are offered until
  the tick is beaten; after that the people have their after-lines. Hand-ins wait for the chapter's own pending talk.
- **The basin.** The room had none. The south pocket of water (x −2.56…4.04, z 8.65…10, ROOMS-161's) is the basin. Its
  mouth into the east channel gets an iron outflow grate, and the tick lies wedged in it. While it is there, the basin's
  water has a dull, warm tint and steams; after the fight both are gone, and a spray shows at the grate.
- **The post.** Only the landing's north post pins it. The boat lies beside the south post, so a charge into the
  water there would land in the boat. A charge counts when it is stopped by the water's edge on the channel side, from
  the floor's north-east corner to the landing's north end, heading east. The current carries it to the post. Anywhere
  else, a stopped charge is a thump and a recover.
- **Numbers.** These are TICK's (well71.js): tell 1.1 s × 1, 0.82, 0.75; a second charge from phase 2 (tell 0.7 s); 2,
  then 3 mites; damage 2. The post holds it 3.4, 2.9 and 2.4 s. It plants at him from up to 9 m, and goes back to
  the landing when he is over 12 m away.
  - A ball or fist on the shell glances, and a toast says so once per visit.
  - On the clasp while pinned: a third each. The game's phase hearts come between the phases.
  - The way is told again after 30 s with no charge into the water, and once on the first pin.
- **The lift's corner.** A circle of 1.6 m round the plate and the floor before it (the spawn). The tick does not
  wake while he stands there. It never plants at him there, a tell already begun is dropped, and a charge does him no
  harm there. A wider circle of 2.3 m keeps the tick out: it never rests, guards or walks deeper into it, and goes back
  to the landing when it finds itself inside. Only a charge already running may cross it, harmlessly. So the way out is
  always free. (A first try had the tick stay out of the whole circle, but then charges from the landing toward the
  channel ran into it and stopped short of the water.)
- **Lost.** The game's Game Over → Retry: the room's last autosave (a mite's kill also saves), the tick back in the
  grate at full strength, the mites gone. Its mites never enter the save's list of the beaten.
- **After.** The tick lets go and the current takes it down the channel. The empty strainer hangs on the post.
- **The owner and Tamsin stay in their rooms.** Keepers keep one place, and their one-off scenes needed the keepers'
  owner's OK. So the owner says "You went down…" in the bar, and pays 10 kashes there. From then on, a cold drink at
  his counter gives 3 life back, once per visit, when Twinsen is hurt. Tamsin's two lines from the landing ("water
  again, not soup", "teeth complain") are said in her bath after the fight, with "Cold again… Habit."
- **The fountain.** It trickles once the tick is beaten and Kesh is in its "after" (the vent open, or a later chapter):
  a thin stream from the spout and water in the bowl. Fennet and Pava each have a line about it.
- **Not built.**
  - The boat ride to the grille: the east water does not reach the west grille.
  - The jars on Kesh's shelf: they need Kesh's owner.
  - The courtyard gate's open state: it needs the room builder.
  - The grille chain's new look.
- **The guard's table.** It stays phase A's as it was: the slate, and the key whenever it is looked at. It stands on
  the landing inside the arena, so a player may grab the key mid-fight. Gating it would take the key from a phase-A save.

---

## The Temple of Bù (Desert Island; `buhall` from chapter 4, the lower rooms once the dig opened it, `c4_seals3`)

**Quest: "Box Thirty-One"** (chapters 4 and 5 with Vera, then with her note; flags `l165_bu1` to `l165_bu4`). Its parts
are already planted: the chalk board's box "with a question mark", Vera's "the deeper the box, the warmer the core", the
ride's rails and cart in both halls, and "don't let anyone sell them".
1. **buhall.** Vera: the deepest box (31) rode off in the old tour cart when the floor shook (the test bore's tremor).
   The cart ran down the ride's trench and the Project's rules say keep to the lamps.
2. **buhall.** The ride's switch at the trench is rusted half-over. A ball knocks it across, and the rails that go down
   are clear. The stair down opens only after chapter 4 as now; before that the step ends there: "It went down. So will I,
   when the stair lets me."
3. **butemple.** The cart lies tipped by the ball-trap ring, past two marked trap plates. Their levers are already built;
   one lever sets them safe. A shove rights the cart, and the box is warm to the touch.
4. **Back to buhall,** by the stair or by `bu_well`'s rope. Vera logs it: "Thirty-one metres down and warm as a cup of
   tea. That isn't in my brief." Once she has gone with the ferry (chapter 5's order), her note is extended with Twinsen
   as the reader: "BOX 31 STAYS. ODO, IT'S YOURS. KEEP IT COOL. IT WON'T."

**With TEMPLE-163 (checked 17.12, `TEMPLE-163.md` "תיקונים אחרי שלב 1", item 4; nothing of this quest is built yet):**
- The cart Box 31 rode in is **not** the downstairs tour cart. That cart stands braked at the tour station in `butemple`
  in chapter 4, with the switch lever under its wheel, and the main path rides it. If it were tipped, the main path would
  be blocked. Use the Project's service cart from the brief's phase-2 secret "The Broken Cart" (a side spur seen from
  the miss loop) and chain the two quests (the brief: "if two quests use the same mechanism, chain them"). No rail runs
  from `buhall` down to `butemple`.
- Step 2: a ball that throws a switch is the main path's lesson (the plate at the split). In `buhall`, use a lever (E),
  for example one of the ride's five existing levers.
- Step 3: the "ball-trap floor" is TEMPLE-163's east floor. Keep the tipped cart and its plates off the line and the
  trestle (row 14.5, i 28–55), the far platform and the route board (i 50–56, j 14–18), the row with the wheel, the jar
  and the arches (i 39–53, j 30–36), the hatch (56.6, 31.2) and the ladder's foot (38.9, 17.5).
- Odo: TEMPLE-163 takes his first talk from chapter 4 on (its five lines, then the ticket line, each once). The quest's
  Odo lines come after those.

Payoff:
- Vera gives 10 kashes (or her tin does, after she has gone).
- Odo's tour gains a stop: the box on his ticket window, with Odo's lines from then on:
  - `_net`: "Box thirty-one's still warm. I tell visitors it's a hot-water bottle."
  - `_home`: "The warm stone is the most popular stop. It's the only stop."
- Nothing feeds the main path. Ilka's carving reveal stays hers.

### Built (18.12, phase B): "Box Thirty-One" and B2
`src/game/story/life165e.js`, text `text/life165e.js` and `text/he/life165e.js`, test `tests/life165e.mjs`. On by
default; `?life165=old` or `?life165e=old` turn it off (the switch `L165E` lives in `src/game/life165.js`). Like
life165c it hooks itself onto phase A's instance; its talk rides on phase A's `giftFirst`, the head of the talk chain,
so Vera and Odo hear it before BU-70 and TEMPLE-163 answer them. Flags only `l165_bu1`…`l165_bu4` and `l165_b_crawler`.
Choices made where the plan was open:
- **The cart and the brake are TEMPLE-163b's.** The quest reads `t163_bcStop` (the brake at the hoist's head) and
  `t163_bcUp` (the service cart righted) and never sets them. Under `?temple163b=old` or `?temple163=old` there is no
  lever or cart, so Vera does not tell of the box and her note has no P.S.
- **The story.** Box 31 was on the service cart at the hoist's head when the floor shook. The rusted brake slipped, and
  the cart ran down the shaft and tipped in the pit below. Vera: "...a box short and a cart short", then "down the staff
  hoist... keep to the lamps" (l165_bu1).
- **Step 2** is the brake pulled knowing of the box (l165_bu2), in either order. A line follows the hoist's own line:
  - before the stair is open, the spec's "It went down. So will I, when the stair lets me.";
  - after it, "...the cart must be in the pit below";
  - if the cart was already righted and the winch brings it up, "the cart's up, but no box".
- **Step 3: the box.** It lies under the tipped cart, on its south side (a core box of the racks' kind, "31" on its end).
  It is seen once the cart is righted, and E takes it (l165_bu3, in the pocket as "Box 31"). Its prompt is 2 m from the
  hoist's ride prompt. It can be taken before Vera has told of it ("somebody upstairs is a box short").
- **Step 4.**
  - Vera present (chapter 4, chapter 5 until the order): she logs it and pays 10 kashes (l165_bu4 = 1), and the box sits
    on her table. The plan's "thirty-one metres down" became "a hundred and fifteen metres down": the core store's
    chalk board shows box depths, and its last row (the one with the question mark) now reads BOX 31, 115 m (the
    board's numbers are 16…31 under the switch, 12…27 without).
  - She has gone: her note on the sorting table (BU-70's `bu_table`) gets a P.S. Before the box is found, it tells of
    box 31 and the service cart, "ODO, IT'S YOURS. THE TIN IS FOR THE FINDER". This also starts the quest for a player
    who never spoke to her. With the box, it goes on Odo's window and the tin pays 10 (l165_bu4 = 2). Once logged with
    her, the plan's "BOX 31 STAYS. ODO, IT'S YOURS. KEEP IT COOL. IT WON'T."
  - TEMPLE-163b's cup note ("gone down to the catacombs, back in an hour") stands at her spot, the ferry note at the
    table's front. The two are read as her plan and her last errand. She is freed in the catacombs, goes up and is not
    placed again, so both stay true.
- **Odo.** From the order on, the box is on his ticket window. Every other talk (after TEMPLE-163's first talk, the
  ticket line and phase 2's news of a way down) he has `_net` "hot-water bottle", `_home` "the only stop", and between
  them "Vera says keep it cool. I keep it company."
- **Where the box sits.** On the hall's own furniture, placed from its own anchors (temple161.js `R.table` and
  `R.npcSpots.odo`): on Vera's sorting table beside the cores' tray, and on the east end of Odo's ticket counter, from
  the hall's floor up (the core store is another floor 10 m below; the tops are not ground of their own).
- **Open for the owner.** In chapter 5 TEMPLE-163b has Vera missing in the catacombs (her cold cup and note), while this
  quest reads "she has gone" from BU-70's crew rule: her ferry note's P.S. and the tin pay for the box. Both notes are
  shown; whether the P.S. should wait until she is freed is a call for the owner.
- **Not built.** Tobi at Odo's booth (needs the BU-70 owner's OK); the tour map's chalk and the brass bird are phase A's.

### `buhall`: the upper temple (55.5 × 55.5 m)
1. Why go: BU-70's core store, Odo's booth, the stair down, the park door; chapters 4 to the end.
2. People:
   - **Odo** at his booth (existing lines, plus the quest lines above).
   - **Vera** at her table (existing lines; ch. 4–5 until the order). Quest line:
     - "Box thirty-one. Deepest of the lot. The floor shook, the cart rolled, and now I'm a box short and a cart short."
   - **Tobi** (BU-70's boy), from chapter 6 on, at Odo's booth "learning the tour" (spot: not checked; his pad spot is
     empty then, needs the BU-70 owner's OK):
     - "Door, hall, friezes, stair. Odo says I say 'friezes' wrong. I say it louder."
     - "Box thirty-one is mine to dust. It's warm. I dust it slowly." (after the quest)
3. Thing to do: **the tour map's question mark.** With the stair cleared (after chapter 4), Odo hands Twinsen a chalk
   stub; the map's dotted line can be finished down the stair. The map's look changes, and Odo gives a free "tour
   token", which is the reward for `bu_well`'s thing.
4. Quest: steps 1, 2 and 4.
5. `?life165=old`: BU-70 as it is: Odo and Vera's existing lines, no switch, no cart, no chalk.

### `butemple`: downstairs (55.5 × 55.5 m)
1. Why go: the relief (chapter 4's carving), the steel doors to the ship hall, the maze; chapter 4 (main path) and after.
2. People:
   - **Ilka** and **Dallan** at the relief, as now in chapter 4.
   - In chapters 6–8, **Ilka** at the relief (spot: not checked; she must have no main-path spot then):
     - "The carving hasn't changed. I keep checking. Rocks are patient; I'm not."
     - "They lit the way to the relief and nowhere else. The rest of this hall is older than lamps."
3. Thing to do: **the brass bird on the altar** (existing prop). With the ball-trap ring's marked plates safe (the same
   levers as quest step 3), the altar is reachable. The bird's beak holds a rolled tour ticket from the tour days ("ADMIT
   ONE. NO REFUNDS. ODO"). Odo gives 5 kashes for it: "A refund. My first."
4. Quest: step 3.
5. `?life165=old`: as now.

### `bu_ship`: the ship hall (55.5 × 55.5 m)
1. Why go: the old craft on its pad, the stepped bridge and B2; from chapter 5 (the steel doors).
2. People: none before B2; nobody has been here since the crew left.
   - After B2, **Odo** with a lamp at the bridge's foot (chapters 6 to the end, when Twinsen comes in):
     - "A new hall for the tour. I'll need a bigger map. And a braver tour guide."
     - "Don't tell the Project about this one. They'd put a plate on it."
3. Thing to do: **the dropped spanner** at the bridge's foot, under where the crawler nests. It is an Esmer gauge
   spanner, part of the tool rack's set. Taken to Nell (Citadel harbour; she waits three weeks for Esmer parts):
   "An Esmer gauge spanner. Out of a hole in the desert. I won't ask." She gives 10 kashes. That is trade between worlds,
   and a favour paid back.
4. Quest: none (B2's room).
5. `?life165=old`: as built; no crawler, no spanner, no Odo.

### `bu_craft`: the craft (16.5 × 18.2 m)
1. Why go: the old craft's inside, off the ship hall; from chapter 5.
2. People: none (sealed since the crew left); Odo's line from the hatch after B2: "I'm not going in. I'm a guide, not a
   pilot."
3. Thing to do: **the dried cactus.** Watered from the canteen or any water jar's drink (an interaction, no item),
   twelve years of waiting gives one flower on the next visit. Odo: "A flower, in there? That's going on the tour too."
   There is no lore line about the crew.
4. Quest: none.
5. `?life165=old`: as built.

### `bu_well`: the park well's shaft (7.8 × 7.8 m)
1. Why go: the rope from the park's well (CLOUD_ORDERS 17.12: kept, from chapter 4) and the drop into `buhall`; the
   quick way back for quest step 4.
2. People: none (a shaft).
3. Thing to do: **the broken tour ladder.** With Odo's tour token (`buhall`'s thing), the token fits a slot on the old
   ladder's post: "LADDER TOURS, ONE TOKEN". The slot jams, and Twinsen keeps the token. Told about it, Odo pays 3
   kashes, "for the ride you didn't get. Twelve years late; it's still a refund." Small on purpose; an empty shaft is
   not a room to fill.
4. Quest: the way back (step 4).
5. `?life165=old`: as built.

---

## Citadel

### `office`: the Water Office (38.2 × 34.0 m, five rooms)
1. Why go: Gilbert and Mira, the pipe map, the CP16 hatch (expanded campaign); chapters 1–2 (main path), 4 to the end.
2. People:
   - **Gilbert** behind the counter and **Mira** at her desk (existing lines, rounds kept).
   - **Marit** (new), a harbour-row resident in the reception queue, every chapter but 8 (she is on the quay then, with
     the queues):
     - dry: "I queued for water. Now I queue for a form about water."
     - hot: "Hot water at last. Also a bill for heat. I didn't order heat. I ordered water."
     - home: "The harbour row's posts are lit. I'm only here to say thank you. Mira didn't know where to look."
   - **Zoé**, in the evacuation only, at the plan table with her register, if chapter 8's spots allow (needs the chapter 8
     owner's OK): "Every house, Mira. Not thirty percent of them."
3. Thing to do: **the museum's water-tower model** behind its rope. Its little tank has a glass gauge reading the
   district's level. Looked at in chapters 1–2 it matches the trouble (empty; then full and steaming), and after the
   epilogue it reads cool. It is a clock of the water story in one look, not a new mechanic.
4. **Quest: "The Refund Form"** (chapters 4 to 7; flags `l165_of1` to `l165_of4`). Gilbert's refund comes in the
   epilogue (`ep_gilbert`); this is the claim that gets it there.
   1. Gilbert, at his own counter, has filed his own refund claim: the Project's meter billed his hot well water as
      "heat delivered". Mira won't stamp it without a reading.
   2. Mira's hall: the district meter on its plinth reads normal. Mira: "Figures don't lie."
   3. The mains room: the Project's meter drone, left to read the mains, reads every warm thing as heat sold and zaps
      it (mini-boss B3).
   4. Its dropped reading drum shows the mains billed as heat. Mira stamps the claim: "Figures don't lie. People who read
      them do." She pins the drum on her board as EXHIBIT A.

   Payoff:
   - Gilbert gives 5 kashes, "an advance on my refund". The refund itself still comes in the epilogue.
   - Mira's evacuation line can name the drum (needs the chapter 8 owner's OK).
   - Until chapter 8, if not done: Gilbert keeps grumbling and the drone is quietly gone from chapter 8 (the Project
     pulls its drones for the crowds). Nothing fails.
5. `?life165=old`: Gilbert and Mira as now; no Bram, no drone, no model gauge.
6. **Built (18.12, phase B): The Refund Form and B3** (`src/game/story/life165b.js`, text `text/life165b.js` and
   `text/he/life165b.js`, test `tests/life165b.mjs`). On by default; `?life165=old` or `?life165b=old` turn it off.
   Flags only `l165_of1` (claim heard), `l165_of2` (meter read), `l165_of3` (drum taken), `l165_of4` (1 stamped,
   2 paid), `l165_b_drone`. Choices made where the plan was open:
   - **The street door.** The office had no door in chapters 3–7 (only chapters 1–2, 8, 10–14 and the epilogue offer
     it). Phase B opens it in chapters 4–7 only. Under the switch it stays shut as before.
   - **Gilbert** is not moved. In chapters 4–7 the cast has him outdoors by the well, so he tells his claim and pays
     there.
   - **Order.** Only the stamp has a condition: the claim heard (`of1`) and the drum in hand (`of3`). The meter
     reading (`of2`) is a step with its own lines, not a gate. The drone is there whether or not the claim was heard,
     and a drum found first still works: Gilbert then sends Twinsen to Mira.
   - **The drum.** It drops where the drone falls. On a later visit it lies by the mains, since only flags are saved.
     After the stamp it sits on Mira's desk with an EXHIBIT A tag, not on a board, because her hall's walls are cut
     away by the camera.
   - **Hand-ins** (Mira's stamp, Gilbert's 5 kashes) still work after chapter 7, but not in the epilogue's chapter.
     They always wait for the chapter's own pending talk. Mira's chapter 8 line about the drum is not built.

### `cellar`: under Twinsen's house (L, 16.5 × 19.1 m)
1. Why go: the target and dummy, the givers, the story's nook, chute and loose tile; every chapter.
2. People (home's own people, never at a time they are needed upstairs):
   - **Arthur**, chapters 3–7, throwing at the target (spot: not checked against homelife.js; his room's spot is empty
     then):
     - "I hit it twice. It's a dummy, it doesn't count."
     - "Don't tell Mum I'm using your old tunic as a target. It's a good target."
   - **Zoé** in the evacuation, at the preserves: "We're not leaving the jam."
3. Thing to do: **the cork board of memories.** A look per pin (ours only: the ferry, the Project's first heat post, Arthur's first boat).
   One pin is missing. Arthur's boat race "against Lulu" (homelife.js) fills it after the epilogue: a chalk sketch, "WON.
   NEARLY."
4. Quest: none (it has three already).
5. `?life165=old`: as built.

### `nbrhouse`: Hedda's house (11.3 × 13.0 m)
1. Why go: Hedda's kettle (chapter 1's proof), her tap; chapters 1 to the end.
2. People:
   - **Hedda** on her rounds (existing lines).
   - One person by design (her home). Her lines gain one for chapter 2 (`_hot`): "Hot from the tap, and I still boil it.
     Habit. Also, the crystals."
3. Thing to do: **the plan chest of paper rolls.** One roll is the lane's old pump drawing (Bram's pump, ours). Read, it
   adds a journal hint to The Old Pump: "the valve pin: pliers". It helps without solving.
4. Quest: none.
5. `?life165=old`: Hedda only; no roll.

### `nellhouse`: Nell's home and workshop (11.3 × 13.0 m)
1. Why go: Nell's workbench and engine (the harbour's coupler story), Wim; chapters 1 to the end.
2. People:
   - **Wim** (existing).
   - **Nell** at her bench, from chapter 3 on once the coupler story is done (spot: not checked; her harbour shop is
     unattended then, needs the harbour owner's OK).
     - "Paul's boat on the sideboard, my boat on the floor. His floats better. It's a model."
     - "Esmer engines: lovely. Esmer spares: three weeks. Desert spanners: apparently, any day now." (after bu_ship)
3. Thing to do: **the dinghy on trestles.** Wim is caulking it. Hand him the pot of pitch (one interaction) and he
   finishes; in the evacuation the dinghy is gone from the room, and Zoé's boats at the lighthouse cliffs have one more
   (a look there). A favour paid back as visible evacuation help (needs the chapter 8 owner's OK for the cliff prop).
4. Quest: none.
5. `?life165=old`: as built.

### `tavern`: Chez Luc (17.4 × 26.1 m)
1. Why go: Luc, the regulars, the jukebox, the cellar door; every chapter.
2. People: **Luc, Hobb, Sanna, Fenn, Kip, Old Tim** (existing, roomlife spots kept). Six people already; nobody new.
   One new line for Luc on the gallery once:
   - "Upstairs is for people who want to argue in private. Downstairs is for everyone else."
3. Thing to do: **Luc's bottle cabinet** with the coin slot nobody feeds. A kick (fists) unjams it and it gives back
   the coins it swallowed over the years: 6 kashes, once. Luc: "So that's where the tips went."
4. Quest: none.
5. `?life165=old`: no unjamming; the cabinet is a look.

### `ticket`: the ticket office (9.6 × 8.7 m)
1. Why go: Ines's ferry tickets; chapters 1 to the end.
2. People: **Ines** and **Rollo** (existing), and **Osk** in the evacuation, on the luggage bench with lost cases.
   - "Every case in the harbour ends up on my bench. I don't know whose. I'm keeping them dry."
   - "One case keeps ticking. I've put it at the end of the bench."
3. Thing to do: **the timetable board.** Rollo has read it "eleven times". Read once more by Twinsen, it shows the
   ferry's times are chalked over. During chapter 5, when the Project holds the ferry, Ines chalks "NO FERRY · ASK
   HESK", the same as Hesk's yacht stop. That is one look, consistent with Desert Island.
4. Quest: none.
5. `?life165=old`: as built.

### `cschool`: Citadel's school (11.3 × 7.8 m; `?citadel72=old` keeps it shut)
1. Why go: the teacher and the pupils; chapters 1 to the end.
2. People: the teacher and her four pupils (existing). Five people already.
3. Thing to do: **the reading corner's crate of books.** One book is a weather primer with a page torn out. The page
   is on Bersimon's long table in `wtent`, so the look points there. Read there, it gives the hint to `sewerglobe`'s
   cloudy globe.
4. Quest: none.
5. `?life165=old`: as built.

### `pharmacy`: the pharmacy (10.4 × 10.4 m)
1. Why go: the pharmacist's shop; chapters 1 to the end.
2. People:
   - **The pharmacist** (existing).
   - **Hedda**, in chapter 2 (`_hot`), at the counter with a scalded hand:
     - "Tested the tap with my finger. The tap won."
3. Thing to do: **the top shelf of Mosquibee honey,** by its ladder. One jar's label has slipped and reads only "...BEE".
   Climbing up and turning it, Twinsen finds it is from Zeelich's hives. The pharmacist: "Then it's honey, not bees.
   Good." She gives the jar's worth as one free healing at her counter, once.
4. Quest: none.
5. `?life165=old`: as built.

### `bazoo`: Mr Bazoo's shop (12.2 × 8.7 m)
1. Why go: the shop, Miss Bloop's museum corner; chapters 1 to the end.
2. People: **Mr Bazoo, Mrs Pell, Miss Bloop** (existing). Three already.
3. Thing to do: **the Zeelich goods table.** Its price board lists one item as "SOUP POT (1)". It is Officer Odile's
   form at the harbour, gone round town. Read after the harbour's coupler story, Bazoo: "The customs officer bought it.
   She says it's evidence."
4. Quest: none.
5. `?life165=old`: as built.

### `wtent`: Bersimon's tent (hall 14.8 × 14.0 m, passage 8.6 m)
1. Why go: Bersimon (magic, the lightning in chapter 4), the trapdoor to the sewers; every chapter.
2. People:
   - **Bersimon** at his hearth (existing; never moved: he is a giver and the chapter-4 spell).
   - **Tim and Lulu**, chapters 2–7, at the rain-maker, watching its little cloud (spot: checked, they are not cast
     outdoors in those chapters):
     - Tim: "It rained on my head. Only my head."
     - Lulu: "That's because you're the tallest. Science."
3. Thing to do: **the rain-maker** (already built). The torn primer page (cschool's thing) lies on the long table.
4. Mini-boss B5 lives here.
5. `?life165=old`: Bersimon only; no page, no kids, no cloud.

### Built (phase B, 18.12): B5, the loose cloud
- **Where.** `src/game/story/life165f.js` (lines in `text/life165f.js`, Hebrew in `text/he/life165f.js`). `index.js`
  only makes it next to phase A, and it chains onto phase A's hooks as `life165c.js` does. `rooms161d.js` only gives
  the rain-maker's white cloud a handle (`R.rainCloud`); with the switch off nothing moves it.
- **Switch.** On by default. `?life165f=old` (or `?life165=old`): the tent as before, the white cloud over the
  rain-maker, no crank, none of its lines, nothing chained.
- **Flags.** `l165_wt1` (Bersimon's "Don't touch the crank." heard), `l165_wt2` (his thanks given), `l165_b_cloud`
  (beaten). Nothing on the main path reads them. A fight is never saved: a load puts the storm back over the rain-maker.
- **The cloud.** The game's `Drone` (its flight, hit band and the ball's aim at its middle), with its hull and aim line
  taken out. Its body is the game's soft particles: dark puffs about a second long, drawn from a room updater (so they
  move in a dialog too), plus rain in its sag. Near-black navy, a little lighter on top, with white flickers inside
  during its tell (the first pictures, small short grey puffs, read as a wisp of steam). The ring is the Guardian's `createSlamMarks`, made
  once. No new mesh, material or render pass.
- **Test.** `SERVE=1 node tests/life165f.mjs` (`SHOTS=dir` writes pictures). Automated runtime only (SwiftShader).
- **Choices where the plan was open.**
  - The ring stops for 1.3 s, not the Guardian's 0.9. In the tent the ring is under him when it stops, and a run out
    in 0.9 + 0.2 s ended 1.76 m from its middle, inside the 2 m reach. With 1.3 s, played in the test from the ring's
    middle with a quarter second to react: walking (Normal) he is 2.44 m out when it strikes, running 4.6 m. The sag is 2.6 s, not 2: he has to turn round
    after stepping out before he throws.
  - While it waits between strikes it hangs 1.8 m beyond him (away from the camera), its middle at 2.8 m: a ball
    reaches it and puffs through, which teaches the sag. Right over him it was out of a throw's reach and hid him.
  - The ring's middle is kept to x −0.6…6.8, z −2.8…5.2 of the hall, and it only starts a strike while he stands in
    x −1.4…7.4, z −3.4…7.0. Its 2 m reach ends 2.8 m from the trapdoor, 5.9 m from the hearth's platform, 2.1 m from
    Bersimon, and at the passage's mouth (z 7.2).
  - Walking past z 8.0 (a metre into the passage) ends the fight; the storm drifts back over the rain-maker.
  - The crank stands on the rain-maker's east side. Pressed before Bersimon's warning, it gives the warning instead.
  - The ball outside the sag, a fist and the lightning do nothing, each with one toast a visit. The lightning's 3 magic
    is kept the first time in a visit and given back after that.
  - Tim and Lulu walk round the long table's south end and wait behind its west bench while it storms, then walk back.
    Their storm line and their "after" line come every other talk, with phase A's lines between.
  - Beaten: it shrinks into the rain-maker's funnel, Bersimon says his line, refills magic and pops one flask out (its
    words name the rain jar if `l165_rainjar` is set). The white cloud then drifts over the herbs by the hearth and
    drizzles, on every later visit too. Every other talk after that, Bersimon on the wet herbs, with his refill.
  - Chapter 10: the storm still sulks, but no crank is offered (Bersimon is at the fortress shelter).
  - A 30 s hint toast if no hit lands.
- **Cost.** Draw calls in the tent, Twinsen at the passage's mouth (SwiftShader, `renderer.info`, the scene rendered
  60 times before each count, the last counted; `tests/life165f.mjs` prints them):
  - B5 on: sulking a second after he came in 146; mid-tell 150; sulking again after the fight 147.
  - `?life165f=old`: 150, and 150 again 20 s later.
  - So sulking costs 3–4 calls fewer than the white cloud it hides, and the tell about 4 more than sulking (the ring,
    its disc, the shadow). An earlier run of the test, before the ring check was rewritten, counted about 60 after
    the fight; that run's path through the fight differed, and the drop was not seen again.
  - What the fight adds at most: the shared particle mesh (1 call, often already drawn for other effects), the ring
    and its disc (2), the shock ring (1, for 0.4 s), the shadow (1) and the bolt's six segments (for 0.25 s).
  - Particles alive: 35 measured while it sulks; about 50 in the fight by its rate and life (not measured), of the
    shared 900.
- **Not checked.** Real hardware, a person playing it, the Hebrew lines spoken, and the look against the owner's
  eye: the pictures are the test's SwiftShader captures.

### `sewervault`: Arthur's hideout (6.9 × 10.4 m)
1. Why go: the star chest (Arthur's map), the sluice crank; chapter 1 on.
2. People: **Lulu**, from the evacuation on once the map is found (PLACES-164 §2 put her chalk arrow at the hatch), on
   the dais with the toy boat:
   - "It's our hideout. Arthur's and mine. You can stay if you don't tidy."
   - "When everyone was leaving, we hid the map here. Maps are important in a crisis. Arthur said so."
3. Thing to do: already has three (the chest, the crank, the giver).
4. Quest: none. No fight here: it is Arthur's bedroom-sized hideout and too narrow.
5. `?life165=old`: no Lulu.

### `sewerglobe`: the globe's room (17.4 × 13.9 m)
1. Why go: Bersimon's weather globe, the bleed cock (sw_globe); chapter 1 on.
2. People: **Fosse** on his round once his job is done (`sw_works`), at the sealed passage's notice:
   - "Sealed for good, the council says. I check it anyway. 'For good' is a long time."
   - "Bersimon lights three candles when he comes. I light none. We have an arrangement."
3. Thing to do: already has the globe and the cock.
4. Quest: none.
5. `?life165=old`: no Fosse.

---

## Desert Island: Port Ludo houses and Kesh

### `ih_kesh_house0`: Brosk's trade in the old beach bar (13.0 × 18.2 m)
1. Why go: Dela's stock; chapters 4 to the end.
2. People:
   - **Dela** behind the counter (existing).
   - **Brosk** inside only in Kesh's `after` state (his stall needs him outside before):
     - "The BEACH BAR board stays. Nobody comes for dates. They come for the bar, and leave with dates."
     - "Dela keeps the stock. I keep the opinions. We're both very busy."
   - **Sani** in `wet`, on the upturned stools: "I'm a customer. I'm waiting to be served. Since breakfast."
3. Thing to do: **the tally board** by the crates. It is half chalked: "SOLD TO THE HACIENDA: 2 JARS". After the
   Hacienda quest it reads "BOUGHT FROM THE HACIENDA: 2 JARS". The two places trade both ways.
4. Quest: none.
5. `?life165=old`: Dela only.

### `ih_kesh_house4`: Old Hanna's lodging (8.7 × 7.8 m)
1. Why go: Old Hanna; Hesk's things; chapters 4 to the end.
2. People:
   - **Old Hanna** (existing).
   - **Orla** (new), a caravan cook between caravans, on the second mat (all of Kesh's states):
     - dry: "Hesk's caravan carries water now. I cook with what's left. Mostly dates."
     - steam: "Too hot to cook. I warm things by holding them up."
     - after: "Water, a fire, a pot. I'd forgotten cooking could be easy."
   - **Hesk** is never placed here (his yacht stop needs him); his boots stay by the door.
3. Thing to do: **Hesk's boots.** Hanna: "He walks off in his sandals and leaves the boots for the storms." In chapter
   5's storm, the boots are gone and his harness too: the room tells where Hesk is.
4. Quest: none.
5. `?life165=old`: Hanna only.

### `ih_house_s40`: Bashir's home, the old ticket office (9.6 × 7.8 m)
1. Why go: Leya's game of clerk; Bashir's round; chapters 4 to the end.
2. People:
   - **Leya** behind the booth (existing).
   - **Old Bashir**, at his ledger desk on the round's indoor stop: "Forty years of ferry tickets. Three years of none.
     I still count them."
   - "Leya sells better than I did. Nobody buys, but she sells better."
3. Thing to do: **buy a ticket from Leya** (1 kash). She punches it: "One ticket. To nowhere. Enjoy." The ticket shows
   in the inventory as a keepsake. In the epilogue she sells a real one "for when the ferry comes back".
4. Quest: none.
5. `?life165=old`: Leya only.

---

## The School of Magic (Desert Island, from chapter 4)

**Quest chain: "The New Examiner"** (from chapter 5; flags `l165_sm1` to `l165_sm3`). The cause: in chapter 5, Dallan
seizes the ferry, and the post sells what it can't ship. The School buys a sand-jammed Project sentry to take the
retired blowgun test's place. One link per room, each with its own payoff. Ker'aooc is north in chapters 6–7 (the
ward), so her lines below are chapter 5 and 8 on.

### `schoolfoyer`: the entrance hall (18.0 × 18.0 m)
1. Why go: the way into the School and its two inner rooms; the graduates' board; chapter 4 on.
2. People:
   - **Teb** (pupil `sc_in2`) on the waiting bench by the satchels, between lessons (spot: not checked against
     storylife.js; his bench is empty then):
     - "The rector bought a fighting machine. For lessons. I've stopped asking questions in class."
     - after link 3: "You beat the examiner. Now it examines us. Thanks. I think."
   - **Tabata**, on a round stop by the practice room's door (spot: not checked; a stop added to her storylife.js round):
     - "Sand in its joints, the Project's note says. Sand everywhere, says the desert."
3. Thing to do: **the graduates' board.** It has TWINSEN with a chalk star. After link 3, a second star and "AGAIN"
   beside it.
4. **Link 1, "The Crate in the Hall."**
   1. The crate, stencilled SUNBRIDGE PROJECT · SURPLUS · SENTRY (SAND IN THE JOINTS), stands by the way in.
   2. Teb: it's for the practice room, and too heavy for pupils.
   3. Shove it round the basin to the practice room's door. The floor is clear and the door's way stays clear: it stops
      beside the door, not in it.

   Payoff: Teb follows to watch, and the crate's look says "OPEN IN THE PRACTICE ROOM. NOT IN THE HALL. RECTOR".
5. `?life165=old`: Teb and Tabata stay at their old stops; no crate.

### `school`: the study hall (36.5 × 34.7 m)
1. Why go: Rector Hougo (the pearl, chapter 4), Ker'aooc (remedies, the ward), Tabata's pupils; chapter 4 on.
2. People: **Hougo, Ker'aooc, Tabata, Lila, Teb, Oona, Leone** (existing). Lines for the chain:
   - Hougo: "An examiner without a heart is a cupboard. A pearl would do. They're in the star chest. The chest is in a
     mood."
   - Ker'aooc (chapter 5, 8 on): "If it hits you, come to me. If it hits a pupil, come to me faster."
3. Thing to do: **the storage yard** (the old pit, SOFTLOCK-VK613's rail and stair kept). Among the tarped deliveries is
   one addressed to Bersimon at Citadel, held since the ferry stopped: "RAIN JAR, FRAGILE". Read, Bersimon later thanks
   Twinsen for "telling me where my jar went". It is a line, not a fetch.
4. **Link 2, "The Star Chest."**
   1. Hougo: the sentry has no core; a pearl will do; the pearls are in the star chest on the dais.
   2. The chest's lid is jammed with the last storm's sand. A ball on its latch, or a kick, knocks the sand out (the
      same "give it a good kick" as chapter 1's lid).
   3. Hougo takes one pearl, "for the examiner", and shuts the chest.

   Payoff: Hougo refills Twinsen's magic. The chest's look changes ("one pearl fewer, one examiner more").
5. `?life165=old`: as now.

### `schoolpractice`: the practice room (13.9 × 14.8 m)
1. Why go: the three clay targets, the tallies, PLACES-164 §8's practice sheet (Tiko); chapter 4 on.
2. People:
   - **The pupil** of storylife.js and **Tiko** (PLACES-164 §8), existing.
   - **Teb**, after link 1, on the pupils' bench: "I'm watching. From here. Here is far."
3. Thing to do: already has two (the targets and the sheet).
4. **Link 3, "The Examiner."**
   1. The examiner's bell on the table by the north wall wakes the sentry on its step. The door's lever stays the targets'
      reset.
   2. Its test is mini-boss B4.
   3. Hougo, from the door: "Passed. Again. Write it on the board."

   Payoff:
   - The star and "AGAIN" on the foyer's board.
   - From chapter 6 on, the sentry stays as the practice room's examiner: pupils throw wooden balls at it between
     lessons (one pupil at a time, a looped round; visible life).
   - The real payoff is play. The chapter-14 network has a lone sentry at the post gate; the School taught its pattern
     first, the same way TWELVE_YEARS teaches the coupler before chapter 10.
5. `?life165=old`: as now; no sentry.

### Built (phase B, 18.12): the School chain and B4
- **Where.** `src/game/story/life165c.js` (lines in `text/life165c.js`, Hebrew in `text/he/life165c.js`). `index.js`
  only makes it next to phase A. It chains its people, talk, things, update and room hooks onto phase A's instance
  (`story.l165`): phase A answers first, unchanged.
- **Switch.** On by default. `?life165c=old` (or `?life165=old`, `?rooms161=old`): none of it, and nothing is chained.
- **Flags.** `l165_smc` (the crate's shoves so far, 0–2), `l165_sm1`, `l165_sm2`, `l165_sm3`, `l165_b_examiner`. The
  plan's `l165_sm*` names are kept. A fight is never saved: a load puts the examiner back on its step.
- **Test.** `SERVE=1 node tests/life165c.mjs`. The opening, the lightning and two of the four back hits are tested
  with the ball's incoming way set; two back hits are played bank shots (below).
- **The bank shot (BANK-1812, 18.12).** The probe before it (real `MagicBall.launch` throws, the game's aim assist,
  magic on, the examiner held still and facing him) got 0 of 12 back hits off the plates: each plate's collider is a
  cylinder, a ball that struck it flipped both ways and came straight back, and when the examiner stood on that line
  the aim assist took the ball to its shield first.
  - Now each brass plate throws the ball off its flat face like a mirror (angle in = angle out about the face's normal;
    the face's plane 0.16 m in front of the post, so the ball turns at the brass). The post's round collider is
    unchanged for walking and the camera; only the ball reads the face (`rooms161d.js` tags the collider `mirror`,
    `MagicBall.mirrorStep` in `actors.js`). No other collider in the game has the tag. The bounce sounds as metal.
  - While the fight is on, the five faces are offered to the aim (`life165c.js`, aim-only `R.ballTargets` entries with
    no `onHit`). A throw squarely at a plate (within its face or 0.12 rad of its middle, and more squarely than at the
    examiner) goes to the plate (`Targeting.throwTarget`). The flight's assist then bends it to that plate alone until
    its first contact; a throw not aimed at a plate is never bent onto one.
  - Played in the test: he is put at a fixed spot and the examiner at another (held off its bash; the far two kept on
    their spot, as it walks at him from over 1.9 m); he turns to a plate with the keys and throws with F. Three stances
    all strike its back: near (he on the dais's top step, it 1.85 m off and standing), far (6 m), and in the aim's cone
    (it 0.25 rad off his aim and nearer than the plate). Under `?bank1812=old` the in-cone throw goes to its shield
    (blocked), the original defect.
  - A probe (deleted) over 11 stances and three plates: 11 of 11 back hits. With `?bank1812=old`, 5 of 11: all five
    near stances, where the old post threw the ball straight back past the examiner and the flight's assist bent it
    into its back; 0 of the 6 far ones (two blocked by its shield).
  - Thrown from the star's mark, a plate throws the ball straight back to the mark (the plates face it), so a bank
    needs an off-mark stance.
  - Magic is needed: with none the ball returns at its first contact (LBA2's rule), so it never banks.
  - `?bank1812=old`: the old round posts. Automated runtime only (SwiftShader).
- **Choices where the plan was open** (all checked in code against the rooms' exits, entries and spawns):
  - Teb's foyer spot is (−7.75, −1.6) by the satchels, and Tabata's is (−6.8, 0.3) by the practice room's door. Both
    are indoor selves of the study hall's `sc_in2` and `tabata`, borrowed while the original is in another room.
  - Teb is in the practice room, by the pupils' bench at (−2.2, −5.95), from link 1 to link 3. He is back in the foyer
    after link 3.
  - The crate starts at (0.0, 6.4), clear of the way in. Three shoves take it north of the basin to (−7.9, 3.9), south
    of the practice room's door: 0.85 m off the door's edge, 1.65 m from the way in, and 8 cm from the bench (closed).
    It is shoved only from behind or beside it, so it always slides away from him.
  - The table's step holds the desk and its chair, so the sentry's step is beside it at (2.85, −5.85), facing the
    room. The bell is on the desk's west end.
  - The fight's ring: inside the posts (x ±4.6, z −5.3…4.3), off the dais's top step (the star), and away from the
    door's side.
  - "One heart" is a heart pickup's worth, 3 life points. Its bash never takes him under 1 point, so there is no death
    and no clover spent. TIME is a toast, a burst of sand at the hourglass (the room's hourglass is merged geometry and
    does not turn), and Hougo's voice; he gets full life back.
  - Link 2's chest opens to a kick or to the ball on its latch. Hougo speaks from where he stands (his voice, if he is
    not near). His chest line never takes the place of the chapter's own talk, the pearl of chapter 4 or the magic
    level he hands on. Ker'aooc's line comes every other talk, with her heal.
  - Hougo's magic top-up comes at link 2, and again the first time the examiner is passed. Ringing again is allowed
    after a pass: no new reward.
  - From chapter 6, the pupil (Tiko) throws a wooden ball at it each time he waits his turn at the line.
  - Skipped: the storage yard's rain jar (phase A already has it).

---

## Principal Island (on by default; the ferry from chapter 8; chapters 17–18 after the epilogue)

### `p68_library`: the Library (54.6 × 32.9 m)
1. Why go: Merrow, the families' refuge (chapter 8), chapter 17's three books.
2. People: **Merrow, Ondine, Lio** (existing). Already three.
3. Thing to do: **the returns desk.** A book is twelve years overdue; its card names Twinsen. The fine is 1 kash, and
   Merrow: "Paid. You may borrow again. Carefully." It is a joke, not a lore claim: the book is ours ("Knots for
   Beginners").
4. Quest: none.
5. `?life165=old`: as built. Plan the rest after the LBA1 data question (ROOMS-161b) is settled.

---

## Still being built (plan when built)
- **Twinsen's house** (order-161): plan with homelife.js's corners; no new people beyond the family.
- **Tralu's cave:** Raph's guitar case and the cache already give it meaning. Plan when built.
- **Otringal / Zeelich rooms** (`otrbar`, `otrhotel`, `celtemple` at their size): plan when built. Keep OP-7 and
  PLACES-164 §12's hotel crisis.

---

## Mini-bosses

All are optional, and none sits on the main path. Each reuses an existing enemy class and tells. On a lost fight the
existing Game Over → Retry applies: the last autosave, with full life. Rooms autosave on entry, so he is back at the
room's door. The boss is back at its start, and nothing is lost but the try. No arena ever shuts a door. A fight's state
is never saved, only `l165_b_<id>` (beaten). Each boss is created only while its room is the scene, within its chapter
window. Damage, tells and the two-at-a-time attack director are COMBAT.md's. Effort: S (an existing class with new
numbers), M (a class plus a scripted phase), L (a new body or behaviour).

| | Boss | Room, chapters | Reuse | Effort |
|---|---|---|---|---|
| B1 | the cistern tick | `hc_secret`, ch. 4 on | `well71.js` tick (createMiteRig ×2.2, TICK phases, pin by current, clasp), `Mite` adds | M |
| B2 | the pad crawler | `bu_ship`, ch. 5 on | `Crawler` (slam ring), `Mite` adds | M |
| B3 | the meter drone | `office` mains room, ch. 4–7 | `Drone` (DRONE_TUNE, aim line, `clearShot`) | S |
| B4 | the examiner | `schoolpractice`, ch. 5 on | `Sentry` (shield, bash), wall bounces of the ball | M |
| B5 | the loose cloud | `wtent` hall, ch. 5 on | `Drone` flight, `createSlamMarks` ring (Guardian's dive), new cloud body from particles | L |
| B6 | the old weaver | `spidercave` (S51, Citadel), ch. 2 on | `Mite` rig ×2.3 (eight legs), floor aim lines, `Mite` young | M |
| B7 | the sand-horn | `monsterroom` (S184, Desert Island), ch. 4 on | `Crawler` (slam ring), its own head rig, a sand mound | M |

Not used:
- `sewervault`: it is 6.9 m wide, and Arthur's.
- `sewerglobe`: its chain (Fosse, the sluice, the globe) is full, and the council's sealed passage stays sealed. No boss
  behind it, and no lore.
- `butemple`: its chapter-4 mites stay as they are.

### B1: the cistern tick (`hc_secret`)
- **Who, why now.** A strainer-tick like the well's in chapter 1, a crystal-age creature woken by the warmth. It came
  along the water channel under the grille after the Project cut into the Temple (chapter 4). It wedges itself in the
  basin's outflow grate, so the basin stands and warms; the channel along the east and south still runs. Its
  shifting in the grate is the knocking Mirra heard.
- **Chapter.** 4 on; its knocking is heard from the men's bath once quest step 3 is done.
- **Pattern.**
  - It plants and charges in a straight line (tell: plants 1.1 s, its eyes lock).
  - Sidestep so the charge ends at the channel's edge: it skids into the running channel and clings to the landing's
    posts against its current, belly up, and the clasp on its back shows.
  - That is the weak point: a ball or fists on the clasp while it clings (the well71 rule).
  - Three phases (hp 3): each a quicker tell; from phase 2 a second charge, and 2 then 3 mites from the outflow.
- **Arena.** The stone floor west and middle, and the plank landing. The lift's cage north of the landing is outside the
  charge lanes (its spot is a no-charge zone), so the way out is always free.
- **Reward.** The quest's end (the cistern runs). The cistern key at the guard's table is reachable after it.
- **Lost.** Retry at the lift's foot (the room's spawn), and the tick back in the outflow. `?life165=old`: no tick, and
  the room is quiet.
- **Built (18.12)**, `story/life165d.js`; see the Hacienda's "Built" notes above.
- **Both in the picture (FIGHT-1812c, 18.12).** The room's fixed view followed only Twinsen, so with him at the
  channel the tick rose and wandered off the frame's edge (a probe: the tick at x -1.08 of the screen, out of it, for
  2 s of its rise). The camera now takes a second point (`camRig.isoPair`): the room's view aims between him and the
  tick, eased as before (largest step 0.09 m a frame, no cut), and stops short of losing him. Same probe: the tick
  within 0.71 of the centre, him within 0.42. With the tick held pinned at the post and him put on each of 48 floor
  spots 2 m apart: before, 8 spots (all 12.8 m or more from the post) had the tick off the frame; now none (at the far
  corner, 16.9 m off, the tick at 0.94). `?fight1812=old`: as before. Automated runtime only (SwiftShader).

### B2: the pad crawler (`bu_ship`)
- **Who, why now.** A crystal crawler grown big in the warm, untouched dark under the craft's pad. It is our creature,
  with no claim about the hall's past.
- **Chapter.** 5 on (the steel doors open once the dig opened the temple).
- **Pattern.**
  - The crawler's own: it rears, and a ring spreads on the floor (1 s); it slams; it is open for 1.3 s.
  - Its crest of crystals is the weak point. Only heavy hits stagger it: a charged ball, the lightning spell (ch. 4 on,
    breaks the guard) or, from chapter 6, the sword's heavy blow.
  - After two stagger hits it calls two mites from under the pad (one phase change, once).
  - Its own crystals light it, so the tell reads in a hall with no lamps.
- **Arena.** The pad's south half round the hull, leashed there (enemies give up beyond a pursuit limit). The craft's
  hatch and the steel doors are outside the leash.
- **Reward.** `bu_ship`'s thing, the spanner under its nest, and Odo's new tour stop.
- **Lost.** Retry at the steel doors; the crawler back on the pad. `?life165=old`: none.
- **Built (18.12)**, `story/life165e.js`. Choices made where the plan was open:
  - **The arena.** The pad's south half has about 1.5 m between the hull's collider and the drop, too little for a 3 m
    slam ring. The crawler nests on the floor under the pad's south wall, at the bridge's foot (cells i 4.6–16.8,
    j 28.3–39.4 hold its body). It sees him only on that floor and at its level (i 2–20, j 25.6–41.2, 1.6 m). The
    steel doors (24.6, 35.5), the walkway (i 21–25) and the ramp to the hatch stay out of its reach. When he leaves its
    floor for 1.5 s it walks back to the nest.
  - **The spanner.** Phase A's spanner stood at cell (8.4, 7.4), inside the upper floor's wall, 6 m under the floor
    (unreachable). It now lies where the hall draws its dropped spanner, cell (5.5, 27.5), under the nest. The hall's own
    drawn copy is left out while LIFE-165 is on, so there is one spanner. It is offered from chapter 5 only once the
    crawler is beaten (in chapter 4, before any crawler, it is free).
  - **Numbers.** The game's Crawler, its rig at 2.6 (2.1 for the stock one), slam ring 3.2 m, tell 1.0 s (0.8 s after
    the call), open 1.3 s, slam 2 damage. It wakes within 7.5 m. Only heavy blows count (poise 3 or more: a charged
    ball, the lightning, the sword's finisher or heavy strike, the glove's punches). Anything else glances, with a
    toast once a visit. Four heavy blows; at the second, two mites from under the pad and its crystals turn orange. A
    hint after 30 s of fighting without a heavy blow names the charge key.
  - **Light.** A soft glow sprite over its crest, brighter in its tell; no real light.
  - **Cover.** The hall's stone blocks stand on its floor; a ball thrown with one between stops on it (the aim assist
    offers only what he sees). From a clear line a plain ball glances at 5.7 m and a charged one counts at 4.9 m
    (automated runtime only, SwiftShader).
  - **After.** l165_b_crawler. From chapter 6, Odo stands at the bridge's foot with a lamp (a glow, no light). He is an
    indoor self (`l165_odo2`) of BU-70's Odo, who is hidden meanwhile. His lines: the plan's two, "I'm not going in. I'm
    a guide, not a pilot." (also said when Twinsen comes back out of the craft's hatch), and the flower line once the
    cactus has flowered. His lamp stands at his feet on the hall's side, clear of the BÙ plinth behind him.

### B3: the meter drone (`office`)
- **Who, why now.** A Project warden drone fitted to read meters. Since the water came back hot (chapter 2) it reads
  every warm thing as heat sold, and zaps it: Gilbert's tea, Mira's plant, Twinsen. A malfunction, not malice; the
  Project is still useful before it is dangerous.
- **Chapter.** 4–7 (never in chapters 1–2, when the office is on the main path; gone in chapter 8).
- **Pattern.**
  - The drone's own: a red aim line brightens (0.75 s), it fires, and it cools down (1.6 s). It needs a clear shot.
  - The museum hall's glass cases and the corridor's corner stop bolts (substepped bolts are stopped as by railings), so
    they are cover.
  - The weak point is the cool-down after each shot: a ball hit staggers it. It takes three hits, with the hp of the
    first fights (`hp: 3`).
- **Arena.** The mains room, the corridor and the museum hall's north half with its cases. It never goes south of the
  museum hall's middle (leash), so Mira's hall, the reception, the street door and Gilbert's counter stay out of the
  fight. The CP16 hatch is not in its lanes.
- **Reward.** The quest's reading drum.
- **Lost.** Retry at the street door; the drone back by the mains. `?life165=old`: none.
- **Built (18.12)**, `story/life165b.js` `MeterDrone`, with the game's own `Drone`, `DRONE_TUNE` and aim line, hp 3.
  - A ball or blow lands only in the cool-down after a shot, one hit each. At other times it glances off with a clang,
    and a toast says so once per visit. While cooling it vents steam.
  - The leash. The walls keep it to the arena (OFFICE161 A, B1, B2, and C up to its middle). A hard clamp holds the
    hall's middle line. Through the drone's `calm` hook it does not see Twinsen outside the arena, so it never winds
    up at him in Mira's hall. In the test it followed him into the corridor (to B2); it did not reach the hall itself.
    Put past the middle, it was held there.
  - A boss bar shows during the fight. `?life165b=old`: none.
  - Not checked: whether the glass cases stop bolts.
  - **Fair at the doorways (18.12).** The game's `clearShot` asked only the bolt's thin line, so the drone fired from
    the mains room at Twinsen in the corridor while his ball (0.14 m round) from the same spot struck the door frame.
    `MeterDrone.clearShot` now also needs his ball's lane: from his hand (0.5 m out, 1.3 m up) to its hull, the ball's
    radius clear of every solid. A frame that shields the drone shields him. The test scans the mains room × corridor
    pairs: where only the thin line is clear, it never winds up and his ball does not reach it; on the clean lines at
    the frame's edge it fires, and his ball reaches it.
  - **No blue ghost at the mains room's door (FIGHT-1812c, 18.12).** The divider by Door2 (1.15 m, its rounded ends
    1.23) stood between the camera and Twinsen when he stood just inside the door, so his legs drew as the see-through
    silhouette. It is now drawn on its own and cut down to the rim's height while he stands within 2.4 m west of it,
    as the far walls are cut; whole again when he walks on. Rays from the camera to his feet and knees at that spot hit
    it before, and nothing after. The silhouette itself is unchanged. `?fight1812=old`: never cut.
  - **The two 404s (PLAY-1812b): not reproduced.** The fight run in chapter 4 with every request logged, with the
    English voices, the Twinsunian voices and in Hebrew: no response of 400 or more. The only failed requests anywhere in
    the probes were two voice packs ending in `net::ERR_ABORTED` (chapters 1 and 4 packs, in the other rooms' runs; why
    they were cut off is not established), not 404s. Without the URLs, nothing was changed.

### B4: the examiner (`schoolpractice`)
- **Who, why now.** The surplus sentry with Hougo's pearl in it.
  - It stands on the step of the examiner's table by the north wall, not on the dais. The dais's star and the door's
    lever stay the target puzzle's, untouched.
  - The fight starts only when Twinsen rings the examiner's bell on that table (one interaction).
  - After the fight it walks back to its step.
- **Chapter.** 5 on.
- **Pattern.**
  - The sentry's own: it pulls its shield back, red eye (0.7 s), and bashes. Its shield is down for 1.1 s after. Its
    shield blocks frontal ball and blade.
  - The weak point is its back. A ball banked off one of the five brass target plates on their stands (walls reflect the
    ball, COMBAT.md) hits it from behind, which teaches the bank shot before the core's pylons need it.
  - Also: a hit in the 1.1 s opening, or the lightning, which breaks a sentry's guard.
  - Sand in its joints makes every third bash wider (a longer tell, a bigger arc), its one twist.
  - Four hits.
- **Arena.** The ring between the dais and the eight posts, the sentry turning from the north side. The door's gap in
  the east wall is outside its turn. The clay targets on their posts are not hit by its bash, so the puzzle's state is
  unchanged.
- **A friendly fight.** At one heart the sentry stops ("TIME", the hourglass turns), and Ker'aooc's remedy or Hougo puts
  him back to full. There is no Game Over here. A second try any time.
- **Reward.** The chain's end: the board's star, the sentry staying as examiner, and Hougo's magic refill.
- **`?life165=old`:** none.
- **In the open middle (FIGHT-1812c, 18.12).** PLAY-1812b: the fight happened in the corner by the desk, Twinsen
  partly under the wall, Teb crowding the frame. Rung, the sentry now walks off its step to the dais's star (shield up,
  not to be struck on the way) and fights there: its ring is the middle (x ±4.6, z -4.2 to 4.3), the star in it, the
  desk's step and the pupils' bench out of it. The north edge is 1.8 m short of the bell, so whoever rings and stays
  there is still in reach of its bash (a probe: hit once in 6 s standing there).
  North of about z -6.3, on the desk's step, he is beyond even the wide bash, as he is along the other three walls.
  Teb walks back to the west wall (-5.5, -4.8) for the fight and back to the bench after, also after TIME or a load
  (left mid-fight, he is not held by his walk; on coming back in he may be away, as before). Hougo is not in this room, so only Teb moves. In `tests/life165c.mjs` two older checks changed: PLAY-1812b's stuck-at-the-edge check now stands the sentry at the ring's south edge with him 2.75 m south (at the west edge he stood inside the west wall, was pushed back into its normal reach and it swung the narrow bash); and the walk out mid-fight is made without fighting on the way (`fight: false`; with the harness fighting, the walk did not get him out in the first run, cause not established).
  `?fight1812=old`: as before.
- **The crash after 90 s of bank throws (PLAY-1812b): not reproduced.** A probe threw at a plate for 100 s of game time
  with the sentry idle (55 throws), and again in its fight (161 throws). Geometries, textures, programs, lights and
  meshes stayed flat: 1658 geometries, 102 programs, 100 lights from 10 s to 100 s. The idle run again at 1920 × 1080,
  every frame drawn (3,000 frames): the same counts. No NaN in the ball, nothing piling up. Nothing was changed. SwiftShader is not the player's GPU, so a driver-side cause is not ruled out.

### B5: the loose cloud (`wtent`)
- **Who, why now.** In chapter 4, the spark of Bersimon making the lightning spell went into the rain-maker. Its small
  cloud became a small storm. On later visits it sulks over the rain-maker, dark and grumbling, harming nobody.
  - Bersimon: "It's my cloud. It's just having a day."
  - The weather is Bersimon's (ours), with no claim about the original's wizard.
- **Chapter.** 5 on, on any visit after the spell was made. Never in chapter 10 (throttle), when Bersimon is at the
  fortress shelter.
  - **The player starts it.** Bersimon: "Don't touch the crank." Turning the rain-maker's crank lets the storm out.
    Until then Bersimon's magic refill, his talk and the sewer trapdoor work as always.
  - During the fight Bersimon's refill waits ("After. I'm busy being embarrassed."), and the trapdoor stays free.
  - The fight is in the hall (14.8 × 14 m), never the passage (2.6 m wide, narrower than a side dodge of 2.41 m).
- **Pattern.**
  - A red ring follows Twinsen on the floor (1.0 s), stops and flashes white (0.9 s), and the cloud's bolt drops into it:
    Guardian's dive marks and timings, from the sky. Walk or dodge out once the ring stops.
  - After each strike it sags low and rains (2 s), which is the opening: a ball through its middle shrinks it.
  - The lightning spell does nothing: "It eats lightning. Of course it does." That lesson costs 3 magic once.
  - Three hits shrink it back into the rain-maker.
- **Arena.** The hall's open middle between the long table and the weather table. The hearth platform and the trapdoor
  are outside the ring's reach (the ring never follows him onto them), and the passage stays free: walking out of it
  ends the fight, and the storm sulks back over the rain-maker.
- **Reward.** `wtent`'s thing: the rain-maker works again, its little cloud watering the herbs over the cauldron.
  Bersimon refills magic and gives one flask, his "rain jar" (found by the study hall's look).
- **Lost.** Retry at the passage door (the entry autosave); the storm back over the rain-maker until the crank is turned
  again. `?life165=old`: none.

### B6: the old weaver (`spidercave`) and B7: the sand-horn (`monsterroom`)
The owner (18.12): one mini-boss in each of ROOMS-161m's two caves, each with a readable lair, and the caves' stone
calmed: the monster room was "a cacophony" of textures.
- **B6, chapter 2 on.** The cave's mouth is open from chapter 1. Chapter 1 stays empty: `tests/rooms161m.mjs` walks it.
  - **Lair.** A web funnel on the rock shelf between the gallery and the end chamber, out of his reach, with bones and a skull.
  - **Wake.** It drops off the shelf when he comes up the gallery.
  - **Tell.** It rears, and a pale line runs over the floor from it to him. The line follows him, then holds for its last 0.5 s.
    It spits a strand along the line.
  - **Hit.** 1 life point, and web on his boots slows him for 1.6 s.
  - **Weak point.** After each spit it crouches and reels the strand in, and the sac on its back glows.
    - One ball or one blow counts in each reel.
    - At any other time its forelegs knock the ball away. A toast says so once.
  - **Phases.** Six hits.
    - From the second hit, two young mites come out of the old husks, and the tell is quicker.
    - From the fourth hit, three lines in a fan.
  - **Reward.** A Project surveyor's satchel, webbed to the end chamber's ledge until the weaver is beaten. It holds a
    clover leaf and 15 kashes.
  - **Hedda's line, once.** "The survey boy came out of there white as milk."
- **B7, chapter 4 on.** A burrowing cousin of the statue's beast. Different from B1–B6: you cannot hit it most of the time.
  - **Lair.** A sand crater in the low cavern: a rim of drifts, bones, a shed horn tip.
  - **Hunt.** It dives when he climbs into the monster room. A mound of sand hunts him there.
  - **Tell.** The mound stops and a sand ring spreads (1.3 s).
  - **Hit.** It bursts up out of the ring: 2 life points.
  - **Weak point.** Its head then stands out of the hole, dazed: one ball or blow counts.
    - The opening lasts 3.0 s, and 2.6 s in phase 2, long enough to turn and throw at Normal's turning speed.
    - At any other time the ball only hits sand.
  - **Phases.** Four hits. From the second it comes up twice: first a quick feint (a smaller ring, 1 point), then the real rise.
  - **Reward.** The old offering jar on the alcove's ledge: a clover leaf and 15 kashes.
  - **The Hacienda's owner, once.** "My bottles stopped rattling."
- **Both.**
  - **Leash.** Each boss is leashed to its arena floor; the doors, flights and alcoves stay out of reach.
  - **Walking out.** The boss goes back to its lair. Its hits are kept for the rest of the visit only.
  - **Lost.** Game Over → Retry, at the cave's door (the entry autosave), with the boss in its lair.
  - **Never saved.** No fight state is saved, only `l165_b_spider` and `l165_b_horn`. Its `killed` entries are dropped.

### Built (phase B, 18.12): B6, B7 and the caves' stone
- **Where.** `src/game/story/life165g.js` holds the bosses, rewards and lines (`text/life165g.js`, Hebrew in
  `text/he/life165g.js`). `index.js` only makes it, and it chains onto phase A's hooks as `life165f.js` does.
  `rooms161m.js` holds the stone and the two lairs. The lairs are the rooms' own pieces (webs, bones, a skull, sand
  drifts) in the rooms' own merged meshes, so they cost no draw call.
- **Switch.** ONE switch for both bosses, the lairs and the stone, on by default: `src/game/life165g.js`.
  - `?life165g=old` (or `?life165=old`) gives the caves as before: the old stone, no lair, no boss, no reward, no line.
  - Saves made inside either cave load on its floor, and its door lets him out (tested).
- **Flags.**
  - Spider: `l165_b_spider`, `l165_g1` (satchel), `l165_g2` (Hedda's line).
  - Sand-horn: `l165_b_horn`, `l165_h1` (jar), `l165_h2` (the owner's line).
  - Nothing on the main path reads them.
  - The bosses' and young's `killed` entries are dropped. A boss killed but not flagged is set beaten on the next entry.
  - The web's slow (`hero.speedK`, never 0) is cleared when he leaves, when the boss wins or dies, and when the boss is
    removed. It is never saved.
- **Stone.** Each cave has one stone family: its own rock and floor (`r161m_calmrock_*`, `r161m_calmfloor_*`).
  - Our own canvas textures: soft bands of one hue, a few hairline cracks and grit. No outlined slabs, no dark blotches.
  - Spider cave: grey-brown. Monster room: warm sand-grey.
  - Still two stone materials per cave, the ones `bakeCave` tints, so the cave light works as before. The monster
    room's statue now uses its rock (it had a third stone of its own). The way-in drifts use the floor's texture under
    a sand tint.
  - The shared `caveRock`/`caveFloor` used elsewhere are untouched.
- **Cost.** Draw calls and triangles, measured in SwiftShader at 1280×720 in chapter 1 (no boss yet). Twinsen stood at
  fixed spots; `renderer.info` was read after 60 renders, from the last one. The probe was deleted after the run.

  | View | `?life165g=old` | on |
  |---|---|---|
  | spider cave, door | 35 / 74,905 | 36 / 76,497 |
  | spider cave, arena | 18 / 44,047 | 18 / 45,207 |
  | spider cave, end chamber | 17 / 43,999 | 19 / 45,375 |
  | monster room, door | 23 / 84,197 | 23 / 89,469 |
  | monster room, cavern | 18 / 50,572 | 18 / 51,900 |
  | monster room, arena | 18 / 50,572 | 19 / 52,120 |

  - The stone costs nothing: each cave still has two stone materials.
  - The lairs go into the rooms' own merged meshes.
  - What is added is the rewards, each its own mesh so it can be hidden once taken: the satchel and its web lump (2),
    and the jar (1). They cast no shadow.
  - The spider door's +1 is likely one of those two, seen down the gallery (not isolated).
  - From the boss's chapter on, the boss itself is drawn too. Counts from `tests/life165g.mjs`, same method:
    - Spider cave door: 36 in chapter 1, 50 with the weaver on its shelf in chapter 2.
    - Spider cave fight, with its two young: 61. The eight-legged rig is many small meshes, each with its shadow.
    - Monster room door, the sand-horn in its crater: 27 (23 in chapter 1).
    - Monster room fight: 26.
- **Timings, as built.**
  - B6: the line follows him and then holds for its last 0.5 s (the tell 1.3 s, then 1.1 s from the second hit: time to turn sideways with tank controls). The reel opening is 2.2 s.
  - B7: the ring takes 1.3 s and the opening 3.0 s, or 2.6 s in phase 2.
  - Normal walks at 2.0 m/s and turns at 100°/s, and these timings are sized for that.
  - Backing out (1.78 m/s) clears the ring with the hole kept in view.
  - Shorter openings let the test's throws miss while he was still turning.
- **B7 and B2.** Both use the `Crawler` ring as their tell, but the fights differ.
  - B2 slams where it stands.
  - B7 hunts him as a mound under the floor and comes up under him, with a feint in phase 2.
  - B7 can only be hit while its head is out of the hole.
- **Test.** `SERVE=1 node tests/life165g.mjs`: 50 checks. Results on 19.12, on the final merged tree:
  - The last run passed 50 of 50.
  - Two earlier runs each failed one check, "stepping off the line once it holds", on its first try. Its second try passed.
  - The cause was not found. The check now prints the damage source, the line timing and the distance at the lock.
  - One run failed when the harness stuck walking into Hedda's house. The walk in is now retried once.
  Automated runtime only (SwiftShader).
  - The fights are played with the game's keys: the ball is thrown with F, and he walks out of lines and rings with the arrows.
  - Game Over → Retry is clicked on the real button.
  - Also passing: `life165.mjs`, `life165e.mjs`, and `feedback-guard.mjs` for chapters 1, 2 and 4 (33 passed, 0 failed).
  - `rooms161m.mjs` fails one check, "?rooms161=old: every other door as with the switch on". It fails the same way on
    the merge base without this work.
- **Not checked.** Real hardware or GPU time, a person playing it, the new lines spoken (no voices recorded), and the
  look against the owner's eye.

---

## Summary table

People: E is existing cast in a new spot or with new lines; "none" means nobody, by design; three are new.

| Room | People | Thing to do | Quest | Boss | Effort |
|---|---|---|---|---|---|
| ih_hacienda | owner, Tomas, Sabi (E) | the lost boot | Who Rides the Plate, step 1 | – | M |
| hc_court | Fenn (E), Pava (new) | the gate's planks | step 2 | – | S |
| hc_wbath | Mirra (E) | the KESH LINE wheel | step 3 | – | S |
| hc_mbath | Dov; owner once (E) | the cistern key and locker | step 4 | – | S |
| hc_secret | Mirra after (E) | the guard's table, the boat | step 5 | B1 | L |
| buhall | Odo, Vera, Tobi (E) | finish the tour map | Box Thirty-One, steps 1, 2, 4 | – | M |
| butemple | Ilka, Dallan (E) | the brass bird's ticket | step 3 | – | M |
| bu_ship | Odo after (E) | the Esmer spanner, to Nell | – | B2 | M |
| bu_craft | none | water the cactus | – | – | S |
| bu_well | none | the tour token slot | the way back | – | S |
| office | Gilbert, Mira, Zoé (E); Marit (new) | the tower model's gauge | The Refund Form | B3 | M |
| cellar | Arthur, Zoé (E) | the missing pin | – | – | S |
| nbrhouse | Hedda (E) | the pump drawing | – | – | S |
| nellhouse | Wim, Nell (E) | the pitch for the dinghy | – | – | S |
| tavern | six regulars (E) | the bottle cabinet | – | – | S |
| ticket | Ines, Rollo, Osk (E) | the timetable | – | – | S |
| cschool | teacher, four pupils (E) | the torn primer | – | – | S |
| pharmacy | pharmacist, Hedda (E) | the honey jar | – | – | S |
| bazoo | Bazoo, Pell, Bloop (E) | the SOUP POT price | – | – | S |
| wtent | Bersimon, Tim, Lulu (E) | the rain-maker | – | B5 | L |
| sewervault | Lulu (E) | (has three) | – | – | S |
| sewerglobe | Fosse (E) | (has the globe) | – | – | S |
| ih_kesh_house0 | Dela, Brosk, Sani (E) | the tally board | – | – | S |
| ih_kesh_house4 | Hanna (E), Orla (new) | Hesk's boots | – | – | S |
| ih_house_s40 | Leya, Bashir (E) | a ticket to nowhere | – | – | S |
| schoolfoyer | Teb, Tabata (E) | the graduates' board | New Examiner, link 1 | – | M |
| school | the School's seven (E) | the rain jar crate | link 2 | – | S |
| schoolpractice | pupil, Tiko, Teb (E) | (has two) | link 3 | B4 | M |
| p68_library | Merrow, Ondine, Lio (E) | the overdue book | – | – | S |

Partner and owner OKs this plan needs at build time:
- **Kesh** (keshlife.js): the Hacienda's jars.
- **Chapter 8**: Zoé at the office, Mira's drum line, Nell's dinghy at the cliffs.
- **homelife.js**: Arthur's cellar visits.
- **BU-70**: Tobi at Odo's booth.
- **The room builder**: the courtyard gate's open state, `hc_secret`'s no-charge zone at the lift, `bu_ship`'s leash.
- **The narrative owner**: the name collisions above.

---

## Every enterable place

The list is built from `regions.js` `groupDefs` (INTERIOR_BUILDERS, WIZARD_ROOMS, the named groups, ZHOMES, IHOME_IDS,
HAM_ROOMS, HC_ROOMS) on this branch, plus order-161's `bu_ship`, `bu_craft` and `bu_well`. Verdicts are **from code, not
played**:
- **has meaning:** a person, a story use, a puzzle, a quest or a find;
- **thin:** only the room's looks;
- **empty:** nothing.

`arena` is the developers' test room and not a player's place.

### Rooms outside the island homes

All of these have meaning, from the code. The enlarged ones get more above. Rooms marked (S) depend on a switch, (L)
are late chapters or post-ending, and (X) belong to the expanded campaign (implemented).

| Rooms | Where | What is there today |
|---|---|---|
| house, well, cellar, lighttop | Citadel | home and family; chapter 1; the lighthouse top (Zoé's tuning, the network) |
| office, projoffice, control, pumproom, valves | Citadel | chapters 1–2, 8, 10–14; Gilbert, Mira, Vesk's office, the pump room's wrong pipe, FunFrock's valve room |
| tavern, tavcellar, bazoo, ticket, pharmacy, nbrhouse, nellhouse, baggage, cschool (S) | Citadel | INTERIOR-LIFE people; the cellar's hole to the sewers; the coupler story |
| wtent, sewer, sewervault, sewerglobe, tralucave | Citadel | Bersimon; Under the Street (Fosse, the sluice, the chest, the globe); Raph's guitar, the cache |
| terminal, asylum, kc_tunnel, dome209in (S) | Citadel | Ama and Gurt; the workers' hostel (Mama Pufa); the small-key room; the islet's chime puzzle |
| workshop, zterminal, upper, council, archive, zcell (L) | Zeelich | Baldino; Velo; chapter 9; Vesk's cell after the ending |
| zh_pelleck, zh_nara, zh_oku, zh_bakery | Zeelich's street | Pelleck, Lissa, Wenna, Mother Snuff (The Second Bake) |
| otrbar, otrhotel, celtemple, wm_landing, wm_gallery, wm_blow, kc_pump, kc_mill | Zeelich's islands | OP-7, the hotel's register and crisis, the Wannie mine (the glove), the key rooms |
| desert rooms: butemple, buhall (+ bu_ship, bu_craft, bu_well), condA, condB, bumaze | Desert Island | chapters 4–5; BU-70; the condenser halls; the maze's mites |
| esmerbase, esmerdorm, esmerlobby, esmerhangar | Desert Island | the console puzzle (E613), the lift, the bulkhead to the Hacienda's yard |
| school, schoolfoyer, schoolpractice, ih_hacienda + hc_court, hc_wbath, hc_mbath, hc_secret | Desert Island | above |
| ih_s28, ih_hall, ih_house_s40, ih_kesh_house0, ih_kesh_house2, ih_kesh_house3, ih_kesh_house4 | Desert Island | Brann, Lio (the dorm and its crystal), Leya, Dela, Jorr, Nima, Hanna |
| ih_post_cabin1 | Desert Island | chapter 4's storm guard (the other two cabins are thin: below) |
| obsv, ham_hall, kc_goats, ih_ham_lhar0, ih_ham_lhar1, ih_ham_lhar2, ih_ham_lhar3, ih_ham_lhar4, ih_ham_obs0 | Hamalayi | chapter 7; Brother Tenpa and the tea; the key room; the five houses' phases and people; the keeper |
| c3shaft, c3deep, c3gallery, c3sendell, c3core | under Citadel | chapters 15–16 |
| bl_shed, bl_oren, bl_mags, bl_pump, bl_cradles, bl_tunnel, bl_kiln, bl_house (X) | Ballastra | chapters 11–13 |
| p68_tavern, p68_library, p68_lock, p68_embassy, p68_hq (L) | Principal Island | chapter 8's refuge; chapters 17–18 |
| ih_otringal_m1_m53, ih_otringal_3_m59, ih_otringal_17_m71, ih_otringal_m4_m60, ih_otringal_52_m60, ih_otringal_6_m24, ih_otringal_4_m11, ih_otringal_m2_56, ih_otringal_63_m45, ih_knartas_19_m20, ih_knartas_19_m22, ih_knartas_28_29, ih_knartas_33_m14, ih_mosquibee_26_15, ih_undergas_8_m39, ih_platform_27_12, ih_platform_27_m31, ih_orchard_4_28 | Zeelich's islands | a keeper or an indoor resident (isleslife.js INDOOR: Ulla, Tanek, Obo, Avra, Sister Ione, Mila, Nessa, Jaspa, Zuzz, Rudd, Pudd, Zett; KEEPERS: Liwa, Dobb, Brem, Ossa, Gorrin, Tesk) |

### The thin ones, and one meaning each

These are island homes with only their two looks. There are **41 thin rooms and no empty ones**. Of the 41, 37 get a
small meaning below, and 4 get **"close its door"**. Each meaning is one look, line or find, keyed to the island's
existing favours and people. It needs no new character unless a resident of the street already exists.

| Room | Today | One small meaning |
|---|---|---|
| ih_otringal_6_m29 (tile-setter) | looks | a crate of blue tiles tagged FOR MR PELLECK'S DOME. Read: it explains "they don't make the old violet any more" |
| ih_otringal_45_m52 (council clerk) | looks | Form 7-B on the desk, filed twice, which is Pelleck's joke from the other side. A find: 2 kashes in the "refunds" tray |
| ih_otringal_55_m47 (big family) | looks | in the crisis chapters (8, 9) the family's cases are gone: they are the family by the hotel's stair (PLACES-164 §12) |
| ih_otringal_63_m52 (lift attendants) | looks | the lift timetable with chapter 9's "ALL LIFTS TO THE COUNCIL" chalked on. A clue to the upper district's way |
| ih_otringal_59_m60 (horn player) | looks | the horn on its stand. Using it plays one note, and Ulla outside: "Not again." |
| ih_otringal_47_m68 (reading room) | looks | a shelf label: CITADEL, A GUIDE (TWELVE YEARS OLD). Read: one of Twinsen's own warm lines about home |
| ih_otringal_m55_m15 (harbour store) | looks | crates marked FOR CITADEL · HELD in chapter 3; gone from chapter 4 (matches Nara's flowers) |
| ih_otringal_4_26 (dispatcher) | looks | the shuttles' log. Read: it lists which islands' favours are still open (the chalked notes on the boards, in one place) |
| ih_otringal_m21_m10 (hotel laundry) | looks | a towel stamped IMPERIAL, wet. Read: the hotel's pool is warm "since the Project" (the heat, seen) |
| ih_otringal_m49_55 (dock family) | a far look | the father's boots by the door, and his line from the quay's far look (story/ihomes.js FAR) |
| ih_otringal_4_31 (meeting hall) | looks | the vote board: "STOP THE BORE? YES 12 · NO 12 · UNDECIDED: EVERYONE". Changes after chapter 9 |
| ih_otringal_3_65 (glazier) | looks | a glass block with a bubble. Sold to Twinsen for 1 kash, it is a keepsake. Kept small |
| ih_otringal_12_43 (old couple) | looks | two cups, one chipped. After chapter 9 a third cup "for the nephew from Citadel" |
| ih_otringal_40_43 (quay cargo store) | a far look | a crate from Citadel: "CHEESE · ROLLO'S VILLAGE". The two planets' trade, in a crate |
| ih_knartas_m30_m18 (Quill's office) | looks | the quay light's spare lens order: a clue to Knartas's quay light favour |
| ih_knartas_25_m22 (home) | looks | the diggers' wives' rota on the wall: who cooks at the canteen. Gorrin's line names it |
| ih_knartas_25_m20 (home) | looks | **close its door**: an AT THE DIG sign. A fourth plain house adds nothing |
| ih_knartas_33_m20 (tool store) | looks | a pick with a crystal stuck in it, the dig's link to the shell's crystals. A look, no claim |
| ih_knartas_28_m36 (smokehouse) | looks | a fish hung to smoke. A drink of the island's water at the barrel restores a little life (an existing giver kind) |
| ih_knartas_14_m36 (rope and sail store) | looks | a coil labelled FOR OKU'S MILLS. Read: the street's mills get Knartas rope |
| ih_knartas_36_m20 (home) | looks | **close its door**: an AT THE DIG sign |
| ih_knartas_37_m14 (bunkhouse) | looks | one bunk's name card: Tomas (the Hacienda's miner). "Mines on two worlds. Same dust." |
| ih_knartas_21_19 (tool mender) | looks | a dented Project heat-post cap waiting for a mend. The posts reach Knartas too |
| ih_knartas_22_15 (foreman) | looks | the dig map by the bed. Read: one red X, "too warm to dig" |
| ih_knartas_16_18 (home) | looks | Quill's neighbours' child's drawing of the quay light, lit if that favour is done |
| ih_knartas_16_24 (home) | looks | **close its door**: an AT THE DIG sign |
| ih_knartas_9_32 (village hall) | looks | the notice: "QUAY LIGHT: WHO HAS THE LENS?" Clears when the favour is done |
| ih_knartas_38_36 (home) | looks | **close its door**: GONE FISHING, with a fish drawn on it |
| ih_knartas_44_37 (gas cans) | looks | cans stencilled UNDER CELEBRATION: the gas works' trade. A look |
| ih_knartas_35_12 (boat repairer) | looks | a skiff's hull with a new plank: the skiff that comes in by the quay light (PLACES-164 §13) |
| ih_mosquibee_m15_28 (honey room) | looks | jars labelled FOR CITADEL · PHARMACY, the pharmacy's shelf seen from the other end |
| ih_celebration_m9_4 (lantern store) | looks | festival lanterns, and one painted with a figure in blue. A look only: "Every festival needs a hero. Or a lamp." |
| ih_platform_m24_m27 (home) | looks | a miner's lamp being trimmed; the lamp mender's work, paid in ore |
| ih_platform_27_m38 (ore store) | looks | the ore cart's ledger; the chapel bell's clapper "last seen by the cart" (points to the favour) |
| ih_platform_35_15 (home) | looks | a Wannie child's bell made of a tin can: the bell favour, seen at home |
| ih_platform_30_27 (chapel) | looks | the empty clapper hook over the bell rope; rings again once the clapper is back |
| ih_platform_50_46 (lamp mender) | looks | a shelf of mended lamps, one tagged FOR THE GAS WORKS. A look |
| ih_post_cabin0 (the post's office) | state looks | a letter on the spike, returned: ILKA · DISMISSED · NO FORWARDING. It says, in the Project's own paper, what Ilka says of herself |
| ih_post_cabin2 (the post's store) | looks | Vera's empty core crates, numbered 1 to 40, with the slot for 31 marked "?". It is the start of Box Thirty-One, seen from the post |
| ih_kesh_house1 (Lumi's weaving room) | looks | the loom's spare screen, half woven. After The Wind-Catcher it is gone (fitted on the cowl) |
| ih_ham_landing0 (landing hut) | looks | the glider harness pegs: one empty while Hesk's glider is out (chapters 6, 14) |

### Count
- **Rooms listed: 159 interiors.** 156 are on this branch: 82 named rooms (the Hacienda's back rooms, the p68 and the
  Ballastra rooms included) and 74 island homes (IHOME_IDS, which include the Hacienda's bar). The other 3 are
  order-161's new rooms. Outdoor regions and the developers' `arena` are not counted.
- **Thin: 41**, all island homes (the two post cabins have state looks only, and count); 37 get a meaning, and 4 Knartas
  homes get "close its door".
- **Empty: 0.**
- The thin rooms are on Zeelich's islands, plus one Kesh room, the two post cabins and one Hamalayi hut. No enlarged room is thin once this
  plan is built.
- The counts and the check that every id appears in this file are by script (a node one-off over `ihomes.js`,
  `isleslife.js` INDOOR and `regions.js` groupDefs, 17.12); re-run at build. Before this plan, from code: the enlarged
  rooms `bu_craft`, `bu_well` and `hc_secret` read as thin.

## The owner's word (17.12)

- **Approved as written:** build it all after ROOMS-161 is merged, then the long suites. The four empty Knartas homes
  close with their signs.
- **Small details left to the cloud, decided:** the Hacienda sweeper becomes **Old Fennet**; the Hacienda fitter
  `ih_hcdov` becomes **Doval**; the Hacienda's Mirra becomes **Tamsin** (Mirra and Mira read the same in Hebrew); the
  Citadel school's pupil `n_cs_pim` becomes **Jessa**. Ids stay, only the shown names change (both languages).
- Every "(spot: not checked)" placement is checked in code at build time; a clash with a story spot moves the new
  person, never the story person.
