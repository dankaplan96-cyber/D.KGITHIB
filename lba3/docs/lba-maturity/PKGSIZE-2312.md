# Package size list (read-only study, lba3-w33 at ed629a3be)

MB = 1,048,576 bytes, as itch-build.mjs counts. Sizes are for the itch package (estimated: nothing was built).

## P1 old face/body models, ?grobo120=old: 7.54 MB
## Summary, largest first

| Group | MB | Why it can go | How sure |
|---|---|---|---|
| Old body/face models `_o120` (9) | 7.54 | only `?grobo120=old` | certain |
| Music originals replaced by `_m` variants (5) | 5.75 | index.html turns MUSIC208 on by default | certain |
| `_f0` models (6) | 4.31 | only `?islandfaces=old` / `?ondineface=old` | certain |
| `assets/voice` Classic banks | 4.13 | game converts a saved 'classic' to 'real'; voice lab stubbed in itch | certain (itch); desktop app loses `?voicelab` Classic |
| `_act0` models (3) | 3.76 | only `?acting=old` | certain |
| V1 Twinsen takes the narrator replaced (84) | 3.56 | narrOf() always picks the Dino-Fly | certain for default play (code reading; one listen to a sign) |
| Other opening music (3) | 3.36 | only `?opening=old/classic/188` | certain |
| V2 pre-TEXT-613 words (58) | 2.36 | only `?text613=old` | certain |
| `_ao` models (4) | 2.09 | no code asks (AO-155: switch not decided) | certain unused; owner may want to wire them |
| `_a175` | 0.89 | only `?arthur104=old` | certain |
| V3 lines now narration (11) | 0.47 | narration with no narrator entry is silent | likely |
| kit148, sleeve deltas | 0.34 | no path / `?sleeve=` | certain |
| V4 unused keys, old wording, duplicates (5) | 0.18 | no code path / later entry wins | certain |
| V5 shop labels and toast (7) | 0.07 | labels are not voiced | likely |
| **All of the above** | **about 38.8** | | |

## Also possible, not counted above

- Poly JSON rounding (no unpack step): pos/aoP to 4 decimals, nrm/sw to 3: 10.5 MB on the files still shipped (nrm and sw alone 5.5). Needs the owner's eye (before/after).
- assets/voice-el/manifest.json: drop voice, model, hash, fmt, bytes, lufs, peak, as, speed, i and packs.at[].h: 1.2 MB, no unpack step. Likely (voice.js reads none of the ones I searched for).
- Load art, 5 progressive JPEGs 1600x900, about 242 KB each (1.18 MB), full screen on the loading page: not larger than drawn; recompressing is a small gain and needs the eye. Not measured.

## Where to cut

tools/itch-build.mjs (it already re-writes the voice packs); the repository and the ?old comparisons keep their files.
Removing manifest entries in the repository instead would make tools/voices/dub.mjs see the V1 lines as missing and render them again (credits).

- assets/poly/bram_o120.json (0.84)
- assets/poly/councilC_o120.json (0.85)
- assets/poly/desertTrader_o120.json (0.84)
- assets/poly/doran_o120.json (0.81)
- assets/poly/farmerC_b_o120.json (0.77)
- assets/poly/farmerC_o120.json (0.83)
- assets/poly/hesk_g_o120.json (0.85)
- assets/poly/pim_o120.json (0.84)
- assets/poly/yorna_o120.json (0.92)

## P2 pre-face-pass p68 models, ?islandfaces=old / ?ondineface=old: 4.31 MB
- assets/poly/p68Brannoc_f0.json (0.81)
- assets/poly/p68Corvel_f0.json (0.63)
- assets/poly/p68Edrin_f0.json (0.68)
- assets/poly/p68Hessa_f0.json (0.74)
- assets/poly/p68Merrow_f0.json (0.65)
- assets/poly/p68Pember_f0.json (0.80)

## P3 ?acting=old models: 3.76 MB
- assets/poly/twinsen_act0.json (1.07)
- assets/poly/vesk_act0.json (0.40)
- assets/poly/zoe_act0.json (2.30)

