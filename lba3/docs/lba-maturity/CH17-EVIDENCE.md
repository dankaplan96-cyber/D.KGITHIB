# CH17-EVIDENCE: the evidence thread, to the end of chapter 17 (11.12)

Source: `CH17-30-PLAN.he.md` (chapter 17, B "evidence": the HQ chain moves here; the end, "Tomorrow we hear him."). Follows
`CH17-COUNCIL.md`, which opens the thread (`c17_cat` = 1, "Merrow keeps the Library's catalogue"), and runs beside
`CH17-HEAT.md` (thread A). Registry row 318. Everything new is behind the chapter's switch, `?ch1718=old`
(`src/game/ch1718.js`); with the island off (`?principal68=old`) nothing new appears either. Nothing new is under
`?principal68=old`.

## Reusing HQ-613

HQ-613 (`HQ-613.md`) already has Brannoc the locksmith (`p68_lock`), Corporal Tull at FunFrock's old gate (`p68_guard`),
the gate's one key, the two barred leaves and the guardroom behind them (`p68_hq`), with 21 dubbed lines. (The brief calls
them Brannok and Tol; the game's names are kept.) This thread goes through all of it and adds no second locksmith, gate,
key or room:

- **The gate keeps its one key.** The two halves open something HQ-613 left shut: a records cabinet in the guardroom
  ("the rest of the fortress stays shut").
