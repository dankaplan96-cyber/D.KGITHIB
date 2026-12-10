# TRALU-211: Tralu's cave side quest, Raph's guitar (P211)

Base `30de4f87` (branch `ccr-c1c2c4b9-dep6ed`). Source: status row P211. The pilot tester found Tralu's cave, behind
the weather wizard's tent on Citadel, "empty apart from a few coins". The user asked for a small side quest: Raph on
Zeelich wants his guitar case back, Twinsen brings it, Raph plays a short song, and Twinsen gets a modest prize.
Optionally, one whole egg among the broken ones that leaves a question open.

**Evidence labels.** *Code-only*: read and changed in the source, not played. *Automated runtime*: a headless
Chromium bot (SwiftShader) drove it by input. Nobody played these changes, and nobody listened to the tune.

## What was already there (code-only baseline)

The quest already existed as WAVE4 H-11, "Raph's guitar" (`src/game/story/wave4.js`, `wave4world.js`,
`text/wave4.js`). Raph is the old lighthouse keeper, using the `keeper_b` look. He sits on a crate by Otringal's harbour
bar door with a borrowed Esmer harp. The guitar case in the cave (`tralucave.js`, "the lighthouse keeper's case") is his.
`w8o_raph`, Luc's `rs_luc_3`, the postcard and Old Fenn all agree on this. So nothing new was invented: P211 extends
H-11 and uses its `w4r_*` flags.

Why the cave read as empty:

- **Chapters 1–3 had nothing to do there.** The case had a "Look" prompt only (`sewers.js`: "The lighthouse keeper never
  came back for it."). Taking it needed the postcard or Fenn, and both are gated to chapter 4 and later (`isleOpen()`).
  That leaves a dead end at exactly the point where the pilot's players are.
- **Two prompts on one spot.** Once Fenn had spoken but before the postcard was read, the case offered both "Look"
  (from sewers) and "Take" (from wave4).
- **Raph met first.** He never mentioned the case, and the journal showed nothing.
- **No song.** He gave 20 kashes and a word with Madam Orla, but did not play.
- **The eggs.** Every clutch held a whole egg at every other position, so a single whole egg could not stand out.

## The quest now

| Step | Goal (journal) | Clue | Action | Response, state | Recovery |
|---|---|---|---|---|---|
| 1 | — | The case on the guard house's back wall; Luc's line in the tavern | E "Take the case", any chapter | Twinsen reads the lid (`sw_case`). Before he has heard of Raph: "They say he plays on Otringal now" (`w211_take_new`); in chapters 1–3 also "No passenger flights to Otringal yet" (`w211_tw_wait`). `w4r_case`; the case goes into his pockets ("Its owner plays on Otringal now") | If he quits before the save, the case is back on the wall |
| 2 | "Raph's guitar": find Raph (Otringal), take him the case; in chapters 1–3 also "No passenger flights to Otringal yet." | The item card; the postcard (chapter 4+, now with "And his guitar case is in my pocket") | Spaceship from Citadel Spaceport, then the shuttle to Otringal (chapter 4+) | — | Optional; nothing is gated on it |
| 2b | (met first) | Raph: "My own guitar's still in its case in Tralu's cave…" (`w211_raph_want`); asked again, `w211_raph_want2` | — | `w4r_met`; the journal opens | — |
| 3 | done | — | TALK to Raph | His case line, then the tune-up (the guitar onto his lap), then four sung lines while the tune plays (`raphsong.js`), then the tip jar: **20 kashes** (unchanged) and Madam Orla's lens at 8. Sets `w4r_found` | Leaving mid-song gives nothing and can be repeated; paid once |
| 4 | — | — | TALK again | His after line, no tune, no kashes. In the ending he sits by Citadel's lighthouse with the guitar, and his line there plays the tune again | — |

The prize stays the existing one: 20 kashes, against Lulu's 10 and Mila's 15 in the same wave, plus a lens discount.
Nothing is added.

The egg: on the terrace by the barred gate (up the cave's stair), one whole egg among clutches that are now all broken.
E: "Every egg in here is broken open. Except this one." / "It's warm. Twelve years in a cold cave, and it's warm. I'll
leave it where it is." Again: "Still whole. Still warm." It sets `w4r_egg`. There is no reward, no follow-up and no
answer. The lines avoid the word "shell", because the main plot uses it.

## Changes (files)

| File | Change |
|---|---|
| `src/game/story/wave4.js` | The take is offered whenever `!w4r_case`, with the lid lines for an unknown owner. `applyFlags` no longer marks the postcard read when the case is held (it would have turned on wave8's `w8o_raph` on every load). Postcard variant and wait line. Sim's gate accepts the case. Raph's want lines, the song in the give chain (`chain`'s `onLine`), the tune in the ending. The egg's look. The journal opens from the case or a meeting, with the wait line while `!isleOpen()` |
| `src/game/raphsong.js` (new) | Raph's tune: eight bars of 3/4 in G (about 11 s), plucked WebAudio tones on the effects bus. It does nothing when the audio is not running, never stacks over itself, and lets go on the audio clock |
| `src/game/tralucave.js` | `eggs()`: every egg broken (cups, tipped cups, chips; the shell material two-sided, since every egg is an open shell now). `wholeEgg()`: the one whole egg on the terrace, a little larger than the shells (0.25 m radius against 0.17) and brighter. `R.cache.egg` |
| `src/game/story/sewers.js` | The case's dead-end "Look" removed; wave4's take reads the same lid line |
| `src/game/text/wave4.js`, `text/he/wave4.js`, `he-text.js` | 14 new lines, with Hebrew; bundle rebuilt |
| `tests/tralu-211.mjs` (new) | The quest by input (below) |
| `tests/sewers-ways.mjs` | Section 7 uses the take (`w4r_case`) instead of the removed look. Not rerun |

Old saves: the only new flag is `w4r_egg`, and it defaults to off. A held case still implies nothing else. Save format
is unchanged (6).

**Visible changes for the user's pick:** the cave's egg clutches are now all broken (no whole eggs; shells two-sided),
plus one larger, brighter whole egg by the gate (picture 4). Raph's guitar now appears on his lap during the song, where before it appeared only after
the talk.

## New text keys (for dubbing)

| Key | Speaker |
|---|---|
| `w211_take_new`, `w211_tw_wait`, `w211_tw_card_have`, `w211_egg_1`, `w211_egg_2`, `w211_egg_again` | Twinsen (hero) |
| `w211_raph_want`, `w211_raph_want2`, `w211_raph_tune`, `w211_song_1`, `w211_song_2`, `w211_song_3`, `w211_song_4` | Raph (`w4_raph`); the four song lines are sung over the tune |
| `w211_j_wait` | journal (not spoken) |

## Tests

- `node tools/he-bundle.mjs`; `node tests/dialogue-check.mjs`: PASS (Hebrew 100 %, no new warnings). `node tests/module-parse.mjs`: PASS (452 files).
- `SERVE=1 node tests/tralu-211.mjs`: **10/10 PASS** (automated runtime only, SwiftShader; the final run after the egg's
  last change. An earlier run failed only the egg's new prompt check, because the bot stood 1.35 m off. That was a test
  placement, not the game). It starts from the chapter-2
  campaign save (format 5) through Continue. Chapter 2: into the cave by input, Take, the lines, in the pockets, the
  journal with the wait, flags reloaded without the postcard. Up the stair to the egg, twice. ISO (logged): the
  chapter moved to 4 by its flags. The tavern postcard and its pocket variant. Spaceship and shuttle to Otringal by
  menu (ISO placement 8 m from the port, as `travel.mjs` does). Raph: the song lines; the tune was asked for and
  returned `played`, because the headless page's audio was running (no one listened). 20 kashes once, the case out of
  the pockets, the journal done. Raph again: his after line, no tune, no kashes. Save & quit, then Continue: on
  Otringal, flags and kashes kept, the after line, the case gone from the cave wall.
- `SERVE=1 node tests/cave-stair.mjs` (the cave's door both ways): 20/21. The one failure is "3. from the bank south
  of the flight north over the kerb", outdoors on Citadel. It fails the same way, with an identical trace, on the base
  `30de4f87` (rerun once with `SHOTS=` after a screenshot timeout under load 19). It predates P211 and is not
  touched here. Both door checks pass.
- Not rerun: `wave4.mjs` C/D/E (by code: the postcard-first take still says "take it to him on Otringal", and Raph's
  give still contains "burned in the lid", "word with Madam Orla" and 20 kashes); `sewers-ways.mjs` 7.

Screenshots (deviceScaleFactor 2, play camera), in `captures/tralu-211/`: `tralu-211-1-case-in-cave.png`,
`tralu-211-2-raph-receives-case.png` (mid-song, guitar on his lap), `tralu-211-3-reward.png` (the toast), and an extra
`tralu-211-4-whole-egg.png` (the terrace: broken clutches, the whole egg by the gate).

**Code-only (not run):** Raph met before the case (`w211_raph_want`, `w211_raph_want2`, and the journal opening from
`w4r_met`); Sim's widened gate; the tune in the ending by the lighthouse; the Hebrew rendering of the ♪ lines (only
`dialogue-check` ran); the edited `sewers-ways.mjs` section 7.

**Not applicable:**
- *Death.* Nothing in the quest is timed or dangerous, and nothing is lost on a death: every step is a flag saved when
  its talk ends.
- *Missed throws.* No throw is involved.
- *Full inventory.* The quest item is listed from its flag (`items()`), and the pockets have no cap in this game.
- *Sequence breaks.* These are the point of the change: the case can be taken before or after the postcard, Fenn, or
  meeting Raph, and each order is covered by a line.

## Open, for others

- `story/wave8.js` DEED `raph` (the "open favours" line `w8o_raph`: "His guitar case is in Tralu's cave") still shows
  while the case is in the pocket, if the postcard or Fenn came first. Suggestion: start it only while `!w4r_case`.
  That file belongs to another owner.
- Luc's `rs_luc_3` ("Says he'll fetch it when he stops dreaming about it") still reads as if Raph were nearby. It is
  left as it is because it is dubbed.
- The tune needs a person's ear, and the egg needs a person's eye.
