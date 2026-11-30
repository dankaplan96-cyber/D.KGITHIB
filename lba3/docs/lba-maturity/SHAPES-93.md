# SHAPES-93: the species' shapes, in the light form (ORDER-93, under 93a)

**The user, 29.11:**
- On Doran's first try (a pea coat, +420 triangles): "better; try to bring the triangles down so it isn't too heavy".
- On the light version of it (+64): "a light version for every character".
- On the first six (one per species), 30.11: "for every character, then Hesk".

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
| Grobo | `bram` | two breast pockets with flaps | 3790 → 3826 (+0.9 %) |
| Grobo | `councilC` | the robe's front edge, collar to hem | 3786 → 3810 (+0.6 %) |
| Grobo | `desertTrader` | two breast pockets with flaps | 3754 → 3790 (+1.0 %) |
| Grobo | `doran` | pea coat: two rows of buttons, the overlap's edge | 3586 → 3650 (+1.8 %) |
| Grobo | `farmerC` | a row of three buttons (his left) | 3754 → 3778 (+0.6 %) |
| Grobo | `farmerC_b` | a row of three buttons (his right) | 3450 → 3474 (+0.7 %) |
| Grobo | `guard` | two rows of three brass buttons | 3838 → 3886 (+1.3 %) |
| Grobo | `pim` | a row of three buttons | 3782 → 3806 (+0.6 %) |
| Grobo | `yorna` | the robe's front edge, collar to hem | 4122 → 4146 (+0.6 %) |
| Quetch | `councilB` | three small buttons on the bodice | 3334 → 3358 (+0.7 %) |
| Quetch | `desertkid` | neck opening, a button | 2876 → 2892 (+0.6 %) |
| Quetch | `desertkid_b` | two buttons | 3360 → 3376 (+0.5 %) |
| Quetch | `farmerA` | neck opening, two buttons | 3276 → 3300 (+0.7 %) |
| Quetch | `farmerA_b` | neck opening, two buttons | 3468 → 3492 (+0.7 %) |
| Quetch | `gilbert` | three buttons down the chest | 4208 → 4232 (+0.6 %) |
| Quetch | `lharMan` | neck opening, two buttons | 3356 → 3380 (+0.7 %) |
| Quetch | `lharMan_b` | three buttons down the chest | 3152 → 3176 (+0.8 %) |
| Quetch | `lharWoman` | three small buttons on the bodice | 2788 → 2812 (+0.9 %) |
| Quetch | `lharWoman_b` | a wrapped bodice's edge | 2964 → 2984 (+0.7 %) |
| Quetch | `lulu` | two small buttons | 3484 → 3500 (+0.5 %) |
| Quetch | `tarra` | a wrapped bodice's edge | 2916 → 2936 (+0.7 %) |
| Quetch | `tim` | neck opening, a button | 2956 → 2972 (+0.5 %) |
| Rabbibunny | `bersimon` | the robe's front edge (beside the beard) | 3360 → 3384 (+0.7 %) |
| Rabbibunny | `farmerB_b` | two small breast pockets | 2860 → 2876 (+0.6 %) |
| Rabbibunny | `lharElder` | the robe's front edge (beside the beard) | 3038 → 3066 (+0.9 %) |
| Rabbibunny | `magus` | the robe's front edge (beside the beard) | 3360 → 3388 (+0.8 %) |
| Rabbibunny | `mira` | two small breast pockets | 3238 → 3254 (+0.5 %) |
| Wannie | `zmole1` | three buttons under the collar | 2578 → 2602 (+0.9 %) |
| Wannie | `zmole1_h` | the same, two below the cowl | 2938 → 2954 (+0.5 %) |
| Wannie | `zmole2_b` | three buttons under the collar | 3030 → 3054 (+0.8 %) |
| Franco | `clerk` | three buttons | 2278 → 2302 (+1.1 %) |
| Franco | `clerk_b` | two buttons | 2516 → 2532 (+0.6 %) |
| Franco | `councilChair` | a wrapped robe's edge | 2484 → 2504 (+0.8 %) |
| Franco | `keeper` | the robe's front edge | 2104 → 2120 (+0.8 %) |
| Franco | `keeper_b` | two buttons | 2472 → 2488 (+0.6 %) |
| Franco | `nara` | a wrapped robe's edge | 2104 → 2124 (+1.0 %) |
| Franco | `nara_b` | a wrapped robe's edge | 2180 → 2200 (+0.9 %) |
| Franco | `nara_c` | a wrapped robe's edge | 2516 → 2536 (+0.8 %) |
| Franco | `oku` | the robe's front edge | 2484 → 2500 (+0.6 %) |
| Franco | `oku_b` | the robe's front edge | 2376 → 2396 (+0.8 %) |
| Franco | `xil` | three buttons | 2104 → 2128 (+1.1 %) |
| elf | `joe` | three buttons | 2424 → 2448 (+1.0 %) |
| Rabbibunny | `hesk` | a new body (below): jacket, collar, pockets, goggles | 3848 → 2932 (-23.8 %) |

