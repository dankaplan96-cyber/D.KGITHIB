// ISLES-1912 Celebration (docs/lba-maturity/ISLES-1912.md): Celebration's doors on the original's spots. Chapter 4
// (base-07-dig), on Celebration, as it is and with ?isles1912celebration=old (the island before this branch):
//   - the switch both ways (?isles1912=old and ?isles1912celebration=old turn Celebration's branch off;
//     ?isles1912mosquibee=old leaves it on);
//   - the shuttle lands where it did;
//   - the doors: every story door and shut door of before still there (same ids, no door added); the Dark Monk's
//     temple's portal (celtemple, the cloud's 19.12 "the temple door S185 moves") at the figure's dais on the side of the
//     original's door 185 (the statue's, 20.6 m up its hand): its door within 2 m of it in plan, facing it; with
//     ?isles1912celebration=old on the plaza's north edge as before; the lantern makers' store's door (celebration--9-4)
//     where it was, within 2 m of the original's door 93 (the Temple's); every one of the original's two doors with a
//     door of ours within 2 m;
//   - the portal clear: none of the figure's staff, the departures board, a lamp or the hop giver inside its plinth;
//     the hall's way out (celTempleExit) before it on the plaza, facing out;
//   - paving: the plaza's paved cells counted level / straight ramp / not, now and before (the same: no ground changed);
//   - what moved (story doors, shut doors, givers, items, sights, residents' spots), listed old -> new: only the
//     portal's door and the planner's dressing the portal's place keeps off (the hop giver and the signpost within 2 m);
//   - INPUT (the harness's arrow keys and E, tests/lib/player.js): from the arrival to the festival square, to before
//     the portal, down into the temple by its door, out again before the portal; the hop giver walked to; the store's
//     door in and out; the steward and a dancer talk. His feet on the floor at each stop.
// Also one frame's draw calls from the arrival, both ways. SERVE=1 answers this checkout. Two loads.
// Automated runtime only.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the original's doors on Celebration (CELEBRAT's outdoor scene 95, its scene changes: the scene each led to,
// island-local x, z, measured): the Temple's on the temple building's west side, the Statue's on the risen figure's hand
const ORIG_DOORS = [[93, -12.73, 4.07], [185, -1.23, 5.48]];
const STORE = 'celebration--9-4';

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', cel: '?isles1912celebration=old', mos: '?isles1912mosquibee=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('celebration');
  }
  delete globalThis.location;
  check('the switch: Celebration\'s new state by default and with ?isles1912mosquibee=old, the old with ?isles1912=old and with ?isles1912celebration=old', sw.now === true && sw.mos === true && sw.old === false && sw.cel === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_celebration', 'test'); const R = G.rooms.isle_celebration; G.enterRoom('isle_celebration', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// everything with a place on the island (island-local), the portal, the paving, one frame's draw calls
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_celebration, o = R.group.position, T = await import('/src/game/celtemple.js');
  const r2 = (v) => +v.toFixed(2), loc = (x, z) => [r2(x - o.x), r2(z - o.z)], near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  const spots = {};
  for (const d of G.story.doors()) if (near(d.x, d.z)) spots['door ' + (d.room || d.house)] = loc(d.x, d.z);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill?.x ?? d.x, d.sill?.z ?? d.z);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q.x, q.z); });
  (R.items || []).forEach((q, i) => { spots['item ' + q.kind + ' ' + i] = loc(q.x, q.z); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q.x, q.z); });
  const nth = {}; (R.peopleSpots || []).forEach((q) => { if (!q || q.x == null) return; const d = q.near === 'door' && (R.shutDoors || []).find((e) => Math.hypot(e.x + Math.sin(e.ry) - q.x, e.z + Math.cos(e.ry) - q.z) < 0.05); spots['spot ' + (d ? 'before ' + d.id : q.near + ' ' + (nth[q.near] = (nth[q.near] ?? -1) + 1))] = loc(q.x, q.z); });
  spots['pad'] = loc(R.pad.x, R.pad.z); spots['arrival'] = loc(R.spawn.x, R.spawn.z); if (R.board) spots['board'] = loc(R.board.x, R.board.z);
  const ex = G.story.exitTo('celtemple-out'); spots['the hall\'s way out'] = ex ? loc(ex.x, ex.z) : null;
  const doors = (R.shutDoors || []).map((d) => ({ id: d.id, sill: loc(d.sill.x, d.sill.z), y: r2(d.y), ry: r2(d.ry ?? 0) }));
  // (the plaza's paving: the terrain's paved cells, 0.5 m: level (within 2 cm), a straight ramp, or neither)
  const TR = R.terrain, st = 0.5; let level = 0, ramp = 0, wavy = 0, cells = 0;
  for (let x = -20; x < 20; x += st) for (let z = -20; z < 20; z += st) { if (TR.paveKind(x + st / 2, z + st / 2) !== 'square') continue; cells++;
    const c = [[x, z], [x + st, z], [x, z + st], [x + st, z + st]].map(([a, b]) => TR.heightAt(a, b)), rg = Math.max(...c) - Math.min(...c), straight = Math.abs((c[0] + c[3]) - (c[1] + c[2])) < 0.01;
    if (rg <= 0.02) level++; else if (straight && rg / st <= 0.3) ramp++; else wavy++; }
  // (what stands in the portal's plinth (its turned box, 4 x 2.6 m) or on its steps (to 2.14 m out): solid colliders
  //  other than its own, a circle's or a box's bound against that turned box. Left out: the physics' gap fills (fill:
  //  invisible, between two near solids), floors he stands on (the figure's dais, the portal's back on its edge); the
  //  figure's robe, which the stair goes down into, only behind the stairwell's mouth (0.9 m back of the middle) counts)
  const P0 = T.PORTAL, a = P0.a || 0, ca = Math.cos(a), sa = Math.sin(a), inPortal = [], own = [];
  for (const c of G.physics.colliders) { if (!near(c.x, c.z) || c.enabled === false || c.fill) continue;
    const dx = c.x - o.x - P0.x, dz = c.z - o.z - P0.z, u = dx * ca - dz * sa, v = dx * sa + dz * ca, rr = c.type === 'cyl' ? c.r : Math.hypot(c.hw || 0, c.hd || 0);
    if (c.type === 'box' && (c.rot || 0) === a && Math.abs(u) <= 2.01 && v >= -1.31 && v <= 2.15) continue;   // (its own)
    const fig = c.type === 'cyl' && Math.hypot(c.x - o.x - 2.2, c.z - o.z - 0.3) < 0.5, v0 = fig ? -0.9 : -1.3;
    const cu = Math.max(-2.0, Math.min(2.0, u)), cv = Math.max(v0, Math.min(2.14, v)), d = Math.hypot(u - cu, v - cv) - rr;
    const e = { t: c.type, at: loc(c.x, c.z), r: r2(rr), top: c.top != null ? r2(c.top) : null, gap: r2(d) };
    if (d < -0.02) (!c.noStand && fig ? own : inPortal).push(e); else if (fig && d < 0.5) own.push(e); }
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const calls = rr.info.render.calls; rr.info.autoReset = true;
  return { spots, doors, portal: { x: P0.x, z: P0.z, a }, exitA: ex?.a ?? null, pave: { cells, level, ramp, wavy }, inPortal, own, calls };
});

