# DOORS-ISLES: every outside door of the other islands, looked at from the play camera

The owner's report 10: the doors must be large enough for the people who use them, and of a sensible size for the building.
This goes on from DOORS-2312.md, to the islands it did not cover.

Part 1 looks at each door and changes nothing in the game. The game at `bfc20dfb9`. Pictures: `tests/lib/doorsisles-shots.mjs`, the
game's own play camera, Twinsen put on walkable ground before the door, 640x400. Evidence: automated runtime only
(SwiftShader); the look judged by eye from the pictures. He was placed there, not walked there. Sizes are read from the code.
The chapter is the evacuation; Ballastra also with its canal drained, the shed free and Dunn's door open.

Grades: **good**, **small fix**, **rebuild**. On the sheets the left picture is the play view; the right one is the same view enlarged, or,
where it says so, a look from the front (not a view the player gets).

How big the people are, measured on their models (hair, hat and ears included): Twinsen 1.94 m by the brief (2.10 with
his hair), Esmers 1.8 to 2.3, Grobos 2.3 to 2.5 and up to 2 m across, rabbits up to 2.6 with their ears.

**Good** speaks of the look. Of size, I marked a door down only where it is under Twinsen's 1.94 m, or where somebody named who lives or works there is
bigger than it. Whether every door must pass the big races is the owner's decision; the table by builder below shows what it would take.
Widths are measured over arms and ears, so they overstate the body.

## The count

| island | doors | good | small fix | (of these, only the step is missing) | rebuild |
|---|---|---|---|---|---|
| Otringal | 34 | 0 | 34 | 16 | 0 |
| Knartas | 22 | 0 | 22 | 0 | 0 |
| Zeelich | 19 | 12 | 6 | 2 | 1 |
| Ballastra | 22 | 17 | 4 | 0 | 1 |
| Hamalayi | 9 | 4 | 5 | 0 | 0 |
| Mosquibee | 5 | 0 | 3 | 0 | 2 |
| Celebration and under it | 4 | 0 | 3 | 2 | 1 |
| The Platform | 9 | 0 | 8 | 5 | 1 |
| Principal Island | 38 | 35 | 2 | 0 | 1 |
| The orchard and the Old Watch | 2 | 0 | 1 | 1 | 1 |
| **all** | **164** | **68** | **88** | **26** | **8** |

I found no door on the Lift Dock: its door lists are empty and none shows in the one arrival picture. Its lift cage I did not judge.

Otringal, Knartas and the Platform have nothing "good" because of faults their builder repeats on every house (the step, the height), not because each door is bad.

## The causes, and the repair proposed for each

- **A, the sill hangs over the ground (65 doors).** `esmerBuilding` sets the door on its stone plinth, about 0.4 m up, and draws no step;
  Zeelich's street houses have one. Repair: one stone step (two where the ground falls) drawn by the builder itself for every door
  without a flight of its own; `doorStair` in zislands.js already gives such steps their colliders. One change mends most of them.
  The headquarters' door needs a proper stair.
- **B, too small for the people (31 doors).** All 20 Knartas huts are 1.8 m at the top of the arch (`francoHut`, one number, `dh = 1.8`), and
  so are three low Otringal houses, Dunn's and the Old Watch. Repair: 2.1 m where the wall allows (the huts' walls are about 2.5 m), the lower
  houses' walls raised if they must be. In Hamalayi `mountainHouse` gives 1.0 x 2.05 m to everybody: 1.2 x 2.4 for all, and about 1.6 x 2.6 for Yorna, who is an elephant 2.46 m high.
- **C, a flat sheet for a door (11 doors).** A black or one-coloured panel. Repair: a real opening with jambs and a dim inside a metre
  deep, as the good ones have, or a boarded leaf with a ring where the way is shut.
- **D, hidden from the play camera (6 doors).** A tower, a porch roof, an arcade or a cliff stands between. Repair: the piece in the way
  fades or moves; OT08's tower and OT13's porch roof first.
