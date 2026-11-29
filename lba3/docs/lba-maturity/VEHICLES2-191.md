# VEHICLES2-191: Hesk's yacht line and Doran's boat (P191, stage 2)

Plan: `VEHICLES-191.md` sections 3.3 (V2), 3.6 (the boat), 4, 5 and 7. Pattern: `CART-191.md` (V1, the town cart).
The user approved both on 29.11. The evidence is **automated runtime only (SwiftShader)**. Nobody has played it.

## What was built

- **Two lines on fixed stops, on the cart's pattern.** Each stop has a sign. At a stop, E (prompt "Ride") opens
  *Hesk's yacht: where to?* or *Doran's boat: where to?* with the line's other stops. A pick plays the ride as a short
  film around the scene change, and holding E skips it as for every journey film. `travel.js` `travelTo` then moves him
  to the stop's landing and saves there. There is no new engine and no new save field.
- **`travelTo` within an area** (`travel.js`). A travel point marked `local` in the area he is already in (Desert Island)
  moves him the way Citadel's branch does. Entering the area again would have re-run its arrival hooks
  (`story.onEnterRoom`), the containers' refill and the combat reset.
- **The films** (`travelfilm.js`, modes `yacht` and `boat`). Each craft is a copy of the one parked at its home berth:
  Hesk's own sand-yacht (`desert.js` `R.yacht`) or Doran's fishing boat (`island.js`). The parked one is hidden while the
  film plays, and the boat's bow line goes with it (`W.mooring.setHidden`). The owner is at the helm as a body built
  for the film from his own look (the cart's driver's way), and the real Hesk or Doran is hidden meanwhile. He is also
  held (`controlled`), because his round would otherwise walk him off; that is the bug the comment at `dig.js` `ride`
  describes. `endCraft` puts him back on every way out of a film: the end, a skip in either part, or after a pause.
  - **The yacht** drives as Hesk's own ride does: up to 11 m/s, with the same heel. Twinsen stands in the cockpit
    forward of the mast, and Hesk sits on the bench behind with the sheet.
  - **The boat** backs out of her berth slowly, then crosses the bay. Twinsen sits on the middle thwart, and Doran
    stands in the stern on his nets.
  - **At a craft's home berth** (Kesh, the harbour) the owner steps off with Twinsen. Hesk steps to his place by the
    yacht.
  - Doran steps onto the pier's leg beside Twinsen and stands by his boat. Once neither he nor his place is in view, or
    Twinsen is 40 m away, he is back on his place by the pier's foot. He does not walk there: the leg is crowded with
    the cargo lift's crates, and the slip's quay side is railed.
  - In chapter 2 Doran is put straight on his place when the film ends. His walk to the spaceport (`c1_radio`) starts
    from there, and from the leg's tip it would cross the crates and the slip.
  - **At any other stop** the craft goes on home along its way with its owner aboard, in play, until the camera loses
    it (at most 6 s for the yacht, 16 s for the boat). If he takes another ride before it is gone, it ends under the new
    film's black first, so the owner and the parked craft are never left held or hidden.
- **The ways** are laid with `skyferry.js` `makeRoute`'s method, now `smoothRoute(pts, rotA, rotB)`. `makeRoute`
  calls it unchanged. The first and last legs hold the berth's heading (the boat backs out on it), and the heading is
  smoothed between. The yacht's ways are its own list. They are not in `keshlife.js` `YACHT_ROUTES`, whose lines place
  Hesk's poles and the island's scatter, and they keep 2.4 m from the poles (`POLE_CLEAR`).
- **The stops' things** (`vehicles2.js`):
  - The yacht's hall and stand stops each have a wooden post. It carries a plate, *YACHT STOP · BURIED HALL* or
    *YACHT STOP · TEST STAND*, in the colours of Hesk's board, with a rag at the top like his flag poles. The posts are
    built with Desert Island in its lazy group and merged per material. Kesh's stop is the existing YACHT STOP board.
  - The boat has a new **stage** in the cove under the lighthouse's headland: a plank deck 1.6 × 6.4 m on eight piles,
    with a bollard. It has a walkable box over the water, as the pier's deck has. Each of the boat's two stops has a
    post with *BOAT STOP · HARBOUR* or *BOAT STOP · LIGHTHOUSE*. The stage, its posts and the bollard are one group on
    Citadel, merged per material.
