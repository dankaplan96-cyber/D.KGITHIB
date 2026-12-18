# PLAY-1812b: the three chapter-4 fights replayed after FIGHT-1812 (local, RTX 4060)

Branch `local/play-1812b` from `origin/ccr-c1c2c4b9-dep6ed` (FIGHT-1812 in 8165cc231). Chromium on the RTX 4060 (ANGLE D3D11), High, 1920x1080, a fresh profile per run. Automated runtime only for the set-up (new game, chapter flags, the door into the room). Every fight is then played with real key presses (Classic keys: arrows, F ball, X + arrow side hop, E). The player is a script that reads the game state the way a player reads the screen. "Naive" = a script that does not use the trick and follows only what the screen tells it. Each run capped at 3 minutes. No frame time or fps measured. Pictures: `captures/play-1812b/` (10 pictures, tells only). The scripts are in the local agent's scratch folder, not in the repo.

## Before (PLAY-1812) against after (this run)

| Fight | Run | Before | After |
|---|---|---|---|
| B3 meter drone | informed | 8.2 s | 8.9 s, 3 throws, 3 hits, 1 life point lost |
| B3 | naive | 110 s, 2 of 79 throws landed | 8.1 s, 7 throws, drone down, 3 life points lost |
| B3 | steam | tiny white puff, easy to miss | white puff with a blue-white core plus the toast "Steam! ... hit it now." at 1.5 s (naive: "It shrugs that off..." at 0.9 s, then the steam toast at 1.7 s). Readable in the zoom, still small in the full frame |
| B4 examiner | informed | 19 s | 28.5 s, 12 throws, 1 bash taken (2 life points), passed. Two earlier informed runs stalled (see problem 3) |
| B4 | naive | 15 s, ended by TIME, 13 blocked throws, silent | 15 s, ended by TIME, 7 blocked throws, 3 bashes taken (10 to 4). Each block now clangs and sparks; the toast comes at the first block (1.1 s) and names both ways round the shield |
| B4 | bank shot | not findable | still not confirmed (see problem 4) |
| B4 | red eye / opening | too small | the red eye glows clearly in a zoom (b4-red-eye-tell-zoom), but in the full frame the examiner is small beside Hougo. The opening shows the shield down; the flash is not obvious in the full frame |
| B1 cistern tick | informed | about 70 s, 3 pins, the hop broke the line | 35 s, 4 charges: 3 pinned after a side hop at the channel's edge, 1 stopped short (Twinsen was still walking back) and said why. The hop now pins |
| B1 | naive (standing still, ball at the tick) | 36 s, 2 hits | 37 s, 2 hits, 4 hits taken (standing still still pins, at 2 life points per charge) |
| B1 | hint | "step aside" contradicted the pin; time of the first hint unknown | the hint text is now accurate ("Stand at the channel's edge, north of the boat. When it flashes and stops turning, step aside..."). It arrived 36 s into a run where Twinsen kept missing the channel (20 s after the last pin). In the 35 s and 37 s runs it never came, because each pin reset its timer |
| All | "Stuck? The journal has a hint" toast during a fight | fired after hits | not seen in any of the six runs (every toast was logged; none says "Stuck") |

Other things the toast logs show: B1 "Its shell turns that. Get it into the running water." at 18.9 s (naive, from a ball on the shell), "The clasp on its back! Hit it now..." when pinned, "It stopped short of the water..." once.

## What is still wrong (for the cloud)

1. **B1, the lock flash is almost invisible.** `life165d.js`, plant state (the `B.locked` branch, about line 340): the white burst is made at the tick's feet, y = ground + 0.4, and from the normal camera the tick's own shell hides it. A frame taken in the same frame as the burst (b1-lock-flash-clip.png) shows only a faint glint under the shell. The grind may help by ear (not listened to). Move the flash up onto the back or head, or add a ring or a light on the ground that shows round the shell.
2. **B1, the hop only pins at the channel's edge.** After each pin Twinsen is moved off the spot (the clasp throw turns him, the tick wrenches back), and a hop from anywhere else ends "stopped short" and costs life points. The toast `l165d_hint_short` shows only once per fight (`H.shortTold`), so a player who keeps missing the edge gets no second reminder (a first informed run where the script did not walk back lost all 10 + 1 clover life points, game over at 104 s, with only the one "stopped short" toast and one water hint). Consider repeating the short toast after a few misses, or a marker on the floor at the edge.
3. **B4, the examiner can stall.** Seen twice (informed runs ended by my 180 s and 75 s caps, and the bank run): after the third hit the examiner stood still in `chase` at room-local (-3.4, -3.2) for 45 s or more while Twinsen stood 2.5 m away. In `life165c.js` the chase state moves while d > 1.9 and starts the wind-up only when d < 2.4. At 2.5 m it neither moves nor attacks (it looks wedged by the desk or the ring edge). A player who steps closer restarts it, but it looks like a hang. The script walks to 1.9 m after 1.5 s in chase, as in the passing run above.
4. **B4, the bank shot is still not findable.** The toast now says "bank a ball off the brass plates on the walls". But (a) the five plates are on the easels and read as easels; in the zoomed frames there is no plate glint after a block (b4-plates-no-glint.png; their screen spots, for a block at 1.1 s, were (457,406), (1016,722), (317,561), (713,796), (415,730), none shows gold), (b) a script that aimed at a plate behind the examiner threw 61 balls in 110 s and every one was blocked by the shield on the way (the line to the plate passed the examiner). Whether a real bank shot works was not shown. A glint made brighter, or the plates standing on the wall, would help; or say where to stand.
5. **B4, crowded frame.** The examiner stands at the desk with Hougo (a blue ghost behind the roof cut-away) and Teb beside it, so the red eye is a small spot in the full frame.
6. **B3, the steam is better but still small at 1080p** in the full frame. The toast carries the teaching. Twinsen is still a blue ghost silhouette behind the cut-away at the mains room door. Two console 404s appeared in the B3 informed run (URLs not captured); none in the other runs.
7. **B4 clang toast** is already fading in some frames (b4-clang-spark-toast.png was caught late); only a note.

## Pictures (`captures/play-1812b/`)
- B3: b3-steam-zoom, b3-steam-full-toast, b3-naive-steam-zoom.
- B4: b4-red-eye-tell-zoom, b4-clang-spark-toast, b4-opening, b4-plates-no-glint.
- B1: b1-lock-flash-clip, b1-pinned, b1-toast-stopped-short.
