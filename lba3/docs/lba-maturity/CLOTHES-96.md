# CLOTHES-96: everyday clothes, LBA1/2 style, not fantasy-medieval (ORDER-96, P177)

The user, 30.11: "finish your tasks, like the clothes, then take tasks from the cloud".

- **Branch** `chars/clothes-96`, from `ccr-c1c2c4b9-dep6ed` at 430d92f5. That base has 93's light details, CHARS-SOFT
  gentle and CLOTHES-177's colours.
- **Nothing is merged** before the user approves the pictures.

## Who was still in a long robe or a floor-length dress (from `characters.js` LOOKS)

| Look | Who | Before | Now |
|---|---|---|---|
| `lharWoman` | Lhar's women (Dawa, Sana, Oda; Citadel's and the Hamalayi's) | a dress to the floor | a dress to the knee over dark tights |
| `lharWoman_b` | the older Lhar women (Mrs Pell, Mrs Ardo) | a dress to the floor | a dress to mid-calf over dark tights |
| `kira` | Kira, Zeelich's plaza gardener | a dress to the floor, an apron | a dress to the knee over brown work tights, the apron kept |
| `councilB` | Councillor Sela | a rose dress to the floor | the same dress to the knee over dark tights |
| `tarra` | Mother Tarra, Kesh's elder (stooped) | a robe to the floor | a dress to mid-calf over dark stockings |
| `lharElder` | the Lhar elder (Rabbibunny) | a robe to the floor | a long coat to the knee over his trousers |
| `yorna` | Yorna, the Hamalayi's mountain guide (Grobo) | a felt coat below the knee | the felt coat to the knee |
| `councilC` | Councillor Brum (Grobo) | a robe below the knee | a frock coat to the knee |

**Kept as they are, by the order:**
- Twinsen and Zoé; Hesk's pilot body.
- Uniforms that mean something: the clones, the Project's staff (Dallan, the guards, Vesk), and the Esmer/Francos (their
  tube robes are the species).
- The Rabbibunnies done by CHARS-175 (Mira, Pippa, Odile, the farmers, Weaver).

**Kept, a question for the user:** the two wizards, Bersimon and the magus. Their robes and pointed hats are what a
wizard of Twinsun wears in LBA2 too. Say if they should change.

## How
- **The garment's shape changes in the mesh.** The hem moves up, and the legs below show as tights (they were built
  before, hidden under the skirt). Each look's colours stay exactly as baked, so CLOTHES-177's map from them still
  holds.
- **The legs' colour.** It was the dress's own (`pants` = `tunic`). It is now its own: dark tights or stockings, a
  colour no other role uses. CLOTHES-177's `C177` for `lharWoman`, `lharWoman_b`, `kira` and `tarra` names the same new
  `pants`, so the wearer sees them as built.
- **The Grobos' coats:** `cast_poly.py` CAST `coatLong` 0.28/0.3 → 0.5 (the knee). Their front edge (93's detail)
  follows down to the new hem.
- **Each changed look is rebuilt (`redress96.sh` in the local bench; the steps are the repository's own):**
  1. its runtime skeleton is dumped (`tools/dump-skeletons.mjs <look>`), because `hem` sets the skirt bones;
  2. `tools/blender/cast_poly.py` builds the model in Blender, with 93's details (`DET`);
  3. `tools/blender/charlook.py` gives it the gentle soft look.

## Cost (93a: no more draws or materials, the same skeleton, at most +15 % triangles)

| Look | Triangles before → after | Bones used |
|---|---|---|
| `lharWoman` | 2812 → 3052 (+8.5 %) | 21 → 23 |
| `lharWoman_b` | 2984 → 3224 (+8.0 %) | 21 → 23 |
| `kira` | 3400 → 3640 (+7.1 %) | 21 → 23 |
| `councilB` | 3358 → 3598 (+7.1 %) | 21 → 23 |
| `tarra` | 2936 → 2936 (0) | 21 |
| `lharElder` | 3066 → 3306 (+7.8 %) | 18 → 20 |
| `yorna` | 4146 → 4146 (0) | 21 |
| `councilC` | 3810 → 3810 (0) | 21 |

- **What the added triangles are:** the shins and the feet, which now show.
- **"Bones used":** the bones the model is skinned to. Both are the look's own knee/foot bones, already in its skeleton
  (hidden under the skirt before). The skeleton is the same.
- **Draw calls and programs:** unchanged. Each look is still one mesh and one material. At the play camera: 245 / 97
  before and after.
- **Frame time:** not measured (the user: no performance work for now).

## Pictures (`captures/clothes-96/`)
`sheet.jpg`: each look whole, head to feet, BEFORE | AFTER, from the front and at three-quarters. High, 1280 × 720,
GTX 1050, Citadel's square. The tool is `tools/chars168-shots.mjs` `FULL=1`, new here.

## Tests (once each, this branch)
- `tests/module-parse.mjs`: PASS.
- `tools/clothes177-check.mjs` (every baked colour of every C177 look and what it becomes): **0 flags**.
- `tests/face-attach.mjs`: PASS (5 / 0).
- `tests/walkers.mjs`: PASS (38 / 0).
- They ran headless on SwiftShader, as written. The pictures are from the GTX.
