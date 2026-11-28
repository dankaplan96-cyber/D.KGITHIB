# WELL-71 — "Where Does the Water Go?" (#71 / P159)

The user's spec: `docs/lba-maturity/WELL-71-SPEC.md`. Branch `well71`, built on `ccr-c1c2c4b9-dep6ed`, with the
latest branch merged in (P152, P154, VOICES-161, the bloom NaN guard). This is the **default** chapter 1 ending on
the branch. Nothing is published.

**Evidence labels.** *Automated runtime only (SwiftShader, headless Chromium)*: no person played it and no real GPU
was used. *Played* below means driven by key presses through the test harness (`tests/lib/player.js`: P.go walks with
the arrow keys, P.use presses E, P.tap('KeyF') throws) on the game's own clock. *Set* means a test wrote flags or
values directly. *Source only* means read in the code and not run.

## What was built, and where

The well is one long cave laid out west to east along the water's path (room `well`, 33 × 14 m, was 21 × 14 m;
layout numbers in `WL`, `src/game/wellworks.js`):

| Area | What is there | Code |
|---|---|---|
| A. The ladder's foot (x −22.5..−15) | Warm water around the rope's foot, with a dark wet line on the stone. A safe slate ledge along the west wall. The old tin bucket. An iron pipe along the back wall that jumps and puffs dust on each knock. A low stone arch in a low dividing wall. Steam over the water. | `wellworks.js` (A) |
| B. The wash room (x −14.5..−4) | A stone channel, with a small waterwheel on two piers over it. The bucket is jammed in the wheel's lowest blades, east of the pier. A wooden gate on the south kerb with a red lever; the spill notch beside it. A bevel gear and line shaft along the back wall (yellow marks show it turning) to a winch drum, with a red pawl (the catch). A chain runs to the raised maintenance bridge over a real sump cleft (a hole in the floor, walls down to dark water, too wide and too high-sided to jump). Then the far ledge. The cleaners' corner: stacked buckets, a rake, a broom, a crate. | `wellworks.js` (B) |
| C. The strainer pool and the recess (x −1.6..10.5) | A shallow channel to a fixed iron grate. The intake pipe runs from the grate along the east rim to the riser pipe in the recess. Two stepping stones. The far bank's patch of dressed stone. The recess: its west wall, with the low crack the ticks leave by. The three dark crystals on pedestals (no longer ball targets). The vein, in the same place as before. Crystal growth (4 clusters, A to the recess) leans toward the riser while the pump draws. | `wellworks.js` (C), `interiors.js` `buildWell` |
| The creatures | The big tick is the game's crystal mite rig (`createMiteRig`, now exported from `enemies.js`) at 2.2× scale. It wears half a rusty perforated strainer (a bowl over its back with a third broken away, crystals through the gap, a broad flat rim, and a bent clasp on the rim at the rear-right with a glint while pinned). The little tick is the same rig at 1×. | `wellworks.js` `strainerMesh`, `story/well71.js` |
| The story | Owned by the prologue, as `hometap.js` is. It has the pump clock, the lift, the bucket's ride, the gate, wheel and bridge, the encounter, the recess, the throw hook and the death hook. | `src/game/story/well71.js` |

Hooks in shared files are one line each: `combat.js` `startThrow` asks `story.throwHook` (the recess takes the throw);
`actors.js` `Hero.damage` asks `story.catchDeath` when no clover is left; `story/index.js` delegates both to the
chapter. `prologue.js`: build, interactables, interact, update, melee, applyFlags, the objective (no node checklist),
`canExit` (no rope exit while being lifted), and the Sendell scene. `hometap.js` no longer builds its own cave pool and
growth, and its separate pump is gone (see "One pump"). Chapter 2's code (`chapter1.js`) and the transition are not touched.

### One pump clock (`PUMP`, `story/well71.js`)

knock 1.5 s (three knocks at 0, 0.5 and 1.0 s) · pull 1.4 s · low 7.0 s · return 1.6 s · rest 4.5 s = **16 s**.

Everything reads this one clock:
- Water level in A: 0.36 m at rest, 0.04 m at low; it is also more see-through at low.
- The arch's water: it blocks him above level 0.45.
- The flow speed of every water strip.
- The knocks (`pipeKnock`; the pipe jumps, dust).
- `gurgle` at the pull and `waterRun` at the return.
- The growth's lean (0 to 0.3 rad toward the riser, eased).
- The pool's current, which sweeps the tick (≥ 0.6) and holds the pin (until < 0.35).

