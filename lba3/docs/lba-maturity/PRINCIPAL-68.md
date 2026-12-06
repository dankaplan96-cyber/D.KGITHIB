# PRINCIPAL-68: Principal Island, twelve years on (ORDER-89, #68)

The user, 29.11: "let the local agent make the island and send it for approval". This is the plan (step 1) and a
walkable blockout behind `?principal68=1`, off by default (step 2). Nothing is merged before the user approves.
Hebrew for the user: PRINCIPAL-68.he.md.

## Where it comes from
- **Reference:** ORDER-81's numbers (`tools/testlab/ref-principal.json`) and the local agent's visit to all 26 of
  the island's scenes in the user's own LBA1 (27–28.11). The original's outdoor scenes are 55 m squares.
  - The Library is ~47 × 55 m with two floors of reading halls.
  - The tavern room is 14 × 15 m, the shop and the locksmith ~12 × 13 m.
  - The quays are at the waterline; the town climbs on terraces.
- **Nothing is taken from the original's files.** No models, textures, maps, pictures or extracted geometry. Every
  shape here is our own, placed by hand.
- **Not the original's map.** Its places are laid out again on one island, about the size of Citadel's town
  (~190 × 145 m of land; Citadel's terrain is 219 m). It should be recognisable, not copied.

## The island in our scale
Local metres, +z south; the ferry comes in from the south. Heights above the sea.

| Place | Where | Height | What is there |
|---|---|---|---|
| **Port-Belooga's quays** | the south shore, x −46..36 | 1 m | a straight stone quay; the ferry pier (15 m); bollards, crates, lifebuoys; the harbour office (its door painted shut) |
| **The old town** | the centre | 3 m and 5 m | thatched stone houses on two terraces; steps between them |
| **The tavern** | on the old town's lower terrace, a door | 3 m | inside: a 9 × 7 m room with the bar, tables and a bottle shelf |
| **The Library** | the west terrace, x −80..−46 | 6.5 m | 24 × 14 m, 8.5 m high, a portico; its gardens in front (beds, benches, a pond) |
| **The Library hall** | behind its door | — | inside: a 14 × 10 m reading hall, shelves on two walls, reading desks, the librarian's desk |
| **FunFrock's old headquarters** | the north-east hill | 10 m | a dark block with four towers, fenced, its gate shut. **The Project's heat stack** stands beside it (20 m), with a pipe into the building |
| **The old grounds** | below the hill | 3.5 m | the army's old camp. Its tank traps are planters now; a water tank on wheels; two stalls |
| **The shore ruins** | the east shore | 1 m | broken walls and a round arch of carved stone, older than anyone remembers |
| **The west landing** | the west shore | 1 m | a small pier, a cottage, a field fence |

Paths: paved from the quay up through the town to the Library. Trodden soil leads from the town to the old grounds
and up to the headquarters' gate, and along the shore to the landing and to the ruins. Every terrace is reached by a
ramp no steeper than ~25°. No jump is needed anywhere.

## Twelve years on (proposals; the story decides)
- **FunFrock's headquarters, closed.** As on Citadel ("FunFrock built this fortress to rule the island; we use it to
  heat it"), the Project has put a heat post into his old building. Its stack stands outside the fence. **Open:** who
  holds the gate's key, and what is still inside.
- **The army's grounds, gardened.** The tank traps hold soil; people grow food where the clones drilled.
- **The Library, kept.** It is the island's record of the old days. A natural place for a document the story needs
  (the Project's first survey of the island, or FunFrock's own plans).
- **Port-Belooga, quieter.** Fewer boats; the harbour office is shut. **Open:** why.
- **The ruins, unexplained.** Nobody says who carved the arch (the user's rule: not every question needs an answer).
- **Only with a story purpose, not built:** the locksmith (a key for a locked door), the water tower (a climb with a
  view, or a quest step), the sleeping guard at the Library (a stealth beat). These were passed to the cloud on 28.11.

## How one gets there
By the ferry from Citadel's harbour, like Desert Island. With the switch on, the route is open in any chapter while the
island is reviewed. **Which chapter opens it is the story's decision.**

## Where it can sit in the main story (proposals; the narrative workers decide)
1. **Chapter 8, Evacuation.** The families left off the 30 % list are taken by Doran's old boats to Principal Island,
   which the Project does not use. Zoé's run ends at the Library, where the families wait. Twinsen comes over by ferry.
2. **Chapter 14 (base: 10), Baldino's Network.** "Five places, five friends, one signal." One of the five is on
   Principal Island: the heat stack at FunFrock's old headquarters, opened with the gate's key. It is the reason
   to go inside.

## Performance budget
- **Its own lazy group** (`regions.js`: `add('p68', ['p68', 'p68_tavern', 'p68_library'], buildP68)`), built only
  when someone goes there.
- **The blockout's meshes are batched per material** (kit.js `Batch`): about 12 meshes, the terrain (240 m, a 2 m
  grid) and the sea.
- **When it is dressed:** island.js `mergeStatic` per quarter, and Citadel's budgets (FPS30.md, CPU-RELIEF.md: draws
  from up top, the shadow casters).

