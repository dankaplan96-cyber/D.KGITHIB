# DUB-ALL: the whole game dubbed in English (30.11)

The user, 30.11: "Twinsen talked to the Dino-Fly at the start of the game and it is still gibberish. Make sure the
WHOLE game is really dubbed in English! And remove the Classic voices: keep only English and gibberish, and give the
gibberish a name that fits the LBA world."

Evidence labels: **Source only**, **Automated runtime only (SwiftShader, headless Chromium)**, **Rendered, not
auditioned**. Nobody here can listen, so nothing below says how a voice sounds.

## Why the Dino-Fly was gibberish

`tools/voices/dub.mjs` collected lines only from the story files in its `CHAPTERS` table and `dub-lines.json`. Two
gaps:

1. **Side files were never scanned.** Every module outside `CHAPTERS` (side quests, residents, shops, keys and clover,
   the waves, the hostel, the sewers, Kesh, the ferry, the overhead remarks ...) was invisible to the tool.
2. **Text outside `src/game/text` was never read.** `dinofly.js` adds its own lines with `Object.assign(STR.en, {...})`.
   The tool only imported `src/game/text/*.js`, so `df_hi` and `df_rest` were not even in its copy of the text.

The game looks a line up by speaker and exact English words (`voice.js dubKey`), so a line with no file falls back to
the babble.

## What changed in the tool

- `text()` also reads every `Object.assign(STR.en, {...})` literal in any other source file (only `dinofly.js` today).
- `tools/voices/dub-all.mjs` `sideScan()` reads **every** source file under `src/` and sorts every English key it uses:
  - **resolved**: a speaker with a voice. Besides the existing pairs and `say('n_id', t('key'))`, it follows a file's
    own helpers (`look(key)`, `say1(npc, key)`, `one('zoe', key)`, `this.say(key, vars, done, who)`, `c([...])` inside a
    `switch (id) { case 'arthur': ...}`), keys built from a prefix of two words (`'ct_feel_' + x`), and a one-word prefix
    only when every use of it agrees;
  - **unvoiced**: said with no speaker (`say('', ...)`, the narrator) or shown as interface text (toasts, objectives,
    prompts, labels, journal lines);
  - **unresolved**: the speaker is decided at run time. The runtime hook below covers these.
