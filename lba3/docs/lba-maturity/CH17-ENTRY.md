# CH17-ENTRY: the way into chapter 17, and the hints in chapters 9–16 (10.12)

Source: `CH17-30-PLAN.he.md` ("the island goes dark" and "small hints in chapters 8–16"; 9.12) and `CH17-18-PLAN.he.md`.
Registry row 314. The ferry trip and chapter 17 itself are not part of this step.

Switch: `?ch1718=old` turns all of it off (`src/game/ch1718.js`, the exact form
`const CH1718 = typeof location === 'undefined' || !/[?&]ch1718=old\b/.test(location.search);`). Under the switch the
ending dinner, the end card and free play behave as before, the embassy is not built, and no hint is said.

## What the player sees

1. **The ending dinner (end of chapter 16).** After the last dinner line and the sleepers' scene, the ending film plays
   as before. When it ends, a short scene plays before the end card (13 s, skippable):
   - in the house, the lights flicker twice, with a hum;
   - Zoé: "Did you see that?" Arthur: "Look! Out the window!";
   - the camera goes outside, behind the house, under a dusk sky. A red distress flare rises over the sea, out toward
     Principal Island, and drifts down;
   - Twinsen: "A distress flare. Out over the sea, toward Principal Island." Zoé: "The ferry won't cross in the dark.
     First thing tomorrow, we find out who fired it."
   Then the end card, as before, and "Keep exploring" starts free play. The sky is pinned for the scene only and goes
   back after it.
2. **Free play, the first step.** The objective keeps its headline and adds a step: "Go home. Morning will tell who
   fired that flare". The journal gets the flare line.
3. **The next morning.** On the next entry home from outside, or after 60 s of free play (whichever comes first),
   morning comes: a knock (two thumps when Twinsen is inside, and a toast). The embassy's envoy, Envoy Zuri, stands
   inside the door, wet from the ferry. The objective step reads "Someone is at the door at home", and a star marks him.
4. **The letter.** Talking to him plays one short scene: the envoy apologises for the puddle; Zoé asks him in; he carries
   a letter under two seals, Citadel's and Zeelich's. The letter reads: "The council cannot sit in the cold. They ask
   for the one who was there." Twinsen links it to the flare; the envoy explains the island's light went out because its
   pipe to the shield's network was never joined. Zoé: "Then go. And this time, be back for dinner." Arthur: "Can I
   come?" Zoé and Twinsen together: "No." The envoy leaves for the harbour.
5. **The star to the ferry.** The step reads "Take the ferry from Citadel harbour to Principal Island". The journal
   star sits on the ferry point at Citadel harbour, and the envoy waits on the quay. The ferry route is the existing
   one (open since chapter 8). On Principal Island he stands by the pier and welcomes Twinsen when talked to. Chapter 17's content does not start here.
6. **Old saves past the ending.** A save that already had the ending dinner but not the flare: on load, the first time
   Twinsen is at Citadel harbour (30 m) or by his front door (16 m), after 4 s of play, a 10 s scene plays: the caption
   "Later, in the dark / Citadel Island", a night sky, the flare over the sea, Twinsen: "Nothing crosses in the dark.
   I'll find out in the morning." Then the same morning and envoy as above.
7. **Hints in chapters 9–16** (only between the council vote and the end of chapter 16):
   - from Citadel harbour, out to sea west-north-west, a small island with an embassy under construction: scaffolding,
     a crane, one violet dome and a Zeelich flag (one merged mesh, about 900 triangles, one draw). It is a far view in
     the direction of Principal Island, which the holomap puts north-west of Citadel;
   - three residents mention a council of both worlds, once each: Joe and Xil (Citadel) and Oma (Zeelich's east
     street, the forms desk);
   - after the chapter 9 vote, the chair Amaru adds: "Someday both worlds will sit at one table, and neither will vote
     against the other." (both vote paths: `council.js` verdict and `cnline.js` verdictLines).

