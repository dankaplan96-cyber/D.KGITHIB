# PEOPLES-121: Ballastra's two new peoples (ORDER-121)

**The build:** `ccr-c1c2c4b9-dep6ed` at 6ca5ce6bf, plus this branch (`local/order-121`).
**The machine:** the desktop machine, Blender 5.3, Chrome. Nothing was measured (ORDER-116 is still paused). Nobody was
playing during the runs.
**The user (5.12, night, after the first pictures):** "the tall ones need more work, and after that everything is approved;
add facial expressions to them by morning". The arch dwellers got a second pass (section 3). All six got their own
expressions (section 4).

## 1. What was built
Two peoples of Ballastra's own, each one body in three cuts, as the dockers are. Original designs: no shape is taken from
LBA1 or LBA2.

**The arch dwellers** (`arch1`, `arch2`, `arch3`) live on the Arch District's upper terrace.
- **The body:** tall and narrow, a little taller than Twinsen (`lineup.jpg`). They stand upright, with a long neck and
  long arms and legs.
- **The head:** a tall oval head (taller than wide), small ears laid flat against it, and a long straight nose.
- **The eyes:** heavy-lidded and calm; the upper lid lies over the top of the iris at rest.
- **The skin:** cool, in three tones: blue-grey (`arch1`), grey-lilac (`arch2`) and grey-blue (`arch3`).
- **The coat:**
  - a long coat to the shin, open below the hips over the trousers;
  - a high collar with a cobalt (or, on her, celadon) piping and a glazed clasp;
  - celadon and cobalt glazed buttons by turns down a placket;
  - a yoke seam, a glazed belt buckle, and pockets with flaps and glazed buttons;
  - a back vent, buttoned cuffs, and a darker hem band;
  - worn and mended: patches of another cloth (on `arch1`'s skirt and elbow, `arch2`'s hem, `arch3`'s skirt).
- **The cuts:**
  - `arch1`, an older scholar: pale hair combed back into a short tail, fine creases by the nose, and a slate tablet in a
    wooden frame at the belt;
  - `arch2`, a woman: a taller collar, a ceramic pendant (a celadon disc with a cobalt eye) on a cord, and her hair up in
    a tall knot with a glazed pin and a cobalt band;
  - `arch3`, a younger one: the sleeves rolled above the elbow, a satchel across the body, and tousled hair.

**The reed people** (`reed1`, `reed2`, `reed3`) live in the Water Gardens.
- **The body:** a short light body on long thin legs, with big flat splayed feet (three long toes on a broad pad: a
  wader's outline, unlike both other peoples).
- **The head:**
  - a wide flat head with large round eyes set high, and a small mouth;
  - no outer ears, only smooth slits; two small nostrils;
  - a crest of frond plumes on the head bone: five along the crown, sweeping back, and two short ones over the temples.
- **The skin:** green-olive, with darker speckles on the crown, the back of the head and the upper arms. The speckles
  are flat spots in their own colour (vertex colours, no texture).
- **The clothes:**
  - a woven-reed wrap skirt with weave bands and the wrap's overlapping edge;
  - reed bindings on the shins, a woven armband, and a short capelet tied at the throat;
  - a pole across the back on a strap, and a pouch.
- **The cuts:**
  - `reed1`, a gauge reader: a marked gauge pole with a red float, and a satchel of slates;
  - `reed2`, a gardener: the rake (head and tines over the shoulder), and a seed pouch;
  - `reed3`, an elder: a longer cape, falling at the back to the waist; the plumes gone pale and drooping; a staff with a
    crook, and a pouch.

## 2. How (the files)
- **`tools/blender/ballastra_peoples.py`:** the builder, in the cast's language (`lbapoly.py`). It runs without Blender:
  ```
  PYTHONPATH=tools/blender/nobpy python tools/blender/ballastra_peoples.py art/characters/skeletons.json assets/poly
  ```
- **The soft look:** then, in Blender, the same soft normals and baked AO every model has
  (`blender -b -P tools/blender/charlook.py -- <in> <out> <names>`). Each model carries `aoP`/`aoV` (918–1003 places
  darkened).
- **The skeletons:** each cut has its own LOOKS entry in `src/game/characters.js`, with `race: 'arch'` / `'reed'` and
  `radius`, and the shared `design()` proportions. The skeletons were dumped from the game with
  `tools/dump-skeletons.mjs` into `art/characters/skeletons.json`, so every animation drives them. No ear bones: neither
  people needs them.
- **The hands:** the HANDS-2 hand at the hand bone, straight out of the cuff (`tools/blender/handpass.py`: `race`
  `arch` is a narrow hand with long fingers; `reed` is three long thin fingers).
- **On demand:** both peoples are in `ONDEMAND_POLYS`, loaded with the canal dwellers and never at the game's start. They
  are not in `assets/poly/index.json`. `lookdev.html` now loads the on-demand models it is asked for.
- **Wiring:** none. Nobody in `story/ballastra.js` was reassigned, and no voice was changed (the cloud's, after the
  user's approval).

**Triangles (all with their hands; the order's limit is 3,900, and the dockers are 3,602–3,944):**

| model | triangles | model | triangles |
|---|---|---|---|
| arch1 | 3,740 | reed1 | 3,684 |
| arch2 | 3,802 | reed2 | 3,764 |
| arch3 | 3,830 | reed3 | 3,732 |

## 3. The arch dwellers' second pass (the user: "the tall ones need more work")
- **The head:** bigger (headS 1.02 → 1.14 / 1.12), so it no longer looks small on the tall body beside the cast. A defined
  chin, a narrower jaw, and the eyes a little larger.
- **The hair:**
  - `arch1`: raised strands combed back;
  - `arch2`: a cobalt band round the knot;
  - `arch3`: tufts that break the outline, so it is not a cap.
  - The hair shell's seam is now at the nape. It was at the front, where a strip of skin showed through.
- **The coat:** the piping, the yoke, the buckle, the pockets, the vent and the cuff buttons above.
- **The collar:** its inside closes on the neck, with no gap when the head turns.
- **The rest:**
  - lighter trousers, so the legs read in the coat's opening;
  - the shoes now reach up into the trouser cuff;
  - a wider mouth;
  - the coat's hem carried by the thighs (0.72), so seated or kneeling it lies on the legs instead of standing out as a
    bell (`poses-arch*.jpg`).

## 4. The faces and their expressions (the user: "add them the facial expressions")
- **The parts:** each face has the eye parts the rig drives (white, iris, pupil, glint, and an upper lid the rig
  closes), brows of their own colour, and the talking mouth.
- **The brows:** `addBrowMorphs` finds them on all six by itself (`browMorphs: up / cross / sad`, checked on each model).
- **The gaze:** the pupil is a touch blue, so the gaze slides it.
- **Each people's own acting** (`rig.js` VERSIONS → FACES_BY, by model name; `?acting=old` removes them with the rest of
  FACE-ACT):
  - **The arch dwellers:** calm, and their heavy lids carry the face. The lids drop further when pleased, amused or
    annoyed, and open wide in surprise (their tell). The mouth is restrained, and the long head nods less, so it does
    not hide the face.
    - `arch1` is drier and more skeptical;
    - `arch2` is controlled (annoyance in the lids more than the brows);
    - `arch3` is livelier (a bigger smile and surprise).
  - **The reed people:** open and quick: big smiles, the round eyes squeezed when happy, and the wide head tilted aside
    when curious or worried.
    - `reed2` (the gardener) has the broadest smile;
    - `reed3` (the elder) is slower and smaller.
- **The sheet (`expressions.jpg`):** neutral, happy (`pleased`), worried (`concerned`), angry (`annoyed`), surprised and
  skeptical, in the talk close-up.

## 5. Pictures (`captures/peoples-121/`)
- **`views.jpg`:** each cut in front, three-quarter, side and back views, and the face close.
- **`lineup.jpg`:** Twinsen, tessa, docker2 and the six, at the same scale and light. Front view (with the 2.15 m door and
  the 0.25 m ruler), then side view.
- **`level.jpg`:** `arch2` and `reed1` beside tessa, docker2, bram and nell. Top: the play camera (lookdev `cam=game`).
  Bottom: the talk close-up.
- **`expressions.jpg`:** the six × six expressions.
- **`poses-<cut>.jpg`:** walk, run, talk, listen, sit, kneel (`kneelWork`), set down (`setDown`) and raise (`found`),
  three-quarter and side views.
  - There is no clip named carry or wave in `rig.js`, so set down and raise stand in for them. The talk gestures include
    the raised, open hand.
  - Checked by eye:
    - no sleeve goes through the body;
    - the coat and the wrap stay round the legs when walking, running, sitting and kneeling;
    - the hands stay at the cuffs;
    - the poles and the rake stay on the back.

## 6. Not done here
- **Walking and talking in the game itself:** shown on the lookdev page (the order allows it), not in Ballastra. Nobody
  there uses them until the cloud wires them.
- **Measurements:** none (ORDER-116 is paused).
- **Tests:** one run of `tests/faces.mjs` after the `rig.js` change (the result is in the WORLD_ART note). No suite was run.
