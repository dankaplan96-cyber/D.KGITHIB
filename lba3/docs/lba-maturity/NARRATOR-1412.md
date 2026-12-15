# NARRATOR-1412: signs, boards, notes and locked doors read by the Dino-Fly (15.12)

The owner, 15.12 (approved, no sample round): every sign, notice board, note and locked-door text that shows as text
is spoken in the Dino-Fly's existing ElevenLabs voice (speaker `dinofly`, the voice of `df_pet`, `df_rumble`,
`df_again`, `df_dino_ready`). Twinsen keeps his own thoughts and looks. The words are unchanged. No new English or
Hebrew text was added.

Built on `ccr-c1c2c4b9-dep6ed` at d088b1063, branch `narrator-1412`. Switch: on by default; `?narrator=old` restores
the old behaviour (narration silent, Twinsen reading what he read).

Evidence labels: **Source only**, **Automated runtime only (SwiftShader)**, **Rendered, not auditioned**. Nobody
listened to any file. Nothing here says how a line sounds.

## What a player gets

- A box with no speaker (narration: `g.say('', ...)`, `['narrator', key]`, a signpost, a plate, a door's line) whose
  line is one of the listed texts is read aloud by the Dino-Fly. The box, its name, colour and text are unchanged.
- In Twinsen's box, a listed line (a sign or note he used to read in his own voice, or one of Nell's list lines that had
  no file) is read by the Dino-Fly instead. Nobody's mouth moves for it: the reader is not on screen. His other lines
  in the same box stay his.
- The choice is made line by line. A narration box that holds a sign and an event line voices the sign only. The
  event line keeps the typing blip, as before.
- Voice Style English only. With Twinsunian, narration keeps the typing blip and Twinsen his babble, as before.
- Instant reveal, advancing and closing behave as for every dubbed line (the voice is released on the next line or on
  close; a change of reader releases the previous voice first). Music ducks while the Dino-Fly reads, as for speech.
- Old saves: nothing saved changes.

## How it works

| Part | File |
|---|---|
| The list: `narrator` (key and chapter for each), `narratorAbout` | `tools/voices/dub-lines.json` |
| Collection: each listed key as a `dinofly` line, alone (no previous / next text), marked `narr`; written into the manifest entry as `narr: 1` | `tools/voices/dub.mjs` `collect()`, `dub()` |
| Runtime: `NARR1412` switch, `NARR_IDX` (words to the Dino-Fly's entry, built from the manifest's `narr` entries), `narrOf(nameKey, text)` (only for a narration box or Twinsen's), `Babble._narrate` (per line), `prepareLines` (a box's listed lines fetched when it opens), `driveMouth` (no mouth for a read line), the pet's pack weighting and `dubAhead` skip `narr` entries | `src/engine/voice.js` |
| Files | `assets/voice-el/<name>.mp3`, `manifest.json`, packs |
| Test | `tests/narrator-1412.mjs` |

A key Twinsen also says keeps his own file under its old name (for `?narrator=old`). The Dino-Fly's copy is named
`<key>@dinofly`. Keys with the same words share one file (for example the drought and wet states of a board).

## The rule used to choose

- **In:** the text of something written that is read (a sign, signpost, name plate, notice or departure board, poster,
  slate, label, tag, card, note, letter, ledger or order page, news sheet), and the line of a locked, shut, barred or
  bolted door.
- **Out:** event narration ("He turns the copper tap shut."), looks at things that only mention writing in passing,
  murals and carvings, console screens and gauges, scene and time cards, the journal, objectives, hints, toasts and
  close-up panels, the postcard viewer.
- **Twinsen's lines:** moved only when the written words (or the locked door) are the whole point of the line and it
  has no first-person or judging remark of his. Looks at objects (crates, stalls, chests, posts, levers), finds and
  deductions stay his.
- **Cannot be voiced:** lines with a placeholder filled at run time: `il_signpost`, `il_warn` ("A sign: {w}."),
  `fx_board`, `bl_gate1`, `t6_door_wait`. They stay as before.

## Count and cost

- **330 keys** voiced as **322 files** (8 keys share their words with another: one file each).
  - 78 moved from Twinsen's voice, 4 said in his box that had no file, 248 narration lines that had no voice.
- **Characters sent:** 27,520, in one render (`dub.mjs dub --rate 0.44 --nopack`, then `pack.mjs`). The account's
  counter moved 12,070 (from 12,467 to 24,537 of 159,139). Nothing else was rendered. No existing line was
  rendered again.
- **Manifest:** 322 entries added, 0 changed, 0 removed. Packs: only the last pack of each chapter group was
  rewritten (13 replaced, 6 new). `pack.mjs --check`: up to date (5,830 lines). `dub.mjs usage --offline`: 0
  pending.

## The voiced keys

### Moved from Twinsen (78)

