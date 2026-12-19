# WARM-309: the first switch to a preset, without the freeze

**The build:** `ccr-c1c2c4b9-dep6ed` from 9ca28660. On by default; `?warm309=old` gives the game before it.
**Code:** `src/engine/warm309.js`, wired in `src/main.js` (`applySettings`, `gfxQ`, `commit309`, `advance`, `warmScene`). Also `autoapply.js prepare`, `sky261.js SKY261.fsFor`, `water260.js W260.matFor`.
**Tests:** `tests/warm309.mjs`, `tests/programs-in-view.mjs`. **Real-GPU check:** ORDER-116 (`tools/testlab/CLOUD_ORDERS.md`).

## What ORDER-115 measured
On the real GPUs, the **first** switch in a session to Medium or Balanced froze the game:

| GPU | Switch | Longest frame |
|---|---|---|
| GTX 1050 | Medium | 2.0 s |
| GTX 1050 | Balanced (1920 × 1080) | 2.5 s |
| UHD 630 | Balanced (1920 × 1080) | 2.7 s |

Each of these switches brought about 105 new shader programs. Later switches cost at most 0.4 s.

## Why the programs are new
three.js keys every lit program on two things:
- **the light pool's size:** 2, 4, 6 or 8 lights by preset;
- **the sun's shadow state:** off on Low, PCF on Medium, PCF soft on Balanced and High.

So each preset has its own programs, and sharing them would change a preset's cost or its look.

## Where the time went before (the old warm-up)
The old warm-up (`warmGraphics`) applied the preset at once, then did two things in that same task:
- `warmShadows` **drew** a copy of every kind of caster. Drawing compiles and links on the spot, so its programs were made there and then.
- The frame was held while three's `compileAsync` waited (up to 4 s).