- **E, something stands before it (10 doors).** Repair: move the post, tree, lamp or sign about 1.5 m aside.
- **F, drawn into something else (19 doors).** The seven CLOSED doors of Otringal and their two kin elsewhere have a leaf about 0.2 m shorter than their frame, four of them over a painted arch or a window;
  corner pillars cut three frames; a ring of stone or brass runs through four leaves; rock fills the mine's mouth (PL09); a strip of wall lies across both Knartas gatehouses' thresholds. Repair: the leaf up to the lintel, the window behind left out, the
  door moved in from the corner, the ring broken at the door.
- **G, no door at all (2 doors).** Mosquibee's two honey cells are too narrow for the builder's door, so it draws none, yet a sign and a stair lead there.
  Repair: a low hatch or a narrow leaf made for them.

## Size by builder

| builder | opening, m | Twinsen with his hair, 2.10 | Esmers, up to 2.3 | Grobos, up to 2.5 |
|---|---|---|---|---|
| Knartas huts | 0.86 to 1.1 x 1.8 | too low | too low | too low |
| Esmer houses (most) | 1.2 x 2.26 to 2.35 | passes | passes | the tallest do not; tight across |
| Esmer houses, the low ones | 1.2 x 1.80 to 2.14 | six of the nine too low | too low | too low |
| Esmer stores | 2.1 x 1.96 to 2.6 | two of them too low (OT26, SM01) | those two too low | the three of 2.5 and over pass |
| CLOSED and SEALED doors | 1.0 x 2.0 | too low, but never opened | | |
| Zeelich's street houses | 1.25 x 2.35 | passes | passes | Baldino (2.34) just passes; tight across |
| Hamalayi houses | 1.0 x 2.05 | a little low | too low | too low |
| Ballastra's row, Mags's, the hut, the shed | 0.9 to 1.2 x 2.0 to 2.05 | a little low | | too low |
| Principal Island's houses | 1.05 x 2.15 | passes | | too low (the tavern's is 2.3) |

## The ten worst

1. MO02 and MO03, Mosquibee's honey cells: a sign on a bare wall, no door (`mosquibee-1.jpg`)
2. PR38, the old headquarters' great door: black on black, its sill well over a metre up the wall, no stair (`principal-4.jpg`)
3. CE02, the way into Celebration's temple: a black pit behind a lamp post (`celebration-1.jpg`)
4. PL09, the mine's mouth: rock bulges out between the timbers and closes it, yet the player goes in there (`platform-1.jpg`)
5. BA17, the bell tower: a black shape on the wall (`ballastra-2.jpg`)
6. SM02, the Old Watch: a black slab (`orchard-oldwatch-1.jpg`)
7. ZE12, the control hut: no frame, no handle (`zeelich-1.jpg`)
8. OT08, hidden wholly by a round tower (`otringal-1.jpg`)
9. OT30, a window and its flower box through the leaf (`otringal-3.jpg`)
10. OT13, the bar: the porch roof covers half of it (`otringal-2.jpg`)

## Otringal