| Key | Chapter (pack) | File | Text |
|---|---|---|---|
| `a_jet_sign` | project | `a_jet_sign@dinofly` | BALDINO'S TEST STEP. No ladder. That is the test. |
| `a_conch_note` | project | `a_conch_note@dinofly` | A note under it, in Arthur's writing: DAD, YOU CAN BORROW IT. THE DINO-FLY ANSWERS. |
| `a_jet_note` | project | `a_jet_note@dinofly` | A label on the strap, in Baldino's hand: TWINSEN. JUMP AND HOLD. ONE STOREY ONLY. TRY T... |
| `e2_set_note2` | project | `e2_set_note2@dinofly` | A note under it, in Arthur's writing: DAD, HOLD IT OUT. IT WHISTLES FASTER NEAR THINGS ... |
| `e2_tube_note` | project | `e2_tube_note@dinofly` | Another note in the pocket: WELL DONE, DAD! SOMETHING IN THE CELLAR HUMS TOO. AND IF YO... |
| `a_adit_sign` | project | `a_adit_sign@dinofly` | WANNIE WORKS. CLOSED. (Someone has added: "DARK. BRING A LAMP.") |
| `a_case_away` | project | `a_case_away@dinofly` | Nara's case. A note on the lid: BACK SOON. PAY IN THE JAR. |
| `a_jet_tin` | project | `a_jet_tin@dinofly` | A tin on the deck, with a note: IT WORKS! Inside, twenty kashes. |
| `e2b_dtin_kashes` | project | `e2b_dtin_kashes@dinofly` | Ilka's old sample tin. Inside, some kashes in a label: FOR LUCK. I. |
| `ct_plate_again` | project | `ct_plate_again@dinofly` | (IRSA'S PUMP WORKS · MILL LANE · ZEELICH.) |
| `ct_kiosk_locked` | well | `ct_kiosk_locked@dinofly` | (TOWN WATER · PUMP ROOM. Locked. The pipe by the door is warm.) |
| `dp_bridge` | shell | `dp_bridge@dinofly` | DANGER: BRIDGE OUT. The crew's bridge hangs in the chasm, torn loose from the far side. |
| `dp_bridge_home` | shell | `dp_bridge_home@dinofly` | DANGER: BRIDGE OUT. Under it, in fresh chalk: USE THE STONES. |
| `dp_shutter` | shell | `dp_shutter@dinofly` | HEAT SHUTTER. OPENS AT COOLING. The steel's too hot to touch. |
| `dx_far_locker1` | dig | `dx_far_locker1@dinofly` | A dock worker's locker. A note inside: "Out with the barges. If you got here without on... |
| `dx_store_ledger1` | dig | `dx_store_ledger1@dinofly` | A ledger on a crate. HEAT CELLS: 40. CONNECTION KITS: 12. |
| `dx_store_ledger2` | dig | `dx_store_ledger2@dinofly` | Every line is stamped the same: RESERVED, UPPER DISTRICTS. |
| `dx_store_shut` | dig | `dx_store_shut@dinofly` | PROJECT STORES. STAFF ONLY. A motor holds the shutter down. The Project's kind. |
| `dx_hatch_note` | dig | `dx_hatch_note@dinofly` | (The note: 'Drilling stopped. The ground SANG. Hole filled, no marker, by order.') |
| `dx_pack_note` | dig | `dx_pack_note@dinofly` | (His last page: 'Warm under the north ice again. Third season running. Nobody believes ... |
| `dx_way_words` | dig | `dx_way_words@dinofly` | Words cut inside the niche: FOR THE LAST PILGRIM. |
| `e2b_canal_sign` | project | `e2b_canal_sign@dinofly` | CLOUD CANAL. The cloud-boats tied up here once. The rings still hold. The boats are gone. |
| `hl_obs_home` | home | `hl_obs_home@dinofly` | Locked. A slate hangs on the door: SEFA, NEXT DOOR. |
| `hl_obs_pass` | pass | `hl_obs_pass@dinofly` | Bolted from inside. Somebody in there is humming over the clicks of a big brass instrum... |
| `hl_notice_camp` | pass | `hl_notice_camp@dinofly` | LHAR IS AT THE MONASTERY. Don't sleep in the houses. The ground can't be trusted. - Yorna |
| `hl_notice_home` | home | `hl_notice_home@dinofly` | WELCOME HOME. The monks' cheese is in Lhamo's kitchen. Take some. Please. |
| `hl_notice_mend` | pass | `hl_notice_mend@dinofly` | MENDING ROTA. Roofs first, then walls, then whatever Bero says. Soup at Lhamo's at noon... |
| `hl_notice_pack` | pass | `hl_notice_pack@dinofly` | A notice in Yorna's hand: MOVING DAY. Sacks to the cart, the cart to the lift. Old ones... |
| `hs_door_locked` | well | `hs_door_locked@dinofly` | Locked. A good lock, new. The foreman's office is upstairs; this one isn't his. |
| `ih_knartas_44_37` | home | `ih_knartas_44_37@dinofly` | The gas cans' store. A sign: NO NAKED FLAMES. Someone has added: OR SINGING. |
| `ih_knartas_9_32` | home | `ih_knartas_9_32@dinofly` | The village hall's lectern. Notices: SHIFT CHANGE AT SIX. SOUP AT GORRIN'S. |
| `kc_mill_locked` | well | `kc_mill_locked@dinofly` | Baldino's old mill room. A small lock. Scratched into the frame: SPARE KEY UP TOP · B. |
| `kc_mill_tin` | well | `kc_mill_tin@dinofly` | (A biscuit tin of kashes and a note: "For whoever climbed up for the key. Buy Oku a dri... |
| `kc_pump_plate` | well | `kc_pump_plate@dinofly` | (A brass plate on the big wheel: HIGH JET · FESTIVALS ONLY. The last festival was a lon... |
| `kc_fort_shelter` | well | `kc_fort_shelter@dinofly` | (A side door marked SHELTER. Barred, and rusted solid. Wherever it goes, it doesn't go ... |
| `l_meter_1` | project | `l_meter_1@dinofly` | Zoé's note on the meter: "Jumps when the ground hums. Three times today. -Z" |
| `lf_board_closed` | zeelich | `lf_board_closed@dinofly` | SKY-FERRY "PATIENCE". WEST PIER - MILL LANE. SAILINGS ON THE BELL. Pasted across it: LI... |
| `lf_board_closed2` | zeelich | `lf_board_closed2@dinofly` | Someone has chalked under it, in a neat hand: NEXT SAILING ON TIME. |
| `lf_board_mill` | zeelich | `lf_board_mill@dinofly` | MILL LANE STEPS. SKY-FERRY TO WEST PIER. RING FOR THE FERRY. |
| `lf_board_open` | zeelich | `lf_board_open@dinofly` | SKY-FERRY "PATIENCE". WEST PIER - MILL LANE. SAILINGS ON THE BELL. The LINE CLOSED stri... |
| `lf_board_tea` | zeelich | `lf_board_tea@dinofly` | Chalked at the bottom: TEA ON DECK. ASK OSHRA. |
| `lf_hut_plate` | zeelich | `lf_hut_plate@dinofly` | A brass plate by the door: 1. BRIDGE DOWN. 2. TRIP THE CATCH. 3. RING OFF. |
| `ow_look_bell` | dig | `ow_look_bell@dinofly` | (A school hand-bell on a post. Scratched into the post: TALI'S GAME. NOT STRAIGHT.) |
| `ow_look_board` | dig | `ow_look_board@dinofly` | (An old blackboard from the School, lying in the sand. TALI 31. JOSS 2.) |
| `ow_look_board_c3` | dig | `ow_look_board_c3@dinofly` | (Tali's blackboard, standing in the way. TALI 31. JOSS 2.) |
| `p182_line_note` | project | `p182_line_note@dinofly` | A card by the jar, in Nara's hand: LINES STICK TO CORD RINGS. TRY THE OLD CLOUD CANAL. ... |
| `pp_lh_dark` | dig | `pp_lh_dark@dinofly` | (The lighthouse door. Locked. Nobody keeps it any more: the lamp up top runs by itself.) |
| `pp_lh_lit` | dig | `pp_lh_lit@dinofly` | (The lighthouse door. Locked. The lamp turns overhead: whoever keeps it is up there now.) |
| `pp_plaque` | dig | `pp_plaque@dinofly` | The plaque: 'Twinsen and Zoé, who ended FunFrock's rule. It began in his asylum.' |
| `pp_s28_after` | dig | `pp_s28_after@dinofly` | The crew's board. A new note: 'Who took my pipe sketch? Anko.' |
| `pp_s28_board` | dig | `pp_s28_board@dinofly` | The dig crew's bunkhouse. A board by the door: rosters, a lost-glove notice, and Survey... |
| `pr_locked` | well | `pr_locked@dinofly` | Locked. They've gone to the square, like everyone else. |
| `c4_dallan_note` | dig | `c4_dallan_note@dinofly` | (A memo on the desk: "Test bore pressure rising. Run test 14, then cap it. Signed: Dall... |
| `c6_heat_locked` | pass | `c6_heat_locked@dinofly` | The station is locked. A label on the panel: FUSE MISSING. PROPERTY OF THE SUNBRIDGE PR... |
| `dt_keypad_dark` | dig | `dt_keypad_dark@dinofly` | (The keypad is dark. A tag on the barrier: POWER OFF · BORE TEST IN PROGRESS.) |
| `s231_locker1` | home | `s231_locker1@dinofly` | A tin box inside. "FLOOD MONEY. For whoever gets the water down again. R." |
| `sw_gdoor_shut` | well | `sw_gdoor_shut@dinofly` | A little blue door with a brass star on it. Locked. |
| `tyl_board` | zeelich | `tyl_board@dinofly` | A postcard pinned beside the council's notice. A note under it: UNDELIVERABLE. ANYONE? |
| `w4r_card` | project | `w4r_card@dinofly` | A postcard of Otringal's harbour, pinned behind the bar. "Playing for tourists. Four st... |
| `w4r_card_again` | project | `w4r_card_again@dinofly` | Raph's postcard. Otringal's harbour. "Four strings too many." |
| `w5c_door_shut` | dig | `w5c_door_shut@dinofly` | A low stone door. No handle, no keyhole. A chain runs from its top to the basin. |
| `w7m_back_shut` | evacuation | `w7m_back_shut@dinofly` | A back door. Bolted from inside. |
| `w7m_tag` | evacuation | `w7m_tag@dinofly` | A clamp on the lift's lever, and a tag: HELD. UNCLAIMED GOODS. KEY AT THE BAGGAGE CLAIM. |
| `w7m_tag_again` | evacuation | `w7m_tag_again@dinofly` | HELD. KEY AT THE BAGGAGE CLAIM. |
| `w_tw_tag` | zeelich | `w_tw_tag@dinofly` | A tag on the lever: "TEST PAIR. Won't talk. -B" |
| `w_kettle2` | zeelich | `w_kettle2@dinofly` | A note on the wall: "TEA: BY HAND." |
| `zd67_north` | zeelich | `zd67_north@dinofly` | NEXT DOOR, says the plate. The loaf means Snuff's bakehouse. This door stays shut. |
| `zd67_south` | zeelich | `zd67_south@dinofly` | Tuppa's house. Locked. She's out by her washing line most days. |
| `zh_closed_council` | council | `zh_closed_council@dinofly` | A notice on the door: COUNCIL. HEARINGS BY PETITION ONLY. Barred. |
| `zh_closed_depot` | zeelich | `zh_closed_depot@dinofly` | PROJECT STORES. STAFF ONLY. The lock is new. |
| `zh_closed_hut` | zeelich | `zh_closed_hut@dinofly` | The Project's control hut. Locked. |
| `zh_closed_mill` | zeelich | `zh_closed_mill@dinofly` | Oku's padlock. Nobody goes in while the sails turn. |
| `zh_closed_mill_old` | zeelich | `zh_closed_mill_old@dinofly` | The old mill's door is nailed shut. Its stair goes round the outside. |
| `zh_nara_slate` | zeelich | `zh_nara_slate@dinofly` | XIL - CITADEL. 40 POTS. EVERY FLIGHT. |
| `zt_cistern` | zeelich | `zt_cistern@dinofly` | (MILL LANE CISTERN. Filled by cart from the dock. Kept by the quarter.) |
| `zt_works_sign` | zeelich | `zt_works_sign@dinofly` | (IRSA'S PUMP WORKS. Pumps built, mended and listened to.) |
| `w5n_list_none` | dig | `w5n_list_none@dinofly` | Underneath: 'More once you own more gadgets.' |
| `w5n_list_done` | dig | `w5n_list_done@dinofly` | Most lines are crossed out now. |

### Said in Twinsen's box with no file before (4)

| Key | Chapter (pack) | File | Text |
|---|---|---|---|
| `w5n_list_head` | dig | `w5n_list_head` | Nell's chalk list, on the end of her bench: |
| `w5n_list_lance` | dig | `w5n_list_lance` | PUMP LANCE: an Esmer pressure bulb. Pello on the Orchard has one. 15 K. |
| `w5n_list_flask` | dig | `w5n_list_flask` | HEAT FLASK: a copper sleeve. Ask Tashi in Lhar. 20 K. |
| `w5n_list_pack` | dig | `w5n_list_pack` | HOP-PACK: Baldino's three prototype tins. Ask him where. 25 K. |

### New: narration that had no voice (248)

<details><summary>248 keys</summary>

| Key | Chapter (pack) | File | Text |
|---|---|---|---|
| `bh_book` | balances | `bh_book` | (The order book, open on its stand. A standing order in a firm hand: SUNBRIDGE PROJECT.... |
| `bh_book2` | balances | `bh_book2` | (Below it, newer: B-7 REGULATOR. DESIGN, FIGURES AND ALL COPIES SOLD TO THE SUNBRIDGE P... |
| `bh_card` | balances | `bh_card` | (On the empty saddle beside the coil hangs a test card: B-7. REPAIRED: T. HOUSE TEST: 3... |
| `bh_crates` | balances | `bh_crates` | (Crates stencilled BALANCE WORKS · SUNBRIDGE PROJECT. One, apart, says REGULATOR ASSEMB... |
| `bh_crates_held` | balances | `bh_crates_held` | (The same crates, with HELD chalked across every lid.) |
| `bl_board_read` | ballastra | `bl_board_read` | (The district's notice board: WATER ROTA, UPPER TERRACE FIRST. And, newer: THE CRADLE H... |
| `bl_drawings` | ballastra | `bl_drawings` | (Pencil drawings of a regulator. 'B-7' is crossed out, and beside it: 'B-8: no glaze in... |
| `bl_plan_read` | ballastra | `bl_plan_read` | (Halden's plan: the pump room in the arch's west pier, and beside the upper terrace's o... |
| `bl_plates` | ballastra | `bl_plates` | (Brass plates on the outlets: UPPER TERRACE · PRIORITY, three times. One small plate lo... |
| `bl_sign` | ballastra | `bl_sign` | (Chalk on the shed door: AT THE LIFT. FOUR DAYS. NOT IN A GOOD MOOD. T.) |
| `bl_door_stuck` | ballastra | `bl_door_stuck` | (Swollen tight. It won't open by hand.) |
| `wk_bay2` | survey | `wk_bay2` | (A brass plaque: BAY 2. A WAKING WITH THE FLOOR RING LEFT OPEN. TWO NEIGHBOURING CRADLE... |
| `wk_bell_tied` | survey | `wk_bell_tied` | (The flood bell's clapper is tied fast to the frame. A tag on the knot: KEEP SILENT. TH... |
| `wk_board` | survey | `wk_board` | (A board by the door, pinned with old requests. Every one is stamped DEFERRED.) |
| `wk_board2` | survey | `wk_board2` | (The requests board. New cards, in the families' own hands: ASKING. And a few: NOT YET.... |
| `wk_card` | survey | `wk_card` | (J-17. A card in a brass slot, in a young man's hand: 'Wake me in ten years, or when my... |
| `wk_ledger` | survey | `wk_ledger` | (The keepers' ledger, J-17's page. W. MELL ASKS. DEFERRED: CONDITIONS. Twenty-four time... |
| `c17_ev_card1` | home | `c17_ev_card1` | The catalogue, under F: 'FUNFROCK. Wrote in three books. Never again.' |
| `c17_ev_card2` | home | `c17_ev_card2` | 'Tides of the Twin Suns: back wall, by the ladder. Stones of Principal Island: back wal... |
| `c17_ev_bk_tides` | home | `c17_ev_bk_tides` | In the margin, in FunFrock's square hand: 'Heat under this island. Survey it, before an... |
| `c17_ev_bk_stones` | home | `c17_ev_bk_stones` | 'Survey No. 1 goes in the records cabinet. One half of its key for the officer, one for... |
| `c17_ev_bk_locks` | home | `c17_ev_bk_locks` | 'Cabinet lock: ask the maker.' Beside it, drawn small, a lock with a B on it. |
| `c17_ev_file1` | home | `c17_ev_file1` | SURVEY No. 1. The heat under Principal Island and Citadel. By order of FunFrock. |
| `c17_ev_file2` | home | `c17_ev_file2` | Page after page of figures: how deep the heat lies, how much the rock holds, where a pi... |
| `c17_ev_file3` | home | `c17_ev_file3` | At the foot of the last page: 'Enough heat for every house, or for one great shield. No... |
| `c17_letter` | home | `c17_letter` | (Inside, one line:) "The council cannot sit in the cold. They ask for the one who was t... |
| `c1_gate_form` | well | `c1_gate_form` | A card on the gate: PROJECT FLIGHTS. Show your signed flight form. Forms at the ticket ... |
| `tm_gate_shut` | well | `tm_gate_shut` | The gate is shut. GROUNDED: passenger flights suspended by the Sunbridge Project. |
| `port_grounded` | well | `port_grounded` | A note on the ship's hatch: "All passenger flights grounded by order of the Sunbridge P... |
| `port_board` | well | `port_board` | CITADEL SPACEPORT · Departures: Zeelich Spaceport, by spaceship. For Zeelich's islands,... |
| `port_board_evac` | well | `port_board_evac` | CITADEL SPACEPORT · Project ships to Zeelich: boarding by the Project's list at the gat... |
| `zt_board` | well | `zt_board` | ZEELICH SPACEPORT · Departures: Twinsun, Citadel Spaceport, by spaceship from pad one. ... |
| `zt_board_council` | well | `zt_board_council` | ZEELICH SPACEPORT · Departures: Twinsun, Citadel Spaceport, by spaceship from pad one. ... |
| `c8_farm_sign` | evacuation | `c8_farm_sign` | (A board, freshly painted: HILL FARMS, three goats and an arrow up the lane. Grull's fa... |
| `cn_cab_2` | council | `cn_cab_2` | Clipped to it, a note in the same square hand: "File drill channel only. Reason: a coun... |
| `cn_order_0` | council | `cn_order_0` | (A sheet pinned beside the archive door, in a square, careful hand.) |
| `cn_order_1` | council | `cn_order_1` | "STANDING ORDER. Twinsen of Citadel is not to be admitted to the Project's records. A s... |
| `cn_order_2` | council | `cn_order_2` | (Under it, an older brass plate: DELIVERIES BY THE MILL LANE SERVICE LANDING. RING FOR ... |
| `e613_yard` | dig | `e613_yard` | An iron door in the wall, Esmer work. It doesn't give an inch: bolted from the other side. |
| `hs_cellplaque1` | well | `hs_cellplaque1@dinofly` | (A brass plaque on the rope: 'CELL 2'. Scratched under it in Esmer letters, and again i... |
| `hs_plaque1` | well | `hs_plaque1@dinofly` | (A bronze plaque, green with age: 'SEALED BY ORDER OF THE CITADEL ISLAND COUNCIL AFTER ... |
| `hs_notes1` | well | `hs_notes1@dinofly` | (Vesk's notebook. Small, neat handwriting.) 'Found it on FunFrock's old plans: an asylu... |
| `hs_notes2` | well | `hs_notes2@dinofly` | 'Crystals to the boiler room. The workers are told: pipe fittings. Ordo asks no questio... |
| `hs_notes3` | well | `hs_notes3@dinofly` | 'The readings rise every day. Twinsun's people call it noise. Let them.' |
| `vk_hs_pic` | well | `vk_hs_pic` | (Tucked in the back cover: an old picture of Citadel's harbour, soft from handling, wit... |
| `vk_hs_pic2` | well | `vk_hs_pic2@dinofly` | (The old picture of Citadel's harbour is still in the back of the notebook. 'Go and see... |
| `kc_mill_shut` | well | `kc_mill_shut@dinofly` | The old mill's door. Locked. |
| `kc_fort_locked` | well | `kc_fort_locked` | FunFrock's old passage. The bars have a small lock, newer than the rest. A tag on it: W... |
| `kc_pump_locked` | well | `kc_pump_locked` | The fountain's pump house. A small lock, and a note: KEY ON THE FOUNTAIN TOP. OUT OF RE... |
| `kc_goat_locked` | well | `kc_goat_locked` | Grandma's old house, the goats' now. A small lock on the door. The goats keep nosing at... |
| `mb179_case` | well | `mb179_case` | THE PROJECT YEARS. One heat-post bulb, the first to burn out on Citadel. Lent by Tibbo.... |
| `mb179_case_empty` | well | `mb179_case_empty` | THE PROJECT YEARS. The case is empty. The label is ready. |
| `mb179_tunic` | well | `mb179_tunic` | A tunic like the Hero's, on a stand. A card says COPY. A smaller card says SORRY. |
| `p68_hq_gate_shut` | evacuation | `p68_hq_gate_shut` | FunFrock's gate, locked these twelve years. The lock has its maker's mark on it: a smal... |
| `p68_hq_ord1` | evacuation | `p68_hq_ord1` | ORDER 114. To the gate guard, Port-Belooga headquarters. By command of FunFrock. |
| `p68_hq_ord2` | evacuation | `p68_hq_ord2` | The Quetch Twinsen is at large: a ponytail, and a ball that comes back. If seen, detain... |
| `p68_hq_ord3` | evacuation | `p68_hq_ord3` | Hold the gate until relieved. Relief will be sent. |
| `p68_hq_ord4` | evacuation | `p68_hq_ord4` | Under it, in careful pencil: 'Day 1. No relief. Gate held. Cpl. Tull.' |
| `p68_hq_ord5` | evacuation | `p68_hq_ord5` | Beside the orders, the canteen's tin. On the lid: 'For the cake, when we catch him.' |
| `pr_fort` | well | `pr_fort` | The old fort is shut. A sign reads: "Danger: falling stones. Keep out." |
| `sh_door_evac` | well | `sh_door_evac` | Shut. A note on the door: GONE WITH THE TOWN. BACK WHEN IT IS. - NESKA |
| `sh_door_sign` | well | `sh_door_sign` | ESMER TRADING HOUSE. Zeelich goods by the crate or by the jar. Ask for Neska. |
| `sh_gdoor_sign` | well | `sh_gdoor_sign` | TIBBO'S FIX AND FILL. Darts, cells, spare parts. If I'm not at the counter, I'm at lunch. |
| `sh_ph_closed` | well | `sh_ph_closed` | A card on the counter: CLOSED. GONE TO THE DEPOT WITH EVERYONE ELSE. FIRST AID AT THE Q... |
| `sh_tk_closed` | well | `sh_tk_closed` | A card on the till: NO CROSSINGS UNTIL FURTHER NOTICE. |
| `th_crateA` | throttle | `th_crateA` | Stencilled 212/1. Filter cloth, a whole crate of it. |
| `th_crateB1` | throttle | `th_crateB1` | Two crates. The top one says 198/4, monitor screens. The one under it is turned to the ... |
| `th_crateB2` | throttle | `th_crateB2` | (Zoé hauls the bottom crate round.) Stencilled 212/3. |
| `th_crateC` | throttle | `th_crateC` | Stencilled 212/2. Gauge glass. FRAGILE, three times, in three hands. |
| `th_label` | throttle | `th_label` | (Zoé's label, torn off crate 212/3: TESSA'S FLOAT REPAIRS · FLOAT HARBOR · BALLASTRA.) |
| `th_note` | throttle | `th_note` | (In the straw, a brass regulator. On its red lever, Vesk's tag: 'B-7. It works. A stati... |
| `th_reg` | throttle | `th_reg` | (The delivery register.) Day 212: from Balance Works, Ballastra, one trial regulator, m... |
| `vk_poster` | well | `vk_poster` | (Pinned beside them, a Sunbridge Project poster: ONE WARMTH, TWO WORLDS, over a portrai... |
| `cs_board_square_dry` | well | `cs_board_square_dry` | NOTICES · Water Office: the town well is shut for inspection. · Lost: a wind-up Meca-Pe... |
| `cs_board_square_hot` | well | `cs_board_square_hot` | NOTICES · Sunbridge Project: a heat post at every door this week, free. · Water back on... |
| `cs_board_square_mid` | well | `cs_board_square_mid` | NOTICES · Spaceship to Zeelich: daily from pad one. · Tremors: the Project says stay ca... |
| `cs_board_square_evac` | well | `cs_board_square_evac` | EVACUATION · Project ships board by the list at the spaceport. · Not on the list? Ask a... |
| `cs_board_square_late` | well | `cs_board_square_late` | NOTICES · Back from the evacuation? Tell the Water Office you're home. · Heat posts sta... |
| `cs_board_square_home` | well | `cs_board_square_home` | NOTICES · Welcome home, everyone. · Choir practice is back at Chez Luc. · Spaceship to ... |
| `cs_board_lane_dry` | well | `cs_board_lane_dry` | HARBOUR · Ferry to Desert Island: Project business only. · Fresh fish at the quay: ask ... |
| `cs_board_lane_hot` | well | `cs_board_lane_hot` | HARBOUR · Ferry to Desert Island: Project business only. · Hot water on the quay pump. ... |
| `cs_board_lane_mid` | well | `cs_board_lane_mid` | HARBOUR · Ferry to Desert Island from the quay. · Spaceship to Zeelich from the spacepo... |
| `cs_board_lane_evac` | well | `cs_board_lane_evac` | HARBOUR · Fishing boats to the lighthouse cliffs: ask Doran. · Keep the quay clear for ... |
| `cs_board_lane_late` | well | `cs_board_lane_late` | HARBOUR · Ferry to Desert Island from the quay. · Boats back from the cliffs: thank Dor... |
| `cs_board_lane_home` | well | `cs_board_lane_home` | HARBOUR · Ferry to Desert Island from the quay. · Dinner at the Twinsens', they say. Br... |
| `cs_info_town` | well | `cs_info_town` | CITADEL ISLAND · You are here: the town square. Up the hill: the old fortress, now the ... |
| `cs_info_port` | well | `cs_info_port` | ZEELICH · The spaceship lands at Zeelich Spaceport on the terminal island. From there E... |
| `cs_cart_flour` | well | `cs_cart_flour` | A hand cart of flour sacks. The label says CHEZ LUC. DO NOT SIT ON. |
| `cs_cart_quay` | well | `cs_cart_quay` | A hand cart of crates for the ferry. The chalk on top says DESERT ISLAND. |
| `cs_cart_port` | well | `cs_cart_port` | Crates on a hand cart, tagged ZEELICH SPACEPORT. The mechanic's chalk on top: CHECKED. |
| `cs_cart_port_g` | well | `cs_cart_port_g` | Crates on a hand cart, tagged ZEELICH SPACEPORT and then, in red, HELD. They've been wa... |
| `cs_shed_doran` | well | `cs_shed_doran` | Doran's shed. Nets, oars and a padlock. He keeps the key on a string round his neck. |
| `cs_shed_harbour` | well | `cs_shed_harbour` | The harbour master's shed: ropes, buoys, tide tables. Shut. Its key hangs in Odile's cu... |
| `w_door_shut` | well | `w_door_shut` | Locked. |
| `w_door_nbr` | well | `w_door_nbr` | The neighbours are out. |
| `w_door_stone` | well | `w_door_stone` | Tibbo's house. A note on the door: 'At the counter by Pippa's stall. Darts, cells, spar... |
| `w_door_pink` | well | `w_door_pink` | SEWER WORKS, says the plate. Locked. A note: 'Down below. Mind the hatch. F.' |
| `w_door_water` | well | `w_door_water` | The water office. Closed for now. |
| `w_door_water_dry` | well | `w_door_water_dry` | The water office. A note on the door: 'Everyone's at the well. Yes, everyone.' |
| `w_door_water_back` | well | `w_door_water_back` | The water office. A note on the door: 'Out reading meters. The water's back. So are the... |
| `w_door_water_evac` | well | `w_door_water_evac` | The water office. Shutters down, a chalk line on the door: 'Gone with everyone else.' |
| `w_door_water_late` | well | `w_door_water_late` | The water office. A new note: 'Reopening soon. The pipes are fine. Please stop knocking.' |
| `w_door_plateau` | well | `w_door_plateau` | An old door into the plateau, rusted shut. |
| `w_door_passageN` | well | `w_door_passageN` | FunFrock's old passage. Barred. It ran under the fort to his asylum, where the Project ... |
| `w_door_passageS` | well | `w_door_passageS` | A trapdoor into FunFrock's old passage. Bolted from below. The asylum's block-house is ... |
| `w_door_bl_row` | well | `w_door_bl_row` | Somebody's house. The door is shut. |
| `w_door_bl_terrace` | well | `w_door_bl_terrace` | An old house, narrow and tall. Shut. |
| `w_door_bl_plaza` | well | `w_door_bl_plaza` | The house facing the bell. Shut. |
| `w_door_bl_splitter` | well | `w_door_bl_splitter` | The splitter house. Shut. |
| `w_door_bl_hut` | well | `w_door_bl_hut` | A small hut on the quay. Its door is shut. |
| `w_door_st_control` | well | `w_door_st_control` | The station's control room. Locked. |
| `w_door_st_office` | well | `w_door_st_office` | The Sunbridge Project's office. Locked. |
| `w_door_e202_bulkhead` | well | `w_door_e202_bulkhead` | A bulkhead in the wall, welded shut all round. |
| `w_door_tralu_gate` | well | `w_door_tralu_gate` | A barred gate in the rock. Rusted shut. |
| `w_door_asylum_breach` | well | `w_door_asylum_breach` | Where the Project's diggers broke in. Rubble, a cable, and their sign: 'Survey cut 3. K... |
| `w_door_otrbar_back` | well | `w_door_otrbar_back` | The back door. Staff only. |
| `w_door_p68_envoy_door` | well | `w_door_p68_envoy_door` | The embassy's office. Shut. |
| `w_door_c3_core` | shell | `w_door_c3_core` | The door to the core stays shut. |
| `w_sign_town` | well | `w_sign_town` | Town Square · Citadel Island |
| `w_sign_harbour` | well | `w_sign_harbour` | ← Harbour · Ferry to Desert Island |
| `w_sign_lighthouse` | well | `w_sign_lighthouse` | ↑ Lighthouse |
| `w_sign_cliffs` | well | `w_sign_cliffs` | → Whispering Cliffs · Mind the drop! |
| `w_sign_depot` | well | `w_sign_depot` | Sunbridge Project Depot · Staff Only |
| `w_sign_yard` | well | `w_sign_yard` | Project yard past the yellow line · Staff only · Guarded |
| `w_sign_station` | well | `w_sign_station` | → Sunbridge Project Station (old fortress) |
| `w_sign_pipe` | well | `w_sign_pipe` | Sunbridge Project Water Main · No Climbing |
| `w_sign_orchard` | well | `w_sign_orchard` | Old Orchard · Valve locked. Keep out. |
| `w_plate_tavern` | well | `w_plate_tavern` | Chez Luc · Tavern |
| `w_plate_bazoo` | well | `w_plate_bazoo` | Mr Bazoo's Shop |
| `w_plate_pharmacy` | well | `w_plate_pharmacy` | The Pharmacy |
| `w_plate_cschool` | well | `w_plate_cschool` | Citadel School |
| `w_plate_ticket` | well | `w_plate_ticket` | Harbour Office · Ferry tickets. Baggage claim: Bug Street, off the square. |
| `w_plate_baggage` | well | `w_plate_baggage` | Baggage Claim · Ferry luggage and Zeelich parcels. Tickets: the harbour office on the q... |
| `zo_plate` | dig | `zo_plate` | LIFT RESERVED. PROJECT KEY ONLY. The lever is locked behind a key plate. |
| `dl_bu_tours` | pass | `dl_bu_tours` | TEMPLE OF BÙ · TOURS. The times are painted out. Chalked across them: CLOSED. Smaller, ... |
| `dl_bu_plate` | pass | `dl_bu_plate` | CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. A newer plate than the stone it is screwed to. |
| `dl_bu_plate_after` | pass | `dl_bu_plate_after` | CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR? |
| `dl_bu_plate_evac` | pass | `dl_bu_plate_after` | CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR? |
| `dl_bu_plate_net` | pass | `dl_bu_plate_after` | CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR? |
| `dl_bu_plate_home` | pass | `dl_bu_plate_after` | CORE STORE · SUNBRIDGE PROJECT · KEEP COOL. Chalked under it: WHO FOR? |
| `dl_bu_billboard` | pass | `dl_bu_billboard` | An old billboard, bleached by the suns. A figure on a stage, arms up. The name has peel... |
| `dl_bu_nolanding` | pass | `dl_bu_nolanding` | NO LANDING, in Project paint. Older paint shows through it: a time, and a crowd drawn a... |
| `dl_portludo` | pass | `dl_portludo` | PORT LUDO, in old paint. Under it, newer: KESH, and an arrow up the street. |
| `dl_bar73` | pass | `dl_bar73` | BAR, faded almost white. Brosk keeps his stock in there now. Nobody painted over the word. |
| `dl_tickets73` | pass | `dl_tickets73` | FERRY TICKETS, half peeled off. Tickets are sold on the ferry now. Bashir says the boar... |
| `dl_hacienda` | pass | `dl_hacienda` | HACIENDA. Chalked under it: OPEN. A price has been rubbed out, and no new one written. |
| `dl_kesh` | pass | `dl_kesh` | KESH. Someone has painted a small palm under the name, and a smaller jar under the palm. |
| `dl_post_dry` | pass | `dl_post_dry` | SUNBRIDGE PROJECT · RESEARCH POST. Underneath, smaller: AUTHORISED STAFF ONLY. DRONES O... |
| `dl_post_wet` | pass | `dl_post_dry` | SUNBRIDGE PROJECT · RESEARCH POST. Underneath, smaller: AUTHORISED STAFF ONLY. DRONES O... |
| `dl_post_steam` | pass | `dl_post_steam` | SUNBRIDGE PROJECT · RESEARCH POST. A new notice: FERRY REQUISITIONED. EVACUATION LIST A... |
| `dl_post` | pass | `dl_post` | SUNBRIDGE PROJECT · RESEARCH POST. Chalked under it: CLOSED. FOR WATER, ASK AT THE OASIS. |
| `dl_post_net` | pass | `dl_post_net` | SUNBRIDGE PROJECT · RESEARCH POST. A card wired to the gate: RELAY STATION. KEEP CLEAR ... |
| `dl_post_home` | pass | `dl_post_home` | The Project's name is painted out. New letters: SURVEY POST. PROF. ILKA. VISITORS WELCOME. |
| `dl_survey_dry` | pass | `dl_survey_dry` | Ilka's survey board. A map of the dig, crystal finds marked in red. Beside each one, in... |
| `dl_survey_wet` | pass | `dl_survey_dry` | Ilka's survey board. A map of the dig, crystal finds marked in red. Beside each one, in... |
| `dl_survey_steam` | pass | `dl_survey_steam` | Ilka's board. The test bore circled twice. Underneath: 'Too fast = boiled oasis. Slowly... |
| `dl_survey` | pass | `dl_survey` | Ilka's board. A new sheet: the shell's vents, drawn from the carving. The one under thi... |
| `dl_survey_net` | pass | `dl_survey_net` | Ilka's board. Five stations on one sheet, joined by pencil lines. The bore's is underli... |
| `dl_survey_home` | pass | `dl_survey_home` | Ilka's board. Every vent on the sheet is ticked. Someone has drawn a small sun in the c... |
| `dl_school` | pass | `dl_school` | SCHOOL OF MAGIC. Under it, a slate: PUPILS' DORMITORY BY THE POOL. KNOCK LOUDLY. |
| `dl_school_lit` | pass | `dl_school_lit` | SCHOOL OF MAGIC. On the slate, in chalk: 'Our lamp is lit. Thank you, Twinsen. The pupi... |
| `dl_board_dry` | pass | `dl_board_dry` | Hesk's stop. CAMP · DIG · KESH, and the ferry at the pier. Chalked at the bottom: ASK H... |
| `dl_board_wet` | pass | `dl_board_dry` | Hesk's stop. CAMP · DIG · KESH, and the ferry at the pier. Chalked at the bottom: ASK H... |
| `dl_board_steam` | pass | `dl_board_steam` | Hesk's stop. CAMP · DIG · KESH. The ferry line is chalked out. A slate: NO FERRY. ASK H... |
| `dl_board` | pass | `dl_board` | Hesk's stop. The ferry's line is back. A new line in chalk: GLIDER. ASK HESK, IF YOU CA... |
| `dl_board_net` | pass | `dl_board_net` | Hesk's stop. The new line: GLIDER · CITADEL · HAMALAYI. Under it: HESK IS EVERYWHERE. |
| `dl_board_home` | pass | `dl_board_home` | Hesk's stop. CAMP · DIG · KESH · GLIDER. Under it, in a child's hand: TAMU WAS FIRST. |
| `dl_diagram` | pass | `dl_diagram` | FunFrock's diagram of the condensers, four valves and three lines. Ilka has pinned a no... |
| `dl_cafe` | pass | `dl_cafe` | CAFÉ. The slate: MINT TEA, ONE KASH. NO CREDIT. |
| `dl_cafe_dry` | pass | `dl_cafe_dry` | CAFÉ. The slate: NO WATER, NO TEA. ASK THE PUMP. |
| `dl_cafe_wet` | pass | `dl_cafe_wet` | CAFÉ. The slate: MINT TEA AGAIN. FIRST CUP FREE FOR WHOEVER FREED THE PUMP. |
| `dl_cafe_steam` | pass | `dl_cafe_steam` | CAFÉ. The slate: TEA FROM BOTTLED WATER ONLY. DON'T ASK. |
| `dl_bazaar` | pass | `dl_bazaar` | Pump gears, leather seals and clay pots. A note: SPARES BY WEIGHT. NO RETURNS. |
| `dl_bazaar_dry` | pass | `dl_bazaar_dry` | Pump gears and seals, none of them the right size. A note: STILL WAITING FOR THE RIGHT ... |
| `dl_bazaar_wet` | pass | `dl_bazaar_wet` | The gears have sold. A note: PUMP RUNNING. SEALS HALF PRICE. |
| `dl_kiosk` | pass | `dl_kiosk` | Port Ludo's ticket kiosk for Temple-Park. TOURS EVERY HOUR, painted over: CLOSED BY ORD... |
| `dl_kiosk3_dry` | pass | `dl_kiosk3_dry` | Port Ludo's ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORD... |
| `dl_kiosk3_wet` | pass | `dl_kiosk3_dry` | Port Ludo's ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORD... |
| `dl_kiosk3_steam` | pass | `dl_kiosk3_dry` | Port Ludo's ticket kiosk for Temple Park. TOURS EVERY HOUR, painted over: CLOSED BY ORD... |
| `dl_kiosk3` | pass | `dl_kiosk3` | Port Ludo's ticket kiosk for Temple Park. The Project's notice is torn off; under it th... |
| `dl_kiosk3_home` | pass | `dl_kiosk3_home` | Port Ludo's ticket kiosk for Temple Park. Chalked on the boards: TOURS AGAIN SOON. ASK ... |
| `dl_lighthouse` | pass | `dl_lighthouse` | Port Ludo's lighthouse. The door is barred and padlocked; the keeper's card beside it: ... |
| `dl_pearl` | pass | `dl_pearl` | A cave mouth in the rock, the sea washing in under an iron grille. A rusted plate: PEAR... |
| `dl_well` | pass | `dl_well` | Temple Park's old well, boarded over and chained shut. A tin plate on the ring: SHAFT U... |
| `dl_baldnote` | pass | `dl_baldnote` | A note under the letter box's flap, in Baldino's hand: GONE TO ZEELICH WITH THE WORKSHO... |
| `dl_hatch` | pass | `dl_hatch` | An open hatch by the fountain, a pipe at the bottom, dry as a bone. On the fitter's too... |
| `dl_hatch_steam` | pass | `dl_hatch_steam` | The hatch by the fountain is open again. A note: WARM WATER IN THE PIPE. DO NOT DRINK F... |
| `dl_hatch_after` | pass | `dl_hatch_after` | The hatch by the fountain is shut, its stone reset. Chalked on it: PIPE CLEARED. |
| `dp1_board` | pass | `dp1_board` | GRADUATES OF THE SCHOOL OF MAGIC. Near the bottom, in older paint: TWINSEN. Someone has... |
| `bu_map` | dig | `bu_map` | The tour map, painted for visitors. A red dotted line runs from the door, round the hal... |
| `bu_chalk` | dig | `bu_chalk` | CORE STORE. Box numbers, depths in metres, ticks. One box has a question mark beside it. |
| `bu_table` | dig | `bu_table` | A note on the sorting table: GONE WITH THE FERRY. KEEP THE CORES COOL. DON'T LET ANYONE... |
| `il_board` | zeelich | `il_board` | ESMER SHUTTLE · DEPARTURES. Zeelich Spaceport, Otringal, Knartas, Mosquibee, Celebratio... |
| `il_board_crisis` | zeelich | `il_board_crisis` | ESMER SHUTTLE · DEPARTURES. Every island, as usual. A strip pasted over it: PROJECT FLI... |
| `il_board_after` | zeelich | `il_board_after` | ESMER SHUTTLE · DEPARTURES. Every island, every hour. The priority strip has been torn ... |
| `il_board_light` | zeelich | `il_board_light` | Chalked beside KNARTAS: QUAY LIGHT OUT. LAND WITH CARE. |
| `il_board_hives` | zeelich | `il_board_hives` | Beside MOSQUIBEE: PILOTS, KEEP HIGH OVER THE HIVES. Someone has added: PLEASE. |
| `il_board_bell` | zeelich | `il_board_bell` | Beside THE PLATFORM: CHAPEL BELL SILENT. MINERS, MIND THE TIME. |
| `il_boardSign` | zeelich | `il_boardSign` | BUILDING COMPANY. Underneath, smaller: WE BUILD. (MOSTLY WE DIG.) |
| `il_boardSign_crisis` | zeelich | `il_boardSign_crisis` | BUILDING COMPANY. A notice nailed over it: DOUBLE SHIFTS, BY ORDER OF THE PROJECT. |
| `il_boardSign_after` | zeelich | `il_boardSign_after` | BUILDING COMPANY. The double-shift notice is crossed out: ORDINARY HOURS. |
| `il_liftTower` | zeelich | `il_liftTower` | The lift tower. A brass plate on the cage: LIFT RESERVED · SUNBRIDGE PROJECT. |
| `il_liftTower_after` | zeelich | `il_liftTower_after` | The lift tower. LIFT RESERVED · SUNBRIDGE PROJECT, says the plate. Scratched under it: ... |
| `ih_shut_storm` | dig | `ih_shut_storm` | Voices inside: the gate guard and a mug of something, waiting out the storm. Not this d... |
| `ihx_pump` | dig | `ihx_pump` | The plaza fountain's pump house. Through the grille: valves, a gauge, a lot of dripping... |
| `ihx_cell` | dig | `ihx_cell` | A curing cell, sealed with wax until the honey sets. The Mosquibees open it at the end ... |
| `d73_guest` | dig | `d73_guest` | The Hacienda's guest rooms. Nailed shut. The step is swept, though. |
| `d73_baldino` | dig | `d73_baldino` | Baldino's old house. Shut since he took his workshop to Zeelich. His telescope still lo... |
| `t6_lectern_1` | home | `t6_lectern_1` | (The reader's page, in a careful old hand: "The door behind me keeps the fifth panel, t... |
| `t6_lectern_2` | home | `t6_lectern_2` | ("Its seal was broken in four and sent four ways, so that no one hand could open it.") |
| `t6_lectern_watch` | home | `t6_lectern_watch` | ("One stayed with the watchers on their broken tower, under what fell.") |
| `t6_lectern_hotel` | home | `t6_lectern_hotel` | ("One was left among the vases where Otringal's guests take their tea. Nobody ever aske... |
| `t6_lectern_hall` | home | `t6_lectern_hall` | ("One went up into the snows of the other world, to the lamps beside a blue stone.") |
| `t6_lectern_cave` | home | `t6_lectern_cave` | ("One lies on the other world's first island, in the cave of the beast, under dust that... |
| `t6_lectern_all` | home | `t6_lectern_all` | (The reader's page again. Four ways out, and all four pieces have come back.) |
| `t6_lectern_end` | home | `t6_lectern_end` | (The reader's page. Somebody should add a line: the door is open.) |
| `t6_door_shut` | home | `t6_door_shut` | (A slab of granite fills the doorway. Four round sockets in the lintel above it, all em... |
| `t6_hotel_look` | home | `t6_hotel_look` | (On the top shelf, beside the vases: a piece of dark stone on a small brass stand. The ... |
| `t6_hall_find` | home | `t6_hall_find` | (At the end of the altar step, among the spare wicks: a quarter of a dark stone disc. A... |
| `w8q_slate` | zeelich | `w8q_slate@dinofly` | A slate by the tent's door: WEATHER WIZARD. QUIET, PLEASE: LISTENING TO THE WIND. WALK ... |
| `w8n_board` | zeelich | `w8n_board` | Pinned beside it, the latest news sheet: |
| `w8n_stall` | zeelich | `w8n_stall` | Under a stone on the counter, a stack of news sheets: THE CLOUD CRIER. TAKE ONE. |
| `w8n_none` | zeelich | `w8n_none` | Nothing in it you'd call news. A goat on the Orchard had twins. |
| `w8h_light` | zeelich | `w8h_light` | QUAY LIGHT BLINKS AGAIN ON KNARTAS. Fishing boats home on time. |
| `w8h_beacon` | zeelich | `w8h_beacon` | SHUTTLES SWING WIDE OF MOSQUIBEE. A beacon on the Orchard, and the hives calm down. |
| `w8h_bell` | zeelich | `w8h_bell` | PLATFORM CHAPEL BELL RINGS AGAIN. Miners late for nothing, says Father Umber. |
| `w8h_jaspa` | zeelich | `w8h_jaspa` | OLD JASPA SORTS GEMS AGAIN. Not one fine this week. |
| `w8h_way` | zeelich | `w8h_way` | THE WAYSTONE FACES THE SHRINE AGAIN. Pilgrims welcome at the monastery. |
| `w8h_pack` | zeelich | `w8h_pack` | A LOST PACK COMES DOWN FROM THE GLACIER. Yorna has her brother's notebook back. |
| `w8h_gaze` | zeelich | `w8h_gaze` | THE STONE FIGURES WERE LOOKING AT SOMETHING. An old survey cache dug up west of Kesh. |
| `w8h_heat` | zeelich | `w8h_heat` | ZEELICH'S WEST END WARM AGAIN. The posts glow, and nobody's sure who to thank. |
| `w8h_store` | zeelich | `w8h_store` | PROJECT STORE OPENS ITS SHUTTER. Mr Pelleck's kit goes home at last. |
| `w8h_kite` | zeelich | `w8h_kite` | PIM'S KITE FLIES OVER LHAR. Good as new, says the weaver. |
| `w8h_ferry` | zeelich | `w8h_ferry` | SKY-FERRY "PATIENCE" SAILS AGAIN. West Pier to Mill Lane: ring the bell. |
| `w8h_tali` | zeelich | `w8h_tali` | TALI'S COURT OPEN. Ring the bell off the wall, never straight. |
| `w8h_card` | zeelich | `w8h_card` | POSTCARD DELIVERED, TWELVE YEARS LATE. "Better late," says the council's post box. |
| `w8h_lift` | zeelich | `w8h_lift` | THE DEEP SHIFT IS UP FROM UNDER THE PLATFORM. Lunch in the light at last. |
| `w8h_blow` | zeelich | `w8h_blow` | THE BLOW IS OUT. The gas pocket under the Platform is quiet. |
| `w8h_matto` | zeelich | `w8h_matto` | KNOCKING IN THE PIPE WAS A MAN. Matto and Tolli on shift together again. |
| `w8h_boat` | zeelich | `w8h_boat` | ARTHUR'S BOAT WINS THE POND RACE. Lulu demands a rematch. |
| `w8h_letters` | zeelich | `w8h_letters` | LETTERS FROM TWINSUN REACH KNARTAS. Customs "very sorry about the form". |
| `w8h_raph` | zeelich | `w8h_raph` | RAPH SINGS AT OTRINGAL. Bring your own chair. |
| `w8h_cistern` | zeelich | `w8h_cistern` | THE MONKS' SEED STORE IS OPEN AGAIN. The tea is on. |
| `w8h_breath` | zeelich | `w8h_breath` | THE VENT BREATHES ON A SCHEDULE. Ilka has the numbers. |
| `w8h_pippa` | zeelich | `w8h_pippa` | PIPPA'S SECOND CART ARRIVES. Blankets and water casks, as chalked. |
| `w8h_sail` | zeelich | `w8h_sail` | LUMI'S SAIL IS UP IN KESH. The knots held. |
| `w8h_waker` | zeelich | `w8h_waker` | THE GREAT WAKER FOUND ON KNARTAS. Smaller than in the songs. |
| `w8h_brix` | zeelich | `w8h_brix` | OLD BRIX'S RADIO FINDS ITS STATION. He eats with neighbours again. |

</details>

## What stays on Twinsen

His own thoughts and looks, including these that mention a sign, note or lock (each has a remark of his, or is a look
at an object or a find): `a_jet_look`, `w_tin` ("Fair enough."), `w8d_note`, `wk_tw_card`, `c9_cab_tunnels2`,
`c9_cab_bore`, `cn_cab_1`, `dp_hoist`, `dp_tea`, `c4_gate_locked`, `c4_desk_1`, `c2_got_cyl`, `dt_log`,
`dx_hatch_open`, `dx_arch_chest1`, `dx_far_crate1`, `dx_heat_cap_look`, `dx_store_ledger3`, `ct_plate` (his remark
on the plate; `ct_plate_again`, the plate alone, moved), `ct_diagram`, `zd67_hall`, `zd67_tower`, `zd67_mid`,
`kc_fort_shelter_after`, `kc_mill_find`, `kc_mill_tin_empty`, `pr_well_locked`, `sw_works_shut`, `sw_works_shut2`,
`sw_lid_shut`, `s231_box_shut`, `s231_box_shut2`, `s231_wheel_chained`, `s231_tw_cup`, `l_desk_0`, `l_desk_1`,
`il_stall` (three states), `zl_tag_pelleck`, `zl_tag_sw`, `zl_tag_burrow`, `ip_cache_look`, `ip_cache_spied`,
`w7m_crA_0`-`2`, `w7m_stall_look`, `w7m_key`, `w_crate`, `w_pulse`, `fr_dig_box`, `ep_lighthouse`, `hl_goats`,
`dome_tw_door`, `ihk_lockers`, `ih_otringal_63_m52`, `hs_plaque2`, `hs_cellplaque2`, `hs_notes_tw`, `c17_ev_card_again`,
`c17_ev_bk_again`, `tyl_newcards`, the readouts (`dt_board_*`, `dp_console_*`, `ob_read_1`, `zt_dial_*`).

## Signs are read only when asked (SIGNREAD-1412)

A tester, 15.12: "I seem to catch every sign readable without intention." Approved by the owner for v239. Switch: on
by default; `?signread=old` restores the old picking (independent of `?narrator=old`).

**Cause found (source):** nothing opened a sign from proximity alone. Two paths read one without intent:

1. Normal's action key (Space) called `tryInteract()` before hopping (`src/game/actors.js`). A hop near a sign read it.
   The pad's A already only hops in Normal (PAD-1412).
2. A sign was offered from his side or past it. The signpost's reach is 2 m at any angle, and P162 / REACH-274 widened
   reach for anything faced within 70-80 degrees.

**Change (`src/main.js`, `SIGNREAD`):**

- A thing to read is a signpost or plate (`kind: 'sign'`), anything prompted `p_read` or `p_hs_read`, the refusing
  doors and plaques (`locked`, `shut`, `ihshut`, `zhshut`, `cs_shed`, `ct_kiosk`, `hs_plaque`, `hs_cell`,
  `w5c_door`, `w7m_backshut`, `bl_sign613`), and four doors while they show their refusing prompt (`hq_gate` and
  `swgdoor` with "Door", `hs_door` and `c6heat` with "Look").
- Such a thing is offered (prompt and key) only while he faces it within 60 degrees (`FACE_THING`), or from 0.6 m
  or closer at any angle. The wider reach of P162 / REACH-274 stays for it when faced. Not faced, no prompt shows
  (the brief said walking near shows the prompt: it shows once he turns to it).
- A thing read from a spot before it (the house plates, `citadelpolish1.js`; the departures board, `spaceport.js`;
  the statue's plaque, `purposes.js`) gives the thing itself as `face`: facing is measured to that, not to the spot.
- Where such a thing is in reach but held back (not faced), REACH-274's wider band does not hand the key to a thing
  further off (in `findInteractable` and `giverInReach`). Before, the read thing answered there. A container in its
  own reach still does.
- Space (`tryInteract('action')`) never reads one. He hops instead, as with nothing in reach. Space still talks to
  people, searches and uses other things, as before.
- Reading needs the interact key: E on the keyboard (W too in the classic keys), B on the pad (PAD-1412). The text and
  the Dino-Fly's line come only from that press.

**Not gated (Space still reads these, faced or not):** voiced things whose prompt is "Look", "Move", "Take" or a
state verb (for example `kc_look`, `dx_ow_board`, `dx_ow_bell`, `shuttleBoard`, `threg` before it is opened,
`e613_yard`). They change state or share a kind with things that do.

**Nobody gets stuck (source only):** every quest read (`w8q_slate`, the Cradles' card and board, `cn_order`,
`t6_lectern`, `w5n_list`, the terminal boards, Ballastra's board and others) still opens with E while faced.
`tutorial.js` names the interact key for its steps and has no step that needs a sign. Its `interact` event fires from
the same `tryInteract`. No story file and no FLOW-613 code reads a sign on its own.

**Open, for the coordinator to rule on:** these still say a listed line, in the Dino-Fly's voice, with no read press:

- Walking into a refused exit says its line once: the terminal gate (`tm_gate_shut`, or `c1_gate_form`, the only
  place that says where the flight form is) and the core door (`w_door_c3_core`). The player pushed at the door.
- A line that follows an action: `dx_hatch_note` after the hatch opens, `dx_way_words` once the crystal is in his
  hand (from the update loop, not a press on the words).

Gating them would hide `c1_gate_form`'s hint. They are left as they were.

## Evidence

All **automated runtime only (SwiftShader)** unless marked. Nobody listened to the files.

- `SERVE=1 node tests/narrator-1412.mjs`: **PASS 6/6**. 0 static (330 keys, 322 files, each in the Dino-Fly's voice,
  marked `narr`, in a pack; Twinsen's own files kept for `a_jet_sign`, `a_conch_note`, `a_jet_note`). 1 a signpost (read
  by pressing E, facing it), the square's notice board and a locked door each play a Dino-Fly file from the packs (line
  files answering 404, as published). 1b `a_jet_sign` in Twinsen's box plays the Dino-Fly's file, his look `a_jet_look`
  stays his, an event line stays silent, nothing sounds after close. 2 `?narrator=old`: the sign, board and door are
  silent, `a_jet_sign` plays his old file. 3 SIGNREAD: walked past the signpost 1.4 m to its side with Space pressed by
  it: no box, no voice, not offered side-on; then faced 0.9 m off it (offered), Space hops and reads nothing; E reads
  it. 4 `?signread=old`: the same walk and Space open the sign, and faced, Space reads it.
- `SERVE=1 node tests/dub-all.mjs`: checks 0, 1, 2 PASS; check 3 FAILs on 24 keys "not placed"
  (`c17_cu_joint_note`, `cuw2_*`, `cuw1_*`, `c5_open`, ...). The same 24 keys fail at the base commit (computed with
  `dub.mjs unplaced()` on both trees: 24 and 24, none new). This branch placed 146 more keys (raw list 911 to 765).
  Every line has its file (0 without).
- `SERVE=1 node tests/reach274.mjs`: S0, S1, K PASS; S2 FAILs on 5 stances by the plate it tests (a container
  2.1 m off answers where nothing did). The same 5 stances fail with `?signread=old` (run the same way): not caused by
  this change. Stances where the door and the sign are offered, before / now of the sweep: door 282 / 338 (with
  `?signread=old`: 384 / 512), sign 204 / 222 (323 / 355): fewer, as he must face them. K (walked up beside each thing,
  E pressed where he stopped) uses each thing.
- `SERVE=1 node tests/citadel-polish1.mjs`: PASS 30/0 (the house plates read from the street in chapters 1, 2, 8, 10).
- `node tests/dialogue-check.mjs`: PASS (Hebrew 100%; no text changed).
- `node tools/voices/pack.mjs --check`: up to date. `node tools/voices/dub.mjs usage --offline`: 0 pending.
- Source only: no story, tutorial or FLOW-613 code reads a sign without a press (a scan of every listed key's call
  sites; the exceptions are listed under "Open, for the coordinator to rule on").

**Not checked:** how any of these lines sounds, or whether the Dino-Fly's old, warm voice suits a notice read in
capitals (nothing was listened to). All-caps words, arrows and the `·` separator were sent as written; the arrows and
separators are not spoken.
