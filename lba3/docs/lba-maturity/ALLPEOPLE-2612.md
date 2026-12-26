# ALLPEOPLE-2612: every person of the game, looked at (rows 541, 549, 554, 555, 556)

The Acer, 26.12.2026. Branch `acer/people-2612`. The pictures stay on the Acer (`lba3-bench/acer/people/list/`): some of the people are met after chapter 2.

## What this is
- **The list** is of looks: one line a model (`characters.js` LOOKS), with the people of the census who wear it. A look nobody in the census wears stands in the last group: enemies, guards and people of cutscenes.
- **The marks** say how a look stands **after** the steps below: fine, small (seen close only), bad (seen from the play camera). "–" is a part the person has not got. They are one reader's, from pictures at one light: front, side, back and face.
- **The last column** takes the 5 mm check in: no hair, ear, beard, brow or hand piece more than 5 mm from what it belongs to, standing, at two moments of the walk, talking and sitting. Citadel's 66 looks are measured with this code and hold it. Four things there are over it and were so before: the strap of `nell`'s and `worker_b`'s goggles (8 mm off the forehead), `zmole1_h`'s eyes (11 to 27 mm out of the snout), some facets on the bees' eyes (7 mm). "not measured" says it has not been run on that look with this code.

## Shared parts, made once for all who wear them
All are done **as the model is loaded** (`src/game/hair2512.js`, `soft2512.js`, `beards2412.js`, called from `people2412.js`). They move corners and lights of the model's own triangles: no triangle, bone, weight or material is added. The Blender sources and `assets/poly/` are as they were. The only colours changed are on the hands: a finger's two shades are one.

| part | what was wrong | now | switch |
|---|---|---|---|
| hair | ended in a straight cut above the neck; Gilbert's ring was balls | runs down to a rounded nape; locks | `?hair2512=old`, `old-nape` |
| beards | Ker'aooc, Bersimon, Magus, Joe | shaped to the face | `?beards=old` |
| noses | boxes | grow out of the brow, round tip | `?soft2512=old-nose` |
| brows | bars with square ends | tapered, also on Spheros, bees, Esmers | `old-brows` |
| Rabbibunny ears, muzzle | square tips, a cone with a hard end | leaf-shaped; round, running into the face | `old-ears`, `old-snout` |
| hands | fists with short stubs | a palm out of the wrist, longer fingers (145 looks) | `old-hands` |
| buttons, buckles, pockets | square, up to 35 mm off the cloth | round, lying on the cloth; pockets narrower downwards | `old-buttons`, `old-press` |
| shoulders, trunk | the light broke at the seams | runs over | `old-seams` |
| caps | a brim like a box | a curved peak | `old-peak` |
| Grobo guards' visor | a bar cut off square | runs to the helmet | `old-visor` |
| moles | a faceted snout, sleeves standing off the shoulder | smooth, sleeves from inside the shoulder | `old-moles` |

`?people5=old` turns all of it off but the beards.

## Still open, by what it costs the picture
- **Bad:** `vguardG`'s visor is an old box the helmet cuts through; `vguard`'s glasses are a box; `fclone` and `fcloneOld` have box straps and packs, and arms cut off at the top; `baldino`'s goggles, trunk and feet are blocks (an older choice that waits on the cloud).
- **Small:** aprons stand 1 to 3 cm off the belly, and `farmerB`'s has a break above its hem; the crease of the sleeve caps on Rabbibunnies and canal people; the stepped lower edge of `archivist`'s gold collar; the bees' and moles' hands are their own, and were not changed.
- **Not mine to change without Dan:** Twinsen's and Zoé's hair, Twinsen's head, their faces and hands, Arthur's face and hair. Zoé's hair has a piece 8 mm off (it was so before).

### Citadel (68 looks)

