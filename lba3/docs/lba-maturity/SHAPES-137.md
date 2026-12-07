# SHAPES-137: the second round of shapes (ORDER-137)

**Branch:** `local/order-137b`, on `local/order-144` (`local/order-137` is the 6.12 skip, when the table was not there yet).
**Blender:** `cast_poly.py` (the cast's peoples), `ballastra_peoples.py` (the arch dwellers and the reed people), then
`charlook.py`; the Mosquibee's wings `bee_wings.py`. The skeletons: `dump-skeletons` (one look at a time), merged into
`art/characters/skeletons.json`.

The same rules as 124 (SHAPES-124.md): each new shape a light variant of the body it replaces, its own silhouette
(height, build, head, clothes), a face of its own, **no more triangles than the body it varies**, and a LOOKS entry each
(`characters.js` `V137`). Nobody is placed: **the cloud assigns the shapes after the user approves**. All load on demand
(`ONDEMAND_POLYS`: `...Object.keys(V137)`).

## The table: who gets what
33 residents in 29 rows. Where an ORDER-144 woman or child fits, it serves (one model, both orders). The order guessed rows
3, 6, 12, 13 and 16 might be served by 144, but 144 added no Quetch or Rabbibunny women (the Quetch had eight women and
nine children already), so those got new shapes; rows 7 and 17 (Pim's body) do use 144's girl. A shape is used twice
only in two different places.

| # | Place | Body (keeps it) | New for | Shape | New or reused |
|---|---|---|---|---|---|
| 1 | Citadel | farmerA (farmer1) | bu_odo | `farmerA_d` | new |
| 2 | Citadel | hesk_g (zed) | gurt | `hesk_g_c` | new |
| 3 | Citadel | ilka (felix) | tilde | `ilka_c` | new |
| 4 | Citadel | lharElder (ume) | wiseman | `lharElder_c` | new |
| 5 | Citadel | lharMan_b (dov) | carlo | `lharMan_c` | new |
| 6 | Citadel | lharWoman (oda) | kesa | `lharWoman_c` | new |
| 6 | Citadel | lharWoman (oda) | bu_dunya | `lharWoman_d` | new |
| 7 | Citadel | pim (dot) | bibi | `groboKid2` | 144's girl |
| 8 | Citadel | sphero1 | anatole | `sphero1_c` | new |
| 8 | Citadel | sphero1 | kroptman | `sphero1_d` | new |
| 9 | Citadel | sphero2 | leone | `spheroW3` | 144's woman |
| 9 | Citadel | sphero2 | gleb | `sphero2_c` | new |
| 10 | Citadel | xil | zp_tosk | `xil_c` | new |
| 11 | Desert | archivist_b (bashir) | dg_clerk | `archivist_c` | new |
| 12 | Desert | tim (tamu) | sc_pupb | `tim_c` | new |
| 13 | Desert | lulu_b (safi) | ow_tali | `lulu_d` | new |
| 14 | Hamalayi | lharElder (lhar3) | lh_old | `lharElder_c` | row 4's (another place) |
| 15 | Hamalayi | lharMan (lhar1) | lh_bero | `lharMan_c` | row 5's (another place) |
| 16 | Hamalayi | lharWoman (lhar2) | lh_sana | `lharWoman_c` | row 6's (another place) |
| 17 | Hamalayi | pim | lh_kid2 | `groboKid2` | 144's girl (another place than row 7) |
| 18 | Zeelich street | nara_b (zl_irsa) | zr_yarra | `nara_d` | new |
| 19 | Zeelich street | oku_b (zl_kell) | zr_brask | `oku_d` | new |
| 20 | Zeelich street | zmole2_h (zmole2) | zr_tuppa | `zmole2_c` | new (hooded, as a Wannie in the open) |
| 21 | Mosquibee isle | zbee2 (mb_bzzra) | mb_astrid | `zbee2_c` | new |
| 22 | Platform isle | zmole1_b (pf_miner1) | pf_miner2 | `zmole1_d` | new |
| 23 | Platform isle | zmole2 (pf_vill1) | pf_vill2 | `zmole2_d` | new |
| 24 | Undergas isle | zmole2_b (ug_carrier) | ug_gauge | `zmole2_d` | row 23's (another place) |
| 25 | Ballastra | arch1 (bl_halden) | bl_dunn | `arch1_c` | new |
| 26 | Ballastra | arch2 (bl_mags) | bl_ottie | `archW1` | 144's woman |
| 27 | Ballastra | reed1 (bl_wenna) | bl_jory | `reed1_c` | new |
| 28 | Ballastra | reed2 (bl_corvin) | bl_sorrel | `reedW2` | 144's woman |
| 29 | Ballastra | tessa | bl_nuna | `canalW1` | 144's woman |

The two Sup rows (`ztri1`) are 143's, as the order says.

## The 22 new shapes
| Shape | Who | Triangles (base → shape) |
|---|---|---|
| `farmerA_d` | short and broad, his hair in a short tail, a cream apron over a brown smock, no hat | 3,380 → 3,292 |
| `hesk_g_c` | a shorter, heavier Grobo, bare-headed, no goggles, a long blue coat | 3,944 → 3,746 |
| `ilka_c` | a rounder Rabbibunny woman, a long green dress, one ear folded, no spectacles or collar | 3,030 → 2,978 |
| `lharElder_c` | the wise man: a long pale robe to the boots with a blue sash, bent further, the ears up, no spectacles | 3,386 → 2,748 |
| `lharMan_c` | tall and lean, clean-shaven, his hair in a short tail, a dark green waistcoat over a cream shirt | 3,460 (lharMan) → 3,288 |
| `lharWoman_c` | shorter and rounder, a red headscarf, a long violet dress and an apron | 3,134 → 2,822 |
| `lharWoman_d` | tall, a blue knit cap, an ochre tunic over trousers | 3,134 → 3,040 |
| `sphero1_c` | a long brown coat to the ankles, the crest gone grey | 5,104 → 4,948 |
| `sphero1_d` | the colonel: taller, a peaked cap with a gold band (new, in place of the crest), a dark green coat, tall black boots | 5,104 → 5,070 |
| `sphero2_c` | shorter, a soft flat cap (new), a blue jacket, brown boots | 5,104 → 5,050 |
| `xil_c` | the Spaceport's ground crew: broader, an orange short robe, gloves, a satchel | 2,396 → 2,396 |
| `archivist_c` | a round bald clerk, spectacles, a cream shirt and a waistcoat, no hat | 3,488 → 3,374 |
| `tim_c` | a rounder, shorter pupil, a blue school cap, a white shirt, dark trousers | 3,052 → 3,002 |
| `lulu_d` | a taller girl, two plaits, a green dress, no bow | 3,254 (lulu_b) → 3,182 |
| `nara_d` | an older Franco woman, broader and bent, the long robe in plum, gloves | 2,406 → 2,386 (see below) |
| `oku_d` | tall and lean, bare-headed (the ridge shows), a short belted robe, gloves, a satchel | 2,504 → 2,504 |
| `zmole2_c` | a Wannie in the open (the dark hood), taller and slimmer, a blue belted robe, no apron | 2,950 → 2,922 |
| `zbee2_c` | a rounder Mosquibee, no crown, a striped violet body | 3,364 → 3,308 |
| `zmole1_d` | a broader miner, bare-headed but for a brass skullcap, a leather apron | 3,042 → 2,604 |
| `zmole2_d` | a stouter, shorter Wannie woman, a green belted robe, no apron | 2,590 → 2,578 |
| `arch1_c` | the scholar's long coat on a younger, shorter, broader man, dark hair drawn back | 3,740 → 3,732 |
| `reed1_c` | the gauge reader's cut on a stockier body, blue plumes | 3,684 → 3,684 |

**`nara_d` and the shipped `nara_b`:** the shipped `nara_b.json` is an older build (2,310). Built today (ORDER-112's neck:
a skin sleeve inside the collar, +96), `nara_b` is 2,406, and `nara_d` is under that. The shipped file was left as
ORDER-112 left it.

**How the counts were kept:** the first builds of several went over (a moustache 512, spectacles 370, a helmet 260, the
Sphero caps' peaks): the moustache, the spectacles on Dunya and Yarra, the helmet, Gurt's cap and a few straps were left
off, and the Sphero caps come with tall boots that replace the knee balls (a smaller cuff in the boot's leather).

## Files
- `src/game/characters.js`: `V137` (after `V144`, the same `[base, {changes}]` pattern); `ONDEMAND_POLYS` gets
  `...Object.keys(V137)`; `zmole2_c` gets CHARS-276's cloth hood (`hood276`) as `zmole2_h` does.
- `tools/blender/cast_poly.py`: `V137` (each its base's CAST plus a face of its own); Sphero `kepi` (`'peaked'` or
  `'flat'`, colour `capCol`) and `boots`.
- `tools/blender/ballastra_peoples.py`: PEOPLE `arch1_c`, `reed1_c` (with `like` and `hair`, as 144's).
- `assets/poly/`: the 22 models. **The Francos' neck mark:** `xil_c`, `nara_d`, `oku_d` are marked `"neck112": true`
  (built with ORDER-112's neck, as `xil_b` and `oku_c` were in 124). **144's four Francos** (`esmerW1`, `esmerW2`,
  `esmerKid1`, `esmerKid2`) were built the same way but not marked; marked here, so the game's `neck246` pass does not
  reopen their collars.
- `tests/face-attach.mjs` OPEN: the new Spheros, Wannies and the Mosquibee, "as sphero1 / zmole1 / zbee1", as 124's and
  144's are (the same head and mouth as their bases).

## Pictures (`captures/shapes137/`; lookdev, no place from the game)
Each place's rows, the body beside its new shape, with Twinsen: `citadel1.jpg`, `citadel2.jpg`, `citadel3.jpg`,
`desert.jpg`, `zeelich.jpg`, `isles.jpg`, `ballastra.jpg`; all in `contact-sheet.jpg`.

## Checks
- `tests/face-attach.mjs`, ONLY= the 22, 144's four Francos, baldino and nara: **PASS** (F1-F5).
- **Not run:** the suites, the game in any place, frame timings (no measurements, as asked).
- **Left for the cloud:** assigning the shapes to the residents (the table above), after the user approves.