## The blockout (step 2)
- **Code:**
  - `src/game/principal68.js` holds the island, the two rooms, the switch `P68` and the pier `P68_PIER`.
  - `regions.js` registers the group always, so a save made on the island loads without the switch (as BU-70 does).
  - `travel.js` adds the ferry stop and the route only with the switch.
  - `hud.js` has the island's name for the map titles.
  - The names are in `text/principal68.js` and `text/he/principal68.js`.
- **Saves:** no new flags. Old saves load unchanged.
- **The way in and out:** the ferry back to Citadel from the pier. The tavern's and the Library's doors are walked
  through by keys in both directions (checked on real hardware).
- **Tests with the switch:** `tests/module-parse.mjs`; `Q=principal68=1 tests/path-ends.mjs` (which scans the island
  only when the switch is on).

## Step 2 (ORDER-91, the user's answers of 29.11)
- **Bigger:** the island ×1.5 (terrain 360 m; ~285 × 215 m of land). Every place's position, the coast and the terraces
  scale; the buildings keep their sizes. The old town gains houses (each kept only where it clears the paths, the
  others, the tavern and the shop) and more open ground between the quarters. Still one lazy group.
- **FunFrock's headquarters stays shut.** Who holds the key stays open.
- **The locksmith** (Brannoc) has a shop in the old town, with a door, a counter, a wall of keys and a workbench. He made
  the gate's lock and will not make its key "until someone tells me what's behind it".
- **The old guard** (Corporal Tull) is one of FunFrock's troopers still keeping the gate twelve years on. He stands
  before a faded sentry box.
  - **His model was built in Blender:** `tools/blender/cast_poly.py build_fclone` with the new `old` option, which gives
    a faded coat, a patch front and back, no pack, a tin medal on a ribbon and a knitted scarf.
  - **The look is `fcloneOld`** (`characters.js`, `art/characters/skeletons.json`): 1984 triangles,
    `assets/poly/fcloneOld.json`.
  - **It loads only on the island** (`loadPolys`), not at startup.
  - **The Blender files** are under `art/blender/characters/fcloneOld/`: the work file, the export and four previews.
- **The water tower:** not now.
- **Night:** twelve lamp posts along the quay and through the old town. Their lights join the light pool and are lit at
  dusk and night by the lighting stages (`?sky=night`).

