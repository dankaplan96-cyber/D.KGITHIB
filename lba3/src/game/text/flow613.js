// FLOW-613: the notebook's Hint (../hint613.js) and the objective lines that name a goal without its answer
// (docs/lba-maturity/FLOW-613.md). Notebook text and HUD text, never spoken. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // the journal's Hint (one button; a direction, then a place, then a marked solution)
  h613_btn: 'Hint',
  h613_more: 'Another hint',
  h613_sol: 'Show solution',
  h613_marked: 'Marked on your map.',
  h613_offer: 'Stuck? The journal ({k}) has a hint.',
  // the generic hint, for a step with none of its own
  h613_gen_dir: 'Still open: {step}',
  h613_gen_goal: 'The goal: {goal}',
  h613_gen_star: 'The gold star on your map ({k}) shows where.',
  h613_gen_ask: 'Ask the people around here. Someone usually knows.',

  // the opening's yard (the home's tap and barrels)
  h613_tap_dir: "If the garden tap is dry too, the fault isn't only in the kitchen.",
  h613_tap_sol: 'Try the brass tap by the front door ({k}).',
  h613_bar_dir: 'Something knocked back behind the barrels, where the pipe goes into the wall.',
  h613_bar_sol: 'Throw the magic ball ({k}) at the near barrel to knock it aside.',

  // the well (chapter 1): the lid, the key, the rope
  h613_pr_well_dir: 'The town well has run dry. See it for yourself.',
  h613_pr_well_pl: 'The well stands in the middle of the town square.',
  h613_pr_mira_pl: 'Mira from the water office is by the well, arguing with Gilbert.',
  h613_pr_mira_sol: 'Talk to Mira and ask her for the lid key.',
  h613_pr_proof_pl: 'Zoé went round the neighbours. She has something to show you, at home.',
  h613_pr_proof_sol: "Get the furred kettle from Zoé, then talk to Mira again.",
  h613_pr_lid_pl: 'The rusted lid, on the well in the square.',
  h613_pr_down_dir: 'The lid is open. How deep does the well go?',
  h613_pr_down_sol: 'Go to the open well and climb in ({k}).',
  h613_pr_rope_pl: 'Ropes are coiled all along the quay. Ask at the harbour.',
  h613_pr_rope_sol: 'Ask Xil at the harbour for a rope.',
  h613_pr_doran_pl: 'Doran dozes by the start of the pier. The harbour bell hangs on its post nearby.',
  h613_pr_back_dir: 'You have the rope. The way down is the well.',
  // the objective: the rope named at the harbour until Twinsen has met Xil
  h613_pr_both: 'Get the lid key from Mira, and find a rope at the harbour',
  h613_pr_rope: 'Find a rope at the harbour',
  h613_harbour: 'Harbour',

  // the five stations (Baldino's network)
  h613_c10_dir: 'Any order. Each station has a friend waiting there; the list under the goal shows which still need a relay.',

  // wave 2: the cistern lift and Irsa's bench (chapter 3), the wind-pump (chapter 4)
  h613_zt_hook_dir: "The chain that holds the cart is worked from the upper landing, not from the ground.",
  h613_zt_hook_pl: "The stair is round the back of the lift. Up there, the chain's hand wheel is on the landing's south post.",
  h613_zt_hook_sol: "Turn the hand wheel on the landing's south post to hook the chain ({k}).",
  h613_zt_bell_dir: "Kell is down at his lever. He can't see the landing from there.",
  h613_zt_bell_pl: "A brass bell hangs on the landing's north post.",
  h613_zt_bell_sol: "Ring the bell on the landing's north post ({k}).",
  h613_zt_feed_dir: "The lift has no power. The motor needs the mill line.",
  h613_zt_feed_pl: "The switch is on the motor house's feed box, by Kell's lever.",
  h613_zt_feed_sol: "Throw the switch by Kell's lever ({k}).",
  h613_zt_ride_dir: "The deck is down and the motor runs. Someone has to go up with the cart.",
  h613_zt_ride_pl: "Step onto the deck, beside the cart.",
  h613_zt_ride_sol: "Stand on the deck by the cart and ride up ({k}).",
  h613_zt_shove_dir: "The cart is up, but not over the cistern yet.",
  h613_zt_shove_pl: "Its rails run across the terrace to the cistern's filler.",
  h613_zt_shove_sol: "Push the cart by its bar along the rails ({k}).",
  h613_zt_cock_dir: "The cart stands at the filler, full.",
  h613_zt_cock_pl: "The cock is on the cart, over the filler.",
  h613_zt_cock_sol: "Open the cart's cock ({k}).",
  h613_zt_bench_dir: "The strip records how a pump kicked. Make the test pump kick the same way.",
  h613_zt_bench_pl: "The dial on the bench sets the rhythm; the crank at its other end runs it. Watch the needle.",
  h613_zt_bench_sol: "Set the dial to THREE AND REST, then crank ({k}).",
  h613_c4_grind_dir: "Something in the tower's gearbox is jammed. Watch it in a gust.",
  h613_c4_grind_pl: "Two gears rock and clack. One stays put and spits sand.",
  h613_c4_grind_sol: "Throw the magic ball ({ball}) at the middle gear, the one caked with sand.",
  h613_c4_leak_dir: "The gears turn now, but the water is not reaching the basin.",
  h613_c4_leak_pl: "Water sprays from the pipe's low joint, down by the oasis basin.",
  h613_c4_leak_sol: "Push the loose joint home ({k}).",

  // wave 3: the gorge (chapter 6)
  h613_c6_gorge_dir: "There's no bridge. The dead tree on this bank leans out over the water.",
  h613_c6_gorge_pl: "It rests on an old pole, wedged under its trunk on the gorge side.",
  h613_c6_gorge_sol: "Knock the pole out with the magic ball ({ball}).",
  h613_c8_gap_dir: "The depot's bar is down on the inside, and the gap by its door is too narrow for you.",
  h613_c8_gap_pl: "Someone smaller could slip through. Who in town is small enough?",

  // wave 1b (the owner's yes, 10.12): the opening's other steps marked only when asked
  h613_ball_dir: 'Your magic ball is put away somewhere in the kitchen.',
  h613_where_ball: 'The tall wooden cupboard in the kitchen',
  h613_ball_sol: 'Search the tall cupboard ({k}).',
  h613_out_dir: 'Zoé is waiting for you outside.',
  h613_where_out: 'The front door of the house',
  h613_out_sol: 'Walk out through the front door.',
  h613_dino_dir: "The Dino-Fly is asleep somewhere in the garden. Don't wake him.",
  h613_where_dino: 'Curled up asleep on the lawn behind the house',
  h613_dino_sol: 'Switch to Discreet, creep up to him and pet him ({k}).',
  h613_pipe_dir: "The Project's copper pipe runs along the lane past the yard.",
  h613_pipe_sol: 'Switch to Athletic and take a running jump over the pipe.',
});
