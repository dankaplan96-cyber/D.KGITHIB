# BANK-512: banks of ground in front of wall faces, in every outdoor area (GEN-323 plan P-D, registry row 100)

Row 100 ("a black band under the platform") was fixed at one place: WALL-306 moved the harbour platform's south face
out over its bank (`island.js`, `?wall306=old`). The same defect stood in front of other walls. BANK-512 finds it
everywhere and fixes it with one rule at build time. `?bank512=old` puts back the old geometry exactly (the pass does
not run).

Evidence: **automated runtime only (SwiftShader)**: headless Chromium on 4 shared cores, one browser at a time. Nobody
played these spots. The pictures were checked by eye only for what the captions say.

## The defect

The terrain is a grid of triangles (Citadel 0.93 m, the isles about 1.7 m). Where a wall, quay or terrace stands at a
step in the ground (high behind, low in front), the grid's last point behind the face and its first point out are joined
by one steep triangle. When the point behind lies close to the face, or the face is battered, that triangle leans out
past the face. The result is a thin, near-vertical skin of ground in front of the masonry, drawn dark, where the wall
should show.

## The detector: `tests/lib/bankface.js`, run by `tests/bank-face.mjs`

The detector samples every drawn, static, textured, upright face over the terrain every 0.1 m. A sample is **hidden
by a bank** when all of these hold:

- The drawn terrain 2 cm out stands over the sample and is steeper than walkable (`MAX_SLOPE` 1.1).
- The ground 15 cm out lies under the sample.
- The ground falls at least 3 m per metre between the two.
- The sample is above the sea.
- Nothing opaque stands within 0.5 m in front of the sample.

A hit is a 1 m cell of one object where a 0.25 m column is hidden over 0.3 m or more. The test also counts:

- **Fights:** a surface lying in the drawn ground, which flickers.
- **Holes:** a terrain triangle taken out with nothing in its place.

Plain-colour faces are listed and not judged. One example is the Desert's School mask, which is set in its rock wall
by design. The thresholds come from row 100's control: under `?wall306=old` the detector finds the z 44 band at
2.3-2.4 m.

## The fix: `src/engine/bank512.js` `bankMasonry()`

The pass runs once per area at build time: from `main.js` for Citadel and from `regions.js` `finish()` for every outdoor
region. It takes every steep grid triangle (slope 2.5 or more) that hides a sample of a static textured face, plus the
steep triangles joined to it on the same slope in front of that face. Each such triangle is drawn as that face's masonry:

- **Geometry and look:** the same triangle, with the face's material. Its texture coordinates continue the face's own
  mapping, and its other attributes are those of the nearest point of the face.
- **No new draw call:** the triangle is appended to the face's geometry, so the face is drawn or batched as before.
  The bounding sphere keeps its centre, so the draw batches keep the piece in the same cell. A geometry that other
  meshes share would get a mesh that the batches gather instead. That never happened.
- **The terrain:** stops drawing the triangle (`Terrain.hideTris`, degenerate indices).
- **Collision:** nothing moves. Heights, colliders and every height query stay as they were, so walking, saves and
  paths are unchanged.

Guards in the rule:

- **A wall must stand behind the triangle.** From 7 points on it, along the face normal, at least 3 must meet a face, or
  2 must meet one with every point above them meeting one too (a wall's foot). Points under the sea count as backed.
  This keeps a natural cliff around a narrow door jamb as ground. Without this guard, a 15 m brick strip showed in the
  cliff by Citadel's old north door.
- **Walkable ground is never re-skinned.** A face hidden by a walkable lip or slope is set in it.
- **Some pieces are left out:** rocks, moving or toggling parts (vehicles, doors, lifts, `keep`), and plain-colour
  pieces.

## Results (`SERVE=1 node tests/bank-face.mjs`, 17 outdoor areas)

| Area | `?bank512=old`: bank cells (worst band) | Default: banks / fights / holes | Triangles re-skinned |
|---|---|---|---|
| citadel | 42 (2.42 m, the asylum climb) | 0 / 0 / 0 | 150 |
| desert | 5 (0.78 m, the temple step); 5 plain-colour (the School mask), left | 0 / 0 / 0 | 14 |
| isle_otringal | 28 (3.33 m, the upper wall) | 0 / 0 / 0 | 29 |
| isle_platform | 22 (1.23 m, the deck's west face) | 0 / 0 / 0 | 47 |
| isle_mosquibee | 8 (1.1 m, the hill terrace) | 0 / 0 / 0 | 6 |
| isle_knartas | 3 (0.54 m, the shore wall) | 0 / 0 / 0 | 9 |
| hamalayi, p68, isle_celebration, isle_undergas, isle_orchard, isle_oldwatch | 0 | 0 / 0 / 0 | 0 |
| zeelich, ballastra, bl_arches, bl_gardens | N/A: no terrain | | |
| isle_liftdock | N/A: no face over the terrain | | |

- **Verdicts:** `?bank512=old` FAILs (108 bank cells in 6 areas); the default PASSes (68 checks).
- **Row 100 itself** (`QS='&wall306=old'`, Citadel): with BANK-512 off, 59 cells, the z 44 band among them. With
  BANK-512 on, 0. The general rule alone fixes the original spot.
- **Pass cost:** 0-312 ms per area at build time, nothing per frame.
- **Saved outputs:** `captures/bank-512/bank-face-old.txt` and `bank-face-new.txt`.

## Per chapter: `tests/feedback-guard.mjs` BANK

The check scans the outdoor area the chapter's save stands in, as that chapter has it. It steps no play, so the
chapter's story does not move.

| Setting | Chapters 2, 8, 10, 11 (Citadel) | Chapters 4, 5 (Desert) | Chapters 6, 7 (Hamalayi) | Other chapters |
|---|---|---|---|---|
| Default | PASS | PASS | PASS | N/A: a room, or no terrain |
| `QUERY=bank512=old` | FAIL (42 banks each) | FAIL (5 each) | PASS (no bank there) | N/A |

## Other checks

- **Draw calls:** each frame of `tools/bank512-shots.mjs`'s 15 spots draws the same number of calls before and after
  (57-255, recorded in the sheet's captions). No `bank512` mesh is drawn on its own. `extra` is 0 in every area.
- **Stuck sweep:** `tests/stuck-sweep.mjs ONLY=citadel` and `ONLY=desert,isle_otringal,isle_knartas,isle_mosquibee,isle_platform`
  give the same numbers with and without `?bank512=old`. There are 0 trapped spots in both runs. The 3 wedges that are
  not on the known list appear in the old run too: desert (3369.6, -41.7), isle_knartas (2194.4, 1763.9) and
  isle_platform (3923.4, 1808.7). They were not caused by this change. These sweeps ran on a build before the last
  refinements of the rule (the wall-behind guard, walkable ground, the sea). Those refinements only choose which
  triangles are re-skinned, and the pass never touches a collider or a height. On the final build, feedback-guard
  STUCK passes in all 16 chapters.
- **The whole guard, the defaults:** `SERVE=1 node tests/feedback-guard.mjs` was run as chapters 1-8, then chapters 9-16
  (the first run hit its time limit in chapter 9).
  - BANK passes in chapters 2 and 4-8, 10 and 11; it is N/A in the rest. No other column FAILs in chapters 1-10, 13, 14
    or 15.
  - SCENE FAILed in chapters 11 and 12 ("Target crashed": three other agents' browsers were running) and in chapter 16
    (the opening's save mark, after other chapters on the same page).
  - Alone, `CHAPTERS=16,11,12 ONLY=SCENE` passes 11 and 12. `CHAPTERS=16 ONLY=SCENE` passes both by default and with
    `QUERY=bank512=old`. `CHAPTERS=11,12,16 ONLY=SCENE` fails chapter 16 the same way with `QUERY=bank512=old` as by
    default. DENSE-512 recorded the same chapter 16 failure in a multi-chapter run before this change. It
    is a pre-existing, order-dependent failure of the check, not a pass.
- **Rocks:** `regions.js` runs the rock pass (`rocksOutOfBuilt`) after this one. Its result in every outdoor region is
  the same with and without `?bank512=old`. Only Hamalayi has rocks there, and nothing is re-skinned in Hamalayi.
- **Saves:** nothing that is saved changed.

## Pictures

- `captures/bank-512/sheet.jpg`: 15 spots, before (`?bank512=old`) and after, at the play camera.
- Shots: `tools/bank512-shots.mjs` (`TAG=before QS='&bank512=old'`, `TAG=after`).
- Sheet: `tools/bank512-sheet.py`.
- Row 15 is row 100 itself under `?wall306=old`: the black band before, the platform's masonry after.

## Left

- **Mosquibee, the lower step (sheet row 12):** the re-skinned bank reads as a sloping brick buttress beside the wall.
  One of its triangles took a plank piece's texture. This is cosmetic, and the face is not hidden any more.
- **Re-skinned banks keep the bank's shape:** a steep slope of masonry, not a vertical wall. Where the bank was tall, as
  at Mosquibee's hill terrace (row 11), it reads as a plinth or buttress.
- **Plain-colour faces set in the ground are not changed:** for example the School mask's rock wall.

## BANKFIT-612 (6.12): the slivers on Mosquibee

The sheet's rows 11 and 12 showed pale plank strips on Mosquibee's hill: the re-skinned bank had taken a plank's edge
(2 cm across), a deck's edge (10 cm tall) or a lamp's plinth standing 3.2 m up the slope as its wall, and stretched its
texture over a 6-12 m bank. Now only a face at least 0.3 m across and 0.5 m tall, whose foot is within 2.5 m of the
bank's (the water's surface counts as the foot), lends masonry; such a triangle goes to the next face that hides it, or
stays ground. `tests/bank-face.mjs` applies the same rule: a bank hidden only behind a face too small to lend masonry is
reported (`small-face`), not judged.

- Default: 68 passed, 0 failed. `?bankfit=old`: 68/0 (the slivers paint those cells). `?bank512=old`: FAILs as before.
- Masonry triangles: Mosquibee 6 → 2, the Citadel 150 → 149, Otringal 29 → 28 (no bank or strip left in sight there).
- Pictures: captures/bankfit-612/sheet.jpg (before `?bankfit=old` | after: Mosquibee's terrace and step, the Citadel's
  harbour quay, Otringal's lower terrace); captures/bankfit-612/v222-v223-new.jpg.
- Evidence: automated runtime only (SwiftShader).

