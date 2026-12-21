# DESERTOWN-2112: five faults on Desert Island (the owner, 21.12)

The owner played Desert Island in chapter 4 and sent four phone photos, then a fifth point. Each fix has its own
switch and its own commit. Registry row 401. Branch `local/ferryquay-2112`, cut from `ccr-c1c2c4b9-dep6ed` at
ba8aae1f4. Evidence labels as in PROJECT_CONTRACT.md.

| # | Fault | Switch | Files |
|---|---|---|---|
| 1 | The quay round the moored boat, left of the FERRY board, looked different from the arm's pier on the right | `?ferryquay2112=old` | `src/game/desertquay2112.js`, `desertd5.js` (one call), `desert1812/harbour.js` (the boat's z) |
| 2 | The boat by the sleeping Doran was "too simple, too basic" | `?doranboat2112=old` | see 5 |
| 3 | Pale steps sunk into flat paving by the blue-coped parapet, "weird" | `?oddsteps2112=old` | `src/game/desertold.js` (the plaza's stair) |
| 4 | Open crate frames with brick blocks through them, "what is this?" | `?crates2112=old` | `src/game/desertold.js` (the fallen cubes) |
| 5 | He sails from Desert Island on "Doran's boat" and arrives at Citadel on a different boat | `?doranboat2112=old` (the same change as 2) | see below |

The switches are read in `src/game/desertown2112.js` (no imports).

## 1 The ferry quay (FERRYQUAY-2112)

**What the photo shows.** The owner stood by the FERRY board at the arm's root, facing south. Right: the arm, a built
stone pier in dressed setts with a clean coping. Left: the basin's north quay round the moored red-roofed boat (the
kit's `harbourBoat`), which was the terrain's paved splat (large grey squares) falling down a soft bank into the water.

**Cause.** The arm is built (`desertd5.js`: a stone box, the `coping` stone on top at TILE.stone, copings along both
edges). The north quay was only ground: HARBOURFLAT levelled it at 2.3 m, but it kept the splat's look and the ground
grid's one-cell bank down to the water.

**Fix.** `desertquay2112.js` builds the open berth quay as the arm is: from the arm's east face to the parapet's first
stone (x −62.55), its face straight at z −65.3 down to 1.6 m under the sea, the arm's light coping along it, and the
quay's head before the arm (x −81 … −67.6, z −69 … −67.4, where the FERRY board's way comes up) paved the same. Same
two materials as the arm, same 1.8 m repeat, UVs in world metres (no seam where the parts meet), level at 2.31 m (1 cm
over the levelled ground). One collider per part, so he stands to its edge. Added to the island's batch with the arm's
own materials: no draw call added. The ground is not changed. The boat in the basin moved 1.2 m south (z −61.2 → −60.0,
1.73 m from the original's spot, inside the 1–2 m rule): its bow reached 0.9 m past the new face. The breakwater, its
crest and its rock sides are not touched.

## 3 The odd steps (ODDSTEPS-2112)

**Where.** The plaza's stair at the plaza's south-east corner, up the north bank to the rim walk, beside the
blue-coped parapet (`desertold.js`, "a stone stair from the plaza (0.3) up to the rim walk (2.3)").

**Cause.** HARBOURFLAT made the north bank one plane rising 0.8 m a metre, as steep as the stair. The old stair set
each tread 2 cm over the highest ground under it, so its five treads followed the bank and lay half buried in paving
that reads as flat.

**Fix.** The two sides are not level (plaza 0.3 m, walk 2.3 m), so the stair stays and becomes a proper flight: ten
even 0.2 m rises on 0.33 m treads from the plaza at the bank's foot (z −70.7) to the walk at its top (z −67.4), standing
on the bank (0.2–0.65 m proud of it), the same built stone (`stair1812`). It moved 1 m west (x −57.2): its foot now
leaves a way 1.3 m wide past the plaza wall's end, so the gap by the basin still leads from the shuttle's sand onto the
walk (walked by the keys).

## 4 The crates (CRATES-2112)

**Cause.** Two dressings on the same three spots by the crane: D5's three crates (`desertd5.js` HARBOUR_CRATES, the
original's 1.67 m objects) and the older fallen stone cubes (`desertold.js`, body 45) at the same places, each cube
with four strip colliders. **Fix:** with D5 on, the cubes and their colliders are not built; the crates stand on the
ground, nothing through them.

**Overlap scan of Desert Island** (automated runtime, chapter 4, the colliders of the whole island): 903 colliders,
614 of prop size. 62 pairs overlap by 30 % of the smaller footprint or more. The three cube/crate pairs were the only
duplicate dressing. The rest are parts of one object: sign posts in their board, bench seats and backs, pillar bases
and shafts, the hand cart against house S40, the camp's table and awning, the park's balustrade piers and rails, the
jetty head and its posts. Pictures of three of them were looked at (S40's cart, the research post's sign, the camp).

## 2 and 5 The ferry (DORANBOAT-2112)

In progress.

## Tests

`tests/desertown2112.mjs` (SERVE=1, headless Chromium, chapter 4): the quay in the arm's own material and level, its
face straight, the boat clear of it, walked by the keys; the stair's ten even rises, none under the bank, walked up and
through the gap; one crate collider per spot; every `=old` switch restores the old state.
