# FINISHCIT-2212: Citadel's stairs and pavements finished

The owner: stairs joined properly, paths and pavements built and marked properly. Registry row 436, branch
`local/finishcit-2212`. It carries on FINISH-2112's Citadel part. Switch `?finishcit2212=old`, or one part:
`=old-terrace`, `-landing`, `-road`, `-foot`, `-gate`, `-doors`, `-vault`, `-sewer`, `-mole`. The two cheek walls are FINISH-2112's
(`?finish2112=old`). Positions are world metres.

Citadel's look is approved: this finishes what stands there. No new people, lines, signs or lamps.

## FINISH-2112's C1 to C4, settled

| # | Verdict |
|---|---|
| C1, the promenade flight's cheek wall | Sound. Its stone courses ran down the slope; level now, as the wall it meets |
| C2, the lighthouse steps' cheek walls | Sound. They were a field of tiny pebbles; now the porch's own blocks under a plain coping |
| C3, the stair to the old door (-84.5, -82) | No fault: steps of 0.22 m, walked up and down on three lanes. The vault beside it is item 8 |
| C4, the hostel climb's second flight (-32, -47.7) | The flight is sound; the terrace at its top was the fault: item 1 |

## The audit

How: an own scan every 0.25 m over the island (drawn floor against walked floor, two floors within 6 cm, paving that leans),
`tests/path-ends.mjs`, `tests/finish2112.mjs` outside and in the rooms, the island from straight above, 28 play-camera
pictures along the paths and one of each house door. No place was found where he gets hurt or stuck.

