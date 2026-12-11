# CH18-FEST: chapter 18 "The Judgement", part 2: the celebration and the verdict's end card (11.12)

Source: `CH17-18-PLAN.he.md` (chapter 18, step 5 "the end") and `CH17-30-PLAN.he.md` (chapter 18). Follows
`CH18-TRIAL.md`: part 1 ends at the verdict (`c18_done`; `ch1718.js` `c18Verdict(flags)` gives `repair`, `prison` or
`partial`). Registry row 321. Everything here is derived from the verdict and is on by default. It is off under
`?ch18=old`, `?ch1718=old` and `?principal68=old`; off, nothing is built and no `c18f`/`c18_card`/`c18_vcell` flag is
read or written (the old end card stays as it was).

Canon note: the celebration, the market and the end card text are new invention on top of the approved chapter 17-18
plan (Vesk's project, the heat posts, the shield, the Twin Council). Nothing from LBA1/LBA2 is used or changed; no
returning character's history is restated.

## What the player sees

1. **Out of the hall** (`c18_fest`). After the verdict, the first time Twinsen stands outside on Principal Island
   (one second settled, the embassy's hall excluded), the narrator: "(Outside, the island has lit its lanterns. Stalls
   from both worlds fill the old grounds, and the Library is warm.)". Saved at once; said once.
   - **The lanterns** (chapter 68's warm lanterns, `principal68s2.js`) burn by day at the night's full level (1.0, the same flame mesh, no added light) from the verdict on; their
     windows still follow the sky. No night is implied (two suns).
   - **The market** (`fest18.js`). Two more stalls beside Grumm and Ondine's stall (the chapter 17 stall's own
     geometry and materials, reused; placed on clear, level ground next to it), one string of flags between the
     posts. Seven people from both worlds: Zoé and Arthur in front of the west stall, Delegate Vatta between the stalls,
     Bzizz (Zeelich) and Mr Pelleck (Zeelich) behind the new stalls, Grumm and Ondine at their own stall.
   - **The Library** (`festLib18`). Two kit 126 heating pipes along the back wall, its lamps warmer. Merrow (in turn with his
     own talk; chapter 17's warm-floor word first if still unsaid): "Warm floors, dry pages. Twelve years I read in my
     coat. Today I took it off."
2. **The market** (step "The celebration: find Zoé and Arthur at the market on the old grounds"). Star on Zoé
   outdoors on the island (the hall's exit while in the hall). Talking to Zoé or Arthur:
   Zoé "There you are. Arthur has tried something from every stall." / Arthur on the pickle / **Zoé on the verdict**
   (repair: "Vesk mending the shield he cracked, with both worlds watching. I'd like to see that."; prison: "So he
   stays in his cell. I thought I would feel glad. Mostly I feel tired."; partial: "Released on conditions. The council
   will come back to it, and so will I.") / Twinsen: "Let's stay a while. For once, nothing needs mending."
3. **The end card** (`c18_card`, set and saved before it shows; shown once). The `#ending` screen with "The End"
   and the verdict's text: the shield, the heat posts at half heat, Kesh and Lhar (and Ballastra's lower row where
   Jory woke), the lanterns, the Library and the shared market, then the verdict's line:
   - repair: "By the Twin Council's judgement, Vesk works on the shield every day, under the eyes of both worlds,
     until it stands without him."
   - prison: "... Vesk stays in a cell in Zeelich's council house." (+ "He still reads the shield's numbers every day."
     when he was pulled clear at the core, `c3_veskHelped`)
   - partial: "Vesk is free on conditions: he stays on Principal Island and reports to the envoy each morning. The
     Twin Council will come back to his case."
   "Keep exploring" returns to free play; the music goes back to the place's own. Afterwards Zoé and Arthur have one
   line each again, and stay at the market (they go home with the rest of free play when Twinsen leaves the island).
4. **After the card**, varied by the verdict:
   - **Vesk in his cell** (prison only): by Twinsen's plea (accuse: "You told them I hid what it would cost." / "You
     did. And you chose who would pay for it." / "I'd have put it more politely. But you weren't wrong."; repair asked
     but denied: "You asked them to let me repair it. Generous of you." ...), then the shield readings (pulled clear) or
     the soup and the coolant-loop note (left to the guards). Again: one line (`c18_vcell`). Journal line by the same.
   - **Baldino**: repair "Two of his three corrections are right. I hate that."; partial (pulled clear) "He pays the
     postage, at least."; prison: his old line.
   - **Tolli** (Zeelich deep life): repair "Vesk checks the second coolant loop himself now, guard and all."; partial
     (he minds the shield) "Vesk sends notes from Principal Island"; otherwise the old lines.
   - Ambient at the market: Grumm (both colours held), Ondine (Doran's twelve families on the new list), Vatta on the
     crews (by verdict), Bzizz (the ferry carries both ways), Mr Pelleck (four forms on Zeelich).

## Order, saves, return visits

- Nothing is timed and nothing can be missed: the card waits for Zoé or Arthur, the narration for the first step
  outside. Leaving for Citadel before the card: Zoé and Arthur are at the market, not at home; the Hint's place says
  the ferry goes there.
- The look (lanterns, stalls, Library) follows `c18Verdict` with no flag of its own, so a reload, an old save brought
  to the verdict, or switching `?ch18=old` all agree.
- An old save whose chapter 17 coda (list and stall) was never done: Grumm, Ondine and Vatta stay with the coda until
  it is finished (its Hint comes first), then join the market. The extra stalls are built only where the chapter 17
  stall is.
- Bzizz and Mr Pelleck are borrowed from Zeelich only while Twinsen is on Principal Island.
- An old `c17_done` save (no chapter 18): nothing changes; the old end card stays.

## Flags

| Flag | Set when | Read by |
|---|---|---|
| `c18_fest` | first settled step outdoors on the island after the verdict | the narration (once) |
| `c18_card` | talking to Zoé or Arthur at the market | the end card (once), the step, journal, Hint, star |
| `c18_vcell` | the first cell talk after a prison verdict | Vesk's again-line, the journal (`ep_vcell` also set) |

Read, not written: `c18_verdict`, `c18_plea`, `c18_done` (part 1), `c3_veskHelped`, `ep_vcell`, `wk_awake`.

## Files

`src/game/story/ch18fest.js` (new), `src/game/fest18.js` (new), `src/game/text/ch18fest.js` (+ `he/ch18fest.js`);
hooks in `story/ch17entry.js`, `story/ch18trial.js` (journal), `story/epilogue.js` (Hint, `afterEnding`, Baldino,
the cell), `story/deeplife.js` (Tolli), `story/p68.js` (talk), `principal68.js` (build), `principal68s2.js`
(lanterns' level), `restore17.js` (the stall's meshes exposed). `he-text.js` regenerated. `dub-lines.json`: 29 spoken
lines and 4 silent rules. `TEXT-613-redub.md` section CH18-FEST.

Cost: two stall meshes sharing the chapter 17 stall's geometry and material, one merged flags mesh, one merged pipe
mesh in the Library; no new lights, textures or characters.

## Tests

Evidence: automated runtime only (SwiftShader). Nobody has played it by hand.

- `SERVE=1 node tests/ch18fest.mjs`: 21/21 PASS. It covers:
  - Prison, from a hall save after the verdict:
    - the look follows the verdict alone (2 stalls with colliders, lanterns at 1.0, the Library's pipes);
    - the step, journal, Hint and the star on the hall's exit;
    - the narration said once outside;
    - all seven people at the market, with Zoé starred;
    - the ambient lines, with Vatta's matching the verdict;
    - Zoé reached on foot from the embassy's door, followed by the card, once;
    - "Keep exploring": the again-lines, the ticked step and the done journal line;
    - out of the hall and back in: no second card;
    - after a reload: the look and the people, with no card and no narration;
    - Merrow in the warm Library: chapter 17's warm-floor word first (unsaid in the save), then his celebration line and his own talk in turn;
    - the cell twice (the plea, the note, the again-line and the journal);
    - Baldino for all four cases;
    - Tolli for the three verdicts.
  - Repair: the card.
  - Partial, from a save at home on Citadel:
    - the Hint names the ferry, and Zoé and Arthur are not in the house;
    - on the island: the narration, then the card.
  - After the card, a save at home on Citadel: Zoé and Arthur are home again and answered by their own talk, Bzizz is not borrowed, no card.
  - An old `c17_done` save: nothing is shown and no `c18` flag is written.
  - `?ch18=old` on the partial save: nothing is built, and the save's flags are unchanged.
- `node tests/module-parse.mjs`: PASS (631 files).
- `node tests/dialogue-check.mjs`: PASS (Hebrew 8504/8504).
- `tests/ch18trial.mjs`: one check (after the verdict, out of the hall) now also accepts the celebration's Hint `c18fest:z`. 30/30 PASS after the update (the first run failed only on that check and on the journal's cell key, now `c18_j_vcell` after a prison verdict; both are accepted now).
- Not run: feedback-guard, broad suites (the brief asked for mandatory tests only).
- Pictures (1280x720) in `captures/ch18fest/`:
  - `market.jpg`
  - `lanterns.jpg`
  - `library.jpg`
  - `card-prison.jpg`
  - `card-repair.jpg`
  - `card-partial.jpg`

Playtime, measured from the probe's route: walking from the embassy's door to Zoé and playing her scene to the card took 29.7 s of game time; each ambient talk takes 3-7 s once Twinsen is beside the person. The whole part takes about 1-3 minutes depending on how many people the player talks to. This is an estimate from the automated route, not from a human playthrough.

## Open

- By day the lanterns still read only faintly, even at the night's full level (1.0, tried after the first run at 0.6): the flame is small and behind the lantern's pane, and no light or halo was added (cost). Not moved to dusk (two suns). A bigger or brighter daytime flame is the cheap next step if wanted.
- CH18-POLISH (11.12, done; automated runtime only (SwiftShader)): the lit lanterns now show a warm glow by day: one Points draw over all 27 flames (one 64 px canvas texture, additive, drawn 0.3 m in front of the flame so the opaque pane does not hide it), no light, no shadow caster; made only once the celebration lights the lanterns (never under `?ch18=old`), faded out at night. `tests/ch18fest.mjs` 22/22 PASS (one new check; the `?ch18=old` check also asserts no glow is made). Sheet: `captures/ch18polish/sheet.jpg`.
- The voices are listed in `dub-lines.json` but not recorded.
- Vesk's partial and repair after-lines outside the cell are part 1's (the water counter, the envoy's door). There is no new talk there.
- `library.jpg`: a figure is cut at the left edge; Merrow, the pipes and the lamp are in frame.
- By code, not probed: an old save with chapter 17's coda unfinished (Grumm, Ondine and Vatta join the market after it), and the switches `?ch1718=old` and `?principal68=old` (both turn `CH18` off; only `?ch18=old` is probed).
- Not hand-played.