Length: the dinner scene is 13.4 s and the old-save scene 10.2 s (measured: the scenes' own lengths). The letter scene
is 11 dialogue turns, about a minute of reading (an estimate, nobody timed it). The walks (home, then to the harbour)
are existing routes; no travel was added.

## Flags (all in the story save; old saves load without them)

| Flag | Set when | Read by |
|---|---|---|
| `c17_flare` | the dinner scene or the old-save scene ends (also when skipped; at once under `?nocine`) | morning timer, objective, journal |
| `c17_morning` | the next entry home after the flare, or 60 s of free play | the envoy's place (house), the knock |
| `c17_letter` | the envoy's letter scene ends | objective (ferry), star, envoy's place (harbour), journal |
| `c17_arrived` | Twinsen enters a Principal Island room after the letter | the envoy's place (island) |
| `c17_h_joe`, `c17_h_xil`, `c17_h_oma` | each hint is said once | prologue.js baseTalk, zeelife.js |

The chapter 16 choice to pull Vesk out or leave him is already saved as `c3_veskHelped` (true: pulled, false: left,
missing: never chose). It already picks an end-card line and the VESK-CELL scene; it is kept for chapter 18 and nothing
new reads it here. No second flag was added.

State order: `ep_dinner` → `c17_flare` → `c17_morning` → `c17_letter` → `c17_arrived`. Each step only needs the one
before, so a save at any point resumes at the next step. Nothing can be missed: the morning comes on its own timer, the
envoy stays until talked to, and the star keeps pointing at the next place.

## Principal Island gating

The island is on by default (`principal68.js`, `?principal68=old` turns it off), and the ferry route citadel_ferry ↔
p68_pier is open from chapter 8. So the star goes to the ferry point. Under `?principal68=old`: the envoy says the ferry
isn't running yet, the step reads "Go to Citadel harbour (the ferry to Principal Island isn't running yet)", the star
stays on the harbour, and standing at the ferry point shows the toast "The ferry to Principal Island isn't running yet."
No one is stuck: free play goes on.

## Story map and who knows what

| Moment | Twinsen | Zoé | Arthur | The envoy | Citadel residents |
|---|---|---|---|---|---|
| Chapters 9–16 | hears talk of a council of both worlds; sees the scaffolding | same as Twinsen | — | — | building an embassy; know nothing of the dark |
| Ending dinner | sees the flicker and the flare; does not know who fired it | the same; decides to wait for morning | the same | — | — |
| Next morning | learns: the island went dark, the council asks for him | learns the same; sends him | wants to come; is told no | knows the island's pipe was never joined | — |
| After the letter | knows the ferry leaves from the harbour | expects him back for dinner | — | waits at the harbour, then on the island | not yet told (chapter 17) |

Nobody says, before chapter 17, why the shield drew so hard; that stays for chapter 17's arrival.

## Continuity decisions