### Chapter 8 (Evacuation): the island is the refuge (`story/p68.js`, behind the switch)
The families left off the list come over in Doran's boats, and the Library becomes their shelter. The island stays open
from then on (with the switch the ferry is open in any chapter for the review; the story's gate is the narrative
workers' to set).
1. **The quay.** Hessa and her son Lio wait by Doran's boat. "Twelve families, Twinsen. The children are cold. Is there a
   roof on this island that isn't FunFrock's?" (`p68_met`; the journal: *Find the families a roof.*)
2. **The Library.** Merrow the librarian: "Books do not like children. Children do not like books… On the other hand,
   the books have waited a hundred years. They can wait on the floor." The hall becomes theirs (`p68_shelter`): bedrolls
   between the shelves, the boat gone back, Hessa and Lio inside.
3. **A roof.** Hessa in the hall: "A roof, and the smell of old paper. The little ones think it's a palace." (`p68_told`)
4. **After:**
   - Tull: "Tell the little ones in the Library a guard is on duty. They sleep better. So do I."
   - Brannoc: "The Library's back door sticks. I've oiled it."

New flags only (`p68_sent` from step 3, `p68_met`, `p68_shelter`, `p68_told`); old saves have none. Every line is in English with its Hebrew
(`text/principal68.js`, `text/he/principal68.js`), for the narrative workers' review.

**The hand-off** (chapter 8 needs a line that sends Twinsen over) is written in step 3 below, behind the switch.

## Step 3: the lines (narrative review)
Every English line on the island was read against chapter 8 as the main story tells it (`text/ch8.js`: Zoé, Doran's old
boats moored under the lighthouse cliffs, "the list", Vesk's three days). A line was changed only where it had a reason;
the others are byte-for-byte as they were, so their dubbed clips still play. Each change has its Hebrew.

**The hand-off (new).** On Citadel, once Twinsen is home and Zoé has given her plan (`c8_home`), Zoé adds one line:
*"One more thing. Doran didn't wait for anyone's list: he took twelve families over to Principal Island in his old
boats. Take the ferry and look in on them when you can."* ("his old boats": the ones Zoé has just said are moored under
the lighthouse cliffs; Hessa says he went back for the last one.)
- It is in `story/p68.js` (`sendOver`, called from `update`), which does nothing without the switch. `evacuation.js`,
  `ch8.js` and `index.js` are untouched, so the main story without the switch is unchanged.
- It plays once, when he stands by Zoé with nothing else going on: right after her first talk, or the next time he passes
  her. Not after Vesk's broadcast (`c8_vesk`: the ship is the errand then, the three days have begun), and not if he has
  already met the families, and never inside the lane thread's scenes (`laneline.js`). She stops and faces him while she says it, as in the
  chapter's own conversations (her house round pauses while she talks, `roomlife.js`).
- "When you can" keeps it optional beside the shelters; it names no time of day and adds no deadline.
- New flag `p68_sent` (default off; an old save has none and gets the line the next time he is by Zoé in chapter 8).

**The journal.** It appeared at the start of chapter 8 with an open line that was a fact, not a task. Now it appears from
Zoé's word or from meeting Hessa, or, on a save past her chance to say it (after Vesk's broadcast, or a later chapter),
from then on, so such a save still has its pointer to the island. Its first line is what he knows, true either way ("Zoé said…" or "Doran's boats
took…"); then the steps: *Take the ferry over and find them*, *Find the families a roof*, *Look in on Hessa in the
Library* (it said *Tell Hessa*, but by then she has moved into the hall).

**Not possible in these files (for the coordinator):** an objective sub-line for the island. The objective panel is the
chapter's own (`index.js objective()` → `evacuation.js objective()`); adding one needs a change there, behind the switch.

| Who | Before | After | Why |
|---|---|---|---|
| Hessa | Doran's boats brought us across. The ships take only the list, he said. The sea takes the rest. | Doran's boats brought us across. "The ships take the list," he said. "My boats take the rest." | "The sea takes the rest" read as people drowning |
| Twinsen (new) | (Merrow answered a question nobody asked) | Twelve families are waiting on the quay, and they need a roof. | the ask before Merrow's "Families? In the reading hall?" |
| Tull (new) | — | You're Twinsen. I had orders about you, once. They're in a drawer somewhere. | the old trooper meets the man who beat FunFrock: gruff, then softer |
| Tull | Whose orders? The orders. They came twelve years ago. They haven't changed since. | Orders are orders. They came twelve years ago, and nobody has sent new ones. | answered a question Twinsen never asks |
| Brannoc | Every lock on this island is mine. Every one but the big one up the hill. | Every lock on this island is mine. Even the big one up the hill, more's the pity. | contradicted his next line, "I made that lock" |
| Zoé (new) | — | (the hand-off, above) | Twinsen had no reason to cross |
| Journal | Doran's boats took families… (open from the chapter's start) / Tell Hessa. | Zoé said Doran's boats took twelve families… / Take the ferry over and find them. / Look in on Hessa in the Library. | a fact is not a task; Hessa is already inside |

Kept as they were (they already work, and they keep their dubbed clips): Hessa's "Twelve families, Twinsen… a roof
that isn't FunFrock's?", her waits, "A roof, and the smell of old paper", her after-lines; Lio's castle and his book
count; Merrow's reading hall ("the books have waited a hundred years. They can wait on the floor"), FunFrock in the
margins and the catalogue; Tull's "Halt! Nobody passes", the gate and the captain, "Tell the little ones in the Library a guard is
on duty"; Brannoc's "I won't make its key… until someone tells me what's behind it", the key as a promise, the back door.

**Dubbed clips that no longer match** (the dub is keyed on speaker and words; these fall back to the synthetic voice until
they are dubbed again): `p68_hs_1`, `p68_gd_1`, `p68_lk_0`. New lines with no clip yet: `p68_zoe_send`, `p68_tw_ask`,
`p68_gd_tw`. No voice file was added or changed.

