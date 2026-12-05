# GROBO-120: the Grobos' hands and eyes, and readable faces (ORDER-120)

**The build:** `ccr-c1c2c4b9-dep6ed` at 92b87ad1c, plus this branch (`local/order-120`).
**The machine:** the desktop machine's GTX 1050, Chrome. Nobody was playing on it during the runs.
**The switch:** on by default. `?grobo120=old` gives all three parts as they were: the old models, the old eyes, the old
face shapes.

**What the testers saw (5.12):** Bram by the lane's pump: "the hands are detached, he looks frightened"; and "the facial
expressions are not clear enough".

## 1. The hands
**The cause, checked:** it was a stale skeleton, as the order guessed (HANDS-292's cause).
- The six models (`bram`, `desertTrader`, `doran`, `farmerC`, `farmerC_b`, `hesk_g`) had their hand vertices at y 0.64–0.87.
- The game's hand bone (`characters.js design()`, dumped live with `tools/dump-skeletons.mjs`) is at (0.40, 0.9335, 0.03).
- Their entries in `art/characters/skeletons.json` were older than that. Re-dumped from the game, the six now match it.

**The rebuild:** the six were built again in Blender 5.3 with `tools/blender/cast_poly.py` on the current skeleton.
- The hand now comes straight out of the cuff: its vertices are at y 0.83–1.06, like the Grobos that were already right.
- **The mitt is 1.35× bigger** (the order: try 1.3–1.4×). It is on every Grobo built by `cast_poly.py`, so `councilC`,
  `yorna` and `pim` were built again too, to match (their hands were already in the right place). Pim, a child, is at
  y 0.60–0.82, as before.
- The `.blend` is `art/blender/grobo120/grobo120.blend`.

## 2. The eyes ("he looks frightened")
On the same nine Grobos (`cast_poly.py` `eyes_on(..., calm=True)` and the Grobo `brow_ridge`):
- **The iris:** 0.95 of the eye's height (was 0.78), about 1.22× wider; **the pupil** is 0.52 of the iris (was 0.45), so
  the dark part is about 1.4× bigger.
- **The upper lid** is lower, over the iris's top (the lid strip is lowered by 0.46 of the eye's height).
- **The brows** are relaxed: half the tilt and half the arch they had, and set lower (by 0.22 of the eye's size).
- **The gaze (EYES-304):** the iris sliding up stays under the lid; checked in the expression sheet (worried and
  surprised look up).
- **Baldino** was left as he is: his eyes are small bright dots behind his goggles' lenses (`baldino_poly.py`), with no
  white and no pupil, so the frightened look does not apply to him.

## 3. Readable faces (all the speaking cast)
**The survey:** each dialogue line already sets a face (`main.js faceLine`, FACE-1, called by the box as the line begins).
- **The speaker:** the face comes from the line's intention, the same one the voice uses (`text/voicemeta.js` where it is
  written; else from the words and the punctuation). It holds about 6 s, then eases back.
- **The others in the talk:** they answer more softly (pleased → pleased at half, annoyed → uncertain, and so on) and look
  at the speaker. The speaker looks at the nearest of them.
- **Twinsen in play:** determined in a fight, concerned at low life (`heroFace`).
- **What a face is made of** (`rig.js FACES`): the brow morphs (up, cross, sad), the lids, the smile (the mouth's curve),
  the mouth's width, and the head's nod, tilt and bow.
- **So the problem was the strength,** not missing faces: at the talk camera's size the brows and the mouth's curve moved
  too little to read, and there was no surprised face (it was `curious`).

**Stronger, within the same rigs** (no new morphs, bones or draws):
- **The brows move more:** the brow morphs' deltas are 1.5× (`characters.js addBrowMorphs`). This is on every character
  with brow morphs.
- **A wider smile and a clearer frown:** the mouth's curve is 0.41 of its half-width (was 0.28) (`rig.js _mouthShape`).
- **A real surprised face:** `FACES.surprised` (brows up, the eyes wide, the lids open, the head back a little). Before it
  was the same as `curious`.

**The expression sheet** (`expr-sheet-before.jpg`, `expr-sheet-after.jpg`): happy (`pleased`), worried (`concerned`),
angry (`annoyed`) and surprised, with neutral, on Twinsen, Zoé, Bram, Mira (a Rabbibunny) and Gilbert (a Quetch). A new
game, Citadel, at noon; the camera is placed close in front of each head, as the talk close-up, and stays the same for all
five faces, so the head's own moves (the bow, the nod) show.

**Not done here:** `faceLine` has no surprised face yet (an exclaimed line gets `determined`), and the faces are chosen
per line, not timed within it. That is the facial-acting work, which comes next.

## Triangles per model (the rule: ≤ +15 %, never heavier in all)
| Model | Before | After | Change |
|---|---|---|---|
| bram | 3922 | 3922 | 0 |
| desertTrader (Brix) | 3886 | 3886 | 0 |
| doran | 3650 | 3746 | +2.6 % |
| farmerC | 3874 | 3874 | 0 |
| farmerC_b | 3570 | 3570 | 0 |
| hesk_g | 3944 | 3944 | 0 |
| councilC | 3906 | 3906 | 0 |
| yorna | 4242 | 4242 | 0 |
| pim | 3902 | 3902 | 0 |

- **Doran's +96** came with his rebuild on the current skeleton. The others are the same count.
- **Draws:** none new. Each is one mesh on the cast's material, as before. No new textures.

## The switch (`?grobo120=old`)
- **The models:** the old builds are kept as `assets/poly/<name>_o120.json`; `preloadCharacters` fetches them with the
  switch.
- **The eyes:** they are in the models, so they go with them.
- **The faces:** `rig.js FACE120` (the smile and the surprised face) and `characters.js G120_OLD` (the brows' 1.5×).
- **To build the old way:** `GROBO120_OLD=1` for `cast_poly.py`.
- **Saves:** nothing here is saved. Old saves load as before.

## Pictures (`captures/grobo-120/`)
- `bram-before-after.jpg`: Bram by the lane's pump, before and after: from the play camera (Twinsen 3 m away, zoomed in on
  him) and in his talk (the game's talk camera, zoomed). `bram-full-frames.jpg` has the same four frames whole.
- `six-before-after.jpg`: the six side by side, from the front and at three-quarters, before and after.
- `hands-before-after.jpg`: the hand at the cuff on each of the six, from the side (the hand's front) and at three-quarters,
  before and after. Before: a thin grey wrist under an empty cuff; after: the mitt straight out of the cuff.
  - From straight in front, a Grobo's hands are behind his round belly in the standing pose (old and new alike), so
    the side view is the one that shows the hand's front.
- `eyes-before-after.jpg`: one eye of each of the nine Grobos, close, before and after.
- `expr-sheet-before.jpg` and `expr-sheet-after.jpg`: the expression sheet (section 3). In the "before" sheet the surprised
  column is `curious`, which is what `surprised` was then.

## Not covered
- **The suites:** not run.
- **The UHD 630.**
- **Timing:** none (no measurements for now).
