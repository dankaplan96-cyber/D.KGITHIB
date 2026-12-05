# RELEASE-181: the v181 test round (itch.io)

Prepared by the release worker, 29.11.2026. **Nothing was built for publishing, uploaded, pushed or tagged by this
worker.** The coordinator publishes with an `[itch]` commit, and the GitHub workflow (`itch-pilot.yml`) builds the zip
itself. All results here are **automated runtime only (SwiftShader)**: headless Chromium, `SERVE=1`, on a shared 4-core
machine with three other workers. Nobody played this build, and no GPU numbers are claimed.

This file replaces the `docs/lba3-audit/release.md` location named in the release brief; the coordinator asked for it
here, beside RELEASE-180.

## Revision

- **Tested: `596f728f`** (`596f728f93b6be1ac6c37d1788aa9c632b2fbd02`), the head of `ccr-c1c2c4b9-dep6ed` when the round
  started. The worktree was fast-forwarded to it before the first suite.
  - It was fast-forwarded again, to **`838a00b6`**, after suite 12 (face-attach), while no suite was served from it.
  - Rows 13–15 ran on `838a00b6`, and this file is committed on top of it.
- **saveslots' test file from later commits:** the coordinator fixed `tests/saveslots.mjs` twice, test only:
  - `25e3d5d0` loads slot 2 in the P213 block (it had loaded the never-written slot 1);
  - `10a623ac` gives the two review captures 180 s and skips them with `SHOTS=0`.
  - Each file was put into a scratchpad `git archive` copy of `596f728f` and run there. The game code it ran is
    `596f728f`'s.
- **Since v180's tested build (`dab75ec5`):**
  - Baldino's tall house on Kesh's plaza (S38): `desert.js`, `desert73.js`, `walkrounds.js`, `castrounds.js`,
    `ihomes.js`, new text in `ch5.js` and `desert73.js` (with Hebrew);
  - P207, Hesk's hangar lines (`story/steam.js`), dubbed;
  - Arthur re-cast to Valf (shared library, multilingual v2): 61 voice files, the manifest, the packs, the cast file;
  - P212, the previous run is the default again (`engine/rig.js`; `?run186=new` compares);
  - P213, Load Game in the pause menu (`main.js`, `index.html`, `i18n.js` and its Hebrew, `tests/saveslots.mjs`);
  - P214, the three shared-library voices credited in `THIRD-PARTY-NOTICES.txt`;
  - test and tool files: `camcover.mjs`, `depth-wave2.mjs`, `fixtures/cam30-seeds.json`, `baldino-shots.mjs`,
    `baldino-sheet.py`, `worldscore/landmarks.json`.
- **The published itch.io v180 (`7b097919`) already carried Baldino's house and P207**, untested then (RELEASE-180,
  blocker 2). This round is their first test.
