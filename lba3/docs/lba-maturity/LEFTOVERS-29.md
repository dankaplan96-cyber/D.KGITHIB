# LEFTOVERS-29 — six small open items (P171 ×2, P147, P148, the isles' path ends, P155's sources)

Branch `leftovers29` from `ccr-c1c2c4b9-dep6ed` @ 2b6e448a. Not pushed. Evidence: **automated runtime only** (SwiftShader,
headless Chromium; probes under `tools/leftovers29/`, their output in the session's scratchpad). Nothing was played or
looked at on a real GPU. No player-facing text was added, so `dialogue-check` was not needed (and not run).
Tests run, once each, as the user asked: the new `tests/exp-survey.mjs` and `tests/path-ends.mjs` (results below).

## 1. P171 — the steam chapter's replan "at z −999.9" (commit 96a690e9)

- **Not a bogus target.** The harness (`tests/lib/player.js:246`) prints the hero's own position. (10898.3, −999.9) is
  inside a real room: Kesh's house 3 (Safi's family), whose interior is built at `IHOME_AT` (x 10400 + 50·(i mod 12),
  z −800 − 50·⌊i/12⌋; index 58 → (10900, −1000)). So in segment 08 the bot was standing inside that house, pushing
  toward a point outside it.
- **The cause (the bot, not the game).** Once a walk ends in a room he did not ask for (a door trigger crossed in a
  transition, a back-off after a stuck, a dodge in a fight), the callers walk on (`P.talk`'s and `P.use`'s follow-up
  `P.go` calls) and `P.go` plans from inside the room toward a desert point 7 km away. He hits the wall, replans until
  the walk gives up, and the next step's `P.enter` takes him out. That is the "recovered by itself" in ORDER-83.
- **Fix, for every walk (`P.go`).** A target more than 150 m from the room's centre is not planned to from inside it:
  he goes out by the room's own exit first (`P.through`), then plans.
- **Not reproduced: which step walked him in.** Probe `probe-steam.mjs`, from the fixture `new-08-routed` with the flags
  after the vent: the talk to Tarra from where segment 08 leaves him reached her with no room entered; clover and radio
  given. The cast's closest approach to a Kesh door trigger over 90 s of their rounds: Tarra 1.24 m (house 2, her mark
  before her house), the weaver 3.6 m, everyone else over 8 m.
- Also: segment 08's "Tarra" step had no `fail`, so a missed talk passed unseen. It now fails without her clover.
- Not run again (the user's rule): segment 08 itself.

## 2. P171 — a test for chapter 13 "The Cradles" (`survey`) — `tests/exp-survey.mjs` (new)

- **Correction to the row.** "No test at all" is not quite right: `tests/exp-balances.mjs` already plays chapter 13 from
  its start to chapter 14 (its sections "handoff 2", "the Cradle Hall", "the bell, the hands"), reached through chapter 12.
  Nothing started *in* chapter 13, and the playthrough had no segment for it.
- **What the new test adds.** A save made at chapter 13's start (the campaign's flags to chapter 12's end, the chapter
  index read from the game), then Continue. By input: into the Cradle Hall, the card, the ledger, Bay 2, Wenna's ask,
  the ring, the lever alone. Save & quit and Continue **mid-chapter**. Then the bell, hand to hand at the lever, Tessa,
  chapter 14, the journal; Save & quit and Continue after the hand-off. It is judged on flags, chapter numbers and rooms,
  not on English lines.
- **Result (one run, `SERVE=1`): PASS, 9 of 9 checks, no errors** (`captures/leftovers29/exp-survey.log`). Continue at the
  start, in the middle and after the hand-off each landed in the right chapter with the right flags. All 14 `wk_` flags were
  set by the end, and chapter 14 began numbered 14.
- **Next (not done):** playthrough segments for Ballastra (chapter 11) and the House of Balances (chapter 12), and a
  Cradles segment that continues from them, in `tests/playthrough/`.

## 3. P147 — the ending film's cuts (no pictures: spoiler; described by cut times only) (commit 08cd36e2)

- **The cause.** The film's prepare compiled the scene under the black for the 0–9.8 s shot's set and lights only. The
  hard cuts at **9.8 s** and **19.2 s** then met a lighting state, and draw batches, not yet made for those cameras. The
  opening warms its own first cut to a new set under its black in the same way (`opening.js`, its 14.0 s step).