The clock advances only in play in the well, so a talk or a pause never uses up the low-water window. It is re-phased,
never duplicated:
- on arrival: knocks in 6.5 s, after his lines;
- on re-entry: 3 s;
- after a lift: 2.2 s;
- after the tick climbs free from a missed clasp: 4 s;
- after a retry: 3 s;
- after the recess thought.

The room's updater only draws from the clock.

### Section by section

1. **Follow the bucket.** He lands on the **dry ledge** at the rope's foot (the user, 28.11), beside the warm water. He says the water is warm: `pr_cave_1`, or in a home-thread game `prh_cave_in`
   followed by the existing `prh_pool_1` "(Warm. Well water is never warm.)". The first pull drags the bucket from the ladder's foot under the arch and down the channel.
   It jams in the wheel with a `clang` beyond the arch. If he is in the basin or the arch when the return starts, the
   water lifts him to the ledge over 1.3 s: no damage, no camera move, no exit up the rope. A player who only watches from where he lands stays dry. The next knocks come 2.2 s
   later. Lines: `w71_lifted` (first lift only) and `w71_bucket` (if he is still by the ladder once the water is back).
2. **The wash room.** `w71_wheel` plays on his first step in (only if the bucket is still jammed).
   - Gate first (E at the red lever, `p_dial` "Turn"; his hand goes to it with `reach`): the board swings across the
     channel and the water under the wheel rises onto the blades. The wheel strains against the bucket (±0.05 rad) and
     the bucket rattles (`rattle`).
   - Bucket first (the ball; its target is generous, r 0.85): it hops out and lands on the floor with the same `clang`.
     The free wheel stays still, because the stream passes under it.
   - With both done, the wheel turns. The shaft and drum turn with it (`gearClack`), and the bridge winds down over
     4.2 s. The catch drops (`clunk` + `catch`), the deck becomes walkable and the cleft's middle collider turns off.
3. **The strainer pool.** Stepping off the bridge counts as entering the encounter. The little tick scurries out past
   the lump to the crack. The lump stirs (1.6 s), stands (1.4 s, `growl`) and guards its feeding place at the recess mouth.
