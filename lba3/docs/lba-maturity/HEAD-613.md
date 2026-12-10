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