- **Fix (`story/ending.js` prepare, under the same black).**
  - The 9.8 s set is entered and the scene compiled with its lights.
  - The scene is drawn unseen from the start, middle and end of the 9.8–19.2 s shot and of the 19.2–26.3 s shot, each
    with its own focus.
  - Then everything is put back as prepare left it, the camera included.
  - `?endwarm=0` gives the old path (the A/B).
- **Profile (SwiftShader, `probe-ending.mjs`).** The film stepped at 1/30 s and drawn from 8.6 s to 20.7 s. Each step reads
  the game's own job counters: programs, geometries, textures, draw and shadow batch builds, shadow-cache rebuilds.
  These are counts, not GPU time. Two runs of each, at the load of a shared machine (`captures/leftovers29/probe-ending-1.log`,
  `-2.log`). "Worst step" is wall time for step plus draw on SwiftShader: it shows where, not how long on a GPU.

  | stretch | before (`?endwarm=0`) | after |
  |---|---|---|
  | the cut at 9.8 s (−0.15…+0.5 s) | worst step 2272 / 293 ms; no counted job | worst step 51 / 37 ms |
  | the cut at 19.2 s | 5 new geometries (both runs); worst step 268 / 328 ms | 0 new geometries; worst step 22 / 63 ms |
  | the prepare under black | 2.7 / 1.8 s | 2.3 / 1.5 s (the run-to-run spread is larger than the difference) |

  - No program was compiled in any stretch, before or after: the prepare's compile already makes them.
  - On SwiftShader the cut's cost is the first draw with the new set, not counted as a job. Drawing it unseen under the
    black takes it away.
- **The 9.8–19.2 s shot (`probe-square.mjs`, drawn frame by frame from 10.4 to 16.6 s).**
  - Each frame: about 270 draw calls and 1.02 M triangles; no program, geometry, texture, batch or shadow-cache job.
  - Every ~0.5 s a frame takes 0.4–1.7 s on SwiftShader with *the same* calls and triangles as its neighbours (median
    frame 5 ms of submission). That is the software GPU's backlog showing on the CPU, not a job the game starts.
  - So the stutter is the shot's GPU load: the scene is heavy and steady. It can only be measured with GPU timing on the
    GTX. Nothing here was cut from the shot's art.
- **Open: a hardware check of the 9.8–19.2 s shot's stutter (the GTX 1050).** SwiftShader cannot measure GPU time. The
  row stays open for that.

## 4. P148 — `game.autoQ.report()` under a hand-picked quality (commit 784a36b9)

- **The cause.** The runs line always spelled `S.applied`, the governor's last profile, even with Auto off.
- **Fix.** With a quality picked by hand, the line now reads what runs (`AutoApply.live()`):
  - the renderer's pixel ratio and its automatic resolution's factor of the moment;
  - the scene target's MSAA samples, bloom, the shadow filter, the sun's map size, the small casters' preset;
  - the light pool's lamps, the far people's animation rate, the far small parts;
  - the battery profile when on.
  Under Auto the line is unchanged, byte for byte.
- **Also fixed (the game).** A hand pick after Auto kept Auto's lean far-culling settings (people at half rate, small parts
  dropped): `applyGraphics` set everything else back but not those. They are now reset to every preset's own.
- **Probe A, after:**
  - Auto: `runs: High: resolution 100 %, MSAA 4×, bloom, …`
  - Medium by hand: `runs: medium preset (by hand): pixel ratio 1 × 100 % now, MSAA 2×, no bloom, plain shadow edges, shadow map 1024, medium small shadows, 4 lamps, full-rate animation, full far detail`
  - Low by hand: `… pixel ratio 0.85 × 100 % now, no MSAA, no bloom, no shadows, 2 lamps, …`

## 5. The isles' path ends: EDGE Knartas (2222.2, 1756.0), PATCH the Platform (3914.7, 1812.6) (commit 6281ba2f)

