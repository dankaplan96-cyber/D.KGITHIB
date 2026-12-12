# DIALOGUE-181: the Sunbridge Project, and a dialogue pass on chapters 1–4 (P181)

Worker: DIALOGUE-181. Branch `dialogue181`, from `ccr-c1c2c4b9-dep6ed` at `838aa834`.

**Status: done.** Part 1, the rename, is in `4e89ae57` and `3d39194d`; the coordinator merged it on main and also renamed
Vesk's new lines and "the joint council" (now **the Twin Council**, the user's pick). Part 2, the chapter 1–4 pass, is
in `b62d1e1c` and a closing batch (the jargon leftovers, the promise moved onto Xil's main-path line), after merging
`ccr-c1c2c4b9-dep6ed` at `591260b3`.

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
| "the joint council" (`co_guard_1`, `ep_vesk_left`, `ep_vesk_helped`) | Not the organization. Since then the coordinator renamed it "the Twin Council" on main (the user's pick). |
| Upper-case labels (PROJECT FLIGHTS, PROJECT STORES, PROJECT / KEEP bins, PROJECT KEY ONLY, wanniemine stencils) | Already a capitalized label; too short a sign for the full name. |

Two lines were adjusted by hand:
- `rs_lomba_g1` now reads "By the Project! Since when do projects ground people?"; the joke keeps the generic "projects".
- `zo_gant_arrive` now reads "…and isn't with the Project?".

**Leftovers check, to re-run after merging other branches** (`dub170`, `vesk176`, `fixes28` may add lines). It should
print nothing except the disclaimer:

    grep -rnwE "project|Joint Project|JOINT PROJECT" lba3/src/game/text/*.js lba3/src/game/i18n.js | grep -v "^\S*:[0-9]*:\s*//"
    grep -rn "מיזם" lba3/src/game/text/he/

After a merge, run `node tools/he-bundle.mjs` again.

## Part 2: chapters 1–4 (done)

**Scope.** Lines of the four chapters' own story files and text files:

| Chapter | Story key | Text |
|---|---|---|
| 1 | `well` | `i18n.js` pr_*, `well.js`, `opening.js`, `thread.js` prh_* |
| 2 | `project` | `ch1.js`, `thread.js` ct_* |
| 3 | `zeelich` | `ch2.js`, `thread.js` zt_* |
| 4 | `dig` | `ch4.js`, `digtest.js` |

The triage found 995 keys; 162 of them hold a number. Residents' idle lines, notice boards and side content in these
chapters got only the rename. Chapters 5–16 got only the rename.

**How deep the read went:**
- Read in full, line by line: chapter 1 (`opening.js`, `well.js`, the pr_* lines, thread.js prh_*), chapter 2 (`ch1.js`,
  thread.js ct_*), and the dialogue lines of chapter 3 (`ch2.js`, thread.js zt_*) and chapter 4 (`ch4.js`).
- Seen through the number/jargon filter only: `digtest.js` (the bore test) and the chapters' objectives, toasts and
  journal lines.
- Chapters 3 and 4 read naturally; one guess-the-meaning line was fixed (Hesk's "mast stay").

**How the Project is introduced (chapter 1).** There is no new scene and no new line: four existing lines that the
player meets anyway now carry it.

| When | Line | What it gives |
|---|---|---|
| The film, first minute | The harbour worker (unchanged): "Next quarter. Every home. Vesk promised." | Heat for every home; Vesk's name |
| The film, at home | Arthur: "Lulu says the Sunbridge Project's drilling to the middle of the world." | The full name, at first meeting; it drills. 70 characters, the film comment's own budget for this 3.8 s slot |
| The yard, at the pipe step | Zoé: "Go Athletic and jump the Project's heat pipe. …" | Its pipes bring heat to the houses |
| The harbour, main path (the rope comes from Xil) | Xil: "The stamp! At last. Drills and pipes for the Sunbridge Project. Warmth and water, for my world and yours." | What it promises, and that it spans his world and ours |
| The same, on a second talk (optional) | Xil (rename only): "They say the Project will save both our worlds. Vesk says so, anyway, and people listen to Vesk." | The doubt stays open (the user's rule: not every question answered) |

Vesk's own speech in chapter 2 ("The Sunbridge Project brings you warmth, light and water") then lands on a name the
player already knows. No quest-engine change is needed, so there is no dependency for the coordinator.

**Kept on purpose (a puzzle or the plot needs them):**
- the rhythm "three beats, a rest" (the pump room's strip, Irsa's dial setting THREE AND REST, the bore test's ground
  needle);
- the three valves, the three mills and the three dark crystals ({n}/3 counters);
- Zoé's knock code ("twice for water, once for nothing");
- "two pipes on the diagram, three in the room";
- the dig gate's code 4-1-7;
- "test 14", which ties the memo, the log, Vesk's demand and the item together;
- "Ship capacity: 30%" and "three in ten", which are the plot;
- the character numbers (Doran's "three days", Xil's "three times", "twelve years").

**Before → after (English; 15 of the 36 changed lines)**

| Key | Before | After |
|---|---|---|
| op_ar_2 | Lulu says they're drilling to the middle of the world. | Lulu says the Sunbridge Project's drilling to the middle of the world. |
| pr_xil_3 | The stamp! At last. Drills, pipes and sensors, for Twinsun and Zeelich's Joint Project. | The stamp! At last. Drills and pipes for the Sunbridge Project. Warmth and water, for my world and yours. |
| know_project | … the bypass valves gave it back hot. Its sensors show a "shell" under the bore, … | … FunFrock's old valves gave it back hot. Vesk's instruments grumble about a "shell" under the bore, … |
| c1_vesk_3 | … FunFrock's old pipeline has three bypass valves: the orchard, our depot at the old camp, and the Whispering Cliffs. Open all three and your well fills. | … FunFrock's old pipeline has three valves, and all three are shut: the orchard, our depot at the old camp, and the Whispering Cliffs. Open them and your well fills. |
| c1_obj_valves | Open the three bypass valves | Open the three old valves |
| c1_vesk_tour2 | … The sensors show some odd pressure on the "shell" under the bore, but that's calibration noise. … | … My instruments grumble about the "shell" under the bore, but instruments always grumble. … |
| c1_vesk_busy | One moment, Twinsen. I'm in the middle of a calibration. | One moment, Twinsen. The bore needs a steady hand. |
| c1_doran_ships | … Vesk's own ship sits up where his beam goes. Ours is the one the Project keeps at the port. | … Vesk's own ship waits at the top of his beam. Ours is the one the Project keeps at the spaceport. |
| ct_worker_1 | Line's open, like the chief ordered. Good pressure at the square. | The square's pipe is open, like the chief ordered. Plenty of water up there. |
| ct_bypass_see | (Behind the pier: a cock on each old pipe, SQUARE and HOUSES. The copper pipe is bolted onto the houses' line under its cock, and that cock is shut. …) | (Behind the pier: a valve on each old pipe, SQUARE and HOUSES. The houses' valve is shut, and the new copper pipe joins on just below it. …) |
| ct_plate | (IRSA'S PUMP WORKS · MILL LANE · ZEELICH. No. 14. Whoever built this pump …) | (IRSA'S PUMP WORKS · MILL LANE · ZEELICH. Whoever built this pump …) |
| zt_vesk_1 | Kell. I see it. The bore took your feeder this morning. I am giving you the mill line. | Kell. I see it. The bore took your power this morning. I'm putting you on the mill line. |
| zt_irsa_3 | Pressure! Give me that strip. No. 14. Citadel, the lane pump. Mine. … | Water! Give me that strip. Citadel, the lane pump. One of mine. … |
| zt_irsa_4 | Don't take my word. That is No. 9 on the bench, the same pump. Set its dial to your strip and crank it. … | Don't take my word. The pump on the bench is the same kind. Set its dial to your strip and crank it. … |
| c2_bal_sealed1 | Those doors only open on the bore's own network code, and every Project station has to send it at once. … | Those doors only open to the bore's own code, sent by every Project station at once. … |

**Every essential piece of information survives:**
- the three valve sites are still named;
- the "shell" still prompts Twinsen's "The shell? What shell?";
- the houses' valve is still the shut one, with the new pipe on it;
- Irsa still sends Twinsen to set the dial to the strip;
- the doors still need every station at once.

**The other 21 changed keys:**
- the rest of "bypass": c1_map_1, c1_j_vesk, ct_worker_done, ct_vesk_strip, dw_radio_1 (the depot's radio),
  itd_pipemap;
- the rest of "cock": ct_cock_wrong, ct_follow, zt_cart_2;
- pr_xil_after: back to its Part 1 text (the promise moved to pr_xil_3);
- c4_hesk_1: "mast stay" is now "mast rope";
- the rest of "No. 14": ct_plate_again;
- t2_ask_pipe ("heat pipe");
- c1_j_station ("calibration noise" out);
- zt_kell_bell ("no feed" is now "no power");
- c2_ship_bal2 ("hears the bore's channel" is now "listens to the bore");
- dt_board_pre (the test stand's dials in plain words);
- dt_w5_4 ("Drill channel only" is now "Only the drill's trace");
- "carbon" is now "carbon copy" in dt_log, dt_log_again, dt_strip and it_tstrip (the Hebrew already said העתק).

**Totals for Part 2:**
- 36 English keys changed, 32 Hebrew keys (four needed no Hebrew change);
- 4 numbers removed (No. 14 three times, No. 9 once);
- jargon removed: "bypass" ×9, "cock" ×4, "feed/feeder" ×2, "calibration/sensors" ×4, "network code/channel" ×2,
  "mast stay" ×1.

**Jargon left in later chapters (rename only, by the brief):**
- "cock" in laneline (ev_*), quietchannel (qc_*) and kit2 (Bram's stop-cock);
- "bypass" in ballastra (bl_bypass_stuck) and cnline (the council's hand).

None of them quotes a removed phrase back. In Hebrew, "מפתח עקיפה" is the override key's own name, not the bypass valves,
and stays.

`voicemeta.js`: every rewritten line keeps its sentence count and its accented words.

## Re-dub list, chapters 1–2 (words changed; case-only changes keep their recordings)

Computed with dub170's own collection and its todo rule (`tools/voices/dub.mjs` `collect(['well','project'])`, case
ignored): **20 keys**. The tool's todo also lists `vk_xil`, a new line from vesk176, which is not this worker's.

- **Rename, words changed (3):** `c1_vesk_speech`, `c1_vesk_1` (Joint → Sunbridge), and `pr_xil_after` ("this project" →
  "the Project").
- **Rewritten (17):**
  - chapter 1: `op_ar_2`, `t2_ask_pipe`, `pr_xil_3`;
  - chapter 2: `c1_map_1`, `c1_vesk_3`, `c1_vesk_tour2`, `c1_vesk_busy`, `c1_doran_ships`, `dw_radio_1`, `ct_worker_1`,
    `ct_worker_done`, `ct_follow`, `ct_bypass_see`, `ct_cock_wrong`, `ct_plate`, `ct_plate_again`, `ct_vesk_strip`.

`op_ar_2` is a film line: `dub.mjs list --v` gives it a 3.8 s slot in 5.6 s of room. Its new recording must still fit.

## Tests

Automated runtime: SwiftShader, on a loaded machine.

- `node tests/dialogue-check.mjs`: PASS after Part 1, after the merge and after Part 2. 6658 keys; the Hebrew covers
  100%.
- **Test expectations updated** for Part 1's capital P and "Sunbridge":
  - depth-1 (`/Blue for the Project/`);
  - one-more-place (`/Sunbridge Project/`);
  - wave6-mine (three regexes);
  - zeelich-life;
  - saveslots (`/Chapter 2 · The Sunbridge Project/`, the composed chapter title).

  A node check confirms that each updated regex matches its key's final text.

  I checked every regex literal in `tests/*.mjs` against the old and new text of all 804 changed lines. The other hits
  are generic patterns that those tests apply to other values (sentence splitters, `/read/`, `/save/`, place names).
- `SERVE=1 node tests/chapter1.mjs` (story chapter 2): **VERDICT: PASS**, 33 checks, exit 0. The play showed the new
  objective "Open the three old valves". Run once, at commit `7cfb0858`. The closing batch came after it and is text
  only: dw_radio_1, ct_follow, zt_cart_2, itd_pipemap, know_project, pr_xil_3, pr_xil_after, c4_hesk_1. That batch is
  covered by `dialogue-check` and the regex scan, not by that run. The run overwrote no captures.
- By the user's rule, no other browser suite was run. So `chapter2`, `opening-tutorial`, `prologue` and the four suites
  whose regexes were updated are unverified in a browser.

