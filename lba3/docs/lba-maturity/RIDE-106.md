# RIDE-106: the blue strider ridden, and the Dino-Fly's harness (ORDER-106)

**The build:** `ccr-c1c2c4b9-dep6ed` at 81bb420b4, plus this branch (`local/order-106`).
**The machine:** the desktop machine's GTX 1050, Chrome, 1366 × 768. Nobody was playing on it during the runs.
**The switch:** on by default. `?ride106=old` (or `=0`) gives the game before: no strider, and the flight in LBA2's tack.
**The models:** ORDER-94's (`mount94.js`, `polyrig94.js`, `assets/poly/strider.json`, `assets/poly/dinofly_harness.json`).
The cloud had no mount controller yet, so this is the minimal one the order describes.

## Where he is ridden: Desert Island (the user's choice, 3.12)
- **Why not Citadel:** the order said "Citadel's meadows", but VEHICLES-191 §3.4 says "Desert Island's open plain and
  tracks only. Not Citadel (stairs, streets, people)". I photographed Citadel round the house, the fields and the
  plateau, and found only small patches of grass between paths, rocks, fences and the depot.
- **The user chose Desert Island,** as the design says.
- **His spot:** the beach below Kesh, south-west of the village, at (3318, 30). He faces the plain.

## When
- **From the end of chapter 5** (the oasis saved: "the village owes Twinsen"), in every later chapter and in free play.
- **Checked:**
  - a chapter-3 save on Desert Island has no strider and no prompt;
  - a chapter-9 save has both.
