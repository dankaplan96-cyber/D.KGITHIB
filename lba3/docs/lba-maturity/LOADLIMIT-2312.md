# LOADLIMIT-2312 (row 462): a save is not moved to Citadel when an isle's file does not come

Switch: `?loadlimit=old` (as before). Code: `src/game/loadlimit2312.js`. Test: `tests/loadlimit2312.mjs`.

## 1. What was wrong

Seven of Zeelich's isles, LBA1's asylum and the temple's maze are drawn from a layout file (5 to 128 KB) that is asked for once,
at the start. When that one request failed, the place was no part of the game for the session. Continue on a save made there put
him outdoors on Citadel, the game's own autosave wrote that place over the save within 20 s, and the next start, with
everything there, kept him on Citadel. A request that was never answered held the start for good.

Measured on v250 (9be43906d), a save made on Otringal, `otringal.json` refused once at the start: Continue put him on Citadel
at (-38, 4), the save became that place, and the next start with nothing refused was on Citadel too.

## 2. The rule

- The file is asked for until it comes, 0.4, 1.2, 3, 6, 12 and then 20 s apart. The start waits for the first try alone, as
  before; a try with no answer ends after 20 s, one that stops half way after 30 s.
- The place is part of the game from the start, its file here or not (`regions.js` layoutOf, lacks).
- Continue, Load, a journey and a door there wait for the file: it is asked for at once, and the pauses start again from the
  short one. From 10 s the picture says how long it has been. Not there after 25 s of nothing or 60 s in all, it says why:
  a load goes back to the menu after 4 s (`main.js` placeLacks, stayInMenu), a journey or a door leaves him where he is.
- The stored save is neither loaded nor written meanwhile. The file is asked for on behind the menu.
- A file that is not there (404) is not asked for again.

The rest of the start and of the loading pictures is as it was in v250.1: the models, Twinsen's own, the kits, the geometry
bake, the graphics programs. Section 5 is about those.

## 3. The texts

Agreed with the coordinator and the cloud on 23.12, both languages:

- `load_slow`: "Still loading… 12 s", "עדיין טוען… 12 שניות".
- `load_lacks`: "{place} couldn't be loaded. Your save hasn't changed; try again in a moment.", "לא ניתן לטעון את {place}. השמירה לא
  השתנתה. כדאי לנסות שוב בעוד רגע."

A journey's "… could not be loaded. You stay here." is the game's own and in English only, as before.

## 4. Checks

All on 0e222fb2d (v250.1: v250 with rows 472, 462, 486 and 487), RTX 4060 desktop, Chrome unless said.

| What | Result |
|---|---|
| `loadlimit2312.mjs` parts 0, 2, 6, 7, 9; `contwait2312`; `islename2312`; `ctxsave2312`; `context-lost`; `ctx-loss`; `module-parse` | PASS |
| Otringal's file refused once or twice, Continue | in play on Otringal, the save stays there |
| Refused always, Continue | the seconds at 9.7 s, the sentence at 25.2 s, the menu at 29.5 s, the save byte for byte the same |
| Refused always, Load Game from a slot, at the title menu and from the pause menu in play | the sentence, then the menu; the slot and the autosave byte for byte the same; with the file there the same slot loads |
| The shuttle to an isle whose file is refused | he stays on the dock, in play, and walks; the next try arrives |
| The asylum's door, its file refused | after 31.5 s "… could not be loaded. You stay here."; he stands outside, in play, and walks; the next try goes in |
| A line of 4 MB/s | title after 53.7 s (v250 56.3 s), Continue works |
| Time to the menu, nothing refused | Chrome 13.58 s (v250 13.50), the desktop app 12.79 s (v250 12.85) |
| Time to the menu, one isle refused | 17.51 s (v250 17.34) |
| Keys held after Continue | 0.37 to 0.66 s (v250 0.38 to 0.67) |

`feedback-guard.mjs`: unchanged, it fails on this hash as on v250 (chapter 2 MENU and SCENE, chapter 3 MENU, then it hangs):
its first key is pressed while a load's picture still holds the keys (row 461). It passes on 0e222fb2d with 2af56c67f, which is
on the integration head, 205 of 205; and on 0e222fb2d itself with a copy that waits for the picture, 205 of 205. That copy's
diff is beside this page, `LOADLIMIT-2312-guard.diff`: the waiting, and one line of print while a load is long.

Not run: the desktop app with files refused, on a slow line or with the graphics lost; a real driver reset.

## 5. The full version (`local/loadlimit-2312`, 7dad39864, for a version of its own)

