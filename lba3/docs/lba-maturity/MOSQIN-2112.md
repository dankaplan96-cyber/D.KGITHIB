# MOSQIN-2112: Mosquibee's inner space (survey, plan, and what was built)

21.12.2026, cloud agent, branch `cloud/mosq-inside-2112` from `origin/ccr-c1c2c4b9-dep6ed` at `c7d9b0cac` (v248).

The owner (translated from Hebrew):
- "Mosquibee has the whole inner space that was significant in the second game."
- "But the inner space needs thought: what will be in it and why, what it gives the game. Not just another space."

This document is a plan. Nothing in the game changed. The survey's pictures and dumps are outside the repo (list at the
end). No LBA2 file, picture or line of text is in the repo; this document gives measured numbers and describes in our own
words.

## 1. What it gives the game

### Today

- **Two small rooms of ours.** The hive keepers' hall (`ih_mosquibee_26_15`, 6.98 × 8.74 m, Zuzz seals comb there) and
  the honey room (`ih_mosquibee_m15_28`, 7.7 × 3.45 m). Both are `ihomes.js` rooms of kind `hive`.
- **One shut hatch.** `mosquibee-x1912-149--36-25`, SEALED: "This way in is for Mosquibees only."
- **The two curing cells**, HONEY, shut.
- **The island's threads**, all outdoors:
  - Bzzra's beacon favour (the shuttles cut low over the hives).
  - Bzzra's royal comb from the honey islet (HONEY-812).
  - Queen Astrid by her great hive. NPCS-179: "Everyone with a plan for Zeelich comes to this hive first. I listen."
  - The tenders' lines on the bees "buzzing at the floor".
  - Nara's Blowtron: "came in from Mosquibee Island. The Mosquibees don't sell to just anyone." She sells it from
    chapter 6, for 35 kashes, to a player who has the blowgun (`story/arsenal.js`).
  - The honey hoist down to the keepers' hall's ledge, and the honey lift at the plank bridge (`lifts69.js`).
- **Bzizz is Zeelich town's** (`story/zeelife.js`: his nectar crate on the bakery's flue), not the island's.
- **No chapter visits Mosquibee.** `tests/chapter5.mjs` is Desert Island's chapter. The islands open from chapter 4
  (`islandlife.js` `islePhase`).
