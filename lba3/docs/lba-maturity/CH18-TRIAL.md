# CH18-TRIAL: chapter 18 "The Judgement", part 1: the morning, three testimonies, the last word, the verdict (11.12)

Source: `CH17-18-PLAN.he.md` ("פרק 18: המשפט", steps 1-4) and `CH17-30-PLAN.he.md` (chapter 18). Follows
`CH17-RESTORE.md` and `CH17-EVIDENCE.md`: chapter 17 ends at "Tomorrow we hear him." (`c17_done`). Registry row 320.
Not in part 1: the celebration and the new end cards (part 2). Everything new is behind its own switch, `?ch18=old`
(`src/game/ch1718.js` `CH18`), and is also off under `?ch1718=old` (chapters 17 and 18) and `?principal68=old`. Off,
no `c18_` flag is read or written.

## What the player sees

0. **The rest.** After the end of chapter 17, the step under chapter 17's head reads "tell Envoy Zuri in the embassy's
   hall when you're ready". Zuri, at his chair: "The council hears Vesk in the morning. There's a bunk upstairs whenever
   you're ready, and the stove works now." A menu, "The hearing": "Rest, and come down for the hearing in the morning",
   or Cancel (not yet). Nothing else waits on it. On an old save where chapter 17's coda (the list and the stall) was
   never done, it waits through the hearing (the council answers with hearing lines; the coda's own words do not break
   in) and comes back after the verdict: its steps under the verdict's head, its stars and Hint, Mira's talk.
1. **The morning** (`c18_on`). The card "Chapter 18 / The Judgement" (the number is chapter 17's plus one). "(The next morning. The benches are full before the doors open. Vesk arrives between two council
   guards.)" A second row of public benches stands behind the first. Zoé and Arthur sit on the front bench left of the
   aisle; on the right Wenna and Jory where Jory woke (else Grumm and Ondine), and Grumm and Ondine behind. Vesk stands
   inside the door between the council guard (`vc_guard`) and a second one (`c18_guard`, the same uniform). Zoé says
   why she came: to hear Vesk explain the list, or, where nobody from Ballastra came, that she was there and will say
   it (the fallback witness's clue).
2. **The morning talk** (Vesk, talked to). Polite and a little vain: pulled clear at the core, he reports the shield's
   readings he read on the boat; left to the guards, the clean collar ("guilty in good taste"). "I gave two worlds their
   heat, and now they'd like a word. Fair enough. After you." Amaru opens on three matters (the drill, who paid for it,
   the figures it was built on) and asks Twinsen to bring someone for each, in any order; Sela keeps the survey on the
   table. Vesk and his guards walk to his place before the table (`c18_open`). Amaru talked to before this: "Vesk first,
   Twinsen. A man should be greeted before he's judged."
