# HEAD-613: work stops whose head stays in the thing (GAR-613's open held clips)

Evidence: Automated runtime only (SwiftShader). No play, no visual review in a real browser.

## Cause

GAR-613's head layer lifts the neck and head up to a cap. At these stops the head, snout, ear or trunk is still in the
thing once the pose is in, because the stop is placed wrong: the person stands square in front of a counter's high part,
a well frame's post or a stall's front. The cap was not the problem.

## Change

`src/game/head613.js`: `HEAD613` (`?head613=old` turns it off) and a table of per-stop changes in the stop's own frame:
`b` m back, `s` m to the right, `t` rad turned. `walkers.js setRound` applies them after the arm's-length spot
(`workSpot`), so every round resident (Citadel, rooms, port, Zeelich street) is covered by one hook. Bodies, sizes, heads,
hair, props and story givers are unchanged.

`tests/gar613.mjs`: `HEAD613=old` runs with `?head613=old` (shots get `-old`); `SEARCH=1` tries changes, smallest first
(back 0-0.6 m, aside up to 0.45 m, turn up to 0.5 rad, the place free and level), and prints a `SEARCH` line per held
case with the first change that takes the head out, keeps the working hand within 5 cm (or no worse than before) and
does not stand the pose down. The table's values come from that search.

## Sweep before any change (no-air's 33 states, every area, `?head613` not yet in)

333 cases; held clips (deeper than 2 cm from 1 s into the pose): 54, the same count GAR-613 reported. The list is in the
run log; the worst: obsv Yorna (mark, network state) 106.5 cm, il_zett 100.7, mrbazoo baz_till 96.8, zr_fennick fen_box
91.6, gurt_ship 82.0, pf_miner2 m2_mine 71.5, brix_warm 67.5, rollo_ask 61.2, then the Mosquibee hive keepers (54-58).

## Table (state 0, the dry town; targeted run, both ways)

| Who | Stop | Held depth before → after (cm) | Done / kept / ask |
|---|---|---|---|
| Mr Bazoo (councilC) | baz_till (tinker at the till) | 96.8 → 0.0 | Done: 0.3 m along the counter. Hand 0.8 → 0.4 cm. Way-in peak 96.8 → 41.9 |
| Rollo (desertTrader) | rollo_ask (tinker at the ticket counter) | 61.2 → 0.0 | Done: turned 0.25 rad. Hand 0.8 → 1.0 cm. Way-in peak 61.2 → 72.9 for about half a second before the lift is in (see below) |
| Dot (pim) | dot_peer (touchWater at the well) | 44.0 → 0.0 | Done: 0.15 m aside, turned 0.5 rad, beside the frame's post. Hand 0.5 → 0.2 cm |
| Yarra (nara_b) | yar_stall (kneelWork at the stall) | 41.6 → 0.0 | Done: 0.1 m back. Hand 1.1 → 1.2 cm |
| Tavi (farmerB_b) | tavi_shelf (reachHigh) | 14.4 → 0.6 | Done: 0.1 m back, turned 0.25. Hand gap was already 40 cm before (38.7 now): the hand misses the shelf both ways |
| Fennick (farmerC_b) | fen_box (kneelWork) | 91.6 → 91.6 | Kept. No change within 0.6 m / 0.5 rad clears it: ask the user (the box is under a low roof; move the box or the stop to another box) |
| Gurt (hesk_g) | gurt_ship (reach at the hull) | 82.0 → 82.0 | Kept. Lean 0: the trunk is in the hull at rest. No change clears it with the hand still on the hull: ask the user (a higher check point on the hull, or a model change) |
| Brix (desertTrader) | brix_warm (hands to the heat post) | 67.5 → 67.5 | Kept. The ear is in the shop's awning wherever the post is in reach: ask the user (move the heat post out from under the awning: town.js, not mine) |
| Mr Bazoo | baz_back (reach) | 39.2 → 39.2 | Kept: no change clears it |
| Marda (yorna) | marda_warm (hands to the heat post) | 35.5 → 35.5 | Kept: ear in the quay house's wall/eave; hands 35.7 cm off the post both ways. Ask: the post's place |
| Mr Bazoo | baz_goods / baz_pack / baz_crates (setDown) | 31.5 / 31.4 / 29.5 → same | Kept: the setDown pose's hands are 40-45 cm off in both ways; a stop change does not help. Needs the setDown target fixed (mechanics owner) |

Targeted run counts (state 0, these nine people, 23 cases): held clips 13 → 8; head clips on any frame 18 → 16.

## Not done

