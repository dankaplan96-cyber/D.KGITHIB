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
| Neighbours opening alike | `lf_s_mid_w1` (the ferry's captain and a passenger both began "The shuttles fly again"), `zr_yar_council` (two Zeelich neighbours both "If the council stops…"), `zh_wenna_late` (two neighbours both "The ground is quiet"), `il_zett_crisis` (Zett repeated Pello's refusal; now her own reason) | Heard one after another in the same place and phase, the same opening sounds like one writer. Each keeps their own point. |
| Voice delivery | `voicemeta.js`: `pr_mira_2b`, `c3_vesk_coil` (sentence counts), `c2_tw_sealed0`, `c3_tw_sendell2` (a question, not annoyed) | The delivery entries follow the new sentences. |

Kept on purpose: `bl_tw_or3` (Twinsen repeating "three hundred and four" is the shock), `c4_tarra_2` (the echo is her
joke), `c2_tw_vesk_drill` (said only when Baldino is not there), `p207_tw_think` (thinking aloud on Nara's words),
`w8t_ilka` (a thanks for a real job), `cn_bal_stop2` (the stop/switch difference is the chapter's pivot), Ballastra's
"Five to start" echo (Tessa's character). The weapon "how" toasts (`p190_how_*`, `sp_how_wind`, `e2_toast_*how`,
`tut_pset_hold`): each shows once, when the thing is first in hand, with the keys in use; they stay.