Sheets: `otringal-1.jpg`, `otringal-2.jpg`, `otringal-3.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| OT01 | otringal-6--29 | 9.3, -29.2 | ih_otringal_6_m29 | props-esmer.js esmerBuilding | 1.20 x 1.84 | 3.1 | small fix | 1.84 m high, under his 1.94; the sill stands about 0.4 m over the ground and there is no step | A B |
| OT02 | otringal--4--60 | -8.3, -60.5 | ih_otringal_m4_m60 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.4 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT03 | otringal--1--53 | -6.1, -51.0 | ih_otringal_m1_m53 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.8 | small fix | a rock mound rises before it; the sill stands about 0.4 m over the ground and there is no step | A E |
| OT04 | otringal-3--59 | 6.7, -59.3 | ih_otringal_3_m59 | props-esmer.js esmerBuilding | 1.20 x 1.80 | 3.1 | small fix | 1.80 m high, under his 1.94; the sill stands about 0.4 m over the ground and there is no step | A B |
| OT05 | otringal-17--71 | 17.4, -68.7 | ih_otringal_17_m71 | props-esmer.js esmerBuilding | 1.20 x 2.13 | 3.4 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT06 | otringal-63--45 | 62.8, -41.6 | ih_otringal_63_m45 | props-esmer.js esmerBuilding | 2.10 x 2.60 | 4.8 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT07 | otringal-45--52 | 41.7, -52.2 | ih_otringal_45_m52 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.6 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT08 | otringal-55--47 | 52.3, -46.7 | ih_otringal_55_m47 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.6 | small fix | from the play camera a round house tower covers it wholly; the door itself is sound; the sill stands about 0.4 m over the ground and there is no step | A D |
| OT09 | otringal-63--52 | 65.8, -52.3 | ih_otringal_63_m52 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.9 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT10 | otringal-59--60 | 59.4, -63.1 | ih_otringal_59_m60 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 3.7 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT11 | otringal-47--68 | 46.6, -64.8 | ih_otringal_47_m68 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.9 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT12 | otringal-52--60 | 52.0, -56.0 | ih_otringal_52_m60 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.9 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT13 | otringal--42--0 | -44.8, -0.4 | otrbar | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.0 | small fix | the porch's stone roof covers its top half from the play camera (the bar: people go here often); the sill stands about 0.4 m over the ground and there is no step | A D |
| OT14 | otringal--55--15 | -50.3, -14.7 | ih_otringal_m55_m15 | props-esmer.js esmerBuilding | 2.10 x 2.58 | 3.9 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT15 | otringal-6--24 | 5.6, -20.6 | ih_otringal_6_m24 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.6 | small fix | the porch's columns stand across it; the sill stands about 0.4 m over the ground and there is no step | A E |
| OT16 | otringal-4-26 | 7.4, 25.7 | ih_otringal_4_26 | props-esmer.js esmerBuilding | 1.20 x 1.84 | 3.1 | small fix | 1.84 m high, under his 1.94; the sill stands about 0.4 m over the ground and there is no step | A B |
| OT17 | otringal--21--10 | -19.3, -7.5 | ih_otringal_m21_m10 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.7 | small fix | the corner pillar covers one side of the tiled frame and cuts the awning; its neighbour's door is a metre away, a mirror of it; the sill stands about 0.4 m over the ground and there is no step | A F |
| OT18 | otringal--15--10 | -17.0, -7.5 | otrhotel | props-esmer.js esmerBuilding | 1.20 x 2.35 | 3.7 | small fix | the corner pillar covers one side of the tiled frame and cuts the awning; its neighbour's door is a metre away, a mirror of it; the sill stands about 0.4 m over the ground and there is no step | A F |
| OT19 | otringal-16-6 | 15.8, 3.0 | kc_pump | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.4 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT20 | otringal-4--11 | 3.8, -8.2 | ih_otringal_4_m11 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 3.7 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT21 | otringal--49-55 | -46.2, 54.8 | ih_otringal_m49_55 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.3 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT22 | otringal-4-31 | 3.8, 34.2 | ih_otringal_4_31 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.6 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT23 | otringal--2-56 | 3.4, 54.4 | ih_otringal_m2_56 | props-esmer.js esmerBuilding | 2.10 x 2.53 | 4.4 | small fix | the corner pillar cuts the arch's left side; the sill stands about 0.4 m over the ground and there is no step | A F |
| OT24 | otringal-3-65 | 4.7, 64.6 | ih_otringal_3_65 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 3.8 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT25 | otringal-12-43 | 9.4, 43.2 | ih_otringal_12_43 | props-esmer.js esmerBuilding | 1.20 x 2.13 | 3.4 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT26 | otringal-40-43 | 40.8, 41.1 | ih_otringal_40_43 | props-esmer.js esmerBuilding | 2.10 x 1.96 | 3.2 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| OT27 | otringal-x1912-150-2--29 | 1.8, -29.2 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of the wall behind (an arch and blue tiles) shows between the leaf's top and the lintel | F |
| OT28 | otringal-x1912-139-0-26 | -0.1, 25.7 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of the wall behind (an arch and blue tiles) shows between the leaf's top and the lintel | F |
| OT29 | otringal-x1912-83-5-55 | 4.9, 55.2 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of bare wall shows between the leaf's top and the lintel | F |
| OT30 | otringal-x1912-84--1-59 | -1.3, 58.4 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | set over a window: the glass shows above the leaf and the flower box comes out through the boards | F |
| OT31 | otringal-x1912-86-41-45 | 41, 45.0 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of bare wall shows between the leaf's top and the lintel | F |
| OT32 | otringal-x1912-81-5--48 | 5.4, -49.1 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of the wall behind (an arch and blue tiles) shows between the leaf's top and the lintel | F |
| OT33 | otringal-x1912-81-7--51 | 7.2, -50.9 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of bare wall shows between the leaf's top and the lintel | F |
| OT34 | yard-tower | 44.1, 54.9 | shut | zislands.js (tower) | 1.10 x 2.15 |  | small fix | the tower's brass band runs through the leaf; the sill is about 0.3 m up with no step | A F |

## Knartas

Sheets: `knartas-1.jpg`, `knartas-2.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| KN01 | knartas--30--18 | -27.3, -17.5 | ih_knartas_m30_m18 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN02 | knartas-33--14 | 32.8, -9.9 | ih_knartas_33_m14 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step; Gorrin of the canteen is 2.16 m; a bush and a flag pole before it | A B E |
| KN03 | knartas-25--22 | 27.3, -22.4 | ih_knartas_25_m22 | franco.js francoHut | 0.86 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN04 | knartas-25--20 | 25.2, -18.3 | locked house | franco.js francoHut | 0.86 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN05 | knartas-33--20 | 33.1, -22.7 | ih_knartas_33_m20 | franco.js francoHut | 1.02 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN06 | knartas-19--20 | 18.7, -18.3 | ih_knartas_19_m20 | franco.js francoHut | 0.86 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN07 | knartas-19--22 | 16.7, -22.4 | ih_knartas_19_m22 | franco.js francoHut | 0.86 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN08 | knartas-28--36 | 27.8, -33.6 | ih_knartas_28_m36 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step; the sill hangs high over the slope | A B |
| KN09 | knartas-14--36 | 14.1, -33.6 | ih_knartas_14_m36 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step; the sill hangs high over the slope | A B |
| KN10 | knartas-36--20 | 36.2, -22.7 | locked house | franco.js francoHut | 1.02 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN11 | knartas-37--14 | 38.8, -13.6 | ih_knartas_37_m14 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step; a flag pole before it | A B E |
| KN12 | knartas-28-29 | 25.1, 29.3 | ih_knartas_28_29 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN13 | knartas-21-19 | 21.5, 20.6 | ih_knartas_21_19 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN14 | knartas-22-15 | 24.8, 14.7 | ih_knartas_22_15 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN15 | knartas-16-18 | 15.6, 15.4 | ih_knartas_16_18 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN16 | knartas-16-24 | 19.1, 24.0 | locked house | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN17 | knartas-9-32 | 9.2, 35.2 | ih_knartas_9_32 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step; the sill hangs high over the slope | A B |
| KN18 | knartas-38-36 | 35.3, 36.4 | locked house | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN19 | knartas-44-37 | 43.6, 33.2 | ih_knartas_44_37 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN20 | knartas-35-12 | 31.5, 11.7 | ih_knartas_35_12 | franco.js francoHut | 1.10 x 1.80 | 2.5 | small fix | 1.8 m high at the top of the arch, under his 1.94; the sill is raised and has no step | A B |
| KN21 | gatehouse-harbour | -5.3, -22.2 | the way on | props-esmer.js (gatehouse) | not read |  | small fix | a thin pale strip of the wall lies across the ground at the threshold; the arch itself is good | F |
| KN22 | gatehouse-village | 5.8, -22.2 | the way on | props-esmer.js (gatehouse) | not read |  | small fix | a thin pale strip of the wall lies across the ground at the threshold; the arch itself is good | F |

