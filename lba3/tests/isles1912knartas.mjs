// ISLES-1912 Knartas (docs/lba-maturity/ISLES-1912.md): Knartas's doors on the original's spots. Chapter 4
// (base-07-dig), on Knartas, as it is and with ?isles1912knartas=old (the island before this branch):
//   - the switch both ways (?isles1912=old and ?isles1912knartas=old turn Knartas's branch off; ?isles1912otringal=old
//     leaves it on);
//   - the shuttle lands where it did;
//   - the doors: every story door and shut door of before still there (same ids), each moved one built (the hut's
//     portal drawn) and within 2 m of the original's door (its sill); every one of the original's doors with a door of
//     ours within 2 m, but the gatehouse's two (scene 144): our open passage's mouths there (within 0.5 m), its way
//     through kept;
//   - the quay's paving (the only paving on Knartas, the original's flat quay at 2.59 m): its ground
//     level in every 0.5 m cell more than 1 m in from its edge, the ones on its rim listed;
//   - what moved (story doors, shut doors, givers, items, sights, residents' spots), listed old -> new; each moved giver,
//     item and spot and the way before every moved door reachable from the arrival (the harness's planner);
//   - INPUT: from the shuttle pad along the quay, through the gatehouse's passage, to the village and before every
//     moved door, and back to the pad, by the harness's arrow keys (tests/lib/player.js P.go): every leg arrives; his
//     feet on the floor at each stop.
// Also one frame's draw calls from the arrival, both ways. SERVE=1 answers this checkout. Short: two loads.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the original's doors on Knartas (KNARTAS.ILE's scene changes: the scene each led to, island-local x, z, measured)
const ORIG_DOORS = [[144, -5.32, -22.27], [140, 35.96, -22.82], [140, 33.39, -22.82], [143, 34.67, -9.76], [144, 5.73, -22.2],
  [171, 8.91, 35.53], [172, 21.19, 20.97], [173, 31.25, 11.48], [174, 24.4, 29.11], [175, 35.13, 36.25]];

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', kna: '?isles1912knartas=old', otr: '?isles1912otringal=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('knartas');
  }
  delete globalThis.location;
  check('the switch: Knartas\'s new state by default and with ?isles1912otringal=old, the old with ?isles1912=old and with ?isles1912knartas=old', sw.now === true && sw.otr === true && sw.old === false && sw.kna === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_knartas', 'test'); const R = G.rooms.isle_knartas; G.enterRoom('isle_knartas', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// everything with a place on the island (island-local), the huts' doors, one frame's draw calls
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_knartas, o = R.group.position;
  const r2 = (v) => +v.toFixed(2), loc = (x, z) => [r2(x - o.x), r2(z - o.z)], near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  const spots = {};
  for (const d of G.story.doors()) if (near(d.x, d.z)) spots['door ' + (d.room || d.house)] = loc(d.x, d.z);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill?.x ?? d.x, d.sill?.z ?? d.z);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q.x, q.z); });
  (R.items || []).forEach((q, i) => { spots['item ' + q.kind + ' ' + i] = loc(q.x, q.z); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q.x, q.z); });
  // (the residents' places: before a house door (1 m out from where he tries it: keyed by that door), at a sight, by the pad)
  (R.peopleSpots || []).forEach((q, i) => { if (!q || q.x == null) return; const d = q.near === 'door' && (R.shutDoors || []).find((e) => Math.hypot(e.x + Math.sin(e.ry) - q.x, e.z + Math.cos(e.ry) - q.z) < 0.05); spots['spot ' + (d ? 'before ' + d.id : q.near + ' ' + i)] = loc(q.x, q.z); });
  spots['pad'] = loc(R.pad.x, R.pad.z); spots['arrival'] = loc(R.spawn.x, R.spawn.z); if (R.board) spots['board'] = loc(R.board.x, R.board.z);
  const huts = Object.fromEntries((R.huts || []).map((h) => [h.id, h.door]));
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const calls = rr.info.render.calls; rr.info.autoReset = true;
  return { spots, huts, calls };
});

// ---------------------------------------------------------------- before (?isles1912knartas=old)
let old;
{ const { browser, page } = await load('&isles1912knartas=old'); old = await state(page); await browser.close(); }

// ---------------------------------------------------------------- as it is
const { browser, page } = await load('');
const s = await state(page);
check('the shuttle lands where it did (the pad and his arrival within 5 cm of before)', Math.hypot(s.spots.pad[0] - old.spots.pad[0], s.spots.pad[1] - old.spots.pad[1]) < 0.05 && Math.hypot(s.spots.arrival[0] - old.spots.arrival[0], s.spots.arrival[1] - old.spots.arrival[1]) < 0.05, { now: [s.spots.pad, s.spots.arrival], old: [old.spots.pad, old.spots.arrival] });
console.log('draw calls, one frame from the arrival: now ' + s.calls + ', ?isles1912knartas=old ' + old.calls);

