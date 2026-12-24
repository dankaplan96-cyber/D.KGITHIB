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
//   - old saves: every spot he could stand on before and can't now has an open spot beside it; Continue from one of them, and from two outside a rail.
// SERVE=1 answers this checkout. Six loads. Automated runtime only (SwiftShader).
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
const look = (page) => page.evaluate(async () => {
  const G = game, h = G.hero, R = G.rooms.isle_liftdock, o = R.group.position, K = G.input.keys, r2 = (v) => +v.toFixed(2), loc = (p) => [r2(p.x - o.x), r2(p.z - o.z)];
  const rr = G.renderer.renderer; rr.info.autoReset = false; rr.info.reset(); G.renderer.render(); const cost = [rr.info.render.calls, rr.info.render.triangles]; rr.info.autoReset = true;
  const spots = { pad: loc(R.pad), arrival: loc(R.spawn), 'lift front': loc(R.lift.front), lever: loc(R.lift.lever) };
  R.givers.forEach((q) => { spots['giver ' + q.id] = loc(q); });
  const n = {}; R.items.forEach((q) => { n[q.kind] = (n[q.kind] ?? -1) + 1; spots['item ' + q.kind + ' ' + n[q.kind]] = loc(q); });
  const Q = (await import('/src/game/zislands.js')).planOf('liftdock');   // (the goods: R.items lists only what he can use)
  Q.P.items.forEach((q, i) => { spots['item ' + i + ' ' + q.kind] = [r2(q.x), r2(q.z)]; }); Q.A.decor.forEach((q, i) => { spots['original ' + i + ' ' + q.shape] = [r2(q.x), r2(q.z)]; });
  // (its solids as he meets them: no rail, step, thin board or filled gap)
  const solids = G.physics.colliders.filter((c) => c.enabled && !c.fill && !c.stair && Math.abs(c.x - o.x) < 25 && Math.abs(c.z - o.z) < 20 && c.top > 5.6 && c.bottom < 5.5 && (c.type === 'cyl' || Math.min(c.hw, c.hd) > 0.13)).map((c) => ({ x: r2(c.x - o.x), z: r2(c.z - o.z), r: c.r, hw: c.hw, hd: c.hd, rot: c.rot || 0, top: r2(c.top), bottom: r2(c.bottom) }));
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
  for (const [x0, x1, z0, z1, own] of [...DECKS, [0, 0, 0, 0, [14.2, 3.96, E]]]) {   // (own: the gangway, too narrow for the rest: out at its end)
    const at = own ? [own] : []; if (!own) for (let x = x0 + 1; x < x1; x += 2) at.push([x, z0 + 2, Math.PI], [x, z1 - 2, 0]); if (!own) for (let z = z0 + 1; z < z1; z += 2) at.push([x0 + 2, z, -E], [x1 - 2, z, E]);
    for (const [x, z, a] of at) {
      const y = G.physics.groundAt(o.x + x, o.z + z, 7.2); if (!(y > 5 && y < 7) || G.physics.blockedAt(o.x + x, o.z + z, y, 0.4)) continue;
      h.pos.set(o.x + x, y, o.z + z); h.vy = 0; h.vel?.set(0, 0); h.onGround = true; G.step(0.15); const A = run(a, 1.8, [6, 36]); if (G.room?.id !== 'isle_liftdock' || h.pos.y < 5) { fell.push(['jump', x, z]); G.enterRoom('isle_liftdock', R.spawn, true); P.settle(); continue; }
      over.n++; const off = [A[0], A[2]]; const B1 = run(a + Math.PI, 1.0, []); if (Math.hypot(B1[0] - A[0], B1[2] - A[2]) < 0.3) { over.held.push([r2(x), r2(z), ...off.map(r2)]); }
    }
  }
  P.tap('F1');
  const rails = (R.rails1912 || []).map(({ x, z, h, ux, uz }) => ({ x, z, h, ux, uz }));
  return { rails, spots, solids, open, lanes, fell, cost, over };
});
const DECKS = [[-21.6, -9.5, 8.9, 18.9], [-9.57, 2.09, 9.89, 17.93], [2.07, 11.2, 11.89, 15.93], [5.14, 13.18, -2.5, 9.14], [-11.02, 3.36, -1.62, 8.26]];
const TO = { x: 0.6, z: 1.9 };   // (the save: open deck before, a jar there now)
let old, oldSave; const offSaves = [];
{ const { browser, page } = await load('&isles1912liftdock=old'); old = await look(page);
  oldSave = await page.evaluate((T) => { const G = game, o = G.rooms.isle_liftdock.group.position, h = G.hero; h.pos.set(o.x + T.x, G.physics.groundAt(o.x + T.x, o.z + T.z, 80), o.z + T.z); h.vy = 0; h.onGround = true; G.step(0.6); G.save(false); return localStorage.getItem('lba3_save_v1'); }, TO);
  // (two saves made where a jump over a rail left him: outside the long deck's and the upper deck's)
  for (const pick of [(q) => q[3] > 17.8, (q) => q[3] < 8.4 && q[2] < 3.4 && q[2] > -11.2]) { const q = old.over.held.find(pick); if (!q) continue;
    offSaves.push([q[2], q[3], await page.evaluate(([, , x, z]) => { const G = game, o = G.rooms.isle_liftdock.group.position, h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 7.2), o.z + z); h.vy = 0; h.onGround = true; G.step(0.3); G.save(false); return localStorage.getItem('lba3_save_v1'); }, q)]); }
  await browser.close(); }
