# HEARTS-243: hearts toward LBA2's feel (P243)

The report (a new player, Gentle): "I find less hearts than in other LBA games; poor Twinsen is nearly dying." The user
approved a balance pass (30.11). On by default; **`?hearts243=old`** gives every old rule back.

Evidence labels: the census is **Automated runtime only** (one SwiftShader page that built every area,
`regions.ensureAll`, and read each area's givers and each chapter's `enemyDefs`); the drop rates are **Source only /
Node model** (`tests/hearts243.mjs` part A runs the real rule functions over a grid of states); the in-game checks are
**Automated runtime only (SwiftShader)**. Nobody has played the change. Health-lost numbers are the playthrough bot's on
the 12-chapter base game (7–9.11, `chapter-balance.md`), not a person's.

**Open against "never a long stretch at low life":** the Hamalayi (chapters 6–7) has no container at all. There, on
Normal and Hard, life comes back only from the kills (3 ice mites, the heavy drone), the tea and a clover; Gentle has
its regen. Normal's rise is a judgement for the coordinator: per kill while hurt 0.37 → 0.59, at low life 0.60 → 0.89.

## Where hearts come from (before)

A heart gives 3 life of 10 (+1 per singing crystal). Sources in this build:
- **Givers** (containers: bins, barrels, crates, jars, chests; the action hop; refilled on every new visit to the area).
  A giver lists the kinds it may give; the bonus is the kind he needs most (`whichBonus`, LBA2's WhichBonus).
- **Breakable crates** (the ball or a blow): one bonus of money/life/magic. 10 on Citadel.
- **Beaten enemies**: one bonus of money/life/magic, by the same rule.
- **Fixed healers**: drinks and people (Citadel's pump +3 and fountains +2, Zeelich's roll +3, Kesh +3, the desert and
  Otringal drinks +2, the Hamalayi's tea +2, Sister Ione / the hostel's cook / the honey / Keraooc and a few more: full),
  the shops' potion (full), Ilka's canteen and Yorna's broth in chapter 14 (full), Sendell's light before the core
  (full), clover leaves (full, on death), Retry (full).
- **Bushes and pots do not drop anything** in this build (the jars on Zeelich's isles are givers).

**The cause.** `whichBonus` weighed life (10 ÷ life, 10 at or under 20 %) against kashes (20 ÷ kashes held). With
fewer than 3 kashes the coin won even at 1 life; with 8 kashes it won at every life above 2. A new player spends his
kashes and is often low, so containers and enemies gave him coins until he was nearly dead. Only an empty magic bar
competed the same way (and at magic level 4 an empty bar beat even 1 life).

**Census by chapter** (the expanded campaign, 16 chapters and the epilogue, `story/index.js` ORDER/NUMBER). "Life
givers" counts the containers of the chapter's areas that may give a heart (of all givers); enemies are the chapter's
`enemyDefs` (the well's mites, the bore's clone and the LBA1 rooms' enemies are spawned elsewhere and are added by hand
where they are on the route). Health lost: the bot, base-game numbering in brackets.

| Ch | Area | Enemies on the route | Life givers (all givers) | Other heart sources | Bot health lost |
|---|---|---|---|---|---|
| 1 The Well | Citadel, the well | well strainer (5 mites over its phases); 2 asylum guards (side) | Citadel outdoors 15 (25), house 6 (10), cellar 2 (2) | pump, fountains, Keraooc | 0 (1) |
| 2 The Joint Project | Citadel | 4 (depot: 2 drones, guard, dog) | as ch. 1 + office 2, project office 2, control 1, workshop 1, lighthouse 1; 10 crates | as ch. 1, shops | 15 (2) |
| 3 Zeelich | Zeelich | 4 (depot: 2 drones, Grobo, dog) | 4 (7) | the roll | 10–13 (3) |
| 4 The Dig | Desert Island | 9 | 3 (8) | drinks, Kesh | 10–11 (4) |
| 5 Steam and Sand | Desert Island | 4 | 3 (8) | drinks, Kesh | 3 (5) |
| 6 The Pass | Hamalayi | 3 ice mites | **0** | the tea | 0–1 (6) |
| 7 The Observatory | Hamalayi | 1 heavy drone (8 hits) | **0** | the tea | 2 (7) |
| 8 Evacuation | Citadel | 6 | as ch. 2 | as ch. 2 | 4–9 (8) |
| 9 The Council | Zeelich | 0 | 4 (7) | the roll | 0 (9) |
| 10–13 (expansion) | Ballastra, the throttle, balances, survey | 0 in `enemyDefs` | 0 in Ballastra's areas | — | not measured |
| 14 Baldino's Network | every region | 9 (+ the clone) | all of the above | bore: a heart and a flask, the clone's heart; Ilka, Yorna (full) | 8–22 (10) |
| 15 The Shell | the deep installation | 5 (a drone, 4 mites) | 2 life-only crates (gallery) | — | 5–6 (11) |
| 16 The Core | the core | the guardian (never beaten: 3 phases) | **0** | full life at the start; **nothing between phases** | 5 (12) |
| Epilogue | Citadel | 0 | — | — | 0 |

Side areas: Zeelich's isles 13 life givers of 20 (Otringal 5, Knartas 3, the Platform 2, the Lift Dock, the Orchard,
the Old Watch), the LBA1 rooms 6 (the asylum, the temple of Bù's three, the School of Magic, the sewer).

## The change

`src/game/hearts243.js` (pure, one table per difficulty); `main.js` uses it in `whichBonus`, `onEnemyKilled` /
`enemyBonus`, `phaseHearts` and `heartRegen`.

| | Old (all) | Gentle | Normal | Hard |
|---|---|---|---|---|
| A heart rather than kashes at or under | 20 % (and lost to kashes under 3 held) | 70 % | 50 % | 35 % |
| …rather than an emptier magic bar at or under | never (an empty bar of 14 beat 1 life) | 40 % | 30 % | 20 % |
| A beaten enemy lets out a heart as well, while he is hurt | 0 | 60 % | 15 % | 5 % |
| Hearts between a boss's phases | 0 | 2 | 1 | 1 |
| Life back out of a fight | no | 1 per 4 s after 6 s calm, up to 60 % | no | no |
| Damage taken (unchanged) | | × 0.5 | × 1 | × 1.5 |

- At full life nothing changes (a heart is never chosen for a full bar; the rest of the old rule stands).
- The kill heart is not added when the enemy's own bonus was already a heart; it times out after LBA2's 20 s like
  any enemy's bonus (a knocked-out enemy's flies on through a dialogue as its own bonus does).
- **Boss phases**: the well's strainer (WELL-71) lets out its hearts at each clasp blow, popped up where he stands (none
  can fall in the channel); the core's guardian at the overload and after the bleed valve, from the valve's spot on the
  deck ring. They are kept until taken (`loot` keys `w71-heart-<phase>`, `c12-heart-over`, `c12-heart-bleed`); none more
  while one lies there, so a retry or a reload does not pile them up.
