# MAGIC-613 build: proposals 1 and 3

The owner chose proposals 1, 2 and 3 of `MAGIC-613.md` on 10.12. This file covers 1 and 3. Proposal 2 (the ball toys) is
another task's. Base: `ccr-c1c2c4b9-dep6ed` at `ae0f874a2` (v235).

Evidence label: **automated runtime only (SwiftShader)**. Headless Chromium, positions set directly, inputs by key.
Nobody played this, and nothing was listened to.

## 1. The town answers what Twinsen does (MAGIC-1, `?magic613a=old`)

A minor resident near what he does flinches and says a short line over its head. It uses the same bubble and voice as
a remark (`walkers.js` `Remarks.show`).

| Verb | Trigger | Motion | Lines |
|---|---|---|---|
| The ball | One of the magic ball's bounces lands within 1.5 m (level) of the resident. Hook: `actors.js` `MagicBall.bounce`. | The rig's own hit recoil (`'hurt'`), held 0.55 s. Then it turns to him and talks. | `mg_ball_<kind>_0..2` |
| A strike | A punch or kick starts in Aggressive mode, with the resident in front of him within 2.4 m. It needs the fists, sword or glove equipped: with the ball equipped, Space throws it, and the ball rule applies instead. Hook: `combat.js` `HeroCombat.startMove`. | The same recoil. | `mg_strike_<kind>_0..1/2` |
| A creep | He walks in Discreet mode to within 1.15 m behind the resident. Hook: `main.js`, each frame. | The rig's `'start'` gesture, then it turns to him. | `mg_sneak_0..2` ("Hm?") |

- **Who reacts.**
  - Only someone `Remarks.minor` accepts, so never a chapter's cast, a person the story holds or controls, or the
    objective's person.
  - Not someone already talking, engaged or listening.
  - Not someone hidden, inside a house or out of Twinsen's scene.
- **When.** Only in play: never in a box, menu, film, door or transition, and never while another remark is up.
- **Limits.**
  - One person reacts at a time: the nearest.
  - Each person reacts again only after 20 s, and anyone after 1.5 s, because one throw bounces four times.
  - The lines rotate, so a repeat is a different line.
- **No side effects.** Nobody takes damage. No flag is set and nothing is saved, so old saves load as before.
- **Seated people.** Someone seated only starts (the gesture), then talks.
- **Where.** Every hub with minor residents: Citadel's town, Zeelich's street (an outdoor room), Kesh and Lhar. The
  rule is game-wide, not per hub. The probe ran on Citadel only; the other three hubs rest on the source.
- **Kinds.** A child, the old folk and the others, read from `townbusy.js` `KIDS` and `OLD` only. These are exactly
  the groups the dub's shared rules use, so a line a resident says is a line its voice gets a file for. A resident with
  a child's look who is not in `KIDS` (Safi, for example) says the others' lines, as with the bump barks. Race-specific lines were not made, because the voice tool can only group
  speakers by these kinds.
- **Lines.** 19 English lines in `src/game/text/magic613.js`, each 95 characters or fewer, with their Hebrew in
  `text/he/magic613.js`.
- **Code.**
  - New: `src/game/townreact613.js`, `src/game/text/magic613.js`, `src/game/text/he/magic613.js`.
  - One line each in `actors.js` (the bounce hook; `NPC.update` picks `'hurt'` while `flinchUntil613` runs),
    `walkers.js` (`engagedTick`, the same) and `combat.js` (the strike hook).
  - `main.js`: creates the module and calls it each frame.
  - `townbusy.js`: `KIDS` and `OLD` are now exported.
- **Assets.** No new assets, and no character changed.

## 3. A word from home (MAGIC-3, `?magic613c=old`)

In chapters 12 (`balances`), 13 (`survey`), 15 (`shell`) and 16 (`core`), Zoé and Arthur used to fall back to "Hello,
Twinsen." wherever he met them. Each now has one line per chapter, `idle_{zoe,arthur}_<chapter>` in `text/common.js`, with the Hebrew in
`text/he/common.js`. `story/prologue.js` `baseTalk` reads them. Under `=old`, those eight keys give the old hello.

| Chapter | Zoé | Arthur |
|---|---|---|
| 12 | Gilbert still won't let go of that lever. He eats with one hand now. Find the man a better one. | Did you get my float? A glazed one. Blue. Or green. Or any. I'm not fussy. |
| 13 | Arthur heard there are people on Ballastra asleep for years. Now he wants a bed with a lid. | Do the sleepers dream? If I slept ten years, I'd dream about breakfast. |
| 15 | Down under the station, then. I'll keep the radio on. Come back up with everything you took down. | Is there really something asleep under the island? I'm walking on tiptoe, just in case. |
| 16 | Mira has her valves, Oku has his mills, and I have the radio. Go on. We've got you. | Mum lets me hold the radio when it's quiet. It's never quiet. I hold it anyway. |