// ---------------------------------------------------------------- the doors
const K = await page.evaluate(async () => { const M = await import('/src/game/isles1912/knartas.js'); return { D: M.DOORS1912, gate: M.STYLE.gate }; });
const gone = Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k) && !(k in s.spots));
check(`every story door and shut door of before still there, same ids (${Object.keys(old.spots).filter((k) => /^door /.test(k)).length} story doors, ${Object.keys(old.spots).filter((k) => /^shut /.test(k)).length} shut doors)`, gone.length === 0 && Object.keys(s.spots).filter((k) => /^(door|shut) /.test(k)).length === Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k)).length, gone);
const houseId = (hx, hz) => `knartas-${hx.toFixed(0)}-${hz.toFixed(0)}`;
const onSpot = K.D.map(([hx, hz, , , , x, z, scene]) => { const id = houseId(hx, hz), p = s.spots['shut ' + id]; return { id, scene, orig: [x, z], now: p, was: old.spots['shut ' + id], d: p ? +Math.hypot(p[0] - x, p[1] - z).toFixed(2) : null, hutDoor: s.huts[id] }; });
check(`the moved doors (${onSpot.length}) built (the hut's portal drawn) and within 2 m of the original's door (its sill)`, onSpot.every((q) => q.d != null && q.d <= 2.0 && q.hutDoor === true), onSpot);
const sills = Object.entries(s.spots).filter(([k]) => /^shut /.test(k)).map(([k, p]) => [k, p]);
const orig = ORIG_DOORS.map(([scene, x, z]) => { let best = null; for (const [k, p] of sills) { const d = Math.hypot(p[0] - x, p[1] - z); if (!best || d < best.d) best = { k, d: +d.toFixed(2) }; } return { scene, at: [x, z], best }; });
const gateMouth = (x) => Math.min(Math.abs(x - K.gate.x0), Math.abs(x - K.gate.x1));
check('every one of the original\'s doors with a door of ours within 2 m; the gatehouse\'s two (scene 144) our open passage\'s mouths (within 0.5 m)', orig.every((q) => (q.scene === 144 ? gateMouth(q.at[0]) <= 0.5 && q.at[1] > K.gate.z0 && q.at[1] < K.gate.z1 : q.best && q.best.d <= 2.0)), orig.map((q) => [q.scene, q.at, q.scene === 144 ? 'passage mouth ' + gateMouth(q.at[0]).toFixed(2) : q.best]));

// ---------------------------------------------------------------- the quay's paving level
const quay = await page.evaluate(() => {
  // (the quay's ground, the terrain the paving is drawn on (island-local); not physics.groundAt: the jars and bollards on it)
  const T = game.rooms.isle_knartas.terrain, st = 0.5, sq = (x, z) => T.paveKind(x, z) === 'square', fl = (x, z) => T.heightAt(x, z);
  let inner = 0, level = 0, ramp = 0, drop = 0; const wavy = [], rim = [];
  for (let x = -44; x < 0; x += st) for (let z = -50; z < 0; z += st) {
    const cx = x + st / 2, cz = z + st / 2; if (!sq(cx, cz)) continue;
    const c = [[x, z], [x + st, z], [x, z + st], [x + st, z + st]].map(([a, b]) => fl(a, b)), rg = Math.max(...c) - Math.min(...c);
    // (its rim: within 1 m of where the paving ends, the quay's edge to the clouds and the basin)
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => !sq(cx + a * st, cz + b * st) || !sq(cx + 2 * a * st, cz + 2 * b * st));
    if (edge) { if (rg > 0.02) rim.push([cx, cz, +rg.toFixed(2)]); continue; }
    // (steeper than paving is laid (zislands.js SQUARE_LEVEL, 0.6): the quay's edge falling to the clouds, rock)
    if (rg / st > 0.6) { drop++; continue; }
    inner++;
    const straight = Math.abs((c[0] + c[3]) - (c[1] + c[2])) < 0.01;
    if (rg <= 0.02) level++; else if (straight && rg / st <= 0.3) ramp++; else wavy.push([cx, cz, +rg.toFixed(2)]);
  }
  return { inner, level, ramp, drop, wavy: wavy.slice(0, 20), nWavy: wavy.length, rim: rim.slice(0, 12), nRim: rim.length };
});
check(`the quay's paving level (the owner, 20.12): of its ${quay.inner} cells more than 1 m in from its edge ${quay.level} level, ${quay.ramp} straight ramps, none wavy (rim cells not level: ${quay.nRim}, listed; ${quay.drop} on the quay's edge falling to the clouds, steeper than paving is laid)`, quay.nWavy === 0, { wavy: quay.wavy, rim: quay.rim });