**Checks.** `node tools/he-bundle.mjs`; `node tests/dialogue-check.mjs` PASS (no p68 warnings);
`node --experimental-vm-modules tests/module-parse.mjs` PASS. A staged check (debug jump to chapter 8, not normal play):
with `?principal68=1`, Zoé's first talk at home is followed by the hand-off, `p68_sent` is set, the journal shows the
two lines, and talking to her again gives her chapter line only; without the switch, the same conversation has the same
14 lines, no hand-off and no journal section. On the island (the same run, rooms entered by debug jumps): Hessa's two
lines (`p68_met`), Tull's five-line cycle, Twinsen's ask and Merrow's three lines (`p68_shelter`), Hessa's roof line in
the hall (`p68_told`), Brannoc's three; the journal ends with all four lines done. A save past Vesk's broadcast with
neither flag shows "Doran's boats took…" and the open *Take the ferry over*.

**5.12.2026 (the user: Hessa too close to Hedda of the lane):** Hessa is now called **Ondine** (אונדין) on screen and in the journal; her id stays `p68_hessa` (voice, saves). Her name is in no spoken line, so nothing is re-recorded.

## Stage 1: layout and houses (PRINCIPAL-68-PLAN.he.md, stage 1; 6.12.2026)
The blockout's white boxes are replaced by Citadel's own building kit. Still behind `?principal68=1`; `&p68s1=old` brings
back the blockout exactly (the A/B: its draws and triangles match the untouched build at every viewpoint). No people, no
puzzles, no text and no story were added; the rooms are unchanged (stage 2). Evidence: automated runtime only
(SwiftShader).

**What was built** (`src/game/principal68s1.js`; the switch, the terrain and the hook in `principal68.js`):
- **Houses.** Every house is `architecture.js buildHouse`, as Citadel's are: thick walls with recessed doors and
  windows, a plinth, quoins, thick roof slabs, chimneys, shutters and flower boxes. Each has a seeded style: stone,
  rubble or plaster walls; thatch, boards or slate roofs; gable or hip.
  - 14 old-town houses stand where the blockout's did. Four moved: one stood on the soil path, one across a terrace's
    edge, one round a lamp, and one 1 m from a wall.
  - Two rows of houses stand wall to wall at the back of the quay, gable ends to the boats (the harbour front: 3 west
    of the street, 4 east).
  - The tavern is timbered plaster under a deep thatch, with a sign (a tankard, no words). The locksmith is stone under
    slate, with his iron key. There are also the harbour office (door nailed shut) and the west landing's cottage.
  - Every house stands on its own levelled floor. The ground is eased to the level before its door wherever it was
    within 1.2 m of it, as Citadel's `flatsOf` does.
- **Terraces.** The old town's upper terrace (5 m) and the Library's (6.5 m) stand on dressed stone walls with a parapet
  and a paler string course. A flight of steps marks each place a path climbs. The terrain keeps its walkable ramp
  there, as before.
  - The walls' edges lie on the terrain's 2 m grid, so the drop is one grid cell hidden inside the wall's body.
  - The lower town, the old grounds and the hill keep their grass banks.
- **The quay and the pier.**
  - The quay: a dressed-stone wall with a pale coping, timber fenders and iron ladders, and cast bollards.
  - The pier: plank deck, stringers, piles and braces.
  - Crates, barrels, rope coils, lifebuoys, and two moored fishing boats (Citadel's own boat, `island.js fishingBoat`,
    now exported).
- **The Library.** A two-storey plaster hall under a slate hip roof, with tall arched windows and a carved double door.
  Its portico has six columns on a stylobate, an entablature, a pediment with an oculus, and a slate roof. The gardens'
  beds are stone-kerbed with shrubs; the pond has a stone rim. Gardens proper are stage 2.
- **FunFrock's headquarters.** Citadel's fortress masonry (`fortStone`), a shade darker: a battered block, four towers,
  merlons, arrow slits, and an arched iron door. An iron railing runs round the hill top, with stone gate pillars and a
  barred gate (shut). The sentry box's stripes are faded. The Project's heat stack is teal with brass collars, with a
  pipe into the building.
- **Unchanged:**
  - the old grounds' planters and stalls, the shore ruins and the lamps (stage 2);
  - every door, room, route, ferry stop, entry and NPC spot;
  - no new flags, so saves load as before.

