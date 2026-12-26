// ISLES-1912 the Platform (docs/lba-maturity/ISLES-1912.md): what a player meets there now that the gem mine and the lift
// tower stand in the yard's west strip, off the original's road and off the Building Company's front. Chapter 4
// (base-07-dig), on the Platform, as it is and with ?isles1912platform=old (the island before this branch):
//   - the switch, both ways;
//   - the shuttle lands where it did; every door still there and in its place, and one more: the shut door on the hill's
//     small house, on the original's door's spot (within 2 m), with its sign;
//   - what names the mine and the lift goes with them: the map's two sights, the signposts' arrows, the bell's clapper by
//     the ore cart, the mine's own door; nothing else on the island moved;
//   - INPUT (the harness's walk, by the keys): from the arrival to the mine, to the lift's foot, to the Building Company's
//     door, down the road to the village without going in at the mine's door, up to Father Umber; his line; the clapper; the
//     shut door up on the hill and its line; in at the mine's mouth and out again; the two miners' and the foreman's places; his feet on
//     the floor;
//   - an old save made where the mine stands now: he wakes on open ground and walks on.
// SERVE=1 answers this checkout. Three loads. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { hearer } from './lib/heard.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const SHUT = 'platform-x1912-118--25--40', ORIG118 = [-24.88, -40.13];   // (the original's door to scene 118, island-local, measured)

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', plat: '?isles1912platform=old', ug: '?isles1912undergas=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('platform');
  }
  delete globalThis.location;
  check('the switch: the Platform\'s new state by default and with ?isles1912undergas=old, the old with ?isles1912=old and with ?isles1912platform=old', sw.now === true && sw.ug === true && sw.old === false && sw.plat === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_platform', 'test'); const R = G.rooms.isle_platform; G.enterRoom('isle_platform', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_platform, o = R.group.position;
  const r2 = (v) => +v.toFixed(2), loc = (p) => [r2(p.x - o.x), r2(p.z - o.z)], near = (p) => Math.abs(p.x - o.x) < 120 && Math.abs(p.z - o.z) < 120;
  const IL = await import('/src/game/islandlife.js'), spots = {}, nk = {};
  for (const d of G.story.doors()) if (near(d)) spots['door ' + (d.room || d.house)] = loc(d);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q); });
  (R.items || []).forEach((q) => { nk[q.kind] = (nk[q.kind] ?? -1) + 1; spots['item ' + q.kind + ' ' + nk[q.kind]] = loc(q); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q); });
  spots.pad = loc(R.pad); spots.arrival = loc(R.spawn); spots.clapper = loc(IL.ISLE_THINGS.platform.clapper); spots['mine front'] = loc(R.wannie.mine); spots['lift foot'] = loc(R.wannie.liftBottom);
  const one = (k) => { const q = R.items.find((i) => i.kind === k); return loc(q); };
  const ZI = await import('/src/game/zislands.js'), boards = ZI.planOf('platform').P.items.filter((q) => q.kind === 'signpost').flatMap((q) => (q.o?.boards || []).map((b) => [b.text, r2(b.tx), r2(b.tz)]));
  const d = (R.shutDoors || []).map((q) => ({ id: q.id, extra: !!q.extra1912, signed: !!q._signed }));
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const cost = [rr.info.render.calls, rr.info.render.triangles]; rr.info.autoReset = true;
  return { spots, mine: one('mineMouth'), lift: one('liftTower'), boards, doors: d, left: (R.leftOut || []).filter((q) => /door/.test(q.why || '')).length, cost };
});
let old, oldSave;
{ const { browser, page } = await load('&isles1912platform=old'); old = await state(page);
  // (a save made on the open yard where the back of the mine stands now)
  oldSave = await page.evaluate(() => { const G = game, o = G.rooms.isle_platform.group.position, h = G.hero; h.pos.set(o.x + 16.4, G.physics.groundAt(o.x + 16.4, o.z - 46.2, 60), o.z - 46.2); G.step(0.6); G.save(false); return localStorage.getItem('lba3_save_v1'); });
  await browser.close(); }
const { browser, page } = await load('');
const s = await state(page), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
console.log(`one frame from the arrival: ${s.cost[0]} draw calls, ${s.cost[1]} triangles; ?isles1912platform=old ${old.cost[0]}, ${old.cost[1]}`);

