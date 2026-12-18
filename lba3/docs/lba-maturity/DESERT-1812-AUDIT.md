# DESERT-1812 phase 0: audit of Desert Island in chapter 4

18.12. An audit only: no game changes. The owner played chapter 4 and was disappointed. Things stand in random places, the island doesn't read as a whole, and it doesn't look like LBA2's Desert Island.

**The owner's rule for this island (18.12, overrides the usual ~80 %):**
- "The most important thing is that Desert Island is identical to the second game."
- "Mainly the positions, that's what bothers me."

So this audit puts positions first: where each building, landmark, path and hangout stands in LBA2, where ours stands, and the move needed. Shapes and palette come after. The one exception is the Temple of Bù entrance. Its new design at the park's head is approved and is being placed on `local/desert-1812-temple`. This audit does not design it.

## Method and evidence

- **The game:** the live chapter 4 scene, on the RTX 4060 desktop (Chromium, ANGLE D3D11), High quality, 1920×1080, a fresh profile (never the real saves). It is always day: the desert has no day/night cycle.
  - Chapter 4 is reached as `tests/chapter4.mjs` does it: flags, `nextChapter()`, `toShell()` (automated).
  - Districts were walked with real keys (`P.go`, A* over the arrow keys): 24 of 25 stops.
    - The landing pad, the NPC close-ups and the extra views were teleported. They are marked **automated runtime only**.
- **The register:** built from the live scene, not by reading code.
  - Every mesh added to the desert was recorded with its stack (placement recorder: `Batch.addM`, `mergeStatic` and `Object3D.add` hooks), then grouped into logical objects.
  - Instanced and merged pieces count as one row. Vegetation and rocks are clustered within 10 m.
  - Each row has its owner file and line.
  - Measured rules came first: float, buried, door lane, on a track, alone on open ground, crowd.
  - Then came the eye pass: pictures and labelled top-down maps of every district.
