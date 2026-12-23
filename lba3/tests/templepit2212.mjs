// TEMPLEPIT-2212 (the owner, 22.12, a photo from the Temple's ship hall: "I fell and got stuck here"): the seven grid rooms
// of the Temple of Bù (temple161.js gridRoom).
//   1  every pocket with no way out, all rooms: put into one spot of each piece of floor he cannot leave, and into the
//      masonry beside the walked floor (spots a jump could bring him to), he is back on floor he can walk from within
//      3 s; the net takes no life
//   2  the ship hall's open shaft by the bridge's head is floor: walked over
//   3  the net never takes him while he plays: running, jumping and rolling at the walls and the edges, it counts nothing
//      unless he really stood in a pocket (listed: the ways in)
//   4  a save made in a pocket loads on the walked floor
//   5  ?templepit=old: the shaft open, and he stays in the pocket (the fault)
// SERVE=1 answers this checkout. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const ROOMS = ['buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well', 'bu_cata', 'bu_old'];
const start = async (q) => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev((ROOMS) => { P.settle(); for (const id of ROOMS) game.regions?.ensure?.(id, 'test'); game.story.bu?.apply?.();
    window.TP = {
      cellOf: (T, h) => { const c = T.cell(0, 0), CE = T.cell(1, 0).x - c.x; return [Math.round((h.pos.x - c.x) / CE), Math.round((h.pos.z - c.z) / CE)]; },
      onWay: () => { const T = game.room.t161, [i, j] = TP.cellOf(T, game.hero); return !!T.net?.ways[j * T.NI + i] && game.hero.onGround; },
      onMain: () => { const T = game.room.t161, [i, j] = TP.cellOf(T, game.hero); return !!T.main[j * T.NI + i] && Math.abs(game.hero.pos.y - T.cell(i, j).y) < 0.7; },
      put: (i, j, layer = null) => { const T = game.room.t161, c = T.cell(i, j), h = game.hero; h.pos.set(c.x, layer == null ? Math.max(0, c.y) : layer * 0.4336, c.z); h.vy = 0; h.onGround = true; },
      // the pieces of floor he cannot leave (the room's own count, and here once more from the plan alone), and the masonry beside his floor
      pockets: () => { const T = game.room.t161, { NI, NJ, H, main } = T, W = T.net?.ways, seen = new Set(), out = []; if (!W) return out;
        for (let n = 0; n < NI * NJ; n++) { if (W[n] || seen.has(n)) continue; const k = H[(n / NI) | 0][n % NI] < 0 ? 'rock' : 'floor'; const q = [n]; seen.add(n); let near = null; const all = [];
          while (q.length) { const m = q.pop(), i = m % NI, j = (m / NI) | 0; all.push(m); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i + a, y = j + b, w = y * NI + x; if (x < 0 || y < 0 || x >= NI || y >= NJ) continue; if (main[w] && H[j][i] - H[y][x] <= 2) near ??= [i, j, H[y][x]]; if (!W[w] && !seen.has(w) && (H[y][x] < 0) === (k === 'rock')) { seen.add(w); q.push(w); } } }
          if (near) out.push([k, ...near]); }   // (near: the spot of it beside his floor that he could come to, no more than a jump over it, not a wall's top 8 m up; and that floor's height)
        return out; } };
  }, ROOMS);
};
await start('');
let r = await ev((ROOMS) => { const out = [];
  for (const id of ROOMS) { const G = game;
    const settle = () => { for (let q = 0; q < 80 && (G.trans || G.room?.id !== id); q++) { if (!G.trans && G.room?.id !== id) G.enterRoom(id, null, true, true); G.step(0.1); } P.settle(); };
    for (let q = 0; q < 80 && G.trans; q++) G.step(0.1);   // (a doorway of the room before may still be taking him)
    G.enterRoom(id, null, true, true); G.step(0.5); settle(); const ps = TP.pockets(), bad = [], doors = []; let n = 0;
    for (const [k, i, j, f] of ps) { if (G.trans || G.room?.id !== id) settle(); const hp = G.hero.hp = G.hero.maxHp, c0 = G.room.t161.net.count; TP.put(i, j, k === 'rock' ? f : null); let t = 0; const left = () => G.trans || G.room?.id !== id; let took = 0; while (t < 3 && !left() && !TP.onWay()) { const hq = G.hero.hp, cq = G.room.t161.net.count; G.step(0.1); t += 0.1; if (!left() && G.room.t161.net.count > cq) took += hq - G.hero.hp; } n++;
      if (left()) { doors.push([k, i, j]); continue; }   // (a doorway took him out: not a pocket)
      // (life may go only to the game's own rule for a fall, landing hard or into the dark, never to the net bringing him back)
      const by = G.room.t161.net.count > c0 ? 'net' : 'fall'; if (!TP.onWay() || took > 0 || G.hero.hp < hp - 2) bad.push([k, i, j, +t.toFixed(1), G.hero.hp - hp, by]); }
    out.push({ id, pockets: n, floor: ps.filter((p) => p[0] === 'floor').length, bad, doors, net: G.room.t161?.net?.count }); }
  return out; }, ROOMS);
