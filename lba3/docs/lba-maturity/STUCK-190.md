# STUCK-190: the pilot tester's stuck points, fixed game-wide by kind

Branch `stuck190`, base `6669741a` (P189: the jar fills along the whole oasis rim). The source: status rows P162, P181f,
P182, P189 and `PUZZLES-182.md`. A pilot tester played chapters 1–5 (about 6 hours). Each of his stuck points is a kind
of problem, and each kind was looked for in the whole game: all chapters, the expansion (Ballastra, the House of
Balances) and the postgame. The puzzles are unchanged; only reach, hints, how-to lines and markers changed.

**Evidence labels.** *Code-only* means read and changed in the source, not played. *Automated runtime* means a
headless Chromium (SwiftShader) bot ran it. Nobody played these changes.

**Method (pattern A).** All 339 `consider(` calls in `src/game/story/*.js` were listed with their radius and the thing
they stand for, plus the expansion's data-driven `at(p, …)` spots (`p.r ?? 1.0`). The candidates — a point radius at
or below about 2.5 m in front of what looked like a long or large thing (a counter, a wall carving, a trough, a rim, a
pipe) — were measured against the thing's size in its builder file (about a dozen, listed below as "measured"). The
rest were judged from their names and kinds, not measured (listed as "judged"). Things that are point-sized (a valve, a lever, a dial, a gauge, a box, a door
handle, a crate) were left alone: P162 already lets a faced thing answer 0.5 m past its reach (`main.js` REACH_MORE).

**The pattern used.** `src/game/story/edgereach.js` (new, pure functions): `segPoint`, `alongPoint` (a segment through a
centre, turned like three.js `rotation.y`) and `ringPoint`. Like the jar fix, each trigger keeps its old point and adds
the edge point nearest Twinsen with the same `kind`. `findInteractable` then ranks them, so there is still one prompt and
the nearest wins. The old point is kept so the objective's star (`goalPick`, 1 m) still matches.

## A. Actions that worked only at one exact spot

| Found | Where (file, chapter) | Changed |
|---|---|---|
| Brosk's jar: only within 2.2 m of one spot on the oasis rim | `story/steam.js` c5fill, ch5 | already fixed by the coordinator (P189): the pattern copied below |
| The spaceport ticket counters: 4.2 m (Citadel) and 3.8 m (Zeelich) long, one point 0.85 m in front of the middle, reach 1.0 m. Standing at either end of the counter gave no prompt | `story/islands.js` termCounter; both terminals, from ch2 (main path: tickets) | the counter's front answers along its length (`alongPoint`, ±1.8 / ±1.6 m) |
| Chapter 4's temple relief: 6.8 m wide on its dais, one point in the middle, reach 2.2 m. In front of either end: nothing (main path: c4carve) | `story/dig.js`, ch4; the later re-read in `story/desertlife.js` | along its width (±2.8 m, reach 1.9 m) |
| The Wannie carving band in the celestial temple: 6.8 m long, one point at its middle, reach 2.4 m | `story/liftbelow.js` zo_murals (Under Celebration, from ch4) | along its length (±3.0 m, reach 2.0 m) |
| The desert corral's water troughs: 3.2 m long, the lance filled only near the middle (within 2.15 m of the centre) | `story/kit2.js` waterNear, `desertold.js` (the trough record gains `ry`, `len`) | along the trough's length; the old centre test kept |
| The pump room's copper pipe (the chapter 2 clue: "felt by hand, seen along its run"): it runs 4.5 m along the wall at hand height, but was felt only at its elbow (reach 1.05 m) | `story/pumpline.js` ct_feel, ch2 (main path) | felt anywhere along its first 2.15 m (before the pier); the hand goes to the nearest point (`touch` at that x) |
| The ticket counter's form-signing (chapter 2): the hand went to the counter's middle | `story/chapter1.js` signForm | he signs at the part of the counter in front of him |
| The lighthouse signal dials (P181f), played in chapter 3 (`c2dial`, reach 0.45 m) had less reach than chapter 14's (`c10dial`, 0.65 m), which FIXES-28-11 tested | `story/chapter2.js`, ch3 | the same reach as chapter 14's (`s.r + 0.2`) |
| Checked, already along the edge: the sea for the lance (8-point ring scan), the Hamalayi vent for the heat flask (its rim), the ships' hull (distance to the hull), the oasis (P189) | `kit2.js`, `kit2b.js`, `chapter1.js`, `evacuation.js` | none |
| Measured, short enough with P162's faced reach: the house pump trough (1.2 m), the Hamalayi yard trough (1.8 m), the cave pool (r 0.6), the pump room's two old pipes (felt on their risers; their runs are 1.6 m and 2.35 m up), the lighthouse dials (0.45 m spots) | `townlife.js`, `hamalayi.js`, `hometap.js`, `pumproom.js`, `interiors.js` | none |
| Judged by name, not measured: the glider (2.4 m), the well (2.6 m), the lift deck (2.3 m), the cistern (2.6 m); every valve, lever, dial, gauge, crate and box; the expansion's `at()` spots (taps, gauges, levers, cranks, plates, boards) | many | none (not proven) |
| Not checked one by one: the room searches (`g.room.searches`, 18 builders, radius per spot). Most are furniture fronts with r 1.2–1.6 m | `prologue.js` roomsearch | left for a later pass (marked for the coordinator) |

