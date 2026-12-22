# DESERTTOWN2-2112: the ground round the harbour and in the town's south half, as LBA2 has it

The owner, 22.12, after the compare sheets (LBA2 left, ours right): build it. His rule for this island is "as identical
to LBA2 as possible". Registry row 418. Branch `local/deserttown2-2112`, from 12ec39160. Switch `?deserttown2=old`
(also off under `?desert1812=old`, `?harbourflat=old`, `?ferryquay2112=old`, whose levels it stands on).

Files: `src/game/deserttown2.js` (the plan, the levels, the paint; no imports but math), `src/game/deserttown2build.js`
(what is drawn), small hunks in `desert.js`, `desertflat.js`, `desertold.js`. Positions are desert-local metres.

## What was read from the original

The outlines come from LBA2's own ground: each textured triangle sorted by its texture (cobble, its edging, grass,
quay brick, sand court) or its colour ramp (grey concrete, brown earth, sand). They were not taken from the pictures.
Nothing of LBA2 is in the repo: the sheets and tables stay under `C:\Users\danka\dev\setup\lba2study`.

The original's block is turned 5° to our axes. Our quay ring and houses stand square, so the lanes are squared up on
the ground's 1 m grid. That is where most of the differences below come from.

## What was built

**Harbour**
- The landing: cobbled lanes round a strip of lawn, x −66 to −41, z −90 to −71. The saucer stands wholly on paving.
- The lane down the basin's east side (x −46 to −42) and its ramp up to the town's gate (0.3 to 1.85 m, z −52 to −48).
- The lawns: the big one (12 × 22 m) in a stone edging with the original's three palms (two dry ones are new; the green
  one stood there), the strip between the two arms of the landing, the strip along the quay ring's foot.
- The apron: flat concrete at 1.3 m west and north of the crane and the white blocks, out to the FERRY board, with a
  stone wall on its north and east sides and the original's ramp down at its north end.
- The town's north edge stands on a stone wall over the lawn, as the original's.
- The bare sand strip by the south quay (z −47.6 to −46) is the town's own slab paving, level at 1.85 m. The quay is a
  0.45 m step up from it, like the channel quay's side.
- Two teal-capped bollards at the foot of the gate's ramp (the original's body 18).