- **One Brannoc errand.** On a save where the gate is shut and he has not given its key, he gives HQ-613's own gate key
  in the same talk as his half (setting HQ-613's own flags `p68_hq_told`, `p68_hq_filed`, `p68_hq_key`). The gate then
  unlocks through HQ-613's own prompt and line. On a save that already holds the key or opened the gate, he gives only
  the half and the step skips the gate.
- **No families' precondition.** HQ-613's own start needs the chapter-8 families' story (`p68_told`); chapter 17's
  route does not.
- **HQ-613's lines are unchanged.** The new lines are new keys. Merrow's, Brannoc's and Tull's own lines (#68, HQ-613)
  come back whenever this thread has nothing to say. `story/p68.js` asks this thread first (one call at the top of
  `talkFirst`).
- **Reused names.** HQ-613's gate line names the lock's maker's mark ("a small B"), and FunFrock's margin note draws it.

## What the player sees

1. **The catalogue (the Library).**
   - Merrow: "Borrow? He wrote in them. In ink. Three books, and I know which, because I catalogued the damage." He sends
     Twinsen to the catalogue, under F.
   - The catalogue (Read) names the three books and where they stand: back wall by the ladder, back wall left of the
     middle, left wall nearest the door.
   - Each book is a little out of its shelf with a slip of paper in it (Read): FunFrock's note in the margin. The three
     can be read in any order, with or without the catalogue first.
   - When the third is read, Twinsen: "A survey, a cabinet with a two-part key, and a small B. Brannoc made that lock."
   - The step counts the books (0 of 3 … 2 of 3).
2. **Brannoc.** Twinsen tells him about the cabinet; Brannoc asks what is behind it; Twinsen: "A survey from twelve
   years ago. The council needs it to hear Vesk fairly." Brannoc cuts the officer's half (and the gate's key, see
   above). He says where the guard's half is and both ways to get it: "He'll want a signed order. Or he won't hear you,
   if you're quiet about it."
3. **Tull's half.** It can be got in either of two ways; both set the same flag.
   - **The order.** Tull himself: "I'd need a signed order. Twelve years, and nobody has signed me a thing." At the
     council's table Amaru writes one; Sela signs for Zeelich, the mayor for Citadel ("The first thing we've agreed on all
     day"). Given to Tull: "Two seals and a proper signature. Twelve years I've waited for one of these. ... I'm going to
     frame this."
   - **Discreet.** The half hangs on a nail on the east side of Tull's sentry box. In Normal, Athletic or Aggressive the
     prompt is Take, and Tull hears it: "Halt! ...Oh, it's you. That hook is the guard's business." The Discreet tip shows
     once. Nothing is lost. In Discreet the prompt is Take Quietly and the half comes off. Talked to afterwards, once:
     "Funny. I'd have sworn there was a key on that hook. ...Nobody ordered me to count them."
4. **The records cabinet (the guardroom).**
   - Through HQ-613's gate. A tall iron cabinet stands by the right-hand wall, with two keyholes, OFFICER and GUARD.
     Without both halves it can only be looked at.
   - With both, it unlocks and its doors swing open. Inside are three gauges over three taps. Twinsen says what the
     pipes show: "Each outer tap has a pipe to the gauge above it. And every tap feeds the middle gauge."
   - The pipes are painted on the back plate: copper from each tap up to its own gauge, and a brass manifold from all
     three into the middle gauge.
   - **The pressure puzzle** (see the card below): each gauge has a green band at its right reading.
     - The outer gauges read their own tap; the middle gauge reads all three added.
     - Each tap turns shut → half → full → shut.
     - **A wrong combination:** past 2 on the middle gauge, the needle swings into the red. After a moment the cabinet's
       safety lifts with a hiss and a puff, and all three taps spin back to shut. Twinsen says once: "Too much for the
       middle gauge. It takes from all three taps, so they add up." That is the reset.
     - **Right:** every needle in its green. Twinsen: "Heat's going down the old line to the Library, and the drawer's
       come loose." The drawer slides out.
   - **The survey file** (Take): SURVEY No. 1, by order of FunFrock. On its last page: "Enough heat for every house, or
     for one great shield. Not both." The figures stop there. Twinsen: "That's the first half of Vesk's figures. He
     copied them from here and carried on."
   - Merrow, talked to after: "Something knocked under the floor, and the radiators went warm. First time in twelve
     years." This is the old headquarters' own line to the Library's radiators. The heat column outside belongs to
     thread A and is not touched.
5. **The council.** Walking into the hall with the file:
   - **Heat thread done** (`c17_heat_done`, and after Mira's word for it): the end scene. Twinsen stands behind the
     lectern and the file lies on the council's table.
     - Twinsen: "FunFrock's first survey..."
     - Sela: "That's the first half of Vesk's figures. Line for line, in FunFrock's hand."
     - Mira: "...every house, or one great shield. Not both. Twelve years, and nobody told us."
     - The mayor: "Well. Now he can explain it to our faces."
     - The delegate: "My crews built from those figures. They will want to hear him too."
     - Amaru: "The room is warm and the file is on the table. Tomorrow we hear him."
     - `c17_done` is set at the last line.
     - The objective's headline becomes "The joint council hears Vesk tomorrow".
     - Amaru, talked to again: "Tomorrow, then. Vesk will be polite. We'll be fair."
   - **Heat thread not done:** Amaru, once per walk in (and when talked to): "The survey? Good. Keep it until this room
     is warm enough to read in. The harbour row first." Nobody is held. The step reads "they ask for the harbour row to
     be warm first".

Every line is true whichever way Vesk's chapter 16 went (`c3_veskHelped`). No night word, English or Hebrew. The plan's
"sneaking at night" became Discreet mode, at any hour.

## Showing progress at every step

- The step: `c17_obj_cat` → `ev1b` (n of 3) → `ev2` → `ev3` / `ev3o` → `ev4g` (the gate shut) / `ev4` → `ev4p` →
  `ev4f` → `ev5h` / `ev5` → `ev6`.
- The stars, by place:
  - the Library: Merrow, then the catalogue, then the unread books;
  - the shop: Brannoc;
  - outside: the next door, or the hook and the embassy's door (the two ways), or Tull while the order is held;
  - the guardroom: the cabinet, then the taps, then the drawer;
  - the hall: Amaru, for the order.
- The journal's section "17. The Joint Council" (`c17_j_cat`, then `c17_j_ev2` … `c17_j_ev6`, each ticked when done).
- FLOW-613's Hint for each step: a direction, the place (marked), and the exact action (`h17e_*`). With both threads
  open, the Hint follows the room: in the Library, the shop or the guardroom it is the evidence thread's; outdoors on the
  island it is the thread whose marked place is nearer; elsewhere it is the heat's.
- The pocket: the officer's half, the guard's half, the council's order, Survey No. 1.

Nothing is timed. The safety's 0.8 s is only the needle's swing before the reset; it is not a clock on the player.

## The pressure puzzle (card)

```
taps:      L      M      R          each: shut 0 → half 1 → full 2 → shut 0
gauges:    L      L+M+R  R          green: 1      2      1     red: past 2 (middle)
           (own)  (all)  (own)
right:     L = 1, M = 0, R = 1      (the only setting with all three green)
middle > 2 ──> safety lifts after 0.8 s ──> all taps 0 (c17_ev_taps 0)
```

The outer gauges teach the mechanism safely: one tap, one gauge. The middle gauge combines them. A player who turns the
middle tap first sees it reach green on its own, then sees it overflow the moment an outer tap is opened. That is the
lesson ("they add up"); the reset costs nothing. A random press is unlikely to solve it: 27 settings, and wrong ones
often blow back to shut.

## Flags (in the story save; old saves load without them)

| Flag | Meaning |
|---|---|
| `c17_cat` | the step, 1–6 (mirrors `stepOf()`; CH17-COUNCIL set it to 1) |
| `c17_ev_mw` | Merrow has given the hint |
| `c17_ev_card` | the catalogue read |
| `c17_ev_bk` | the books read: bit 1 tides, 2 stones, 4 locks |
| `c17_ev_halfA` | Brannoc's (the officer's) half |
| `c17_ev_order` | the council's signed order (in the pocket until Tull's half is had) |
| `c17_ev_halfB` | Tull's (the guard's) half |
| `c17_ev_route` | `'order'` or `'sneak'` |
| `c17_ev_heard` | Tull has heard a non-Discreet try (the tip was shown) |
| `c17_ev_gd_after` | Tull's line after the quiet take has been said |
| `c17_ev_press` | the cabinet unlocked (the halves spent) |
| `c17_ev_taps` | the taps, left + 3·middle + 9·right (missing: all shut) |
| `c17_ev_blew` | the safety's line has been said |
| `c17_ev_solved` | all three green, once (the drawer out) |
| `c17_ev_mw_warm` | Merrow's line about the radiators has been said |
| `c17_ev_file` | Survey No. 1 taken |
| `c17_done` | the end scene's last line read: **chapter 17 done** (the hook for chapter 18, not built) |
| HQ-613's `p68_hq_told`, `p68_hq_filed`, `p68_hq_key` | set by Brannoc's talk only when the gate is shut and its key was never given |