## B. Puzzles with no second, plainer hint

The checklist is `PUZZLES.md` (73 main-route rows, 17 optional, the expansion). **Read in the source:** main rows 13–14
(diagram, lob), 18, 25 (lighthouse), 26 (wind-pump), 29 (test stand), 30 (keypad), 31 (temple discs), 33 (condenser),
34 (hangar), 37, 40 (rope lift), 41, 44 (vent ring), 48 (culvert), 52 (isolator), 53, 63 (Mira's valves), 64, 66,
69 (galleries), 70, 72; optional O12 (Jaspa), O16 (quiet channel), O13 (Tali, P182), the boat (P182), the cellar (P182);
the expansion's Ballastra and Balances nudges. **Not checked one by one:** the other main rows (mostly people, fetches,
fights and short "find and hit" steps with a star) and optional O1–O11, O14, O15, O17. Of those read, most already had a
ladder: a first
line, a wrong-try line that says what to do (the test stand, the rope lift, the culvert, the code box, the valve room's
kick: "start on the green", "wait for the rest", "the fourth knock"), and a timed nudge (`ChapterBase.nudge`, HINTS-LESS)
that nearly says it (the well lid, the bell, the condenser hall, the vent's ring, the galleries' mirror, the core,
the gorge tree, Ballastra's latch / bypass / pawl, the Cradles). The quiet channel's knock and Jaspa's stones escalate in
the characters' own lines. The gaps found and filled (toasts in the player's first person; no saved flags, only
session counters and the existing ones):

