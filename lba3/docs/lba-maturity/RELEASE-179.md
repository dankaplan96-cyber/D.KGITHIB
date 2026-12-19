# RELEASE-179: v179 prepared for publishing (web artifact + itch.io)

Prepared by the release worker on branch `release179`, 29.11.2026. **Nothing was published, uploaded, pushed or
tagged.** The coordinator publishes. All results here are **automated runtime only** (headless Chromium, SwiftShader,
`SERVE=1`); nobody played this build and no GPU numbers are claimed.

## Revision and build

- **Game revision:** `release179` at `ae7ecbbd` = `ccr-c1c2c4b9-dep6ed` `97610691` (the user's approvals of 29.11,
  P201 skies, the lightspec.js fix) + `584c2ae4` (tests/module-parse.mjs) + `ae7ecbbd` (the tests follow the
  approvals). The voice packs (VOICE-PACKS, `53694dff`) were already merged on the cloud branch.
- **Not in v179:** perf200 (the coordinator: next version).
- **Built from a clean `git archive` of `ae7ecbbd`**, in the scratchpad, so the worktree is untouched:
  `node tools/he-bundle.mjs` (no change: Hebrew already current), `sh tools/stamp-build.sh`
  (**BUILT = 2026-11-29T08:38:40Z**), `python3 tools/artifact-page.py`, `node tools/bundle-artifact.mjs`
  (367 modules, replaces 365 served src files).
- **Built files** in `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v179/`:
  - `main.js`, the bundle (11.2 MB): it parses as an ES module and contains the pack loader;
  - `index.html`, the page (sets `LBA_BAKE_URL`);
  - `build-stamp.js`;
  - `style.css`, identical to the worktree's `css/style.css`, which changed since v178;
  - `awakening-itch.zip` and `plan.json`, the machine-readable diff.
- **Scratchpad warning:** a reboot can clear the scratchpad. If these files are gone, rebuild them with the steps above
  from `ae7ecbbd`.

## Test round (each suite once, SERVE=1, one at a time; the guard first)

The round ran on `584c2ae4`. The earlier round on `0bb2441e` was void, because that head could not boot (the
lightspec.js comment). For the first part of this round three browsers shared the 4-core machine (load 13), until
the coordinator paused the other two workers. The suites that ran out of time then were re-run once at the end with
longer limits, on `ae7ecbbd`. Logs are in the scratchpad: `suites/` for the round, `reruns/` for the re-runs.

| suite | result | checks | note |
|---|---|---|---|
| module-parse (new guard) | PASS | 441 modules | `vm.SourceTextModule` over all of src; it catches 0bb2441e's lightspec.js (`Unexpected token 'typeof'`) |
| boot-fail | PASS | 5/5 | |
| opening-tutorial | PASS (re-run) | 48/48 | first run: TIMEOUT at 1500 s under load after 33 checks, all passed (A1 to B3); re-run with 2700 s, 1312 s |
| opening | PASS (re-run) | 51/51 | first run: every film check passed, then `page.goto` timed out (180 s) under load; re-run with `GOTO_MS=600000`, 1336 s |
| chapter1 | PASS | 33/33 | |
| chapter2 | PASS | 21/21 | |
| chapter5 | PASS | 23/23 | |
| walkers | PASS (re-run) | 37/37 | first run 36/37: the expected headcount change (Oda and Marda back: 13 on Citadel, 51 in all); expectation updated |
| worldfit | PASS | 1/1 | |
| face-attach | PASS | 5/5 | |
| dub-170 | PASS (re-run) | 21/21 | first run 19/21: Pico and Dot uncast by the user's decision; the test keeps them Expressive, like Kell and Irsa |
| exp-ballastra | PASS | 36/36 | |
| zeelich-life | PASS | 44/44 | |
| title-music | PASS | 7/7 | |
| puzzles-182 | PASS | 20/20 | |
| dialogue-check | PASS | | Hebrew 7034 of 7034 keys; 233 warnings (long lines, duplicates) as before |
| programs-in-view | FAIL (re-run), known | 10/12 | re-run with 2700 s, 1747 s. **No program made in view anywhere** (house exit, lane, plateau ×2, depot yard, station yard, fight, both Auto changes). The 2 failures are both pre-existing and recorded in PERF-167AB.md and LIGHTING-SPEC-BUILT.md: the fight fired 0 bolts (the aimed throws knock the drones out first), and the menu commit (medium to lean) made 2 programs (sun-shadow programs, PERF-167AB). Not v179 regressions; perf200, next version, works on this suite |
| path-ends | **FAIL** | 4/5 | 5 path gaps on Zeelich from ZEELICH-29 (below) |