4. **Behind the strainer.**
   - On the first step into the recess he says `pr_cave_2` (existing: "The ball's trembling in my pocket. Maybe it can
     wake those three dark crystals.").
   - The pump then runs. When the growth leans, he says `w71_lean` ("Every crystal down here leans toward that pipe when
     the pump runs. Someone up there is drawing the water.").
   - When he readies the ball (the ball key, or the attack key with the ball equipped), the throw is taken over. The
     ball pulls out of his hand to the vein, the three crystals wake one after another, and the wall lets the ball go.
     It comes home through the ball's own `return` state.
   - Only then does Sendell say her one line, **"Twinsen. Someone has reached her."** The existing transition follows
     (`endPrologue` → `nextChapter`).
   - A player who throws at once, before the pump runs, skips the lean line. The leaning is still seen during the next
     pull, and `pr_growth` is set by the throw, so the journal reads as before.
   - A toast after 22 s in the recess without a throw: `w71_nudge_ball` ("Ready the magic ball ({ball})").

### The encounter's numbers (`TICK`, `story/well71.js`)

| | |
|---|---|
| Before the bridge | a crouched lump at its feeding place, posed there from the load on (checked in the test) |
| Scale / body radius | 2.2× the mite / 1.0 m (solid to him) |
| Notices him | within 7 m of its feeding place. The far ledge, 8 m away, is a safe place to watch from. |
| Tell | plants its front legs and drags the rim back 1.1 s × difficulty `windup`, with a `grind` scrape and sparks. It keeps aiming for the first 80 % of the tell. |
| Charge | 7 m/s straight along the locked line, up to (distance + 2.2 m), at most 11 m. It stops on a wall with a `thump`. |
| Hit | 2 × difficulty `dmg`, a knockdown. Once per charge. |
| Recover / cooldown | 1.0 s / 0.8 s × difficulty `cool`. If it is away from home and he has backed off, it walks home at 2.2 m/s. |
| Swept | in the channel (z −0.55..1.55) while the current is ≥ 0.6, whether charging or walking home. The current carries it east at 4 m/s, and the rim pins against the grate. |
| Pinned | at least 3.5 s, until the current is < 0.35. The clasp is a ball target (sphere r 1.05 round the clasp's own place on the rim) and glints. Every other ball hit on it is a tin glance (`armor`/`blocked`: `clang`), and melee is turned with the same clang. |
| Miss | it climbs free onto its own bank (1.2 s). The clock re-phases: knocks in 4 s. Automated: pinned again 7.2 s later. |
| Three phases (the user, 28.11) | Strength 3. Each blow on the clasp while it is pinned costs a third. The tick wrenches the rim off the bars (`clang`, `growl`, the clasp bent further) and scrambles onto its own bank, and the next pump comes soon (knocks in 4 s). **Phase 2**: tell 0.82× as long; a second charge straight after the first with its own 0.7 s tell (a scrape and sparks again); **two small crystal mites** come out of the crack. **Phase 3**: tell 0.75×, crystals flaring orange, a **third mite**, and the current holds it less long (at least 2.4 s, released below 0.55 instead of 3.5 s and 0.35). Every tell keeps its pose, scrape and sparks, and is scaled by the difficulty's `windup`. |
| The mites | the game's own `Mite` (the well's old crystal mites, which a pilot tester named as a favourite): their rear-up tell, a lunge for 1, two blows or ball hits each. They come one after another out of the crack, are not saved, and are cleared on a retry or a load. When the tick leaves, they follow it to the crack. |
| The boss bar | the game's own HUD bar (`hud.boss`, now with a name: `w71_boss_name` "Strainer Tick", Hebrew "קרצית המסננת"; the Warden's bar keeps its name). Shown in play only while the fight is on: 3/3 → 2/3 → 1/3. Hidden in a talk, the pause menu, any other menu, out of the room and once it has gone. |
| Clasp opened (the third blow) | the empty strainer stays at the grate. The tick backs off, rears (`growl`), then turns and follows the little one into the crack. Both shrink into it. |
| Death in the encounter (no clover) | no game over. A knockdown and a fade, then back on the far ledge with full health. The tick is at its place **at full strength in phase 1**, the mites are gone, the bridge stays down, and the clock is re-phased (3 s). The far ledge is also saved once (`w71_far`). |
| Length | not measured with a person. Each phase needs at least one pin, about one pump cycle (16 s) plus the luring and the mites, so roughly 1–3 minutes are expected. That is an estimate, not a timing. |

### Save fields

All are flags, so a missing flag is false and old saves default to a raised bridge and the tick present:
`w71_v`, `w71_seen`, `w71_wash`, `w71_gate`, `w71_bucket`, `w71_bridge`, `w71_far`, `w71_met`, `w71_boss`, `w71_recess`,
`w71_lean`, `w71_lifted`. `pr_pool` and `pr_growth` keep their journal meaning.

The old well's `nodes` count no longer lights the crystals; they are lit only with `sendellHeard` or `prologueDone`.
The old barrier is gone: `openBarrier` is guarded, because every save that finished the old well carries `nodes: 3`.

A save inside the old well (with no `w71_v`) starts again at the ladder's foot on the new route. A save past the well
loads into chapter 2 as before. Both are checked below.

### Text

New lines, in English (`src/game/text/well71.js`) and Hebrew (`text/he/well71.js`):
- `w71_bucket`
- `w71_lifted`
- `w71_wheel`
- `w71_lean`
- `w71_nudge_ball`

`he-text.js` was regenerated; dialogue-check PASS. The keys are in the text files so the voice work can dub them; the
voice engine was not touched.

**Dialogue change for the user to judge.** The Sendell chain was "The ball is being pulled toward the wall!" (Twinsen) /
"Twinsen." (Sendell) / Twinsen's aside / "Twinsen. Someone has reached her." (Sendell). It is now **only Sendell's
line**. The spec asks for her exact line, no conversation after it, and the brief asks for one Sendell line.
`pr_tw_ball`, `pr_sendell_1` and `pr_tw_sendell` are kept in the text files but no longer spoken. `pr_cave_2` moved
from the arrival to the recess, where it is true again.

### Visible changes (for the user's pick)

- The whole well room is new, as described above.
- **The well's four crystal mites are gone.** The strainer tick replaces them. The well no longer has a fight with the
  ball.
- The old node puzzle (waking three crystals with the ball to shatter a crystal barrier) is gone.
- The cave pool basin and the growth on the pillar from `hometap.js` are gone; the water and the leaning growth
  replace them.
- **The opening film's well shot** (now at about 72 s of the film) looks at the vein from the pool, as before. The
  recess's two front pedestals and the riser pipe are now at the frame's edges, and the vein is unobstructed.
  Automated frame checked during this session (a scratch capture, not kept in the repo). The old build's frame could not be captured
  for comparison: the scratch run failed.

## Tests

**`tests/well-71.mjs`** (new; `SERVE=1 node tests/well-71.mjs`). On this branch after the merge and the last fixes:
**29 passed, 0 failed, VERDICT PASS** (the final run, after the user's three changes on 28.11: the dry ledge, the
close-up reframed, and the three-phase fight with its bar). The added checks cover:
- the bar shown full, named "Strainer Tick";
- phase 1 → 2 (the bar at 2/3);
- the bar hidden in a talk and in the pause menu, and shown again in play;
- two mites in phase 2;
- a death mid-fight (back on the far ledge at full health; the tick back to full strength and phase 1, the mites gone,
  the bar full);
- the whole fight again: three pins and three blows, the double charge recorded in phase 2, the third mite in
  phase 3, the bar going 3/3 → 2/3 → 1/3 → gone, and the mites leaving with the tick. Sound is muted: music, sfx and voice are at 0, so every cue is checked by state.

**Played (keys):**
- Down the well by its prompt on the square.
- The first cycle (3 knocks counted, the level 0.36 → 0.04, the arch open, the bucket 7.5 m along its ride).
- **Missed crossing**: he stayed in the water, was lifted to the ledge (−21.55, −2.6) at 0.45 m with HP 10 → 10, and
  the bucket was jammed.
- Through the arch on the next low water (it opened 3.6 s after the lift).
- **Gate first**: the wheel strains, no bridge; then the bucket shot (1 throw): the bridge was down 3.6 s later,
  latch shut.
- **Save and reload** with the bridge down: the bridge, gate and bucket are restored.
- **Bucket first**, from the save before the puzzle: the wheel moved 0, no bridge; then the gate: the bridge came down.
- **Return**: back through the arch, up the rope to the square, down by the well's prompt; the bridge still down.
- Over the bridge (the checkpoint saved); the little tick scurried and the lump stood.
- **Lure**: he waits on the far bank's stone and runs there when the knocks start. The tick's full sequence was
  recorded as guard → plant → charge → swept → pinned.
- **Missed clasp**: a throw away from it. It climbed free after 5.2 s and was pinned again 7.2 s later.
- The good shot opened the clasp in 1 throw. The tick left after 4.9 s; the strainer stayed at the grate.
- The recess thought and the lean line, with the lean at 0.99.
- The throw is taken over: ball states held → return → idle; 3 crystals lit.
- Sendell: exactly one line, text equal to `pr_sendell_2`.
- Chapter 2 started: key `project`, in play, objective "Go home and tell Zoé", the ball in hand. The surface well
  stayed dry: `c1_water` false and `setWater(true)` never called.

**Set, not played:**
- The town part of chapter 1 (its flags).
- The throws' facing (P.face toward the target, then the key).
- HP set to 1 with no clover before the **death** (then a real charge: retried with full HP 10/10, at the ledge,
  no game over).
- HP topped up to 6 during the lure.
- Magic set to 0 for the missed and the good clasp shots (proves the clasp needs no magic).
- The **old save past the well**: the played save with the `w71_*` flags stripped and `nodes: 3` added. It loads into
  chapter 2 with the same objective.
- The **old save inside the old well**: `nodes: 2`, the hero in the old last chamber. It loads at the ladder's foot
  with the bridge up, the tick there and the crystals dark.
- The game-wide absent-speaker guard: none.

**Updated for the new well:**
- `tests/p152-well-morning.mjs`: the well's flags are set and the ball is thrown in the recess. **PASS** (11/11) after
  the merge.
- `tests/prologue.mjs`: its cave part now uses the same shortcut. Result: see "Suite results".
- `tests/playthrough/02-prologue-cave.mjs`: rewritten to the new route by keys. Updated, **not run** (the campaign
  chain was not run).

**The other suites, once each on the merged branch:** see "Suite results" at the end.

**renderer.info in the well** (High, SwiftShader, same three spots; counts only, no frame times):

| Spot | Old well (draws / triangles) | New well (draws / triangles) |
|---|---|---|
| spawn | 147 / 428 k | 133 / 255 k |
| mid | 150 / 429 k | 180 / 335 k |
| east | 150 / 429 k | 168 / 331 k |

The old well was captured at 960×540 and the new one at 1280×720, at the same 16:9 aspect. The added draws are the
moving parts: each water strip, each moving assembly and the two tick rigs are separate meshes. **No frame pacing was
measured**: there is no real GPU here.

Not measured: the 8–12 minute first-play target. Only automated step times exist (above); nobody has played it.

## Pictures

`captures/well-71/sheet.png` (1280 × 2380, 12 frames). Frames 1–10 are from the room's normal Follow (fixed iso) view,
including the bar mid-fight (7) and phase 3 with a mite (8). Frames 11–12 are the scene's own cinematic shots (the
ball pulled to the wall; her line with the reframed close-up), from a scripted run without `?nocine`; the tests turn
those shots off. The earlier ten-frame list follows, from the room's normal Follow (fixed iso) camera:
1. the ladder's foot
2. the water receding with the bucket
3. the wash room's four things
4. the bridge lowered
5. the tick charging
6. pinned with the clasp glint
7. the clasp open
8. the recess with the lean
9. the ball drawn to the wall
10. the three crystals and Sendell's line