const { browser, page } = await load('');
const s = await look(page), D = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
console.log(`one frame from the arrival: ${s.cost[0]} draw calls, ${s.cost[1]} triangles; ?isles1912liftdock=old ${old.cost[0]}, ${old.cost[1]}`);

const moved = Object.keys(old.spots).filter((k) => !(k in s.spots) || D(s.spots[k], old.spots[k]) > 0.05), more = Object.keys(s.spots).filter((k) => !(k in old.spots));
const kinds = moved.map((k) => k.replace(/ \d+/, '')).sort().join(', '), seen = Object.keys(s.spots).filter((k) => /^item /.test(k)).length;
check(`the shuttle, the board, the lift, its lever, the giver, the crane and the signpost stand where they did; what moved: ${kinds}; nothing came or went`, seen > 15 && !more.length && kinds === 'item barrels, item barrels, item cageLamp, item crates, item crates, item crates, item crates, item crates, original jar, original jar, original jar, original jar', { moved, more });
// each solid that stands elsewhere now against every other, by points 5 cm apart
const into = (c, x, z) => { if (c.r) return c.r - Math.hypot(x - c.x, z - c.z); const dx = x - c.x, dz = z - c.z, cs = Math.cos(c.rot), sn = Math.sin(c.rot); return Math.min(c.hw - Math.abs(dx * cs - dz * sn), c.hd - Math.abs(dx * sn + dz * cs)); };
const key = (c) => [c.x, c.z, c.top].join(), was = new Set(old.solids.map(key)), fresh = s.solids.filter((c) => !was.has(key(c))), deep = [], over = [];
for (const a of fresh) { const m = Math.max(a.r || 0, Math.hypot(a.hw || 0, a.hd || 0)); let edge = false;
  for (let x = -m; x <= m; x += 0.05) for (let z = -m; z <= m; z += 0.05) if (into(a, a.x + x, a.z + z) > 0) { for (const b of s.solids) if (b !== a && into(b, a.x + x, a.z + z) > 0.02 && into(a, a.x + x, a.z + z) > 0.02) deep.push([a.x, a.z, b.x, b.z].join()); if (!DECKS.some(([x0, x1, z0, z1]) => a.x + x > x0 && a.x + x < x1 && a.z + z > z0 && a.z + z < z1)) edge = true; }
  if (edge) over.push([a.x, a.z]); }
check(`none of what moved (${fresh.length} solids) stands in another solid or over a deck's edge`, fresh.length >= 14 && !deep.length && !over.length, { deep: [...new Set(deep)], over });

