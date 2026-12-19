# DOORS-1912: every door, from where to where, against LBA2 (Temple of Bù and Desert Island)

19.12.2026. Measurement only; nothing in the game was changed. Scope narrowed by the coordinator on 19.12 (the owner: finish the desert first): the Temple of Bù and the rest of Desert Island. Citadel and the Zeelich islands are not done yet.

How it was measured. The original: every change-scene zone of `SCENE.HQR` (box, target scene, destination x/y/z) decoded for all 49 Desert Island scenes. Interior positions are given in cells of 512 original units (0.856 m; our temple grid cell is 0.867 m), `(i, j)` = (x, z) in the room, `i` east, `j` south, as in `temple161plan.js`; the plan frame matches the original's (checked: the west door of S10 sits on a level-9 opening in the plan, exactly where the original's park door box is). Ours: the running game, real door use (walking through each door with the player harness, `base-07` save, chapter 5), arrival and exit landing recorded. Sheets: `C:\Users\danka\dev\setup\lba2study\doors\temple-doors.jpg` and `desert-doors.jpg` (study folder, not in the repo). Not decodable: the facing. A zone carries a 0-3 code (`info3`) that is not a fixed compass direction (the same code 1 turns the hero toward different walls in S35 and S39), so I could not read the original's arrival angle; I compare "faces into the room", which both do.

Status words: OK = right room, arrival within 2 m in the room's frame; wrong spot = right room, arrival off; missing = we have no such link; extra = ours only.

## 1. Temple of Bù (chapter 4)

### What the original does
- Outside: the park door in section S67 at (49.7, -83.9) (door box 1.8 m wide) opens into **S10, the upper hall, at its west wall, south end**: arrival cell (1, 56), 3.9 m up, facing into the hall (east). The park has no other temple door.
- S10's only way out to the park is that same spot, the opening in the west wall (cells 0-1, 56-59). It lands in the park at (48.0, -80.1), 4 m south of the door.
- S10 to S11 (downstairs): the trigger is at the **top of the ramp** (cells 16-17, 19-22). It arrives in S11's **north-east corner** (62, 2), at the foot of a stair that climbs to S11's own exit at the east wall (63-64, 2-5) and brings him back into S10 at (18, 19).
- S11 to S12 (ship hall): steel doors in S11 at (26-27, 29-33) arrive in S12's **small east room** (38, 31); S12's door back is at (36-37, 31-35) and arrives in S11 at (25, 29).
- S12 to S114 (the craft): door in S12 at (18-19, 17-20), arrival inside at the craft's **south wall** (11, 18.5); the craft's exit is that south wall (8-12, 20-21), arrival in S12 at (22, 21).
- S12 to S32: a water way at (38-41, 26-27) to the Hacienda cistern (S32), which links up through S30, S29, S24 to the Hacienda.
- The well: park door at (49.7, -67.5) into S127 at (3, 3), the top of a 9 x 9 shaft. S127 has one exit, the pit (4-8, 4-8), dropping into S10 at (5, 54) near the west door. Nothing climbs back up.