- **The owners' one line.** The first ride from the owner's own berth starts with one line from him, then the film.
  - Hesk: "Kesh, the hall, the stand. Wave by a flag and I'll come for you."
  - Doran: "The lighthouse? Hop in. Mind the nets, I've only just untangled them."

  The flags `v2_yacht` and `v2_boat` are off in every older save.
- **Holomap.** While a line runs, its stops are named "Yacht stop" (Desert Island) or "Boat stop" (Citadel), prio 2.
- **Switch.** `?vehicles2=old` turns both lines off. Nothing is built: no stage, no post, no collider, no prompt, no map
  label, and the yacht is left where the save has it. Both lines are on by default.
- **Text.** `text/vehicles2.js` and `text/he/vehicles2.js`. The Hebrew is bundled (`tools/he-bundle.mjs`).

## The stops

Desert Island in its own metres (world x = local + 3400); Citadel in world metres.

| Line | Stop | Menu name | Landing (he steps off here) | The craft there | Notes |
|---|---|---|---|---|---|
| yacht | kesh | Kesh | (−24.8, 9.4), on the village's side | its berth, `desert.js` YACHT (−24, 11) | Home. The YACHT STOP board is its sign. Hesk's talk, his two round stops and the board's read keep their own spots (3.9 m and 5.5 m off). |
| yacht | hall | The buried hall | (14.6, 54.0), facing the door | (15, 56.4), heading east | On the sand before the door, east of it: 3.5 m from the door and 2.6 m from where he comes out of the hall. The door (dug or not) stays the gate. |
| yacht | stand | The test stand | (22.2, −16.6), facing the gate | (20, −15), heading north | Outside the post's fence, by its gate: 3 m from Dallan's place at the gate and 6.8 m from the stand's wire. |
| boat | harbour | The harbour | (−125.0, 52.75), on the pier's leg's tip | her berth in the slip (−121.9, 52.8), bow north | Home. The slip's quay side is railed; the leg is open, as LBA2's. |
| boat | light | The lighthouse | (−86.5, 86.0), on the new stage | alongside the stage's east face (−84.55, 86.0), bow to the beach | The headland's north shore is a cliff; the cove's sand east of it joins the lighthouse's path. Raph's seat by the lighthouse (after the ending) is 19 m off. LIFTS-69's headland hoist is 13 m west. |