- **The cause.** e293f25e ("the isles' feet pieces") made every collider that is not stood on a `block`. Before that,
  `block` meant only a low prop: a bench, a tub, a planter (P136's rule).
  - `tests/lib/pathends.js` `isWall` and the isles' kerb builder (`zislands.js` `standing`) both treated any block as a
    prop.
  - So a house and a fence stopped counting as walls. Probe A, at the two spots:
    - Knartas: the edge runs along a fence (panels 2.4 m × 0.94 m, `block`). The fence no longer closed the ragged
      paving edge.
    - The Platform: the outline runs into a house (6.7 × 6.6 m, 7.15 m tall, `block`). The kerb builder laid kerb stones
      inside the house's collider (14 stones within 3 m of the spot, several inside it), and the scan found no end on the run there.
- **Fix (both readers, one rule, every area).** A `block` counts as a wall when it stands a fence's height (0.8 m) or
  more over the ground. Benches, tubs, planters and the spoil heaps' 0.6 m blocks stay props.
- **[visible]** On the patch isles, kerb stones are no longer laid where a house or a fence stands on the patch's edge.
  `probe-kerbs.mjs`, the same build with the old and new `zislands.js`:
  - Otringal 2241 → 1770 stones;
  - the Platform 433 → 369;
  - Under Celebration 182 and Celebration 17, unchanged.
  - The total, 2338, is back near PATHS-140B's approved 2318. The ~550 stones the feet pieces had added stood under
    houses and fences.
  - Not pictured.
- **Result (one run of `path-ends`, every area, `SHOTS=0`): PASS, 5 of 5 checks, 0 faults** (`captures/leftovers29/path-ends.log`).
  - P140: 58 found (EDGE 53, LOT 5), none a fault.
  - Patch outlines: kerb 1025, wall 203, face 15, none 2 (no 2 m run).
  - Knartas (2222.2, 1756.0): "meets 100 % (wall)". The Platform's PATCH is gone.
  - KERBPROP PASS; no paths cut off. No known-list entry was added.
  - The trim's mend (item 6) is in this run too.

## 6. P155's sources: the stone trim's zero-length normals; the negative colours (commit a475cd08)

- **The trim (found).** Probe B: the six vertices at (−65.8…−66.4, 2.3…2.7, −2.52 / −5.80) are the end caps of the
  promenade stair (`island.js` `buildFlatTown`, `PROM_STAIR`, an `ExtrudeGeometry` of the steps' profile). Every inner
  corner of a flight's side lies on one line. three's cap triangulation (earcut) made an "ear" of three such points, and
  `computeVertexNormals` gave it a zero normal. Moved into the world, float rounding left it a sliver of 7.6e-7 m², which
  can cover a stray pixel: the NaN.
- **Other cases.** The same kind of zero normals sits in 234 meshes at a new game (character parts, the statue, batches).
  Every one checked is on a triangle of exactly zero area, which never draws.
- **Fix, where geometry is merged** (`engine/degenerate.js` `mendNormals`, called by `kit.js`, `island.js` and `zeelich.js`
  `mergeGeos`):
  - a triangle with a zero-normal vertex and less than 1 cm² of area is made exactly degenerate (all three indices on
    one vertex: never drawn; index ranges unchanged);
  - a larger one would take its face's normal (none is known).
- **After (probe C):** 0 triangles with a zero normal and any area left, in all meshes at a new game (Citadel). fix-p155b's
  shader guard stays.
- **The negative colours: not reproduced here (BLOCKED on the GTX).**
  - Probe C read the scene drawn into a half-float target as raw halves, at four views: the fort wall west of the
    square, the street by the house, the square, the plateau. Result: 0 negative, 0 NaN, 0 Inf components.
  - Probe `probe-colors.mjs`: no negative vertex or instance colour (and none over 4) in 4041 meshes (Citadel, Desert
    Island, Zeelich).
  - Every terrain split term was read in the source (`terrain.js` ROCK/PAVE/LAWN splits, EDGE_CUT). Each is
    non-negative for non-negative inputs. The renderer's global light-chunk patches add or multiply only saturated
    terms.
  - So nothing here pins the "chunk". The −5,424 values were seen only on the GTX (ORDER-85). The next step is a
    per-material read there: the probe's half-float read with the materials switched one class at a time.
  - P155's bloom guard stays.

## Changed paths
`src/engine/autoapply.js`, `src/main.js` (P148) · `src/game/zislands.js`, `tests/lib/pathends.js` (isles) ·
`src/engine/degenerate.js` (new), `src/game/kit.js`, `src/game/island.js`, `src/game/zeelich.js` (P155) ·
`src/game/story/ending.js` (P147) · `tests/lib/player.js`, `tests/playthrough/08-steam.mjs` (P171) ·
`tests/exp-survey.mjs` (new) · `tools/leftovers29/*.mjs` (probes) · this file, `status.md`.

Saves: nothing saved changed shape; no flag added. An old save loads as before.
