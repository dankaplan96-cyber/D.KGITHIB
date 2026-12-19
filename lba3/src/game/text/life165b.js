// LIFE-165 phase B, the Water Office (src/game/story/life165b.js): "The Refund Form" and the meter drone. Our own words.
// English; the Hebrew is in he/life165b.js.
import { STR } from '../i18n.js';
import '../he-text.js';   // (HE-TEXT: the Hebrew of these lines; a key missing there shows the English)

Object.assign(STR.en, {
  l165b_boss_name: 'The meter drone',
  l165b_toast_vent: 'Steam! It is cooling down after its shot: hit it now.',
  l165b_toast_cool: 'It shrugs that off. Hit it while it cools down after a shot.',

  // ---- Gilbert's claim
  l165b_gil_claim1: "Look at this bill. HEAT DELIVERED. My well water came up hot. I never asked for it hot.",
  l165b_gil_claim2: "I filed a refund claim at my own counter. Mira won't stamp it without a reading. My own office!",
  l165b_tw_claim: "I'll find you a reading.",
  l165b_tw_have: 'I picked up a reading drum in the mains room. The drone dropped it.',
  l165b_gil_go: "Then why are you showing it to me? Mira's the one with the stamp.",
  l165b_gil_wait: "Still no stamp. I'm the only man in Citadel who queues at his own counter.",
  l165b_tw_stamped: 'Mira stamped your claim.',
  l165b_gil_pay: "Stamped. By my own office. Here, five kashes: an advance on my refund.",

  // ---- Mira's hall
  l165b_mira_noread: "No reading, no stamp. The district meter is on its plinth in my hall.",
  l165b_mira_mains: "The district reads normal. If something reads heat, it isn't in my hall. Try the mains room.",
  l165b_meter: "The district meter on its plinth. The needle sits in the blue: normal.",
  l165b_mira_figures: "Figures don't lie.",
  l165b_meter_alone: 'The district meter reads normal. So who reads heat? Something past the corridor is humming.',
  l165b_meter_again: 'Still normal. The needle hasn\'t moved.',

  // ---- the drum, the stamp
  l165b_drum_take: 'The drone\'s reading drum. The tape says MAINS · HEAT DELIVERED, line after line.',
  l165b_tw_drum: "The meter drone's reading drum. It billed the mains as heat.",
  l165b_mira_noclaim: "A reading drum. Handy, if anyone had filed a claim. Ask Gilbert. He always has one.",
  l165b_mira_stamp1: "The whole mains, billed as heat. Gilbert's well with it.",
  l165b_mira_stamp2: "Figures don't lie. People who read them do.",
  l165b_exhibit: 'Mira stamps the claim. The drum goes on her desk with a tag: EXHIBIT A.',

  // ---- the inventory
  it_l165b_drum: 'Reading drum', itd_l165b_drum: "The meter drone's tape: MAINS · HEAT DELIVERED. Mira needs a reading.",
});
