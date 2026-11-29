# RELEASE-180: v180 built and tested (web artifact + itch.io)

Prepared by the release worker, 29.11.2026. **Nothing was published, uploaded, pushed or tagged by this worker.** The
coordinator published v180 while the round was still running: the artifact as version `1795977105-a087` from this
build (`dab75ec5`), and itch.io from `7b097919` through the `[itch]` workflow. All results here are **automated runtime
only (SwiftShader)**: headless Chromium, `SERVE=1`, on a shared 4-core machine. Nobody played this build, and no GPU
numbers are claimed.

## Revision

The scope grew three times during the round. Each time the worktree was fast-forwarded between suites, never during
one.

| revision | what it added | suites run on it |
|---|---|---|
| `2f3f90e5` (start) | since v179 (`fd4c8e9e`): lighting stages 2–5 and every area's look (P201/P205), Twinsen's new voice and the whole game dubbed (P206), perf200, the town cart (P191), the Zeelich east-street path fix, Doran's new line | module-parse, boot-fail, opening-tutorial |
| `dd85e0e3` | the children dubbed (98 lines; voice files, manifest, packs, cast), dub-170 keeps no child Expressive. No `src/` change | opening to cart-191 (table below) |
| `a9e0fb40` | the Esmer base (P202, on by default): `esmer202.js`, `story/esmer202.js`; `bu70.js`, `desert.js`, `regions.js`, `travel.js` and `lightspec.js` touched; new text with Hebrew | none counted (a chapter4 run was stopped after 2 minutes when the next scope change came) |
| **`dab75ec5` (final, built)** | all 11 main characters re-dubbed on eleven_v4 (voice files, manifest, packs, cast, `dub.mjs`). No `src/` change from `a9e0fb40` | module-parse, dialogue-check, chapter4, path-ends, walkers, worldfit, dub-170, programs-in-view, travel |