### Open blocker: path-ends on Zeelich (ZEELICH-29), for the coordinator and the user

- **Finding:** `paths cut off` reports 5 gaps, all on Zeelich: GAP zeelich (2378.28, -9.01), (2405.53, -7.13),
  (2384.78, -5.75), (2382.37, 4.87) and (2364.78, 4.99).
- **Cause, isolated by three Zeelich-only runs:**
  - with `Q=zeelich29=old`: PASS;
  - the v178 tree (`0853c92e`): PASS;
  - with `Q=lifts69=old`: still the same 5 gaps.

  So the gaps come from ZEELICH-29's east street. It is on by default since the user's pick of 27.11 and reaches
  the artifact for the first time in v179.
- **Not fixed here:** the fix moves world props on a visible street the user approved, so it is not a minimal
  regression fix. The decision is yours: ship v179 with the gaps, or have the ZEELICH-29 owner clear the paths first.
- **Owner:** the ZEELICH-29 / world worker (`src/game/zeelich29.js`).
- **Retest:** `SERVE=1 SHOTS=0 ONLY=zeelich node tests/path-ends.mjs` (about 4 min), then the full `path-ends` once.

### Other notes

- **Granny Ume:** the approvals said Oda, Marda and Granny Ume are back in `walkrounds.js`. Oda and Marda were added
  to Citadel's roster. Ume's entry is in a different roster (the one that starts at line 252) and was there before,
  so Citadel's walker count rose by 2, not 3. Please confirm this is what the user meant.
- **Old saves:** no save field changed. `dub-170` check 1 loads a v5 save into its chapter; chapter1 and chapter2 pass
  their save and reload steps.
- **Voice packs** (DUB-170.md, "Voice packs"): 511 dubbed lines in 18 packs (2.0 to 3.5 MB each, the film pack
  0.7 MB). The single-line mp3s are not shipped.

## Files for publish_files

The live artifact v178 (1795877889-ba61) is the repo at `0853c92e` for every asset, plus the bundled `src/main.js`, `src/build-stamp.js` and `index.html`.
The comparison is `tools/game-files.mjs` at HEAD against the same list at `0853c92e`, by sha256 of each file. `src/` modules are not counted: they are inside the bundle.

- Artifact files: 216 at v178, **238 after** (the limit is 512).
- To send: **80 files, 93.2 MiB**: the 3 code and page files, 22 new and 55 changed assets. 158 assets are unchanged. Batch 1 holds the new files only; batch 2 holds the changed files and the code, and is the switch.
- Largest served file: 9.47 MiB (the limit is 32 MiB).
- To remove: **none**: every file live at v178 is still served (the artifact never had `assets/voice-el`).

### Batch 1: 22 files, 44.29 MiB