```
1 catalogue ── 3 books (any order; Merrow, card optional) ──> 2 Brannoc ── told ──> halfA (+ gate key if needed)
   ──> 3 Tull's half ─┬─ Amaru's order ─> Tull ──┐
                      └─ Discreet, the nail ─────┴─> halfB ──> 4 [gate: HQ-613] cabinet ── both halves ──> taps
   taps: middle > 2 ─> reset to shut (loop) ; (1,0,1) ─> solved ─> drawer ─> file ──> 5 the hall
   5: heat done ─> end scene ─> c17_done (6) ; heat not done ─> Amaru's one line, walk out freely
```

Every change saves. A save at any step loads to that step, with the look set from the flags at once: the hook,
the cabinet's doors, the taps and needles, the drawer, the file on the table. A save caught in the safety's swing (the
middle gauge past 2) loads with the taps shut.

## Old saves

- **Before this build** (`c17_cat` 1, no `c17_ev_*`): step 1.
- **HQ-613 already done in chapter 14 or later** (the gate open, the guardroom read, Tull relieved): Brannoc gives only
  his half. Step 4 reads "Open the records cabinet in FunFrock's old guardroom" (no gate step). Tull still keeps the
  guard's half, since his orders were about the gate.
- **HQ-613 half-way** (told but not filed, or the key held): the key is not given twice. Brannoc gives the gate key only
  if `p68_hq_key` and `p68_hq_open` are both unset.
- **The cabinet in an HQ-613 visit before chapter 17:** it stands shut in the guardroom and offers nothing. The thread is
  not open, so there is no prompt.

## Not covered

- **`?hq613=old` with the chapter on.** The gate is fixed bars there, with no prompt and no door, so this thread stops
  at step 4. Its step reads to open the gate, which cannot be done. That switch is HQ-613's own rollback; the game
  does not crash, and nothing else is held. Not changed here.
- **`c17_done` is set while the plan's restore tasks A.2 and A.3 are not built.** The end scene needs only the heat to
  the harbour row (A.1) and this file. When A.2 and A.3 are built, the end's condition should include them.
- **Chapter 18 is not built.** `c17_done` is its hook.

## Files