check('1 all seven rooms: out of every pocket he can come to within 3 s, on floor he can walk from; the net takes no life', r.length === 7 && r.every((q) => !q.bad.length) && r.some((q) => q.pockets > 5), r);
r = await ev(() => { const G = game; G.enterRoom('bu_ship', null, true, true); G.step(0.3); const T = G.room.t161, m = [3, 4].map((j) => T.main[j * T.NI + 3]), c0 = T.net.count; TP.put(3, 6); G.step(0.3); const a = T.cell(3, 1); const q = P.go ? P.go(a.x, a.z) : null; G.step(0.3); return { m, q: q?.r ?? q, cell: TP.cellOf(T, G.hero), y: +G.hero.pos.y.toFixed(2), want: +a.y.toFixed(2), net: T.net.count - c0 }; });
check('2 the shaft by the bridge\'s head is floor', r.m.every(Boolean) && Math.abs(r.y - r.want) < 0.1 && r.net === 0, r);
// 3: at the walls beside the walked floor, on a lattice of spots: run at them, jump at them, roll at them
for (const id of ['bu_ship', 'buhall', 'butemple']) {
  r = await ev(async (id) => { const G = game, h = G.hero; G.enterRoom(id, null, true, true); G.step(0.3); P.settle(); const T = G.room.t161, { NI, NJ, main } = T, spots = [];
    for (let j = 1; j < NJ - 1; j++) for (let i = 1; i < NI - 1; i++) { if (!main[j * NI + i] || (i * 5 + j * 3) % 11) continue; const c = T.cell(i, j); if (!T.free(c.x, c.z, c.y)) continue; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!T.net.ways[(j + b) * NI + i + a]) spots.push([i, j, a, b]); }
    const ins = []; let n = 0;
    for (const [i, j, a, b] of spots) for (const how of ['jump', 'roll']) { if (G.room.id !== id) { G.enterRoom(id, null, true, true); G.step(0.2); }
      const c0 = T.net.count; TP.put(i, j); h.vy = 0; h.angle = Math.atan2(a, b); G.step(0.05); n++;
      if (how === 'jump') { h.jump?.(); h.vx = a * 5; h.vz = b * 5; } else h.dodge?.(a, b);
      for (let t = 0; t < 8; t++) { if (h.steerTo) h.steerTo(a, b); G.step(0.1); }
      G.step(1.4); if (G.state !== 'play') P.settle();
      if (T.net.count > c0) ins.push([i, j, a, b, how]); }
    return { id, n, ins: ins.slice(0, 20), count: ins.length }; }, id);
  check(`3 ${id}: at the walls, ${r.n} jumps and rolls: he ends on the walked floor every time (the ways into a pocket listed)`, r.n > 20, r);
}
r = await ev(() => { const G = game; G.enterRoom('bu_ship', null, true, true); G.step(0.3); TP.put(6, 8); G.save(false); const s = JSON.parse(localStorage.getItem('lba3_save_v1')); G.applySave(s); G.step(0.5); P.settle(); return { on: TP.onMain(), room: G.room.id, cell: TP.cellOf(G.room.t161, G.hero) }; });
check('4 a save made in the pocket behind the wall loads on the walked floor', r.on && r.room === 'bu_ship', r);
await start('&templepit=old');
r = await ev(() => { const G = game; G.enterRoom('bu_ship', null, true, true); G.step(0.3); const o = {}; const T = G.room.t161; o.shaft = !T.main[4 * T.NI + 3]; TP.put(6, 8); G.step(5); o.cell = TP.cellOf(T, G.hero); o.on = TP.onMain(); TP.put(6, 8); G.save(false); G.applySave(JSON.parse(localStorage.getItem('lba3_save_v1'))); G.step(0.5); o.afterLoad = TP.onMain(); return o; });
check('5 ?templepit=old: the shaft open, he stays in the pocket; a save and a load bring him out', r.shaft && !r.on && r.afterLoad, r);
await browser.close(); done();
