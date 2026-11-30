# DINOFLY-206: the Dino-Fly's played flight (VEHICLES-191 stage 2, item 4)

Spec: `VEHICLES-191.md` §7, "The Dino-Fly's design, agreed with the user (29.11)". Built **off by default**:
`?dinofly206=1` turns it on; without it, or with `?dinofly206=old`, the game is as before (section 8). Making it the
default is one line: `DF206` in `src/game/dinofly206.js`.
Evidence: **automated runtime only (SwiftShader)**. Nobody has played it with hands on keys or a pad.

## 1. How it plays

- **Where from, where to.** Three perches, one table (`PERCHES`):
  - Citadel's garden: the Dino-Fly himself, where he naps. Prompt "Fly" when he is awake.
  - Desert Island: a perch post (a post, a bar, the harness ring) beside the glider field, south-east of its ring.
    Prompt "Call the Dino-Fly".
  - The Hamalayi: a perch post beside the foothills' glider landing, east of the glider.
  - Principal Island: a data slot only (`off: true`). Principal Island step 2 is merged but off, so the perch is not
    built.
  E at a perch opens *The Dino-Fly: where to?* with the other perches. He lands only at a perch, never anywhere else, so
  no gate or story lock can be skipped. Every landing is ground the game's own glider travel already serves from
  chapter 8 on.
- **The flight** (about 60 s Desert ⇄ Hamalayi, 95 s Citadel ⇄ Desert, 110 s Citadel ⇄ Hamalayi, at the cruise speed):
  - **Take-off.** In the real place, 2.6 s: he beats up off the perch with Twinsen on his back.
  - **The sky.** Under a short black, the sky between the islands is shown. It has open sea and the world's own light
    and weather: the hour, plus rain or the region's weather state, from the environment and the weather director.
    It also has clouds, the cloud flowers, columns of warm air rising over the sea, and the islands far off as simple
    shapes: Citadel's green hill and lighthouse, Desert Island's sand and Bald Mountain, the Hamalayi's peaks.
    The destination shows its landing circle and a beam.
  - **Chase camera** behind him, leaning into the turns.
  - **Arrival.** Under the scene change he is moved to the destination perch and the autosave is made there. The
    Dino-Fly then comes down onto the perch and Twinsen steps off. The score card shows, then the Dino-Fly flies home.
    In the garden he lies down where he naps instead.
