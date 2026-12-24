// ISLES-1912 the Lift Dock (docs/lba-maturity/ISLES-1912.md): what a player meets there now that the goods stand out of
// the ways. Chapter 4 (base-07-dig), on the Lift Dock, as it is and with ?isles1912liftdock=old (the island before):
//   - the switch, both ways;
//   - the shuttle, the board, the lift, its lever, the giver, the crane and the signpost stand where they did; what moved
//     is the listed goods and nothing else; none of them through another, over an edge or in a rail;
//   - INPUT, one held key (ArrowUp) from many starting points, with and without the switch: up the east stair, along the
//     long deck to the cargo deck, the pad to the long deck, the link; he never falls;
//   - INPUT, Athletic: a run and a jump at every railed edge: he stays inside the rail and can walk away from it;
//   - INPUT (the harness's walk, by the keys): the board, the giver, the lift's front, the lever, round by the cargo deck
//     and up the east stair to the lift again, the four workers' places; his feet on the floor;
//   - old saves: every spot he could stand on before and can't now has an open spot beside it; Continue from one of them.
// SERVE=1 answers this checkout. Three loads. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const HERE = path.dirname(fileURLToPath(import.meta.url));
const save = JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures', 'campaign', 'base-07-dig.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

{
  const sw = {};
  for (const [k, q] of Object.entries({ now: '', old: '?isles1912=old', dock: '?isles1912liftdock=old', other: '?isles1912undergas=old' })) {
    globalThis.location = { search: q };
    const C = await import(pathToFileURL(path.join(HERE, '..', 'src', 'game', 'isles1912', 'common.js')).href + '?' + k);
    sw[k] = C.isle1912('liftdock');
  }
  delete globalThis.location;
  check('the switch: the Lift Dock\'s new state by default and with another island\'s off, the old with ?isles1912=old and with ?isles1912liftdock=old', sw.now === true && sw.other === true && sw.old === false && sw.dock === false, sw);
}