- `dub.mjs sideLines()` adds the resolved side lines to `collect()` whenever every chapter is asked for, plus:
  - residents' own keys: `rs_<id>_<state>` (`citizens.js`) and `ip_<id>_<state>` (`islandpeople.js`) are that id's;
  - an `of:` table (`isleslife.js` `INDOOR`: `il_ulla` is Ulla's);
  - a talk method dispatched by the npc's id (`if (id === 'il_jaspa') return this.jaspaTalk(npc)`): the lines its
    helpers say as the npc (`after(npc, keys)`, `say1(npc, key)`) are that id's (`depth.js`, `wave5.js`);
  - a key that holds the speaker's id, for a helper that speaks as the npc (`lf_oshra_tea`);
  - `SIDE_RULES`: the ferry's crew speak by their `NAME` map (Oshra as `n_oshra`), and the deep crew, Baldino and Vesk
    underground in `deeplife.js`;
  - the island homes' looks (`ihomes.js`): `ih_<room>` with its states, and `ihk_<piece>`, are Twinsen's. A shut
    door's line is narration.
  - The town's bubbles (`townbusy.js` `say()`: `ro_`, `rb_`, `rf_`, `rp_`) are text only, so they are not collected.
- Each side line gets a chapter (`ch`) for its pack: the key's own ending (`_evac`, `_home`, `_dry` ...), else its
  file's first chapter (`SIDE_CH`). The chapter's packs are fetched ahead while it is played.
- Each side line gets a **tier** for the order of rendering: 0 the first two chapters, 1 the side quests and systems,
  2 the residents' chatter, 3 places behind a URL switch that is off by default (`?principal68=1`, `?bu70=new`).
  `dub --tier n` renders up to that tier.
- `dub.mjs audit [--before <manifest>] [--json <file>]` prints the tables of this document.
- `pack.mjs --relayout <group>` lays a group's packs out again in play order. `PLAY_FILES.well` now includes
  `dinofly.js`, and a `dub-lines.json` line ranks with the play file that names its key.
- `dub-lines.json` lines may carry `pending`: found and cast, waiting for credits. `tests/dub-170.mjs` check 0 lists
  them and does not fail on them.
- **Stage directions** stay Twinsunian. A side line wholly in parentheses under someone other than Twinsen or Zoé
  thinking aloud ("(A deep, happy rumble. He nudges Twinsen's hand with his snout.)") is not words to say. The game
  voices it as an aside in the babble today, and it keeps doing so. Twinsen's and Zoé's thoughts in parentheses are
  dubbed, as the earlier passes did.

## The runtime hook

`voice.js` keeps a debug record, off by default: with `window.__undubbed` set to an array, each line a speaker says in
the English style with no file is pushed once (`babble`, `call` for an overhead call that is only read, `early` when
the manifest was not in yet). `tests/lib/boot.mjs` with `UNDUBBED=<file>` turns it on for any suite and writes each
entry as a JSON line. `tools/voices/dub-heard.mjs <files> [--write]` sorts them against the manifest and the static
collection, and writes the lines only the runtime found into `dub-lines.json`.

## Result

Commits on the worktree branch, from `a443fbc4`. Evidence: the counts are **Source only** (the tool's static
collection) plus **Automated runtime only** (the sweeps). The files are **Rendered, not auditioned**.

| | Lines | Characters |
|---|---|---|
| Collected before this pass (the chapters and `dub-lines.json`) | 2,376 | 175,387 |
| Collected now (every source file) | 3,907 | 285,905 |
| Dubbed before | 2,376 | 175,387 |
| **Dubbed now** | **3,890** | **284,476** |
| Not dubbed: found, cast, waiting for credits (`dub-lines.json` `pending`) | 17 | 1,429 |

- **1,514 new files**: 62.0 MB at `mp3_44100_64`, 128.5 minutes of speech. 1,572 were rendered; 58 were removed (below).
- **Packs**: 44 → 61 files, 108.3 → 170.4 MB. The largest is 4.0 MB. The artifact's own files stay far under 512.
- **Speakers**: 276 now say at least one line, against 104 in the third pass's check. **93 speakers** got a cast entry
  (the table below). No new paid voice was designed, and no new shared-library voice was used, so
  `THIRD-PARTY-NOTICES.txt` is unchanged.

By area (`dub.mjs audit`; "chapters" includes `dub-lines.json`, where the 37 lines found last were added):

| Area | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |
|---|---|---|---|---|---|
| chapters | 2413 | 178004 | 2376 (175387) | 2396 (176575) | 17 (1429) |
| side tier 0 (chapters 1-2) | 458 | 31933 | 0 (0) | 458 (31933) | 0 (0) |
| side tier 1 (side quests and systems) | 726 | 52501 | 0 (0) | 726 (52501) | 0 (0) |
| side tier 2 (residents' chatter) | 262 | 19806 | 0 (0) | 262 (19806) | 0 (0) |
| side tier 3 (`?principal68`, `?bu70`, `?dinofly206` only) | 48 | 3661 | 0 (0) | 48 (3661) | 0 (0) |
| **all** | 3907 | 285905 | 2376 (175387) | 3890 (284476) | 17 (1429) |

### By source file

| Source file | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |
|---|---|---|---|---|---|
| `(dub-lines.json: runtime-found lines)` | 728 | 50406 | 691 (47789) | 711 (48977) | 17 (1429) |
| `story/islandpeople.js` | 200 | 15811 | 0 (0) | 200 (15811) | 0 (0) |
| `story/citizens.js` | 197 | 14430 | 0 (0) | 197 (14430) | 0 (0) |
| `(chapter idle lines)` | 137 | 11129 | 137 (11129) | 137 (11129) | 0 (0) |
| `ihomes.js` | 143 | 10414 | 0 (0) | 143 (10414) | 0 (0) |
| `story/chapter1.js` | 115 | 10405 | 115 (10405) | 115 (10405) | 0 (0) |
| `story/ballastra.js` | 141 | 8979 | 141 (8979) | 141 (8979) | 0 (0) |
| `story/zeelift.js` | 110 | 8429 | 110 (8429) | 110 (8429) | 0 (0) |
| `story/depth.js` | 118 | 8365 | 0 (0) | 118 (8365) | 0 (0) |
| `story/balances.js` | 136 | 8170 | 136 (8170) | 136 (8170) | 0 (0) |
| `story/dig.js` | 80 | 6847 | 80 (6847) | 80 (6847) | 0 (0) |
| `story/chapter2.js` | 80 | 6818 | 80 (6818) | 80 (6818) | 0 (0) |
| `story/liftbelow.js` | 74 | 6665 | 0 (0) | 74 (6665) | 0 (0) |
| `story/network.js` | 63 | 6118 | 63 (6118) | 63 (6118) | 0 (0) |
| `story/prologue.js` | 97 | 5721 | 97 (5721) | 97 (5721) | 0 (0) |
| `story/council.js` | 55 | 5506 | 55 (5506) | 55 (5506) | 0 (0) |
| `story/evacuation.js` | 50 | 4962 | 50 (4962) | 50 (4962) | 0 (0) |
| `story/wave4.js` | 64 | 4477 | 4 (274) | 64 (4477) | 0 (0) |
| `story/steam.js` | 49 | 4053 | 49 (4053) | 49 (4053) | 0 (0) |
| `story/throttle.js` | 70 | 4009 | 70 (4009) | 70 (4009) | 0 (0) |
| `story/chapter3.js` | 50 | 3880 | 50 (3880) | 50 (3880) | 0 (0) |
| `story/observatory.js` | 53 | 3796 | 53 (3796) | 53 (3796) | 0 (0) |
| `story/cnline.js` | 37 | 3700 | 37 (3700) | 37 (3700) | 0 (0) |
| `story/digtest.js` | 50 | 3224 | 50 (3224) | 50 (3224) | 0 (0) |
| `story/quietchannel.js` | 44 | 3220 | 0 (0) | 44 (3220) | 0 (0) |
| `story/laneline.js` | 44 | 3045 | 44 (3045) | 44 (3045) | 0 (0) |
| `story/ferry.js` | 46 | 3033 | 0 (0) | 46 (3033) | 0 (0) |
| `story/pass.js` | 35 | 2839 | 35 (2839) | 35 (2839) | 0 (0) |
| `story/netline.js` | 36 | 2814 | 36 (2814) | 36 (2814) | 0 (0) |
| `story/wave7.js` | 43 | 2803 | 0 (0) | 43 (2803) | 0 (0) |
| `story/offwall.js` | 50 | 2716 | 0 (0) | 50 (2716) | 0 (0) |
| `story/answer.js` | 37 | 2695 | 37 (2695) | 37 (2695) | 0 (0) |
| `story/pumpline.js` | 35 | 2684 | 35 (2684) | 35 (2684) | 0 (0) |
| `story/yearslate.js` | 34 | 2621 | 0 (0) | 34 (2621) | 0 (0) |
| `story/francos.js` | 35 | 2526 | 0 (0) | 35 (2526) | 0 (0) |
| `story/wave5.js` | 36 | 2468 | 0 (0) | 36 (2468) | 0 (0) |
| `story/sewers.js` | 37 | 2271 | 0 (0) | 37 (2271) | 0 (0) |
| `story/arsenal.js` | 30 | 2187 | 0 (0) | 30 (2187) | 0 (0) |
| `story/kit2b.js` | 32 | 2072 | 0 (0) | 32 (2072) | 0 (0) |
| `story/p68.js` | 25 | 2012 | 0 (0) | 25 (2012) | 0 (0) |
| `story/wave8.js` | 23 | 1962 | 0 (0) | 23 (1962) | 0 (0) |
| `story/life.js` | 37 | 1875 | 0 (0) | 37 (1875) | 0 (0) |
| `story/isleslife.js` | 22 | 1774 | 0 (0) | 22 (1774) | 0 (0) |
| `story/passline.js` | 23 | 1696 | 23 (1696) | 23 (1696) | 0 (0) |
| `story/kesh.js` | 29 | 1631 | 0 (0) | 29 (1631) | 0 (0) |
| `story/purposes.js` | 22 | 1626 | 0 (0) | 22 (1626) | 0 (0) |
| `story/kit2.js` | 20 | 1435 | 0 (0) | 20 (1435) | 0 (0) |
| `story/hostel.js` | 16 | 1387 | 0 (0) | 16 (1387) | 0 (0) |
| `story/workshop.js` | 21 | 1289 | 0 (0) | 21 (1289) | 0 (0) |
| `story/hamlife.js` | 14 | 1235 | 0 (0) | 14 (1235) | 0 (0) |
| `story/npcs179.js` | 17 | 1226 | 0 (0) | 17 (1226) | 0 (0) |
| `story/bu70.js` | 16 | 1170 | 0 (0) | 16 (1170) | 0 (0) |
| `story/hometap.js` | 17 | 1160 | 17 (1160) | 17 (1160) | 0 (0) |
| `story/zeelife.js` | 17 | 1078 | 17 (1078) | 17 (1078) | 0 (0) |
| `story/keysclover.js` | 15 | 1036 | 0 (0) | 15 (1036) | 0 (0) |
| `story/relays.js` | 9 | 626 | 9 (626) | 9 (626) | 0 (0) |
| `story/opening.js` | 17 | 612 | 17 (612) | 17 (612) | 0 (0) |
| `story/epilogue.js` | 8 | 582 | 8 (582) | 8 (582) | 0 (0) |
| `story/deeplife.js` | 6 | 494 | 0 (0) | 6 (494) | 0 (0) |
| `story/depotwatch.js` | 10 | 488 | 10 (488) | 10 (488) | 0 (0) |
| `story/dinofly206.js` | 7 | 479 | 0 (0) | 7 (479) | 0 (0) |
| `story/oneplace.js` | 10 | 431 | 0 (0) | 10 (431) | 0 (0) |
| `story/well71.js` | 5 | 400 | 5 (400) | 5 (400) | 0 (0) |
| `story/openingsteps.js` | 5 | 355 | 5 (355) | 5 (355) | 0 (0) |
| `story/desertlife.js` | 4 | 253 | 0 (0) | 4 (253) | 0 (0) |
| `story/shops.js` | 4 | 251 | 0 (0) | 4 (251) | 0 (0) |
| `story/ventring.js` | 3 | 239 | 3 (239) | 3 (239) | 0 (0) |
| `src/main.js` | 3 | 222 | 0 (0) | 3 (222) | 0 (0) |
| `story/millhoist.js` | 4 | 205 | 4 (205) | 4 (205) | 0 (0) |
| `story/islands.js` | 1 | 120 | 0 (0) | 1 (120) | 0 (0) |
| `dinofly.js` | 2 | 119 | 0 (0) | 2 (119) | 0 (0) |
| `story/vehicles2.js` | 1 | 69 | 0 (0) | 1 (69) | 0 (0) |
| `story/ending.js` | 3 | 60 | 3 (60) | 3 (60) | 0 (0) |

### By speaker

<details><summary>276 speakers</summary>

| Speaker | Lines | Characters | Dubbed before | Dubbed now | Not dubbed |
|---|---|---|---|---|---|
| hero | 1101 | 73262 | 503 (32403) | 1101 (73262) | 0 (0) |
| baldino | 110 | 12248 | 84 (9887) | 107 (11836) | 3 (412) |
| zoe | 145 | 10728 | 141 (10585) | 145 (10728) | 0 (0) |
| arthur | 95 | 6154 | 62 (4337) | 95 (6154) | 0 (0) |
| vesk | 63 | 5981 | 62 (5956) | 63 (5981) | 0 (0) |
| ilka | 51 | 5012 | 43 (4447) | 48 (4779) | 3 (233) |
| mira | 51 | 4278 | 51 (4278) | 51 (4278) | 0 (0) |
| zl_kell | 48 | 3934 | 48 (3934) | 48 (3934) | 0 (0) |
| tessa | 51 | 3613 | 51 (3613) | 51 (3613) | 0 (0) |
| dallan | 50 | 3308 | 45 (3129) | 50 (3308) | 0 (0) |
| oku | 31 | 2707 | 31 (2707) | 31 (2707) | 0 (0) |
| doran | 34 | 2664 | 34 (2664) | 34 (2664) | 0 (0) |
| yorna | 30 | 2626 | 26 (2366) | 30 (2626) | 0 (0) |
| gilbert | 39 | 2580 | 39 (2580) | 39 (2580) | 0 (0) |
| ow_tali | 48 | 2500 | 4 (148) | 48 (2500) | 0 (0) |
| bl_wenna | 41 | 2487 | 41 (2487) | 41 (2487) | 0 (0) |
| hesk | 25 | 2009 | 24 (1940) | 25 (2009) | 0 (0) |
| keeper | 25 | 1960 | 25 (1960) | 25 (1960) | 0 (0) |
| zl_irsa | 21 | 1927 | 21 (1927) | 21 (1927) | 0 (0) |
| dtrader | 26 | 1926 | 12 (968) | 26 (1926) | 0 (0) |
| bersimon | 21 | 1889 | 12 (1114) | 21 (1889) | 0 (0) |
| pim | 26 | 1831 | 21 (1363) | 26 (1831) | 0 (0) |
| qc_matto | 24 | 1826 | 0 (0) | 24 (1826) | 0 (0) |
| tarra | 21 | 1786 | 21 (1786) | 21 (1786) | 0 (0) |
| pippa | 20 | 1783 | 17 (1484) | 20 (1783) | 0 (0) |
| xil | 19 | 1737 | 19 (1737) | 19 (1737) | 0 (0) |
| zo_gant | 20 | 1731 | 0 (0) | 20 (1731) | 0 (0) |
| bram | 25 | 1684 | 15 (1102) | 25 (1684) | 0 (0) |
| lf_ossel | 25 | 1622 | 7 (509) | 25 (1622) | 0 (0) |
| weaver | 24 | 1621 | 7 (472) | 24 (1621) | 0 (0) |
| nara | 18 | 1579 | 14 (1254) | 18 (1579) | 0 (0) |
| tim | 24 | 1577 | 22 (1400) | 24 (1577) | 0 (0) |
| zmole2 | 19 | 1561 | 17 (1325) | 19 (1561) | 0 (0) |
| odile | 18 | 1558 | 7 (562) | 18 (1558) | 0 (0) |
| cs_corla | 14 | 1479 | 14 (1479) | 14 (1479) | 0 (0) |
| ot_boss | 18 | 1418 | 0 (0) | 18 (1418) | 0 (0) |
| nell | 19 | 1384 | 9 (723) | 17 (1254) | 2 (130) |
| zl_brel | 24 | 1382 | 24 (1382) | 24 (1382) | 0 (0) |
| lulu | 26 | 1314 | 21 (1056) | 26 (1314) | 0 (0) |
| oren | 26 | 1302 | 26 (1302) | 26 (1302) | 0 (0) |
| bl_fennick | 15 | 1244 | 15 (1244) | 15 (1244) | 0 (0) |
| w4_raph | 15 | 1230 | 7 (488) | 15 (1230) | 0 (0) |
| ztri1 | 17 | 1214 | 9 (573) | 17 (1214) | 0 (0) |
| tyl_ysel | 17 | 1198 | 0 (0) | 17 (1198) | 0 (0) |
| sendell | 15 | 1145 | 14 (1086) | 15 (1145) | 0 (0) |
| kn_mother | 13 | 1057 | 0 (0) | 13 (1057) | 0 (0) |
| zmole1 | 14 | 1052 | 11 (798) | 14 (1052) | 0 (0) |
| osk | 13 | 1048 | 0 (0) | 13 (1048) | 0 (0) |
| zr_fennick | 13 | 1043 | 8 (529) | 13 (1043) | 0 (0) |
| bl_mags | 16 | 1021 | 16 (1021) | 16 (1021) | 0 (0) |
| bashir | 12 | 1004 | 9 (820) | 12 (1004) | 0 (0) |
| councilC | 14 | 993 | 14 (993) | 14 (993) | 0 (0) |
| chair | 9 | 967 | 9 (967) | 9 (967) | 0 (0) |
| il_jaspa | 12 | 965 | 0 (0) | 11 (839) | 1 (126) |
| zbee1 | 14 | 952 | 14 (952) | 14 (952) | 0 (0) |
| brix | 17 | 906 | 9 (540) | 17 (906) | 0 (0) |
| luc | 10 | 904 | 0 (0) | 10 (904) | 0 (0) |
| magus | 9 | 895 | 7 (698) | 9 (895) | 0 (0) |
| kn_quill | 9 | 892 | 0 (0) | 9 (892) | 0 (0) |
| guard | 15 | 875 | 15 (875) | 15 (875) | 0 (0) |
| ld_op | 9 | 875 | 0 (0) | 9 (875) | 0 (0) |
| bl_corvin | 16 | 866 | 16 (866) | 16 (866) | 0 (0) |
| dp_tolli | 11 | 861 | 2 (154) | 11 (861) | 0 (0) |
| ama | 10 | 859 | 3 (289) | 10 (859) | 0 (0) |
| lhar1 | 11 | 836 | 10 (750) | 11 (836) | 0 (0) |
| missbloop | 11 | 829 | 10 (761) | 11 (829) | 0 (0) |
| fr_mott | 10 | 810 | 0 (0) | 10 (810) | 0 (0) |
| safi | 10 | 785 | 9 (724) | 10 (785) | 0 (0) |
| gleb | 10 | 772 | 10 (772) | 10 (772) | 0 (0) |
| keraooc | 10 | 758 | 5 (461) | 10 (758) | 0 (0) |
| bl_odra | 13 | 756 | 13 (756) | 13 (756) | 0 (0) |
| bl_garrow | 12 | 755 | 12 (755) | 12 (755) | 0 (0) |
| bu_dunya | 10 | 754 | 6 (473) | 10 (754) | 0 (0) |
| dkid | 11 | 732 | 8 (614) | 11 (732) | 0 (0) |
| marl | 9 | 729 | 3 (301) | 9 (729) | 0 (0) |
| tibbo | 9 | 722 | 8 (671) | 9 (722) | 0 (0) |
| zr_oma | 10 | 720 | 9 (618) | 10 (720) | 0 (0) |
| tamu | 10 | 717 | 9 (629) | 10 (717) | 0 (0) |
| or_pell | 11 | 711 | 0 (0) | 11 (711) | 0 (0) |
| hl_monk | 8 | 710 | 0 (0) | 3 (254) | 5 (456) |
| hedda | 11 | 709 | 6 (329) | 11 (709) | 0 (0) |
| velo | 8 | 709 | 0 (0) | 8 (709) | 0 (0) |
| bern | 8 | 707 | 2 (171) | 8 (707) | 0 (0) |
| oni | 9 | 700 | 4 (334) | 9 (700) | 0 (0) |
| amos | 10 | 683 | 4 (279) | 10 (683) | 0 (0) |
| hs_worker2 | 8 | 645 | 1 (76) | 8 (645) | 0 (0) |
| ot_ulla | 8 | 645 | 0 (0) | 8 (645) | 0 (0) |
| clerk | 7 | 636 | 7 (636) | 7 (636) | 0 (0) |
| pf_foreman | 7 | 631 | 0 (0) | 7 (631) | 0 (0) |
| worker | 10 | 623 | 10 (623) | 10 (623) | 0 (0) |
| fosse | 8 | 621 | 5 (403) | 8 (621) | 0 (0) |
| sefa | 6 | 621 | 6 (621) | 6 (621) | 0 (0) |
| felix | 8 | 613 | 7 (554) | 8 (613) | 0 (0) |
| zr_yarra | 8 | 609 | 8 (609) | 8 (609) | 0 (0) |
| tavi | 8 | 605 | 0 (0) | 8 (605) | 0 (0) |
| kn_kid | 8 | 604 | 0 (0) | 8 (604) | 0 (0) |
| oshra | 9 | 602 | 4 (319) | 9 (602) | 0 (0) |
| maro | 8 | 592 | 6 (431) | 8 (592) | 0 (0) |
| p68_merrow | 7 | 589 | 0 (0) | 7 (589) | 0 (0) |
| bl_halden | 8 | 586 | 8 (586) | 8 (586) | 0 (0) |
| pell | 8 | 586 | 0 (0) | 8 (586) | 0 (0) |
| p68_hessa | 7 | 582 | 0 (0) | 7 (582) | 0 (0) |
| ot_tanek | 7 | 576 | 0 (0) | 7 (576) | 0 (0) |
| pf_chaplain | 6 | 558 | 0 (0) | 6 (558) | 0 (0) |
| ld_crane | 6 | 557 | 0 (0) | 6 (557) | 0 (0) |
| mrbazoo | 8 | 555 | 0 (0) | 8 (555) | 0 (0) |
| ferdi | 7 | 539 | 2 (156) | 7 (539) | 0 (0) |
| tilde | 8 | 537 | 6 (392) | 8 (537) | 0 (0) |
| sphero2 | 5 | 535 | 5 (535) | 5 (535) | 0 (0) |
| zed | 7 | 535 | 5 (394) | 7 (535) | 0 (0) |
| zo_marl | 5 | 535 | 0 (0) | 5 (535) | 0 (0) |
| oda | 7 | 533 | 5 (385) | 7 (533) | 0 (0) |
| gurt | 7 | 519 | 7 (519) | 7 (519) | 0 (0) |
| pask | 7 | 515 | 0 (0) | 7 (515) | 0 (0) |
| zr_tuppa | 7 | 505 | 7 (505) | 7 (505) | 0 (0) |
| fenn | 6 | 504 | 0 (0) | 6 (504) | 0 (0) |
| marda | 7 | 503 | 6 (420) | 7 (503) | 0 (0) |
| cs_teacher | 6 | 500 | 0 (0) | 6 (500) | 0 (0) |
| joe | 5 | 496 | 5 (496) | 5 (496) | 0 (0) |
| bl_quill | 8 | 495 | 8 (495) | 8 (495) | 0 (0) |
| garrick | 7 | 491 | 5 (348) | 7 (491) | 0 (0) |
| tobb | 7 | 483 | 6 (419) | 7 (483) | 0 (0) |
| johnny | 6 | 482 | 0 (0) | 6 (482) | 0 (0) |
| zr_brask | 7 | 480 | 7 (480) | 7 (480) | 0 (0) |
| ot_clerk | 5 | 478 | 0 (0) | 5 (478) | 0 (0) |
| pharmacist | 7 | 477 | 0 (0) | 7 (477) | 0 (0) |
| rollo | 7 | 472 | 0 (0) | 7 (472) | 0 (0) |
| pf_vill1 | 6 | 470 | 0 (0) | 6 (470) | 0 (0) |
| zh_wenna | 6 | 469 | 4 (252) | 6 (469) | 0 (0) |
| lomba | 7 | 462 | 0 (0) | 7 (462) | 0 (0) |
| ug_gauge | 6 | 449 | 0 (0) | 6 (449) | 0 (0) |
| kn_fisher | 5 | 445 | 0 (0) | 5 (445) | 0 (0) |
| oldtim | 6 | 444 | 5 (369) | 6 (444) | 0 (0) |
| rhun | 6 | 443 | 6 (443) | 6 (443) | 0 (0) |
| lh_kid1 | 6 | 442 | 6 (442) | 6 (442) | 0 (0) |
| lh_bero | 6 | 432 | 3 (213) | 6 (432) | 0 (0) |
| ot_keep | 5 | 431 | 0 (0) | 5 (431) | 0 (0) |
| bl_hobb | 7 | 429 | 7 (429) | 7 (429) | 0 (0) |
| ume | 7 | 424 | 6 (358) | 7 (424) | 0 (0) |
| lh_tam | 7 | 424 | 6 (369) | 7 (424) | 0 (0) |
| ce_steward | 5 | 413 | 0 (0) | 5 (413) | 0 (0) |
| ot_sweep | 5 | 406 | 0 (0) | 5 (406) | 0 (0) |
| ot_guest | 5 | 406 | 0 (0) | 5 (406) | 0 (0) |
| bu_tobi | 8 | 404 | 4 (246) | 8 (404) | 0 (0) |
| kn_nets | 5 | 398 | 0 (0) | 5 (398) | 0 (0) |
| ztri2 | 5 | 396 | 5 (396) | 5 (396) | 0 (0) |
| kroptman | 5 | 393 | 5 (393) | 5 (393) | 0 (0) |
| wiseman | 6 | 390 | 6 (390) | 6 (390) | 0 (0) |
| sanna | 5 | 376 | 0 (0) | 5 (376) | 0 (0) |
| bu_vera | 4 | 376 | 0 (0) | 4 (376) | 0 (0) |
| p68_guard | 5 | 363 | 0 (0) | 5 (363) | 0 (0) |
| hobb | 5 | 361 | 0 (0) | 5 (361) | 0 (0) |
| lh_mira | 5 | 358 | 4 (301) | 5 (358) | 0 (0) |
| lh_sana | 5 | 358 | 3 (218) | 5 (358) | 0 (0) |
| ug_foreman | 4 | 358 | 0 (0) | 4 (358) | 0 (0) |
| lh_old | 5 | 356 | 5 (356) | 5 (356) | 0 (0) |
| bu_odo | 4 | 355 | 0 (0) | 4 (355) | 0 (0) |
| sphero1 | 4 | 354 | 4 (354) | 4 (354) | 0 (0) |
| lh_grum | 6 | 352 | 5 (282) | 6 (352) | 0 (0) |
| dg_haul | 5 | 346 | 5 (346) | 5 (346) | 0 (0) |
| leone | 5 | 346 | 4 (268) | 5 (346) | 0 (0) |
| dot | 6 | 345 | 5 (292) | 6 (345) | 0 (0) |
| zp_tosk | 5 | 344 | 5 (344) | 5 (344) | 0 (0) |
| kira | 4 | 344 | 4 (344) | 4 (344) | 0 (0) |
| lh_kid2 | 6 | 343 | 6 (343) | 6 (343) | 0 (0) |
| p68_lock | 4 | 341 | 0 (0) | 4 (341) | 0 (0) |
| pico | 6 | 331 | 5 (280) | 6 (331) | 0 (0) |
| dov | 4 | 328 | 4 (328) | 4 (328) | 0 (0) |
| bl_dunn | 8 | 328 | 8 (328) | 8 (328) | 0 (0) |
| ow_oumi | 4 | 328 | 0 (0) | 4 (328) | 0 (0) |
| mb_astrid | 4 | 328 | 0 (0) | 4 (328) | 0 (0) |
| ow_mason | 4 | 327 | 0 (0) | 4 (327) | 0 (0) |
| ines | 4 | 324 | 0 (0) | 4 (324) | 0 (0) |
| ow_kid | 4 | 324 | 0 (0) | 4 (324) | 0 (0) |
| zp_vrell | 4 | 323 | 2 (151) | 4 (323) | 0 (0) |
| anatole | 5 | 319 | 5 (319) | 5 (319) | 0 (0) |
| fr_pella | 5 | 319 | 0 (0) | 4 (295) | 1 (24) |
| ressa | 4 | 318 | 0 (0) | 4 (318) | 0 (0) |
| ce_lanterns | 5 | 318 | 0 (0) | 5 (318) | 0 (0) |
| dp_guard | 4 | 317 | 4 (317) | 4 (317) | 0 (0) |
| tabata | 4 | 316 | 4 (316) | 4 (316) | 0 (0) |
| ce_dancer1 | 4 | 315 | 0 (0) | 4 (315) | 0 (0) |
| dg_porter | 5 | 314 | 5 (314) | 5 (314) | 0 (0) |
| ld_load2 | 4 | 314 | 0 (0) | 4 (314) | 0 (0) |
| wim | 4 | 309 | 0 (0) | 4 (309) | 0 (0) |
| carlo | 5 | 308 | 5 (308) | 5 (308) | 0 (0) |
| or_pick1 | 4 | 308 | 0 (0) | 4 (308) | 0 (0) |
| bl_ferro | 5 | 301 | 5 (301) | 5 (301) | 0 (0) |
| zo_explorer | 3 | 301 | 0 (0) | 3 (301) | 0 (0) |
| fr_gubb | 5 | 299 | 0 (0) | 4 (275) | 1 (24) |
| ot_porter | 4 | 295 | 0 (0) | 4 (295) | 0 (0) |
| ollo | 4 | 291 | 0 (0) | 4 (291) | 0 (0) |
| dg_surv | 4 | 290 | 4 (290) | 4 (290) | 0 (0) |
| mb_tend1 | 4 | 288 | 0 (0) | 4 (288) | 0 (0) |
| gunda | 4 | 287 | 4 (287) | 4 (287) | 0 (0) |
| ilo | 4 | 286 | 4 (286) | 4 (286) | 0 (0) |
| dw_guard | 7 | 285 | 7 (285) | 7 (285) | 0 (0) |
| pf_miner1 | 4 | 285 | 0 (0) | 4 (285) | 0 (0) |
| zr_rezz | 4 | 284 | 4 (284) | 4 (284) | 0 (0) |
| dg_clerk | 4 | 283 | 4 (283) | 4 (283) | 0 (0) |
| or_carter | 4 | 281 | 0 (0) | 4 (281) | 0 (0) |
| dg_cook | 5 | 280 | 4 (254) | 5 (280) | 0 (0) |
| ennu | 4 | 271 | 4 (271) | 4 (271) | 0 (0) |
| aven | 4 | 270 | 3 (215) | 4 (270) | 0 (0) |
| zh_lissa | 4 | 265 | 2 (180) | 4 (265) | 0 (0) |
| lhar2 | 4 | 264 | 4 (264) | 4 (264) | 0 (0) |
| mb_tend2 | 3 | 261 | 0 (0) | 3 (261) | 0 (0) |
| mb_flier | 3 | 261 | 0 (0) | 3 (261) | 0 (0) |
| kip | 4 | 259 | 0 (0) | 4 (259) | 0 (0) |
| dg_mech | 4 | 253 | 3 (228) | 4 (253) | 0 (0) |
| zp_maun | 3 | 243 | 0 (0) | 3 (243) | 0 (0) |
| fr_tuffo | 6 | 239 | 0 (0) | 5 (215) | 1 (24) |
| dg_rod | 3 | 237 | 3 (237) | 3 (237) | 0 (0) |
| pema | 4 | 234 | 3 (205) | 4 (234) | 0 (0) |
| ug_carrier | 3 | 229 | 0 (0) | 3 (229) | 0 (0) |
| zo_singer | 3 | 226 | 0 (0) | 3 (226) | 0 (0) |
| pf_miner2 | 3 | 224 | 0 (0) | 3 (224) | 0 (0) |
| bibi | 3 | 223 | 3 (223) | 3 (223) | 0 (0) |
| dg_dig | 3 | 220 | 3 (220) | 3 (220) | 0 (0) |
| zbee2 | 3 | 218 | 3 (218) | 3 (218) | 0 (0) |
| ld_load1 | 3 | 218 | 0 (0) | 3 (218) | 0 (0) |
| ug_fitter | 3 | 218 | 0 (0) | 3 (218) | 0 (0) |
| zc_courier | 3 | 217 | 3 (217) | 3 (217) | 0 (0) |
| zo_tull | 3 | 214 | 0 (0) | 3 (214) | 0 (0) |
| cs_mina | 3 | 206 | 0 (0) | 3 (206) | 0 (0) |
| bl_brin | 4 | 205 | 4 (205) | 4 (205) | 0 (0) |
| dp_sala | 2 | 203 | 2 (203) | 2 (203) | 0 (0) |
| cs_pim | 3 | 198 | 0 (0) | 3 (198) | 0 (0) |
| cs_rosa | 3 | 197 | 0 (0) | 3 (197) | 0 (0) |
| cs_teo | 3 | 191 | 0 (0) | 3 (191) | 0 (0) |
| farmer1 | 3 | 185 | 3 (185) | 3 (185) | 0 (0) |
| councilB | 3 | 182 | 3 (182) | 3 (182) | 0 (0) |
| lf_wick | 3 | 182 | 0 (0) | 3 (182) | 0 (0) |
| sc_pupa | 3 | 179 | 3 (179) | 3 (179) | 0 (0) |
| hs_foreman | 2 | 176 | 2 (176) | 2 (176) | 0 (0) |
| radio | 2 | 172 | 2 (172) | 2 (172) | 0 (0) |
| farmer2 | 3 | 172 | 3 (172) | 3 (172) | 0 (0) |
| bl_jory | 5 | 172 | 5 (172) | 5 (172) | 0 (0) |
| sc_pupb | 3 | 169 | 3 (169) | 3 (169) | 0 (0) |
| bl_ottie | 4 | 163 | 4 (163) | 4 (163) | 0 (0) |
| or_pick2 | 2 | 159 | 0 (0) | 2 (159) | 0 (0) |
| ow_sketch | 2 | 159 | 0 (0) | 2 (159) | 0 (0) |
| lhar3 | 3 | 157 | 3 (157) | 3 (157) | 0 (0) |
| esren | 2 | 156 | 2 (156) | 2 (156) | 0 (0) |
| zt_guard2 | 2 | 153 | 0 (0) | 2 (153) | 0 (0) |
| pf_vill2 | 2 | 150 | 0 (0) | 2 (150) | 0 (0) |
| sc_pupc | 2 | 147 | 2 (147) | 2 (147) | 0 (0) |
| sc_master | 2 | 145 | 2 (145) | 2 (145) | 0 (0) |
| ev_tobin | 6 | 144 | 6 (144) | 6 (144) | 0 (0) |
| archivist | 3 | 144 | 3 (144) | 3 (144) | 0 (0) |
| farmer3 | 3 | 143 | 3 (143) | 3 (143) | 0 (0) |
| up_wait | 2 | 143 | 2 (143) | 2 (143) | 0 (0) |
| kesa | 2 | 142 | 2 (142) | 2 (142) | 0 (0) |
| sc_in2 | 2 | 140 | 2 (140) | 2 (140) | 0 (0) |
| p68_lio | 2 | 137 | 0 (0) | 2 (137) | 0 (0) |
| zc_clerk | 2 | 136 | 2 (136) | 2 (136) | 0 (0) |
| zt_guard | 2 | 135 | 0 (0) | 2 (135) | 0 (0) |
| brin | 2 | 133 | 2 (133) | 2 (133) | 0 (0) |
| zc_guard | 2 | 133 | 2 (133) | 2 (133) | 0 (0) |
| zc_petit | 2 | 131 | 2 (131) | 2 (131) | 0 (0) |
| bl_sorrel | 3 | 123 | 3 (123) | 3 (123) | 0 (0) |
| bl_nuna | 4 | 122 | 4 (122) | 4 (122) | 0 (0) |
| sc_in1 | 2 | 118 | 2 (118) | 2 (118) | 0 (0) |
| zo_gantvoice | 1 | 118 | 0 (0) | 1 (118) | 0 (0) |
| ce_dancer2 | 2 | 118 | 0 (0) | 2 (118) | 0 (0) |
| hs_cook | 1 | 111 | 1 (111) | 1 (111) | 0 (0) |
| sc_in3 | 2 | 102 | 2 (102) | 2 (102) | 0 (0) |
| hs_worker1 | 1 | 93 | 1 (93) | 1 (93) | 0 (0) |
| up_clerk | 1 | 90 | 1 (90) | 1 (90) | 0 (0) |
| hs_worker3 | 1 | 86 | 1 (86) | 1 (86) | 0 (0) |
| up_esmer | 1 | 82 | 1 (82) | 1 (82) | 0 (0) |
| mb_bzzra | 1 | 81 | 0 (0) | 1 (81) | 0 (0) |
| hs_worker4 | 1 | 80 | 1 (80) | 1 (80) | 0 (0) |
| up_guard | 1 | 79 | 1 (79) | 1 (79) | 0 (0) |
| up_courier | 1 | 74 | 1 (74) | 1 (74) | 0 (0) |
| resident | 1 | 39 | 1 (39) | 1 (39) | 0 (0) |

</details>

## Characters used

- The account counter read **137,969** of 189,929 at the start, and **186,990** after the last render. The counter lags
  a few minutes behind, so it may still move by a few hundred.
- That is **49,021** charged for **111,408** characters sent, a rate of **0.44**. Twinsen's lines on `eleven_v4` cost the
  same as the rest.
- **About 2,940 are left**. The work stopped at the safety margin of about 3,000; the Dino-Fly's played flight (7 lines, added by the coordinator at the end) took it about 60 under.
- 2,489 characters (about 1,100 charged) went on 58 lines that were rendered and then removed (below).

| Tranche | Lines | Sent | Counter after |
|---|---|---|---|
| 1. chapters 1-2 side lines (the Dino-Fly, Citadel's residents, sewers, keys and clover, hostel ...) | 415 | 28,370 | 150,021 |
| 2. side quests, systems and residents' chatter | 845 | 59,742 | 176,293 |
| 3. the island homes' looks, the Hamalayi, npc-keyed helpers | 169 | 12,648 | 182,297 |
| 4. the last collected lines (Oshra, the deep crew, the switched places) | 61 | 4,556 | 184,305 |
| 5. lines said through a talk method dispatched by the npc's id | 55 | 4,425 | 186,257 |
| 6. 20 of the 37 lines found last | 20 | 1,188 | 186,779 |
| 7. the Dino-Fly's played flight (`?dinofly206=1`, merged at the end): Baldino's `df_bal_open`, `df_bal_1-3`, Twinsen's `df_tw_1`, `df_tw_land`, `df_tw_self` (`df_ready` is narration) | 7 | 479 | 186,990 |

## Not dubbed, and why

- **Waiting for credits: 17 lines, 1,429 characters** (about 650 charged at 0.44). They are collected and cast, and
  `node tools/voices/dub.mjs dub --key <file>` renders them as they are. They are listed in `dub-lines.json` with
  `pending`:
  - Brother Tenpa (`hl_monk`): `w5c_tenpa1`, `w5c_tenpa2`, `w5c_tenpa_after1`, `w5c_tenpa_after2`, `dx_way_tenpa_hint`;
  - Baldino: `p182_bal_tin`, `w5t_bal1`, `w5t_bal2`;
  - Ilka: `w5b_after`, `w5b_give1`, `w5b_give2`;
  - Nell: `w5n_hook1`, `w5n_hook2`;
  - Old Jaspa: `w5s_jaspa`;
  - Tuffo, Old Gubb and Pella: `fr_x_tomott` (one line, three voices).
- **Stage directions: 5 lines** stay Twinsunian, as the game already gives them: the Dino-Fly's `df_rumble`, `df_pet`
  and the three `df_again`. So Twinsen's two lines to the Dino-Fly are English, and the rumble between them is
  Twinsunian. **For the coordinator:** if the user wants the rumble heard as a sound instead, that is a sound effect,
  not a voice line.
- **A placeholder: 1 line.** Gleb's `gl_nudge` ("My notes say you're after this: {obj}"): its words change at run time.
- **A noise: 1 line.** Doran's snore (`pr_doran_snore`, the existing skip).
- **Text-only bubbles: 58 lines removed.** `townbusy.js` `say()` shows Maro and Tilde's overheard talk (`ro_`) and Doran
  at his rod (`rf_catch_`, `rf_miss`) over their heads, with no voice. They were rendered in tranche 2 by a rule of
  mine, then taken out of the collection, the manifest and the packs, because no voice speaks them. The bumps (`rb_`)
  and the children's play (`townplay.js` `rp_`) are the same kind of bubble and were never rendered.
- **Unresolved: the speaker is decided at run time** (a key built from data, an npc's own name). This is the honest
  gap.
  - In files that give lines to speakers: **1,053 keys, 60,063 characters**. By the call they stand in, about 691 keys
    (28,185 characters) are interface text: objectives, toasts, journal lines, menu options and prompts.
  - About 540 keys (33,505 characters) are a mix of three kinds:
    - signs and narration in parentheses;
    - residents' lines whose speaker the scan could not tie, for example wave8's thank-yous (`w8t_<id>`), the ferry
      crowd (`lf_s_`), Bzzra's wait line, Old Brix's `om_brix_here3`, and the Ulla remark in keys and clover;
    - Twinsen's looks that a one-word prefix covers with disagreeing uses (`isleslife.js` `il_`).

    How much of this is spoken is **not verified**. The runtime sweep heard none of it without a file, because it
    comes from states the sweep does not reach (after a quest, a later visit).
  - About 29 keys (2,611 characters) are conversation lines whose speaker is held in a variable. They are mostly
    narration in parentheses (`bh_`, `wk_`, `nwb_`, `c3_help_narr`).
  - In files that only show words (inventory, HUD, map, tutorial panel, chapter cards): 804 keys, 26,379
    characters. These are never voiced.
- **Said with no speaker**: 270 keys, 8,647 characters. These are narration (`say('', ...)`) and interface. The game
  gives them no voice.

| Unresolved, in files that give lines to speakers (the runtime hook covers what is heard) | Keys | Characters |
|---|---|---|
| `story/balances.js` | 93 | 6636 |
| `src/main.js` | 178 | 6018 |
| `story/wave8.js` | 76 | 4804 |
| `story/desertlife.js` | 39 | 3686 |
| `townbusy.js` | 68 | 2789 |
| `story/depth.js` | 41 | 2723 |
| `story/ferry.js` | 35 | 2598 |
| `story/chapter3.js` | 28 | 2496 |
| `story/isleslife.js` | 30 | 2281 |
| `story/arsenal.js` | 31 | 1819 |
| `story/answer.js` | 20 | 1754 |
| `story/deeplife.js` | 17 | 1440 |
| `story/life.js` | 20 | 1358 |
| `story/keysclover.js` | 14 | 1258 |
| `story/shops.js` | 31 | 1205 |
| `story/oneplace.js` | 21 | 1177 |
| `story/wave7.js` | 34 | 1058 |
| `story/wave5.js` | 24 | 1013 |
| `story/kesh.js` | 14 | 993 |
| `story/wave4.js` | 39 | 987 |
| `story/islandpeople.js` | 12 | 892 |
| `story/yearslate.js` | 13 | 846 |
| `story/zeelift.js` | 13 | 837 |
| `story/workshop.js` | 13 | 816 |
| `story/stands.js` | 7 | 812 |
| `story/liftbelow.js` | 18 | 778 |
| `story/bu70.js` | 9 | 714 |
| `story/hostel.js` | 7 | 555 |
| `story/kit2b.js` | 8 | 543 |
| `story/npcs179.js` | 10 | 521 |
| `story/sewers.js` | 8 | 518 |
| `story/quietchannel.js` | 5 | 468 |
| `story/hamlife.js` | 5 | 465 |
| `story/offwall.js` | 8 | 457 |
| `story/magic.js` | 11 | 423 |
| `story/relays.js` | 8 | 381 |
| `story/francos.js` | 7 | 369 |
| `story/purposes.js` | 4 | 328 |
| `story/islands.js` | 2 | 247 |
| `story/kit2.js` | 4 | 241 |
| `story/digtest.js` | 9 | 235 |
| `story/passline.js` | 6 | 231 |
| `story/p68.js` | 4 | 126 |
| `harbourlife.js` | 4 | 103 |
| `story/vehicles2.js` | 2 | 46 |
| `story/base.js` | 1 | 11 |
| `dinofly.js` | 2 | 7 |

## Runtime check (Automated runtime only, SwiftShader, headless Chromium)

- **`tools/voices/dub-sweep.mjs` with `ALL=1`** (run once, 30.11). Every person present at the start of each of the 17
  chapters was talked to three times through the story's own talk, giving 3,366 voiced lines heard (residents repeat across chapters). Every one had its
  file except three:
  - Doran's snore (a noise);
  - Gleb's placeholder nudge;
  - `n_hs_sleeper` "hs_sleeper_l", from chapter 12 on. This is a sweep artifact: Wix the sleeper is only listened to
    in play (`hostel.js`, narration), and talking to him through `story.talk` yields a key with no text.
- **`tests/opening-tutorial.mjs`** with `UNDUBBED=<file>`. The run was stopped after 34 checks of part A under load: the
  house, the yard, Zoé's calls, the Dino-Fly woken and petted, the barrels, the jump, the well inspected. The record
  held one line, the Dino-Fly's petting stage direction (`df_pet`, Twinsunian by design).
- `tools/voices/dub-heard.mjs` found no runtime-only line to add. The other suites planned with the hook
  (overhead-remarks, cast-rounds, residents, townlife) were not run: the machine stayed at load 12-19 all session, and
  the sweep covers their people.

## The Dino-Fly at the start

- `df_hi` and `df_rest` are Twinsen's, under his `eleven_v4` voice: "Hey, old friend. Napping in the sun again?" and
  "I know. The sea is too wide for your wings now. Rest. The ferry can carry us."
- They sit in the **well's first pack**. The well's packs were laid out again (`pack.mjs --relayout well`) so that the
  yard's lines come first: the Dino-Fly's talk, and Zoé's yard calls (`t2_*`, from `dub-lines.json`, which had ranked
  last).
- The well's first pack is fetched from the title screen. Before the relayout, the side lines of chapter 1 had gone
  to its seventh pack.
- `tests/dub-all.mjs` 1 plays the talk through the pet's own `talk()` with every line file answering 404, as published.
  Both lines are heard as their files, `df_hi` and `df_rest`, from `well-1`.

## New cast entries (the `cast` map: existing voices only)

Chosen as the third pass did, by sex, age and place: the least used voice of the place first. Voice sex comes from
`voice.js` (`WOMEN`, `MEN`, or pitch), corrected by the text's pronouns where it has them (Gant, Pella, Tem, Tull,
Haskel).

**Pairs to listen to:**
- The Mosquibees: Queen Astrid, Bzzra, Vrizz, Zizzo, Bzett, Bzick, Bzon and Zuzzi came out as women's voices by pitch.
  Bzizz (chapter 3) is on Charlie.
- The two council guards (Harry, River) speak in one scene.
- Gant and "the voice behind the boards" share Brian on purpose: the same colour in the source, the same man.

| Voice | New speakers |
|---|---|
| Adam | Harbourmaster Quill (`kn_quill`), Orrin (`or_pick2`), Delve (`pf_miner2`), Corporal Tull (`p68_guard`) |
| Alice | Nessa the net-mender (`kn_nets`), Vrizz (`mb_flier`), Clerk Edda (`ot_clerk`), The Pharmacist (`pharmacist`), Mossa (`ug_carrier`), Hessa (`p68_hessa`) |
| Bella | Pella (`fr_pella`), Zizzo (`mb_tend1`), Zuzzi (`ot_guest`), Sanna (`sanna`), Marl (`zo_marl`) |
| Bill | Father Umber (`pf_chaplain`), Old Haskel (`zo_explorer`), Brother Tenpa (`hl_monk`) |
| Brian | Rollo (`rollo`), Gant (`zo_gant`), Voice behind the boards (`zo_gantvoice`) |
| Callum | Wick (`lf_wick`), Mr Halt (`ow_mason`), Wim (`wim`) |
| Charlie | Yaro (`ce_dancer2`), Tuffo (`fr_tuffo`), Mr Kett (`ld_crane`), Osk (`osk`), Nib (`pf_vill2`), Lio (`p68_lio`) |
| Chris | Vash the lift operator (`ld_op`), Obo the sweeper (`ot_sweep`), Rudd (`ug_gauge`) |
| Daniel | Old Jaspa (`il_jaspa`), Sim the barkeep (`ot_keep`), Matto (`qc_matto`), Brannoc (`p68_lock`) |
| Eric | Mr Tanek (`ot_tanek`), Velo (`velo`) |
| George | Old Fenn (`fenn`), Pello the press-master (`or_pell`), Dunt (`ug_fitter`), Merrow (`p68_merrow`) |
| Harry | Mr Bazoo (`mrbazoo`), Foreman Krum (`pf_foreman`), Council Guard (`zt_guard`) |
| Jessica | Kiri (`ce_dancer1`), Foreman Mott (`fr_mott`), Ines (`ines`), Mrs Lomba (`lomba`), Bzon (`or_carter`), Tisa (`ow_sketch`), Tavi (`tavi`), Vera (`bu_vera`) |
| Liam | Steward Lomo (`ce_steward`), Kip (`kip`), Luc (`luc`), Pask (`pask`), Odo (`bu_odo`) |
| Lily | The Teacher (`cs_teacher`), Bzick (`ld_load2`), Bzett (`mb_tend2`), Ulla the fruit seller (`ot_ulla`), Mother Pudd (`pf_vill1`), Lys (`zo_singer`) |
| Matilda | Old Gubb (`fr_gubb`), Bzzra the hive keeper (`mb_bzzra`), Madam Orla (`ot_boss`), Old Oumi (`ow_oumi`), Old Ressa (`ressa`) |
| Paula | Mina (`cs_mina`), Rosa (`cs_rosa`), Nim (`ow_kid`) |
| River | Rook (`kn_fisher`), Ollo (`ollo`), Burr (`pf_miner1`), Council Guard (`zt_guard2`), Johnny Rocket (`johnny`) |
| Roger | Hobb (`hobb`), Dob (`ld_load1`), Ivo the porter (`ot_porter`), Foreman Grob (`ug_foreman`) |
| Sarah | Mila (`kn_mother`), Queen Astrid (`mb_astrid`), Sela (`or_pick1`), Mrs Pell (`pell`), Ysel (`tyl_ysel`), Zella the lantern seller (`ce_lanterns`) |
| Teddy | Pim (`cs_pim`), Teo (`cs_teo`), Tem (`kn_kid`) |
| Will | Maun (`zp_maun`), Tull (`zo_tull`) |

## Voice Style (Settings → Sound)

- **English** (`real`, the default) and **Twinsunian** (`expressive`). The help line for Twinsunian reads "Twinsunian:
  the Twinsun people's own tongue, shaped by each line's mood. The words are on screen."
- Hebrew: אנגלית and טווינסונית.
- The label "Real" became "English": the two choices now read as two languages.
- Classic is gone from the menu. A saved `classic` loads as English (`voiceV` 5); a saved `expressive` stays
  Twinsunian.
- The engine's Classic path stays in `voice.js`. It shares bank loading, the manifest loaders and the prefetch with
  Twinsunian, `voicelab.js` auditions it, and `tests/voice-161.mjs` 5 still checks it. `assets/voice` (the Classic
  banks) is no longer reached from the game's menu. It still ships; dropping it from the builds is a later decision
  for the coordinator.

## Tests

Automated runtime only (SwiftShader, headless Chromium, `SERVE=1`). Nothing here says how a voice sounds: nobody
listened. The machine was shared all session, and each result records its load.

| Suite | Result |
|---|---|
| `tests/dub-all.mjs` (new) | **PASS 3/3** (load 10.2, after the dinofly206 merge): 0 the Dino-Fly's text collected, files and pack; 1 the Dino-Fly talk at the start plays `df_hi` and `df_rest` from `well-1` with every line file 404, the rumble Twinsunian; 2 Voice Style: English and Twinsunian, a saved `classic` loads as English |
| `tests/dub-170.mjs` (extended) | **PASS 24/24** (load 17.4). 0: 3,907 lines, 276 speakers, the 17 pending listed. 0f (new): 1,494 side lines in 38 files, each with its file. 0c: 61 packs hold all 3,895 lines. 1: voiceV 5. 2a: 270 cast speakers each play their own file. Two earlier runs failed on test expectations only (a pending line in 0b's set and in 2a's sample; two keys in 0f that became text-only bubbles or `dub-lines.json` lines); fixed, then this run |
| `tests/menus.mjs` | **PASS 40/40** (load 16.6). A first run at load 12.8 stopped on a 30 s click timeout (the settings' Back button) after 20 checks |
| `tests/voice-161.mjs` | **Not conclusive**. Run 1, load 21-28: 14/15. Check 5 (the Classic engine path, no longer offered in Settings) had its first line `silent:late`: the bank was answered past the 2.5 s wait; the same line then played Classic. Run 2, load 24-28 with the kernel killing processes for memory: check 1 (the depot guard's cold bank) was `silent:late` too, and the run ended without a verdict. Both are the late-bank timing of the babble's bank loading. This pass did not change that code: in voice.js it added only the undubbed record, which is off unless `window.__undubbed` is set, and checks nothing in Classic mode. Rerun on a quiet machine |
| `tests/module-parse.mjs` | **PASS** (465 modules) |
| `tests/dialogue-check.mjs` | **PASS**: Hebrew 100 %, 234 warnings (as before this pass) |
| `tools/voices/dub-sweep.mjs ALL=1` | every chapter's people talked to: see "Runtime check" |
| `tests/opening-tutorial.mjs` with the hook | stopped after 34 checks of part A (all PASS), for machine time |

## Not checked

- **How any new line sounds**, including the 93 new cast assignments, the residents' many shared voices, and the
  names' pronunciation.
- **Twinsen's narration in parentheses** (signs and notes he reads) is dubbed in his voice, as the earlier passes did.
  Whether the user wants signs read aloud is open.
- **The unresolved buckets** above: what share is spoken.

## DUBALL-271 (1.12): the lines the collector missed, the Dino-Fly, eleven_v4

The user: "dub everything"; no character left on the Twinsunian voice; every file on `eleven_v4`.

**What the collector missed, and the rules that find it now** (`dub.mjs` scan, `dub-all.mjs` sideScan):

- A list held in a variable and given to one speaker: `this.chain(lines.map((k) => ['hero', k]))` with
  `const lines = { desk: [...] }[what]` (life.js home(): `l_desk_*`, `l_trunk`, `l_mend`, `l_meter_*`, `l_bench*`),
  including what is pushed onto it (`lines.push('dx_mir_turn1')`).
- A key built from the speaker's id, `[id, 'w8t_' + id]` (the epilogue's thanks); a table from id to key,
  `{ bl_fennick: 'bh_fe_later', ... }[id]`; a table's speaker and key, `[tm.clerk, tm.grounded]` (Velo's
  `zt_grounded`); a table inside the pair, `['ow_tali', PRAISE[n]]`, or behind a variable, `line = AFTER[k]`.
- Any prefix of two words or more (`'k_brosk_i_' + ph`, `'dx_way_s' + s`) and prefix + suffix
  (`'dx_far_' + C.id + '_over'`).
- A helper's keys through a variable, its pushes, a method's returns or a table entry's property
  (`say([inside, this.hint()])`, `say(C.def.read)`, `case 'cs_info': say(it.key)`), and a statement written over
  several lines.
- Residents' lines keyed from their own id by templates the scan cannot read (`hs_${k}_${ph}`, `ih_<keeper>_<state>`,
  `${id}_${st}`, `hl_monk_<phase>_2`): a key beginning with the id of a person the source defines.
- Two false positives removed: a helper "said" a toast or an item name given in another argument, or inside a
  callback (`say([...], () => g.found('hs_key', 'it_hs_key'))`). Now only the helper's key argument counts, and
  never past `=>`.
- `dub-lines.json` `match`: the run-time choices the scan cannot follow, each with its file and why (the ferry crew's
  sailing lines by letter, the islands' looks that share a prefix with their signs, Zeelich's doors and rooms, the
  weekly dinner's speakers by index, the core's looks, the shopkeepers' greetings, Maro and Tilde, Doran's rod, the
  Lhar and Zeelich residents keyed through tables). `variants`: wave7.js says every key + `h` in the epilogue.
  `skip` may name one speaker's use (`tm_pilot@velo`).
- `dub-lines.json` `silent`: what stays unspoken, by pattern and why (narration, signs, boards, menus, the journal,
  interface, unused text). Interface named so (`UI_KEY`) is not listed.

**The guard**, `tests/dub-all.mjs` check 3 (static): every speaker of a collected line is cast; every line has its
file; every file is on `eleven_v4`; every key with words in a file that gives lines to speakers, that no file speaks,
is a collected line, interface or `silent`; and so is every key with words that no source file names at all (the
weekly dinner's lines had hidden there). A spoken key the scan misses fails here until a rule or `match` takes it.
`dub --missing` goes by file name: a reworded line keeps its name and is re-made by a plain `dub` (its hash).

**The Dino-Fly speaks.** Its stage directions became its own short lines, English and Hebrew: `df_rumble`,
`df_again` (three), `df_pet` (talking in its sleep), and two in the DINOFLY-206 flight (`df_dino_ready`,
`df_dino_land`). Voice: Voice Design ("a very old, gentle creature ... deep, warm, slow, a soft rumble"), three
previews in `captures/dubfly-271/`. Option 3 was chosen **by measurement, not by listening**: the lowest median pitch
(about 100 Hz), the darkest spectrum, slow (2.4 words/s). Settings: speed 0.9, stability 0.55. Its lines sit in
`well-1` (`pack.mjs --relayout well`).

**Bubbles.** `townbusy.js say()` now plays the line's dubbed file with the bubble (voice.js `Babble.call`, as Zoé's
yard calls: English only, only a line with a file, never over other speech; let go at its words' end or when the
resident or the street is gone, `callTick`). Maro and Tilde (`ro_`) and Doran at his rod (`rf_`) are collected and
rendered; `tests/duball-271.mjs` plays Maro's line through it. **Not dubbed, and owned by no one now:** the bump barks
(`rb_`, said by whichever resident is bumped, so one file per speaker would be needed) and the children's play
(`rp_`, townplay.js). Both stay text (`silent` for `rb_`).

**Cast.** The Dino-Fly (designed), and 18 interior keepers and islanders on library voices (the `cast` map):
`ih_hacowner` george, `ih_leya` paula (child), `ih_dela` bella, `ih_jorr` liam, `ih_nima` sarah, `ih_hanna` matilda,
`ih_brann` brian, `ih_joss` teddy (child), `ih_ossa` lily, `ih_liwa` jessica, `ih_dobb` daniel, `ih_brem` eric,
`ih_gorrin` bill, `ih_tesk` chris, `il_avra` sarah, `il_ione` alice, `il_zuzz` bella, `il_zett` lily.

**Rendered** (all `eleven_v4`, 64 kbps): 635 new lines (46,109 characters) and 180 lines re-made from
`eleven_multilingual_v2` (12,958). The account charged about 0.42 to 0.58 of the characters sent; it is shared with
KIDVOICE-270. The new lines include, after merging KIDVOICE-270, the 12 lines of Arthur, Tim and Lulu that still had
no file (BUGS-267's pond and pier lines, the dinner's, the thanks, Tim's epilogue lines; 690 characters), rendered in
their new voices but on `eleven_v4` where KIDVOICE-270's are on v2 (commit `37f89be7`, separately revertable).
The 180 re-made lines include six existing child files, Pico's and Dot's `rs_pico_0-2` and `rs_dot_0-2`
(commit `2af580ec`). `tests/dub-all.mjs` 3 now: 4,538 spoken lines, every speaker cast, **every line with its file**,
every key placed; it fails only on the files not yet on `eleven_v4`.

**Left** (credits ran out: 219,035 of 219,929 used on 1.12):
- 1,989 lines (148,509 characters) still on `eleven_multilingual_v2`, children excluded, in the order of
  `dub.mjs dub --except arthur,tim,lulu` (the story chapters' residents first, then the side lines by tier). At the
  measured rate that is about 62,000 account characters.
- Arthur, Tim and Lulu: KIDVOICE-270 rendered their 145 lines (9,045 characters) on `eleven_multilingual_v2`; under
  the all-v4 rule they are to be made again too (`dub.mjs dub --only arthur,tim,lulu`, about 4,000 account characters).
- New child lines rendered here (KIDVOICE-270 re-cast its children with young voices and no shift; listed for the
  coordinator): `ih_leya_*` (7), `ih_joss_*` (6), Tali's
  `ow_c1_hint`, `ow_c2_hint`, `ow_c3_hint`, `ow_c3b_hint`, `ow_ring_5`, `ow_ring_15`, `ow_ring_30`, `w8t_ow_tali`, and
  Pim's `w8t_pim`.
- `tests/dub-170.mjs` check 0 compares each file's hash with its voice and model, so it fails on every line still on
  v2 until they are re-made (its run here was before the KIDVOICE-270 merge: 22 of 24, checks 0 and 9 failing, on the
  children's lines without a file then).

**Not checked:** how any new line or the Dino-Fly's voice sounds (nothing was listened to here), and whether the 18
new assignments fit.

## REDUB-V4-280 (2.12): the v2 lines re-rendered on eleven_v4, until the credits ran out

**Rendered** (`dub.mjs dub --except arthur,tim,lulu --rate 0.45 --nopack`, in five parts of 2,000 to 54,000 characters
sent, packs rebuilt once at the end): 1,849 of the 1,989 non-child lines (137,847 characters sent; the account was
charged 60,669, from 219,191 to 279,860: 0.44 of what was sent, the same in every part). The month's credits are spent
(69 left). The account's counter trails by seconds to minutes: a reading right after a run under-reports it.

**The tool** (`dub.mjs dub`): the manifest is now written after every line, and an API error (such as the credits
running out) ends the run cleanly with what was rendered kept. Before, a stop could leave up to nine new files under
their old lines' entries (length, mouth envelope, gain and hash all of the old file). `--nopack` leaves the packs for
a later `dub.mjs pack`.

**Left on `eleven_multilingual_v2`** (285 lines, 19,707 characters, about 8,700 account characters at 0.44;
`tests/dub-all.mjs` check 3 fails on these only):
- 140 non-child lines (10,662 characters), the side lines' last tiers: the islands' people `ip_mb_*`, `ip_or_*`,
  `ip_ce_*`, `ip_ug_*`, `ip_pf_*`, `ip_ow_*`, `ip_kn_kid`, `ip_ld_*`, `ip_ot_ulla`; one `rs_*` line each of Citadel's
  Bero, Sana, Tam, Mira, Grum, Luc, Mr Bazoo, Ines, Zed, Miss Bloop, Old Tim, Oda, Brix, Garrick, Pico, Dot and the
  teacher; `ow_later`; Ballastra's `bu_tb_*`, `bu_od_*`, `bu_vr_*`, `bu_du_*`; P68's `p68_hs_*`, `p68_li_*`,
  `p68_mw_*`, `p68_gd_*`, `p68_lk_*`. Next month the same `--except` command renders exactly these.
- Arthur, Tim and Lulu: their 145 lines (9,045 characters), `dub.mjs dub --only arthur,tim,lulu`.
- Not started: the bump barks (`rb_`) and the children's play (`rp_`).

**Not checked:** how any re-rendered line sounds (nothing was listened to).

## DUBMAP-283 / next month (2.12): the shared lines, and the whole gap priced

No ElevenLabs call was made and no key was read. This section covers code and data only. No new English or Hebrew
text was added.

**The mapping.** A bump bark (`rb_`) or a children's play line (`rp_`) can be said by any of several residents. Rendering
one file per speaker would cost a render for every resident who might say it. Instead there is one file per **cast
voice** and words:
- `dub-lines.json` `shared` names each such line and who may say it. A group is read from the source:
  - the street rosters in `walkrounds.js`: Citadel, Zeelich and Kesh;
  - `townbusy.js` `KIDS` and `OLD`;
  - what each resident's round has them carry.
- The rules:

  | Lines | Who may say them |
  |---|---|
  | `rb_kid_*` | children |
  | `rb_old_*` | the old |
  | `rb_adult_*` | everyone else |
  | `rb_crate`, `rb_basket`, `rb_can`, `rb_sack` | whoever carries that thing |
  | `rp_tag_*`, `rp_gulls` | children |
  | `rp_well_*` | any Citadel resident |

  `townplay.js` `wellJoy` has whoever stands near the well cheer, adults included. So the well lines are in every
  Citadel voice, not only the children's.
- `dub.mjs` `sharedLines()` makes each entry `<key>@voice-<voice>` with speaker `@<voice>`, for example
  `rb_adult_0@voice-sarah`. Residents who share a voice share the file: Maro and Sefa are both `@sarah`. Lines with the
  same words in the same voice make one file: `rp_tag_0` is `rb_kid_1`'s "Tag! You're it!".
- An empty group, an unreadable roster or an uncast speaker stops the collection with an error. It never silently
  drops lines.
- `voiceOf(C, '@<voice>')` resolves the voice itself: a library voice, or a character's own voice.
- The manifest's new top-level `sharedVoice` (`{ speaker id: '@<voice>' }`, 20 residents) says which voice each
  resident's shared lines are filed under. `pack` writes it, and `pack --check` reports it when it is out of date.
  `dub` writes it too.

**In the game** (`voice.js` `dubOf`): the speaker's own file for the words comes first. Without one, the game tries
the file of the speaker's cast voice, through `sharedVoice`. With neither, the result is `null` as before: the bubble
alone, nothing heard. `dubAhead` and `dubNear` count the near residents' shared lines with theirs. `?dubmap283=old`
ignores `sharedVoice` (the lookup by speaker and words only).

**The guard.** A file that puts a resident's line in a bubble (`say(r|n, key)`: townbusy, townplay, harbourlife) now
counts as a file that speaks. `rp_` had been invisible to `tests/dub-all.mjs` check 3, because `townplay.js` was not
treated as a speaking file. The `rb_` `silent` rule is gone. A key named by a `shared` rule counts as placed.
`dub-heard.mjs` matches a shared line heard from a resident.

**Other undubbed spoken lines (c).** This was a static scan only. It covered every unresolved or unvoiced key of the
side scan, in every file, with words no file speaks.
- The only spoken lines it found were the children's play, `rp_tag_0-2`, `rp_gulls` and `rp_well_0-3` (8 keys), now in
  `shared`.
- Everything else is one of these:
  - interface: menus, setup, the map, items, shop entries, travel and chapter names, toasts;
  - narration: signs and boards read as `g.say('', …)` or `['narrator', …]`, for example `stands.js` `say()`;
  - a placeholder line.

**Totals for next month** (`node tools/voices/dub.mjs usage --offline`; the same 404 lines as `dub --dry`):

| Part | No file yet | On eleven_multilingual_v2 | Together (characters sent) |
|---|---|---|---|
| Shared (`rb_`, `rp_`): one per cast voice | 119 (3,022) | 0 | 119 (3,022) |
| Arthur, Tim, Lulu | 0 | 145 (9,045) | 145 (9,045) |
| Everyone else | 0 | 140 (10,662) | 140 (10,662) |
| **All** | 119 (3,022) | 285 (19,707) | **404 lines (22,729 characters)** |

That is about 10,000 account characters at REDUB-V4-280's measured 0.44. The 119 shared lines are:
- 69 bump barks: 6 children's, 9 old, 44 adults', 10 for carried things;
- 50 play lines: 6 tag and gulls, 44 at the well.

`tests/dub-all.mjs` check 3 now counts 4,657 lines (was 4,538): 119 without their file and 285 not on `eleven_v4`. Every
speaker is cast, and every key is placed.

**The commands** (from `lba3/`, with `ELEVENLABS_API_KEY` set):

```
node tools/voices/dub.mjs usage                 # the gap above, then the account's counter (no key: the gap only)
node tools/voices/dub.mjs dub --rate 0.44       # renders all 404 lines: the missing ones first, then the v2 ones; packs and sharedVoice rebuilt
```

The default budget (45,000 characters) covers the whole run. `usage` prints a `--budget` when the total is larger.
After the run, `usage --offline` should show 0, and `tests/dub-all.mjs` check 3 should pass.

**Evidence.**
- *Source only:* the mapping, the totals and the scan.
- *Automated runtime only* (SwiftShader, headless Chromium, local server), with a scratch probe that routes in a
  manifest holding one made-up shared entry: `rb_adult_0@voice-sarah`, pointing at Maro's existing `rs_maro_work.mp3`.
  - Maro's bump bark plays that file through the fallback (`n_maro:real:rb_adult_0@voice-sarah`) and is let go at its
    end.
  - With `?dubmap283=old`, and with the real manifest, the bubble shows alone and nothing is heard.
- *Same probe:* two barks a frame apart briefly show two live sources (the first fading out). That happens the same
  way with Maro's existing `ro_dry_0`, so it comes from `Babble.call`'s hand-over, not from this change. It is left to
  the voice owner.
- `tests/duball-271.mjs` check 3 now uses `rb_kid_0` said by Maro. A child's bark is only in the children's voices, so
  Sarah has no file for it after next month's render either.

**Not checked:** how any shared line sounds (none rendered; nothing listened to).
