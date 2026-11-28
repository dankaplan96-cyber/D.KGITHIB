# DIALOGUE-181: the Sunbridge Project, and a dialogue pass on chapters 1–4 (P181)

Worker: DIALOGUE-181. Branch `dialogue181`, from `ccr-c1c2c4b9-dep6ed` at `838aa834`.

**Status: PAUSED by the coordinator (WIP).** Part 1, the rename, is done and committed. Part 2, the chapter 1–4 pass, has
had its triage only: no chapter 1–4 line has been rewritten yet.

## Part 1: the rename (done)

Commits: `4e89ae57` (game text and code), `3d39194d` (story docs).

- **English, 378 keys changed** (counts per file): islandpeople 36, ch1 27, liftbelow 24, common 20, ch4 20, zeelife 17,
  ch2 17, ch9 16, desertlife 15, ballastra 12, stands 11, isleslife 11, interiors 11, ch8 9, cnline 8, walkers 7, ihomes 7,
  depth 7, throttle 6, sewers 6, life 6, laneline 6, islands 6, ch6 6, wave7 5, purposes 5, ch7 5, world 4, wave4 4,
  hostel 4, ferry 4, digtest 4, ch5 4, ch10 4, thread 3, netline 3, wave5 2, passline 2, kit2b 2, i18n 2, ch3 2, and one
  each in wave8, opening, oneplace, map, kit2, hamlife, deeplife and arsenal.
  - "Joint Project" became "Sunbridge Project": signs, orders, Vesk's speech, the chapter title (`chapter_project`) and
    the office's map label.
  - Every "project" that names the organization became "Project".
- **Hebrew, 372 keys changed.**
  - המיזם המשותף became פרויקט גשר השמש. It is a construct, so it takes no ה, and prefixes join it directly
    (לפרויקט גשר השמש).
  - המיזם became הפרויקט, keeping its prefixes (לפרויקט, מהפרויקט, שהפרויקט, וכשהפרויקט).
  - The bare construct form is now definite (ספינות הפרויקט, אנשי הפרויקט).
  - The bins' "מיזם" label became "פרויקט".
  - `he-text.js` was regenerated. The HE-TEXT glossary row is updated.
- **Code-drawn signs.** Font sizes were chosen from widths measured in Chromium, so the longer name fits.
  - `terminal.js`: the GROUNDED notice.
  - `props.js`: the bore drawing's title block.
  - `zhomes.js`: the bookkeeper's plate, now at 12 px.
  - `asylumhostel.js`: the hostel's enamel sign, now at 50 px.
  - `desert.js`: the research post, which already fits itself.
  - `lba1places.js`: two signs.
  - `lanegate.js`: the list cart's plate, now at 28 px.
- **Docs.** STORY_BIBLE, TWELVE_YEARS, STORY-CURRENT.he, STORY_SYNOPSIS.he, STORY_MAP, WORLD_MAP and PROJECT_BRIEF are
  renamed. The first four carry a "renamed 28.11" note.
- **Not renamed:** keys, flags, identifiers, save fields, code comments, and the chapter key `project`.
- **Checked:** the EN and HE key sets, placeholders and list lengths are identical to the baseline.
  `node tests/dialogue-check.mjs`: PASS.

**Edge cases left alone, and why**

| Item | Why it stays |
|---|---|
| `disclaimer` ("fan project") | An ordinary use. |
| Pipe joints (`t2_ask_barrels`, `prh_joint_1`, the netline/throttle joints, `c4_leak`) | Plumbing, not the organization. |
| "the joint council" (`co_guard_1`, `ep_vesk_left`, `ep_vesk_helped`) | The Twinsun–Zeelich council, not the organization. **For the user:** keep, or rename to avoid the word "joint"? |
| Upper-case labels (PROJECT FLIGHTS, PROJECT STORES, PROJECT / KEEP bins, PROJECT KEY ONLY, wanniemine stencils) | Already a capitalized label; too short a sign for the full name. |

Two lines were adjusted by hand:
- `rs_lomba_g1` now reads "By the Project! Since when do projects ground people?"; the joke keeps the generic "projects".
- `zo_gant_arrive` now reads "…and isn't with the Project?".

**Leftovers check, to re-run after merging other branches** (`dub170`, `vesk176`, `fixes28` may add lines). It should
print nothing except the disclaimer:

    grep -rnwE "project|Joint Project|JOINT PROJECT" lba3/src/game/text/*.js lba3/src/game/i18n.js | grep -v "^\S*:[0-9]*:\s*//"
    grep -rn "מיזם" lba3/src/game/text/he/

After a merge, run `node tools/he-bundle.mjs` again.

## Part 2: chapters 1–4 (next)

The story key for each test is: `well` is chapter 1, `project` is chapter 2 (tests/chapter1.mjs), `zeelich` is chapter 3
(tests/chapter2.mjs), and `dig` is chapter 4.

The text files for these chapters:

| Chapter | Text files |
|---|---|
| 1 | `i18n.js` pr_*, `well.js`, `opening.js`, `thread.js` prh_* |
| 2 | `ch1.js`, `thread.js` ct_* |
| 3 | `ch2.js`, `thread.js` zt_* |
| 4 | `ch4.js`, `digtest.js` |

The triage found 995 keys in these chapters; 162 of them hold numbers.

Planned, in this order:

1. **Introduce the Project in chapter 1.** The film's harbour lines (`op_res_1`, `op_wk_1`, `op_ar_2`) are timed: 2.3, 2.6
   and 3.8 s, cut at 19.6 s. So prefer the conversation lines:
   - Arthur's `op_ar_2` naming "the Project", if it fits its 3.8 s;
   - Zoé's `t2_ask_pipe`, said at the Project's heat pipe;
   - Xil's `pr_xil_3` and `pr_xil_after` ("Twinsun and Zeelich", heat and water).

   A new conversation line would be a quest-engine change. That goes to the coordinator as a dependency, not added here.
2. **Jargon out, clues kept.** Remove "bypass" (`c1_vesk_3`, `c1_obj_valves`, `c1_map_1`, `c1_j_vesk`, `ct_worker_done`,
   `ct_vesk_strip`), "cock" (`ct_bypass_see`, `ct_cock_wrong`), "No. 14 / No. 9" (`ct_plate`, `zt_irsa_3`, `zt_irsa_4`),
   "feed/feeder" (`zt_kell_bell`, `zt_vesk_1`), and "calibration / sensors / pressure" (`c1_vesk_tour2`, `c1_vesk_busy`).
   Keep these, because a puzzle or the plot needs them:
   - the three-beats rhythm, which is the dial's THREE AND REST setting;
   - the three valves and three mills;
   - Zoé's knock code (twice for water, once for nothing);
   - "Ship capacity: 30%" and "three in ten", which are the plot.
3. **Then:** `ch4.js` and `digtest.js`; natural-English fixes; Hebrew for every changed line; `voicemeta.js` accents for
   rewritten lines; `he-bundle`; `dialogue-check`.
4. **Re-dub list for chapters 1–2**, in three tiers: case only, Joint→Sunbridge, rewritten. The dub key is
   `speaker|exact English words`, so even a case-only rename needs a new render. Compute it from the baseline snapshot
   against the final text, using dub170's `CHAPTERS` file list.
5. **Test rule on resume (the user's):** `dialogue-check`, and one browser run of `chapter1` (SERVE=1) at the very end.
   No other suites.