Straight-line distances between landings: Kesh–hall 59.5 m, Kesh–stand 53.7 m, hall–stand 71.0 m, harbour–stage
50.5 m (across the water; on foot it is the way round through the town and over the bay's sand).

## When they run (`story/vehicles2.js` `yachtRuns()`, `boatRuns()`)

Only for Twinsen himself (not in Zoé's segments), out in the line's area. Nothing about them is saved.

| Chapter | The yacht | The boat |
|---|---|---|
| 1 `well` | — | closed. Doran is asleep until the bell, and this walk teaches the town (`VEHICLES-191.md`, section 1). |
| 2 `project` | — | **open** from the start until Doran agrees to fly the project's ship (`c1_ship`: he walks off to the spaceport). |
| 3 `zeelich` | — | closed (Doran is on Zeelich) |
| 4 `dig` | closed. Hesk's own rides stay as they were (talk to him). | closed (Doran is on Desert Island) |
| 5 `steam` | **open** from the plan at Kesh (`c5_planned`: Hesk is at his berth from then) until Hesk goes to the glider (`c5_glider`: he is in the hall from then, and nobody drives) | closed |
| 6–7 | closed (Hesk is in the Hamalayi) | closed |
| 8 `evacuation` | closed | closed. Doran is not on the island, and the evacuation's boats are the chapter's own; this line takes no part. |
| 9 | closed | closed |
| 10 `network` | closed (Hesk flies the glider) | closed (Doran is not in the story) |
| 11–12 | closed | closed |
| epilogue, free play (`home`) | **open** (Hesk is back at his berth) | **open** (Doran is at his harbour) |
| expanded campaign (`throttle`, `ballastra`, `balances`, `survey`) | closed | closed |

The boat also needs Doran on Citadel by his harbour: present, his place there, and he himself within 20 m of it (so
not while he walks off to the spaceport).

**The yacht at home.** From chapter 5 on, the yacht is parked at Kesh by Hesk (`c4_yacht` is set to `village`). Hesk's
round in chapter 5 already assumes it is there, at his hull. A real chapter 5 save (`base-07`) had left it at the camp
in chapter 4, so Hesk knelt at a runner that was not there. The change runs only with the switch on.

The yacht is also moved home, with its collider, in chapters 6–12, including chapter 10's Desert leg, where the line
does not run. The chapter 10 save `base-13-desert` loads with it at Kesh (D1). No suite for chapters 6–12 was run.

**The gates (`VEHICLES-191.md` section 5).** Every stop is on ground he can walk to whenever its line runs, and none is
past a gate:
- The hall's stop is outside the buried door, which still has to be dug out with Brosk's shovel.
- The stand's stop is outside the post's fence. The chapter 4 sandstorm stealth is not involved: the line does not run
  in chapter 4.
- The cove's stage is reached on foot from the lighthouse's path. It is 18 m from the bay rocks (chapter 1's warm
  stones), and the boat does not run in chapter 1.

## Tests and results

Evidence: automated runtime only (SwiftShader). `SERVE=1`, one suite at a time, load checked before each.

- `node --experimental-vm-modules tests/module-parse.mjs`: PASS (455 files), after the last edit.
- `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs`: PASS, Hebrew 100% (7065 of 7065). The new keys
  have no warnings.

| Suite | Result | Notes |
|---|---|---|
| `tests/vehicles2-191.mjs` (new) | **PASS 16/16** | A0: the Holomap shows 3 yacht stops in chapter 5 and 2 boat stops in chapter 2, none in chapter 4 or 8.<br>A1: nothing is offered in any closed state (yacht: chapters 4, 5 before the plan, 5 after the glider, 10; boat: chapters 1, 2 after `c1_ship`, Zoé, 8, 10).<br>A2: every stop lists the line's other stops (yacht: chapter 5 and free play; boat: chapter 2 and free play).<br>A3: landings are clear of people, residents' round stops and colliders. Nearest people: Hesk 3.9 m from Kesh's landing, Xil 3.8 m from the harbour's, Dallan 6.8 m from the stand's, Raph 19.8 m from the stage's.<br>A4: Hesk, the board's read, the hall's buried door (`c5drift`), Dallan and Doran each keep their own prompts.<br>B1: the yacht's round by input. Hesk's first line plays; he lands on the landing (0–0.03 m); the autosave holds it, on Desert Island; Hesk is back as himself; the yacht is back at its berth.<br>B2: no new save key; the rides add only `v2_yacht` and `v2_boat`.<br>B3, B4: skip in the departure and in the arrival (yacht).<br>B5: the boat both ways, with Doran's first line. Doran stands by his boat, then is back on his own place once out of view.<br>B6: the stage by input, from the sand onto the deck (the boat is offered there) and back to the lighthouse's path.<br>B7: skip in the boat's arrival.<br>C1: Save & quit, then Continue, puts him at the hall's stop on Desert Island with the yacht offered.<br>D1: old format-5 saves load. In `base-04` the boat runs. In `base-07` and `new-08-routed` (chapter 5, the yacht left at the camp) it is brought home to (−24, 11) and offered. In `base-11-town` and `base-13-desert` neither line runs.<br>E1: with `?vehicles2=old` nothing is built, there is no prompt and the yacht stays at the camp.<br>It ran three times: 13/16, then 16/16, then 16/16 again after the guard against a second ride (the pictures are from that run). The first run's three failures: A3, the harbour landing was 0.6 m from the leg's end post. B5: Doran, sent to walk back, stood on a cargo crate on the leg. B2: the test compared saves across chapter states. Fixed: the landing moved, Doran stands by his boat and goes home unseen, and the saves are compared within each state. |
| One-boot probe (`tests/lib/try.mjs`, a scratch script, not a suite) | as stated | These checks were made after the guard against a second ride.<br>A second ride taken at once after arriving, while the craft still goes home: Doran and Hesk end up not held and shown, the craft and the boat's bow line shown, and no film left.<br>Escape during the boat's departure film and during its arrival film: the pause menu opens, the film holds, and Resume carries on.<br>Chapter 2: after the harbour arrival Doran is on his own place (0 m from it). |
| `tests/chapter5.mjs` | **PASS 23/23** | |
| `tests/travel.mjs` | 25 passed, **2 failed** | Both failures are the known Zeelich shuttle leg Celebration Island → Under Celebration (`isle_celebration>isle_undergas`), the same as in CART-191. Every Citadel and Twinsun route passes. |
| `tests/cart-191.mjs` | **PASS 12/12** | Run with `SHOTS=0`, so the cart's pictures were not retaken. |

Pictures (deviceScaleFactor 2, `captures/vehicles2/`) and the sheet `captures/vehicles2/sheet.png`
(`python3 tools/vehicles2-sheet.py`):
- `vehicles2-yacht-1-stop.png`: the hall's post with its rag.
- `vehicles2-yacht-2-list.png`: the E list at Kesh.
- `vehicles2-yacht-3-film.png`: leaving Kesh, Twinsen forward, Hesk aft.
- `vehicles2-yacht-4-arrival.png`: he steps off at the hall.
- `vehicles2-boat-1-stop.png`: the stage and its sign.
- `vehicles2-boat-2-list.png`: the E list on the pier's leg.
- `vehicles2-boat-3-film.png`: backing out of the slip.
- `vehicles2-boat-4-arrival.png`: he steps off at the stage.

## New text keys

`p_yachtline`, `yl_title`, `yl_kesh`, `yl_hall`, `yl_stand`, `yl_hesk_first` (spoken: Hesk), `p_doranboat`, `bt_title`,
`bt_harbour`, `bt_light`, `bt_doran_first` (spoken: Doran), `mp_yacht`, `mp_boat`. English is in `text/vehicles2.js`
and Hebrew in `text/he/vehicles2.js`. The two spoken lines have no voice files yet; the dub can take them later.

## Open

- **The yacht in the films, not driven in play.** The plan's V2 (3.3) describes the existing ride, with the camera
  following. Here the yacht line uses the cart's form instead: a film at each end, under the scene change.
  - Why: Hesk stays on his chapter 5 place and round, the ride's daily-round bug cannot come back, and no save state
    is needed for where the yacht stands.
  - What carries over from Hesk's ride: its model, its speed and heel, and Hesk at the helm.

  A watched ride along the whole way would be a later stage, like the cart's stage 2.
- **Chapter 5's last leg** (Kesh to the hall, after Tarra) is not served. Once Hesk goes to the glider, nobody drives.
  Hesk could drive him there as the chapter's last ride, but that changes chapter 5's talk.
- **The Kesh stop has no new sign.** Its sign is Hesk's existing board, which still reads CAMP · DIG · KESH.
- **The boat's furled sail.** The boom with the furled sail runs close to Doran's shoulder in the films. It reads as
  his hand on it, but a person should judge it.
- **Doran at the harbour after a ride** stands by his boat on the leg's tip and returns to his place by the pier's foot
  only once neither spot is in view, or Twinsen is 40 m away. The leg is crowded with the cargo lift's crates, so a
  walk back was not reliable.
- **Cameras.** The yacht's arrival at the hall falls back to the high view: the rock and the hall crowd the low spots.
- **Not measured:** the chapter 5 bot's walked metres with the line. The bot does not ride it.
