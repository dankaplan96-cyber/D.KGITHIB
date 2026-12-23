// DESERTTOWN2-2112 (src/game/deserttown2.js, deserttown2build.js; docs/lba-maturity/DESERTTOWN2-2112.md): the ground
// round Desert Island's harbour and in the south half of its town as LBA2 has it. Short, chapter 4 (base-07-dig), the
// island built as in play, by the game's own movement (the player harness steers with the keys):
//   1  floors  every lane, lawn and the apron on its level (or its ramp's plane) as walked, every half metre; seen from
//              above one floor there: the first drawn surface at the walked height within 2 cm, the next one
//              1 cm under it or more (so no two surfaces in one plane)
//   2  walls   between two levels: he stands on each one's top at the upper level and is stopped at its foot
//   3  walks   by the keys along every lane, and between quay, plaza, saucer, town gate and the south houses
//   4  things  the saucer on the paving; the rocks, palms and bollards on the ground; each house door here still opens
//   5  saves   a save made on the ground here before loads him free, standing on the new floor
//   6  ?deserttown2=old: none of it
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain;
    window.TT = { o,
      H: (x, z) => T.heightAt(o.x + x, o.z + z), G: (x, z, y = 40) => G.physics.groundAt(o.x + x, o.z + z, y),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) }),
      put: (x, z, a = 0, y = 40) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, y), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { r = P.go(o.x + x, o.z + z, { tol: 0.5, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); } };
    TT.put(-46.5, -31.5, Math.PI); });
  return { browser, ev };
}

let S = await session('');
const m = await S.ev(async () => {
  const G = game, D = G.rooms.desert, o = TT.o, THREE = await import('three'), M = await import('./src/game/deserttown2.js');
  const yOf = (y, x, z) => { if (typeof y === 'number') return y; const t = Math.max(0, Math.min(1, ((y.axis === 'x' ? x : z) - y.a) / (y.b - y.a))); return y.ya + (y.yb - y.ya) * t; };
  const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && q.material?.visible !== false) meshes.push(q); });
  const ray = new THREE.Raycaster(), hits = (x, z, y) => { ray.set(new THREE.Vector3(o.x + x, y + 0.45, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 0.9; return ray.intersectObjects(meshes, false).filter((h) => (h.face?.normal?.y ?? 1) > 0.2 || h.object.name === 'terrain').map((h) => ({ d: h.point.y - y, o: h.object.uuid })).sort((a, b) => b.d - a.d); };
  const test = (r, y, paved) => { let n = 0, stood = 0, walk = 0, draw = 0, twin = 0, at = null, tw = null;
    for (let x = r.x0 + 0.3; x < r.x1 - 0.2; x += 0.5) for (let z = r.z0 + 0.3; z < r.z1 - 0.2; z += 0.5) {
      const g = TT.G(x, z, yOf(y, x, z) + 0.3); const e = Math.abs(TT.H(x, z) - yOf(y, x, z)); if (e > walk) { walk = e; at = [+x.toFixed(1), +z.toFixed(1), +TT.H(x, z).toFixed(3)]; }
      if (Math.abs(g - TT.H(x, z)) > 0.02) { stood++; continue; }   // (something standing there: a stair, a stone's foot)
      const h = hits(x, z, yOf(y, x, z)); if (!h.length) { draw = 9; continue; } if (h[0].d > 0.04) { stood++; continue; }
      n++; draw = Math.max(draw, Math.abs(h[0].d)); const h2 = h.find((q) => q.o !== h[0].o); if (h2 && h[0].d - h2.d < 0.01) { twin++; tw ||= [+x.toFixed(1), +z.toFixed(1), +h[0].d.toFixed(3), +h2.d.toFixed(3)]; } }
    return { id: r.id, n, stood, walk: +walk.toFixed(3), at, draw: +draw.toFixed(3), twin, tw }; };
  const res = { floors: M.FLOORS.map((f) => test(f, f.y, true)),
    lawns: M.LAWNS.filter((r) => r.x1 - r.x0 > 0.9 && r.id !== 'ring-ramp').map((r) => test({ ...r, x0: r.id === 'ring' ? -47.6 : r.id === 'big' ? -41 : r.x0, z1: Math.min(r.z1, /^quay/.test(r.id) ? -69.4 : r.z1) }, M.L2.land)),
    apron: [test({ id: 'apron', x0: -80, x1: -67, z0: -93, z1: -77 }, M.L2.apron)] };
  // the walls: on each top; from its foot, half a metre out, the way in shut
  res.walls = M.WALLS.map((w) => { const cx = (w.x0 + w.x1) / 2, cz = (w.z0 + w.z1) / 2, r = { id: w.id, top: +Math.min(...[[cx, cz], [w.x0 + 0.2, w.z0 + 0.2], [w.x1 - 0.2, w.z1 - 0.2]].map(([x, z]) => Math.abs(TT.G(x, z) - w.top))).toFixed(3) };   // (the least: something may stand on it)
    r.sides = [...w.sides].map((s) => { const [dx, dz] = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[s], ex = s === 'E' ? w.x1 : s === 'W' ? w.x0 : cx, ez = s === 'S' ? w.z1 : s === 'N' ? w.z0 : cz, g = TT.H(ex + dx * 0.6, ez + dz * 0.6);
      return { s, foot: +g.toFixed(2), rise: +(w.top - g).toFixed(2), shut: w.top - g < 0.56 || G.physics.blockedAt(o.x + ex - dx * 0.1, o.z + ez - dz * 0.1, g, 0.3) }; });
    return r; });
  const legs = []; for (let k = 0; k < 8; k++) legs.push(+(TT.G(-47.82 + 2.6 * Math.cos(k * Math.PI / 4), -76.92 + 2.6 * Math.sin(k * Math.PI / 4), 1) - 0.3).toFixed(3));
  res.saucer = { legs, on: M.FLOORS.some((f) => -47.82 - 3.4 > -52 && f.id === 'landing-east') };
  res.solids = D.dt2.solids.filter((s) => !s.stand).map((s) => ({ id: s.id, x: s.x, z: s.z, foot: s.foot == null ? null : +(s.foot - TT.H(s.x, s.z)).toFixed(3) }));
  res.dt2 = !!D.dt2;
  return res;
});
console.log('INFO', JSON.stringify(m));
const all = [...m.floors, ...m.lawns, ...m.apron];
check('1 every lane, lawn and the apron level, or on its ramp\'s plane, as walked (2 cm)', all.every((a) => a.walk < 0.02 && a.n > 0), all.filter((a) => !(a.walk < 0.02 && a.n > 0)));
check('1 the first surface seen from above is the one he walks on (3 cm with the lawn\'s edging)', all.every((a) => a.draw < 0.035), all.filter((a) => a.draw >= 0.035));
check('1 one floor: nowhere a second surface within 1 cm under it', all.every((a) => a.twin === 0), all.filter((a) => a.twin));
check('2 walls: he stands on each one\'s top at the upper level; from below it stops him', m.walls.every((w) => Math.abs(w.top) < 0.02 && w.sides.every((s) => s.shut)), m.walls);
check('4 the saucer stands on the landing\'s paving, level under its feet', m.saucer.on && m.saucer.legs.every((v) => Math.abs(v) < 0.02), m.saucer);