## Zeelich

Sheets: `zeelich-1.jpg`, `zeelich-2.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| ZE01 | zeelich-house0 | -40.5, -6.8 | zh_pelleck | zeelich.js | 1.25 x 2.35 |  | good |  |  |
| ZE02 | zeelich-house1 | -25.5, -7.7 | locked house | zeelich.js | 1.25 x 2.35 |  | small fix | the arcade's middle arch and a street lamp cover the leaf from the play camera | D |
| ZE03 | zeelich-house2 | -11, -7.3 | zh_nara | zeelich.js | 1.25 x 2.35 |  | good |  |  |
| ZE04 | zeelich-house3 | -38.5, 7.1 | zh_oku | zeelich.js | 1.25 x 2.35 |  | good |  |  |
| ZE05 | zeelich-house4 | -10.5, 8.3 | workshop | zeelich.js | 1.25 x 2.35 |  | good |  |  |
| ZE06 | kc_mill | -3.3, -17.3 | kc_mill | zeelich.js | not read |  | small fix | the stone ring round the mill's foot runs across the sill and comes up through the leaf as a pale notch; no step | A F |
| ZE07 | zport | -4, 30.6 | zterminal | zterminal.js | not read |  | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| ZE08 | zh_bakery | 9.7, -8.3 | zh_bakery | zeelife.js | 1.10 x 2.15 |  | good |  |  |
| ZE09 | mill-east | 24.8, -16.9 | shut | zeelich.js | not read |  | small fix | the stone ring round the mill's foot runs across the sill and comes up through the leaf as a pale notch; no step | A F |
| ZE10 | mill-south | -5.1, 20.2 | shut | zeelich.js | not read |  | small fix | the stone ring round the mill's foot runs across the sill and comes up through the leaf as a pale notch; no step | A F |
| ZE11 | depot-shed | 21.2, 20.5 | shut | zeelich.js | 1.10 x 2.10 |  | good |  |  |
| ZE12 | control-hut | 53.8, -6.2 | nowhere | zeelich.js | 1.00 x 2.05 |  | rebuild | a dark square on a wall of the same colour: no frame, no handle, no depth | C |
| ZE13 | z29-north | 3.2, -8.7 | locked house | zeelich29.js, esmerBuilding | 1.20 x 2.35 | 5.8 | good |  |  |
| ZE14 | z29-tower | 28.6, -7.8 | locked house | zeelich29.js, esmerBuilding | 1.20 x 2.35 | 5.3 | good |  |  |
| ZE15 | z29-hall | 29.8, 8.7 | locked house | zeelich29.js, esmerBuilding | 1.20 x 2.35 | 4.3 | good |  |  |
| ZE16 | z29-mid | -17.5, -10.5 | locked house | zeelich29.js, esmerBuilding | 1.20 x 2.35 | 5.6 | good |  |  |
| ZE17 | z29-south | 0.9, 9.3 | locked house | zeelich29.js, esmerBuilding | 1.20 x 2.28 | 3.6 | good |  |  |
| ZE18 | rise-service-door | -13.4, 20.9 | locked house | zlift.js | 0.92 x 2.00 |  | good |  |  |
| ZE19 | zport-gate | -4, 36.4 | the way on | zterminal.js | not read |  | small fix | the sill stands about 0.4 m over the ground and there is no step | A |

## Ballastra

Sheets: `ballastra-1.jpg`, `ballastra-2.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| BA01 | bl_shed | -10.4, 1.6 | bl_shed | ballastra/harbor | 1.00 x 2.05 |  | good |  |  |
| BA02 | district-gate | -17, -35 | bl_arches | ballastra/harbor | 2.80 x 3.00 |  | good |  |  |
| BA03 | bl_hut | 13.6, 10.7 | locked house | ballastra/harbor | 0.90 x 2.00 |  | good |  |  |
| BA04 | bl_gardens | 40.6, 8 | bl_gardens | ballastra/arches.js | 2.60 x 3.35 |  | good |  |  |
| BA05 | bl_oren | 31.3, -30.1 | bl_oren | ballastra/arches.js | 1.15 x 2.20 |  | small fix | the leaf is one flat blue sheet: no boards, no handle | C |
| BA06 | bl_mags | -8.0, -30.8 | bl_mags | ballastra/arches.js | 1.10 x 2.00 |  | good |  |  |
| BA07 | bl_pump | -23.7, -10.5 | bl_pump | ballastra/arches.js | 1.70 x 3.70 |  | small fix | the spill gate's rod and its block stand on its middle line from the play camera; black inside | E C |
| BA08 | bl_row | -17.9, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA09 | bl_row | -13.0, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA10 | bl_row | -2.7, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA11 | bl_row | 7.8, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA12 | bl_row | 12.3, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA13 | bl_row | 16.5, -30.8 | locked house | ballastra/arches.js | 1.20 x 2.00 |  | good |  |  |
| BA14 | bl_terrace | 26.2, -31.9 | locked house | ballastra/arches.js | 1.00 x 2.10 |  | good |  |  |
| BA15 | bl_plaza | 36.3, 11.8 | locked house | ballastra/arches.js | 1.00 x 2.10 |  | good |  |  |
| BA16 | dunn-door | 3.2, -31 | locked house | ballastra/arches.js | 1.00 x 1.75 |  | small fix | 1.75 m high, under his 1.94; open, it is flat black | B C |
| BA17 | bell-tower | 33, 9.7 | nowhere | ballastra/arches.js | 1.10 x 2.50 |  | rebuild | a flat black shape stuck on the wall: no frame, no leaf, no depth | C |
| BA18 | bl_arches | -55.5, 0 | bl_arches | ballastra/gardens | not read |  | good |  |  |
| BA19 | bl_tunnel | -40.3, -18 | bl_tunnel | ballastra/gardens | not read |  | good |  |  |
| BA20 | bl_kiln | 55, -11.4 | bl_kiln | ballastra/gardens | 1.50 x 2.50 |  | good |  |  |
| BA21 | bl_splitter | -46, -18.7 | locked house | ballastra/gardens | 1.30 x 2.30 |  | small fix | the leaf is one flat blue sheet: no boards, no handle | C |
| BA22 | causeway-gate | 64, 23 | the way on | ballastra/gardens | not read |  | good |  |  |

