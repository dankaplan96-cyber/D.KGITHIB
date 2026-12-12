# P68-PEOPLE-119: Principal Island's people, each a look of their own (ORDER-119, #68)

**The build:** `ccr-c1c2c4b9-dep6ed` at d5deba5c1, plus this branch (`local/order-119`).
**The machine:** the desktop machine's GTX 1050, Chrome. Nobody was playing on it during the runs.
**The switch:** on by default. `?people119=old` gives the looks they wore before. The island itself stays behind
`?principal68=1`, as before.

**What they wore before:** four of the island's speaking people had borrowed, recoloured looks:
- Brannoc wore `farmerC` (a Grobo);
- Merrow wore `archivist_b`;
- Hessa wore `farmerB` (a Rabbibunny with an apron);
- Lio wore `desertkid_b` (the Desert's sun hat).

Corporal Tull (`fcloneOld`) is kept as he is.

**Names:** the order says "Liu", "Brannok" and "Maro"; the game's own text has Lio, Brannoc and Merrow (Hebrew: ליו, ברנוק,
מרו). These are the same people.

## Who they are now (`characters.js` p68*, `tools/blender/cast_poly.py` CAST p68*)
| Person | Species and build | What they wear | Where |
|---|---|---|---|
| **Hessa** | A Quetch woman, slim, 0.9 | A long faded rust dress, a shawl knotted at the neck, a blanket roll tied across her back on a strap: travel-worn, off Doran's boats | The quay, by the boat |
| **Lio**, her son | A Quetch boy, 0.62 | A short blue tunic, brown trousers, his own small roll on his back | Beside her |
| **Brannoc**, the locksmith | A stout older Quetch with a grey moustache, 0.96 | A violet tunic, sleeves rolled, a leather apron with a pocket, an iron ring of four keys at his left hip | Behind his counter |
| **Merrow**, the librarian | An old Rabbibunny, a little stooped, 0.84 | A buttoned cardigan with patch pockets, spectacles; his notebook (the kit he had) | The Library |

- **Style:** LBA1/2 everyday clothes, not fantasy-medieval. They are built on the game's existing rigs, so every animation
  drives them.
- **Brannoc as a Grobo:** I tried this first. The Grobo body is built in its own branch of the builder and took neither the
  apron nor the keys, so he became a Quetch (see `turntable-p68Brannoc.jpg`).

## How they were made
- **The looks:** added to `src/game/characters.js` (after `fcloneOld`). Like his, they are not in `assets/poly/index.json`:
  `story/p68.js` fetches them with `loadPolys` when the island is first built.
- **Two new touches in `cast_poly.py`:**
  - `bundle`: a rolled blanket tied across the back, two cords, a strap over the shoulder;
  - `keyring`: a ring of four keys at the hip.
  - The rest are the builder's existing touches: the neckerchief, rolled sleeves, the apron, the spectacles, the buttons,
    the pockets.
- **The skeletons:** dumped from the game into `art/characters/skeletons.json` (`tools/dump-skeletons.mjs`).
- **The build:** in Blender 5.3 with `cast_poly.py`; the `.blend` is `art/blender/people119/people119.blend`.
- **`lookdev.html` takes `&load=a,b`:** it fetches models that are not in the index first. That is how the turntables were
  made.

## Weight (the rule: characters never heavier)
| Person | Triangles now | The look before | Its triangles |
|---|---|---|---|
| Hessa | 3600 | farmerB | 3124 |
| Lio | 3084 | desertkid_b | 3456 |
| Brannoc | 3936 | farmerC | 3874 |
| Merrow | 3210 | archivist_b | 3488 |
| **All four** | **13 830** | | **13 942** |

- **In all they are lighter** (−112).
- **Hessa is 476 heavier** than the look she borrowed. That is the Quetch woman's dress; the town's other Quetch women are
  3016–3722 (Tarra, Kira, Councillor Sela, Nell).
- **Brannoc is 62 heavier.**
- **One mesh each,** on the cast's material: the same draws as before.
  - Hessa and Lio had no kit pieces.
  - Brannoc's borrowed spectacles (a kit piece, one draw) are gone, and Merrow's spectacles are in his model now, so he
    keeps only the notebook: one draw fewer each.

## Pictures (`captures/people-119/`)
- `turntable-<name>.jpg`: each at 0°, 90° and 180° in `lookdev.html` (the outdoor light), above the look it borrowed.
- `in-game-before-after.jpg`: each at their spot on the island with `?principal68=1`:
  - Hessa and Lio on the quay;
  - Brannoc behind his counter;
  - Merrow in the Library.

  Before (`?people119=old`) and after, from a camera placed in front of each.

## Not covered
- **Their lines and voices:** unchanged.
- **The UHD 630.**
- **The suites:** not run.
- **Timing:** none (no measurements for now).
