# SEWERS-231: Fosse's job, the sluice (P231)

Base `70514b2a` (branch `ccr-c1c2c4b9-dep6ed`), extended on `2df19687`. Source: status row P231. The user: "the old
sewers have no real role compared to LBA2"; his pick: a real quest with a reward down there (Fosse's job, the island
platform, a secret). On 1.12 (APPROVALS-2): "enable and extend": on by default, longer, every step with a reason, a
better reward.

**On by default.** `?sewers231=old` is the game before it (`src/game/sewers231.js` reads the switch once, at load):
nothing of it is built, no mesh, collider, ball target, updater, talk, flag or key box.

**Evidence labels.** *Code-only*: read and written, not played. *Automated runtime*: a headless Chromium bot
(SwiftShader) drove it by input (tests/sewers231.mjs). Nobody has played it; there is no player playtime figure.

## The quest in brief

The Project's valve on the old gate winch is still step one (it was already Fosse's ask). Once it is quiet, Fosse can
hear the real trouble: his drains are backing up, the hall's water stands a hand too high. The old sluice lets it out to
the sea; its wheel is on the island's railed platform; its crank went to "two little pirates" years ago (Arthur and
Lulu: A + L); and the wheel is chained with the Water Works' padlock, its key in the key box on his office wall, up the
street lift (the pink house). Twinsen rides up, opens the box with Fosse's little key, and finds the sluice key with
Ruddle's drawing of the sluice rolled round it: the culvert's latch ringed twice, and in a corner a tiny R by the west
walkway with an arrow pointing down. He finds the crank in the pirates' treasure room, unlocks the wheel, fits the
crank, finds the gate jammed by the latch across the water (as Ruddle drew it), knocks the latch off with the magic
ball, and winds the sluice open. The water drops to its old mark; Fosse pays and offers his tea for good; and the dry
footing it uncovers leads, past the Project's hot spurt, to Ruddle's flood locker with the R scratched on it.

| # | Goal (journal) | Clue | Action, mechanic | The world's answer, state | Where |
|---|---|---|---|---|---|
| 1 | (existing) Fosse wants the knocking stopped | the knocking; Fosse | E on the Project's valve | the knock stops, the vault's gate rises (`sw_valve`) | the island's west side |
| 2 | "Fosse wants the hall's water let down…" | Fosse, after the valve: the quiet, the gurgle, the sluice, the crank with two little pirates, the chain and the key box | TALK | his padlock off the street lift as before (`sw_works`), the job (`s231_job`), his box key (found; `s231_bkey`) | Fosse, the hall's north-east |
| 3 | **new** "The sluice wheel is chained. Its key is in the Water Works' key box on Fosse's office…" | Fosse; or, looked at first, the wheel's own tag: "WATER WORKS. KEY AT THE OFFICE." (`s231_seen`); the office's existing plate SEWER WORKS by the hatch | up the street lift (opened by step 2), E Open on the key box on the pink house's south wall, facing the hatch | the sluice key and Ruddle's drawing (two found cards, items; `s231_key`); the drawing's words: the latch ringed twice, a tiny R by the west walkway and an arrow down | the lower town, by the street hatch |
| 4 | "The wheel needs its crank…" | the wheel's bare square spindle; Fosse's "behind the gate"; Arthur's chalk A + L in the vault | E Take | "PIRATE SWORD" chalked on its handle; an item (`s231_crank`) | the treasure room, under Arthur's chalk |
| 5 | "A latch on the culvert under the north walkway holds the sluice gate…" | the wheel turns a little and stops; with the drawing read, Twinsen knows the latch at once ("just as Ruddle drew it") | E Unlock (the chain drops), the crank fits and is turned in the same go | the chain off (`s231_unlock`), the crank on the wheel (`s231_fit`, `s231_tried`) | the platform |
| 6 | (same) | the rusted latch across the water; Fosse: "I used to knock it off with a thrown boot" | the magic ball (F) from the island | the latch swings down off the plate, clank (`s231_latch`) | the culvert in the north walkway's face |
| 7 | (done) | — | E Turn | the sluice plate rises, the water drops 0.7 m over 6 s; the footing's floor comes on (`s231_low`) | the platform; the whole hall |
| 8 | "The water is down. Tell Fosse." | — | TALK | 25 kashes, once (`s231_paid`); **new** his tea offered for good (`s231_tea`): from now on a talk with him when hurt fills Twinsen's life | Fosse |
| 9 | (secret, no journal line) | **new** Ruddle's R and arrow on the drawing; at high water the top of an iron door just above the surface by the west walkway; low water shows steps down the walkway's face; Fosse: "I can see the bottom steps again"; the locker itself has an R scratched on it | down the water stair, along the footing; the Project's hot spurt across it (2.6 s quiet, a 0.6 s hiss, 1.2 s spurt); E Look on the locker ("a good kick might do it"); any blow from the footing: the fists or the sword (K), the ball thrown at it (K or F while the ball is in hand), or Aggressive's E kick; never from across the hall | "FLOOD MONEY. For whoever gets the water down again. R." 20 kashes, once; "Don't tell Fosse." (`s231_cup`) | the footing under the west walkway, its locker |
| 10 | — | the note | TALK (tell Fosse) | "Old Ruddle. Forty years I worked beside that man." (`s231_told`) | Fosse |