## P4 baked-AO files never wired (AO-155): 2.09 MB
- assets/poly/dome118_ao.json (0.24)
- assets/poly/esmershuttle_ao.json (0.95)
- assets/poly/esmershuttle_fly_ao.json (0.78)
- assets/poly/props138_citadel_ao.json (0.13)

## P5 ?arthur104=old: 0.89 MB
- assets/poly/arthur_a175.json (0.89)

## P6 kit148, no code path: 0.20 MB
- assets/poly/kit148.json (0.20)

## P7 ?sleeve=old/hem deltas: 0.14 MB
- assets/poly/twinsen-sleevehem.json (0.06)
- assets/poly/twinsen-sleeveold.json (0.08)

## M1 originals replaced by _m variants (only ?music208=old): 5.75 MB (repository 6.71)
- assets/music/main_theme.mp3
- assets/music/village.mp3
- assets/music/island.mp3
- assets/music/desert_isle.mp3
- assets/music/zeelich.mp3

## M2 other opening cuts (only ?opening=...): 3.36 MB (repository 3.92)
- assets/music/opening.mp3
- assets/music/opening188.mp3
- assets/music/opening_nb.mp3

## V1 Twinsen recordings replaced by the Dino-Fly narrator (heard only with ?narrator=old): 3.56 MB, 84 lines (manifest ids in assets/voice-el)
- a_adit_sign [hero] WANNIE WORKS. CLOSED. (Someone has added: "DARK. BRING A LAMP.")
- a_case_away [hero] Nara's case. A note on the lid: BACK SOON. PAY IN THE JAR.
- a_conch_note [hero] A note under it, in Arthur's writing: DAD, YOU CAN BORROW IT. THE DINO
- a_jet_note [hero] A label on the strap, in Baldino's hand: TWINSEN. JUMP AND HOLD. ONE S
- a_jet_sign [hero] BALDINO'S TEST STEP. No ladder. That is the test.
- a_jet_tin [hero] A tin on the deck, with a note: IT WORKS! Inside, twenty kashes.
- c4_dallan_note [hero] (A memo on the desk: "Test bore pressure rising. Run test 14, then cap
- c6_heat_locked [hero] The station is locked. A label on the panel: FUSE MISSING. PROPERTY OF
- ct_kiosk_locked [hero] (TOWN WATER · PUMP ROOM. Locked. The pipe by the door is warm.)
- ct_plate_again [hero] (IRSA'S PUMP WORKS · MILL LANE · ZEELICH.)
- dp_bridge [hero] DANGER: BRIDGE OUT. The crew's bridge hangs in the chasm, torn loose f
- dp_bridge_home [hero] DANGER: BRIDGE OUT. Under it, in fresh chalk: USE THE STONES.
- dp_shutter [hero] HEAT SHUTTER. OPENS AT COOLING. The steel's too hot to touch.
- dt_keypad_dark [hero] (The keypad is dark. A tag on the barrier: POWER OFF · BORE TEST IN PR
- dx_far_locker1 [hero] A dock worker's locker. A note inside: "Out with the barges. If you go
- dx_hatch_note [hero] (The note: 'Drilling stopped. The ground SANG. Hole filled, no marker,
- dx_pack_note [hero] (His last page: 'Warm under the north ice again. Third season running.
- dx_store_ledger1 [hero] A ledger on a crate. HEAT CELLS: 40. CONNECTION KITS: 12.
- dx_store_ledger2 [hero] Every line is stamped the same: RESERVED, UPPER DISTRICTS.
- dx_store_shut [hero] PROJECT STORES. STAFF ONLY. A motor holds the shutter down. The Projec
- dx_way_words [hero] Words cut inside the niche: FOR THE LAST PILGRIM.
- e2_set_note2 [hero] A note under it, in Arthur's writing: DAD, HOLD IT OUT. IT WHISTLES FA
- e2_tube_note [hero] Another note in the pocket: WELL DONE, DAD! SOMETHING IN THE CELLAR HU
- e2b_canal_sign [hero] CLOUD CANAL. The cloud-boats tied up here once. The rings still hold. 
- e2b_dtin_kashes [hero] Ilka's old sample tin. Inside, some kashes in a label: FOR LUCK. I.
- hl_notice_camp [hero] LHAR IS AT THE MONASTERY. Don't sleep in the houses. The ground can't 
- hl_notice_home [hero] WELCOME HOME. The monks' cheese is in Lhamo's kitchen. Take some. Plea
- hl_notice_mend [hero] MENDING ROTA. Roofs first, then walls, then whatever Bero says. Soup a
- hl_notice_pack [hero] A notice in Yorna's hand: MOVING DAY. Sacks to the cart, the cart to t
- hl_obs_home [hero] Locked. A slate hangs on the door: SEFA, NEXT DOOR.
- hl_obs_pass [hero] Bolted from inside. Somebody in there is humming over the clicks of a 
- hs_cellplaque1 [hero] (A brass plaque on the rope: 'CELL 2'. Scratched under it in Esmer let
- hs_door_locked [hero] Locked. A good lock, new. The foreman's office is upstairs; this one i
- hs_notes1 [hero] (Vesk's notebook. Small, neat handwriting.) 'Found it on FunFrock's ol
- hs_notes2 [hero] 'Crystals to the boiler room. The workers are told: pipe fittings. Ord
- hs_notes3 [hero] 'The readings rise every day. Twinsun's people call it noise. Let them
- hs_plaque1 [hero] (A bronze plaque, green with age: 'SEALED BY ORDER OF THE CITADEL ISLA
- ih_knartas_44_37 [hero] The gas cans' store. A sign: NO NAKED FLAMES. Someone has added: OR SI
- ih_knartas_9_32 [hero] The village hall's lectern. Notices: SHIFT CHANGE AT SIX. SOUP AT GORR
- kc_fort_shelter [hero] (A side door marked SHELTER. Barred, and rusted solid. Wherever it goe
- kc_mill_locked [hero] Baldino's old mill room. A small lock. Scratched into the frame: SPARE
- kc_mill_tin [hero] (A biscuit tin of kashes and a note: "For whoever climbed up for the k
- kc_pump_plate [hero] (A brass plate on the big wheel: HIGH JET · FESTIVALS ONLY. The last f
- l_meter_1 [hero] Zoé's note on the meter: "Jumps when the ground hums. Three times toda
- lf_board_closed [hero] SKY-FERRY "PATIENCE". WEST PIER - MILL LANE. SAILINGS ON THE BELL. Pas
- lf_board_closed2 [hero] Someone has chalked under it, in a neat hand: NEXT SAILING ON TIME.
- lf_board_mill [hero] MILL LANE STEPS. SKY-FERRY TO WEST PIER. RING FOR THE FERRY.
- lf_board_open [hero] SKY-FERRY "PATIENCE". WEST PIER - MILL LANE. SAILINGS ON THE BELL. The
- lf_board_tea [hero] Chalked at the bottom: TEA ON DECK. ASK OSHRA.
- lf_hut_plate [hero] A brass plate by the door: 1. BRIDGE DOWN. 2. TRIP THE CATCH. 3. RING 
- ow_look_bell [hero] (A school hand-bell on a post. Scratched into the post: TALI'S GAME. N
- ow_look_board [hero] (An old blackboard from the School, lying in the sand. TALI 31. JOSS 2
- ow_look_board_c3 [hero] (Tali's blackboard, standing in the way. TALI 31. JOSS 2.)
- p182_line_note [hero] A card by the jar, in Nara's hand: LINES STICK TO CORD RINGS. TRY THE 
- pp_lh_lit [hero] (The lighthouse door. Locked. The lamp turns overhead: whoever keeps i
- pp_plaque [hero] The plaque: 'Twinsen and Zoé, who ended FunFrock's rule. It began in h
- pp_s28_after [hero] The crew's board. A new note: 'Who took my pipe sketch? Anko.'
- pp_s28_board [hero] The dig crew's bunkhouse. A board by the door: rosters, a lost-glove n
- pr_locked [hero] Locked. They've gone to the square, like everyone else.
- s231_locker1 [hero] A tin box inside. "FLOOD MONEY. For whoever gets the water down again.
- sw_gdoor_shut [hero] A little blue door with a brass star on it. Locked.
- tyl_board [hero] A postcard pinned beside the council's notice. A note under it: UNDELI
- vk_hs_pic2 [hero] (The old picture of Citadel's harbour is still in the back of the note
- w_kettle2 [hero] A note on the wall: "TEA: BY HAND."
- w_tw_tag [hero] A tag on the lever: "TEST PAIR. Won't talk. -B"
- w4r_card [hero] A postcard of Otringal's harbour, pinned behind the bar. "Playing for 
- w4r_card_again [hero] Raph's postcard. Otringal's harbour. "Four strings too many."
- w5c_door_shut [hero] A low stone door. No handle, no keyhole. A chain runs from its top to 
- w5n_list_done [hero] Most lines are crossed out now.
- w5n_list_none [hero] Underneath: 'More once you own more gadgets.'
- w7m_back_shut [hero] A back door. Bolted from inside.
- w7m_tag [hero] A clamp on the lift's lever, and a tag: HELD. UNCLAIMED GOODS. KEY AT 
- w7m_tag_again [hero] HELD. KEY AT THE BAGGAGE CLAIM.
- w8q_slate [hero] A slate by the tent's door: WEATHER WIZARD. QUIET, PLEASE: LISTENING T
- zd67_north [hero] NEXT DOOR, says the plate. The loaf means Snuff's bakehouse. This door
- zd67_south [hero] Tuppa's house. Locked. She's out by her washing line most days.
- zh_closed_council [hero] A notice on the door: COUNCIL. HEARINGS BY PETITION ONLY. Barred.
- zh_closed_depot [hero] PROJECT STORES. STAFF ONLY. The lock is new.
- zh_closed_hut [hero] The Project's control hut. Locked.
- zh_closed_mill [hero] Oku's padlock. Nobody goes in while the sails turn.
- zh_closed_mill_old [hero] The old mill's door is nailed shut. Its stair goes round the outside.
- zh_nara_slate [hero] XIL - CITADEL. 40 POTS. EVERY FLIGHT.
- zt_cistern [hero] (MILL LANE CISTERN. Filled by cart from the dock. Kept by the quarter.
- zt_works_sign [hero] (IRSA'S PUMP WORKS. Pumps built, mended and listened to.)

## V2 recordings of pre-TEXT-613 words (only ?text613=old): 2.36 MB, 58 lines (manifest ids in assets/voice-el)
- shd_cordial [or_pell] Drunk on the spot: all your magic back.
- t613old_an_evac [anatole] Citadel's packing? We'll keep the pitch warm. Somebody has to.
- t613old_c1_tw_morning_pump [hero] ("Her"? Sendell said nothing more. But every time that pump ran, the c
- t613old_c1_tw_water [hero] Water, and steaming hot. Vesk can explain that at his station.
- t613old_c10_bal_1 [baldino] Five stations, five friends, one minute. The mains under Citadel, the 
- t613old_c10_bal_2 [baldino] My relays hook into each station's old machine and talk through it. Wh
- t613old_c10_bal_3 [baldino] Each one runs on what its station has: water, wind, steam, light. Toge
- t613old_c10_bal_after [baldino] Five relays, five friends. And Twinsen, the relays are delicate. Don't
- t613old_c10_bal_pair [baldino] You've met my test pair. Out there the old machines carry the signal, 
- t613old_c10_tw_b1 [hero] Then we need friends at five stations, and a way to reach them all.
- t613old_c2_tw_sealed0 [hero] He locked it behind him.
- t613old_c3_vesk_coil [vesk] Into the sand? Then what's left comes to this console. Somebody has to
- t613old_c4_tw_ilka2 [hero] Then I need the notebook.
- t613old_c8_zoe_radio [zoe] Twinsen, I heard. The lighthouse relays to Zeelich's council. If they 
- t613old_cn_kell_2b [zl_kell] Not on my landing. The service door's at the top, by the cistern, and 
- t613old_df_bal_open [baldino] One more thing. I made your Dino-Fly a harness from Hesk's spare glide
- t613old_ev_zoe_cart [zoe] That gate's been shut since they closed Mira's office. The culvert und
- t613old_hl_sefa_council [keeper] The second sun's beam reaches the crystal every day now. I log it. Som
- t613old_hs_worker2_l-1 [hs_worker2] I've started writing it all down. The hostel, the dig, you. Somebody s
- t613old_idle_dallan_evacuation [dallan] Citadel by the list? I've written lists like that. I'm taking Ilka's p
- t613old_ih_jorr_net [ih_jorr] Mother sends bread to the bore every morning. I carry it. Dallan says 
- t613old_ih_knartas_22_15 [hero] A bed and, beside it, the dig's map pinned to the wall. The foreman sl
- t613old_ih_liwa_net [ih_liwa] The plaza's busy again. Half the talk is relays, the other half is cak
- t613old_il_zett_crisis [il_zett] The Project wants our nectar at their price. Pello said no. I press an
- t613old_ip_ld_load2_after [ld_load2] The shuttles fly wide of the meadows now. My cousins can sleep again. 
- t613old_ip_ot_sweep_after [ot_sweep] Clean benches for the council's good news. Somebody has to.
- t613old_ip_pf_vill1_home [pf_vill1] Half heat for every house, even Wannie houses! My stove can finally re
- t613old_k_brosk_2 [dtrader] The stair's up the side. I'd go, but somebody has to mind the stall.
- t613old_lf_s_mid_c1 [lf_ossel] Not one sailing missed. You can set your watch by her. I do.
- t613old_lf_s_mid_w1 [lf_wick] The shuttles fly again. I still take the ferry. Too high, shuttles.
- t613old_lf_s_network_o1 [oshra] Engineers on every sailing. They drink it strong and talk about relays
- t613old_lf_s_pre_c1 [lf_ossel] Mill Lane, on time. I said she'd sail.
- t613old_lf_s_pre_w1 [lf_wick] The Project grounded everything that flies. Nobody thought to ground a
- t613old_nw_bal_iso [baldino] One more thing. The code line at the station is old Project cable, and
- t613old_nw_ilka_after [ilka] The wheel kicks four, and rests. I've stopped noticing.
- t613old_nw_mira_after [mira] Four, and a rest. I'm counting along with your boy.
- t613old_nw_radio_irsa [zl_irsa] Kell's lane is holding. So am I.
- t613old_nw_radio_zoe [zoe] Lighthouse holding. The needle is perfectly still, and so am I.
- t613old_nw_yorna_2 [yorna] He's right. And I'm coming too: somebody has to tell him when to let g
- t613old_pr_mira_2b [mira] All right, it's the well. Here's the key to the lid. Find the fault an
- t613old_pr_tw_kettle2 [hero] Next door's kettle furred up with these since breakfast. Pipes don't d
- t613old_pr_zoe_kettle_wait [zoe] Show Mira the crystals. Pipes don't grow those.
- t613old_rf_tashi [lhar1] Somebody has to mind the brake while the line still kicks. Today that'
- t613old_rs_felix_dry [felix] No water in the well, plenty in the harbour. The crabs won't share it.
- t613old_rs_garrick_gone [garrick] The tulips didn't like that light over the fortress. Neither did I.
- t613old_rs_lh_grum_mend [lh_grum] Down the lift with a sack of slates, up with an empty sack. Somebody h
- t613old_rs_lh_sana_0 [lh_sana] Yorna keeps us all in order. Somebody has to.
- t613old_rs_luc_dry [luc] No water in the well, so it's all bottled from the harbour. Prices up,
- t613old_rs_velo_c0 [velo] The council's guards check every departure now. I check the guards. So
- t613old_sw_fo_quiet1 [fosse] Listen. Nothing. Twelve years, and now a quiet day.
- t613old_tyl_oma_2 [zr_oma] Clinic Row! The doctor moved up to Otringal before my time. Take it, i
- t613old_w8t_weaver [weaver] The sail held through the whole blow. I still check it every morning. 
- t613old_zh_wenna_council-2 [zh_wenna] Oku's up at the council house. Someone has to grind the flour.
- t613old_zh_wenna_late-2 [zh_wenna] The ground is quiet. The post outside is still dark.
- t613old_zh_wenna_network-2 [zh_wenna] The ground still knocks. The post outside is still dark.
- t613old_zr_yar_council-2 [zr_yarra] If the council stops the Project, who buys fruit at the depot? Nobody 
- t613old_zr_yar_pre-2 [zr_yarra] The depot crews buy a basket a day. The Sunbridge Project pays on time
- t613old_zt_irsa_after [zl_irsa] Three and a rest. I have it pinned over the bench now. Somebody ought 

## V3 Twinsen recordings of lines now said by narration (silent in game today): 0.47 MB, 11 lines (manifest ids in assets/voice-el)
- ip_cache_look [hero] A supply crate, nailed shut and forgotten. A label: OLD WATCH. Inside,
- ip_cache_spied [hero] The crate from the telescope. A label: OLD WATCH. Inside, someone's pa
- ip_clapper_look [hero] An iron clapper, lying by the ore cart. Too heavy for a Wannie to carr
- ip_light_dark [hero] The quay light: a lamp house on a post. The lamp is there, but the len
- ip_light_lit [hero] The quay light turns slowly, sweeping the clouds.
- ip_scope_1 [hero] Through the old telescope: the islands, small and bright on the clouds
- ip_scope_2 [hero] On the Orchard's far edge, past the last trees, a crate sits alone by 
- ip_scope_after [hero] On the Orchard's far edge, the spot where the lost crate stood is empt
- pp_hall_dark [hero] Pupils' voices behind the door: 'Who's there? We can't see a thing in 
- pp_hall_lit [hero] Through the door: pages turning, and someone practising the wind spell
- pp_s40_door [hero] Bashir's house. A girl at the shutters: 'Grandpa's by the loom. He'll 

## V4 unused keys, one old wording, two shadowed duplicates: 0.18 MB, 5 lines (manifest ids in assets/voice-el)
- pr_tw_ball [hero] The ball is being pulled toward the wall!
- pr_tw_sendell [hero] (Sendell. Twinsun's goddess. Twelve years, and not a word from her unt
- pp_lh_dark [hero] (The lighthouse door. Locked. The lamp up top has been dark for years.
- c7_sendell_1 [sendell] Twinsen.
- lf_ossel_on_late-1 [lf_ossel] The line is on the council's map now. Printed. In ink.

## V5 shop labels / toast recordings (likely never played): 0.07 MB, 7 lines (manifest ids in assets/voice-el)
- a_sh_lantern [ce_lanterns] Brass lantern
- ip_sh_boss [ot_boss] Madam Orla's back room
- ip_sh_cordial [or_pell] Nectar cordial
- ip_sh_lant [ce_lanterns] Zella's lantern stand
- ip_sh_lens [ot_boss] A harbour light's lens
- ip_sh_pell [or_pell] Pello's press house
- sh_why_mp [or_pell] Your magic is full.

## Classic voice banks: assets/voice/*, 4.13 MB
- whole folder (the game no longer offers Classic: main.js ~line 507-513; voice lab is stubbed in itch)

## The models gzipped in the itch zip (row 467): parked, 23.12

They would take 13.5 MB of the package in place of 140. A player would gain nothing: itch's servers already send JSON
gzipped (LOAD-613.md, seen on other games' files), so the download stays the same, and the page itself would have the
unpacking to do, on its main thread. It is only room under itch's 500 MB. The package is 438 MB with our stop at 470.
Take it up when a build comes near 470: a wrapper of `fetch` in the itch page alone (tools/itch-build.mjs) for
`assets/poly/*.json`, `DecompressionStream`, and a small unpacker of our own for browsers without it. `kitRetry`
(src/game/fetchretry.js) reads the body bit by bit and needs the answer to stay a stream.
