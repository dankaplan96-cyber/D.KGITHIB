# PUZZLES-207 (P80, round 2 of "interesting puzzles"): Zoé's lighthouse dials and Nara's stamp

**Team-only. Spoilers.** The previous round is `PUZZLES-205.md` (Hesk's rope, Brosk's jar: now the default). From its
shortlist (§2) the user picked four; this round builds two of them:

- **Row 5**: chapter 3, Zoé's lighthouse dials;
- **Row 4**: chapter 9, Nara's stamp.

Another worker builds rows 6 and 3 (the well lid and the Whispering Cliffs, `?puzzles206=1`); nothing of theirs is
touched here.

Base `ccr-c1c2c4b9-dep6ed` at `7e68041d`. Labels as in `PROJECT_CONTRACT.md`. **Source-reviewed only** means read in the
code. **Automated runtime only (SwiftShader)** means a test bot drove it in headless Chromium. Nobody has played it.

## 1. Evidence and method

- **The same as round 1.** The LBA principles come from `docs/lba3-team/ADVENTURE_DESIGN.md` (ADV-1: P1 teach by
  showing, P2 a failure costs only a retry, P3 a recurring person helps more when asked again, P4 the puzzle's oddity is
  the story's evidence, P5 humour next to danger). Each pattern below is described in my own words; no original scene,
  line or solution is copied.
- **Not done**: no footage, manual or interview was consulted, and no original was played. Why players enjoyed these
  patterns is ADV-1's interpretation, not something measured.
- **The sequel**: both rows were re-read in today's code before building.
  - Row 5 is chapter 3 (`story/index.js` NUMBER: `zeelich: 3`), the code is `story/chapter2.js` (`c2dial`, `c2mic`,
    `c2_radio_freq`).
  - The other dial step in the same room is chapter 14's network station (base campaign: chapter 10), `story/network.js`
    `c10dial`, `LIGHT_CODE`, Arthur's needle. It has its own kind, its own flags (`c10_dials`) and its own lines. It is
    not changed. The marks this round adds are in the room it uses; with the switch on they are seen there, as plain
    décor (no prompt).
  - Row 4 is `story/council.js` case `nara`. The carbon of test 14 is `story/digtest.js`'s item `tstrip`: carried from
    chapter 4 (`dt_strip`) until the archive's comparison in chapter 9 (`cn_log`, story/cnline.js), which comes after
    the stamps.
- **The hint-ladder rule** (round 1): every puzzle ends in a rung that gives the answer plainly, so nobody is stuck.

## 2. What was built (behind `?puzzles207=1`; the default since APPROVALS-1, §7)

The switch is `src/game/puzzles207.js`. With nothing in the URL, or `?puzzles207=old`, the game is exactly as before.
To make it the default, change the one line the file names.

### A · Chapter 3, the lighthouse: "the old keeper's marks"

- **The beat (unchanged)**: Baldino has built the override key; the story cuts to Zoé in the Citadel lighthouse's lamp
  room. She sets the transmitter's three dials (sun, wave, star) and broadcasts the warning. The outcome is
  `c2_broadcast`, then back to Twinsen, as before.
- **Before**: Baldino's radio line gave the order as a riddle ("first what wakes us, then what the sea does, then what
  twinkles"), and the first wrong broadcast made him say it plainly.
- **Now**:
  - On the way in, Zoé asks herself the order (`c2_zoe_in`, as before). Baldino's call breaks up: "The dials go in
    order, first... the old keeper... (static)". Zoé: "He must have marked the order somewhere in here."
  - The old keeper painted white strokes on the glass of three windows, at eye height: one, two and three. They are not
    in order round the room: three left of the transmitter, one over the microphone's table, two over the keeper's
    desk, by the clock.
  - Placement was measured, not guessed: a probe projected the glazing onto the room camera's picture every 5 degrees.
    The panes it sees face on are 170 to 280 degrees, and the transmitter covers 180 to 225. A second probe mapped the
    floor she can stand on: the panes right of the transmitter are behind it. So the marks are at 236, 263 and 284
    degrees. A first try on the dado under the sill was hidden behind the furniture, and one at the side panes was seen
    edge-on.
  - **E at a mark** (prompt "Inspect"): Zoé reads it and says what that window looks out on. Each prompt's point is near
    the glass, so where she stands to read a mark it is nearer than the dials or the microphone; the desk's mark is read
    from past the desk's far end, where nothing else is in reach.
    - One stroke: "It looks out where the sun comes up: the keeper's first look of the day."
    - Two strokes: "Right below, the sea rolls in on the rocks, wave after wave."
    - Three strokes: "Nothing out this way but open sky. When the lamp is lit, that's where the stars come out."
  - The player puts the two together: the strokes give the order, the view gives the dial's picture. Sun, wave, star.
  - The objective counts the marks read: "The old keeper's marks (n/3)".
- **The pattern**: observe the room, then apply it (P1). Zoé acts on her own wits in her one playable scene of the
  chapter; the riddle that gave the answer is now something she works out.
- **The hint ladder**:
  1. Her line on the way in: the keeper marked it somewhere.
  2. The marks glint (a small burst of light, every 2.2 s, on the marks not read yet) and Zoé says "Something's painted
     under that window". This comes after any of: three dial turns with no mark read; 40 s in the room with none read;
     the first wrong broadcast. So the rung comes without pressing the microphone.
  3. The second wrong broadcast: Baldino comes back through, "Sun, wave, star. In that order!" (the old `c2_radio_wrong`).
  4. The third: STUCK-190's plain toast (`p190_c2_mic2`: which dial is which word).
- **Failure**: a wrong broadcast is static and costs nothing (P2). The first is Zoé's "Just static" only, no answer.
- **Flags** (new, saved): `p207_marks` (a bit per mark read), `p207_wrong` (wrong broadcasts), `p207_glint`.
- **Cost**: the marks are 6 thin boxes in one painted colour, merged by the room's kit into one mesh. They are built only
  with the switch on. Measured from the stair, on the same path in both modes: 67 draws ON and 67 OFF; 94 meshes in the
  room against 93 (the one merged mesh).
- **Files**: `interiors.js` (`R.keeperMarks`, its own list, not `room.searches`, which `containers.js` reads),
  `story/chapter2.js` (`p207Read`, `p207Turned`, `p207Glint`, `p207Wrong`, `p207Tick`; the entry lines; the objective).

### B · Chapter 9, Zeelich: "something off the drill"

- **The beat (unchanged)**: the petition needs two citizens' stamps, Nara's and Oku's; then the clerk, the council. The
  outcome is `c9_nara`, as before. Oku's half (the mills) is not changed.
- **Before**: Nara heard Twinsen's case and stamped at once, remembering Zoé's broadcast.
- **Now**:
  - Nara, shown the petition: her customers have family on the drill crews, they are frightened (`c9_nara_1`, as
    before). Twinsen makes his case (`c9_tw_n1`, as before). Nara: "Words, Twinsen. The project has words too, and
    nicer ones. Show me something off the drill itself, something the crews would know, and you'll have my flower."
  - A menu opens, **Show Nara**: the things he carries, by their inventory names, and "Nothing yet".
  - **The carbon of test 14** (torn off the recorder at the bore's test stand on Desert Island, chapter 4): Twinsen reads
    her the traces; Nara: "Three, a rest, three more... The crews talk about a knock in the ground between shifts, and
    the foremen call it settling. Give me that petition." The stamp (`c9_nara_stamp`, as before).
  - **Anything else**: "That won't mean a thing to the crews. Something off the drill itself."
  - He keeps the carbon: the archive's comparison needs it later in the chapter (`cn_compare`).
- **The pattern**: earlier action matters later (P3), and reading a person (what would convince *her*: her customers'
  families, who hear the project's words every day). Vesk called the knock "settling" on the wire in chapter 4; the
  crews' foremen say the same word, and the carbon shows what it is.
- **The hint ladder**:
  1. Her want, said on the first ask.
  2. Twinsen: "Off the drill itself... I had my hands on its test stand, on Desert Island." Said on asking her again,
     or after the first wrong thing shown. The journal's chapter-4 entry (`dt_j_test`) already ends "I kept the carbon".
  3. After a second wrong thing, and on each ask after that: the toast "Talk to Nara and show her the carbon of test 14."
- **A game without the carbon**: a save from before the bore-test thread (`dt_v` unset) never ran the test, so there is
  no carbon in its story. There, Nara stamps as before (today's lines). Fetching a copy from the archive was considered:
  the archive is behind the clerk, who needs both stamps, so it would be circular. See §6.
- **Flags** (new, saved): `p207_naraAsk` (asks), `p207_naraNo` (wrong things shown).
- **Cost**: none (a menu and lines).
- **Files**: `story/council.js` (`p207Strip`, `p207Nara`, `p207Show`).

### New lines

All are in `text/puzzles207.js`, with Hebrew in `text/he/puzzles207.js` (`node tools/he-bundle.mjs` run).

**Needs dubbing (12 spoken lines):**

- A, Baldino on the radio (1): `p207_radio_cut`.
- A, Zoé (5): `p207_zoe_cut`, `p207_zoe_glint`, `p207_mark_1`, `p207_mark_2`, `p207_mark_3`.
- B, Nara (4): `p207_nara_want`, `p207_nara_wait`, `p207_nara_no`, `p207_nara_yes`.
- B, Twinsen (2): `p207_tw_think`, `p207_tw_show`.

The mark lines are said from a computed key (`'p207_mark_' + n`), so `tests/dialogue-check.mjs` counts 9 of the 12 as
spoken; `tools/voices/dub.mjs` may need them named.

**Not spoken (no dubbing)**: the objective line `p207_sub_marks`, the menu's title `p207_m_title` and item
`p207_m_none`, the toast `p207_how_strip`.

**Reused, already dubbed**: `c2_zoe_in`, `c2_mic_wrong`, `c2_radio_wrong`, `c2_dial_*`, `c9_nara_1`, `c9_tw_n1`,
`c9_nara_stamp`, `c9_nara_after`. No existing line was changed.

## 3. Saves

The outcome flags are the old ones (`c2_broadcast`, `c9_nara`), so a save from either mode, before, during or after
either puzzle, loads in the other. The `p207_*` counters are ignored with the switch off.

- **A solved in either mode**: the broadcast is made.
- **A mid-puzzle, either mode**: as before, a save made in Zoé's segment loads in the workshop as Twinsen
  (`applyFlags` clears `c2_zoeStart`); Baldino starts the segment again, the dials back at the start.
  - ON → ON: the marks read, the wrong count and the glint are kept (the ladder does not go back).
  - ON → OFF: the old riddle; no marks in the room.
  - OFF → ON: the broken call and the marks.
- **B solved in either mode**: the stamp is on.
- **B mid-puzzle, ON → OFF**: Nara stamps on hearing him (today's route).
- **B, OFF → ON before the stamp**: the flags are the same; the new route starts.
- **B, a chapter-9 save with no carbon**: today's route (nothing asked for that the save cannot get).

## 4. Tests

All results are **Automated runtime only (SwiftShader)**: headless Chromium, `SERVE=1`, one browser at a time on a shared
machine (the 1-minute load under 8 before each start). A bot that knows the solutions played the steps. That shows the
puzzles work and the ladders fire; it does not show that a first-time player would find them. Discoverability and fun
are design judgments, waiting for a person to play.

| Test | Result | Notes |
|---|---|---|
| `node tests/dialogue-check.mjs` | **PASS** | Hebrew 100 % (7254 of 7254). 234 warnings, the same as before this work. Run again after the last merge (`3c6b3d24`). |
| `node tests/module-parse.mjs` | **PASS** | 487 modules. |
| `SERVE=1 node tests/puzzles207.mjs` (new) | **26/26** | After the merge of the branch head (PUZZLES-206A and the night's work). A: 14 checks, B: 12 checks; 7 pictures. |
| `SERVE=1 QUERY=puzzles207=1 node tests/chapter2.mjs` | **22/22** | Chapter 3 end to end with the switch on: Zoé reads the three marks (E at each) before the dials. |
| `SERVE=1 QUERY=puzzles207=1 node tests/chapter9.mjs` | **24/24** | The council with the switch on: Nara's stamp by the menu (the carbon clicked); the carbon kept. |
| `SERVE=1 QUERY=puzzles207=1 node tests/chapter10.mjs` | **33/33** | The network chapter with the switch on: its own lamp-room dial step (every dial by input, the relay, Zoé takes the bank), unchanged, with the marks in the room. |

**What `tests/puzzles207.mjs` checks** (the chapters reached by their flags; each step then played by input through
`tests/lib/player.js`: walking, E, talk, a menu item clicked).

Part A, the lighthouse:
- ON:
  - Baldino (talk) builds the key; Zoé in the lamp room; the broken call and her line; the objective "marks (0/3)";
  - three marks built;
  - three dial turns with no mark read: the glint and Zoé's line;
  - a first wrong broadcast: static only, no answer;
  - each mark walked to and faced: the prompt there is the mark's (not a dial's or the mic's; where she stood is
    logged); E: its line; any order; the objective (3/3);
  - **save, Continue**: back in the workshop as Twinsen; the segment again; the marks, the wrong count and the glint
    kept; the dials back at the start;
  - a second wrong broadcast: Baldino's "Sun, wave, star"; a third: the STUCK-190 toast;
  - the dials set by input; the broadcast; back to Twinsen.
- Saves across the switch:
  - the ON mid-puzzle save, loaded OFF: the old riddle, no marks, no marks line;
  - an OFF mid-puzzle save, loaded ON: the broken call and the three marks; solved from there.
- OFF: the first wrong broadcast gives the order at once (the old way); solved.
- The draws (above): 67 against 67.

Part B, Nara:
- ON:
  - the petition shown: her want; the menu "Show Nara" (in this chapter 9: *Carbon Copy of Test 14*, *Petition*,
    *Nothing yet*);
  - *Nothing yet*: no stamp;
  - asked again: "Something off the drill"; Twinsen's test-stand line; the menu;
  - the petition shown: her "won't mean a thing"; again: the toast naming the carbon;
  - **save, Continue**: the counts kept; asked again: the toast at once;
  - the carbon shown: his line, hers, the stamp; **the carbon still carried** (for the archive's comparison);
  - asked after: no menu, none of the puzzle's lines.
- Saves across the switch:
  - the ON mid-puzzle save, loaded OFF: today's route, the stamp at once;
  - a chapter-9 save with no carbon (the bore-test flags taken out), ON: today's route.
- OFF: today's route.

**Found and fixed by the runs:**
- The first marks, on the dado under the sill, were hidden behind the furniture; on the side panes they were seen
  edge-on. A probe measured the panes the room camera sees (§2 A).
- The panes right of the transmitter are behind it: a floor probe (the walkable cells at 0.2 m) showed nowhere to stand
  there, and the dial bank's end took the prompt. All three marks are now on the left, where she can stand, and a mark's
  prompt is ranked 0.35 m nearer than measured (at a dial's or the microphone's own place those still win).
- The draws were first compared across two different paths (a new game against a continued one: 147 against 67, not
  comparable); they are now measured on the same path in both modes.

**Not verified**:
- a person's play: whether a first-time player looks at the windows before the glint, and puts strokes and views together;
- whether "Show Nara" reads as a choice to make, with only three entries;
- 30/60 FPS (nothing here is timed); muted play (every answer is also a line or a toast);
- the 40 s trigger of the glint (rung 2) was not run (the three-turns trigger was); the glint flag after Continue is
  kept (checked: `p207_glint` saved), but its particles after a Continue were not pictured;
- the glint's draw cost (particles, every 2.2 s while unread marks remain) was not measured;
- the dial and mic prompts were checked only at their own points and at the marks' stances, not everywhere in the room.
- the other suites named in §5.

**Sheet**: `captures/puzzles-207/sheet.jpg` (`tools/puzzles207-sheet.py` from the test's `SHOTS=` pictures; the full-size
shots are not committed). Row A: before (the lamp room, the radio gives the order); after: the marks, a zoomed cell of
the glazing (two by the clock, one over the microphone's table, three left of the transmitter), the glint hint (zoomed,
just after a burst: a one-off capture, not a suite), Zoé
reading a mark. Row B: before (Nara's first line, she stamps on asking); after: the "Show Nara" menu, the carbon shown.

## 5. Before making it the default

- The switch line, and with it the `P207` test of `QUERY` in `tests/chapter2.mjs` and `tests/chapter9.mjs` (each has its
  own regex; flip it as `chapter4.mjs`/`chapter5.mjs` did for 205), and `tests/puzzles207.mjs`'s boot (it asks for `=1`
  and `=old` explicitly, so it needs no change).
- `tests/playthrough/06-zeelich.mjs` sets the dials from its own knowledge and never reads a mark. Not run with the switch
  on: its `P.use` has no `kind`, and a mark's prompt is ranked 0.35 m nearer, so check that E still lands on the dial
  bank and the mic there.
- Suites that talk to Nara in chapter 9 by input and expect one talk to stamp (grep `talk('nara')`), not run here:
  - `tests/playthrough/12-council.mjs` (the 'Nara' step: `P.talk('nara')` then `c9_nara`): it would need a pick of the
    carbon from the menu (`P.menuPick`) after the talk;
  - `tests/zeelich-life.mjs` line 241 (`stamp` read after one talk): the same.
  - `chapter9.mjs` has the switch branch now. `equip2b.mjs` sets `c9_nara` by flag first. The other suites that name
    `c9_nara` (`exp-*.mjs`, `no-air.mjs`, `second-shift.mjs`, `cast-rounds.mjs`) set it by flag.
- `tests/chapter10.mjs` with the switch on: 33/33 (§4).

## 6. Questions for the user

1. **Turn it on?** One line in `src/game/puzzles207.js`.
2. **The menu.** It lists everything he carries. In the test's chapter 9, staged by flags, that is three entries
   (*Carbon Copy of Test 14*, *Petition*, *Nothing yet*), so the carbon is close to forced; a played inventory may be
   longer (not measured). Keep "everything he carries", or offer a fixed short list (the carbon, the petition, "tell her
   about Zoé's broadcast") so the choice is between plausible things?
3. **No carbon, no puzzle.** A save from before the bore-test thread keeps today's route. Acceptable, or should Nara ask
   for something else there (for example the evacuation plan she saw in chapter 3)?
4. **The marks' views** are said by Zoé, not drawn: the lamp room's glazing is one daytime seascape all round. Should
   the art workers give the three windows distinct views later?
5. **The three look-lines, before dubbing.** They were written for marks spread round the room; the camera and the floor
   put them on neighbouring panes (236, 263, 284 degrees). Three outlooks a few metres apart (sunrise, the rocks below,
   open sky) may read oddly. Keep them, or reword them as what the keeper watched from each window (first light, the
   tide on the rocks, the first star) rather than what is there?
6. **"(static)"** is inside Baldino's spoken line `p207_radio_cut`: the dub should play static there, not say the word.

## 7. APPROVALS-1 (the user, 1.12): on by default

- **The switch**: `src/game/puzzles207.js` now reads `!/[?&]puzzles207=old\b/.test(Q)`. Nothing in the URL (or
  `?puzzles207=1`) is the puzzle; `?puzzles207=old` is the game as it was. The `P207` copies in `tests/chapter2.mjs`
  and `tests/chapter9.mjs` read `!/puzzles207=old/` the same way (as `chapter4.mjs` does for 205).
- **The suites named in §5**:
  - `tests/playthrough/06-zeelich.mjs` (Zoé at the dials): reads the three marks first (E at each, `kind: 'p207mark'`),
    then the dials and the microphone with `kind: 'c2dial'` / `'c2mic'`, so a mark's nearer prompt cannot take the E;
  - `tests/playthrough/12-council.mjs` (the 'Nara' step) and `tests/zeelich-life.mjs` (chapter 9's first talk): when
    the Show Nara menu opens, the carbon of test 14 is picked (by its name, English or Hebrew); with no carbon in the
    save (no bore test) or `=old` she stamps on asking, as before.
- No line was changed; no new line (Hebrew unchanged, `dialogue-check` PASS).
- **Results** (automated runtime only, SwiftShader, `SERVE=1`, the defaults):
  - `puzzles207.mjs` 26/26; `chapter2.mjs` 22/22 (the marks read); `chapter9.mjs` 24/24 (the carbon shown from the menu);
  - playthrough `06-zeelich` from `base-05` PASS: the three marks read by E (`p207_marks` 7), the dials, the broadcast;
  - playthrough `12-council` from `base-12` PASS; that save has no bore test (no carbon), so Nara stamped on asking, the
    old route, by design (the menu path is `chapter9.mjs`'s and `puzzles207.mjs`'s);
  - `zeelich-life.mjs`: see the APPROVALS-1 report (its first run's one FAIL was Tuppa's talk, not Nara's).

## Resumable checkpoint

- **Done**: A and B behind `?puzzles207=1`, committed on this worktree branch with `tests/puzzles207.mjs` (26/26);
  `chapter2.mjs`, `chapter9.mjs` and `chapter10.mjs` take `QUERY` (22/22, 24/24, 33/33 with the switch on).
- **To make it the default**: the switch line, and `tests/playthrough/12-council.mjs` and `tests/zeelich-life.mjs` (§5).
- **Next**: a person plays both; dub the 12 lines; the user answers §6.
- **Merging**: `src/game/he-text.js` is generated; on a conflict take either side, then run `node tools/he-bundle.mjs` and
  `node tests/dialogue-check.mjs`.