**Why the two new steps.** The key box (3) is the user's own example, Fosse's office in the pink house: the wheel is
chained for a reason a sewer man would give ("Works' rule, since the street flooded"), the trip uses the way up that
Fosse has just opened (his padlock comes off the street lift in the same talk), and what the box holds changes what the
player knows: the drawing names the latch before the wheel jams, and it is the clue to the secret, which was found
only by chance before. The tea (8) is the reward that stays (below). The hidden locker (9) now has a clue on the main
route of the quest (the drawing) instead of none.

Mechanics used: a valve (existing), two key-like items (the box key, the sluice key: the same lock-and-key pattern as
the game's small keys) and the crank, a wheel, the magic ball on a target across water, a water level, a melee blow, a
timed hazard (gentle), traversal above ground and back (the street lift), a little social payoff. No repeated switches.

**The reward:** 45 kashes (Fosse's 25, the locker's 20, as before) and Fosse's tea: after the job, a talk with him when
hurt fills Twinsen's life, every time (the pattern of Bersimon's magic top-up and Ker'aooc's healing). A **clover box**
is ruled out by the user's own rule (KEYS-CLOVER.md, the answers of 25.11: cap 13, four boxes, "no fifth box").
A **shortcut** worth taking (for example an outfall from the drained culvert to the harbour, or Fosse's office as a room)
needs a new door or room in the shared registries (`regions.js`, `story/index.js` doors/exitTo): not allocated to this
task, asked below.

**The danger:** the footing is narrow with the water beside it (a fall costs a life and brings him back to the top of the
water stair, not the far lift); the Project's discharge spurts hot water across the footing (1 life, a push back along
the footing, never into the water; a dodge passes it).

**The five existing bits:** the valve is step 1; Arthur's treasure room holds the crank (its chest, map and clover
unchanged); Fosse's padlock comes off in the same talk as before; Bersimon's globe and Tralu's cache stay separate side
bits; the pink house's door is still locked with its note (the key box is on its side wall, 4.6 m from the door: one
prompt at each).

## State contract (flags, all new, prefixed `s231_`)

`s231_job` (Fosse gave it), `s231_bkey` (his box key given), `s231_seen` (the wheel looked at before it was ready),
`s231_key` (the key box opened: the sluice key and the drawing), `s231_unlock` (the chain off), `s231_crank` (the crank
taken: an item while not fitted), `s231_fit`, `s231_tried`, `s231_latch`, `s231_low`, `s231_hot` (the spurt's first
remark), `s231_lseen`, `s231_tip`, `s231_cup`, `s231_paid`, `s231_tea` (the tea offered), `s231_told`. Save format
unchanged (6). Old saves have none: the quest is there for them when eligible (Fosse offers the job whenever `sw_valve`
is set, so a save already past the padlock gets it too).