check('the shuttle lands where it did', D(s.spots.pad, old.spots.pad) < 0.05 && D(s.spots.arrival, old.spots.arrival) < 0.05);
const isDoor = (k) => /^(door|shut) /.test(k), dNow = Object.keys(s.spots).filter(isDoor), dOld = Object.keys(old.spots).filter(isDoor);
const gone = dOld.filter((k) => !(k in s.spots)), more = dNow.filter((k) => !(k in old.spots)), shifted = dOld.filter((k) => k in s.spots && D(s.spots[k], old.spots[k]) > 0.05);
check('every door of before is there and in its place (only the mine\'s own goes with the mine); one more, the shut one on the hill\'s small house', !gone.length && more.length === 1 && more[0] === 'shut ' + SHUT && shifted.join() === 'door wm_gallery', { gone, more, shifted });
const sd = s.doors.find((d) => d.id === SHUT);
check(`the shut door on the original's spot (${sd ? D(s.spots['shut ' + SHUT], ORIG118).toFixed(2) : '-'} m off), with its sign; none with the switch off`, !!sd && sd.extra && sd.signed && D(s.spots['shut ' + SHUT], ORIG118) <= 2 && !old.doors.some((d) => d.extra), sd);

// what names the mine and the lift goes with them
const byMine = (p) => D(p, s.mine), arrows = (w) => s.boards.filter((b) => b[0] === w);
check('the map\'s MINE and LIFT, the signposts\' MINE arrows, the clapper and the mine\'s door are at the mine and the lift as they stand', byMine(s.spots['sight MINE']) < 4 && D(s.spots['sight LIFT'], s.lift) < 4 && arrows('MINE').length > 0 && arrows('MINE').every((b) => byMine([b[1], b[2]]) < 4) && byMine(s.spots.clapper) < 5 && byMine(s.spots['door wm_gallery']) < 3, { mine: s.mine, lift: s.lift, sights: [s.spots['sight MINE'], s.spots['sight LIFT']], boards: s.boards, clapper: s.spots.clapper });
check('a signpost still points down the road (VILLAGE), where its MINE arrow pointed', arrows('VILLAGE').some((b) => b[2] > 0), s.boards);
const free = (w) => !/^(item (mineMouth|liftTower|crates|barrels|warn|bin) |sight (MINE|LIFT)$|clapper$|mine front$|lift foot$|door wm_gallery$|shut platform-x1912)/.test(w);
const moved = Object.keys(old.spots).filter((k) => free(k) && (!(k in s.spots) || D(s.spots[k], old.spots[k]) > 0.05));
check('nothing else on the island moved', !moved.length, moved.map((k) => [k, old.spots[k], s.spots[k]]));

