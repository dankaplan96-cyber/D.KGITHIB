# FACES-136: the faces of the most-heard supporting cast (ORDER-136)

**Branch:** `local/order-136`, on `local/order-135`.
**127's rules apply:** `tests/faces.mjs` and `tests/face-attach.mjs` PASS, and no new `OPEN` line.

## How they were looked at
- **The bench:** `lba3-bench/face136/cast.mjs`, FACE-ACT-2's cast bench, headless. Each character is made fresh
  (`createCharacter`, the shipped model) and stood in the Citadel square at noon (chapter 1).
- **The camera:** fixed at the talk close-up's distance, 0.3 rad to the side.
  - The ones with no eyes of their own are framed from the mouth.
  - The big ones are framed from further off: Baldino 3.0 m, the Sphero 2.3, the Mosquibee 1.7, the Wannie 1.5.
- **The faces:** neutral, then the five: pleased, concerned, surprised, annoyed, determined (rig.js `FACES`).

**Who is which model:**

| Character | Model |
|---|---|
| Vesk | `vesk` |
| Gleb | `sphero2` (his specs, notebook and satchel are props: not on the bench) |
| Pippa | `pippa` |
| Ilka | `ilka` |
| Baldino | `baldino` |
| Tessa | `tessa` |
| Fennick | `docker3` (Ballastra's `bl_fennick`) |
| Snuff | `zmole2` (Mother Snuff) |
| Bzizz | `zbee1` |
| Kell | `oku_b` (`zl_kell`) |

## What was weak, and what changed
| Character | What the faces showed | Changed |
|---|---|---|
| **Pippa, Ilka** | The worst seam of the ten: a jagged grey band round each ear just over the head, with a ledge under it. Their brows were a pale cream on white fur, so a lift or a knit hardly showed | **The ears:** one piece into the head. **The brows:** a darker tan, the same hue |
| **Kell** | His brows never moved: they stood 6.6 to 12 cm over the eyes, above the band the game looks for brows in (`characters.js autoBrowIdx`, up to 9.5 cm). The five faces were eyes and mouth only | **The brows:** each kept on its lower edge, half as tall (6.6 to 9.3 cm). The game finds them now; they lift, knit and slant like the others' |
| Vesk, Tessa, Fennick | Brows, lids and mouth all read; no seam at the neck or the ears | Nothing |
| Gleb, Snuff, Bzizz | The eyes are painted into the skin (no eye parts), so the game gives them no lids, no gaze and no brow movement. Their faces are the mouth and the head's turn | Nothing: see below |
| Baldino | The goggles cover where the brows go (their frames reach 11 cm over the eye), and the trunk covers the mouth (GROBO-613) | Nothing: see below |

### The ears (Pippa and Ilka)
- **The fault:** `cast_poly.py`'s ear root (CONNECT-1) went straight down into the skull while the ear leans out. Its
  flat section stood across the ear's, its open top poked out 10 % up the ear, and the ear's own capped bottom made a
  ledge over it.
- **The fix:** the root is now the ear carried on down its own line, 3 cm deeper. Its top ring is the ear's bottom ring
  (the same size, sides and turn), so the ear runs into the head in one piece.
  - **The source:** `cast_poly.py` (`EAR136_OLD=1`: as before).
  - **The models:** these two models were changed by later passes, so a fresh build is not the same model. Only the 96
    vertices of the two roots were moved into the shipped models, by `lba3-bench/face136/transplant.py`: build before
    and after the change, check the shipped model has those vertices where the old build has them, and move just those.
  - Nothing else in either model changed (`pos` and `nrm` of those vertices only).
- **Not done:** every Rabbibunny has the same root, so the same seam shows wherever an ear leans. This order fixed the
  two in it. The same transplant fixes the others; it is ready, should the cloud want them.

### The brows (Pippa, Ilka, Kell)
- **Where:** `tools/blender/faces136.py`, on the shipped models.
  - **Pippa:** #e0c8a8 → **#c49e70**.
  - **Ilka:** #c8b49a → **#ac8c64**.
  - Both are kept in `cast_poly.py` as `browCol`, so a rebuild keeps them.
- **Kell's brows** are moved in the model only. The other residents who share `oku_b` get the same moving brows: Brask
  in Zeelich, a hostel worker, Ennu in the old population.

### Left as they are, and why
- **Gleb, Snuff and Bzizz** (the Sphero, the Wannie and the Mosquibee): to give them lids, a gaze and moving brows,
  their models need eye parts of their own. That is a new face for every Sphero, Wannie and Mosquibee that shares these
  models, and it is where FACES-127 left their mouths in `OPEN` (the mouth on a steep or round face). Two ways to do it:
  - **(a)** model eye parts over the painted eyes (a look change, for the user's approval);
  - **(b)** let the game move a brow piece with no eye part beside it (`characters.js addBrowMorphs` needs two eyes:
    the cloud's code).

  Until one is chosen, they act with the mouth and the head, as before.
- **Baldino:** his goggles sit over his eyes and over where the brows would go, and his trunk covers the mouth.
  - **Brows above the goggles:** they would sit 12 cm or more over the eye, outside the band the game looks in.
  - **The real fix:** push the goggles up onto his brow, as a rest position. That changes the look of a lead character:
    the user's call. Asked for in WORLD_ART_REQUESTS.
- **The necks:** looked at on all ten at this camera: no seam showed.

## Pictures (the Citadel square, chapter 1)
- `captures/faces136/pippa-before-after.jpg`, `ilka-before-after.jpg`, `kell-before-after.jpg`: neutral and the five
  faces, before (top) and after (below).
- `captures/faces136/ears-before-after.jpg`: Pippa's ears, close, before | after.
- `captures/faces136/<name>-unchanged.jpg`: the same six faces for Vesk, Gleb, Baldino, Tessa, Fennick, Snuff and Bzizz
  (no change: before is after).

## Checks
- **`tests/faces.mjs`:** PASS (7 functional checks).
- **`tests/face-attach.mjs`** (`ONLY=pippa,ilka,oku_b,baldino`, the changed models and a trunk for F4): PASS, F1 to
  F5. No KNOWN line among them; `OPEN` is not changed.
- **The ten:** the bench's faces looked at, before and after (above).
- **Not run:** face-attach over every look (only Pippa's, Ilka's and Kell's models changed), the other suites, frame
  timings.

## Follow-up (7.12, the user approved): the ear seam on every Rabbibunny
Branch `local/order-136b`, on `local/order-137`.
- **The same ear-root fix** was moved into the other twelve Rabbibunnies: mira, p68Merrow, p68Corvel, bersimon, magus,
  farmerB, farmerB_b, farmerB_c, lharElder, hesk, weaver and odile.
- **How:** with `transplant.py`, 96 vertices each. Each model had its old root exactly where the old build has it, so
  nothing else in any of them moved.
- **Picture:** `captures/faces136/bunnies-ears-after.jpg`, all fourteen at three-quarter (the review page).
- **Not run:** face-attach (the ears are not face parts it reads).

## Follow-up, 7.12: Baldino's goggles up (approved by the user, "מאושר תמשיך")
`tools/blender/baldino_poly.py` GOGGLES-UP: the goggles are built as before, then turned back 69° about x (a rotation, so no face changes side), lying on
the forehead's slope with their lower edge on the brow (y 0.783 H); the strap moves up with them (0.800-0.818). His eyes, no longer behind glass, are
drawn on the face (a small almond white, a dark iris looking a little inward, the pupil) as his two eye parts (they blink as before).
`BALDINO_GOGGLES=down` builds them as before. Picture: `captures/baldino-goggles/before-after.jpg` (lookdev).
The rebuild's positions and colours match the shipped model's elsewhere; its normals and AO are baked afresh by the build (they differed in the old file too).
Not done yet: the eye parts for Gleb (sphero2), Snuff (zmole2) and Bzizz (zbee1).

## Follow-up, 7.12: eye parts for Snuff, Bzizz and Gleb (approved by the user)
`tools/blender/eyeparts136.py`: their eyes were static parts of the body mesh. They are now two eye groups each. The
triangles, colours and places are the same; they come out of the body mesh onto the same bone, each about its eye's
middle. Picture: `captures/eyes136/before-after.jpg` (lookdev; top before, bottom after).

- **Snuff (zmole2) and Bzizz (zbee1):** done, in the shipped models. They now blink and look about.
  - Snuff's eyes look the same.
  - Bzizz's facets read a little lighter: the game tones eye colours (`eyeTone`), which it did not do while they were
    body.
- **Gleb (sphero2): waits on a one-line fix in `characters.js`** (the cloud's file).
  - The fix: an eye group takes its own bone's rest place, as the talking mouth already does. A Sphero's face is on its
    torso, so with the head's place his eyes sat 0.66 m low, inside him.
  - It's sent as `tools/testlab/requests/EYES-BONE.patch`. Checked here with the fix applied: his eyes sit where they
    were. After it, run `python tools/blender/eyeparts136.py assets/poly sphero2`.
- **Their brows are still not found** by the game (`autoBrowIdx`):
  - Snuff's run back along the snout, past the band's 7.5 cm.
  - Bzizz's reach 16 cm over the eye's middle; the band ends at 9.5 cm.
  - A per-model band or brow colour (`BROW_COLS`) is the cloud's code.

## Follow-up, 7.12: the moles' brows on the skin (the user, on Snuff's picture: "something here is still not connected properly")
`tools/blender/molebrows136.py`, on all 13 mole models.

- **What was wrong:** the brows were straight logs. Their back end went into the head; their front end stood in the air
  over the snout, cut square.
- **Now:** each brow is the middle 11 cm of the old line, carried onto the head's skin. The line is sampled finely,
  smoothed, and given one "up" so it does not twist. It is drawn as a low ridge: the flanks sunk 2.5 mm into the skin
  (no gap), the ends tapered and closed. Same colour, bone and weight; 34 triangles a brow.
- **Snuff's brows are now found:** they lie in the band the game searches over the eye, so with his eye parts they can
  move with feelings (checked against `autoBrowIdx`'s rules).
- **Picture:** `captures/eyes136/molebrows-before-after.jpg`. Top: Snuff before, after, and from the side. Bottom:
  zmole1 before and after, and zmoleKid2.

## Follow-up, 9.12: Gleb's eye parts (ORDER-145)
With EYES-BONE in, `python tools/blender/eyeparts136.py assets/poly sphero2`: Gleb's two blue eyes and their pupils
(248 triangles each) leave the body mesh for two eye parts on his torso bone, pivots (±0.115, 1.036, 0.411). Same
triangles, colours and places; the body is 5,072 → 4,576 triangles, 5,072 in all as before.
- **In the game** (made fresh, the Citadel square, `face136/gleb.mjs`): the eyes sit where they were; he blinks, and the
  gaze moves the pupils left, right and up; the brows and lids as before.
  `captures/eyes136/gleb-before-after.jpg`. Its rows:
  - before;
  - the game today;
  - with EYE-NRM;
  - `?eyesbone=old`, where his eyes drop 0.66 m into him.
- **One thing the picture shows: the game builds an eye part's normals per triangle**
  (`computeVertexNormals` on unindexed triangles), so Gleb's large eyes show their facets where the body drew them
  smooth.
  - Twinsen's small eyes hide this; on Gleb's 0.25 m eyes the facets show.
  - `eyeparts136.py` now keeps the model's own normals in each eye part (`nrm`). The game ignores them today.
  - **EYE-NRM** (a request, `tools/testlab/requests/EYE-NRM.patch`, `characters.js`, two lines and a switch) uses them
    when they are there. With it, his eyes are smooth as before (row 3); `?eyenrm=old` brings the flat ones back.
  - Snuff and Bzizz have no `nrm` in their eye parts, so the patch leaves them as they are.
- Not run: the faces and face-attach suites, `chapter*`. Checked in a headless Chrome (D3D11), not in play.