- **Unlocked** = `s231_unlock || s231_fit || s231_tried || s231_low` (story/sewers231.js `unlocked`): a save from the
  first version of this quest with the crank already fitted, tried or wound has no chain and no key line in the
  journal. A save past the job without the box key (the first version) gets it at Fosse's next talk, with his line about
  the chain.
- **Order:** the crank can be taken before the job, the latch knocked before the crank, the key box opened before the
  crank, the locker opened before Fosse pays (his pay talk then tells the note too). The rooms keep the only real order:
  the valve opens the vault's gate; Fosse's talk gives the box key.
- **Items** from flags only: the box key (`s231_bkey && !s231_key`), the sluice key (`s231_key && !unlocked`), Ruddle's
  drawing (`s231_key && !s231_cup`), the crank (`s231_crank && !s231_fit`). Nothing can be lost: a used key is gone with
  its lock open; the crank stays on the wheel.
- **Exactly once:** both payments set their flag in the same callback that pays, before the save. A load during the
  talk pays nothing and the talk can be had again. The tea gives nothing but life.
- **Loads:** every state is set instantly from the flags (`applyRooms`, also when the area is built; the key box is
  refilled from the flags too). Nothing is saved while he stands on the footing; a save made there by hand loads there.
  Loaded with `?sewers231=old`, the footing is not there: he falls once and comes back at the hall's entry
  (SewerLife.update moves a floorless fall-back spot to the hall's spawn; no fall loop).
- **Chapters:** from chapter 1 (once he has the magic ball, which he has from the opening; without it Twinsen says "If I
  had something to throw…") through the epilogue and Keep Exploring, wherever the sewers and the lower town are open
  (every chapter). It touches no chapter's flag. Zoé or the worker body: nothing offered (as the rest of the sewers).

```
valve (sw_valve) ─► Fosse: job + box key (s231_job, s231_bkey) ─► street lift up ─► key box (s231_key: sluice key, drawing)
                                                     │                                        │
treasure room: crank (s231_crank) ───────────────────┼──────────► wheel: Unlock + Fit + Turn ◄┘
                                                     │            (s231_unlock, s231_fit, s231_tried)
ball on the latch (s231_latch, any time) ────────────┴──────────► wheel: Turn ─► water down (s231_low)
                                                                    │
      Fosse: 25 kashes + tea for good (s231_paid, s231_tea) ◄───────┤
      drawing's R ─► footing ─► locker: 20 kashes (s231_cup) ─► Fosse laughs (s231_told)
```

## Files

| File | Change |
|---|---|
| `src/game/sewers231.js` | the switch (on; `=old` off); the hall's additions (culvert, plate, latch target, wheel and its Works chain and padlock, water stair, footing, locker, discharge and spurt), the vault's crank, the street's key box (`buildStreet231`) |
| `src/game/story/sewers231.js` | the quest's play (interactions, the ball and blow hooks, Fosse's talk with the box key and the tea, the journal, the items, the spurt, the fall-back spot, the key box) |
| `src/game/sewers.js` | the calls to build them (water mesh kept in a variable; no spiked rings where the water stair goes); `SEWER.s231`, `SEWER.s231v`, `SEWER.s231s` |
| `src/game/story/sewers.js` | `this.q` (only with it on) asked first in its hooks; the hall's floorless fall-back guard (comments only changed now) |
| `src/game/text/sewers231.js`, `text/he/sewers231.js`, `src/game/he-text.js` | 65 keys, English and Hebrew; the bundle rebuilt (`he-text.js` is generated: rerun `node tools/he-bundle.mjs` after a merge). Not dubbed: the new lines play in the voices' fallback |
| `tests/sewers231.mjs` | the quest by input (the key box trip included), mid-quest and final save/continue, staged old saves (first version), the `=old` load of a footing save, `=old` from a new game |
| `tests/sewers.mjs` | `QUERY=sewers231=old` honoured (the run on the game before it); its checks pass unchanged on the default, as do `sewer-steps.mjs` and `sewers-ways.mjs` (not edited) |
| `tools/sewers231-sheet.py` | the sheet with the new beats (the chained wheel, the key box) |

## Pictures

`captures/sewers-231/sheet.jpg`: the hall before (`=old`) and after (water high, water low), the quest's beats by input
including the chained wheel and the key box on Fosse's office. Made by `tools/sewers231-sheet.py` from a `SHOTS=<dir>`
run of tests/sewers231.mjs. Cell C2 is the play camera (Follow, Far) as Twinsen reaches the box: the house's eave and
Twinsen himself hide the box from that camera, so Fosse's line and the journal say which wall it is on ("the side facing
the hatch"), and its prompt (Open) comes up there. Cell C3, the box open with the key and the drawing, is a staged view
(the camera set by hand) taken by a standalone probe with the same code as the test's SHOTS block; that block, as now
committed, has not itself been run since it was rewritten.

## Tests

Automated runtime only (SwiftShader, headless Chromium, `SERVE=1`); the machine was shared and heavily loaded (load
average 13–19 on 4 cores).

Baseline at `2df19687` (the quest behind `?sewers231=1`), the same machine: `tests/sewers231.mjs` 35/35 PASS (bot
quest time 272 s); `tests/sewers.mjs` 32/32; `tests/sewer-steps.mjs` 5/5; `tests/sewers-ways.mjs` 32/34 (the two
failures CLOVER-BALANCE recorded on 25.11: Old Fenn's tavern line, Luc's pointer to Raph's guitar; not in the sewers' code).

After (on by default):

- `node --experimental-vm-modules <scratch>/modcheck.mjs src`: module parse, bad = 0.
- `node tools/he-bundle.mjs`; `node tests/dialogue-check.mjs`: PASS (Hebrew 100 %, 7346 of 7346 keys; no warning names
  an `s231_` key).
- `SERVE=1 node tests/sewers231.mjs`: **43/43 PASS**, no page errors, twice. A third run with `SHOTS` (the sheet's
  pictures) was 41/43: its walk to the footing for the "save on the footing" step stopped on the water stair (y -0.46)
  and the next check read that save; the step is unchanged from the first version and passed in both other runs, so it
  is recorded as a walk flake of the bot under load, not fixed.
- `SERVE=1 node tests/sewers.mjs`: 32/32 PASS on the default; `QUERY=sewers231=old`: 32/32 PASS (the old game intact).
- `SERVE=1 node tests/sewer-steps.mjs`: 5/5 PASS.
- `SERVE=1 node tests/sewers-ways.mjs`: 32/34, the same two failures as the baseline.

**Draw cost is not measured** (no real GPU here). With it on, the hall gains the culvert, wheel, chain, stair,
footing, locker, stub, spurt and bubble (static parts merged by the room's Kit; four small moving groups and three
sprites/meshes); the street gains the key box (three small merged groups, one canvas texture). With `=old`: none by
construction (every addition sits behind `if (S231)`).

## Length

The brief asked for 20–30 minutes of play. That is **unverified**. The bot, which walks straight to each thing and never
wonders, now does the whole chain (from out of the house to Fosse's last line, the street lift both ways and the key box included) in 333 to 342 s of played time, against 262 to 272 s before the extension (about 65 s more: the trip up the street lift and back, the box, the chain). A first-time player reads, looks around, walks the hall and the
street, misses the latch and the R; but no person has played it, so no player time is claimed. At about 5.5 minutes of
bot time it is **probably still short of the 20-30 minute aim**. Of the user's three examples, one was built (Fosse's
office in the pink house), as a key box on its wall, not an office you enter; the second hidden step after the water
drops became a clue to the existing one (Ruddle's R), not a new place; the person to talk to is Fosse again (his tea).

## Questions for the user

1. A real shortcut as the reward (the drained culvert as an outfall to the harbour, or Fosse's office as a room you
   enter) needs a new door or room registered in the shared registries: allocate it, or keep the tea?
2. The tea heals fully at every talk after the job (as Ker'aooc at the dig): keep it free, or once per visit?