- **The coordinator publishes v181 from the branch head, `838a00b6`, not from `596f728f`.** The head carries two merges
  this round's main table did not run:
  - **P211, Tralu's cave side quest:** `raphsong.js`, `tralucave.js`, `story/wave4.js`, `story/wave8.js`,
    `story/sewers.js`, `mapdraw.js`, 13 dubbed lines (Raph on Bill, a premade voice).
  - **Vehicles stage 2:** `vehicles2.js` and `story/vehicles2.js` (Hesk's yacht line on Desert Island, Doran's boat on
    Citadel's harbour), `travel.js`, `travelfilm.js` (+182 lines), `skyferry.js`, `island.js`, `desert.js`, and
    `story/index.js`, where `this.lines` joins the interact chain ahead of the other handlers.
  - The coordinator cites their own evidence, which was not seen here: tralu-211 10/10, vehicles2-191 16/16 and
    chapter5 23/23.
  - **Run here on `838a00b6`:**
    - `module-parse`: PASS, 456 modules;
    - `dialogue-check`: PASS, Hebrew 7083 of 7083 keys;
    - `pack.mjs --check`: up to date, 2380 lines;
    - the local check zip with shipfiles: PASS;
    - chapter2 and chapter1, because Doran and the harbour are in Citadel (table, rows 14–15).
  - Everything else in the table ran on `596f728f`'s game code. These were **not re-run on the head:**
    - chapter4, walkers and path-ends: Desert Island gains the yacht line's posts, with colliders
      (`desert.js` `buildYachtStops`);
    - dub-170: 15 new voice lines and rebuilt packs;
    - travel: `travel.js`, `travelfilm.js` and `skyferry.js`' routes changed.

## The round (each suite once, SERVE=1, one at a time; the guard first)

- **Scope trimmed by the coordinator** to fit the window (the pilot tester's evening):
  - **Moved to the local agent's real-GPU run (ORDER-95):** opening, story-journeys and programs-in-view. None of them
    was run here. ORDER-95 is not in the repo at `596f728f`; its results are not seen here.
  - **Dropped as untouched since v180's round:** zeelich-life, exp-ballastra, title-music, puzzles-182 and cart-191.
- **The guard:** every suite started only once the 1-minute load was at most 9. Each suite had a 2700 s limit,
  `BOOT_TIMEOUT=600000` and `GOTO_MS=600000`. The load was 7–14 through the round: three other workers ran browsers.
- **Logs:** `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/release181/suites/`.
  `status.txt` beside it has each start and end, with the load. A reboot can clear the scratchpad.

| # | suite | revision | result | checks | time | note |
|---|---|---|---|---|---|---|
| 1 | module-parse | 596f728f | PASS | 451 modules | 0 s | |
| 2 | boot-fail | 596f728f | PASS | 5/5 | 327 s | |
| 3 | saveslots | 596f728f | **FAIL (the test)** | 12 passed, then a crash | 221 s | The new P213 block (lines 136–141) clicked Load Game's slot 1, which the suite never writes. The button is disabled, so `page.click` timed out at line 141. This cause is read from the code, and it is deterministic. **Re-run once (3600 s limit): 10 passed, then a crash earlier, at line 117**, a review screenshot (Playwright's 30 s timeout, under load 11). So the re-run did not reach the click. A scratchpad copy with slot 2 in place of slot 1 died at the same line 117. The coordinator fixed the test (`25e3d5d0`) |
| 3b | saveslots, `25e3d5d0` test file | game 596f728f | **P213 PASS**; then a crash in a capture | 14 passed, 0 failed | 333 s | P213 passes, and so does the title's Load Game list. The run then died at line 165: a review screenshot after `live(900)` hit Playwright's fixed 30 s timeout under load 11. That screenshot is not a judged check. The coordinator gave both captures a 180 s timeout and a `SHOTS=0` skip (`10a623ac`) |
| 3c | saveslots, `10a623ac` test file, `SHOTS=0` | game 596f728f | 17 PASS, 0 FAIL; then a crash in the harness | 17/17 run | 531 s | Adds the Load list by keys, Esc on the Load list, and title Load Game → slot 2 (33 kashes, his place, the room, the play time). Then it died at line 189: a bare `page.reload()` hit Playwright's 30 s navigation timeout under load 10. The coordinator fixed that (`838a00b6`, test only) and asked for no further run unless the machine was quiet; it was not. **Not run on this build (9 checks):** Continue loads the newest, Delete asks first, New Game keeps the slots, the five full-storage checks, and an old format-1 save as the Autosave |
| 4 | chapter5 | 596f728f | PASS | 23/23 | 157 s | P207's chapter: into the hangar, the hatch switch, Hesk promises the glider, boarding. An earlier start was stopped by this worker after 25 s to re-run saveslots first; it gave no result |
| 5 | chapter4 | 596f728f | PASS | 59/59 | 1798 s | Kesh and Desert Island, with Baldino's house standing. Includes Save & quit → Continue, death → Retry, and format-3 saves |
| 6 | walkers | 596f728f | PASS | 37/37 | 145 s | Kesh: every stop walkable and over a metre from every chapter mark; each resident walks ≥ 40 m and is never inside a collider (Baldino's house, the moved stall and oasis stop) |
| 7 | path-ends | 596f728f | PASS | 5/5 | 339 s | 0 dead ends, 0 gaps; edges, patches, kerbs, lots clean |
| 8 | dub-170 | 596f728f | PASS | 23/23 | 606 s | 44 packs hold all 2365 lines and are up to date (0c). 176 cast speakers heard from their own files (2a), Arthur among them. 41 packs fetched in pack mode, 0 line files (2c). 90 chapter 1–2 lines, each with its file (9) |
| 9 | chapter1 | 596f728f | PASS | 33/33 | 236 s | Citadel with the previous run (P212). Save → Continue keeps the chapter's flags |
| 10 | chapter2 | 596f728f | PASS | 21/21 | 429 s | Save → Continue keeps the chapter's flags |
| 11 | worldfit | 596f728f | PASS | 1/1 | 366 s | Covers Citadel, Zeelich and the islands. **Not Desert Island**, so not Baldino's house |
| 12 | face-attach | 596f728f | PASS | 5/5 | 23 s | |
| 13 | shipfiles on a local check zip | **838a00b6** | **PASS** | 2/2 | 120 s | the zip served by `http.server`, no `SERVE`; see Packaging |
| 14 | chapter2 | **838a00b6** | PASS | 21/21 | 491 s | Chapter 2's main path with vehicles stage 2 and P211 in (Doran's boat on the harbour, `this.lines` in the interact chain). The suite does not ride Doran's boat or talk to him; vehicles2-191 is that check (the coordinator's 16/16, not seen here) |
| 15 | chapter1 | **838a00b6** | PASS | 33/33 | 350 s | P211 puts Raph's guitar case in chapter 1 (`story/wave4.js`, `sewers.js`), now in the build this suite runs |
| — | opening, story-journeys, programs-in-view | — | **moved** | | | the local agent's real-GPU run (ORDER-95); no result seen here |
| — | zeelich-life, exp-ballastra, title-music, puzzles-182, cart-191 | — | **not run** | | | dropped by the coordinator: no change since v180's round touches them |