3. **Three testimonies**, any order; each witness talked to once (again: one line):
   - **The drill** (VESK-CHOICE, `c3_veskHelped`). Pulled clear: Vesk himself ("I ran it hotter than the shield could
     stand ... Since then I read the shield's numbers every morning. They matter to me now."); Amaru notes it. Left to
     the guards: the council guard (the coil, the walls cracking), and either "In the cell he asked for a pencil once.
     He wrote a note about the second coolant loop." (the cell visited, `ep_vcell`; Mira: "So he still minds the
     shield.") or "Since then he talks about the soup. Never about the shield." (Sela notes that too).
   - **Who paid.** Where Jory woke (`joryOn`: `wk_awake` in the expanded campaign): Twinsen names the Project's order
     (every Balance Works coil, no regulators, the B-7's false "failed" tag); Wenna: the lower row stayed under water,
     "The cradles were never Vesk's doing. But he kept the water where it was."; Jory: "For the last few [years], a
     regulator could have kept my row dry. Somebody bought around it." Vesk: "I wanted one hand on the heat. Mine."
     Sela: "That isn't a mistake. It's a choice." **Otherwise Zoé** (every campaign, every switch: she is the family's,
     not the island's): the ships took only the list, the rest of Citadel was told to wait; the cliffs, the streets
     underground, Doran's twelve families. Vesk: someone had to choose. Sela notes it.
   - **The figures** (Sela). With the survey (`c17_ev_file`): every figure matches FunFrock's survey, page for page;
     "Except the last page. His copy stops one line early, at 'Not both.'" Vesk: "I build on figures, not opinions."
     Mira: "It was the only line about people." Without it (a staged or damaged save: chapter 17 cannot end without the
     file): Sela can swear to his hand on some pages only; Amaru: "Then that matter is only half heard."
   Between them, Amaru names the next matter and who can speak to it (the clue's second voice, beside the step and the
   Hint).
4. **The last word.** With three, Amaru: "This council will confer. Twinsen, you were at the core. One last word, and
   then we decide." A menu: "Defend Vesk: he built heat for two worlds" · "Accuse Vesk: he hid what it would cost" ·
   "Ask that he repair the shield, not sit in a cell". Cancel back to play (a star on Amaru; talked to: "Your last word,
   Twinsen. Take your time; this table isn't going anywhere." and the menu). The pick is saved at once (`c18_plea`).
5. **The verdict** (`src/game/ch1718.js` `verdictOf`):

   | The survey (proof) | Plea | Vesk minds the shield (pulled clear, or the cell note) | Verdict |
   |---|---|---|---|
   | missing | any | any | **partial**: "This council cannot finish ..." |
   | found | defend | any | **partial**: "The file speaks against him, and the one who was there speaks for him." |
   | found | accuse | any | **prison**: "... and chose who would pay for it. He stays in Zeelich's council house." |
   | found | repair | yes | **repair**: "He will work on the shield every day, under the eyes of both worlds, until it stands without him." |
   | found | repair | no | **prison**: "Until he asks after the shield himself, he stays in Zeelich's council house." |

   Partial: "Vesk is released on conditions: he stays on this island, reports to the envoy each morning, and goes
   nowhere near the bore. We will come back to this." The envoy: "Each morning. I'll put out a chair." Missing evidence
   never gives "repair". Each verdict has one line each from the council and Vesk; `c18_verdict` and `c18_done` are
   set at the last line.

**Afterwards** (part 1): everyone stays in the hall until Twinsen leaves it; then the audience goes home, and Vesk
stands where the verdict put him: repair, behind the water counter with the readings and the council guard ("Readings
at nine. Mira checks them at five past. We're getting along."); partial, by the envoy's office door ("He offers me tea.
It's the strangest sentence I've ever served."); prison, his cell on Zeelich (the epilogue's own place and talk). With
Vesk out of the cell, the guard at its bars says it is empty, and the journal stops asking for the cell visit if it was
never made.

## Why the verdicts are reachable (decision for the owner)

On every real save the survey file is found (chapter 17's end needs it), so "evidence missing" can only come from a
staged or damaged save. To keep all three verdicts reachable by play, **defending Vesk gives the partial verdict**
(the council splits between the file and the one who was there). This is a new routing, not in the plan's text; the
plan's "missing evidence" case stays as written (no file: partial whatever the plea). The weight of each plea is shown
before the choice: Amaru, Mira or Sela says after the drill whether Vesk still minds the shield, and Sela after each
other testimony that it was a choice, not a mistake.

## Showing progress at every step

| Step | Objective | Star | Journal ("18. The Judgement") | Hint (FLOW-613: direction, place, Show solution) |
|---|---|---|---|---|
| the rest | under chapter 17's head: "The hearing: tell Envoy Zuri in the embassy's hall when you're ready" | the envoy (outside: the hall's door) | `c18_j_rest` | `c18:z` |
| the morning talk | "The Judgement: Vesk's hearing in the embassy's hall" + "Speak with Vesk before the hearing opens" | Vesk | as above | `c18:v` |
| the testimonies | the three matters, each with its witness, ticked when heard | each witness not heard (Wenna or Jory: whoever is present) | `c18_j_open`, then one line per testimony heard (what was said) | `c18:dh`/`dg`, `pj`/`pz`, `f` (the first not heard) |
| the last word | + "Give Councillor Amaru your last word" | Amaru | `c18_j_plea` | `c18:l` |
| done | "The Judgement: the council has given its verdict" + the verdict | none | the verdict's line (five variants) | chapter 17's coda if any is left, else `c18:e<verdict>`: the hearing is over; where Vesk is now |

On the island outside the hall the star is the hall's door. The trial's stars and Hint outrank chapter 17's coda while
the trial is open. Nothing is timed.

## State card

```
c17_done ─▶ (hall) Envoy Zuri: c18_env_ask, menu "The hearing": rest ─▶ c18_on (saved at once), the card, the morning
c18_on ─▶ Vesk talked to: the morning talk, Amaru opens ─▶ c18_open (at the last line; Vesk walks to his place)
testimonies, any order, c18_t |= 1 drill (Vesk | vc_guard), 2 who paid (Wenna/Jory | Zoé), 4 the figures (Sela)
  fixed when heard: c18_drill vesk|note|guard, c18_paid jory|zoe, c18_file all|some
c18_t = 7 ─▶ Amaru: the last word (once per walk in; talked to: again) ─▶ menu ─▶ c18_plea defend|accuse|repair (saved)
c18_plea ─▶ the verdict (in the hall; after a load: on walking in) ─▶ c18_verdict repair|prison|partial, c18_done
part 2 reads c18Verdict(flags) (ch1718.js): the verdict once done, else null
```

## Flags (in the story save; old saves load without them)

`c18_on`, `c18_open`, `c18_t` (bits), `c18_drill`, `c18_paid`, `c18_file`, `c18_plea`, `c18_verdict`, `c18_done`.
Each change saves; a save at any step loads to it (who sits where, Vesk's place, the benches). `?ch18=old`: none read
or written; a mid-trial save loads as a save at `c17_done` (Vesk in his cell, no benches, no step).

## Old saves

- A save at `c17_done` from before this (no `c18_` flag): the rest step and the envoy's star appear; nothing starts by
  itself.
- A save before `c17_done`: nothing changes.
- A save with the plea picked but the verdict not seen: walking into the hall plays the verdict.

## Who stands where

Hall frame as `story/ch18trial.js` `SPOT` (from the lectern's speaker spot). Morning: Vesk at (0.9, 2.5) facing west,
the guards behind him by the door (clear of the exit). From the opening: Vesk at (1.35, 0.5) facing the table, the
guards at (2.0, 1.25) and (2.6, 0.45). The audience: seated where the body can sit (kit 126's bench, as chapter 17's
Grumm and Jory), else standing at the seat's front; only while Twinsen is in the hall (else their own places, as before the trial). Vesk and his
guards stay in the hall for the whole trial.

## Files

- `src/game/story/ch18trial.js` (new): the chapter.
- `src/game/trial18.js` (new): the second row of benches (two kit 126 `bench` pieces merged; their colliders made with
  the room's, off until the morning).
- `src/game/ch1718.js`: `CH18`, `verdictOf`, `c18Verdict` (the part 2 hook).
- `src/game/text/ch18trial.js`, `src/game/text/he/ch18trial.js` (new); `src/game/he-text.js` regenerated.
- Hooks: `story/ch17entry.js` (place, update, talk, head, markers, the journal's section, npcDefs, applyFlags),
  `story/epilogue.js` (region built, Hint first, the cell's journal line), `story/p68.js` (Ondine's talk),
  `story/ch17restore.js` (the coda's auto lines wait once the trial's morning has come), `principal68.js` (the benches).
- `tools/voices/dub-lines.json` (95 spoken; the menus, the narration and the Hint silent), `TEXT-613-redub.md`
  (CH18-TRIAL).
- `tests/ch18trial.mjs` (new).

## Spoken lines per speaker

Amaru 21, Vesk 15, Sela 12, Twinsen 11, Zoé 7, the council guard 6, Mira 4, Envoy Zuri 3, Wenna 3, Jory 3, Arthur 3,
Mayor Bertol 2, Delegate Vatta 2, the second guard 1, Grumm 1, Ondine 1 (95). Most are heard only on one branch: a
single playthrough hears about 40-45.

## Draw cost

The benches: one merged group (kit 126's shared materials), shown from the morning. Two more people in the hall during
the trial (the second guard; Vesk is moved, not added), and the audience moved in from elsewhere (no new body). No
light, texture or animation. No character made heavier; nobody's hair touched.

## Tests

Evidence: automated runtime only (SwiftShader). Nobody played it.

`tests/ch18trial.mjs` (one browser, `SERVE=1 node tests/ch18trial.mjs`, 1280x720): **30/30 PASS** (11.12, fourth run;
runs 1 and 2 failed only on the probe's own checks: the seated-pose field, Zoé correctly at home on Twinsun, and
"no Hint after the verdict" before the after-verdict Hint was added; run 3, 28/28, before section 9 below).

- An old save at `c17_done` (no `c18_` flag) loads; the rest step, the envoy's star and Hint; nothing of the trial.
- The envoy, the menu, the morning: the card, the narrator, Zoé's fallback line; the benches shown with colliders on;
  Vesk between two guards; Zoé and Arthur seated.
- Amaru before Vesk ("Vesk first"); Vesk's morning talk (left to the guards); Amaru opens; Vesk walks to his place.
- A save with the hearing open and nothing heard, reloaded: the same people in the same places.
- The figures first, then Amaru's next-matter line, then Zoé on who paid, then the guard on the drill (no cell visit);
  Amaru asks for the last word; Cancel back to play (step, star, Hint on Amaru); Amaru again gives the menu.
- Accuse → prison; Vesk stays in the hall until Twinsen leaves, then is in his cell; the audience home; the journal.
- The save before the plea + `ep_vcell`, reloaded: Amaru asks by himself; repair → repair; Vesk behind the water
  counter; the cell visit no longer asked; the after-verdict Hint is not the generic one.
- A saved plea (defend) with no verdict: the verdict plays on walking in → partial.
- Staged `wk_awake` + `c3_veskHelped` (expanded campaign): Wenna and Jory seated, named in the steps; their testimony;
  Vesk's own drill testimony.
- An old `c17_done` save with the water list never written (chapter 17's coda optional there): the verdict plays with
  no coda line breaking in; afterwards the list's step, star and Hint are back, and Mira gives her word on the book
  (before this fix the council's hearing lines answered Mira for good after the verdict, so that list could never be
  written).
- `?ch18=old`: the mid-trial save loads as chapter 17's end; no benches, no hearing, no `c18_` write.
- `verdictOf`: every row of the table above.

`node tests/module-parse.mjs` PASS (627 files); `node tests/dialogue-check.mjs` PASS (Hebrew 8457/8457).
Not run: feedback-guard, the broad suites, `tests/ch17restore.mjs`, `tests/ch17evidence.mjs` (chapter 17's hooks were
touched only behind `CH18`; the coda's auto lines now also wait for `c18_on`).

Pictures (`captures/ch18trial/`, 1280x720, for review, not judged by the probe): `morning.jpg`,
`testimony-figures.jpg`, `testimony-paid.jpg`, `testimony-drill.jpg`, `choice-menu.jpg`, `verdict-prison.jpg`,
`verdict-repair.jpg`, `verdict-partial.jpg`.

## Open

- Pictures, for the owner: in `verdict-prison.jpg` Vesk is turned toward the door, not the table; in
  `verdict-partial.jpg` the objective box is not on screen; in `verdict-repair.jpg` Twinsen hides part of Vesk and a
  guard.
- CH18-POLISH (11.12, done; automated runtime only (SwiftShader)): Vesk's place now faces the table's middle (`FACE` was nearly straight up the hall, past the table's end; in the old prison picture he stood at it and read as facing the far door), and after the verdict he is held there (pinned), so a Twinsen within 3.2 m no longer turns him (a scratch probe saw him turn to Twinsen at the door spawn); he still turns to Twinsen while answering him (by code, not probed). The verdict pictures stand Twinsen in the aisle and use a new camera (the shot was moved, not Twinsen). The partial picture lacked the objective panel only because the probe stepped 20 s past the verdict (the panel shows 5 s; no game gap). `tests/ch18trial.mjs` 33/33 PASS (third run; the first failed the new sightline check for two pictures, the second passed before `FACE` changed). Sheet: `captures/ch18polish/sheet.jpg`.
- Chapter 17's probes (`ch17restore.mjs`, `ch17evidence.mjs`, `ch17council.mjs`) were not re-run. By reading their
  checks at `c17_done` (the objective still has "hears Vesk tomorrow", the Hint is not chapter 17's), none should
  change, but that is not run evidence.

- Part 2: the celebration and the new end cards (read `c18Verdict(flags)`); the end card's Vesk line, Baldino's
  (`ep_baldino_vesk`) and Tolli's lines and Vesk's cell talk (`ep_vc_*`, written for "waiting for the judgement") are
  not changed for the verdict yet.
- No voice files: the 95 spoken lines fall back to the synthetic voice (the second guard's voice is the council guard's
  with another seed).
- The Hebrew has not been read by a native speaker in the running game.
- Defend → partial is a new routing (above); the owner may prefer another.
- No stuck sweep was run round the second row of benches; the hall's walks in the probe are P.talk's own pathing.
