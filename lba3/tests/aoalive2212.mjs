// DESERTAO-2212, the watch (docs/lba-maturity/DESERTAO-2212.md "What switches a bake off"): is every baked area's soft shade
// on? Run it after every merge that touches Desert Island; feedback-guard.mjs asks the same in its chapters (SHADE).
//   1  every area in desertao2212data.js: its bake matches, and every piece of it is laid in the meshes the game draws
//   2  the check itself: with one area's geometry as it was before (?desertseam2112=old-coping, the quay's copings 1 cm
//      higher) that area is reported off, by name and with the reason, and the others stay on
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const DIG = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const AREAS = ['harbour', 'town', 'deck', 'hacienda'];   // (a new area's name goes here with its bake)
async function state(q) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), DIG); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); let bare = 0; game.rooms.desert.group.traverse((m) => { if (m.isMesh && m.material?.userData?.ordOf !== undefined && m.material.vertexColors && !m.userData.aoLaid) bare++; }); return { bare, areas: (await import('./src/game/aobake.js')).shadeState() }; });
  await browser.close(); return r;
}
const now = await state(process.env.QUERY || ''), by = (r, id) => r.areas.find((a) => a.id === id);
for (const id of AREAS) { const a = by(now, id); check(`1 ${id}: its shade is on, every piece laid`, !!a?.on && a.baked > 0 && a.laid === a.baked, a || 'no bake of that name'); }
check('1 no area unknown to this test, no mesh waiting for its shade', now.areas.length === AREAS.length && now.bare === 0, { areas: now.areas.map((a) => a.id), bare: now.bare });
if (!process.env.QUERY) { const was = await state('&desertseam2112=old-coping'), h = by(was, 'harbour'); check('2 the quay as it was 1 cm higher: the harbour reported off with its reason, the others on', h && !h.on && /changed/.test(h.why) && was.areas.filter((a) => a.id !== 'harbour').every((a) => a.on), was.areas); }
done();