- **The original:** the comparison is against the owner's own LBA2 files (GOG `DESERT.ILE/OBL`, `SCENE.HQR`, read by the study agent).
  - Its tables are in our frame (`ours = R(275°)·original + (−4, −40)`, `DESERT_FIT`): `C:\Users\danka\dev\setup\lba2study\desert\` (`objects.csv`, `doors.csv`, `zones.csv`, `STUDY.md`, the top-down map).
  - These stay outside the repo. Nothing original is committed. The pictures in this audit are all of our game.
  - The two position maps (`00-`, `01-`) are our island with the original's positions written on it as labels.

**A correction to STUDY.md.** STUDY.md says "our Temple-Park sits round the dig (64, 28)". In the live scene it does not.
- Our park walls (29 rows, `desertold.js:545`) run at x 43.6–64.9, z −55…−85.
- Our temple door is at (49.7, −83.8).
- Both are within 1 m of the original's park (balustrade 78, door S10 at (49.7, −83.9)).

What stands on the original's racetrack is our **dig**, our **ridge temple door**, the **condenser-hall ruins** and the **gateway** (see below).

**Renamed districts** (the study rendered the bodies):
- "great hall and garden" is the **ferry harbour (S65)**.
- "standing figures" are two **small striped lighthouses**.
- "twin pillars and gateway" is the **racetrack gantry (S57)**.
- "landing pad" is the **Bald Mountain crater (S71)**, whose painted X we kept.
- "School of Magic" is the **great mask (52)** in the cemetery crater; its door S28 is in the mask.
- The "ball-topped pillars" are the park gate's **totem poles**.
- The "horned pillars" stand on the original's **double street lamps**.

## 1. Positions: ours against LBA2 (the owner's main complaint)

Pictures: `captures/desert-1812/audit/00-positions-island-ours-vs-lba2.jpg` (red = ours, blue = LBA2) and `01-positions-kesh-ours-vs-lba2.jpg`.

**What already matches (within 0–3 m), and only needs shape work:**
- the coast and the high ground (WORLD-SHAPE);
- the Temple-Park walls, gate, red-leaf tree, stall and temple door;
- the Hacienda (doors to 0.1 m, both houses within 1 m);
- the two lighthouse spots;
- the four lamp spots;
- the crane and containers on the harbour quay;
- the great mask;
- the gantry spot;
- the Pearl cave door (S113);
- the islet door (S183);
- S40's door (0.8 m);
- the Bald Mountain crater and its X.

**What is in the wrong place, largest error first:**

| # | Thing | LBA2 (our frame) | Ours | Off | Move needed |
|---|---|---|---|---|---|
| 1 | Oasis pool (S55), with torches and a log | x −80…−55, z 32…58 (centre ≈ −67, 45) | pool at (−40, −15), with the wind-pump at (−30.8, −7) | ≈ 65 m | Move the pool south-west to the original basin. Our palms are already there (−66…−73, 40…48). Free the town block it now covers. |
| 2 | Town fountain (25) on the plaza | (−49.1, −28.5) | Port Ludo front (−78.6, −1.3) | 40 m | Move it to the town plaza. |
| 3 | Racetrack (S57/58): an S-shaped walled track with kerbs | x 20…75, z 25…75; gantry (43, 26) | none. The dig rings (64, 28), the ridge temple door (35, 55.3) and the condenser ruins (12, 50) stand on it | (whole district) | Add the track. Re-site the dig. The ridge door is the temple agent's call. |
| 4 | Kesh town block, walled and paved, x −70…−35, z −45…+8 | town centre ≈ (−52, −18) | village circle centre (−50, 2), r 19 | ≈ 20 m north | Shift the town south. Its north edge is z +8; ours runs to z +21. |
| 5 | Domed house (19), golden dome; Baldino S38 door (−44.5, −4.0) at y 3.8 | (−47.8, −4.6) | the golden dome sits on Tarra's house 2 at (−50, 16). The Baldino block at (−51.4, −8.6) has no dome | 21 m | Move the dome house south to its spot. |
| 6 | Kesh houses 1, 2, 3 | none: open ground north of the town wall, z > 8 | (−64, 10), (−50, 16), (−36, 15) | 8–14 m outside the town edge | Re-site them inside the town (the S35, S36 and S39 spots), or cut them. |
| 7 | Stone L-pier from the town beach to the green/white lighthouse | x −130…−95, z −30…−15 | a wooden pier at z 4 (x −118…−91); where the L-pier should run there is an L-shaped water channel, with the two towers on sand knolls | ≈ 25 m | Build the stone L-pier and make the beach and the channel as the original. Doran and the boat move with it. |
| 8 | Ferry harbour (S65): quays round a square basin, a boat in it, a paved plaza with the yellow saucer (49) at (−47.8, −76.9) | basin x −75…−55, z −75…−45 | our pool follows the basin, but the **great hall** stands on the boat's spot (−67.8, −63.2), and the school garden and pupils stand on the saucer plaza | hall on the boat (≈ 1.5 m) | Cut or move the hall. Pave the quays. Add the saucer. Move the school group to the crater. |
| 9 | School door S28, in the great mask | (4.1, −0.2) | in a brick tower at (2.5, −17.5); the tower has no counterpart | 17 m | Put the door in the mask; cut the tower. |
| 10 | Café terrace: 2 parasol tables, 4 planters and an awning at the keyhole house | (−65.5, −4) | café at (−80.8, −5) | 15 m | Move it east to the keyhole house. |
| 11 | Flat-roofed house (21), door S35 | (−58.1, −21.1) | house 4 door (−51.9, −15.4) | 8.4 m | Move it. |
| 12 | Ticket kiosk (92) and TEMPLE PARK billboard (93) | (48.0, −42.8), (53.3, −43.6) | kiosk at (49.3, −50.2); no billboard | 7.5 m | Move the kiosk south out of the gate; add the billboard. |
| 13 | Dead red trees (59/60) | (−3.8, −19.8), (4.8, −17.9), (15.4, −10.3), (16.7, −13.6) | (−10.4, −18.7), (−10.2, −14.2); none at the second graves | 7 m | Move and add. |
| 14 | Keyhole house (20), door S39 | (−64.0, −7.7) | house 0 door (−58.9, −4.6) | 6 m | Move it. |
| 15 | Granite block house (22) with lattice gate and keyhole arch, door S36 | (−45.4, −16), door (−43.3, −18.9) | missing (our oasis pool edge is there) | — | Add it. |
| 16 | Well (75), door S127 | (49.6, −67.5) | (52.4, −66.6) | 2.8 m | Move it west. |
| 17 | Horned statues (55) ×4 and rubble pillars ×4 in the crater | (−4, −6.5), (−4.3, −2.2), (−0.8, −33.9), (4.7, −33.5); pillars (−0.7…3.5, −10.9…−29.8) | missing; our horned pair stands at the harbour rill (−60.2, −75/−70) | — | Add them in the crater. Move or cut the harbour pair. |
| 18 | Double street lamp (42) | (−49.8, −21.0) | missing | — | Add it. |
| 19 | Paths | pale winding sand paths: from the town north round Bald Mountain to the Hacienda and the park gate; an east-beach loop; a ring in the cemetery crater | straight brown tracks: Kesh east to the post, south to the gateway, north to the camp | (all) | Lay the original's paths. |
| 20 | Ground height in Kesh | plaza y 1.85; houses 0.3–3.8 | ~5.0 (NPC feet) | **3 m too high** | Lower it with the town move (this confirms the curator's open gap). |

**Ours with no counterpart in LBA2** (cut, or keep as twelve-years story pieces placed so they don't break the original's layout):
- **Story pieces, keep:**
  - the research post compound (x 26–58, z −34…−8, on open sand);
  - Ilka's camp (−10, −46), which sits in the original's barbed-wire zone (X posts, wire coils, skull signs);
  - the dig (on the racetrack: re-site);
  - the cool room and the wind-pump.
- **Cut, or re-site:**
  - Hesk's 9 flag poles;
  - the S28 brick tower;
  - the great hall;
  - the condenser-hall ruins (12, 50) (the original has a teal tent (51) at (4.1, 49.6));
  - the glider field (−60, −35), inside the original town block's south-west;
  - the "Monster room" mouth (30.3, −96.9), in the rock between the park and the Hacienda (no door there in LBA2).
- **The temple agent's call:** the ridge temple door at (35, 55.3), where the original has a racetrack arch.

**LBA2 pieces we lack (add):**
- the racetrack;
- the granite house (S36);
- the yellow saucer;
- the TEMPLE PARK billboard;
- 4 horned statues and 4 rubble pillars;
- 1 street lamp;
- the stone L-pier;
- the teal lattice panels (31) along the town's south wall (z −45) and by the park gate;
- the barbed-wire zones (X posts, coils, skull signs) north of the town and south of the crater;
- the drying racks (6);
- the red cones on the beach road.

## 2. The register (`DESERT-1812-objects.csv`)

836 rows:
- 763 logical objects from the live scan;
- 37 rows for buildings and places that the per-piece scan cannot show as one object (houses, pool, pier, hall, tower, tracks, ground);
- 36 NPCs.

The columns are: id, object, kind, file, line, x, z (local; world x = x + 3400), y_bottom, ground, size_m, district, verdict, reason, basis and code_hint.

| Verdict | Scanned objects | Buildings / places | NPCs |
|---|---|---|---|
| keep | 725 | 4 | 26 |
| move | 24 | 19 | 10 |
| cut | 3 | 10 | — |
| add | — | 4 | — |
| float/sunk | 11 | — | — |

**What the counts mean.** The measured rules alone find almost nothing wrong, because pieces sit well on the ground. The owner's complaint is about **where whole places are**, and that shows up only in the building/place rows and the positions table above.

The float/sunk rows:
- the 8 tents at the camp and the post float 17 cm (`desertdress.js:204`);
- the sand-yacht's 3 wheels sink 15–17 cm into the ground (`desert.js:1941`).

**Top 10 to cut or move (largest effect on likeness):**
1. The oasis pool and the wind-pump: move ≈ 65 m to the original pool.
2. The town fountain: move 40 m to the plaza.
3. Kesh houses 1, 2 and 3: re-site them inside the town block (house 2 carries the dome: 21 m).
4. The great hall: cut it (it stands on the harbour boat).
5. The wooden pier: replace it with the stone L-pier.
6. The S28 tower: cut it; put the door in the mask.
7. The dig rings: move them off the racetrack.
8. Hesk's 9 flag poles: cut them.
9. The café terrace: move it 15 m east.
10. The park's cross fence at z −71 across the gate–well–door axis, and the goods inside the gate: open the axis and move the goods to the stall.

## 3. District by district (positions, then the 3 biggest changes)

Each district names the LBA2 scene section. The "shape/palette" notes come after positions on purpose.

**Pier and Port Ludo front (S60 beach)**
- *Positions:*
  - the pier is ~25 m north of the original's stone L-pier;
  - the café is 15 m west of its terrace;
  - the fountain is 40 m from its plaza.
- *What the original has that we lack:* the L-pier joining the town beach to the green/white lighthouse; an orange sand beach at (−80…−55, −15…+5); red cones on the beach road; café parasols in front of a mauve keyhole house.
- *What we have that doesn't belong:* a wooden pier at z 4; the café and fountain square at x −80.
- **3 biggest:** (1) the L-pier; (2) the café to the keyhole house; (3) the fountain to the plaza.

**Kesh town (S60)**
- *Positions:*
  - the whole village is ≈ 20 m north;
  - 3 of our 5 houses stand outside the original's town;
  - the dome is 21 m off;
  - the ground is 3 m high.
- *What the original has that we lack:* a walled, paved town block with five houses whose doors match our interiors (S35, S36, S38, S39, S40). The domed house has a golden ribbed dome over mauve walls with red-and-white striped cornices. There are teal lattice panels, keyhole arches with teal lattice frames, the fountain plaza in the south and teal-capped bollards.
- *What we have that doesn't belong:* grey brick crenellated boxes; a large bare round plaza; mixed awnings (picture `w03`, `w04`); the oasis pool in the south half of the town.
- **3 biggest:** (1) move the town south onto its block, with the houses on their door spots; (2) lower the ground 3 m; (3) the original's house shapes and palette.
  - The palette is mauve stone with teal trim and a gold dome, not grey brick.
  - This settles the curator's "peach" against MAP-ORIG's "grey": the walls are mauve-pink, the trims teal, the paving grey.

**Oasis (S55)**
- *Positions:* the original pool is at (−67, 45), on the south shore; ours is at (−40, −15), inside the town.
- *What the original has that we lack:* the pool with torches and a log at (−66, 36), agaves and cacti.
- *What we have that doesn't belong:* a pool and a wind-pump on the original town's site.
- **3 biggest:** (1) move the pool; (2) move the pump with it (or cut it); (3) put the granite house S36 where the pool is now.

**Ferry harbour (S65)**, formerly "great hall and garden"
- *Positions:* our pool follows the basin (good). The hall stands on the boat. The school garden and pupils stand on the saucer plaza.
- *What the original has that we lack:* grey quays all round the basin; the boat; the yellow saucer; crates; teal railings along z −45.
- *What we have that doesn't belong:* the brick great hall, its garden and the school group.
- **3 biggest:** (1) cut or move the hall; (2) pave the quays and add the saucer; (3) move the school group to the crater.

**Cemetery crater and the School mask (S61)**
- *Positions:* the mask is right (4, 1). The S28 door is 17 m off, in an extra tower. The red trees are 7 m west.
- *What the original has that we lack:* the door in the mask; 4 horned statues; rubble pillars with mossy rocks; mossy walls; 4 thin dead red trees; a lantern; two stone tubs in front of the mask.
- *What we have that doesn't belong:* the S28 brick tower; two SCHOOL OF MAGIC signs at the graves wall; chunky red blob trees.
- **3 biggest:** (1) put the door in the mask and cut the tower; (2) add the statues and pillars; (3) re-site the trees and signs.
- The second graves group (16–18, −14) is at the original's spot: keep it, and add its two red trees.

**Bald Mountain crater (S71)**, formerly "landing pad and Esmer base"
- *Positions:* right. The painted X is at (−13, −80).
- Our Esmer base on top is a twelve-years addition; keep it.
- **3 biggest:** none of them positions. Bù's monks dunya and tobi on the crater top read fine.

**Temple-Park (S67) and the Temple of Bù entrance**
- *Positions:* the walls, gate, tree, stall and door are all within 1 m. The well is 2.8 m off. The kiosk is 7.5 m off.
- *The owner's complaint about the entrance:* in the original, the way in is the head of the park's long axis: gate (51–56, −54) → well square (49.6, −67.5) → palm (49.5, −74.4) → a cave mouth with a carved block over it at (49.7, −83.9), at the foot of the rock that closes the park.
  - Ours keeps the coordinates. But a cross fence at z −71 runs across the axis, and the door is a small brick doorway, so it reads as a door in the corner.
  - The temple agent is rebuilding it at the park head (approved). This audit only reports it.
- *What the original has that we lack:* white stone balustrade walls on a plinth (ours are brown wooden rails); grass beds with brown dirt paths (ours is bare sand); carved totem poles with white ball tops at the gate (ours are pillars with black balls); teal lattice panels by the gate; the billboard.
- **3 biggest:** (1) open the axis (the cross fence and the goods on it); (2) the balustrade walls and grass beds; (3) the kiosk 7.5 m south, the billboard, the well 2.8 m west.

**Racetrack (S57/58)**, our gateway, dig, ridge door and ruins
- *Positions:* our gateway pillars are on the gantry spot (1.6 m). Everything else here is ours on top of a missing racetrack.
- *What the original has that we lack:* the S-shaped walled track with red/white kerbs; the gantry (a 9 m grey stone beam on red posts); an orange/teal arch at 12.6 m on two orange rocks; TEMPLE PARK advertising boards at (21, 53) and (51, 36).
- *What we have that doesn't belong:* the dig's palisade rings on the track's north bend; the temple's ridge door at the arch; the condenser ruins; crates on open sand (picture `w13`).
- **3 biggest:** (1) add the track; (2) re-site the dig (a story piece) off the track; (3) reshape the gateway as the gantry.

**Research post and bore, and Ilka's camp** (no original counterpart)
- Both are story pieces.
- The post sits on open sand between the crater and the park.
- The camp sits in the original's barbed-wire zone; a few of its posts and coils could stay around it.
- **3 biggest:** (1) keep both compact; (2) move Ilka's gear into the camp; (3) the tents float 17 cm.

**Lighthouses and the L-pier (S59/S60)**, formerly "standing figures"
- *Positions:* both towers are right (0.1 m). The pier that joins them is missing, and they stand on sand knolls across a water channel.
- Twinsen wades to reach them: picture `x-figure-knoll`.
- **3 biggest:** (1) the L-pier; (2) reshape them as striped lighthouses (green/white and red/white, teal cap); (3) the beach and channel as in the original.

**Hacienda (S72)**
- *Positions:* right. The original also has the telescope on the roof (y 5.4) and a door zone there, so the wise man on the roof is right.
- *What we have that doesn't belong:* two horned pillars, which stand on the original's street lamp spots.
- **3 biggest:** (1) the lamps; (2) the mauve walls with teal coping; (3) the planter.

**NW cliffs, the Pearl cave, the islet and the east beaches**
- *Positions:* the doors are right. The bell deck at (−127.7, −67) matches the original's wooden deck with torches and barrels (−126…−122, −67).
- The east half is bare in both. The original has a pale path loop there; ours has none.

## 4. NPC spots in chapter 4

Pictures: `npc-sheet-1..4.jpg`. These are teleported close-ups (automated runtime only). 36 NPCs; none stands inside a collider.

The original's actor positions for the exterior scenes are not in the study yet (only the temple's guard at (48.7, −82.0)). So the judgement is by the place each NPC belongs to:
- **Move with their place:**
  - Tarra (house 2, no counterpart);
  - oni (the great hall);
  - the school master and 3 pupils (harbour plaza: they belong to the crater and the mask);
  - Doran (the wooden pier: he moves to the L-pier);
  - pl_cafe, pl_trader and pl_fitter (the café, 15 m off).
- **Fine:**
  - Hesk and Tamu at the yacht;
  - Ilka at her camp;
  - the guard and Dallan at the post gate;
  - the dig crew round the post and the dig;
  - the Kesh traders at their stalls and doors;
  - Bù's two monks on the crater top;
  - the wise man on the Hacienda roof.
- **Reads isolated:** dg_rod, alone on open sand east of the dig.

## 5. Unfinished list

- **Bare patches:**
  - the round Kesh plaza (large and empty grey tiles);
  - the park's interior (sand where the original has grass beds);
  - the east half of the island;
  - the dunes between the camp and the post.
- **Flat walls:** the S28 tower's front; the grey brick house boxes (one tile repeated, with no cornice band or trim).
- **Path ends:** the brown tracks end in open sand at the camp, at the gateway, and at the post's east side.
- **Placeholder looks:**
  - the "standing figures" (dome-cap columns where lighthouses belong);
  - the horned pillars (where lamps belong);
  - chunky red blob trees;
  - the Temple door (being rebuilt).
- **Cut-off places:** the two lighthouses on knolls across water; the ridge door on the racetrack ridge, far from the park.
- **Clashing textures:** red-and-white, blue-and-white and teal awnings side by side in Kesh; brown wooden park rails against white-stone LBA2 memory.
- **Signs with no reason:**
  - two SCHOOL OF MAGIC signs at a graveyard;
  - a TRACK TO THE DIG sign on the racetrack gantry;
  - Hesk's lone red flags.
- **Quest places that look like boxes:** the S28 tower (a dark brick block); the research post cabins (teal boxes; acceptable as the Project's look).

## 6. Proposed rebuild list (positions first, largest position error first)

Sizes: S ≈ half a day, M ≈ 1–2 days, L ≈ 3–5 days, XL ≈ a week or more.

1. **Kesh town onto its block** (XL).
   - Shift the town ≈ 20 m south to x −70…−35, z −45…+8, with a wall and paving.
   - Put the five houses on the original's door spots (S35, S36, S38 with the gold dome, S39, S40) and re-site houses 1–3.
   - Lower the ground 3 m.
   - The fountain goes on the plaza (−49, −28); the café terrace to the keyhole house (−65.5, −4).
   - The glider field leaves the block.
2. **Oasis pool to the south shore** (L).
   - Move it ≈ 65 m to (−80…−55, 32…58), with its torches and log, and with the pump (or cut the pump).
3. **Racetrack** (L).
   - Add the S-track (x 20…75, z 25…75) and the gantry.
   - Re-site the dig and the condenser ruins off it (where the story allows).
   - The ridge door is the temple agent's call.
4. **Stone L-pier and the lighthouses** (M).
   - Build the pier from the beach to (−117.8, −31.9), with the red tower at (−83.3, −31.9). Remove the wooden pier at z 4.
   - Make the channel and the knolls as in the original. Doran and the boat move.
5. **Ferry harbour** (M).
   - Remove the great hall from the boat's spot; quays round the basin; the boat; the saucer at (−47.8, −76.9).
   - Move the school group to the crater.
6. **Cemetery crater and the School** (M).
   - The S28 door goes in the mask; cut the tower.
   - Add the 4 horned statues, 4 rubble pillars and mossy walls; move the dead red trees ~7 m east and add 2.
   - One sign at the mask.
7. **Paths** (M). Lay the pale winding paths as the original and remove the straight brown tracks.
8. **Temple-Park details** (S; the entrance itself is the temple agent's):
   - open the axis;
   - kiosk 7.5 m south;
   - billboard;
   - well 2.8 m west;
   - goods off the axis.
9. **Cut what has no counterpart** (S): Hesk's poles; crates on open sand; Ilka's gear into the camp; the Monster room mouth reviewed.
10. **Shapes and palette, after positions** (L in total):
    - mauve stone with teal trim and striped cornices for the town and the Hacienda;
    - lighthouses;
    - double street lamps;
    - totem poles;
    - the gantry;
    - white balustrades;
    - grass beds in the park;
    - thin red trees.
    - Our own models throughout. Calm textures, never flat colour.
11. **Measured fixes** (S): the tents float 17 cm; the yacht wheels sink 16 cm.

## Pictures

All are in `lba3/captures/desert-1812/audit/`:
- `00-`, `01-`: position maps;
- `02-` to `06-`: top-down maps of districts with row ids;
- `w01…w25`: the walk by keys;
- `x-*`: extra views (teleported);
- `npc-sheet-1..4`: the NPCs.