Sources for each chapter's lines:
- **12:** Gilbert's B-7 lever (`idle_gilbert_balances`) and Arthur's float from chapter 11 (`bl_ar_home`).
- **13:** the 304 sleepers and Jory's ten years (`wk_j_wenna`).
- **15:** the shaft under Citadel's station and the one asleep under the shell (`know_shell`).
- **16:** the three pylons by radio: Zoé's signal, Mira's valves and Oku's mills (`know_core`).

**Where they are met.** Read from the runtime placement (each chapter's `place()`), not assumed:
- **15 and 16:** both stand in the lighthouse lamp room. `story/network.js` places them there from chapter 10 onward,
  and nothing later moves them, so they are not at home. Both lines are written to work there: the radio and the signal.
  An earlier draft of Arthur's chapter-16 line ("in charge of the house") was replaced for this reason.
  **Open:** the probe could not meet them there.
  - In every probe boot at 1280x720 from `base-14` and `base-15` (four runs), both were hidden (`present` false) at
    their old house spots. This happened on loading and after entering the lamp room directly.
  - In the one scratch boot at 640x360, they stood in the lamp room (both saves). The viewport is the only difference
    seen, which suggests something deterministic, not chance.
  - A likely cause is the LAZY-REGIONS wait: `network.js` `place()` reads Zeelich's area before its switch, and
    `refreshCast` hides a person whose place reads an area not yet built. This is not confirmed and was not changed.
  - So for 15 and 16, only the line the story's talk picks is proven, not that the player meets them. This is a lead
    for a placement task.
- **12 and 13:** Zoé is at the town's gathering point on Citadel (`story/evacuation.js`, from chapter 8 onward), and
  Arthur is at home.
- **Arthur's first talk in 12:** in the probe's flags it is Arthur's pocket-set gift (`story/kit2.js`), which runs once.
  His new line follows on the next talk.
- **Numbering:** 12, 13, 15 and 16 are the expanded campaign's numbers. In the base campaign `shell` and `core` are 11
  and 12; the keys are the same.
- **Not played:** walking to these places in each chapter.

The optional small change in the house was not made.

## Voice

27 new lines, none recorded. They are in `TEXT-613-redub.md` under "MAGIC-613" for the one batch. `node
tools/voices/dub.mjs list` (offline, nothing rendered) collects:
- the eight home lines, under Zoé and Arthur;
- the 19 reaction lines, through four new `shared` rules in `tools/voices/dub-lines.json`, which makes 133 files over
  the cast voices.

Lhar's people and the rooms' people are not in the street rosters those rules read. For them, a reaction line shows
its words and has no file.

## Checks run

- `node tests/module-parse.mjs`: PASS (603 files).
- `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs`: PASS (Hebrew 100 %).
- `node tools/voices/dub.mjs list` (offline): the 27 lines are collected.
- `SERVE=1 node tests/magic613a.mjs` (base-03, Citadel, chapter 2): **PASS, 5 of 5.**
  - **Old (`=old`):** a ball bounced by Marda gives no reaction.
  - **Default, the ball:** Marda reacts on the bounce's own frame (0 s after it), in the `'hurt'` pose, with "Yikes!
    That thing bounces higher than the ferry prices."
  - **Cooldown:** a second throw 3 s later gives nothing. A third throw 29 s in gives a different line
    (`mg_ball_adult_1`).
  - **Strike:** Aggressive mode, fists equipped, Space. Maro recoils with "Easy! I'm on your side, remember?"
  - **Creep:** a Discreet walk up behind Tilde. She says "Hm?" at 1.09 m.
  - **Retries:** this was the third run. The first two failed in the test itself: a key clash in its result object,
    then the strike sent with the ball equipped, which throws instead of punching. The game code did not change
    between runs.
- `SERVE=1 node tests/magic613c.mjs`: **4 of 5 PASS as run.**
  - **12 and 13:** each has their own line. Zoé is met at the gathering point and Arthur at home. Arthur's first talk
    is the pocket-set gift.
  - **15 and 16:** the story's talk picks their own lines. They were not met in place; see Open above.
  - **The FAIL:** the old-switch check. Its rule wanted every answer to be the hello, but Arthur's first answer was the
    pocket-set gift. The data shows only the hello and the gift, no new line. The rule now allows the gift, and that
    corrected rule has not been re-run.
  - **Retries:** this was the fourth run. Earlier runs met Zoé and Arthur in the wrong place: first the house, then
    the lamp room entered directly.
- Pictures, 1280x720 at deviceScaleFactor 1, in `captures/magic613/`:
  - `a-before.jpg` and `a-after.jpg`: a ball bounced by Marda.
  - `c-before.jpg` and `c-after.jpg`: Zoé in chapter 13 at the gathering point, "Hello, Twinsen." against her new
    line.
- Not run: broad suites, feedback-guard, the remark and bump suites, and the other hubs (Zeelich, Kesh and Lhar rest
  on the source).
