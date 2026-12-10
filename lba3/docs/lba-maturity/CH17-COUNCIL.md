# CH17-COUNCIL: chapter 17's opening on Principal Island (10.12)

Source: `CH17-30-PLAN.he.md` ("chapter 17: the joint council") and `CH17-18-PLAN.he.md` (the council's people, part A
restore and part B evidence); the owner's decision of 10.12 ("scaffolding on the island too"). Follows `CH17-ENTRY.md`.
Registry row 316. Everything is behind the same switch as CH17-ENTRY: `?ch1718=old` (`src/game/ch1718.js`). With the
island off (`?principal68=old`) nothing new appears either.

## What the player sees

1. **The embassy in scaffolding, on the island too.** Until the landing for chapter 17 (`c17_arrived`), Zeelich's embassy on
   Principal Island stands in the same timber scaffolding as the far one seen from Citadel harbour: a putlog scaffold
   along its east side, its back and the right of its front (from the right window on: the door, the path to it and the
   Sunbridge stand stay clear), two lifts with boards, a guard rail, braces and a ladder. One merged vertex-coloured mesh in
   the island's group, no collider (`embassy17.js` `buildIslandScaffold`, made by the epilogue's `decorate` once the island
   is built). From the landing on it is gone, and the far view from Citadel becomes the finished embassy (both domes, no
   scaffolding, no crane).
2. **The envoy at the front door** stands further into the hall now, 2.3 m from the door's spawn (it was 0.9 m) and to its
   east side, turned toward the door (`ch17entry.js` `houseSpot`, `HOUSE_AT`).
3. **The landing.** The ferry from Citadel harbour lands on the island and sets `c17_arrived`, as before. The step reads
   "The joint council sits in the embassy's hall, at the east end of the quay", and a star stands on the embassy's door.
   The envoy on the pier now says the same: "Welcome to Principal Island. The council sits in the embassy's hall, at the
   east end of the quay." (his old line, "Keep your coat on; the council will send for you", is replaced).
4. **The council in session.** Walking into the hall (the envoy has gone ahead to his chair): the chapter's card,
   "Chapter 17 / The Joint Council" (the number after the campaign's last chapter: 17 in the expanded campaign, 13 on a
   base-campaign save), Twinsen behind the lectern facing the table, then twelve turns:
   - Mayor Bertol: "Citadel waited twelve years for warm pipes. I won't send our heat back into that shield."
   - Sela: "That shield is why Citadel still has pipes. Zeelich won't vote to thin it for anyone's bathwater."
   - Delegate Vatta: "My crews built the bore and the pipes both. Pick one for us to break our backs over, and we'll do it once."
   - Amaru: "Twinsen. Good. We meant to hear Vesk's case, and we can't even agree who gets to be warm."
   - Mira: "We don't have to choose. The Water Office book puts the harbour row on this island's line, and the line just stops."
   - Envoy Zuri: "Three joints between the Library's heat column and the harbour row. Until they're mended, the embassy's stove is a candle in a teapot."
   - Twinsen: "Then the heat comes first. Where's the first break?"
   - Mira: "At the column itself, beside the Library. The pipe hangs open there; you can't miss it."
   - Sela: "And when we do hear Vesk, I want his plans explained. They're in his hand, but the figures start halfway through, as if he copied the first half."
   - Amaru: "Then find out from where. Merrow keeps the Library's catalogue. Begin there, and quietly."
   - Mayor Bertol: "Quietly, on this island? They'll know by lunch."
   - Amaru: "Heat first, then the hearing. This council sits until the room is warm enough to judge in."
5. **Two threads.** The objective's headline becomes "Warm the joint council enough to judge", with two steps:
   - (A) restore: "Get the heat to the harbour row: the copper pipe's first break is at the Library's heat column". A star
     on the break (the kit's `jointBroken` beside the Library's heat column, `principal68s2.js`; its place is
     `R.p68.break1`).
   - (B) evidence: "Look in the Library's catalogue: Merrow keeps it". A star on the Library's door, and on Merrow inside.
   The journal gets its own section, "17. The Joint Council", with three lines (the council, thread A, thread B). Both
   threads are stubs: the pipe's puzzle and the catalogue are the next steps.
6. **Return visits.** The council stays at its table in the hall. Talked to again, each member says one line of their
   own (Amaru restates both threads, Mira the heat column, Sela the catalogue, the mayor his promise, the delegate his
   crews, the envoy the draught). Talking to one of them before the council has opened opens it.

