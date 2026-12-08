# TEMPLE-613: the sealed door in the Temple of the Dark Monk (a secret)

DEADENDS-613 row C2: the hall under Celebration's summit drew four prophecy panels, a lectern and a "sealed door"
with four empty sockets, exported them (`celtemple.js` `TEMPLE.murals / lectern / sealDoor`) and nothing read them;
the door stood open and dark. The user chose "Secret quest". This is it.

**Evidence: automated runtime only (SwiftShader).** No person has played it. Nothing was dubbed (every line is a
read: narration has no voice, `tools/voices/dub.mjs:104`).

## What the player meets

1. **The hall.** Each of the four panels on the back wall is read from a step back (close to the wall the Wannies'
   carving of `liftbelow.js` answers as before). The lectern says the door keeps a fifth panel, that its seal was
   broken in four and sent four ways, and gives one hint per piece; read again, it hints only the pieces still missing.
2. **The door is shut** (from the flags: a new game and an old save alike) and says so. Its four sockets in the
   lintel have a faint rim so they read from across the hall.
3. **Four fragments** lie in places that were already there (below). Any order; a piece can be found before the
   lectern is read.
4. **At the door** every piece he carries is set in one press (prompt "Set the fragment"); each socket glows
   turquoise. With four the leaf rises.
5. **Behind it: no room, the fifth panel** (the sleeper awake, the wings folded, nobody kneeling: "Wake her gently").
   Reading it gives the reward **once**: the Fifth Medallion (a keepsake in the inventory) and a clover leaf (at
   the clover cap, its kashes: the game's one clover rule, `story/base.js giveClover`).

Secret: no objective headline, no star. A journal section "The Sealed Door" appears only once the lectern is read
(five lines: one per piece, one for the door). Nothing in the main story or the ending asks for it.

## The four spots

| id | Where (island, planet) | Existing thing it uses | What it asks | Open from |
|---|---|---|---|---|
| `watch` | The Old Watch (Zeelich's isles) | the ruined tower's fallen dome, `zislands.js:817` (`R.items` kind `fallenDome`); ours `story/temple613.js:151` | looking: "under what fell". The piece lies under the dome's lip, on the side with the most level ground (never the ridge's rim) | chapter 4 (the shuttles) |
| `hotel` | Otringal, the Imperial Hotel's lobby | the third vase shelf on the back wall, `otrhotel.js:106`; ours `temple613.js:174` | the **magic ball**: the piece stands out of reach on the shelf's end (a card: lost property, "yours, if you can reach it"); the ball knocks it down, it lies before the desks until taken. A missed throw costs nothing | chapter 4 |
| `hall` | The Hamalayi (Twinsun), the monastery's prayer hall | the altar step, `hamrooms.js:102` (`R.altar`); ours `temple613.js:190` | looking: at the step's west end, with a monk's tag ("for whoever comes asking about a door") | chapter 6 |
| `cave` | Citadel (Twinsun), Tralu's cave | the rock terrace, `tralucave.js:190`; ours `temple613.js:45,200` | the **wind gust** (SPELLS-613): a hollow of shell dust; hands only stir it (a read says so, however often he tries); a gust into it lifts the dust, then the piece is taken | the cave from chapter 1, **the piece only with the gust: chapter 10** (a base-campaign save: its own chapter 10, the network) |

Why these: four islands on both planets, three different asks (look, throw, cast), each in a room that had a
drawn thing with nothing to do (the Old Watch's dome and the hall's altar had a look only; the hotel's shelves and
the cave's terrace nothing). The cave's piece closes the secret late: a player can stand over it from chapter 1
and is told what it waits for. None of the forbidden files or places is touched; Desert Island is left alone (its
files were being edited).

`?spells613=old` has no gust at all, so there the dust is dug by hand (one read, then the piece).

## Flags (new only, prefix `t6_`; all optional; an old save has none)

`t6_lectern` (read) · `t6_m` (bits: panels read) · `t6_f_<id>` (found) · `t6_s_<id>` (set in its socket) ·
`t6_hotel_drop` (knocked down, not yet taken) · `t6_cave_clear` (the dust blown off) · `t6_cave_seen` ·
`t6_open` (the leaf up) · `t6_done` (the fifth panel read, the reward given). `<id>`: watch, hotel, hall, cave.

On load (`applyFlags`): the leaf up means all four set; a piece set was found; a found hotel piece clears its
drop. Every step saves at once, so leaving a room, dying or loading in the middle loses nothing. An old save made
standing on the open doorway's top step is stood before the leaf.

```
[lectern read] ──(optional, any time)──► journal section
 piece lying ──find/throw+take/gust+take──► t6_f_<id> (in the pocket)
 pocket ──E at the door──► t6_s_<id> (socket glows)        ×4 ──► t6_open (leaf rises)
 t6_open ──E at the fifth panel──► t6_done (medallion + clover, once)
```

## The switch

`?temple613=old`: the hall exactly as before (the door open and dark, nothing read, no fragment, no gust site, no
ball target, no journal, no item). `celtemple.js` itself only exports two more facts (the sockets' and the dark
opening's places); it behaves the same with either switch.

## Files

- new: `src/game/story/temple613.js` (all logic and the small props), `src/game/text/temple613.js`,
  `src/game/text/he/temple613.js`, `tests/temple613.mjs`, this file, `captures/temple613/`.
- changed: `src/game/celtemple.js` (exports `sealDoor.sockets`, `sealDoor.back`; header), `src/game/story/index.js`
  (the director's hooks: decorate, journal, items, interactables, interact, update, onEnterRoom, applyFlags,
  regionBuilt), `src/game/itemlook.js` (the two inventory looks `t6_frag`, `t6_medal`), `src/game/he-text.js`
  (generated by `node tools/he-bundle.mjs`).

Text keys (all narration, none to dub): `t6_p_set`, `it_t6_frag`, `itd_t6_frag`, `it_t6_medal`, `itd_t6_medal`,
`t6_mural_1..4`, `t6_lectern_1`, `t6_lectern_2`, `t6_lectern_watch|hotel|hall|cave`, `t6_lectern_all`,
`t6_lectern_end`, `t6_door_shut`, `t6_door_wait`, `t6_door_set1`, `t6_door_set`, `t6_door_open`, `t6_end_1..4`,
`t6_end_after`, `t6_watch_find`, `t6_hotel_look`, `t6_hotel_knock`, `t6_hotel_take`, `t6_hall_find`,
`t6_cave_look0`, `t6_cave_look`, `t6_cave_blow`, `t6_cave_take`, `t6_cave_dig`, `t6_title`,
`t6_j_watch|hotel|hall|cave|door`.

## Tests

RESULTS_PLACEHOLDER

## Not covered, risks

- Staged, not played: each island and room is built and entered with the room switch (the shuttle, the ferry, the
  ship and the lift have their own suites); the gust is given by hand for the cave's second half (base-12 is
  chapter 9: he does not have it yet, which is the refusal tested). Walking, turning, the action key, the ball's
  throw, the weapon cycle and the cast are by input.
- The reward's clover is counted in the test from a save below the cap; the at-cap branch (kashes instead) is the
  shared `giveClover` and was not driven here.
- The door's corner is the darkest part of the hall; the shut leaf is the wall's own granite. The sockets' rims and
  the lectern's page are what lead to it. A person's eye has not judged it.
- The hotel's piece is small on its shelf (a pulsing glint marks it). Not judged by a person.
- Hebrew lines were written here and not reviewed by a second reader.
