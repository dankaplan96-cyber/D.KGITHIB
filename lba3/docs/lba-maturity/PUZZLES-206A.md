# PUZZLES-206A (P80 round 2, part A): the well's lid and the Whispering Cliffs

**Team-only. Spoilers.** The user approved round 1 (`PUZZLES-205.md`, A and B, now the default) and picked four more
rows from its shortlist (§2 there). This part builds two of them:

- row 6: chapter 1, the well's lid;
- row 3: chapter 2, the Whispering Cliffs.

Zoé's dials and Nara's stamp are part B, another worker's, behind `?puzzles207=1`; nothing here touches them.

Labels as in `PROJECT_CONTRACT.md`. **Automated runtime only (SwiftShader)** means a test bot drove it in headless
Chromium. Nobody has played any of it.

## 1. Evidence, method, gaps

- **Method**: the same as round 1 (`PUZZLES-205.md` §1). The principles are ADV-1's (`docs/lba3-team/ADVENTURE_DESIGN.md`),
  drawn from the user's own LBA1/LBA2 text banks:
  - P1 teach a rule by showing it, then let the player apply it;
  - P2 a failure says what happened and costs only a retry;
  - P3 a recurring person helps more when asked again, in character;
  - P4 a puzzle's oddity can be the story's evidence;
  - P5 humour and small wants sit next to danger.

  Each design below is my own, in the sequel's own places; no original scene, line or solution is copied.
- **Hint ladder rule** (round 1): every step has a next, plainer hint, and the last one cannot be missed. Nobody is stuck.
- **Not done**: no footage, manual or interview; no original played; no new historical review. Whether players enjoy
  these is a design judgment, waiting for a person to play.
- **Today's code, read before building**:
  - the lid: `story/prologue.js` (`interact` 'well', `meleeHit`, `kickLid`) and Gilbert's `pr_gil_kick`;
  - the cliffs: `world.js` (the target and the stones), `main.js` (`ballHitTest`, `ballAimTargets`, `hitTarget`) and
    Mira's `c1_mira_map` in `story/chapter1.js`.

## 2. What was built (behind `?puzzles206=1`; the default since APPROVALS-1, §8)

The switch is `src/game/puzzles206.js`. With nothing in the URL, or `?puzzles206=old`, the game is exactly as before.
To make it the default, change the one line the file names.

### A · Chapter 1, the well's rusted lid: "the one that complains"

**Today**: once Mira's key opens the padlock, the lid is rusted to the rim. Gilbert says "kick it", and one kick in
Aggressive opens it, from anywhere round the well.

- **Player's goal**: open the lid. Unchanged: the objective is still "Open the rusted lid".
- **What the player knows**: Gilbert fixes things by kicking them ("I kick them every morning", chapter 1's row with
  Mira). The opening taught the four behaviours, Aggressive's kick among them.
- **What is visible**: the lid is two halves (LID-HALVES, below), each on one hinge at its outer edge. The front
  half's hinge is flaking orange rust; the back half's is dark iron (without the switch, both are dark iron). Each
  hinge is merged into its half's mesh, so it costs no draw.
