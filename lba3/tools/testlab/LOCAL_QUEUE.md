# The two local agents: who does what (26.12)

Dan, 26.12: first "the RTX is busy, we move to the Acer", then, the same afternoon: **the RTX is free too.** So both work, and the list is split by what each has begun and by files, so that they never meet. What each task asks stays where it was written (row numbers: `docs/lba-maturity/FEEDBACK-REGISTRY.md`).

**In one line: the RTX has all the textures. The Acer has the real-card checks, all the people and the models. The cloud has the code, and is the only one that joins.** (Dan, 26.12, to the RTX: "textures first", and the Acer gets another task in their place: the people.)

## Who owns what
One owner a task and a file. What is not in your column you do not touch; if you need it, write it at the end of `CLOUD_ORDERS.md`.

| | RTX 4060 | Acer | cloud |
|---|---|---|---|
| **People** | none: no person's file from now on | all of it: 541 beards (from `local/beards-2412` 761fe8bc7), 554 hair, 555 sharp lines, 549 rabbits, 556 the round over everyone | 558 people in two places |
| **Models** | | hangar's cover (C1), barrier (C2), handset (C3), pictures of the new ship (C4) | the hangar's drawing for Dan, how the barrier opens |
| **Textures** | 548, all of them (Dan to the RTX, 26.12: "ALL the textures: trees, rocks, walls, doors"; the Temple of Bù and the magic school's outside have none) | | |
| **Real-card checks** | its own textures' | all of A, and its own people's | says what to look at |
| **Finished branches** | its own `local/...-2412`: no more changes to them | | reads and joins them |
| **Files** | texture and material files, `hudwarm.js`, `title2412.js`, `stagewarm.js`, `camera.js` until 537 and 538 have joined | `tools/blender/` sources and exports of people, `people2412.js`, `handjoint2412.js`, `hairkit2412.js`, `moustache2412.js`, new model files | the rest of `src/` |
| **Branches** | `local/<name>-2612` | `acer/<name>-2612` | `cloud/<name>-2612` |

## The RTX's list, in this order (`local/textures-2612`)
1. **548, textures, in Blender: the whole game.** First a sample to Dan: the School of Magic from outside (wall, door, rock, tree), before and after; then the Temple of Bù; then region by region. The low poly stays, and so do frame time and memory: measure both. A texture is made by us; nothing from the original games' files.
2. In between, short: a last browser run each for `talksearch-2412` (537) and `shoppics-2412` (538); `titleprog-2612`. `title-2412` can be read and joined by the cloud as it is.

**Where textures meet work that is still open:** the doors joined on 26.12, their files are free. The game tester's `cloud/holes-2512` still touches `temple163b.js`, `rooms161b.js`, `rooms161d.js`, `tavcellar.js`, `wellworks.js`: there only the look of a material, no shape, until the cloud writes at the end of `CLOUD_ORDERS.md` that it has joined.

## The Acer's list, in this order
### A. First, short: what only a real card can tell (about one sitting)
1. `puzzles205` ONLY=A on v251 (04762d4d0) and on the head: is Hesk's rope reached after a Continue in the middle of the puzzle? If v251 passes and the head does not: what stands in the way.
2. `keshbeach2412`, `desert-break`; `desert1812d2` check 6 brought up to date with the lamps, wire and sign Dan had taken out.
3. Frame time with and without `?fences2412=old` (Citadel, temple park, Otringal, Platform), and flicker (faces in one place): a slow turn of the camera at each.
4. The doors (joined 26.12): a look at each door in a real browser. The cloud runs guard 1, 2, 4 and `doorscit2412`.

### B. The people, in Blender: ORDER ALLPEOPLE-2512 (row 556), the large job
The order as written in `CLOUD_ORDERS.md`, "on the RTX" read as "on the Acer". Begin from `local/beards-2412`: built for everybody, Dan has approved only Ker'aooc's beard; pictures in the game and the body suites are still to do. First the list, then **four people to Dan, before and after, in the game:** the girl with the floating plaits, the bald man with the grey balls, the one with the leaf of hair, the rabbit scholar (549). Then group by group; each group joins after his yes. The hands joined in 533 are the start for 555's.

### C. Models, in Blender (the skill `blender-mesh`)
1. The hangar on Desert Island (`condB`): the craft's cover as cloth that hangs and folds, not a board. The hangar itself **only after Dan has said yes to the cloud's drawing**.
2. The barrier at the dig: bar, post, code box, all standing on the ground, the bar on its hinge. The cloud is mending how it opens (row 559): **ask before starting, the model may not be needed.**
3. A radio or a handset for the talks by radio, once the cloud has written where it is needed.
4. The new ship in the ship hall: only pictures of it on a real card, for Dan.

### D. (The textures are the RTX's.)

## Joined by the cloud, nothing to do for either of you
`molearm-2412`, `handjoint-2412` (533), `workspread2-2412`, `taliplan-2412`, `holomap-2412` (539).

**Not joined, waiting for the RTX's word:** the trees' crowns (536, approved by Dan): `camcover`, `world167t` and `edges168` run on `local/textures-trees-2612`; the RTX writes the hash in `CLOUD_ORDERS.md` when they have passed. `local/crowns-2412` itself is not to be joined.