**Performance** (`tools/p68-stage1-shots.mjs`: Balanced, 1280×720, one frame's `renderer.info` with the post passes).
Every static piece is merged per material and per 96 m cell (merge.js `recolor`/`retex`, as `town.js` merges
Citadel's houses), with Citadel's own materials and textures. No new texture, light or per-frame work was added.

| Viewpoint | Draws before → after | Triangles before → after |
|---|---|---|
| overview | 40 → 182 | 99k → 398k |
| quay, up the street | 37 → 124 | 90k → 325k |
| harbour front from the pier | 48 → 189 | 100k → 399k |
| tavern | 38 → 152 | 91k → 357k |
| locksmith | 38 → 157 | 86k → 348k |
| Library | 31 → 76 | 72k → 121k |
| HQ gate | 26 → 40 | 77k → 287k |
| **Citadel, same runs** (square / Twinsen's street / harbour) | 264–282 / 371–390 / 366–380 | 1.03M / 1.35M / 1.34M |

- **Draws:** the island's busiest view is 189, under Citadel's quietest street (264).
- **Build time:** the island's group (lazy, built on arrival) takes ~1.2–1.6 s, against ~0.43 s for the blockout
  (SwiftShader on a shared machine, so read the ratio). Its meshes go from 30 to 148, and its triangles from 93k to 331k.

**Checks** (automated runtime only, SwiftShader):
- `SERVE=1 QS='&principal68=1' ONLY=p68,p68_tavern,p68_library,p68_lock SAMPLESMAX=20000 MAXMS=300000 node
  tests/stuck-sweep.mjs`: 0 trapped, 0 notches in all 4 areas (before, after, and again after the door-camera fix:
  `captures/stuck-sweep/p68-s1c.json`).
- `SERVE=1 Q=principal68=1 ONLY=p68 node tests/path-ends.mjs`: PASS (also after the door-camera fix).
- `SERVE=1 QS='&principal68=1' ONLY=p68 node tests/bank-face.mjs`: PASS (0 banks, fights, holes; also after the fix).
- `SERVE=1 node tools/p68-stage1-doors.mjs`: the three doors (tavern, Library, locksmith) walked in and back out by
  keys (Classic): PASS. The walk from the ferry landing down the pier to its stop offers the way back: PASS. The same
  with `QS='&p68s1=old'`: PASS. 0 page errors.
- Default game (no switch), base commit db2e3202d: `SERVE=1 node tests/path-ends.mjs` PASS before and after;
  `SERVE=1 node tests/travel.mjs` PASS after (27 checks). Its baseline run crashed the page after 17 checks, on a
  shared machine, so travel has no clean before run.
- Without the switch nothing changes: `principal68s1.js` only adds itself to the module order; everything it imports
  is already loaded before it.
- Not run: `tests/feedback-guard.mjs` (no chapter reaches the island without the switch); frame time on UHD 620 (the
  numbers above are draws and triangles, not milliseconds); a save made in the blockout while standing where a house
  now stands.

**Pictures:** `captures/p68-stage1/sheet.jpg` (before | after, 14 viewpoints: captures/p68-review's subjects plus
the upper town, the terraces, the HQ and the harbour front; the review's locksmith spot now stands inside the shop, so
that shot is taken 7 m east, at (-17, 38)) and
`sheet-rooms.jpg` (the rooms, unchanged). Individual shots are in `captures/p68-stage1/{before,after}/`; the sheet is
made by `tools/p68-stage1-sheet.py`. `captures/p68-stage1/doors/` (and `doors-old/`, the blockout): the play camera
just out of each door, two spots with houses close behind Twinsen, and the quay with Doran's boat in (chapter 8).

**Left for stage 2 and after:**
- the streets' furniture, gardens, laundry and signs;
- the old grounds' gardens, the ruins and the west landing's fence;
- the interiors, and night lighting;
- the houses are shells: only the tavern, the Library and the locksmith have doors that open;
- the transition between a terrace wall and its ramp shows a short steep bank of rock;
- the overview is hazy because of the island's own fog (80–280 m);
- triangles rise about 4× on the island (up to ~400k, still under 40% of Citadel's streets); frame time is unmeasured;
- the camera just out of a door. The first pictures were worse than the blockout's at two doors (`doors-old/`): at
  the Library two portico columns filled the frame's sides, and at the locksmith his chimney stood on Twinsen. Fixed:
  the portico's middle bay is wider (columns at ±3.0 m, the windows moved to match), and the locksmith has no chimney.
  Now the columns are corner wedges, as the blockout's walls were. At the locksmith the camera still rises above the
  roof, which lies under Twinsen as the blockout's box did (he shows through it as the hidden-hero silhouette). Camera
  occluders (`occOf`) are Citadel-only, so the island's houses are not faded.
