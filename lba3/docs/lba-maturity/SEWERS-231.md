# SEWERS-231: Fosse's job, the sluice (P231)

Base `70514b2a` (branch `ccr-c1c2c4b9-dep6ed`). Source: status row P231. The user: "the old sewers have no real role
compared to LBA2"; his pick: a real quest with a reward down there (Fosse's job, the island platform, a secret).

**Off by default.** `?sewers231=1` turns it on (`src/game/sewers231.js` reads the switch once, at load). Without it,
nothing of it is built: no mesh, collider, ball target, updater, talk or flag. To make it the default, the switch's
line becomes `!/[?&]sewers231=old\b/.test(Q)` (the comment at the top of the file says so).

**Evidence labels.** *Code-only*: read and written, not played. *Automated runtime*: a headless Chromium bot
(SwiftShader) drove it by input (tests/sewers231.mjs). Nobody has played it; there is no playtime figure.

## The quest in brief

The Project's valve on the old gate winch is still step one (it was already Fosse's ask). Once it is quiet, Fosse can
hear the real trouble: his drains are backing up, the hall's water stands a hand too high. The old sluice lets it out to
the sea; its wheel is on the island's railed platform; its crank went to "two little pirates" years ago (Arthur and
Lulu: A + L). Twinsen finds the crank in their treasure room, fits it, finds the gate jammed by a latch across the water,
knocks the latch off with the magic ball, and winds the sluice open. The water drops to its old mark, and the dry footing
it uncovers leads past the Project's hot spurt to a flood locker nobody has seen dry in twelve years.

| # | Goal (journal) | Clue | Action, mechanic | The world's answer, state | Where |
|---|---|---|---|---|---|
| 1 | (existing) Fosse wants the knocking stopped | the knocking; Fosse | E on the Project's valve | the knock stops, the vault's gate rises (`sw_valve`) | the island's west side |
| 2 | "Fosse wants the hall's water let down. The old sluice wheel is on the island's railed platform." | Fosse, after the valve: the quiet, the gurgle, the sluice, the crank with two little pirates behind the gate | TALK | his padlock off the street lift as before (`sw_works`), the job (`s231_job`) | Fosse, the hall's north-east |
| 3 | "The wheel needs its crank…" | the wheel's bare square spindle; Fosse's "behind the gate"; Arthur's chalk A + L in the vault | E Take | "PIRATE SWORD" chalked on its handle; the found-object card; an item (`s231_crank`) | the treasure room, under Arthur's chalk |
| 4 | "A latch on the culvert under the north walkway holds the sluice gate. It is across the water." | the wheel turns a little and stops; Twinsen names the latch "too far to reach… not too far to throw at" | E Fit crank, Turn | the crank stays on the wheel (`s231_fit`, `s231_tried`) | the platform |
| 5 | (same) | the rusted latch on the culvert's guide, across the water; Fosse: "I used to knock it off with a thrown boot" | the magic ball (F) from the island | the latch swings down off the plate, clank (`s231_latch`) | the culvert in the north walkway's face |
| 6 | (done) | — | E Turn | the sluice plate rises, the water drops 0.7 m over 6 s; the footing's floor comes on (`s231_low`) | the platform; the whole hall |
| 7 | "The water is down. Tell Fosse." | — | TALK | 25 kashes, once (`s231_paid`) | Fosse |
| 8 | (secret, no journal line) | at high water the top of an iron door shows just above the surface by the west walkway; low water shows steps down the walkway's face; Fosse: "I can see the bottom steps again" | down the water stair, along the footing; the Project's hot spurt across it (time it: 2.6 s quiet, a 0.6 s hiss, 1.2 s spurt); E Look on the locker ("a good kick might do it"); any blow from the footing: the fists or the sword (K), the ball thrown at it (K or F while the ball is in hand), or Aggressive's E kick; never from across the hall | "FLOOD MONEY. For whoever gets the water down again. R." 20 kashes, once; "Don't tell Fosse." (`s231_cup`) | the footing under the west walkway, its locker |
| 9 | — | the note | TALK (tell Fosse) | "Old Ruddle. Forty years I worked beside that man." (`s231_told`) | Fosse |

