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

New flags only (`p68_met`, `p68_shelter`, `p68_told`); old saves have none. Every line is in English with its Hebrew
(`text/principal68.js`, `text/he/principal68.js`), for the narrative workers' review.

**Proposal:** chapter 8 needs a line that sends Twinsen over (Zoé or Doran on Citadel: "Doran's boats took some of
them to Principal Island"). It was not written here, so the main story is untouched.
