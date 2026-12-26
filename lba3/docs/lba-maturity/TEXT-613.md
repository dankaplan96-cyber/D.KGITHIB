# TEXT-613: the owner's text audit, carried out

Source of truth: `docs/lba-maturity/TEXT-AUDIT.he.md` (the owner). Quest sequencing: `QUEST-GUIDANCE.he.md` (FLOW-613's;
objective lines, map stars, hints UI and world props are left to it). Base: `ccr-c1c2c4b9-dep6ed` at 75c6f11ad.

**Switch:** on by default; `?text613=old` brings back every old line (English and Hebrew) and every old turn order.
How: each edited key keeps its old words as `o613_<key>` in the same English file and its Hebrew twin (a leading o613_, so no key prefix built in code, such as `'rs_' + id`, takes the old words in as one more line); the English file
calls `old613()` (`src/game/text613.js`) at its end, which copies the old words back under the switch. A moved or
removed turn stays in its chain behind `TEXT613`. The old words still have their recorded voices, so the old switch
also plays the old recordings.

**Voices:** a changed line has no file until it is recorded again (until then it is silent, its words on screen, in the English voice style: VOICE-302; babble in the Twinsunian style). The list per wave:
`docs/lba-maturity/TEXT-613-redub.md`. No dub tool was run.

**Evidence labels:** static (dialogue-check, module-parse, the old/new key check) and automated runtime only
(SwiftShader, headless Chromium: `tests/text613.mjs`, the scene suites named below). Nothing was played by hand or
listened to: every scene below is **not checked in play**.

## Wave 1: the home and the well, the five-stations workshop, Arthur's radio, the equipment cards

One line per family of changes: why.

| Family | Keys | Why |
|---|---|---|
| The kettle crystals: one person concludes | `pr_tw_kettle2`, `pr_mira_2b`, `pr_zoe_kettle_wait` | "Pipes don't grow crystals" came from Zoé, then Twinsen, then Mira, and Mira said "All right, it's the well" right after her own conclusion. Twinsen now shows the evidence, Mira (the one being convinced) concludes once; Zoé asked again says where Mira is instead of arguing again (QUEST-GUIDANCE: while the lid is locked, the person is Mira by the well). Zoé's own "Pipes don't grow crystals" (`pr_zoe_kettle2b`) stays: it is her answer to what Twinsen just told her. |
| The crystals' card and journal: what they are for | `itd_kettle`, `pr_j_kettle` | The card repeated Zoé's and Twinsen's words ("furred since breakfast", "still warm") seconds after they were said. It now says what the thing is and who should see it; the journal says what to do with it tomorrow. The card leaves the inventory with the key, so it is never stale. |
| Chapter 1, the morning and the water | `c1_tw_morning_pump`, `c1_tw_water` | The morning thought restated the well's crystal evidence Twinsen had already thought down there; it keeps the question (who is pumping). The line after the narrator's "steaming water" no longer says "steaming" again: it says what that means (too hot to drink) and where to go. |
| The workshop: the plan said once, a question instead of a summary | `c10_bal_1`, `c10_bal_2`, `c10_bal_3`, `c10_bal_pair`, `c10_tw_b1`, `c10_bal_after`, `c10_j_plan`; chain order in `story/network.js` `plan()` | Baldino counted stations and friends three times and Twinsen summed it up. Now: the five places once, the relays and what feeds them, the minute and the friend at each machine once. Twinsen asks "How do I reach all five?" right before Baldino's "The way is already here. Listen." (the pulse tool and the side errands now come before the question). The journal keeps the five station names, for a player back from a save. |
| "One more thing" three times in one talk | `nw_bal_iso`, `df_bal_open` | In the workshop Baldino said "One more thing" before the isolator, the Dino-Fly's harness and the hop-pack. The last one (`a_jet_hint`) keeps it. |
| The knocking: counting is Arthur's, timing Baldino's, the needle Mira's | `nw_mira_after`, `nw_ilka_after`, new `nw_mira_2b` (`story/netline.js`) | "Four, and a rest" was recited by everyone. A continuity fix with it: at the valve room before Arthur's radio call, Mira opens with "Baldino says the knocking has changed" (`nw_mira_1b`) but then said "The boy's right" about a count she never heard; on that path she now says "Baldino's right". Arthur's lines keep the count (`nw_ar_2`, `nw_ar_home`, `nw_radio_arthur`), Baldino the timing (`nw_bal_ar`), Mira the needle. The explicit rhythm stays where a player without sound or back from a save needs it: `nw_gauge` (the needle drawn in words), `nw_j_four` (journal), `nw_toast_kick`. |
| The roll call: not everyone "holding, and so am I" | `nw_radio_irsa`, `nw_radio_zoe` | In the final roll call Zoé and Irsa ended on the same "…and so am I"; Zoé already says it at the lighthouse (`nw_zoe_after`, kept). Each now speaks of her own hand or needle. |
| "Somebody has to" (one of 13) | `nw_yorna_2` | Kept the meaning (she goes to tell Pim when to let go), dropped the stock ending. The ticket seller (`bu_od_evac`) keeps hers; the rest are for wave 2. |
| Equipment cards: each opens with what is unique | 14 `itd_` cards + `itd_w5_lance_t`, `itd_w5_flask_t`; new `inv_how_wheel`; `inventory.js` | Every weapon card opened with the same "Use it here (or pick it on the weapon wheel) to take it in hand, then attack…", and the first sentence is the one the card shows (the rest is behind More). Now each card opens with what the thing does; the how-to is one shared line at the end of a wheel weapon's text, in the keys of the device in use ("Take it in hand with Use or the weapon wheel (G), then attack (K)."). Kept: ammunition, prices, magic cost, unusual use (the heat flask's filling, the penguin's level ground, the lantern's second use), where to buy. The gadgets (conch, lantern, penguin, protection) get no wheel line: their Use button is the how-to. |