Mechanics used: a valve (existing), a key-like item (the crank), a wheel, the magic ball on a target across water, a
water level, a melee blow, a timed hazard (gentle), a little social payoff. One of each, no repeated switches.

**The reward:** 45 kashes in all (Fosse's 25, the locker's 20), on top of the existing padlock-off shortcut (the street
lift up). Sized against the existing side rewards (10–22 kashes each, CLOVER-BALANCE "Built"): the clover cap is
already 13 with four boxes, and the user already swapped a sewer clover for kashes. Asked below: a leaf or a shortcut
instead.

**The danger:** the footing is narrow with the water beside it (a fall costs a life and brings him back to the top of the
water stair, not the far lift); the Project's discharge spurts hot water across the footing (1 life, a push back along
the footing, never into the water; a dodge passes it).

**The five existing bits:** the valve is step 1; Arthur's treasure room holds the crank (its chest, map and clover
unchanged); Fosse's padlock comes off in the same talk as before; Bersimon's globe and Tralu's cache stay separate side
bits (the hot discharge answers Bersimon's "warm air under the town" without a new line from him).

## State contract (flags, all new, prefixed `s231_`)

`s231_job` (Fosse gave it), `s231_seen` (the bare wheel), `s231_crank` (the crank taken: an item while not fitted),
`s231_fit`, `s231_tried`, `s231_latch`, `s231_low`, `s231_hot` (the spurt's first remark), `s231_lseen`, `s231_tip`,
`s231_cup`, `s231_paid`, `s231_told`. Save format unchanged (6). Old saves have none: the quest is there for them when
eligible (Fosse offers the job whenever `sw_valve` is set, so a save already past the padlock gets it too).

- **Order:** the crank can be taken before the job, the latch knocked before the crank, the locker opened before Fosse
  pays (his pay talk then tells the note too). The rooms keep the only real order: the valve opens the vault's gate.
- **Items:** from flags only; the crank cannot be lost (once fitted it stays on the wheel).
- **Exactly once:** both payments set their flag in the same callback that pays, before the save. A load during the
  talk pays nothing and the talk can be had again.
- **Loads:** every state is set instantly from the flags (`applyRooms`, also when the area is built). Nothing is saved
  while he stands on the footing; a save made there by hand loads there (the footing's floor is on). Loaded with the
  switch off, the footing is not there: he falls once and comes back at the hall's entry (SewerLife.update moves a
  floorless fall-back spot to the hall's spawn; no fall loop).
- **Tested by input:** the chain in order, a ball thrown wide, the locker refusing the ball from the island, save and
  Continue mid-quest and at the end, a save on the footing (switch on and off), death on the footing → Retry. **Staged**
  (flags removed by the test, then played by input): an old save past the padlock, the latch before the crank, the crank
  before the job, fit and turn at once, the Aggressive kick. **Code-only:** any chapter but 1, Zoé's body, a load during
  the drain's 6 s (the flags are set when it starts; `applyRooms` sets the water at once).
- **Chapters:** from chapter 1 (once he has the magic ball, which he has from the opening; without it Twinsen says "If I
  had something to throw…") through the epilogue and Keep Exploring, wherever the sewers are open (every chapter). It
  touches no chapter's flag. Zoé or the worker body: nothing offered (as the rest of the sewers).

## Files

| File | Change |
|---|---|
| `src/game/sewers231.js` (new) | the switch; the hall's additions (culvert, plate, latch target, wheel, chain, water stair, footing, locker, discharge and spurt) and the vault's crank, built only with the switch on |
| `src/game/story/sewers231.js` (new) | the quest's play (interactions, the ball and blow hooks, Fosse's talk, the journal, the item, the spurt, the fall-back spot) |
| `src/game/sewers.js` | the switch-on calls to build them (water mesh kept in a variable; no spiked rings where the water stair goes, with the switch on only); `SEWER.s231`, `SEWER.s231v` |
| `src/game/story/sewers.js` | `this.q` (only with the switch on) asked first in its hooks; the hall's floorless fall-back guard |
| `src/game/text/sewers231.js`, `text/he/sewers231.js`, `src/game/he-text.js` | 43 keys, English and Hebrew (32 spoken: Fosse 11 `s231_fo_*`, Twinsen 21; 3 prompts, the crank's name and card, 2 toasts, 4 journal lines); the bundle rebuilt (`he-text.js` is generated: rerun `node tools/he-bundle.mjs` after a merge). Not dubbed (no credits): the new lines play in the voices' fallback |
| `tests/sewers231.mjs` (new) | the quest by input, mid-quest and final save/continue, the switch-off load of a footing save, the switch off |

## Pictures

`captures/sewers-231/sheet.jpg`: before (the hall today), after (the culvert and wheel, the water low, the footing and
locker), and the quest's beats.

## Tests

Automated runtime only (SwiftShader, headless Chromium, `SERVE=1`); the machine was shared and loaded.

- `node --experimental-vm-modules <scratch>/modcheck.mjs src`: module parse, bad = 0.
- `node tools/he-bundle.mjs`; `node tests/dialogue-check.mjs`: PASS (Hebrew 100 %; no new warnings for these keys).
- `SERVE=1 node tests/sewers231.mjs`: **35/35 PASS**, no page errors (the final run, without `SHOTS`; the sheet's pictures
  come from the run before it, 27/27 with `SHOTS`, before the staged and death checks were added). The switch-off load
  of a footing save cost one life (10 → 9) and put him at the hall's entry, playing. Earlier runs found and fixed: the crank's fit
  and the first turn were two actions (the turn waited behind the talk); the hot spurt's push was too weak to carry him
  out of it; the locker took no blow while the ball was the weapon in hand (the attack key throws the ball then): the
  ball thrown at it now opens it too. The bot's quest time was 262–272 s of played time (a bot that walks straight to
  each thing; not a player's time).
- Switch off, the existing suites: `tests/sewer-steps.mjs` 5/5 PASS; `tests/sewers.mjs` 32/32 PASS;
  `tests/sewers-ways.mjs` 32/34, the same two failures CLOVER-BALANCE recorded on 25.11 before this work (Old Fenn's
  tavern line, Luc's pointer to Raph's guitar): not in the sewers' code.

**Draw cost with the switch on is not measured** (no real GPU here). **Draw cost with the switch off:** none by construction (every addition sits behind `if (S231)`; the off path keeps the
same rings, meshes and colliders; checked at runtime: no `R.s231`, no ball target, no `R.meleeHit`, no quest object).
With the switch on the hall gains the culvert, wheel, chain, stair, footing, locker, stub, spurt and bubble (static
parts merged by the room's Kit; four small moving groups and three sprites/meshes); not measured on a real GPU.

## Length

The brief asked for 20–30 minutes of play. That is **unverified and probably short**: the bot, which walks straight to each
thing and never wonders, did the whole chain (from out of the house to Fosse's last line, including the street hatch's
lift) in 262 s of played time. A first-time player reads, looks around, misses the latch and walks the hall several
times, but no person has played it. If it should be longer, the natural places are a second latch or a timed bridge
across the drained basin (both more of the same) or a real errand above ground (see question 4).

## Questions for the user

1. The reward: 45 kashes in all. Or a clover leaf in the locker instead of its 20 kashes, or a shortcut (for example
   the hall's terrace lift unlocked by Fosse as a thank-you)?
2. The spurt: keep it (a small timed danger on the footing) or leave the footing quiet?
3. Make it the default (`?sewers231=old` the game before)?
4. It is short (see Length). Lengthen it, and how: for example Fosse sends Twinsen up to his office in the pink house
   for the crank's spare first, or the drained basin shows one more place?