| Found | Where (file, chapter) | Changed |
|---|---|---|
| The lighthouse signal (Zoé): every wrong try gave the same two lines | `story/chapter2.js` c2mic, ch3 | from the second wrong try: "Three dials, three words. The first dial the sun, the next the wave, the last the star." |
| The dig gate's keypad: the second and later wrong codes only said "Wrong code" | `story/dig.js` enterCode, ch4 | "The last page of Ilka's notebook has it: 4 · 1 · 7" (or, without the notebook: where it is) |
| The temple door's discs: after the first cold disc, only "cold" toasts; Ilka's plainer word only if you talk to her | `story/dig.js` coldHit, ch4 | from the third cold disc, after the usual "cold" / "shut again" toast: "Only the discs with crystals on them. Leave the bare ones." |
| The hangar's roof hatch (two red ball switches on the gantry): no hint at all | `story/steam.js` update, ch5 | a nudge at 50 s (the ball reaches it), a second at 120 s (the switch over the glider) |
| Mira's valve room, the campaign's one combination puzzle: one hint ("each gauge on the green mark") | `story/network.js` update, ch14 | a nudge at 60 s (each valve lifts two needles; shut one that feeds the high one), a third at 150 s (the fourth only floods the fortress: leave it, open the other three); silent once the gauges read right (the expansion's relay trim) |
| Tali's game 3, Arthur's boat race, the cellar boards, the tins | P182 | already done by PUZZLES-182 |

## C. Tools and items that did not say how to use them

The inventory shows the first line of a description; each usable item's description now starts with how
(**existing `itd_*` lines edited**, EN and HE, as PUZZLES-182 did with `itd_line`; they are item descriptions, not
dialogue): `itd_blowgun`, `itd_blowtron`, `itd_laser`, `itd_glove`, `itd_lightning`, `itd_protect`, `itd_penguin`,
`itd_conch`, `itd_lantern` (`text/arsenal.js`), `itd_jar`, `itd_shovel` (`text/ch5.js`), `itd_lance` (`text/kit2.js`),
`itd_fork`, `itd_heatflask` (`text/kit2b.js`), `itd_w5_lance_t`, `itd_w5_flask_t` (`text/wave5.js`). Already how-first:
the ball, the pocket set, the line, the hop-pack (both), the bucket. Also edited: `itd_holomap` (`text/common.js`):
"Open it with the map key." first. Passive items (honey, clovers, the medallion) and
quest items need none.

| Found | Where | Changed |
|---|---|---|
| (`Arsenal.gain` now always passes a `then` to the found box, so the box opens at once in play rather than a frame later. Every caller was read: the conch, protection and lightning give at the end of their talk with nothing after; the stalls give in the shop state, where the box waits as before.) | `story/arsenal.js` | code-only |
| Usage toasts existed for the pocket set, lance, fork, line, heat flask, glove, hop-pack, sword, pulse tool; none for the blowgun, blowtron, laser, lightning, protection, conch, lantern, penguins | `story/arsenal.js` gain (the one place these are given), `shops.js` and `wave8.js` (penguins without a found box) | `Arsenal.howOnce(id)`: a how-to toast once a game, after the found box (saved `p190_how_<id>`) |
| Brosk's jar and shovel (ch5): no line about where or how | `story/steam.js` | a how toast after each found box: the jar fills anywhere along the oasis's edge |

## D. Collectibles seen before they can be reached

| Found | Where (file, chapter) | Changed |
|---|---|---|
| Dark nooks (the cellar from ch1, the Wannie mine, the gallery): "Too dark to see in there. Something glints." | `story/arsenal.js` a_nook | once: "A light would show it. Pippa sells lanterns at her stall."; with a lantern owned but out: light it first |
| The desert niche's warm crust before the fork; the sleeping crystal after it | `story/kit2b.js` | once: "Something that makes crystal ring might."; with the fork: "Maybe it wakes this too." |
| The gallery's stuck crystal wheel | `story/kit2b.js` | once without the fork ("Another day"); with it: the fork's ring |
| The frozen monks' chest before the heat flask | `story/kit2b.js` | once: "I have nothing that carries heat. Not yet." |
| The cloud canal's rings and crate before the Esmer line | `story/kit2b.js` e2b_sign | once: someone round here must sell the gear |
| Baldino's lilac tins, his test step | P182 | already done |
| Not looked at: singing crystals and clover leaves placed on ledges or in high places (their positions were not read) | | **open** |
| Checked: the satchel ledge (reachable with a jump, its line says so), the locked doors of KEYS-CLOVER (each lock's tag says where its key is), the harbour bell (its nudge) | | none |

Saved flags: `p190_darkBuy`, `p190_nY_<crust, wheel, chest, canal>`.

## E. Breakables that did not say what breaks them

| Found | Where (file, chapter) | Changed |
|---|---|---|
| The bricked arch below Lhar: "It might give to a good kick", but the kick prompt shows only in Aggressive mode, and any blow works | `story/wave8.js` w8c_arch | once after the look: "A blow will do it: {attack} to hit it, or Aggressive and {E} to kick" |
| Ballastra's seized bypass ("It needs a knock, not a hand") and Dunn's swollen door | `story/ballastra.js` | the same toast, once each |
| The spill chain ("That chain wants an edge") | `story/ballastra.js` | once: "A blade will part it: the sword" |
| Checked: the cellar boards (P182), the well lid (its kick nudge), the frozen mooring rope ("The sword will"), the zeelife crate (the ball, said) | | none |

Saved flags: `p190_br_<arch, bypass, dunn, chain>`.

## F. Objective markers

| Found | Where | Changed |
|---|---|---|
| Chapter 4, after the seals: inside the temple the star stayed on the temple's door outside, not the relief to read | `story/dig.js` markers | inside the temple the star is on the relief |
| Checked: the jar's star (the oasis rim: still a working spot), the keypad, the seals' carvings, the condenser hall, the valve room's door, the lighthouse | | none |
| The hangar hatch's star stays on the hall's door; a star on the switch would answer the "which switch" question | `story/steam.js` | **left for the user to decide** |

## New text, shared files, save compatibility

- All new lines: `src/game/text/stuck190.js` (keys `p190_*`), Hebrew in `text/he/stuck190.js`; `he-text.js` regenerated
  with `node tools/he-bundle.mjs`. No chapter 1–4 dialogue line changed. Edited existing lines: the `itd_*` list above.
- **Shared/world files touched:** `src/game/he-text.js` (generated), `src/game/desertold.js` (the trough record gains
  `ry`, `len`; nothing else). No edit to `main.js`, `story/index.js`, `story/base.js`, `inventory.js` or `found.js`.
- **Saves (code-only):** only new flags (listed above, and `p190_how_*`). An old save has none: every hint and toast
  appears as for a new player; a tool owned before still has its description.

## Tests

- `node tests/dialogue-check.mjs`: **PASS**. Baseline 6674 keys, 233 warnings; now 6707 keys, 233 warnings, Hebrew 100%.
- `node --check` on every touched file; the edge helper checked by hand in node (segment ends, a turned segment, a ring).
- Browser suites (the standing rule: at most two, once each, SERVE=1; automated runtime only):
  - `SERVE=1 node tests/puzzles-182.mjs`: **20 passed, 0 failed** (all four parts in one run; the c3b flake did not
    recur). It ran on commit `a203ece9`. The review fixes in `eefd5032` (the copper pipe, the form's signing spot, the
    valves hint's silence, the discs' toast, the holomap line) came during and after that run and are outside its parts.
  - `SERVE=1 node tests/chapter5.mjs`: **23 passed, 0 failed**, VERDICT PASS, on `eefd5032` (covers steam.js: the jar,
    the shovel, the hangar).
- **Not run (cover changed code):** `tests/equip2.mjs` (lance), `tests/equip2b.mjs` (fork, flask, niche, wheel, chest),
  `tests/arsenal.mjs` (nooks, gain), `tests/chapter4.mjs` / `digtest` (keypad, discs, relief), `tests/chapter10.mjs`
  (valves), `tests/exp-ballastra.mjs` (bypass, door, chain), `tests/wave8.mjs` (arch), `tests/reach-approach.mjs`
  (the dials), the spaceport suites (counter, the form's signing), `tests/chapter1.mjs` / segment 05 (the copper pipe). The new toasts add no dialogue steps; a suite that reads the toast log
  for an exact count could see one more toast.

## Left for the user

1. The hangar hatch's star (F, above).
2. The room searches were not measured one by one (A).
3. New toasts are text only (no voice), like every toast.
