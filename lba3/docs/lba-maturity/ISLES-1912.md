# ISLES-1912: the LBA2 islands past chapter 4 as close to the original as the desert (I0, Otringal, Knartas, Mosquibee, Celebration, Under Celebration, the Platform)

20.12.2026, local agent (RTX 4060 desktop). Branch `local/isles-1912-i1a` (I0 `a7ebcd504` under it), merged with
`origin/ccr-c1c2c4b9-dep6ed` up to `a49abce86`. The owner's answers of 19.12: positions within 1-2 m of LBA2's, every
door on its original spot, the doors we lack added SHUT, Otringal fully paved like the original, chapter order, Citadel
untouched, our own ground cover; 20.12: paved ground is always level (a straight ramp or steps on a slope, never wavy).
Background: `LBA2-AUDIT-1912.md` section 13; CLOUD_ORDERS.md "20.12 (cloud): ISLES-1912" (one island per branch, I0
goes in with Otringal). I0 itself: `ISLES-1912-I0.md`.

Switch: `?isles1912=old` gives every island as before; `?isles1912otringal=old` only Otringal
(`src/game/isles1912/common.js`). Both proved below to give exactly the parent's world.

## Otringal

### Paving, level

- `src/game/isles1912/otringal-paving.js` (new): the original's paved town as a plan, `PAVE1912` (174 x 174 cells of
  0.856 m, run-length rows, a letter per paving tone: the original's ground textures read from its map, in calm tones
  of one stone; `PAVE_TONE`). `paving1912()` lays one mesh, `otringal paving`, on the walked ground (one draw call, the
  kit's `concrete` texture, vertex colours, polygon offset).
- LEVEL (the owner, 20.12): `cellKind()` paves a cell only where the ground under it is level (corners and middle
  within 2 cm) or a straight ramp (one plane, no steeper than 0.3, the same slope as the cells before and after it along
  its fall). Elsewhere, a fold or the bank between two terraces, the cell is not paved: the ground stays as it was. Result:
  5781 cells, 4237 m^2, 27 on straight ramps. The terraces' edges show as plain ground between level paved flats.
- The WA-11 paving pieces and their 1761 kerb stones (an InstancedMesh) are not laid on Otringal (the town's own
  paving replaces them); with `?isles1912=old` they are.
- `zislands.js` `analyse()`: with `S.bank1912` (Otringal) a house set into a terrace keeps the terrace round its back and
  sides, as the original's does: the ground over 1 m above its floor beside it is no longer cut down to the floor (only
  its door's way). That keeps the original's terraces whole, so the ground is within 0.5 m of the original's at all 193
  sample points on its paved flats (mean 0.01 m; before: 8 misses up to 4.6 m at our houses' fits).
- `S.pad1912`: the shuttle lands where it did (pad (2.81, 17.81), arrival (3.59, 8.35)); the planner would otherwise
  choose a spot 1.4 m off on the re-levelled ground and reshuffle the market's stalls. With it every item is where it
  was.

### Low walls

The original's body 19 (96 low wall lengths): `case 'lowWall'` in `zislands.js`, on our ground, the island's calm stone
with a straight coping, a 0.48 m collider (he steps over it). 90 built; 6 left out where our ground steps more than 0.35
m along the length (all at the south-east terraces: (24.5, -66.7), (23.7, -66.7), (19.4, -66.7), (18.2, -65.6), (24.5,
-53.1), (23.7, -53.1)). None within 0.6 m of a door, a shut door, a resident's spot, a giver or a person.

### Doors on the original's spots

`DOORS1912` in `isles1912/otringal.js`: for each of our houses whose door was more than 1-2 m from the original's, the
wall the original's door is on (`face1912`) and its place along that wall (`doorW`, the door off the wall's middle;
`zislands.js` handles `o.doorW` in the apron, the door way cut, the planner's keep, the planters, the door points and
the house's `doorX`). The house, its room and its id stay the same: every story door and every shut door of before is
still there with the same id (25 story doors, 26 shut doors). Island-local m, the sill; the original's door; distance:

| id (story room) | old -> new | the original's | off |
|---|---|---|---|
| `otringal--42--0` (`otrbar`, the bar) | (-42.16, 4.09) -> (-44.84, -0.37) | (-45.03, -0.37) | 0.19 |
| `otringal-17--71` (`ih_otringal_17_m71`) | (19.45, -71.48) -> (17.36, -68.73) | (17.36, -68.06) | 0.67 |
| `otringal-4-26` (`ih_otringal_4_26`) | (3.77, 23.84) -> (7.44, 25.68) | (8.13, 25.68) | 0.69 |
| `otringal--21--10` (`ih_otringal_m21_m10`) | (-23.31, -10.21) -> (-19.35, -7.53) | (-19.24, -7.28) | 0.27 |
| `otringal--15--10` (the hotel) | (-15.43, -7.53) -> (-17.04, -7.53) | (-17.04, -7.28) | 0.25 |
| `otringal-12-43` (`ih_otringal_12_43`) | (11.88, 39.81) -> (9.37, 43.15) | (8.99, 43.15) | 0.38 |
| `otringal--2-56` (`ih_otringal_m2_56`) | (-2.43, 54.36) -> (3.42, 54.36) | (3.42, 53.87) | 0.49 |
| `otringal-40-43` (`ih_otringal_40_43`) | (40.84, 43.23) -> (40.84, 41.09) | (41.25, 41.09) | 0.41 |
| `otringal-45--52` (`ih_otringal_45_m52`) | (45.02, -48.96) -> (41.71, -52.22) | (39.81, -52.22) | 1.90 |
| `otringal--1--53` (`ih_otringal_m1_m53`) | (-1.2, -49.57) -> (-6.06, -50.99) | (-6.55, -50.99) | 0.49 |

The story's door triggers moved with them (its trigger point, 0.45 m out): `otrbar` (-42.16, 4.6) -> (-45.35, -0.43);
`ih_otringal_m1_m53` (-1.2, -49.12) -> (-6.51, -50.99); `ih_otringal_17_m71` (19.9, -71.48) -> (17.36, -68.28);
`ih_otringal_45_m52` (45.02, -48.51) -> (41.26, -52.22); `ih_otringal_4_26` (3.77, 23.39) -> (7.89, 25.68);
`ih_otringal_m21_m10` (-23.76, -10.21) -> (-19.35, -7.08); `ih_otringal_m2_56` (-2.43, 53.91) -> (3.42, 53.91);
`ih_otringal_12_43` (11.88, 39.36) -> (8.91, 43.15); `ih_otringal_40_43` (41.29, 43.23) -> (41.29, 41.09).

**Moved with their building** (the residents' spots before a door, `R.peopleSpots`): spot 2 (-1.2, -47.77) -> (-7.86,
-50.99), spot 4 (21.25, -71.48) -> (17.36, -66.93), spot 6 (45.02, -47.16) -> (39.91, -52.22); each 1.35 m before its
door, as before, and reachable. No giver, item, sight, the pad, the board or the arrival moved (the test lists anything
over 0.3 m).

### The original's doors we lacked, SHUT

`EXTRA1912` (9 doors of the original's scenes with no door of ours there): each set on the wall of ours it stands on, a
stone frame, a plank leaf and a brass ring, of the island's own kit in its batch (`R.shutDoors`, ids
`otringal-x1912-<scene>-<x>-<z>`, no room). Each is one of ISLE-HOMES's doors kept shut (`ihomes.js` EXCEPT, so not the
generic "Locked.", which tests/island-doors.mjs forbids on the islands): the sign CLOSED and a plank across it
(`signShutDoor`), and one shared line, `ihx_otrshut` (text/ihomes.js, text/he/ihomes.js and he-text.js by hand, since
tools/he-bundle.mjs fails on the base at he/answer.js): "Bolted, the shutters down. Through the slats: dust sheets over the
chairs. Whoever lives here has been gone a while." New text for the cloud's dialogue review. 7 built, within 0.11-0.69 m of the original's spot: scene 150 (1.81,
-29.24), 139 (-0.06, 25.68), 83 (4.87, 55.22), 84 (-1.28, 58.38), 86 (41.0, 44.97), 81 (5.43, -49.08), 81 (7.17,
-50.94). 2 left out, no wall of ours there: scene 85 (45.83, 61.0) and scene 41 (58.21, 53.51) (both on the walled
yard's far side, where our yard has open ground; a wall would be a new building).

### Draw calls

One frame from the arrival: 169 with `?isles1912=old`; 170 now. The paving mesh adds 1, the kerb stones' InstancedMesh
and the WA-11 paving pieces go (164-165 before the shut doors' signs), the signs on the shut doors in view add the rest
(a board and a plank each, as every kept-shut door of ISLE-HOMES).

### Pictures

- `captures/isles-1912/otringal-wide.jpg`: the running game on the RTX 4060 (ANGLE D3D11, High, 1920x1080), from above
  the south-west, the hero and the HUD hidden (chapter 5+: no characters close up, no story text).
- The top-down compare sheet (ours before | ours after | the original, 190 m, 10 m grid) is outside the repo, with the
  original's study: `C:\Users\danka\dev\setup\lba2study\otringal\isles1912-otringal-compare.jpg`. The paving follows
  the original's plan (the plaza's avenues, the Grand Hall's square, the lower town's streets, the walled yard's cross);
  the high square and the high town stay unpaved, their ground neither level nor a straight ramp.

## Knartas

21.12.2026, branch `local/isles-1912-knartas` (cut from the Otringal commit `8e6453a58`). Switch: `?isles1912=old` or
`?isles1912knartas=old` give Knartas as before (`tests/isles1912i0.mjs`: to the mm against the parent's dump).

### Doors on the original's spots

`DOORS1912` in `isles1912/knartas.js` with `face1912`, as Otringal's. Our houses on Knartas are the Francos' round huts
(`franco.js`): their door stays in the middle of the wall the original's door is on wherever that is within 2 m of it
(a hut's front is round, so a door off its middle would sit on the curve); only the left twin house's (scene 143) is
0.3 m off its middle. Ids, rooms, routes and saves as before: 16 story doors and 20 shut doors, all with the same ids.
Island-local m, the sill; the original's door; distance:

| id (story room) | scene | old -> new | the original's | off |
|---|---|---|---|---|
| `knartas-36--20` (shut, "AT THE DIG") | 140 | (37.66, -20.13) -> (36.25, -22.65) | (35.96, -22.82) | 0.34 |
| `knartas-33--20` (`ih_knartas_33_m20`) | 140 | (31.68, -20.13) -> (33.1, -22.65) | (33.39, -22.82) | 0.34 |
| `knartas-33--14` (`ih_knartas_33_m14`) | 143 | (30.51, -13.61) -> (32.81, -9.93) | (34.67, -9.76) | 1.87 |
| `knartas-35-12` (`ih_knartas_35_12`) | 173 | (38.2, 11.74) -> (31.49, 11.74) | (31.25, 11.48) | 0.35 |
| `knartas-9-32` (`ih_knartas_9_32`) | 171 | (9.17, 28.44) -> (9.17, 35.16) | (8.91, 35.53) | 0.45 |
| `knartas-28-29` (`ih_knartas_28_29`) | 174 | (28.43, 25.77) -> (25.07, 29.32) | (24.4, 29.11) | 0.70 |
| `knartas-38-36` (shut) | 175 | (37.9, 32.83) -> (35.3, 36.38) | (35.13, 36.25) | 0.21 |
| `knartas-21-19` (`ih_knartas_21_19`), not moved | 172 | (21.47, 20.62) | (21.19, 20.97) | 0.45 |

- **Scene 143** is the original's upper door between the twin houses' north ends, 5.63 m up, reached by an outside stair
  (bodies 65/66, which we draw as a bush and a jar). Our left twin's door is now on its north end, 0.3 m toward the
  right twin, on the ground floor: 1.87 m from the original's in plan. The bush in front of it (body 55 at
  (32.96, -8.99)) is left out, as KNARTAS-LEDGE and DOOR-SWEEP left out pieces across a door.
- **Scene 144**, the original's gatehouse between the harbour and the village: its two doors are the two mouths of our
  open passage (`S.gate`, 0.32 and 0.13 m off). No door is drawn there: the passage is the only way from the harbour to
  the village, and the walk goes through it both ways.
- **No door lacking:** with the moves, every one of the original's 10 doors has a door of ours within 2 m (or is the
  passage), so no SHUT door is added and no new line or IHOMES entry is needed.
- **The huts' leaves** (`franco.js` `leafOut`, Knartas's `hut.leaf1912`): on a round front the drum's wall stood before
  the door's leaf and hid it, so the arch showed plaster. The moved doors on the twin houses' narrow round ends showed
  this, as the round huts' doors always had. The leaf's face now stands just before the drum's widest point. A shut
  door's sign is set 2 cm before the leaf (`signOut`, `ihomes.js` `signShutDoor`; 0 elsewhere). A door off the front's
  middle keeps its portal and port-hole gap round itself (`door.x`; 0 on every other hut, which is unchanged).

### What moved besides the doors

- **Residents' places** (`R.peopleSpots`, the first 10 places 1 m before the shut doors that are clear): the one
  before `knartas-33--14` moved with its door (28.7, -13.61) -> (32.81, -8.13). The one before `knartas-36--20`
  (39.47, -20.13) gave way to one before `knartas-33--20` (33.1, -24.45). The story's islanders do not use these yet.
- **Three laundry lines** in the village (dressing, `api.open`): the door ways cut before the moved doors change which
  places are free, so the planner hangs them elsewhere. (33.21, 1.21) -> (41.71, 12.71), (21.71, -1.29) -> (21.21, 2.71),
  (42.21, 12.71) -> (27.21, 23.21). All are reachable from the arrival.
- **Not moved:** the shuttle's landing and his arrival, the five givers, the net racks, the signpost, the HARBOUR
  sight, every islander's place (Quill, Nessa, Rook, Mila, Tem and the Francos), and every item but the three lines.

### Kept as it is, decided

- **The harbour's seven jars** stay as WORLD-167z grouped them (two rows by the quay's east end), 1.1-5.2 m from the
  original's. I tried them on the original's spots (clamped 0.7 m in from the basin's edge). The planner then moved the
  HARBOUR sight 5.6 m (its anchor's spot is a jar's), moved giver `knartas-c1` onto a jar's spot and Quill's and Rook's
  places, and dropped a net rack. Left out, for the cloud to decide.
- **The four jars at the south arm's west end** make room for the zeppelin's mooring mast (#17): story, kept.
- **The zeppelin's base** (the study's only "ours only" piece, a 4.6 x 5 m collider at (-39.8, -40.2), 8 m from the
  nearest giver) stays.
- **Ground cover** stays ours (the owner, 19.12: Knartas's paved metal yard and tanks are not copied).

### Paving, level

Knartas's only paving is the harbour quay: the original's quay is flat at 2.59 m and so is ours. The WA-11 paving
pieces draw nothing on Knartas, and there are no kerbs. Every 0.5 m cell more than 1 m in from the quay's edge is level
or a straight ramp (test). The rim is listed: the quay's edge falling to the clouds, and two folds where the quay's
edge turns a corner at (-18, -45) and (-18, -21). There the data's step from 2.59 m to the clouds runs diagonally
across a 1.7 m cell, 0.22-0.27 m over 0.5 m. These are the same with `?isles1912knartas=old`; nothing was changed
there.

### Draw calls

One frame from the arrival: 130 with `?isles1912knartas=old`; 131 now (133 on one run: the frame varies with where the
islanders are when it is taken).

### Pictures

- `captures/isles-1912/knartas-wide.jpg`: the running game on the RTX 4060 (ANGLE D3D11, High, 1920x1080), from above
  the south-east over the village toward the harbour, with the hero and the HUD hidden.
- The top-down compare sheet (ours before | ours after | the original, 140 m, 10 m grid; red rings are the original's
  doors, blue dots ours) is outside the repo, with the original's study:
  `C:\Users\danka\dev\setup\lba2study\knartas\isles1912-knartas-compare.jpg`.

## Mosquibee

21.12.2026, cloud agent, branch `cloud/isles-1912-mosquibee` (cut from `origin/ccr-c1c2c4b9-dep6ed` at `6f9f5c8d8`).
Switch: `?isles1912=old` or `?isles1912mosquibee=old` give Mosquibee as before (`tests/isles1912i0.mjs`, below: to the
mm against the parent's dump, both ways).

### The original's doors, and how they were read

The original's doors were not in the repo. They were read from lba2remake.net, as MAP-ORIG.md drives it: scene 105
(MOSQUIBE's Nest Area, which loads the island's other two outdoor scenes, 103 and 102, as its side scenes), with a
hook in the fetched bundle's `Scene` constructor (in memory only), and each scene's zones of type 0 (TELEPORT, a scene
change) read off. The section-edge strips (40 units long) are left out. Into island-local metres: the zone's middle
plus its scene's section offset, x = r.z × 1.3697, z = 55.646 − r.x × 1.3697 (1.3697 m a unit, `tools/lba2-islands.py` K).
The offset was fitted on the island's own objects in the same load: all 144 sit on `mosquibee.json`'s decor within
0.007 m. The same method on Knartas (scene 109) gives the ten doors of `tests/isles1912knartas.mjs` to 0.01 m. Nothing
read from lba2remake is in the repo; it is kept outside it, with the compare sheet.

The original has three outdoor doors on Mosquibee:

| scene it leads to | the original's door (x, z) | its height | on |
|---|---|---|---|
| 106, the Nest | (26.11, 20.12) | 9.61 m | the hall's south wall (body 42; ours `mosquibee-26-15`), 4.4 m over its foot, from the terrace before the curing cells |
| 149, the Upper Exit | (-12.41, 27.82) | 10.62 m | the honey room's east wall (body 16; ours `mosquibee--15-28`), at the plank bridge's height |
| 149, the Upper Exit | (-35.53, 25.25) | 13.38 m | a hatch in the honey islet's mound, under the timber frame of bodies 19-25 (we draw 19 and 20 as walls) |

Scene 176 (Access to Island CX) and 104/128 are reached from inside; no outdoor zone leads to them.

### Doors on the original's spots

`DOORS1912` in `isles1912/mosquibee.js` with `face1912`, as Knartas's. Ids, rooms, routes and saves as before: 2 story
doors and 4 shut doors of before, all with the same ids, and the hatch's shut door added. Island-local m, the sill; the
original's door; distance:

| id (story room) | scene | old -> new | the original's | off |
|---|---|---|---|---|
| `mosquibee-26-15` (`ih_mosquibee_26_15`, the hive keepers' hall) | 106 | (25.75, 11.11) -> (26.11, 19.53) | (26.11, 20.12) | 0.59 |
| `mosquibee--15-28` (`ih_mosquibee_m15_28`, the honey room), not moved | 149 | (-13.01, 27.82) | (-12.41, 27.82) | 0.60 |
| `mosquibee-x1912-149--36-25` (shut, SEALED), new | 149 | (-37.22, 25.25) | (-35.53, 25.25) | 1.69 |
| `mosquibee-37-38`, `mosquibee-32-26` (the curing cells, shut, HONEY), not moved | none | (36.57, 36.04), (31.54, 24.26) | (the original has no door on body 43) | |

- **The hall** (the Nest): its door moved from the north wall to the south, 0.36 m east of the wall's middle
  (`doorW`), on the hall's floor (5.21 m) as Knartas's scene 143: in plan 0.59 m from the original's, which is 4.4 m
  higher, opening onto the terrace before the curing cells. Before the south wall lies the hall's own level ledge
  (5.2 m, 2.8 m deep to the terrace's bank). The way from the honey hoist's foot goes round the hall's west side. The
  hoist, its head and its foot are where they were. The story's trigger moved with it: (25.75, 10.66) -> (26.11, 19.98).
- **The honey room** (the Upper Exit's east door): 0.60 m from the original's in plan; ours is in the yard (6.19 m),
  the original's at the bridge's height (10.62 m). Not moved.
- **The hatch**, the only original door with no house of ours: a SHUT door of ours (`EXTRA1912`; the frame, leaf and
  ring Otringal's shut doors have) on the east face of the frame's west wall (body 19, 3.73 m tall), facing the
  hatch, 1.69 m from it. `zislands.js`: with `S.extraOn1912` (Mosquibee only) a wall of ours at least 2.5 m tall takes
  an extra door too (the frame is 2.38 m; body 20, 2.31 m tall, does not). IHOMES `mosquibee-x1912-149--36-25`: the
  sign SEALED and its own line, `ihx_mosqshut`, "Sealed with wax from the inside. Behind it the hive hums. This way in
  is for Mosquibees only." (text/ihomes.js; its Hebrew in text/he/ihomes.js; `node tools/he-bundle.mjs`).
  The sign word is drawn on its board in English, as Otringal's CLOSED and the curing cells' HONEY.
- **The extra doors' signs, found here, fixed for every island** (registry 397): the sign's board and plank stood inside
  the extra door's leaf (0.03-0.09 m out of the wall), so no sign showed on the hatch nor on Otringal's 7 CLOSED doors.
  `zislands.js` now gives each extra door `signOut` 0.06, as a hut's: the board stands 0.12 m out, before the leaf.
- **The hatch's door way, level** (`layout1912`): the original's hatch is one sample of its ground, 13.38 m at
  (-35.96, 25.68), 1.9 m under the frame's terrace (15.30 m) the door stands on. That sample and the two beside it
  (z 23.97 and 27.40) are set to 15.30 m, as a house's door way is cut to its floor. The ground before the door is
  level (15.30 m, 0.3-1.2 m out) and no pit is left at its foot. The mound behind rises 0.67 m from there.

### What moved besides the doors

- **The residents' place before the hall's door** moved with it: (25.75, 9.31) -> (26.11, 21.33). A new one stands
  before the hatch's door (-35.43, 25.25). The story's islanders do not use these yet.
- **Nothing else moved**: the shuttle's pad and his arrival, the HIVES sight, the hoist, the honey lift, the steps, the
  signpost, every item and every piece of the plan (the test lists anything over 0.3 m).

### Kept as it is, decided

- **The curing cells** (body 43, ours `mosquibee-37-38` and `mosquibee-32-26`): the original has no door on them. Their
  sealed doors and BUILD-169's steps stay.
- **The heights.** The hall's and the honey room's doors stay on their floors, below the original's upper doors (4.4 m
  and 4.4 m higher), in plan within 0.6 m. Raising them would mean new floors and new ways up.
- **The way from the honey room's yard up onto the islet's ring** is the original's slope north of the yard (6.2 m to
  9 m over 2 m), unchanged. The harness's walk to the hatch stalls on it at times and walks on. With
  `?isles1912mosquibee=old` it stalled in 3 of 3 tries and the pit then stopped the plan short of the frame; now the
  test reaches the hatch, re-walking after a stall (1 stall in the last run, at (-10.9, 34.3)). Left for a later pass:
  a dressed step there would be a new piece.
- **Ground cover** stays ours.

### Paving, level

Mosquibee has no paving: no paved cell (`paveKind` 'square') and no WA-11 paving piece, as before. Its flats (the
meadow, the ledges, the yard) are ground. The ground before every door is level (0.3-1.2 m out, 1.2 m across, within
5 cm; the curing cells' top steps stand 6 cm over their floors, as before).

### Draw calls

One frame from the arrival: 118 with `?isles1912mosquibee=old`; 118 now.

### Pictures

Outside the repo (the original's render with them):
- `/tmp/claude-0/s/888425856832/scratchpad/mosq/compare.jpg`: top-down, north up, about 140 m with a 10 m grid at sea
  level: ours before | ours after | the original (lba2remake's render). Red rings are the original's doors, blue
  dots ours, each drawn at its own height.
- `/tmp/claude-0/s/888425856832/scratchpad/mosq/wide.jpg`: the running game (SwiftShader, fog off for the shot), the
  island from above the honey islet looking east after the change: the islet, the bridge, the hall and the pad; the
  hero and the HUD hidden.
- `/tmp/claude-0/s/888425856832/scratchpad/mosq/pair-hall-south.jpg`: the hall's south face from the terrace, before |
  after (the lower windows | the door, its awning and lamp, on the hall's ledge).
- `/tmp/claude-0/s/888425856832/scratchpad/mosq/signs-before-after.jpg`: the hatch's and an Otringal extra door, each
  before | after the sign fix (registry 397).

## Celebration

21.12.2026, local agent (RTX 4060 desktop), branch `local/isles-1912-celebration` (cut from
`origin/ccr-c1c2c4b9-dep6ed` at `19b4c7333`). Switch: `?isles1912=old` or `?isles1912celebration=old`. Evidence:
automated runtime only.

### The original's doors, and how they were read

As Mosquibee's: lba2remake.net, scene 95 (CELEBRAT's Volcano, the island's only outdoor scene), a hook in the fetched
bundle's `Scene` constructor (in memory only), each zone of type 0 (TELEPORT) read off. Into island-local metres:
x = 27.39 + r.z × 1.3697, z = 83.04 − r.x × 1.3697 (r with its section's offset, (40, −40) units); the offset fitted on
the island's 24 objects in the same load, 21 of them on `celebration.json`'s decor within 0.01 m. Nothing read from
lba2remake is in the repo; it is kept outside it (scratchpad), with the compare sheet.

The original has two outdoor doors on Celebration:

| scene it leads to | the original's door (x, z) | its height | on |
|---|---|---|---|
| 93, the Temple | (-12.73, 4.07) | 9.87 m | the temple building's west door (body 0, its gate body 1; ours `celebration--9-4`, the lantern makers' store) |
| 185, the Statue (middle) | (-1.23, 5.48) | 20.57 m | the risen figure's hand (CELEBRA2 body 19, its top at 20.65 m), beside its staff (body 12) |

The Temple's iso scenes (93) and the statue's chain (185 -> 186, 187, 188, 190, 192) are reached from inside.

### Doors on the original's spots

| door | old (x, z) | new (x, z) | the original's spot | off in plan |
|---|---|---|---|---|
| `celebration--9-4`, the lantern makers' store (story room `ih_celebration_m9_4`) | (-11.37, 4.07), west | not moved | 93: (-12.73, 4.07), 9.87 m up | 1.36 m (our floor 10.13 m) |
| `celtemple`, the Dark Monk's temple's portal (room `celtemple`) | (2.2, -7.95), the plaza's north edge, facing south | (0.05, 6.56), the figure's dais, facing out from it (-18.5 deg from south) | 185: (-1.23, 5.48), 20.57 m up the risen figure's hand | 1.67 m (was 13.86 m); 10.7 m lower (ours 9.9 m, the plaza's) |

- The cloud's 19.12 answer: "Celebration's temple door S185 moves 10 m: yes. temple613.js's sealed door and the hall's
  return spot follow it." The coordinator, 21.12: move the working portal, not a dummy; no second, shut temple door (two
  doors to one temple would confuse the player). The cloud can still say otherwise.
- The portal (`celtemple.js` `buildCelPortal`) now draws in its own turned frame: `PORTAL1912` in
  `isles1912/celebration.js` = { x 0.45, z 5.37, a -0.3229, yAt 3.2 }. Its middle 5.5 m from the dais' middle ((2.2, 0.15),
  r 4.65), its back corners on the dais' edge, the stair going down north-north-east into the figure's base. It stands between
  the figure's staff ((-2.17, 4.99), 0.11 m clear of its west side) and the departures board (0.17 m off its east side;
  the physics' gap fill closes that gap). Its height from the plaza 3.2 m before it, 0.45 m up, two steps (0.16 and 0.17
  m), as CELEB-166's.
- The id `celtemple`, the room, the route and saves are kept. `celTempleDoors()` (the door) and `celTempleExit()` (the
  hall's way out, `celtemple-out`, 2.4 m before the portal, facing out) follow it. The sealed door is in the hall
  (`story/temple613.js` `TEMPLE.sealDoor`), not on the island: unchanged, and `temple613` passes.
- Not on the hand, 20 m up: the figure is solid and our story has no statue climb (LBA2's 185 chain is the inside of the
  statue). The nearest walkable ground to the hand is the dais' foot under it.
- `?isles1912celebration=old` (or `?isles1912=old`): the portal where it was, facing south, its height as before.

### What moved besides the doors

- The planner keeps its street dressing off the portal and its steps (`S.keep1912`: the box (-2.39..2.76, 3.5..8.85)).
  Its lamps at (1.1, 5.7) and (-0.4, 5.3) went elsewhere on the plaza; a bin stands beside the approach. No giver, item,
  sight, pad, board or resident's spot moved (`tests/isles1912celebration.mjs`, "what moved"). A wider box (4 m out)
  moved the departures board 8 m, and a narrower east side the plaza's signpost 1.1 m into the portal's approach: not
  taken.
- `tests/celeb166.mjs` reads the portal's steps and slab along its facing and the figure's plinth on its east-south-east,
  clear of the portal (with `?isles1912celebration=old`, as before).

### Kept as it is, decided

- Door 93: our store's door is the original's temple building's west door, 1.36 m off: kept.
- The pit stays filled and paved (the owner, 19.12); the lava channels (CELEB-166) and the festival are unchanged.
- Ground cover ours (the owner, 19.12).

### Paving, level

No ground changed: the plaza's paved cells are the same both ways (1235: 568 level, 373 straight ramps, 294 neither; the
CELEB-166 cobbles over the plaza's slope, as before this branch). The portal's plinth and steps are level boxes.

### Draw calls

One frame from the arrival: 139 now, 139 with `?isles1912celebration=old`.

### Pictures

- `tools/testlab/out/celebration/celebration-wide.jpg`: our Celebration from the south-west, the portal at the figure's
  foot (no HUD, no hero).
- The compare sheet, outside the repo (ours before | ours after | the original, red rings on the original's doors, blue
  dots on ours): `C:\Users\danka\dev\setup\lba2study\celebration\celebration-compare-1912.jpg`.

## Under Celebration

21.12.2026, local agent (RTX 4060 desktop), branch `local/isles-1912-undergas` (cut from `origin/ccr-c1c2c4b9-dep6ed`
at `b701b6d00`). Switch: `?isles1912=old` or `?isles1912undergas=old` give Under Celebration as before
(`src/game/isles1912/undergas.js` `NEW1912`). Finished 23.12.2026 in the cloud
(SwiftShader) on `cloud/undergas-2312`, on `4c43d2345`.

### The original's doors, and how they were read

Read from lba2remake.net as Mosquibee's were (MAP-ORIG.md): scene 131 (the island's outdoor cube, which loads 130 and
132 as its side scenes) and scene 219 (131's later twin), with a hook in the fetched bundle's physics frame (in memory
only), and each scene's zones of type 0 (TELEPORT) read off. Into island-local metres: x = r.z x 1.3697,
z = 55.646 - r.x x 1.3697 (the zone's middle plus its scene's node). The offset was checked on the island's own objects
in the same load: all 61 sit on `undergas.json`'s decor within 0.007 m. Nothing read from lba2remake is in the repo.

| scene | zone | island-local (x, z) | height | what it is |
|---|---|---|---|---|
| 131, 219 | to 129 | (10.70, -38.95) | 9.36 m | **the one door**: the east wall of the original's building (body 0; ours `undergas-8--39`, the gauge room) |
| 131, 219 | to 132 | (41.52, -0.43) | 0 | a section-edge strip (19.4 m long): the walk on into the next section, not a door |
| 130 | to 131 | (-0.43, -27.39) | 0 | a section-edge strip (40 m) |
| 132 | to 131 | (39.81, 0.43) | 0 | a section-edge strip (20.6 m) |
| 219 | to 130 | (0.43, -27.39) | 0 | a section-edge strip (40 m): 219's extra zone (LBA2-AUDIT-1912 13.2) is a section edge, not a door |

So the original has one outdoor door on Under Celebration, and it is on a building we have. No door is lacking: no SHUT
door is added, and no new line or IHOMES entry is needed.

### The door on the original's spot

| door | old (x, z) | new (x, z) | the original's spot | off in plan |
|---|---|---|---|---|
| `undergas-8--39`, the gauge room (room `ih_undergas_8_m39`) | (8.13, -41.79), the north wall | (9.98, -38.95), the east wall | 129: (10.70, -38.95), 9.36 m up | 0.72 m (was 3.83 m); our floor 8.78 m |

The id, the room, the route and saves are as they were. The ground before it is level.

### The pump engine

Both engines are ours only (the owner, 19.12: move the one the fitter tends to free ground, cut the other).

- The first: (-13, -17.5), half on the bank at the yard's south rim -> (-12.5, -20.0) on the yard's level ground, its pipe's
  end with it. The fitter tends it there. Every side of it can be walked.
- The second, at (-30.29, -34.29), is cut. The foreman, who stood by it, reads the shuttle's board instead.
- **Nothing else moved.** The first pass moved the engine before the island's pieces were dealt. One seeded draw deals them
  all, so every lamp, sign, planter and bin after it went elsewhere, a lamp and a planter onto the lava. Now the
  yard is dealt as before (with the door on its old wall, `dealt1912` in `zislands.js`) and `settle1912` moves the engine
  and takes the second out afterwards. One bin, which stood on what is now crust, went onto the bank: (38.21, -26.29) ->
  (44.79, -23.9).
- One crate is gone: it leaned on the engine's old side, and goods stand only against something (PLACE-325), so the build
  leaves it out now. The two crates by the south-east way are solid now, as they look (their footing no longer
  counts as steep beside the ramp; he passes them both ways).
- **The story's old mine and its seam** (`story/arsenal.js`, `story/wave5.js`) look for clear ground when the island is
  built. With the second engine gone they jumped 17 m, onto its spot. `R.cut1912` keeps that ground counted as taken: the
  mine is at (-36.72, -19.35), as before.

### The cooled channels (the owner, 19.12: the lava cooled, on the original's layout)

- The layout (`CHANNELS1912`) is the original's lava cells on its own ground grid, numbers only.
- The crust is one sheet laid on the ground: dark plates of uneven size with ropy streaks, dark joints, a dim orange ember
  in some of them (the tile is painted in code, 512 px for 6.4 m, warped so it does not repeat by eye). It ends plate by
  plate. It casts no shadow, gives no light and has no collider. The first pass's crack lines and red-brown tint read as dirt.
- It ends at the foot of the banks (no part of it lies on a face steeper than 0.8). Only on the fall from the high yard's
  east edge (x -2 to 11.5, z -32 to -22.4), where the original's lava came down, does it run down the face, its plates laid
  along the slope.
- No paving piece lies on the crust or on a way over it (`offPave1912`): the old patches' kerbs stood up through it.

### The three ways across

The first pass's crossings stood 5 to 11 m from where anyone walks, two of them between banks of slope 2 that he cannot climb.
They are now on the walks' own lines:

| way | where it crosses | length on the crust |
|---|---|---|
| the lookout <-> the gauge room's door | (16.27, -27.5), north-south | 5.8 m |
| the lookout <-> the east shore | (34.0, 5.14), east-west | 12.8 m |
| the lookout <-> the south-east pool | (36.8, 30.82), east-west | 1.6 m |

Each is a trodden earth track between two rows of low stones (0.14 m, lying with the ground, no collider), 3 m on up each bank. The original's
banks there rise up to 1.7 (he walks straight up 1.1). `grade1912` makes each an even ramp between a foot and a top at the
ground's own height: 22 of the ground's points moved, at most 2.2 m, the steepest metre 1.06. The tops stand clear of the
big jar at (19.5, 3.1) and the crates at (30.4, 32.1), so nothing is left hanging. Without the ways the door, the east shore
and the south-east are cut off from the gas works, so these are the three the island needs.

### Kept as it is, decided

- The south cape: the harness's walk to it stalls between the tree at (27.7, 41.5) and the pit west of it, the same with the
  switch off; the ground east of the tree is 3 m wide and clear.
- Ground cover ours (the owner, 19.12). The paved yard is level and unchanged (2673 paved cells both ways).

### Cost (one frame, SwiftShader)

From the arrival 85 draw calls now, 87 before; 309,317 triangles now, 320,141 before; 342 lights both ways. In nine views of the
channel, the door and the yard: the same or one draw more (the shadow of the door's small props, which stand on this side
of the house now), 7,000 triangles fewer each. The kerbs round the island's paving pieces and the ways' stones are in the
lava's own mesh (`channels1912().kerbs`), so the lava adds no draw. Its tile takes about 0.1 s to paint when the island
is built.

### Pictures

Outside the repo, for the owner (the play camera, 2x, `?isles1912undergas=old` against the new): the channel, the door, the
east crossing, the yard and the basin as pairs; the crossing to the door and one wide view from the east shore.

## The Lift Dock

24.12.2026, in the cloud (SwiftShader), branch `cloud/liftdock-2312`. Switch: `?isles1912=old` or
`?isles1912liftdock=old` give the Lift Dock as before (`src/game/isles1912/liftdock.js` `NEW1912`). All places are
island-local metres (x, z); world = (4210, 1800) + local. Little was wrong, so little is changed: no new object, no new
text, no new room.

### The original's door

Read as Under Celebration's, scene 120, the island's only outdoor scene (fitted on the lift tower, object 0 at (-3.83, 3.33)).

| zone | the original's | ours |
|---|---|---|
| to scene 98 (the Platform) | (-3.86, 6.10), 6.0 x 0.9 m, on the upper deck (6.74 m), across the front of the lift | the lift's front, `R.lift.front` (-3.83, 6.13): 0.04 m off |

It is the scene's only way out. So the "missing door" S98 of the 19.12 audit is the lift itself, and it is there. **No shut
door was added** (the approved list had one): it would stand across the working lift.

**The second airship** of the approved list was not added. The original's object list has one ship there, body 31 at
(20.24, 3.93), the one we draw as the barge; its neighbour, body 35, is a flat pad. The render of the original that would
show it did not come out in the cloud.

### What a player stumbled over, and what is done

| what | before | now |
|---|---|---|
| the head of the east stair (ours): two of the original's jars and a small crate shut it | with one key held up the stair, 0 of 8 starting points reach the lift's deck | 8 of 8: the jars stand by the crates beside it |
| our crates and barrels stood in the middle of the long deck, on the way to the cargo deck | one held key: 0 of 15 | 12 of 15; the other three stop at the goods along the rails |
| a run and a jump at a rail (Athletic) took him over it, down on the deck's edge outside. A held key then moved him neither way; only another jump did | held there at 50 of 68 places | 0 of 70: he bumps against an unseen stop above the rail (`overRail1912`, as over the harbour's rails). The ball and the camera pass. The same stop is over the five stacks of crates, which stand by rails now: one who jumped on one sank in and was held against the rail. 475 runs and jumps at every piece of goods: held at none |
| a jar on the upper deck's east edge, the rail through it | 0.4 m over the edge | inside the rail |
| a jar by the lift, in the leg of its frame | 19 cm into it | with the other jars; every solid of the island was compared with every other: no other such pair |
| a lamp a step before the east stair's foot | in the way | beside it |

What moved, after the island's pieces are dealt (`settle1912`), so every other piece is where it was: five stacks of crates,
two groups of barrels and the lamp (`MOVED1912`), and four of the original's jars (`GOODS1912`). The four workers' places
go with their goods (`islandlife.js`); the lift's operator stands between the two ways over the long deck.

Kept: the shuttle, the board, the arrival, the lift, its lever, the crane, the signpost, the giver.

### The giver

(-3.90, 11.10), on the deck, reached on foot from the pad. "Within 2 m of where its person stands" does not hold and is not
forced: every worker's place is kept 3.6 m from a giver on purpose (PEOPLE-1: a hop beside one was taken for a talk).

### Old saves

A save made where one of the goods stands now, or outside a rail, wakes on open deck beside it (`saneSpot1912`).

### Seen, not changed

- The rails are the same on every island with decks; the jump over them was tried and mended here only.
- The gangway toward the ship ends at a rail, as before. The big crate on the link leaves about 2 m beside it.

### Cost (one frame from the arrival, SwiftShader)

69 draw calls and 198,088 triangles, the same as before.

### Pictures

Outside the repo, for the owner (the play camera, 2x, before and after): the long deck, the cargo deck, the east stair's foot
and head, from the lift, the pad.

## The Platform

23.12.2026, in the cloud (SwiftShader), branch `cloud/platform-2312`. Switch: `?isles1912=old` or
`?isles1912platform=old` give the Platform as before (`src/game/isles1912/platform.js` `NEW1912`). The reading of the
original's doors is of 21.12 (commit `80ea86708`), done as Under Celebration's.

### The original's doors

Island-local (x, z). The original has eleven doors here.

| scene | the original's | ours | off in plan |
|---|---|---|---|
| 123 (both sides of it) | (28.68, -27.31), (25.25, -27.29) | the Building Company's office, `platform-27--31`, kept | 1.8 m |
| 122 | (30.39, 27.39) | the chapel, `platform-30-27`, kept | 1.20 m |
| 126 | (27.18, 8.43) | `platform-27-12`, kept | 0.32 m |
| 118 | (-24.88, -40.13) | **new, shut**: the hill's small house, its south wall, `platform-x1912-118--25--40` | 1.60 m |
| 125 | (40.66, 16.27) | left out: no wall within 2 m; our `platform-35-15` is 3.0 m away and serves the house | |
| 125, 126 | (32.69, 13.8), (29.36, 11.45) | left out: on roofs, 5.5 and 9.6 m up | |
| 118 | (-15.2, -19.26) | left out: that house is 1.67 m tall, too low for a door | |
| 118 | (-28.68, -29.54) | left out: 2.1 m from the nearest wall, a deck before it | |
| 118 | (-36.04, -22.69) | left out: rock, no wall | |

The shut door has Otringal's sign (CLOSED) and line (`ihx_otrshut`): no new text.

### The mine and the lift tower

Both are ours only, and both stood on the original's open ground.

| piece | before | now | why |
|---|---|---|---|
| the lift tower | (27.26, -21.93), square before the Building Company's door | (17.4, -28.0), facing south into the yard | the office's front is open |
| the gem mine's mouth | (27.5, -9.5), on the road from the yard to the village | (17.8, -46.2), facing east to the shuttle's landing | the road is open; the mine is in sight when he lands |

They stand in the yard's west strip, moved after the island's pieces are dealt (`settle1912`), so every other piece is
where it was. With them go:

- the four piles of crates by the lift (two each side of it, along the west rim) and the three groups of barrels by the mine;
- the warnings: MINE before the mine, NO NAKED FLAMES by the barrels, KEEP CLEAR at the lift's foot; one litter bin, which
  stood in the mine's new place, to the lamp beside the landing;
- the map's MINE and LIFT, and the signposts' MINE arrows. The post at the head of the road says VILLAGE in place of BUILDING
  COMPANY (which is in sight there under its own board): its MINE arrow had been the only one down the road;
- the mine's own door, Gant's place, the bell's clapper by the ore cart, and the rounds of the miners and the foreman.

Father Umber said the clapper "rolled down the ramp toward the mine". The mine is up in the yard now, so he says it fell into
an ore cart that went back up (`ip_chap_2b`, English and Hebrew; not recorded yet).

### The road to the village (the walk that stopped at the barrels)

It was the game's fault, not the test's. The road is about 10 m wide there. One key held straight down it, from 17 places
0.6 m apart: before, one of them got through (by a strip 0.6 m wide between the ore cart and the west brink), the others
stopped at the mine, its cart or its barrels, and the east side was shut. A player could get by, but had to find that strip,
on the side away from the signs. Now all 17 get through. With the switch off the road is as it was.

### Old saves

A save made on what was open yard, where the mine, the lift tower or their goods stand now, wakes on the open ground beside
them (`saneSpot1912`). Tried first without it: behind the mine he was shut in, and in the middle of it he woke at the mine's door
and went in.

### Seen, not changed

The hill's own bank (up to our home `platform--24--27` and the shut door) is steep, as before: straight up it from the east no
one key held gets him there, and the harness's walk needs 47 s or gives up. A run and a jump (Athletic) at z -37.6 is up in 5 s.
The same with the switch off (the same test, the same figures). Coming down is easy, and nothing in the story is up there. The ground is the original's; no ramp was added (not in the plan).

### Cost (one frame from the arrival, SwiftShader)

115 draw calls now, 114 before; 562,519 triangles now, 560,739 before (the mine is in sight there now).

### Pictures

Outside the repo, for the owner (the play camera, 2x, before and after): the landing, the company's front, the road, the
mine, the hill's shut door, and one wide view up the road.

## The I0 compare after the merge

`tests/isles1912i0.mjs` now also dumps the far-side story spots on each island (`story/depth.js` `FARS`, exported for
it) and leaves out a collider's index in the list (an island built before with more colliders shifts it). An island
whose own branch is in (`I0CHANGED`, default `otringal`) is listed, not compared, as it is; with `?isles1912=old` every
island is compared. A mesh whose vertex hash is off is compared vertex by vertex against `?isles1912=old` (whose dump is
the parent's) in two more loads, and passes within 1 mm, listed. Why: `kit.js` `bbox()` caches a piece's geometry under
its size rounded to the mm, so the island built first makes the geometry the others share. The old Otringal made about
50 such pieces first (its houses' plinths and steps, crates); on the re-levelled ground its houses' plinths have other
heights, so Mosquibee and Liftdock now make their own: 2 meshes each, 840 and 3360 vertices, at most 0.19 mm off. In play
the order the player first visits the islands decides this the same way. Otringal's new pieces (the low walls, the shut
doors' frames and leaves) have a cache of their own (`bbox(..., tag)`, `'1912'`), so they never take or give an older
piece's geometry. (Also: an order-free hash `hs` lists a mesh whose same vertices only changed order.)

## Known, not this branch

- tests/island-doors.mjs: `ih_kesh_house2` (Mother Tarra's house in Kesh, Desert Island) is not offered by the story,
  so 68 of 69 rooms are entered and its keeper Jorr is "room not built"; the same on the cloud's `a49abce86`.
- tests/dialogue-check.mjs: tools/he-bundle.mjs stops at `he/answer.js` ("only Object.assign(STR.he, ...) blocks can be
  packed"), the same on `a49abce86`. Celebration, 21.12, on this desktop: the same, word for word: "Error:
  he/answer.js: only Object.assign(STR.he, … ) blocks can be packed" (`tools/he-bundle.mjs:16:51`); Celebration adds no
  text.
- Celebration's run, 21.12 (this desktop): `rooms161i` 28/30 (Otringal's bar door: "failed:stuck", both ways), `travel`
  24/27 (the chapter-4 ferry's and TRAVEL-1's), `island-people` 57/65 (Otringal's porter and Knartas' Quill "no ground
  there", the Platform's and Knartas' quests, a Knartas save). Every Celebration and `celtemple` check in them passes,
  and `isles1912i0` finds the other islands as the parent to the mm. Not run on the parent (short tests only).

- The west quay (-21, 51): the harness's walk stalls at (-15, 44) under the rock blocks of the bank west of the lower
  town, from the arrival, the same with `?isles1912=old`. The walk leaves it out; the planner finds a way.

## Tests

21.12.2026, RTX 4060 desktop, `SERVE=1 node --import <pw-hook> tests/<x>.mjs` (automated runtime):

| test | result |
|---|---|
| `isles1912i1a` (Otringal: switch, paving level and on the floor, ground vs the original's 193 points, doors, shut doors, low walls, moved spots reachable, 21 walk legs by the keys) | PASS 15/15 |
| `isles1912i0` against `a49abce86` (`I0REF`, recorded on the cloud's tip): every island as before with `?isles1912=old`, the six others as it is; Otringal listed | PASS 43/43 (Mosquibee and Liftdock 2 meshes each within 0.19 mm, the shared cache, listed) |
| `island-doors` | 85 PASS, 2 FAIL: `ih_kesh_house2` not offered and its keeper Jorr (Kesh, the same on `a49abce86`); every moved Otringal door leads in and out; Otringal's shut doors their own reason and sign |
| `vehicles2-191` | PASS 16/16 (its captures restored after) |
| `life165` | PASS 34/34 |
| `chapter5` | PASS 24/24 |
| `purposes` | PASS 23/23 |
| `world167z` | PASS 25/25 |
| `zislands` | PASS 13/13 |
| `module-parse` | PASS (793 files) |
| Knartas, 21.12: `isles1912knartas` (switch, landing, doors kept and on the original's spots, the gatehouse's passage, the quay level, moved spots reachable, 15 walk legs by the keys) | PASS 9/9 |
| Knartas: `isles1912i0` against `8e6453a58` (`I0REF`, recorded on it; `I0CHANGED=otringal,knartas`) | PASS 41/41 (old to the mm on all seven islands; Knartas listed: 101 meshes, 704 colliders, 698 before) |
| Knartas: `island-doors` | 85 PASS, 2 FAIL: the same Kesh pair (`ih_kesh_house2`, Jorr); every Knartas door leads in and out, none left to the generic "Locked." |
| Knartas: `vehicles2-191` 16/16 (captures restored), `chapter5` 24/24, `purposes` 23/23, `zislands` 13/13, `module-parse` (793 files) | PASS |
| `dialogue-check` | stops at tools/he-bundle.mjs (`he/answer.js`), the same on `a49abce86` |

Mosquibee, 21.12.2026: cloud container, headless Chromium on SwiftShader, `SERVE=1 node tests/<x>.mjs`, one browser at
a time. Automated runtime only (SwiftShader); the "base" column is the same suite on a copy of `6f9f5c8d8`.

| test | now | base |
|---|---|---|
| `isles1912mosquibee` (switch both ways; pad and arrival; doors kept, same ids, plus the hatch; the hall's door on its south face; each original door with one of ours within 2 m; the hatch built, shut, sign and line; no paving; the ground before every door level; what moved; INPUT legs: hoist down, hall in and out, hoist up, the honey lift called and ridden, the bridge, the honey room in and out, the hatch and its line, back to the yard; feet on the floor) | PASS 13/13 | (new) |
| `isles1912i0` against `6f9f5c8d8` (`I0REF`, recorded on it; Mosquibee listed) | PASS 39/39 | |
| `isles1912i0` with `I0NOW=&isles1912mosquibee=old`, `I0CHANGED=otringal,knartas` | PASS 41/41 (Mosquibee to the mm as the parent) | |
| `island-doors` `REGIONS=isle_mosquibee` | PASS 7/7 (the hatch its own reason and sign) | PASS |
| `zislands` | PASS 13/13 | PASS |
| `chapter5` | PASS 24/24 | PASS |
| `mosq812` | PASS 8/8 | PASS |
| `stair1812c` | PASS 19/19 | PASS |
| `bridges-walk` `ONLY=isle_mosquibee` | PASS 6/6 | PASS |
| `isles-bar` | 11 PASS, 2 FAIL (Otringal's clinic and bar; Mosquibee's hoist and Zuzz PASS) | the same 2 FAIL |
| `build169` | 9 PASS, 1 FAIL (`?build169=old`) | the same FAIL |
| `isles1912i1a`, `isles1912knartas` | PASS 15/15, 9/9 | |
| `feedback-guard` (chapters 1-18) | 187 PASS, 1 FAIL: ch09 TALKVIEW, `zr_tuppa` behind a merged batch, 1.8 km from Mosquibee; `CHAPTERS=9` alone PASS here and on base (the long-run flake FEEDBACK-REGISTRY.md notes under row 209 (ch09 TALKVIEW, zr_tuppa behind a merged batch, "in this long run only")) | ch09 alone PASS |
| `dialogue-check`, `module-parse` | PASS | PASS |
| After the sign fix (registry 397): `isles1912mosquibee` | PASS 13/13 (the hatch's board before its leaf) | |
| After the sign fix: `isles1912i1a` 15/15, `isles1912knartas` 9/9, `isles1912i0` against `6f9f5c8d8` 39/39, `island-doors` `REGIONS=isle_otringal,isle_knartas,isle_mosquibee` 51/51 | PASS | |
| After the sign fix: `feedback-guard` (chapters 1-18), the full run again | PASS 188/188 (ch09 TALKVIEW PASS: the first run's FAIL intermittent on the same code) | |

Celebration, 21.12.2026: the RTX 4060 desktop, `SERVE=1 node --import <pw-hook> tests/<x>.mjs`, one browser at a time.
Automated runtime only.

| test | result |
|---|---|
| `isles1912celebration` (switch both ways; pad and arrival; doors kept, none added; the portal 1.67 m from 185, facing out, old where it was; the store 1.36 m from 93; nothing in the portal's plinth or steps; the hall's way out; paving as before; nothing else moved; INPUT: arrival, square, portal, down into the temple and out, the hop giver, the store in and out; two festival people talk; feet on the floor) | PASS 14/14 |
| `celeb166` (the portal's steps along its facing) | PASS 12/12 |
| `temple613` | PASS (its captures restored after) |
| `isles1912i0` against `19b4c7333` (`I0REF`, recorded on it; `I0CHANGED` default now with `celebration`) | PASS 37/37 |
| `island-doors` `REGIONS=isle_celebration` | PASS 4/4 |
| `zislands` | PASS 13/13 |
| `rooms161i` | 28 PASS, 2 FAIL (Otringal's bar; every `celtemple` check PASS, its way out lands on the island) |
| `travel` | 24 PASS, 3 FAIL (the chapter-4 ferry, TRAVEL-1) |
| `island-people` | 57 PASS, 8 FAIL (Otringal, Knartas, the Platform; Celebration's 6 PASS) |
| `module-parse` | PASS |
| `dialogue-check` | stops at tools/he-bundle.mjs (`he/answer.js`), as above |

Under Celebration, 23.12.2026: cloud container, headless Chromium on SwiftShader, `SERVE=1 node tests/<x>.mjs`, one browser
at a time. Automated runtime only. The first three rows ran before the last change of the look (`fc746eae8`: where the crust
ends, the kerbs in the lava's mesh, no pebbles on the ways), the rest on it. feedback-guard, `world167z` and the other suites
that visit the island were not run (the owner, 23.12: only the suites of what changed).

| test | result |
|---|---|
| `island-doors` `REGIONS=isle_undergas` | PASS 4/4 |
| `zislands` | PASS 13/13 |
| `island-people` | 64 PASS, 1 FAIL: the Platform's Father Umber, the same on v249's code (KNOWN-FAULTS.md); Under Celebration's own checks PASS |
| `isles1912undergas` (switch both ways; the landing; the door on the original's; level ground before it; the engine and its fitter; the crust's colour, the sheet on the ground, no light; the ways' stones and banks; draw calls; paving; what moved, every dealt piece, the old mine and the seam; INPUT: the door in and out, the engine, each crossing there and back; feet on the floor) | PASS 20/20 |
| `isles1912i0` against `4c43d2345` (= v249's `src/`; `I0REF`, recorded on it; `I0CHANGED=undergas`) | PASS 43/43 (the six others as they were; all seven with `?isles1912=old`) |
| `wave5` `ONLY=S` (the seam) | PASS 6/6 |
| `arsenal` (the old mine) | PASS 34/34 |
| `module-parse`, `dialogue-check` | PASS |

The Lift Dock, 24.12.2026: cloud container, headless Chromium on SwiftShader, `SERVE=1 node tests/<x>.mjs`, one browser at a
time. Automated runtime only (SwiftShader). Base: `f5caee623`, the branch before any game code of it.

| test | result |
|---|---|
| `isles1912liftdock` (switch both ways; what moved and nothing else; nothing in another solid or over an edge; INPUT: one held key from many starting points, a jump at every rail, the walk round, the workers' places; feet on the floor; old saves, three of them through Continue) | PASS 16/16 |
| `isles1912i0` against the base (`I0REF`, recorded on it; `I0CHANGED` with `liftdock`) | PASS 41/41: the six others as they were, all seven with `?isles1912=old`. With `I0NOW=&isles1912liftdock=old`: PASS 44/44 |
| `wave6-mine` `ONLY=B`, `C`, `E` (the lever, the key, the ride down with its brake, the ride back up) | PASS 8/8, 4/4, 10/10 |
| `wave6-mine` `ONLY=B`, `C` with `QUERY=isles1912liftdock=old` | PASS 8/8, 4/4 |
| `wave6-mine` `ONLY=A` (the Platform) | 4 PASS, 1 FAIL: Mother Pudd's line; on the way to her he reads a sign; the same FAIL on the base |
| `island-people` | 64 PASS, 1 FAIL: the Platform's Father Umber (KNOWN-FAULTS.md); the same FAIL on the base. There the errand went through all the same, here it did not. Not from this branch: tried on its own, with and without the switch, the test's walk stops both ways at the barrels before the old mine (32, -8), the road that `cloud/platform-2312` opens; the Lift Dock's 6 PASS |
| `world167z` | PASS 25/25 |
| `zislands` | PASS 13/13 (it needs more than 590 s here) |
| `module-parse`, `dialogue-check` | PASS |

Not run: `wave6-mine` `ONLY=D` (the seam's inside), `feedback-guard`, `overlaps`, `slidetraps`.

The Platform, 23.12.2026: cloud container, headless Chromium on SwiftShader, `SERVE=1 node tests/<x>.mjs`, one browser at a
time. Automated runtime only.

| test | result |
|---|---|
| `isles1912platform` (new: the switch; the landing; every door in its place and the one more; what names the mine and the lift goes with them; nothing else moved; INPUT: mine, lift, company, the road, Father Umber and his line, the clapper, the crew's six places, the shut door, in and out of the mine; feet on the floor; an old save made where the mine stands) | PASS 15/15 |
| `isles1912i0` against `30e881028` (`I0REF`, recorded on it), with `I0NOW=&isles1912platform=old` and `I0CHANGED=` empty | PASS 59/59: all seven islands as they were to the mm with `?isles1912platform=old`, and with `?isles1912=old` |
| `isles1912i0`, the first run | 3 FAIL on `room.aoMs`, a time in ms and not a place; the test leaves such values out now |
| `world167z` | PASS 25/25 (the first run: 1 FAIL, the handle for the lift's crates lay inside a crate; moved) |
| `zislands` | PASS 13/13 |
| `island-doors` `REGIONS=isle_platform` | PASS 12/12 |
| `island-people` | 63 PASS, 0 FAIL, then cut by a 540 s limit: the save-and-reload check and the draw count did not run. Father Umber's check passes: the test closes his lines before it reads the flag (off KNOWN-FAULTS.md) |
| `wave6-mine` | part A 5/5 lines, D 14/14, B alone 8/8. A and then B in one page stops in Otringal's hotel, see below; C and E not run |
| `module-parse`, `dialogue-check` | PASS |

`wave6-mine` with parts A and B in one page stops at part B's hotel register ("Cannot read properties of undefined"), the same on
`30e881028`; B alone passes on both (KNOWN-FAULTS.md). On `30e881028` part A also fails: the walk to Mother Pudd in the village is
"stuck" (the mine on the road). It passes now.
