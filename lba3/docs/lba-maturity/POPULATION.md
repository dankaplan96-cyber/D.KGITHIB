# POPULATION: the peoples' pass (the user's brief, 5.12)

**The build:** `ccr-c1c2c4b9-dep6ed` at db2e3202d (v224), plus this branch (`local/population`).
**The machine:** the desktop machine, Chrome (GPU) for the frames, the test lab's SwiftShader for the played checks.
Nobody was playing during the runs. Nothing was measured (see section 5).
**The switch:** `?pop=old` turns off everything below (`src/game/pop.js`).

## 1. What changed

**Chapter 3's arrival on Zeelich:**
- **Kell knocks the brake.** The jammed cistern lift on Mill Lane is the first Zeelich problem the player meets, and Kell
  (a Franco) holds it. Now and then the deck shudders on its brake and the cart rattles on it; Kell lets go with one hand,
  knocks the brake post once, and it settles. This happens only while the deck hangs half way (before the motor is
  switched to the mill line) and Twinsen is within 28 m. Nothing is said or saved.
  (`story/zeelift.js` `stepKnock`, `zlift.js` `rattle` / `settle`.)
- **Ennu is a Sup.** Ennu, the traveller waiting by the pad with one case, had the same body as Kell, who stands 25 m away
  at the lift. Ennu is now triangle-headed (`ztri1`), and his lines are unchanged. Arriving, the player sees a Sup by the
  pad and a Franco at the lift, and tells the two peoples apart at a glance (`roomlife.js` `ZEELICH_PORT`).
- **Bzizz flies to the roof.** The brief asked for a Mosquibee reaching a landing Twinsen cannot. Bzizz lands his nectar
  crates on the watch house's flat roof, which Twinsen reaches only by the guards' stair.
  - Every 20–35 s he flies up there with a buzz: a rise, across, and his feet set down on the roof deck beside the
    crates.
  - He looks them over for 10–16 s and flies back down to his place.
  - He does not fly while Twinsen is within 4.5 m. Spoken to in the air, he hovers until the talk ends.
  - A scene, a load or another room puts him back at his place on the ground. Nothing is saved.
  - (`story/zeelife.js` `stepBzizz`.)
- **The Mosquibees' wings beat.** Two wing bones per model (`tools/blender/bee_wings.py`, on `zbee1`, `zbee1_b`, `zbee2`,
  `zbee2_b`) and a beat in the rig while flying (`rig.js` `POP_WINGS`), with the sound `buzz` (`audio.js`). The cloud's
  Twinsun Mosquibees (PEOPLES-512) use the same models and carry the same wings. At rest the wings lie along the back and
  give a short buzz now and then, as a resting insect's do. In flight they beat fast, raised.

**Kept out because PEOPLES-512 (v223) already did it:** the pass had also given the Zeelich street a Sphero (Brask) and
changed Yarra's body. The cloud's PEOPLES-512 has since brought two Spheros, two Rabbibunnies and a Grobo to that street, so
Brask and Yarra are back as they were: a Sphero Brask would have been the same model as Rezz a few steps away.

## 2. The eight peoples in the game

The "first playable encounter" is the nearest one out in the open air when Twinsen first walks out on each planet:
- **Twinsun:** chapter 1, the square below the house, from (-42, 2).
- **Zeelich:** chapter 3, the landing on the dock.

Since PEOPLES-512, every people stands in Citadel's streets in chapter 1. The people come from the census in the game itself
(`peoples8.mjs`: each person present, with the people of the body the game gave them), and each has a frame from the follow
camera (`captures/population/ch1-peoples8.jpg`, `ch3-peoples8.jpg`).

