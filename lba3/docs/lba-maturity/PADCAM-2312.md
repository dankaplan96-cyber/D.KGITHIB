# PADCAM-2312: walking and looking with a pad

Registry row 446. Code: `src/engine/padcam2312.js` (the switches), `src/engine/camera.js` (`_free`), `src/game/actors.js`
(`Hero.inputYaw`, `_retLine`). Test: `tests/padcam2312.mjs`, a part for each piece. `?padcam2312=old` puts everything back;
`?padcam2312=old-<part>` one piece (several with commas).

| Part | What it does | Switch |
| --- | --- | --- |
| 1 | A direction held through a door keeps his way under Free, as under Follow | `old-line` |
| 2 | R3 with nothing to lock on to swings Free and Follow behind him in a third of a second. Enter does it only with `?padcam2312=enter` | `old-r3` |
| 3 | L3 and Q go through near, medium and far in Free and Follow | `old-l3` |
| 4 | Modern's left stick goes the way it points; its dead zone no longer turns a push near straight onto the axis | `old-dead` |
| 5 | By a building too tall to look over, Free comes in along its arm instead of going up onto the roof | `old-leap` |
| 6 | Part 1's rule under Fixed with Modern too | `old-fixed` |
| 7 | Where a wall leaves the Free arm under 4 m, the view rises over him | `old-over` |
| 8 | Free comes round behind him by itself | `old-return` |

Classic with the Fixed view, rooms' own views and dialogue views are as they were.

## Without a pad

Follow, and Fixed with Classic, are as before on every frame, to the last digit (test part 10: 4,260 frames on six walks, by keys). What acts without a pad, and the
order behind it:

| What | Where | The order |
| --- | --- | --- |
| Q goes through the three distances | Free, Follow | 23.12, part 3: "L3 goes through the distances in Free and Follow; Q the same" |
| A key held through a door keeps his way | Free | Part 1, approved with the keyboard's before side; row 446 names the keyboard |
| The same, and while the view turns by itself | Fixed with Modern | The cloud, 23.12: "Fixed with Modern: yes, the same rule"; it names the stick, not the keys |
| By a tall wall the arm comes in, and the view rises over him | Free | Part 5, and the order for "a steep look down on him" of 23.12; neither names a device |
| Pushed off that wall, the arm is eased out | Free | "The leap by the tall wall ... keyboard and pad" |

Two things had no order and are out until the owner has seen them: Enter's swing (`?padcam2312=enter` shows it), and Settings' Camera
Distance easing in (it is taken at once, as before). A scene's own `recenter()` (the workshop's bench, `story/life.js`) does not swing Free
or Follow either. The view never comes round by itself (part 8) with keyboard, mouse or touch.

## The view over him by a wall (part 7)

- It rises when the wall leaves less than 4 m and he is not walking off from it, up to 7.5 m from him, at 7 m/s at the most.
  It comes down once the arm has had more than 5.2 m for half a second. The gap between the two keeps it from bobbing.
- It stays under every roof, eave and tree crown on the way. Under a thatched eave it does not rise.
- It does not start in the first 1.2 s out of a door, nor while he walks away from the wall: a door is left as before.
- 75 spots by the temple and round Citadel's houses, the view turned right round twice at each (21,750 frames):

| | with it | without |
| --- | --- | --- |
| Frames under 4 m from him | 20 | 1,236 |
| Frames with him hidden | 1,322 | 2,897 |
| Largest step in one frame | 0.74 m | 0.93 m |
| Frames inside something solid | 0 | 0 |

The largest steps left are at the baggage house: 0.93 to 0.97 m with part 5 alone (0.86 m in v249), measured at more spots than the
first survey's two a house.

At one other spot, the temple's corner, the camera passes through solid for 2 frames of 3,330, with and without it.

## The view coming round by itself (part 8)

**When.** Only with a pad in use, the Modern controls and the Free camera, outdoors. A room's view is its own and stays still.
He has walked for a second with the right stick let go, his way has been straight for 0.4 s, and the view is 20 degrees or more
off his back.

**How.** At 50 degrees a second at the most, eased in and out (70 degrees a second squared). 90 degrees off: it starts after
1.7 s and is behind him after 4.6 s.

**Toward the lens** (more than 120 degrees off): only after 2.5 s of that, and slower, 28 degrees a second. A moment toward
the lens moves nothing.

