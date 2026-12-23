# DESERTBITS-2112: the bell deck, a street lamp and the School's coffins, as LBA2 has them

Three things on Desert Island stood on the original's spots as something else. The owner approved all three on 22.12.
Registry row 424. Branch `local/desertbits-2112`, on DESERTRIM-2112 (f66910bcc). Switch `?desertbits2112=old`, or one at a
time: `=old-deck`, `=old-lamp`, `=old-coffins`. Positions are desert-local metres.

Files: `src/game/desertbits2112.js` (the plan, plain data), `src/game/desertbits2112build.js` (the deck and the coffin, our
own models), hooks in `desertpolish3.js`, `desertold.js`, `desertd4.js`, `desertrim2112.js`, `desertrim2112build.js`,
`desert1812/crater.js`, `desert1812/kesh.js` and `desert.js`. Everything is in the island's batch. One new texture, 128 px:
the coffins' plain stone.

## 1. The bell deck, (-126, -67)

- The original's wide deck: 5.85 x 3.42 m, on its spot, on two fat piles near the sea end, without rails. It was a railed
  jetty, 9 x 1.8 m, with a wider head.
- The torch gate stands on the shore at the deck's end, on the original's spot (the kit's `torchGate`, as at the oasis).
- **The bell hangs in the gate.** That is the original's plan; ours hung at the sea end. The read `dl_bell` moved with it and
  answers from the shore and from the deck. Its line now says where the bell hangs (the cloud's words, 22.12).
- Its top is at 1.31 m, 0.12 m lower than the original's, because our plain is at 1.3 m. The last metre of ground before it
  is raised to 1.25 m, so he walks on without a step.
- Beside the deck the bed is shallow and the rock leaves no bank to climb out by. An unseen stop on each side keeps him on the
  boards there; further out the sea's depth does. Each stop stands 0.32 m off the deck, so he walks its whole width.

## 2. The lamp, (-67, -90.6)

The horned pillar was a misreading of the original's double street lamp (its body 32). It is the kit's lamp now, as on the
plaza, on the apron's level edge. It lights by the hour with the others. No new light.

## 3. The School's coffins, (1.8, -1.9) and (6.6, -1.4)

- The two water tubs are the original's two stone coffins at its size (3.3 x 1.9 m, 1.55 m high). An old master of the School lies on each
  lid in robe, pointed hat and beard, his hands folded over a magic ball. Same stone colour as the mask above the door.
- The heads are to the door, as in the original. The east one is on the original's spot; the tub stood 0.8 m west of it. The
  way to the door between them is 2.9 m wide (was 2.1).
- The strip behind the east coffin, too narrow to walk, is shut.
- **The School's round:** nobody draws, pours or dips water any more. Those stops are looks at the carved lids. The spells,
  the watch and the looks at the door and the statue stay. No new people or lines.
- Two old faults fixed on the way. Nisa never left her place for the spell: it lay outside the ground the planner knows. And
  a pupil pushed onto the strip between the west coffin and the rock stayed there for good.

## Different on purpose

- The deck's two shore corners go up to 0.16 m under the rock ring's foot, as the original's do.
- The gate has lamp bowls on its posts, like the one at the oasis. The original's posts have plain caps.
- With `=old-deck` the bell is back at the sea end, but its line stays the new one: the text files do not read switches.

## Open

- Four School lines still speak of water and herbs that are not there: `rs_sc_master_1`, `rs_sc_pupa_work`, `rs_sc_pupb_work`,
  `rs_sc_pupb_1` (`text/storylife.js`). The cloud changes them together with their recordings.

## Tests

Automated runtime only (headless Chromium on the desktop's RTX 4060), one at a time, 22.12, on 2384d6fd7 (`residents` and `feedback-guard`
with the next commit, which changes only a test).

| Suite | Result |
|---|---|
| `desertbits2112` (new) | 12/12 |
| `desertrim2112` | 12/12 |
| `deserttown2` | 11/11 |
| `desert-polish3` | 25/25 |
| `school1912` | 14/14 |
| `residents` | all pass (one check changed, below) |
| `chapter4` | 61/61 |
| `feedback-guard`, chapter 4 | 13/13 |
| `module-parse`, `dialogue-check` | pass |
| `desert1812d4` | 14 pass, 1 fail, the same on f66910bcc |
| `desert1812d2` | 20 pass, 2 fail, the same on f66910bcc |

The three old failures: `desert1812d4` counts 14 colliders where the harbour's forecourt stood; `desert1812d2` finds Baldino's
letter box or the street's kerb off its spot, and an old save on the old plaza (-50, 2) loads where it was, on the ground and
clear, not on the new plaza. `dialogue-check` and `tools/he-bundle.mjs` need the files with LF line ends: in a Windows
checkout with CRLF they stop at the first Hebrew file, so it was run on an LF copy, where the bundle is the tool's own.

**Older checks changed, and why**
- `desert-polish3`, 4b and 4b2: the deck's new end (x -128, was -129.6), no rail there, the bell's new line. Stepping off
  the root is onto the level plain now, not down onto the sand beside the narrow jetty.
- `desertrim2112`: the walk to the deck ends at x -128, and the bell is read at the gate.
- `desert1812d4`: the two tubs are named coffins. `desert1812d2`: one more street lamp (3, was 2), so two more lamp lights.

- `residents`: one who has just come to a shared act when the 20 s of play begin is played on until it goes to its next stop.
  Joss waits for Nisa now, and their spell takes up to 26 s.

Not checked: played by hand, chapters other than 4, Low and Medium quality, night light, frame rate or memory.

## Pictures

`lba3/captures/desertbits-2112/`, before on top, after below, the same camera.