- Original canon: Twinsen, Zoé, the Citadel, Zeelich, Sendell's protection. Approved sequel decisions used: Arthur,
  Vesk's choice (`c3_veskHelped`), the council of chapter 9 and its chair Amaru (spelled as in the game), Principal
  Island and its embassy (#68). New here: the flicker and the flare, Envoy Zuri (an existing body, `p68Envoy`), the
  letter's wording (from the plan), the three hint lines, Amaru's line.
- The plan (9.12) has the envoy knock; it supersedes CH17-18's "Zoé brings the letter".
- Two suns: no night words in the text (English or Hebrew). The scenes still use the dusk and night skies the plan asks
  for; the old-save caption says "Later, in the dark".
- The real island's embassy (Principal Island stage 2) is already finished in chapters 9–16; the far view shows it under
  construction. Left as is; see open items.

## Files

New: `src/game/ch1718.js`, `src/game/story/ch17entry.js`, `src/game/embassy17.js`, `src/game/text/ch17entry.js`,
`src/game/text/he/ch17entry.js`, `tests/ch17entry.mjs`. Changed: `story/epilogue.js` (hooks), `story/prologue.js` (Joe,
Xil), `story/zeelife.js` (Oma), `story/council.js` and `story/cnline.js` (Amaru), `he-text.js` (regenerated),
`tools/voices/dub-lines.json` (21 lines), `tests/ending-film.mjs` (pinned to `?ch1718=old`, not re-run).

## Tests

Evidence: automated runtime only (SwiftShader). Nobody played it.

- `node tests/module-parse.mjs`: PASS (609 files).
- `node tests/dialogue-check.mjs`: PASS (Hebrew 8048 of 8048 keys); no night word in the new lines.
- `SERVE=1 node tests/ch17entry.mjs` (one browser, 960x540, device scale 1): 16 of 16 PASS. It covers:
  - chapter 16 (`core`): inside the hint window; Joe says the council hint, sets `c17_h_joe`, and on the next talk his
    usual line (Xil, Oma and Amaru's line were not run);
  - the ending dinner after the film: the four lines, the lamps at 5 % and the frame measured darker twice (luma 84 →
    33 and 88 → 32), the flare outside at 76 m, then the end card with the flare gone, the exposure and the lamps as they
    were;
  - "Keep exploring": the objective keeps its headline and adds the step home; the free roam is outside the hint window;
  - out of the house and back in: the knock, the envoy (`p68Envoy`) 0.9 m inside the door, the star on him;
  - his talk: the letter's exact words, the dark island, Zoé and Arthur; then `c17_letter`, the star on the ferry point,
    the route to Principal Island open, the envoy on the quay;
  - the far embassy from the harbour: one mesh, 888 triangles, shown in free play;
  - an old save past the ending, loaded at the harbour with no CH17 flags: the dark scene starts after a few seconds
    (3.4 s of the test's own stepping, plus the frames the page ran while loading), the caption; skipped mid-scene, back to play with the HUD;
    60 s later the morning, the envoy at home and the star on the house door;
  - `?ch1718=old` on the same save: no scene, no envoy, no far embassy, the objective as before;
  - `?principal68=old`: the step "Go to Citadel harbour (the ferry to Principal Island isn't running yet)", the star on
    the harbour, the envoy's "isn't running yet" line; the toast at the ferry point was seen in an earlier run of the
    same check.
- The probe was run six times: the fourth and fifth (14 of 14 each) to fix the envoy picture's camera (the room camera's
  lens is 6.9°), the sixth (16 of 16) with the hint-window, Joe and skip checks added. The first runs found three test bugs (screenshots taken without a render; the harbour checks started
  inside the house; the island-off check read the envoy before his body had loaded) and one game bug, fixed: the house's
  stove glow is re-set from its base every frame, so the flicker scaled only part of the light and a lamp without a base would not have come back. The scene now scales
  each lamp's strength and base together and puts both back.
- Not run: the broad suites, feedback-guard, `tests/ending-film.mjs` (pinned to `?ch1718=old`), the chapter 9 vote with
  Amaru's new line, and Xil's and Oma's hints (dialogue-check only shows the keys exist, not that the paths run).

Pictures (`captures/ch17entry/`): `flare-dinner.jpg` (the flare from behind the house, the dusk sky), `flare-harbour.jpg`
(the old-save scene at the harbour), `envoy-door.jpg` (the envoy inside the front door; a staged view: Twinsen hidden, a 50° lens, the door wall cut away
 by the room's camera cut), `embassy-harbour.jpg` and
`embassy-harbour-play.jpg` (the far embassy from the quay), `dinner-lit.jpg` / `dinner-flicker.jpg` /
`dinner-lit2.jpg` / `dinner-flicker2.jpg` (the flicker).

## Open

- (Settled by CH17-COUNCIL, row 316: the island's own embassy is now scaffolded too until the landing, and the far view is
  finished after it.)
- The envoy has no cast voice; his lines are listed for dubbing, not recorded.
- About 20 suites load saves past the ending dinner. Under `?nocine` the flare is marked seen at once there, and the
  envoy appears in the house 60 s later; those suites were not re-run. `tests/ending-film.mjs` was pinned to
  `?ch1718=old` and not re-run.
- (Settled by CH17-COUNCIL, row 316: the envoy stands 2.3 m from the spawn, further in and to the east. `tests/ch17entry.mjs`'s
  bound on his distance was raised from 2 m to 3 m to match; that probe was not re-run.)
- An old save loaded away from both the harbour and home gets no pointer to the flare until Twinsen passes one of them
  (no step is shown before the flare).
- The dinner and old-save scenes pin a dusk and a night sky, as the plan asks; whether that sits with the two-suns rule
  (the text has no night words) is the lead's call.
- The ferry trip and chapter 17's opening: `CH17-COUNCIL.md`.