```json
[{"as":"assets/music/opening188.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/music/opening188.mp3"},
{"as":"assets/poly/zmole1_h.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole1_h.json"},
{"as":"assets/poly/zmole2_h.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole2_h.json"},
{"as":"assets/voice-el/manifest.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/manifest.json"},
{"as":"assets/voice-el/pack-council-1-5fbd3730.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-council-1-5fbd3730.mp3"},
{"as":"assets/voice-el/pack-project-1-e0672019.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-1-e0672019.mp3"},
{"as":"assets/voice-el/pack-project-2-72d90e53.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-2-72d90e53.mp3"},
{"as":"assets/voice-el/pack-project-3-d125ead5.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-3-d125ead5.mp3"},
{"as":"assets/voice-el/pack-project-4-37e2f947.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-4-37e2f947.mp3"},
{"as":"assets/voice-el/pack-project-5-ae96864d.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-5-ae96864d.mp3"},
{"as":"assets/voice-el/pack-project-6-0b4cc60e.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-6-0b4cc60e.mp3"},
{"as":"assets/voice-el/pack-project-7-479fc484.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-7-479fc484.mp3"},
{"as":"assets/voice-el/pack-project-8-6842811a.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-project-8-6842811a.mp3"},
{"as":"assets/voice-el/pack-steam-1-e31e5c34.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-steam-1-e31e5c34.mp3"},
{"as":"assets/voice-el/pack-well-1-68bd0852.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-1-68bd0852.mp3"},
{"as":"assets/voice-el/pack-well-2-6eb61467.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-2-6eb61467.mp3"},
{"as":"assets/voice-el/pack-well-3-0ed21f5d.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-3-0ed21f5d.mp3"},
{"as":"assets/voice-el/pack-well-4-9e782f51.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-4-9e782f51.mp3"},
{"as":"assets/voice-el/pack-well-5-7d57f9ec.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-5-7d57f9ec.mp3"},
{"as":"assets/voice-el/pack-well-6-6f2e7694.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-6-6f2e7694.mp3"},
{"as":"assets/voice-el/pack-well-film-1-cdae5cfd.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-well-film-1-cdae5cfd.mp3"},
{"as":"assets/voice-el/pack-zeelich-1-0cf2fa0d.mp3","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/voice-el/pack-zeelich-1-0cf2fa0d.mp3"}]
```

### Batch 2: 58 files, 48.90 MiB

```json
[{"as":"assets/music/manifest.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/music/manifest.json"},
{"as":"assets/poly/archivist_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/archivist_b.json"},
{"as":"assets/poly/archivist.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/archivist.json"},
{"as":"assets/poly/arthur.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/arthur.json"},
{"as":"assets/poly/bersimon.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/bersimon.json"},
{"as":"assets/poly/bram.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/bram.json"},
{"as":"assets/poly/clerk_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/clerk_b.json"},
{"as":"assets/poly/clerk.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/clerk.json"},
{"as":"assets/poly/councilB.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/councilB.json"},
{"as":"assets/poly/councilC.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/councilC.json"},
{"as":"assets/poly/councilChair.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/councilChair.json"},
{"as":"assets/poly/dallan.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/dallan.json"},
{"as":"assets/poly/desertTrader.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/desertTrader.json"},
{"as":"assets/poly/doran.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/doran.json"},
{"as":"assets/poly/farmerA_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerA_b.json"},
{"as":"assets/poly/farmerA.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerA.json"},
{"as":"assets/poly/farmerB_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerB_b.json"},
{"as":"assets/poly/farmerB.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerB.json"},
{"as":"assets/poly/farmerC_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerC_b.json"},
{"as":"assets/poly/farmerC.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/farmerC.json"},
{"as":"assets/poly/gilbert.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/gilbert.json"},
{"as":"assets/poly/hesk.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/hesk.json"},
{"as":"assets/poly/ilka.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/ilka.json"},
{"as":"assets/poly/index.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/index.json"},
{"as":"assets/poly/keeper_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/keeper_b.json"},
{"as":"assets/poly/keeper.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/keeper.json"},
{"as":"assets/poly/keraooc.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/keraooc.json"},
{"as":"assets/poly/kira.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/kira.json"},
{"as":"assets/poly/lharElder.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/lharElder.json"},
{"as":"assets/poly/lharMan_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/lharMan_b.json"},
{"as":"assets/poly/lharMan.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/lharMan.json"},
{"as":"assets/poly/lharWoman_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/lharWoman_b.json"},
{"as":"assets/poly/lharWoman.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/lharWoman.json"},
{"as":"assets/poly/magus.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/magus.json"},
{"as":"assets/poly/mira.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/mira.json"},
{"as":"assets/poly/nara_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/nara_b.json"},
{"as":"assets/poly/nara_c.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/nara_c.json"},
{"as":"assets/poly/nara.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/nara.json"},
{"as":"assets/poly/nell.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/nell.json"},
{"as":"assets/poly/odile.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/odile.json"},
{"as":"assets/poly/oku_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/oku_b.json"},
{"as":"assets/poly/oku.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/oku.json"},
{"as":"assets/poly/pippa.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/pippa.json"},
{"as":"assets/poly/tarra.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/tarra.json"},
{"as":"assets/poly/vesk.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/vesk.json"},
{"as":"assets/poly/weaver.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/weaver.json"},
{"as":"assets/poly/worker_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/worker_b.json"},
{"as":"assets/poly/worker.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/worker.json"},
{"as":"assets/poly/xil.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/xil.json"},
{"as":"assets/poly/yorna.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/yorna.json"},
{"as":"assets/poly/zmole1_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole1_b.json"},
{"as":"assets/poly/zmole1.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole1.json"},
{"as":"assets/poly/zmole2_b.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole2_b.json"},
{"as":"assets/poly/zmole2.json","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/assets/poly/zmole2.json"},
{"as":"css/style.css","path":"/home/user/D.KGITHIB/.claude/worktrees/agent-a61ac3e89a073d166/lba3/css/style.css"},
{"as":"src/main.js","path":"/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v179/main.js"},
{"as":"src/build-stamp.js","path":"/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v179/build-stamp.js"},
{"as":"index.html","path":"/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v179/index.html"}]
```

