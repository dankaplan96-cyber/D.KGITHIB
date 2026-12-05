# SIGNFACE-512: boards that show their back to the way players come

Asked by: GEN-323 plan P-E (FEEDBACK-REGISTRY row 101, "Nell's chalk board shows its back to the quay", fixed at one spot by `?easel304=old`), made general.
Switch: on by default. `?signface512=old` restores every board below exactly as it was.
Guard: `SERVE=1 node tests/signface512.mjs` (every area and room, about 4 minutes on a quiet machine).
Evidence: automated runtime only (SwiftShader).

## The rule

- A free-standing board on its posts carries its face on both sides. A player walks round it, so either side may be the one they come to.
- A one-sided board (on a wall or a stair's side) faces the open room, not the wall it hangs by.

Code: `src/game/signface512.js` (the switch). Changes:

| Place | File | Change |
|---|---|---|
| All 7 travel boards (the Citadel FERRY board, the Zeelich spaceport, the others) | `travel.js` boardMesh | The face is drawn on the back too. Both planes are one composed geometry (`kit.js compose`), so there is no new draw call. |
| Citadel street notice boards (the square and the lane) | `props.js` streetNoticeBoard | A back plane with the same paper, inside the same Kit batch |
| Citadel baggage hall | `baggage.js` | The cork board on the stair's side is turned 180° to face the hall and the lever (it faced the stair) |
| Chalk list (Nell's easel) | `wave5world.js` | Named `chalkList` so the census can find it. It draws the same. |

Nothing moved and no collider changed, so saves, paths and reach are unaffected.

Draws and triangles: `tools/signface512-shots.mjs` logs `renderer.info` for one frame per view, with both switches old and then new (automated runtime):

| View | Draw calls, old / new | Triangles, old / new |
|---|---|---|
| ferry-pier | 444 / 444 | 1,356,437 / 1,356,445 |
| zport-bridge | 509 / 509 | 479,259 / 479,265 |
| square-steps | 359 / 359 | 1,201,229 / 1,201,233 |
| baggage-hall | 104 / 104 | 77,775 / 77,775 |
| pole-rod | 180 / 180 | 483,804 / 483,808 |
| pole-board | 107 / 107 | 232,051 / 232,055 |

The few extra triangles are the boards' back faces, 2 per board.

## The detector

`tests/signface512.mjs` builds every area with the placement recorder (`tests/lib/placerec.js`). It treats as a sign every piece named like a sign, notice, board, easel, chalk list, menu board, info stand, direction post, departures or warning board. For each one it records:

- **Face:** parts that carry a picture (a flat mapped part, or the mapped faces of a box). Their normals are projected onto the ground plane. Faces within 60° of each other count as one side, and a sign with two or more sides is read both ways.
- **Ground:** a polar grid round the sign (32 directions, 1.2 to 10 m). Each spot records whether Twinsen can stand there, whether it is in sight of the sign, and whether it is on a footpath.
- **Ways in:** people at home, travel landings, things E answers, doors and exits. A door within 5 m is the board's own house and is left out.

The judgement is in `tests/lib/signface.mjs`. A one-sided sign fails when:

- **wall:** its face sees no ground within 3 m while its back sees 3 or more spots;
- **ways:** the nearest way in of any kind is more than 100° from its face;
- **open:** its back sees 2.5 times the ground its face sees.

The guard also checks for holes:

- A sign piece with no pictured face must be a known kind (FACELESS, each with its reason).
- Every board and post of Citadel's street dressing must be in the census.

## Census and hits

The census covers 22 areas: citadel, office, workshop, zeelich, desert, asylum, hamalayi, tavern, bazoo, ticket, pharmacy, baggage, cschool and 9 isle_* areas. It finds:

- 95 sign pieces: 51 read both ways, 28 one-sided and judged, 16 faceless (all known kinds).

Under `?signface512=old` there are 4 hits:

| Area | Sign (x, z) | Why |
|---|---|---|
| citadel | square notice board (-36, -15.2) | its back to the footpath 1.2 m behind it, 166° |
| citadel | FERRY travel board (-112.18, 40.6) | its back to Tobb 2.5 m off (135°) and 2 more ways in, the ferry's landing among them |
| zeelich | spaceport travel board (2399.45, 24.45) | its back to the terminal door 7.1 m off (178°), where everyone arrives |
| baggage | notice board (8197.13, 4.14) | its back to the lever 2.6 m off (108°) |

By default there are no hits. One sign is measured and left (KNOWN): the turned baggage board. The street door is 6 m off at 106°, just behind the stair's side, and the fixed room camera sees its face from the door.

**Margins:** the 4 old hits stand 108° to 178° off. Row 101's old easel (`?easel304=old`) is caught by Nell 3.5 m behind it at 134°, while the turned easel has her at 89°.

## Results

| Test | Default | `?signface512=old` | `?easel304=old` |
|---|---|---|---|
| `tests/signface512.mjs` | PASS (re-run on the final tree, with POLE-512 in) | FAIL (the 4 hits above) | FAIL (the chalk list) |
| `tests/interact-pick.mjs` | PASS (story signs still answer E) | | |
| `tests/world-sense.mjs` (shares the recorder) | PASS | | |
| `tests/stuck-sweep.mjs` ONLY=baggage | PASS (0 trapped, 0 new) | | |

## Sheet

`captures/signface-512/sheet.jpg` shows each view before (`?signface512=old&pole512=old`) and after, at the play camera. Twinsen stands where a player comes from: the ferry pier, the spaceport terminal's bridge, the steps down to the square, and the baggage hall's door side. The pictures come from `tools/signface512-shots.mjs` and the sheet from `tools/signface512-sheet.py`.

## Not covered

Ballastra's 3 areas and the p68 area are not in the census. Their builders merge every piece into batches, so no piece carries a sign's name (source only). The Arch District notice board faces -z, toward its reading spot, which is correct.

# POLE-512: a pole or brace through the cover over it

Asked by: GEN-323 plan P-F (FEEDBACK-REGISTRY row 103: poles through the awnings' cloth). AWNING-317 had swept those joints by hand.
Switch: on by default. `?pole512=old` restores every joint below exactly as it was (`src/game/signface512.js` `POLE512_OLD`).
Guard: `SERVE=1 node tests/pole512.mjs` (every area and room, about 3 minutes). The detector is in `tests/lib/polecover.js`.
Evidence: automated runtime only (SwiftShader).

## The rule

A pole, post, rod or brace under a cover ends inside the cover or under its underside. It never shows above the cover's top.

## The detector

The guard covers every drawn part in every area: Kit parts (the recorder now keeps their geometry), Batch parts, merged meshes, and live meshes and instances.

- **Pole:** a slender part, 0.6 m long or more and at most 0.16 m thick, whose axis rises at least 20°. A cylinder's axis is read from its end rings, so rods turned inside their own geometry count too.
- **Cover:** a level, spread-out part, at least 0.5 m across both ways and at most 30 m. It must be an open sheet, or flatter than it is wide. Rails and ropes (tori, tubes) are not covers.
- **Overhead:** the cover is at least 1.5 m above the floor under the pole's foot. An upright pole must stand on that floor, which leaves out window bars and rail balusters. A brace may start on a wall.
- **Through:** a ray runs up the pole's axis and finds the last place, in the pole's upper half, where it leaves a cover. The pole fails if its top stands more than 2 cm above that place, unless the top is inside a closed part (a deck on its frame) or held by a fitting (a knob, collar or cap).

## Found and fixed

| Place | File | Found | Change |
|---|---|---|---|
| All 7 travel boards (Citadel ×2, Zeelich ×2, desert ×2, Hamalayi) | `travel.js` boardMesh | posts ran 13 cm up through the board's tipped roof, bare | Posts end at 2.61 m, inside the roof all round (underside 2.582 to 2.609 m, top 2.65 to 2.677 m) |
| Zeelich street #29, the window awnings (5 awnings, 10 struts) | `zeelich29.js` awn | brass struts came out 17 cm above the cloth, 0.52 m out | Each strut runs from the same foot to the underside 0.45 m out, ending 6 mm under it |
| Desert, the wind pump | `desert.js` | the 4 legs ran 24 cm up through the deck, beside the pump's head | Each leg stops on its own line at the deck's underside |
| Citadel quay, Doran's resting rod | `harbourlife.js` rodRest | the 3.2 m rod leaned 0.1 toward the shed and ran up through the eave, its last 1.15 m above the roof (the opening scene) | It now stands almost upright, leaning 0.02 toward the shed, 6 cm clear of the eave's edge. Only the resting pose changed (source: rodRest alone sets it). |

Nothing that blocks movement changed. No draw calls were added: the same meshes with new sizes (the table above). Saves are unaffected.

## Measured and left (KNOWN in the guard, each with its reason)

- Room wall strips (`interiors.js` shell wallRun) where a locker or gallery is set against the wall. They are part of the wall, not poles under a cover.
- The core racks in Bù's hall: the uprights stand 23 cm above the top shelf, as a rack's do.
- Ladder rails in Ballastra's tunnel and magazine rooms: they run 27 cm and 18 cm past the hatch frame, so the player has something to step off by.
- The ladder on the Zeelich watch house (`zeelife.js:347`): **fixed 6.12** under the same switch (`?pole512=old`). Its top rested 5 cm off the wall, so the rails ran 65 cm up through the cornice's 25 cm lip; it now leans on the lip (top 0.34 m off the wall). Its KNOWN entry was removed from `tests/pole512.mjs`: default PASS (0), `?pole512=old` FAIL (31, the ladder's 2 rails among them). Picture: `captures/pole-512-ladder/sheet.jpg` (close view, before | after). Automated runtime only (SwiftShader).

## Results

| Test | Default | `?pole512=old` | `?awning317=old` |
|---|---|---|---|
| `tests/pole512.mjs` | PASS: 6072 poles and braces in 159 areas, 455 under an overhead cover, 0 hits | FAIL: 29 hits (the 4 places above) | FAIL: 20 hits |
| `tests/feedback-guard.mjs` CHAPTERS=1,3,4,6 | ALL PASSED | | |
| `tests/townlife.mjs` (Doran's rod) | The rod's two checks PASS. 4 other FAILs: 3 also fail under both switches old (Bram and the pump, Dot's bench, the evacuation). The fourth (a bubble over a head) failed twice and showed once on the same build: it is intermittent, because the resident it picks depends on earlier play | 3 FAILs | |

The default run lists 9 exemptions:

- 4 are the arsenal test step's posts, whose tops sit inside its deck.
- 5 are the desert tarp's poles, whose tops sit in AWNING-317's knobs.

The 20 hits under `?awning317=old` are AWNING-317's own fixed joints: Ballastra's arch stalls, the Citadel awning arms, Pippa's stall and the desert camp tarp. The guard therefore catches the hand-swept kind too.

## Sheet and limits

The sheet has two rows for POLE-512:

- Doran's rod by the shed's eave.
- The Hamalayi travel board's posts, which also shows P-E's two-faced board.

Both rows are enlarged crops of the play camera's frame.

The Zeelich #29 struts are 1 cm thick and do not show at the play camera, so they are checked by `tests/pole512.mjs` only. The wind pump's deck is 9.6 m up, above the play camera's view.

The detector does not see:

- poles composed into one geometry with their cover, such as the Esmer buildings' door awnings and some stalls. AWNING-317's survey covers those by hand.
- BatchedMesh parts.
- props shown only in later chapter states (the guard boots a new game).

- 15 parts recorded before their group was placed (a merge's input at the world origin). These are counted and skipped.

Under `?awning317=old` the guard does not catch these AWNING-317 joints. Why was not diagnosed; composed geometry is the likely cause for the Esmer ones:

- the Kesh door rods
- the Bù lean-to
- the Zeelich plaza stall
- the Esmer stall and door struts

Exemptions are counted and listed by the guard (`EXEMPT` lines): a top inside a closed part, or a top held by a fitting.