Who sits where (`principal68s2.js` `embassyRoom` now keeps the six chairs as `npcSpots.seat0..5`, and `speaker` behind the
lectern): the mayor, Mira, Amaru, Sela, the delegate, the envoy, west to east. Mira, the mayor, Sela and the envoy sit on
their chairs (the body's own seated shape, as `walkers.js` seatPose). Amaru and the delegate wear robes to the ground,
which cannot sit (`walkers.js` `canSit`), so they stand behind their chairs.

## Flags (in the story save; old saves load without them)

| Flag | Set when | Read by |
|---|---|---|
| `c17_council_open` | the council's last line has been read | the objective's headline and steps, the stars, the journal's section, the members' return lines |
| `c17_heat` = 1 | with it: thread A at its first step (the first break) | for the pipe's puzzle (next) |
| `c17_cat` = 1 | with it: thread B at its first step (the catalogue) | for the catalogue (next) |

State order: `c17_letter` → `c17_arrived` → `c17_council_open` (+ `c17_heat`, `c17_cat`). The flags are set only at the
scene's end: a scene cut short (the game closed) plays again on the next walk into the hall, and a save made in the hall
before it had opened loads there and plays it. The scene waits for all six bodies (the mayor's, the delegate's and the
envoy's looks load on demand); after 8 s in the hall it starts with whoever is there rather than never.

From `c17_arrived` on, Mira, Amaru and Sela are at the council's table on the island (they leave the water office and
Zeelich's council chamber for it); `epilogue.js` `place` asks `ch17entry.js` first. Under either switch they are where
the game had them. Continuity decision: the move is permanent for now, so the epilogue's `ep_mira` line in the water
office is no longer heard after the landing (her return line at the table replaces it); away from the built hall the
three are hidden, not doubled. Every main chapter is behind the player by then (chapter 17 starts after the ending), so
no pending step needs them at their old places; netline.js's Mira scenes belong to chapter 14.

## Story map and who knows what

| Moment | Twinsen | The council | Merrow, the island |
|---|---|---|---|
| The landing | the island went dark; the council asked for him | sitting, arguing the shield against the heat | — |
| The council | the pipe from the Library's heat column to the harbour row is broken in three places, the first at the column; Vesk's figures start halfway through | cannot judge Vesk until the shield and the heat are settled; Sela suspects his figures were copied | not yet asked |
| After it | two threads, both open | waits in the hall | (next: the catalogue) |

Nobody says what the catalogue holds, who did the first half of the figures, or what the survey file is; that stays for
the evidence thread. Nothing here depends on Vesk's chapter 16 outcome (`c3_veskHelped`); every line is true for both.

## Continuity decisions

- Original canon: Twinsen, Citadel, Zeelich, Principal Island. Approved sequel decisions used: Mira and the Water Office,
  Amaru (the chair) and Sela (who knows Vesk's hand, chapter 9: "He signs our water bills"), Merrow the librarian, the
  embassy and its hall (#68 stage 2), the envoy (CH17-ENTRY), ORDER-125's three looks for this council. New invention:
  the names Mayor Bertol and Delegate Vatta (ORDER-125 built their looks, unnamed), all the lines, the seating.
- The plan's first restore task (the heat to the harbour row, the copper pipe's three breaks) needs three break points;
  only one exists in the island today (`jointBroken` at the Library's heat column, `principal68s2.js`). It is used as the
  first break; the other two are the pipe puzzle's to place.
- HQ-613 already lets Brannoc file a key, opens FunFrock's old gate and its guardroom (`p68_hq_*`, chapter 14 on). The
  evidence thread starts from the Library's catalogue as the plan says and does not mention the gate; its later steps
  must allow for a save where the gate is already open.
- The far view's embassy has domes; the island's has a slate hip roof. Not changed here.
- No night words in the text (English or Hebrew).

## Files

Changed: `src/game/embassy17.js` (the island's scaffold; the far view finished after the landing),
`src/game/story/ch17entry.js` (the envoy's spot, the hall, the council, the threads), `src/game/story/epilogue.js` (hooks:
place, objective, decorate, the journal's section), `src/game/story/index.js` (the section in the journal),
`src/game/principal68s2.js` (the chairs' spots, the first break's place), `src/game/principal68.js` (`R.p68.break1`),
`src/game/text/ch17entry.js` and `text/he/ch17entry.js`, `src/game/he-text.js` (regenerated),
`tools/voices/dub-lines.json` (18 lines), `docs/lba-maturity/TEXT-613-redub.md` (section CH17-COUNCIL). New:
`tests/ch17council.mjs`, this file.

## Tests

Evidence: automated runtime only (SwiftShader). Nobody played it.

- `node tests/module-parse.mjs`: PASS (611 files).
- `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs`: PASS (Hebrew 8076 of 8076 keys); no warning on the new
  lines, no night word.
- `SERVE=1 node tests/ch17council.mjs` (one browser, 960x540, device scale 1): 17 of 17 PASS on its second run. It covers:
  - a free-roam save after the ending, the morning come, no letter: loads to play;
  - the envoy at home: 2.3 m from the door's spawn, 0.97 m from the nearest of the room's colliders, and 117 px from
    Twinsen on the game's own camera (their heads at 417 and 534 px across);
  - the island before the landing: the scaffold mesh (836 triangles) shown; the far view at 888 triangles (scaffolded);
  - the letter, then `travelTo` from Citadel's ferry to the island's pier (its film skipped by `?nocine`): `c17_arrived`,
    the scaffold hidden, the far view finished (768 triangles), the step "The joint council sits in the embassy's hall,
    at the east end of the quay", the star on the embassy's door, the envoy's new pier line;
  - in at the embassy's door: the six at their chairs (the mayor, Mira, Sela and the envoy seated, Amaru and the delegate
    standing behind theirs, 0.62 m), the card "Chapter 17 / The Joint Council", the twelve turns with all six speakers and
    Twinsen; then `c17_council_open`, `c17_heat` 1, `c17_cat` 1, the council's objective with both threads, the journal's
    "17. The Joint Council" (3 lines); Mira and the mayor talked to again (one line each); outside, the stars on the first
    break and on the Library's door;
  - a save made in the hall with the council not opened: loads in the hall, the council plays again to its end;
  - the council's save under `?ch1718=old` and under `?principal68=old`: loads to play, no mayor, Mira not in the hall (the
    story does not place her there), no scaffold made, no council objective or journal section.
- The first run had 5 FAILs: two were the probe (it read the objective while the arrival was still in its transition; it
  counted the typewriter's partial lines as turns), one was the scaffold being made on the island's blockout under
  `?principal68=old` (a save made on the island still builds it there): fixed in the game (the scaffold needs stage 2's
  embassy), and the check, which had allowed it, was tightened. The first run's pictures had a load's Arthur line and
  magic toasts on them; the probe now reads those out first.
- No collider was added, so no stuck-sweep was run.
- `tests/ch17entry.mjs` (its bound on the envoy's distance from the spawn raised from 2 m to 3 m for the new spot):
  run once after the commit, 16/16 PASS, no page errors; the envoy measured 2.3 m inside the door.
- Not run: the broad suites, feedback-guard, `tests/p68-saves.mjs` and `tests/doors613.mjs` (they build the island and
  the hall; the hall's `npcSpots` are new).
- The members' return lines were run for Mira and the mayor only; Amaru's, Sela's, the delegate's and the envoy's are
  checked by dialogue-check (the keys exist), not in the running game. Talking to a member before the scene has started
  (it opens the council) was not run.

Length: the council is 12 dialogue turns, about a minute of reading, plus the card (3.2 s): an estimate, nobody timed it.
The walk from the pier to the embassy's door is about 55 m of the existing quay; no travel was added.

Pictures (`captures/ch17council/`): `embassy-scaffold.jpg` (the embassy in scaffolding from the forecourt's south-east, a
set camera; Twinsen in the foreground), `envoy-door.jpg` (the game's own camera, Twinsen just in at the door, the envoy
further into the hall), `council-first-line.jpg` (the game's own camera on the hall at the first line), `council-session.jpg`
(a set camera behind Twinsen's right shoulder on the table during the first line).

## Open

- The pipe's other two breaks and its puzzle (thread A), and the catalogue (thread B), are the next steps. Both threads'
  journal lines stay open until then.
- The evidence thread meets HQ-613's open gate on a save that has it (see Continuity).
- Mayor Bertol and Delegate Vatta have no cast voice, as the envoy; their lines are listed for dubbing, not recorded.
- Amaru and the delegate stand behind their chairs (robes cannot sit); whether the owner wants them seated on another
  seat type is open.
- The talk camera frames each speaker in turn; it was not checked shot by shot.