**Town, south half**
- The lane between the houses at 2.8 m (z −13 to −9), with four ways off it: the ramp from the plaza, the ramp from the
  beach, the lane south to the arch (it meets the quay flight's top step), and the slope east to the low lane by the
  ridge, from where a ramp climbs to the terrace and Baldino's door.
- The terrace behind the domed house level at 3.85 m on a stone wall; the lattice stands on it.
- The two leopard-spotted rocks behind the domed house, 4.5 and 4.8 m. Our own
  shapes (broken-faced crags, one a leaning horn). Their pattern is our own drawing: `deserttown2build.js` paints a
  256 px canvas from a seeded random sequence. No texture data of LBA2 was read or traced for it.
- The earth beds: the terrain's trodden earth between the houses and the lanes, and on the terrace.

## How one floor is kept

- He walks on the terrain. Each area is held at one level, or on one straight ramp (`dt2Ground`).
- The lanes' paving is drawn at exactly that height, and the terrain under it is drawn 0.25 m lower (`dt2VisY`, the
  drawn points only; 1.2 cm at a lane's edge). So no two surfaces share a plane and nothing flickers. The paving needs
  no colliders.
- The kerbs are cut into the same plane as the paving, not laid on it.
- A level changes by a ramp or by a wall one ground cell wide with one collider, never by paving bent over a slope.
- The concrete is level to a straight stone kerb about a metre short of the big rock, along its ramp and by the FERRY
  board (the coordinator's note on the first picture: it had been painted up the rock's foot).
- Lawns, concrete and earth are the terrain's own paint, with the textures the island already had.

The lanes' stones are the breakwater's paving (BREAKWATER-2012, the owner's pick there), a shade greyer. It is the
calmest texture we have that looks like LBA2's irregular cobbles. The kerbs and walls use the quay ring's two stones.

## What moves with it

- Small goods set out by the houses (`dress139world.js`) keep off the town's lanes (`dt2Keep` in `containers.js`). In
  the first town picture a quern and its jar had moved to the lane's kerb by the house wall. They stand by Hanna's
  house again, where they were. The thin wedge beside them is not a gap or a second surface: it is the kerb of the
  ramp to the beach, going down along the foot of the low wall.
- An old save on this ground whose floor is up to 1.4 m off the new one stays where it was made, on the new floor.
  Without this, desert.js's rule for the town as it stood before 18.12 would have sent it to the plaza or the oasis.

## Distance of each outline from the original's (metres)

Every half metre along our edge, to the nearest edge of the original's same surface.

| Outline | mean | largest |
|---|---|---|
| North block n | 0.37 | 0.75 |
| North block e | 0.74 | 1.06 |
| Upper arm n | 0.34 | 1.06 |
| Upper arm s | 0.26 | 0.52 |
| Landing w | 0.21 | 0.52 |
| Landing e | 0.58 | 1.12 |
| Lower arm n | 0.54 | 1.00 |
| Lower arm s | 0.69 | 1.46 |
| Lane w | 0.37 | 0.88 |
| Lane e | 0.42 | 1.01 |
| Gate ramp w | 0.26 | 0.75 |
| Gate ramp e | 0.36 | 1.04 |
| Big lawn n | 1.33 | 1.82 |
| Big lawn e | 0.88 | 1.82 |
| Big lawn s | 1.29 | 1.82 |
| Big lawn w | 0.49 | 1.33 |
| Strip between arms n | 0.26 | 0.52 |
| Strip between arms s | 0.56 | 1.00 |
| West strip w | 0.25 | 0.67 |
| Ring strip e | 0.38 | 0.88 |
| Apron n | 0.37 | 1.31 |
| Apron e | 1.05 | 2.47 |
| Town e-w lane n | 0.56 | 1.98 |
| Town e-w lane s | 0.45 | 0.88 |
| Beach ramp n | 0.53 | 0.98 |
| Beach ramp s | 0.39 | 0.64 |
| Plaza ramp w | 0.34 | 0.73 |
| Plaza ramp e | 0.09 | 0.25 |
| N-S lane w | 0.20 | 0.50 |
| N-S lane e | 0.27 | 0.52 |
| SW lane n | 0.29 | 0.64 |
| SW lane s | 0.40 | 0.75 |
| East corner e | 0.79 | 1.25 |
| Up w | 0.41 | 0.88 |
| Terrace lane n | 0.62 | 0.75 |
| Terrace lane s | 0.14 | 0.35 |

The mean over the 36 outlines is 0.5 m. The largest single point is 2.5 m, at the north corner of the apron's east
edge. Areas: lanes round the harbour 445 m² (original 459), lawns 370 (403), lanes in the south half 210 (232).

## Different on purpose

- Squared to our axes (above).
- The strip of lawn between the landing's arms ends at x −52, not −44.5, so the saucer's feet all stand on paving. In
  the original that end lies under the saucer.
- The original's 6 m wide slope from the landing up to the quay is still our stair (ODDSTEPS-2112).
- The bank of sand that ran up to the quay's east side is gone: the original has a wall there with lawn at its foot. The
  ways up are the plaza's stair, the yard's ramp and the step from the town's edge.
- The low blue wall along the old plaza's east edge is not built: it crossed both of the landing's lanes.
- The spotted rocks are about a third slimmer than the original's, so the boy's mark (−47, 2.6), his way to his
  pebbles and a way between the rocks stay open.
- The horned pillar on the apron's corner stays; the original has a double lamp on that spot.
- The town's north half keeps its slab paving. The original has the same cobbles there.

## Joins for DESERTPATHS

Every lane ends in a kerb on level ground, where a pale path can meet it:

| Where | Point | Height |
|---|---|---|
| Landing, east edge | (−41, −85…−71) | 0.3 |
| Landing, north edge | (−64…−55, −90) and (−55…−41, −85) | 0.3 |
| Apron's north ramp | (−72…−68, −96) | 0.3 |
| Beach ramp's foot | (−63, −14…−10) | 0.4 |
| Low lane, east and north edges | (−38, −13…−9), (−41…−38, −13) | 1.8 |
| Terrace lane, east edge | (−38, −5…−2) | 3.85 |
| Terrace, south edge (eased up to the pass) | (−51…−42, 5) | 3.85 |

## Tests

All at 945977994, automated runtime only (headless Chromium on the desktop's RTX 4060), one at a time on 22.12.

| Suite | Result |
|---|---|
| `deserttown2` (new) | 11/11 |
| `harbourflat2012` | 6/6 |
| `desertown2112` | 17/17 |
| `finish2112` | 2/2 |
| `desertwalk2112` | 9/9 |
| `chapter4` | 61/61 |
| `module-parse` | pass |
| `feedback-guard`, chapter 4 | 13/13 |
| `breakwater2012` | 6 pass, 1 fail, not from this work: with `?deserttown2=old` it fails the same check. Its old switch no longer brings the flagstones back, because FINISH-2112 paves the breakwater's slabs under either switch |
| `desertrooms2112` | 32 pass, then it stops at the planner error known on this base |
| `desert-break` | 11 pass, 1 fail, part C: the camera is closer than 5 m for 72 % of the walk out from the café's counter. The base has the same 72 % (limit 60 %); the cloud is on it |

**No older test file was changed.** Two levels that `harbourflat2012` reads from `desertflat.js` changed on purpose:
- The town's step by the south quay is level at 1.85 m. It was a slope from 2.3 m, drawn as sand.
- The yard's east edge ends at z −77, where the apron's wall begins, not at −82.

`desertown2112` still walks "up from the sand east of the quay" and arrives, but by another way: its walker plans its own
route, and the bank it used to climb is a wall now. The check does not show which way it went.

First runs that failed, and what was wrong: the ground came through the yard's built ramp (`desertown2112`); the lawn's
easing reached into the town's paving at the gate (`harbourflat2012`); the ground was drawn level with a wall's top by
the same ramp (`deserttown2`). All three were mended in the source. In `deserttown2` itself two checks were corrected:
a rock's foot may be buried where the ground rises behind it, and a house he walks into needs no E prompt.

Not checked: played by hand, other chapters than 4, Low and Medium quality, night light, frame rate or memory.

## Pictures

`lba3/captures/deserttown2-2112/`, before on top, after below, play camera. The sheet from above with the original is
study material only: `C:\Users\danka\dev\setup\lba2study\desert\review\2212\11-deserttown2-original-before-after.jpg`.