async function load(q) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await page.evaluate(() => { P.settle(); const G = game; G.regions.ensure('isle_liftdock', 'test'); const R = G.rooms.isle_liftdock; G.enterRoom('isle_liftdock', R.spawn, true); P.settle(); G.step(0.3); });
  return { browser, page };
}
// where things are, the open ground (a 0.25 m grid) and the lanes under one held key
const look = (page) => page.evaluate(() => {
  const G = game, h = G.hero, R = G.rooms.isle_liftdock, o = R.group.position, K = G.input.keys, r2 = (v) => +v.toFixed(2), loc = (p) => [r2(p.x - o.x), r2(p.z - o.z)];
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const cost = [rr.info.render.calls, rr.info.render.triangles]; rr.info.autoReset = true;
  const spots = { pad: loc(R.pad), arrival: loc(R.spawn), 'lift front': loc(R.lift.front), lever: loc(R.lift.lever) };
  R.givers.forEach((q) => { spots['giver ' + q.id] = loc(q); });
  const n = {}; R.items.forEach((q) => { n[q.kind] = (n[q.kind] ?? -1) + 1; spots['item ' + q.kind + ' ' + n[q.kind]] = loc(q); });
  const open = []; for (let x = -21; x <= 13; x += 0.25) for (let z = -2.25; z <= 18.75; z += 0.25) { const y = G.physics.groundAt(o.x + x, o.z + z, 7.2); if (y > 5 && y < 7 && !G.physics.blockedAt(o.x + x, o.z + z, y, 0.3)) open.push(x + ',' + z); }
  const E = Math.PI / 2, lanes = {}, fell = [];
  const rng = (a, b, s) => { const q = []; for (let v = a; v <= b + 1e-6; v += s) q.push(+v.toFixed(2)); return q; };
  const lane = (k, starts, a, t, good) => { let c = 0; const miss = []; for (const [x, z] of starts) { h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 80), o.z + z); h.angle = a; h.vy = 0; h.vel?.set(0, 0); h.onGround = true; G.step(0.15); let mn = 99; K.add('ArrowUp'); for (let i = 0; i < 30 * t; i++) { G.step(1 / 30); mn = Math.min(mn, h.pos.y); if (G.state !== 'play') P.settle(); } K.delete('ArrowUp'); G.step(0.2); const p = [r2(h.pos.x - o.x), r2(h.pos.y), r2(h.pos.z - o.z)]; if (mn < 5) fell.push([k, x, z]); if (good(p)) c++; else miss.push([x, z, ...p]); } lanes[k] = { got: c, of: starts.length, miss }; };
  lane('east stair', rng(6.6, 8.0, 0.2).map((z) => [7.8, z]), -E, 4, (p) => p[0] < 1.5 && p[1] > 6.6);
  lane('to the cargo deck', rng(13.3, 16.1, 0.2).map((z) => [-4.9, z]), E, 8, (p) => p[0] > 4.7);
  lane('from the pad', rng(13.9, 15.5, 0.2).map((z) => [-13.4, z]), E, 8, (p) => p[0] > -7.3);
  lane('the link', rng(9.0, 10.8, 0.3).map((x) => [x, 13]), Math.PI, 4, (p) => p[2] < 9);
  // a run and a jump (Athletic) straight at every railed edge, each 2 m; then away from it on a held key: does he get off it?
  const DECKS = [[-21.6, -9.5, 8.9, 18.9], [-9.57, 2.09, 9.89, 17.93], [2.07, 11.2, 11.89, 15.93], [7.13, 11.2, 9.13, 11.89], [5.14, 13.18, -2.5, 9.14], [-11.02, 3.36, -1.62, 8.26]], over = { n: 0, held: [], out: [] };
  const run = (a, t, jumps) => { h.angle = a; K.add('ArrowUp'); for (let i = 0; i < 30 * t; i++) { if (jumps.includes(i)) G.input.taps.add('Space'); G.step(1 / 30); if (G.state !== 'play') P.settle(); } K.delete('ArrowUp'); G.step(0.4); return [h.pos.x - o.x, h.pos.y, h.pos.z - o.z]; };
  P.tap('F2');
  for (const [x0, x1, z0, z1] of DECKS) {
    const at = []; for (let x = x0 + 1; x < x1; x += 2) at.push([x, z0 + 2, Math.PI], [x, z1 - 2, 0]); for (let z = z0 + 1; z < z1; z += 2) at.push([x0 + 2, z, -E], [x1 - 2, z, E]);
    for (const [x, z, a] of at) {
      const y = G.physics.groundAt(o.x + x, o.z + z, 7.2); if (!(y > 5 && y < 7) || G.physics.blockedAt(o.x + x, o.z + z, y, 0.4)) continue;
      h.pos.set(o.x + x, y, o.z + z); h.vy = 0; h.vel?.set(0, 0); h.onGround = true; G.step(0.15); const A = run(a, 1.8, [6, 36]); if (G.room?.id !== 'isle_liftdock' || h.pos.y < 5) { fell.push(['jump', x, z]); G.enterRoom('isle_liftdock', R.spawn, true); P.settle(); continue; }
      over.n++; const off = [A[0], A[2]]; const B1 = run(a + Math.PI, 1.0, []); if (Math.hypot(B1[0] - A[0], B1[2] - A[2]) < 0.3) { over.held.push([r2(x), r2(z), ...off.map(r2)]); }
    }
  }
  P.tap('F1');
  return { spots, open, lanes, fell, cost, over };
});
const TO = { x: 0.6, z: 1.9 };   // (the save: open deck before, a jar there now)
let old, oldSave;
{ const { browser, page } = await load('&isles1912liftdock=old'); old = await look(page);
  oldSave = await page.evaluate((T) => { const G = game, o = G.rooms.isle_liftdock.group.position, h = G.hero; h.pos.set(o.x + T.x, G.physics.groundAt(o.x + T.x, o.z + T.z, 80), o.z + T.z); h.vy = 0; h.onGround = true; G.step(0.6); G.save(false); return localStorage.getItem('lba3_save_v1'); }, TO);
  await browser.close(); }
const { browser, page } = await load('');
const s = await look(page), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
console.log(`one frame from the arrival: ${s.cost[0]} draw calls, ${s.cost[1]} triangles; ?isles1912liftdock=old ${old.cost[0]}, ${old.cost[1]}`);

