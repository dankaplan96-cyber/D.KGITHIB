# CHARS-175: the character pass (P175, P176, P177, P183; keep P174, P184)

Branch `chars175`. Base: e6b4fb56, merged with `ccr-c1c2c4b9-dep6ed` at e89e1343 (fixes28, vesk176, well71, dub170 and the
Sunbridge rename).

**Evidence label: automated runtime only (SwiftShader, headless Chromium).** Nobody has played with these models. There
is no hardware figure, and no in-game walk-through was captured: the pictures come from `lookdev.html`, which runs the
game's own `characters.js`, `rig.js` and material.

**The sheet:** `captures/chars-175/sheet.png`. It has one row per change, BEFORE | AFTER, at the game camera (LBA2's
exterior camera: 43.6°, 13.4 m, 38° down) and in a talk close-up, with Twinsen beside them for scale. Arthur has three
options, and Nara's face has its own row at the user's zoom.

## How to see it and pick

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
  and they were built together. To take one row without the other, run one rebuild:
  `node tools/chars175-build.mjs bunny`.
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
| 4 | Grobos (8 looks: Doran, Bram, Hesk, Yorna, Brum, the two farmers, the desert trader; **not** the guards, Baldino or Pim) | legs 0.8 → 1.0, so the body no longer sits on the ground; scale ×1.07; eyes ×1.5; brows ×0.75; the talking mouth 1.3× wider and 1.25× taller each side of the trunk; the trunk's shape is unchanged | doran 3682 → 3682, hesk 3944 → 3944, bram 3886 → 3886, yorna 4218 → 4218 | doran 1.93 → 2.28, hesk 1.95 → 2.30, bram 1.80 → 2.13 |
| 5 | Joe the Elf | scale 0.74 → 0.66 (no new model) | 2472 → 2472 | 1.63 → 1.45 |
| 6 | Arthur | three options, each on his own skeleton and his head 0.92 → 1.04: **A Skipper** (a white shirt, a red-orange life vest with white bands, navy trousers, a satchel strap, rolled sleeves), **B Tinkerer** (his father's blue, brass goggles up on the brow, a leather apron, cream trousers), **C Twinsen's heir** (his father's blue and orange belt, a little ponytail, a red scarf after his mother's colour, a satchel) | 4426 → A 4558, B 4784, C 4086 | 1.66 → 1.70 |
| 7 | Wannies | scale 0.95 → 1.06 and 0.74 → 0.90; fur #e8e0d8 (pale) → #c4763c (orange-brown), lips #f2c46a; **hooded** looks `zmole1_h` and `zmole2_h`: a dark hood (#1e1a24) over the skull and ears, and a cowl over the shoulders. Assigned only outdoors in Zeelich's sun: chapter 2's street (Old Grumm, Mother Snuff), `story/chapter2.js` `outdoorWannie()`. The Platform and the underground are under the gas, so their Wannies have no hood | zmole1 2610 → 2610, zmole2 2590 → 2590, hooded 2970 / 2950 | zmole1 1.87 → 2.09, zmole2 1.46 → 1.77 |
| 8 | Francos (`esmer`, 11 looks) | skin salmon → orange (nara #f2a582 → #f28a3c, oku #e0957a → #d97c38, xil #f0b08a → #f4964a, keeper #f2a888 → #f0903e, clerk #eeab8c → #ee9446, the chair #f4a07e → #f2883a); **big long eyes** (a tall oval white 0.34 R × 0.54 R, an oval iris and pupil, a lid arc, a highlight); brows higher; the clerk's rims round the long eyes; **a bigger mouth** (a lens 0.026 tall, closed line rest 0.226 → 0.3, darker); **the face rigid on the head** (see below) | nara 2186 → 2214, oku 2564 → 2592, clerk 2358 → 2386, keeper_b 2552 → 2580 | unchanged (2.17 / 1.92 / 2.05 / 2.21) |
| 8b | Nara's face (the user's zoom: "still sinking") | before: about 1 % of the eyes and 13 % of the mouth sank in a nod (P151's measurement); after: **0 %** for every one of the 11 Francos, eyes and mouth, in every pose face-attach runs (every expression, the mouth wide, pursed and spread with each, the gaze, the talk and listen clips) | — | — |
| 9 | Citadel's clothes (Rabbibunnies) | hems 0.45–0.5 → 0.8 (shirts and jackets to the hips over trousers): **Mira** a sky-blue jacket with a white collar and buttons over navy trousers; **Pippa** a red shirt with rolled sleeves, jeans and her apron; **Farmer B** a yellow shirt, green trousers, the apron; **Farmer B_b** a red shirt over blue trousers; **Odile** a short uniform jacket; **the weaver** a pink knee dress with her apron. **Ilka**, the desert scientist P184 loved, keeps her clothes | as row 2 | as row 2 |
| 10 | Ker'aooc a Sphero | race elf → `sphero`, after LBA1's Sphero (the star body, short legs); his blue (#236787) as the body and a bell robe to the ankles; a tall straight blue hat on the top point with a white pompom; a long white beard from under the beak; a light brown face, pale blue-grey eyes, white brows | 2504 → 5708 (the Sphero body: sphero1 is 5104) | 2.02 with his hat → 1.61 to the top point (the hat about 1 m more) |

**Not changed:**
- Twinsen and Zoé (nor Twinsen's hair).
- The Quetch and Grobo guards (`vguard`, `vguardG`, `guard`).
- The Spheros, the Mosquibees (`bee`) and the Sups (`tri`).
- Vesk: his ears, his face and fixes28's `build_vesk`.
- Baldino (his measured LBA2 model).
- The children: Tim, Lulu, the desert kids, Pim.
- fixes28's face and mouth code (`faceSkin`, `trunkMouth`, `mouthSurf` in `characters.js`).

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