## Hamalayi

Sheets: `hamalayi-1.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| HA01 | ham-landing0 | -11.2, 81.6 | ih_ham_landing0 | mountainHouse | 1.00 x 2.05 |  | good |  |  |
| HA02 | ham-lhar0 | -21.4, 6.1 | ih_ham_lhar0 | mountainHouse | 1.00 x 2.05 |  | small fix | 2.05 m high, and Lhamo who lives here is a rabbit 2.47 m high to her ears | B |
| HA03 | ham-lhar1 | -12.1, -1.7 | ih_ham_lhar1 | mountainHouse | 1.00 x 2.05 |  | small fix | 1.0 x 2.05 m, and Yorna who lives here is an elephant 2.46 m high and 2 m wide | B |
| HA04 | ham-lhar2 | 1.6, -0.9 | ih_ham_lhar2 | mountainHouse | 1.00 x 2.05 |  | small fix | 2.05 m high, and Old Dorje who lives here is 2.07 | B |
| HA05 | ham-lhar3 | -23.0, 21.7 | ih_ham_lhar3 | mountainHouse | 1.00 x 2.05 |  | small fix | 2.05 m high, and Bero who lives here is 2.11; the camera has no room, and the eave and its icicles cover the leaf | B D |
| HA06 | ham-lhar4 | 4.8, 19.7 | ih_ham_lhar4 | mountainHouse | 1.00 x 2.05 |  | good |  |  |
| HA07 | ham-obs0 | -21.6, -75.8 | ih_ham_obs0 | mountainHouse | 1.00 x 2.05 |  | small fix | 2.05 m high, and the keeper of the observatory is 2.16 | B |
| HA08 | kc_goats | -21.1, 24.7 | kc_goats | mountainHouse | 1.00 x 2.05 |  | good |  |  |
| HA09 | ham_hall | 34, -45.0 | ham_hall | monasteryHall | 2.20 x 3.30 |  | good |  |  |

## Mosquibee

Sheets: `mosquibee-1.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| MO01 | mosquibee--15-28 | -13.0, 27.8 | ih_mosquibee_m15_28 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.9 | small fix | a tree trunk stands straight before it; the sill stands about 0.4 m over the ground and there is no step | A E |
| MO02 | mosquibee-37-38 | 36.6, 36.0 | locked house | props-esmer.js esmerBuilding | not read |  | rebuild | no door at all: a HONEY sign and a board nailed on bare wall, a stair leading up to it | G |
| MO03 | mosquibee-32-26 | 31.5, 24.3 | locked house | props-esmer.js esmerBuilding | not read |  | rebuild | no door at all: a HONEY sign and a board nailed on bare wall, a stair leading up to it | G |
| MO04 | mosquibee-26-15 | 26.1, 19.5 | ih_mosquibee_26_15 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 6.5 | small fix | the camera is pushed high above it by the cliff and the awning covers it: only its foot shows; the sill stands about 0.4 m over the ground and there is no step | A D |
| MO05 | mosquibee-x1912-149--36-25 | -37.2, 25.2 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | the camera is pressed close and his head covers it; a strip of wall shows over the leaf | D F |