- **Not decided:** whose animal he is (a Kesh trader's, lent) is still the story's question (VEHICLES-191 §3.4). There
  is no line about it.

## The controls
| Key | What it does |
|---|---|
| E by him (on foot, not as Zoé, no fight on) | He kneels and Twinsen gets on (0.8 s). The first time, a toast shows the keys, with the bound key names. |
| Up (Modern: the stick's direction) | Walk, 1.5 m/s. |
| Up with Space held (pad: A) | Gallop, 6.2 m/s. |
| Left / Right | Turn: 1.6 rad/s at a walk, 1.0 at a gallop, 1.9 standing. Classic turns as Twinsen does; Modern turns toward the stick, then goes. |
| Down | A few steps back, 0.9 m/s. |
| E (pad: A with the stick at rest) | He kneels and Twinsen gets off beside him: the left side, else the right, else behind. |

- **His feet:** the gait's cycle runs at the speed's share of the gait's own rate, so the feet do not skate while he
  speeds up.
- **Turning:** he leans into a turn.
- **Standing still:** now and then his head goes down to sniff the sand.

## Where he may not go
- **He stays on the low plain's ground:** 0.3–3.6 m over the sea, no steeper than 0.55 m per metre, and clear of
  anything solid within 0.55 m of his chest, middle and rump.
- **Kesh, the dig's rim and the ridge** stand higher, so he cannot climb to them.
- **He keeps out of the design's places:**
  - the post (its box + 3 m);
  - the dig (26 m);
  - the camp, the condenser hall, the gateway and the old school;
  - the oasis and the pump;
  - the yacht's board, the bore and the dock;
  - the Dino-Fly's perch and its post.
- **People:** he will not walk into anyone standing in his way, or into an enemy.
- **What happens at an edge:**
  - he slides along it if he can;
  - otherwise he stops short and stands (at a gallop, a toast: "The strider won't go that way.").
  - He never jumps.

## Saves, the camera, leaving him
- **While riding, Twinsen's own position is the ground under the strider's middle.** The camera, the objective and a
  save all see him there.
- **A save made while riding** (`game.save`, then a reload and Continue) loads him on foot at that spot, with the strider
  back at his spot. Checked: (3332.9, 1.4, 50.6) saved, and the same spot loaded.
- **If the scene changes while riding, or he is put somewhere else (a load, a respawn),** the ride lets go where he
  is now and the strider goes home. Checked: `exitRoom` while riding left him on Citadel's square, on foot. A death
  while riding is handled the same way, but my scripted blow (`damage(99)`) did not kill him, so it was not tried.
- **Left somewhere:** the strider stays until Twinsen is 45 m away, then he is back at his spot (unseen).
- **Parked, he is solid:** two circles (his chest and his rump), as the poodle is.

## The Dino-Fly's harness ("spare wings from the glider, strapped on")
- **In flight now:** the flight's Dino-Fly (take-off, flight and arrival) wears ORDER-94's harness, the glider's spare
  wing panels on wooden spars strapped over his shoulders, in place of LBA2's saddle and bridle.
- **The garden's napping Dino-Fly** is unchanged (no tack, VISUAL-266).
- **The triangles:** 1224 → 1476 (the 156 of the tack out, the 408 of the harness in).
- **How it is drawn:** the harness is merged into the one skinned mesh (`dinofly.js` `dinoflyHarnessed`), so it costs
  no new draw and no new program.
- **When the harness model loads:** its 96 KB file is fetched with the flight's module, only when the flights are on.

## Cost (GTX 1050; `perf.stats` calls, `renderer.info.programs`)
| | Now | `?ride106=old` |
|---|---|---|
| At the strider's spot: calls / triangles / programs | 53 / 212 k / 121 | 51 / 207 k / 121 |
| In the flight: calls / triangles / programs | 36 / 102.4 k / 123 | 36 / 102.2 k / 123 |

- **The strider adds 2 draws** (his body and his shadow) on Desert Island, and **no program:** he is drawn double-sided,
  as the Dino-Fly is, so he uses the program the Dino-Fly has already made.
- **His model (629 KB)** is fetched when he is first built on Desert Island, not at startup.
- **Nothing on Twinsen or any other character changes:** the riding pose is the rig's own `sit`, as on the Dino-Fly's back.

## Pictures and video (`captures/ride-106/`)
- `strider-before-after.jpg`: his spot, before and after.
- `ride.jpg`: the prompt, getting on, the walk, the gallop, stopping short of Kesh, and getting off.
- `harness-before-after.jpg`: the take-off, with LBA2's tack and with Baldino's harness.
- `ride-and-flight.webm`: 41 s, played by input:
  - walking up to him and getting on;
  - walking, galloping and turning;
  - stopping short of the slope to Kesh;
  - stepping back and getting off;
  - then the Dino-Fly's take-off in the harness.

## The runs (by input: keys held and pressed in real time; `lba3-bench/ride106/`)
- **`ride.mjs`, a chapter-9 save on Desert Island:**
  - walked up to him: the prompt "Ride";
  - E: on, then the toast with the keys;
  - Up 3 s: 1.52 m/s, walk, 4.2 m;
  - Up and Space: 6.16 m/s, gallop;
  - Left 0.9 s at a gallop: the heading went 0.15 → 1.10;
  - pointed at Kesh and held 7 s: he stopped short;
  - Down: back at 0.9 m/s;
  - E: off, on the ground beside him, and the prompt "Ride" again.
- **Also, by script:** with `RELOAD=1`, the save made while riding and loaded; `gate.mjs` (chapter 3: no strider);
  `drop.mjs` (the scene changed while riding);
  `harness.mjs` (the flight's take-off and arrival); `cost.mjs` (the table above).
- **Not covered:**
  - the pad;
  - Modern controls by hand;
  - touch;
  - the UHD 630;
  - a fight near him (he cannot be mounted in one; a hit while riding does nothing special, and a death lets go: not
    tried);
  - Zoé's segments;
  - the test suites (`tests/hebrew.mjs`, `tests/interact-pick.mjs`, the travel suite).
- **The two 404s at every start** are not this branch's (they come on `?ride106=old` too).

## Changed files
- **New:** `src/game/ride106.js` (the ride) and `src/game/text/ride106.js` + `text/he/ride106.js` (the prompts and toasts,
  English and Hebrew).
- **`src/game/story/index.js`:** the service registered, with its interactables and interact.
- **`src/game/actors.js`:** the parked strider is solid (`contacts`).
- **`src/game/dinofly.js`:** `dinoflyHarnessed` added.
- **`src/game/dinofly206.js`:** FLYER builds in the harness; the harness file is fetched.
- **`src/game/mount94.js`:** the strider is built double-sided.

## For the cloud
- **Whose animal he is,** and a line when he is first ridden (VEHICLES-191 §3.4).
- **"When left, it walks back to its post":** here he is put back unseen once Twinsen is far.
- **The design's "dismounts at fences":** here he stops short and Twinsen gets off where he likes.
- **The strider reads small under Twinsen** (pony-sized: the seat is 1.9 m). That is the model's scale, from ORDER-94.