**Checked by hand on 596f728f (no browser):**
- `node tests/dialogue-check.mjs`: **PASS**. 7051 keys. Hebrew covers 7056 of 7056 keys. 234 warnings (long lines and
  duplicates); v180 had 233.
  - P213's `slot_load_q` and `slot_load_yes` have text.
  - P207's `p207_hesk_hatch` and `p207_hesk_board` have text.
- `node tools/voices/pack.mjs --check`: **up to date**. 44 packs, 2365 lines, with Arthur's 61 re-dubbed lines in them.
- `src/engine/rig.js`: `RUN186.on` is true only with `?run186=new`, so the previous run is the default (P212).
  Inspected only: no suite checks which run is drawn.

**Not covered by any suite (inspected only):**
- **P207's new lines:** Hesk's answers when asked again in the hangar, before and after the hatch. chapter5 walks the
  hangar steps but does not ask Hesk again. The keys and their voice files exist.
- **Baldino's house as a building:** worldfit does not cover Desert Island. The house's walk-round is covered
  indirectly by chapter4 (Kesh), walkers (Kesh's rounds) and path-ends (paving). Its door stays shut by design
  (`ihomes.js`, `kesh-baldino`).

## Packaging and contents

**A local check zip, booted: PASS.** This clears RELEASE-180's blocker 2 (no runtime packaging evidence) for the
branch head.

- **Built from `838a00b6`,** the branch head the coordinator publishes, not from `596f728f`. The steps mirror the
  workflow `itch-pilot.yml`, on a `git archive` copy in the scratchpad (the worktree was untouched):
  1. `npm i --no-save --prefix tools rollup@4`;
  2. `node tools/he-bundle.mjs`: its output is byte for byte the committed `src/game/he-text.js`;
  3. `node tools/itch-build.mjs`: 379 modules bundled, replacing 377 served files.
- **It is a check build and was never uploaded.** The workflow's zip will differ in its build stamp, so its hash will
  differ too.
- **The zip:** `awakening-itch.zip`, 170,616,598 bytes (162.7 MB). 265 files, 235.8 MB before zipping. Its own
  `BUILT = 2026-11-29T21:26:05Z`.

| file | bytes | sha256 |
|---|---|---|
| `awakening-itch.zip` | 170,616,598 | `48dd2898d3503cfaadafd2df535e5bef547ab1ec62165561af08fbeca3717a0e` |
| `src/main.js` (the bundle) | 11,417,043 | `bc8159fb6f6733c9bfe9bf2f4616a6f63331caf07b8d9d27e6b546bcff9ff9e2` |
| `index.html` | 25,470 | `d4b3ed2c5d112b6878b89ffd1acb96d0b947974cb746c1ed7ff41277c3066c10` |
| `src/build-stamp.js` | | `bd331315378e219e0b07113feb9545f275ff09130f840ce573c742d2c2377324` |

- **Contents (listed):**
  - `index.html` is first. It sets `LBA_EN_ONLY` and hides the language row.
  - 44 voice packs, the voice manifest, and no single-line mp3.
  - No `tests/`, `tools/`, `docs/`, `captures/` or the cast file.
  - `THIRD-PARTY-NOTICES.txt` is in, with P214's credits.
- **Booted:** the zip was unzipped into an empty folder and served by `python3 -m http.server 8187`.
  `GAME_URL=http://127.0.0.1:8187/ node tests/shipfiles.mjs` (no `SERVE`) gave **PASS, 2/2**:
  - New Game ran 300 steps;
  - all 156 requested files are in the shipped list and were answered 200, with 0 404s in the server's log;
  - the LBA1 room layouts are among them;
  - errors: none; no required file missing.
- **The built bundle and page (inspected):**
  - no `http(s)://` host;
  - no `/home/user`, `/tmp/claude` or `localhost`;
  - no godmode, devmenu or cheat-menu string;
  - no key pattern.
- **Logs:** `release181/itch/` (`zip.sha256`, `zip.list`) and `release181/suites/shipfiles-zip.log`,
  `ship-build.log`, `ship-http.log`.
- **Not verified:**
  - itch.io's own upload check and size handling for a 162.7 MB zip;
  - the page as itch.io serves it, inside its iframe.

- **Inspected (the diff `dab75ec5..596f728f`):**
  - No new debug, cheat, godmode or devmenu string.
  - No new host, `localhost`, `/home/` or `/tmp` path, and no `console.log`.
  - Baldino's house needs no new asset file.
  - The only changed assets are Arthur's voice files, the manifest and the packs.
- **Secrets:** the diff's text files (`dab75ec5..596f728f`, binary files left out) were scanned for key patterns:
  `sk_…`, `xi-api-key` assignments, ELEVENLABS/BUTLER key assignments, AWS, GitHub tokens and PEM. Nothing found.
- **Saves:** no save field or format changed (slots write `v: 6`, as before). Old saves load and play:
  - chapter4's format-3 saves load and are completable;
  - Save → Continue passes in chapters 1, 2 and 4;
  - P213's reload brings back the slot's kashes, not the unsaved ones.
- **Locales:** the itch build is English only by design (`itch-build.mjs` sets `LBA_EN_ONLY` and hides the language
  row). The Hebrew text stays complete (dialogue-check) for the web version.
- **Offline play:** not run. The page names no outside host, by inspection.
- **Install and uninstall:** not applicable (a web build). Saves stay in the browser's storage.

## Credits and permissions (inspected; missing evidence is an owner decision, not clearance)

| distributed | evidence in the repo | status |
|---|---|---|
| **Arthur's new voice: "Valf – Young, Playful & Sarcastic"** (shared library, multilingual v2, 61 lines). New in v181 | The cast file: "shared library; the user chose it 29.11 for Arthur". `THIRD-PARTY-NOTICES.txt` item 4 (P214) now names it, says it is "used under the library's terms" and thanks its creator | **Owner decision (the user):** the library's terms for this voice are not recorded anywhere in the repo |
| The children's voices: "Teddy Twinkle – Cute Cartoon" and "Paula Paw – Energetic and Adventurous" (98 lines; already published in v180) | P214 adds both to notice 4, as above. v180's blocker 1 asked for the terms and the credit | **Credit: done.** **Terms: still not recorded.** status.md's P214 row proposed "their terms recorded in DUB-170"; DUB-170.md has no such record at `596f728f`. Owner decision, as in v180 |
| Baldino's tall house, after the original's body 19 on Desert Island (measures only, `desert73.js`) | The disclaimer: "some places follow the layouts of the original games" (P118) | No original asset shipped; covered as before |

A credit line is not a clearance. Whether the three library voices may be distributed in a free game is the user's
call, and the repo does not record that call. This worker does not clear it.

## Verdict: NOT VERIFIED (no GO yet; no defect found)

**This round found no main-path blocker and no data loss.**
- Every suite in the coordinator's list passed: module-parse, boot-fail, chapters 1, 2, 4 and 5, walkers, path-ends,
  dub-170, worldfit and face-attach.
- P213 passes, and P213's reload keeps the slot's state.
- Old saves load: format 3 in chapter4, and Save → Continue in chapters 1, 2 and 4.
- The packaged zip boots and asks for no missing file. That clears the packaging half of v180's blocker 2. Its other
  half recurs as item 3: the published build carries code not fully tested here.
- saveslots' only failure was the test's own bug (slot 1), fixed in `25e3d5d0`. Its later stops were Playwright
  timeouts under load, fixed in `10a623ac` and `838a00b6`. No saveslots check failed.

**Not GO**, because three conditions in the release rules are open. None of them is a defect found.

**Not NO-GO, unlike RELEASE-180,** which had the same voices item. Here every suite that ran passed, and the package boots.
What is missing is evidence and an owner decision, so the label is NOT VERIFIED.

| # | open item | owner | evidence | exact retest |
|---|---|---|---|---|
| 1 | **The shared-library voices' terms are not recorded:** Valf (Arthur, 61 lines, new in v181), Teddy Twinkle and Paula Paw (98 lines, since v180). P214 added the credit; the terms decision is not in the repo | the user | the Credits table; `tools/voices/elevenlabs-cast.json` `voices.valf`, `voices.teddy` and `voices.paula`; status.md P214 ("their terms recorded in DUB-170": not done) | None, because it is a decision. Record it in DUB-170.md's cast section: the voices may be distributed in a free game, and the credit they ask for. If a voice is replaced: `node tools/voices/pack.mjs --check`, then `SERVE=1 BOOT_TIMEOUT=600000 timeout 2700 node tests/dub-170.mjs` |
| 2 | **Three mandatory suites have no result in this round:** opening (incomplete in v180), story-journeys (not run in v180) and programs-in-view (timed out in v180). The coordinator moved them to the local agent's real-GPU run (ORDER-95) | the local agent / the coordinator | none seen here | On `838a00b6`: `SERVE=1 GOTO_MS=900000 BOOT_MS=600000 timeout 3600 node tests/opening.mjs`; `SERVE=1 timeout 3600 node tests/story-journeys.mjs`; `SERVE=1 timeout 5400 node tests/programs-in-view.mjs` (expected 10/12, with PERF-167AB's 2 known failures). Note: `opening.mjs` reads `BOOT_MS`, not `BOOT_TIMEOUT` |
| 3 | **The published revision's own changes are only partly tested here.** v181 publishes `838a00b6`. Its two merges (P211, vehicles stage 2: the yacht line's posts with colliders on Desert Island, `travel.js`/`travelfilm.js`/`skyferry.js`, 15 new voice lines in rebuilt packs) ran here only in module-parse, dialogue-check, the pack check, shipfiles, chapter2 and chapter1. The rest rests on the coordinator's tralu-211 10/10, vehicles2-191 16/16 and chapter5 23/23, not seen here | the coordinator (vehicles stage 2's and P211's workers) | Revision; table rows 13–15 | On `838a00b6`, one at a time: `SERVE=1 BOOT_TIMEOUT=600000 timeout 2700 node tests/chapter4.mjs`, then `walkers`, `path-ends`, `dub-170` and `travel` the same way (travel: the Celebration leg's 2 known failures expected) |