// ---------------------------------------------------------------- INPUT
const H = hearer(() => page), said = H.said; await said();
const walk = await page.evaluate(async ({ SHUT }) => {
  const G = game, R = G.rooms.isle_platform, o = R.group.position, h = G.hero, out = [];
  const IL = await import('/src/game/islandlife.js');
  const here = () => G.room?.id === 'isle_platform';
  const leg = (k, r, extra = {}) => { out.push({ k, r, room: G.room?.id, at: here() ? [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)] : null, feet: here() ? +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3) : null, ...extra }); return r; };
  const go = (k, x, z, tol = 0.9) => { let g = P.go(x, z, { tol, maxT: 200 }); for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(x, z, { tol, maxT: 200 }); } return leg(k, g.r, { t: +(g.t || 0).toFixed(1) }); };
  h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  const W = R.wannie, M = W.mine;
  go('mine', M.x, M.z, 0.8);
  go('lift', W.liftBottom.x, W.liftBottom.z, 0.8);
  const dc = R.shutDoors.find((e) => e.id === 'platform-27--31'), a = dc.ry ?? 0;
  go('company', dc.sill.x + Math.sin(a) * 1.8, dc.sill.z + Math.cos(a) * 1.8, 0.6);
  go('village', o.x + 30, o.z + 3);
  const n = G.npcs.find((q) => q.def.id === 'pf_chaplain');
  go('umber', n.pos.x, n.pos.z, 1.8);
  const tk = P.talk('pf_chaplain'); P.settle(); leg('umber talks', tk.r, { ask: !!G.flags.pp_bellAsk });
  go('back up the road', o.x + 29, o.z - 19);
  const T = IL.ISLE_THINGS.platform.clapper, u = P.use(T.x, T.z, { kind: 'ip_clapper' }); P.settle(); leg('clapper', u.r, { took: !!G.flags.pp_clapper });
  // the people's places by the mine, the lift and their goods: he can walk up to each
  const stops = Object.values(R._isleStops || {}).flatMap((p) => p.ord || []);
  for (const q of stops) if (/^(pfo_crates|pfo_lift|m1_mine|m1_crates|m2_mine|m2_barrel)$/.test(q.id) && q.x != null) go('stop ' + q.id, q.x, q.z, 1.0);
  const e = R.shutDoors.find((q) => q.id === SHUT);
  // (up the hill's bank as a player gets up it: Athletic, a run and a jump, straight at it from the foot; its walk-up is steep,
  //  the same with the switch off; on until he is off the very rim: 5 cm there decided whether the walker slid back down)
  if (e) { go('hill foot', o.x - 16.5, o.z - 37.6, 0.5); P.tap('F2'); h.angle = -Math.PI / 2; G.input.keys.add('ArrowUp'); for (let i = 0; i < 30 * 8 && (h.pos.y < 6.2 || h.pos.x > o.x - 22.5); i++) { if (i % 20 === 10) G.input.taps.add('Space'); G.step(1 / 30); } G.input.keys.delete('ArrowUp'); P.tap('F1'); G.step(1.5); leg('up the bank', h.pos.y >= 6.2 ? 'up' : 'not up');
    go('shut door', e.sill.x + Math.sin(e.ry ?? 0) * 1.0, e.sill.z + Math.cos(e.ry ?? 0) * 1.0, 0.6); const v = P.use(e.x, e.z, { kind: 'ihshut', near: 1.0 }); P.settle(); leg('shut door opened', v.r); }
  const d = G.story.doors().find((q) => q.room === 'wm_gallery');
  if (d) { go('mine again', M.x, M.z, 0.8); const t = P.through(d.x, d.z); P.settle(); G.step(0.5); const room = G.room?.id; const x = G.room?.exits?.find((q) => q.to === 'wm-out') || G.room?.exits?.[0]; if (x) { P.through(x.x, x.z); P.settle(); G.step(0.3); } leg('through the mine', t.r, { inside: room, out: G.room?.id, fromMouth: here() ? +Math.hypot(h.pos.x - M.x, h.pos.z - M.z).toFixed(2) : null }); }
  else leg('through the mine', 'no door');
  return out;
}, { SHUT });
const heard = (await said()).join(' | ');
for (const w of walk) console.log('  leg', w.k, w.r, w.room, JSON.stringify(w.at), 'feet', w.feet, w.t ?? '', w.inside ? `inside ${w.inside} out ${w.out}` : '');
const L = (k) => walk.find((w) => w.k === k) || {}, ok = (...k) => k.every((q) => L(q).r === 'arrived' && L(q).room === 'isle_platform');
check('INPUT: from the arrival to the mine\'s mouth, to the lift\'s foot, to the Building Company\'s door', ok('mine', 'lift', 'company'), walk.slice(0, 3));
check('INPUT: down the road to the village and on to Father Umber, nothing in the way and never in at the mine\'s door; back up again', ok('village', 'umber', 'back up the road'), walk.slice(3, 7));
check('Father Umber asks for the clapper and says it went up to the mine; it lies by the ore cart and he can take it', L('umber talks').ask === true && /went back up to the mine|ip_chap_2b/.test(heard) && L('clapper').r === 'used' && L('clapper').took === true, { talk: L('umber talks'), clapper: L('clapper'), heard: heard.slice(0, 600) });
const st = walk.filter((w) => /^stop /.test(w.k));
check(`INPUT: he can walk up to where the miners and the foreman work now (${st.length} places)`, st.length === 6 && st.every((w) => w.r === 'arrived'), st);
check('INPUT: up the hill (a run and a jump up its bank) to the shut door; Action: its own line, not "Locked."', L('up the bank').r === 'up' && ok('shut door') && L('shut door opened').r === 'used' && !/(^|\| )Locked\.?( \||$)/.test(heard), walk.filter((w) => /shut|bank|hill/.test(w.k)));
check('INPUT: in at the mine\'s mouth (the Wannies\' seam) and out again before it', L('through the mine').inside === 'wm_gallery' && L('through the mine').out === 'isle_platform' && L('through the mine').fromMouth <= 2, L('through the mine'));
check('INPUT: his feet on the floor at every stop (within 3 cm)', walk.every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), walk.filter((w) => w.feet != null && Math.abs(w.feet) > 0.03));
// ---------------------------------------------------------------- an old save where the mine stands now
await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), oldSave); await open(page, '?nocine'); await menu(page, 'continue');
const woke = await page.evaluate(() => { P.settle(); const G = game, R = G.rooms.isle_platform, o = R.group.position, h = G.hero; G.step(0.5); const at = [+(h.pos.x - o.x).toFixed(1), +(h.pos.z - o.z).toFixed(1)], room = G.room?.id, g = P.go(R.spawn.x, R.spawn.z, { tol: 0.9, maxT: 60 }); return { room, at, r: g.r, end: G.room?.id }; });
check('an old save made where the mine stands now: Continue puts him on the open yard and he walks on (INPUT), to the shuttle', woke.room === 'isle_platform' && woke.r === 'arrived' && woke.end === 'isle_platform', woke);
await browser.close();
done();
