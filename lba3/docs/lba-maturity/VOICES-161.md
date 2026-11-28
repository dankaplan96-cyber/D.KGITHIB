# VOICES-161: one line, one Expressive performance; the robotic voice removed (P161, P163, P153)

The user, 27-28.11, playing the pilot:
- P153: "The Expressive voice sometimes sounds robotic for some characters, e.g. Vesk and Gilbert (it used to sound fine)."
- P161: "The Expressive voice must be like what we had before: it sounds like English, in punctuation and roughly in
  letters, and each sentence must be its own: the same sentence must not sound different each time."
- P163: "There are still robotic voices: the guard, when you enter, complains in a robotic voice and then there is a
  normal voice." "Delete the robotic speech files; they pop up now and then."

Branch `voices161-cont`, rebased on `origin/ccr-c1c2c4b9-dep6ed` (aa8298e6). It carries the earlier, cut-off run's
`voices161` commit (5eedc61f after the rebase), the work that run left uncommitted (531290ad), and this run's commits.
Take `voices161-cont`. `voices161` (7d31e7fd) is the older base, so it lacks everything after its first commit.

Evidence labels: **Source only** (read in the code and its history), **Automated runtime only (SwiftShader, headless
Chromium)**, **Rendered, not auditioned** (no one here can listen). Nothing here says how a voice sounds to a person.

## 1. What caused it (Source only, checked against 64e60b33, the build before this work)

1. **The robotic voice was the live formant synthesis, used as a fallback.** In `voice.js` before P161, a line whose
   phrase bank was not decoded within `BANK_WAIT = 0.3` s was synthesised by the sample-level formant synthesiser
   (`voicesynth.js`, run on a worker) instead of being played from the bank. Banks were asked for only when their
   speaker began, or once a second for the NPCs within 20 m (`driveMouth`, by `n_<def.id>`).
   - **The depot guard** (`n_dw_guard`) is one of the depot's watch, not an NPC, so nothing loaded his bank ahead. His
     first line (`dw_warn` / `dw_warn_valve`) waited 0.3 s and was synthesised. During the transition to the gate his
     bank decoded, so `dw_warn_out` played from it. That gives the user's "a robotic voice and then a normal voice".
   - **Vesk and Gilbert** have their own banks of 0.51 and 0.57 MB. Over the pilot's network, their first line in a
     scene could miss the 0.3 s and be synthesised. That explains "sometimes" (P153).
   - **Peoples without banks** were always synthesised: elves and gnomes, Zeelich's triangle-heads, Mosquibees, moles,
     Spheros, Oren and the big creature.
2. **The same sentence varied for two reasons.** The clip choice avoided the last six clips each bank had played
   (`recent`). Twinsen also said "hm" before a line when the previous speaker had asked a question or voiced a worry,
   on 2 lines in 3 by the text's hash. So a line depended on what came before it.
3. **"As before": the Expressive selection barely changed between 14.11, when the user liked it, and 23.11.** The
   diff of `voice.js` 786d8edf8..61264ab0 adds voices, aliases, the Hebrew to English source (`spoken`) and the
   planned length. It does not change how clips are chosen. What the user heard as a change in the pilot was most
   likely the synthesis fallback, which network delays make audible more often. That is inferred, not measured on the
   pilot. Steering the choice by the line's letters (section 3) is new. It is not a restoration.

## 2. What changed

**One line, one performance** (`voice.js` `lineClips`, `exprClip`, `hesitates`). A line's clips are a pure function
of the bank, the speaker, the line's English text, its plan and metadata, and the time it must fit. Recently played
clips and the previous speaker no longer count. Within a line, no clip repeats while the bank has another. Twinsen's
"hm" now comes from the line itself: it opens hesitantly ("Well", "Hm", "Er", "Maybe", "I think", "I don't know"...),
or its metadata asks for one. A film line that had to wait for its bank gets the same performance as with the bank at
hand. It is fitted to the whole subtitle and released when the subtitle ends. (Source only: no suite voices a film line
whose bank came late.)

**English-like phrasing.** Clauses follow the punctuation, as before (`voiceplan.js clauses`): each clause's
intention, its pause (comma 0.13 s, `;:—` 0.2 s, stop 0.3 s, ellipsis 0.42 s), the sentence's ending, and the clause's
syllable count from the written syllables. New: among a clause's variants of the chosen intention and length, the
clip nearest to the clause's own letters is chosen (`lettersOf`, `letterLike`: each written syllable's onset
consonant class and vowel, against the clip's measured syllables).

