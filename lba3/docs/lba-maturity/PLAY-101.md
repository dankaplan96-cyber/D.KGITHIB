# PLAY-101: a playthrough by input on v213+ (ORDER-101)

**The build:** `ccr-c1c2c4b9-dep6ed` at 78e8738e (v213+, PIER-301 in), served locally. This doc is committed on the
current head (ee570793a, v214); the runs were not repeated on v214.
**The machine:** the desktop machine's GTX 1050, Chrome, 1366 × 768. Nobody was playing on it during the runs.
**The setup:** keyboard, Classic controls, Normal, a fresh profile.
**The runs:**
- **The chain:** `tests/playthrough/01`–`06` by the player harness (keys held and tapped, game time stepped), each segment
  loading the save the one before it kept (Save & quit → Continue).
- **Chapter 9:** `12-council` from a chapter-9 save.
- **Focused tests:** `tests/puzzles207.mjs` (the lighthouse marks and "Show Nara") and `tests/sewers231.mjs` (the sewers'
  long quest).
- **The pier probe:** `lba3-bench/hw82/pier108.mjs`, 8 headings × walk/jump × Normal/Athletic, at two spots on the crates.
- **Scripts, logs and every screenshot:** `lba3-bench/play101/` (run `chain213.sh`, results in `v213/`). A choice of
  pictures is in `captures/play-101/`.

## The result
Every segment ran every step to its end:
- 0 deaths and 0 Retries;
- 1 ISO assist (Zeelich's depot fight, at 2 HP);
- puzzles207: 27 PASS, sewers231: 43 PASS, no errors.

**Nothing blocked a chapter.**

| Part | What was played | Result |
|---|---|---|
| Chapter 1 | The Quick Setup (English and Hebrew, checked on c3fb2cae); the house, the yard, the lane; Gilbert and Mira; the lid; Xil, Doran, the bell; Tim and Lulu; the bay rocks; down the well; the cave, the Strainer Tick, the three crystals, Sendell | PASS. 303 s of play, 0 HP lost on the surface. |
| Chapter 2 | Home, the ferry, Vesk's task, the Water Office; the orchard, the depot, the Whispering Cliffs' valve; the pump room (diagram, three pipes, the cocks, the strip, the plate); Vesk's tour, Zoé's stealth, the confrontation, Arthur's radio, Doran, the ship | PASS. |
| The sewers' long quest | The latch, the crank, Fosse's job, the key box, the chain, the sluice, the locker by a kick; saves at each stage; death on the footing → Retry | 43 PASS. No softlock. |
| Chapter 3 | Zeelich: Brel, the cistern lift and the cart, Irsa's bench, Kell's lunch, Baldino, the depot, Oku, the old mill's climb, three mills braked, the lighthouse, the shield, Vesk, the console → chapter 4 | PASS (`zeelich-chapter4.jpg`). |
| The lighthouse marks | Wrong broadcast, the dials, a save mid-puzzle loaded with the switch on and off | PASS (`lighthouse-marks.jpg`). |
| Chapter 9 | The petition, Nara, Oku, the council, the archive, the vote, the platform, the bench's isolator, Mill Lane → chapter 10 | PASS (`chapter10.jpg`). |
| Nara's "Show" menu | Each row has a picture and a name, with no prices. The wrong item gets a line, then a toast. The carbon gets the stamp. A save made mid-puzzle keeps the counts. | PASS (`nara-show-menu.jpg`). |

## What I noted
1. **A climb down from the Whispering Cliffs costs 4 HP.**
   - **Where:** from the valve's ledge (-54.5, 18.81, -36.68) to the house, at the start of chapter 2's second part.
   - **What happened:** the harness walked him home and HP went 9 → 5. There was no fight.
   - **What it shows:** he arrives home with the screen's red low-HP tint (`home-hp5-red.jpg`).
   - **Not seen:** the exact drop. The trace keeps only the segment's last lines.
   - **The likely cause:** a fall off a ledge on the way down.
   - **The question:** if the cliffs path has a safe way down, a player who takes the first edge loses half their HP.
     Is that wanted?
2. **The ship at the spaceport covers half the view** (`spaceport-ship-hull.jpg`).
   - **Where:** at the gate (Pad 1), boarding, and again on arrival at Zeelich (2396, 6, 37.7) (`zeelich-arrival-camera.jpg`).
   - **What it shows:** the Follow camera sits above Twinsen and the ship's hull fills the lower left. Doran or Baldino and
     Twinsen are seen from almost straight above.
   - **Is anything hidden:** nothing that matters at that moment, but it is the first picture of Zeelich.
3. **The depot fight in Zeelich is the hardest moment of chapters 1–3 for the harness.**
   - **Where:** (2414.95, 6, 9.52).
   - **What happened:** HP 11 → 2 in 54 s of play, and the ISO assist beat the last two (zdrone2, zguard1). A player gets
     no flask between the bench and the depot.
   - **What this does not say:** whether that is too hard for a person. The harness fights worse than a player.
4. **The pier crates (PIER-301): no hold.** The probe set him down at two spots (`pier-crates.jpg`):
   - **the crates (-125.9, 1.75, 50.9):** every move ends on the deck (y 1.75–1.82) or on a crate top (2.55), never caught
     between them;
   - **the old pocket (-127.14, 1.82, 49.44):** he walks out onto the deck in Normal (headings 0°, 135°, 270°) and
     Athletic (every heading).
   - **Moves of 0 m:** these are walks into a crate's face; another heading always leads out.
   - **One Normal jump at 90° from the crates went into the sea:** he came back at (-87.4, 0.55, 86.0), 52 m away. That is
     the water's return point, not a hold.
5. **The Quick Setup** (checked on c3fb2cae, before MENU-296; the cloud is on that page now):
   - every text is in both languages;
   - after switching to Hebrew, the Start button loses its orange highlight until it is hovered.
6. **The objective box fades very faint in dark rooms**, for example the pump room, the project office and the council's
   archive (the shots in `shots-05-project-b/05–13` and `shots-12-council/09–18`). The box is there, but hard to read in a
   still picture. **Not judged in motion.**

**Not found:**
- no wrong line or Twinsunian line in the lines the harness logged;
- no missing file, and no console error.

## Not covered
- **Listening and reading every line by eye:** the harness logs who spoke and the word counts, not the text's quality. The
  voices were heard only in ORDER-110 (Mira).
- **A person's sense of the hints:** the harness reads the objective and the prompt, so a hint confusing to a player does not
  stop it.
- **Chapters 4–8:** chapter 9 was started from its own save.
- **v214:** HANDS-292 and the Balanced preset were not in this run.

## The chain is behind the game (test drift; the fixes are run-only, in `lba3-bench/play101/`)
- **`01`, the lid:** the kick step's `P.use` walks him off the weak side, so the first kicks miss. The run-only copy
  (`seg01.mjs`) kicks from the weak hinge.
- **`02`:**
  - **The helpers:** `W`, `at`, `until` and `viaArch` are module consts that the page never gets. The copy gives them to the
    page through `setup`.
  - **The crystals:** the segment has no step for WELL-NODES (the ball at the three crystals). The copy adds one.
  - **Sendell:** after the third crystal, `P.settle` returns at once in play, so Sendell's 1.3 s never runs. The copy steps
    the frames.
- **Proposed:** the cloud takes these into `tests/playthrough/01` and `02`. They are test changes only.

No code changes.