const lane = (S, k) => `${S.lanes[k].got} of ${S.lanes[k].of}`, all = (k) => s.lanes[k].got === s.lanes[k].of;
for (const k of Object.keys(s.lanes)) console.log(`  one held key, ${k}: ${lane(s, k)}; as before ${lane(old, k)}`);
check(`INPUT, one held key: up the east stair and on to the lift's deck from every starting point (${lane(s, 'east stair')}; before ${lane(old, 'east stair')})`, all('east stair') && old.lanes['east stair'].got === 0, s.lanes['east stair']);
check(`INPUT, one held key: along the long deck to the cargo deck, from starting points 0.2 m apart across 2.8 m: ${lane(s, 'to the cargo deck')} (before ${lane(old, 'to the cargo deck')}; the others stop at the goods along the rails)`, s.lanes['to the cargo deck'].got >= 12 && old.lanes['to the cargo deck'].got <= 3, s.lanes['to the cargo deck']);
check(`INPUT, one held key: from the shuttle's pad to the long deck, between the two big crates (${lane(s, 'from the pad')}; before ${lane(old, 'from the pad')}), and over the link past its crate (${lane(s, 'the link')}; before ${lane(old, 'the link')})`, all('from the pad') && all('the link'), [s.lanes['from the pad'], s.lanes['the link']]);
console.log(`  a run and a jump at the rails, ${s.over.n} places: held on the far side ${s.over.held.length}; as before ${old.over.held.length} of ${old.over.n}`);
check(`INPUT, Athletic: a run and a jump at the rails, ${s.over.n} places: he bumps against them and walks away again (before, held outside the rail at ${old.over.held.length} of ${old.over.n})`, s.over.n > 30 && !s.over.held.length && old.over.held.length > 5, s.over);
check('he fell off nowhere on those walks and jumps, with and without the switch', !s.fell.length && !old.fell.length, [s.fell, old.fell]);

// (as they are drawn: the original's goods stand up to 11% wider than their solids; a rail is 3 cm thick each way)
const near = fresh.flatMap((c) => s.rails.map((q) => { let m = 99; const rr = (c.r || 0) * 1.12, hw = (c.hw || 0) * 1.12, hd = (c.hd || 0) * 1.12; for (let k = 0; k < 48; k++) { const a = k * Math.PI / 24, x = c.r ? c.x + Math.cos(a) * rr : c.x + [hw, -hw, hw, -hw][k % 4] * Math.cos(c.rot) + [hd, hd, -hd, -hd][k % 4] * Math.sin(c.rot), z = c.r ? c.z + Math.sin(a) * rr : c.z - [hw, -hw, hw, -hw][k % 4] * Math.sin(c.rot) + [hd, hd, -hd, -hd][k % 4] * Math.cos(c.rot); const t = (x - q.x) * q.ux + (z - q.z) * q.uz; if (Math.abs(t) <= q.h) m = Math.min(m, Math.abs((x - q.x) * -q.uz + (z - q.z) * q.ux)); } return [c.x, c.z, +(m - 0.03).toFixed(3)]; })).filter((q) => q[2] < 60).sort((a, b) => a[2] - b[2]);
check(`none of what moved stands in a rail as it is drawn (the nearest ${near[0]?.[2]} m from one)`, s.rails.length > 20 && near[0]?.[2] > 0.01, near.slice(0, 4));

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
const offWoke = [];
for (const [x, z, v] of offSaves) {
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine'); await menu(page, 'continue');
  offWoke.push(await page.evaluate(([x, z, hp]) => { P.settle(); const G = game, R = G.rooms.isle_liftdock, o = R.group.position, h = G.hero; G.step(0.5); const p = [h.pos.x - o.x, h.pos.z - o.z], at = [+p[0].toFixed(2), +h.pos.y.toFixed(2), +p[1].toFixed(2)], room = G.room?.id, life = h.hp, inside = !R.rails1912.some((q) => { const dx = p[0] - q.x, dz = p[1] - q.z; return Math.abs(dx * q.ux + dz * q.uz) < q.h && dx * q.nx + dz * q.nz > -0.45 && dx * q.nx + dz * q.nz < 1; }), g = P.go(R.lift.front.x, R.lift.front.z, { tol: 0.6, maxT: 60 }); return { from: [x, z], at, room, life, was: hp, inside, r: g.r, end: +h.pos.y.toFixed(2) }; }, [x, z, JSON.parse(v).hero.hp]));
}
check('two old saves made outside a rail (the long deck, the upper deck): Continue wakes him inside it, his life as it was, and he walks (INPUT) to the lift', offWoke.length === 2 && offWoke.every((w) => w.room === 'isle_liftdock' && w.inside && w.r === 'arrived' && w.life > 0 && (w.life === w.was)), offWoke);
await browser.close();
done();
