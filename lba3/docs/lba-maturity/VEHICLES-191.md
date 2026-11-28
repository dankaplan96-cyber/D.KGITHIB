# VEHICLES-191: a plan for vehicles instead of a faster run (P191)

**Status:** a plan for the user's approval. Docs only: no game code changed, nothing run. Every figure here was
**inspected** in the code (constants, routes, bot step lists) or copied from earlier **automated** measurements; none
is from a person playing. Hebrew summary for approval: `VEHICLES-191.he.md`.

**The request (status.md P191, 28.11):** a pilot tester said the places are big and need a lot of backtracking, so
Twinsen should run faster. The user decided: not a faster run, but vehicles, with fixed stops (e.g. a Project
tram or taxi on Citadel, a small boat between the harbour and a beach, later the Dino-Fly between islands). The
tester's own ideas: a car, LBA1's blue horse (as our own design), and flying the Dino-Fly with Twinsen in control.

**Chapter numbers.** The player's numbers in the base campaign (12 chapters), with the code's key: 1 `well`,
2 `project`, 3 `zeelich`, 4 `dig`, 5 `steam`, 6 `pass`, 7 `observatory`, 8 `evacuation`, 9 `council`, 10 `network`,
11 `shell`, 12 `core`, then `home` (`src/game/story/index.js` BASE_NUMBER). In the expanded campaign `network` is 14
(`throttle`, `ballastra`, `balances` and `survey` come before it). `story/chapter1.js` and its `c1_` flags are the
player's chapter 2. WORLD_MAP.md's "(ch1)" for the valves and the station gate is the old numbering.

**Fixed limits this plan keeps:**
- **Two planets (PLANET-1):** Twinsun ⇄ Zeelich only by spaceship. Any vehicle "between islands" is Twinsun only:
  Citadel, Desert Island, the Hamalayi.
- **Fixed stops first:** the user's note on P191. Player-driven vehicles are a later stage.
- **Nobody flies (STORY_BIBLE, "The Dino-Fly"):** the Dino-Fly is too old to carry anyone over the sea, and he says
  so in the game (`dinofly.js` `df_rest`: "The sea is too wide for your wings now"). A flown Dino-Fly would reverse
  this; it is listed as a story question for the user, not assumed.
- **Walking is the content of the early game:** the hop-pack's rule (STORY_BIBLE, EQ-1) is "never before chapter 10:
  chapters 1–9 are built on walking and jumping". A vehicle must not undo that.

## 1. Backtracking hot spots

**How measured.** Metres are **straight lines between code constants**, not walked paths: the real routes are longer
(Citadel's stairs between its four terraces at 3.76 / 7.31 / 11.08 / 13.58 m, `citadel-layout.js` SHELVES; the
Hamalayi's switchbacks and lift). Order and repeats come from the playthrough bot's steps
(`tests/playthrough/03–05, 07, 08, 11, 13`). Cross-check: the bot's metres walked per chapter
(`chapter-balance.md`, baseline table, build `201869e0`, 7.11.2026; the pier, the pump room and the opening have
changed since, so they are indicative only), and its free play after that wave's changes. Speeds: walk 2.0 m/s
(Normal), run 4.96 m/s (Athletic), `actors.js` lines 39–40.

Places used (Citadel, world metres): Twinsen's door (−45.6, 80); the lane (−42, 65); the square and well (−42, −4);
the Water Office (−68.7, 11; `town.js`); Pippa's shop (−30, 0.5); the harbour quay (−115, 43); the station
(old fort, −28, −65; `island.js` STATION + SHIFT); the depot (−85…−65, −78…−62); the orchard valve (−80, −55); the
cliffs' stepping stones (−68, −22); the lighthouse (−107.5, 90.5); the spaceport bridge (east shore, z 40; deck
x −14…14); the glider field (−107, −64); chapter 10's glider landing (−58, −60; `network.js` CITADEL_LANDING).

