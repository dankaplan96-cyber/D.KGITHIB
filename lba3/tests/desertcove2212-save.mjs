// DESERTCOVE-2212, the saves: WADELOAD-2212 (src/game/jetpack.js afterLoad; docs/lba-maturity/DESERTCOVE-2212.md): a save made while he wades loads him
// where he stood; one made in deep water still brings him to dry ground. On Citadel (no room), Desert Island and one more
// island, each with the fix and with ?wadeload=old. Shore spots are found by scanning (a bed 0.45 to 0.7 m down, dry
// ground within 3 m), the saves made by the game's own save, he standing there; the deep one 1.5 m down or more.
//   SERVE=1 node tests/desertcove2212-save.mjs     Evidence: automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
const load = async (v, q) => { await page.addInitScript((x) => localStorage.setItem('lba3_save_v1', x), v); await open(page, '?nocine' + q); await menu(page, 'continue'); };
await load(SAVE, '');
const made = [], outdoor = await ev(() => [...game.regions.of.keys()].filter((id) => id !== 'desert' && !!game.regions.centreOf(id)?.outdoor));
for (const id of ['citadel', 'desert', ...(process.env.ISLE ? [process.env.ISLE] : outdoor)]) { if (made.length === 3) break; const m = await ev((id) => { P.settle(); const G = game, Ph = G.physics, h = G.hero;
  if (id === 'citadel') G.exitRoom({ x: G.world.poi?.start?.x ?? 0, z: G.world.poi?.start?.z ?? 0 }, true); else { if (!G.regions.has(id)) return { id, skip: 'no such island' }; G.regions.ensure(id, 'wade'); G.enterRoom(id, null, true, true); }
  for (let i = 0; i < 10; i++) G.step(1 / 30); P.settle(); const c = id === 'citadel' ? { x: 0, z: 0 } : G.regions.centreOf(id), out = { id, room: G.room?.id || null, sky: !!G.room?.sky };
  let sh = null, dp = null; for (let x = c.x - 200; x <= c.x + 200 && !(sh && dp); x += 3) for (let z = c.z - 200; z <= c.z + 200 && !(sh && dp); z += 3) { const gi = Ph.groundInfo(x, z, 2), b = gi.h; if (gi.brick) continue; if (!sh && b < -0.45 && b > -0.7 && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => { const l = Ph.groundAt(x + u * 2.5, z + v * 2.5, 3); return l > 0.15 && l < 1.5; }) && Ph.overlapAt(x, z, b, 0.45) < 0.01) sh = { x, z, bed: b }; if (!dp && b < -1.5 && b > -3 && Ph.overlapAt(x, z, b, 0.45) < 0.01) dp = { x, z, bed: b }; }
  // (he stands on the dry ground beside it first, as a player who walks in: Citadel's save keeps his last safe spot, not the
  //  water's; the deep save the same, then over the deep water)
  const dry = sh && [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([u, v]) => [sh.x + u * 2.5, sh.z + v * 2.5]).find(([x, z]) => { const l = Ph.groundAt(x, z, 3); return l > 0.15 && l < 1.5; });
  if (dry) { h.pos.set(dry[0], Ph.groundAt(dry[0], dry[1], 3), dry[1]); h.vy = 0; h.onGround = true; for (let i = 0; i < 90; i++) G.step(1 / 30); }
  const at = (s) => { h.pos.set(s.x, s.bed, s.z); h.vy = 0; h.onGround = true; G.save(false); return { x: +s.x.toFixed(1), z: +s.z.toFixed(1), bed: +s.bed.toFixed(2), save: localStorage.getItem('lba3_save_v1') }; };
  if (sh) out.shallow = at(sh); if (dp) out.deep = at(dp);
  // (Citadel, a save's spot written in the water itself: an edited or an old save)
  if (id === 'citadel') for (const [k, q] of [['shallowSpot', sh], ['deepSpot', dp]]) if (q) { const v = JSON.parse(out.shallow.save); Object.assign(v.hero, { x: q.x, z: q.z }); delete v.hero.floor; out[k] = { x: q.x, z: q.z, bed: +q.bed.toFixed(2), save: JSON.stringify(v) }; }
  return out; }, id); if (made.length < 2 || (m.shallow && m.deep && !m.sky)) made.push(m); }   // (the first other island with a shore he can wade at)
const res = [];
for (const q of ['', '&wadeload=old']) for (const m of made) for (const k of m.id === 'citadel' ? ['shallow', 'deep', 'shallowSpot', 'deepSpot'] : ['shallow', 'deep']) { const s = m[k]; if (!s) { res.push({ q, id: m.id, k, none: m.skip || true }); continue; }
  const saved = JSON.parse(s.save); await load(s.save, q);
  res.push({ q, id: m.id, k, bed: s.bed, savedAt: +Math.hypot(saved.hero.x - s.x, saved.hero.z - s.z).toFixed(1), ...(await ev((s) => { P.settle(); game.step(0.5); const h = game.hero, g = game.physics.groundInfo(h.pos.x, h.pos.z, h.pos.y + 0.5); return { off: +Math.hypot(h.pos.x - s.x, h.pos.z - s.z).toFixed(1), y: +h.pos.y.toFixed(2), ground: +g.h.toFixed(2), room: game.room?.id || null, state: game.state }; }, s)) }); }
await browser.close();
for (const r of res) console.log('INFO', JSON.stringify(r));
const of = (q, k) => res.filter((r) => r.q === q && r.k === k && !r.none), OLD = '&wadeload=old';
const wade = (q) => [...of(q, 'shallow'), ...of(q, 'shallowSpot')], sea = (q) => of(q, 'deep'), cit = (r) => r.id === 'citadel' && r.k === 'shallow';
check('1 saves made while wading load him where he stood (on Citadel on the sand beside it: its save keeps his last safe spot)', wade('').length === 4 && wade('').every((r) => (cit(r) ? r.off < 6 && r.ground > 0 : r.off < 0.6 && r.y > -0.76) && r.state === 'play'), wade('').map((r) => [r.id, r.k, r.off, r.y]));
check('2 a save in deep water brings him to dry ground, not into the sea', sea('').length === 3 && sea('').every((r) => r.ground > -0.35 && r.state === 'play'), sea('').map((r) => [r.id, r.k, r.off, r.ground]));
check('3 ?wadeload=old: the wading saves sent away', of(OLD, 'shallow').filter((r) => r.id !== 'citadel').every((r) => r.off > 3), wade(OLD).map((r) => [r.id, r.k, r.off, r.y]));
check('3 ?wadeload=old: the deep saves the same as now', sea(OLD).every((r, i) => Math.abs(r.off - sea('')[i].off) < 1.5), sea(OLD).map((r) => [r.id, r.k, r.off, r.ground]));
// (a Citadel save whose spot is written by hand into deep water loads there, with the fix and without: the game writes his
//  last safe spot on Citadel, never such a one)
console.log('INFO Citadel, a hand-edited spot in deep water: ' + JSON.stringify([...of('', 'deepSpot'), ...of(OLD, 'deepSpot')].map((r) => [r.q || 'now', r.ground])));
done();