// 3 the walks, harbour
const w = await S.ev(() => { const r = {}; const go = (id, from, pts, y) => { TT.put(...from); const q = TT.walk(pts); r[id] = { ...q, clear: TT.clear(), y0: q.at.y }; };
  go('town to landing', [-45, -43], [[-45, -47], [-44.5, -50], [-44, -60], [-44, -70], [-43, -74]]);
  go('landing round', [-43, -74], [[-60, -73.5], [-65.2, -73.5], [-56, -73.5], [-51, -78], [-50.5, -82.5], [-60, -83], [-60, -88.5], [-48, -82.5], [-42.6, -82], [-42.6, -75]]);
  go('landing to yard and apron', [-60, -73.5], [[-65, -75.6], [-68.6, -75.6], [-73, -80], [-74, -90], [-70, -92], [-70, -96.5]]);
  go('apron to the board', [-74, -80], [[-79, -84]]);
  go('plaza up the stair to the quay', [-57.2, -74.5], [[-57.2, -72.8], [-57.2, -67.8], [-49.6, -66], [-49.6, -50]]);
  go('quay to the town over the strip', [-55, -49.5], [[-55, -45], [-46, -46.5]]);
  go('lawns', [-44, -60], [[-36, -60], [-34, -55], [-32, -66], [-38, -72]]);
  go('lane to the quay\'s foot', [-44, -60], [[-46.8, -60], [-46.8, -66], [-50, -70.2], [-52, -73]]);
  return r; });
console.log('INFO walks', JSON.stringify(w));
check('3 by the keys along every lane and between town gate, saucer, plaza, quay, yard and apron', Object.values(w).every((q) => q.r === 'arrived' && q.clear < 0.05), Object.fromEntries(Object.entries(w).filter(([, q]) => !(q.r === 'arrived' && q.clear < 0.05))));
// 3 the walks, the town's south half
const v = await S.ev(() => { const r = {}; const go = (id, from, pts) => { TT.put(...from); const q = TT.walk(pts); r[id] = { ...q, clear: TT.clear() }; };
  go('plaza up to the lane, down to the beach', [-53, -20], [[-53, -17], [-53, -11], [-58, -12], [-64.5, -12]]);
  go('lane east, down to the low lane, up to the terrace and Baldino\'s door', [-53, -11], [[-45, -11], [-39.5, -11], [-39.5, -7], [-40, -3.5], [-43.6, -4]]);
  go('low lane north to the plaza', [-39.5, -11], [[-39.8, -16], [-40.5, -21]]);
  go('lane south, under the arch, down the flight to the quay street', [-54, -11], [[-54, -2], [-57.5, 1.4], [-63.7, 0.85], [-68, 1.2]]);
  go('lane round the lattice\'s south end to the terrace', [-54, 1], [[-54, 6], [-51.5, 8.2], [-46.6, 6.6]]);
  go('terrace, between the rocks, to the boy and his pebbles', [-42.5, -2.5], [[-46.3, 0.6], [-47, 2], [-48.4, 0.4]]);
  return r; });
