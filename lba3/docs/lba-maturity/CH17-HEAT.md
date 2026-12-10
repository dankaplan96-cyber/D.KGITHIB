# CH17-HEAT: the heat to the harbour row (chapter 17, thread A, 10.12)

Source: `CH17-30-PLAN.he.md` (chapter 17, A.1: the copper pipe from the Library's heat column to the harbour row, three
breaks). Follows `CH17-COUNCIL.md`, which opens the thread (`c17_heat` = 1) and puts the first star on the column's joint.
Registry row 317. Everything is behind the chapter's switch, `?ch1718=old` (`src/game/ch1718.js`); with the island off
(`?principal68=old`) nothing new appears either, and the island looks as it did (the kit's broken joint stays in stage
2's merge).

## What the player sees

The council has sent Twinsen to the first break. The line runs buried from the Library's heat column, down past the old
town's upper terrace, to the west harbour row; its iron covers (one every 4.5 m, set in the ground) show where it goes.
The covers warm from grey to orange as the heat runs along them (about 14 m a second), so the player sees how far the heat
gets and where it stops.

1. **The column's joint** (the kit's `jointBroken`, beside the Library's east wall; it leaks a little steam). Prompt
   "Turn": Twinsen turns it into line, and it becomes the kit's `jointMended`. Twinsen: "Lined up. Hear that? It's
   running downhill now." The covers warm down to the junction.
2. **The junction** below the upper terrace, beside the path: a teal box with a vent stack and a red wheel, the line to
   the harbour with a brass wheel, and a gauge. As found, the vent is open and the harbour line is shut, so the heat
   reaching it goes up the vent as a plume with a hiss. Each wheel turns either way, at any time (prompt "Turn"):
   - harbour open, vent still open: the plume stays and nothing runs on. Twinsen, once: "Everything's going up the
     vent. The harbour line won't get a breath of it."
   - vent shut, harbour still shut: dammed. The gauge needle swings into the red and the pipes knock. Twinsen, once:
     "Both shut, and nowhere to go. Listen to those pipes knock."
   - vent shut, harbour open: the needle settles and the covers warm on toward the row. Twinsen: "Vent shut, harbour
     line open. Now it goes where it's wanted."

   A wrong setting is undone by the same wheel, so there is nothing to reset and no way to get stuck.
3. **The missing length.** The line rises out of the ground behind the west row and runs along the end house's wall to
   the row. A metre of it is gone between two open flanges (steam puffs there once the heat arrives). Prompt "Inspect"
   without the length: "A whole length is missing here. It can't have gone far." The length lies on the quay at the end
   house's corner. Prompt "Take": "The missing length. Not a dent in it." It goes into the inventory as "Copper pipe
   length" and the star moves to the gap. Prompt "Fit" at the gap fits it.

**When all three are done:** a chime. The heat posts by each door of the west harbour row (the row the line ends at; the
citadel kit's `heatPost`, with a crystal) glow warm, and that row's windows light warm by day. The east row across the
harbour has no line to it and stays as it was. Berta (`p68_wash`) and Dessa (`p68_fish`), if they are within
32 m, say a line each, then Twinsen: "That's the harbour row warm. The council will want to hear it." The step becomes
"The harbour row is warm: tell the council in the embassy's hall", with a star on its door. In the hall, Mira says: "Warm
feet under the table at last. Three breaks, just as the book said." The step then reads done ("The harbour row is warm").
Berta and Dessa keep their line when talked to afterwards. Talked to again at the table, Mira follows the pipe ("Follow
the iron covers along the line..." while it is mended; "The harbour row is warm. One promise kept..." after), and
Amaru's "too cold to stand up" gives way to "Warm enough to stand up now. We won't; there's more on this table than
pipes." Neither says the council can judge yet: the plan's restore thread has two more tasks, and the evidence thread is
still open.

**Showing progress at every break:**
- the covers' warm front;
- the step (`c17_obj_heat` → `heat2` → `heat3` → `heat_tell` → `heat_ok`);
- one star on the next break (the length first, while it is not in his pocket);
- the journal's line (`c17_j_heat`, ticked when done, then `c17_j_heat_done`);
- the FLOW-613 Hint, which gives a direction, the place marked, and the exact action for each break (`h17_1_*`, `h17_2_*`, `h17_3_*`, `h17_3b_*` once the length is taken).

Nothing is timed: there is no toast and no clock.

**Any order:** the breaks can be mended in any order. A wheel turned or the length fitted before the heat gets there
waits for it, and a cold pipe says so once ("Cold. The heat isn't getting this far yet.").

## Flags (in the story save)

| Flag | Meaning |
|---|---|
| `c17_h1` | the column's joint is lined up |
| `c17_hv` | the junction's wheels: bit 1 the vent open, bit 2 the harbour line open. Missing means 1 (as found) |
| `c17_hsec` | the length is taken (in the pocket until fitted) |
| `c17_h3` | the length is fitted |
| `c17_heat` | 1, 2, 3: the first break along the line not yet mended (the step, star and Hint); 4 when all are |
| `c17_heat_done` | set once, when all three are mended |
| `c17_heat_told` | Mira has said her line in the hall |
| `c17_hcold`, `c17_hvent`, `c17_hdam` | the one-time lines (cold pipe, up the vent, dammed) have been said |

State diagram (each arrow is one player action; the junction's two wheels are independent toggles):

```
c17_heat 1 ── joint turned (c17_h1) ──> 2 ── vent shut + harbour open ──> 3 ── length taken (c17_hsec) ──> 3b ── fitted (c17_h3) ──> 4
                                         ^      (vent+harb: plume / none: dammed;                                       c17_heat_done (once)
                                         └──── any wrong wheel is turned back by the same wheel)                         └─> hall: Mira, c17_heat_told
```

Every change saves the game. A save loads with the look set from the flags at once: the joint swapped, the wheels where
they were, the front and gauge where the heat reaches. Pulling a wheel back after it is done is not possible: once
`c17_heat_done` is set, no break offers a prompt.

## Continuity decisions

- The island had no heat posts and no line on the surface. The only existing break was the kit's `jointBroken` at the
  Library's heat column, and it lives in `principal68s2.js` (stage 2's kit merge), not stage 3. Under `?ch1718=old` it
  stays in that merge as before. Under the chapter it is left out of the merge and placed by `heat17.js` together with
  its mended twin (the same frame).
- The existing pipe from the column ends 1.6 m from it, into the Library's wall. So the line here is buried, with iron
  covers, rather than a new pipe run across the town. Only the junction and the last stretch by the row stand above
  ground.
- "The harbour row" is the west row (local x -32 to -12.5, z 55.5 to 61.5), where the run ends. The east row (x 13.5 to
  37) gets no posts or panes; a first build gave them to both rows, and the picture review caught it.
- The harbour row's own night panes (stage 2) are drawn only at night. The warm panes here are a separate mesh, 3 mm
  further out, that shows by day once the heat arrives.
- Berta and Dessa are existing residents of the row (#68). Their new lines are only said near them, or when talked to
  after the heat arrives.
- No night words in the text (English or Hebrew).

## Files

New:
- `src/game/heat17.js` (the line, the junction, the run, the length, the posts, the panes, the covers; its state and look);
- `src/game/story/ch17heat.js` (the breaks' prompts and actions, the flags, the step, star, journal, Hint and pocket, Mira's word);
- `src/game/text/ch17heat.js` and `text/he/ch17heat.js` (32 keys, 14 of them spoken);
- `tests/ch17heat.mjs`;
- this file.

Changed:
- `src/game/principal68.js` (builds the line with the island, `R.p68.heat`);
- `src/game/principal68s2.js` (the kit's broken joint is out of the merge under the chapter; the row's houses are handed on);
- `src/game/story/ch17entry.js` (update, flags, talk, Mira's return line, the step, the stars, the journal);
- `src/game/story/epilogue.js` (regionBuilt, interactables, interact, hint, items);
- `src/game/he-text.js` (regenerated);
- `tools/voices/dub-lines.json` (14 lines);
- `docs/lba-maturity/TEXT-613-redub.md` (section CH17-HEAT).

## Draw cost

Added: the covers (one instanced draw for the whole line), the junction, two wheels, the needle, the run, the length,
the posts and their crystals (one draw each), and the panes (one draw, hidden until the heat comes). The joint's two kit
pieces replace one piece of the merge. Nothing is animated per vertex. The steam bursts only fire near Twinsen. Measured
counts are under Tests.

## Tests

Automated runtime only (SwiftShader). Checks by hand: `node tests/module-parse.mjs` PASS (615 files), `node tools/he-bundle.mjs`,
`node tests/dialogue-check.mjs` PASS (Hebrew 8107 of 8107 keys; none of its warnings is on the new keys).

`SERVE=1 node tests/ch17heat.mjs`: 22 of 22 PASS, no errors (final run). That run straddled later edits, made after
it had started (the files are served from disk and it reloads the page three times): Amaru's return line (`ch17entry.js`,
`ch17heat.js`, the text, `he-text.js`). After it ended: Dessa's line reworded, and Mira's and Amaru's return lines
softened (text only). Only module-parse and dialogue-check were run on the final tree, both PASS; the browser test was
not repeated for these. Its log shows Berta and Dessa both reacting at
the fit (`c17_ht_wash`, `c17_ht_fish`, then `c17_ht_done`). There are 26 covers and 3 posts. The Hint's ids per step
are `c17heat:2`, `c17heat:3` and `c17heat:3b`, and its solutions name the wheels and the quay.

Each break is mended through the game's own interact path. The hero is placed on the spot, facing the thing (staged), and
the player's E is pressed (`P.tap('KeyE')`). The act plays out and every line is read with E. The test covers:
- the cold wheel before the joint;
- both wrong orders at the junction, and turning them back;
- a save made dammed, then loaded again (it resumes dammed);
- the gap inspected without the length;
- taking the length, then fitting it;
- the end state, done exactly once;
- Mira's word in the hall;
- the Hint's id and solution for steps 2, 3 and 3b (step 1's is not asserted);
- `?ch1718=old` on the mid-way save (`?principal68=old` was not run: that it adds nothing there is code-only).

The walk between the breaks was not driven by input.

Draw calls (measured at the junction camera only; the row's view was not measured), in the same scene, with the line's meshes shown and then hidden: 187 against 184 (+3).
A first try compared this count against a `?ch1718=old` page (274). That is not like for like (the scenes differ), and
it was replaced.

Stuck-sweep, whole island: `SERVE=1 ONLY=p68 KITS=1 node tests/stuck-sweep.mjs` gave 86,698 cells. Of 12,914 samples,
the default cap tried 6,000: 0 trapped, 0 not out fast, 0 notches, PASS (`captures/ch17heat/stuck-sweep.json`). This
sweep ran before the row was narrowed to the west houses; that change only removes posts and their colliders.

Around the run by the row, on the final layout: `AT=5189.5,-2354,3 MAXR=22` gave 4,783 cells, all 940 samples tried, 0
trapped, 0 notches, PASS (`captures/ch17heat/stuck-sweep-run.json`). The junction, 30 m away, is covered only by the
whole-island sweep. A first patch try without the height (the island needs it) swept 0 cells and is not counted.

Pictures (`captures/ch17heat/`, 960x540, deviceScaleFactor 1):
- `break1-before.jpg`, `break1-after.jpg`: the column's joint, crooked and leaking, then lined up;
- `break2-before.jpg`, `break2-after.jpg`: the junction with the vent's plume and the covers cold past it, then no plume and the covers warm on;
- `break3-before.jpg`, `break3-after.jpg`: the run along the end house with its gap, then with the length fitted;
- `harbour-row-warm.jpg`: the row's doors with their posts glowing. Its front windows are out of frame here;
- `pane-close-staged.jpg`: a staged probe (a new game, the line's state set directly, not through play), showing a row
  window with its warm pane by day. The probe script was a one-off and is not kept;
- `old-junction.jpg`: the same spot under `?ch1718=old`.

Run history: the first run passed every check, but its pictures showed the run by the row missing. Its parts were built
but never added as a mesh. That was fixed, and the run repeated once for it. A pane probe then confirmed the warm panes
show in a close view, but on both harbour rows. The row was narrowed to the west houses, and the test repeated once more for that.

Not run: feedback-guard (as instructed), the broad suites, `p68-saves`, `ch17council.mjs` and `ch17entry.mjs` (their
files were touched only through hooks this test exercises).

## Open

- Berta and Dessa have no cast voice for these lines (as for their remarks); nothing is recorded.
- Placement and readability are checked only in automated pictures (SwiftShader), not by a player on hardware.
- Amaru's new return line (`c17_rt_chair2`) is checked by code and by dialogue-check only. The browser test does not talk
  to him.
- The walk between breaks (about 90 m from the joint to the junction, then 40 m to the row) was not driven by input.
- The thread's later effects (the council judging, the catalogue) are thread B and later tasks.