### New assets (22)

| served path | MB |
|---|---|
| `assets/music/opening188.mp3` | 1.55 |
| `assets/poly/zmole1_h.json` | 0.71 |
| `assets/poly/zmole2_h.json` | 0.70 |
| `assets/voice-el/manifest.json` | 0.28 |
| `assets/voice-el/pack-council-1-5fbd3730.mp3` | 0.42 |
| `assets/voice-el/pack-project-1-e0672019.mp3` | 2.05 |
| `assets/voice-el/pack-project-2-72d90e53.mp3` | 3.00 |
| `assets/voice-el/pack-project-3-d125ead5.mp3` | 3.06 |
| `assets/voice-el/pack-project-4-37e2f947.mp3` | 3.12 |
| `assets/voice-el/pack-project-5-ae96864d.mp3` | 2.99 |
| `assets/voice-el/pack-project-6-0b4cc60e.mp3` | 3.15 |
| `assets/voice-el/pack-project-7-479fc484.mp3` | 3.01 |
| `assets/voice-el/pack-project-8-6842811a.mp3` | 2.73 |
| `assets/voice-el/pack-steam-1-e31e5c34.mp3` | 0.09 |
| `assets/voice-el/pack-well-1-68bd0852.mp3` | 2.02 |
| `assets/voice-el/pack-well-2-6eb61467.mp3` | 3.41 |
| `assets/voice-el/pack-well-3-0ed21f5d.mp3` | 3.45 |
| `assets/voice-el/pack-well-4-9e782f51.mp3` | 3.40 |
| `assets/voice-el/pack-well-5-7d57f9ec.mp3` | 3.44 |
| `assets/voice-el/pack-well-6-6f2e7694.mp3` | 3.12 |
| `assets/voice-el/pack-well-film-1-cdae5cfd.mp3` | 0.68 |
| `assets/voice-el/pack-zeelich-1-0cf2fa0d.mp3` | 0.09 |

### Changed assets (55)

