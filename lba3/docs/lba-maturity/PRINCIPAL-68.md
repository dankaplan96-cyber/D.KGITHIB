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
  (Since HQ-613, 8.12: late in the story Brannoc makes the key, the gate opens on one small guardroom and Tull is
  relieved: [HQ-613.md](HQ-613.md). `?hq613=old` keeps it shut.)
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

## Stages 1–2: the kits placed, details and night (7.12.2026)
The plan's stages 1 and 2 (PRINCIPAL-68-PLAN.he.md), on top of stage 1's houses. Still behind `?principal68=1`;
`&p68s2=old` leaves the island exactly as stage 1 built it (3 doors, 12 lamp posts, its own flat sky). No people, no
puzzles, no story and no flags were added; saves load as before. Evidence: automated runtime only (SwiftShader).

**Code:** `src/game/principal68s2.js` (the placing, the hand-built parts, the rooms' furniture, the night),
`principal68s2cols.js` (the kits' colliders and spots, written by `tools/p68-s2-cols.mjs`), and the hooks in
`principal68.js` and `principal68s1.js`.

**The two kits, placed** (ORDER-122's 29 pieces: all 29 are used; ORDER-126's 23: 21 are used):
- **Lanterns.** The kit's street lantern stands on the blockout's twelve lamp spots, and on five more (the quay's east
  end, the Library's gardens, the market corner, the west landing). Ten wall lanterns hang by doors: the tavern, the
  locksmith, the Library (two), the embassy (two), the harbour office, three row houses.
- **Zeelich's embassy** (new, at the quay's east end). The house is `buildHouse`, as the others: white plaster, a slate
  hip roof, purple shutters, a carved arched door. Its forecourt is fenced with the kit's railing; the gate sign is the
  way in from the quay, and an iron side gate stands open to the shore path. Inside the court: the fountain, the
  flagpole with Zeelich's flag, the Sunbridge stand, two benches. **It has a door and a hall** (below).
- **The link to Sunbridge.** The standing board where the ferry's people pass, a wall board on the harbour office, the
  Project's stencilled crates by the pier, the stand in the embassy's court and a wall board in its hall.
- **The quay.** The fish stall, the net rack, two life rings, crates, a sailing boat and a rowing boat moored, a rowing
  boat pulled up on the west landing.
- **The old town.** A dry tap in the square (the water has not come), a bench under the tavern's window, a round table
  and two stools outside it.
- **The water project, in its cold state.** The heat column stands at the Library's east wall. Its pipe runs through a
  tee into the wall by a **broken joint**; the tee's branch goes by an elbow and two straights to a dry tap. A second dry
  tap is on the old grounds. `jointMended` and `tapHot` are the later states and are not placed.
- **FunFrock's headquarters** (behind its railing: seen, not reached). The valve panel with its three wheels and
  needles by the pipe, the sealed hatch, two chimney pipes on the east wall, three stretches of fence at the stack's
  foot.
- **Not placed:** `jointMended` and `tapHot` (the later states). The kit's `officeDoor` is the envoy's office door inside
  the embassy; the harbour office keeps stage 1's nailed door.

**Streets and gardens** (hand-built, in Citadel's materials, merged with stage 1's parts):
- 26 trees and 22 bushes scattered on the open ground (Citadel's own trees, `vegetation.js`), each kept only on level
  ground clear of the paths, the houses, the lamps and the crops; four trees and four bushes set by hand at the Library.
- The Library's gardens: flowers over stage 1's four beds, two more beds, two kit benches by the pond.
- A kerbed flower bed along a side wall of the free-standing houses where the side is clear; two beds behind the harbour
  rows.
- The old grounds: ten rows of crops, soil and shrubs in the twelve tank traps, three trees, the fish stall, and a second
  stall under a striped awning (the blockout's two box stalls are gone).
- Three washing lines between houses; rails on the west landing's fence posts.

**Interiors:**
- **The tavern:** two lengths of bar, two shelves of bottles, the barrel on tap, the hearth (its fire a light), three
  round tables with stools, two wall lanterns. A `keeper` spot behind the bar for stage 3.
- **The Library's hall:** an unbroken wall of shelves (five wide, four narrow) and three on the left wall, the ladder,
  two reading tables with lamps and four chairs, the librarian's table, the catalogue. The families' bedrolls (chapter 8)
  are the kit's, with three piles of blankets.
- **The locksmith:** a wall lantern, a stool at the bench, crates.
- **The embassy's hall** (new room `p68_embassy`, 12 × 9 m): the curved council table and six chairs, the lectern, two
  public benches either side of a purple runner, the Sunbridge stand, the water counter with its ledger, the envoy's
  office door (shut), Zeelich's flag. Its name is the only new text (`room_p68_embassy`, English and Hebrew). The room is
  registered always, as the island's others; its outside door exists only with stage 2.

**Night:**
- Each lantern has a small flame that brightens with the night; 24 lantern lights are markers for the fixed light pool
  (12 before), so no light is added to the shaders.
- About 60 % of the houses' windows (seeded), the Library's ground floor and the embassy glow from dusk: one mesh,
  hidden by day. The harbour office and the headquarters stay dark.

**Water and clouds (the user, 7.12).** The island had a palette of its own: a flat fog-coloured sky, no clouds, no
weather. Now it has Citadel's sky dome, clouds, weather, day and night (`citadelSky` in its `env`: `environment.js`
runs Citadel's own sky and light for it; `lightsky.js` treats it as Citadel). Its sea was already the game's water
(`W260.addSea`: waves, the foam line and lapping band on the shore, the moon's glitter); that is unchanged. The sea's
surface is raised from −0.2 to 0, Citadel's level, so the water is as deep where it stops him as on Citadel: the rule
is one for the whole game (`physics.js` `WATER_FLOOR` −0.35 m), which gave 0.15 m of wading here and now gives
Citadel's 0.35 m; the moored boats rise with it. Only this island sets the flag, and only with stage 2 (`&p68s2=old`:
the old sky and the sea at −0.2). Pictures of the shore and the horizon: `18-shore-west`, `19a-shore-east`,
`19b-horizon` in each set.

**Performance** (`tools/p68-s12-shots.mjs`: Balanced, 1280×720, one frame's `renderer.info` with the post passes):

| Viewpoint | Draws stage 1 → now (night) | Triangles stage 1 → now |
|---|---|---|
| overview | 182 → 200 (202) | 398k → 759k |
| quay, up the street | 124 → 137 (140) | 324k → 643k |
| harbour front from the pier | 189 → 203 (206) | 399k → 760k |
| the west shore / the horizon from the quay | 77 → 76 (79) / 70 → 68 (71) | 108k → 196k / 142k → 266k |
| embassy from the quay | 107 → 116 (119) | 301k → 587k |
| tavern | 153 → 177 (180) | 356k → 722k |
| locksmith | 156 → 178 (181) | 346k → 712k |
| upper terrace | 112 → 128 (131) | 277k → 581k |
| Library | 76 → 90 (93) | 121k → 290k |
| old grounds | 52 → 77 (80) | 249k → 472k |
| HQ gate | 40 → 53 (56) | 287k → 349k |
| Library hall / tavern / locksmith / embassy hall | 60 → 43 / 26 → 25 / 119 → 126 / 26 (new) | 95k → 122k / 12k → 26k / 103k → 105k / 26k |
| **Citadel, same run** (square / Twinsen's street / harbour) | 281 / 388 / 369 | 1.03M / 1.35M / 1.34M |

- **Draws:** the island's busiest view is 203 (206 at night), under Citadel's quietest street (281).
- **Triangles** about double on the island (the trees are most of it; the scattered ones use the coarse sculpt). The
  busiest view is 760k, against Citadel's 1.03–1.35M. Frame time is not measured.
- **How:** the hand-built parts join stage 1's merge (no draw of their own beyond new materials per 96 m cell); the
  kits' ~130 pieces are one mesh per kit material (four); the flames one mesh; the lit windows one mesh at night.
- **Loading:** the two kit files (460 KB and 310 KB) are fetched when the island is first built, never at the game's
  start. The colliders are in place at once; the kits' meshes appear when the files arrive.

**Checks** (automated runtime only, SwiftShader):
- `SERVE=1 QS='&principal68=1' ONLY=p68,p68_tavern,p68_library,p68_lock,p68_embassy SAMPLESMAX=20000 MAXMS=300000 node
  tests/stuck-sweep.mjs`: 0 trapped, 0 notches in all 5 areas (`captures/stuck-sweep/p68-s12.json`).
- `SERVE=1 Q=principal68=1 ONLY=p68 node tests/path-ends.mjs`: PASS. `SERVE=1 QS='&principal68=1' ONLY=p68 node
  tests/bank-face.mjs`: PASS.
- `SERVE=1 EMB=1 node tools/p68-stage1-doors.mjs`: the four doors walked in and out by keys, and the pier's way back:
  PASS. `SERVE=1 node tools/p68-s12-gate.mjs`: the forecourt entered by keys through the gate sign and through the side
  gate: PASS; with `&p68s2=old`: 3 exits, 12 lights, no sky flag.
- `node --experimental-vm-modules tests/module-parse.mjs` PASS; `node tests/dialogue-check.mjs` PASS.
- Default game: `SERVE=1 CHAPTERS=8,9,10,11 node tests/feedback-guard.mjs` ch08, ch09, ch11 PASS. ch10: every check PASS but
  TALKVIEW, which failed once in the full run (Brix hidden by Citadel's `townMerged`) and then passed three times
  alone (`CHAPTERS=10 ONLY=TALKVIEW`): once on the head without this work, twice with it. It is unsteady on Citadel
  and not from this island; not fixed here.
- Not run: frame time on real hardware; the island with `?visual=1997` or on Low; a save made in stage 1 standing where
  the embassy or a tree now stands.

**Pictures:** `captures/p68-s12/sheet.jpg` (22 viewpoints: before | after by day, before | after by night, and
Citadel's three streets by day and night for comparison), `sheet-small.jpg` (six of them), the single shots in
`captures/p68-s12/{before,after,before-night,after-night}/`, the doors in `doors/`. Made by
`tools/p68-s12-shots.mjs` and `tools/p68-s12-sheet.py`.

**Left, and known:**
- **Still thinner than Citadel.** Citadel's streets have people, fingerposts, picket fences, carts and market goods; the
  island has no residents yet (stage 3) and one sign (the embassy's gate, its nameplate blank). The quay's paving is
  wide and plain between its pieces.
- The gate sign's nameplate and the Sunbridge boards carry no words (no new text was written for them).
- The flag does not move.
- The houses other than the tavern, the Library, the locksmith and the embassy are still shells.
- The tank traps are the blockout's iron crosses with soil and shrubs added.
- The kits' glass has no emission of its own: the glow is the added flame.

## Stage 3: people, the lawns, the west pier (7.12.2026)
The plan's stage 3 (the user approved stages 2–3), on top of stages 1–2. Still behind `?principal68=1` (off by
default); `&p68s3=old` leaves the island exactly as stage 2 built it. No flags, no saves, no puzzles and no story beats
were added: a resident's round starts over after a load, as Citadel's. Evidence: automated runtime only (SwiftShader).
Nobody played it.

**Code (all in the island's own files):** `src/game/principal68s3.js` (new: the people, the lawns, the pier),
`principal68s3cols.js` (new: the colliders and spots of PROPS-138's and DRESS-139's Citadel kits, written by
`tools/p68-s3-cols.mjs`), the switch `P68S3` and three hooks in `principal68.js`, the placer's extra kits and one hook
in `principal68s2.js`, the names and lines in `text/principal68.js` and `text/he/principal68.js`.

**People** (Twinsun's peoples only: Quetches, Rabbibunnies, Grobos, Spheros; no look was changed or made heavier):
- **The three made for the island.** Captain Corvel (the ferry's captain) walks between the quay at the ferry's pier,
  the harbour office's door (he goes in), the Sunbridge board and the quay's edge. Edrin (Brannoc's apprentice) is on the
  island **from chapter 11**: the locksmith's door (he goes in), the square's dry tap, a look at the tavern. Pember keeps
  the tavern: he stands behind his bar (stage 2's `keeper` spot) and does not walk.
- **On the quay.** Dessa at the fish stall (ORDER-144's market woman), Hob the net mender (the net rack, the moored
  boat, his door in the harbour front), Ottoline, the Project's clerk, counting crates (ORDER-144's official), and Nico,
  a boy who runs the quay's length (ORDER-144's boy).
- **In the town.** Berta carries a basket from her door to the washing line behind the harbour front and the tub
  (ORDER-144's farmer's wife); Burl and Alder stand at the table outside the tavern (Burl goes in at its door); Granny
  Isolt goes between the old well, her kitchen garden and the bench, and Pip plays at the well (ORDER-144's Sphero
  woman and boy).
- **The Library's gardens and the old grounds.** Olwen reads by the pond, tends a bed and goes in at the Library's door;
  Posy is at the pond (ORDER-144's Sphero woman and Rabbibunny girl). Anselm and Lune work the crop rows and the tank
  traps' planters (Lune: ORDER-144); Milo keeps the market stall.
- Sixteen on rounds and Pember: 17. Nine of them are ORDER-144's women and children (`characters.js` V144), fetched with
  the island only (`loadPolys`), never at the game's start (the test's section A).
- **A line each** (Corvel, Edrin and Pember two), in English and Hebrew: 20 lines and 17 names. Spoken to, a resident
  stops, says it and goes on (the residents' own talk, `story/citizens.js`).
- **How they are registered.** `story/p68.js` and `story/citizens.js` are not this work's files, so nothing was edited
  there. When the island is built and the game is up, `principal68s3.js` wraps three methods of the island's own story
  module **on the instance** (`game.story.p68`: `npcDefs` gains the residents' definitions, `place` and `talkFirst` gain
  Pember), fetches the models and calls `game.addActors()`. The residents are ordinary story residents after that
  (`ambient`, `story`, `area: 'p68'`): `Citizens` places them, speaks for them and puts them to sleep off the island.
  Their stops are snapped to walkable ground when the definitions are made.

**The lawns** (kept open; nothing stands on a path):
- **Stepping stones** from doors to the streets: the west green to the paved street; the lower town's houses to the
  quay; the east lawn's houses to the street; on the upper terrace from the paved path past the bench to three doors.
  A slab is left out where a path, a tree or anything else already is.
- **Four kitchen gardens** behind low fences (two rails, 0.98 m, a gate gap): by the well, in the lower town, on the east
  lawn, on the upper terrace. Three dug rows of crops each.
- **Two back yards** behind the harbour front's rows (a low fence, a gate gap): tubs, milk cans, brooms, flower buckets.
- **The west green:** PROPS-138's well (its water, its roof), the cart bench, a low hedge behind it, pots.
- **Low hedges** (0.85 m: seen over) behind the well's bench, behind the tavern's table, behind the terrace's bench.
- **The tavern's corner:** the day's board by the door, a second table (DRESS-139's café table), fruit crates.
- **The upper terrace:** kit 126's bench before a hedge, pots, a garden. **The market corner:** the news bench, flower
  buckets, fruit crates, milk cans.
- Kit pieces placed: 33 (kit 122: 1, kit 126: 2, PROPS-138: 10, DRESS-139: 20). PROPS-138's `fencePost` is 2.27 m tall,
  so the low fences are built by hand in stage 1's plank materials.
- Each piece and each garden is placed only where nothing stands and no path runs (`clear`, `offPath`); one refused is
  listed in `R.p68s3.warn`. The list is empty (the test's section C).

**The west landing's pier** (it was one floating plank, 0.77 m over the sand at its shore end: more than Twinsen steps
up, so it could not be walked onto):
- A deck of planks on two stringers, four pairs of posts down into the sea floor with a cross beam and a brace each.
- A head across the end (3.4 × 5.2 m): corner posts, two of PROPS-138's bitts, a ladder to the water, a rowing boat.
- Two broad treads from the sand up to the deck. The deck keeps its collider; the head and the treads have theirs.
- By input he now walks from the sand to the head's end (the test's section F).

**Cost** (Balanced, 1280×720, `tools/p68-s3-shots.mjs`; the same method as stages 1–2's):

| Viewpoint | Stage 2 draws | Stage 3 draws | Stage 2 triangles | Stage 3 triangles |
|---|---|---|---|---|
| Overview from the south | 200 | 235 | 759k | 847k |
| The quay by the ferry pier | 183 | 217 | 727k | 809k |
| The tavern's corner | 188 | 211 | 723k | 782k |
| The west green | 125 | 141 | 388k | 441k |
| The upper terrace | 124 | 136 | 570k | 600k |
| The west pier | 29 | 31 | 113k | 129k |
| The tavern, inside | 25 | 27 | 26k | 30k |

- Over the 17 fixed viewpoints: 27–235 draws by day (stage 2: 25–200), 27–237 by night (25–202); 30k–847k triangles
  (26k–759k). **Citadel in the same run: the square 276 draws and 1.02M triangles, Twinsen's street 390 and 1.35M, the
  harbour 373 and 1.34M** (night: 279, 391, 373). The island stays under Citadel's square at every viewpoint.
- What the difference is: the residents in view (about two draws each), the well's water (one), and the pieces'
  triangles in the merged meshes. The hand-built parts and the kit pieces add no draw of their own.
- `&p68s3=old`: the overview has stage 2's own numbers (200 draws, 759,361 triangles: the same as
  `captures/p68-s12/after/stats.json`).

**Checks** (automated runtime only, SwiftShader):
- `SERVE=1 node tests/p68-s3.mjs`: 21 checks PASS. Without the switch: no resident, none of their models fetched.
  `&p68s3=old`: stage 2 (no residents, no stage 3 object, the plank only). With it: no placement warning; 16 residents
  and Pember in the cast; every stop on walkable ground; in two and a half minutes every resident went on to another
  stop, none was rescued, none in the sea; Edrin absent on a save of chapter 9 and on his round on a save of chapter 14;
  names and lines in both languages; the fish seller and Pember spoken to; the pier walked by input; four walk lines
  walked by input (quay → tavern → Library, the west green, the upper terrace).
- `tests/stuck-sweep.mjs` ONLY=p68 with the switch: 0 trapped, 0 new notches, PASS (after two wedges were cleared: milk cans
  in a yard's corner, crates by the market stall). `tests/path-ends.mjs` and `tests/bank-face.mjs` ONLY=p68: PASS.
  `tools/p68-stage1-doors.mjs` (four doors, the pier) and `tools/p68-s12-gate.mjs`: PASS.
- `tests/module-parse.mjs`, `tests/dialogue-check.mjs` (Hebrew 100 %): PASS. Default game: `tests/feedback-guard.mjs`
  CHAPTERS=8,10,11: 37 checks PASS.
- After the last small move (the market's fruit crates to the flower buckets' side, a yard's flower buckets 1.1 m off
  the wall) all three were run again: `tests/p68-s3.mjs` 21 PASS (the run before it: 20 PASS, 1 FAIL, the crates refused
  by the soil path's edge); the stuck sweep ONLY=p68: 0 trapped, 0 new notches, PASS; the pictures 07 and 11 retaken by
  day and by night and the sheet rebuilt.

**Pictures:** `captures/p68-s3/sheet.jpg` (18 viewpoints: before | after by day, before | after by night, and Citadel's
three by day and night), `sheet-small.jpg` (six, before | after), the single shots in
`captures/p68-s3/{before,after,before-night,after-night}/` with `stats.json`. Made by `tools/p68-s3-shots.mjs` and
`tools/p68-s3-sheet.py`. The pictures are taken after 45 s of the game, so the residents are where their rounds had
them; before and after are the same cameras.

**Left, and known:**
- Nobody sits: the residents stand by the benches and tables (a seat needs the kit benches' seat shapes).
- The residents have no day and night of their own: the same rounds at night.
- In chapter 8 (the refuge) the residents keep their rounds and say the same lines; nobody mentions the families.
- The ordinary houses are still shells: a resident who "goes in" at a door is hidden for a while, as on Citadel.
- The hedges are plain clipped blocks; the stepping stones use the houses' stone.
- Not run: frame time on real hardware; Low or `?visual=1997` on the island.

**Requests** (for the coordinator and the local agent; nothing here is needed for the stage to work):
- **`story/p68.js` (the coordinator):** the residents join by wrapping `game.story.p68` at run time, because that file is
  not this work's. If that is unwanted, one import there (`npcDefs`, `place`, `talkFirst` asking `principal68s3.js`)
  replaces the wrapping; say so and the island's side will export it.
- **To the local agent:** a low picket fence post (about 1 m) and a hedge segment for PROPS-138's Citadel kit would
  replace the hand-built fences and hedges; seat shapes on kit 126's `bench` and PROPS-138's `cartBench` would let the
  residents sit. No new look is needed for the people.

## Stage 4: the lawns filled (7.12.2026)

The user, 7.12, after stage 3: "the island looks completely empty and boring". Looked at again from stage 3's own
pictures, that was fair: the inland ground outside the terraces (most of the island, level at 1 m) was drawn half sand
and carried nothing, and the lawns on the terraces were flat green between a few props. Stage 4 is in
`src/game/principal68s4.js`, behind `?principal68=1` with stage 3; `&p68s4=old` is stage 3 exactly.

- **The ground** (`principal68.js` colorFn/splatFn): the inland ground is lawn; the sand is the beach ring below it.
- **Ground cover:** about 2,500 tufts of grass, 4,150 flowers in drifts, 239 bushes (some in bloom), 76 boulders (lawns
  and beaches), 101 trees in groves. Patches by noise, not an even sprinkle. Nothing on a path, at a door's approach,
  within reach of a resident's stop, on the quay's paving or inside FunFrock's compound (only grass grows there).
- **Places:** a windmill on the west lawn (its sails turn), a bandstand on the east lawn (its deck is walked onto), a
  swing on the west green, 7 haystacks, a scarecrow in the crops, 4 beehives, wood piles by 5 houses, 4 signposts, 7
  benches, bunting on poles over the street from the quay (4 lines) and by the tavern, 7 boats drawn up on the beaches
  with net racks, 5 sailing boats offshore.
- **Life:** two flocks of gulls (the quay, the west pier; Citadel's `gulls.js`, read only), 18 butterflies over the
  flower drifts.

**Cost** (Balanced, 1280x720, the same viewpoints; draws / triangles): the worst views are the overview 258 / 1.20M
(stage 3: 235 / 846k), the street from the quay 248 / 1.18M (228 / 841k), the quay 240 / 1.14M (217 / 808k). Citadel
in the same run: the square 276 / 1.02M, Twinsen's street 390 / 1.35M, the harbour 375 / 1.34M. So the draws stay under
Citadel's square; the triangles are over the square's and under its streets'. The fixed things join stage 1's merge
(flowers and tufts cast no shadow: a bucket of their own); what moves adds 6 draws (sails 1, gulls 4, butterflies 1).
Trees are the coarse variant (978 triangles, not 6,776); the flower is 19 triangles, a boulder 80.

**Checks (automated runtime only, SwiftShader; nobody played):**
- `SERVE=1 node tests/p68-s4.mjs`: 11 PASS (`&p68s4=old` is stage 3; no placement warning; counts; sails turn;
  butterflies move; two flocks; the bandstand's deck walked onto by input).
- `SERVE=1 node tests/p68-s3.mjs` over the filled island: 21 PASS (the residents' rounds, the four walk lines).
- `tests/stuck-sweep.mjs` ONLY=p68 with the switch: 0 trapped, 0 new notches, PASS. `tests/module-parse.mjs`: PASS.
- Not run again for stage 4: `path-ends`, `bank-face`, the doors and gate tools, `feedback-guard` (the default game
  does not load this file's content: the switch is off).

**Pictures:** `captures/p68-s4/sheet.jpg` (17 viewpoints: before | after by day | after by night, Citadel's three),
`sheet-small.jpg` (six, before | after); tools `tools/p68-s3-shots.mjs` (five viewpoints added), `tools/p68-s4-sheet.py`,
`tools/p68-s4-probe.mjs`.

**Left, and known:** the land itself is still flat between the terraces (no rise or hollow in the lowland); the
bandstand stands close to the embassy's back wall; nothing new to do on the island (this stage is what is seen, not
quests); the east lawn round the bandstand is thinner than the west meadow.

## Stage 5: things to do, more people, hills, more houses (7.12.2026)

The user, 7.12, after stage 4: "but the world feels empty"; asked what is missing, all four: nothing to do, few
people and little movement, the land flat and the same, few buildings and details. Stage 5 is in
`src/game/principal68s5.js`, behind `?principal68=1` with stage 4; `&p68s5=old` is stage 4 exactly.

- **To do:** 37 searchable things (the game's givers: a hop beside one and a bonus pops out, as on Citadel): 10 stacks
  of crates, the 7 haystacks, 2 beehives (a heart), 9 wood piles, the 7 beached boats, the slab in the stone ring and
  the chest in the ruined tower (five kashes each). A can shy by the bandstand: four cans, each a target of the magic
  ball; knocked down, a kash, once (kept with the searched things).
- **People and movement:** nine more residents on rounds, 25 in all with Pember 26 (Garrick the miller, Old Tolly at
  his boat, Fenn the fiddler and Maud at the bandstand, Wren at the swing, Sorrel up the lookout, Dunstan of the north
  farm, Kip at the stones, Hilde of the east houses); a line each, English and Hebrew. 15 hens in three yards (they run
  from him). Smoke from 13 chimneys.
- **Land:** three hills on the lowland (`HILLS5`, added in `principal68.js` heightS1): the west hill 4.5 m with a
  lookout (a bench, a flag, a telescope), the north hill 5 m with a ring of seven standing stones, the east hill 3.5 m
  with a ruined watch tower. Slopes under 25 degrees: each walked up by input.
- **Built:** nine more houses (`S5_HOUSES`, in `principal68s1.js`'s list: lit windows, floors, colliders as the rest):
  three west of the green, four along the east shore path, a farm of two north of the town. 34 pots by the doors, 10
  lanterns along the shore paths and the old grounds, a second fish stall on the quay.

Two of stage 3's pieces move a little with stage 5 only (a tree of stage 2 stands nearer with the longer house list):
the east kitchen garden and its flower buckets.

**Cost** (Balanced, 1280x720; draws / triangles): the overview 281 / 1.29M (stage 4: 258 / 1.20M), the street from the
quay 263 / 1.25M, the quay 259 / 1.21M, the tavern's corner 243 / 1.19M. Citadel in the same run: the square
276 / 1.02M, Twinsen's street 391 / 1.35M, the harbour 390 / 1.34M. So the overview is now 5 draws over Citadel's
square and every view is under its streets; triangles are over the square's and under the streets'. Not measured: frame
time on the user's machine.

**Checks (automated runtime only, SwiftShader; nobody played):**
- `SERVE=1 node tests/p68-s5.mjs`: 16 PASS (`&p68s5=old` is stage 4; no placement warning in stages 3–5; the hills
  and houses stand; the three hills walked up by input; a giver gives once; a can goes down and gives once; the nine
  residents in the cast, named and with lines in both languages, every stop walkable, each reached two stops or more,
  none rescued; hens and smoke move).
- `tests/p68-s3.mjs` 21 PASS and `tests/p68-s4.mjs` 11 PASS over stage 5. `tests/stuck-sweep.mjs` ONLY=p68: 0 trapped,
  0 new notches (one listed 71-degree corner at the market's crates, which were then moved; not swept again after
  that move). `tests/dialogue-check.mjs`, `tests/module-parse.mjs`: PASS.
- Not run for stage 5: `path-ends`, `bank-face`, the doors and gate tools, `feedback-guard`.

**Pictures:** `captures/p68-s5/sheet.jpg` (18 viewpoints: before | after by day | after by night, Citadel's three),
`sheet-small.jpg` (seven, before | after).

**Left, and known:** no quest on the island beyond chapter 8's (the givers and the can shy are small things to do, not
a story); the hills are mounds, not cliffs or a stream; the residents' lines are one each; the can shy's cans stay down
until the island is built again; the givers refill as the game's do (a door, a region change).

## Stage 6: the gaps closed, the cost brought down, the finish raised (7.12.2026)

The main session's order ("upgrade the central island"), in four steps; the user: "yes, go on". `src/game/principal68s6.js`;
`&p68s6=old` leaves the island as stage 5 built it. Evidence: automated runtime only (SwiftShader).

**Step 1, stage 5's gaps.** `tests/stuck-sweep.mjs` on the island: 0 trapped, 0 notches (the market's crate stack had made
a 71° notch: moved to 49.5, 20.5). path-ends, bank-face, the doors tool and the gate tool PASS; feedback-guard
CHAPTERS=8,10,11: 37 PASS. `tests/p68-s3.mjs` 21, `p68-s4.mjs` 11, `p68-s5.mjs` 16: all PASS with stage 6 on.

**Step 2, the cost.** Where it went (`tools/p68-s6-profile.mjs`): the island's merged static parts, and the characters
(about half the triangles of the overview; theirs is the game's, not this file's). What was done, none of it visible:

- the merge's cells: the plain-coloured parts (which carry the triangles) in 64 m cells instead of 96 m, so a view from
  the ground culls what is behind it; the ground cover (no shadow) in 128 m cells; the textured parts (87 materials, few
  triangles each) in 256 m cells, so a wide view draws each once (`&p68cell=N`, `&p68light=old|N` to compare);
- the scattered trees use their coarse variant (as stage 4's groves did), the flowers lose a hidden inner part and the
  tufts a blade and some height.

As played (`tools/p68-s6-played.mjs`: the game's free orbit, Twinsen standing, eight headings; draw calls min / avg /
max; k triangles min / avg / max; Balanced, 1280x720; `captures/p68-s6/played-before.json`, `played-after.json`):

| place | before (stage 5) | after |
|---|---|---|
| Citadel: the square | — | 188 / 275 / 440; 474 / 721 / 1041 |
| Citadel: Twinsen's street | — | 123 / 248 / 426; 397 / 765 / 1624 |
| Citadel: the harbour (the ferry leaves) | — | 151 / 244 / 338; 376 / 665 / 1089 |
| the island: the ferry's pier (the landing) | 66 / 142 / 229; 346 / 635 / 1015 | 65 / 146 / 237; 193 / 454 / 809 |
| the island: the quay | 85 / 153 / 226; 459 / 683 / 1013 | 92 / 159 / 232; 259 / 488 / 807 |
| the island: the street to the town | 133 / 188 / 244; 512 / 751 / 1078 | 148 / 192 / 244; 425 / 595 / 802 |
| the island: the tavern's corner | 132 / 189 / 241; 494 / 783 / 1068 | 143 / 193 / 238; 369 / 607 / 810 |
| the island: the west green | 121 / 180 / 253; 358 / 692 / 1053 | 119 / 179 / 256; 319 / 551 / 772 |
| the island: the upper terrace | 148 / 185 / 234; 569 / 780 / 1024 | 149 / 191 / 239; 493 / 614 / 775 |
| the island: the Library's gardens | 96 / 160 / 255; 339 / 647 / 1065 | 82 / 149 / 247; 239 / 506 / 873 |
| the island: the market | 124 / 172 / 256; 512 / 764 / 1064 | 127 / 178 / 250; 298 / 549 / 744 |
| the island: the east houses | 81 / 147 / 243; 257 / 591 / 1006 | 88 / 150 / 240; 246 / 475 / 812 |
| the island: the windmill | 84 / 149 / 247; 311 / 592 / 957 | 71 / 140 / 239; 209 / 464 / 834 |
| the island: the bandstand | 103 / 162 / 237; 294 / 609 / 994 | 113 / 167 / 231; 262 / 488 / 721 |
| the island: the lookout | 64 / 139 / 243; 205 / 536 / 936 | 77 / 133 / 238; 329 / 490 / 842 |

Every place on the island is now under Citadel's square in both numbers, average and worst heading. From the fixed
cameras of the pictures (draws / triangles; `captures/p68-s6/before|after/stats.json`):

| view | before | after |
|---|---|---|
| 00-overview | 281 / 1291k | 282 / 1071k |
| 30-approach | 273 / 1157k | 278 / 1024k |
| 01-quay | 259 / 1213k | 262 / 932k |
| 22-street-bunting | 263 / 1249k | 267 / 1030k |
| 03-tavern-corner | 243 / 1188k | 241 / 918k |
| 08-east-lawn | 215 / 969k | 213 / 816k |
| 26-west-houses | 173 / 779k | 154 / 616k |
| 27-east-houses | 134 / 772k | 127 / 569k |
| 18-windmill | 150 / 712k | 121 / 536k |
| 31-tide-line | 96 / 518k | 93 / 459k |
| Citadel: the square (same run) | — | 283 / 1028k |

The overview (a camera above the sea, not reachable in play) stands at the square's draws and 4% over its triangles;
the order's figure for the square was 276 / 1.02M. **Not measured:** frame time on the user's UHD 620 (SwiftShader's
says nothing of it), and the game's benchmark (`src/engine/bench.js`, not this agent's file) has no route on the island
or on the ferry's way: asked of the main session.

**Step 3, the finish** (pictures: `captures/p68-s6/sheet.jpg`, in four parts `sheet-1..4.jpg`, before | after by day |
after by night, from `tools/p68-s3-shots.mjs` and `tools/p68-s6-sheet.py`):

- the nine new houses stood on bare lawn: each has a stepping-stone path from its door, and a hedge or a fenced garden
  beside it (placed before the ground cover, which grows round them; a garden only where there is room);
- the coast: seaweed at the tide line, dune grass, driftwood; the net racks by the beached boats are built here (two
  poles, lines, a hanging net) in place of the kit's chequered board;
- the ferry's way in: eight channel buoys (red to one side, green to the other, one instanced draw) and three small
  boats at anchor, all bobbing;
- the chimney smoke is greyer, thinner and varied in size.

**Left, and known:** the beaches are still mostly plain sand; the coastline's shape is as it was; no docks beyond the
ferry pier and the west pier.

### Step 4: on by default (7.12.2026)

`P68` (principal68.js) is true unless `?principal68=old`: with no switch the island is in the game (all its stages), on
Twinsun's globe, its ferry from Citadel's harbour from chapter 8 on, as ORDER-91 set it. `?principal68=old` is the game
without it, as it was; `=1` and `=any` mean what they did. Stage 5's and stage 6's own switches follow (`P68S5` no
longer asks for `=1`). Evidence, automated runtime only (SwiftShader):

- `tests/p68-saves.mjs`: the 24 campaign fixtures (all saved with the island off) load in the game as it is now; the
  hero stands on the ground; the island's people stand on walkable ground where they are out; no page error; Citadel's
  ferry offers the island from chapter 8 on and not before; from three saves the hero goes to the island and back; a
  save made on the island loads by default and with `?principal68=old`. 128 checks PASS. Three saves (base-11, base-14,
  base-14-deep) open into a scene of the story's (a film, a radio line); base-11 and base-14-deep do so with the island
  off as well, base-14 did so in one run of three with the island on and not with it off (timing of the test's
  read-through, not traced further).
- `tests/p68-s3.mjs` 23 PASS (A: `=old` is off; A2: on with no switch, none of the residents' models fetched before the
  island is built); `tests/travel.mjs` 27 PASS on the default game.
- `tests/feedback-guard.mjs`, chapters 1–16, the default game: 164 PASS, 1 FAIL (ch16 SCENE, the opening's replay). Run
  alone, and in a run of chapters 15–16 in sequence, ch16 SCENE passes with the island on and with it off (14 PASS each):
  the full run's failure was not reproduced and its cause not found.

### The benchmark's island routes (7.12.2026)

`src/engine/bench.js` (the main session's file, edited at its word): two routes, both `optIn` (the default benchmark and
its numbers between builds are unchanged): `p68` (a loop at a run along the quay, the street, the tavern's corner, the
west green and the west hill, the free orbit turning as on the street) and `p68ferry` (the ferry's line from the open
sea to the pier and back, at the deck's height). The island's area is built before the run when either is asked for.
`game.bench.run(['balanced'], { routes: ['p68', 'p68ferry', 'street'] })`, or `SERVE=1 node tools/p68-s6-bench.mjs`
(report: `captures/p68-s6/bench-balanced.txt`). Balanced, 1280x720, automated runtime only (SwiftShader):

| route | calls p50 (p95; of them shadow) | triangles | frame p50 / p95 ms (SwiftShader) |
|---|---|---|---|
| street | 256 (262; 108) | 961k | 2350 / 2800 |
| p68 | 274 (326; 126) | 885k | 583 / 950 |
| p68ferry | 86 (143; 27) | 326k | 750 / 1017 |

The frame times are a CPU rasteriser's over 4–10 frames a route: they say nothing of a UHD 620, and little even beside
each other (the street's run began with a shadow cache rebuild). The counts are the game's own: the island's town route
draws 7% more calls than the street (the shadow pass's share is larger) and 8% fewer triangles. On the island's first
visit the residents' models are fetched during the route (their frames are named in the report).

## Stage 7: the island lived in, to Citadel's level (9.12.2026)

The user, 9.12, through the main session: "yes, send a round of densifying the main island". The coordinator's picture
(`captures/share/decide/principal-island-now.jpg`) showed flat empty lawns (the windmill, the west green, between the
houses), a wide empty street up from the quay, few people beside Citadel, and the overview from the south washed out by
fog. `src/game/principal68s7.js` (new); `&p68s7=old` leaves the island exactly as stage 6 built it (checked: stage 4's
and 6's scatter counts and the 25 residents identical), `?principal68=old` still removes the whole island. Only kits
already in the game, and the island's own kit146 (ORDER-146, approved by the user 9.12): no LBA1/LBA2 file. Evidence:
automated runtime only (SwiftShader).

**What stands, and where** (local metres; each place found by a check that keeps it on the ground, off the roads, the
lanes, the doors' approaches, every resident's stop and the places kept for Hessa, Lio, the landing and the safe points;
a refusal is a warning, and the warning list is empty):
- **The market on the street from the quay.** Two flagged floors either side of the street (kit146 `flagTile`, laid only
  as a whole rectangle where the ground is flat to 1.2 cm; 27 tiles; the east floor painted as paving,
  the west one laid on the grass, so that no strip of lawn is left between it and the street's bend), three kit146 stalls
  (bread in its baskets; greens, with fruit crates before it; a potter's jars), barrels, sacks and crates behind them,
  kit146's flower cart, a bench with a back, a tub of flowers, a notice board and two lamp-posts (the glass reads lit; no
  light of their own).
- **The fountain** (kit146 `greenFountain`) on a 6 × 6 m square of cobbles on the lawn by the tavern, at the foot of the
  east road; the signpost at the west lane's corner.
- **Lanes.** A soil lane through the west village (from the shore road past the west houses and the green to the
  locksmith's corner, ending a few metres short of the street), one through the east houses to the shore road, and one
  up the north farm from a little above the Library road. They are paint (ground colour and splat) and the scatter of
  stages 4–6 keeps off them; nothing that stood before stands on one (checked along each, every metre). A soil lane
  stops short of a paved road, as a trodden path into a lawn does: one joined to the paving would box a lot of bare
  earth in (path-ends.mjs P140 LOT).
- **The quay.** Two derricks at the edge with a crate in the sling, two cargo stacks, a hand cart, fish crates.
- **The west village.** A ladder at a house wall with a toolbox, a fence being mended (one rail down, a saw horse, a
  rake), a vegetable garden with its can, a washing line, a cart of sacks, a bench, a flower bed, flowers.
- **The mill's yard.** Sacks, a cart, a trough, a bench.
- **The north farm.** Two fenced fields with rows of crops, a cart, a drinking well (kit146), a bucket and broom.
- **The east lawn and lane.** A garden, a bench, a flower bed, flowers, a washing line, herb pots; a cart by the tavern.

**People** (13 more, 38 on the island; existing looks only, among them ORDER-144's women and children; lines in English
and Hebrew): Wendel the baker, Corin and Jasper at their stalls, Ysolde shopping with her basket, Tilly at the flower
cart and the fountain, Old Barnaby on the market bench and at the notice board; Cobb and Gideon carrying cargo between
the derricks and the stacks; Ewan at the ladder and the fence; Marta at her washing and her door; Ned at the mill; Abel
at the fields and the well; Bea at the east garden and the fountain. Each has a round of two to five stops with a modest
act (tend, put, browse, dip, a seat); no new schedule system and no new flag.

**The three states.** The dock hands follow the island's state (story/p68.js's flags, read, never set): the ordinary days;
the evacuation while Doran's boat is in (bundles carried from the boat to the foot of the street, a line for it); after
the refuge (bread carried up for the Library, a line for it). The baker has a line for the evacuation. The others keep
their round in all three states (each has a round for every state, as citizens.js asks).

**The fog.** On the island only (not Citadel, not a room), its start is put out ×1.6 and its end ×1.22: [72, 232] m
against Citadel's [45, 190], so the overview from the south is no longer washed out. `&p68s7fog=old` keeps the game's own
fog with the rest of stage 7; measured as played, the fog alone changes no figure by more than 1 draw and 3k triangles.

**The kits' merge.** The kits' pieces of every stage (stage 2's ~130 and the later ones) were one mesh per kit material
for the whole island, drawn in every view with their shadows. With stage 7 they are merged in 64 m cells
(`principal68s2.js` placer build; `&p68s7cell=N` to compare, 0 as stage 6), and the paving casts no shadow.

**The cost, as played.** Verdict first: **with everything loaded, the island is NOT at or under Citadel's square at every
place.** Average draws are over the square at the street and the upper terrace; the worst heading's draws are under it
everywhere. Triangles are over it at three places on average and at three in the worst heading. Stage 6 was also over at
these places when measured fully loaded, except for the average draws.

How it was measured: `tools/p68-s6-played.mjs` (the game's free orbit, Twinsen standing, eight headings; draw calls
min / avg / max; k triangles min / avg / max; Balanced, 1280x720). Stage 6 measured it 5 s after entering the island.
At that point the residents' models and the kits' meshes are not in yet. Measured that way, stage 7 changes almost nothing
(`captures/p68-s7/played-old.json`, `played-after.json`): every place is within 3 draws and 13k triangles of stage 6, and all
are under the square. That meets the yardstick only as the tool specified it. The tool now has `READY=1`, which waits until
the island's people are out and the kits' meshes are built, as in play. The table below uses it, against stage 6 in the
same build (`played-ready-old.json`, `played-ready-after.json`). That run came before the last placement and lane fixes;
`draws-after.json`, after them, agrees within 3 draws and 3k triangles on average at the street, the tavern's corner and the upper terrace:

| place | `&p68s7=old` (stage 6) | stage 7 |
|---|---|---|
| Citadel: the square | 177 / 254 / 401; 486 / 731 / 1056 | 177 / 256 / 401; 486 / 731 / 1056 |
| Citadel: Twinsen's street | 112 / 233 / 439; 397 / 767 / 1632 | 113 / 233 / 439; 397 / 767 / 1632 |
| Citadel: the harbour (the ferry leaves) | 137 / 226 / 305; 376 / 666 / 1107 | 137 / 226 / 305; 376 / 666 / 1107 |
| the island: the ferry's pier (the landing) | 76 / 169 / 280; 326 / 632 / 1032 | 70 / 199 / 356; 194 / 569 / 1045 |
| the island: the quay | 106 / 186 / 272; 416 / 673 / 1021 | 115 / 226 / 343; 356 / 651 / 1021 |
| the island: the street to the town | 171 / 217 / 274; 593 / 776 / 983 | 183 / 263 / 335; 522 / 748 / 973 |
| the island: the tavern's corner | 154 / 210 / 258; 526 / 778 / 978 | 170 / 247 / 302; 492 / 734 / 914 |
| the island: the west green | 140 / 204 / 297; 499 / 736 / 982 | 167 / 246 / 366; 418 / 684 / 985 |
| the island: the upper terrace | 160 / 214 / 270; 655 / 792 / 952 | 195 / 261 / 341; 552 / 736 / 898 |
| the island: the Library's gardens | 93 / 173 / 296; 402 / 689 / 1091 | 96 / 202 / 365; 256 / 594 / 1066 |
| the island: the market | 149 / 203 / 291; 479 / 726 / 946 | 174 / 240 / 365; 423 / 662 / 967 |
| the island: the east houses | 96 / 170 / 280; 399 / 652 / 1032 | 103 / 205 / 363; 269 / 586 / 1047 |
| the island: the windmill | 83 / 163 / 282; 369 / 645 / 1058 | 90 / 199 / 374; 249 / 584 / 1100 |
| the island: the bandstand | 126 / 189 / 261; 424 / 667 / 917 | 143 / 229 / 335; 345 / 633 / 932 |
| the island: the lookout | 87 / 154 / 285; 488 / 671 / 1077 | 92 / 187 / 384; 353 / 585 / 1123 |

**The yardstick itself.** The square in that table is measured 3 s after the game starts. Measured again after the island
(`tools/p68-s7-draws.mjs`, `captures/p68-s7/draws-after.json`, `draws-old.json`), it is 278 / 439 draws and 721k / 1049k
triangles (avg / max); at 3 s it is 256 / 401 and 731k / 1056k. The cause of the difference after the round trip is not
established (more draws but fewer triangles: not simply more of Citadel's people loaded), so the verdict uses the tool's
own square, 256 / 401 and 731k / 1056k:
- **Average draws: not met at two places.** The street is at 263 and the upper terrace at 261, against 256. The highest
  heading's draws are under everywhere (384 at the lookout, against 401). Against the round-trip square (278 / 439) every
  place would be under.
- **Average triangles: not met at three places.** The street is at 748k, the tavern's corner at 734k and the upper terrace
  at 736k, against 731k: up to 17k (2 %) over (27k against the round-trip square). Stage 6 was at 776k, 778k and 792k there. Stage 7 lowers the average
  triangles at every place, by 22k to 95k.
- **Worst heading's triangles: not met at three places.** The Library's gardens are at 1066k, the windmill at 1100k and the
  lookout at 1123k, against 1056k: up to 67k (6 %) over. Stage 6 was at 1091k, 1058k and 1077k there: the windmill
  rose by 42k and the lookout by 46k. The worst heading also rose at the pier, the east houses, the market and the bandstand,
  though it stays under the square there.

**Where stage 7's cost comes from** (`tools/p68-s7-draws.mjs`; avg draws / avg k triangles over the eight headings, shown as
with everything, then without stage 7's 13 people, then without the kits' meshes):
- The street: 265 / 745 → 249 / 724 without the people → 222 / 631 without the kits. Stage 6's kits there: 5 draws, 150k.
- The upper terrace: 258 / 737 → 250 / 721 → 216 / 646.
- The lookout's worst heading: 396 / 1127 → 361 / 1076 → 325 / 987.

So the kits' cells cost 35 to 45 more draws and fewer triangles than stage 6's single meshes. The 13 people cost 8 to 16
draws on average and 14k to 21k triangles (up to 35 draws and 51k in the worst heading). Everything else stage 7 adds costs
a few draws and up to 13k triangles.

**Cell size.** Merging in 48 m cells (`&p68s7cell=48`, `played-ready-cell48.json`) brings the averages to 744k, 722k and
724k and the worst headings to 1070k, 1084k and 1103k. Draws go up to 274 average (over the square's 256 at the street and the upper terrace) and
395 at most (under its 401). That trades triangles for draws and is still not under at every place. 96 m cells
(`played-ready-cell96.json`) bring the street's average draws to 249 but are worse for triangles. 64 m cells were kept;
which side to favour is the coordinator's call.

**Fog.** The fog alone (`played-nofog.json`) changes no figure by more than 1 draw and 3k triangles.

**The fixed cameras of the pictures** (`captures/p68-s7/before|after/stats.json`, draws / triangles). The wide views draw
more: the overview goes from 291 / 1071k to 385 / 1134k, and the approach from 278 / 1026k to 381 / 1081k. The near views
draw fewer triangles: the street 264 / 1018k → 337 / 996k, the tavern's corner 239 / 910k → 281 / 859k, the windmill
120 / 533k → 139 / 432k. Citadel in the same run: the square 267 / 1019k, Twinsen's street 381 / 1351k, the harbour
354 / 1319k.

**The benchmark's routes** (`captures/p68-s7/bench-old.txt`, `bench-after.txt`; Balanced, draw calls / triangles):

| route | stage 6 | stage 7 |
|---|---|---|
| the island | 266 / 824k | 268 / 955k (shadow draws 109 → 119) |
| the ferry's approach | 172 / 609k | 191 / 665k |
| Citadel's street | 271 / 1012k | 271 / 993k |

On the island route the triangles rose by 131k. Sim CPU p50 on that route went from 15.4 to 20.5 ms and the game's CPU
work p50 from 22.8 to 36.3 ms. SwiftShader's frames run at about 1 s, so these CPU figures are noisy and say nothing of a
real GPU.

**Not measured:** frame time on the user's UHD 620; SwiftShader's frame time says nothing about it. The characters are not
made heavier: the 13 new people use existing looks.

**Checks** (automated runtime only, SwiftShader; one browser at a time; every one below run on the final tree, after the last
lane and floor fixes):
- `SERVE=1 node tests/p68-s7.mjs` (new): 22 PASS. A `&p68s7=old` is stage 6 (no stage 7, the scatter's counts and the 25
  residents as stage 6); B no warning of stages 3–7, what stands, stage 4's scatter over its floors (trees 81 ≥ 80: the
  tightest margin), 38 residents, six walks by input (the street through the market, between the stalls, the west lane to
  the fence, the fountain, the east lane, the north fields); C the thirteen in the cast with names and lines in both
  languages, every stop of every round on walkable ground, each reached 6 or more stops in four rounds of 30 s (12, the log's length, for most), none rescued;
  D the baker spoken to, then walked away from, goes on with his round; E every resident has a round for all three
  states, the dock hands' differ, and (staged: the chapter's key and the refuge's flag set by the test) Cobb takes the
  evacuation round, then the after one, then the ordinary one, each with its line first; F saved at the market, loaded:
  on the island's ground, no warning, the thirteen out.
- `tests/p68-s3.mjs` 23, `p68-s4.mjs` 11, `p68-s5.mjs` 16 PASS with stage 7 on. `tests/p68-saves.mjs` 128 PASS (every
  campaign fixture loads; to the island and back from three; the island's own save by default and with
  `?principal68=old`). `tools/p68-stage1-doors.mjs` (EMB=1: four doors and the pier) and `tools/p68-s12-gate.mjs` PASS.
  `tests/bank-face.mjs` ONLY=p68 PASS. `tests/dialogue-check.mjs` PASS (`node tools/he-bundle.mjs` run);
  `tests/module-parse.mjs` PASS.
- `tests/stuck-sweep.mjs` (the island and its four rooms, `captures/stuck-sweep/p68-s7.json`): 0 trapped, 1 notch, which `&p68s7=old` also has (`p68-s7-old.json`); 0 new. Three notches of stage 7 (a barrel by the potter's stall, the notice board) were fixed on the way
- `tests/path-ends.mjs` ONLY=p68 (its pictures in `captures/paths-136/p68-s7/`, not committed: 12 MB, made again by the run): PASS (5 PASS; GAP, EDGE, PATCH, KERBPROP, LOT). The first run failed (a gap at the west floor's corner, two lots of bare earth where a soil lane met the street and the Library road); fixed by stopping the lanes short of paved roads and laying the west floor on the grass. `&p68s7=old` PASS
- `tests/feedback-guard.mjs` CHAPTERS=8,10,11: VERDICT PASS (42 PASS lines, 0 FAIL), run twice, the second after the last fixes
- `tools/p68-s7-probe.mjs`: the warnings of stages 3–7, the counts, every resident's stops, the fog.

**Pictures.** `captures/p68-s7/sheet.jpg` (and `sheet-1…6.jpg`): before (`&p68s7=old`) | after by day | after by night
from stage 6's viewpoints and six new ones (the market, the fountain, the west lane, the mill's yard, the north fields, the
quay's cargo), and Citadel's square, street and harbour. `tools/p68-s3-shots.mjs` (cameras 34–39 added), `tools/p68-s7-sheet.py`.
The after sets (day and night) were taken again after the last fixes (the lanes' ends, the west floor, the potter's
barrel, the notice board); the before set is stage 6 (`&p68s7=old`), unchanged. Cameras 34 (the market) and 37 (the
north fields) are set over the ground there (`cam(..., g=true)`): 37 stood inside the terrace's wall before, 34 at knee
height; both were taken again in all three columns. Seen in the market's picture: the west floor's far corner is stepped
(tiles left where the ground is not flat enough: 36 laid, 12 left in all).
Top-down maps of the island: `captures/p68-s7/map/` (`tools/p68-s7-map.mjs`).

**Files.** New: `src/game/principal68s7.js`, `principal68s7cols.js` (`tools/p68-s7-cols.mjs`), `tests/p68-s7.mjs`,
`tools/p68-s7-probe.mjs`, `p68-s7-draws.mjs`, `p68-s7-map.mjs`, `p68-s7-grid.py`, `p68-s7-sheet.py`, `p68-s7-table.py`. Changed:
`principal68.js` (the lanes' paint), `principal68s3.js` (stage 7's hooks, the scatter of stages 4–6 off the lanes),
`principal68s2.js` (the kits' merge in cells and the paving's shadow, under stage 7 only), `text/principal68.js` and
`text/he/principal68.js` (13 names, 18 lines), `he-text.js` (bundled), `tools/p68-s3-shots.mjs` (cameras),
`tools/p68-s6-played.mjs` (`READY=1`).

**Open.** The triangles over the square, fully loaded: on average at three places, by up to 4 %, and in the worst
heading at three places, by up to 7 % (above; stage 6 was over there too). Frame time on a UHD 620 not measured. The trees' count is 81 against the stage-4 test's 80.
Two of the new looks (spheroKid2, groboKid2) are fetched when the island is first built. No external playtest.

## Stage 7b: the paving laid into the ground, the big lawns filled, the cost under the square (10.12.2026)

The coordinator for the user, after stage 7: keep it, and fix three things. The market's paving read as a rectangle laid
on the grass, and the west floor's corner was stepped. The big lawns were still empty. The island was over Citadel's square
in places. `src/game/principal68s7b.js` (new). `&p68s7b=old` gives stage 7 exactly as merged (checked: no part of 7b, 38
residents, and the played cost identical to the stage 7 baseline at every place). `&p68s7=old` still gives stage 6, and
`?principal68=old` still removes the island. Evidence: automated runtime only (SwiftShader).

**The paving.** Every kit146 tile of the two market floors and of the fountain's square is laid. Each stone or cobble is
set on the ground's own shape: its vertices take the ground's height, so no stone floats and no edge sinks. Checked: a
sample of 1,500 vertices, all within 5 cm under and 20 cm over the ground; 953 stones laid. The tile's flat bed is left
out. The outline is a rounded shape worn by noise; stones beyond it are left out, and a few are kept loose just outside.
Round each floor, a band of worn earth and gravel (the ground's paint) takes the stones into the grass, the street and the
paths that meet them. The band has no paving weight, so the roads keep their clean edges (path-ends EDGE). The east floor
reaches into the street, with no strip of grass between them, and the ground under its middle is painted as paving. The
west floor's stepped corner is gone: all its tiles are laid. The flags are toned down to the street's stone. The
fountain's cobbles fray into the lawn. The quay's apron is part of the quay's own paving and was left as it was.

**The lawns.** Each place is found as stage 7's are; a refusal is a warning, and the list is empty.
- **The orchard** by the east shore road. A low dry-stone wall runs along the road (kit146 `wall0–2`, a corner, an open
  garden gate). Behind it stand twelve blossom trees (kit 133, scaled) in two rows either side of the alley from the gate,
  three hives at the alley's end, and a bench. A ladder leans in one tree, with a basket of fruit at its foot. Rowan works
  there.
- **The bowling green** by the old grounds' road. A clipped hedge runs round it, with gaps toward the road and the
  tavern's lawn, and its turf is painted a fresher green. It has a mat, the jack and the woods, two benches inside and two
  flower beds by the gap. Old Silas and his grandson Pip play.
- **The hay meadow** east of the crops: eight hay cocks, a rail fence with a gap toward the crops, a hand cart of hay and
  a rake. Hob works there.
- **The hedgerow** on the north slope. Runs of hedge stop short of stage 4's trees and stones, which stand in it. A shrub
  grows where each run ends, with two blossom trees and two benches before it.
- **Four residents**, 42 on the island. They use existing looks of three peoples (Grobo, Sphero, Quetch), with a name and a
  line each in English and Hebrew.
- **The hedges** look like stage 3's but are lighter: about 100 triangles for 2 m against 420.
- **The looks.** The first looks chosen (three V137 Citadel looks) were 74k–101k triangles each. They were replaced by the
  island's usual looks (3k–6k).
- **The counts.** Stage 7's own counts are unchanged (7b counts apart). Stage 4's trees are still 81: the test's floor of
  80 counts stage 4's scatter only, which 7b does not move.

**The cost.** Three changes, each measured against the stage 7 baseline in the same build:
- The kits' cells (stage 7: one mesh per kit material) are folded into one mesh per cell, since their materials are plain
  vertex-coloured.
- The ground cover (tufts and flowers, which cast no shadow) is merged in 48 m cells. A cell further than 70 m from the
  camera (measured on the ground plan) is not drawn, so the cells go out where the fog begins (72 m). Parts with a bounding
  radius under 16 cm cast no shadow. Switches: `&p68s7bcover=old`, `&p68s7bfar=N`.
  - 55 m was tried first, and its cells went out in clear air. 70 m costs more (below) and still meets all three targets
    everywhere.
- The plain-coloured parts that cast shadows (walls, roofs, trees) are merged in 56 m cells, not 64 m
  (`&p68s7bcell=N`). A view across the island culls more of what is behind it, for a few draws more.
`&p68s7blawn=old` leaves out the lawns and their residents, to weigh them.

**A pinch by the row's corner.** `tests/p68-s7.mjs` C failed under 7b: the shopper had to be put on her way once. She
and the washerwoman met between the north-east corner of the house at (−15.5, 58.5) and stage 4's bunting pole at
(−10.6, 61). That gap is 1.7 m: one resident fits through it, two do not (her basket makes the washerwoman 0.76 m wide).
They stood face to face until the shopper was moved. Stage 7 has the same gap; 7b changed only when the two meet there
(with `&p68s7bcover=old` the run passed for that reason alone). The cause is fixed where the poles are placed, for the whole
island (`principal68s4.js`, under 7b only): a pole stands against a wall, or it leaves 2.4 m clear of every house. One
pole moved, about 1 m into the street, to (−9.8, 61.5); the other nine already met the rule, and there are still five
lines of bunting.
This is not proven. With the fix, C passes at two different timings: the cover cut at 55 m and at 70 m. A staged
head-on meeting in the gap proved nothing either way. The two passed 0.64 m apart, closer than their bodies allow
(about 1.2 m), so the staging never made them block each other, in either layout.

As played, fully loaded (`tools/p68-s6-played.mjs`, `READY=1`; Balanced, 1280x720; draws min / avg / max; k triangles
min / avg / max). Before: `captures/p68-s7b/played-ready-before.json` (`&p68s7b=old`). After: `played-ready-after.json`.

| place | stage 7 (`&p68s7b=old`) | stage 7b |
|---|---|---|
| Citadel: the square | 177 / 255 / 401; 486 / 731 / 1056 | 177 / 255 / 401; 486 / 731 / 1056 |
| Citadel: Twinsen's street | 113 / 233 / 439; 397 / 767 / 1632 | 112 / 233 / 439; 397 / 767 / 1632 |
| Citadel: the harbour (the ferry leaves) | 137 / 225 / 305; 376 / 666 / 1106 | 137 / 225 / 305; 376 / 666 / 1106 |
| the ferry's pier (the landing) | 70 / 199 / 356; 195 / 570 / 1045 | 67 / 182 / 326; 197 / 514 / 970 |
| the quay | 113 / 226 / 343; 340 / 649 / 1021 | 92 / 204 / 326; 268 / 583 / 952 |
| the street to the town | 183 / 262 / 334; 521 / 745 / 973 | 167 / 246 / 317; 455 / 674 / 919 |
| the tavern's corner | 170 / 247 / 302; 492 / 735 / 914 | 168 / 230 / 277; 467 / 648 / 783 |
| the west green | 167 / 245 / 365; 417 / 682 / 984 | 170 / 232 / 346; 437 / 654 / 945 |
| the upper terrace | 195 / 261 / 342; 551 / 735 / 897 | 183 / 246 / 316; 512 / 669 / 820 |
| the Library's gardens | 96 / 202 / 365; 256 / 594 / 1066 | 95 / 191 / 335; 228 / 520 / 937 |
| the market | 173 / 240 / 365; 422 / 661 / 967 | 162 / 227 / 345; 390 / 628 / 932 |
| the east houses | 103 / 205 / 363; 269 / 586 / 1047 | 97 / 191 / 330; 246 / 536 / 975 |
| the windmill | 90 / 199 / 373; 250 / 585 / 1100 | 95 / 188 / 343; 256 / 539 / 996 |
| the bandstand | 143 / 229 / 334; 345 / 634 / 932 | 135 / 214 / 306; 336 / 606 / 894 |
| the lookout | 92 / 187 / 383; 354 / 585 / 1123 | 79 / 177 / 356; 228 / 493 / 1012 |

Every island place meets all three targets against the square (average draws ≤ 255, average triangles ≤ 731k, the worst
heading's triangles ≤ 1056k). The largest are:
- 246 draws on average (the upper terrace);
- 674k triangles on average (the street);
- 1012k triangles in the worst heading (the lookout).

Stage 7 was over at six places. The after column is the last run, on the final tree: the cover at 70 m, the hives and the
pole. Citadel's rows differ by at most 1 between runs. The four lawn residents use looks of 3k–6k triangles;
no character was made heavier.

With the cover cut at 55 m (the first choice), the island's figures were lower: by up to 5 draws and 11k triangles on
average, and by up to 21k triangles in the worst heading.

**Checks** (automated runtime only, SwiftShader; one browser at a time). `p68-s7b`, `p68-s7`, `path-ends`,
`module-parse` and the played run were run on the final tree. The others were run on the tree before the last change, a
trial rule that left stones out on the terrace bank and was then taken back. That rule touched only stones, which have no
collider and no text:
- `tests/p68-s7b.mjs` (new) 15 PASS:
  - A: `&p68s7b=old` is stage 7 as merged (no lawn, no stone laid on the ground, no culling, 38 residents, no warning);
  - B: no warning; the lawns' pieces (the orchard's wall, 9+ trees, 3 hives; 8+ hedges and 5 benches at the green; 6+
    hay cocks; the hedgerow's trees); stage 4's trees still 81 (the floor is 80); 42 residents; the culling on;
  - C: every stone sits on the ground (a sample of 1,500 vertices, each within 5 cm under and 20 cm over it; 953 stones);
  - D: the four residents are in the cast, with names and lines in both languages, every stop on walkable ground; in four
    rounds each reaches 8–12 stops, with no rescue;
  - E: walked by input into the orchard by its gate, into the green by its gap, through the meadow fence's gap and through
    the hedgerow's gap; no page error.
- `tests/p68-s7.mjs` 22 PASS. B now expects 42 residents (38 with `QS='&p68s7b=old'`). C fails without the pole fix above
  (the shopper rescued once) and passes with it.
- `p68-s3` 23, `p68-s4` 11, `p68-s5` 16 PASS. `tests/p68-saves.mjs`: 128 PASS.
- `tools/p68-stage1-doors.mjs` (EMB=1): 5 PASS (the pier, tavern, Library, locksmith, embassy).
  `tools/p68-s12-gate.mjs`: 3 PASS.
- `tests/path-ends.mjs` ONLY=p68: PASS (dead ends, EDGE, PATCH, KERBPROP, LOT); its pictures are in
  `captures/paths-136/p68-s7b/` and are not committed. `tests/bank-face.mjs` ONLY=p68: 4 PASS.
- `tests/stuck-sweep.mjs` (the island and its four rooms, `captures/stuck-sweep/p68-s7b.json`): 0 trapped, 1 notch, 0 new.
  - The one notch, at (28.42, 55.33), is stage 7's own.
  - A run before the last fix found a second notch, between a hive and an orchard tree (105.6, 56.1). The hives now stand
    2 m apart, clear of the trees, and that notch is gone.
- `tests/dialogue-check.mjs`: PASS (`node tools/he-bundle.mjs` run). `tests/module-parse.mjs`: PASS.
- `tests/feedback-guard.mjs` CHAPTERS=8,10,11: VERDICT PASS (37 PASS lines, 0 FAIL).

**Pictures.** `captures/p68-s7b/sheet.jpg` shows before (`&p68s7b=old`) | after, by day. It covers:
- stage 7's viewpoints, and close-ups of the market's east and west floors, the west floor from the street, the fountain's
  cobbles, the market from above, the orchard, the bowling green, the hay meadow and the hedgerow;
- the overview from above at scale 1 (1280x720), before over after.

The pictures are made by `tools/p68-s3-shots.mjs` (cameras 40–49) and `tools/p68-s7b-sheet.py`.

**Files.**
- New:
  - `src/game/principal68s7b.js`;
  - `tests/p68-s7b.mjs`;
  - `tools/p68-s7b-sheet.py`, `p68-s7b-cost.mjs` (the parts' cost, one switch at a time), `p68-s7b-parts.mjs`.
- Changed:
  - `principal68s7.js` (the hooks, the paving, the lawns' residents);
  - `principal68s1.js` (the cover cells, the tiny shadows, the 56 m cells);
  - `principal68s2.js` (the kits folded, the stones conformed, a piece's scale);
  - `principal68.js` (the worn band, the green's turf);
  - `principal68s4.js` (the bunting poles' pinch rule);
  - `principal68s7cols.js` (`tools/p68-s7-cols.mjs`: colliders for the new kit pieces);
  - `text/principal68.js`, `text/he/principal68.js` and `he-text.js` (four names and four lines, in both languages);
  - `tests/p68-s7.mjs` (42 residents; `QS`);
  - `tools/p68-s3-shots.mjs` (cameras) and `tools/p68-s6-played.mjs` (`ONLY=`).

**Open.**
- The ground cover is cut off beyond 70 m, measured on the ground plan, where the fog begins. Beyond that, the far lawns
  show no tufts where stage 7 showed them faintly in the fog.
- The hedgerow's runs are short where stage 4's trees and stones stand in the way.
- Seen close, the bowling green's hedges read as low boxes, and the blossom trees' fallen petals as flat pink discs.
- The east floor's south row lies on the terrace bank above the quay. Seen along the bank from the east at eye level
  (`after/40`), its stones read as thin grey streaks.
  - Leaving out the stones on the bank removed that row and showed bare earth under the south stall, where stage 7 had
    paving, so it was not kept.
- The overview from 116 m is hazy: the island's fog begins at 72 m.
- The four lawn residents reuse looks already on the island.
- Frame time on a UHD 620 was not measured.
- Any other pinch points between props and walls are not swept for two residents meeting. `stuck-sweep` checks only the
  player.
- No external playtest.

