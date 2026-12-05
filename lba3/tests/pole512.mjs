// POLE-512 (GEN-323 plan P-F, FEEDBACK-REGISTRY row 103: "the storefront awnings do not match the poles", poles
// through the cloth; AWNING-317 swept the joints it found by hand). One boot, every area and room built (as
// tests/signface512.mjs, with tests/lib/placerec.js). tests/lib/polecover.js takes every pole, post, rod and brace
// drawn and sends a ray up its axis through the covers over it (canvas, awning, canopy, roof):
//   FAIL  a pole whose top stands more than 2 cm above the last cover it leaves in its upper half, with no fitting (a
//         knob, a collar, a cap) holding its top. KNOWN: measured and left, each with its reason.
// Exemptions (counted and listed, EXEMPT): a top inside a closed part, a top held by a fitting. Holes (not seen; in
// SIGNFACE-512.md): poles drawn in one composed geometry with their cover, BatchedMesh parts, parts recorded before
// their group was placed (counted), props of later chapter states. QUERY='&pole512=old' or '&awning317=old': the joints as they were. DUMP=<file>: every hit.
// ONLY=a,b limits the areas. Evidence: automated runtime only (SwiftShader).
// Run: SERVE=1 node tests/pole512.mjs   (~4 min quiet)
import { launch, open, menu, checker } from './lib/boot.mjs';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker();
const lib = (f) => fileURLToPath(new URL('./lib/' + f, import.meta.url));
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
// measured and left, by kind: [area | '*', RegExp on the pole's name and site, why]
const KNOWN = [
  ['*', /wallRun/, "a room's wall strip (interiors.js RoomBuilder.shell wallRun): part of the wall; a locker or gallery set against the wall meets it, no pole under a cover"],
  ['buhall', /rack@bu70\.js/, "the core racks' iron uprights stand 23 cm over the top shelf, as a rack's do (bu70.js rack)"],
  ['bl_tunnel', /buildTunnel@gardenrooms\.js/, "a ladder's rails run on 27 cm past the hatch's frame it climbs through, to step off by (gardenrooms.js)"],
  ['bl_mags', /buildMags@archrooms\.js/, "a ladder's rails run on 18 cm past the hatch's frame it climbs through, to step off by (archrooms.js)"],
  ['zeelich', /rodT@zeelife\.js:112 < buildZeelichLife@zeelife\.js:345/, "the watch house's ladder (zeelife.js:345): its rails run on 0.6 m past the roof's edge to step off by and pass the cornice's lip; minor, left for the street's owner (SIGNFACE-512.md)"],
];

const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(1800000);
await page.addInitScript({ path: lib('placerec.js') });
await page.addInitScript(() => { globalThis.__PLACE_REC.kitSites = true; });
const THREE_SRC = fs.readFileSync(fileURLToPath(new URL('../vendor/three/build/three.module.min.js', import.meta.url)), 'utf8');
await page.route('**/vendor/three/build/three.module.min.js', (route) => route.fulfill({ status: 200, headers: { 'content-type': 'text/javascript', 'cache-control': 'no-store' },
  body: THREE_SRC + "\nimport * as __PLACE_T from './three.module.min.js'; globalThis.__PLACE_REC?.three?.(__PLACE_T);\n" }));
await open(page, '?nocine' + (process.env.QUERY || ''));
await menu(page, 'new');
await page.addScriptTag({ path: lib('placecollect.js') });
await page.addScriptTag({ path: lib('placeout.js') });
await page.addScriptTag({ path: lib('polecover.js') });

const R = await page.evaluate(async (ONLY) => {
  const G = game;
  for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  G.regions.ensureAll('test'); G.step(0.1);
  const ids = ['citadel', ...Object.keys(G.rooms)].filter((id) => (id === 'citadel' || G.regions.centreOf(id)) && (!ONLY || ONLY.includes(id)));
  return PLACE.poles(ids);
}, ONLY);

const known = (h) => KNOWN.find(([a, re]) => (a === '*' || a === h.area) && re.test(h.pole + ' ' + (h.site || '')));
const hits = R.hits.filter((h) => !known(h));
const areas = Object.keys(R.byArea);
console.log(`POLES ${R.poles} poles and braces in ${areas.length} areas (${R.parts} parts); ${R.covered} meet an overhead cover; ${R.covers} covers; left out: ${R.skipped.stand} not standing on a floor, ${R.skipped.low} under a low cover, ${R.skipped.stale} recorded before they were placed`);
console.log('AREAS ' + Object.entries(R.byArea).map(([a, n]) => `${a}:${n}`).join(' '));
// (the exemptions, each listed: a top inside a closed part, a top held by a fitting)
console.log(`EXEMPT ${R.skipped.inside} inside a closed part, ${R.skipped.held} held by a fitting`);
for (const e of R.exempt) console.log(`EXEMPT ${e.area} ${e.pole} through ${e.cover} top (${e.top.join(', ')}) ${Math.round(e.over * 100)} cm: ${e.why}`);
for (const h of R.hits) console.log(`${known(h) ? 'KNOWN' : 'HIT'} ${h.area} ${h.pole} through ${h.cover} [${h.coverGeo}] top (${h.top.join(', ')}) ${Math.round(h.over * 100)} cm over, ${h.len} m, tilt ${h.tilt}°${known(h) ? ': ' + known(h)[3] : ''}${process.env.SITES && h.site ? ' {' + h.site + '}' : ''}`);
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify(R));
check(`the census found poles under covers (${R.poles} poles, ${R.covered} meeting a cover)`, R.poles >= (ONLY ? 1 : 5000) && R.covered >= (ONLY ? 1 : 380) && Object.keys(R.byArea).length >= (ONLY ? 1 : 140), { poles: R.poles, covered: R.covered });
check(`no pole or brace shows through the cover over it (${hits.length})`, hits.length === 0, hits.slice(0, 30).map((h) => `${h.area} ${h.pole} through ${h.cover} (${h.top.join(', ')}) ${Math.round(h.over * 100)} cm`));
await browser.close();
done();
