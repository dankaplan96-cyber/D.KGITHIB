# LIFTS-69 — lifts and moving platforms (task #69)

Base: `ccr-c1c2c4b9-dep6ed` at 295951d0, branch `lifts69`. The suite is `tests/lifts-69.mjs`, with `dialogue-check`.
The new lifts sit behind `?lifts69=new`. The fixes to existing lifts are on by default.

## 1. The lifts that exist (audit)

Evidence labels: **Automated** means automated runtime (SwiftShader, `tests/lifts-69.mjs`). **Source** means source-reviewed only.

| Lift | Carry | Prompt, sound | Camera | Pause / save mid-ride | Fix |
|---|---|---|---|---|---|
| Hamalayi rope lift (`hamalayi.js` R.lift; `pass.js`, `passline.js`) | Riders are set to the platform's top, `platY + 0.08`, the same as its collider (Source) | Crank, bell post, `liftWinch`, `clunk`, `rattle` (Source) | Not measured | **Defect.** The platform and its rider kept moving under the pause menu, so the ride finished behind the menu. A Save & quit mid-ride loads him standing and free to walk (Automated F1, F2) | The updater waits while the game is paused |
| Cistern Rise freight deck (`zlift.js`, `story/zeelift.js`; scripted ride and Kell's hand-run handle) | `moveDeck` riders sit at the deck's height (Source) | Lever, motor, `liftWinch`, rattle, clunk, landing bell (Source) | Not measured | **The same defect:** `moveDeck` ran in a world updater, which runs under the pause menu (Source) | The same guard. The hand-run deck (heroHold) already stopped |
| Zeelich drill platform pad (`zeelich.js` platform.lift.lower) | Riders are set to the pad (Source) | Story-side (Source) | Not measured | **The same defect** in its updater (Source) | The same guard |
| Citadel sewer hatches ×2 (`story/sewers.js`) | Scripted deck, carried in the scene (Source) | Lever, `liftWinch`, `p_sw_down` / `p_sw_up` (Source) | Its own eased override (Source) | The scene runs as `g.cutscene`, so it stops under pause. Citadel saves keep `lastSafe` (Source) | — |
| Honey hoist, Mosquibee (`story/isleslife.js`) | A ride behind the black, nothing carried (Source) | `p_ride`, `liftWinch` (Source) | Cut | There is no mid-ride state (Source) | — (a visible ride is a look change: not made) |
| The Lift Dock cage (`story/liftbelow.js`) | Hero-hold ride, the brake on E (Source) | Lever, `liftWinch`, toast (Source) | Own override | heroHold stops under pause (Source) | — |
| c3shaft lift, core service hoist (`underground.js`, `chapter3.js`) | Door-like transitions (Source) | — | — | No mid-ride state (Source) | — |
| Harbour slewing cargo lift (`island.js` cargoLift) | Not ridden (a crane for crates) | — | — | — | — |

Ballastra's harbour lift (expansion) was not audited: it is outside the Oren gate.

## 2. New lifts (behind `?lifts69=new`)

The code is in `src/game/lifts69.js`; the prompts (Go Up, Go Down, Call) are in `text/lifts69.js` and `text/he/lifts69.js`. A lift adds no flags, so saves made with the switch on load without it (D3). Each lift has:
- a deck with its own lever, and a call lever at each stop;
- a visible frame with a head wheel, a rope and a bell, and a sign;
- the game's existing sound events: `lever` (pull), `liftWinch` (start), `rattle` (every 0.5 s), `clunk` (stop), `clang` (bell). `audio.js` is not touched; noted for action-sound.

While the deck carries him, the game runs a scene of its own (`g.cutscene`), so the pause menu holds the ride. He moves with the deck by its own step, and the camera is held and carried with the deck. Striped gates shut every opening the deck is not at, so nobody walks under a raised deck or off its edge. While he stands on a deck, `Game.rideSafe` makes a save record the landing he boarded from.

| Lift | Where | Stops | Walk it saves | Picture |
|---|---|---|---|---|
| Harbour cargo lift | Citadel, the promenade's south end (−73.6, 21.8) | Harbour yard 2.4 m ↔ promenade 6.08 m. LBA2's bollard run `PROPS.bollards [-72.8, 18.7]` gives way to its gate (switch on only) | ~58 m (east into the street, up the promenade's flight) | `captures/lifts-69/` |
| Headland hoist | Citadel, under the lighthouse's headland (−99.6, 85.0) | Beach 2.4 m ↔ headland 6.05 m, by a 3.3 m gangway | ~35 m (round by the path) | `captures/lifts-69/` |

Both stops of each lift are open ground on Citadel in every chapter, and neither lift opens anything. Zones within 12 m of either lift, measured: one checkpoint, at (−105.5, 100.5) r 6. It is 16 m from the headland deck, on the lighthouse's door side; it is an autosave point, not a gate. No talk zone and no guard were found near either lift.

Edges (B9, C0, by keys):
- The rest of the removed bollard run's line, on either side of the apron, is a rail of the lift's own: drawn at 1 m, its collider 1.9 m.
- Every bottom side but the open one is railed.
- Every guard's collider stands 1.9 m above its floor, because a 1.19 m jump clears 1 m (island.js C66).

### Sites tried and dropped
The sites were picked by walking a height map of each area as a graph, looking for points close in plan but far apart on foot. The scripts are in the session's scratchpad.
- **Knartas (Zeelich's isles), a cable platform across the cloud channel** between the quay's north arm and the west shore (~98 m walk). Built and ridden, then dropped. The quay's edge carries a continuous rail (x 2222.7, posts every 2.9 m) and a fender row (x 2224.0), both drawn as merged meshes. A gap would mean cutting drawn dressing, so the landing would not be a place he can walk to.
- **Celebration.** The inlet's shore is rock with no level stop.
- **A Project hoist on Citadel.** Town ↔ terrace: a flight stands 3 m away (cheek walls at x −30.74). Terrace ↔ plateau: the flight at x −33.5. A hoist would save nothing.
- **The plateau's south-west rim.** Rough rock slope.
- **Desert Island's dig hoist.** Chapter 4, behind the keypad gate; it would skip the gate.
- **A lift in a tall building.** The lighthouse door leads straight to the lamp room. Zeelich terminal's four glass lifts are dressing (next actions).

So the task's "moving platform over a gap on the isles", "Project hoist" and "lift in a tall building" are **not implemented**. Two new lifts were built instead of three to five.

## 3. Tests
`SERVE=1 node tests/lifts-69.mjs` (ONLY=ABCDEF; SHOTS=dir, default `captures/lifts-69`; sheet: `python3 tools/lifts69-sheet.py`).
- **A** switch off: nothing is built and the bollard run is in place.
- **B** harbour lift by keys: up, onto the promenade, back down, and a call from the promenade. Every frame checks the feet on the deck, the camera's step and the sounds.
- **C** headland hoist by keys.
- **D** Save & quit mid-ride: the deck waits under the pause menu; Continue, with and without the switch, finds him on the yard's landing, walking.
- **E** an old save (base-05) loads with the switch.
- **F** the Hamalayi lift under the pause menu, and Save & quit mid-ride.

## 4. Next actions
- The user approves or rejects the two new lifts; then the switch goes on by default.
- A moving platform on the isles needs a site with an open edge on both sides, or a rail gap drawn on purpose in `zislands.js`. The cable code was removed with the Knartas site; the lift class carries riders in x and z as well.
- Existing lifts' cameras during rides were not measured (the Cistern ride also turns him at its start).
- If a story scene took over mid-ride, the ride's scene would not step the deck again (Source); not seen in play.
- A lift in a tall building: Zeelich terminal's glass lifts as a way to the bridge (LBA2's astroport lifts), or Otringal's hotel.
- A visible ride for the honey hoist, behind a switch.
- The Lift Dock: a manual save during its hero-hold ride is allowed (not a cutscene). Check the load (Source only so far).

## 5. Results (automated runtime only, SwiftShader, branch lifts69)

**One full run** of `SERVE=1 node tests/lifts-69.mjs`: 20 passed, 0 failed (ABCDEF).

The advisor's review then found three open edges:
- off the promenade beside the apron;
- under a raised deck from its unrailed side;
- over a 1 m gate by a jump.

They were fixed. The added edge checks (B9, C0) and the B/C sections were re-run as **one narrow run, `ONLY=BC`: 14 passed, 0 failed**. D, E and F were not re-run after those changes: the guard fixes do not touch their paths, but the harbour's upper lever moved.

Other numbers:
- **Feet on the deck.** On every ridden frame: offset 0.000 m, 0 frames in the air, the hero's per-frame step ≤ 0.024 m.
- **Camera.** After the ride's first 0.25 s the step is ≤ 0.023 m a frame. In the first 0.25 s, when he has turned to the lever, the play camera finishes its swing: up to 0.36 m a frame. The camera is then held and carried with the deck; before that hold it swung 0.36–0.99 m a frame through the ride.
- **Sounds.** All five events were heard on every ride.
- **Save & quit mid-ride.** Continue finds him on the yard's landing (−73.6, 23.95), in play and walking, both with and without the switch.
- **Under the pause menu.** The deck and the rider wait.
- **Old save.** base-05 loads with the switch.
- **Hamalayi rope lift under the pause menu** (F1):
  - Before the fix, a run of this suite measured the platform at 14.85 m when the menu opened and 19.68 m three seconds later.
  - After the fix it stays put (14.64 → 14.64).
  - Save & quit mid-ride → Continue: standing at the lift's foot, free to walk (F2, also before the fix).
- `node tests/dialogue-check.mjs`: PASS. The Hebrew covers all of the new keys.
- **Sheet.** `captures/lifts-69/sheet.png`, from the run's four pictures (Citadel, chapter 1 state).
- **Performance.** With the switch off nothing is built (A1). With it on, each lift is about 6 meshes (merged per material), about 20 colliders, and an update that does nothing while its deck rests. No frame-time measurement was made.

**Not done:**
- No playtest, and no listening test of the ride sounds.
- The Cistern Rise and drill-pad pause guards are Source only. They are the same one-line guard as the Hamalayi lift's, which is measured.
