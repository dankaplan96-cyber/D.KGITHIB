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

**A correction to STUDY.md.** STUDY.md's table "Reading the original's places against ours" takes our positions from old docs (desert-anchors.py), not from the running game. It says our Temple-Park sits round the dig (64, 28), the School's mask is at the crane (−69, −73) and the kiosk is at (38.4, 29.4). The live chapter 4 scene says otherwise:
- the mask is at (4.1, 2.9) with the School door at (4.1, −0.2);
- the kiosk is at (49.3, −50.2);
- the park is as follows.
- Our park walls (29 rows, `desertold.js:545`) run at x 43.6–64.9, z −55…−85.
- Our temple door is at (49.7, −83.8).
- Both are within 1 m of the original's park (balustrade 78, door S10 at (49.7, −83.9)).

What stands on the original's racetrack is our **dig**, our **ridge temple door**, the **condenser-hall ruins** and the **gateway** (see below).

**Renamed districts** (the study rendered the bodies):
- "great hall and garden" is the **ferry harbour (S65)**.
- "standing figures" are two **small striped lighthouses**.
- "twin pillars and gateway" is the **racetrack gantry (S57)**.
- "landing pad" is the **Bald Mountain crater (S71)**, whose painted X we kept.
- "School of Magic" is the **great mask (52)** in the cemetery crater; its door S28 is in the mask's chin.
  - Ours already has both there: the mask at (4.1, 2.9) and the door zone at (4.1, −0.2).
  - The "School's face" at the harbour (−69, −73) was our old mask. Since 15.11 it has been a plain dormitory wall, and it stands on the original's cargo crane (43).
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
- the containers on the harbour quay;
- the great mask and the School door S28 in it (0 m);
- the Bald Mountain mesa (flat top at 9.5 m; ours ≈ 10.5);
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
| 7 | Dark rock L-breakwater from the town's west beach out to x ≈ −130, then north to the green/white lighthouse at its tip. The red/white tower is at the harbour's south-west quay corner. | x −130…−95, z −30…−15 | a wooden pier at z 4 (x −118…−91); where the breakwater should run there is an L-shaped water channel, with the two towers on sand knolls | ≈ 25 m | Build the breakwater and the quay corner, and make the beach and the channel as in the original. Doran and the boat move with it. |
| 8 | Ferry harbour (S65): cobbled quays round a square basin; a boat (48) in it; a crane (43) on the quay; a plaza with the yellow saucer (49) at (−47.8, −76.9) | basin x −75…−55, z −75…−48 | our pool follows the basin. But the **great hall** stands on the boat's spot (−67.8, −63.2); our dormitory wall (the old School face, 8.5–10 m) stands on the crane's spot (−69, −73); the school garden and pupils stand on the saucer plaza | on the spot (≈ 1.5 m) | Cut or move the hall and the wall. Add the boat, the crane and the saucer. Pave the quays. |
| 9 | Cemetery crater (S61): only graves, statues, pillars and gates inside | crater x −20…+20, z −38…+4 | our crew bunkhouse tower (interior id "s28", door (2.5, −17.5)) stands in the crater; the original has no building there. The School door itself is right, in the mask at (4.1, −0.2). | — | Re-site or cut the tower (open decision 3). |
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
| 20 | Ground under our flats (STUDY, sampled every 1 m) | original town paving y ≈ 1.9, Baldino terrace 3.8, orange beach ≈ 0.4 | our flats at 5.0 m | see the table below | Lower them with the town move. This confirms the curator's open gap. |

