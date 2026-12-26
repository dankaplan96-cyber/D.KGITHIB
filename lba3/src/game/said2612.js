// SPOKEN-2612 (the owner, 26.12: "no brackets in the speech: something else, and record it"). A line that described the
// scene in brackets is now said: Twinsen reacts in his own words, and the narrator reads only what is really written on
// a sign or a note, or tells what cannot be seen. Most lines moved at their place in the code (['hero', key]). A reading
// box is opened for a list of keys, some of them Twinsen's and some the narrator's, so whose box it is is asked here:
// his name stands over his own lines, and voice.js narrOf still gives the written ones to the narrator (no name).
// The keys below are Twinsen's; they are in tools/voices/dub-lines.json `lines` as his too. This module imports nothing.
const HIS = new Set(`
l165_rolls l165_cabinet_kick l165_timetable l165_tally l165_returns l165_returns_paid l165_returns_broke l165_returns_tin
l165_t_horn l165_t_guide l165_locker_open l165_ckey_take l165_ladder l165_ladder_slot l165_ladder_jam l165_ladder_jammed
l165_map_done l165_map_drawn l165c_crate_stencil l165c_board_again l165c_chest_after l165c_bell_cold p164_sheet hs_sleeper
t6_door_shut t6_lectern_all t6_lectern_end t6_hotel_look t6_hotel_knock t6_hotel_take t6_hall_find t6_watch_find
t6_cave_dig t6_cave_look t6_cave_look0 t6_cave_blow t6_cave_take
ihx_otrshut ihx_mosqshut e202_shuttle e202_shaft e613_drawing dp1_practice dl_practice4 bu_stair bu_stair_open`.trim().split(/\s+/));
export const his = (key) => HIS.has(Array.isArray(key) ? key[0] : key);
// g.say's name for a box of these keys: Twinsen's when any line in it is his, else the narrator's
export const boxOf = (keys) => ([].concat(keys).some(his) ? 'n_hero' : '');
