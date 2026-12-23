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

The rest of the start and of the loading pictures is as it was in this version: the models, Twinsen's own, the kits, the
geometry bake, the graphics programs. Section 5 is about those.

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

## 5. The full version (`local/loadlimit-2312`, for a version of its own)

The same limit for everything a loading picture waits for. The transfers are read piece by piece, so it counts from the last
piece that came: with nothing at all for 8 s (a kit 30 s) he gets in with what is there, and the rest follows, a person's model
as POLY-RETRY's late ones do. The start waits without that limit for the list of the models and for Twinsen's own alone, says
the seconds from ten on, and offers Retry after 25 s of nothing. Its results come here when it has run.