## Celebration and under it

Sheets: `celebration-1.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| CE01 | celebration--9-4 | -11.4, 4.1 | ih_celebration_m9_4 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 5.1 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| CE02 | celtemple | 0.1, 6.6 | celtemple | celtemple.js | not read |  | rebuild | the way into the temple reads as a black pit in a black frame, 0.4 m deep; a lamp post stands on its middle line and two signposts across it | C E |
| CE03 | undergas-8--39 | 10.0, -39.0 | ih_undergas_8_m39 | props-esmer.js esmerBuilding | 1.20 x 2.26 | 3.5 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| CE04 | adit | -36.7, -19.4 | nothing: a nook to search | story/arsenal.js | not read |  | small fix | the mouth is a flat black panel behind a good timber frame | C |

## The Platform

Sheets: `platform-1.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| PL01 | platform--24--27 | -24.0, -29.8 | ih_platform_m24_m27 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.1 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| PL02 | platform-27--31 | 27.0, -27.9 | ih_platform_27_m31 | props-esmer.js esmerBuilding | 1.20 x 2.08 | 2.9 | small fix | Tesk who works here is 1.24 m across, the door 1.20; the sill stands about 0.4 m over the ground and there is no step | A B |
| PL03 | platform-27--38 | 26.9, -41.8 | ih_platform_27_m38 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 22.2 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| PL04 | platform-27-12 | 27.3, 8.7 | ih_platform_27_12 | props-esmer.js esmerBuilding | 1.20 x 2.00 | 3.3 | small fix | the porch's posts stand across it; the sill stands about 0.4 m over the ground and there is no step | A E |
| PL05 | platform-35-15 | 38.2, 14.5 | ih_platform_35_15 | props-esmer.js esmerBuilding | 1.20 x 2.35 | 4.3 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| PL06 | platform-30-27 | 31.5, 27.0 | ih_platform_30_27 | props-esmer.js esmerBuilding | 1.20 x 2.05 | 3.3 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| PL07 | platform-50-46 | 47.2, 46.2 | ih_platform_50_46 | props-esmer.js esmerBuilding | 1.20 x 2.14 | 3.0 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| PL08 | platform-x1912-118--25--40 | -24.9, -38.5 | locked house | zislands.js extraDoors1912 | 1.00 x 2.00 |  | small fix | a strip of wall shows between the leaf's top and the lintel | F |
| PL09 | wm_mouth | 19.8, -46.2 | wm_gallery | props-esmer.js mineMouth | 2.00 x 2.30 |  | rebuild | the rock itself bulges out between the timbers and closes the mouth (the black panel meant for it is buried inside): no tunnel to see, though it is a real way in | C F |

