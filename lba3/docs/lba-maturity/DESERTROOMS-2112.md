# DESERTROOMS-2112: every Desert Island interior in chapter 4

21.–22.12. A pass over every room the player can enter on Desert Island in chapter 4: in by the door, a look from the play camera on entering and from the room's middle, the cutaway, out by the door and back on the island before it. Registry row 413. Switch: `?desertrooms2112=old`.

**Evidence:** Automated runtime (Playwright, SwiftShader, 960×540, the play camera; the turned views are a debug camera turned 90° and 180° round the room, for review only). Not played by hand. Chapter 4 is reached as `tests/rooms161-hacienda.mjs` does it, after `regions.buildAsync(['desert'])`.

**Test:** `tests/desertrooms2112.mjs` (from `lba3/`: `SERVE=1 node tests/desertrooms2112.mjs`; `ROOMS=a,b` for some doors; `SHOTS=dir` for the pictures; `QUERY=desertrooms2112=old` for the old rooms). Each door: he stands 2.6 m before it facing it, Up held until he is in; on its floor, furnished, lit; to the room's middle; the rooms behind it in by their doors and back; out by the door he came in by; back on the island within 3 m of the door (5 m for the temple's park door and the hangar lid, whose landings are on the path), on the ground, facing away.

## Fixes

| # | Room | Fault | Fix | Stack |
|---|---|---|---|---|
| 1 | `ih_kesh_house2`, Mother Tarra's house (LBA2 S36) | Outside it is S36 since DESERT-1812 D2; inside it was still the small generic room, 4.7 × 6.5 m, a table and a bed. S36 is 13 × 13 m. | `desertrooms2112.js`: 12.0 × 12.0 m of floor on S36's plan: the counter ring in the middle (Jorr's water tally, a flap in its north band), the corner shrine and the sleepers' platform by the back wall, the bench between the west pilasters, the water store in the south-west corner, the door in the south wall's east part. The Port Ludo rooms' kit (`rooms161c.js` helpers exported). No new text: the room's look and the jars' look reused. | `captures/desertrooms-2112/fix1-tarra-s36.jpg` |
| 2 | `esmerdorm`, `esmerlobby` (the Esmer base's side rooms) | The daises and the dorm's fallen corner were the rubble texture's dark busy stones all over: a black heap under the bunks and the stair. | `esmer202.js`: a steel deck plate on each dais (drawn only, the dais's collider unchanged); the fallen rock in the mesa's sandstone. | `fix2-esmer-dorm.jpg`, `fix2-esmer-lobby.jpg` |

## Room by room

| Door | Room | LBA2 | Result | Status |
|---|---|---|---|---|
| School's chin door | `schoolfoyer` → `school` → `schoolpractice` | S28 → S27 → S33 | in, rooms behind, out | fine |
| Rock mouth | `monsterroom` (the sand-horn's cave) | S184 | in from the mouth's open side, out | fine; outdoors, the follow camera sits behind the rock on the way out (camera lane) |
| Bashir's stoop | `ih_house_s40` | S40 | in, out | fine |
| Crew bunkhouse | `ih_s28` | ours (S28's tower) | in, out | fine |
| Hacienda | `ih_hacienda` → `hc_court` → `hc_mbath` → `hc_secret`, `hc_wbath` | S24, S29, S30, S32, S25 | in, rooms behind, out | fine |
| Kesh | `ih_kesh_house0` (Brosk, Dela) | S39 | in, out | fine |
| Kesh | `ih_kesh_house1` (Lumi) | ours | in, out | fine (small, ours) |
| Kesh | `ih_kesh_house2` (Tarra, Jorr) | S36 | in, out | **fixed** (fix 1) |
| Kesh | `ih_kesh_house3` (Safi's family) | ours | in, out | fine (small, ours) |
| Kesh | `ih_kesh_house4` (Hanna) | S35 | in, out | fine |
| Project post | `ih_post_cabin0`, `1`, `2` | ours | in, out | fine |
| Temple park door, ridge door | `buhall` | S10 | in, out (both doors) | fine |
| Well | `bu_well` | S127 | in, out | fine |
| Bald Mountain | `esmerbase` → `esmerlobby` → `esmerhangar`, `esmerdorm` | ours (ESMER-202) | in, rooms behind, out | **fixed** (fix 2); walls stay flat grey plaster (the base's own look) |
| School pool, once `pp_lamp` | `ih_hall` (the pupils' dormitory) | the great hall | in, out | fine |

**Kept shut (justified):** Baldino's house S38 (story lock: the BALDINO board, its own line); the Hacienda's guest wing (its own line); the Pearl cave S113 barred, the islet cave S183 view only, the lighthouse barred (the owner's answers, DESERT-POLISH 3); the dormitory dark until the pupils' crystal is awake. The test checks the two shut doors say their own line, not "Locked.".

**Save:** a save inside Tarra's house, Continue: back in the room (Automated runtime).

## Test runs (22.12, this branch, Automated runtime)

| Suite | Result |
|---|---|
| `desertrooms2112` | 39/39 (18 doors, 13 rooms behind them, the fixes, the dormitory, the shut doors, the save); `?desertrooms2112=old` passes for Tarra's house and the Esmer rooms |
| `rooms161-temple` | 19/19 |
| `rooms161-hacienda` | 17/18: "2 under the baths" stops on a dialog on the way to (3.3, −7.5); the same on the branch's base 95b16032f (not from this pass) |
| `doors-lba2` | 15/25: all ten in the Citadel's sewer; nothing desert |
| `island-doors` (`REGIONS=desert`) | 16/16 |
| `chapter4` | 61/61 |
| `module-parse` | PASS (795 files) |
| `feedback-guard` (`CHAPTERS=4`) | 12/12 |

## Left for others

- The monster room's way out: the follow camera behind the rock outside (camera lane).
- `rooms161-hacienda` "2 under the baths": a dialog stops the walk under the baths; it fails on the base too (DESERTTESTS).
- Kesh houses 1 and 3 and the post cabins are small generic rooms; they are ours (no LBA2 room), so no plan to follow.
