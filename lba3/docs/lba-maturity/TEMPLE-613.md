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

`SERVE=1 node tests/temple613.mjs` (8.12, from the campaign fixture `base-12`, a chapter-9 save with no `t6_` flag
and no gust; `ONLY=new|old`, `QS=`): **32 passed, 0 failed, no page or console error.**

- an old save: the door SHUT, no socket lit; tried: one read, he cannot pass
- each of the four panels and the lectern read (walk, action key); the Wannies' carving still answers by the wall;
  no journal section before the lectern, five open lines after; no objective line
- the Old Watch: the piece found, the found box, in the inventory, gone from the grass
- the hotel: the shelf read; a throw the wrong way changes nothing; a throw at it knocks the piece down; he leaves
  the lobby and comes back, it still lies there; taken
- the door with two: "Set the fragment", both set in one press, two sockets glow, still shut; again with nothing:
  "2 of its four sockets are still empty"; the lectern again hints only the two missing
- the hall: the piece taken
- the cave WITHOUT the gust: only the look, however often; WITH it (given by hand, cycled and cast by input): a
  gust the wrong way spends nothing, one into the hollow costs 2 magic and lifts the dust; the piece taken
- the door with four: four sockets, the leaf rises; the fifth panel: four reads, the medallion, one clover leaf;
  again: one line and no second reward; the journal's five lines done
- every read fits its box at 960×540
- saved and reloaded: the flags in the save, the door open, four lit, the medallion kept, nothing paid again
- staged flags of a save cut in the middle: door shut, one socket, one piece in the pocket, the hotel's on the floor
- out of order: a piece found before the lectern is ever read is set all the same; still no journal section
- an old save written on the doorway's top step: loaded, he stands free before the shut leaf
- `?temple613=old`: door open and dark, no read of ours, no fragment, no gust site, no ball target, no journal

`node tests/dialogue-check.mjs`: PASS (Hebrew 100 % of keys).

`SERVE=1 node tests/feedback-guard.mjs` (all 16 chapters, one page): 163 passed, 2 failed: ch09 TALKVIEW (zr_tuppa
behind a merged batch) and ch16 SCENE. Both are listed in FEEDBACK-REGISTRY.md as known in long runs ("ch16 SCENE
is the known flake; alone it passes"; ch09 TALKVIEW kira/zr_tuppa "in this long run only"). Neither chapter's start
is in a place this change touches. They were **not** re-run alone here (the shared machine's browser queue).

Captures (`captures/temple613/`, 960×540, scale 1): `01-door-shut` (the four empty sockets' rims), `02-two-sockets`,
`03-door-open`, `04-fifth-panel` (the medallion taken, the clover toast), `05-old-switch`, `10-watch-piece`,
`11-hotel-shelf`, `12-hall-piece`, `13-cave-dust`. Looked at; changed after looking: the empty sockets got a faint
rim (the shut door did not read at all), the fifth panel was dimmed, every lying piece got a small glint, and the Old
Watch's piece moved off the ridge's rim to the dome's level side.

## Not covered, risks

- Staged, not played: each island and room is built and entered with the room switch (the shuttle, the ferry, the
  ship and the lift have their own suites); the gust is given by hand for the cave's second half (base-12 is
  chapter 9: he does not have it yet, which is the refusal tested). Walking, turning, the action key, the ball's
  throw, the weapon cycle and the cast are by input.
- The reward's clover was given in the test from a save below the cap; the at-cap branch (kashes
  instead) is the shared `giveClover` and was not driven here.
- The door's corner is the darkest part of the hall; the shut leaf is the wall's own granite. The sockets' rims and
  the lectern's page are what lead to it. A person's eye has not judged it.
- The hotel's piece is small on its shelf (a pulsing glint marks it). Not judged by a person.
- Hebrew lines were written here and not reviewed by a second reader.
