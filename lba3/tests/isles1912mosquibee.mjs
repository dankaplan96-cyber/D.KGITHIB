// ISLES-1912 Mosquibee (docs/lba-maturity/ISLES-1912.md): Mosquibee's doors on the original's spots. Chapter 4
// (base-07-dig), on Mosquibee, as it is and with ?isles1912mosquibee=old (the island before this branch):
//   - the switch both ways (?isles1912=old and ?isles1912mosquibee=old turn Mosquibee's branch off; ?isles1912knartas=old
//     leaves it on);
//   - the shuttle lands where it did;
//   - the doors: every story door and shut door of before still there (same ids); the hive keepers' hall's door on the
//     original's Nest door's wall (the south), within 2 m of it; every one of the original's three doors with a door of
//     ours within 2 m: the honey room's (not moved) and the honey islet's hatch, a SHUT door of ours (built, its sign, its
//     own line); with ?isles1912mosquibee=old none of it (the hall's door on the north, no hatch door);
//   - paving: Mosquibee has none (no paved cell, no WA-11 paving piece); the ground before every door level;
//   - what moved (story doors, shut doors, givers, items, sights, residents' spots), listed old -> new;
//   - INPUT (the harness's arrow keys and E, tests/lib/player.js): from the arrival to the honey hoist, down it, round the
//     hall to its new door, in (the hall's room), out, back to the hoist and up; over to the honey lift, down it, over the
//     plank bridge, down the steps into the honey room's yard, in at the honey room's door, out; over the islet's ring to
//     the hatch's shut door, E: its line; back to the yard. His feet on the floor at each stop.
// Also one frame's draw calls from the arrival, both ways. SERVE=1 answers this checkout. Two loads.
// Automated runtime only (SwiftShader).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { hearer } from './lib/heard.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// the original's doors on Mosquibee (MOSQUIBE's outdoor scenes 105 and 103, their scene changes: the scene each led to,
// island-local x, z, measured): the Nest on the hall's south wall, the Upper Exit on the honey room's east wall and the
// Upper Exit's hatch in the honey islet's mound
const ORIG_DOORS = [[106, 26.11, 20.12], [149, -12.41, 27.82], [149, -35.53, 25.25]];
const HATCH = 'mosquibee-x1912-149--36-25', HALL = 'mosquibee-26-15', HONEY = 'mosquibee--15-28';

// ---------------------------------------------------------------- the switch, read as the page reads it
{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', mos: '?isles1912mosquibee=old', kna: '?isles1912knartas=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('mosquibee');
  }
  delete globalThis.location;
  check('the switch: Mosquibee\'s new state by default and with ?isles1912knartas=old, the old with ?isles1912=old and with ?isles1912mosquibee=old', sw.now === true && sw.kna === true && sw.old === false && sw.mos === false, sw);
}

