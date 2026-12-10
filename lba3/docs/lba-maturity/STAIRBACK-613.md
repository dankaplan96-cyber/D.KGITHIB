# STAIRBACK-613: no flight of steps is climbed from behind or from its side

FEEDBACK-REGISTRY row 289. On by default; `?stairback613=old` gives the old behaviour.
Evidence: automated runtime only (SwiftShader). Nobody has played this.

## The report

- **Who and when:** itch tester "Vkurbs", 10.12.
- **What he said:** "The character is able to climb up behind the stairs, see the video".
- **What we had:** one frame from the video, sent by the user.
- **Where it is:** Zeelich's Cistern Rise (`src/game/zlift.js`), shown in that frame. It is the stone terrace with the
  round teal-striped cistern on top, by the shuttle pad and the short wooden pier. Twinsen stands at the west end of the
  stair up its south face, beside the bell post and the pier, where the flight's back meets the ground.
- **Same tester before:** MOSQ-812, stuck on Mosquibee's plank steps.

## Cause

Physics: `src/engine/physics.js`.

- A brick marked `stair` never pushes the hero. This is so that the treads ahead do not shove him aside.
- `_ground` gives the highest top within a step (0.55 m) over his feet.
- Several stair builders stack their bricks to have no seam to drop through. Each tread's brick runs on under the
  higher ones, all the way to the head. The builders that do this:
  - the Cistern Rise (`zlift.js`)
  - the isles' flights and landing steps (`zislands.js`)
  - Mosquibee
  - Knartas
- So one point at the back of such a flight holds every tread's top.
- From behind, he walked in at ground level and stood on the lowest tread (0.3 m). Each frame, the next top was then
  within a step, so he rose through the whole flight in place: 3.6 m in about 12 frames at the Cistern Rise.
- The rail across the head did not stop him: it starts 3.4 m up.
- Flights built from separate bricks had a related fault. From a side, he walked into the treads and stood inside them
  at ground level, with nothing pushing him out.

## Fix

The fix is in the engine and applies to the whole game.

- A move into a `stair` brick that stands more than a step over his feet is refused, as a wall's move is.
- This only applies when the brick also reaches down past his head, so a slab he can walk under is not affected.
- The test is folded into `_ground`'s own loop as `_stairWall`, plus one check of where he stands, only when it is set.
- `_tryMove` and `_outOfSolid` both apply the refusal.

Unchanged:

- **Already inside such a brick** (a placement, an old save): his moves are not refused, as before.
- **Ground height:** `fall()` and `_ground`'s height are untouched, so placements and saves are unaffected.
- **The front:** each next tread is within a step, so nothing is refused there.
- **NPCs:** they use the same move, so they get the same rule. Up the front nothing changes for them.
- **Collision:** nothing visible changed, and no collider was removed.
- **Text:** no new text.

## Test

`tests/stairback613.mjs` runs `tests/lib/stairback.js` in the page.

**Which flights.** Every flight is found from the colliders, not from a list:

- a run of 3 or more box bricks of one width
- each one touching the next
- each top 0.08-0.5 m over the one before
- each front 0.12-1.6 m further on
- rising 0.8 m or more in all

Stepping stones, stepped daises and a floor under a flight are not flights.

**Where.** The test enters every area the game builds:

- Citadel
- 167 regions and rooms (`regions.js`)

**How the hero moves.** By input: Classic controls, Up held, and for jumps Athletic with Space. Each flight is tried:

- **from behind:** 3 points across its back, 3 headings each, at 30 and at 60 fps
- **from both sides:** at each step, or every other step on a long flight
- **on foot and with a running jump**
- **up its front:** from the foot to the head and back down, walking, and again at an Athletic run with 1/30 s frames
  (the game's longest step: 0.165 m a frame, so no move may span two treads)

**What fails:**

- standing with his middle inside the steps' solid
- mounting the flight more than a step over the ground beside it
- with a jump, mounting it more than a jump reaches (1.45 m)
- rising 0.6 m or more on the flight within 0.3 m across

**Listed, not judged.** Ending more than 0.6 m over the start by steps that are each within reach of the ground
beside them. These are open sides:

- a platform at the steps' own level (Ballastra)
- a hillside (Hamalayi)
- a lower flight's landing (the asylum)
- a ledge jump onto a side under 1.45 m

Also checked: a control Athletic jump on the flat rises 1.13 m, so the jump half of the test is real.

**How this differs from the brief.** The brief said to fail when he ends more than about 0.6 m above his start, jumps
included. A height rule alone fails legitimate places: a jump lands on any ledge up to 1.19 m, and some flights have a
side open to a platform or hillside at the steps' own level. So the judge above is used, and those ways are listed
instead. In the last run, 19 flights had such ways (20 in the run before, the asylum's landing too):

- **On foot, over 0.6 m:** Hamalayi (4270, 39.1), one side, 0.64 m (the hillside); Ballastra (3002.5, -2999.9), one
  side, 0.70 m (the platform). Each step was within a step of the ground beside it.
- **With a jump, over 0.6 m:** 19 flights, 0.61-1.66 m. Each mounted the flight within a jump's reach (the 1.66 m one
  landed at 0.72 m and walked on up). Citadel 3, cellar, c3shaft 2, desert 2, Esmer base 3, Hamalayi,
  Tralu's cave, Ballastra 2, Ballastra's arches, the Otringal bar, Knartas 2.

**Stair bricks in no flight.** The rule keys on the `stair` flag, so it also applies to 229 flagged bricks that are in
no flight found here. They are:

- ring and tier steps (cylinders: Citadel, Zeelich, Ballastra's arches);
- LBA1 rooms' slope cells (the asylum);
- Otringal's plank walk (`otrplank613.js`);
- landings and single steps.

Their fronts are not walked by this suite. They are covered by the stuck sweep and by `tests/deadends67.mjs`, which
walks the plank crossing (see Regression runs).

### Results (10.12, this branch)

| | `?stairback613=old` | now |
|---|---|---|
| Flights found | 72 in 27 areas | 72 |
| Ways in tried | 231 | 231 |
| Flights failed | 16-18 (see below) | **0** |
| Fronts climbed (up and back down), walking | 52 of 61 | 52 of 61, the same flights |
| Fronts climbed at an Athletic run | - | 52 of 61, the same flights |

**Fronts.** 11 flights have no clear foot or first step. The 9 that do not climb fail the same way with
`?stairback613=old`. They are test paths, not regressions:

- a dialogue opens on the way (Otringal, Mosquibee)
- a turn at a landing
- a door at the head

**The 18 flights that failed with `?stairback613=old`.** Two runs: 18, then 16. The asylum's two flights failed only
in the first run.

Climbed on foot:

- **Zeelich, the Cistern Rise (the report):** from behind, up 3.6 m (7 of 9 ways), and also with a jump.
- **Mosquibee, the steps at (2551.5, 1824.4):** from behind, up 2.2-2.5 m.
- **Knartas, the two flights at (2205, 1783):** from the side, up 0.7-1.26 m.
- **Citadel, the stair at (-107.5, 95.4):** from the side, up 0.75 m.
- **Hamalayi, the stair at (4270, 39.1):** from the side, up 0.84 m.
- **The asylum, (6974.9, 16.5):** from the side, up 0.67 m.

Walked into the treads' solid from the side, without climbing:

- the cellar
- Esmer base (3 flights)
- the asylum
- Tralu's cave
- the Zeelich terminal (2)
- Ballastra
- Ballastra's arches
- the Otringal bar

**Chapters.** The Cistern Rise stands from chapter 3, Zeelich, onward. The isles' flights stand wherever their isle is
reachable. The physics rule holds in every chapter.

### Before and after sheet

`captures/stairback613/sheet.jpg`, made by `tools/stairback613-shots.mjs` and `tools/stairback613-sheet.py`.

- **What it shows:** the hero walked into the Cistern Rise from behind at its west end.
- **Before:** he is on the steps, 3.6 m up after 0.8 s.
- **After:** he stops at the back of the flight.
- **The middle row:** the video frame's view, from the south-west, over the pier.

## Regression runs

Automated runtime only (SwiftShader).

- **PASS:** `tests/mosq812.mjs`, `tests/sewer-steps.mjs`, `tests/walkers.mjs` and `tests/zeelich-doors.mjs`.
- **`tests/stairback613.mjs`:** PASS, 8 of 8, with fronts at an Athletic run.
- **`tests/deadends67.mjs`:** PASS, 33 of 33. This includes Otringal's plank walk over and back on foot.
- **`tests/stuck-sweep.mjs`:** PASS on the 13 areas that have flights (0 trapped, 0 new notches).
- **`tests/stuck-sweep.mjs` on the 7 areas with loose stair bricks only** (house, butemple, wtent, sewer, otrhotel,
  celtemple, isle_otringal): 0 trapped.
- **`tests/feedback-guard.mjs` with `CHAPTERS=1,4,8`:** PASS, 32 of 32.
- **Already failing.** These fail the same way with `?stairback613=old`, so the change did not cause them:
  - `tests/second-shift.mjs` J3/J4: Wenna is not seated in the Ballastra cradle chair.
  - `tests/cave-stair.mjs`: one kerb check.
  - `tests/arrival-steps.mjs`: the desert draw batches.
  - The stuck sweep on the 7 loose-brick areas fails on one new wedge at Otringal (1918.43, 1846), 37°, held. It sits
    between the plank walk's brass post and a chamfer at the yard plank's shore end. It is the same with the old switch,
    so it is not from this change. It belongs to the OTRPLANK-613 owner.

## Left and uncertain

- **His body against the back face.** The test looks at his middle, so his body can stand up to his radius (0.4 m)
  into a flight's drawn back or side face. A push with his radius was not used, because on narrow treads it pushes him
  back down the front. In the sheet he reads as standing against the wall.
- **A jump under a stair's slab.** His head can still pass a slab's underside. This is not a climb. WALL512 covers
  walls marked `wall`, but not stair slabs.
- **What the video showed.** We only had one frame, so it may show another way up as well.
- **Story states.** Flights that exist only in other story states (for example `?mosqlift=old`'s plank steps) were not
  swept. The physics rule does apply to them.