// ---------------------------------------------------------------- before (?isles1912celebration=old)
let old;
{ const { browser, page } = await load('&isles1912celebration=old'); old = await state(page); await browser.close(); }

// ---------------------------------------------------------------- as it is
const { browser, page } = await load('');
const s = await state(page);
check('the shuttle lands where it did (the pad and his arrival within 5 cm of before)', Math.hypot(s.spots.pad[0] - old.spots.pad[0], s.spots.pad[1] - old.spots.pad[1]) < 0.05 && Math.hypot(s.spots.arrival[0] - old.spots.arrival[0], s.spots.arrival[1] - old.spots.arrival[1]) < 0.05, { now: [s.spots.pad, s.spots.arrival], old: [old.spots.pad, old.spots.arrival] });
console.log('draw calls, one frame from the arrival: now ' + s.calls + ', ?isles1912celebration=old ' + old.calls);

// ---------------------------------------------------------------- the doors
const gone = Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k) && !(k in s.spots));
const nOld = (re) => Object.keys(old.spots).filter((k) => re.test(k)).length, nNow = (re) => Object.keys(s.spots).filter((k) => re.test(k)).length;
check(`every story door and shut door of before still there, same ids, none added (${nOld(/^door /)} story doors, ${nOld(/^shut /)} shut doors; now ${nNow(/^door /)} and ${nNow(/^shut /)})`, gone.length === 0 && nNow(/^door /) === nOld(/^door /) && nNow(/^shut /) === nOld(/^shut /), gone);
const dP = (p, q) => +Math.hypot(p[0] - q[0], p[1] - q[1]).toFixed(2);
const portalNow = s.spots['door celtemple'], portalOld = old.spots['door celtemple'], O185 = [ORIG_DOORS[1][1], ORIG_DOORS[1][2]];
const toward = Math.atan2(O185[0] - 2.2, O185[1] - 0.15), faceOff = Math.abs(((s.portal.a - toward + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
check(`the temple's portal at the figure's dais on the side of the original's door 185: its door ${dP(portalNow, O185)} m from it in plan (was ${dP(portalOld, O185)} m), facing out from the figure within 20 deg of it (${(faceOff * 180 / Math.PI).toFixed(1)} deg); with ?isles1912celebration=old on the plaza's north edge facing south as before`, dP(portalNow, O185) <= 2.0 && faceOff < 0.35 && old.portal.a === 0 && Math.abs(old.portal.z + 9.2) < 0.01, { now: portalNow, old: portalOld, portal: s.portal });
const storeNow = s.doors.find((d) => d.id === STORE), storeOld = old.doors.find((d) => d.id === STORE);
check(`the lantern makers' store's door where it was, ${dP(storeNow.sill, [ORIG_DOORS[0][1], ORIG_DOORS[0][2]])} m from the original's door 93`, dP(storeNow.sill, storeOld.sill) < 0.01 && storeNow.ry === storeOld.ry && dP(storeNow.sill, [ORIG_DOORS[0][1], ORIG_DOORS[0][2]]) <= 2.0, { now: storeNow, old: storeOld });
const ours = [...s.doors.map((d) => [d.id, d.sill]), ['celtemple', portalNow]];
const orig = ORIG_DOORS.map(([scene, x, z]) => { let best = null; for (const [k, p] of ours) { const d = Math.hypot(p[0] - x, p[1] - z); if (!best || d < best.d) best = { k, d: +d.toFixed(2) }; } return { scene, at: [x, z], best }; });
check('every one of the original\'s two doors with a door of ours within 2 m (93: the store\'s, 185: the temple\'s portal)', orig.every((q) => q.best && q.best.d <= 2.0) && orig[0].best.k === STORE && orig[1].best.k === 'celtemple', orig);
check('the portal clear: nothing stands in its plinth or on its steps (the figure\'s staff, the departures board, a lamp, a bench), the figure\'s robe only behind the stairwell\'s mouth', s.inPortal.length === 0, s.inPortal);
console.log('the figure\'s parts at the portal (the dais it stands on the edge of, the robe the stair goes into; gap m, < 0 overlap): ' + JSON.stringify(s.own));
const exNow = s.spots['the hall\'s way out'];
check('the hall\'s way out before the portal\'s door on the plaza, facing out as it does', !!exNow && dP(exNow, portalNow) > 0.9 && dP(exNow, portalNow) < 1.4 && Math.abs(s.exitA - s.portal.a) < 1e-6, { exNow, portalNow, a: s.exitA });

// ---------------------------------------------------------------- paving
check(`paving: the plaza's paved cells as before, no ground changed (now ${JSON.stringify(s.pave)}; before ${JSON.stringify(old.pave)})`, JSON.stringify(s.pave) === JSON.stringify(old.pave), { now: s.pave, old: old.pave });

// ---------------------------------------------------------------- what moved
const moved = Object.keys(s.spots).filter((k) => k in old.spots && s.spots[k] && old.spots[k] && Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]) > 0.3).map((k) => ({ k, old: old.spots[k], now: s.spots[k], d: +Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]).toFixed(1) }));
const newOnes = Object.keys(s.spots).filter((k) => !(k in old.spots));
console.log('MOVED (island-local m, old -> new):'); for (const m of moved) console.log(`  ${m.k}: (${m.old}) -> (${m.now})  ${m.d} m`);
console.log('NEW: ' + newOnes.map((k) => k + ' (' + s.spots[k] + ')').join(', '));
console.log('GONE: ' + Object.keys(old.spots).filter((k) => !(k in s.spots)).map((k) => k + ' (' + old.spots[k] + ')').join(', '));
const giverMoves = moved.filter((m) => /^giver /.test(m.k));
check('nothing moved but the portal\'s door and the hall\'s way out; the hop giver and the plaza\'s signpost (the planner\'s, round the portal\'s kept-clear way) at most 2 m (no other item, sight, pad, board or door; no new place)', moved.every((m) => /^(door celtemple|the hall's way out)$/.test(m.k) || (/^(giver |item signpost )/.test(m.k) && m.d <= 2.0)) && newOnes.length === 0, { moved, newOnes, giverMoves });

// ---------------------------------------------------------------- INPUT
const walk = await page.evaluate(({ STORE }) => {
  const G = game, R = G.rooms.isle_celebration, o = R.group.position, h = G.hero, out = [];
  const at = () => [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)];
  const feet = () => +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3);
  const leg = (k, r, extra = {}) => { out.push({ k, r, room: G.room?.id, at: G.room?.id === 'isle_celebration' ? at() : null, feet: G.room?.id === 'isle_celebration' ? feet() : null, ...extra }); return r; };
  const go = (k, x, z, tol = 0.9) => { let g = P.go(o.x + x, o.z + z, { tol, maxT: 180 }); for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(o.x + x, o.z + z, { tol, maxT: 180 }); } return leg(k, g.r); };
  h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  go('the festival square, by the departures board', 1.0, 8.6);
  const pd = G.story.doors().find((q) => q.house === 'celtemple'), ex = G.story.exitTo('celtemple-out');
  go('before the portal', ex.x - o.x, ex.z - o.z, 0.6);
  const t = P.through(pd.x, pd.z); P.settle(); G.step(0.5); const inside = G.room?.id;
  const e = G.room?.exits?.find((x) => /-out$/.test(x.to)) || G.room?.exits?.[0]; if (e) { P.through(e.x, e.z); P.settle(); G.step(0.3); }
  leg('down into the temple by the portal\'s door and out', t.r, { inside, out: G.room?.id, fromDoor: G.room?.id === 'isle_celebration' ? +Math.hypot(h.pos.x - pd.x, h.pos.z - pd.z).toFixed(2) : null });
  const gv = R.givers[0]; go('the hop giver', gv.x - o.x, gv.z - o.z, 0.6);
  const sd = R.shutDoors.find((q) => q.id === STORE), sdoor = G.story.doors().find((q) => q.house === STORE), a = sd.ry ?? 0;
  go('before the store\'s door', sd.sill.x - o.x + Math.sin(a) * 2.2, sd.sill.z - o.z + Math.cos(a) * 2.2, 0.5);
  const t2 = P.through(sdoor.x, sdoor.z); P.settle(); G.step(0.5); const in2 = G.room?.id;
  const e2 = G.room?.exits?.find((x) => /-out$/.test(x.to)) || G.room?.exits?.[0]; if (e2) { P.through(e2.x, e2.z); P.settle(); G.step(0.3); }
  leg('the store\'s door in and out', t2.r, { inside: in2, out: G.room?.id });
  go('back to the festival square', 1.0, 8.6);
  return out;
}, { STORE });
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet, w.inside ? 'inside ' + w.inside + ' out ' + w.out + (w.fromDoor != null ? ' ' + w.fromDoor + ' m from the door' : '') : '');
const L = (k) => walk.find((w) => w.k === k) || {};
check('INPUT: from the arrival to the festival square and before the portal; down into the temple by its door (celtemple) and out again before it on the plaza (within 2.6 m of its door: the hall\'s way out 1.15 m before it, and his step)', L('the festival square, by the departures board').r === 'arrived' && L('before the portal').r === 'arrived' && L('down into the temple by the portal\'s door and out').inside === 'celtemple' && L('down into the temple by the portal\'s door and out').out === 'isle_celebration' && L('down into the temple by the portal\'s door and out').fromDoor < 2.6, walk);
check('INPUT: the hop giver walked to; the lantern makers\' store\'s door in (its room) and out; back on the square', L('the hop giver').r === 'arrived' && L('before the store\'s door').r === 'arrived' && L('the store\'s door in and out').inside === 'ih_celebration_m9_4' && L('the store\'s door in and out').out === 'isle_celebration' && L('back to the festival square').r === 'arrived', walk);
const talk = await page.evaluate(() => ['ce_steward', 'ce_dancer1'].map((id) => { const r = P.talk(id); return { id, r: r.r, room: P.here() }; }));
check('INPUT: the festival\'s steward and a dancer answer', talk.every((x) => x.r === 'talked' && x.room === 'isle_celebration'), talk);
check('INPUT: his feet on the floor at every stop on the island (within 3 cm)', walk.every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), walk.filter((w) => w.feet != null && Math.abs(w.feet) > 0.03));
await browser.close();
done();
