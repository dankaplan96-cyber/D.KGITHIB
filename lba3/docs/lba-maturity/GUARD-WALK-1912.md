# GUARD-WALK-1912: the gate guard walks to his cabin in a storm

The owner, playing chapter 4 on 19.12: "when there's a storm the guard disappears". The research post's gate guard sheltered from Ilka's sandstorms by vanishing on the spot (`story/dig.js`: `place('guard')` was `null` while `stormy`). Now he walks.

Code: `src/game/story/guardwalk1912.js` (the walk), `src/game/story/dig.js` (wired in: `place('guard')`, the storm clock, the gate, `applyDesert`). This is behaviour only: no new lines and no new people. `?guardwalk=old` gives the old behaviour, and so does `?desert1812=old` (the old post, whose layout the way is not drawn for).

## What he does

- **A storm starts.** He walks from his post outside the gate, at everyone's walking pace (1.3 m/s, `TrackRunner` goto). He goes to the gate, opens it and leaves it open. He crosses the yard clear of the bore and the lamp, reaches the bunk cabin's door (`post-cabin1`) and goes in at its threshold. The walk is about 9 s.
- **It passes.** He comes out of that door and walks back to his post. When he is outside the gate again, he shuts it behind him.
- **His way** is read from the post as DESERT-1812 D3 placed it:
  - his post: `R.npcSpots.guard`;
  - the gate: `R.post.gate`;
  - the cabin's door spot and threshold: `R.shutDoors` `post-cabin1`.

## The puzzle stays fair

- **The gate opens when he reaches it** on his way in, about 1.3 s into the storm. That is earlier than "at the latest when he passes the cabin door".
- **The storm's clock waits for him until then** (at most 6 s). So the gate stands open for the storm's whole length, 28 s, as before. The test measures 28.0 s.
- **The drones** are blinded by the storm itself from its start, as before (`actors.js`, the storm's level). Nothing about them changed.
- **"Inside"** begins the moment he passes the cabin's door. This is the chapter's `stormy`: the bunk cabin shut with its "the gate guard waits it out in here" line, and the crew's round off.
- **If the storm ends while he is still on his way in**, he turns back from where he is and shuts the gate behind him if he had opened it. If a storm comes back while he walks out, he turns in again.
- **If Twinsen stands in the gate's way** when it would shut, it stays open until he has stepped out of it. The old rule still holds: once the notebook is out, the gate stays open.
- **Out of view at both ends** (where he is and where he is going, `Story.seen`), he is put there at once, as every story walk is (`Story.walkOn` and `stepMoves`). So a Twinsen in Kesh never waits on him. If he is held up for 4 s out of sight, he is put on the next point of his way.
- **A load, or the island being built,** puts him where the storm says, with no walk behind a scene change.

## Tests

- New: `tests/guardwalk1912.mjs` (short, in game time), which checks:
  - the walk in: seen walking at least 2 s, the gate opening as he reaches it, ending inside;
  - the gate open for the storm's whole length;
  - the walk back to his post, with the gate shut behind him;
  - the turn back when the storm ends mid-walk;
  - Twinsen in the gate's way;
  - `?guardwalk=old`.
- Also run: `tests/chapter4.mjs`, `tests/desert-bar.mjs` and `tests/residents.mjs` (the chapter-4 tests that wait for a storm or use the guard), and `module-parse`.

## Pictures

`captures/guard-walk-1912/guardwalk-sheet.jpg`: six frames of the walk, in the game. They are: the storm starts, at the gate, in the yard, at the cabin's door, out again after the storm, and back at his post.