async function load(q) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_mosquibee', 'test'); const R = G.rooms.isle_mosquibee; G.enterRoom('isle_mosquibee', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// everything with a place on the island (island-local), the paving, the ground before each door, one frame's draw calls
const state = (page) => page.evaluate(async () => {
  const G = game, R = G.rooms.isle_mosquibee, o = R.group.position;
  const r2 = (v) => +v.toFixed(2), loc = (x, z) => [r2(x - o.x), r2(z - o.z)], near = (x, z) => Math.abs(x - o.x) < 120 && Math.abs(z - o.z) < 120;
  const spots = {};
  for (const d of G.story.doors()) if (near(d.x, d.z)) spots['door ' + (d.room || d.house)] = loc(d.x, d.z);
  for (const d of R.shutDoors || []) spots['shut ' + d.id] = loc(d.sill?.x ?? d.x, d.sill?.z ?? d.z);
  (R.givers || []).forEach((q) => { spots['giver ' + q.id] = loc(q.x, q.z); });
  (R.items || []).forEach((q, i) => { spots['item ' + q.kind + ' ' + i] = loc(q.x, q.z); });
  (R.pois || []).forEach((q) => { spots['sight ' + q.word] = loc(q.x, q.z); });
  // (a resident's place before a door keyed by that door; the others by their kind and their order among it)
  const nth = {}; (R.peopleSpots || []).forEach((q) => { if (!q || q.x == null) return; const d = q.near === 'door' && (R.shutDoors || []).find((e) => Math.hypot(e.x + Math.sin(e.ry) - q.x, e.z + Math.cos(e.ry) - q.z) < 0.05); spots['spot ' + (d ? 'before ' + d.id : q.near + ' ' + (nth[q.near] = (nth[q.near] ?? -1) + 1))] = loc(q.x, q.z); });
  spots['pad'] = loc(R.pad.x, R.pad.z); spots['arrival'] = loc(R.spawn.x, R.spawn.z); if (R.board) spots['board'] = loc(R.board.x, R.board.z);
  for (const h of R.hoists || []) { spots['hoist head ' + h.id] = loc(h.head.x, h.head.z); spots['hoist foot ' + h.id] = loc(h.foot.x, h.foot.z); }
  const doors = (R.shutDoors || []).map((d) => ({ id: d.id, sill: loc(d.sill.x, d.sill.z), y: r2(d.y), ry: r2(d.ry ?? 0), extra: !!d.extra1912, signed: !!d._signed, signOut: d.signOut ?? 0 }));
  // (the paving: the terrain's paved cells over the island, 0.5 m; the WA-11 paving pieces in its group)
  const T = R.terrain; let paved = 0; const kinds = {};
  for (let x = -55; x < 55; x += 0.5) for (let z = -55; z < 55; z += 0.5) { const k = T.paveKind?.(x, z); if (k) kinds[k] = (kinds[k] || 0) + 1; if (k === 'square') paved++; }
  let wa11 = 0; R.group.traverse((m) => { if (/pav/i.test(m.name || '')) wa11++; });
  // (the ground before each door, where he stands at it: 0.3-1.2 m out from its sill, 1.2 m across; the walked height,
  //  physics.groundAt)
  const front = (R.shutDoors || []).map((d) => { const a = d.ry ?? 0, s = Math.sin(a), c = Math.cos(a), ys = [];
    for (let u = 0.3; u <= 1.21; u += 0.3) for (let v = -0.6; v <= 0.61; v += 0.3) { const x = d.sill.x + s * u + c * v, z = d.sill.z + c * u - s * v; ys.push(G.physics.groundAt(x, z, d.y + 1.5)); }
    return { id: d.id, lo: r2(Math.min(...ys)), hi: r2(Math.max(...ys)), floor: r2(d.y) }; });
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const calls = rr.info.render.calls; rr.info.autoReset = true;
  return { spots, doors, paved, kinds, wa11, front, left: (R.leftOut || []).filter((q) => q.shape === 'door1912').map((q) => [q.shape, r2(q.x - o.x), r2(q.z - o.z), q.why]), calls };
});

// ---------------------------------------------------------------- before (?isles1912mosquibee=old)
let old;
{ const { browser, page } = await load('&isles1912mosquibee=old'); old = await state(page); await browser.close(); }

// ---------------------------------------------------------------- as it is
const { browser, page } = await load('');
const H = hearer(() => page), said = H.said;
const s = await state(page);
check('the shuttle lands where it did (the pad and his arrival within 5 cm of before)', Math.hypot(s.spots.pad[0] - old.spots.pad[0], s.spots.pad[1] - old.spots.pad[1]) < 0.05 && Math.hypot(s.spots.arrival[0] - old.spots.arrival[0], s.spots.arrival[1] - old.spots.arrival[1]) < 0.05, { now: [s.spots.pad, s.spots.arrival], old: [old.spots.pad, old.spots.arrival] });
console.log('draw calls, one frame from the arrival: now ' + s.calls + ', ?isles1912mosquibee=old ' + old.calls);