- **No playable link from the islands to the main plot.** STORY-CURRENT §2: "people, rooms and small favours".
- **In LBA2 this was a whole place.** The Nest, the Queen's hall, the test arena, the passage up to Island CX
  (section 2). Our CX islet was cut (`zislands.js` `CUT_ISLES`, DECLUTTER: "whatever stays must give something to the
  journey"). `ZEELICH_GAP.md` calls the Mosquibee village "one of LBA2's most memorable sights" and notes that ours
  "reads as a farm, not a city of insects". `CONTENT-15H.md` already keeps "a Mosquibee trial after LBA2's test arena"
  (about 25 minutes, size L) in its reserve wave.

### Three ideas, weighed

| | Idea | What the player does | Payoff | Cost and risk |
|---|---|---|---|---|
| **B (recommended)** | **The Queen's trial, twelve years on** | Through the keepers' hall into the hive, up through the Nest to Queen Astrid, then the trial in the arena. Our own puzzle, with doors and a prize. Win: the hive's own Blowtron | LBA2's best-remembered Mosquibee moment comes back as play, with a crowd and the Queen. The Nest, the hall and the arena each have a job. The reward is a new thing to do (a weapon), as the canon rule for side stories asks. Astrid's outdoor line gets a place to happen | Three rooms at LBA2's size (about 660 + 345 + 212 m² of floor). A crowd (draw calls). One puzzle. About 15–20 lines and their Hebrew. The Blowtron overlaps with Nara's shop (question 2) |
| A | **The shaking comb** | In the Nest the comb galleries shake to a beat. Carry the Queen's brood comb from the shaking side of the Nest to the still side, crossing bridges between the beats | The only link from the islands to the main arc ("three kicks and a rest"). Gives the tenders' and Astrid's lines about the floor and the east side something to play. Reuses the Temple of Bù's pulse (`story/temple163.js` `stepPulse`) | **A canon question.** The drill and the shell are under Twinsun (STORY-CURRENT §1). Planets are linked only by ship, so nothing says the beat reaches Zeelich. The existing lines leave it open ("The bees do not read the news"). A timed carry is also the riskiest design to get fair |
| C | **The way through the hive** | Open the hatch from the inside: the Upper Exit (149) climbs from the honey room's yard door to the hatch on the honey islet. The royal comb comes from inside | Answers the SEALED sign. Gives a walkable way up from the honey yard to the islet ring, the slope ISLES-1912 left awkward ("Left for a later pass") | A shortcut, not a reason. It moves HONEY-812's comb (flags `pp_comb*`), so old saves need care. A weak tie to anything |
| 0 | **Keep it small** | As today | No cost | The islands' one LBA2 interior stays a 7 × 9 m room. The owner's note stays unanswered |

**Recommendation: B, with A's mood as texture only.**
- What the Nest says (lines, ambient hum), never a mechanic, until the owner settles question 1's canon point.
- **Why it earns its place:**
  - Each room does one thing on one journey: the Nest is the climb through a city of insects, the hall is the audience,
    the arena is the test.
  - It keeps the original's chain: Nest → Queen's hall → arena.
  - It brings back recurring characters. Zuzz points the way, Astrid sets the test, and Bzzra and the tenders watch from
    the stands. Bzizz flies over from Zeelich town for it: one line in the stands, no more.
  - The way in is the honey hoist to the keepers' hall, as now. The Nest's ladders become honey lifts of the same kind
    (section 3).
  - It ends with something the player keeps.
- **What is lost without it:** LBA2's Mosquibee village stays absent from a game that keeps LBA2's places on Zeelich.
  The Blowtron also stays a shop purchase, though in LBA2 it was something the hive gave him.

### B in one journey (our story, twelve years later)

**Who sends him in.** Queen Astrid, outdoors by her great hive, once he has the blowgun and from chapter 6 (when Nara's
Blowtron is on sale too, so the order of the weapons stays as it is). She gives a new line: her hall, not her meadow;
Zuzz will show the way. It also gets an entry among the journal's open favours (`ip_j_*`, story/islandpeople.js).

1. **The keepers' hall.** Zuzz at work, as now. A second door in the back wall, "down into the hive" (switch on), with
   a short line from Zuzz: "The Queen sees visitors. Up through the comb. Do not touch the warm ones."
2. **The Nest.** The original's scaffold of wicker pads on stilts over a dark well, at its size. The platforms are
   linked by plank bridges and steps. Mosquibees work at the brood pods. The tenders' "buzz at the floor" lines become
   the Nest's hum, which changes with the islands' state (`islePhase`). The way leads up to the hall's door.
3. **The Queen's hall.** Astrid is on her throne, which only happens when the player comes in through the hive. Her
   outdoor rounds stay as they are; while he is in the hall her outdoor self is away, as `story/isleslife.js` INDOOR
   does for the residents. She knows Twinsen: "You passed my test once. The young ones don't believe it." That is the
   invitation.
   - The passage behind the throne (LBA2's way up to Island CX) is walled with old wax: a look, and no room. Our CX
     islet was cut from the game (`zislands.js` `CUT_ISLES`), so the passage leads nowhere.
4. **The arena.** Three doors on its far side, a crowd in the stands, Astrid in her box. "Take what is behind one door.
   How you do it is your business." Our own puzzle, a proposal for phase 3:
   - The doors are barred.
   - The stands behind them are open, and the crowd's stair climbs past the doors' backs.
   - From up there he sees which alcove holds the prize, comes down and opens that door.
   - "Your business" is the clue. The crowd does not stop him; they cheer.
5. **The prize and the aftermath.**
   - The hive's Blowtron (question 2). A player who already bought it at Nara's gets 35 kashes, its price, instead.
   - The crowd's line, and Astrid's, change once he has won.
   - In later states: the arena holds the honey for the Project's ships ('crisis'), then a feast ('after'). Each state
     has one line and one dressing change.
6. **Failure and recovery.**
   - A wrong door: the crowd laughs, the bars drop back, and he may try again after leaving the arena. There is no dead end.
   - A fall in the Nest is the game's own fall (below). It costs at most 2 life, and steps lead back up from the
     well's floor.

## 2. The original's interior (survey)

### How it was read

- **The app.** lba2remake.net, as `MAP-ORIG.md` drives it (`localStorage.disclaimerShown = "yes"`, the fetched bundle
  patched in memory only).
- **One load per scene** (`#game=lba2&scene=N`). Each load reads the scene's brick grid (64 × 64 columns), its zones
  (all types, with their parameters), its actors (their entity, body, position and the life-script commands lba2remake
  decodes) and its points.
- **Renders.** The same app rendered each scene straight down and at an angle (`&iso3d=true`, the camera hooked).
- **Units.** 1 unit = 1.3697 m (MAP-ORIG). A grid cell is 512 game units = **0.856 m** and a brick layer **0.428 m**.
  REF-160 and the ROOMS-161 rooms use 0.87 m (Twinsen 2.1 m), 1.6 % more. The tables below are at 0.856. The proposal's
  sizes (section 3) are at 0.87, as every room of ours built to LBA2's size.
- **The axes are each scene's own grid** (LBA2's x to the right, z down), not the compass. The Nest's street door is on
  the left edge of its grid, but outdoors it is the hall's south wall.
- **Not done.** Nothing was played. The scripts were read for their commands (who speaks which line, which items and
  game variables they set), not run. Scene 110 (Island CX, another island) was not surveyed.

### The scenes

Walkable extent = the box of the floor tops (regions of 8+ cells at one height under 10 m; wall-top strips left out).
Some floor heights are furniture tops.

| Scene | Name (lba2remake's) | Walkable extent | Floor tops (m) | Doors: where, leads to |
|---|---|---|---|---|
| 106 | Nest | 38.5 × 47.9 m (659 m²) | 0.43, 2.14, 3.85, 4.71, 5.56, 6.42, 6.85, 7.28, 8.13, 8.99, 9.84 | left edge, 5.6 m → outdoors 105, the hall's south-wall door (ours `mosquibee-26-15`); top edge, 3.9 m → 104; bottom, a cloth flap on the lowest pad, 0.4 m → outdoors 105, one way, landing at (27.0, 17.6) island-local, 2.5 m up, under the hall (its floor 5.2 m) |
| 104 | Queen Throne room | 27.4 × 34.2 m (345 m²) | 0.86, 1.71, 2.57, 3.42, 4.28, 4.71, 5.14 (9.84: the throne) | bottom, 0.9 m → 106; right, 4.3 m → 128; behind the throne, 5.6 m → 176 |
| 128 | Blowtron Test | 23.1 × 17.1 m (212 m²) | 0.86 (the arena), 2.57, 4.28, 6.42, 6.85 (stands, the Queen's box) | left, 2.6 m → 104 (in by the Queen's word: her script changes the scene) |
| 149 | Upper Exit | 24.8 × 13.7 m (250 m²), top landing 10.3 m | 0.43, 3.0, 3.85, 5.56, 6.42, 10.27 | low corner, 0.4 m → outdoors 103 at (-11.6, 27.0), 1.2 m from the honey room's east-wall door (ours `mosquibee--15-28`); the top landing (its floor 10.27 m; the zone starts at 9.8 m) → outdoors 103 at (-36.4, 25.3), 16.4 m up, 0.9 m from the hatch (ours `mosquibee-x1912-149--36-25`). Paired by the zones' landing points, not by guess. **Not linked to 106 or 104** |
| 176 | Access to Island CX | 7.7 × 14.6 m (66 m²) | 0.43, 1.28, 3.85, 8.56, 10.27 (the lift's top) | bottom, 0.4 m → 104; the top of a lift frame, 9.4 m → 110 (Island CX, the Emperor's base) |

How they connect:

```
 outdoors 105 (the hall's south wall, 9.6 m)          outdoors 103 (honey room east wall, 10.6 m)
          |                                                   |
          v                                                   v
   +-------------+    top door    +-----------------+   +-------------+
   |  106 NEST   |--------------->| 104 QUEEN'S HALL|   | 149 UPPER   |  (its own interior:
   | 11 levels,  |<---------------| carpet, throne  |   |  EXIT       |   three ladders up)
   | pads, bridges|               +-----------------+   +-------------+
   +-------------+  right door   |         | behind the throne    |
     | floor flap (one way)          v         v                      v
     v                       +-----------+  +-----------+    outdoors 103 (the hatch on the
 outdoors 105 (under       | 128 ARENA |  | 176 CX    |    honey islet, 13.4 m)
 the hall, 2.5 m)          | doors,    |  | ACCESS    |--> lift --> 110 Island CX
                           | stands    |  +-----------+
                           +-----------+
```

The Nest and the Queen's hall on the pad lattice: one character is 4 cells (3.4 m). A digit is the pad's floor in whole
metres, `+` a bridge, stair or ladder strip, `T` a door zone, `.` nothing. The grid is the scene's own, as in the
pictures.

```
106 NEST                                  104 QUEEN'S HALL
. . . . . . + . . . . .                   . + + + + + + + + + + .
. . . . . . . + . T . .   T: to 104       . . + . + T + + . . + .   T (top): to 176
. . . . . . + 9 + 4 . .                   . . . . 5 5 5 5 . . + .
. . . . . 9 8 7 4 4 4 +                   . . . + 5 5 5 5 + . + .
. . . . + 8 . . + 7 + +                   . . . 3 4 4 4 4 + + 4 T   T (right): to 128
. + . + + 8 + . + + + 6 +                 . . + + 3 4 4 + + + . +
. . . 9 9 6 9 7 7 4 + 4                   . . + 2 + 4 4 4 3 3 . +
. . . + . 2 2 . 6 . . +                   . . . + 1 1 1 2 3 + . +
. . . 9 . + + . + . . 4                   . . . . . + + . . . . +
. . T 6 + 6 2 . 6 + + 6 5 4   T: street   . . . . . 1 + . . . . +
. + . + . + + + 2 . . 2 + 7 +             . . . . . + + . . . . +
. + . . + 6 2 + 2 + 2 2 + 2               . . . . . T + . . . . +   T (bottom): to 106
. . . . . . + . + . . . . .
. . . . . . . 2 2 . . . . .
. . . . . . . 2 T . . . . .   T: floor flap
```

### What is in each, and what the player did there

**From the data** (zones, actors, script commands, item ids):
- **106, the Nest.**
  - About forty square wicker pads (3.4 m) on stilts at eleven heights, over a black well.
  - The pads are joined by plank bridges (the level changes on them) and five ladder zones, each 3.4 m tall.
  - Green bell-shaped pods on stands, cage-like comb racks, a cloth flap on the lowest pad.
  - 8 Mosquibee actors whose scripts read one game variable (the Mosquibee story's state) and are shown or hidden by it.
  - 5 bonus pots. Twinsen's start is on the lowest pad by the flap.
- **104, the Queen's hall.**
  - A walk from the Nest's door rises in steps (0.9 → 4.3 m) to a central floor.
  - A red carpet runs to a dais (5.1 m) between two red banners, and the throne stands on it.
  - Guards on both sides. Pods at the walls.
  - The Queen's script: she asks for proof. Shown inventory item 16 (lba2remake's name: DISSIDENTS_RING), a dissident at
    her side vouches for him. The Queen then sends him to the test (a scene change to 128).
  - An actor behind the throne reacts to item 35 (ISLAND_CX_KEY) and opens the way to 176.
- **128, the test arena.**
  - A 10.3 × 10.3 m floor of nine pads.
  - Three doors on its far edge, 3.3 m apart.
  - Tiered stands above and behind them, with about 40 spectators.
  - The Queen in a canopied box on the near side.
  - The prize actor behind the middle door gives inventory item 23 and sets a game variable. lba2remake's name for 23 is
    BLOWGUN, but the Queen's line in the same scene calls the prize the blowtron. Which is right is not settled here.
  - After the win, a messenger brings an alarm.
- **149, the Upper Exit.**
  - A rock-walled cave with wicker pads on stilts.
  - Three ladders up from the low door (0.4 m) to a red-carpeted landing under a timber frame (10.3 m), the hatch's way out.
  - One actor gives inventory item 21 (GEM).
- **176, the CX access.**
  - A red-carpeted rock corridor (3.4 × 10.3 m) from the throne's back.
  - A ladder, then a tall timber lift frame up to the exit to scene 110.

**The story, our paraphrase.** From the same scenes' text bank and scripts. The order of events is partly from memory
and is marked here as not verified.
- Twinsen comes to the Mosquibees to ask for help against the Emperor.
- A Mosquibee dissident who had seen the Emperor's soldiers on Twinsun vouches for him once he shows the dissidents' ring.
- The Queen still wants him to prove his courage before the hive helps. The test: take the weapon hidden behind one of
  the doors, any way he can.
- Having it makes him one of them. The Queen promises to take him to the passage up to Island CX, whose key she keeps.
- Then the Emperor's soldiers storm the village. The Queen is taken, and some of her people escape to a cave under the
  volcano.
- *From memory, not verified:* later Twinsen goes up through 176 to Island CX.

## 3. The proposal: our rooms, twelve years later

### Which of the original's scenes, and why

| Original | Ours | Its job | Size, levels |
|---|---|---|---|
| 106 Nest | **mq_nest**, new | the climb through the hive to the Queen; the hive's mood by state | its outline at 0.87 m a cell: 39.1 × 48.7 m, the pads and bridges as the original's; its eleven levels |
| 104 Queen's hall | **mq_queen**, new | the audience: Astrid, the invitation, the aftermath lines; the walled passage (a look) | 27.8 × 34.8 m; 0.9 → 4.3 m walk, dais 5.1 m |
| 128 arena | **mq_arena**, new | the trial | 23.5 × 17.4 m; arena 10.5 × 10.5 m at its floor, the stands 2.6–7 m over it |
| 149 Upper Exit | not built now | (idea C, if the owner wants the hatch opened later) | 25.2 × 13.9 m |
| 176 CX access | not built | none: our CX islet was cut (`zislands.js` `CUT_ISLES`) | (a look on the throne's back wall) |
| the floor flap (106 → outdoors) | left out | none | |

### Doors, ids and saves

- **Every door outside stays as it is.** That covers `mosquibee-26-15`, `mosquibee--15-28`, the hatch and the curing
  cells: ids, places, signs and lines unchanged. The honey room and the hatch are untouched.
- **The way in** is a second door in the keepers' hall (`ih_mosquibee_26_15`), on its back wall, with the switch on.
  - Its exit leads to `mq_nest` at the original's street-door pad (5.56 m).
  - The hall keeps its id, its kind `hive` and its pieces, so Zuzz's `barrels` and `sacks` (`story/isleslife.js` INDOOR
    `il_zuzz`) and `isles-bar` hold.
  - `ihomes.js` `build()` plans a room for one door: its door way is the planner's first taken rect (`taken0`). A
    second door needs a small hook there (an extra taken rect and an exit, for this room only). The fallback is a
    builder of its own, as the Hacienda bar's (`buildIHome`), which puts the barrels and sacks where they stand now.
  - Either way the test checks that Zuzz's two work spots are where they were, or reports how far they moved.
- **Nest ↔ hall ↔ arena**, as the original's doors (the scenes' own grids): the Nest's top pad to the hall's bottom
  walk, the hall's right-hand door to the arena.
- **Registration as the Hacienda's** (`rooms161.js` HC_ROOMS, HC_AT; `regions.js` `add('hacienda161', …)`).
  - The three rooms are one lazy region group, `mosqin`, with their own `MQ_AT` constants, registered with or without
    the switch.
  - **Not** new `IHOMES` entries: `IHOME_AT` is given by index in `IHOME_IDS` (`ihomes.js` 162), and a room put in the
    middle would move every room after it.
- **Saves.** A save stores the room id and his x, z (and the floor's y, LOAD-ROOF).
  - A save inside `mq_*` loads there with the switch either way. Its ways out lead to the keepers' hall.
  - A save inside the keepers' hall loads as before.
  - New flags, prefixed `mq_`: asked, tried, won and seen-after. Nothing else is saved.

### Moving between levels, falls and the camera

- **The builder.** `interiors.js` `RoomBuilder`, with the heights as data in a plan file of our own reading, as
  `temple161plan.js` (a height per cell, 0.867 m cells, 0.434 m layers).
  - The floors are built as `temple161.js` `gridRoom` builds its own: one column per rectangle of one height, down
    into the dark, with its cut-away.
  - Not its masonry mass, which fills the plan's void. The Nest's void must stay a well: stilts and wicker tops, not
    stone.
- **The rises.**
  - Bridges between neighbouring pads rise 0.43–1.7 m. They become plank ramps and steps; the walker steps 0.55 m
    (`physics.js` `STEP_UP`).
  - LBA2 has five ladder zones in the Nest, each 3.4 m tall. We have no ladder climbing.
  - Where a ladder stood: a steep plank stair (12 steps of 0.28 m, 45°) in the next 3.4 m slot of the pad lattice.
    Where no slot is free: a honey lift (`lifts69.js`, kind `lift`, look `honey`, with the room as its area), as the
    one at the plank bridge.
  - LIFTS-69's own rule is that a lift only saves a walk. In the Nest a lift would be the only way, as the hoist to the
    keepers' hall already is.
- **Falls.**
  - The game's rule: gravity 26 m/s² (`physics.js` `GRAVITY`). A landing over 13 m/s costs 2 life and a knockdown
    (`actors.js`). That is a drop of more than about 3.25 m.
  - The Nest's top pad is 9.8 m up, so a fall from high up costs 2 life, as anywhere in the game.
  - The well gets a floor of wax at about 0 m, with steps back up to the entry pad. No nets, no special case.
  - Rails go on the bridges' sides where the original has them.
- **The camera.** Each room uses the room camera's cut-away (`room-cutaway`: he must be seen on 99 % of the floor). The
  original's pads seldom overlap in plan. Where one does, its underside stays open, and the test samples every level.
- **The crowd.** About 20 spectators, a third of the original's 40. Instanced bodies with an idle loop and a cheer, not
  40 separate characters.

### Budget

Baseline, measured here: revision `c7d9b0cac`, headless Chromium on SwiftShader, 1280 × 720, the settings' default
(`balanced`), main pass, `renderer.info` after three renders, the room's spawn view. These are counts only: no GPU time
was measured.

| Room (spawn view) | Draw calls | Triangles |
|---|---|---|
| `ih_mosquibee_26_15` (the keepers' hall now) | 47 | 72,491 |
| `ih_mosquibee_m15_28` (the honey room) | 47 | 69,387 |
| `isle_mosquibee` (outdoors) | 102 | 511,019 |
| `hc_secret` (under the Hacienda's baths, an LBA2-size room) | 77 | 105,113 |
| `sewer` (LBA2 S17 at its size) | 86 | 465,409 |
| `otrhotel` (S81 at its size) | 95 | 372,677 |
| `tralucave` | 51 | 176,023 |

Targets, at any of six sampled spots per room, the same conditions:
- `mq_nest`: at most 95 calls and 250,000 triangles.
  - Pads, bridges, steps and stilts are merged by material (`engine/merge.js` `mergeStatic`): about 6–8 calls for the
    scaffold.
  - Pods are instanced.
- `mq_queen`: at most 85 calls and 200,000 triangles.
- `mq_arena`: at most 95 calls and 250,000 triangles, the crowd included.
- At or under the biggest LBA2-size rooms we have. The art is not thinned to meet the targets: merge first.

### Tests it would need

- **New `tests/mosqin2112.mjs`:**
  - Switch both ways: with `?mosqin=old` no inner door, and every other Mosquibee door the same.
  - The ids, places and signs of the outdoor doors.
  - By input: hoist down, the hall in, the inner door, the Nest's steps up to the hall's door, the hall, the arena,
    and back.
  - Feet on the floor on every level.
  - A deliberate fall from the top pad: 2 life lost and a knockdown, then the way back up.
  - The trial won, and lost then retried.
  - The aftermath lines per `lineState`.
  - A save inside each `mq_*` room, loaded with `?mosqin=old` and without. A save in the keepers' hall, loaded with
    the switch on.
  - Zuzz's work spots before and after.
  - Draw calls and triangles at the six spots per room.
- **Existing suites:**
  - `isles-bar` (Zuzz and the hoist).
  - `isles1912mosquibee`.
  - `island-doors REGIONS=isle_mosquibee`.
  - `door-levels`, `door-sweep`, `camwalls`, `room-cutaway ROOMS=mq_nest,mq_queen,mq_arena`, `feet-on-surface`,
    `overlaps`.
  - `isles1912i0` (the island unchanged to the mm).
  - `SERVE=1 node tests/feedback-guard.mjs` for every chapter from 4 (the islands are open from chapter 4 on,
    GUARD-319).
  - `node tools/he-bundle.mjs` for the new lines' Hebrew.

### Phases after this one

1. **Phase 2, the rooms.**
   - The three rooms at size, with steps, rails, the wax floor, the inner door and the switch.
   - People: Zuzz pointing the way, Mosquibees at work in the Nest, Astrid's hall self, guards.
   - Lines for the way in. No trial yet: the arena's doors stay barred, with a look.
2. **Phase 3, the trial.**
   - The puzzle, the crowd, the prize, failure and retry.
   - The aftermath by state.
   - The journal entry and the Hebrew.

## Phase 2 and 3, as built (23.12)

The owner chose idea B, the whole Nest, and the Blowtron as the prize. All of it is behind `?mosqin=old`, which gives
the game without it (a save made inside still loads and leads out). Status: the owner saw the
pictures and approved it on 23.12; on its branch, ready to merge.

**Files.** `src/game/mosqin.js` (the three rooms), `mosqinplan.js` (their plan, numbers only), `mosqinart.js` (what stands
in them), `story/mosqin.js` (people, trial, journal), `text/mosqin.js` and its Hebrew, `tests/mosqin2112.mjs`.

**The player's way.**
1. From chapter 6, with the blowgun, Queen Astrid outdoors says: come to my hall, Zuzz will show you the way in. The journal has it.
2. Down the honey hoist to the keepers' hall. Zuzz: follow the lamps up through the comb. The hall's back door is the way in.
3. The Nest. Lanterns stand from the keepers' door to the Queen's, each seen from the one before; the last stretch has a
   red carpet, and her door a crown and banners. Whoever falls follows the bright cells in the well's floor to the low step.
4. The Queen's hall. Before her throne she tells the rule and the arena's gate opens; lamps lead to it.
5. The arena. Three barred doors, numbered in honey cells. The gallery above has a grate over each: a look down moves the
   view through the bars onto that alcove's cushion. The prize cannot be seen from the floor.
6. A wrong door: the crowd laughs, the bars drop, and the Queen says what to do (look from the gallery, go out, try again).
   Out to the hall and back in, the doors work again and the prize is behind one picked anew. No limit on tries.
7. The right door: the hive's Blowtron, or 35 kashes to one who bought his at Nara's.

**Faults found while finishing, and their cause.**
- The way back up from the well's floor stopped. Each joint between two pads was a hole 1-2 cm wide, and 5 cm at the
  flight along a wall: `physics.js` holds a man 5 cm inside a brick's edge and closes the hair between two bricks only over
  nothing, and here the well's floor lies below. An unseen strip lies in each joint now. The game's fault.
- After that the test's own walker still fell: the harness takes a turn of over 2.5 s for being stuck and steps back 0.4 s,
  off the pad. The test turns him first now. The test's fault.
- Some of the dressing stood in the flights of the Queen's hall (a table, two lamps), and two rails closed a small
  flight's foot. Moved, or left out.
- A wrong door's bars let him in for two seconds and then shut him in the alcove. That door's solid stays shut now.
- The bars moved only after the lines had been read, so the crowd laughed at a shut door: the story's update stands still while
  a line is up, a room's own updaters do not. The arena's updater moves them now.
- A lamp stood on the walking line to the arena's gate, and one between him and the camera where he first comes in. Moved.
- The Nest's west stair, up to the high gallery, stuck him near its top (3 cm of room between the upper pad and the rail) and
  its foot ended over the well. The rail stands further out, the top treads run on under the landing, and one floor cell
  lies in line with the foot. In the hall an end of a joint strip stood 0.12 m out in the middle of a small flight and
  stopped him; a strip runs on now only over floor at its own height or a layer lower.
- The harness's planner (`P.go`) takes a point on the well's floor, under a pad, for the pad's own where a rail or a door is
  near. The test walks from pad to pad and through the doors by held keys. The test's fault.

**Checked without a browser** (the rooms built in node, `physics.js` as it is, his radius 0.40 m): every row and column of the three rooms each
centimetre, no crack; every flight up and down; a flood from each entrance reaches every part meant to be walked.

**In the game** (automated runtime only, SwiftShader): `mosqin2112` 41 of 41; `island-doors` on Mosquibee 7 of 7; the whole
way walked by input from Queen Astrid outdoors to the prize and back out, a wrong door on the way. The most drawn at six
spots a room, 1280x720, balanced: the Nest 69 calls and 210,363 triangles, the Queen's hall 78 and 134,507, the arena with its
crowd 93 and 119,925. Not run then: `room-cutaway` on the three rooms, `isles1912mosquibee`, a real graphics card.

**24.12, on an RTX 4060** (QUEENVIEW-2412, row 491, `?queenview=old`): both pass. The cut-away had left out what lies on the pads and
the arena's gate: a mat hung in the air over a pad that was gone. The mats, the carpet and the red cloth go with their pads now, and
for one under the gate's level a hole of his size opens in it. Spots that hide him: the Nest 1 of 893, the Queen's hall 29 of 3268
(63 before), the arena 0 of 263 (5). What is left are thin posts right beside him.

## 4. Questions for the owner

1. **Which idea?**
   - **B, the Queen's trial (recommended).**
   - A, the shaking comb. This also needs a canon decision: do the drill's beats reach Zeelich?
   - C, the way through the hive.
   - Keep the interior small.
2. **The Blowtron.** Should the trial's prize be the hive's Blowtron, with Nara still selling hers, so there are two
   ways to get it? **(recommended: yes, from chapter 6 as Nara's; a player who already has it gets 35 kashes, its
   price)** Or should the Blowtron stay a shop item, with the trial giving kashes and darts?
3. **The Nest's size.** All of it, about forty pads over 39 × 49 m? **(recommended: yes, merged, inside the budget
   above)** Or only the pads on the way to the Queen, about half?

## Pictures and dumps (outside the repo)

All under `/tmp/claude-0/s/888425856832/scratchpad/mosqin/`. The renders are lba2remake's renders of the original
data. They may be shown to the owner and must not be committed.
- `plan.jpg`: the five interiors straight down at 12 px a metre, each on its own grid. It shows the door zones with
  their targets and heights, the links between scenes, and the outdoor doors they meet (ours named).
- `r106/top.jpg`, `r106/obl.jpg`, `r104/top.jpg`, `r104/obl.jpg`, `r128/top.jpg`, `r128/obl.jpg`, `r149/top.jpg`,
  `r149/obl.jpg`, `r176/obl.jpg`, `r176/oblw.jpg`: each scene from above and at an angle.
- `h106.jpg` … `h176.jpg`: height maps from the brick grid, with the zones and actors.
- `panel*.jpg`: the panels of `plan.jpg`.
- `s106.json` … `s176.json`: the dumps (grid columns, zones, actors, script commands, the text bank). Kept outside the
  repo.

The tools are in `/tmp/claude-0/s/888425856832/scratchpad/mosqin-tools/`:
- `iso.mjs`: the dump.
- `remake2.mjs`: MAP-ORIG's `remake.mjs`, plus a camera up vector, a forced render and extra URL parameters.
- `hmap.py`, `pads.py`, `ascii.py`, `panel.py`, `plan.py`: the maps.
- `baseline.mjs`: the draw-call baseline.
