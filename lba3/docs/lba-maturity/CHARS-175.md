# CHARS-175: the character pass (P175, P176, P177, P183; keep P174, P184)

Branch `chars175`. Base: e6b4fb56, merged with `ccr-c1c2c4b9-dep6ed` at e89e1343 (fixes28, vesk176, well71, dub170 and the
Sunbridge rename).

**Evidence label: automated runtime only (SwiftShader, headless Chromium).** Nobody has played with these models. There
is no hardware figure, and no in-game walk-through was captured: the pictures come from `lookdev.html`, which runs the
game's own `characters.js`, `rig.js` and material.

**The sheet:** `captures/chars-175/sheet.png`. It has one row per change, BEFORE | AFTER, at the game camera (LBA2's
exterior camera: 43.6°, 13.4 m, 38° down) and in a talk close-up, with Twinsen beside them for scale. Arthur has three
options, and Nara's face has its own row at the user's zoom.

## Applied (the user's picks, 28.11): the state of the game now

**The user's picks:**
- **Every row** is in the game.
- **Arthur is option C**, Twinsen's heir.
- **The guards and Baldino follow in height only:** the same models, their scale only.

| Look | Scale before → after |
|---|---|
| Grobo guard (`guard`) | 1.05 → 1.24 |
| `vguardG` | 1.04 → 1.23 |
| Baldino | 1.00 → 1.20 |
| Quetch guard (`vguard`) | 1.02 → 1.07 |

These follow the civilians: the Grobos' height grew ×1.18, the Quetch men's ×1.05.

**What changed in the code:**
- The pass is applied unconditionally to `LOOKS` in `src/game/characters.js` (`C175_ROWS`, `ARTHUR175`, `HEIGHT175`).
- The switch `?chars175=` is gone.
- The approved models **replace** the shipped files in `assets/poly/`: 53 models, with Arthur C as `arthur.json`, plus two new files, `zmole1_h.json` and `zmole2_h.json` (in `index.json`).
- Their skeletons are folded into `art/characters/skeletons.json`, so the usual pipeline rebuilds them: `tools/dump-skeletons.mjs`, then `tools/blender/cast_poly.py` under `tools/blender/nobpy`.
- Checked: all 75 looks with a model have a runtime skeleton equal to the one their model was built on (largest difference under 2 mm).

**Removed:**
- `assets/poly175/` (42 MB);
- `art/characters/skeletons175.json`;
- `tools/chars175-build.mjs`, `tools/chars175-shots.mjs` and `tools/chars175-sheet.py`, which only served the switch.

The sheet and its pictures stay in `captures/chars-175/` as the record of the pick; they were made at f97f0c0d.

**Fixes after the pick:**
1. **Rabbibunny eyes:** 2.5–5 mm off the face in gaze and expression poses. The eyes had grown ×1.7 with the head, and an eye that large is strongly curved on the round head, so any change of its facing moved it off the skin. They are now `eyeScale` 0.75, about 1.27× the shipped size. No lift in any pose; 10 % of each eye in the skin at rest, against 14 % in the shipped Rabbibunnies.
2. **Pippa's mouth:** 6.9 mm off at rest. Her own corner lift and wider mouth reached past the snout on the bigger head; now the standard values. It sits 1.4 mm off and sinks no more than the others.
3. **Odile's cap:** found by the face-attach run below. The cap's rim was at a fixed 5.8 cm over the head's centre while the eyes grew with the head, so its peak hid 59 % of her eyes. The rim height now scales with the head (`cast_poly.py`); it is unchanged at head size 1, so no other model changes. Her eyes now measure as the others'.

**Doorways (code only):**
- Citadel's house doors are arched, 1.05 m wide, the crown 2.15 m over the doorstep, springing at 1.63 m (`architecture.js`).
- A walker going home stops an arm's length from its closed door and steps at most about 0.55 m forward before it vanishes (`walkers.js` `knockTick`).
- A Grobo's belly (0.48 m forward) and a Rabbibunny's body meet the leaf first, while their heads and ears stay 0.3 m or more behind the wall. So the taller heads cannot reach the lintel.
- A Grobo's ears (1.2 m across) were already wider than any door before the pass.
- Interiors are cut-away rooms with no ceiling; the only vaulted one is the Esmer house, and the Francos' height is unchanged.