| Ch | From → to (in play order) | Rough m (straight) | How often | Bot total (baseline) | Verdict |
|---|---|---|---|---|---|
| 1 `well` | house → square → harbour → square/well (+ the bay rocks, optional) | 84, 87, 87 | once each | 773 m | No vehicle: this walk teaches the town. |
| **2 `project`** | house → harbour (Vesk) → Water Office → depot (plateau) → orchard → cliffs → lane/house → **station (tour)** → **house (Arthur's radio)** → **harbour (Doran)** → **spaceport** | 79, 56, 81, 16, 35, 104, **146, 146, 79, 115** | harbour 3 times; house ⇄ station twice | **1,428 m** (most of any chapter; est. 33.5 min, HIGH) | **Hot spot.** The last four legs (~490 m) come after the water is back. |
| 3 `zeelich` | spaceport deck → street → workshop → three mills → depot → platform | under 60 each (the island is about 100 × 60 m) | — | 424 m | No vehicle. The sky-ferry "Patience" already runs (U-1, optional). |
| 4 `dig` | pier foot → Kesh → pier (rope) → Kesh → **yacht** to the camp → post (notebook) → stand → dig → **yacht** to Kesh | 30, 30, 30, 54, ~60, ~50, 70 | Kesh ⇄ pier twice | 544 m | Already served: Hesk's yacht covers Kesh ⇄ camp and Kesh ⇄ dig. |
| **5 `steam`** | Kesh (Brosk) → oasis → Kesh → buried hall → stand → Kesh (heat line) → stand (the log) → post (Dallan) → Kesh (Tarra) → hall (the glider) | 16, 16, 78, 72, 73, 73, ~20, 92, 78 | Kesh, the hall and the stand: a triangle crossed about 6 times | 557 m | **Hot spot.** The yacht stands in Kesh but has no ride in this chapter. |
| 6 `pass` | foothills → gorge → Lhar → ledge → lift → monastery (escort) | about 45 a leg, mostly one way | once | 697 m (a bot stall counted) | No vehicle: the escort and the climb are the chapter. |
| 7 `observatory` | monastery ⇄ observatory ⇄ glacier basin | about 55 a leg | twice | 309 m | No vehicle. |
| 8 `evacuation` | house → square (Gilbert) → fort lever (−33, −70) → hand pump → lever → depot → **quay (Lulu)** → **depot** → Water Office → shop → (Zoé's run) → lane pump room → landing → station control room → spaceport | 84, 66, …, 42, **110, 110**, 81, 40, …, ~70, …, ~130, 109 | depot ⇄ quay twice; north ⇄ south twice | **1,086 m** | **Hot spot**, if a Citadel line runs in this chapter (open question, section 6). |
| 9 `council` | Zeelich's upper districts | short | — | 379 m | No vehicle. |
| **10 `network`** | Citadel: spaceport → Water Office (valve room) → lighthouse → glider landing; Desert: landing (−80, 4 local) → the bore at the post → landing; Hamalayi: monastery gate ⇄ dome; Citadel: landing → station | Citadel 75 + 88 + 158; Desert 125 × 2; Hamalayi 55 × 2; 30 | each once; Desert out and back | **1,261 m** (est. 29.5 min, HIGH) | **Hot spot** on Citadel (~320 m) and Desert Island (~250 m). |
| 11–12, epilogue | the shaft, galleries, core; dinner at home | short | — | 188, 51, 0 m | No vehicle. |

Not measured here: the expanded campaign's `throttle` (Citadel: Water Office, valve room, project office) and the
Ballastra chapters; Citadel's side stories in free play (the old pump, the shipment, the arsenal, the sewers), which
send the player back across the same north–south line. A Citadel line helps those too.

**What the table shows.** Most of the backtracking is on **Citadel**, along one line: harbour (west), square and
Water Office (middle), the station and depot on the plateau (north), the house and lane (south), the spaceport (east).
Chapters 2, 8 and 10 cross it repeatedly; chapter 2 alone is the longest walk in the game. Second is **Desert Island**
in chapters 5 and 10, between Kesh, the buried hall and the post. Zeelich and the Hamalayi do not need vehicles.

## 2. What already exists to build on

| Code | What it does now | Useful for |
|---|---|---|
| `src/game/travel.js` | Travel points with a board (`pt(...)`), routes with a gate on the story (`edge(a, b, mode, gate)`), the menu (`destinations`), `travelTo`: under the fade, to the landing; on **Citadel it already moves him within the region and saves** (`g.room` null branch). Modes: ship, shuttle, ferry, glider. | Fixed stops on Citadel with no new engine. A new mode needs a title and prompt (`TITLE`, `LABEL`), a board, a film, a Holomap link, Hebrew text. |
| `src/game/travelfilm.js` | The journey films (TRAVEL-1, the user 2.11: "every kind of vehicle must work"): the craft leaving, the scene change, the craft arriving; hold to skip; the scenery is built when the film starts and freed after. Hover paths exist for the shuttle, a gliding path, a ferry path. | A short depart/arrive film for a new craft. |
| `src/game/desert.js` `R.yacht` + `keshlife.js` `YACHT_ROUTES` | Hesk's sand-yacht: three wheels, striped sail. `ride(key, hero, done)` carries Twinsen along a polyline at 11 m/s in the `cutscene` state, the hull's collider off, then parks it (`placeAt`, saved as `c4_yacht`). Routes: Kesh ⇄ camp, Kesh ⇄ dig. Hesk's flag poles keep 2.4 m clear of every route (`POLE_CLEAR`, `routeDist`). The YACHT STOP board stands by its berth. Used by `story/dig.js` only (chapter 4). | More stops on Desert Island in chapter 5. |
| `src/game/skyferry.js` + `story/ferry.js` | Zeelich's sky-ferry "Patience": two berths, `makeRoute(from, to)` (sidle out, open water, sidle in, smoothed heading), a walkable deck while moored, a telegraph that starts the sailing. | A boat hop on Citadel, if wanted. |
| `src/game/shuttle.js` | The Esmer shuttle model and its hover glow. | Style reference for a Project hover-cart. |
| Lifts (`hamalayi.js` `R.lift.ride`, `zlift.js`) | Riders carried on a platform. | Rider handling. |
| `src/game/dinofly.js` | The Dino-Fly model (skinned, own skeleton, `assets/poly/dinofly.json`), poses: dozing, alert, wing stretch. **No flight cycle, no rider seat, no flight control.** | Only the model and rig for a later flight. |
| `src/game/jetpack.js` | The hop-pack: a mode on top of the hero's controller, with ground checks and story limits. | Precedent for a "mounted" hero mode and for limits written into the story. |

No horse or car model exists in `src/` (searched: "horse" finds only the horseshoe arches).

## 3. The candidates

### 3.1 Verdict on the five ideas

| Idea (from) | Measured value | Verdict |
|---|---|---|
| Project tram, cart or taxi on Citadel (the user) | Chapter 2's last four legs ~490 m; chapter 8 ~450–600 m; chapter 10 ~150 m saved on Citadel | **Proposed: V1, first step.** |
| Small boat, harbour ⇄ beach (the user) | Harbour → lighthouse 48 m, harbour → bay beach ~70 m, harbour → house 79 m: under a minute of walking a trip | **Not proposed now: low backtracking value. The user's choice** (sketch in 3.6). It could instead open the unused west islet, as a new place rather than a shortcut. |
| A car (tester) | Citadel has no road network: four terraces joined by stairs, streets 3–6 m wide with people walking; the Desert's open plain would suit one | **Not on Citadel.** On Desert Island it is an alternative to V3 (cheaper: no skeleton). |
| LBA1's blue horse, our own design (tester) | Desert Island's plain (263 × 214 m) and its free play | **Proposed as V3, later.** The LBA1 original was not checked against reference material in this plan; the design below is ours. |
| Flying the Dino-Fly, Twinsen in control (tester) | Twinsun's three regions; no backtracking inside a region | **Proposed as V4, last, and only if the user changes the "nobody flies" rule.** |

The four proposed vehicles:

### 3.2 V1: the Sunbridge runabout (Citadel; fixed stops)

- **What it is.** The Project's public cart for the town: a low open hover-cart for four on two benches, riding about
  half a metre up on a pale blue glow like the Esmer shuttles' (so it rides over the terrace stairs on set lanes and
  needs no rails). It has teal Project paint with brass rails, a striped canopy like the town's awnings, the
  Sunbridge sun on its nose, and a hand bell. Its stops are teal posts with a round sign listing the stops and a bell
  to call it. It is the Project being useful before its cost shows, like the heat posts.
- **Stops (5):** the harbour quay (by the ferry board); the square (its south side, off the plaza steps); the lane by
  Twinsen's house; the spaceport bridge (east shore); the station gate on the plateau. Later, if wanted: the lighthouse
  path, the glider field.
- **Unlocks:** chapter 2, when the water is back (`c1_water`, the flag that already lights the heat posts and opens
  the station gate). Story reason: the Project's power line comes on with the water. Closed in chapter 1. Closed
  during Zoé's playable segments (her stealth is designed on foot) unless the user decides otherwise. Chapter 8: open
  question (section 6).
- **Controls:** fixed route. At a stop post, E opens the list of open stops; the ride is a short film (the cart
  pulling away, the cart arriving, hold to skip) around the scene change; he steps off at the stop.
- **Cost: S–M** for this first stage: stops, routes and gates in `travel.js` (the Citadel branch of `travelTo` already
  moves him and saves); a new mode's title, prompt and board; the cart model (kit pieces, as `shuttle.js` is built);
  a low hover path in `travelfilm.js`; the stops on the Holomap; English and Hebrew lines. **Stage 2 (M–L, only if the
  user wants it):** a ride he watches from aboard, carried along a route as the yacht carries him, which needs lanes
  clear of every prop, walker and camera occluder through town.

### 3.3 V2: Hesk's yacht line (Desert Island; fixed stops)

- **What it is.** Hesk's existing sand-yacht, running as a line in chapter 5 as well as chapter 4.
- **Stops:** Kesh (the YACHT STOP board), Ilka's camp, the dig (outside its gate, as now), plus two new ones: the
  buried hall (outside its door) and the test stand outside the post's gate. Optional: the pier foot.
- **Unlocks:** chapter 4 after the mast rope (`c4_rope`, as now); chapter 5 from its start (Hesk is on the island all chapter, until he
  flies the glider at its end: `steam.js` places him). The hall stop is open from the start of chapter 5 (digging the door out with
  Brosk's shovel stays the gate). Chapter 10 and free play: who drives once Hesk flies the glider is an open question
  (section 6).
- **Controls:** fixed route, Hesk at the tiller, Twinsen aboard (the existing ride: the camera follows, about 7 s for
  80 m). Boarding by talking to Hesk, as now, or from the stop board (a menu of the open stops).
- **Looks:** unchanged (striped sail, three wheels, the masthead pennant). The new stops get Hesk's rag-flag poles.
- **Cost: S** for chapter 5: two new routes from Kesh (to the hall, to the stand) and back, kept clear of the poles
  and the drift (`routeDist`, `POLE_CLEAR`, `keshDrift`); a parking flag for chapter 5 like `c4_yacht`; Hesk's lines
  (English and Hebrew). **M** with a board menu at every stop and a driver for chapter 10.

### 3.4 V3: a blue riding animal (Desert Island; player-driven; later)

- **What it is (our own design).** A placid Twinsun beast: long legs, broad padded feet for sand, a blue-grey shaggy
  coat, two long ears, a short mane; a Kesh-striped saddle blanket. It snorts, stops to sniff the oasis water, and won't
  go near the post's drones. Whose it is (a Kesh trader's, lent once the village owes Twinsen) is a story question.
- **Where:** Desert Island's open plain and tracks only. Not Citadel (stairs, streets, people) and not the Hamalayi
  (ledges, the lift, ice).
- **Unlocks:** after chapter 5's oasis is saved ("the village owes Twinsen", STORY_BIBLE); in use from chapter 10 and in
  free play.
- **Controls:** player-driven: walk and trot (about 2–3 times the run; to be tuned). He dismounts at fences, the dig's
  rim, Kesh's streets and doors; it cannot jump fences or enter the post, the dig or the hall; when left, it walks back
  to its post.
- **Cost: L.** A new skinned quadruped (the Dino-Fly's Blender-to-JSON route is the precedent), walk and trot cycles,
  mount and dismount, Twinsen's riding pose, a mounted mode in the hero's controller (a gait entry next to
  `actors.js` GAITS) with a wider body and no-go zones, a camera for the higher speed. **A car or buggy instead: M–L**
  (no skeleton, but still a driven controller, wheels on the heightfield, and no-go zones).

### 3.5 V4: flying the Dino-Fly (Twinsun; player-steered; last)

- **What it is.** Twinsen on the old Dino-Fly's back, between Twinsun's three regions only.
- **Stops:** perches at each region's arrival field (Citadel's glider field or the garden rise, Desert Island's glider
  field, the Hamalayi foothills). He takes off and lands only there.
- **Unlocks:** late in the story or after it (free roam). **The reason is open**: the bible says he is too old and
  nobody flies (a healing, a harness, one last flight, or no flight at all are all possible answers).
- **Controls:** player-steered in a sky between the regions: sea, clouds and the islands far off as simple
  silhouettes. He steers toward the island he wants; reaching its circle lands at its perch. No free flight over a
  region: that would skip every walking gate.
- **Looks:** the existing model, wings open in flight, a simple saddle with a strap. It needs a flight cycle.
- **Cost: L** (the largest): a wing-beat cycle and a glide pose, a rider seat, a flight controller and camera, the sky
  scene between regions (the regions are separate areas far apart in the world, Citadel at the origin, Desert Island at
  x 3400, the Hamalayi at x 4300, so no continuous world exists to fly over), perches, the Holomap, the film rules.

### 3.6 The boat, if the user wants it (sketch)

Doran's boat as a fixed-route hop: the harbour ⇄ a small stage in the bay below the lighthouse, built like the
sky-ferry (`skyferry.js` `makeRoute`, a berth at each end, a bell). **Cost M.** It saves under a minute per trip
(section 3.1), so it is mainly scenery and charm. Chapter 8 uses Doran's fishing boats for Zoé's part of the
evacuation; a boat line must not take that over.

## 4. Recommended first step

**1. V1 stage 1, the Sunbridge runabout on Citadel (S–M).** It sits on the line where most of the game's backtracking
is, it needs no new engine (`travel.js` already moves him within Citadel and saves), and it opens on a flag that
already exists, so old saves need nothing new. **Where first:** chapter 2 (`project`), from `c1_water` on, with the
five stops. Saving: about 490 m of chapter 2's last four legs (about 4 minutes at a walk, 1.6 at a run), then chapters
8 and 10 and free play as the user decides.

**2. V2 in chapter 5, Hesk's yacht line (S).** It reuses the yacht's ride as it is, and cuts the Kesh–hall–stand
triangle (about 380 m).

V3 and V4 are larger and depend on story decisions; they come after these two have been played.

**Acceptance for the first step (V1):** at each stop E lists only the open stops; a ride by normal input lands him clear
of every collider and saves there; Save & quit and reload returns him to the stop he arrived at; nothing is offered in
chapter 1, before `c1_water`, or to Zoé; a chapter 1 or 2 save from before the change loads; `tests/travel.mjs`,
`tests/story-journeys.mjs` and `tests/chapter2.mjs` pass; the chapter 2 bot's walked metres go down.

## 5. Risks

- **Puzzles that rely on walking.** One rule for every stop: **a stop only on ground he can already walk to at that
  point in the story, opened by the same flag.** No stop inside or beyond a physical gate. The gates:
  Citadel: the well's lid, the harbour bell, the depot's line and its watch, the orchard's cage, the cliffs' stepping
  stones, the station gate (`c1_water`), Zoé's office, the lane's pump room, chapter 8's shelters (the fort's lever,
  the depot's wheel, Lulu's bar), the culvert, the bay rocks, the cellar's boards. Desert Island: the mast rope, the
  post's fence and the sandstorm stealth, the dig's keypad and terraces, the buried hall's door, the condenser hall's
  drones. The Hamalayi: the gorge tree, the lift's winch, the rockslide (no vehicle there). V3 must not jump fences
  (those built against a jump, 2.4 m and more, hold, as for the hop-pack) and must not make the drones' or the
  sandstorm's timing trivial. The hop-pack's "never before chapter 10" is the precedent.
