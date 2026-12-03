# FLASK-313: one heal pickup before Zeelich's depot fight

**Read first:** the pickup is a **heart**, not the blue flask. In this game the blue "magic flask" restores magic only
(`src/main.js` `collect`: `mp + 30 %`). It would not help with the life lost in this fight. The game's heal pickup is the
heart: +3 life, and it stays on the ground while his life is full. If the user wanted the blue flask, it is a one-word
change (`'heart'` → `'flask'` in `src/game/flask313.js`).

**The report:** PLAY-101 item 3 (`origin/local/order-101`). The depot fight on Zeelich, at (2414.95, 6, 9.52), was the
hardest moment of chapters 1–3 for the harness (HP 11 → 2 in 54 s). Nothing healed between Irsa's bench and the depot.
**The user's decision (3.12):** "Yes, one flask".

**The switch:** on by default. **`?flask313=old`** leaves it out, and the game is as it was before.

## What changed
- **`src/game/flask313.js` (new):** `spawnFlask313(game)` places one heart, id `zl-depot-heart`, `where: 'zeelich'`, at
  **(2401.5, ground + 0.5, 3.3)**. The ground there is y 6.
- **`src/main.js` (2 lines):** the import, and one call at the end of `spawnCrystals`. That method runs at startup and
  after each area is built (`regionBuilt`), so the heart appears whenever Zeelich is built. The call does nothing if the
  heart is already there or already taken.
- **No enemy, damage or fight change.** No new player text.

## Where it is
- **The spot:** Zeelich's street, local (1.5, 3.3). It lies on bare paving, 0.8 m in from the north row of lamps,
  benches and planters, 1.5 m west of the lamp at local x 3.
- **The move:** it was first at z 4.6, on that row among grass tufts, where the picture showed it hard to pick out. It
  was moved 1.3 m onto the paving. `depot-corner` and `depot` ran with it at z 4.6 and were not rerun after the move.
- **The route:** Irsa's bench (the crank at 2381, 24) → Baldino's workshop door → the street → the depot's spur (x
  2410–2414) → the gate (z 9).
- **Distances:** 11.9 m from the gate's middle, and 13.7 m from the guard's nearest beat point (2412.6, 11.4). The watch
  sees 9 m (`enemies.js` `sees`). The heart is outside the fence and the spur.
- **Use:** at full life he walks past it and it waits. During the fight he can fall back 12 m to it.
- **About "the bench":** the street also has a seat at local (11, 4.6), right by the spur. Under that reading, "between
  the bench and the depot" is the spur itself, which is the fight. The spot follows PLAY-101's own order instead: Irsa's
  bench → Kell → Baldino → the depot.

## Once per save
This uses the mechanism the crystals and the cliff's clover use:
- **Taking it:** taking a pickup that has an `id` pushes that id into `game.collected`, which the save keeps.
- **Loading:** at load, `applySave` removes listed pickups that are in `collected`.
- **The spawn:** `spawnFlask313` also skips an id that is already in `collected`.
- **Old saves:** a save without the id finds the heart there, before or after the depot fight. That includes a save made
  standing at the gate.
- **`?flask313=old`:** no heart is placed.
- **A save that holds the id, loaded under `?flask313=old`:** it should load, because the id then matches
  nothing. **Source only:** check 6 used a save without the id.

## Evidence (automated runtime only, SwiftShader; nobody has played it)
`tests/flask313.mjs` (`SERVE=1 SHOTS=captures/flask-313 node tests/flask313.mjs`), from a new game with chapter 3 set
by flags, as `tests/depot-corner.mjs` does:

**Result: VERDICT PASS, 7 of 7, no errors** (run 3.12 on 9ca28660 plus this change, the heart at z 3.3).

| # | What | Result |
|---|---|---|
| 1 | **Placement:** one heart, `where` zeelich, at (2401.5, 6.39, 3.3) on ground y 6. Nothing overlaps it, it is outside the depot yard, and it is 11.9 m from the gate. | PASS |
| 2 | **The watch stays calm:** Twinsen stood by it for 25 s in Normal. The two drones, the guard and the dog stayed in patrol/guard/home/search the whole time. | PASS |
| 3a | **Walked to by input at full life:** from the workshop door's step (2389.5, 5.8), by input. He arrived, and the heart was not taken and stayed. | PASS |
| 3b | **Walked onto while hurt:** life 5 of 10 went to 8. The heart was gone and its id was in `collected`. | PASS |
| 4 | **Save & quit → Continue:** he loaded on Zeelich with life 8. The heart was not there and the id was kept. | PASS |
| 5 | **Old save past the fight:** no id, `c2_cyl` and `c2_planBack` set, the watch beaten, Twinsen at the gate. It loaded at the gate, the cylinder was kept, and the heart was there. | PASS |
| 6 | **`?flask313=old`:** an old save at the gate before the fight (no id, the watch alive). It loaded with the watch there (4) and no heart on the way. | PASS |

The same rules as every other suite apply (`tests/lib/boot.mjs`): a console error or a missing file fails the run.
Existing suites run on this change:
- `tests/module-parse.mjs`: PASS (512 files).
- `tests/depot-corner.mjs`: PASS (5 of 5).
- `tests/depot.mjs`: PASS (29 of 29, scenarios A–J, from the base-05 fixture, which now has the heart).

**The picture:** `captures/flask-313/flask.jpg`, the heart on the street with the depot behind it. It is labelled on the
image "automated runtime only (SwiftShader)".
- **What it shows:** the heart on the grey paving in the foreground, by the lamp. Twinsen is 2.4 m past it, and the
  depot's gate and red container are behind him.
- **Where it is on screen:** the heart at NDC (0.15, -0.43) and Twinsen at (0, -0.08), so he does not hide it. The
  nearest grass tufts are about 1 m to the right.
- **Size:** it is small at the Follow camera's distance, as every heart is. Whether it catches the eye in motion (it bobs
  and spins) has not been judged by a person.

## Not verified
- **A person's play:** whether one heart makes this fight fair for a player. The harness fights worse than a person.
- **The effect on HP 11 → 2:** the harness's depot fight was not replayed with the heart. A heart gives +3 life, so at
  most it adds 3 to the lowest point.
- **Gentle and Hard:** the heart gives +3 on every difficulty.
- **Real hardware:** a display, a GPU, or the look by night.
- **Not run:** `tests/depot-watch.mjs`, `tests/chapter3.mjs` and the playthrough chain (`tests/playthrough/06-zeelich.mjs`).
- **`tests/dialogue-check.mjs`:** not needed, because there is no new player text.