- **The published itch.io build is not this revision.** `7b097919` adds game code that this round did not test:
  `desert.js` (+90 lines, Baldino's house), `desert73.js`, `story/steam.js` (P207, Hesk in the hangar),
  `castrounds.js`, `ihomes.js`, `walkrounds.js`, new text in `ch5.js` and `desert73.js`, two new voice lines and a
  rebuilt `pack-steam-2`. It also changes `tests/fixtures/cam30-seeds.json`.
- **Not in v180:** nothing was held back from `dab75ec5`.

## The build (from a clean `git archive` of `dab75ec5`, in the scratchpad; the worktree untouched)

- `npm i --no-save --prefix tools rollup@4`;
- `node tools/he-bundle.mjs`: no change (Hebrew already current);
- `sh tools/stamp-build.sh`: **BUILT = 2026-11-29T16:58:55Z**;
- `python3 tools/artifact-page.py`;
- `node tools/bundle-artifact.mjs`: 375 modules, which replace 373 served `src` files;
- `node tools/voices/pack.mjs --check`: **up to date**, 44 packs, 2363 lines.

The archive left out `docs/`, `captures/`, `art/` and `tools/testlab/` (the disk had 1.3 GB free at the start). The
build reads none of them.

Files in `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v180/`:

| file | bytes | sha256 |
|---|---|---|
| `main.js` (the bundle) | 11,355,094 | `c6cd126a6072707e0e8d2ebe66e8f0da4d93a2d5c04a31a0a89b92288a613c26` |
| `index.html` (the artifact page, sets `LBA_BAKE_URL`) | 25,122 | `177ad87c282dc9a5baf399ffa997dedb6260e1338429a424bcaa13aff0ba33c6` |
| `build-stamp.js` | 283 | `18143ccf35a85c362148577dd236f36d09a8904e910e8b1b38648c6d428301cc` |
| `style.css` (unchanged since v179) | 89,545 | `f0aa224c94b22683e602055d4c195a0e81b06269d4c005e6f5ae1b4eba5e7467` |
| `awakening-itch.zip` | 169,901,256 | `74f37c1c02554e8291560e3d2c33ae67c7ed7828807a4e9b7a82dfba998998fb` |
| `plan.json` (the asset diff) | | `8ceca0de3d43b7a7a000e48a7e67d10ff8646cc8b3ef95fc9386918b2ad4cfcd` |

- **The itch zip** (`node tools/itch-build.mjs`): 265 files, 235.1 MB before zipping, 162.0 MB zipped. v179's was
  101.9 MiB.
  - `index.html` is first in the zip. The zip stamps its own `BUILT = 2026-11-29T16:59:21Z`.
  - It holds 44 voice packs and no single-line mp3s.
  - It holds no `tests/`, `tools/`, `docs/`, `captures/` or the cast file.
  - It was built as a check only. The zip on itch.io is the workflow's, from `7b097919`.
- **A reboot can clear the scratchpad.** To rebuild, repeat the steps above from `dab75ec5`.

## The round (each suite once, SERVE=1, one at a time; the guard first)

Every suite started only once the 1-minute load was at most 10. `GOTO_MS` and `BOOT_TIMEOUT` were set to 600000 and
each suite had a 2700 s limit. The load was 4–11 for most of the round, because other workers ran browsers.

Logs are in `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/release180/`:
`suites/` for `2f3f90e5` and `dd85e0e3`, `suites-final/` for `dab75ec5`.

| suite | revision | result | checks | note |
|---|---|---|---|---|
| module-parse | 2f3f90e5 | PASS | 447 modules | |
| boot-fail | 2f3f90e5 | PASS | 5/5 | |
| opening-tutorial | 2f3f90e5 | PASS | 48/48 | 1733 s |
| opening | dd85e0e3 | **INCOMPLETE** | 31 checks, all PASS | The whole film part passed (OPENING-188, OPEN-FILM, NO-AIR, played through to control in the house). Then the skip section's second boot timed out: `page.goto` waited 600 s for `load`. v179's first run did the same. Not re-run: the coordinator stopped new suites |
| chapter1 | dd85e0e3 | PASS | 33/33 | |
| chapter2 | dd85e0e3 | PASS | 21/21 | |
| chapter5 | dd85e0e3 | PASS | 23/23 | not re-run after P202, although P202 touches `desert.js` (see Uncertainty) |
| walkers | dd85e0e3 | PASS | 37/37 | superseded by the dab75ec5 run |
| worldfit | dd85e0e3 | PASS | 1/1 | superseded by the dab75ec5 run |
| face-attach | dd85e0e3 | PASS | 5/5 | |
| dub-170 | dd85e0e3 | PASS | 23/23 | superseded by the dab75ec5 run |
| exp-ballastra | dd85e0e3 | PASS | 36/36 | |
| zeelich-life | dd85e0e3 | FAIL | 36/44 | One cause: the walk up the guards' stair got stuck at (2413.8, -9.9), with 6 replans, and never reached the roof. The other 7 failures follow from it (the crate stays on the flue, so there is no warm oven, no payment and no roll). **The coordinator's re-run passed 44/44**, so the coordinator treats it as noise. Its revision and log were not seen here. This worker did not re-run the case |
| title-music | dd85e0e3 | PASS | 7/7 | |
| puzzles-182 | dd85e0e3 | PASS | 20/20 | |
| dialogue-check | dd85e0e3 | PASS | | Hebrew 7042 of 7042 keys; 233 warnings, as before |
| cart-191 | dd85e0e3 | PASS | 12/12 | B2 no new save field; C1 Save & quit, then Continue; D1 format-5 saves load and play; E1 `?cart191=old` builds nothing |
| module-parse | **dab75ec5** | PASS | | run by hand; the count, 451 modules, was printed on `a9e0fb40`, which has the same `src` |
| dialogue-check | **dab75ec5** | PASS | | run by hand; 233 warnings. The key count, Hebrew 7051 of 7051 (P202's new text), was printed on `a9e0fb40`, which has the same `src` |
| chapter4 | **dab75ec5** | PASS | 59/59 | 1333 s. P202's suite, with the Esmer base on by default |
| path-ends | **dab75ec5** | **PASS** | 5/5 | **Retest of v179's blocker 2:** 0 dead ends and 0 gaps; the 5 Zeelich gaps are gone |
| walkers | **dab75ec5** | PASS | 37/37 | |
| worldfit | **dab75ec5** | PASS | 1/1 | |
| dub-170 | **dab75ec5** | PASS | 23/23 | 44 packs hold all 2363 lines (0c). 41 packs fetched in pack mode, 0 line files (2c). 176 cast speakers heard (2a). 90 chapter 1–2 lines, each with its file (9). 7c: below |
| programs-in-view | **dab75ec5** | **TIMEOUT** | | cut at 2700 s, under a load of about 10. See below. Not re-run (the coordinator's stop) |
| travel | **dab75ec5** | FAIL, known | 25/27 | Both failures are the Celebration Island → Under Celebration shuttle leg (`ok=false`), as in CART-191.md. Every other leg, film, skip and PLANET-1 check passes |
| story-journeys | — | **NOT RUN** | | stopped by the coordinator before it started |
| camwalls (#30 "before" scan) | — | **NOT RUN** | | the tool exists; see below |
| shipfiles on the built zip | — | **NOT RUN** | | see Packaging |

- **dub-170, case 7c** (the same on dd85e0e3 and dab75ec5): PASS. The resident is `felix` and the line
  `rs_felix_dry`.
  - Before the remark: `{state: 'play', trans: false}`, so the move caused no door or area change.
  - Mid-way, its reading time over: the remark is up, dubbed, `how: 'real'`.
  - It closed after the voice ended (`dubbingJustBefore: false`, close reason `time`).
  - After: `{state: 'play', trans: false}`.
- **programs-in-view as far as it got** (dab75ec5):
  - 96 programs after load;
  - out of the house: 1 program made behind the black, 0 in view;
  - no program first made in view on the lane, the plateau (both views), the depot yard or the station yard;
  - in the depot fight: none (0 bolts fired at him, 4 of 10 enemies knocked out).
  - The timeout came during the next section (the Auto quality steps). The 2 failures known from PERF-167AB (the fight's
    0 bolts and the menu commit's 2 programs) could not be confirmed or ruled out.
  - Cross-check with perf: PERF-200's evidence was taken on branch `perf200`, not on this build. This round is the only
    run on the identical build, and it is incomplete.
- **#30, the camera "before" scan:** the tool is `tests/camwalls.mjs` (CAM-30.md). `dab75ec5`'s `src/engine/camera.js`
  is the base (the fix was reverted in `ab9388f1`), so a run there is the "before" scan. It was queued after the round
  and not started (the coordinator: no new suites).
  - Command: `SERVE=1 OUT=captures/cam-30/before-<date>.json node tests/camwalls.mjs > captures/cam-30/before-<date>.log`.
    Run it once, without `SEEDS`; it takes about 20 min or more.
  - `7b097919` changed `tests/fixtures/cam30-seeds.json`. Run the before-scan and the after-scan with the same seeds,
    or they cannot be compared. The existing after-scan (`after-29-11.json`, `17ffd4be`) is on an older world.

## Packaging and contents (inspected; the package was not booted)

- **Not booted.** Unlike v179, the built zip was not unzipped, served and booted through `tests/shipfiles.mjs`. That
  run was queued for the end of the round and was stopped. So there is **no runtime packaging evidence for v180**,
  neither for this zip nor for the published `7b097919` one.
- **Inspected (the final `dab75ec5` build's `main.js` and `index.html`):**
  - `index.html` links `assets/fonts/rubik.css` and no Google Fonts.
  - Neither file names an outside host. The only `http` in the bundle is a regex in the error-stack formatter.
  - No `/home/user`, `/tmp/claude` or `localhost` string is in the built files.
  - Debug menus: a grep for debug, cheat, godmode and devmenu found none.
    - `debug` and `DEBUG_PLAN` are the path planner's internal trace, off unless asked.
    - The "cheat" hits are story lines.
    - `bench-out`/`benchres` in `index.html` are the pause menu's Benchmark screen, a player-facing feature since
      earlier versions.
    - The game's `?query` switches stay, as in every version.
  - `principal68` (#68 Principal Island, ORDER-89, on another branch behind `?principal68=1`) is not in `src` at
    `dab75ec5`.
- **Secrets:** a scan of `fd4c8e9e..dab75ec5` (text files) and of the built `main.js`, `index.html` and
  `build-stamp.js` for key patterns (`sk_…`, `xi-api-key` assignments, ELEVENLABS/BUTLER key assignments, AWS, GitHub
  tokens, PEM) found nothing.
- **Saves:** no save field changed. cart-191 B2 and D1, chapter1 and chapter2's save and reload steps, and dub-170 1
  (a v5 save loads into its chapter) all pass.
- **Offline play:** not run. The page needs no outside host by inspection, but nothing was played without a network.
- **Install/uninstall:** not applicable (a web build). Saves stay in browser storage, untouched.

## Credits and permissions (inspected; missing evidence is an owner decision, not clearance)

| distributed for the first time in v180 | evidence in the repo | status |
|---|---|---|
| **The children's voices: "Teddy Twinkle – Cute Cartoon" (boys) and "Paula Paw – Energetic and Adventurous" (girls), 98 lines** | The cast file marks both as **"shared library"**, the user's choice of 29.11. DUB-170.md (the cast section) says community Voice Library voices "carry their owners' terms, so none was added". No record of these two voices' terms. `THIRD-PARTY-NOTICES.txt` item 4 credits ElevenLabs only | **Owner decision (the user):** do the two voice owners' library terms allow distribution in a free game, and do they ask for a credit? |
| The main cast re-dubbed on eleven_v4 (11 characters, designed voices; Arthur on premade Laura) | Notice 4: "generated with ElevenLabs on the project owner's paid plan" | Same provider and voices as v179. Whether the eleven_v4 output carries the same terms was not checked here (owner) |
| 33 adult extras (P206) | Premade voices; Bella and Charlie have no label in the cast file, but DUB-170.md lists them as premade | Covered by notice 4 |
| The Esmer base (P202): LBA2's Esmers, numbers from LBA2's Desert Island layout (`ref-esmerbase.json`) | The disclaimer: "not affiliated with Adeline Software or [2.21]", "some places follow the layouts of the original games" (P118) | No original asset is shipped. Covered as before |

## Verdict: NO-GO (recorded after the fact: v180 is already published)

There is **no main-path blocker** and **no data loss** found:
- opening-tutorial, chapters 1, 2, 4 and 5 pass, and the opening's film part passes;
- old saves load;
- path-ends' v179 blocker is cleared.

Under the release rules there is still no GO, for three reasons: an unresolved distribution clearance, missing
packaging evidence, and mandatory suites that did not complete.

| # | blocker | owner | evidence | exact retest |
|---|---|---|---|---|
| 1 | The shared-library children's voices (Teddy Twinkle, Paula Paw; 98 lines) are distributed with no recorded terms or credit | the user | the Credits table; `tools/voices/elevenlabs-cast.json` `voices.teddy` and `voices.paula` | none: a decision. If a credit is added: `node tools/he-bundle.mjs`, `node tests/dialogue-check.mjs`. If the voices are replaced: `node tools/voices/pack.mjs --check`, then `SERVE=1 node tests/dub-170.mjs` |
| 2 | No runtime packaging evidence; the published itch build (`7b097919`) has untested game code | the coordinator | Packaging; the Revision section's list | Unzip the published zip, or `node tools/itch-build.mjs` from `7b097919`, into an empty folder. Serve it with `python3 -m http.server <port>`. Run `GAME_URL=http://localhost:<port>/ node tests/shipfiles.mjs`. Then, for `7b097919`'s changes, once each: `SERVE=1 node tests/chapter5.mjs`, `walkers`, `worldfit`, `path-ends` |
| 3 | programs-in-view did not complete (timeout under load) | the coordinator; the perf owner | the log above | on a quiet machine: `SERVE=1 timeout 5400 node tests/programs-in-view.mjs`. Expected 10/12, with PERF-167AB's 2 known failures |
| 4 | opening incomplete (the skip section's reboot timed out) | the coordinator | the log above | `SERVE=1 GOTO_MS=900000 timeout 3600 node tests/opening.mjs` |
| 5 | story-journeys not run | the coordinator | — | `SERVE=1 node tests/story-journeys.mjs`. For the known flaky case alone: `ONLY=ch5` |

**Known, not blockers:**
- **travel, Celebration Island → Under Celebration.** Under Celebration carries only side content: the arsenal's Wannie
  glove (`story/arsenal.js`) and wave 5's seam (`story/wave5.js`). No chapter's main path goes there (a grep of
  `src/game/story`). But the test bot cannot walk to Celebration's pad, so a player may not reach Under Celebration by
  shuttle either. That is not verified by hand.
  - Owner: the Zeelich isles and travel worker.
  - Retest: `SERVE=1 node tests/travel.mjs`.
- **zeelich-life's guards' stair.** The coordinator's re-run passed 44/44. Recorded so that the spot (2413.8, -9.9) is
  known if it fails again.

## The asset diff (for the record; the coordinator already published from it)

`plan.json` compares the artifact's files (`tools/game-files.mjs`; `src/` is inside the bundle) at `dab75ec5` with
the same list at v179's `fd4c8e9e`, by git blob id.

This is the plan as built. What the coordinator actually sent and removed was not seen here.

- Artifact files: 238 at v179, **264 after** (the limit is 512).
- **To send:** 48 files, 114.75 MiB:
  - **44 new voice packs**: the packs were rebuilt, so every name changed;
  - **1 changed file**: `assets/voice-el/manifest.json`;
  - the code and the page: `src/main.js`, `src/build-stamp.js`, `index.html`.
- **No other asset changed.** P202, the lighting and the cart are code only, and `css/style.css` is unchanged.
- **To remove:** all **18 old v179 packs**: council-1, project-1…8, steam-1, well-1…6, well-film-1 and zeelich-1.
  If they were not removed, the artifact holds 282 files.
- **Batches:**
  - new 27 files, 60.63 MiB;
  - new 17 files, 41.98 MiB;
  - the switch: 4 files (the manifest and the code), 12.14 MiB, with the 18 removals.
- Largest file: 10.83 MiB (`main.js`).
- From now on the user wants publishing to itch.io only, so later release docs carry no artifact plan.

## Uncertainty

- **Suites not re-run after P202.** chapter5, exp-ballastra, zeelich-life, face-attach, title-music, puzzles-182,
  cart-191 and the opening suites ran only on `dd85e0e3`, by the coordinator's choice (P202 does not touch them).
  P202 does touch `desert.js` (Desert Island, chapter 5's area), `regions.js` and `lightspec.js`, which every area uses.
  chapter4, P202's own suite, passed on `dab75ec5`.
- **The main cast's eleven_v4 voices** were checked by dub-170 for files, packs and playback on `dab75ec5`. Nobody
  listened to them here.
- **Not verified:**
  - GPU performance;
  - the pack wait on a real network;
  - the artifact page booted as published;
  - offline play;
  - itch.io's size cap for a 162 MB zip;
  - a person playing.