**Packaging:** `tools/game-files.mjs` lists `assets/poly/*.json`, so the two new hooded models are packed and nothing else changes.

**Tests after the pick** (the user's rule: face-attach once, walkers once; automated runtime only, SwiftShader):
- **`SERVE=1 SHOTS=0 node tests/face-attach.mjs`** (81 looks):
  - F1, F3, F4 and F5 PASS. F5: all 11 Francos 0 % of eyes and mouth in the skin, every pose.
  - F2 FAILED on Odile alone (her cap's peak over the bigger eyes). It is fixed above and re-measured with a development probe on the same library, not a second suite run: her eyes measure as the other Rabbibunnies'.
- **`SERVE=1 node tests/walkers.mjs`: PASS, 37 / 0.** This includes the residents going in at their doors, never inside a collider, the benches sat on and the chats, on Citadel, Zeelich's street and Kesh.
- **`node tools/itch-build.mjs <scratchpad>/awakening-itch.zip`:** built, 659 files, 94.8 MB zipped, all 83 `assets/poly` models (the two hooded ones included), no `poly175`.

Not run: worldfit, a talk-camera suite, the interior suites and chapter1 (the coordinator's full round before release).

## The review stage (the sheet the user picked from; the switch and the tools named here are gone)

### How it was seen and picked

- **The switch:** `?chars175=new` turns on every row. A comma list turns on only those rows, for example
  `?chars175=quetch,grobo,arthur=b`. `old`, or no switch, is the game exactly as shipped. The settings key `chars175`
  does the same where a URL cannot be given.
- **Rows:** `quetch`, `bunny`, `grobo`, `joe`, `arthur` (`=a`, `=b` or `=c`), `wannie`, `franco`, `citadel`, `keraooc`.
- **Where the changes live:**
  - The rows' numbers are in `src/game/characters.js` (`C175_ROWS`, `ARTHUR175`).
  - The changed looks' models are in `assets/poly175/` (55 models, 42 MB). They are fetched only when the switch is on.
  - The shipped models in `assets/poly/` and the shipped skeletons are untouched.
- **To apply a pick game-wide:** copy that row's numbers into `LOOKS`, copy its models from `assets/poly175/` over
  `assets/poly/`, and drop the switch. The old values stay in git and in this document.
- **Rows that share models:** `bunny` and `citadel` share six models (Mira, Pippa, Odile, Farmer B and B_b, the weaver),
  and they were built together, so either row turns on both. The sheet's row 2 therefore shows row 9's clothes. To take
  one row without the other, run one rebuild (`node tools/chars175-build.mjs bunny`) and drop the coupling in
  `CHARS175`.
- **Packaged builds:** `tools/game-files.mjs` packs `assets/poly/` only, not `assets/poly175/`. In a packed build the
  switch therefore falls back by design: a look whose new model does not load is put back exactly as shipped. This was
  checked with `poly175` blocked: Nara, Arthur and the desert trader came back as shipped, and Joe kept only his new
  height, which needs no model.
- **Tools:**
  - `node tools/chars175-build.mjs [rows]` dumps the changed skeletons into `art/characters/skeletons175.json`, then
    builds the models with `tools/blender/cast_poly.py` under `tools/blender/nobpy` (no Blender needed).
  - `node tools/chars175-shots.mjs [rows]` makes the pictures.
  - `python3 tools/chars175-sheet.py` lays them out as the sheet.

## Rows

Triangles are per character (one skinned mesh, plus the eyes and the mouth). Draw calls do not change, because every look
is still one mesh, one eye mesh and one mouth. Heights are `rig.height × scale`, from the head bone's tip.

| # | Row | What changed (old → new) | Tris before → after | Height before → after (m) |
|---|---|---|---|---|
| 1 | Quetch adults (16 looks: Gilbert, the workers, the archivists, the farmers, Lhar's people, Dallan, Tarra, Nell, Councillor Sela) | head ×1.3 (for example 1.0 → 1.3, the workers 0.95 → 1.235); body `bulk` 1.16 (1.24 for the slim ones); limbs ×1.25; neck ×1.22; shoulders ×1.08; scale: women 0.90/0.92 → 0.95, men 0.97/0.98 → 1.0, Gilbert 0.95 → 0.97 | gilbert 4288 → 4288, lharWoman 2854 → 2870, dallan 3764 → 4028, farmerA 3236 → 3356, nell 3690 → 3690, tarra 2980 → 2996 | lharWoman 1.75 → 1.94, dallan 1.95 → 2.04, farmerA 1.89 → 2.04, gilbert 1.85 → 1.98 (Zoé 1.99, Twinsen 2.16) |
| 2 | Rabbibunnies (10 looks) | head ×1.7, drawn rounder (14×10 segments); ears ×0.72 of the bigger head; body `bulk` 1.42 (1.5 for the slim ones); limbs ×1.55; neck ×1.6; shoulders 1.2; legs 1.0 → 0.9; scale 0.86–0.92 → 0.96; Lhar's elder 0.82 → 0.9; **the wizards** 1.24 → 1.18, still the tallest | mira 3106 → 3318, pippa 2948 → 3124, odile 2932 → 3088, ilka 2826 → 3030, magus 3100 → 3440 | mira 1.81 → 2.01, pippa 1.69 → 2.01, magus 2.44 → 2.47 |
| 3 | Heads | the heads of rows 1 and 2; the sheet shows them in front close-ups | as rows 1 and 2 | — |
| 4 | Grobos (8 looks: Doran, Bram, Hesk, Yorna, Brum, the two farmers, the desert trader; **not** the guards, Baldino or Pim) | legs 0.8 → 1.0, so the body no longer sits on the ground; scale ×1.07; eyes ×1.5; brows ×0.75; the talking mouth's lips 1.25× taller. The width is as shipped: a wider mouth put its corners past the muzzle, 54–60 mm off the skin, so it was reverted. The trunk's shape is unchanged | doran 3682 → 3682, hesk 3944 → 3944, bram 3886 → 3886, yorna 4218 → 4218 | doran 1.93 → 2.28, hesk 1.95 → 2.30, bram 1.80 → 2.13 |
| 5 | Joe the Elf | scale 0.74 → 0.66 (no new model) | 2472 → 2472 | 1.63 → 1.45 |
| 6 | Arthur | three options, each on his own skeleton and his head 0.92 → 1.04: **A Skipper** (a white shirt, a red-orange life vest with white bands, navy trousers, a satchel strap, rolled sleeves), **B Tinkerer** (his father's blue, brass goggles up on the brow, a leather apron, cream trousers), **C Twinsen's heir** (his father's blue and orange belt, a little ponytail, a red scarf after his mother's colour, a satchel) | 4426 → A 4558, B 4784, C 4086 | 1.66 → 1.70 |
| 7 | Wannies | scale 0.95 → 1.06 and 0.74 → 0.90; fur #e8e0d8 (pale) → #c4763c (orange-brown), lips #f2c46a; **hooded** looks `zmole1_h` and `zmole2_h`: a dark hood (#1e1a24) over the skull and ears, and a cowl over the shoulders. Assigned only outdoors in Zeelich's sun: chapter 2's street (Old Grumm, Mother Snuff), `story/chapter2.js` `outdoorWannie()`. The Platform and the underground are under the gas, so their Wannies have no hood | zmole1 2610 → 2610, zmole2 2590 → 2590, hooded 2970 / 2950 | zmole1 1.87 → 2.09, zmole2 1.46 → 1.77 |
| 8 | Francos (`esmer`, 11 looks) | skin salmon → orange (nara #f2a582 → #f28a3c, oku #e0957a → #d97c38, xil #f0b08a → #f4964a, keeper #f2a888 → #f0903e, clerk #eeab8c → #ee9446, the chair #f4a07e → #f2883a); **big long eyes** (a tall oval white 0.34 R × 0.54 R, an oval iris and pupil, a lid arc, a highlight); brows higher; the clerk's rims round the long eyes; **a bigger mouth** (a lens 0.026 tall, closed line rest 0.226 → 0.3, darker); **the face rigid on the head** (see below) | nara 2186 → 2214, oku 2564 → 2592, clerk 2358 → 2386, keeper_b 2552 → 2580 | unchanged (2.17 / 1.92 / 2.05 / 2.21) |
| 8b | Nara's face (the user's zoom: "still sinking") | before: about 1 % of the eyes and 13 % of the mouth sank in a nod (P151's measurement); after: **0 %** for every one of the 11 Francos, eyes and mouth, in every pose face-attach runs (every expression, the mouth wide, pursed and spread with each, the gaze, the talk and listen clips) | — | — |
| 9 | Citadel's clothes (Rabbibunnies) | hems 0.45–0.5 → 0.8 (shirts and jackets to the hips over trousers): **Mira** a sky-blue jacket with a white collar and buttons over navy trousers; **Pippa** a red shirt with rolled sleeves, jeans and her apron; **Farmer B** a yellow shirt, green trousers, the apron; **Farmer B_b** a red shirt over blue trousers; **Odile** a short uniform jacket; **the weaver** a pink knee dress with her apron. **Ilka**, the desert scientist P184 loved, keeps her clothes | as row 2 | as row 2 |
| 10 | Ker'aooc a Sphero | race elf → `sphero`, after LBA1's Sphero (the star body, short legs); his blue (#236787) as the body and a bell robe to the ankles; a tall straight blue hat on the top point with a white pompom; a long white beard from under the beak; a light brown face, pale blue-grey eyes, white brows | 2504 → 5372 (the Sphero body: sphero1 is 5104; his ball knees are left out under the robe, where they came through it in a stride or a seat) | 2.02 with his hat → 1.61 to the top point (the hat about 1 m more) |

**Not changed:**
- Twinsen and Zoé (nor Twinsen's hair).
- The Quetch and Grobo guards (`vguard`, `vguardG`, `guard`).
- The Spheros, the Mosquibees (`bee`) and the Sups (`tri`).
- Vesk: his ears, his face and fixes28's `build_vesk`.
- Baldino (his measured LBA2 model).
- The children: Tim, Lulu, the desert kids, Pim.
- fixes28's face and mouth code (`faceSkin`, `trunkMouth`, `mouthSurf` in `characters.js`).

| 11 | Clips (walk, talk, sit) | not a change: a Quetch, a Rabbibunny, a Grobo, a hooded Wannie, Nara, Ker'aooc and Arthur B in frozen frames of the walk, talk and sit clips, before and after | — | — |

## The Franco face fix (why it sank, what was done)

An Esmer's head bone sat at 1.74 m, about 25 cm above its face (eyes at 1.64 m, mouth at 1.52 m). The face skin was
shared between the torso and the head, while the eyes and the mouth are rigid on the head, so a nod (concerned: 0.2 rad)
swung them into the skin.

With `face175`:
1. **Rigid skin.** `build_esmer` weights the whole face to the head, from 7 cm under the mouth up.
2. **Pivots under the face.** The neck and head pivots are set down to 1.36 m and 1.42 m, just under the face
   (`characters.js design()`, look key `neckAt`). A nod now turns the face about its own chin.
3. **Parts on the real surface.** The eyes, brows and mouth lie on the capsule's real radius at their height (the
   16-sided ring's flats, not the ideal circle).
4. **Mouth corners lifted.** The mouth's corners stand 6 mm off the round face at rest, so a wide or spread frown never
   reaches under the skin.

Contracts kept:
- The bone names, hierarchy and clips are the same.
- `rig.height` (the head's tip) is kept, so the talk camera's aim (`main.js`, `rig.height × 0.93`) does not move.
- The bind pose changes for these 11 looks only, behind the switch.

## Every changed look: triangles and the rig contract

Triangles are counted from the model files: the body, the eyes and the mouth, before (`assets/poly/`) and after
(`assets/poly175/`). The hooded Wannies and Arthur's options are counted against the look they come from.

The head's tip is the skeleton's height before the look's scale.

The bones are named and ordered as before in every look but **Arthur C**, whose ponytail adds the hair's swing bones
`tail0`…: the rig's generic hair chain, the same one Tim's tail uses. So walk, talk, sit, throw and damage clips (rotations)
drive every new skeleton unchanged.

Bind poses move:
- the Francos' neck and head, 31.6 cm lower (the pivot under the face);
- the Grobos' necks, 19 cm higher, from the longer legs;
- the Rabbibunnies' hands, about 10 cm, from the wider shoulders;
- Ker'aooc's whole layout (a Sphero's).

Any retargeting or clip tuning belongs to the action-feel worker in a later round.

| look | tris before → after | head tip (skeleton) before → after | largest bone move | names/hierarchy |
|---|---|---|---|---|
| archivist | 3086 → 3134 | 1.950 → 2.043 | handR 1.4 cm | same |
| archivist_b | 3368 → 3488 | 1.950 → 2.043 | elR 1.6 cm | same |
| arthur_a (from arthur) | 4426 → 4558 | 1.662 → 1.699 | torso 0.0 cm | same |
| arthur_b (from arthur) | 4426 → 4784 | 1.662 → 1.699 | torso 0.0 cm | same |
| arthur_c (from arthur) | 4426 → 4086 | 1.662 → 1.699 | torso 0.0 cm | DIFF |
| bersimon | 3100 → 3440 | 1.970 → 2.092 | handR 10.3 cm | same |
| bram | 3886 → 3886 | 1.839 → 2.029 | neck 19.0 cm | same |
| clerk | 2358 → 2386 | 2.046 → 2.046 | head 31.6 cm | same |
| clerk_b | 2596 → 2624 | 2.046 → 2.046 | head 31.6 cm | same |
| councilB | 3400 → 3416 | 1.950 → 2.043 | tail2 3.9 cm | same |
| councilC | 3882 → 3882 | 1.839 → 2.029 | neck 19.0 cm | same |
| councilChair | 2564 → 2592 | 2.046 → 2.046 | head 31.6 cm | same |
| dallan | 3764 → 4028 | 1.950 → 2.043 | elR 1.6 cm | same |
| desertTrader | 3850 → 3850 | 1.839 → 2.029 | neck 19.0 cm | same |
| doran | 3682 → 3682 | 1.839 → 2.029 | neck 19.0 cm | same |
| farmerA | 3236 → 3356 | 1.950 → 2.043 | elR 1.6 cm | same |
| farmerA_b | 3516 → 3548 | 1.950 → 2.043 | elR 1.6 cm | same |
| farmerB | 2868 → 3124 | 1.970 → 2.092 | handR 10.3 cm | same |
| farmerB_b | 2792 → 2940 | 1.970 → 2.092 | handR 10.3 cm | same |
| farmerC | 3850 → 3850 | 1.839 → 2.029 | neck 19.0 cm | same |
| farmerC_b | 3546 → 3546 | 1.839 → 2.029 | neck 19.0 cm | same |
| gilbert | 4288 → 4288 | 1.950 → 2.043 | elR 1.6 cm | same |
| hesk | 3944 → 3944 | 1.839 → 2.029 | neck 19.0 cm | same |
| ilka | 2826 → 3030 | 1.970 → 2.092 | handR 10.1 cm | same |
| keeper | 2184 → 2212 | 2.046 → 2.046 | head 31.6 cm | same |
| keeper_b | 2552 → 2580 | 2.046 → 2.046 | head 31.6 cm | same |
| keraooc | 2504 → 5372 | 1.715 → 1.609 | handR 49.8 cm | same |
| kira | 3346 → 3482 | 1.950 → 2.043 | tail2 3.9 cm | same |
| lharElder | 2914 → 3118 | 1.970 → 2.092 | handR 10.3 cm | same |
| lharMan | 3404 → 3436 | 1.950 → 2.043 | elR 1.6 cm | same |
| lharMan_b | 3232 → 3232 | 1.950 → 2.043 | elR 1.6 cm | same |
| lharWoman | 2854 → 2870 | 1.950 → 2.043 | tail2 3.9 cm | same |
| lharWoman_b | 3046 → 3046 | 1.950 → 2.043 | tail2 3.9 cm | same |
| magus | 3100 → 3440 | 1.970 → 2.092 | handR 10.3 cm | same |
| mira | 3106 → 3318 | 1.970 → 2.092 | handR 10.1 cm | same |
| nara | 2186 → 2214 | 2.046 → 2.046 | head 31.6 cm | same |
| nara_b | 2262 → 2290 | 2.046 → 2.046 | head 31.6 cm | same |
| nara_c | 2598 → 2626 | 2.046 → 2.046 | head 31.6 cm | same |
| nell | 3690 → 3690 | 1.950 → 2.043 | tail2 6.4 cm | same |
| odile | 2932 → 3088 | 1.970 → 2.092 | handR 10.1 cm | same |
| oku | 2564 → 2592 | 2.046 → 2.046 | head 31.6 cm | same |
| oku_b | 2456 → 2484 | 2.046 → 2.046 | head 31.6 cm | same |
| pippa | 2948 → 3124 | 1.970 → 2.092 | handR 10.3 cm | same |
| tarra | 2980 → 2996 | 1.950 → 2.043 | tail2 3.9 cm | same |
| weaver | 2868 → 3072 | 1.970 → 2.092 | handR 10.3 cm | same |
| worker | 3176 → 3336 | 1.925 → 2.013 | elR 1.6 cm | same |
| worker_b | 3846 → 3846 | 1.925 → 2.013 | elR 1.6 cm | same |
| xil | 2184 → 2212 | 2.046 → 2.046 | head 31.6 cm | same |
| yorna | 4218 → 4218 | 1.839 → 2.029 | neck 19.0 cm | same |
| zmole1 | 2610 → 2610 | 1.970 → 1.970 | torso 0.0 cm | same |
| zmole1_b | 3042 → 3042 | 1.970 → 1.970 | torso 0.0 cm | same |
| zmole1_h (from zmole1) | 2610 → 2970 | 1.970 → 1.970 | torso 0.0 cm | same |
| zmole2 | 2590 → 2590 | 1.970 → 1.970 | torso 0.0 cm | same |
| zmole2_b | 3062 → 3062 | 1.970 → 1.970 | torso 0.0 cm | same |
| zmole2_h (from zmole2) | 2590 → 2950 | 1.970 → 1.970 | torso 0.0 cm | same |

All 55: 173334 -> 180580 triangles (+4.2 %; Ker'aooc alone +2868).

## Tests (one suite, once, as the coordinator asked)

**Run:** `SERVE=1 SHOTS=0 CHARS175=new node tests/face-attach.mjs`, the whole cast (84 looks) with every row on. Output in
`/dev/shm/c175-fa-run.txt` on the run machine.

**Changes to the test:**
- A new check, **F5**: every Franco with the new face shows 0 % of its eyes and mouth in every pose.
- `CHARS175=` runs the cast with the switch on.
- The hooded Wannies are added to the KNOWN list "as zmole1", and the desert trader (and its expansion copy) "as doran".
  These are the same categories already known for their relatives.

**Results:**
- **F5 PASS:** 11 looks, 0 %.
- **F4 PASS:** every trunked Grobo talks under its trunk, the rebuilt ones included.
- **F1–F3 FAIL under the switch.** In that run the failures were:
  - the hooded Wannies (now KNOWN);
  - the desert trader's trunk mouth (now KNOWN);
  - Pippa's mouth (6.9 mm off at rest, 31 % in spread + concerned);
  - the Rabbibunnies' eyes "lifting" 2.5–5 mm in gaze, curious or mouth poses against −0.5 mm at rest.

  After that run, the bunny heads were drawn rounder. A development probe (my own script on the same library, not the
  suite) on Mira, Pippa, Ilka and Lhar's elder shows:
  - **Eyes:** 5 % of each eye in the skin at rest (7–12 % at worst), against **14 % at rest in the shipped Rabbibunnies**
    (11 mm, behind the snout).
  - **Lift:** still 2.5–4.7 mm. It follows the gaze, not the brows, so it is not fixed here.
  - **Pippa's mouth seat:** still 6.9 mm.

  These are open items for the next round. Without the switch, the game's models are the shipped ones.

**Pictures after the suite run** (the coordinator's rule allows pictures):
- Sheet row 11 shows the riskiest bodies in the walk, talk and sit clips. No body tears or comes apart in these frames.
- Ker'aooc's ball knees came through his robe, so they were taken out. Lhar's woman's skirt flares in sit exactly as the
  shipped one does.
- Throw and damage clips were not looked at.

**Grobo mouths, development probe:** before → after, at rest / worst:
- desert trader: 3.5 → 2.4 mm / 28 → 28 %
- Bram: 13 % → 13 % at rest
- Doran: 0 % → 0 % at rest
- Hesk: 21 → 22 mm (he already talked 2 cm off his face, behind the trunk from the front; unchanged)

The sheet shows Doran's and Hesk's talking mouths from the front.

**Not run** (the coordinator's rule: one suite):
- walkers, worldfit
- a talk-camera suite
- the interior suites (the Citadel shops, the School of Magic)
- chapter1

## Risks and what remains unverified

- **Doorways and ceilings (code only).** Citadel's and Zeelich's rooms are LBA-style cut-away rooms with no ceiling. The
  only vaulted ceiling is the Esmer house, and the Francos' height is unchanged. Doors are 2.2–2.4 m. The new Grobos stand
  2.13–2.30 m to the head bone's tip, and their hats and ears go higher. A Grobo whose round takes him through a doorway
  could clip its frame. No walker run checked this.
- **Colliders.** Collider radii come from the looks (`radius`), and those are unchanged. The fuller Rabbibunnies and
  Quetches are about 10–20 % wider at the hips, which is not checked against benches, counters or chairs (sitting poses
  not seen).
- **Rabbibunny eye lift and Pippa's mouth seat.** See the tests above.
- **Ker'aooc's triangles.** He goes from 2504 to 5708, because the Sphero body is the costly part. He is one named NPC at
  the School of Magic.
- **Repository size.** `assets/poly175/` adds 42 MB to the repository until the picks are applied over `assets/poly/`.
- **Old saves.** The save format is unchanged and no look name is saved by this change (the hood is chosen when chapter 2
  places the street folk). This is a code-only conclusion; no save was loaded.
- **Interface for the other worker.** The Francos' rig changed (neck and head pivots lower, the names and clips the same).
  Any retargeting or clip tuning for them belongs to the action-feel worker in a later round.

## The questions put to the user (answered 28.11: every row, Arthur C, the guards and Baldino in height, Ker'aooc's 5372 triangles kept; see the top)

1. **Each row:** take it, take it with changes, or leave it. The `bunny` and `citadel` rows go together unless one
   rebuild is wanted.
2. **Arthur:** A Skipper, B Tinkerer or C Twinsen's heir (or a mix, for example C's ponytail with A's vest).
3. **The guards and Baldino.** The guards and Baldino were kept as the testers asked, so they now stand under the
   civilians:
   - the Grobo guards are about 1.9 m against the civilian Grobos' 2.13–2.30 m;
   - Baldino is 1.78 m;
   - the Quetch guards keep the smaller heads.

   The sheet's rows 1 and 4 show them last. Should the guards and Baldino follow, or stay as they are?
4. **Grobo height.** They now stand clearly over Twinsen (2.13–2.30 m against 2.16 m). Is that the "definitely taller"
   the tester meant, or too much? A smaller step is one number (`legLen` or the ×1.07).
5. **Ker'aooc's cost:** 5372 triangles as a Sphero, against 2504 as a gnome. Keep it, or ask for a lighter Sphero body.