**Our flats against the original ground** (from the study; ours minus the original's mean under the flat):

| Our flat | Centre, r | Ours | Original mean (min–max) | Off |
|---|---|---|---|---|
| Kesh west (the original's orange beach and café) | (−70, −6) r 9 | 5.0 | 0.37 (0.14–2.84) | **+4.6 m** |
| Pier road | (−84, 4) r 6 | 5.0 | 2.59 (0–6.54) | **+2.4 m** |
| Ilka camp | (−10, −46) r 12 | 3.0 | 1.05 (0–3.67) | **+2.0 m** |
| The dig (cuts the racetrack plateau) | (64, 28) r 24 | 5.0 | 3.26 (0–8.27) | **+1.7 m** |
| Kesh north / oasis | (−40, −15) r 14 | 5.0 | 3.41 (1.71–7.39) | **+1.6 m** |
| Kesh plain | (−50, 2) r 22 | 5.0 | 3.50 (0.15–7.96) | **+1.5 m** |
| Research post pad | x 26…58, z −34…−8 | 1.6 | 2.88 (0.28–7.52) | **−1.3 m** |
| Hesk's board | (−21.6, 15.2) r 5 | 5.0 | 5.77 | **−0.8 m** |
| Condenser hall | (12, 50) r 12 | 1.6 | 1.93 (0–10.17) | −0.3 m, but it cuts a 10 m rock |
| Pump, glider field | | | | +0.2 m (fine) |

The flat Kesh at one level also erases the original's two-level town (paving at 1.9 m, the Baldino terrace at 3.8 m).

**Ours with no counterpart in LBA2** (cut, or keep as twelve-years story pieces placed so they don't break the original's layout):
- **Story pieces, keep:**
  - the research post compound (x 26–58, z −34…−8, on open sand);
  - Ilka's camp (−10, −46), which sits in the original's barbed-wire zone (X posts, wire coils, skull signs);
  - the dig (on the racetrack: re-site);
  - the cool room and the wind-pump.
- **Cut, or re-site:**
  - Hesk's 9 flag poles;
  - the crew bunkhouse tower in the crater (interior id "s28");
  - the dormitory wall on the crane's spot;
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
- the dark rock L-breakwater;
- the boat and the cargo crane in the harbour;
- the teal lattice panels (31) along the town's south wall (z −45) and by the park gate;
- the barbed-wire zones (X posts, coils, skull signs) north of the town and south of the crater;
- the drying racks (6);
- the red cones on the beach road.

## 2. The register (`DESERT-1812-objects.csv`)

840 rows:
- 763 logical objects from the live scan;
- 41 rows for buildings and places that the per-piece scan cannot show as one object (houses, pool, pier, hall, tower, wall, tracks, ground);
- 36 NPCs.

The columns are: id, object, kind, file, line, x, z (local; world x = x + 3400), y_bottom, ground, size_m, district, verdict, reason, basis and code_hint.

| Verdict | Scanned objects | Buildings / places | NPCs |
|---|---|---|---|
| keep | 725 | 4 | 26 |
| move | 24 | 21 | 10 |
| cut | 3 | 10 | — |
| add | — | 6 | — |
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
5. The wooden pier: replace it with the dark rock L-breakwater.
6. The crew bunkhouse tower in the crater and the dormitory wall on the crane's spot: cut or re-site (the School door is already in the mask).
7. The dig rings: move them off the racetrack.
8. Hesk's 9 flag poles: cut them.
9. The café terrace: move it 15 m east.
10. The park's cross fence at z −71 across the gate–well–door axis, and the goods inside the gate: open the axis and move the goods to the stall.

## 3. District by district (positions, then the 3 biggest changes)

Each district names the LBA2 scene section. The "shape/palette" notes come after positions on purpose.

**Pier and Port Ludo front (S60 beach)**
- *Positions:*
  - the pier is ~25 m north of the original's dark rock L-breakwater, and the pier road is 2.4 m too high;
  - the café is 15 m west of its terrace;
  - the fountain is 40 m from its plaza.
- *What the original has that we lack:* the L-breakwater from the town beach to the green/white lighthouse at its tip; an orange sand beach at (−80…−55, −15…+5); red cones on the beach road; café parasols in front of a mauve keyhole house.
- *What we have that doesn't belong:* a wooden pier at z 4; the café and fountain square at x −80.
- **3 biggest:** (1) the L-breakwater; (2) the café to the keyhole house, with its ground down 4.6 m to the beach; (3) the fountain to the plaza.

**Kesh town (S60)**
- *Positions:*
  - the whole village is ≈ 20 m north;
  - 3 of our 5 houses stand outside the original's town;
  - the dome is 21 m off;
  - the ground is 3 m high.
- *What the original has that we lack:* a walled, paved town block with five houses whose doors match our interiors (S35, S36, S38, S39, S40). The domed house has a golden ribbed dome over mauve walls with red-and-white striped cornices. There are teal lattice panels, keyhole arches with teal lattice frames, the fountain plaza in the south and teal-capped bollards.
- *What we have that doesn't belong:* grey brick crenellated boxes; a large bare round plaza; mixed awnings (picture `w03`, `w04`); the oasis pool in the south half of the town.
- **3 biggest:** (1) move the town south onto its block, with the houses on their door spots; (2) bring the ground back to the original (Kesh plain +1.5 m, west +4.6 m, north +1.6 m) with the paving at 1.9 m and the Baldino terrace at 3.8 m; (3) the original's house shapes and palette.
  - The palette is mauve stone with teal trim and a gold dome, not grey brick.
  - This settles the curator's "peach" against MAP-ORIG's "grey": the walls are mauve-pink, the trims teal, the paving grey.

**Oasis (S55)**
- *Positions:* the original pool is at (−67, 45), on the south shore; ours is at (−40, −15), inside the town.
- *What the original has that we lack:* the pool with torches and a log at (−66, 36), agaves and cacti.
- *What we have that doesn't belong:* a pool and a wind-pump on the original town's site.
- **3 biggest:** (1) move the pool; (2) move the pump with it (or cut it); (3) put the granite house S36 where the pool is now.

**Ferry harbour (S65)**, formerly "great hall and garden"
- *Positions:* our pool follows the basin (good). The hall stands on the boat. The dormitory wall (our old School face, 8.5–10 m) stands on the cargo crane. The school garden and pupils stand on the saucer plaza.
- *What the original has that we lack:* cobbled quays all round the basin, with a flat grey concrete apron to the west; the boat; the teal cargo crane (8.6 m) among the containers; the yellow saucer; crates; teal railings along z −45.
- *What we have that doesn't belong:* the brick great hall, the dormitory wall, the garden and the school group.
- **3 biggest:** (1) cut or move the hall and the wall; (2) pave the quays, and add the boat, the crane and the saucer; (3) move the school group to the crater.

**Cemetery crater and the School mask (S61)**
- *Positions:* the mask (4, 1) and its School door (4.1, −0.2) are right. Our crew bunkhouse tower stands in the crater, where the original has no building. The red trees are 7 m west.
- *What the original has that we lack:* the door in the mask; 4 horned statues; rubble pillars with mossy rocks; mossy walls; 4 thin dead red trees; a lantern; two stone tubs in front of the mask.
- *What we have that doesn't belong:* the bunkhouse tower; two SCHOOL OF MAGIC signs at the graves wall; chunky red blob trees.
- **3 biggest:** (1) re-site or cut the bunkhouse tower; (2) add the statues and pillars; (3) re-site the trees and signs.
- The second graves group (16–18, −14) is at the original's spot: keep it, and add its two red trees.

**Bald Mountain mesa (S71)**, formerly "landing pad and Esmer base"
- *Positions:* right. In the original it is a flat round mesa ≈ 18–20 m across, with its top at 9.5 m and a painted orange X: it reads as a landing pad. Ours is at (−12.6, −79.9), with its top ≈ 10.5 m.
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

**Lighthouses and the L-breakwater (S59/S60)**, formerly "standing figures"
- *Positions:* both towers are right (0.1 m). In the original, the green/white one stands on the tip of a dark rock breakwater and the red/white one on the harbour's south-west quay corner, with red cones along the quay. Ours stand on two sand knolls across a water channel.
- Twinsen wades to reach them: picture `x-figure-knoll`.
- **3 biggest:** (1) the breakwater and the quay corner; (2) reshape them as striped lighthouses (green/white and red/white, teal cap); (3) the beach and channel as in the original.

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
  - Doran (the wooden pier: he moves to the breakwater and harbour);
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
- **Flat walls:** the bunkhouse tower's front; the grey brick house boxes (one tile repeated, with no cornice band or trim).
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
- **Quest places that look like boxes:** the bunkhouse tower (a dark brick block); the research post cabins (teal boxes; acceptable as the Project's look).

## 6. Open decisions (the owner is answering; not decided here)

1. **The racetrack under our dig.** The original's S-shaped track, gantry and arch fill x 20…75, z 25…75. Our dig (+1.7 m flat, cutting the plateau), the temple's ridge front and the condenser ruins stand on it.
   - *Restore the track:* the dig moves somewhere else (east beaches or the open sand north of the post). The gantry stays at our gateway spot. The ridge front is the temple agent's.
   - *Keep the dig on the track:* the district stays ours. The racetrack is then the island's largest missing original place.
2. **The School's door in the great mask.** Ours already sits at the original's door zone (4.1, −0.2), in a mask at the original's spot. The open points are around it:
   - the crew bunkhouse tower in the crater (interior id "s28"), which the original lacks;
   - the dormitory wall at the harbour (our old School face, now on the crane's spot);
   - the school group on the harbour plaza.
   - *Original-faithful:* the crater holds only graves, statues, pillars and gates. The pupils stand at the mask. The bunkhouse moves out or goes.
   - *Keep:* the crater keeps a building the original doesn't have.
3. **Our extra places: the Hacienda, the research post, Ilka's camp, the corral.**
   - The Hacienda is in the original (S72) at the same spot: doors within 0.1 m, houses within 1 m. Only its content differs (horned pillars where lamps stand; mauve walls with teal coping).
   - The research post (open sand in the original, its pad 1.3 m low), Ilka's camp (in the original's barbed-wire zone, its flat 2.0 m high) and the corral (the park's cross fences across the gate-well-door axis; the original has only a small walled square round the well) have no counterpart.
   - *Keep them as story pieces:* make them compact, on the original's ground, off the original's paths and axes.
   - *Cut or fold them in:* the island gets closer to identical, but chapter 4's story places need new homes.
4. **The missing originals:** the lighthouses (wrong form, no breakwater), the boat, the crane, the balustrades. Also the racetrack, the saucer, the horned statues, the billboard and a lamp.
   - *Add them all (our own models):* this is the largest step toward identical.
   - *Add only the landmarks:* lighthouses, breakwater, boat, crane, balustrades now; the small things later.
5. **Precision: 1–2 m or district level.**
   - *1–2 m:* every building, door, landmark and path on the study's coordinates, and the ground back to the original's heights (offsets above). This means rebuilding Kesh, the harbour and the oasis on their spots: the XL/L items below.
   - *District level:* each district in the right place and shape (Kesh on its block, the pool on the south shore, the harbour as a harbour), with free positions inside. About half the work, but the owner would still see things "not where they were".

The rebuild list below assumes the most faithful answer to each. It changes with the owner's answers.

## 7. Proposed rebuild list (positions first, largest position error first)

Sizes: S ≈ half a day, M ≈ 1–2 days, L ≈ 3–5 days, XL ≈ a week or more.

1. **Kesh town onto its block** (XL).
   - Shift the town ≈ 20 m south to x −70…−35, z −45…+8, with a wall and paving.
   - Put the five houses on the original's door spots (S35, S36, S38 with the gold dome, S39, S40) and re-site houses 1–3.
   - Bring the ground back to the original: Kesh plain −1.5 m, west −4.6 m, north −1.6 m, pier road −2.4 m; paving at 1.9 m, the Baldino terrace at 3.8 m.
   - The fountain goes on the plaza (−49, −28); the café terrace to the keyhole house (−65.5, −4).
   - The glider field leaves the block.
2. **Oasis pool to the south shore** (L).
   - Move it ≈ 65 m to (−80…−55, 32…58), with its torches and log, and with the pump (or cut the pump).
3. **Racetrack** (L).
   - Add the S-track (x 20…75, z 25…75) and the gantry.
   - Re-site the dig and the condenser ruins off it (where the story allows).
   - The ridge door is the temple agent's call.
4. **L-breakwater and the lighthouses** (M).
   - Build the dark rock breakwater from the beach out to x ≈ −130 and north to the tower at (−117.8, −31.9), with the red tower on the harbour quay corner at (−83.3, −31.9). Remove the wooden pier at z 4.
   - Make the channel and the knolls as in the original. Doran and the boat move.
5. **Ferry harbour** (M).
   - Remove the great hall from the boat's spot and the dormitory wall from the crane's spot.
   - Add quays round the basin, the boat, the crane and the saucer at (−47.8, −76.9).
   - Move the school group to the crater.
6. **Cemetery crater and the School** (M).
   - The School door is already in the mask; re-site or cut the bunkhouse tower.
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