// ---------------------------------------------------------------- the doors
const M = await page.evaluate(async () => { const M = await import('/src/game/isles1912/mosquibee.js'), I = await import('/src/game/ihomes.js'); return { D: M.DOORS1912, X: M.EXTRA1912, hatch: I.IHOMES['mosquibee-x1912-149--36-25'] || null }; });
const gone = Object.keys(old.spots).filter((k) => /^(door|shut) /.test(k) && !(k in s.spots));
const nOld = (re) => Object.keys(old.spots).filter((k) => re.test(k)).length, nNow = (re) => Object.keys(s.spots).filter((k) => re.test(k)).length;
check(`every story door and shut door of before still there, same ids (${nOld(/^door /)} story doors, ${nOld(/^shut /)} shut doors; now ${nNow(/^door /)} and ${nNow(/^shut /)}, the hatch added)`, gone.length === 0 && nNow(/^door /) === nOld(/^door /) && nNow(/^shut /) === nOld(/^shut /) + 1, gone);
const hallNow = s.doors.find((d) => d.id === HALL), hallOld = old.doors.find((d) => d.id === HALL);
const onSpot = M.D.map(([hx, hz, fx, fz, , x, z, scene]) => { const id = `mosquibee-${hx.toFixed(0)}-${hz.toFixed(0)}`, d = s.doors.find((q) => q.id === id); return { id, scene, orig: [x, z], now: d?.sill, was: old.doors.find((q) => q.id === id)?.sill, faces: d ? [+Math.sin(d.ry).toFixed(2), +Math.cos(d.ry).toFixed(2)] : null, want: [fx, fz], d: d ? +Math.hypot(d.sill[0] - x, d.sill[1] - z).toFixed(2) : null }; });
check(`the hive keepers' hall's door on the original's Nest door's wall (the south) and within 2 m of it (${onSpot.map((q) => q.d + ' m').join(', ')}); with ?isles1912mosquibee=old on the north as before`, onSpot.every((q) => q.d != null && q.d <= 2.0 && Math.abs(q.faces[0] - q.want[0]) < 0.01 && Math.abs(q.faces[1] - q.want[1]) < 0.01) && hallOld && Math.abs(Math.cos(hallOld.ry) + 1) < 0.01, { onSpot, old: hallOld });
const sills = s.doors.map((d) => [d.id, d.sill]);
const orig = ORIG_DOORS.map(([scene, x, z]) => { let best = null; for (const [k, p] of sills) { const d = Math.hypot(p[0] - x, p[1] - z); if (!best || d < best.d) best = { k, d: +d.toFixed(2) }; } return { scene, at: [x, z], best }; });
check('every one of the original\'s three doors with a door of ours within 2 m (the hall\'s, the honey room\'s, the hatch\'s)', orig.every((q) => q.best && q.best.d <= 2.0) && orig[0].best.k === HALL && orig[1].best.k === HONEY && orig[2].best.k === HATCH, orig);
const hatch = s.doors.find((d) => d.id === HATCH);
check('the honey islet\'s hatch: a shut door of ours built on its frame\'s wall (none left out), kept shut with a sign (its board before the leaf, 0.03-0.09 m out: signOut) and a line of its own (ihomes.js); with ?isles1912mosquibee=old no such door', !!hatch && hatch.extra && hatch.signed && 0.06 + hatch.signOut > 0.09 && s.left.length === 0 && M.hatch?.ex === 'ihx_mosqshut' && !!M.hatch?.sign && !old.doors.some((d) => d.extra), { hatch, left: s.left, entry: M.hatch, oldExtra: old.doors.filter((d) => d.extra) });

// ---------------------------------------------------------------- paving, level
check(`paving: Mosquibee has none, as before (paved cells: ${s.paved} now, ${old.paved} before (the rest is ground cover and the shuttle's pad: ${JSON.stringify(s.kinds)}); WA-11 paving pieces: ${s.wa11} now, ${old.wa11} before)`, s.paved === 0 && old.paved === 0 && s.wa11 === old.wa11, { kinds: s.kinds, old: old.kinds });
check('the ground before every door level (0.3-1.2 m out, 1.2 m across: within 5 cm, and within 10 cm of its floor: the curing cells\' top steps stand 6 cm over theirs, as before)', s.front.every((f) => f.hi - f.lo <= 0.05 && Math.abs(f.lo - f.floor) <= 0.1), s.front);

// ---------------------------------------------------------------- what moved
const moved = Object.keys(s.spots).filter((k) => k in old.spots && Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]) > 0.3).map((k) => ({ k, old: old.spots[k], now: s.spots[k], d: +Math.hypot(s.spots[k][0] - old.spots[k][0], s.spots[k][1] - old.spots[k][1]).toFixed(1) }));
const newOnes = Object.keys(s.spots).filter((k) => !(k in old.spots));
console.log('MOVED (island-local m, old -> new):'); for (const m of moved) console.log(`  ${m.k}: (${m.old}) -> (${m.now})  ${m.d} m`);
console.log('NEW: ' + newOnes.map((k) => k + ' (' + s.spots[k] + ')').join(', '));
console.log('GONE: ' + Object.keys(old.spots).filter((k) => !(k in s.spots)).map((k) => k + ' (' + old.spots[k] + ')').join(', '));
const allowed = /^(door ih_mosquibee_26_15|shut mosquibee-26-15|spot before mosquibee-26-15)$/;
check('nothing moved but the hall\'s door, its trigger and the resident\'s place before it (no giver, item, sight, hoist, pad or board); new only the hatch\'s door and a resident\'s place before it', moved.every((m) => allowed.test(m.k)) && newOnes.every((k) => k.includes(HATCH)), { moved, newOnes });