| look | race | people | hair | beard | ears | face | neck | shoulders | hands | joins |
|---|---|---|---|---|---|---|---|---|---|---|
| zoe | quetch | zoe | not touched |  |  |  |  |  |  |  |
| gilbert | quetch | gilbert | fine | fine | fine | fine | fine | fine | fine | fine |
| tim | quetch | tim, tamu, cs_pim, sc_in2, l165_tim +2 | fine | – | fine | fine | fine | fine | fine | fine |
| lulu | quetch | lulu, cs_rosa, sc_in1, l165_lulu, l165_lulu2 | fine | – | fine | fine | fine | fine | fine | fine |
| mira | bunny | mira, cs_teacher | fine | – | fine | fine | fine | small | fine | fine |
| pippa | bunny | pippa | fine | – | fine | fine | fine | small | fine | fine |
| doran | grobo | doran | – | – | fine | fine | fine | fine | fine | fine |
| vesk | quetch | vesk | fine | – | fine | fine | fine | fine | fine | fine |
| worker | quetch | worker, dg_porter, ih_brann | fine | – | fine | fine | fine | fine | fine | fine |
| guard | grobo | guard | – | – | fine | fine | fine | fine | fine | fine |
| nara | esmer | nara, sefa, zh_lissa, il_ulla, ih_liwa +2 | – | – | fine | fine | fine | fine | fine | fine |
| nara_b | esmer | zl_irsa, zp_vrell, zh_wenna, dp_sala, il_mila +2 | – | – | fine | fine | fine | fine | fine | fine |
| oku | esmer | oku, up_esmer, il_obo, ih_brem, ot_sweep +4 | – | – | fine | fine | fine | fine | fine | fine |
| oku_b | esmer | zl_kell, zp_maun, pask, hs_worker4, fr_mott | – | – | fine | fine | fine | fine | fine | fine |
| xil | esmer | xil, zc_courier, up_courier, ot_porter, kn_kid +3 | – | – | fine | fine | fine | fine | fine | fine |
| zbee1 | bee | zbee1, tobb, hs_worker1, il_zuzz, mq_guard1 +2 | – | – | fine | fine | fine | fine | small | fine |
| zbee1_b | bee | mq_w1, lf_queue, mb_tend1, ld_load2 | – | – | fine | fine | fine | fine | small | fine |
| zbee2 | bee | zbee2, dg_rod, ot_guest, hs_sleeper, il_zett +4 | – | – | fine | fine | fine | fine | small | fine |
| ztri1 | tri | ztri1, tibbo, ennu, hs_foreman, lf_ossel +4 | fine | – | fine | fine | fine | fine | fine | fine |
| joe | elf | joe | fine | fine | fine | fine | fine | fine | fine | fine |
| sphero1 | sphero | sphero1, zr_oma, anatole, kroptman | – | – | fine | fine | fine | fine | fine | fine |
| sphero2 | sphero | sphero2, zr_rezz, leone | – | – | fine | fine | fine | fine | fine | fine |
| councilB | quetch | councilB, sanna, ama | fine | – | fine | fine | fine | fine | fine | fine |
| clerk | esmer | clerk, zc_clerk, up_clerk, ot_clerk, cs_corla | – | – | fine | fine | fine | fine | fine | fine |
| archivist | quetch | archivist, kip, bern, bu_vera | fine | – | fine | fine | small | fine | fine | fine |
| farmerA | quetch | farmer1, ft_hand, ih_jorr | fine | – | fine | fine | fine | fine | fine | fine |
| farmerB_b | bunny | zl_brel, maro, tavi, up_wait | fine | – | fine | fine | fine | small | fine | fine |
| farmerB | bunny | farmer2, dg_cook, pl_cafe, lh_mira, hl_lhamo +1 | fine | – | fine | fine | fine | small | fine | fine |
| farmerC | grobo | farmer3, ih_hacowner | – | – | fine | fine | fine | fine | fine | fine |
| farmerC_b | grobo | fosse, dg_haul, pl_trader, lh_grum, ferdi +2 | – | – | fine | fine | fine | fine | fine | fine |
| yorna | grobo | yorna, marda, missbloop | – | – | fine | fine | fine | fine | fine | fine |
| pim | grobo | pim, dot, lh_kid2 | – | – | fine | fine | fine | fine | fine | fine |
| lharMan | quetch | lhar1, lh_bero, luc, hl_bero, amos +1 | fine | fine | fine | fine | fine | fine | fine | fine |
| lharMan_b | quetch | dg_mech, pl_fitter, ollo, dov, carlo | fine | fine | fine | fine | fine | fine | fine | fine |
| lharWoman | quetch | lhar2, oda, pl_wash, lh_sana, hl_sana +3 | fine | – | fine | fine | fine | fine | fine | fine |
| lharWoman_b | quetch | pell, pell_q, ih_hcmirra | fine | – | fine | fine | fine | fine | fine | fine |
| lharElder | bunny | lhar3, ume, sc_master, lh_old, oldtim +3 | fine | – | fine | fine | fine | small | fine | fine |
| keeper_b | esmer | vc_guard, zc_guard, zt_guard, zt_guard2, up_guard +2 | – | – | fine | fine | fine | fine | fine | fine |
| ilka | bunny | ilka, felix, zc_petit, pharmacist, l165_ilka | fine | – | fine | fine | fine | small | fine | fine |
| hesk_g | grobo | zed, hobb | – | – | fine | fine | fine | fine | fine | fine |
| tarra | quetch | tarra, ines, ressa, ih_hanna | fine | – | fine | fine | fine | fine | fine | fine |
| desertkid | quetch | dkid, lh_kid1, cs_teo, sc_in3, pl_pupil +2 | fine | – | fine | fine | fine | fine | fine | fine |
| desertkid_b | quetch | pico, sc_pupc, cs_mina, fr_tuffo, ih_joss | fine | – | fine | fine | fine | fine | fine | fine |
| desertTrader | grobo | dtrader, brix, rollo, rollo_q, om_brix | – | – | fine | fine | fine | fine | fine | fine |
| weaver | bunny | weaver, fenn, lomba, l165_pava, ih_dela | fine | – | fine | fine | fine | small | fine | fine |
| bram | grobo | bram | – | – | fine | fine | fine | fine | fine | fine |
| odile | bunny | odile | fine | – | fine | fine | fine | small | fine | fine |
| nell | quetch | nell, tabata, l165_tabata | fine | – | fine | fine | fine | fine | fine | fine |
| zmole1_h | mole | zmole1, garrick | – | – | fine | bad | fine | bad | small | fine |
| farmerA_c | quetch | ev_tobin | fine | – | fine | fine | fine | fine | fine | fine |
| farmerB_c | bunny | ev_hedda, hedda | fine | – | fine | fine | fine | small | fine | fine |
| zbee1_c | bee | mq_w2, mb_flier | – | – | fine | fine | fine | fine | small | fine |
| farmerA_d | quetch | bu_odo, l165_odo2 | fine | – | fine | fine | fine | fine | fine | fine |
| ilka_c | bunny | tilde | fine | – | fine | fine | fine | small | fine | fine |
| lharElder_c | bunny | wiseman | fine | – | fine | fine | fine | small | fine | fine |
| lharWoman_d | quetch | bu_dunya | fine | – | fine | fine | fine | fine | fine | fine |
| sphero2_c | sphero | gleb | – | – | fine | fine | fine | fine | fine | fine |
| arthur | quetch | arthur, l165_arthur | not touched |  |  |  |  |  |  |  |
| worker_b | quetch | dg_surv, pema, dp_tolli, qc_matto | fine | fine | fine | fine | fine | fine | fine | fine |
| councilC | grobo | councilC, mrbazoo, gunda | – | – | fine | fine | fine | fine | fine | fine |
| farmerA_b | quetch | wim, brin, ih_hctomas | fine | fine | fine | fine | fine | fine | fine | fine |
| keeper | esmer | keeper, ilo, esren, il_jaspa, ih_gorrin +2 | – | – | fine | fine | fine | fine | fine | fine |
| dallan | quetch | dallan, osk | fine | fine | fine | fine | fine | fine | fine | fine |
| worker_c | quetch | rhun | fine | – | fine | fine | fine | fine | fine | fine |
| groboKid2 | grobo | bibi | – | – | fine | fine | fine | fine | fine | fine |
| hesk_g_c | grobo | gurt | – | – | fine | fine | fine | fine | fine | fine |
| lharWoman_c | quetch | kesa | fine | – | fine | fine | fine | fine | fine | fine |
| xil_c | esmer | zp_tosk | – | – | fine | fine | fine | fine | fine | fine |