**No synthesis in the game.** The files and the code that synthesised speech are gone: `voicesynth.js`,
`voicewords.js` (the Words engine and its worker), the live formant chain in `voice.js`, and the tools that only fed
them: `tools/voice-render/synth.mjs`, `listen.mjs`, `build-banks.mjs`, `p18.mjs`, `v2.mjs`. The bundle (`node
tools/bundle-artifact.mjs`, built locally to a scratch file and not published) contains no speech synthesis. Its only
remaining `_synth` is `audio.js`'s sound effects. The two Voice Styles both play Piper phrase banks: Expressive
(`assets/voice2`) and Classic (`assets/voice`). Neither bank set was synthesised by the game's engine. Both are listed
in the manifests as Piper renderings.

**Loading, so that a line is not silent either.**
- A line whose bank is not in yet waits for it (`BANK_WAIT` 2.5 s) and then plays once from it.
- If the bank is still not in after the wait, that line is silent with its text box. A later start never happens.
- Once the game is up, every bank of the voice style in use is fetched ahead, families first and then the main cast,
  starting 3 s after the first lines.
- `driveMouth` prepares nearby NPCs by the name their lines are said under (`def.name`).
- This run adds: a bank's bytes are kept once fetched (7.3 MB for all of Expressive), so a bank evicted from the five
  kept decoded is decoded again without the network. A bank that failed (for example, the network dropped) is asked
  for again after 20 s instead of staying silent for the session.

## 3. Measured (Automated runtime only / Rendered, not auditioned)

`tools/voice-render/listen-161.mjs` renders through the game's own Babble and the voice bus, offline. The results are
in `captures/voices-161/measurements.json`.

| | before (64e60b33) | now |
|---|---|---|
| The opening's Twinsen-Zoé exchange said twice: are both sayings the same clip sequence? | no (Twinsen's two answers took other variants the second time) | yes |
| Sample jumps > 0.25 in the voice (clicks), every render | 0 | 0 |
| Voice loudness, the exchange | -17.5 LUFS, true peak -2.0 dBFS | -16.7 LUFS, -2.3 dBFS |
| The guard's two lines | synthesised when the bank was late (no clips): -17.9 LUFS | 8 clips from his bank: -17.4 LUFS, -1.6 dBFS |
| Cast sampler (14 lines) | | -16.5 LUFS, -2.0 dBFS |
| A 144 s conversation (the well row, Vesk, Doran, the well row again) | | -17.1 LUFS, -1.7 dBFS; 78 clips, 50 distinct; the most heard clip 4 times (the row said twice) |

**The letters' steer over every English line of the game** (5,399 lines said in turn by ten speakers; 15,462
clauses). The letters changed the chosen clip in **49 %** of clauses and in 4,301 lines. The mean letter likeness
of the chosen clips is **0.31** with the steer and **0.20** without, on a scale from 0 (nothing alike) to 1 (every onset
consonant class and vowel alike). A bank holds 1 to 4 variants of each intention and length, so the letters steer
the voice only roughly. Punctuation, clause pauses, intentions and endings are followed fully. Nothing here
establishes that the result sounds more like English to a listener.

## 4. Every path a line could take to a robotic voice, and what it does now

| Path | Before | Now |
|---|---|---|
| Bank not decoded within 0.3 s (cold bank, late network) | synthesised | waits up to 2.5 s, then plays once from the bank; still not in: silent with its text |
| A people without banks (elves, tri, bees, moles, Spheros, Oren, the big creature) | always synthesised | nearest people's family bank (`FAMILY_OF`), moved toward their own pitch (at most 1 semitone in Expressive, 1.5 in Classic) |
| Machines (`n_drones`, robot race) | synthesised | silent (no bank) |
| A bank file missing or failing (404, a dropped network) | synthesised | silent; asked for again after 20 s |
| Manifest missing (a package without banks) | synthesised | silent |
| Words style (P18), a saved `words` | Words engine | gone; a saved `words` loads as Expressive (as since 14.11) |
| Overhead remarks (P116), films' subtitles, dialogue boxes | the same Babble, so the same fallback | the same Babble: the same rules |
| Hebrew on screen | voiced from the English source | unchanged |
| Narration, signs and notes (no speaker) | the typing blip | unchanged (the UI tick, not a voice) |
| `?voicelab` (developer only) | Words styles | Expressive and Classic only |

## 5. Audible changes for the user's pick (Rendered, not auditioned)

- Twinsen no longer says "hm" before answering a question or a worry, unless the line itself opens hesitantly or its
  metadata asks for it. The opening exchange is the case: before, both of his answers to Zoé began with "hm"
  (`1-twinsen-zoe-ab.mp3`).
- Elves and gnomes, triangle-heads, Mosquibees, moles, Spheros, Oren and the big creature now speak recorded phrases
  from another people's family (Rabbibunny, Esmer, Grobo or Quetch) instead of their own synthesised timbre. Sendell
  keeps his own bank. These speakers now share a recorded speaker with someone else (voice-161 2a; pitch moved by at
  most a semitone, pace and pauses their own):
  - Oren (`quetch-m-1`) with Quetch residents such as Farmer Harro (`n_farmer1`)
  - a Mosquibee (`n_zbee1`) with a Sphero (`n_sphero1`) (`bunny-f-1`)
  - the big creature (`n_dinofly`) with the pier's Grobo guard (`n_guard`) (`grobo-m-1`)
  - a triangle-head (`n_ztri1`) with Aven (`n_aven`) (`esmer-m-3`)
  Drones are silent.
