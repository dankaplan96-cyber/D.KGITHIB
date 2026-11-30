# CLOTHES-177: the townspeople's everyday colours (P177, the part that costs nothing)

Base: `ccr-c1c2c4b9-dep6ed` at 6f51ab2f. Worker branch only; nothing merged.

**Evidence label: automated runtime only (SwiftShader, headless Chromium).** Nobody has played with the change. The pictures
come from the real game (its renderer at Citadel's square, a row of people built by the game's own `characters.js`); the
counts are the renderer's, not a GPU's time.

**The switch:** `?clothes177=1` shows the change; no switch (or `?clothes177=old`) is the game as it is today. To make it the
default after the user approves, one line in `src/game/characters.js` (`CLOTHES177`):
`on: !/[?&]clothes177=old\b/.test(Q177)`.

**The sheet:** `captures/clothes-177/sheet.jpg` (BEFORE | AFTER: each row of looks at the play camera, then each look close,
front and three-quarter).

## 1. How a look reaches the screen (read from the code)

A look in `characters.js` `LOOKS` with a model (`assets/poly/<look>.json`, every townsperson has one) is drawn from the
model's baked arrays: positions, normals, **vertex colours**, skin weights, and since CHARS-SOFT the AO factors (`aoP`/`aoV`)
and soft normals. `tools/blender/cast_poly.py` built those arrays from the look's keys.