### Desert Island (12 looks)

| look | race | people | hair | beard | ears | face | neck | shoulders | hands | joins |
|---|---|---|---|---|---|---|---|---|---|---|
| bersimon | bunny | bersimon | fine | fine | fine | fine | fine | small | fine | not measured |
| keraooc | sphero | keraooc | – | fine | fine | fine | fine | fine | fine | not measured |
| magus | bunny | magus | fine | fine | fine | fine | fine | small | fine | not measured |
| archivist_b | quetch | bashir, zo_explorer | fine | – | fine | fine | small | fine | fine | not measured |
| hesk | bunny | hesk | fine | – | fine | fine | fine | small | fine | not measured |
| zmole2_h | mole | zmole2, dg_dig | – | – | fine | bad | fine | bad | small | not measured |
| desertkid_c | quetch | oni | fine | – | fine | fine | fine | fine | fine | not measured |
| lulu_b | quetch | safi | fine | – | fine | fine | fine | fine | fine | not measured |
| lulu_c | quetch | sc_pupa | fine | – | fine | fine | fine | fine | fine | not measured |
| archivist_c | quetch | dg_clerk | fine | – | fine | fine | fine | fine | fine | not measured |
| tim_c | quetch | sc_pupb | fine | – | fine | fine | fine | fine | fine | not measured |
| lulu_d | quetch | ow_tali | fine | – | fine | fine | fine | fine | fine | not measured |

