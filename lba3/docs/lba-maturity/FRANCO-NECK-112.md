# ORDER-112: the Francos' neck in close shots (P246)

Branch `local/order-112`, from `ccr-c1c2c4b9-dep6ed` at bc305050. Real GPU (GTX 1050, Chrome).

## What was wrong
- **The bend:** the head's weight went 0 → 1 over 8 cm right at the collar (Nara: 1.32–1.40 m). A nod or a turn broke the
  capsule in one crease at the collar's top, and the head read as a ball sitting in a cup.
- **CHARS-276's `neck246` pass** (`heads276.js`, run on the loaded model) cut that strip into rows and rolled the collar's
  lip. Turned and nodded, the collar's top still opened under the chin. The user's crop (2.12) shows it: the robe's inside
  seen through a hole.

## The change (Blender, `tools/blender/cast_poly.py` `build_esmer`, F112; `ESMER112_OLD=1` builds the old)
1. **The bend runs from the robe's top, a third down the chest, up to the face** (the face itself stays rigid on the head,
   as CHARS-175 made it). The collar rides the bend and tilts with half the nod.
2. **A taller, fuller collar roll** (0.655–0.705 H, rolled out 1.3–1.9 × the old roll) wraps the neck instead of a lip under
   the chin.
3. **A sleeve of skin inside the collar** (0.60–0.715 H, a little narrower than the capsule, bending with it). Whatever the
   head does, the collar's opening shows skin.
- **Rebuilt** (dump-skeletons, cast_poly, charlook, as the other looks): nara, nara_c, oku, xil, keeper, keeper_b, clerk,
  clerk_b, councilChair, each marked `"neck112": true`.
- **Not rebuilt:**
  - nara_b and oku_b keep their files: oku_b's long robe takes another path through `build_esmer`, and nara_b's rebuild
    came out the same in triangles but different everywhere (the shipped file is from another build), so neither was touched.
  - Say if they should follow.
- **Triangles:** +6.0 to +7.2 % per file (2,234 → 2,394 on Nara). In the game it is +0.0 to +1.2 %, because the
  `neck246` pass (+160) no longer runs on these models. Same rig, animations, material and draws.

## Code (one line, said here as the order asks)
- **What:** `heads276.js` `neck246` returns early on a model with `neck112`.
- **Why:** run on the rebuilt models it re-cut the new collar and opened it again: `captures/franco-112/nod-close.jpg`
  showed shards before this line.
- **Not touched:** `characters.js`.
- **The switch:** there is no `?franco112=old` in the game. A switch needs the old files kept and chosen in
  `characters.js`, after HANDS-292.

## Pictures
- `captures/franco-112/before-after.jpg`: Nara, Keeper and the council's chair. Head and shoulders at a three-quarter
  talk-camera distance, at rest, nodding, turned and nodding, and turned from the front. In each pair the left is the
  current build and the right is this one.
- `captures/franco-112/nod-close.jpg`: Nara turned and nodded, close. Left, the collar opened under the chin; right, joined.
- **Not taken:** play-camera shots. At the play camera's distance the join is a few pixels. A real talk with Xil on the quay
  was looked at; this build's talk camera there is the play camera.