- **Gentle's regen** stops in a fight: the attack director's turns, an enemy chasing within 15 m, a boss bar (the
  well's strainer), and all through the core's fight while the guardian is up (its dive's climb and its time stuck in
  the deck are not in `inFight`'s states). A blow starts the 6 s wait again. A small ♥ floats up with each point.

## Before / after (Node model, `tests/hearts243.mjs` A)

The share of drops that are a heart while he is hurt, over a grid of states a new player is in (life 1–9 of 10,
kashes 0–40, magic empty to full, each equally likely); "low" is life 1–4. A container that may give anything;
a beaten enemy (its bonus plus the kill heart).

| Rules | Container, hurt | Kill, hurt | Container, low | Kill, low |
|---|---|---|---|---|
| Old (every difficulty) | 0.37 | 0.37 | 0.60 | 0.60 |
| Gentle | 0.63 | 0.85 | 1.00 | 1.00 |
| Normal | 0.52 | 0.59 | 0.88 | 0.89 |
| Hard | 0.44 | 0.47 | 0.75 | 0.76 |

Single states (the report's): broke at 1 life → old a coin, now a heart on every difficulty; 4 life and 8 kashes → old
a coin, Gentle and Normal a heart, Hard a coin; 6 life and 8 kashes → a heart on Gentle only; 6 life and no magic → a
flask on every difficulty (the ball stays his answer); 2 life and no magic at level 4 → old a flask, now a heart.

Per chapter (expected extra hearts, from the rates above and the enemies on the route, while hurt): chapter 4's nine
enemies gave ~3.3 hearts and now ~7.7 on Gentle, ~5.3 on Normal; the depots' four ~1.5 → ~3.4 / ~2.4; the core had
none between its phases and now has 2 (Normal/Hard) or 4 (Gentle); the Hamalayi chapters have no container (their
heart sources are the kills, the tea and Gentle's regen; no container was added there: a placement pass is its own
task). These are model numbers, not play.

## Saves

No save field changed. The phase hearts are ordinary `loot` (kept in the save until taken). Gentle's regen keeps no
state in the save. An old save loads as before; a save made with the change loads with `?hearts243=old` (its lying
hearts stay hearts).

## Tests

- `tests/hearts243.mjs` (new): A in Node (the old rule kept bit for bit over 2 112 states, the cases above, the rates'
  order Gentle > Normal > Hard > old and Normal ≤ 1.65×, Hard ≤ 1.35× the old kill share, the kill heart, the regen);
  B in the game, two page loads (default and `?hearts243=old`): whichBonus broke at 1 life, the kill heart's chance,
  the phase hearts (2 / 1, once while lying, landed), Gentle's regen out of a fight (2 → 5 in 20 s), none in a fight
  and none on Normal; with the escape none of them.
- Results (30.11, on 5b36dd67 + this change, SwiftShader, a loaded shared machine): `hearts243.mjs` A 13/13 PASS,
  B 6/6 PASS (a first B run failed B3 only because the check waited 1.5 s for the hearts to land; it now waits up to
  4 s and reports where they lie: on the floor, 0.3 m up); `well-71.mjs` 30/30 PASS (the strainer's phases with the
  hearts); `containers.mjs` 41/41 PASS; `givers.mjs` 14/16 with the same two FAILs on the base build without this
  change (served with the base `main.js`, `chapter3.js`, `well71.js`: "any other bonus … goes after 20 s" and "no
  kashes lie around outdoors", the second a consequence of the first); `module-parse` PASS (473 files);
  `dialogue-check` PASS (no text added).
- `tests/chapter3.mjs` (the core) gained three HEARTS-243 checks: the overload's heart (lying on the deck by the valve,
  off any solid, or already taken while hurt), the valve's heart (landed 0.3 m over the deck, 1.15 m from the valve,
  off any solid), and Gentle at 2 life for 20 s in the fight: no life back (the guardian in the deck, `ground`). The
  valve's heart and the no-regen check PASS in four runs. The overload's heart was given in every run (at full life)
  and in one run lay on the deck (0.3 m, 1.15 m from the valve); in the others it was gone by the check, which now
  records the pick-up: in the last run it was taken at 8 of 10 life (hurt in the fight), all three checks PASS. One FAIL in every run, "the cock turned in a knock kicks
  back", also FAILs on the base build (served with the base `main.js`, `chapter3.js`, `well71.js`): not this change
  (the last act, LOCK-252's area). Not run: `deaths.mjs` (full life and invulnerable: no kill heart), `combat.mjs`
  (counts a bonus as ≥ 1), the playthrough (machine load).

## Left

- A person's play on Gentle and Normal (does it feel like LBA2; is Gentle now too easy).
- The Hamalayi (chapters 6–7) has no container at all; a placement pass could add one or two by the monastery and the
  pass (containers.js's ring search), coordinated with the region's owner.
- The expansion chapters 10–13 were not measured (no enemies in `enemyDefs`).