const moved = Object.keys(old.spots).filter((k) => !(k in s.spots) || D(s.spots[k], old.spots[k]) > 0.05), more = Object.keys(s.spots).filter((k) => !(k in old.spots));
const goods = moved.filter((k) => /^item (crates|barrels|cageLamp) /.test(k));
check('the shuttle, the board, the lift, its lever, the giver, the crane and the signpost stand where they did; of our own only five stacks of crates, two of barrels and one lamp moved, nothing came or went', moved.length === 8 && goods.length === 8 && !more.length, { moved, more });
const geo = await page.evaluate(() => {
  const G = game, R = G.rooms.isle_liftdock, o = R.group.position, W = G.rooms.isle_liftdock, out = [];
  const it = R.items.filter((q) => /^(crates|barrels|cageLamp|signpost|warn|shuttleBoard)$/.test(q.kind)).map((q) => ({ k: q.kind, x: q.x - o.x, z: q.z - o.z }));
  const R0 = { crates: 0.95, barrels: 0.7, cageLamp: 0.2, signpost: 0.2, warn: 0.3, shuttleBoard: 0.5 };
  for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++) { const d = Math.hypot(it[i].x - it[j].x, it[i].z - it[j].z); if (d < R0[it[i].k] + R0[it[j].k]) out.push([it[i], it[j], +d.toFixed(2)]); }
  const edge = it.filter((q) => { const r = Math.min(0.6, R0[q.k]); return [[r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => !(G.physics.groundAt(o.x + q.x + a, o.z + q.z + b, 12) > 5)); });
  return { out, edge };
});
check('none of our goods stands in another or over an edge', !geo.out.length && !geo.edge.length, geo);

const lane = (S, k) => `${S.lanes[k].got} of ${S.lanes[k].of}`, all = (k) => s.lanes[k].got === s.lanes[k].of;
for (const k of Object.keys(s.lanes)) console.log(`  one held key, ${k}: ${lane(s, k)}; as before ${lane(old, k)}`);
check(`INPUT, one held key: up the east stair and on to the lift's deck from every starting point (${lane(s, 'east stair')}; before ${lane(old, 'east stair')})`, all('east stair') && old.lanes['east stair'].got === 0, s.lanes['east stair']);
check(`INPUT, one held key: along the long deck to the cargo deck from every starting point on the road (${lane(s, 'to the cargo deck')}; before ${lane(old, 'to the cargo deck')})`, all('to the cargo deck'), s.lanes['to the cargo deck']);
check(`INPUT, one held key: from the shuttle's pad to the long deck, between the two big crates (${lane(s, 'from the pad')}; before ${lane(old, 'from the pad')}), and over the link past its crate (${lane(s, 'the link')}; before ${lane(old, 'the link')})`, all('from the pad') && all('the link'), [s.lanes['from the pad'], s.lanes['the link']]);
console.log(`  a run and a jump at the rails, ${s.over.n} places: held on the far side ${s.over.held.length}; as before ${old.over.held.length} of ${old.over.n}`);
check(`INPUT, Athletic: a run and a jump at the rails, ${s.over.n} places: he bumps against them and walks away again (before, held outside the rail at ${old.over.held.length} of ${old.over.n})`, s.over.n > 30 && !s.over.held.length && old.over.held.length > 5, s.over);
check('he fell off nowhere on those walks and jumps, with and without the switch', !s.fell.length && !old.fell.length, [s.fell, old.fell]);

