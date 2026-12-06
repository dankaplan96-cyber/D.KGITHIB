# PX-AUDIT-612 — chapters 1–16 player-experience audit (6.12.2026)

Independent read-only audit at v225 (`f0c2cb96d`). Evidence: automated runtime only (SwiftShader), 960×540, under the session scratchpad `pxaudit/`.
No blocker confirmed. Status column is updated as fixes land.

| # | Sev | Ch | Finding | Suggested fix | Status |
|---|---|---|---|---|---|
| 1 | major | 8 | Most objectives have no star or world clue once `c8_vesk` is set (`story/evacuation.js` markers() ~524); the hand pump is never named (bot: 198 s) | world clues first (Zoé at her door, visible pump by the cistern, farm signposts), stars as fallback | FIXED (PX612, `?px612=old`): Zoé and Arthur wait at the door until he is home; Twinsen names the hand pump at the dry cistern (c8_pump_see) and the objective row counts its strokes (c8_sub_pump); the pump has a slab, brass cap, spout and bucket; a HILL FARMS board stands on the lane (E reads it); an objective star follows every step. `tests/px612.mjs` MODE=route: a star on each chapter 8 step (the lane thread's own stars not followed). Registry row 150 |
| 2 | major | 3→10/14/16 | Lighthouse dial code contradicts: ch3 teaches sun, wave, star (`chapter2.js` SOLUTION [0,1,2], c2_radio_wrong) vs later star, sun, wave (`relays.js` CODE [2,0,1], network.js, Zoé "the same as always") | one order everywhere | FIXED (PX612): sun, wave, star everywhere (chapter 3's order, the keeper's marks unchanged); chapters 14 and 16 start the dials on wave, star, sun; a save that learned star, sun, wave keeps it working. 7 Zoé lines (`_612` keys) need a re-dub. Row 151 |
| 3 | major | 15 | Crystal galleries: tall crystals hide Twinsen at the stepping stones; bot fell 2/2 and twice could not climb back to the start shelf | fade/cut away occluding crystals; forgiving obvious way back up | open |
| 4 | major | 9 | Baldino speaks while absent (c9_bal_c1 and two platform lines, `council.js` 216, 287) | walk him in or route through balradio | FIXED (PX612): c9_bal_c1 over balradio while he is away; the council thread's lines (cnline.js) and chapter 3's sealed-shaft lines (chapter2.js) choose the radio by game.speakerHere, not `.present`. Row 152 |
| 5 | major | 8 | Pippa's fruit stall inside the project's barrier tape (5.20 m from the well, ring 5.6 m, `evacuation.js` 92–103) | move the stall out or shrink the ring | FIXED (PX612): the stall and Pippa's place 1.3 m further out (Pippa 6.5 m from the well, outside the 5.6 m ring), in every chapter. Row 153 |
| 6 | minor | 1 | Vesk's "The shell? What shell?" unanswered for two lines (strip exchange inserted, `chapter1.js` 353) | move strip exchange after c1_vesk_tour3 | open |
| 7 | minor | 14 | Ilka's greeting comes after her pitch (`network.js` 491–493) | greeting first | open |
| 8 | minor | 16 | Loading base-15 plays "Not now. The pylons first." unprompted (spawn on the exit, `chapter3.js` 124) | spawn off the exit | open |
| 9 | minor | 3, 9 | Continue at Zeelich Spaceport: camera jammed on Twinsen's back, NPC clipped | init camera before first frame | open |
| 10 | minor | 4 | Wind-pump Listen spot: gears out of frame, fronds cover; repeat line identical ×3 | frame the gears, vary the repeat | open |
| 11 | minor | 8 | Vesk's screen broadcast: absent speaker vesk (hidden) | screen/wire speaker id (veskwire) | FIXED (PX612): the broadcast is veskwire (the screen's voice, radio sound). Row 154 |
| 12 | minor | 8, 14 | Very long lines: c8_vesk_1 (262 chars, 63 % of a 960×540 box), nw_bal_iso (240) | split | FIXED (text): c8_vesk_1 / c8_vesk_1b, nw_bal_iso / nw_bal_iso2; re-dub needed. Row 155 |
| 13 | minor | 2 | Harbour: a pole splits the Doran two-shot | camera | open |
| 14 | minor | 2 | Pump room: lower half nearly black | fill light | open |
| 15 | minor | — | Way-star label "To The Hamalayi" (capital The) | lowercase in the label | open |
| 16 | minor | 14 | Objective lists six bullets under "five stations" | fold the isolator line | open |
| 17 | minor | 8 | Pippa's "the stone business" assumes the optional ch1 Tim quest | line that stands alone | FIXED (text): c8_pippa_1b when the chapter 1 stones were not done (pr_stones unset). Row 156 |
| 18 | pref | 11 | "Float Harbor" (US) beside British "harbour" everywhere else | "Float Harbour" | open |
| 19 | low | 2, 8, 7, 12 | One-frame overlaps: Zoé at the tap, green townsperson in Gilbert's talk, Twinsen inside the telescope pedestal on load, Twinsen behind Fennick's counter | check | open |

Found while fixing (PX612-FIX, not fixed): feedback-guard ch10 STUCK sometimes lists a held notch at (-37.57, -8.42), angle 20. It sits at the corner of the project's barrier ring round the well (from chapter 8, `story/evacuation.js` fence) beside a 0.2 m cylinder collider (not identified). A focused sweep (`MODE=sweep node tests/px612.mjs`, base-11) finds it at a44e9b6d5 as well. The guard's 12 s patch sometimes reaches it and sometimes does not.

Also found (not fixed): feedback-guard ch9 TALKVIEW sometimes FAILs with Tuppa (zr_tuppa) "out" of the frame, at (2405.8, 5.2) or (2415.8, -2.7). She keeps walking during the guard's 1.5 s talk shot (about 1.9 m), and on her walk from her washing to her fruit stop the follow camera sometimes loses her face. A sweep of the guard's shot every 1.7 s of her walk (base-12, the same game times in both trees) gives the same positions. a44e9b6d5 puts her face out of the frame at 25.7, 30.8 and 32.5 s; this branch at 25.7, 30.8 and 35.9 s. Both trees have the window. Which moment the guard samples depends on wall-clock time before its freeze, not on the load length. Counts: this branch 5 FAIL in 10 runs, a44e9b6d5 0 in 7, the switch old 0 in 2. So this branch may change the odds; the cause of that is not found. Once zr_rezz showed the same thing. At 0b34e5d36 the full guard (CHAPTERS=3,9,10,14,16) FAILed ch9 TALKVIEW on Kira (hidden, 5 of 5 rays cut by a drawBatch at 2.4 m, she at (2379.6, -3.3)). The same run passed 45 other checks. OPEN: ch9 TALKVIEW is not steady on this branch.

`tests/walkers.mjs`: "no resident gave a stop up" (Dot) FAILs on a44e9b6d5, with the switch old, and on this branch alike. "The hero was never moved" FAILed in 2 of 3 runs after the residents' stall stops moved with the stall (073e7c33f). The hero drifts 0.21 m east between 288.5 and 289.8 s, while Brix walks to his bench 1.17 m away, and no resident or collider is within reach (residents are not physics bodies). It did not FAIL in 1 run before that change, 1 on a44e9b6d5 or 1 with the switch old. OPEN, cause not found.

Test infrastructure: `tests/playthrough/07-dig.mjs` (l. 88) and `08-steam.mjs` (l. 50) fail `node --check`; stale fixtures base-05 (pre Mill Lane), base-12 (no carbon), base-04 (past the valves).