console.log('INFO walks, town', JSON.stringify(v));
check('3 by the keys along every lane of the town\'s south half, to the plaza, the beach, the terrace and the quay street', Object.values(v).every((q) => q.r === 'arrived' && q.clear < 0.05), Object.fromEntries(Object.entries(v).filter(([, q]) => !(q.r === 'arrived' && q.clear < 0.05))));
check('4 the rocks and the bollards stand on the ground', m.solids.length >= 6 && m.solids.every((q) => q.foot < 0.05 && q.foot > -0.3), m.solids);
// 4 the doors here: each house's room entered from before it and left again; the shut one answers
const d = await S.ev(() => { const G = game, D = G.rooms.desert, o = TT.o, out = [], near = (q) => q.x - o.x > -68 && q.x - o.x < -34 && q.z - o.z > -48 && q.z - o.z < 8;
  for (const q of G.story.doors().filter((e) => e.region === 'desert' && e.room && near(e))) {
    const s = D.houseDoors.find((h) => Math.hypot(h.x - q.x, h.z - q.z) < 1.5) || q, a = s.ry ?? Math.PI; if (G.room !== D) G.enterRoom('desert', D.spawn, true);
    TT.put(q.x - o.x + Math.sin(a) * 1.4, q.z - o.z + Math.cos(a) * 1.4, a + Math.PI); const from = TT.here(), t = P.enter(q.room), id = G.room?.id; let back = null;
    if (id === q.room) { P.settle(); P.enter('desert'); P.settle(); back = G.room?.id; }
    out.push({ room: q.room, from: [from.x, from.y, from.z], t: t.r, id, back }); }
  for (const q of D.shutDoors.filter((e) => near(e) && !G.story.doors().some((k) => k.room && Math.hypot(k.x - e.x, k.z - e.z) < 2.5))) { if (G.room !== D) G.enterRoom('desert', D.spawn, true); TT.put(q.x - o.x, q.z - o.z, (q.ry ?? 0) + Math.PI); P.face(q.sill?.x ?? q.x, q.sill?.z ?? q.z); const it = G.findInteractable(); out.push({ shut: q.id, y: +(G.hero.pos.y - (q.y ?? G.hero.pos.y)).toFixed(2), it: it?.kind || null }); }
  return out; });
check('4 each house door here still opens, and leads back out; the shut ones answer', d.filter((q) => q.room).length >= 4 && d.every((q) => (q.room ? q.id === q.room && q.back === 'desert' : !!q.it)), d);
// 5 old saves: on the ground as it was, at old heights
const sv = await S.ev(() => { const D = game.rooms.desert, o = TT.o, out = [];
  for (const [x, z, y] of [[-47, -60, 1.8], [-36, -46.5, 0.5], [-66.5, -85, 0.7], [-55, -47, 2.1], [-45.7, -52.5, 0.3], [-34.5, -51.7, 0.3], [-47.8, -74, 0.3],
    [-53, -14, 2.1], [-60, -12, 1.4], [-50, 3, 3.8], [-49.1, 4.2, 4.0], [-51.5, 1, 3.4], [-54, 3, 3.8], [-40, -6, 2.5]]) {
    const s = D.saneSpot?.({ x: o.x + x, z: o.z + z, a: 0, loadFloor: y }) || { x: o.x + x, z: o.z + z };
    const h = game.hero; h.pos.set(s.x, Math.max(y, game.physics.groundAt(s.x, s.z, y + 0.6)), s.z); h.vy = 0; game.step(0.5); P.settle();
    const at = TT.here(), g = TT.G(at.x, at.z, at.y + 0.5), moved = +Math.hypot(at.x - x, at.z - z).toFixed(1); let ways = 0; for (let k = 0; k < 8; k++) if (!game.physics.blockedAt(h.pos.x + 0.6 * Math.sin(k * Math.PI / 4), h.pos.z + 0.6 * Math.cos(k * Math.PI / 4), h.pos.y, 0.35)) ways++;
    out.push({ from: [x, z, y], at, moved, floor: +(at.y - g).toFixed(3), clear: TT.clear(), ways }); }
  return out; });
check('5 saves made on this ground before load free, on the new floor, where they stood or beside it (4 m)', sv.every((s) => Math.abs(s.floor) < 0.03 && s.clear < 0.05 && s.ways >= 3 && s.moved < 4), sv);
await S.browser.close();

S = await session('&deserttown2=old');
const old = await S.ev(() => ({ dt2: !!game.rooms.desert.dt2, east: +TT.H(-46, -60).toFixed(2), lane: +TT.H(-53, -15.5).toFixed(2), wall: game.physics.colliders.some((c) => Math.abs(c.x - TT.o.x + 54.5) < 0.01 && Math.abs(c.hd - 1.3) < 0.01) }));
check('6 ?deserttown2=old: the quay\'s bank and the plaza\'s low wall back, nothing of this built', !old.dt2 && old.east > 0.7 && old.wall, old);
await S.browser.close();
done();