// ---------------------------------------------------------------- the walk round
const walk = await page.evaluate(() => {
  const G = game, R = G.rooms.isle_liftdock, o = R.group.position, h = G.hero, out = [];
  h.pos.set(R.spawn.x, G.physics.groundAt(R.spawn.x, R.spawn.z, 80), R.spawn.z); G.step(0.2);
  const go = (k, x, z, tol = 0.6) => { let g = P.go(x, z, { tol, maxT: 60 }); for (let n = 0; n < 2 && g.r === 'state:dialog'; n++) { P.settle(); g = P.go(x, z, { tol, maxT: 60 }); } out.push({ k, r: g.r, at: [+(h.pos.x - o.x).toFixed(1), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(1)], feet: +(h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.3)).toFixed(3), room: G.room?.id }); };
  const L = R.lift, g = R.givers[0];
  go('board', o.x - 11.69, o.z + 16); go('giver', g.x, g.z, 0.9); go('lift front', L.front.x, L.front.z); go('lever', L.lever.x, L.lever.z, 1.1);
  go('cargo deck', o.x + 5.6, o.z + 14.6); go('crane', o.x + 9.4, o.z + 5.6); go('gangway', o.x + 15, o.z + 3.96);
  go('east stair foot', o.x + 7.6, o.z + 7.3); go('east stair head', o.x + 2.3, o.z + 7.4); go('lift front again', L.front.x, L.front.z);
  for (const [w, p] of Object.entries(R._isleStops || {})) for (const q of p.ord || []) if (q.x != null) go('stop ' + q.id, q.x, q.z, 1.0);
  return out;
});
for (const w of walk) console.log('  leg', w.k, w.r, JSON.stringify(w.at), 'feet', w.feet);
const legs = walk.filter((w) => !/^stop /.test(w.k)), stops = walk.filter((w) => /^stop /.test(w.k));
check('INPUT: from the arrival to the board, the giver, the lift\'s front and its lever; round by the cargo deck, the crane and the gangway, up the east stair and to the lift again', legs.length === 10 && legs.every((w) => w.r === 'arrived' && w.room === 'isle_liftdock'), legs.filter((w) => w.r !== 'arrived'));
check(`INPUT: he can walk up to where the four workers stand (${stops.length} places)`, stops.length === 9 && stops.every((w) => w.r === 'arrived'), stops);
check('INPUT: his feet on the floor at every stop (within 3 cm)', walk.every((w) => Math.abs(w.feet) <= 0.03), walk.filter((w) => Math.abs(w.feet) > 0.03));

// ---------------------------------------------------------------- old saves
const nowOpen = new Set(s.open), shut = old.open.filter((k) => !nowOpen.has(k)).map((k) => k.split(',').map(Number));
const wake = await page.evaluate((shut) => { const G = game, R = G.rooms.isle_liftdock, o = R.group.position, none = [], bad = []; for (const [x, z] of shut) { const q = R.saneSpot({ x: o.x + x, z: o.z + z }); if (!q) { none.push([x, z]); continue; } const y = G.physics.groundAt(q.x, q.z, 7.2); if (!(y > 5 && y < 7) || G.physics.blockedAt(q.x, q.z, y, 0.4)) bad.push([x, z, q.x - o.x, q.z - o.z]); } return { none, bad, keeps: R.saneSpot({ x: R.spawn.x, z: R.spawn.z }) }; }, shut);
const outside = await page.evaluate((held) => { const G = game, R = G.rooms.isle_liftdock, o = R.group.position; return held.map(([, , x, z]) => { const q = R.saneSpot({ x: o.x + x, z: o.z + z }), y = q && G.physics.groundAt(q.x, q.z, 7.2); return { x, z, to: q && [+(q.x - o.x).toFixed(2), +(q.z - o.z).toFixed(2)], ok: !!q && y > 5 && y < 7 && !G.physics.blockedAt(q.x, q.z, y, 0.38) }; }).filter((q) => !q.ok); }, old.over.held);
check('old saves made outside a rail wake him inside it, on open deck', !outside.length, outside);
check(`old saves: each of the ${shut.length} spots (a 0.25 m grid) that were open deck and aren't now wakes him on open deck beside it; the arrival's own is kept`, shut.length > 20 && !wake.none.length && !wake.bad.length && !wake.keeps, wake);
await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), oldSave); await open(page, '?nocine'); await menu(page, 'continue');
const woke = await page.evaluate(() => { P.settle(); const G = game, R = G.rooms.isle_liftdock, o = R.group.position, h = G.hero; G.step(0.5); const at = [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)], room = G.room?.id, g = P.go(R.lift.front.x, R.lift.front.z, { tol: 0.6, maxT: 60 }); return { room, at, r: g.r }; });
check('an old save made where a jar stands now: Continue wakes him on the open deck by the tower, and he walks (INPUT) to the lift', woke.room === 'isle_liftdock' && Math.hypot(woke.at[0] + 1, woke.at[2] - 1.9) < 0.5 && woke.at[1] > 6.6 && woke.r === 'arrived', woke);
await browser.close();
done();
