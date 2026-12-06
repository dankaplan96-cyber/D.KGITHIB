// SHAPES-124 guard: the residents who wore the same body as a neighbour in another colour now wear its new shape
// (peoples512.js SHAPE; the local agent's ORDER-124 models, captures/shapes124/).
//   1. every assigned resident is in the cast with the new shape; the body's first wearer (and Lulu) keep theirs;
//   2. a person seen in two places (dressOf) wears one shape and one dress in both;
//   3. every new shape builds from its own Blender model (not the sculpted fall-back), the dockers' after loadPolys;
//   OLD=1 (?shapes124=old): everyone in the body they wore before.
//   SERVE=1 node tests/shapes124.mjs
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const OLD = !!process.env.OLD;
const SHAPE = {
  rhun: 'worker_c', ev_tobin: 'farmerA_c', hedda: 'farmerB_c', ev_hedda: 'farmerB_c', oni: 'desertkid_c',
  safi: 'lulu_b', sc_pupa: 'lulu_c', ow_tali: 'lulu_b', marl: 'keeper_c', oshra: 'xil_b', lf_oshra: 'xil_b',
  fr_gubb: 'oku_c', mb_flier: 'zbee1_c', pf_chaplain: 'zmole1_c', bl_quill: 'docker1_b', bl_garrow: 'docker1_c',
};
const KEEP = { worker: 'worker', farmer1: 'farmerA', farmer2: 'farmerB', lulu: 'lulu', ilo: 'keeper', oku: 'oku', mb_tend2: 'zbee1', ug_foreman: 'zmole1', bl_hobb: 'docker1' };
const { browser, page } = await launch();
await open(page, '?nocine' + (OLD ? '&shapes124=old' : ''));
await menu(page, 'new');
const r = await page.evaluate(async ({ ids }) => {
  const CH = await import('./src/game/characters.js');
  const defs = game.story.npcDefs(), by = Object.fromEntries(defs.map((d) => [d.id, d]));
  // (the islands' and Ballastra's people join story.npcDefs() only once their place is reached: theirs as the same last
  //  step (peoples512.js recast512) gives them, from their modules' own bodies)
  const P = await import('./src/game/peoples512.js');
  const later = { mb_flier: 'zbee1', mb_tend2: 'zbee1', pf_chaplain: 'zmole1', ug_foreman: 'zmole1', bl_hobb: 'docker1', bl_quill: 'docker1', bl_garrow: 'docker1' };
  const extra = P.recast512(Object.entries(later).filter(([id]) => !by[id]).map(([id, char]) => ({ id, char })));
  for (const d of extra) by[d.id] = d;
  const cast = Object.fromEntries(ids.map((id) => [id, by[id] ? [by[id].char, by[id].dress] : null]));
  await CH.loadPolys(['docker1_b', 'docker1_c']);
  const built = {};
  for (const n of ['worker_c', 'farmerA_c', 'farmerB_c', 'desertkid_c', 'lulu_b', 'lulu_c', 'keeper_c', 'xil_b', 'oku_c', 'zbee1_c', 'zmole1_c', 'docker1_b', 'docker1_c']) {
    try { const rig = CH.createCharacter(n); built[n] = rig.faceKind ? 'poly' : 'sculpt'; } catch (e) { built[n] = 'error ' + e.message; }
  }
  return { cast, built };
}, { ids: [...Object.keys(SHAPE), ...Object.keys(KEEP)] });
console.log(JSON.stringify(r));
const missing = Object.keys(SHAPE).filter((id) => !r.cast[id]);
check('every assigned resident is in the cast', missing.length === 0, missing);
const keepBad = Object.entries(KEEP).filter(([id, c]) => r.cast[id] && r.cast[id][0] !== c);
check('each body\'s first wearer (Lulu among them) keeps it', keepBad.length === 0, keepBad);
if (OLD) {
  const moved = Object.keys(SHAPE).filter((id) => r.cast[id] && r.cast[id][0] === SHAPE[id]);
  check('OLD: nobody wears a new shape', moved.length === 0, moved);
} else {
  const bad = Object.entries(SHAPE).filter(([id, c]) => r.cast[id] && r.cast[id][0] !== c);
  check('every assigned resident wears the new shape', bad.length === 0, bad);
  const same = [['ev_hedda', 'hedda'], ['lf_oshra', 'oshra']].filter(([a, b]) => JSON.stringify(r.cast[a]) !== JSON.stringify(r.cast[b]));
  check('a person seen in two places: one shape, one dress', same.length === 0, same);
  const twins = [['safi', 'ow_tali']].filter(([a, b]) => r.cast[a][1] === r.cast[b][1]);
  check('two children in the same new shape wear different dresses', twins.length === 0, twins);
}
const notPoly = Object.entries(r.built).filter(([, k]) => k !== 'poly');
check('every new shape builds from its own model', notPoly.length === 0, notPoly);
await browser.close();
done();