The 42 looks with details: 128444 → 129432 triangles (+0.77 %). With Hesk: 132292 → 132364.

**Left as they are (they already have their own buttons, pockets, vests, aprons or emblems, or wear no clothes; a detail
would only be clutter):**
- Quetches: Arthur, Vesk, the workers (`worker`, `worker_b`), the archivists, Dallan, Nell, Kira, the Quetch guard.
- Rabbibunnies: Pippa, `farmerB`, Weaver, Ilka, Odile.
- Grobos: the Grobo guard `vguardG`, Baldino (his own script).
- Wannies: `zmole2`, `zmole1_b`, `zmole2_h` (bib, pocket).
- Others: the Sups (`ztri1`, `ztri2`), the Mosquibees, the Spheros and Ker'aooc, the clone, and Ballastra's canal people (their own script).

## Hesk, a Rabbibunny pilot (P208)
The user: he looked like Doran.
- **`characters.js` `hesk`** is a Rabbibunny now:
  - sandy fur;
  - his orange driving jacket (as before), with a collar and two breast pockets;
  - goggles pushed up between the ears.
  - He takes the Rabbibunnies' CHARS-175 row (B175). His voice and his places stay.
- **The goggles:** new in the bunny head (`cast_poly.py`). Two brass cups round dark glass, 8-sided, turned up with the
  head, and a leather band round it.
- **His model:** lighter than his Grobo body (the table above); 20 bones.
- **His Grobo body is kept as `hesk_g`.** Three walkers wore Hesk's model with their own tint: Hobb (`roomlife.js`), Gurt
  (`roomlife.js`) and Zed (`walkrounds.js`).
  - They now wear `hesk_g`: the same look, skeleton and model file as Hesk had, so they stay Grobos and unchanged.
  - `hesk_g` is in `index.json`, so it loads at start as `hesk` did: one more model there (~1 MB).
- **The skeletons:** `tools/dump-skeletons.mjs hesk` / `hesk_g`; `hesk_g`'s equals the old `hesk`'s.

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
    - the shipped surface is a few mm off the rebuilt one in places (a bust, a coat). A new corner under it by less than
      1.5 cm is brought out to just over it; a triangle whose middle is still under it has its corners lifted by what the
      middle lacks, with the same lift for every copy of a corner, so no crack opens;
    - at the end, every new triangle's corners and middle are at least 1 mm in front of the shipped surface, for all 41 looks added to (Hesk is built new).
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
- `sheet-grobo.jpg`, `sheet-quetch.jpg`, `sheet-bunny.jpg` (with Hesk), `sheet-zeelich.jpg` (Wannies, Francos, Joe): every
  look, before | after, from the front and at three-quarters. A few close shots have a stall in front, because the row
  stands in the square.
- `hesk.jpg`: Hesk: before (front, three-quarters) | after (front, three-quarters).
- `hesk-turntable.gif`: Hesk turning, his idle frozen (`SERVE=1 node tools/turntable93.mjs hesk <out>`, frames to a GIF).
- `species-light.jpg`: the first six (one per species). `play-camera.jpg`: the follow camera.

## Tests (once each, on this branch with everything above)
- `tests/module-parse.mjs`: PASS.
- `tests/walkers.mjs`: PASS (37 / 0).
- `tests/face-attach.mjs`: PASS (5 / 0).
  - Its first run failed on `hesk_g`'s mouth: the test lists the Grobos whose mouth sits under the trunk by look name, and
    that list had `hesk`.
  - The list now names `hesk_g`. Hesk, a Rabbibunny, is checked as every other face.
- They ran headless on SwiftShader, as the tests are written. The pictures are from the GTX.
