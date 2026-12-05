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
| `tests/signface512.mjs` | PASS | FAIL (the 4 hits above) | FAIL (the chalk list) |
| `tests/interact-pick.mjs` | PASS (story signs still answer E) | | |

## Sheet

`captures/signface-512/sheet.jpg` shows each view before (`?signface512=old`) and after, at the play camera. Twinsen stands where a player comes from: the ferry pier, the spaceport terminal's bridge, the steps down to the square, and the baggage hall's door side. The pictures come from `tools/signface512-shots.mjs` and the sheet from `tools/signface512-sheet.py`.

## Not covered

Ballastra's 3 areas and the p68 area are not in the census. Their builders merge every piece into batches, so no piece carries a sign's name (source only). The Arch District notice board faces -z, toward its reading spot, which is correct.