**SwiftShader, `?warm309=old`, the first switch High → Medium** (a one-off probe; the times are a software renderer's):

| Part | Time | Programs made |
|---|---|---|
| `warmShadows` | 9.1 s | 26 |
| `renderer.precompile` | 0.3 s | 63 |

The same `warmShadows` took 15.3 s on a switch that made **no** programs. So on SwiftShader its time is shadow-map drawing, not compiling, and these times say nothing about the real GPU.

**The likely cause on the real GPU** is the 26 programs compiled synchronously by those draws. That is not proven; ORDER-116 times the two parts on the GTX 1050.

## What WARM-309 does
It runs where the driver compiles in parallel (`KHR_parallel_shader_compile`; ANGLE on Direct3D 11 gives it). It applies to a preset picked by hand while another hand-picked preset is on.

**At the pick:**
- Settings stores the new preset at once.
- Nothing visible changes yet: the old preset keeps drawing, and no frame is held.
- What reads the preset each frame follows `game.gfxQ()`, the preset on show: the lamps' term, the weather's caps, the sky dome and the light pool.

**Then, a little each frame:**
1. The scene's programs for the new preset's lamps and shadows are made without applying it. This is the same machinery Auto uses to prepare its next rung (`precompileParts` with stand-in lights): at most 6 new programs and about 4 ms a frame.
   Then the behaviour menu's portrait programs are made for the new shadow filter: their programs are keyed on it too.
   With step 1, the sea, its fish and the sky dome as the new preset has them. Low swaps these by material, not by program key, so nothing else would make them before the commit. Hidden stand-ins in the scene carry them while the preset waits (`warm309.js looks`), and step 1's compile walk makes them with the rest.
2. It waits until the driver reports every one of them finished. That check (`isReady`) is a status query that does not wait.
3. It draws the sun's depth programs for stand-ins of the new lights, 3 caster kinds a frame.
4. It applies the preset with the old warm-up, which by then finds every program made. The sky dome's program is switched before that warm-up.

**When it runs the old way instead** (applied at once, the frame held as before):
- Auto, the benchmark's fixed runs, loading, and the tests' fixed stepping;
- a browser without parallel compiling, including SwiftShader;
- `?warm309=old`.

**Limits:**
- **The depth programs are still made by drawing,** so they compile on the spot: 14 on a first switch to Medium or Balanced, 3 caster kinds a frame. That is the hitch to expect on a real GPU, spread over about 5 frames.
- **A scene change during the wait** pauses it. The objects and lights it worked from may then be out of date, and the commit's hold makes whatever is missing, as before.
- **Giving up:** if the programs are not ready after 8 s of play frames, the preset is applied the old way. Each frame counts at most 100 ms toward that, so a hidden tab or a scene change does not use the time up.
- **The visible cost is new:** the old preset stays on screen until the new one is ready. On a real GPU that should be well under a second, but it has not been measured (ORDER-116).
- **Picking during the wait:** another preset replaces the waiting one, and the preset on show cancels it. Auto applies at once.

## The evidence so far (SwiftShader, counts only)
`tests/warm309.mjs` stepped through High → Medium → Balanced → Low → High in Citadel's square. Its preparation runs on SwiftShader only because the test forces it on (`w309.any`).

| Switch | Programs made while it waited | Of them, by the depth draws | At the commit | In view after |
|---|---|---|---|---|
| High → Medium | 92 | 14 | 0 | 0 |
| Medium → Balanced | 90 | 14 | 0 | 0 |
| Balanced → Low | 78 | 0 | 0 | 0 |
| Low → High | 3 | 0 | 0 | 0 |

- **No frame was held while a preset waited.** The one held frame is the commit's own warm-up, as before.
- **Low's first switch no longer makes 2 programs at its commit.** A probe named their owners: key 244 was the sky dome with today's shader (`SKY_FS`, switched by `sky261.js SKY261.sync`), and key 239 was today's sea (`W260.oldMat`, switched by `water260.js W260.setQuality`). Both switches happen only at the commit, so their programs were made under its hold. The old way makes every program of the switch under its hold, so it made these there too (read from the code; the base was not run for this). They are now made while the preset waits (78 programs instead of 76), and the test no longer lists them as KNOWN: any program at a commit fails it.
- **The applied state matches the escape.** What each preset draws (`graphicsConfig`) is the same as with `?warm309=old`. The pixel ratio and the sharpening are the exceptions: both follow the automatic resolution.
- **The depth draws now make 14 programs, not 26.** The other 12 that `warmShadows` made in the old way were main-pass programs, made off the frame in step 1.
- **Two programs were first made at the commit, and are now made while it waits.** The first version of the test missed them, because it counted the commit's own step as waiting. They were the behaviour menu's portrait programs (`warmMenus`), unnamed, with cache keys 275 and 267 long. They appeared on the session's first change to the PCF filter (High → Medium, and Balanced → Low), and the job now makes them too.
- **The waits took 2.5–33 s of wall time** in the last run on SwiftShader (2.5–48 s in earlier runs). That is meaningless for a GPU.

## Auto's preparation: the same menu programs (an old gap)
`tests/programs-in-view.mjs` section 3 steps Auto from High to Medium at a scene change, then from Medium to Medium-lean at the pause screen. The pause commit made 2 programs, with keys 275 and 267 long.

- **It is old.** The base 9ca28660, run in a temporary worktree (sections 1–3 only), made the same 2 at the same commit. Their keys are the behaviour menu's portraits: `MeshStandardMaterial` with `lba-ramp-sun-ls`, shadow filter PCF.
- **The cause:** three keys every program on the shadow filter, even where nothing casts a shadow. High → Medium changes the filter, but a scene change's commit never ran `warmMenus`. So the next pause commit made them under the pause screen. Without that commit, the menu's first draw would presumably have made them in view (inferred from the key, not observed). Medium-lean keeps Medium's filter, so it only inherited them.
- **The fix:**
  - `autoapply.js prepare` makes the menu's programs for the next rung's shadow state, after the scene's programs and before the depth programs. They are 2 programs in one frame.
  - `main.js warmScene`: Auto's commit at a scene change runs `warmMenus` behind the black. It is meant for a commit before the preparation finished, and for a browser where nothing is prepared. Neither case has been run (below).
  - Both are off under `?warm309=old`.

## programs-in-view, run to the end (this build, automated runtime only (SwiftShader), counts only)
The run took 64 minutes on the shared machine, without a time limit.

| Section | Result |
|---|---|
| Out of the house | 1 program behind the black, 0 in view |
| 1. Lane, plateau (two spots), depot yard, station yard, 8 headings each | 0 in view at each |
| 2. Depot fight | 0 in view. 11 throws, 63 drawn frames with a "!", 4 of 10 enemies knocked out, **0 bolts fired at him** |
| 3. Auto High → Medium at a scene change | prepared (142 frames, 92 programs: the 90 before plus the menu's 2), 0 at the commit, 0 in view |
| 3. Auto Medium → Medium-lean at the pause screen | prepared (134 frames, 90 programs), **0 at the commit (2 before)**, 0 in view |
| 4. No parallel compiling | nothing prepared. The inventory and the map do not commit; the pause screen does (Medium-lean → Medium). 0 under the pause screen, 0 in view |
| 5. High picked by hand while Auto has a step queued | the governor off, the step dropped. Slow frames, a scene change and the pause apply nothing of Auto's. Auto picked again: back on, nothing pending |

- **Verdict: 17 passed, 1 failed.** The failure is section 2's check that the fight happened: it wants at least one drone bolt fired at him, and none was.
- **That failure is not WARM-309's.** The base's run of the same fight, and this branch's earlier partial run, printed the same line (11 throws, 0 bolts, 63 frames with a "!", 4 of 10 knocked out). It was not looked into here.

## Not verified
- **The `warmScene` line in its own case:** an Auto commit at a scene change with the menu's programs still missing (preparation unfinished, or none). In the run above the preparation had made them first, so it made 0.
- **`?warm309=old` under Auto:** `programs-in-view.mjs` was not run with the escape. Its Auto commits should make the menu's 2 programs as on the base.
- **A session started on Low that picks Medium or High:** the stand-ins cover that direction too (the new sea, its fish and the dome), but no test runs it. `tests/warm309.mjs` reaches Low only after High has already made those programs.
- **Auto stepping to a Low rung:** Auto's preparation does not make the sea's and the dome's programs. Its commit behind the black or under the pause screen makes them, as before.
- **Any real GPU:** the freeze's length, the wait's length, and whether `can()` is true in Chrome and Edge on the user's machines. All of this is ORDER-116.
- **A switch during a scene change or a cinematic** (the wait pauses meanwhile).
- **A switch on battery:** the job restarts when the light state changes, but this has not been run.
- **The 1997 look:** the escape's path covers it.