The same limit for everything a loading picture waits for. The transfers are read piece by piece, so it counts from the last
piece that came. With nothing at all for 8 s (a kit 30 s) he gets in with what is there, and the rest follows: a person whose
model comes late is built again in it, as POLY-RETRY's are. The start waits without that limit for the list of the models and
for Twinsen's own alone; it says the seconds from ten on and offers Retry after 25 s of nothing.

### What a player sees when a file never comes

| Never answered | Result (Chrome) |
|---|---|
| A kit, the geometry bake and Zoé's model, at the start | the menu after 54.7 s (13.0 s with everything there); Zoé is built again when her model comes |
| An isle's layout | the menu after 26 s; Continue there: section 2, the sentence at 25.2 s, the menu at 29.5 s, the save untouched |
| Twinsen's own model | the seconds from 11 s, the box with Retry at 28 s; the game starts by itself when it comes |
| The models of two people of the cast, on Continue late in the story | in play after 12 s, the two built in when they come |
| A desert kit, on the journey | on Desert Island after 36.8 s; with `?loadlimit=old` still under the picture when the test stopped at 25 s |
| The game's own code | "The game couldn't start. Retry, or reload the page." under the title, with the button |

### Time to the menu

The PC quiet, the middle value; beside it the same code without the full version (9a4ed2dc2):

| | Without | With |
|---|---|---|
| Chrome, 5 starts each | 12.76 s | 12.77 s |
| The desktop app, 4 each | 11.96 s | 12.04 s (single starts 0.5 s apart) |
| Chrome, one isle refused, 3 each | 12.61 s | 12.66 s |

A new game, the journey to Otringal, the asylum and Continue there end in the same state with the same texts, in Chrome and in
the app. On a line of 6 MB/s the menu comes after 38.0 s (v250 39.1 s), on one of 1.5 MB/s after 93.8 s, and Continue works.

### What ran on which hash

| Hash | Run, all passed unless said |
|---|---|
| dd6eff9c0 | `loadlimit2312` parts 2, 4, 6, 7, 9 |
| aa11addfb | `loadlimit2312` part 3; Otringal refused once, twice and always; the slot; the journey to a refused isle |
| 0ab353f4a | `loadlimit2312` parts 0, 1, 5, 8; the rules alone in Node (29 of 29); `contwait2312`, `islename2312`, `ctxsave2312`, `context-lost`, `ctx-loss`, `kitwait2312`, `kit2312`, `caps2312`, `fit2312`, `boot-fail`, `poly-retry`; the slow lines; `feedback-guard` 204 of 205; `worn2312` D2, not D1 |
| 7dad39864 | `contpeople2312` (9 checks); the times above |

After aa11addfb the game's code changed in two places, the place of the page's own Retry and the way an answer without a
readable body is read (not used by Chrome), so the earlier ones were not run again.

The two that did not pass fail without this version too: the guard's baker (chapter 17 TALKVIEW, now row 493), and `worn2312`
D1, whose list of the start's waits does not have `contpeople2312.js`.

### A file that never comes in the desktop app (24.12, on 803b01301)

The installed app's own shell from a scratch copy, a profile of its own, one start each unless said. Nothing hung.

| Held back | Result |
|---|---|
| Nothing | the menu after 13.9 s |
| A kit, the geometry bake and Zoé's model, never answered | the menu after 54.9 s (Chrome 54.7 s); a new game starts, Zoé in the stand-in |
| One kit alone, never answered | the menu after 55.6 s and 68.6 s (two starts, other work on the PC); a new game starts |
| An isle's layout, never answered | the menu after 14.0 s |
| Twinsen's own model, never answered, or 2 kB of it and then nothing | the box with Retry after 32.9 s and 31.1 s |
| One kit alone, 2 kB of it and then nothing | the menu after **114.5 s** and 114.7 s (116.0 s with Zoé's model too) |

**Left as it is: a kit that starts to come and stops holds the start 50 s longer than one that never answers.** Each of its
four tries brings the first bytes again, and each time the clock starts again: it is given up after 81 s, one that never
answers after 30 s (seen in the requests' own times). The rest, 22 to 35 s, is Citadel built without the kit. Not one line's
change: with a retry's bytes left out of the clock a slow line is cut while it is still catching up. What would do it
(`fetchretry.js` `kitRetry`, five places; not built, not tried): the silence of a try that came no further than the one before
is added up and ends at the same 30 s, and is forgotten as soon as a new byte comes.

Not run: a slow line in the desktop app; a line that drips on without an end, tried in Node alone.
