# RELEASE-182: the v182 test round (itch.io)

Run by the coordinator, 30.11.2026, to unblock the main tester (stuck in chapter 14, P218). The user approved v182
"after a test round", then asked for the local agent's work to go in too (P219). All results are **automated runtime
only (SwiftShader)**: headless Chromium, `SERVE=1`, on a shared 4-core machine. Nobody played this build, and no GPU
numbers are claimed.

## Revision

- **Tested: `bdb07e6b`**, a `git archive` copy of the branch head when the round started (scratchpad `release182/build`).
- **Published from the branch head**, which adds only docs and `tests/stuck218.mjs`'s third part (8787123c; run on the
  main checkout, below) on top of `bdb07e6b`.

## What is new since v181 (`1493a09b`)

- **P218, the tester's stuck (STUCK-218, 414abaa3):**
  - the network chapter's opening talk (Baldino's plan) is played again when he talks to Baldino, if a load or a
    closed game cut it short (it left `c10_started` unset: no relay, no pulse, no Hesk);
  - Oku's old mill: the small-key door fires from its own floor only, not from the stair-stones over it.
- **The local agent's work (P219):** CHARS-SOFT in its gentle form (approved 29.11); ORDER-93's light garment details on
  42 looks (+0.77 % triangles, the same draws and programs) and Hesk as a Rabbibunny pilot (P208); ORDER-90's controller
  work (connect/lost pause, pad rebinding, the pad's drawing and test strip, vibration off by default); ORDER-91's
  Principal Island step 2, **off** (`?principal68=1`).
- **Built off by default, waiting on the user (no change to play):** CHAR-SHARP (`?charsharp=1|2`), CLUTTER-203
  (`?clutter203=1`), ISLES-204 (`?isles204=1`), WET-205 (`?wet205=1`), OPENING-FRAME (`?opening=frame`; its new music
  cue and one new dubbed line ship but play only with the switch).

## Results

| Suite | Result |
|---|---|
| module-parse | PASS |
| dialogue-check | PASS (Hebrew for every key) |
| stuck218 (parts 1–2, in the round) | 6/6 |
| stuck218 (with part 3, the tester's own way: braked, the door open, the stones by input, the relay) | 7/7 on the main checkout; the same part FAILS with the door fix taken out (into the mill from the stones) |
| chapter10 (with the brake-and-stones playthrough) | 33/33 |
| exp-balances (the expanded campaign into chapter 14) | 37/37 |
| chapter1 / chapter2 / chapter4 / chapter5 | 33/33 · 21/21 · 59/59 · 23/23 |
| walkers / face-attach / worldfit / path-ends | 37/37 · 5/5 · PASS · 5/5 |
| dub-170 | 23/23 |
| exp-ballastra / zeelich-life | 36/36 · 44/44 |
| puzzles-182 / cart-191 | 20/20 · 12/12 |
| menus / ui-p92 | 40/40 · 29/29 (second run; the first timed out loading the page under load 11) |
| title-music | 7/7 (second run; the first missed one timing check by 0.3 s under load) |
| saveslots (SHOTS=0) | 26/26 |
| boot-fail | 5/5 |
| opening (the default cut) | 51/51 (second run; the first timed out loading the page under load 11) |
| the itch zip (`tools/itch-build.mjs`, then `tests/shipfiles.mjs` against the unzipped folder) | 268 files, 165.3 MB zipped; 2/2 |

- The first ship-build failed in the round's copy only: `tools/node_modules` (rollup) is not in git; linked from the
  main checkout, the build passed. The workflow installs rollup itself.

## Not run

- opening-tutorial, the full saveslots with pictures, the expanded campaign's other chapters' suites, travel.mjs; no
  real GPU, no hand play.