| # | Place | Was | Now |
|---|---|---|---|
| 1 | The terrace before the hostel (-28, -46) | Two pavings through each other, the ground waving 15.73 to 16.02 m, a torn corner on the lawn | One level slab in the road's grey at 15.89 m, a kerb on the lawn side |
| 2 | The road from the square up to the landing (-37, -20) | Three pieces: nearly level, 1 in 1.3 at the steepest, nearly level; kerb stones like saw teeth | One even slope, 1 in 2.1 (the owner's choice), about a metre rounded at each end; the kerbs lie along it, and the wall by the stone house stands on one straight base course, over the yard's bank |
| 3 | The square, (-39, -13) | That road's kerbs ran on over the square's paving | Gone where paving lies on both sides |
| 4 | The shelf by the stair's foot (-38, -33) | Wall stone ending in a torn curve on the grass | The road's grey, two straight edges with a kerb |
| 5 | The doors of the water office, the museum and the stone house | Grass up to the step | A trodden way from the street, painted, as the other doors have |
| 6 | The foot of the promenade's flight (-63, -2.7) | The kerb 0.28 m out of line and lying on the paving, a barrel on it | One line up to the stair, the barrel beside it |
| 7 | The fortress gate's paving (-45, -64) | The town's only paving without a kerb | A kerb on its three open sides |
| 8 | The old doors' vaults, (-81, -83) and (-26, -84) | Stone courses broken from strip to strip | Whole courses from the ground over the crown |
| 9 | The sewer, the steps by the water (5782, -11.5), (5804, -16.7) | The railing stopped at the top step | It goes on down both flights |
| added | The mole's inner corner (-124, 44.6) | A slit down to the water between the two legs' walls, a groove between their pavings | Walls, coping and paving run on until they meet, in the same stone |

**The road's ground:** it lies up to 0.94 m lower than before in the middle and at most 0.1 m higher. The landing's
first metre came down by up to 0.2 m with it; the stair's foot did not move, and the ground along the stone house's
wall stayed within 8 cm. The scatter (trees,
grass, rocks) still draws its places on the ground as it stood, so none of them moved.

**Checked and left:** the promenade, the harbour, the park and the way to the spaceport; the stairs inside the
tavern and its own cellar, the spider cave's steps, Twinsen's house and cellar, the sewer, the hostel and the old door's cave. No house on the island has an upper floor with
stairs, and the lighthouse has none inside. Signs stand at the square, the south street, the gate and the lighthouse path.

## Triangles

Counted in the running game with each part switched off in turn (all meshes, the sewer built), at High quality.

| Part | Triangles |
|---|---|
| Terrace | +20 |
| Shelf by the stair | +48 |
| Road, its kerbs and its wall | -1,019 |
| Doors' ways | 0 (painted ground) |
| Promenade's foot | -84 |
| Fortress gate's kerb | +360 |
| Vaults | -432 |
| Sewer rails | +1,032, only with the sewer built |
| The mole's corner | not counted; walls, coping and paving are longer, no piece added |
| **Outdoors, all together** | **-1,107** |

No new texture and no new light. Draw calls outdoors and frame rate were not measured.

## Tests

Automated runtime on the desktop's graphics card, one suite at a time.

| Suite | Commit | Result |
|---|---|---|
| `finishcit2212`, all parts | 5901ae585 | 26 of 26 |
| `path-ends` (`ONLY=citadel`) | 5901ae585 | 5 of 5 |
| `module-parse` | 5901ae585 | PASS |
| `feedback-guard` (`CHAPTERS=1,2,3`) | 5901ae585 | 30 of 30 |
| `finish2112` | 5901ae585 | PASS |
| `finishcit2212` ROAD, FLOORS | a5f8f542b | 8 of 8, 4 of 4 |
| `finishcit2212` C1, C2, SAVES, PEOPLE, OLD | a5f8f542b | 14 of 14 |
| `path-ends` (`ONLY=citadel`) | a5f8f542b | 5 of 5 (2 failed before this work: the kerb of item 6 and the mole) |
| `module-parse` | a5f8f542b | PASS |
| `feedback-guard` (`CHAPTERS=1,2,3`) | 8d66bcf20 | 30 of 30 |
| `chapter3` | 8d66bcf20 | 60 of 60 |
| `island-doors` | 8d66bcf20 | 88 of 88 |
| `finish2112` | 8d66bcf20 | PASS; its scan lists the same five groups FINISH-2112 explained |
| `chapter1` | 8d66bcf20 | 31 pass, 5 fail in the pump room; the same five on the base (b3f28a4fd) |
| `chapter1` with `QUERY=closeup613w1=old` | a5f8f542b | 36 of 36 |
| `chapter2` | 8d66bcf20 | 17 pass, 5 fail from the lighthouse's broadcast on; the same five on the base. The suite predates the dials' close-up (DIALS-613, CLOSEUP-613): its E presses turn the first dial only. With the close-ups off it cannot reach the third dial. What follows the broadcast in chapter 2 was not run here |

a5f8f542b differs from 8d66bcf20 by the mole's corner only.

## The last look: dusk, night, the three qualities, walking

Each place at dusk and at night, at Low, Medium and High (`night.jpg`), and walks at night up and down the road and the
promenade's flight at all three. Three faults, all mended:

- **The museum's door** (`night-museum.jpg`): the new earth lies in the house's shade at every hour and went nearly black at
  night. It is paler there now; in daylight it still reads as shaded.
- **The way down the road** (`night-road-down.jpg`): from behind, the post at the landing's corner hid Twinsen for 3.2 s of an
  8 s walk, against 1.2 s on the old, higher road. The three posts of that wall are 0.4 m lower: 1.2 s again.
- **The base course of the wall beside the road** (`night-course.jpg`): a pale strip that glowed at dusk and at night. It takes
  a third of the wall's lift in the shade now and keeps the wall's tone.

Flicker: with the camera moved by 4 to 8 mm, at most 120 more pixels of 230,400 change than on the old ground, and at
more than half of the views fewer. The water office's
door keeps a small dark wedge of its house's shadow. Not measured: frame rate, draw calls.

## Pictures

`lba3/captures/finishcit-2212/`: before on top, after below, the same camera. `audit/`: the list's pictures, all before.
