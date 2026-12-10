// CAMPAIGN-9 (wave 7, story/answer.js): chapter 11's answer under the shell, chapter 12's last act. English only.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  p_knock: 'Knock', p_cock_co: 'Turn', p_lockbar: 'Lift',   // (P39: its own key; p_cock is text/thread.js's 'Open')

  // chapter 11: the shaft's test receiver
  sh_bal_teach: "One more thing, by the bore. Stand on the brass plate. Bounce the ball off the panel: that target can't be hit straight.",
  sh_sub_bank: "Try the crew's test receiver (bounce the ball)",
  sh_bal_bank: "That's it! Off the panel and round the wall. The core has three of those, and the guardian won't wait while you practise. Stand still on the plate and it lines you up.",
  // the machinery: the damper answers
  sh_two: 'Three... and two. The three is the shell, knocking like our kitchen tap. The two come from that damper. Something down here is answering.',
  sh_two2: 'Up at home Arthur counted four. Only the first of these carries that far.',
  sh_east: 'And the steam over that end of the catwalk stopped when it knocked.',
  sh_sub_steam: 'Get past the steam on the catwalk to valve C',
  sh_burn: "Ow! That end's still venting.",
  sh_k3: "I knock three, like the shell, and she answers two. The same as she answers the shell.",
  sh_toast_k3: 'Two again: the answer she gives the shell',
  sh_k4: "Four is Arthur's count from up top. Down here she says two.",
  sh_knone: 'Nothing answers that.',
  sh_toast_knone: 'Nothing answers',
  sh_toast_knock: 'The damper answers the shell with two. Knock two at the fitters\' knocker',
  sh_four: "Four. Slow. She's counting back at me.",
  sh_west: 'And the vents at the other end just shut. All the way to valve C.',
  sh_held: "The shutter's coming down... Crystal. It grew up under it. It's holding it open.",
  // the galleries
  sh_third: 'The third heart faces the far side. That brass mirror on the far wall... and a plate on the middle stone.',
  sh_toast_mirror: "Stand still on the middle stone's plate and throw: off the mirror, onto the third heart",
  // Sendell's chamber
  sh_shut_tw: "The arch... it's grown shut behind me. Crystal, wall to wall.",
  sh_sealed: "Grown shut. There's no going back that way.",
  sh_sendell_held: 'She held the shutter for you. You knocked, and she answered. Nobody has answered her in a long time.',
  sh_tw_door: 'And the door behind me?',
  sh_sendell_door: 'Her too. She keeps what she cares for where she thinks it is safe.',
  sh_sendell_keep: 'She would keep all of you down here, warm, if I let her. Do not let anyone do that, Twinsen. Not her, and not Vesk.',
  sh_toast_checkpoint: "Checkpoint. Sendell's light renews you",
  sh_j_answer: "Something under the machinery answers the shell's knocking: a damper knocks back two. I knocked two on the fitters' knocker, it counted four back, and the steam over the catwalk stopped.",
  sh_j_held: 'The heat shutter started down on me, and crystal grew up under it and held it open.',
  sh_j_shut: 'Crystal grew across the arch behind me. Sendell says the child did it: she keeps what she cares for where she thinks it is safe.',

  // chapter 12: the last act
  co_obj_branch: "Turn Mill Lane's branch over to the mills",
  co_obj_lock: "Lift the central lock's bar",
  co_obj_signal: 'Signal Zoé: knock twice on the main',
  co_tw_lane: "Not the lock yet. Mill Lane's branch still runs through it. Lift that bar now and Kell's cart drops again.",
  co_cock_kick: 'It kicks with the knock. In the rest, then.',
  co_toast_kick: 'Kicked back: turn it in the rest',
  // (P81 / VESK: one concrete report from Mill Lane, then Vesk, as the player left him. His key is his own choice; it
  //  erases nothing: the guard names the log and the list. Essential clue: the bar goes up after her two, in the quiet)
  co_tw_cock: "Irsa, the lane's on the mills down here. What's Kell's cart doing?",
  co_irsa_1: "I've let go. Kell's cart is still climbing.",
  // THE SECOND SHIFT: the lane on the radio first, when Brum ran its lift in chapter 9 (story/answer.js irsaHolding)
  n_zl_kellradio: 'Kell (radio)', n_councilCradio: 'Brum (radio)',
  co_kell_cloth: "Brum, she's coming up. Watch the cloth, and when it gets to the...",
  co_brum_cloth: 'Cloth to the nail. I know.',
  co_kell_cart: "Right. I'll see to the cart.",
  co_wheel: "(On the radio: a wheel rolls over the lift's joint without a bump.)",
  co_j_lane_brum: "I turned Mill Lane's branch over to the mills at its cock, in the rest. Brum had Kell's handle, cloth to the nail, and Irsa radioed that Kell's cart was climbing, with her hand off the switch.",
  co_vesk_up_helped: "You pulled me out of that. And now Kell's cart goes up without my line.",
  co_vesk_why: "I cut that log so the lane wouldn't go dry. It doesn't need me.",
  co_vesk_up_left: "Don't look at me like that. I heard Irsa. Kell's cart, going up without my line.",
  co_vesk_key: "There. My key's out. Lift the bar after her two knocks, in the quiet, or it slams back.",
  co_tw_key: 'Thank you.',
  co_lock_ok: "It's off. The drill's winding down... and she's still knocking. So stopping it was the easy part.",
  co_lock_slam: 'Her two slammed it back. Like the joint up top: after her answer, not after the three.',
  co_lock_knock: 'The knock slammed it back. Lift it in the rest after her two.',
  co_toast_slam: 'Slammed back: lift it in the rest after her two',
  co_ar_wrong: "Dad? I heard knocking, but that's not ours. Twice for water, once for nothing.",
  co_zoe_wrong: "Twinsen? Someone's knocking on the lamp room's pipe. If that's you, it's twice. Twice for water.",
  co_ar_two: "Mum! The kitchen pipe! Two! Twice for water, that's Dad!",
  co_zoe_sig: "I hear you, love. Signal's going out. Star, sun, wave.",
  co_zoe_sig_612: "I hear you, love. Signal's going out. Sun, wave, star.",   // (PX-612 #2: chapter 3's order)
  co_zoe_two_b: "Arthur has his ear on the lamp room's pipe. He says two. Twice for water. Signal's going out, Twinsen.",
  co_bal_end: "It holds! The field is stable. And the council's guards are coming down for Vesk.",
  co_guard_1: 'Chief Engineer Vesk. By order of the Twin Council: for the test log you cut, and for the people you left off the evacuation list.',
  co_vesk_guard: 'I kept the water running. Write that down too.',
  co_guard_2: "It's written down. Next to the rest. Come along.",
  co_j_lane: "I turned Mill Lane's branch over to the mills at its cock, in the rest. Irsa radioed that Kell's cart was going up to the cistern, with her hand off the switch.",
  co_j_vesk: 'Vesk heard it, got up from where I left him, and turned his own key in the central lock. I lifted the bar after her answer, and the drill wound down.',
  co_j_vesk_helped: "Vesk heard it. He said he had cut the test log to keep the lane from going dry, and that it didn't need him. He turned his own key in the central lock; I lifted the bar after her answer, and the drill wound down.",
  co_j_signal: 'I knocked twice on the main, the way Zoé knocks on our pipe. Arthur heard it at home, Zoé sent the signal, and the bore became a shield.',
  co_j_end: "The field held, and she sleeps again. The council's guard took Vesk for the log he cut and the people he left off the list. He asked them to write down that he kept the water running.",
});