// ---------------------------------------------------------------- INPUT
await said();
const walk = await page.evaluate(({ HALL, HONEY, HATCH }) => {
  const G = game, R = G.rooms.isle_mosquibee, o = R.group.position, h = G.hero, out = [];
  const at = () => [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)];
  const feet = () => +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3);
  const leg = (k, r, extra = {}) => { out.push({ k, r, room: G.room?.id, at: G.room?.id === 'isle_mosquibee' ? at() : null, feet: G.room?.id === 'isle_mosquibee' ? feet() : null, ...extra }); return r; };
  const go = (k, x, z, tol = 0.9) => { let g = P.go(o.x + x, o.z + z, { tol, maxT: 180 }); for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(o.x + x, o.z + z, { tol, maxT: 180 }); } return leg(k, g.r); };
  // (straight lines by the keys, Classic: turned, Up held, as tests/mosq812.mjs on the lift's deck and the bridge)
  const steer = (k, pts) => { let lo = 99; for (const [x, z] of pts) { for (let i = 0; i < 400; i++) { const dx = o.x + x - h.pos.x, dz = o.z + z - h.pos.z; if (Math.hypot(dx, dz) < 0.3) break; h.angle = Math.atan2(dx, dz); G.input.keys.add('ArrowUp'); G.step(1 / 30); lo = Math.min(lo, h.pos.y); } G.input.keys.delete('ArrowUp'); } G.step(0.2); return leg(k, 'steered', { lowest: +lo.toFixed(2) }); };
  const ride = (k, pt, kind) => { const u = P.use(pt.x, pt.z, { kind, near: 1.0 }); for (let i = 0; i < 90 && G.trans; i++) G.step(1 / 30); P.settle(); G.step(0.5); return leg(k, u.r); };
  // (the honey lift (lifts69.js): its deck down at the bridge, he calls it up at the bay's head (E), waits, steps on and
  //  rides it down (E))
  const lift = (k, deck) => { const L0 = G.story.l69.lift('mosquibee'); let called = null;
    if (G.findInteractable()?.label === 'p_l69_call') { G.input.taps.add('KeyE'); G.step(1 / 60); for (let i = 0; i < 30 * 60 && (L0.move || G.state !== 'play' || i < 30); i++) G.frame(1 / 60, false); called = L0.at; steer('onto the lift\'s deck', [deck]); }
    const it = G.findInteractable(), label = it?.label ?? null; G.input.taps.add('KeyE'); G.step(1 / 60); let rode = false;
    for (let i = 0; i < 20 * 60; i++) { G.frame(1 / 60, false); const L = G.story.l69.lift('mosquibee'); if (G.state === 'cutscene') rode = true; if (rode && G.state === 'play' && !L.move) break; }
    G.step(0.3); return leg(k, rode ? 'rode' : 'no ride', { label, called }); };
  const inOut = (k, house) => { const d = G.story.doors().find((q) => q.house === house); if (!d) return leg(k, 'no door');
    const sd = R.shutDoors.find((e) => e.id === house), a = sd.ry ?? 0;
    go('before ' + house, sd.sill.x - o.x + Math.sin(a) * 2.2, sd.sill.z - o.z + Math.cos(a) * 2.2, 0.5);
    const t = P.through(d.x, d.z); P.settle(); G.step(0.5); const room = G.room?.id;
    const e = G.room?.exits?.find((x) => /-out$/.test(x.to)) || G.room?.exits?.[0]; if (e) { P.through(e.x, e.z); P.settle(); G.step(0.3); }
    const back = G.room?.id === 'isle_mosquibee' ? +Math.hypot(h.pos.x - sd.sill.x, h.pos.z - sd.sill.z).toFixed(2) : null;
    return leg(k, t.r, { inside: room, out: G.room?.id, fromSill: back }); };
  h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 60), R.spawn.z); G.step(0.2);
  // the hall: the hoist down, round the hall to its door, in, out, back up
  const Ho = R.hoists[0];
  go('the hoist\'s head', Ho.head.x - o.x, Ho.head.z - o.z, 0.6); ride('the hoist down', Ho.head, 'il_hoist');
  inOut('the hall', HALL);
  go('the hoist\'s foot', Ho.foot.x - o.x, Ho.foot.z - o.z, 0.6); ride('the hoist up', Ho.foot, 'il_hoist');
  // the honey islet: the lift down to the bridge, over it, down the steps into the yard, the honey room, the hatch
  go('the hilltop by the lift', 23, 28.3, 0.8); steer('to the lift', [[16, 28.2], [11.5, 28.2]]); lift('the lift down', [11.5, 28.2]);
  steer('over the plank bridge', [[5, 28.25], [-4, 28.25], [-8.51, 28.1]]); steer('down the steps into the yard', [[-8.51, 26.6], [-8.51, 22.2], [-10.5, 23.5]]);
  inOut('the honey room', HONEY);
  const sd = R.shutDoors.find((e) => e.id === HATCH);
  // (the way up from the yard onto the islet's ring is the original's slope north of it, unchanged: the harness's walk
  //  stalls on it at times, the same with ?isles1912mosquibee=old; he walks on from where it stopped, up to three times,
  //  each stall listed)
  if (sd) { const a = sd.ry ?? 0, stalls = [], hp0 = h.hp;
    for (let n = 0; n < 3; n++) { const g = P.go(sd.sill.x + Math.sin(a) * 1.0, sd.sill.z + Math.cos(a) * 1.0, { tol: 0.6, maxT: 180 }); if (g.r === 'state:dialog') { P.settle(); n--; continue; } if (g.r === 'arrived') break; stalls.push([+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)]); }
    leg('before the hatch', Math.hypot(h.pos.x - sd.sill.x - Math.sin(a), h.pos.z - sd.sill.z - Math.cos(a)) < 0.7 ? 'arrived' : 'not there', { stalls, hp: h.hp, hp0 });
    const u = P.use(sd.x, sd.z, { kind: 'ihshut', near: 1.0 }); P.settle(); leg('the hatch\'s door (E)', u.r, { key: G.findInteractable()?.key ?? null }); }
  else leg('the hatch\'s door', 'no door');
  go('back in the yard', -10.5, 25.0, 0.9);
  return out;
}, { HALL, HONEY, HATCH });
const heard = await said();
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet, w.inside ? 'inside ' + w.inside + ' out ' + w.out + ' ' + w.fromSill + ' m from the sill' : '', w.label ? 'prompt ' + w.label : '', w.lowest != null ? 'lowest ' + w.lowest : '');
const L = (k) => walk.find((w) => w.k === k) || {};
check('INPUT: from the arrival to the honey hoist, down it to the ledge, round the hall to its door on the south; in (the hall\'s room), out (within 2.8 m of its sill); back to the hoist and up', L('the hoist\'s head').r === 'arrived' && L('the hoist down').r === 'used' && L('the hoist down').at?.[1] < 7 && L('before ' + HALL).r === 'arrived' && L('the hall').inside === 'ih_mosquibee_26_15' && L('the hall').out === 'isle_mosquibee' && L('the hall').fromSill <= 2.8 && L('the hoist\'s foot').r === 'arrived' && L('the hoist up').r === 'used' && L('the hoist up').at?.[1] > 16, walk.slice(0, 6));
check('INPUT: to the honey lift, down it, over the plank bridge (no fall), down the steps into the yard; the honey room\'s door in and out (within 2.8 m of its sill)', L('the hilltop by the lift').r === 'arrived' && L('the lift down').r === 'rode' && L('over the plank bridge').lowest > 9.5 && L('down the steps into the yard').lowest < L('over the plank bridge').lowest - 1.5 && L('before ' + HONEY).r === 'arrived' && L('before ' + HONEY).at?.[1] < 6.6 && L('the honey room').inside === 'ih_mosquibee_m15_28' && L('the honey room').out === 'isle_mosquibee' && L('the honey room').fromSill <= 2.8, walk.slice(6, 13));
check(`INPUT: over the honey islet to the hatch's shut door (stalls on the yard's north slope, walked on: ${(L('before the hatch').stalls || []).length}), unhurt; E: its own line (not "Locked."), and back to the yard`, L('before the hatch').r === 'arrived' && L('before the hatch').hp >= L('before the hatch').hp0 && L('the hatch\'s door (E)').r === 'used' && heard.some((l) => /hive hums/.test(l)) && !heard.some((l) => /^Locked\.?$/.test(l)) && L('back in the yard').r === 'arrived', { legs: walk.slice(13), heard });
check('INPUT: his feet on the floor at every stop on the island (within 3 cm)', walk.every((w) => w.feet == null || Math.abs(w.feet) <= 0.03), walk.filter((w) => w.feet != null && Math.abs(w.feet) > 0.03));
await browser.close();
done();
