# RELEASE-187: the v187 test round (itch.io), 1.12.2026 morning

The night's work (the user: "night mode, 3 agents, publish a new version in the morning"; "everything is approved, just
do it"). All results are **automated runtime only (SwiftShader)**: headless Chromium, `SERVE=1`, on a shared 4-core
machine, in three to six lanes at once. Nobody played this build, and no GPU numbers are claimed.

## Revision

- Tested: `88e0e89f`, then `3f24b240` (one release-round fix, below) for the reruns, the clean menus run and the zip.

## What is new since v186 (`34e4e7e7`)

On by default (each with its `?…=old` escape):
- **P258** the core's bleed-valve hint after 10 s and plainer; Vesk's choice worded clearly (the main tester).
- **P259 VESK-CELL** a visit to Vesk's cell on Zeelich after the ending (13 dubbed lines, both branches).
- **MENU-BTN** the ≡ menu button in the play HUD, leaving fullscreen pauses, one tip ("I'm stuck" dropped).
- **DINOFLY-STUCK + STUCK-SWEEP** (P234/P242) the Dino-Fly's outline fitted, the yard boulder moved, the well's tick
  gives way, a garden notch closed, a last-resort hop out of hollows.
- **HEARTS-243** (P243, Peto) hearts toward LBA2's feel; Gentle gives more and heals out of fights; hearts between boss
  phases.
- **WORLD-SENSE** (P229/P233) 41 sign boards no longer walk-through; Chez Luc's jukebox against the wall and playable.
- **POPIN-240** (P240) people appear out of sight or fade in (0.3 s); one rule for "seen".
- **HAMALAYI-238 / ASYLUM-239** the Hamalayi lift usable after chapter 6; Peto's asylum wall walk has an edge again.
- **LIFTCAM-244** (P244) the camera eases back after a lift ride instead of jumping.
- **The well lid in two halves** (P232).

Built, **off** (waiting on the user's eye, pictures sent): LAMP-252 (`?lamp252=1`), PUZZLES-206A (`?puzzles206=1`),
PUZZLES-207 (`?puzzles207=1`), SEWERS-231 (`?sewers231=1`), SETUP-248 (`?setup248=1`).

## Release-round fix

- `3f24b240`: the island signposts' board collider centred on the post and as deep as it. WORLD-SENSE's board box left
  the post's cylinder 4 cm proud of its back face; `tests/dinofly-stuck.mjs` A3 caught Twinsen held there by the
  Dino-Fly.

## Results

| Suite | Result |
|---|---|
| module-parse · dialogue-check | PASS · PASS |
| chapter1 / chapter2 / chapter9 / chapter10 | 34/34 · 21/21 · 24/24 · 33/33 |
| chapter3 | 57/59 (two known, below) |
| prologue | 25/26 (the town well's look: pre-existing, fails the same before tonight) |
| well-71 | 30/30 (second run; the first missed the recess thought once) |
| vesk / vesk-cell / epilogue-home | 12/12 · 14/14 · 12/12 |
| menus | 54/54 run alone on `3f24b240` (in the lanes it stalled 3 times at the pause → Settings click under concurrent suites; before the last merge it passed alone too) |
| opening-tutorial | 48/48 (second run; the first timed out under load) |
| setup248 / puzzles206 / puzzles207 / sewers231 / sewers / sewer-steps | 35/35 · 33/33 · 26/26 · 35/35 · 32/32 · 5/5 |
| dinofly-stuck | 10/11 (A3: not held — `hold 0` — but 8.0 of 8.3 m: the test's line now meets the lighthouse signpost's solid board) |
| dinofly206 / hearts243 / world-sense / walkers / music / lamp-fade | 19/19 · 19/19 · 15/15 · 38/38 · 26/26 · 4/4 |
| lifts-69 (SHOTS=0) / hamalayi-238 / asylum-239 / liftcam244 / stuck237 | 24/24 · 20/20 · 31/31 · 28/28 · 3/3 |
| ui-p92 | 28/29 (B1: the Hebrew prompt by the tap read "Talk": a resident stood in reach) |
| pause-anywhere / saveslots (SHOTS=0) / boot-fail | 5/5 · 26/26 · 5/5 |
| the itch zip (`tools/itch-build.mjs`, `tests/shipfiles.mjs` on the unzipped folder) | 290 files, 231.7 MB zipped; 2/2 |

## Known, not blocking

- chapter3: "the cock turned in a knock kicks back" now turns it (the last act gets easier; no stuck); passed at 56/56
  before the night's later merges; to bisect.
- chapter3: HEARTS-243's valve heart sometimes lands touching a solid (passed in the first run).
- dinofly-stuck A3 and ui-p92 B1 as above.

## Not run

- popin240 (55 min), stuck-sweep (whole game), the playthrough chain, travel, the expanded campaign's other suites; no
  real GPU, no hand play.