The individual frames are produced by the test and are not committed. The sheet is rebuilt from them with
`python3 tools/well71-sheet.py`.

Sendell's cinematic shots (revealcam beats) are off under the tests' fixed stepping. They were forced on once with
`game.revealForce` in a scratch run and looked at as automated frames:
- the wind-up is over his shoulder with the ball glowing in his hand and the vein behind;
- her line is in close on the vein, with his head lower left.

Nothing (no strainer, no pedestal) stood in front of the lens. With the beats on, her line still comes once, after the
ball is back in his hand.

## Remaining gaps

- No human play: readability of the cycle and the gate, and the time on a first play, are untested by a person.
- Sendell's close-up for her line was reframed (the user, 28.11). It is now from behind him and to his open side,
  above his head, with him, the woken crystals and the vein in frame. It was seen once as an automated frame; see
  "Pictures".
- The fight's length and fairness (three phases, mites) have not been played by a person.
- The playthrough step 02 was updated but not run (the campaign chain).
- `opening-tutorial` did not complete in this session (see below).
- The old build's opening-film well frame was not captured for a side-by-side.
- Hebrew for the five new lines is mine. A reviewer who reads Hebrew should check them.

## Suite results (merged branch, once each, automated)

Automated runtime only (SwiftShader). The machine was shared with another agent's tests.

