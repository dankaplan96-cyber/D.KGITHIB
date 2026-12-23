# DESERTLAST-2112: the climb rope's last span, and the pillar in the street lamp

22.12. Registry row 421. `src/game/desertlast2112.js`; `?desertlast2112=old` (both), `=old-rope`, `=old-pillar`. Automated runtime and play-camera pictures; not played by hand.

- **Rope, posts 13–14 (Bald Mountain).** The span crossed the only way up onto the top, so DESERTEDGE-2112 had left it open, and he could fall 9.5 m there. The last two posts now stand outside the way up, at (−21.55, −85.1) and (−21.6, −88.0). The brow was too narrow for them, so the mesa's own ground is carried out about a metre (`shelfGround`, from `esmer202.js esmerGround`). The span stops him with DESERTEDGE's collider and its save rule. The drawn rope is still what stops him. A 15th post at (−19.9, −87.75) turns the rope in to the top's corner: without it, Up held along the rope slid him past post 14 and off the brow behind it. The top's other edges are open, as they were.
- **Lamp (−43, −41.3, Port Ludo's square).** The horned pillar stood inside the original's double street lamp. The pillar had no read, line or story use, so it is gone; it is built only if the kit's lamp did not load. The other pillar, at (−67, −90.6), is untouched.

Tests, one at a time: `tests/desertlast2112.mjs` 6/6; desertedge2112 12/12 (its span count now 14, was 12); desertseam2112 8/8; desertwalk2112 9/9; chapter4 61/61; module-parse PASS.

Pictures, before on top: `captures/desertlast-2112/rope-stack.jpg`, `lamp-stack.jpg`.
