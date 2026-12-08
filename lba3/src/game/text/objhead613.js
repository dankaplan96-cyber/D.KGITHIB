// OBJ-HEAD-613: objective headlines that say what to do next (../objhead613.js; DEADENDS-613.md O1-O13). HUD text,
// never spoken. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // O1 the evacuation: the town's shelters
  oh_c8_gil: 'Open the shelters: start by asking Gilbert about the tunnels',
  oh_c8_town: 'Get the town to safety: shelters, water, supplies',
  // O2, O3 Zeelich: Mill Lane
  oh_zt_brel: "Ask Brel the docker at the bridge where Irsa's pump works are",
  oh_zt_find: "Find Irsa's pump works: left at the mill, under the brass wheel on a mast",
  oh_zt_hook: "Free the water cart: hook its chain from the lift's upper landing",
  oh_zt_lift: 'Free the water cart on the cistern lift',
  // O7 Zeelich: the override key's parts
  oh_c2_cyl_plan: 'Get the code cylinder (and your plan) from the depot locker, then show Oku the plan',
  oh_c2_cyl: 'Get the code cylinder from the depot locker',
  oh_c2_oku: 'Show Oku the plan, then take the cog from the top of his old mill',
  oh_c2_cog: "Take the cog from the top of Oku's old mill",
  // O4, O11 the dig
  oh_c4_tarra: 'Ask Mother Tarra in Kesh about the sacked professor',
  oh_c4_storm: "Slip into the research post during a sandstorm for Ilka's notebook",
  oh_c4_desk: "Search the office desk for Ilka's notebook",
  // O5 the dig: the lightning (the tent stands on Citadel's north plateau, as Hougo says)
  oh_sp_pearl: 'Get a pearl from Rector Hougo at the School of Magic on Desert Island',
  oh_sp_ber: "Bring the pearl to Bersimon's tent on Citadel's north plateau",
  oh_sp_sub_ber: "Bring it to Bersimon's tent (Citadel's north plateau)",
  // O6 the network: the nearest station still without a relay
  oh_c10_next: "Set Baldino's relays ({n}/5). Nearest left: {where}",
  oh_c10_w_mill: 'the old mill on Zeelich',
  oh_c10_w_valves: 'the valve room on Citadel',
  oh_c10_w_light: 'the lighthouse on Citadel',
  oh_c10_w_bore: 'the bore on Desert Island',
  oh_c10_w_dome: 'the dome in the Hamalayi',
  // O8 Ballastra: the bypass
  oh_bl_bypass: 'The bypass wheel is rusted solid. Switch to Aggressive ({b}) and kick it.',
  // O10 the well
  oh_pr_both: 'Get the lid key from Mira and a rope from Xil',
  oh_pr_key: 'Get the lid key from Mira at the water office',
  oh_pr_rope: 'Get a rope from Xil at the harbour',
  oh_pr_kick: 'Kick the lid open: Aggressive ({b}), then {k} by the lid',
  oh_pr_kick206: "Kick the lid open: Aggressive ({b}), then {k} by the lid's weak spot",
  // O12 the pass: the winch
  oh_ps_trip1: 'Winch Tashi and Dawa up: watch the gauge by the winch, crank only on green',
  oh_ps_trip2: 'Winch Yorna, Pim and Old Norbu up: watch the gauge by the winch, crank only on green',
  // O13 the shell
  oh_c3_shaft: "Take the tunnel from the shaft's foot to the bore's machinery",
  oh_c3_deeper: 'Go through the open shutter to the crystal galleries',
  oh_c3_gallery: 'Cross the crystal galleries to the far door',
  oh_c3_core: "Go through the far door of Sendell's chamber to the core",
});
