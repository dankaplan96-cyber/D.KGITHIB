# CART-191: the Project's town cart on Citadel (P191, V1 stage 1)

Plan: `VEHICLES-191.md` sections 3.2, 4, 5. The user approved V1 stage 1: fixed stops, the ride a short film
under the scene change, hold to skip. Evidence is **automated runtime only (SwiftShader)**. Nobody has played it.

## What was built

- **The service.** The list cart of chapter 8 (`lanegate.js`, the Project's teal motor wagon) now also runs as the
  Project's public cart for the town. At a stop, E (prompt "Ride") opens *Town cart: where to?* with the other stops
  that are open. Picking one plays the ride. The ride goes through `travel.js` `travelTo`'s Citadel branch, which
  moves him to the stop's landing and saves there. No new engine, no new save field.
- **The film** (`travelfilm.js`, new mode `cart`). The cart is a copy of the chapter 8 cart built for the film and freed
  afterwards. Twinsen sits on its side bench, and an unnamed Project driver in teal overalls (the worker body,
  recoloured) sits on the driver's bench. The cart pulls away (2.6 s; the lane stop backs out first, 5.2 s), the scene
  changes, and the cart pulls up at the other stop (2.6 s). He steps off and the cart drives on up its street. Holding E
  skips, as for every journey film. After the film the cart keeps driving in play until it is out of the camera's view
  (at most 5 s), so it never vanishes in view; it has no collider. Residents frozen on its path are hidden while it
  drives.
- **The stops** (`towncart.js`). Each new stop has a sign, *CART STOP · <name>* in the lane landing's colours with a
  teal band, and a stone bench on iron legs. Signs and benches are one group merged per material and per 24 m cell
  (`mergeStatic`). Measured: 13 meshes for the four new stops, so about three draw calls a stop, drawn only in view. The lane stop reuses the landing, bench and
  *CART STOP · LANE* sign that are already there.
- **Holomap.** While the service runs, each stop is named "Cart stop" (prio 2) on Citadel's map.
- **Switch.** `?cart191=old` turns all of it off: nothing is built and there is no prompt or map label. The cart is on
  by default.
- **Text.** `text/towncart.js` and `text/he/towncart.js`: `p_towncart`, `tc_title`, `tc_*` stop names, `mp_cart`.
  (`p_cart` was already taken by Zeelich's push cart, so the prompt key is `p_towncart`.)

## The stops (world metres)

| Stop | Menu name | Landing (he steps off here) | Cart's way in / out | Notes |
|---|---|---|---|---|
| harbour | Harbour quay | (−99.6, 41.2), facing the water | in from the quay's west along the yard; out east along the yard | The harbour yard, 12 m east of the ferry board. The bench and sign are on the yard's edge. |
| plaza | Town square | (−56.6, 3.4), facing the well | up the street west of the square; on round the square's west side | **The well's square** (`citadel-layout.js` `PLAZA`). It is not the fenced garden by the lane's road: that garden is 15–20 m from the lane and bridge stops. |
| lane | Bug Street | (−47.35, 62.9), by the landing | chapter 8's `come`; out by chapter 8's `back` (reversing) and `leave` | The existing cart landing by Twinsen's house. |
| bridge | Spaceport bridge | (−37.8, 33.5), toward the footbridge | along the street past the ticket kiosk; out up the street north to the square | Beside the kiosk, by the footbridge's foot. |
| station | Station stair | (−43.4, −18.0), facing the stair | round the square's west side; out by backing away | **At the foot of the plateau's stair**, on the square's north side. The plateau is reached only by stairs, so a wheeled cart cannot reach the station gate. |

Straight-line distances between landings: plaza–station **25.1 m** (under 30), lane–bridge 30.9, plaza–bridge 35.5;
the rest 51–82 m. The plaza and station stops are close because the stair starts at the square. Each landing is
on open paving, more than 1 m from the story's people and from the residents' round stops (A3 below). Every stop is
on ground he can already walk to whenever the service runs. None is inside or beyond a gate in `VEHICLES-191.md`
section 5.

## When it runs (`story/towncart.js` `runs()` / `open()`)

The rule is the town's own state (`walkers.js` `stageNow() === 1`), plus Twinsen in his own body, plus Citadel
outdoors.

| Chapter | Cart |
|---|---|
| 1 `well` | closed (no prompt, no map label) |
| 2 `project` before `c1_water` | closed |
| 2 after `c1_water` | **open**, all five stops |
| Zoé's playable segments (any chapter) | closed |
| 3–7, 9 (when he is on Citadel) | open: the town's state is the same as chapter 2 after the water |
| 8 `evacuation` | closed. The cart is the Project's list cart there and the chapter keeps its walking: option (a). |
| 10 `network`, 11–12, epilogue, free play | open, the same five stops. Nothing in the story stood against it: the landings are clear in chapter 10 and free play (A3). |
| expanded campaign (`throttle`, `ballastra`, `balances`, `survey`) | open on Citadel by the same rule. Not tested. |

## Tests and results

Evidence: automated runtime only (SwiftShader). `SERVE=1`, one suite at a time, load checked before each.

- `node --experimental-vm-modules tests/module-parse.mjs`: PASS.
- `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs`: PASS, Hebrew 100%. The new keys have no warnings.
- `tests/cart-191.mjs` (new): see the results table below.
- `tests/travel.mjs`, `tests/story-journeys.mjs`, `tests/chapter2.mjs`: see the results table below.

| Suite | Result | Notes |
|---|---|---|
| `tests/cart-191.mjs` (new) | **PASS 12/12** | A0 Holomap labels (5 open, 0 in chapters 1 and 8). A1 nothing offered in chapter 1, before the water, as Zoé, in chapter 8. A2 every stop lists the other four in chapter 2 after the water, chapter 10 and free play. A3 landings clear of people and residents' stops (nearest person 3.3 m: Corla at the bridge). B1 a round of all five stops by input, films on: he is aboard, the driver is there, he lands within 0 m of the landing in no collider, the autosave holds the landing, and the cart is gone from the scene within 1.6 s. B2 no new save key or flag. B3/B4 skip in the departure and in the arrival. C1 Save & quit (pause menu, page reload) then Continue: back at the square's stop, the cart offered. D1 old format-5 saves (base-01, base-03, base-04, new-11-town) load and play; the cart only in base-04. E1 `?cart191=old`: nothing built. The first run was 10/11: its only failure was the test itself, which did not watch the seated check while it took its pictures; fixed in the test. |
| `tests/chapter2.mjs` | **PASS 21/21** | |
| `tests/travel.mjs` | 25 passed, **2 failed** | Both failures are the same Zeelich shuttle leg, Celebration Island → Under Celebration. The walk to Celebration's pad gets stuck (`plan ok=false`), and the prompt there is an island item. That leg alone was re-run once with `?cart191=old`: the same failure. It predates the cart and is not on Citadel. Every Citadel route, the films, the skips and PLANET-1 pass, and the cart's stops are not in `travel.points` or `routes`. |
| `tests/story-journeys.mjs` | 29 passed, **1 failed** | "Save → Continue after the glider's films": chapter 6 on the Hamalayi loaded as `observatory`. The failing case (chapter 5's skip in the arrival, then Save → Continue) was run alone twice, once with `?cart191=old` and once with the cart on: **PASS both times**. It depends on the order of the full suite and is not on Citadel. |

A one-boot probe (`tests/lib/try.mjs`, a scratch script, not a suite) checked three more things:
- **The benches and posts in every chapter state:** chapter 1, chapter 2 before and after the water, chapter 8 (with
  its lane thread) and chapter 10. No other collider overlaps a new bench or post. The nearest story person is at least
  3.8 m away (Corla, from the bridge post). The nearest point of chapter 8's list-cart paths (`pass`, `leave`) is at
  least 5.4 m away.
- **The neighbours keep their prompts** in chapter 2 after the water: Corla, Nell, Bram, Odile and Doran each answer
  E at their own talk spot, not the cart.
- **Escape during the cart's films:** the pause menu opens in the departure film and in the arrival film, and the film
  holds. A save made there holds the stop he left (departure) or the stop he reached (arrival), and Resume carries on.
  Save & quit saves the same way.

Pictures (deviceScaleFactor 2, `captures/cart-191/`): `cart-191-1-stop.png` (the harbour stop with its sign and
bench), `cart-191-2-list.png` (the E list; retaken with the pointer parked, so no row is lit by hover), `cart-191-3-film.png` (the cart pulling away with him aboard),
`cart-191-4-arrival.png` (he is off at the square's stop).

## Open

- **"The plaza"** was read as the well's square. The fenced garden by the lane's road (chapter 8's board: 2 PLAZA)
  would sit 15–20 m from both the lane and bridge stops.
- **The station stop is at the stair's foot**, 25 m from the square's stop. If the user wants the stop at the gate,
  that needs a road up to the plateau, which does not exist.
- **Not measured:** the chapter 2 bot's walked metres (`chapter-balance.md`) with the cart. The bot does not ride it.
- In the films, the camera search sometimes falls back to the high view (the bridge arrival: the kiosk and boards
  crowd the low spots).
- The arrival's step-off: he goes from the bench's 'sit' straight into a walk, with the pose settled at the step.
  `cart-191-4-arrival.png` is 0.85 s into the step. Whether it reads well is for a person to judge.
- The plaza and lane rides pass the square's busy west side and the lane. A resident who stands on the cart's way is
  hidden for the film and comes back when the cart is gone.
- Stage 2 (a ride he watches from aboard), the chapter 5 yacht line (V2), V3 and V4 are not started.
