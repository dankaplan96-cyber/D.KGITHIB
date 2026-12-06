# PX-AUDIT-612 — chapters 1–16 player-experience audit (6.12.2026)

Independent read-only audit at v225 (`f0c2cb96d`). Evidence: automated runtime only (SwiftShader), 960×540, under the session scratchpad `pxaudit/`.
No blocker confirmed. Status column is updated as fixes land.

| # | Sev | Ch | Finding | Suggested fix | Status |
|---|---|---|---|---|---|
| 1 | major | 8 | Most objectives have no star or world clue once `c8_vesk` is set (`story/evacuation.js` markers() ~524); the hand pump is never named (bot: 198 s) | world clues first (Zoé at her door, visible pump by the cistern, farm signposts), stars as fallback | open |
| 2 | major | 3→10/14/16 | Lighthouse dial code contradicts: ch3 teaches sun, wave, star (`chapter2.js` SOLUTION [0,1,2], c2_radio_wrong) vs later star, sun, wave (`relays.js` CODE [2,0,1], network.js, Zoé "the same as always") | one order everywhere | open |
| 3 | major | 15 | Crystal galleries: tall crystals hide Twinsen at the stepping stones; bot fell 2/2 and twice could not climb back to the start shelf | fade/cut away occluding crystals; forgiving obvious way back up | fixed (PX-613C, FEEDBACK-REGISTRY row 180) |
| 4 | major | 9 | Baldino speaks while absent (c9_bal_c1 and two platform lines, `council.js` 216, 287) | walk him in or route through balradio | open |
| 5 | major | 8 | Pippa's fruit stall inside the project's barrier tape (5.20 m from the well, ring 5.6 m, `evacuation.js` 92–103) | move the stall out or shrink the ring | open |
| 6 | minor | 1 | Vesk's "The shell? What shell?" unanswered for two lines (strip exchange inserted, `chapter1.js` 353) | move strip exchange after c1_vesk_tour3 | open |
| 7 | minor | 14 | Ilka's greeting comes after her pitch (`network.js` 491–493) | greeting first | open |
| 8 | minor | 16 | Loading base-15 plays "Not now. The pylons first." unprompted (spawn on the exit, `chapter3.js` 124) | spawn off the exit | open |
| 9 | minor | 3, 9 | Continue at Zeelich Spaceport: camera jammed on Twinsen's back, NPC clipped | init camera before first frame | fixed (PX-613C, FEEDBACK-REGISTRY row 181) |
| 10 | minor | 4 | Wind-pump Listen spot: gears out of frame, fronds cover; repeat line identical ×3 | frame the gears, vary the repeat | fixed (PX-613C, FEEDBACK-REGISTRY row 182) |
| 11 | minor | 8 | Vesk's screen broadcast: absent speaker vesk (hidden) | screen/wire speaker id (veskwire) | open |
| 12 | minor | 8, 14 | Very long lines: c8_vesk_1 (262 chars, 63 % of a 960×540 box), nw_bal_iso (240) | split | open |
| 13 | minor | 2 | Harbour: a pole splits the Doran two-shot | camera | fixed (PX-613C, FEEDBACK-REGISTRY row 183) |
| 14 | minor | 2 | Pump room: lower half nearly black | fill light | fixed (PX-613C, FEEDBACK-REGISTRY row 184) |
| 15 | minor | — | Way-star label "To The Hamalayi" (capital The) | lowercase in the label | open |
| 16 | minor | 14 | Objective lists six bullets under "five stations" | fold the isolator line | open |
| 17 | minor | 8 | Pippa's "the stone business" assumes the optional ch1 Tim quest | line that stands alone | open |
| 18 | pref | 11 | "Float Harbor" (US) beside British "harbour" everywhere else | "Float Harbour" | open |
| 19 | low | 2, 8, 7, 12 | One-frame overlaps: Zoé at the tap, green townsperson in Gilbert's talk, Twinsen inside the telescope pedestal on load, Twinsen behind Fennick's counter | check | open |

Test infrastructure: `tests/playthrough/07-dig.mjs` (l. 88) and `08-steam.mjs` (l. 50) fail `node --check`; stale fixtures base-05 (pre Mill Lane), base-12 (no carbon), base-04 (past the valves).