| What | Where it is decided | Changes at run time without a rebuild? |
|---|---|---|
| Colours of the clothing roles (`DRESS_ROLES`: tunic, tunicTrim, pants, belt, apron, hat, collarColor, buckle, hair, beard, shoes, ...) | baked per vertex by cast_poly.py; **re-mapped at run time** by DRESS-1 (`dressMap` / `dressColour`): every baked shade of a role's old colour becomes the same shade of the new one, when the colours come as `createCharacter(look, overrides)` | **yes, free**: the same triangles, the same draw, the same program; one recoloured copy of the colour buffer per dress (what every DRESS-1 dress already is) |
| Changing a colour in `LOOKS` itself | nothing at run time: with no overrides a model is drawn in its baked colours (`recolor` null). It also breaks DRESS-1, whose map starts from the `LOOKS` colours being the baked ones | **no** (only a model rebuild bakes it) |
| `hem`, `hemW`, `outfit`, `collar`, `buttons`, `apron` (its presence), `cp.pockets`, `cp.rolled`, `cp.*`, `bulk`, `headS` ... | mesh shape, built by cast_poly.py (and details93.py's buttons, edges and pockets) | **no**. `hem` also sets the skirt bones' tips in `design()`, so changing it alone puts the run-time skeleton out of step with the model |
| Skin, fur, eyes, lips | baked; DRESS-1 never maps them (`keep`) | not touched here |

**Rebuilding a model here is not safe:** `tools/blender/nobpy` runs cast_poly.py without Blender (that is how CHARS-175 rebuilt
53 models on 28.11), but CHARS-SOFT's soft normals and AO (29.11, `tools/blender/charlook.py`) need Blender's Cycles bake, and
there is no `blender` in this environment. A rebuild would drop them. So **no model is rebuilt**: shape is ORDER-96.

Consequence for the task's step 3: the "trim / collar / buttons / pockets / rolled sleeves" options have **no run-time form**.
Only the colour of a trim, collar, belt or buckle that a model already has can change. Those options are listed for ORDER-96.

## 2. How the change is applied (`src/game/characters.js`, `CLOTHES-177` block)

- `C177`: per look, new colours, keys from `DRESS_ROLES` only (one other key would make the call a different body).
- `createCharacter(look)` with no overrides (the look's own wearer, DRESS-1's dress 0) takes `C177[look]` as its overrides when
  the switch is on.
- `dressVariant(look, n)` (everyone else on that model) turns its colours from `LOOKS[look]` + `C177[look]`, so the people who
  share a model get brighter dresses too; the map still starts from the baked colours. Trousers that are not the dress's own
  cloth are **not** turned: they stay the look's new everyday ones (denim, grey). Turned round the wheel, the new blue
  trousers came out maroon on most dresses (the census's first run). The shirts still differ per person.
- A person with **colours of their own** (`colors:` in roomlife.js, storylife.js, npcs179.js, p68.js, bu70.js ...) keeps them.
- CHARS-168's per-vertex material (skin / cloth / fur) is classified from the colours the model was **baked** in
  (`bakedLook`), not the new ones: otherwise a cloth colour no longer matching would fall to the hue guess (a gold-ish one
  becomes "brass"). Only for the 13 looks in `C177` (their wearers and their DRESS-1 dresses); every other look, and the switch
  off, exactly as before.
- **Cross-talk guard:** `dressColour` maps any baked colour that is a shade of a changed role. Bram's cap, belt and shoes are
  shades of his old trousers' brown, so they were taken along; each now has its own colour one step off (an exact pair wins).
  `tools/clothes177-check.mjs` lists every baked colour of every changed model and what it becomes: **0 flags** (no colour
  named by an unchanged key moved, no changed key left behind).

### Who wears what (`tools/clothes177-census.mjs`, `captures/clothes-177/census.txt`)

This comes from the game's whole cast (`G.story.npcDefs()`, the dress numbers as the game gives them), not from the look
comments. 51 placements use the 13 looks:

- **The designed colours (dress 0), 17:**
  - Gilbert, Bram, Jorr (farmer1), Rod and Wim, Tashi (lhar1), Ludo and Ollo, Dawa (lhar2), Mrs Ardo and Mrs Pell, Kira;
  - **Mother Tarra herself** (`tarra`, dress 0);
  - lhar3 (lharElder), Sani (dkid), Pico, Tuffo.
- **A turned dress, 26:**
  - farmerA: Tobin, Garrick, Tibbo. farmerA_b: Tam, Brin.
  - lharMan: Bero (out and in), Luc. lharMan_b: Dov.
  - lharWoman: Oda, Kesa, Sana (out and in). lharWoman_b: `pell_q`.
  - tarra: Ines, Ressa.
  - lharElder: Ume, Old Dorje (out and in), **the hall's monk**.
  - desertkid: Oni, Little Kel, Oona (sc_in3). desertkid_b: Rafi (sc_pupc).
- **Their own colours, unchanged, 8:**
  - bu_odo, Amos, Carlo, bu_dunya;
  - Old Tim and the wise man (lharElder);
  - cs_teo, bu_tobi, cs_mina.

**Turned dresses that are still not good (on the census, not all on the sheet):**
- `pell_q` (lharWoman_b dress 1): plum → a khaki-mustard dress, `#95804d`.
  - The look's comment names `pell` and `pell_q` both as Mrs Pell, yet DRESS-1 gives them dress 0 and dress 1 (no
    `dressOf`), so one person may wear two dresses. That was already so before this change.
- Ume and the monk (lharElder dress 1): olive-brown → a lighter brown, `#816749`, with cream.
- Garrick (farmerA dress 2, on the sheet): his red shirt and pink trousers become a tan shirt (`#b47455`, browner in the
  light than the hex suggests) over denim. The denim is better; the shirt is not.

These come from DRESS-1's turn of the new base. Fixing them means giving those people their own colours (a placement edit,
outside this task's files) or a pick on the sheet (question 6).

## 3. The townspeople's looks (step 2)

Out of scope by the order: Twinsen, Zoé, Arthur, Hesk; the Esmer (Francos: nara, nara_b, nara_c, oku, oku_b, xil, keeper,
keeper_b, clerk, clerk_b, councilChair); the Wannies (zmole*); uniforms that mean something (guard, vguard, vguardG, fclone,
fcloneOld; the Project's staff worker, worker_b, dallan, archivist); Vesk, Baldino. Also left as LBA canon: the wizards
(bersimon, magus, keraooc: LBA2's own robes), Joe the Elf, the Mosquibees and Sups (the tester: "very good, keep"), the
Spheros (LBA1). Ballastra (tessa, docker1–3, blTrader) is the expansion, not in this milestone.

"Shape: ORDER-96" = only a mesh change fixes it (`tools/testlab/CLOUD_ORDERS.md` item 96).

| Look | Where seen (from the placements) | What reads medieval | Change here (run time) |
|---|---|---|---|
| gilbert | Citadel, at the well (prologue, the square) | brick-red smock with maroon trim, mid-thigh | clearer red, cream piping for the maroon, navy trousers. Shape: shirt to the hip (ORDER-96) |
| bram | Citadel's lane pump (life.js) | moss cardigan and brown trousers, muddy | a fresher green cardigan, grey-blue trousers; cap/belt/shoes kept |
| farmerA | Citadel's lanes and hill farms (Jorr, Garrick, Tibbo, the evacuees), island homes (ihomes.js) | olive smock over brown trousers, straw hat | green work shirt over denim-blue trousers. Shape: hip-length shirt (ORDER-96) |
| farmerA_b | Rod (dig), Tam (Hamalayi), Wim; Citadel rooms | as farmerA, longer smock | mustard work shirt over denim. Shape: ORDER-96 |
| lharMan | the Hamalayi (Tashi, Bero, Luc) | brown coat, gold trim, brown-grey trousers: all mud | red mountain jacket, cream piping, grey-blue trousers |
| lharMan_b | Fitter Ludo (dig), Ollo, Dov | as lharMan, longer coat | spruce-green jacket, cream piping, charcoal trousers. Shape: ORDER-96 |
| lharWoman | the Hamalayi (Dawa, Sana, Oda), island homes (ihomes.js) | floor-length dark-green dress | a jade dress (red belt and cream trim kept). **Shape: knee dress, ORDER-96** |
| lharWoman_b | Mrs Pell, Mrs Ardo | as lharWoman | a lilac dress. **Shape: ORDER-96** |
| kira | Zeelich's plaza, the gardener | floor-length dress (hat, apron, gloves fine) | a fresher leaf green, a lighter apron. **Shape: ORDER-96** |
| tarra | Mother Tarra (Kesh); Ines, Ressa (Citadel rooms), Hanna (Kesh house) | floor-length plum robe with gold trim and belt | a brighter berry, cream for the gold. **Shape: ORDER-96** |
| lharElder | the Hamalayi: the hall's monk (hl_monk), Old Dorje, walkers | floor-length violet robe with gold | a softer violet, cream for the gold (**question 2**). **Shape: ORDER-96** |
| desertkid | Kesh's children (Sani, Oni, Oona, Little Kel); the School's plaza | cream smock, rust trim, brown trousers | a sunny yellow shirt, red trim, blue trousers |
| desertkid_b | Pico (Citadel), Rafi (School plaza) | as desertkid, sun hat | a mint shirt, cream trim, blue-grey trousers |
| yorna | Yorna (Hamalayi guide); Marda (Citadel's farms) | floor-length felt coat | colour left: Marda's red was the user's pick (5.11). **Shape: ORDER-96** |
| councilB | Councillor Sela (Zeelich); Sanna, Ama (Citadel rooms) | floor-length rose dress, gold sash | left (**question 1**). **Shape: ORDER-96** |
| councilC | Councillor Brum (Zeelich); Mr Bazoo, Gunda (Citadel rooms) | floor-length slate robe | left (**question 1**). **Shape: ORDER-96** |
| farmerC, farmerC_b | Tobb, Grull; Gorrum, Bodo, Fosse | smock over trousers | left: plum/ochre/green-grey was the user's pick (5.11). Shape: hip shirt optional (ORDER-96) |
| archivist_b | Bashir (Kesh), the dig's clerk | long coat (shortened already) | left (**question 3**: Project staff or townsperson?) |
| mira, pippa, odile, farmerB, farmerB_b, weaver | Citadel's Rabbibunnies | — | done by CHARS-175 (approved 28.11); left |
| ilka | Professor Ilka | — | left (the tester loved her) |
| doran, desertTrader, nell, hesk_g, pim, tim, lulu | Citadel pier, traders, harbour shop, walkers, kids | already bright everyday cloth | left. Doran's, the traders' and Pim's mid-thigh tunics: shape only (ORDER-96, optional) |
| people with colours of their own | npcs179.js (Raph, Leone ...), p68.js, bu70.js, roomlife.js (Miss Bloop, ...), storylife.js | some muddy (npcs179's brown Lhar man, p68's rust farmer) | left: each is a hand-picked person (**question 4**) |

**For ORDER-96 (shape, Blender):** knee-length dresses for lharWoman, lharWoman_b, kira, tarra, councilB; a coat or a knee robe
over trousers for lharElder, councilC, yorna; optional hip-length shirts (as CHARS-175's hem 0.8) for gilbert, farmerA,
farmerA_b, lharMan, lharMan_b, desertkid, desertkid_b, doran, desertTrader, farmerC; collars, buttons, pockets, rolled
sleeves where they help. **Hand-over rule:** if ORDER-96 rebuilds one of these models with new baked colours, `LOOKS` gets
those colours and its `C177` entry is deleted in the same change (C177 maps from the `LOOKS` colours: a stale entry would
map nothing, or the wrong shade). The C177 palettes can be the colours ORDER-96 bakes.

## 4. Cost (step 4)

Evidence: automated runtime only (SwiftShader). These are counts, not a GPU's time.

**Per body (exact, `tools/clothes177-check.mjs`, `captures/clothes-177/check.txt`).** Each of the 13 changed looks was built by
`createCharacter` with the switch off and then on. Every one has the same meshes (3, so the same draws), the same triangles
(2 894 to 4 312 a body, unchanged) and the same material kinds (2, so the same programs). The recolour replaces the colour
buffer of a geometry the look already had; it adds none. Its CHARS-168 material buffer stays one, classified from the baked
colours.

**Citadel's square, the game's own population** (`tools/clothes177-measure.mjs`; the benchmark's `street` route, chapter 1,
Medium, 1366×768; 90 frames over 9 s at fixed 1/30 s steps). Within 30 m are 12 people, 3 of them on changed looks (Gilbert,
Garrick on farmerA dress 2, Tibbo on farmerA dress 3). Two runs each:

| Run | Draws avg / max | Triangles avg / max | Programs | Geometries |
|---|---|---|---|---|
| as today, 1 | 168 / 276 | 509 261 / 919 235 | 181 | 1 454 |
| as today, 2 | 168 / 276 | 509 249 / 919 235 | 181 | 1 454 |
| `?clothes177=1`, 1 | 169 / 276 | 514 379 / 917 435 | 181 | 1 454 |
| `?clothes177=1`, 2 | 168 / 276 | 510 025 / 919 235 | 181 | 1 454 |

- Programs and geometries are equal in every run, and so is the maximum draw count.
- The two runs as today agree to 12 triangles. The first switched run is about 5 120 triangles and 1 draw higher on average,
  with a maximum 1 800 lower; the second switched run is exactly 764 higher on average.
- The cause was not identified. One thing that fits: an object of about 764 triangles that is present in some page loads and
  not in others. The same 764 appears in the staged rows below, in both directions relative to the switch.
- The proof that the change costs nothing is the per-body equality above, not these averages.

**Second spot: the staged rows** (`tools/clothes177-shots.mjs`; Citadel's square, High, the play camera, with every changed
look in view in two rows of 8 including one DRESS-1 variant; the square's own people hidden; `captures/clothes-177/shots-info-*.json`):

| Row | Draws | Triangles | Programs | Geometries |
|---|---|---|---|---|
| b (Hamalayi and Zeelich looks), today / switched | 227 / 227 | 1 017 316 / 1 017 316 | 97 / 97 | 1 465 / 1 465 |
| a (Citadel and Kesh looks), today / switched | 227 / 227 | 1 019 262 / 1 018 498 | 97 / 97 | 1 462 / 1 462 |

- Row b is identical.
- Row a is 764 triangles lower in **every** shot of the switched run, the close-ups included, where only one of the row is
  drawn. That is the same unidentified object of about 764 triangles that differs between page loads, not the row (it was
  not named).
- A few close-ups also differ by 1 to 6 draws in one direction or the other, as the gull and other ambient things move.
- Characters are not heavier. No frame time was measured: SwiftShader's frame time says nothing about a GPU.

## 5. Tests (step 6)

Evidence: automated runtime only (SwiftShader), with **the switch on** (`QUERY=clothes177=1`); the switch off is the
code as it was. Results are in `captures/clothes-177/`.

- `node tests/module-parse.mjs`: PASS (469 modules).
- `SERVE=1 SHOTS=0 QUERY=clothes177=1 node tests/face-attach.mjs`: **PASS**, 83 looks, F1–F5 (`face-attach-on.txt`).
  - An earlier run limited to the 13 changed looks (`ONLY=`) passed F1–F4.
  - That run "failed" F5 only because the selection held no Franco, which makes F5's set empty. It is an artefact of `ONLY`;
    the full run above passes F5 with 11 looks.
- `SERVE=1 QUERY=clothes177=1 node tests/walkers.mjs`: **PASS**, 37 of 37, no page errors (`walkers-on.txt`). Garrick and
  Pico (changed looks) walk among the residents.
  - The suite does not assert the switch itself. `QUERY` is added to the page's URL by `tests/lib/boot.mjs` `open()`, the
    same path on which the measure and shots tools checked `window.__clothes177.on`.
  - It ran **before** the last two edits: the material gate below, and the trousers kept on turned dresses. Those change
    colours only, and `module-parse` and `clothes177-check` were rerun after them.
- `face-attach` also ran before those two edits (colours only; faces and skin weights untouched).
- `tools/clothes177-check.mjs`: 0 flags, with the same cost per body (`check.txt`).
- The tools check that the switch took: `window.__clothes177.on` must match the run's query, or they exit.
- Not run: any full chapter suite. Saves are not touched (the switch is a URL flag; nothing is stored).

**DRESS-1's other dresses:**
- They are turned round the colour wheel from the new colours.
- Garrick (farmerA dress 2, the sheet's last row) goes from a red shirt and pink trousers to a terracotta shirt and denim
  trousers.
- See §2 for the two turned dresses that are still muddy.
- To keep everyone but the look's own wearer exactly as today: `const c177 = false` in `dressVariant` (one line).

## 6. Questions for the user

1. The councils' robes (councilB Sela, councilC Brum) also dress Citadel's Sanna, Ama, Mr Bazoo and Gunda. Keep them as a
   council's robes (a uniform), or re-dress them as townspeople?
2. lharElder is also the Hamalayi hall's monk. A monk's robe can keep its gold; this change makes it cream. Keep or revert?
3. archivist_b (Bashir at Kesh, the dig's clerk): the Project's staff (left alone) or a townsperson?
4. The hand-picked people with their own colours (the LBA2 returnees, Principal Island, the Bu people): look at them in a
   later pass, or leave them?
5. The palettes themselves: approve, or pick per row on the sheet (each row can be taken or left on its own).
6. The people who share a model: take the turned dresses (shirts varied, trousers the look's new everyday ones), or keep
   them exactly as today (one line)? `pell_q` (khaki-mustard), Ume and the monk (light brown) and Garrick (a tan shirt on
   the sheet, where his red was livelier) are the weak ones.

## 7. Files

- `src/game/characters.js`: the `CLOTHES-177` block (`CLOTHES177`, `C177`), `createCharacter`, `dressVariant`, `polyGeometry`'s
  classify input.
- `tools/clothes177-check.mjs` (the recolour per baked colour), `tools/clothes177-census.mjs` (who wears what), `tools/clothes177-measure.mjs` (the cost at the square),
  `tools/clothes177-shots.mjs` + `tools/clothes177-sheet.py` (the sheet).
- `captures/clothes-177/`: `sheet.jpg` (1.9 MB), `measure-*.json`, `shots-info-*.json`, `check.txt`, `census.txt`/`census.json`, `face-attach-on.txt`,
  `walkers-on.txt`. The full-size shots are not in git (they are rebuilt by the two tools).
