# DESERT-1812 phase 0: audit of Desert Island in chapter 4

18.12. An audit only: no game changes. The owner played chapter 4 and was disappointed. Things stand in random places, the island doesn't read as a whole, and it doesn't look like LBA2's Desert Island.

**The owner's rule for this island (18.12, overrides the usual ~80 %):**
- "The most important thing is that Desert Island is identical to the second game."
- "Mainly the positions, that's what bothers me."

So this audit puts positions first: where each building, landmark, path and hangout stands in LBA2, where ours stands, and the move needed. Shapes and palette stay ours (the owner's decision 6, section 6). The one exception is the Temple of Bù entrance. Its new design at the park's head is approved and is being placed on `local/desert-1812-temple`. This audit does not design it.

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
| 9 | Cemetery crater (S61): only graves, statues, pillars and gates inside | crater x −20…+20, z −38…+4 | our crew bunkhouse tower (interior id "s28", door (2.5, −17.5)) stands in the crater; the original has no building there. The School door itself is right, in the mask at (4.1, −0.2). | — | The tower moves out to the research post's new site (decision 2, section 7 D4). |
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

**LBA2 pieces we lack (add):** (the racetrack is not restored: the owner's decision 1, section 6)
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
| keep | 729 | 5 | 21 |
| move | 20 | 20 | 15 |
| cut | 3 | 11 | — |
| add | — | 5 | — |
| float/sunk | 11 | — | — |

The verdicts follow the owner's decisions of 18.12 (section 6); those rows carry the basis "18.12 owner".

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

## 6. The owner's decisions (18.12)

These answers replace the open questions of the first version. Where the "Move needed" column in section 1 differs, the decisions win.

| # | Question | The owner's answer | What it means for the rebuild |
|---|---|---|---|
| 1 | The racetrack under our dig | **Keep as today** | The dig, the gateway and the condenser district stay. The track is not restored. |
| 2 | The School in the great mask | **Faithful: entry through the mask** | The door at (4.1, −0.2) is already right. The bunkhouse tower leaves the crater. The pupils move from the harbour's saucer plaza to the mask. The dormitory wall on the crane's spot goes. |
| 3 | Our extra places | **Keep those with a story role, on ground that is free in the original** | They go off the original's paths, axes and objects. Pieces with no story role are cut. |
| 4 | The missing originals | **Add all of them, at their exact spots** | Our own models in our style: the breakwater, the boat, the crane, the saucer, the granite house S36, the statues, the pillars, the gates, the red trees, the lamp, the billboard, the cones, the lattice panels, the wire zones, the drying racks, the balustrade line. |
| 5 | Precision | **Within 1–2 m of the original** | Every building, door, landmark and path. The ground goes back to the original heights, with Kesh's two levels: paving at 1.9 m, the Baldino terrace at 3.8 m. |
| 6 | Shapes and palette | **Positions only** | Buildings keep our style, shapes and colours. There is no mauve or teal recolour. |
| 7 | NPCs | **Each NPC moves with its own house or place** | The original's actor positions are not extracted. |
| 8 | Story | **The cloud approves; the local agents carry it out** | Section 9 is the one message for the cloud. The local agents make the moves and test them. |
| 9 | Review | **The owner sees each district before the next one starts** | Each district gets before, after and original pictures. Section 8 orders the districts and marks what can be prepared in parallel. |

The Temple of Bù entrance at the park's head is outside this plan. It belongs to `local/desert-1812-temple`, which touches `bu70.js`, `temple161`, `park170` and the ground near the park. Nothing below edits those files.

## 7. Rebuild list by district (positions only, in review order)

Sizes: S ≈ half a day, M ≈ 1–2 days, L ≈ 3–5 days, XL ≈ a week or more. All coordinates are in our frame (section 1; `DESERT-1812-objects.csv`).

**D0. Split (S, no visible change).** Move each district's position constants out of the shared builders into one small file per district, so later branches never touch the same file (section 8).

**D1. Oasis to the south shore (L).**
- Move the pool from (−40, −15) r 7.5 to the original basin: x −78…−58, z 34…58, centre ≈ (−67, 45).
- Add the torches and the log at (−66…−64, 36).
- The wind-pump has a story role (the steam drive, the gears sold in the bazaar). It goes with the pool to free ground on the east bank, ≈ (−54, 40). That spot is clear of the wire posts at (−45, 30…33) and the cactus at (−47.4, 38.3).
- This frees the town block for the granite house S36.

**D2. Kesh town on its block (XL).**
- **Ground.** Paving at 1.9 m and the Baldino terrace at 3.8 m. The orange beach at ≈ 0.4 m (x −80…−55, z −15…+5). The pier road drops 2.4 m.
- **Houses on the original doors:**

  | Our house | Now (door) | To | Door |
  |---|---|---|---|
  | House 0, Brosk's | (−58.9, −4.6) | keyhole house (20) at (−62.8, −6.5) | S39 at (−64.0, −7.7) |
  | House 4, Hesk's lodging | (−51.9, −15.4) | flat house (21) at (−58.2, −17.6) | S35 at (−58.1, −21.1) |
  | House 2, Tarra's | (−50.6, 12.4) | granite house (22) at (−45.4, −16), with its lattice gate (23) and keyhole arch (42) | S36 at (−43.3, −18.9) |
  | Baldino | (−50.7, −1.6) | domed house (19) at (−47.8, −4.6), on the 3.8 m terrace. The golden dome moves from Tarra's house to this one. | S38 at (−44.5, −4.0) |
  | House 1, Lumi's weaving room | (−60.7, 9.1) | the open-sided building (27) at (−59.7, −6.2) | — |
  | House 3, Safi's family (the water carriers) | (−36, 11.7) | free ground on the oasis pool's east bank, ≈ (−51, 45) (decision 3) | — |

  House S40 (Bashir's home) is already right, 0.8 m off.
- **Fountain:** from (−78.6, −1.3) to (−49.1, −28.5). Its hatch (`desertpolish4.js` HATCH (−80.7, 0.1)) moves with it.
- **Café terrace:** from x −82.6…−78.9 to the original tables (29) at (−65.3, −2.8) and (−65.9, −5.7), with the planters (30, 37). The parasol (41) at (−79.6, −6.5) stays where it already is.
- **Cool room** (`keshlife.js` COOL (−70, −6)): this is our piece. It moves to free beach at ≈ (−73.5, −9.5), clear of the café planters at x −67.
- **Wash line** (`desertpolish4.js` WASH x −60.4): it stands inside the flat house, so it moves west to x ≈ −63.
- **Glider field:** from (−60, −35), inside the town block, to free sand south-west at ≈ (−86, 26).
- **Add:** the double lamp (42) at (−49.8, −21.0); the lattice panels (31) along x −51 and z −45; the town wall and paving edge on the block line, x −70…−35, z −45…+8.
- **Cut:** the round plaza and the village circle north of z +8.

**D3. Our extra places to free ground (M).**
- **Research post** (x 26–58, z −34…−8): it stands on the original's park-gate path (x 38–50).
  - It moves to the free sand east of the rock, x 72–90, z −32…−8, made compact.
  - The test stand, the bore, the gate and the crew go with it.
- **Ilka's camp:** trim it to x −18…−5, z −52…−41, off the north-stair path (x 0…4). Lower its flat by 2.0 m. Her gear goes into the camp.
- **Crates by the gantry:** cut.
- **Condenser hall** and **Monster room mouth:** see the questions at the end of section 9.

**D4. Cemetery crater and the School (M).**
- **Bunkhouse tower** (4.7, −16), door 's28' at (2.5, −17.5): it leaves the crater for the research post's new site, ≈ (85, −11), with its board and ih_brann.
- **Dormitory** (the "great hall" at (−67.8, −61.7), door 'hall', and the crystal lamp): it leaves the boat's spot for free ground south of the mask, ≈ (−12, 19), next to Tali's court at (1.5, 25.7). Oni goes with it.
- **School group** (the master and 3 pupils), now on the harbour plaza: it moves to the mask.
  - They stand east of the door axis at the original stone tubs (53), at (6.6, −1.4) and (1.8, −1.9).
  - The tubs take the place of the water basin they dip their hands in.
- **Add in the crater:**
  - horned statues (55) at (−4, −6.5), (−4.3, −2.2), (−0.8, −33.9) and (4.7, −33.5);
  - rubble pillars (61/62) at (−0.7, −10.9), (−4.6, −11.2), (3.5, −29.4) and (−0.4, −29.8);
  - mossy gates (54) at (2, −30) and (−3, −11);
  - the lantern (56) at (−1.3, −17).
- **Red trees:** move ours from (−10.4, −18.7) and (−10.2, −14.2) to (−3.8, −19.8) and (4.8, −17.9). Add the two at the second graves, (15.4, −10.3) and (16.7, −13.6).
- **Signs:** one SCHOOL OF MAGIC sign, at the mask. Cut the second.
- **Cut:** the horned pair at the harbour rill.

**D5. Ferry harbour and the breakwater (L).**
- **Remove:** the dormitory wall on the crane's spot (−69.5, −73.4); the school plaza x −62.4…−54.5, z −80.5…−68.3; the wooden pier at z 4 (x −118…−91).
- **Add:**
  - the cobbled quays round the basin, x −75…−55, z −75…−48, with the west arm x −86…−82 from z −68 to −32;
  - the boat (48) at (−68, −62); the crane (43) at (−69.1, −72.7); the saucer (49) at (−47.8, −76.9);
  - the crates (45) and the pallet (47);
  - the dark rock breakwater from the town's west beach out to x ≈ −130 and north to z ≈ −35;
  - the red cones (35) at (−84…−70, −21…−17).
- **Lighthouses:** our two keep their spots, but they now stand on the breakwater's tip at (−117.8, −31.9) and on the quay corner at (−83.3, −31.9).
- **Ferry landing:** from (−106, 4) to the basin. The proposal is the west arm's inner quay at ≈ (−83.5, −52). D5 checks it against the study before building.
- **Doran** moves with the landing.
- **Ground:** the pier road comes down 2.4 m.

**D6. Temple-Park details (S).** These wait for the temple branch to merge.
- The kiosk moves from (49.3, −50.2) to (48.0, −42.8), 7.5 m.
- Add the TEMPLE PARK billboard at (53.3, −43.6).
- The well and its door S127 move from (52.4, −66.6) to (49.6, −67.5), 2.8 m.
- Our water tank at (49.4, −65.0) is on the spot of the original's red-leaf tree.
- The goods move off the gate-to-door axis.
- The balustrade line stays our model, on the original's 29 spots. Our rails already follow them, and the three cross walls are the original's own walls of the well square.

**D7. Paths (M).** This comes last, after every place has its final spot.
- Lay the original's pale paths:
  - from the town's east gate north round Bald Mountain to the Hacienda and the park gate;
  - from the park gate south along x 38–50, then east to the coast;
  - from the cemetery's north stair north to the harbour.
- Remove the straight brown tracks.
- The sand-yacht's routes to the camp and the dig follow the new paths. Hesk's nine poles are cut (no needless objects).

**Unchanged:** the racetrack district with the dig and the gateway; the Hacienda; the Bald Mountain mesa; the Pearl cave; the islet; the bell deck; the coast. Measured fixes (the tents float 17 cm; the yacht wheels sink 16 cm) go into the district that owns them.

## 8. Build plan: districts in sequence, branches that don't share files

**Why D0 first.** Today `desert.js` holds the Kesh houses, the oasis, the pump, the pier, the post, the camp and the tracks. `desertold.js` holds the harbour, the crater, the School and the park. Any two districts would edit the same two files.

D0 is one small serial branch, `local/desert-1812-split`. It:
- moves each district's constants and its piece of the build into `src/game/desert1812/<district>.js`;
- leaves no visible change: the placement recorder diff must be 0 pieces moved.

After D0, each district branch owns its own files:

| Branch | Owns (edits only these) | Reads (no edits) |
|---|---|---|
| `local/desert-1812-split` (D0) | `desert.js`, `desertold.js`, `desertpolish1.js`, `desertpolish4.js`, `keshlife.js`, `travel.js` (the desert lines only); new `desert1812/*.js` | — |
| `local/desert-1812-oasis` (D1) | `desert1812/oasis.js` (pool, pump, torches); the pool's ground | `desert.js` terrain |
| `local/desert-1812-kesh` (D2) | `desert1812/kesh.js` (houses, Baldino, fountain, café, cool room, wash line, lamp, panels, the town wall, the town ground); `keshlife.js`; `desert1812/glider.js` | `ihomes.js` (interiors unchanged) |
| `local/desert-1812-extras` (D3) | `desert1812/post.js` (post, stand, bore); `desertdress.js` (camp) | — |
| `local/desert-1812-school` (D4) | `desert1812/crater.js` (crater, mask, bunkhouse, dormitory, signs, trees) | `ihomes.js` |
| `local/desert-1812-harbour` (D5) | `desert1812/harbour.js` (quays, boat, crane, saucer, breakwater, cones, ferry landing); `travel.js` ferry line | — |
| `local/desert-1812-park` (D6) | `desertpolish2.js` (kiosk), `desertpolish3.js` (well), `desert1812/park.js` | the temple branch's files |
| `local/desert-1812-paths` (D7) | `desert1812/paths.js` (tracks); the yacht routes in `keshlife.js` | — |

**The NPC rounds and the story files.** The desert rounds of `storylife.js` and the spots in `story/npcs179.js` hold plain coordinates.
- If each district edited them, every branch would share those two files.
- D0 therefore makes them offsets from new anchors, one per place: `R.cafe`, `R.schoolYard`, `R.dorm`, `R.post`, `R.kesh.wash`. After that, the NPCs follow their place with no story edit.
- This is story code, so it is item 0 of the cloud's message.

**The review sequence for the owner.** One district at a time:

D0 → D1 oasis → D2 Kesh → D3 extras → D4 School and crater → D5 harbour → D6 park → D7 paths

After each one the owner gets three pictures in `captures/desert-1812/<district>/`:
- `before`;
- `after`;
- `overlay`: our render with the original's outlines in blue, drawn by our own script.

The original's own screenshots stay in the study folder outside the repo and are shown from there. They are never committed.

**What can run at the same time.** Preparation runs ahead while the owner reviews; the merge waits for the review.

| Pair | In parallel? | Why |
|---|---|---|
| D1 with D3 | Yes | Different files, different ground. |
| D2 prepared while D1 is reviewed | Yes | Different files. D2 places S36 where the pool was, so D2 merges after D1. |
| D3 with D2 | Yes | Different files. |
| D4 after D3 | Prepare in parallel, merge after | The bunkhouse goes to D3's new post site. |
| D5 after D4 | Prepare in parallel, merge after | D5 builds the boat where D4's dormitory leaves. Also: D2 and D5 both touch `travel.js` (glider and ferry), so D5 rebases on D2. |
| D6 | Any time after the temple branch merges | — |
| D7 | Last | Its paths join the final places. |

Each branch:
- keeps its old layout behind a flag, `?desert1812<district>=old`;
- runs one short test per moved hook (the door leads in, the NPC stands at its place, the quest spot answers).

There is no frame-time measurement.

## 9. For the cloud: one message to approve

The places below move. Each hook moves with its place.

A hook marked **(anchor)** reads its position from the room, so it follows with no story edit; the local agent tests it. A hook marked **(story edit)** holds a plain coordinate in a story file; the cloud approves the edit and the local agent makes it.

**0. D0 (story edit).** Make the desert NPC rounds relative to their place's anchor:
- `storylife.js`: pl_cafe, pl_trader, pl_fitter, pl_wash, sc_master, sc_pupa, sc_pupb, sc_pupc, oni, dg_*;
- `story/npcs179.js`: the Kesh spots.

No position changes in this step.

**D1, oasis.**
- `desert.js` OASIS (−40, −15) → (−67, 45). `R.oasisEdge` (−31.9, −13) → the east bank ≈ (−57, 47). (anchor)
  - `story/steam.js`: the jar is filled at `D.oasisEdge` (`c5fill`), with its stars. The fill quest moves about 65 m south-west.
- `R.pump` (−30.8, −7) → ≈ (−54, 40). (anchor)
  - `story/steam.js`: `pump.setState`, the steam drive.
  - `desertpolish1.js`: `R.dp1Gears`, the gears sold while the pump first runs.
  - `desertpolish4.js`: `dp4.setPhase('wet')`.
- `containers.js:446`: keep-clear rings round the pump and the pool. (anchor)

**D2, Kesh.**
- **House doors** (`R.houseDoors`, `R.shutDoors` 'kesh-house0…4'; interiors in `ihomes.js` unchanged), all (anchor):
  - house0 (−58.9, −4.6) → S39 (−64.0, −7.7);
  - house4 (−51.9, −15.4) → S35 (−58.1, −21.1);
  - house2 (−50.6, 12.4) → S36 (−43.3, −18.9);
  - house1 (−60.7, 9.1) → building 27 (−59.7, −6.2);
  - house3 (−36, 11.7) → ≈ (−51, 45).
- **Baldino door** (−50.7, −1.6) → S38 (−44.5, −4.0), y 3.8. (anchor)
- **`R.npcSpots`** (desert.js):
  - tarra (−49, 11.5) → ≈ (−43.5, −20.5), at the S36 door;
  - kid (−44, −4) → ≈ (−46, 0.5), out of the domed house;
  - trader at STALL (−43.1, −1.0): stays;
  - weaver at Lumi's loom (−58.6, −0.6) → inside building 27;
  - hesk (−25.5, 13.2): stays.
- **The café people** pl_cafe (−80.6, −4.8), pl_trader (−77.8, −5.5), pl_fitter (−79.4, 0.1): all +15.3 m east with the café. (story edit, unless step 0 is done)
- **pl_wash** and the WASH line, x −60.4 → x −63. (story edit, unless step 0 is done)
- **Kesh people in `story/npcs179.js`:** safi (−68.7, −2.7), bashir (−62.6, −2), anatole (−59.4, −12.4), carlo (−53.6, −12.8), gleb (−55, −9.9) and dtrader (−43.1, −2.4) stay inside the block. Each one moves only if a new house covers its spot, by at most 3 m to the nearest paving. (story edit)
- **`R.plaza`**: the VILLAGE centre (−50, 2) → the fountain plaza ≈ (−49, −25). (anchor)
  - `story/steam.js:88`, `story/epilogue.js:72`: scenes that enter at the plaza and stage the people round it. The cloud checks that the staging still reads.
- **Fountain hatch** `desertpolish4.js` HATCH (−80.7, 0.1) → beside the fountain ≈ (−51.2, −27.2). (anchor through dp4)
- **Cool room** `keshlife.js` COOL (−70, −6) → ≈ (−73.5, −9.5): its door, tower and stair move with it.
- **Glider field** `travel.js` DES.glider: field (−60, −35), board (−65.6, −30.6), plane (−58, −40), sock (−53.5, −31) → field ≈ (−86, 26), the rest moved with it. (story edit)
- **Yacht stop** BOARD (−21.6, 15.2): stays; its ground is raised by 0.8 m.

**D3, extras.**
- **`R.post`, `R.postDoors`, `R.bore`, `R.stand`**: +≈ 48 m east, into x 72–90, z −32…−8. (anchor)
  - `R.stand.spots.dallan` and the bore valve move with it.
- **npcSpots:** guard (24.5, −18.5) → ≈ (73.5, −18.5); dallan (31, −19) → ≈ (77, −19).
- **The dig crew's rounds** in `storylife.js` (dg_surv, dg_rod, dg_cook, dg_haul, dg_porter, dg_mech, dg_dig, dg_clerk): the post's legs move with the post; the dig's legs stay. (story edit, unless step 0 is done)
- **`containers.js:449`**: keep-clear rings round the post. (anchor)
- **Ilka's camp:** `R.camp` (−10, −46) → ≈ (−11.5, −46.5); ilka (−7, −43) → ≈ (−8, −45). The yacht route's camp end moves 1.5 m.
- **Dig hooks** (`R.dig`, keypad (47.7, 18.1), `story/dig.js`): unchanged.

**D4, School and crater.**
- **Bunkhouse 's28':** door (2.5, −17.5) and `R.s28board` → the new post site ≈ (85, −11). (anchor)
  - `story/purposes.js` (the survey board, `pp_survey`): anchors; it follows.
  - `ihomes.js` 's28' with ih_brann: the interior stays.
  - Question: the id 's28' was named for the original's School scene 28, which is now the mask. Rename it 'crew'? That touches saves and flags, so it is the cloud's call.
- **Dormitory:** door 'hall' (−67.8, −66.4) and `R.studyLamp` → ≈ (−12, 19) beside Tali's court. (anchor)
  - `story/purposes.js`: the knock on the dark door and the crystal lamp with the singing fork (`pp_lamp`, `forkHit`). The "oni is near" check is 14 m, so oni must move with it.
- **oni** (`storylife.js:259–260`): oni_door (−69.4, −67) and oni_look (−64.9, −67.5) → at the new dormitory door. (story edit, unless step 0 is done)
- **School group** (`storylife.js:230–255`) → at the mask's stone tubs (6.6, −1.4) and (1.8, −1.9), east of the door axis. (story edit, unless step 0 is done)
  - Today: m_watch (−55.6, −78.2), m_water (−61.8, −76.6), m_look (−56.4, −71.4), the spell pair at (−59.6 / −57.6, −79.4), BASIN (−61.9, −78.8), HERB_BED (−56.4, −74.4), SCHOOL_PLAZA x −62.35…−54.7, z −80.45…−68.4.
  - m_look and b_look look at the old "chin door" (−66, −72.7); they will look at the School door (4.1, −0.2).
- **`R.school`** (4.1, 2.9) and the School door: unchanged.
- **Tali** (`story/offwall.js`) and Tali's court (1.5, 25.7): unchanged.
- **`desertpolish4.js` GRAVES2** (17.2, −13.0): unchanged; the two red trees are added beside it.

**D5, harbour.**
- **DOCK** (`desert.js:92`) (−106, 4), with `R.dock`, `R.spawn` and the exported `DESERT_DOCK`: the ferry arrival → the basin quay ≈ (−83.5, −52). (anchor for the room; story edit for any scene that uses the arrival)
  - `travel.js` DES.ferry: point (−79.5, 4) and its board (−76.6, 8.2) → the quay. (story edit)
- **Doran** (−106.8, 4.9) → at the new landing. His files: `harbourlife.js`, `story/vehicles2.js`, and the chapter scenes that stage him at the pier.
  - BOAT-BYE already removed his boat line. The cloud lists any scene that still points at the pier.
- **`R.ferry`** (the ferry model) → in the basin, clear of the boat at (−68, −62).

**D6, park.**
- **`R.dp3.kiosk`** (49.3, −50.2) → (48.0, −42.8). (anchor)
- **`R.dp3.well`** and the well's door to S127 (52.4, −66.6) → (49.6, −67.5): the read and the `setOpen` door. (anchor)
- **`R.dp3.gate`** (53.55, −54.3): unchanged.

**D7, paths.** The yacht routes in `keshlife.js` and the route ends at the camp and the dig move onto the original paths. `story/vehicles2.js` rides them through the room (anchor). Hesk's poles are cut.

**Questions left (one line each, for the owner or the cloud):**
1. **The condenser hall ruins at (12, 50).** They cut the racetrack's rim rock and cover the original's teal tent (51) at (4.1, 49.6). Should they stay, as part of the racetrack district the owner keeps, or move?
2. **The "Monster room" mouth at (30.3, −96.9).** The original has no door in that rock. Does its story need this spot?
3. **The interior id 's28'.** Rename it now that the School is S28?

## Pictures

All are in `lba3/captures/desert-1812/audit/`:
- `00-`, `01-`: position maps;
- `02-` to `06-`: top-down maps of districts with row ids;
- `w01…w25`: the walk by keys;
- `x-*`: extra views (teleported);
- `npc-sheet-1..4`: the NPCs.