## Principal Island

Sheets: `principal-1.jpg`, `principal-2.jpg`, `principal-3.jpg`, `principal-4.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| PR01 | p68_hq | 63, -45.9 | p68_hq | hq613.js | not read |  | good |  |  |
| PR02 | p68_tavern | 3, 22.5 | p68_tavern | architecture.js buildHouse | 1.30 x 2.30 |  | good |  |  |
| PR03 | p68_library | -94, -37.5 | p68_library | architecture.js buildHouse | 2.40 x 3.40 |  | good |  |  |
| PR04 | p68_lock | -24, 33.5 | p68_lock | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR05 | p68_embassy | 46.5, 61 | p68_embassy | architecture.js buildHouse | 1.50 x 2.50 |  | good |  |  |
| PR06 | house01 | -58.7, 35.9 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR07 | house02 | -43.5, 43.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR08 | house03 | -23.1, 46.0 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR09 | house04 | 18.7, 40.9 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR10 | house05 | 23.1, 11.9 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR11 | house06 | -64.5, 17.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR12 | house07 | -47.5, -10.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR13 | house08 | -25.2, -16.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR14 | house09 | -3.2, -6.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR15 | house10 | -46, 4.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR16 | house11 | 26.6, 36.8 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR17 | house12 | -38.9, -19.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | small fix | the washing line's pole stands before it | E |
| PR18 | house13 | -1.7, -17.0 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR19 | house14 | 5.4, -5.1 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR20 | house15 | -29.8, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR21 | house16 | -23, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR22 | house17 | -15.5, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR23 | house18 | 14.5, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR24 | house19 | 20, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR25 | house20 | 28, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR26 | house21 | 35.2, 61.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR27 | house22 | -73.4, 32.9 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR28 | house23 | -85.5, 31.9 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR29 | house24 | -70.8, 49.8 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR30 | house25 | 69.1, 43.0 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR31 | house26 | 86.1, 32.3 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | small fix | a round tree's crown covers its lower half from the play camera | E |
| PR32 | house27 | 60.3, 33.5 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR33 | house28 | 107.5, 35.6 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR34 | house29 | -19, -47 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR35 | house30 | 9.1, -45.1 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR36 | cottage-S-west | -110.8, 48.2 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR37 | harbour-office | -46.6, 65 | locked house | architecture.js buildHouse | 1.05 x 2.15 |  | good |  |  |
| PR38 | hq-great-door | 60, -67 | nowhere | principal68.js | 4.20 x 4.00 |  | rebuild | the old headquarters' great door is black on black, its sill well over a metre up the wall with no stair | C A |

## The orchard and the Old Watch

Sheets: `orchard-oldwatch-1.jpg`.

| # | door | x, z | leads to | drawn by | opening, m | wall, m | grade | what is wrong | group |
|---|---|---|---|---|---|---|---|---|---|
| SM01 | orchard-4-28 | 7.3, 27.5 | ih_orchard_4_28 | props-esmer.js esmerBuilding | 2.10 x 2.06 | 4.0 | small fix | the sill stands about 0.4 m over the ground and there is no step | A |
| SM02 | ruined-tower | 9.9, -15.7 | nowhere | props-esmer.js ruinedTower | 1.00 x 1.90 |  | rebuild | a flat black slab standing proud of the round tower, 1.0 x 1.9 m; no jambs, no depth | C B |

x and z are counted from the island's own middle; for Ballastra, from the middle of its own district.

## The same door from inside (a sample of 24 rooms, `rooms/`, taken with `doors2312-shots.mjs rooms` at 640x400)

Most doors looked at from inside stand open on daylight in a square dark or painted frame, the rooms' own shared one: outside the same door is a tiled horseshoe
(Otringal, Mosquibee, the Platform, the orchard, Celebration and Zeelich) or a round stone arch (Knartas), so the shapes do not match. Oren's blue and
Mags's green agree in colour. The tavern, the library and the headquarters' room on Principal Island show no door on their cut-away
side, only where he comes in. The headquarters' room is entered at its garden gate, 20 m before the building, not at its great door.

## Not seen or not judged

- Two small houses on Zeelich's far islets (1.2 x 1.97 m by the code) and the lock house's blue door at the end of Ballastra's causeway: I took no picture of them close by. The painted houses over the harbour's
  water are scenery.
- Zeelich's mills, Knartas's gatehouses, the gates and a few others: I did not read their size in the code ("not read").
- The wall's height is filled in only for the Esmer houses and the huts; for the others I did not read it, and judged the proportion by eye.
- Doors opening and closing, flicker while the camera moves, and other chapters' states: still pictures cannot show them.
- HA05: a wall by the house leaves the camera no room, so it was judged from the front.
- HA09's see-through triangle over the door is the porch roof, faded by the camera; I take it for the game's usual fade.
