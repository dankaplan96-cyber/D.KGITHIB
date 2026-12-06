// PEOPLES-512 (the user, 5.12: "in Zeelich and in Twinsun all the peoples should be there, to show there is peace and
// friendship between the two planets"). The census (tests/feedback-guard.mjs PEOPLES) found Twinsun's open air with no
// Mosquibee, no Wannie and one triangle-head, and Zeelich's with no Rabbibunny, no Sphero and one Grobo. Nobody is
// added: a few residents of the other planet's peoples take the place of a resident who is no one's in the story (no own
// clothes or kit, no line about their people), so the number of people, their rounds, their ids and their lines stay
// as they were, and old saves load (nothing of a resident's look is saved). Each one's voice follows the new body.
// `?peoples512=old`: the residents as they were.
import { VOICES } from '../engine/voice.js';
import { outdoorWannie } from './characters.js';

export const PEOPLES512 = typeof location === 'undefined' || !/[?&]peoples512=old\b/.test(location.search);

// id → [the look, the voice's race and pitch]. Twinsun gets Zeelich's visitors, Zeelich gets Twinsun's.
const RECAST = {
  // ---- Twinsun: Citadel's streets, the desert dig, the Hamalayi village
  tobb: ['zbee1', { race: 'bee', f0: 380, k: 1.02 }],       // a Mosquibee carter on the Esmers' crates
  garrick: [outdoorWannie('zmole1'), { race: 'mole' }],   // a Wannie (outdoors in the hood, as on Zeelich)
  tibbo: ['ztri1', { race: 'tri' }],
  dg_dig: [outdoorWannie('zmole2'), { race: 'mole' }],    // a Wannie digger with the dig's crew (the Wannies mine)
  dg_rod: ['zbee2', { race: 'bee', f0: 360, k: 1.0 }],
  lh_tam: ['ztri2', { race: 'tri' }],
  // ---- Zeelich: the street (the islands, reached from chapter 4, keep their own: the street is where everyone comes)
  zr_oma: ['sphero1', { race: 'sphero', f0: 236 }],        // keeps the council's notices
  zl_brel: ['farmerB_b', { race: 'bunny', f0: 168, k: 1.08 }],   // the docker
  zc_petit: ['ilka', { race: 'bunny' }],
  zr_fennick: ['farmerC_b', { race: 'grobo', f0: 112, k: 0.82 }],   // the heat fitter
  zr_rezz: ['sphero2', { race: 'sphero', f0: 196, k: 0.96 }],   // the grounded shuttle pilot
};
// BLPEOPLE-121 (the user, 5.12: "Ballastra only the peoples built for it, a diversity of at least 2-3"; the local
// agent's ORDER-121 built two: the arch dwellers and the reed people). Of Ballastra's 17 (all of them its canal people
// until now), five of the upper arches' take the arch dwellers' look and five of the Water Gardens' the reed people's:
// Oren (the old engineer) and old Dunn the scholar's cut, Mags and Ottie the woman's, Brin the younger one's; Wenna (who
// reads the gauges) and her brother Jory the gauge reader's, Sorrel and Corvin the gardener's, Odra the elder's. Tessa,
// the harbour's and the House of Balances' people stay canal people. Nobody added, ids, rounds and lines as they were;
// each voice's people follows (its pitch and manner its own). `?blpeople121=old` (or `?peoples512=old`): as before.
const BL121 = PEOPLES512 && !(typeof location !== 'undefined' && /[?&]blpeople121=old\b/.test(location.search));
if (BL121) Object.assign(RECAST, {
  bl_halden: ['arch1', { race: 'arch' }], bl_dunn: ['arch1', { race: 'arch' }], bl_mags: ['arch2', { race: 'arch' }],
  bl_ottie: ['arch2', { race: 'arch' }], bl_brin: ['arch3', { race: 'arch' }],
  bl_wenna: ['reed1', { race: 'reed' }], bl_jory: ['reed1', { race: 'reed' }], bl_sorrel: ['reed2', { race: 'reed' }],
  bl_corvin: ['reed2', { race: 'reed' }], bl_odra: ['reed3', { race: 'reed' }],
});
export const recastIds = () => (PEOPLES512 ? Object.keys(RECAST) : []);
export const recastChar = (id, char) => (PEOPLES512 && RECAST[id] ? RECAST[id][0] : char);

if (PEOPLES512) for (const [id, [, v]] of Object.entries(RECAST)) VOICES[id] = { ...(VOICES[id] || { seed: 5120 + id.length }), ...v };

// story.npcDefs(), after DRESS-1 has numbered the dresses from the cast as it was (so nobody else's dress changes): the
// residents above in their new look, each with a dress of its own after that look's others
export function recast512(list) {
  if (!PEOPLES512) return list;
  const top = {};
  for (const d of list) if (d.char && d.dress != null) top[d.char] = Math.max(top[d.char] ?? 0, d.dress);
  for (const d of list) {
    const r = RECAST[d.id];
    if (!r || !d.char || d.char === r[0]) continue;
    d.char = r[0]; d.dress = top[d.char] = (top[d.char] ?? 0) + 1; delete d.colors;
  }
  return list;
}