- The other areas' held clips (islands: il_zett, pf_miner2, Under-gas, Old Watch, celebration, lift dock; desert; Hamalayi;
  placed story marks such as Yorna at the observatory and Nell; Mosquibee, which is another agent's) are not changed. A
  search run over states 0, 5, 7, 9, 12, 14 and 30 was stopped by its time limit before writing results, and the
  coordinator then asked to stop test runs. `SEARCH=1` with `STATES=5` and an `ONLY` on those people gives their candidates.
- Placed marks and cast rounds do not go through `setRound`; a fix there needs its own hook (story/index.js placement,
  roomlife.js castStops, story/isleslife.js spotIn).
- No full sweep after the change, no stuck-sweep for Dot's moved stop (0.15 m aside at the well, a place the hero walks),
  no dialogue-check: stopped by the coordinator to save credits.
- Rollo's way-in peak (72.9 cm for about 0.5 s, then 0) is deeper than before (61.2 cm the whole time). Kept, because the
  held depth goes to 0, but the gar613 check "no case deeper on the way in" would list it.

## Pictures

`captures/head613/sheet.jpg`: the worst ten, before (`?head613=old`) left, after right; each pair also as
`captures/head613/<who>-<stop>[-old].jpg`. Looked at: all ten pairs. The interior shots (baz_till, baz_back, rollo_ask,
tavi_shelf) have the camera inside a wall and show little; Dot, Yarra, Fennick, Gurt, Brix and Marda are readable.

## Repeat

`HEAD613=old` and default: `STATES=0 SERVE=1 GAR=0 AREAS=zeelich,hamalayi,bazoo,ticket,tavern,terminal
ONLY='^well/.*/(mrbazoo|zr_fennick|gurt|brix|rollo|dot|zr_yarra|marda|tavi)$' node tests/gar613.mjs`.

## Part 2 (registry 323, v237): the props moved, not the people

Switch `?head613b=old` (`HEAD613B` in head613.js; on by default). Bodies, sizes, heads and story-giver spots are unchanged.
Evidence: automated runtime only (SwiftShader).

| Person, stop | Cause | Prop old → new (world x, z) | Stop old → new | Held cm before → after |
|---|---|---|---|---|
| Fennick, fen_box | Head and trunk in the watch house's wall and plinth (not a roof) | Heat box (13.56, -10.15) local, on the wall → (14.65, -11.4), free-standing in the yard: two teal housings with a copper bridge, gauge and lamp; pipe rerouted, collider moved (zeelife.js `HEATBOX`) | (2413.88, -10.10) → (2415.4, -11.4) | 91.6 → 0 |
| Gurt, gurt_ship | Trunk in the shuttle's hull at its widest (3.55 m at 1.7-1.9 m up) | The shuttle stays; his work spot goes round it to r 4.45, turned 0.4 rad (roomlife.js `GURT613B`) | (7.37, 38.43, a 5.442) → (7.82, 38.04, a 5.842) | 82.0 → 0 |
| Brix, brix_warm | Ear in the shop's awning | Shop heat post 0.45 → 1.15 m from the wall: (-33.25, 0.35) → (-33.95, 0.35) (town.js `HEAT613B`) | (-33.25, 1.25) → (-34.67, -0.21) | 67.5 → 0 |
| Marda, marda_warm | Ear in the quay house's eave; hands 34.8 cm off | Quay house (wing2) heat post 0.45 → 1.1 m: (-100.55, 31.25) → (-100.55, 31.9) | (-101.42, 31.48) → (-100.42, 32.76); Felix's felix_warm shares it | 35.5 → 0 (hands 0.1 cm) |

Both heat-post paths (kit `heatPost` and `?props138b=old`) take the new spot; the collider (cyl r 0.2) uses the post's x, z;
still 13 posts, the gem spot kept. Hand gaps after: Fennick 0.8, Gurt 2.3, Brix 4.4, Marda 0.1 cm. Fennick has a 16.1 cm
peak on the way in (frame 15, the guard lifts it to 0); it was 133.6.

Runs (one at a time):
- `HEAD613B=old STATES=0 SERVE=1 GAR=0 AREAS=zeelich,terminal ONLY='^well/.*/(zr_fennick|gurt|brix|marda|felix)$' SWEEP_OUT=before.json node tests/gar613.mjs`: FAIL (4 held: 91.6, 82.0, 67.5, 35.5).
- The same without `HEAD613B`, `BASE=before.json`: PASS 3/3; fixed brix_warm, marda_warm, gurt_ship (fen_box held 0 too).
- `SERVE=1 ATS='citadel:-34.67,-0.21,2.72;citadel:-100.42,32.76,2.30;citadel:7.82,38.04,2.45;zeelich:2415.4,-11.4,6.0' MAXR=10 node tests/stuck-sweep.mjs`
  (`ATS`, new: several patches in one run): 913 / 658 / 782 / 985 cells, 0 trapped. One new 58° notch at citadel
  (8.76, 47.07), between two cargo crates near gurt_cargo that this change does not touch (source only: no collider moved
  there); open for the building owner. The 74° and 72° notches by the shop and quay are listed, not judged, and are not the posts.

