# STANCE-2412: skirts that hang, people who stand each their own way (24.12.2026)

Registry row 508. The owner saw both on film (a walk with a corner, six people standing) and said yes on 24.12.
`?stance2412=old`: both as before; `=old-skirt`, `=old-stand`: one of the two.

## 1. The skirt

Before, the front panel took the whole turn of the leg in front and the back panel that of the leg behind: with every step the hem
opened like a lampshade. Now each of the four panels hangs. It falls back to rest on a spring, a little late, and a leg
moves it only where it touches it: the front gives way to the knee, the back to the calf or a heel swung up. A side panel goes
with its own leg. On a stop the cloth swings once or twice and is still; on a turn on the spot it comes a little after.

How far a leg pushes is worked out from the body's own measures, taken once from its model (`cutOf`): how the cloth slopes, where the
hem is, how thick the leg is.

Left as they were, because their skirt is of another build (the feet at the hem, or only half of it on the skirt's bones): the
arch dwellers, the Sups in long coats, the Spheros, Joe, Vesk's guard, the isles' mayor, one docker.

## 2. The standing

Seven quiet ways: the hands behind the back; one hand behind the back; a hand on the hip; both hands on the hips; one hand laid on
the other in front; a hand on the hip with the weight on the other leg; the arms down with the weight on one leg. Each person always
has the same one, by who they are (old people and guards have their own short list, children too) and their id. For about twenty
people of Citadel it is chosen by hand.

- **The angles are each body's own** (`src/game/stance2412arms.js`), solved once against the game's own guard that keeps an arm out
  of the body, so the hands lie on the cloth and nothing is inside it.
- **A body has only the ways it is built for.** Not one where the sleeve's top would stand up over the shoulder (the elder
  Rabbibunnies in wide sleeves keep their arms down), and the hands in front only where they really lie on each other.
- **No arms folded across the chest:** these arms are too short for it.
- **As before:** talking, listening, working, sitting, walking; the fidgets; a hand that holds something; story scenes that pose
  their people themselves.

## 3. Who gets nothing

Twinsen, Zoé and Arthur; all the Grobos (their arms are too short for the belly: every way left the hands in the air beside it); all
the Wannies, until their arm joints are mended (row 532). One line, `AS_BEFORE` in `stance2412.js`; the test holds it against the
looks' own `race`. To give the Wannies theirs later: take `zmole` out of that line and solve their angles on the mended joints.

## 4. Where

`src/game/stance2412.js` and `stance2412arms.js` (angles only), two lines in `src/engine/rig.js` (the skirt, the idle), an import and a
line in `src/game/workhands.js` (`workHands()`, where every person's rig passes). Nothing more is drawn or loaded, on any quality level.

## 5. Checked

`tests/stance2412.mjs`, two pages of the same game, before and after, the same bodies through the same moves:

- Twinsen, Zoé and Arthur in 18 moves, and the 20 Grobo and Wannie bodies out in the world: every joint in every frame the same, to
  the last digit.
- 95 bodies talking, listening, walking, running, working, sitting: only the skirt's joints differ; at work and sitting not even those.
- 42 skirts at three paces, at a stop, in a turn on the spot, up and down stairs of 17 cm: no leg further through the cloth than before.
- How deep the hem opens in a walk, against standing: 1.55 before, 1.16 now (a fast walk 1.58 and 1.22). Still two seconds after a stop.
- 244 people, the most common way 51 of them (21 %); feet where they were; 80 arms that hold something as before.
- Folded hands: 0 to 6 mm apart on the drawn bodies, but for one Quetch build at 8 mm.
- Forty people posed: 0.02 ms a frame more standing, 0.14 ms less walking, on a PC with other work on it; the same check gave 0.054
  and 0.139 ms on busier runs, so it is measured again with nothing else running: `COST=1 node tests/stance2412.mjs`.

Stairs are proven by the numbers only (check 3); the pictures show a slope. The bench picture shows people beside it, not on its edge.

## Afterwards: sitting down out of a walk (24.12.2026)

`solidnpc.mjs` found it on the finished commit. The swing also turns the panels round the upright axis, which the old way never
does, so nothing turned them back when a person sat down, knelt or worked: all 48 skirts tried in Node stayed askew after a turning
walk. On the benches Ume's cloth went 2 cm into the seat, Felix and Tilde sat 2.7 cm over it instead of 0.8. Now the panels
turn back within about a third of a second once the swing ends. The test had only sat people down from standing still; check 11
does it out of a turning walk (285 tries, all as before; on the file before the cure it fails). The benches: 0.8 cm again, all three.