- **Controls** (the game's own mapping, `input.move()`; nothing new to bind):

  | | Keyboard (Modern) | Keyboard (Classic) | Pad |
  |---|---|---|---|
  | Steer | A / D (or ← →) | ← → | left stick |
  | Beat the wings, climb | W (or ↑) | ↑ | left stick up |
  | Dive | S (or ↓) | ↓ | left stick down |
  | Skip | hold E | hold E or W | hold A |
  | Pause | Esc / P | Esc / P | Menu |

  The strip names the keys in use. In the Classic scheme W is the talk key, so holding W skips: the strip says so.
- **The wing-strength bar** (the strip at the bottom: *Wings*, the bar, the flower count):
  - Climbing spends it: a full bar is about 9.5 s of climbing, about 50 m.
  - Gliding refills it slowly; diving is faster and refills it a little.
  - Warm air lifts him for free (+4.6 m/s) and refills it fast (full in about 2.4 s).
  - **Out of strength** the wings are tired ("Tired wings: glide to the warm air"; the bar pulses). He cannot climb,
    sinks a little faster, and is steered onto the next warm air ahead. That air refills him, and from a third full he
    is fresh again.
  - **Never a fall:** there is a floor 7 m over the sea and a ceiling at 75 m. Off the way by more than 150 m, the wind
    turns him back, and he is never flown backwards.
  - **Always lands in the circle:** over the way's last 260 m he is steered into the destination's circle whatever the
    input, and brought down to 22 m. A flight longer than 170 s is flown home the same way.
- **Cloud flowers.** Strings of three along the way: high ones after warm air, rising out of a small cloud, and low
  ones in between. Flying through a flower's middle (within 3.6 m of its heart) catches it, with a chime and a puff.
  - Counts: 30 on Citadel ⇄ Desert, 18 on Desert ⇄ Hamalayi, 36 on Citadel ⇄ Hamalayi.
  - The same layout every time for a way, seeded by the way.
- **Score and prize.** The card after landing shows the flowers caught, the best on this way and, if he caught them
  all, the prize: **a perfect flight pays 25 kashes, once per way** (three ways, 75 kashes in all). A second perfect
  flight says "Every flower, again." and pays nothing. A skipped flight scores nothing.
- **The secret seen only from the air.** Bald Mountain's X lid, one quarter broken, sits on the mesa's flat top. The
  mesa stands on Desert Island's near shore, and the X shows only from above its top (over about 50 m). Seen, it puts
  "Below: the X on Bald Mountain" on screen and a line on the card (flag `df_x`). No quest hangs on it.
  - On Citadel ⇄ Hamalayi, Desert Island passes off to the side and the mesa is 250–300 m off the way: it takes a
    detour.
- **Hold to skip.** Holding E in the take-off or the sky ends the played part. The arrival film still plays and can be
  skipped too. There was no Dino-Fly travel or film before this work (`travel.js` and `travelfilm.js` have no such mode),
  so "skip into the film" lands on this build's own arrival film: the Dino-Fly coming down at the perch. **To confirm
  with the user.**
- **Music.** The flight plays *Sea Wind* (`island_b`, the soundtrack's own sea piece) as a cue, handed back on landing.
  It has no cue of its own. The music tools need `MuseScore_General.sf2` (215 MB, not in the repo), and only a 6 MB GM
  soundfont is on this machine, so a new render would not match the soundtrack's instruments. A cue of its own is a
  follow-up.

## 2. The first flight: chapter 10 (Baldino's Network)

- **The opening.** With the switch on, Baldino's plan in the workshop has one line more (`df_bal_open`): he made the
  Dino-Fly a harness from Hesk's spare glider parts and will meet Twinsen in his garden. A save past the opening does
  not hear it again, so the moment does not depend on that line.
- **On Citadel, while it waits** (chapter 10 begun, fewer than five relays lit, not had yet):
  - Baldino stands in the garden by the Dino-Fly.
  - The objective has *Optional: Baldino waits in your garden with a harness*.
  - The map has a star on him.
  - On Zeelich he is in his workshop as before. After five relays he is at the shaft, as the chapter has him; then the
    harness waits for chapter 11.
- **The moment.** Talking to Baldino, or to the Dino-Fly, plays it, then the list opens:
  - Baldino: "There you are. Spare wings from the glider, strapped on. He didn't even snap at me."
  - Twinsen: "He hasn't flown in twelve years."
  - Baldino: "Then he is overdue. Beat the wings to climb, glide to rest them. Warm air over the sea lifts you for
    free."
  - Baldino: "And catch a cloud flower or two. Nobody's caught them all yet."
  - narrator: "(The Dino-Fly stamps, spreads his new wings and looks at the sky.)"
- **After the first landing.** Twinsen says "He remembered every wingbeat." (`df_first` is set), and Baldino's garden
  place is gone. From then on the flights are open: chapter 10, chapters 11–12, the epilogue and free play.
- **The garden line.** Once the flights are open, his old line "The sea is too wide for your wings now" never plays:
  E on him opens the list.
- **Old saves past chapter 10** (chapter 11 and later, `df_first` unset): the flights are open at once. The first E has
  Twinsen's one line, "Baldino's harness still fits. Ready, old friend?", then the list. Nothing to replay.
- **Not offered:** before chapter 10, to Zoé, or in a fight ("Not in the middle of a fight.").

## 3. Saves and exits (players never stuck)

- **New flags,** all absent in older saves: `df_first`, `df_best_<way>`, `df_perfect_<way>`, `df_x`. There is no new
  save key.
- **No save in the air.** The flight saves at the take-off perch before he leaves the ground. Twinsen's own position
  stays on that perch until the scene change moves him to the destination perch, which saves there. The flight is a
  cinematic (`game.cine`):
  - the pause menu holds it;
  - a manual save is refused ("You can't save during a story scene.");
  - Quit does not save, so the autosave is the take-off perch.
- **Every way out** (the landing, a skip, an error in a step, an area that fails to load) runs the same `restore()`
  before the scene change: the areas, the environment, the garden Dino-Fly, the strip, the music. An error in a flight
  step skips to the landing instead of hanging. An area that fails to load leaves him on the take-off perch.
- **Tested** (section 7):
  - the landing; a skip in the take-off, in the sky and in the arrival; an error thrown in a sky step;
  - pause and resume;
  - Quit in the sky → Continue: on the take-off perch, on the ground;
  - Quit during the first flight's arrival film → Continue: on the destination perch, where the scene change had saved
    him. `df_first` is unset, so the moment waits again in the garden, and Hesk's glider is still the way on.
- **By inspection, not run:** an area that fails to load. The scene change then never calls the arrival, and he stays on
  the take-off perch with everything already put back.

## 4. The model hook (ORDER-94)

`FLYER` in `src/game/dinofly206.js` is the one place that builds the Dino-Fly for the flight and poses him:
- `build()` uses `dinofly.js` `dinoflyModel()`, a copy of the existing model, freed after the flight.
- `fly(M, phase, beat, bank, pitch, legs)` poses him: the rest pose with the wings out for the glide, the wingbeat by
  `beat`, legs tucked, neck forward.
- `seat` is Twinsen's place on his back, `anim` his clip (`sit` for now).

Swap these for the harness model and the flight clips when the local agent delivers them. The garden landing blends into
`dinofly.js`'s own lying pose (`dinoflyPose`, exported for this). No character model was changed.

## 5. Cost

Measured in the suite (section J1): SwiftShader, 960 × 540, the default preset, on this task's last commit.

| Moment | Draw calls (main + shadow) | Programs | Triangles |
|---|---|---|---|
| The garden (Citadel), before: Twinsen by the Dino-Fly | 271 + 59 = 330 | 97 | 930k |
| The garden through the take-off's own camera, no flight (the Dino-Fly napping) | 265 + 48 = 313 | 103 | 912k |
| The take-off, t ≈ 1.4 s | 278 + 58 = 336 | 97 | 889k |
| The sky, 2 s in | 33 + 3 = 36 | 100 (+3) | 102k |
| The sky, among the flowers (12 s in) | 34 + 3 = 37 | 100 | 104k |
| The arrival at Desert Island's perch, t ≈ 2.4 s | 137 + 31 = 168 | 103 | 452k |

- **The sky** draws about a ninth of the garden's calls.
- **The take-off is over the same view without a flight** by 13 main and 10 shadow calls (+5 % and +21 %): 278 + 58
  against 265 + 48.
  - The Dino-Fly copy replaces the napping one, which is hidden: 3 draws for 3.
  - While the flight runs, the detail and shadow focus follows the Dino-Fly instead of Twinsen (`cine.focus`). That is
    the likely difference, but it was not measured, so the rest is not identified.
  - This moment is **over** the brief's "at or below the overflown area" by those calls.
- **New programs** (diffed by cache key, garden → sky): **3**. One is a MeshStandard variant with instancing and vertex
  colours: the clouds and the flowers, on the shared vertex-colour material. Two are MeshBasic variants: one is the warm
  air's, the other is not identified. The arrival's count (103) also has Desert Island's own programs, first drawn there.
- **Not measured:** GPU time. These are CPU-side counts from `renderer.info` under SwiftShader, not a hardware benchmark.

**What is drawn in the sky.** While the sky is up, every area is hidden. What remains:
- the sky dome and the sea (the environment's own);
- the Dino-Fly copy and Twinsen;
- the islands (one merged mesh);
- the clouds, the flowers and the warm air (one instanced mesh each).

**Why so few programs.**
- The lights stay, so no material needs a variant for fewer lights.
- The flyer and Twinsen cast no shadow in the sky, because nothing there receives one.

**No allocation per frame.**
- The flight's step and the pose use kept scratch vectors and quaternions, and the bones a pose sets are looked up once
  per model (`rigOf`).
- The strip writes the page only when a value changes.
- `input.move()`'s small object is the game's own, as in play.

The sky is built when the flight starts (one merge, one raycast for the circle's stones) and freed when it ends.

## 6. Tests

`SERVE=1 node tests/dinofly206.mjs` (SHOTS=dir for the pictures; `tests/lib/dfbot.js` holds the arrows a player would to
fly through the next flower). Result in section 7.

## 7. Results

Run with the switch on this task's last commit, which includes the merge of `ccr-c1c2c4b9-dep6ed` at dcf1f084.

- **Load.** It was 3–9 for the earlier runs. The final `dinofly206.mjs` run and the final `chapter10.mjs` and
  `walkers.mjs` runs went at 13–20, with another worker's suites on the machine. The suites step the game themselves,
  so load slows them but does not change what they check.

| Check | Result |
|---|---|
| `SERVE=1 node tests/dinofly206.mjs` | **PASS 19/19** (1337 s). The one EXPECTED console error is the one E3 provokes. Log `.dflogs/t7.log` in the worktree, not in git |
| `tests/chapter10.mjs` with the switch (`GAME_URL='http://localhost:8123/?dinofly206=1&nocine&z='`) | **PASS 33/33**, run again after the last edit to `story/index.js`. The switch took: the objective shows the harness line |
| `tests/walkers.mjs` with the switch (the same URL) | **PASS 37/37**, run again after the last edit |
| `node --experimental-vm-modules tests/module-parse.mjs` | PASS (all modules) |
| `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs` | PASS, Hebrew 100%; no warning on the new keys |

Before this work, without the switch: chapter 10 33/33, walkers 37/37.

### What `tests/dinofly206.mjs` checks

- **A1.** Before chapter 10 (`base-12`, chapter 9): nothing offered. The garden Dino-Fly talks as before, and Desert
  Island has no perch.
- **B1.** Chapter 10 (`base-13-cit`): Baldino in the garden (0 m off his place), the objective's optional line, the
  map's star.
- **B2.** Talking to Baldino by input (`P.talk`) plays the moment (10 lines; Baldino, Twinsen, the narrator) and opens
  the list: Desert Island, the Hamalayi.
- **B3.** The first flight by the bot's arrows: 29 of 30 flowers, 96.5 s in the sky. He lands at Desert Island's perch
  in play, 0.27 m off the landing, on the ground, in no collider; the autosave is there. `df_first` is set, Baldino's
  garden place is gone, and Twinsen's "He remembered every wingbeat." plays.
- **C1, C2.** Desert → Hamalayi (17/18 flowers, 62 s) and Hamalayi → Citadel (28/36, 112 s), each by input from the
  perch: walk up, E, pick. Each lands at its perch with nothing of the flight left. In the garden the Dino-Fly says
  "Fly" again.
- **D1.** The bar run empty, then hands off. He sinks to 7.44 m (the floor is 7 m) and is steered onto warm air
  (1.3 s in it), which refills the bar to full. He still lands in the circle.
- **E1.** Holding E in the sky ends the played part. A skipped flight shows no score card and scores nothing. The arrival film plays at the garden, and holding E there puts him
  at the perch in play.
- **F1.** A perfect flight Citadel → Hamalayi pays 25 kashes and sets `df_perfect_citadel-hamalayi`; a second pays 0.
  **Assisted:** the bot missed 8 of 36 flowers, which the test counts as caught, so what is tested is the prize's own
  rule.
- **G1.** `base-14` (chapter 11, `df_first` unset): the flights are open. E on the Dino-Fly gives Twinsen's line, then
  the list.
- **H1.** Esc mid-flight: the pause menu holds the flight (0 m moved in 2 s), and a manual save is refused ("You can't
  save during a story scene."). Resume carries on (16 m in 1 s).
- **H2.** Quit mid-flight → reload → Continue: in the garden on the take-off perch, 0 m off, on the ground, in play.
- **K1.** Where the Dino-Fly stands on Desert Island's and the Hamalayi's perches, nothing solid is within 1.3 m.
  Desert Island's spot was moved 2.6 m north off two low walls this showed.
- **E2.** Holding E during the take-off, still in the real place, lands him at Desert Island's perch, the areas shown
  again.
- **E3.** An error thrown inside a sky step (provoked) ends the played part as a skip. He lands at the Hamalayi's perch
  in play, nothing of the flight left.
- **L1.** Free play (after the story): the flights are open. With no hands on the keys he still lands in Desert Island's
  circle, at its perch.
- **H3.** Quit during the first flight's arrival film (chapter 10) → Continue: on Desert Island's perch, 0.4 m off, on
  the ground, in play. `df_first` is unset and the moment pending; Hesk is there.
- **Every landing** is also checked against people and the residents' round stops (the nearest more than 0.7 m and
  1 m away), as `vehicles2-191.mjs` A3 does.
- **J1.** The costs (section 5).
- **I1.** The switch off, with no query and with `?dinofly206=old`, on `base-13-cit`: no hook, no list, no Baldino in
  the garden, no objective line, no flight object, no `df_` flag. The save keys are as today.

### Pictures

- The sheet: `captures/dinofly-206/sheet.jpg` (1304 × 1978, 0.36 MB), made by `python3 tools/dinofly206-sheet.py <shots>`
  from the suite's `SHOTS` run. It shows the take-off, warm air, flowers, the bar run empty, the X from above, the
  destination and its circle, the landing, the score card, and Baldino in the garden.
- The full-size shots are not in git.
- No video was made. For the last two hours of the session another worker's suites kept the machine's load at
  13–20, so frame-by-frame capture under SwiftShader was not attempted.

## 8. The switch off

- No query, or `?dinofly206=old`:
  - `DinoFlyService.on` is false. No `W.dinoflyHook` is set, so the garden Dino-Fly answers as before (Pet / Talk, his
    old lines).
  - No perch, prompt or map label is built.
  - Baldino is not in the garden; his `place` hook returns `undefined`, so `network.js` places him as before.
  - The objective has no harness line, and the opening has no extra line (`openLines()` is empty).
  - No `df_` flag is written.
- Shared files touched, each inert without the switch:
  - `dinofly.js`: exports `dinoflyModel`, `dinoflyPose`, `dinoflyLoaded`, sets `W.dinofly`, asks `W.dinoflyHook` first.
  - `story/index.js`: the service, and its hooks in `interactables`, `interact`, `talk` and `markers`.
  - `story/network.js`: hooks in `place`, the plan's chain and `objective`.
  - `mapdraw.js`: the perches' labels while the flights are open.

## 9. New lines (need dubbing)

Spoken (the user dubs them):

| Key | Speaker | English |
|---|---|---|
| `df_bal_open` | Baldino | One more thing. I made your Dino-Fly a harness from Hesk's spare glider parts. I'll meet you in your garden on Citadel. |
| `df_bal_1` | Baldino | There you are. Spare wings from the glider, strapped on. He didn't even snap at me. |
| `df_tw_1` | Twinsen | He hasn't flown in twelve years. |
| `df_bal_2` | Baldino | Then he is overdue. Beat the wings to climb, glide to rest them. Warm air over the sea lifts you for free. |
| `df_bal_3` | Baldino | And catch a cloud flower or two. Nobody's caught them all yet. |
| `df_ready` | narrator | (The Dino-Fly stamps, spreads his new wings and looks at the sky.) |
| `df_tw_land` | Twinsen | He remembered every wingbeat. |
| `df_tw_self` | Twinsen | Baldino's harness still fits. Ready, old friend? |

- **On screen, not spoken:** `p_dfly`, `p_dfcall`, `df_title`, `df_citadel`, `df_desert`, `df_hamalayi`, `df_principal`,
  `df_busy`, `mp_dfly`, `df_hint`, `df_wings`, `df_low`, `df_seen_x`, `df_card`, `df_score`, `df_best`, `df_perfect`,
  `df_perfect_again`, `df_x_card`, `df_prize`, `df_sub`.
- **Files:** English in `text/dinofly206.js`, Hebrew in `text/he/dinofly206.js` (bundled by `tools/he-bundle.mjs`).

## 10. Open

- **Pad and touch.**
  - Pad: the controls come from the game's own `input.move()` and the films' own skip (hold A), but no run used a
    pad.
  - Touch: the on-screen stick is hidden during the flight, as in every film, so touch players fly hands-off. The
    flight still lands, as L1 shows, but they cannot steer, catch flowers on purpose or skip by touch except with the
    skip button.
- **Not played by a person.** Feel (turn rate, climb, the bar's length, the flowers' spacing) and the camera need a
  human; the bot catches 17–29 of a way's flowers.
- **The models.** The flight pose is the existing model posed in code, with Twinsen in his sitting clip. The harness and
  real flight clips are ORDER-94's.
- **Landing views.** The arrival camera is set per perch (`view`). Desert Island's looks across the field toward Kesh's
  edge, with a low wall in front of Twinsen at the end.
- **Music:** no cue of its own (section 1).
- **Principal Island:** a data slot.
- **Not run:** the full campaign bots; `tests/travel.mjs`. The flights do not touch `travel.js`'s routes.
