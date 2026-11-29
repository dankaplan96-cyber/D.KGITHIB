# SHAPES-93: the species' shapes, in the light form (ORDER-93, under 93a)

**The user, 29.11:**
- On Doran's first try (a pea coat, +420 triangles): "better; try to bring the triangles down so it isn't too heavy".
- On the light version of it (+64): "a light version for every character".

Branch `chars/shapes-93`, built on `fix-chars-soft` (the gentle look the user approved). Nothing is merged before the user
approves the pictures.

## The light form
- **Small garment details, laid on each body as it is built:**
  - buttons;
  - a garment's edge or a seam;
  - patch pockets with a flap.

  These are what make a coat read as a coat at play distance.
- **What does not change:**
  - no head, hand or silhouette is reshaped (the user's rule after CHARS-SOFT: small steps);
  - Twinsen and Zoé are untouched.
- **The cost of each detail:**
  - a button is a low dome of 8 triangles (a ball cost 64, and half of it was inside the coat);
  - a strip costs 4 triangles a step;
  - a pocket is a small grid, so it follows a round coat.
- **How they attach:**
  - Each detail takes the weights of the part it sits on, so it moves with that part.
  - Each is coloured by its vertex colours: the look stays one mesh and one material.
  - No bone is added and no program is added.

## Per character (triangles: shipped → now)

| Species | Look | What | Triangles |
|---|---|---|---|
| Grobo | Doran | pea coat: two rows of three buttons beside the trunk, the overlap's edge down one side | 3586 → 3650 (+1.8 %) |
| Grobo | Bram | two breast pockets with flaps on the green coat | 3790 → 3826 (+0.9 %) |
| Quetch | Lhar man (`lharMan`) | the tunic's neck opening and two brass buttons | 3356 → 3380 (+0.7 %) |
| Rabbibunny | Mira | two small breast pockets with flaps beside her buttons | 3238 → 3254 (+0.5 %) |
| Wannie | `zmole1` | three buttons down the robe under the collar | 2578 → 2602 (+0.9 %) |
| Franco | Nara | the robe's wrapped front: its edge from the collar band across to the hem band | 2104 → 2124 (+1.0 %) |

**Not done in this pass (for the user):**
- **Sphero:** no clothes; a detail would only be clutter.
- **Hesk's Rabbibunny pilot body (P208):** a new body, not a light detail. It is its own step.
- **The looks' variants** (`_b`, `_h` and the other people of each race): these follow once the user approves this pass.

## How it is built
- **`tools/blender/details93.py`**:
  - It projects each detail onto the front of the named parts, a ray from the front at each point.
  - It sits each detail 4–9 mm proud.
- **`DET` in `tools/blender/cast_poly.py`** lists the details per look. `DET_OFF=1` builds without them. `DET_PARTS=1`
  lists each body's parts, with names and extents.
- **Doran's coat** is the `placket` option in the Grobo body.
- **The shipped models are not regenerated.**
  - A model rebuilt by `cast_poly.py` from today's skeletons differs from the shipped one in places: Doran's arms by up to
    19 cm.
  - So only the triangles the details add are appended to the shipped file:
    - the same look is built with and without the details;
    - the difference is taken;
    - it is checked: nothing removed, the same bones, every new corner in front of the shipped surface.
- **The shading.** `charlook.py` (the gentle look) gives the new triangles their normals. The shipped triangles keep
  their normals and the AO exactly as shipped.
- **The scripts** are in the local bench (`append93.py`, `finalize93.py`); the steps are the ones above.

## Cost (measured: High, 1280 × 720, GTX 1050, Citadel's square, the row of seven)
- **Draw calls and programs:** unchanged, 256 / 97 at the play camera. The close shots are ±1 call either way: the row's
  culling, not the models.
- **Triangles at the play camera:** 1,083,607 → 1,083,743 (+136).
- **Not measured:** the UHD 630's frame time (93a asks for it; the triangles and draws above are the reason none is
  expected). The user asked for no performance work for now.

## Pictures (`captures/shapes-93/`)
- `doran-light.jpg`: Doran, before | the first try (+420) | light (+64).
- `species-light.jpg`: the five others, before | after, from the front and at three-quarters.
- `play-camera.jpg`: the follow camera, before | after.

## Tests (once each, this branch)
- `tests/face-attach.mjs`: PASS (5 / 0), with every Franco's eyes and mouth clear in every pose.
- `tests/walkers.mjs`: PASS (37 / 0).
- Run headless on SwiftShader, as the tests are written; the pictures are from the GTX.