| served path | MB |
|---|---|
| `assets/music/manifest.json` | 0.02 |
| `assets/poly/archivist.json` | 0.75 |
| `assets/poly/archivist_b.json` | 0.84 |
| `assets/poly/arthur.json` | 0.99 |
| `assets/poly/bersimon.json` | 0.82 |
| `assets/poly/bram.json` | 0.93 |
| `assets/poly/clerk.json` | 0.56 |
| `assets/poly/clerk_b.json` | 0.61 |
| `assets/poly/councilB.json` | 0.82 |
| `assets/poly/councilC.json` | 0.93 |
| `assets/poly/councilChair.json` | 0.61 |
| `assets/poly/dallan.json` | 0.96 |
| `assets/poly/desertTrader.json` | 0.92 |
| `assets/poly/doran.json` | 0.88 |
| `assets/poly/farmerA.json` | 0.81 |
| `assets/poly/farmerA_b.json` | 0.85 |
| `assets/poly/farmerB.json` | 0.75 |
| `assets/poly/farmerB_b.json` | 0.70 |
| `assets/poly/farmerC.json` | 0.92 |
| `assets/poly/farmerC_b.json` | 0.85 |
| `assets/poly/gilbert.json` | 1.04 |
| `assets/poly/hesk.json` | 0.95 |
| `assets/poly/ilka.json` | 0.73 |
| `assets/poly/index.json` | 0.00 |
| `assets/poly/keeper.json` | 0.52 |
| `assets/poly/keeper_b.json` | 0.60 |
| `assets/poly/keraooc.json` | 1.31 |
| `assets/poly/kira.json` | 0.83 |
| `assets/poly/lharElder.json` | 0.75 |
| `assets/poly/lharMan.json` | 0.82 |
| `assets/poly/lharMan_b.json` | 0.77 |
| `assets/poly/lharWoman.json` | 0.69 |
| `assets/poly/lharWoman_b.json` | 0.73 |
| `assets/poly/magus.json` | 0.82 |
| `assets/poly/mira.json` | 0.79 |
| `assets/poly/nara.json` | 0.52 |
| `assets/poly/nara_b.json` | 0.53 |
| `assets/poly/nara_c.json` | 0.61 |
| `assets/poly/nell.json` | 0.88 |
| `assets/poly/odile.json` | 0.73 |
| `assets/poly/oku.json` | 0.61 |
| `assets/poly/oku_b.json` | 0.58 |
| `assets/poly/pippa.json` | 0.75 |
| `assets/poly/tarra.json` | 0.72 |
| `assets/poly/vesk.json` | 0.40 |
| `assets/poly/weaver.json` | 0.74 |
| `assets/poly/worker.json` | 0.80 |
| `assets/poly/worker_b.json` | 0.93 |
| `assets/poly/xil.json` | 0.52 |
| `assets/poly/yorna.json` | 1.02 |
| `assets/poly/zmole1.json` | 0.62 |
| `assets/poly/zmole1_b.json` | 0.72 |
| `assets/poly/zmole2.json` | 0.62 |
| `assets/poly/zmole2_b.json` | 0.73 |
| `css/style.css` | 0.09 |

### To remove (0)

None.

## itch.io zip (built as a check, not uploaded)

- **File:** `node tools/itch-build.mjs`, run from the clean `ae7ecbbd` copy, wrote
  `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/v179/awakening-itch.zip`.
- **Size:** 239 files, 172.5 MiB before zipping, **101.9 MiB zipped** (106,866,789 bytes).
- **Contents:** `index.html` is first. It holds all 18 voice packs and no single-line mp3s.
- **Upload:** the real upload stays the workflow's job (`.github/workflows/itch-pilot.yml`). It builds the same zip
  from the pushed branch; no workflow change is needed for the packs, because they are committed.
- **Size vs v178:** not measured, because no v178 zip was built here. The dub alone adds about 41 MB of mp3, which
  barely compresses. itch.io's HTML5 limits: please check the upload cap before pushing (not verified here).

## Packaging evidence (automated and inspected)

- **The package was booted (automated):** the itch zip was unzipped into an empty folder and served with
  `python3 -m http.server`. Then `GAME_URL=http://localhost:8197/ node tests/shipfiles.mjs` ran against it, without
  `SERVE`, through New Game into the opening. Result: **PASS**: all 154 requested files are shipped, no required file
  is missing, there are no errors, and the server answered 155 requests, all 200, with 0 404s.
- **Requests seen in the server log:** `src/main.js` (the bundle), `src/build-stamp.js`, `assets/bake.bin`, the voice
  `manifest.json`, then `pack-well-film-1` and `pack-well-1` (fetched ahead), then `pack-well-2` and `pack-well-3` at
  idle time. So the packed voices work in the shipped build, not only in the module tree.
- **Contents (inspected):** `index.html`, `THIRD-PARTY-NOTICES.txt`, `css/style.css`, `src/main.js`,
  `src/build-stamp.js`, `vendor/three` (the modules used), `assets/bake.bin`, the loading pictures, and asset folders
  (poly, lba1, lba2/islands, music, voice, voice2, fonts, voice-el with manifest and 18 packs). There are **no** tests,
  tools, docs, captures, single-line mp3s or the cast file. No debug menu was found in the files; the game's
  `?query` switches stay, as in every published version.