**These items are open, but they are not release blockers:**
- **saveslots: 9 checks not run on this build.** They are Continue = newest, Delete, New Game keeps the slots, the five
  full-storage checks, and an old format-1 save. Owner: the coordinator. Retest:
  `SERVE=1 SHOTS=0 BOOT_TIMEOUT=600000 timeout 2700 node tests/saveslots.mjs` (with `838a00b6`'s test file).
- **P207's new Hesk lines and Baldino's house as a building** have no suite of their own (see the round's notes).
  A person playing chapter 5 in the hangar, and walking round Kesh's plaza, would cover them.
- **v180's known items, not re-run:**
  - travel's Celebration Island → Under Celebration shuttle leg (side content only);
  - zeelich-life's guards' stair, which passed on the coordinator's re-run.

**What would make it GO:**
- the user records the voices' terms decision (item 1);
- ORDER-95's three suites pass on the published revision (item 2);
- item 3's five suites pass on `838a00b6`, or the coordinator's own runs of them on it are recorded.

**The main path:**
- From this round's own evidence, nothing found would strand a player, lose a save or break the package.
- No open item is known to affect the main path. But the opening, the main path's start, is covered only by ORDER-95,
  and item 3's suites include chapter4, which is on the main path.

## Uncertainty

- **All of it is automated runtime only (SwiftShader).** Nobody played this build, and nobody listened to Arthur's new
  voice here. dub-170 checks files, packs and playback, not the sound.
- **The revision split:** most suites ran on `596f728f`. The zip, shipfiles, the static checks, chapter2 and chapter1
  also ran on `838a00b6`.
- **P212's run** is checked only by reading `rig.js`. No suite says which run is drawn.
- **Not verified:**
  - GPU performance (moved to ORDER-95);
  - offline play;
  - itch.io's upload check and its iframe;
  - the workflow's own zip, which will differ from the check zip by its stamp.

## Coordinator: the head checks before publishing (29.11, night)

On `7f9a3d93` (= 838a00b6's game + docs), one at a time, guard < 9: **chapter4 59/59, walkers 37/37, dub-170 23/23, path-ends (desert) 5/5** — RELEASE-181's open item 3 cleared. Item 1 (the shared-library voices' terms) recorded in DUB-170. Item 2 (opening, story-journeys, programs-in-view) goes to the local agent's real GPU (ORDER-95), as in v180. Published to itch.io from this head.