New:
- `src/game/evidence17.js` (the books, the hook, the cabinet and its puzzle's look, the file on the table);
- `src/game/story/ch17evidence.js` (the steps, flags, talk, prompts, stars, journal, Hint, pocket, the end scene);
- `src/game/text/ch17evidence.js` and `text/he/ch17evidence.js`;
- `tests/ch17evidence.mjs`;
- this file.

Changed:
- `src/game/principal68.js` (the books in the Library, the hook on the sentry box, the file in the hall; `R.p68.hook17`);
- `src/game/hq613.js` (the cabinet in the guardroom, under the chapter's switch);
- `src/game/story/p68.js` (one call at the top of `talkFirst`);
- `src/game/story/ch17entry.js` (the thread's update, talk, head, stars, journal);
- `src/game/story/epilogue.js` (interactables, interact, Hint, items, regionBuilt);
- `src/game/he-text.js` (regenerated);
- `tools/voices/dub-lines.json` (44 lines, and a `silent` rule for the 8 read ones);
- `docs/lba-maturity/TEXT-613-redub.md` (section CH17-EVIDENCE).

## Draw cost

The Library's three books: 1 draw. The hook: 1. The guardroom's cabinet: its body 1, two doors 2, the panel 1, the
needles 1 (instanced), the tap handles 1 (instanced), the drawer 1, the file in it 1. The file on the hall's table: 1,
hidden until the end. No light, no texture, nothing animated per vertex. One collider: the cabinet's box against the
guardroom's right-hand wall.

## Tests

Evidence: automated runtime only (SwiftShader). Nobody played it.

`tests/ch17evidence.mjs` (one browser, `SERVE=1 node tests/ch17evidence.mjs`): **31 checks, 31 PASS**, no page
errors. What it drives:

- the council's own save in the Library (no families' story, no HQ-613 flag) loads to play;
- step 1: objective, star on Merrow, Hint; Merrow talked to; the catalogue and the three books read by real E presses
  (the count 0, 1, 2 of 3; the third gives Brannoc's mark); a book read again changes nothing; the Hint for step 2; the
  star on Brannoc's door;
- Brannoc: his half and HQ-613's gate key in one talk; save S1 taken;
- Tull without an order (his line, nothing given); Amaru's table signs the order; Tull given it (route `order`);
- the gate unlocked by E with HQ-613's own line; into the guardroom by walking; the cabinet unlocked by E (both halves
  spent);
- a wrong combination (the middle tap to full, then the left): the safety lifts once, every tap back to shut; the left
  tap to half and save S2 taken there; S2 reloaded to the same state; the right tap to half solves it once; the file
  taken by E;
- the hall without the heat: Amaru's line once per walk in, nobody held, `c17_done` unset; with the heat done and told
  (staged flags, as thread A's probe leaves them): the end scene once (six turns), `c17_done`, the file on the table,
  the journal ticked, no Hint, then Amaru's line for tomorrow;
- S1 reloaded: the hook in Normal (Tull hears it, the Discreet tip), in Discreet (F4) taken quietly (route `sneak`), F1
  back; Tull's line once, then his own;
- an old save that already opened HQ-613's gate (staged flags): Brannoc gives only the half, the step skips the gate;
- S2 under `?ch1718=old`: loads; no cabinet, books, hook, file, item or step.

The walks between places are teleports (`stand`), each interaction an E press or a talk; staged where marked.
Runs: the first was killed by a container restart; the next two passed 31/31 but their placed-camera pictures were
unusable (the room camera's narrow lens), and the sweep then moved the cabinet; the last run, on the final tree, 31/31.
`?principal68=old` was not run.

Stuck-sweep `SERVE=1 KITS=1 ONLY=p68_hq node tests/stuck-sweep.mjs`: the first run found a real notch (a 0.8 m pocket
between the cabinet and the crates); the cabinet moved 0.25 m toward the door (1.07 m clear each side); rerun: 174
cells, 0 trapped, 0 notches, PASS. module-parse PASS (619 files); dialogue-check PASS (Hebrew 100%).

Pictures, `captures/ch17evidence/` (960 x 540, deviceScaleFactor 1): `catalogue.jpg`, `brannoc.jpg`,
`tull-order.jpg`, `tull-sneak-after.jpg`, `puzzle-before.jpg`, `puzzle-after.jpg`, `end-scene-first-line.jpg`,
`end-scene-file.jpg`. The catalogue, puzzle and file pictures use a placed camera (fov 55); the dialogue ones are the
game's own camera.

Not run: feedback-guard and the broad suites (as asked), p68-saves, ch17council, ch17entry, ch17heat.

## Open

- No voice files: the 44 spoken lines fall back to the synthetic voice. The mayor and the delegate still have no cast
  voice.
- The Hebrew has not been read by a native speaker in the running game.
- The walks between steps were not driven by input in the test.
