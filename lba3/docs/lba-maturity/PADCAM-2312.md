# PADCAM-2312: walking and looking with a pad

Registry row 446. Code: `src/engine/padcam2312.js` (the switches), `src/engine/camera.js` (`_free`), `src/game/actors.js`
(`Hero.inputYaw`, `_retLine`). Test: `tests/padcam2312.mjs`, a part for each piece. `?padcam2312=old` puts everything back;
`?padcam2312=old-<part>` one piece (several with commas).

| Part | What it does | Switch |
| --- | --- | --- |
| 1 | A direction held through a door keeps his way under Free, as under Follow | `old-line` |
| 2 | R3 with nothing to lock on to, and Enter, swing Free and Follow behind him in a third of a second | `old-r3` |
| 3 | L3 and Q go through near, medium and far in Free and Follow | `old-l3` |
| 4 | Modern's left stick goes the way it points; its dead zone no longer turns a push near straight onto the axis | `old-dead` |
| 5 | By a building too tall to look over, Free comes in along its arm instead of going up onto the roof | `old-leap` |
| 6 | Part 1's rule under Fixed with Modern too | `old-fixed` |
| 7 | Where a wall leaves the Free arm under 4 m, the view rises over him | `old-over` |
| 8 | Free comes round behind him by itself | `old-return` |

Classic, the keyboard and the mouse, rooms' own views and dialogue views are as they were.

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

**The setting.** Settings → Keys and buttons → Gamepad: "Camera returns behind you" / "המצלמה חוזרת לאחור" (`camReturn`),
on by default. The row is there only while a pad has the Free camera with Modern (on Auto it does).