- **Secrets:** a scan of the v179 diff since `0853c92e` and of the built `main.js`, `index.html` and
  `build-stamp.js` for API-key patterns (`sk_…`, `xi-api-key`, BUTLER/ELEVENLABS assignments) found nothing.
- **The artifact page itself** (the wrapper and `LBA_BAKE_URL = 'assets/bake.wasm'`): **inspected only**, not
  booted. It is built by the same `tools/artifact-page.py` as every version since v150.

## Credits and permissions (inspected; missing evidence is an owner decision, not clearance)

| distributed for the first time in v179 | evidence in the repo | status |
|---|---|---|
| The ElevenLabs dub (511 lines, `assets/voice-el`, model eleven_multilingual_v2; premade and Voice-Design voices on the user's account) | No entry in `THIRD-PARTY-NOTICES.txt` or `ASSET_MANIFEST.md`. The in-game disclaimer says "sound and music are original" and does not name ElevenLabs. DUB-170.md records that no community-library voices with owners' terms were used. | **Owner decision (the user):** whether the account's plan allows distributing the audio in a free game, and whether a credit line is wanted or required by the plan's terms (not verified here). |
| `assets/music/opening188.mp3` (the OPENING-188 cue) | An original cue (`tools/music/tracks/opening188.py`), rendered with the MuseScore General soundfont, which notice 1 covers. | Covered. Notice 1 says "19 tracks", which is now one short (cosmetic). |
| Franchise branding | The page's description says "unofficial fan-made tribute". The in-game disclaimer says "Non-commercial fan project, not affiliated with Adeline Software or [2.21]", in English and Hebrew. | Unchanged since earlier versions. |
| Piper voices (`assets/voice2`, CC BY 4.0) | Credited in `ASSET_MANIFEST.md`, which is not shipped, but not in `THIRD-PARTY-NOTICES.txt`, which is. | Pre-existing, not new in v179. Owner: add the CC BY attribution to the shipped notices. |

## Verdict: NO-GO as built; GO once the two owner decisions below are made

Under the release rules there is no GO with an unresolved distribution clearance. Everything else needed for a GO is
in place: the main path passes (opening, tutorial, chapters 1, 2 and 5), old saves load, the package boots with no
missing file, and both builds are made.

| # | blocker | owner | evidence | exact retest |
|---|---|---|---|---|
| 1 | The ElevenLabs dub is distributed with no recorded terms or credit | the user | the Credits table above | none (a decision); if a credit is added: `node tests/dialogue-check.mjs` and Hebrew via `tools/he-bundle.mjs` |
| 2 | `path-ends`: 5 path gaps on Zeelich from ZEELICH-29 | the coordinator and the user decide: ship them, or the ZEELICH-29 world worker clears them | the round's `path-ends` log; Zeelich-only runs: `?zeelich29=old` PASS, v178 tree PASS | `SERVE=1 SHOTS=0 ONLY=zeelich node tests/path-ends.mjs`, then the full `path-ends` |

- **Is item 2 a main-path blocker?** In my judgement, no: `chapter2` and `zeelich-life` (44/44) pass, and the gaps
  are dead ends on the east street, not a way through.
- **NOT VERIFIED here:**
  - the pack wait on a real network (the tests serve files instantly);
  - the artifact page booted as published;
  - GPU performance (SwiftShader only; perf200 is the next version);
  - offline play (the game is built to need only the Rubik font from Google Fonts, but this was not run);
  - itch.io's upload size cap;
  - a person playing.
- **Not applicable:** install and uninstall (a web build; saves stay in browser storage, untouched).

## Publishing steps (for the coordinator)

1. Send batch 1 with `publish_files` (mode patch), with `base_version` = v178's `1795877889-ba61`. Batch 1 is the 22
   new files only (the music cue, two models, the voice manifest and the 18 packs). The live v178 code never asks for
   them, so the artifact stays whole between the calls.
2. Send batch 2 with the version batch 1 returns. Batch 2 is the 55 changed files plus `src/main.js`,
   `src/build-stamp.js` and `index.html`. **This call is the switch to v179.**
3. There is nothing to remove.
3. Commit the publish record as usual. The stamp `2026-11-29T08:38:40Z` lives only in the built
   `src/build-stamp.js`; the worktree's stamp file was not changed.