### the other islands of Twinsun (7 looks)

| look | race | people | hair | beard | ears | face | neck | shoulders | hands | joins |
|---|---|---|---|---|---|---|---|---|---|---|
| nara_c | esmer | il_nessa, tyl_ysel, fr_pella, kn_nets, or_pick1 +1 | – | – | fine | fine | fine | fine | fine | not measured |
| zbee2_b | bee | ce_lanterns, or_carter | – | – | fine | fine | fine | fine | small | not measured |
| ztri2 | tri | ztri2, lh_tam, hs_worker2, il_tanek, il_avra +3 | fine | – | fine | fine | fine | fine | fine | not measured |
| p68Hessa | quetch | p68_hessa | fine | – | fine | fine | fine | fine | fine | not measured |
| p68Lio | quetch | p68_lio | fine | – | fine | fine | fine | fine | fine | not measured |
| p68Brannoc | quetch | p68_lock | fine | fine | fine | fine | fine | fine | fine | not measured |
| p68Merrow | bunny | p68_merrow | fine | – | fine | fine | fine | small | fine | not measured |

### Zeelich (16 looks)

| look | race | people | hair | beard | ears | face | neck | shoulders | hands | joins |
|---|---|---|---|---|---|---|---|---|---|---|
| baldino | grobo | baldino | – | – | fine | bad | fine | fine | fine | bad |
| ztri4 | tri | zm_dusa | fine | – | fine | fine | fine | fine | fine | not measured |
| zmole1 | mole | hs_worker3, zo_gant, ih_tesk, ug_foreman, pf_foreman | – | – | fine | bad | fine | bad | small | not measured |
| zmole1_b | mole | lf_wick, zo_tull, ug_fitter, pf_miner1, pf_miner2 | – | – | fine | bad | fine | bad | small | not measured |
| zmole2 | mole | hs_cook, il_pudd, pf_vill1, pf_vill2 | – | – | fine | bad | fine | bad | small | not measured |
| zmole2_b | mole | il_rudd, zo_marl, ug_carrier, ug_gauge | – | – | fine | bad | fine | bad | small | not measured |
| councilChair | esmer | chair, velo, ot_boss | – | – | fine | fine | fine | fine | fine | not measured |
| clerk_b | esmer | aven, ot_keep, ih_dobb | – | – | fine | fine | fine | fine | fine | not measured |
| kira | quetch | kira | fine | – | fine | fine | fine | fine | fine | not measured |
| keeper_c | esmer | marl | – | – | fine | fine | fine | fine | fine | not measured |
| xil_b | esmer | oshra, lf_oshra | – | – | fine | fine | fine | fine | fine | not measured |
| oku_c | esmer | fr_gubb | – | – | fine | fine | fine | fine | fine | not measured |
| zmole1_c | mole | pf_chaplain | – | – | fine | bad | fine | bad | small | not measured |
| nara_d | esmer | zr_yarra | – | – | fine | fine | fine | fine | fine | not measured |
| oku_d | esmer | zr_brask | – | – | fine | fine | fine | fine | fine | not measured |
| zmole2_c | mole | zr_tuppa | – | – | fine | bad | fine | bad | small | not measured |

### enemies, guards, bosses, and looks no person in the census wears (71 looks)

