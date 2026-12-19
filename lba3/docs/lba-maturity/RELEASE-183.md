# RELEASE-183: the v183 test round (itch.io)

Run by the coordinator, 30.11.2026, on the main checkout (the disk could not hold another copy). All results are
**automated runtime only (SwiftShader)**: headless Chromium, `SERVE=1`. Nobody played this build; no GPU numbers.

## Revision
- The round started on `7e68041d`; during it two fixes for players were added and tested on their own, then the
  suites that cover them rerun on `f0317c32`: STUCK-230 (the old sewers' island steps: `tests/sewer-steps.mjs` 5/5) and
  STUCK-237 (Mira and the valve room: `tests/stuck237.mjs` 3/3, `tests/chapter10.mjs` 33/33 rerun).
- Published from the branch head (docs and records on top of `f0317c32`).

## New since v182
- The user's approvals of 30.11 as defaults: the clutter pass (+ the second cuts), each isle's weather and Ballastra's
  hours, the wet ground's puddles, the notebook-framed opening, CHAR-SHARP level 1, the Dino-Fly's played flight, the
  two new puzzles (Doran asleep on the rope, Brosk's cool water), the 13 people's colours, the mysterious music.
- DUB-ALL: every spoken line dubbed (3,923); Voice Style English / Twinsunian (Classic removed).
- The controller: vibration on, LT tap = the map from the start, only Menu leaves the pad page; H/M open the map
  from the start.
- Fixes for players: STUCK-230 (the sewers' steps), STUCK-237 (the valve room).
- Built but OFF: PUZZLES / the rest behind their switches as listed in status.md.

## Results
| Suite | Result |
|---|---|
| module-parse, dialogue-check | PASS |
| boot-fail / title-music / dub-all / dub-170 | 5/5 · 8/8 · 3/3 · 24/24 |
| stuck218 / stuck237 / sewer-steps | 7/7 · 3/3 · 5/5 |
| dinofly206 / puzzles205 (3rd run) / puzzles-182 | 19/19 · 29/29 · 20/20 |
| chapter1 / chapter2 / chapter4 (2nd run) / chapter5 / chapter10 (2nd run) / exp-balances | 33 · 21 · 60 · 24 · 33 · 37 |
| isles204 / worldfit / exp-ballastra (2nd run) / zeelich-life | 13 · PASS · 36 · 44 |
| walkers / face-attach / path-ends / cart-191 | 38 · 5 · 5 · 12 |
| menus / ui-p92 (2nd run) / saveslots (SHOTS=0) / opening | 40 · 29 · 26 · 56 |
| the itch zip (`itch-build.mjs`, `shipfiles.mjs` on the unzipped folder) | 2/2 |

First runs that ended without a verdict (timeouts or page loads under load 14–22, a memory kill): puzzles205 (×2),
exp-ballastra (run 3 too), chapter4, ui-p92 — none had a failed check; each passed when rerun on a quieter machine.

## Not run
opening-tutorial, travel.mjs, the full saveslots with pictures, controls.mjs; no real GPU, no hand play.