Kept on purpose (the audit's "where to stop"): `pr_gil_wait` (the refund), `c1_mira_after` / `c1_mira_water`, Zoé's
`pr_zoe_kettle2b`, Arthur's own counting, `nw_gauge`, `nw_zoe_after`, `c1_gil_morning` (his bill), Xil's and Doran's
harbour lines, the well-bottom thoughts (`well71.js`: already short, each says something new), the opening's home
lines (`op_*`: already short).

Tests changed: `tests/puzzles-182.mjs` (the line's card: its new opening; the old one under `QUERY=text613=old`),
`tests/stuck218.mjs` (the plan's first line in either wording). New: `tests/text613.mjs`.

## Wave 2: the audit's named lines across the game

| Family | Keys | Why |
|---|---|---|
| "What we know": a label, not 18 openings | the 18 `know_*` lines (`common.js`), new `know_head`; `inventory.js` `jline` | Every chapter's journal line began with the same words. The label is drawn once by the journal, in bold, and each line now starts with its fact. `know_zeelich` / `know_zeelich_done` share their first sentence, but they are two states of one line (never shown together), so both stay whole. |
| "Somebody has to": back to the speaker's own thing | `c3_vesk_coil`, `rf_tashi`, `rs_lh_grum_mend`, `rs_velo_c0`, `ip_ot_sweep_after`, `k_brosk_2`, `an_evac`, `rs_lh_sana_0`, `zt_irsa_after` ("Somebody ought to") | 13 people reached the same punch line. Each now talks about what is in front of them: Vesk holds the console himself (his decision, his weight), Tashi's hand on the brake, the slate carrier's sack, the guard checking the guards (the audit's faithful version, no invented incident), the stallholder who can't leave the stall, the Spheros pitch kept warm for those coming back, Yorna's voice. Kept: the ticket seller (`bu_od_evac`, the audit's keeper), `kr_mend` ("Somebody has to point": a different joke), `w4r_raph_home` ("somebody has to sing to it"), `zt_kell_2` (an instruction, not a punch line). |
| A thank-you that closes too neatly | `w8t_weaver` | The audit's line: the weaver ends on her morning habit (the seams), not on thanks. Vesk's thanks for a real rescue (`ep_vc_h3`) stays. |
| Hebrew by ear | `c5_trader_2` (HE only: the audit's wording), `df_bal_2` (HE only: "overdue" is the Dino-Fly long overdue a flight, not "it's time"), `w8t_weaver` (HE: a storm, not "a blow" as in breath) | The English was right; the Hebrew lost the joke or the meaning. |
| A description that interprets | `ih_knartas_22_15` | The narrator's conclusion ("the foreman sleeps near his work") is dropped; the bed and the map, and where they are, stay (the line is also what a player who can't see the room reads). |
| Settings that explain themselves | `su_set_h`, `m296_su_set_h` | The Quick Setup button's hint described the screen ("…in one place, with what each choice does"); it now says what the button does. |
| Continuity: Arthur's count after the valve room | new `nw_tw_ar2b` (`story/netline.js` `heardArthur`) | When the valve room came first, Mira has already read four on the needle; Twinsen's "Mira's gauges … They'll know" sent the player to something done. He now answers Baldino's "if the boy counted right": "Mira's needle counted four as well. He counted right." The other path keeps the old line. |

Tests: `tests/text613.mjs` scene 6 (the journal's label) and scene 7 (Arthur's count on both paths). Lines to record: `TEXT-613-redub.md`, wave 2 (12).

## Wave 3: the scene chains, chapters 2 to 9, and what the detectors found

Method: every literal chain in `src/game/story/*.js` printed with its English in play order
(scratch tool `chains.mjs`), read chapter by chapter; plus detectors over all 95 text files (`detect.mjs`: "somebody
has to", a turn repeating the turn before it, UI that describes itself, a closing thank-you, card openings shared by
three cards, a hero "Then/So" summary after someone else's turn, a five-word run in four keys of three files).

| Family | Keys | Why |
|---|---|---|
| A summary where a question would do | `c2_tw_sealed0` ("He locked it behind him." → "Can we open those doors?"), `c4_tw_ilka2` ("Then I need the notebook." → "How do I get to his desk?") | The line after each answers the question (the doors' code; the sandstorm that blinds the post), so the turn now opens it instead of restating what Arthur or Ilka just said. |
| Continuity | `c3_tw_sendell2` ("Then we stop the drill." → "Is stopping the drill enough?") | Twinsen said the same words in chapter 2 and Baldino told him why not; by the core he has stopped it (with the thread) or knows better. Sendell's "A stop only holds the cracks" now answers him. |
| A recap of what was just heard | `c8_tw_c1` taken out of the control-room scene (`story/evacuation.js`, behind `TEXT613`); `c8_zoe_radio` | Vesk's broadcast says "three days" and the vents; Twinsen said both again. Zoé no longer tells him the lighthouse relays to the council: the player played that discovery as Zoé a minute before. She keeps the new fact (the Project has to obey an order). |
| "Somebody has to", the rest | `cn_kell_2b`, `idle_dallan_evacuation`, `zh_wenna_council`, `p182_toast_tintied` | Kell wants the paper read; Dallan, who "followed the plan", now says it himself; the flour is Wenna's to grind; the hint says where to free the tin. |
| Four people opening with the same clause | `rs_luc_dry`, `rs_felix_dry` | Four townsfolk began "No water in the well, …" in the dry morning. The teacher keeps it; Luc and Felix start from their own thing; old Tim's soup joke needs no preface. |
| The ending's phrase in a villager's mouth | `ip_pf_vill1_home` | "Half heat for every house" is the ending card's; Ulla quotes it ("they say"); the Wannie villager now just says it. |
| Settings that explain themselves | `su_tsz_h` | "This screen shows the size" described the screen. |
| Neighbours opening alike | `lf_s_mid_w1` (the ferry's captain and a passenger both began "The shuttles fly again"), `zr_yar_council` (two Zeelich neighbours both "If the council stops…"), `zh_wenna_late` (two neighbours both "The ground is quiet"), `il_zett_crisis` (Zett repeated Pello's refusal; now his own reason) | Heard one after another in the same place and phase, the same opening sounds like one writer. Each keeps their own point. |
| Voice delivery | `voicemeta.js`: `pr_mira_2b`, `c3_vesk_coil` (sentence counts), `c2_tw_sealed0`, `c3_tw_sendell2` (a question, not annoyed) | The delivery entries follow the new sentences. |

Kept on purpose: `bl_tw_or3` (Twinsen repeating "three hundred and four" is the shock), `c4_tarra_2` (the echo is her
joke), `c2_tw_vesk_drill` (said only when Baldino is not there), `p207_tw_think` (thinking aloud on Nara's words),
`w8t_ilka` (a thanks for a real job), `cn_bal_stop2` (the stop/switch difference is the chapter's pivot), Ballastra's
"Five to start" echo (Tessa's character). The weapon "how" toasts (`p190_how_*`, `sp_how_wind`, `e2_toast_*how`,
`tut_pset_hold`): each shows once, when the thing is first in hand, with the keys in use; they stay.

## Wave 4: the rest of the game, file by file

| Family | Keys | Why |
|---|---|---|
| Two people delivering the same news | `ih_jorr_net` (Jorr repeated his mother's "Dallan says thank you"; Tarra keeps it, it is her beat), `ip_ld_load2_after` (the loader repeated the hotel guest's "The shuttles fly wide of the meadows") | The audit's first point: one person concludes. The second keeps their own thing. Kept: Gilbert's "The Project's chief engineer lands today" before Zoé names Vesk: it is why Gilbert walks to the quay after the talk (`tests/p152-well-morning.mjs`), and Zoé adds the name and the harbour. |
| The ferry: the same sentence twice | `lf_s_pre_w1` (Wick), `lf_s_network_o1` (Oshra), `lf_s_pre_c1`, `lf_s_mid_c1`, `lf_s_late_c1` (Captain Ossel on deck) | Phase after phase, a line on deck began with the captain's line at the gangway ("on time", "grounded everything that flies", "not one sailing missed", "on every sailing"; one was identical). The captain on deck now goes on from what he said at the gangway; Wick and Oshra keep only their own joke. |
| Neighbours opening alike, the rest | `rs_garrick_gone` (four townsfolk said "that light over the fortress"), `zh_wenna_network` (two neighbours "The ground still knocks"), `zr_yar_pre` (three neighbours "The Project pays on time"; the benefit stays with the other two), `ih_liwa_net` ("Half … the other half" twice) | Same reason as wave 3. |
| Shop cards open with what the thing does | `shd_potion`, `shd_flask`, `shd_tea`, `shd_cordial` ("Drunk on the spot:" first, four times), `shd_blowgun`, `shd_blowtron`, `shd_laser` ("A weapon. Choose it and Attack…"), `shd_line` | The audit's card rule, for the shop's cards: the effect first; amounts, ammunition and the line's range kept. |
| Said twice in one turn | `ev_zoe_cart` ("shut" twice) | |
| No ordinary night | `zh_wenna_network` | The first draft said "all night"; `dialogue-check` caught it; it is "all day". |
| "Somebody should": the sibling tag | `hl_sefa_council`, `hs_worker2_l`, `rs_ferdi_c0`, `tyl_oma_2` | Four more people closed on "Somebody should." Each now ends on their own thing (Sefa's log, Ferdi never counted, the card that waited). Kept: Zoé's "This time, somebody should" (`c8_zoe_4`: her answer to Arthur's "Nobody listens"), `gl_crisis`, `p68_hq_gd_rel`, `t6_lectern_end`, `ip_ow_kid_after_dark` (each says what should be done). |

## Wave 5: corrections after a review of waves 1-4

| Family | Keys | Why |
|---|---|---|
| A contradiction in one speaker's lines | `sw_fo_quiet1` | Fosse says his last twelve years were the quiet ones and the Project's knocking is new (`sw_fo1`); his "Twelve years, and now a quiet day" said the opposite. Now: "Quiet again, like before the pipe." |
| Wave 4 added things the old lines never said | `lf_s_late_c1`, `ih_jorr_net` | The audit allows no invented incident without the owner's approval. The captain no longer cuts the map out and hangs it on his wall. His gangway line already says the ferry is on the council's map, "Printed. In ink.", so on deck he now says what that means to him: "A printed line is a hard one to cancel. She'll sail for years." Jorr no longer has Dallan "take the heel"; "Dallan says thank you. Mother pretends not to hear." comes back. It answers Tarra's own "Dallan says thank you now", so it is not a repeat. Only "Mother sends bread… I carry it" is joined into one sentence. |
| Wave 4 change undone | `rs_ferdi_c0` | "Last year nobody counted me at all" gave Ferdi a past the game never set up. His old "Somebody should." is back (no `o613_` copy any more). |

## Totals (waves 1-5)

110 keys edited in 41 of the 95 text files (old words kept as `o613_<key>`, English and Hebrew), 4 keys added (`nw_mira_2b`, `nw_tw_ar2b`, `know_head`, `inv_how_wheel`), 1 turn no longer played (`c8_tw_c1`), 1 scene reordered (the workshop plan), 2 lines branched on what the player already did (Mira's count, Arthur's count), 4 delivery entries (`voicemeta.js`). Code: `text613.js` (the switch), `inventory.js` (the shared weapon how-to; the journal's "What we know" label), `story/network.js`, `story/netline.js`, `story/evacuation.js` (turn order behind `TEXT613`). 62 lines to record (`TEXT-613-redub.md`). 54 files kept as they were, each with its reason in the coverage table.

## Open

- The title screen's `disclaimer` (`i18n.js`) reads "…not affiliated with Adeline Software or [2.21]." The "[2.21]" has been there since the text was first written (it is also in the old Hebrew). It looks like a placeholder for a name, but it is legal wording, so I left it for the owner to decide.

## Coverage: every text file

Each file under `src/game/text/` (and the base UI in `i18n.js`). "Edited (n)": keys with old words kept as `o613_`. How a file was read: its scene chains in play order where `chains.mjs` dumped them (chapters 1-11, the threads, Ballastra in part; where a file's chains were not dumped, its text was read whole, and its row says so), and detectors over all files (`detect.mjs`, `detect2.mjs`, `samefile.mjs`, `long.mjs`, `bloat.mjs`: "somebody has to", a turn repeating an earlier one, UI describing itself, closing thanks, cards opening alike, "Then/So" summaries, neighbours opening alike, two people with the same words in one file, journal copying talk, lines over 170 characters); every hit was read and judged. The detectors are this work's own scratch scripts and are not in the repository. Not checked in play; nothing listened to.

| File | Keys | Verdict | Why |
|---|---:|---|---|
| `i18n.js` | 288 | kept as is | Menus, saves, errors: short and plain already ("Can't save: the browser's storage isn't available."); buttons one to four words. Open question: the title screen's `disclaimer` shows "[2.21]" (see Open). |
| `answer.js` | 71 | kept as is | Chapter 11 chains read: Arthur's and Zoé's "two" lines are alternatives (Arthur home or not), never both. |
| `arsenal.js` | 105 | edited (9) | Wave 1: the weapon cards open with what each does; the how-to is one shared line. |
| `ballastra.js` | 526 | kept as is | Text read whole (Float Harbor, the House of Balances, the Cradle Hall); its scene chains were only partly dumped: one person concludes per beat; the echoes are character ("Five to start", "Not yet", Twinsen's "three hundred and four"). Kept. |
| `bu70.js` | 56 | kept as is | The ticket seller's "Somebody has to sell the tickets": the audit's keeper. |
| `ch1.js` | 165 | edited (2) | Wave 1 (Twinsen's morning thought, the hot water). Gilbert and then Zoé both say the engineer lands today: kept (his line sends him to the quay; hers names Vesk and the harbour). |
| `ch10.js` | 110 | edited (6) | Wave 1: the five-stations plan named once, Twinsen's question before Baldino's answer. |
| `ch2.js` | 128 | edited (1) | Wave 3: "He locked it behind him" after Arthur's "Seal it behind me" → a question. |
| `ch3.js` | 154 | edited (2) | Wave 2: Vesk holds the console himself; wave 3: Twinsen's "Then we stop the drill" (said in chapter 2 and answered) → a question to Sendell. The ending card kept. |
| `ch4.js` | 143 | edited (1) | Wave 3: a question instead of "Then I need the notebook". Tarra and Ilka both tell how Ilka was thrown out: kept (Tarra's is the pointer, Ilka's is hers, in two places). |
| `ch5.js` | 86 | edited (1) | Wave 2: Hebrew only (the trader's regret mid-sentence). |
| `ch6.js` | 72 | kept as is | Chains read (the gorge, Yorna, the lift): one speaker per conclusion. Kept. |
| `ch7.js` | 95 | edited (1) | Wave 2: Tashi's brake, his own. |
| `ch8.js` | 96 | edited (1) | Wave 3: the control room's recap out; Zoé's radio without what the player just played as her. |
| `ch9.js` | 89 | kept as is | Chains read: the council's order and Baldino's "All the stations at once?" (a question that echoes on purpose). Kept. |
| `cnline.js` | 119 | edited (1) | Wave 3: Kell wants the paper read. `cn_bal_stop2` kept (the stop/switch pivot). |
| `common.js` | 283 | edited (18) | Wave 2: "What we know" drawn once by the journal; wave 1: the shared weapon how-to (`inv_how_wheel`). |
| `controls157.js` | 37 | kept as is | Controller labels and hints: short, device words. Kept. |
| `controls90.js` | 30 | kept as is | Controller hints: one line each. Kept. |
| `cschool.js` | 23 | kept as is | The teacher keeps "No water in the well" (the one plain opening of the four). Kept. |
| `deeplife.js` | 33 | kept as is | Kept: the second coolant loop recurs on purpose (Vesk's warning, then the watch on it). |
| `depth.js` | 185 | kept as is | Repeated runs are one object seen before and after (the pack in the ice, the tray). Kept. |
| `desert73.js` | 27 | kept as is | Place names and signs. Kept. |
| `desertlife.js` | 127 | edited (2) | Wave 3: Dallan says it himself. Wave 4/5: Jorr carries the bread in one sentence; "Mother pretends not to hear" kept, as the answer to Tarra's "Dallan says thank you now". |
| `digtest.js` | 71 | kept as is | Text read whole: the test stand's kicks counted by Twinsen, answered by Dallan. Kept. |
| `dinofly206.js` | 31 | edited (2) | Wave 1: one "One more thing" fewer; wave 2: Hebrew only ("overdue"). |
| `dome209.js` | 6 | kept as is | Six place lines. Kept. |
| `ending.js` | 13 | kept as is | The ending's own lines: not replaced (the assignment). Kept. |
| `esmer202.js` | 27 | kept as is | The old base's console and drawing in two states. Kept. |
| `ferry.js` | 97 | edited (6) | Wave 3-4: lines on deck no longer repeat what the captain said at the gangway ("on time", "grounded", "not one sailing missed", "on every sailing"; the map line was identical). Wick and Oshra keep their own jokes. |
| `fix195.js` | 28 | kept as is | Ballastra's water gauges: the same channel named from two sides. Kept. |
| `francos.js` | 63 | kept as is | The gold dome named as a place. Kept. |
| `gpuhint297.js` | 1 | kept as is | One practical hint (the browser's graphics setting). Kept. |
| `hamlife.js` | 76 | edited (2) | Wave 2: Grum's sack, his own; wave 4: Sefa logs the beam "every day", not "Somebody should". The rest are a room seen packed and unpacked. |
| `hostel.js` | 61 | edited (1) | Wave 4: the worker writes it all down, without "Somebody should". Two views of one picture kept. |
| `ihomes.js` | 163 | edited (2) | Wave 2: the foreman's map without the narrator's reading; wave 4: two "half X, the other half Y" jokes no longer back to back. |
| `interiors.js` | 206 | edited (2) | Wave 2: the guard checks the guards (the audit's version); wave 3: Luc starts from his own trade. |
| `islandpeople.js` | 250 | edited (3) | Wave 2-4: the sweeper, the villager's "heat in every house", the loader no longer quoting the hotel guest. |
| `islands.js` | 51 | kept as is | Travel names. Kept. |
| `isleslife.js` | 94 | edited (1) | Wave 3: Zett's own reason, not Pello's refusal again. |
| `journal613.js` | 15 | kept as is | Journal headings. Kept. |
| `jukebox.js` | 7 | kept as is | Seven labels. Kept. |
| `kesh.js` | 50 | edited (1) | Wave 2: the stallholder can't leave his stall. A line carried over from one phase to the next (dates, dyes, "best place in Kesh") is on purpose. |
| `keysclover.js` | 48 | kept as is | A chest seen full and empty. Kept. |
| `kit2.js` | 45 | edited (1) | Wave 1: the lance card opens with what it does. |
| `kit2b.js` | 59 | edited (3) | Wave 1: the fork, the line and the heat flask cards. |
| `laneline.js` | 67 | edited (1) | Wave 4: Zoé's gate line no longer says "shut" twice. |
| `life.js` | 89 | kept as is | Arthur's boat box seen in its states. Kept. |
| `liftbelow.js` | 128 | kept as is | Chains read: Gant's turn (the bill, then the murals) is one person deciding. Kept. |
| `lifts69.js` | 3 | kept as is | Three lift words. Kept. |
| `magic.js` | 20 | kept as is | The ball's two states per beat (first time / again). Kept. |
| `map.js` | 143 | kept as is | Place names. Kept. |
| `menu296.js` | 24 | edited (1) | Wave 2: the Quick Setup button says what it does. |
| `modes.js` | 4 | kept as is | Four behaviour hints. Kept. |
| `netline.js` | 62 | edited (6) | Wave 1-2: the radio roll call, Mira's count on both paths, Arthur's count after the valve room. |
| `npcs179.js` | 147 | edited (2) | Wave 2: Anatole keeps the pitch warm "for when you're back"; wave 3: Felix's crabs. Ferdi's wave 4 change undone in wave 5 (it added a past). Kr's "Somebody has to point" (a different joke) kept. |
| `objhead613.js` | 34 | kept as is | Objective headings: FLOW-613's. Not touched. |
| `offwall.js` | 65 | kept as is | The court game's lines and its later echo ("Move the board, move the bell") are the same NPC's catchphrase. Kept. |
| `oneplace.js` | 79 | kept as is | Brix's visit in its states. Kept. |
| `opening.js` | 115 | kept as is | The yard's asks: Zoé's lines add a reason or a memory to each goal (the goals are FLOW-613's). Kept. |
| `passline.js` | 36 | kept as is | Text read whole; "Then nobody has to count any more" closes the lift beat. Kept. |
| `principal68.js` | 169 | kept as is | The gate guard's order, before and after relief. Kept. |
| `purposes.js` | 63 | kept as is | The lighthouse door in two states. Kept. |
| `puzzles182.js` | 16 | edited (1) | Wave 3: the tin hint says where to free it. |
| `puzzles205.js` | 19 | kept as is | The jar hint repeats the trader's place on purpose (a hint). Kept. |
| `puzzles206.js` | 17 | kept as is | Two target states. Kept. |
| `puzzles207.js` | 16 | kept as is | Nara's "off the drill itself" and Twinsen thinking it over: the echo is the puzzle's clue. Kept. |
| `quietchannel.js` | 58 | kept as is | "Three and a rest" here is the callback the audit keeps (the beat, for those without sound). Kept. |
| `relays.js` | 39 | kept as is | Signal colours and Mira's gauge rule (said where it is needed). Kept. |
| `ride106.js` | 4 | kept as is | Four ride lines. Kept. |
| `setup248.js` | 27 | edited (2) | Wave 2-3: the Quick Setup and text-size hints say what they do. |
| `sewers.js` | 67 | edited (1) | Read whole. Wave 5: Fosse's quiet day no longer contradicts his twelve quiet years. Arthur's map under the street (Twinsen and Arthur each keep half the secret), Bersimon's globe and the sky readings kept. |
| `sewers231.js` | 65 | kept as is | The culvert latch named in each state of one puzzle (a hint for each). Kept. |
| `shops.js` | 65 | edited (8) | Wave 4: shop cards open with what each thing does ("All your life back, drunk on the spot."; "Darts, fast and straight"), not "A weapon. Choose it and Attack". |
| `spells613.js` | 63 | edited (1) | Wave 1: the wind card. The how toast stays (once, with the keys in use). |
| `stands.js` | 40 | kept as is | Market carts and Corla's board in two phases. Kept. |
| `storylife.js` | 130 | edited (1) | Wave 2: Sana on Yorna's voice. |
| `stuck190.js` | 28 | kept as is | The how toasts: once each, with the keys in use. Kept. |
| `temple613.js` | 43 | kept as is | Each of the four fragment finds names the disc, since they can be found in any order. Kept. |
| `thread.js` | 209 | edited (1) | Wave 2: Irsa without "Somebody ought to". Kell's "Somebody has to go up" is an instruction. Kept otherwise. |
| `throttle.js` | 105 | kept as is | Zoé quoting Gilbert's "sixty-one people, one bucket" is a callback. Kept. |
| `towncart.js` | 8 | kept as is | Ride menu: buttons of one to three words. Kept. |
| `vehicles2.js` | 13 | kept as is | Ride menus (one to three words) and each driver's one first line. Kept. |
| `voicemeta.js` | 0 | edited | Delivery entries follow the changed sentences (waves 3-4). |
| `walkers.js` | 191 | edited (1) | Wave 4: four townsfolk said "that light over the fortress"; Garrick now says "that flash". The rest keep their own jokes. |
| `wave4.js` | 146 | kept as is | Raph's "somebody has to sing to it" (a different joke). Kept. |
| `wave5.js` | 109 | edited (2) | Wave 1: the lance and flask cards. |
| `wave7.js` | 95 | kept as is | Pippa's and Tim's hooks are alternatives (whoever you meet first). Kept. |
| `wave8.js` | 106 | edited (1) | Wave 2: the weaver ends on her habit. Ilka's thanks (for a real job) kept. |
| `well.js` | 57 | edited (5) | Wave 1: the kettle, the key, Zoé's reminder. |
| `well71.js` | 10 | kept as is | Two throw hints. Kept. |
| `workshop.js` | 48 | edited (1) | Wave 1: Baldino's test pair. |
| `world.js` | 35 | kept as is | Doors and signs in their states. Kept. |
| `wswitch.js` | 6 | kept as is | Weapon-switch hints with the keys in use. Kept. |
| `yearslate.js` | 57 | edited (1) | Wave 4: Oma's "somebody should" → "It's waited long enough". Ysel's postcard quest read whole; Twinsen telling Ysel where the card was is news to her. Kept otherwise. |
| `zeelife.js` | 141 | edited (5) | Waves 3-4: Zeelich neighbours no longer open alike ("If the council stops", "The ground is quiet/still knocks", "The Project pays on time"); Wenna grinds the flour herself. |