| Suite | Result |
|---|---|
| `well-71` | PASS 24/24 |
| `p152-well-morning` (updated) | PASS 11/11 |
| `chapter1` | PASS 33/33 |
| `chapter2` | PASS 21/21 |
| `walkers` | PASS 37/37 |
| `worldfit` | PASS (1 functional, 8/8 visual) |
| `dialogue-check` | PASS (Hebrew 100 %) |
| `prologue` (updated) | 25 passed, 1 failed: "the well looked at", which is in the town before the descent. The **old build at 215c9fa2 fails the same check** (28 passed, 1 failed, the same values), so the failure predates this work. Every well and Sendell check passes. |
| `opening-tutorial` | **Did not complete.** Two runs both died at a page reload inside the suite's Continue step, at different points: the browser was closed while booting. Run 1 hit the 40-minute limit after 44 passes; run 2 stopped after 9 passes. No check failed in either run. It is not shown to be caused by the well: that code builds and is drawn only in the well room, and chapter 1's town steps ran in `prologue`, `chapter1` and `well-71`. A rerun on a quiet machine is needed. |

Test-written pictures outside `captures/well-71/` were restored.

**28.11, after the user's three changes.** On the user's rule to keep tests to a minimum, only `well-71` (29/29 PASS)
and `dialogue-check` (PASS) were run on the final code. `p152-well-morning`, `chapter1` and `opening-tutorial` were not
rerun; the coordinator's full round before release covers them. `prologue.js` changed again: the spawn on the ledge,
the close-up lens, and the ball shown in his hand during her line. `hud.js` `boss()` now takes a name and defaults to
the Warden's, so other boss bars are unchanged; this was checked in code only.