- **Valid actions and feedback**:
  - **Pull (E, Normal)** the first time: the padlock is off, the lid is rusted to the rim. The weak hinge squeaks,
    puffs rust flakes and its half lifts a hair and shivers. Twinsen: "One hinge squeaked when I pulled. The other one didn't budge."
    Then Gilbert's "Give it a good kick", Mira's "That explains his pipes", and the keys' toast, as today.
  - **Pull again**: the same squeak and flakes. "Still stuck. And that same hinge squeaks again." The clue can be
    had again at any time.
  - **Kick (Aggressive E, or a punch/kick with fists) from anywhere else**: a thud; the lid does not move; the weak
    hinge squeaks in answer.
    - Miss 1: "(Solid. That side hasn't moved in years.)"
    - Miss 2: "(The squeaky hinge is the weak one. Kick there.)"
  - **Gilbert, asked again (or after a miss)**: "Not just anywhere! Kick the one that complains. Works on pipes."
  - **Kick from the weak hinge's side**: the lid swings open, "There. Years of rust, one kick.", and Gilbert's "Told you."
    as today.
    - The weak side is the arc of the rim within 55 degrees of the weak hinge's bearing from the well's middle (the
      front half's outer edge, −z).
    - That is about 1.7 m of the walk round the well, on the side away from Gilbert and Mira (they stand at the back).
      Along it the prompt is Kick, never their Talk (checked by input).
  - **The floor**: the third miss shakes the weak hinge loose anyway, "(That shook the weak hinge loose.)", and the lid opens.
  - **The ball**: unchanged, it only bounces off ("It needs weight behind it").
- **Clues in words, not only sound**: the squeak is also the flakes, the shiver and Twinsen's line. The lines never
  say left or right, because the camera turns.
- **The journal** (an open line, gone once the lid is open): "The lid is rusted to the rim. One hinge squeaks when I
  pull. Gilbert swears by a kick."
- **The keys' toast and the 30 s nudge**: "Aggressive (3), then E by the lid's weak spot". The old toast said "by the
  lid", which the new puzzle makes untrue.
- **Completion**: `pr_lidOpen`, exactly as before. Then the rope, Xil and Doran, as today.
- **Flags** (new; they only count tries):
  - `p206_lidMiss`: the misses;
  - `p206_gilAsk`: Gilbert asked once while it is stuck.
- **Files**: `story/prologue.js`:
  - `WEAK_SIDE`, `KICK_ARC`, `KICK_FLOOR`;
  - the hinges in `buildLid`;
  - `lidWeakSide`, `lidSqueak`, `kickLid206`;
  - the well's `interact`, `meleeHit`, Gilbert's talk, the journal, the nudge, the shiver in `update`.
- **LBA pattern**: P1 (the pull shows where the lid is weak, then the kick applies it), P2 (a miss says what happened
  and only costs a walk round the rim), P3 (Gilbert, asked again, says it his way), P5 (Gilbert and his pipes).

### The lid in two halves (LID-HALVES, the default in both modes)

The user asked (30.11, through the coordinator) for the lid to be two half-lids opening to the sides, "it will look
better". This is **not** behind the switch: the lid's look and its opening are the same with `?puzzles206=old`.

- **The look**: the old lid was one disc hinged on its back edge. Now the disc is split down the middle along x.
  - Each half has its planks, two iron bands, a ring to pull it by and one hinge mid-way along its outer edge
    (z = ±0.93 m from the middle).
  - The hinges are at the front and back, so the halves clear the roof's posts (at ±x) and the beam overhead.
    (LID-AWAY, §8: the front half now hangs from the seam under the back half; nothing swings up toward the front.)
  - The padlock's hasp lies across the seam (0.55 m east of the middle, clear of the bucket's rope).
- **The opening**: on the kick, both halves swing up and outward together. The swing takes 0.55 s with a small
  overshoot, as the one lid's did. They rest at 102 degrees, past upright, each leaning away from the shaft.
- **A load**: an open lid is set open directly (`setLid('open')`, both halves). `lid.pivot` is still the back half's,
  so the tests that read its rotation are unchanged.
- **The way down**: the well's prompt and its room (`enterRoom('well')`) are unchanged, as are its collider and the
  camera's view of it.
