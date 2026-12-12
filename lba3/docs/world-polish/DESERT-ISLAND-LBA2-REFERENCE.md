# LBA3: The Awakening — Rebuild Desert Island from the LBA2 reference

**Claude Code implementation brief · 12 December 2026**

**Your task:** Fix the existing Desert Island region in the current LBA3 checkout. Implement and test the changes in the same session, rather than returning a design plan. Make it recognizable as **White Leaf Desert / Desert Island on Twinsun**, twelve years later. Preserve LBA3’s plot, working quests, English text, and art direction. The goal is to restore the island’s geography and how it plays, not replay LBA2.

## 1. What was checked

- **Original visuals:** I inspected actual LBA2 screenshots and the close-up Holomap in [Grisz’s reference, pp. 7–9, 16 and 19](https://moonbase.kaziq.net/inne/solucja_lba2_by_grisz_v1.1.pdf#page=16). Use [p. 16](https://moonbase.kaziq.net/inne/solucja_lba2_by_grisz_v1.1.pdf#page=16) as your first overview: the built-up waterfront is at the near edge of that view, sandy ridges and rock masses fill the interior, and there is a separate small rocky island offshore. **Near/far in that image is not south/north.** Use [p. 8](https://moonbase.kaziq.net/inne/solucja_lba2_by_grisz_v1.1.pdf#page=8) for Port-Ludo, cliff relief and the park entrance; [p. 9](https://moonbase.kaziq.net/inne/solucja_lba2_by_grisz_v1.1.pdf#page=9) for the cemetery approach, dock and dunes; [p. 19](https://moonbase.kaziq.net/inne/solucja_lba2_by_grisz_v1.1.pdf#page=19) for the bell peninsula and the Pearl cave approach. The [RetroOnline link](https://retroonline.net/DOSX/Little%20Big%20Adventure%202) is the user’s reference; its playable instance was not used for this brief.
- **Engine and scene data:** I cross-checked the [classic port scene index](https://github.com/LBALab/lba2-classic-community/blob/main/docs/SCENES.md#white-leaf-desert), the remake’s pinned [scene-to-section mapping](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/src/game/scenery/island/data/sceneMapping.ts), and the per-scene actor/zone metadata linked below. Those names are community labels, not a verified dump of all trigger boxes or a metric survey. Do not treat a named zone, a camera zone, or a static mesh as proof that the route is open in every story state.
- **Scope:** I did not run the current LBA3 checkout or extract the retail LBA2 terrain. Exact coordinates, facing angles, trigger extents, heights and walk times are **unverified**. Section index is not compass direction. LBA2 IDs below are reference IDs, never LBA3 save IDs.

## 2. The island to build

| District | LBA2 evidence and spatial role | Required effect in LBA3 |
|---|---|---|
| **Port-Ludo and town square** | [60](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_60.json) groups the square, fountain, pétanque, ferry references, shop, ticket office and Baldino door. [65](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_65.json) has the ferry door, road to the square and a landing zone. Screens show hard-edged stone quays and paving, sea wall, warm ground, palms and small occupied buildings. | Give the normal arrival a legible way from quay to square. Keep a real waterfront edge and town-side exit; the port must not be a generic beach spawn. Put the working local services on the town streets. Keep ferry and former Esmer landing functions distinguishable even if they share a sector. |
| **Baldino’s house** | Scene 38 opens to the town-square group; its metadata includes a ladder, telescope and workshop furnishings. Scene 60 names his entrance and a concealed spacecraft zone. The screenshot shows a house tucked against irregular rock and reached from paving. | Keep the canonical house/workshop route off town if the checkout distinguishes the two. Preserve any working Baldino quest or existing workshop interior. Convey a working inventor’s space with a specific entrance and grounded silhouette, not another shed in the dunes. Do not resurrect the 1997 spacecraft storyline. |
| **Cemetery and School of Magic** | Exterior 61; school approach/entrance 28, classroom/reception area 27, training 33. The screenshot and the [recorded route](https://magicball.net/lba2/hints/speedrun-walkthrough/) support a discreet approach beside two reddish trees and cliffs. The school is discovered through the cemetery, not a standalone tower on the town square. | Keep the approach visually distinct from the dunes. In the story state when entry is allowed, make the side route readable at player height. If an old entrance is closed, show that it is closed and give the intended approach a physical clue. Put any active progression gate in the actual quest state. Do not reintroduce tuition, tests or rewards unless LBA3 already uses them. |
| **Dunes, camel/oasis, racetrack and Balsam jump** | Scenes 55–58 and 62; [62](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_62.json) separates the track/temple/graveyard exits, the springboard and distinct elevated parts of the Balsam rock. Stock-car access to the plant is historic gameplay, not a new LBA3 requirement. | Keep rolling pale dunes, darker steep rock and a clear height contrast between roads, ordinary slopes and the jump destination. The scenic jump is supplemental unless current canon needs it. A race or alternate traverse must not bypass a story gate accidentally or block the only route to a required landmark. |
| **Temple Park and Temple of Bù** | Approach sectors 63/68, park 67; interiors 10 and 11; secret rooms 127 and 12 (former Esmer base, behind a separate controlled connection). [67’s data](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_67.json) distinguishes the park entrance, ticket seller, duck stand, well, and temple access. Screens show a defined forecourt, gate and rocks. | Make the park above and temple below feel like two layers of the **same place**. Keep the well/access in the right district with a credible descent and return. Preserve any LBA3 excavation, closure or reuse in the forecourt. A camera cut or loading screen cannot substitute for a missing physical approach. |
| **Hacienda del Monte-Pelado** | Exterior 72; rooms 24/29 and baths 25/30, with a historical hidden branch 32 toward the base. [72’s data](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_72.json) separates doors, roof opening, telescope, courtyard and the route toward the little island. | Keep a distinct courtyard-and-roof complex with legible entry on the far side of the inland network, and a deliberate outlook toward the offshore rock. Keep optional entrances optional; if a roof or bath route is sealed now, make its state clear and don’t strand a player inside. |
| **Bell, turtle and Pearl cave** | [64](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_64.json) is the bell shore and board end; 69 is the Pearl-cave vicinity and 113 its shell chamber. The captured route uses the bell and a turtle crossing; the cave is cut into a rocky waterfront. | Preserve it as a separate, recognizable coastal route. If playable in current LBA3 canon, verify call/boat state, crossings and return; otherwise keep the shore/cave context and an honest visible closure. Do not turn it into either the civil ferry or the Protective Spell islet. |
| **Offshore islet and Protective Spell cave** | [73](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/www/metadata/lba2/scene_73.json) is the island opposite the Hacienda; caves 183 and 184. LBA2 screenshots show a separate rock landform, narrow sandy foothold, open water and a low cave mouth. | Keep a visible water gap and plausible access under LBA3 rules. Do not connect it to the mainland by a decorative sand bridge or merge its entrance with the Pearl cave. If visited, check save/reload and retreat from both sides. |

**Important:** Desert’s lighthouse sector is **59**. The famous scene where the Weather Wizard clears the storm at the lighthouse belongs to **Citadel Island** ([original synopsis](https://lba2.magicball.net/lba2/SYNOPSIE.HTM), Citadel lighthouse cube 46). Do not move the opening storm scene or the Weather Wizard’s tent to Desert Island.

### Walkable structure, not a coordinate map

```text
ferry / quay ── stone streets / square ── Baldino + ticket office + local shops
       │                     ├── cemetery / two-tree approach ── School
       │                     └── headland / dunes ── racetrack & Balsam rock
       │                                         └── Temple Park ── Temple below
       │                                                     └── Hacienda / outlook
       └── bell shore ⇢ water crossing ⇢ Pearl cave    offshore rock ⇢ Protection cave
```

This diagram groups player routes; it does not assert every shortest path, direction, bidirectional trigger, or whether a route is unlocked. No invisible wall across a valid road. No walkable sea crossing unless current canon explicitly builds one. Do not add a teleport between landmarks merely to pass a test.

For precise lookup, **section index → exterior cube** in the pinned remake source:

| Section | Cube | Location hint |
|---:|---:|---|
| 0 | 59 | Lighthouse vicinity |
| 1 | 64 | Bell shore |
| 2 | 69 | Pearl cave vicinity |
| 3 | 55 | Dino-Fly / headland |
| 4 | 60 | Town square / Baldino |
| 5 | 65 | Ferry / Esmer landing sector |
| 6 | 70 | Landing-zone outskirts |
| 7 | 56 | Camel / oasis approach |
| 8 | 61 | Cemetery / School of Magic |
| 9 | 66 | Bald Mountain / central dunes |
| 10 | 71 | Bald Mountain approach |
| 11 | 57 | Von Kournil track |
| 12 | 62 | Jump / Balsam rock |
| 13 | 67 | Temple Park |
| 14 | 72 | Hacienda exterior |
| 15 | 58 | Track outskirts |
| 16 | 63 | Temple approach |
| 17 | 68 | Behind Temple Park |
| 18 | 73 | Offshore islet |

## 3. Implement on the current branch

1. **Find the runtime first.** Record commit and game build; open the normal entry point, take the story route to Desert Island, and collect a debug overhead capture plus comparable gameplay views. Find the active region registry, terrain/collision, portals, quest flags, save adapter, map labels and tests. Older project material calls the region `desert` (build 292) and refers to `src/main.js`, `src/engine/terrain.js` and `water260.js`. Treat these as search leads, not promises about the current checkout. Reproduce the reported problems before labeling anything broken. Preserve unrelated working-tree changes.
2. **Make an anchor sheet before moving décor.** Match at least quay, square, Baldino door, cemetery side path, school door, track/springboard, park gate, well, Hacienda courtyard, bell board, Pearl mouth and offshore cave. Record original evidence, current coordinates/heading, new coordinates/heading, elevation, traversable links, and any quest gate. Use one island-local orientation/scale, not independent rotations or offsets per landmark. Tune scale by comparing routes and silhouettes and testing actual walk time, vehicle turning and jump distance. Do not claim meter-perfect fidelity from a perspective screenshot.
3. **If licensed retail LBA2 files are already available**, refine the anchor sheet before fixing coastline or portal positions. Use `DESERT.ILE/.OBL` to corroborate terrain and static placements; use `SCENE.HQR` for scene-local anchors, zones and exits. The [classic port format notes](https://github.com/LBALab/lba2-classic-community/blob/main/docs/SCRIPTS.md#where-the-scripts-are) document cube N at HQR entry N+1, the scene header’s tile coordinates and hero spawn. The remake’s [IslandLayout reader](https://github.com/LBALab/lba2remake/blob/db54f5de071354939a8b02e71e47c53343ab6ee5/src/game/scenery/island/IslandLayout.ts) shows the independent 16×16 terrain placement table in ILE entry 0 and its transform. Capture reference views in a disposable save using [the classic port console](https://github.com/LBALab/lba2-classic-community/blob/main/docs/CONSOLE.md) (`cube`, `status`); debug warps are for inspection only, not proof of natural access. Derive only the minimum spatial reference needed. Do not copy original meshes, textures, sounds, scripts or other unlicensed assets into the project. If the data is absent, proceed with the corroborated topology and captures above; label metric fidelity as unverified.
4. **Build in dependency order.** Coastline, offshore silhouettes and walkable grades → roads, retaining edges and crossings → landmark footprints and doors → quest portals, signs and state-aware prompts → dressing. Keep sandy dunes and pale, layered cliffs; save greenery for patches around people, courtyards and the cemetery. Use warm stone paving, where supported by reference, and let the coast reveal itself through gaps. Preserve the hand-painted style; don’t replace it with a photoreal desert or fill every slope with props.
5. **Protect the sequel.** Keep the desert pump, established excavation/transport changes and existing Baldino/Vesk beats when verified in the checkout. Historical spaces can have a new use: keep the shell, the route and the recognizable threshold before swapping its purpose. Keep saves, chapter gates, actors and quest/item IDs stable. If a location moves, ensure existing old saves reload on validated ground near the matching landmark without granting rewards or resetting progress. Reuse current journal, map and hint systems. Give a direction via sightline/sign at a junction; do not reveal the local puzzle or put a permanent marker on every prop.
6. **Keep the island within the rendering budget.** Reuse existing terrain, water and static batching. Keep low-cost silhouettes for distant landmarks and the offshore rock; keep interior geometry unloaded when not needed. Avoid extra dynamic lights, extra water passes or globally reducing render resolution to pay for the new island. Measure on the same camera, window and preset before and after. Report real GPU versus software rendering separately.

## 4. Acceptance tests — do these before reporting completion

| Test | Pass condition |
|---|---|
| **Arrival and orientation** | Reach the island through the normal chapter path. From arrival, walk to square, then Baldino’s door and back to the quay without debug warp. Record both directions at gameplay camera height; confirm the next leg is identifiable without a floating arrow. |
| **Cemetery and school** | Walk the allowed route, enter and exit the school, and reload from both sides. Check both locked and unlocked story states where they exist. No fallback that drops the player into town or strands them behind a locked gate. |
| **Inland and return routes** | From square reach park gate, then the temple entrance and Hacienda by intended paths. Verify the active entrances and return locations; any phase lock remains intact. If drivable, run the existing race/jump route and recovery after a miss. |
| **Two separate offshore destinations** | Confirm the two cave/passage identifiers and visual landmarks cannot be confused. If traversal is enabled, test embark, arrival, failed crossing/recovery and return. If closed in canon, confirm the approach and closure work without an interact prompt that promises entry. |
| **Rendering and boundaries** | Capture same-position before/after views at quay, cemetery approach, dune crest, park gate, Hacienda outlook and bell shore. Check cliff/water seams, camera clipping, colliders under doors and shore, correct occlusion and no floating props. |
| **Save and quest regressions** | Load one save before arrival and an existing in-region save; complete the local main quest segment and leave normally. Verify no duplicated items/NPCs, no re-triggered completed scene, persistence after re-entry and no changed progression elsewhere. |
| **Frame pacing** | Compare baseline vs patched in Balanced on identical routes: first load separately, then after control returns during walking and camera rotation. Log median/p95 frame time, count of frames over 33 ms, draw calls and environment. Aim for no material regression; don’t claim 60 FPS or UHD 620 validation without that hardware. |

**Return:** the patch, an annotated overhead shot showing the route/landmark IDs (no need to ship a debug view), before/after gameplay captures, saved test results and a brief list of what remains unverified. Keep the work limited to the island and necessary integration. Don’t ask Dan to play the demo to find out whether the patch works. If no human playtester is available, say which checks were scripted or visually inspected and leave player comprehension marked untested.

