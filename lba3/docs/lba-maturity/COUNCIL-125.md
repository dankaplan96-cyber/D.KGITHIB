# ORDER-125: chapter 17's council, three new people (6.12)

Three new people for the council on Principal Island (`CH17-30-PLAN.he.md` part A, `CH17-18-PLAN.he.md` "האנשים"), each a
look of their own with their own face, built in Blender at the level of ORDER-121 and ORDER-122. **Nothing is placed:** they
are fetched on demand with the island's other people (`story/p68.js` `loadPolys`), and the cloud places them.

Branch `local/council-125`, on top of `local/shapes-124` (both touch `cast_poly.py`), which is on top of `local/order-122`.

## The three

| Look | Who | Triangles | What makes them |
|---|---|---|---|
| `p68Mayor` | The mayor of Citadel, an older Quetch man | 2,940 | A long plum coat to the shin with a stand-up collar, buttons and pockets. The town's **chain of office** over it: a heavy gold chain round the foot of the collar and down to a V on the chest, six round plates along it, a hexagonal badge under the V (a red enamel field, a gold boss). It is a chain of office, not a pendant on a cord like Twinsen's medallion. Grey hair combed back from a low quiff. Tired brows (their inner ends raised) over a small, steady smile: a mayor of a town that waited twelve years for its heat. CHARS-175's proportions for a Quetch man, so his head is as big as Sela's beside him. |
| `p68Envoy` | The envoy of Zeelich's embassy, a Mosquibee | 3,500 | Formal dress in Zeelich's colours. The abdomen is a plain violet coat with no bands, a gold stand-up collar round the thorax (in place of the fuzz ruff) and a gold edge down the front with three gold buttons. A rose sash from the right shoulder across the coat ends in a rosette on the left hip. A **document case** hangs from the sash behind the hip: a teal tube with gold caps and a red seal. Pale lilac wings, teal eyes, a calm brow. |
| `p68Esmer` | The Esmer workers' representative, a Franco | 3,034 | Project work clothes: a dark slate work jacket (the capsule's cloth) with leather-brown collar, hem and cuffs. A **heat-proof bib apron** of silvered cloth runs from the chest to the knee, with a strap round the back of the neck and a tie round the waist behind. The workers' **union badge** (gold, red enamel, a gold spark) is on his left breast beside the bib. His heavy leather **gloves** hang at his right side from the apron's tie. **Work goggles** are pushed up on his brow. Bare-handed, broad, heavy brows. A Franco with CHARS-175's new face (`face175`, as Amaru), not slim. |

### Not like an Esmer already in the game

No Esmer in the game wears a jacket with an apron over it, goggles or a badge. Their robes are violet, rose, pale or blue, and
he wears dark slate and silver. Against the three ORDER-124 variants:

| Variant | How it differs from `p68Esmer` |
|---|---|
| `keeper_c` | A long robe and a headcloth |
| `xil_b` | A headcloth and a satchel |
| `oku_c` | Rounder and smaller. A brown waist apron over a robe, gloves on its hands, no goggles. |

All three are well under the 3,900-triangle ceiling (the island's others: Pember 3,890, Edrin 3,304, Corvel 3,104).

## Pictures (`captures/council125/`)

- **`lineup.jpg`:** front, three-quarter and side, at the same scale. Left to right: Twinsen, the mayor, the envoy, the Esmer,
  Mira, Amaru (`councilChair`) and Sela (`councilB`).
- **`p68Mayor-views-faces.jpg`, `p68Envoy-views-faces.jpg`, `p68Esmer-views-faces.jpg`:**
  - top row: front, three-quarter and side, each photographed alone, closer;
  - bottom row: the five faces in a talk close-up (neutral, pleased, concerned, annoyed, surprised).
  - A Mosquibee's face is its eyes and brows. Its mouth is under the proboscis, as on zbee1.
- **`p68Mayor-poses.jpg`, `p68Envoy-poses.jpg`, `p68Esmer-poses.jpg`:** the game's poses (walk, run, talk, listen, sit, kneel to
  work, set down, found) from three-quarter (top) and the side (bottom).
  - The mayor's coat flares in sit and kneel. Every long coat in the game does this (the guards', Corvel's): `coatLegs` as `vguard`.

## Files

- **`src/game/characters.js`:** the three looks after `p68Pember`.
  - The mayor carries CHARS-175's Quetch-man values in his look (`headS`, `bulk`, `limbS`, `neckS`, `shoulders`).
  - The Esmer carries the Franco values (`face175`, `neckAt`).
- **`src/game/story/p68.js`:** the three names are added to the island's `loadPolys` list.
- **`tools/blender/cast_poly.py`:**
  - CAST entries for the three;
  - Quetch:
    - `mayorChain`: the chain of office;
    - `collarTop`: a lower stand-up collar under a CHARS-175 head, because the tall one cut into the back of his head;
    - `tuftFlat`: the quiff without the combed locks and the crown tuft;
  - Mosquibee: `envoyCoat` (the collar, the front edge and the buttons), `sash` and `docCase`;
  - Esmer: `heatApron` (with `glovesBelt`), `unionBadge` and `gogglesE`.
  - Every option is off unless a CAST entry asks for it, so other models build as before.
- **`art/characters/skeletons.json`:** the three skeletons (`tools/dump-skeletons.mjs`).
- **`assets/poly/p68Mayor.json`, `p68Envoy.json`, `p68Esmer.json`:**
  - built, then `charlook.py` (the gentle soft normals and the AO);
  - the Esmer is built with the Franco neck (F112), as Amaru is.
  - They are not in `assets/poly/index.json`; they load on demand, as the island's others do.
- **`tests/face-attach.mjs`:** `p68Envoy` is added to the `OPEN` list ("as zbee1"), for you to confirm.

## Checks

- **`tests/faces.mjs`:** PASS.
- **`tests/face-attach.mjs`:** PASS, 112 looks, with the council's three loaded as models.
- **Each of the three, in the test:**
  - `p68Mayor`: clean, every face and pose.
  - `p68Esmer`: clean, every face and pose. F5, a Franco's eyes and mouth never in the skin, is 0 %.
  - `p68Envoy`: the Mosquibee head's known fault.
    - Its talking mouth reads 8.0 mm further off the face at `mouth:o` than at rest.
    - This is the head and mouth zbee1 has (`OPEN`: "a bee's mouth spread past its face"; zbee1 3.7 mm, zbee1_c 7.6 mm).
    - Lowering the coat's collar under the mouth did not change it.
  - **For you, from ORDER-122:** a temporary copy of the test also loaded the island's earlier people as models (then deleted),
    and found faults in two of mine:
    - Pember's mouth: 41 % sinks at listen; it lifts 16.8 mm at half+concerned; it sits 4.6 mm off the face at rest.
    - Corvel's mouth: 38 % sinks at "e".
    - The full test never loads them as models, so this had not shown before. I did not change them here; I can fix them in an
      order of their own.
- **Not run:** the other suites, the game itself (nothing is placed yet), and frame timings.