- A line whose bank arrives more than 2.5 s late is silent instead of robotic.
- The guard's first line is his own recorded voice, the same voice as his second.
- When the guard spots Twinsen, the guard dog's bark (`audio.js 'bark'`, two short sawtooth sweeps) plays at the same
  moment. It is a sound effect, not a voice. It has not changed. If the user still hears something robotic at the
  depot entrance, this is the next candidate.

## 6. Listening files (Rendered, not auditioned; open them directly)

`captures/voices-161/`, each A/B file being A, a beep, then B:
- `1-twinsen-zoe-ab.mp3`: the opening's Twinsen-Zoé exchange, said twice, over `well.mp3`. A is the Expressive voice
  before P161 and B is now. In B both sayings are identical. In A they differ.
- `2-guard-robotic-ab.mp3`: the depot guard's warning and his line at the gate. A is the old synthesis, rendered with
  no banks, so both of A's lines are robotic. In play only the first was (his bank had come in by the second). B is
  now: both lines from his bank.
- `3-letters-ab.mp3`: the same exchange now. A chooses clips by punctuation alone. B adds the letters, as the game does.
- `4-cast-sampler.mp3`: "Where did all the water go?" spoken by Twinsen, Zoé, Arthur, Baldino, Vesk, Sendell, Oren,
  Gilbert, Mira, Doran, the desert trader and Tilde, then Zoé concerned and Zoé relieved.
- `5-conversation-1min.mp3`: 144 s of chapter 1 (the well row, Twinsen and Vesk, Doran, the well row again), over
  `well.mp3`, for repetition and fatigue.

Rebuild: `node tools/voice-render/listen-161.mjs captures/voices-161 <the lba3 dir of 64e60b33>`. Extract that tree
with `git archive -o old.tar 64e60b33 lba3/src lba3/assets/voice lba3/assets/voice2 lba3/README.md lba3/tests/lib
lba3/tools/voice-render`, then `tar -xf`.

## 7. Tests (Automated runtime only, SwiftShader; one run each after the last change)

| Suite | Result |
|---|---|
| `voice-161` (SERVE=1) | **PASS 15/15**: 0 the sweep (284 speakers; only `n_drones` has no bank; no synthesis left); 1 the guard's two entry lines (`dw_warn_valve`, `dw_warn_out`), each heard once, from his bank, as issued; 1b a cold bank answered 0.9 s late, waited for and voiced once; 1c a bank answered 4.6 s late, silent, nothing begun late, the next line voiced; 2a-2d 27 lines from every kind of speaker (Vesk, Gilbert, families, the former synthesised peoples), each voiced once from its bank, and the same line twice (and after other lines) the same phrase sequence and the same clips actually scheduled; 2e every one of the 282 speakers with a bank: the same line planned twice, other lines between, the same fingerprint; 3a-3c instant reveal, next line, rapid skipping; 4 a 404 bank silent; 5 Classic deterministic; 6 muted |
| `opening-tutorial` (SERVE=1) | **PASS** (48 checks) |
| `chapter2` (SERVE=1) | **PASS** (21 checks) |
| `dialogue-check` | **PASS** (6,637 keys; Hebrew 6,642/6,642). No player text changed |
| `walkers` (SERVE=1) | **PASS** (37 checks) |
| `voice-2` (SERVE=1; covers the film path: pause and resume in a cinematic) | **PASS 9/9**, after its tense exchange was given Vesk's line as DIALOGUE-EDIT rewrote it on 15.11. The old text had no metadata, so the "annoyed" check failed whatever the voice did |

"One voice at a time" in `voice-161` counts utterances that are still sounding and not released, taken from the
utterances themselves (`_play`), not from `Babble.active`, which can only read 0 or 1.

`voice-161` also ran during its own fixes. The line above is the run after the last code change.

Retired with the synthesis: `tests/voices.mjs` and `tests/voice-phrase.mjs` (KNOWN-FAILING.md, "Retired by
VOICES-161"). `voice-2` section 4 now requires the same line five times to be the same performance (it used to require
the opposite). `voicelab-smoke` lists two styles. Neither `voicelab-smoke` nor `menus` was run here.

## 8. Not verified

- How any voice sounds. No listening was possible here: every file above is rendered for the user's ear.
- The pilot's own network timing. The 2.5 s wait and the prefetch were tested with banks answered 0.6 to 4.6 s late
  through request routing, not on itch.
- Old saves: nothing in the save format changed. The saved `voiceMode` is read as before (`expressive` or `classic`,
  and `words` becomes `expressive`).