Pictures (deviceScaleFactor 2, same camera; `-old` = `?head613b=old`): `captures/head613b/<who>-<stop>[-old].jpg`.
The skiff pictures `ballastra-skiffs*`/`knartas-skiffs*` show the VEHICLES-141 paint fix below (their `-old` shots were
taken on the build before it).

Skiff paint (VEHICLES-141, `?vehicles141=old`): `paint141` only scaled the red strake, so the kit Ballastra and Knartas
skiffs showed as bare wood. It now blends the hull's wood vertices toward the boat's colour (`HULL141` 0.9, shading kept
by each vertex's lightness), Knartas below the gunwale (keepAbove 0.8). Ballastra keeps its colour per hull; Knartas: red,
teal, ochre, purple again. No model swapped.

Not done: no full gar613 or stuck-sweep; no place-scan entry for the shop post's new spot; no play test.

## Part 3: HEAD-SPREAD (registry 357, `?headspread=old`)

The stops parts 1-2 left open, the worst ones never scanned, and the placement paths that never passed `setRound`.
Evidence: automated runtime only (SwiftShader). No play, no visual review in a real browser.

**Change.** `src/game/head613.js`: `HEADSPREAD` (on by default; `?headspread=old` gives back part 2's behaviour), a second
table `SPREAD` in the same frame as FIX (`b` back, `s` right, `t` turned; on a stop FIX has, it comes after FIX's change),
and two hooks for the paths that skip `setRound`: `headSpot(who, key, s, ok)` (`roomlife.js` castStops and
StoryRounds.stops, `story/isleslife.js` and `story/hamlife.js` spotIn; `ok` is the path's own test of a place, a moved
place that fails it is not taken) and `headMark(who, p, chapter)` (`story/index.js` refreshCast: a moved copy of the
chapter's place, keyed `who@chapter:anim` near a point; the table `MARKS` is empty: no mark was fixed). No body, size,
head, hair, prop, collider or head-guard threshold changed. Zett's entry also names his work at the moved spot (`reach`
for `tinker`: `anim`, read by isleslife's track). A round's stop of the table gets `noStep`: played, a single frame
with the thing out of reach started the walker's last step up to it (walkers.js stepTick), which the stop then kept for
good and which put the head back where it was (Mr Bazoo, Bzzra, the second tender in the first runs); every entry kept
is in reach as it stands, checked as the game plays it.

**Measuring.** `tests/head-spread.mjs`: each named case posed at the stop the game gives (gar613's way, with its step in
when the pose stands down), and for a round's stop also played as the game plays it (put on the stop as it arrives, the
game stepped 4 s with the hero by), new against `?headspread=old`. Each pose is found afresh (the hands' layer's kept plans
let go), so one case's answer does not hang on the one before. A one-off action (setDown, pickup, reachHigh) is judged in
its middle, where its hand is on the thing (its "held" from 1 s, as gar613 has it, is its way back; the "hands 40-45 cm
off" in part 1's table was the hand at rest after the action). `tests/gar613.mjs` takes `HEADSPREAD=old` and is the
referee for every entry kept.

**Results** (`tests/head-spread.mjs`, new against `?headspread=old`; cm the head past a drawn surface: "pose" held once
the pose is in, "played" held from 1.5 s after the arrival, then the deepest frame; moved: the stop, m / rad).

| Case | Real? | Pose held | Deepest (pose) | Played held, deepest | Moved | Kept |
|---|---|---|---|---|---|---|
| Mr Bazoo `baz_back` (reach, fruit table) | yes | 39.2 | 44.0 | 39.8, 44.7 | - | open: the one stop that clears it (0.30 m / 0.45) is at the edge of reach: as played he reached in one run (hand 3.8 cm) and stood down in the next |
| Mr Bazoo `baz_goods`, `baz_pack`, `baz_crates` (setDown) | yes | 76-78, 57 (action's middle) | same | 29-42, 0, 149 | - | open: the pose |
| Rollo `rollo_ask` (the way in) | yes | 0 -> 0 | 72.9 -> 0.0-0.9 | 0 -> 0, 65-88 -> 0.0-0.8 (two runs) | 0.50 / 0.15 | fixed |
| Zett, the Orchard's press house | yes (60.8, not 100.7) | 60.8 -> 0.0 | 60.8 -> 0.0 | (a story track: no round) | 0.54 / 0.30 | fixed |
| Delve `m2_mine` (kneel, the mine face) | yes | 71.5 -> 0.0 | 95.5 -> 0.0 | 75.7 -> 0.0, 97.4 -> 0.0 (the mate on its own stop) | 0.36 / 0.30 | fixed |
| Bzzra `bz_great` (tinker, the great hive) | yes | 42.2 | 44.9 | 40.0 | - | open |
| Bzzra `bz_hive` (kneel) | yes | 56.6 -> 0.6 | 56.6 -> 16.7 | 51.3 -> 1.5, 51.4 -> 16.4 | 0.42 / 0.45 | fixed (deepest on the way down) |
| first tender `t1_bed` | yes | 54.4 -> 0.0 | 54.4 -> 1.0 | 42.0 -> 0.0, 42.0 -> 0.8 | 0.30 / 0.45 | fixed |
| second tender `t2_bed` | yes | 54.7 -> 0.0 | 54.7 -> 0.0 | 54.7 -> 0.0, 54.7 -> 0.0 | 0.20 / 0.45 | fixed |
| tenders at the hives `t1_hive`, `t2_hive`, `t2_hive2` | yes | 58.0, 56.2, 55.3 | same | same | - | open |
| the flier `fl_stall` (setDown; found by the sweep) | yes | 44.1 | 44.1 | 9.2 | - | open: the pose |
| Yorna at the telescope's lever (chapter 10) | yes (70-72, not 106.5) | 70-72 | 74.1 | (a story mark) | - | open |

Open, and why: Mr Bazoo's reach to the fruit table (above); Mr Bazoo's and the flier's setDown bends the trunk into the table at every stop within 0.45 m and
0.45 rad (the pose, for the animation owner); the hives: no stop within 0.75 m back, 0.45 m aside and 0.45 rad clears
the face with the hands on the hive, or the ones that do are out of reach as played (the step up puts the face back);
Yorna: a 1 m post stands 0.13 m before her at the lever and only a 0.85 m move clears it, on a story mark a scene
hangs off (`MARKS` is there for it, empty). The paths `roomlife.js` castStops / StoryRounds.stops and
`story/hamlife.js` spotIn carry the hook with no entry: none of their people was among the cases (gar613 swept states 0
and 5 only; the wider sweep over states 7-30 was not run).

Delve's case: his mate's stop at the mine face (`m1_mine`) lies 0.65 m from his once both are at arm's length from the
face; when both are there they shove apart (walkers.js separate) and his kneel went into the slope wherever he was
shoved. His entry stands him aside from the mate's spot; it is played with the mate put on its own stop (`pin`).

**Runs** (automated runtime only, SwiftShader; new / `?headspread=old`): head-spread 57 checks, all pass with Mr Bazoo's `baz_back` left open (the table above; the moved stops also walked
to from the round's stop before: arrived, no stuck note, no replan); gar613
STATES=0 bazoo,ticket and STATES=5 the islands (`ONLY` those scenes), each against its `HEADSPREAD=old` run: PASS 3/3 both (pose only: no case
deeper than old, none newly stood down; fixed there: Rollo; Delve, the two beds; Zett's goes from 60.8 to under 2 cm); walkers 38/0 / 37/1
(the old run's one fail, "nobody pushes him", passed and failed in both modes across runs); purposes 23/0 / 23/0;
interact-pick 22/0 / 22/0; feedback-guard CHAPTERS=1,4 20/0 / 20/0 (these four new runs before Delve's last entry and
headSpot's noStep; guard chapter 4 rerun after them: 13/0); gar613 default (Citadel, states 0 and 2) 32/4 in both modes, the same four (Garrick's draw, Tobb's coil
stood down); module-parse PASS; dialogue-check PASS.

**Picture.** `captures/head-spread/sheet.jpg` (`tools/head-spread-sheet.py` over `SHOTS=` of the test): old left, new
right, each fixed person at their thing (a round's stop 3 s into the played run, else the pose's middle), and two open
ones. Whatever stands between the camera and the head or the body's middle is hidden for the picture (the first bed's
flowers in its old frame). SwiftShader frames, looked at here; not a real browser.

**Not done.** The moved stops walked to only from the round's stop before (not a whole round, not round other walkers); the
wider gar613 sweep (states 7-30); Yorna and the setDown cases (above); the picture sheet is SwiftShader frames only, not
seen in a real browser or played. Other island-room people standing on the floor's last-resort spot (Zett's cause) were
not scanned beyond gar613's state 5. The named 100.7 cm (Zett) and 106.5 cm (Yorna) were not reproduced (state 5 and
state 30 here: 60.8 and 70-72). A one-off action on an unchanged stop spreads run to run (`baz_goods` played 29-42 cm).
