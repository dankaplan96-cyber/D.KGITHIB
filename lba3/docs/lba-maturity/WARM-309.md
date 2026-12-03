# WARM-309: the first switch to a preset, without the freeze

**The build:** `ccr-c1c2c4b9-dep6ed` from 9ca28660. On by default; `?warm309=old` gives the game before it.
**Code:** `src/engine/warm309.js`, wired in `src/main.js` (`applySettings`, `gfxQ`, `commit309`, `advance`).
**Test:** `tests/warm309.mjs`. **Real-GPU check:** ORDER-116 (`tools/testlab/CLOUD_ORDERS.md`).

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
2. It waits until the driver reports every one of them finished. That check (`isReady`) is a status query that does not wait.
3. It draws the sun's depth programs for stand-ins of the new lights, 3 caster kinds a frame.
4. It applies the preset with the old warm-up, which by then finds every program made. The sky dome's program is switched before that warm-up.

**When it runs the old way instead** (applied at once, the frame held as before):
- Auto, the benchmark's fixed runs, loading, and the tests' fixed stepping;
- a browser without parallel compiling, including SwiftShader;
- `?warm309=old`.

**Limits:**
- **Giving up:** if the programs are not ready after 8 s of play frames, the preset is applied the old way. Each frame counts at most 100 ms toward that, so a hidden tab or a scene change does not use the time up.
- **The visible cost is new:** the old preset stays on screen until the new one is ready. On a real GPU that should be well under a second, but it has not been measured (ORDER-116).
- **Picking during the wait:** another preset replaces the waiting one, and the preset on show cancels it. Auto applies at once.

## The evidence so far (SwiftShader, counts only)
`tests/warm309.mjs` stepped through High → Medium → Balanced → Low → High in Citadel's square. Its preparation runs on SwiftShader only because the test forces it on (`w309.any`).

| Switch | Programs made while it waited | Of them, by the depth draws | At the commit | In view after |
|---|---|---|---|---|
| High → Medium | 90 | 14 | 0 | 0 |
| Medium → Balanced | 90 | 14 | 0 | 0 |
| Balanced → Low | 76 | 0 | 0 | 0 |
| Low → High | 3 | 0 | 0 | 0 |

- **No frame was held while a preset waited.** The one held frame is the commit's own warm-up, as before.
- **The applied state matches the escape.** What each preset draws (`graphicsConfig`) is the same as with `?warm309=old`. The pixel ratio and the sharpening are the exceptions: both follow the automatic resolution.
- **The depth draws now make 14 programs, not 26.** The other 12 that `warmShadows` made in the old way were main-pass programs, made off the frame in step 1.
- **Two programs not made by the job:** while Medium and while Low waited, 2 more programs were made (92 counted, 90 by the job; 78 counted, 76 by the job). They came from the old preset's own frames and are not explained yet. They are not the new preset's: none was made at its commit or after it.
- **The waits took 2.5–48 s of wall time** on SwiftShader. That is meaningless for a GPU.

## Not verified
- **`tests/programs-in-view.mjs` was only partly run** (stopped by a 40-minute limit on the shared machine). Its sections 1–3 ran: no program was made in view in the places or the fight, and Auto prepared its rungs (this exercises the `standIns` helper moved to `warmup.js`). Section 3's Auto step from Medium to Medium-lean at the pause screen made 2 unnamed programs at the commit, and the test counts any as a failure. WARM-309 does not run under Auto: there `gfxQ()` is `settings.quality` and the helper's code is unchanged. Nobody has checked whether the base build does the same. Sections 4–5 did not run. **Next step:** run that test on the base and on this build, with no time limit.
- **Any real GPU:** the freeze's length, the wait's length, and whether `can()` is true in Chrome and Edge on the user's machines. All of this is ORDER-116.
- **A switch during a scene change or a cinematic** (the wait pauses meanwhile).
- **A switch on battery:** the job restarts when the light state changes, but this has not been run.
- **The 1997 look:** the escape's path covers it.
