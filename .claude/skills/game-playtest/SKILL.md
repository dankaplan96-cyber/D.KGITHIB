---
name: game-playtest
description: Playtest and critique a 3D browser adventure the way a player meets it - LBA3 The Awakening or a game like it - and turn what was seen into ranked fixes and ideas. Covers clarity, controls, camera, look, what stands where, story, pacing, quests, fights, rewards, interface and performance, with pictures as evidence. Use it whenever someone asks to test, review, critique or go over the game or a chapter, asks what is weak or strong, "is it fun", "is it finished", or in Hebrew בודק משחקים, לבדוק את המשחק, מה חלש, חולשות וחוזקות, קצב, איך אפשר לשפר.
---

# Playtesting a 3D adventure

A test suite says whether the game works. This says whether it is good. Those are different questions, and passing
tests must never be offered as an answer to the second one.

## 1. Play before you read

Knowing the answer ruins the test. For each stretch: start from what a player has (the save, the goal line on screen,
the picture), decide what you would do, do it, and write down what happened. Only afterwards read the script, the
documents or the list of known faults. The first hesitation is the most valuable thing you will see: note what you
expected, which cue you followed, and what the game did instead, before you know the solution.

Keep three kinds of statement apart in every note: **played** (with real inputs), **seen** (in a picture),
**read** (in the source). A claim about feeling or pace that was only read in the source must say so.

## 2. Go through it in order, and leave nothing out

Make a table first: every chapter, every island or region, every enclosed place, and tick them off. For each stretch:

1. The arrival: can he tell where he is, what he wants here and which way to go, from the first picture alone?
2. The main verbs used there: walk, jump, talk, use, throw, fight, drive.
3. One reasonable wrong thing: the other door, the wrong order, leaving halfway, talking to the wrong person.
4. The payoff: does the world answer? Is there a prize, a line, a change he can see?
5. Four or more pictures: arrival, middle, the busiest moment, the outcome. Look at every one of them whole.

## 3. Questions a play can answer

| | |
|---|---|
| Clarity | Is the goal a sentence he understands, with a place and a reason? Is the thing he needs visible, and not lost among props? |
| Control | Does the same press give the same result? Near misses, an interrupted press, a second press too soon |
| Camera | Are he, the one he talks to and the goal in the picture? Too high, too far, through a wall, from behind an awning? |
| Look | Depth, light, silhouettes, one material family per role, repeated textures, bare surfaces, things that look like toy blocks |
| What stands where | In line with its wall, on the ground, facing its user, belonging to someone; nothing blocking a way; no empty room, no needless object |
| Story | Who wants what, and why now? Does each scene change something? Would anyone miss it? Are people's voices apart? |
| Pace | Minutes acting, walking, waiting, reading. The longest stretch without a decision; the longest without a rest |
| Quests | Does a later task ask for a new use of a learned skill, or the same fetch again? Could it be solved by noticing? |
| Fights | Is the danger announced? Can it be read, dodged and beaten in more than one way? Is it worth it? |
| Things and spells | Does each have a use only it has? Is that use met again later? |
| Interface | Can he read it, find it, and forget it? What covers the picture? |
| Sound | Is every line heard, on time, by the right voice? |
| Performance | Hitches at doors, first uses and arrivals (measure on a real card; a software renderer proves nothing about speed) |

## 4. Findings

Ordered by how much they cost a player, not by how easy they are to mend. Each one:

- **What he sees** in one sentence, with the picture's file name
- **Where and how** to meet it again (chapter, place, save, steps)
- **Why it matters** to him
- **The fix**: the smallest change that would do, the files likely to hold it, size S / M / L
- **How sure**: played / seen / read; met once / every time

Join the many cases of one fault into one finding with its list of places. Strengths deserve the same care: name what
works and why, so that nobody "improves" it away. Ideas are kept apart from faults, few, and each says what it gives
the game and what it costs; prefer deepening what is there to adding more.

Say at the end what was not reached, and what only a person can judge (fun, humour, the feel of a pad, comfort).

## 5. LBA3's own tools

- `SERVE=1 node tests/X.mjs` serves its own checkout. `tests/lib/boot.mjs` (`launch`, `open`, `menu`, `done`) opens the
  game; `tests/lib/player.js` is `window.P`, a player that walks, talks and uses by real inputs; `game` is the running
  game. Saves by chapter: `tests/fixtures/campaign/*.save.json`. Your own scripts: `tests/zz-*.mjs`, deleted at the end.
- `P.*` knows the way, so it proves a path exists and never that a player would find it. Judge that from the picture.
- Pictures of the interface at 1280×720 and once on a phone's size; the default settings, not a tester's.
- The look this game is after: the skill `lba-style-3d-game`; models: `blender-mesh`. Known faults and what the owner
  has already asked for: `docs/lba-maturity/FEEDBACK-REGISTRY.md`, to be read **after** your own notes on a chapter.

The method draws on three openly published skills, read on 23.12.2026: game-playtest (openai/plugins, game-studio),
web-game-playtest (gamedev-skills/awesome-gamedev-agent-skills) and play-review (hkuds/game-anything).