// ---------------------------------------------------------------- what moved, and the moved ones reachable
const moved = Object.keys(s.spots).filter((k) => k in old.spots && Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]) > 0.3).map((k) => ({ k, old: old.spots[k], now: s.spots[k], d: +Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]).toFixed(1) }));
const newOnes = Object.keys(s.spots).filter((k) => !(k in old.spots));
console.log('MOVED (island-local m, old -> new):'); for (const m of moved) console.log(`  ${m.k}: (${m.old}) -> (${m.now})  ${m.d} m`);
console.log('NEW: ' + newOnes.map((k) => k + ' (' + s.spots[k] + ')').join(', '));
console.log('GONE: ' + Object.keys(old.spots).filter((k) => !(k in s.spots)).map((k) => k + ' (' + old.spots[k] + ')').join(', '));
// (the slot before each moved door: 1.5 m out from its sill, just short of where he would try it)
const slots = await page.evaluate((ids) => { const R = game.rooms.isle_knartas, o = R.group.position; return ids.map((id) => { const d = R.shutDoors.find((e) => e.id === id); return d ? { k: 'before ' + id, now: [+(d.x - o.x + Math.sin(d.ry) * 0.7).toFixed(2), +(d.z - o.z + Math.cos(d.ry) * 0.7).toFixed(2)] } : null; }).filter(Boolean); }, onSpot.map((q) => q.id));
const reach = await page.evaluate((pts) => { const G = game, o = G.rooms.isle_knartas.group.position, R = G.rooms.isle_knartas; G.hero.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.1);
  return pts.map(({ k, now }) => { const r = P.plan(o.x + now[0], o.z + now[1], { tol: 1.6 }); return { k, ok: !!(r && (r.path || r.length || r.ok)) }; }); }, [...moved.filter((m) => /^(giver|item|spot) /.test(m.k)), ...newOnes.map((k) => ({ k, now: s.spots[k] })), ...slots]);
check(`every moved or new giver, item and resident's spot and the slot before every moved door reachable from the arrival (the planner, within 1.6 m; ${reach.length})`, reach.every((q) => q.ok), reach.filter((q) => !q.ok));

// ---------------------------------------------------------------- INPUT: the quay, the gatehouse's passage, the village, every moved door, and back
const legs = [['the quay\'s east arm', -11, -30], ['the harbour light\'s arm', -20, -17.5], ['the passage\'s west mouth', -6.5, -22.2], ['the passage\'s east mouth', 7, -22.2],
  ['the lane by the twin houses', 30, -17], ['the village square', 22, 22]];
for (const q of slots) legs.push([q.k, q.now[0], q.now[1]]);
legs.push(['back through the passage', -6.5, -22.2]);
const walk = await page.evaluate((LEGS) => {
  const G = game, R = G.rooms.isle_knartas, o = R.group.position, h = G.hero, out = [];
  G.hero.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  for (const [k, x, z] of [...LEGS, ['the arrival', R.spawn.x - o.x, R.spawn.z - o.z]]) {
    let g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }), stall = null;
    // (a resident who speaks to him as he passes: the talk let run out (the harness), the leg walked on)
    for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }); }
    // (a stall on the way: failed and listed, and the leg walked again from the arrival so the legs after it still count)
    if (g.r === 'stuck' && G.room?.id === 'isle_knartas') { stall = [+(h.pos.x - o.x).toFixed(1), +(h.pos.z - o.z).toFixed(1)]; h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2); g = P.go(o.x + x, o.z + z, { tol: 1.2, maxT: 180 }); }
    if (G.room?.id !== 'isle_knartas') { out.push({ k, r: 'went in: ' + G.room?.id }); break; }
    const fl = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3);
    out.push({ k, r: g.r, stall, at: [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)], feet: +(h.pos.y - fl).toFixed(3) });
  }
  return out;
}, legs);
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet, w.stall ? 'stalled at ' + w.stall + ', walked again from the arrival' : '');
check(`INPUT: from the shuttle pad along the quay, through the gatehouse's passage, to the village and before every moved door (${walk.length} legs), and back: every leg arrives, no stall (${walk.filter((w) => w.stall).length} stalls)`, walk.every((w) => w.r === 'arrived' && !w.stall), walk.filter((w) => w.r !== 'arrived' || w.stall));
check('INPUT: his feet on the floor at every stop (within 3 cm)', walk.every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), walk.filter((w) => Math.abs(w.feet) > 0.03));
await browser.close();
done();