| People | First playable encounter | What the player sees them doing | Main route or optional | Verified how |
|---|---|---|---|---|
| Quetch | Ch. 1: Gilbert, 5 m from the house door. Ch. 3: Kira, the plaza gardener. | Gilbert marvels at the light ferry and has the chapter's water errand. Kira tends the plaza's beds. | Main (Gilbert's errand, chapter 1); Kira optional | Census and frame, both chapters |
| Grobo | Ch. 1: Old Brix on the square (Dot, a Grobo too, 8 m). Ch. 3: Doran and the project guard, beside Twinsen on landing. | Brix walks his rounds and has an errand to ask. Doran lands with Twinsen and stands by the gate; Twinsen repeats his directions in the arrival. | Doran main (the arrival); Brix optional | Census and frame; the arrival played (section 3) |
| Sphero | Ch. 1: Pom, 4 m from the door. Ch. 3: Oma by the council's notices (PEOPLES-512). | Pom chats on the square. Oma keeps the street's notices. | Optional | Census and frame, both chapters |
| Rabbibunny | Ch. 1: Mira, 3 m from the door. Ch. 3: Brel, the docker at the lift (PEOPLES-512). | Mira points Twinsen to the pipe map (chapter 1). Brel, asked at the dock, gives the way to Irsa's. | Main (Mira's map; Brel is the one to ask at the dock) | Census and frame; Brel talked to by keys (section 3) |
| Sup | Ch. 1: Tibbo's shop, 8 m (PEOPLES-512). Ch. 3: **Ennu** with his case by the pad (this pass), 12 m. | Tibbo sells laser cells "the ships bring" from Zeelich. Ennu waits for a shuttle that will not fly; Mr Pelleck and Tavo are on the street. | Optional (Ennu stands on the way from the pad) | Census and frame; Ennu's frame from the landing |
| Franco/Knarta (Esmer) | Ch. 1: Corla at the ticket kiosk, 34 m. Ch. 3: Oshra at the pad, 9 m; **Kell** at the lift, 17 m. | Corla keeps the kiosk (water and directions). Kell holds the jammed lift on its brake and now **knocks the brake post** when it shudders (this pass). | Main (Kell: talking to him sets the chapter's objective) | Kell talked to by keys and the objective read; the knock seen running (phases 0→1→2) |
| Wannie | Ch. 1: Garrick in his hood, 8 m (PEOPLES-512). Ch. 3: Old Grumm by the burrow, 41 m; Mother Snuff at her counter. | Garrick walks Citadel's square. Grumm waits by a burrow that sweats; Snuff's oven is cold until the crate comes off her flue. | Optional (Snuff's crate) | Census and frame; `zeelich-life.mjs` (Snuff, Grumm, by keys) |
| Mosquibee | Ch. 1: Tobb, the carter, 78 m (PEOPLES-512). Ch. 3: Madam Zuzzara, 41 m; **Bzizz** by the watch house, 47 m. | Tobb carts the Esmers' crates. Bzizz **flies up to the watch house roof**, sets his feet down by his crates, and flies back (this pass). The wings beat. | Optional (Bzizz is in Snuff's crate errand) | Census and frame; his flight and landing in frames (`captures/population/bee-roof.jpg`); after the reload he is on the ground at his place |

## 3. Chapter 3's arrival, played

Run by keys through the test lab's player (`tests/lib/player.js`: walking and E pressed, as a player does), on this branch
(`arrplay.mjs`). Chapter 2 is ended by flags, as `tests/zeelich-life.mjs` does. Frames: `arrival-played.jpg`.

1. **On the dock:** the objective reads "Find Irsa's pump works (ask at the dock)".
2. **Brel:** talked to by walking up to him and pressing E. He gives the way: "Irsa's? Off the bridge, left at the mill…"
   (4 lines).
3. **Kell:** walked to on Mill Lane and talked to (8 lines). The objective turns to "The water cart is stuck on the cistern
   lift", with its two steps (`zt_kell` set).
4. **Life:** 40 s standing in the lane. Kell's knock ran through its phases: the shudder, the hand to the post, the
   settle.
5. **A revisit:** Twinsen went through the nearest door (the spaceport terminal, `zterminal`) and back out to Zeelich.
6. **A reload:** quit (the game saves), then Continue. He was back on Zeelich with the same objective, and Bzizz was on the
   ground at his place (not held in the air).

**Duplicates and disappearances:**
- Zeelich's open air held 27 residents on landing, after the 40 s, after the door and after the reload. Nobody was there
  twice at any point.
- After the reload, the same 27 were there.
- After the door, one of them (Ilo, a keeper on a round) was not out yet. He was back on the reload.
- Nine residents stood elsewhere after the reload: they are on their rounds (walkers), as before this pass.
- No page errors.

## 4. Tests

- **`tests/zeelich-life.mjs`, three runs:**
  1. **This branch, before the last fix:** 1 FAIL on checks, plus "page crashed" at the end.
     - **The check:** Yarra's talk. This pass had changed her first line to "My brother picks these in Citadel…" (a line
       of the twelve years' contact), and the test looks for "pears".
       - The line is voiced (`assets/voice-el`, matched by its words), so a new line would have lost its voice.
       - It is back as it was. The brother idea is left for the cloud as a suggestion, with its dub.
     - **"page crashed":** in the last section (P194 STAGED: after the game-over screen in chapter 9, on into chapter 10).
  2. **Clean v224 (db2e3202d), the same test:** 43 PASS, 1 FAIL, no crash. The FAIL: chapter 9's residents before a house
     door ("zr_rezz@house3": 8 of 3,600 samples).
  3. **This branch again, as committed:** 43 PASS, 1 FAIL, no crash. The FAIL is the same as on clean v224, with the same
     8 samples, so it is not this pass's. All of Bzizz's checks passed (the crate on his stage, "that was a flue?", the
     chapter 4–10 words), as did P194.
  - The crash of the first run did not come back. It is noted here because it happened.
- **Not run:** the full suites, feedback-guard (its PEOPLES census is the cloud's, and this pass adds no one), and the
  Citadel tests.

## 5. Not done here, and notes for the cloud

- **Frame times:** not measured. The rule for now is no measurements (ORDER-116 is paused), so there is no before/after
  timing.
  - What this pass adds per frame: Bzizz's flight (one person, only on Zeelich's street), Kell's knock (a timer), and the
    wing beat (two bones on four models).
  - Not one material, texture or light was changed.
- **Brel's species:** PEOPLES-512 made Brel, the docker the player asks at the dock, a Rabbibunny. He was a Franco worker.
  That is the cloud's change. This pass left it.
- **Raph:** keeps his body (`keeper_b`). The brief says never to change an important character's species silently.
- **The street's Yarra and Brask:** as in v224 (section 1).
