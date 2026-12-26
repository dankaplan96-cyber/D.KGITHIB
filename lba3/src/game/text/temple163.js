// TEMPLE-163 (ORDER-163): the last tour in the Temple of Bù (story/temple163.js, temple163.js). The Hebrew: he/temple163.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  // ---- prompts
  t163_p_brake: 'Release the brake', t163_p_ticket: 'Take the ticket', t163_p_board: 'Get in', t163_p_lever: 'Pick up the lever',
  t163_p_fit: 'Fit the lever', t163_p_look: 'Look', t163_p_call: 'Call the cart', t163_p_climb: 'Climb', t163_p_climbdown: 'Climb down',
  t163_p_ladder: 'Pull the cord', t163_p_frame: 'Turn the ticket', t163_p_door: 'Push', t163_p_hatch: 'Open', t163_p_model: 'Pull the lever',
  t163_p_unbolt: 'Unbolt and climb', t163_p_take: 'Take the lens', t163_p_turn: 'Turn the lens', t163_p_shelf: 'Move the shelf',
  // ---- the station and the cart (א, ב)
  t163_tw_brake: 'It rolled to the stop. And the switch lever was under its wheel.',
  t163_tw_box: 'A socket for a lever. The points don\'t move without it.',
  t163_tw_fit: 'Lever in. Now the plate up there throws the points.',
  t163_tw_plate_no: 'It rang. Nothing moved. The split has no lever.',
  t163_tw_ticket: 'A tour ticket. Punched: a bell, and a fork in the rails.',
  t163_tw_far: 'The far side. The ramp is gone, but the Project left a ladder.',
  t163_tw_ladder: 'The ladder\'s down. A way back up on foot.',
  t163_toast_duck: 'Low stone ahead: hold {k} to duck',
  t163_toast_ss: 'The split stop. {f}: throw at the plate · {k}: roll on · {b}: get off',
  t163_toast_call: 'The cart is on its way.',
  it_t163lever: 'Switch Lever', itd_t163lever: 'The tour line\'s switch lever, found under the cart\'s wheel. It fits the box at the split.',
  it_t163ticket: 'Tour Ticket', itd_t163ticket: 'One of Odo\'s tickets, punched with a bell and a fork in the rails. One corner torn.',
  // ---- the route board and the service door (ג)
  t163_cu_title: 'Turn the ticket over the board', t163_cu_note: 'Three holes. Which old signs show through?',
  t163_cu_quarter: 'a quarter turn',
  t163_cu_ctrl_kbd: '{k} turn it    Esc close', t163_cu_ctrl_pad: 'A turn it    B close', t163_cu_ctrl_touch: 'Tap the ticket to turn it    ✕ close',
  t163_tw_board: 'A wheel, a jar, an arch. In a row, like the floor here.',
  t163_tw_board_done: 'The wheel, the jar, the arch behind it.',
  t163_tw_door: 'Behind the jar. Iron under the paint: a door.',
  t163_tw_door_early: 'Iron under the paint. A door!',
  t163_tw_arch: 'Solid rock behind the paint.',
  t163_tw_hatch: 'Bolted from below.',
  // ---- the old room and the lens (ה)
  t163_tw_remember: 'I remember this room.',
  t163_tw_demo: 'Most of the cracks stay still. One beats with the bell.',
  t163_tw_new: 'That\'s new.',
  t163_tw_shelf: 'Older marks behind it. Cut, not painted.',
  t163_marks: 'Visitors\' heights in paint, names beside them. Tour 112. Tour 340.',
  it_rlens: 'Resonance Lens', itd_rlens: 'Ilka\'s old crystal lens. Look through it and marks that hum with the drill show for a while.',
  o613_itd_rlens: 'Use it here (or pick it on the weapon wheel) to take it in hand, then attack to look through it. Marks that hum with the drill show for a while.',
  wp_rlens: 'Resonance Lens',
  t163_toast_lenshow: 'Resonance Lens: choose it on the weapon wheel ({w}) or in the inventory. {k}: look through it',
  t163_toast_lensnone: 'Nothing hums here.',
  // ---- the guardian (ו)
  t163_tw_guardA: 'It goes for the noise. And there was a ring behind that stone.',
  t163_tw_guardB: 'A latch on the ring. The pipe holds it shut.',
  t163_tw_free: 'It wasn\'t guarding the court. It was holding it up.',
  // ---- the model and the relief (ז)
  t163_tw_model_stuck: 'The lever won\'t move. Its rods go down, toward the court.',
  t163_ilka_open: 'Open them again.',
  t163_tw_open: 'They\'re open.',
  t163_ilka_shaking: 'It\'s still shaking.',
  t163_tw_relief_1: 'Five vents, like over the door. Ilka\'s model of it stands beside it.',
  t163_tw_relief_2: 'The model\'s lever is stuck. Something below holds it.',
  t163_tw_relief_3: 'Ilka\'s model first.',
  // ---- Odo, in the upper hall
  t163_od_1: 'We\'re closed.', t163_tw_od_1: 'How long?', t163_od_2: 'Eleven years.', t163_tw_od_2: 'You still come in?', t163_od_3: 'Someone has to tell people.',
  t163_od_ticket: 'That\'s one of mine. The bell means the cart. The fork means the split.',
  // ---- the objective
  t163_obj_fit: 'Get the tour cart going', t163_obj_ride: 'Ride the cart to the far side', t163_obj_door: 'Find the way on from the east floor',
  t163_obj_cata: 'Get through the catacombs', t163_obj_lens: 'Look round the old room', t163_obj_guard: 'Free the stone guardian',
  t163_obj_model: 'Try Ilka\'s model by the relief', t163_obj_relief: 'Read the relief',
  t163_sub_brake: 'The cart\'s brake', t163_sub_lever: 'The switch lever', t163_sub_plate: 'Throw the points', t163_sub_board: 'The route board',
  t163_sub_buttress: 'Both buttresses',
  // ---- the Hint (hint613.js: where, what, how)
  t163_h_fit_dir: 'The cart at the tour station.', t163_h_fit_pl: 'The west end of the great hall\'s trench.', t163_h_fit_sol: 'Release its brake ({k}), pick up the lever it rolled off, and fit it in the box beside the split.',
  t163_h_ride_dir: 'The big round plate over the main line.', t163_h_ride_pl: 'Past the split, on its gantry.', t163_h_ride_sol: 'Ride, and throw the ball ({ball}) at the plate before the split. Missed: the loop brings you back to the split stop; aim from there.',
  t163_h_door_dir: 'The route board on the far platform.', t163_h_door_pl: 'The east floor, south of the platform.', t163_h_door_sol: 'Turn the ticket until a wheel, a jar and an arch show in a row; the door is in the arch behind the jar.',
  t163_h_cata_dir: 'The catacombs\' far door.', t163_h_cata_pl: 'Through the service door, east.', t163_h_cata_sol: 'The sand is quiet, the planks knock. The ball on the bell draws the creatures to it.',
  t163_h_lens_dir: 'Ilka\'s lens on its mount.', t163_h_lens_pl: 'The old room past the catacombs.', t163_h_lens_sol: 'Turn it to the cracked wall ({k}), then take it.',
  t163_h_guard_dir: 'The stone guardian and the buttresses.', t163_h_guard_pl: 'The snakes\' court, up the old room\'s stair.', t163_h_guard_sol: 'It charges at noise: ring the chime ({ball}) or let it see you by the second buttress, then step aside. Then the ball on the latch.',
  t163_h_model_dir: 'Ilka\'s model.', t163_h_model_pl: 'Beside the great relief.', t163_h_model_sol: 'Pull its lever ({k}), then pull it again.',
  t163_h_relief_dir: 'The great relief.', t163_h_relief_pl: 'The great hall\'s north wall.', t163_h_relief_sol: 'Read it ({k}).',
  // TEMPLELEVER-2212: the box says where the lever lies; the goal's steps with their places
  t163_tw_box_a: 'A socket for a lever. There\'s one jammed under the cart\'s wheel, back at the station.',
  t163_tw_box_b: 'The lever goes in here. It\'s still lying on the rails, by the station\'s wooden deck.',
  t163_sub_brake2: 'Let the brake off the cart at the station ({k})', t163_sub_lever2: 'Pick up the red lever on the rails, by the wooden deck',
  t163_sub_box2: 'Fit it in the box with the yellow arrow, at the split',
  t163_sub_court: 'Go up to the snakes\' court, by the old room\'s stair', t163_obj_model2: 'Try the machine Ilka built', t163_sub_model1: 'Go to Ilka: the great hall, by the big stone picture near the temple\'s front door', t163_sub_model2: 'Pull the lever beside Ilka ({k})', t163_sub_model3: 'Pull the lever again ({k})', t163_sub_back: 'Go back to the snakes\' court: down the ladder in the great hall, through the catacombs and the old room, up its stair', t163_sub_chime2: 'The buttress is cracked. Once more: throw the ball at the tour bell ({ball}) and step aside', t163_sub_chime: 'Throw the ball at the tour bell ({ball}) and step aside: it charges at noise',
  t163_sub_latch: 'Throw the ball at the glowing latch on the pipe ({ball})',
});