**It rests** while he aims, is locked on, fights, stands or talks, in a blow or a dodge, and in a curve. It stops within 0.15 s.
The right stick, the mouse and a key stop it in the same frame; after the right stick the second is counted anew. It does not
turn toward a spot with 1 m less room than it has, and then rests 1.5 s, so it does not swing to and fro in a lane.

**The stick.** Two rules pull against each other: the view's turning must never turn him, and the stick must go where it points
in the view he sees. So:
- Held, it keeps his way (a tremble of 8 degrees counts as held). Over 9 s with the view turning 180 degrees he is 0.2 off.
- Rolled on with the view, its reading comes back to the view as much as the thumb goes, so he walks straight on.
- Come to rest 18 degrees or more from where it was held, the reading comes the rest of the way at 120 degrees a second.
- Flicked elsewhere, he goes on until the thumb arrives (0.1 s at the most), then where it points.

Measured after the view came round with the stick held right: every new direction is right within 1 degree 1.7 s on, and he
swerves 8 degrees at the most on the way.

| His course against the path meant, degrees (half / nine tenths of the time under) | with it | without |
| --- | --- | --- |
| Circles of 6 s and 12 s | 4.5 / 4.5, 2.3 / 2.3 | the same |
| Slalom | 5.7 / 8 | the same |
| Turning back every 3 s | 0 / 13 | the same |
| Straight, the view 90 off | 2.7 / 8 | 0 / 0 |
| A corner every 2.5 s | 1.1 / 10 | 0 / 6 |

From door to door in Citadel, 48 s: he comes toward the camera for 6 s, 45 s without it; hidden in 97 frames, 152 without it;
the view changes the way it turns 3 times; no step over 0.17 m.

The camera's part of a frame on the CPU, in Citadel: 0.25 ms while the view comes round, 0.20 ms without it (the median of 12 runs
of 150 frames each, by turns, on the desktop PC with other test runs going; the whole frame's CPU time was 2.4 and 2.1 ms). In a room
(S40, 3.9 m walked) the view does not turn at all.

**The setting.** Settings → Keys and buttons → Gamepad: "Camera returns behind you" / "המצלמה חוזרת לאחור" (`camReturn`),
on by default. The row is there only while a pad has the Free camera with Modern (on Auto it does).

## Pushed about by a tall wall (test part 9)

The arm drawn in under 1.5 m leapt back to 1.5 m in one frame, 0.8 to 1 m, when a hit pushed him and the wall made room (Free, with
the pad and with the keyboard). Its least length is now never more than the arm has, so it is eased out. Hit from every
side at three distances from the temple's wall, the largest step in a frame is 0.30 m (0.87 to 0.89 m before), with the pad and with
the keys alike; in the fight there 0.14 m (0.88 m).

## After a merge: the Hebrew bundle

The game reads the Hebrew from one gathered file, `src/game/he-text.js`. After this branch is merged, run `node tools/he-bundle.mjs`
again, or the setting's name and hint may show in English; `tests/dialogue-check.mjs` fails while the file is out of date. On a
Windows checkout with CRLF line endings the tool stops ("only Object.assign(STR.he, ...) blocks can be packed"): run it on an LF
checkout. No other gathered file holds anything of this branch.

## Measured, not held: the Fixed view's running turn and stop

`tests/controls.mjs` fails 8 camera checks, the same 8 with the same numbers on 1c514cec1. They are older than this branch and are
written down here as measurements. The test runs them with Classic and the Fixed view (`camera: 'lba'`), not with Follow.

| Fixed view, Classic | 60 fps | 30 fps | The check asks |
| --- | --- | --- | --- |
| How far the look-at point leads him on average | -0.31 m | -0.29 m | over 0 |
| The furthest it trails him | 2.38 m | 2.34 m | under 2.5 m |
| Camera acceleration, 95 % / largest | 12.8 / 208.9 m/s² | 12.6 / 64.2 m/s² | 12 / 25 |
| Drift after he stops | 1.87 m | 1.70 m | under 0.6 m |

The other two are the stairs check: the flight it picks on Knartas is climbed at 30 fps (2.57 m) and not at 60 (-2.59 m).

## Seen beside it, an old fault: a Hebrew hint line in the wrong order

Controls, Gamepad tab, the grey line under the list: in Hebrew its two halves, the colon and the bracket stand on the wrong sides.
The same on 1c514cec1; not cured here. `hintLine` (`src/game/i18n.js:173`) takes what stands before the first ": " for key names and
sets it left to right. In `ct_tabs_pad` (`src/game/text/he/controls90.js:21`, drawn by `ctHint`, `src/main.js:3175`) that half is
Hebrew words. English is right.