- **Cost**:
  - each half is one merged mesh (`mergeStatic` with `retex`: wood, bands, ring and hinge with their roughness in the
    vertices). Counted in the game (stuck, padlock off): the one lid was 4 meshes, the two halves are 1 each, 2 in
    all. The frame's draws at the spot, from the front, the same for both: 190 shown, 189 hidden, 191 shown again
    (one boot each, the one lid from the base's `prologue.js` put back for that boot only);
  - the padlock is one draw while it is there (was two: its iron and its hasp).
- **Files**: `story/prologue.js` (`LID_SWING`, `buildLid`, `lidOpenTo`, `setLid`, the swing in `update`).

### B · Chapter 2, the Whispering Cliffs: "the one the wind pulls"

**Today**: Mira's line says "hit the old target to raise the stones". One target stands under the cliff, its hoop
glowing orange and its board rocking. One ball raises the stones.

- **Player's goal**: raise the stepping stones to reach the cliff valve. The objective's line is now "The Whispering
  Cliffs (the right old target)".
- **What the player knows**:
  - Mira, at the pipe map: "Doran's grandad said the stones stand up if you hit the right old target. He never said
    which.";
  - the place is called the Whispering Cliffs.
- **What is visible**:
  - **three old targets** on the grass ledge at the cliff's foot, all alike:
    - the same painted board on a braced post;
    - the same dull hoop (the old one's glow is off with the switch);
    - each still on its pin (the old one's constant rocking is off).
  - **the ropes**: the live one's rope runs taut from its pin into a crack at the rock's foot, to an iron ring. The
    two old ones' ropes hang short and rotted, with a piece lying in the grass.
- **Valid actions and feedback**:
  - **Walking up** (once Mira's saying is known): "(Three old targets. Which one did Doran's grandad mean?)"
  - **A gust**, soon after arriving, then every 9 to 13 s while he is within 24 m:
    - the wind's whistle (a new synth sound, `gust`), and dust and leaves blown in from the sea;
    - half a second later, a grind under the edge where the stones lie buried, dust puffing from three of their spots;
    - the live board jerks toward the cliff on its rope (a creak); the old ones do not move;
    - the first time: "(The wind whispers in the rock. And something under the edge grinds.)"
  - **E by a post** ("Look"):
    - an old one: "(An old target. Its rope hangs loose, rotted through.)";
    - the live one: "(An old target. Its rope runs taut, down into the rock.)"
  - **The ball at an old one**: a wooden knock, no stones. A gust follows within about 3 s.
    - Miss 1: "(Hollow. That one's just an old board.)"
    - Miss 2: "(Nothing. Its rope is rotted through. Which one tugs when the wind blows?)"
    - Miss 3, the floor: a strong gust at once, the live one jumps, and its hoop lights orange as the old target's
      did. "(That one jumped with the wind. It's still tied to something.)"
  - **90 s near it unsolved**: the live hoop lights, the same floor, with no line.
  - **The ball at the live one**: the stones rise, exactly as before (`hitTarget`: the rumble, the shake, the jump hint).
- **The ball's curve**: the ball curves toward all three alike (`ballAimTargets`), so it does not pick for him.
- **Any chapter**: the targets are the world's, and can be hit before Mira's line. Then there is no arrival line; the
  other lines say nothing of her.
- **Completion**: the `target` flag, exactly as before.
- **Flag** (new): `p206_postMiss`, the misses.
- **Cost**: the two old targets and the three ropes are one merged group, three meshes after merging (the painted
  faces share the live target's texture). Measured at the spot with the group shown against
  hidden: +2 and +3 draws (two readings, 143 and 144 against 141), within ±3. The gust's dust uses the particle
  system already drawn.
- **Once a session**: the arrival line and the gust line are said once a session; after a reload they come once more.
- **Placement**: on the same grass ledge, west of the stones' line (the nearest risen stone is 3 m off), clear of the
  pipeline's legs. The hit spheres do not overlap (1.0 m round an old board, 1.25 m round the live one). Each post is
  solid like the old target's (0.25 m).
- **Files**:
  - `cliffs206.js`: `buildOldPosts206`, `Cliffs206`;
  - `world.js`: the dull hoop, no rocking, the build call;
  - `main.js`: `ballHitTest`, `ballAimTargets`;
  - `story/index.js`: registered;
  - `story/chapter1.js`: Mira's line, the objective;
  - `engine/audio.js`: `gust`.
- **LBA pattern**:
  - P1: watch the wind move the mechanism, then throw;
  - P4: the place's name is the clue; the cliffs whisper;
  - P2: a wrong target says what was wrong with it.

## 3. Tests

All results are **Automated runtime only (SwiftShader)**: headless Chromium, `SERVE=1`, one browser at a time on a
shared machine. Other work ran on the same machine all along; each browser suite started only once the 1-minute load
was under 8 (under 10 earlier in the day).

The bot knows the solution. That shows the puzzles work; it does not show that a first-time player would find them.

| Test | Result | Notes |
|---|---|---|
| `node tests/dialogue-check.mjs` | **PASS** | Hebrew 100 %; 234 warnings, the same as before. After each merge. |
| `SERVE=1 ONLY=A node tests/puzzles206.mjs` (new) | **15/15** | The lid puzzle (ON, OFF, saves both ways) and the two halves (closed, mid-swing, open, after a load). |
| `SERVE=1 ONLY=B node tests/puzzles206.mjs` (new) | **18/18** | The cliffs (ON, OFF, saves both ways), the draws. |
| `SERVE=1 node tests/prologue.mjs` (default: the two halves) | **25/26** | The one FAIL, "the well looked at", was there before this work (the coordinator's note). The kick opens the lid, both halves; down the well. |
| `SERVE=1 QUERY=puzzles206=1 node tests/prologue.mjs` | **25/26** | The same pre-existing FAIL; the kick from the weak hinge's side opens it. |
| `SERVE=1 node tests/well-71.mjs` (default) | **30/30** | The well's room after the lid, the crystals, the strainer. |
| `SERVE=1 QUERY=puzzles206=1 node tests/well-town.mjs` | **32/32** | The switch's journal line, toast, the kick spot, the old save. |
| `SERVE=1 QUERY=puzzles206=1 node tests/chapter1.mjs` | **34/34** | The objective's line for the cliffs; the valves by their wheels. |

**Not verified**:

- a person's play, and muted play (every clue is also a line or a sight, by design);
- the fists' or the glove's punch into the stuck lid (`meleeHit` → `kickLid206`); only the kick by E was driven;
- Gilbert asked twice with no miss (the `p206_gilAsk` path);
- the cliffs' 90 s floor (the live hoop lit with no miss);
- a resident stopped inside the weak hinge's arc (`tibbo_well`'s stop is about 51 degrees off the hinge; the arc test
  sampled ±0.5 rad);
- `well-town.mjs` in the default mode (it ran with the switch on);
- the geometry scanners (`overlaps`, `place-scan`, `inside-out`) on the new default lid;
- the playthrough segments 01 and 04 (§ checkpoint).

The first runs of `puzzles206.mjs` found two faults in the test itself, both fixed:

- the mid-swing reading was taken after the swing had ended (the ease is quick);
- the draw count was read without resetting the renderer's count each frame.

Suite mapping:

- the well's lid is in the code's prologue (`story/prologue.js`), so its chapter suites are `tests/prologue.mjs` and
  `tests/well-town.mjs`;
- the cliffs are in the code's chapter 1 (`story/chapter1.js`, the campaign's chapter 2), so its suite is
  `tests/chapter1.mjs`;
- `tests/chapter2.mjs` (the campaign's chapter 3, the lighthouse) does not pass the lid or the target, and was not run.

The three suites now take `QUERY` and have a `P206` branch:

- prologue and well-town kick from the weak hinge's side;
- well-town reads the switch's journal key and toast;
- chapter1 checks the objective's line.

## 4. Saves

The outcome flags are the old ones, `pr_lidOpen` and `target`, so a save from either mode, before, during or after
either puzzle, loads in the other.

| Puzzle | Save | Loaded in | What happens |
|---|---|---|---|
| A | solved | either mode | the lid is open |
| A | mid-puzzle | OFF | the lid is stuck; any kick opens it; `p206_*` is ignored |
| A | stuck, OFF | ON | a pull squeaks, and the new puzzle starts there |
| B | solved | either mode | the stones are up. ON, the old targets stand beside the live one, which is green |
| B | mid-puzzle | OFF | one target, glowing, rocking; one throw |
| B | any, OFF | ON | three targets; the misses count from 0 |

## 5. New lines

All are in `text/puzzles206.js`, with Hebrew in `text/he/puzzles206.js`. No existing line was changed.

**Needs dubbing (14 spoken lines):**

- A, Twinsen (5):
  - `p206_lid_squeak`
  - `p206_lid_tug`
  - `p206_lid_miss1`
  - `p206_lid_miss2`
  - `p206_lid_floor`
- A, Gilbert (1): `p206_gil_hinge`
- B, Mira (1, two parts): `p206_mira_map`
- B, Twinsen (7):
  - `p206_cl_arrive`
  - `p206_cl_gust`
  - `p206_cl_dud1`
  - `p206_cl_dud2`
  - `p206_cl_dud3`
  - `p206_cl_look_live`
  - `p206_cl_look_dead`

**Not spoken (no dubbing)**:

- `p206_j_lid`: the journal;
- `p206_nudge_kick`: the keys' toast;
- `p206_valve_cliff`: the objective.

**Reused, already dubbed**: `pr_well_stuck`, `pr_gil_kick`, `pr_mira_kick`, `pr_lid_kicked`, `pr_gil_told`,
`pr_lid_ball`, `c1_map_1`.

**Where they are said**:

- the keys are said from `story/prologue.js`, `story/chapter1.js` and `src/game/cliffs206.js`;
- `tools/voices/dub.mjs` collects by chapter. Its `project` chapter now also reads `cliffs206.js` (the `p206_` keys).
  `node tools/voices/dub.mjs list --ch well,project` lists all 14, under `well` (the lid) and `project` (the cliffs);
- until they are dubbed, they are listed as not dubbed.

## 6. Pictures

`captures/puzzles-206/sheet-a.jpg` (`tools/puzzles206-sheet.py` from the test's `SHOTS=` pictures; the full-size
shots are not committed).

- **Row A**:
  - before: the lid stuck, any kick opens it;
  - after: the pull, with one hinge's flakes (staged for the picture); a kick from the side that only thuds; the lid open.
- **Rows "Lid"** (the default, both modes):
  - before: the one lid, closed and open (one boot with the base's `story/prologue.js` put back, then restored);
  - after: the two halves closed, mid-swing after the kick, and open.
- **Row B**:
  - before: one glowing target;
  - after: three alike; a gust as the live board jerks; the right one hit, the stones up.

## 7. Questions for the user

1. **Turn it on?** One line in `src/game/puzzles206.js`.
2. **The lid's floor** is the third miss. Keep it, or make it the fourth?
3. **The weak hinge's colour.** The flaking orange hinge is a clue for a player who plays muted. It is also a clue
   for one who never pulls. Keep it, or make the hinges alike so that only the squeak tells?
4. **The cliffs' E-look** names the taut rope outright. It is the "observe" path for a player who walks up to each
   post. Is that too easy, or should the look only describe the post, leaving the rope to the eye and the gust?
5. **The gust's rate** is every 9 to 13 s near the targets. Too often, or too rare?

## 8. APPROVALS-1 (the user, 1.12): on by default; the lid opens away from Twinsen

- **The switch**: `src/game/puzzles206.js` now reads `!/[?&]puzzles206=old\b/.test(Q)`. Nothing in the URL (or
  `?puzzles206=1`) is the puzzle; `?puzzles206=old` is the game as it was. The suites' `P206` copies (prologue,
  well-town, chapter1) read `!/puzzles206=old/` the same way.
- **The playthrough segments** named in the checkpoint take the switch's route:
  - `01-prologue-surface.mjs` "the lid: a kick" walks to the weak hinge's side (`w.x + 0.3, w.z − 1.65`) first;
  - `04-project-valves.mjs` "cliffs: the target" already throws at `world.target` and tries six spots; unchanged.
- **LID-AWAY** (the user: the lid opened "into Twinsen's face"; earlier versions opened away so he could stand in front).
  Before, the front half was hinged on its own front edge and swung up toward the front, where he pulls, kicks and stands.
  Now both halves end up on the far side (+z, where Gilbert and Mira stand):
  - the back half is as before: hinged on its outer edge, it swings up and back to 102°, leaning away from the shaft;
  - the front half is hinged to the back half along the seam, on the underside. As the back half rises, the front
    half's front edge stays on the rim and slides back; then it hangs from the seam under the back half, 69° from level
    (`FRONT_HANG`). Nothing rises over the front of the rim; the shaft is open from the front when it is done;
  - `lidOpenTo(k)` (`story/prologue.js`): `pivots[0].rotation.x` is the back half's lift (`LID_OPEN · k`, the tests'
    `lid.pivot`, as before); `pivots[1]` is a child of the back half and its `rotation.x` is its turn against it;
  - the swing time (0.55 s), the overshoot, `setLid`, a load (set open directly) and the way down are unchanged.
- **The weak hinge** is now the front half's strap hinge: a knuckle on the seam (0.2 m west of the middle, clear of the
  bucket's rope), a long flaking strap across the front half to near the front rim, a short leaf on the back half. The
  squeak and the flakes come from the strap's front end (0.6 m in front of the middle). The kick arc is unchanged:
  within 55° of the front (−z) bearing, the front half's side. The back half's own hinge (dark iron) is the sound one.
  The lines are unchanged; with `?puzzles206=old` both hinges are dark iron.
- **Clearance** (a sampled sweep of both halves through the whole swing, the overshoot included, against
  `town.js well()`: posts 0.14 m at ±1.0 m, the beam r 0.07 m at 1.75 m, the roof's slabs, the shaft's wall r 0.88 m):
  - the beam: 0.17 m clear at worst; the roof: 0.33 m;
  - the hanging half never below the rim's top over the stone;
  - the posts: only the shut lid's own overlap (its rim, R 0.97, passes 4 cm into the posts' inner faces at 0.93 m: as
    before this change) during the first ~14° of the lift; clear after.
  - Not clear: the bucket's rope (1.2 cm, at the middle) passes through the front half for part of the swing, as it
    passed through the old front half's seam edge.
  - Rejected first: turning the lid's split 45° alone (the halves then swing through a post or the beam for most of
    the swing), and folding the front half over the top of the back half (it passes 3–6 cm through the beam).
- **Pictures**: `captures/puzzles-206/lid-away.jpg`: before and after, shut, a third, two thirds, open; from the play
  camera in front of the well, from the kick spot, and from the side (the halves' profile).
- **The test**: `tests/puzzles206.mjs` A OFF reads the lid's world box each frame from the mid-swing reading to the
  rest: never further to the front, nor higher over its front third, than shut; at rest both halves behind the middle.
- **Results** (automated runtime only, SwiftShader, `SERVE=1`, on a shared machine; two earlier runs lost their page to
  the machine's memory and were run again):
  - `ONLY=A puzzles206.mjs` 16/16 (the lid puzzle ON and OFF, saves both ways, LID-AWAY's halves and the swing's box:
    shut zMin −0.96, swing zMin −0.35 at worst, open mean z +1.00);
  - `ONLY=B puzzles206.mjs` 18/18;
  - `prologue.mjs` 25/26 (default) and 25/26 (`QUERY=puzzles206=old`): the one FAIL both times is "the well looked at",
    there before this work;
  - `well-town.mjs` 32/32, `chapter1.mjs` 34/34, `well-71.mjs` 30/30 (a first run 29/30: the walk to the recess stopped
    on a remark; passed when run again);
  - playthrough `01-prologue-surface` PASS (the kick from the weak hinge's side by input, the lid open).

## Resumable checkpoint

- **Done**: A and B behind `?puzzles206=1`, committed on this worktree branch with their tests.
- **Before making it the default**, the playthrough segments that take the old routes by input need the switch's
  route:
  - `tests/playthrough/01-prologue-surface.mjs` "the lid: a kick" (kick from the weak hinge's side: `w.x + 0.3, w.z − 1.65`);
  - `tests/playthrough/04-project-valves.mjs` "cliffs: the target" (throw at `world.target`, past the two old ones).

  Neither was run here.
- **Next, if continued**:
  - a person plays both;
  - the dubbing of the 14 spoken lines;
  - Zoé's dials and Nara's stamp are part B's (`?puzzles207=1`).