### What ours does differently (walked)
| # | Link | Original | Ours | Status |
|---|---|---|---|---|
| T1 | Park door to upper hall | door (49.7, -83.9); arrives W wall (1, 56); exit the same spot | door (53.5, -93.4) (the 18.12 gate-axis position, owner-approved); arrives **NE corner (57.5, 3.6)**, 66 m from the original's spot; exit also NE (57.5, 0.35); lands 1.8 m outside the door | wrong spot (door move approved) |
| T2 | Park well to shaft | door (49.7, -67.5); arrival (3, 3) | door (52.4, -65.4), 3.5 m off; arrival (1.5, 3.5), 1.4 m off | OK |
| T3 | Shaft pit to upper hall | drops in at W (5, 54) | drops in at **NE (57.5, 7.8)**, 60 m off | wrong spot |
| T4 | Upper hall to downstairs (stair) | trigger at the ramp top (16.5, 20.5); arrives S11 **NE** (62, 2); S11 exit NE (63.5, 3.5); back at S10 (18, 19) | trigger at the ramp foot (10.4, 20.5), 5 m west; arrives S11 **SW (2.5, 58.8)**, 70 m off; S11 exit SW (2.5, 63.4); back at S10 (16.6, 20.5) OK | wrong spot |
| T5 | Downstairs to ship hall (steel doors) | S11 door (26.5, 31); S12 arrival (38, 31); S12 door (36.5, 33); S11 arrival (25, 29) | S11 door (26.4, 30.5) OK; S12 arrival (23.8, 35.5), **12.8 m off** (ours is in the big west hall, the original's is the small east room); S12 door (27, 35.5), 8.4 m off; S11 arrival (20, 30.5), 4.5 m off | wrong spot |
| T6 | Ship hall to craft | S12 door (18.5, 18.5); craft arrival (11, 18.5) south wall; craft exit south wall (10, 20.5); S12 arrival (22, 21) | S12 door (16.9, 18.5) OK; craft arrival (13.2, 10.5), 7 m off; craft exit on the **east wall** (18.5, 10.5), 11 m off; S12 arrival (19.3, 15), 5.7 m off | wrong spot |
| T7 | Ship hall to the Hacienda cistern (S32) | water way (39.5, 26.5) | shut grille (ORDER-162, by design) | missing |
| E1 | Ridge door (BU-70), (35.0, 55.3), into the hall's **west door** | none | our west door (0.35, 57.5) is exactly the original's park-door spot but leads to the BU-70 ridge door, not the park | extra |
| E2 | Dig gate (64.3, 30.7) to downstairs, exit in S11's north wall (6.5, 0.4) | none | story link of ours | extra |
| E3 | Rope up out of the shaft (1.5, 1.1) | none (one-way) | ours | extra |
| E4 | Catacombs, old room, maze (TEMPLE-163), reached from downstairs | none | ours | extra |

Summary, temple (7 original links): OK 1, wrong spot 5, missing 1; extras 4.

Plain words: of ours, only the **west door of the upper hall** is where the original's park door is; the park door we now use opens in the opposite corner. Downstairs is entered at its south-west corner, the original's at its north-east. Both of the ship hall's links land in other rooms of the hall than the original.

### Decisions (most important first)
1. **Park entrance arrival.** The original leads from the park into the upper hall at its west wall, south end, and out again by the same opening. Ours opens in the north-east corner. Options: (a) arrival and exit move to the west wall opening (1, 56), so the 18.12 outside door stays and the hall matches; (b) keep the north-east corner and cut a second opening there; (c) keep as is.
2. **The ridge door (35, 55.3).** It shares the hall's west door with the original's park route. Options: (a) keep it as a second way in that arrives at the same west opening; (b) remove it, the park door is the way in; (c) keep as is.
3. **Stair between upper hall and downstairs.** Options: (a) move the downstairs stair up to the north-east corner as in the original and put the S10 trigger at the ramp top (16.5, 20.5); (b) move only the arrival points; (c) keep the south-west stair.
4. **Steel doors, ship hall side.** Arrival and door in the original are in the small east room (cells 36-43, 31-39). Options: (a) move the door and arrival there; (b) keep them in the big hall's east wall (current); (c) move only the arrival.
5. **Craft door.** Options: (a) door and arrival on the craft's south wall as the original; (b) keep the east wall.
6. **Pit drop-in** to the west near (5, 54): do it with option 1a, or keep.
7. **Water way to the Hacienda cistern.** Keep shut, or open it later together with decision 14.

## 2. Desert Island, the rest

### The doors that lead in (13 outside doors in the original; 2 are the temple's)
| # | Original door (our frame) | Ours (nearest) | Distance | Status |
|---|---|---|---|---|
| P1 | Port Ludo S38, domed house (-44.5, -4.0) | none: shut by design (Baldino works on Zeelich) | - | missing |
| P2 | S39, arch house (-64.0, -7.7) | Kesh house 0 (-59.0, -5.1) | 5.6 m | wrong spot |
| P3 | S35, flat house (-58.1, -21.1) | Kesh house 4 (-52.1, -15.8) | 8.0 m | wrong spot |
| P4 | S36, granite house (-43.3, -18.9) | nothing within 30 m (nearest free door 32 m) | - | missing |
| P5 | S40, sunken court (-39.5, -38.5) | house S40 (-39.8, -38.6) | 0.3 m | OK |
| P6 | S61 to the School's mask, S28 (4.1, -0.2) | foyer door (4.1, -0.2) | 0.0 m | OK |
| P9 | S64 Pearl cave (-115.0, -99.1) | none | - | missing |
| P10 | S72 Hacienda door 1 (55.6, -119.8) | hacienda (55.1, -119.7) | 0.5 m | OK |
| P11 | Hacienda door 2 (53.8, -122.2) | none | - | missing |
| P12 | Hacienda roof hatch (50.5, -115.9), 5.4 m up | none | - | missing |
| P17 | S73 islet cave (117.8, -120.9) | none at the islet; our cave door is at (29.3, -97.0) | - | missing |

Arrival and exit of the houses that exist (P2, P3, P5, P6, P10): in the original each arrival is 1.3-1.8 m inside its door and each exit lands 1.0-1.4 m outside it; ours arrive 0.9-1.2 m inside and land 1.0-1.4 m outside (school foyer 1.15 m / 1.4 m, house S40 0.9 m / 1.0 m, hacienda 1.15 m / 1.0 m). The interior layouts are our own and are not compared room by room (see the layout-like-original rule). All OK.

### Links between interiors (original) that ours does not have
- School: S28 to S27 and S27 to S33 (2 links). Ours has a foyer with two rooms (school, practice) of its own.
- Hacienda: S24 to S29, S29 to S25, S29 to S30, S30 to S32 (4 links); S32 connects on to the ship hall (T7).
- Islet cave: S183 to S184, two separate doors (2 links).
All 8 are missing.

### Extras (ours only)
Three Kesh houses with no original door (kesh1, 2, 3 at z 9 to 13), the S28 tower house (3.0, -17.5), three post cabins, the cave door (29.3, -97.0), the Esmer base and hatch (chapter doors), and the temple extras above.

### Summary table, Desert Island (26 original links: 7 temple + 19 others)
| Part | Links | OK | Wrong spot | Missing | Extra |
|---|---|---|---|---|---|
| Temple of Bù | 7 | 1 | 5 | 1 | 4 |
| Town, school, Pearl cave, Hacienda, islet: outside doors (11) | 11 | 4 | 2 | 5 | 10 (kesh1-3, S28 tower, 3 cabins, cave, Esmer base and hatch) |
| Interior-to-interior (school, Hacienda, islet) | 8 | 0 | 0 | 8 | 0 |
| Total | 26 | 5 | 7 | 14 | 14 |

### Decisions
8. **Port Ludo's five doors.** S39 and S35 are 5.6 and 8.0 m from the original, S36 has no door of ours, and our kesh1, 2, 3 are houses the original does not have. Options: (a) move all five to the original door spots (the owner's rule for the isles, 1-2 m); (b) move S39 and S35 only, leave the rest; (c) keep.
9. **Baldino's house (S38).** Shut by design. Keep shut, or open it in the chapter where he is on Desert Island, if any?
10. **Pearl cave (S113) and islet cave (S183/S184).** Options: (a) add the doors and small rooms at the original spots; (b) add the doors only as shut with a notice; (c) skip.
11. **Cave door at (29.3, -97.0).** It is not an original door. Options: move it to the islet cave spot; keep; remove.
12. **Hacienda second door and roof hatch.** Add both (the hatch on the roof by the telescope) or keep one door.
13. **School interior.** Ours is foyer plus two rooms; the original has S28, S27, S33 in a chain. Keep, or rebuild the chain.
14. **Hacienda to the temple's ship hall (S24, S29, S30, S32, S12).** The original's back way into the temple. Keep shut, or build later with decision 7.
15. **Extras** (post cabins, S28 tower house, Esmer doors, the ridge door): keep as story/world additions?

Not covered: Citadel and the Zeelich islands (Otringal, Knartas, Mosquibee, Celebration, Under Celebration, Platform, Lift Dock). The original link table for all of them is already decoded (`links_orig.csv` in the study folder, 9 places).
