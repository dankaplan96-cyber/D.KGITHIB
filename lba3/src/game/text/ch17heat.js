// CH17-HEAT (CH17-30-PLAN.he.md chapter 17, A.1; docs/lba-maturity/CH17-HEAT.md): the heat to the harbour row, the copper
// line's three breaks. English is the source; the Hebrew is in he/ch17heat.js. `?ch1718=old`: none of these lines is said.
// (The prompts are the game's own: p_valve, p_take, p_fit, p_look.)
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- at the breaks (Twinsen)
  c17_cu_joint_title: "Line up the heat column's joint",
  c17_cu_joint_note: 'The collar has been knocked out of line. Turn it until the two pipes meet.',
  c17_ht_1: "Lined up. Hear that? It's running downhill now.",
  c17_ht_cold: "Cold. The heat isn't getting this far yet.",
  c17_ht_vent: "Everything's going up the vent. The harbour line won't get a breath of it.",
  c17_ht_dam: 'Both shut, and nowhere to go. Listen to those pipes knock.',
  c17_ht_2: "Vent shut, harbour line open. Now it goes where it's wanted.",
  c17_ht_gap: "A whole length is missing here. It can't have gone far.",
  c17_ht_take: 'The missing length. Not a dent in it.',
  // ---- the heat at the row: two neighbours, Twinsen; Mira back at the council's table
  c17_ht_wash: 'Warm water on washing day! The sheets will be dry by lunch.',
  c17_ht_fish: 'My fingers have been cold since the pipes went quiet. Look at them now: pink as a prawn.',
  c17_ht_done: "That's the harbour row warm. The council will want to hear it.",
  c17_ht_mira: 'Warm feet under the table at last. Three breaks, just as the book said.',
  // Mira, talked to again at the table while the pipe is being mended, and after
  c17_rt_mira2: 'Follow the iron covers along the line. Where they go cold, the next break is.',
  c17_rt_mira3: "The harbour row is warm. One promise kept, and the whole island noticed.",
  // Amaru (the chair), talked to again at the table once the row is warm (in place of "it's too cold to stand up")
  c17_rt_chair2: "Warm enough to stand up now. We won't; there's more on this table than pipes.",
  // ---- the objective's step, the journal, the pocket
  c17_obj_heat2: 'Get the heat to the harbour row: it stops at the junction below the upper terrace',
  c17_obj_heat3: 'Get the heat to the harbour row: a length of pipe is missing by the row',
  c17_obj_heat_tell: "The harbour row is warm: tell the council in the embassy's hall",
  c17_obj_heat_ok: 'The harbour row is warm',
  c17_j_heat_done: "The pipe is whole: the column's joint lined up, the junction's vent shut and its harbour line open, the missing length fitted. The harbour row's windows are warm.",
  it_c17pipe: 'Copper pipe length',
  itd_c17pipe: "A metre of the island's heat line, flanges and all. It belongs in the gap by the harbour row.",
  // ---- the journal's Hint (FLOW-613): a direction, the place (marked on the maps), the exact action
  h17_1_dir: "The heat leaves the Library's column, but it leaks out at the first break.",
  h17_1_place: "The joint between the column and the Library's east wall is out of line.",
  h17_1_sol: 'Stand by the crooked joint and turn it until it lines up with the pipe.',
  h17_2_dir: "The heat reaches the junction below the upper terrace, but it doesn't go on to the harbour.",
  h17_2_place: "The junction beside the path below the old town's upper terrace: a vent with a red wheel, the harbour line with a brass one.",
  h17_2_sol: 'Shut the red wheel on the vent, and open the brass wheel on the line to the harbour.',
  h17_3_dir: 'A metre of the line is missing by the harbour row.',
  h17_3_place: "The missing length lies on the quay, at the corner of the west row's end house.",
  h17_3_sol: 'Pick up the copper length from the quay, then fit it into the gap beside the end house.',
  h17_3b_place: 'The gap is beside the end wall of the west row of harbour houses, where the line runs into it.',
  h17_3b_sol: 'Fit the copper length into the gap between the two open flanges.',
});
