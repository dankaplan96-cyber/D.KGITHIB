# ISLES-1912 I0: the seven LBA2 islands split one file per island, with anchors (no visible change)

19.12.2026, local agent (RTX 4060 desktop). Branch `local/isles-1912-i0` from `origin/ccr-c1c2c4b9-dep6ed`.
Background: `LBA2-AUDIT-1912.md` section 13.3 (build plan) and the owner's decisions of 19.12 (positions within 1-2 m of
the original, Otringal fully paved, doors to the original's spots later per island, Citadel not touched, no dome).
The cloud approved I0 including the story files' anchor change (CLOUD_ORDERS.md, "19.12 evening (cloud): ISLES-1912
answers", item 1), on condition of a zero-diff compare.

## What changed

**One file per island**, `src/game/isles1912/`:

| File | What moved there from `zislands.js` (unchanged) | ANCHORS (island-local m) |
|---|---|---|
| `otringal.js` | STYLE.otringal; OTR (OTR-VARIETY's merges, kinds), otrLayout, otrHouse, OTR_LBA2, OTR_SHAPE, otrShape, OTR_DRUMS167, otrLayout167 | square (-5, 6.6), grandHall (5.6, -23.9), hallSteps (5.6, -16.2), market (-14, 8), causeway (17.6, 44.7), yardGate (37.6, 44.2), bridgeFoot (-21, 51), swIslet (-44.6, 55.6) |
| `knartas.js` | STYLE.knartas; KNA_JARS167, knaLayout167 | harbour (-13.5, -22), light (-33.5, -17.6), village (22, 22), goldHut (22, 15), quill (-30, -18) |
| `mosquibee.js` | STYLE.mosquibee; MOSQ812 (exported: zislands.js imports it) | hives (27, -6), greatHive (27, -11), meadow (30, -30), stepsHead (20.2, 31.9), bridgeHead (7.5, 28.4), honeyIslet (-12.5, 23) |
| `celebration.js` | STYLE.celebration; CEL166_ENV | figure (2.2, 0.6) |
| `undergas.js` | STYLE.undergas; UND_DROP167, undLayout167 | gasWorks (-15, -25), pump (-13, -17.5), holder (-12.5, -33), lookout (20, -10) |
| `platform.js` | STYLE.platform; platLayout167 | company (27, -26), mine (27.5, -9.5), lift (27, -21.5), village (30, 18), chapelDoor (32.7, 27), bell (38.3, 29.8) |
| `liftdock.js` | STYLE.liftdock | lift (-3.8, 7.2), tower (-3.83, 3.33), crane (9.4, 3.3) |
| `common.js` | SLOTS and ISLE_AT (zislands.js re-exports both); at167, ground167; the switch | `anchorAt(isle, A, dx, dz)`: world point = island origin + anchor + offset |

Each style entry now reads its landmark numbers from its anchors (the target the arrival faces, the landmark pieces'
places, the signs), the same literals as before, so when an island's branch moves a place its style and its story
spots follow one number.

**The switch.** `?isles1912=old`: all seven islands exactly as before the ISLES-1912 branches; `?isles1912<island>=old`
one island (e.g. `?isles1912otringal=old`), for testing. In I0 nothing reads it yet (both ways give the same islands);
each island file exports `NEW1912` for its branch.

**zislands.js** keeps the builder (`analyse`, `planIsland`, `buildIsland0`), the island-wide tables that are keyed by
name (BARE, KNA_PAL, WEDGE-612's and CLUTTER-613's moves, FOOT, HGT) and the two places of ours (orchard, oldwatch).
The island files are imported last, so they evaluate after every module zislands.js already imported (no new cycle;
`world167.js`, `celeb166.js` and `franco.js`, which they import, do not read them).

## Story spots: converted (approved)

`story/depth.js`, the far-side spots (ISL-3, `FARS`, lines 126-128): each point is now `anchorAt(island, anchor, dx, dz)`:

| Spot | Anchor | Points (offset m) |
|---|---|---|
| `yard` (Otringal) | causeway | near (0, 0), nPost (0.7, 1.8), rock (9.9, -0.7) |
| | yardGate | far (0, 0), fPost (-0.2, -1.8), thing (0.2, 4.4) |
| `quay` (Otringal) | bridgeFoot | near (0, 0), nPost (-0.6, -1.5), rock (-11.5, 1.0) |
| | swIslet | far (0, 0), fPost (-0.7, 0.7), thing (-0.8, -5.0) |
| `honey` (Mosquibee) | bridgeHead | near (0, 0) |
| | honeyIslet | far (0, 0), thing (1.9, -0.4) |

Ids, flags, `y`/`top` values and the record shape are unchanged. `story/islandpeople.js` and `story/liftbelow.js` hold no
island coordinates of their own: they read what the builders hand them (below), so nothing there needed converting.

## Story spots that follow their builders (listed, not converted; for the island branches)

These read positions from the built island or from non-story files. When a branch moves the place, the spot moves with
it if its source moves; each branch checks them.

| File:line | Spot | Its source |
|---|---|---|
| `story/islandpeople.js:99` | the hotel's coin machines | `otrhotel.js` HOTEL.machines (a room; follows the hotel's door) |
| `story/islandpeople.js:104, 145` | Knartas' quay light and its prompt | `islandlife.js:431` (local -17.3, -22.4 / -20.6 from the island origin) |
| `story/islandpeople.js:105` | the Platform's bell clapper | `islandlife.js:469` (beside the mine's mouth, R.wannie.mine) |
| `story/islandpeople.js:70, 165` | the Orchard's beacon (ours, not LBA2) | `islandlife.js:456` |
| `story/islandpeople.js:107` | the Old Watch's telescope (ours) | R.pois 'TELESCOPE' |
| `story/liftbelow.js:100-101` | Gant at the Wannie mine | `zislands.js` R.wannie.mine (platform anchor `mine`) |
| `story/liftbelow.js:180-182, 446, 542-544` | the Lift Dock's lever, its front, the ride | `zislands.js:2269` R.lift (the lift dock's plan, `lifts69.js`) |
| `story/keysclover.js:131, 232-248` | K2's pump-house door (Otringal) | the shut door `otringal-16-6` by id: **its id is its spot**; I1b must keep the id or map it |
| `story/wave4.js:167` | the bar's door hook | `otrbar.js:224` (the house's fit; fallback world (1857.8, 1799.6)) |
| `story/wave8.js:132-136` | Otringal's market stall | R.items 'stall' (planner) |
| `story/arsenal.js:49, 191-216` | Under Celebration's adit | offset (-13, -6) from R.pad |
| `story/wave5.js:158, 258` | Under Celebration's seam | the adit's place |
| `story/francos.js:39` | the Francos' dig (Knartas) | the gold hut `knartas-22-15` (knartas anchor `goldHut`) |
| `celtemple.js:39` | Celebration's temple portal | PORTAL (2.2, -9.2) local; the hall's return spot (I4 moves the temple door, approved) |
| `lifts69.js:63` | Mosquibee's honey lift deck | world (2571.5, 1828.2) (not anchored: not a story file) |
| `otrhotel.js:183` | the hotel's door fallback | world (1884.6, 1789.8) |
| `islandlife.js:90-230` | the islands' residents' round stops | island-local numbers (the plaza's stalls, fountain, pad) |
| `islandlife.js:406` | Celebration's lantern stand | local (-4.45, 2.55) |

## Test

`tests/isles1912i0.mjs` (short): the switch both ways (`common.js` read as the page reads it), then chapter 4
(`base-07-dig`), all seven islands built, with and without `?isles1912=old`, against a dump recorded on the parent
commit (`I0REF`): every mesh (world vertices: bounds, centroid, vertex hash at 0.1 mm; instanced meshes per instance),
every collider, the ground on a 2 m grid, every number in the island's room (pad, board, givers, items, shutDoors,
pois, peopleSpots, landmark, route, ...), the story's doors, exits, quest markers and travel points on the island.
The far-side spots' davits, rocks and things are meshes and colliders in the island's group, so they are in the dump.

## Results (19.12, RTX 4060 desktop)

- `tests/isles1912i0.mjs` against the parent's dump (`I0REF`, recorded on 5a979a0b7): VERDICT PASS, 45 passed, 0 failed.
  All seven islands, as it is and with `?isles1912=old`: max delta 0 m on every mesh, collider, ground point, room
  number, door, travel point and marker; every vertex hash equal; nothing gone (Otringal: 220 meshes, 1541 colliders,
  12321 ground points, 1234 room numbers, 150 door numbers). The switch both ways PASS.
- `module-parse` PASS (765 files). `island-doors` PASS.
- `dialogue-check` fails the same way on the parent commit (`tools/he-bundle.mjs`: `he/answer.js` has an
  import/export block): not this change.
- `vehicles2-191`, `life165`, `chapter5`, `purposes`: not run yet (paused by the coordinator 19.12 evening).