| look | race | people | hair | beard | ears | face | neck | shoulders | hands | joins |
|---|---|---|---|---|---|---|---|---|---|---|
| twinsen | quetch |  | not touched |  |  |  |  |  |  |  |
| ztri3 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri5 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri6 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri7 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri8 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri9 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| ztri10 | tri |  | fine | – | fine | fine | fine | fine | fine | not measured |
| fclone | fclone |  | – | – | fine | fine | fine | bad | fine | not measured |
| fcloneOld | fclone | p68_guard | – | – | fine | fine | fine | bad | fine | not measured |
| p68Edrin | quetch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| p68Corvel | bunny |  | fine | – | fine | fine | fine | small | fine | not measured |
| p68Pember | grobo |  | – | – | fine | fine | fine | fine | fine | not measured |
| p68Mayor | quetch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| p68Envoy | bee |  | – | – | fine | fine | fine | fine | small | not measured |
| p68Esmer | esmer |  | – | – | fine | fine | fine | fine | fine | not measured |
| vguard | quetch |  | fine | – | fine | bad | fine | fine | fine | not measured |
| vguardG | grobo |  | – | – | fine | bad | fine | fine | fine | not measured |
| tessa | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| docker1 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| docker2 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| docker3 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| arch1 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| arch2 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| arch3 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| reed1 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reed2 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reed3 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| docker1_b | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| docker1_c | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| bunnyKid1 | bunny |  | fine | – | fine | fine | fine | small | fine | not measured |
| bunnyKid2 | bunny |  | fine | – | fine | fine | fine | small | fine | not measured |
| groboW1 | grobo |  | – | – | fine | fine | fine | fine | fine | not measured |
| groboW2 | grobo |  | – | – | fine | fine | fine | fine | fine | not measured |
| groboW3 | grobo |  | – | – | fine | fine | fine | fine | fine | not measured |
| esmerW1 | esmer |  | – | – | fine | fine | fine | fine | fine | not measured |
| esmerW2 | esmer |  | – | – | fine | fine | fine | fine | fine | not measured |
| esmerKid1 | esmer |  | – | – | fine | fine | fine | fine | fine | not measured |
| esmerKid2 | esmer |  | – | – | fine | fine | fine | fine | fine | not measured |
| zbeeW1 | bee |  | – | – | fine | fine | fine | fine | small | not measured |
| zbeeKid1 | bee |  | – | – | fine | fine | fine | fine | small | not measured |
| zbeeKid2 | bee |  | – | – | fine | fine | fine | fine | small | not measured |
| zmoleW1 | mole |  | – | – | fine | bad | fine | bad | small | not measured |
| zmoleKid1 | mole |  | – | – | fine | bad | fine | bad | small | not measured |
| zmoleKid2 | mole |  | – | – | fine | bad | fine | bad | small | not measured |
| spheroW1 | sphero |  | – | – | fine | small | fine | fine | fine | not measured |
| spheroW2 | sphero |  | – | – | fine | small | fine | fine | fine | not measured |
| spheroW3 | sphero |  | – | – | fine | small | fine | fine | fine | not measured |
| spheroKid1 | sphero |  | – | – | fine | small | fine | fine | fine | not measured |
| spheroKid2 | sphero |  | – | – | fine | small | fine | fine | fine | not measured |
| canalW1 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| canalW2 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| canalKid1 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| canalKid2 | canal |  | fine | – | fine | fine | fine | small | fine | not measured |
| archW1 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| archW2 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| archKid1 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| archKid2 | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| reedW1 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reedW2 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reedW3 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reedKid1 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| reedKid2 | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
| lharMan_c | quetch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| sphero1_c | sphero |  | – | – | fine | fine | fine | fine | fine | not measured |
| sphero1_d | sphero |  | – | – | fine | fine | fine | fine | fine | not measured |
| zbee2_c | bee |  | – | – | fine | fine | fine | fine | small | not measured |
| zmole1_d | mole |  | – | – | fine | bad | fine | bad | small | not measured |
| zmole2_d | mole |  | – | – | fine | bad | fine | bad | small | not measured |
| arch1_c | arch |  | fine | – | fine | fine | fine | fine | fine | not measured |
| reed1_c | reed |  | – | – | fine | fine | fine | fine | fine | not measured |