- **Collision with the world and people.** The yacht's ride turns its own collider off, pins Twinsen to it and runs in
  the `cutscene` state; an earlier bug there let Hesk's daily round take him off the moving yacht (`dig.js`, the
  comment at `ride`). Any watched ride (V1 stage 2, V2's new routes) needs its route clear of props, solid NPCs and
  walkers' rounds, the depot's watch, Kesh's poles and drifts, and sandstorms. Arrival spots must be checked for
  overlap like the existing travel landings. Stage 1 avoids most of this: the ride is a film under the scene change.
- **Cameras.** A watched ride or a faster mount moves the camera faster than walking: occluders, the steady camera's
  rules (CAM-STEADY.md) and the films' camera search (`travelfilm.js`) apply. A ride over Citadel's terraces needs the
  exterior camera to keep him in view on the stairs.
- **Saves.** New flags default off so format-6 saves load. Gate on existing flags where possible (V1: `c1_water`).
  Save & quit during a ride's film: the END-RESUME rule (a save at a glider's film flies again after the load) is the
  precedent. Where a vehicle is parked must be saved (`c4_yacht`). Death on a mount: he and the animal go back to its
  post. No save may leave him on a vehicle that is no longer there.
- **The performance budget.** A new craft is merged per material, as the harbour's boat and ferry are
  (`island.js` `mergeStatic`); film scenery is built for the film and freed after; Desert and Hamalayi content stays in
  their lazy groups (`regions.js`). The budgets in FPS30.md and CPU-RELIEF.md apply; no figure is claimed here. V4's sky
  scene is the one with real cost.
- **The changed island in chapter 8 and Zoé's parts.** Chapter 8 changes Citadel (the heat posts dark, the square
  fenced, the queues). Whether the runabout runs then is the user's choice (section 6); stage 1 must close it cleanly
  for any chapter where it does not run. Zoé's playable segments (chapters 2 and 8) stay on foot unless decided
  otherwise.

## 6. Open questions for the user

1. **V1 stage 1 or stage 2:** a short film between stops (cheaper, first), or a ride he watches from aboard (later)?
2. **The runabout in chapter 8,** when the heat posts are dark: (a) dark too (chapter 8 loses its saving); (b) it runs
   only to the spaceport, for people on the Project's list (it shows the plan's cost; he cannot ride); (c) the town
   runs it itself once Twinsen has helped. Left open.
3. **Who drives the runabout:** no driver (bell and lane), a Project worker, or someone the player already knows.
4. **Who drives Hesk's yacht** in chapter 10 and free play, when Hesk flies the glider.
5. **V3, horse or car:** a blue riding animal (our design) or a buggy, and whose it is.
6. **V4:** may the Dino-Fly fly again, and why? Today the bible and his own line say no.
7. **The boat:** wanted, given the small saving?
