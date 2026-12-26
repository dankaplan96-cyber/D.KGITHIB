// PEOPLES-512 (the user, 5.12: "in Zeelich and in Twinsun all the peoples should be there, to show there is peace and
// friendship between the two planets"). The census (tests/feedback-guard.mjs PEOPLES) found Twinsun's open air with no
// Mosquibee, no Wannie and one triangle-head, and Zeelich's with no Rabbibunny, no Sphero and one Grobo. Nobody is
// added: a few residents of the other planet's peoples take the place of a resident who is no one's in the story (no own
// clothes or kit, no line about their people), so the number of people, their rounds, their ids and their lines stay
// as they were, and old saves load (nothing of a resident's look is saved). Each one's voice follows the new body.
// `?peoples512=old`: the residents as they were.
import { VOICES } from '../engine/voice.js';
import { dressVariant, outdoorWannie } from './characters.js';
import { twinCast } from './twins2312.js';
import { clothCast } from './cloth2312.js';
import { lips2412 } from './beards2412.js';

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
  return lips2412(clothCast(twinCast(shapes124(list), dressVariant), dressVariant), dressVariant);   // (CHARROUND-2312: fifteen look-alikes of chapters 1-4, each in a shape of their own; then clothes that shone like brass; BEARDS-2412: then the moustaches)
}

// SHAPES-124 (the user, 6.12, approving the local agent's pictures: captures/shapes124/). Where two or three residents
// of a place wore the same body in another colour (the cloud's census of chapters 2, 5, 8, 9, 11 and 14), one of them
// now wears that body's new shape: the same people, rig and voice, another silhouette (docs/lba-maturity/SHAPES-124.md).
// The body's first wearer keeps it (Lulu stays one of a kind: her three look-alike children take the two new shapes).
// Nobody added; ids, rounds, lines and saves as they were. A person seen in two places (dressOf) wears one shape and
// one dress in both. `?shapes124=old` (or `?peoples512=old`): as before.
const SHAPES124 = PEOPLES512 && !(typeof location !== 'undefined' && /[?&]shapes124=old\b/.test(location.search));
const SHAPE = {
  rhun: 'worker_c', ev_tobin: 'farmerA_c', hedda: 'farmerB_c', ev_hedda: 'farmerB_c', oni: 'desertkid_c',
  safi: 'lulu_b', sc_pupa: 'lulu_c', ow_tali: 'lulu_b', marl: 'keeper_c', oshra: 'xil_b', lf_oshra: 'xil_b',
  fr_gubb: 'oku_c', mb_flier: 'zbee1_c', pf_chaplain: 'zmole1_c', bl_quill: 'docker1_b', bl_garrow: 'docker1_c',
};
export const shapeIds = () => (SHAPES124 ? Object.keys(SHAPE) : []);
export { shapes124 };
// (each wearer's dress: its place among the shape's wearers above, so it never depends on which areas are built yet)
const SHAPE_DRESS = {};
{ const n = {}; for (const [id, c] of Object.entries(SHAPE)) if (id !== 'ev_hedda' && id !== 'lf_oshra') SHAPE_DRESS[id] = n[c] = (n[c] ?? -1) + 1; }
function shapes124(list) {
  if (!SHAPES124) return list;
  for (const d of list) {
    const c = SHAPE[d.id];
    if (!c || !d.char || RECAST[d.id] || d.dressOf) continue;
    d.char = c; d.dress = SHAPE_DRESS[d.id]; delete d.colors;
  }
  for (const d of list) {
    const c = SHAPE[d.id];
    if (!c || !d.dressOf || !d.char || RECAST[d.id]) continue;
    const o = list.find((x) => x.id === d.dressOf);
    if (o && o.char === c) { d.char = c; d.dress = o.dress; delete d.colors; }
  }
  return list;
}
