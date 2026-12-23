// DESERTAO-2212, the watch (docs/lba-maturity/DESERTAO-2212.md "What switches a bake off"): is every baked area's soft shade
// on? Run it after every merge that touches Desert Island; feedback-guard.mjs asks the same in its chapters (SHADE).
//   1  every area in desertao2212data.js: its bake matches, and every piece of it is laid in the meshes the game draws
//   2  the check itself: with one area's geometry as it was before (?desertseam2112=old-coping, the quay's copings 1 cm
//      higher) that area is reported off, by name and with the reason, and the others stay on
//   3  on Low (the menu's; Auto's when its tier is low as the island is built) every area is built plain on purpose: the pieces
//      in their own materials, not a shaded one among them, and no warning
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const DIG = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const AREAS = ['harbour', 'town', 'hacienda'];   // (a new area's name goes here with its bake)
async function state(q, quality = null) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a), warned = []; page.on('console', (m) => { if (/^aobake:/.test(m.text())) warned.push(m.text()); });
  if (quality) await page.addInitScript((v) => { try { localStorage.setItem('sunshard_settings_v1', v); } catch {} }, JSON.stringify({ quality, qPicked: true, qualityChosenByHand: true, qualityAuto: false, qv: 5, v: 2 }));
  await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), DIG); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); let bare = 0, twins = 0; game.rooms.desert.group.traverse((m) => { if (m.isMesh && m.material?.userData?.ordOf !== undefined && m.material.vertexColors) { twins++; if (!m.userData.aoLaid) bare++; } }); const A = await import('./src/game/aobake.js');
    // (an area closed under each setting: the menu's three, and Auto at a high and at a low tier)
    const st = game.settings, was = [st.quality, st.qualityAuto], low = {}; for (const [n, q, auto] of [['low', 'low', false], ['balanced', 'balanced', false], ['high', 'high', false], ['auto high', 'high', true], ['auto low', 'low', true]]) { st.quality = q; st.qualityAuto = auto; let n0 = 0; const w = console.warn; console.warn = () => {}; const S = new A.AoSet({ add() { n0++; } }, 'probe', null); S.add({}, {}, 0, 0, 0, 0, 0, 0, null); low[n] = !!(S.items.length ? null : S.done().low); console.warn = w; } [st.quality, st.qualityAuto] = was;
    return { bare, twins, low, coffin: (await import('./src/game/desertbits2112build.js')).coffinShade, q: game.renderer.quality, areas: A.shadeState() }; });
  await browser.close(); return { ...r, warned };
}
const now = await state(process.env.QUERY || ''), by = (r, id) => r.areas.find((a) => a.id === id);
for (const id of AREAS) { const a = by(now, id); check(`1 ${id}: its shade is on, every piece laid`, !!a?.on && a.baked > 0 && a.laid === a.baked, a || 'no bake of that name'); }
check('1 no area unknown to this test, no mesh waiting for its shade', now.areas.length === AREAS.length && now.bare === 0, { areas: now.areas.map((a) => a.id), bare: now.bare });
check('1 the coffins: their shade is on', now.coffin.on, now.coffin);
if (!process.env.QUERY) { const was = await state('&desertseam2112=old-coping'), h = by(was, 'harbour'); check('2 the quay as it was 1 cm higher: the harbour reported off with its reason, the others on', h && !h.on && /changed/.test(h.why) && was.areas.filter((a) => a.id !== 'harbour').every((a) => a.on), was.areas); }
if (!process.env.QUERY) {
  const L = await state('', 'low'); check('3 on Low: every area built plain on purpose, no shaded piece, no warning', L.areas.length === AREAS.length && L.areas.every((a) => a.low && !a.on) && L.twins === 0 && !L.coffin.on && !L.warned.length, L);
  check('3 which settings are Low: the menu\'s, and Auto at its low tier', L.low.low && L.low['auto low'] && !L.low.balanced && !L.low.high && !L.low['auto high'], L.low);
}
done();
