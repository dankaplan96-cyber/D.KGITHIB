// DOORS-2312 (src/game/doors2312.js; ?doors=old: the doorways as they were): the Temple of Bù's redrawn ways still are
// ways. Short, by the keys (the player harness walks him):
//   1  each way: from about 3 m before it he walks through, stands on the next room's floor 1 s, turns and walks back out,
//      and lands in the room he came from, on its floor
//   2  the steel doors opened while he stands there: the leaves go down over about 0.9 s, the way stays shut until they
//      are nearly down, then he walks through; opened when he is not there, or from a save: open at once
//   3  every way's exit and arrival is where ?doors=old has it (the floor itself was compared point by point in node,
//      DOORS-2312.md)
// SERVE=1 answers this checkout. ONLY=1,2,3 runs some parts, WAY='T0[78]' some of the ways. Automated runtime only (SwiftShader).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), ONLY = (process.env.ONLY || '1,2,3').split(',');
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const ROOMS = ['buhall', 'butemple', 'bu_ship', 'bu_craft', 'bu_well', 'bu_cata', 'bu_old'];
const boot = async (q = '') => {
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev((ids) => { const G = game; G.testFreeze = true; P.settle(); for (const id of ['desert', ...ids]) G.regions?.ensure?.(id, 'test'); G.story.bu?.apply?.();
    window.D = {
      cell: (id, x, z) => { const T = G.rooms[id].t161, a = T.cell(0, 0), b = T.cell(1, 1), C = b.x - a.x; return [+((x - a.x) / C + 0.5).toFixed(2), +((z - a.z) / C + 0.5).toFixed(2)]; },
      at: (id, i, j) => { const T = G.rooms[id].t161, a = T.cell(0, 0), b = T.cell(1, 1), C = b.x - a.x; return { x: a.x + (i - 0.5) * C, z: a.z + (j - 0.5) * C }; },
      // on the floor of the room he is in (a region outdoors has no floor list: on its ground)
      here: () => { const h = G.hero, R = G.room, y = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1); return { room: R?.id || 'citadel', on: Math.abs(h.pos.y - y) < 0.6 && !G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y + 0.3, 0.25), cell: R?.t161 ? D.cell(R.id, h.pos.x, h.pos.z) : null }; },
      put: (id, i, j) => { const w = D.at(id, i, j); G.enterRoom(id, { x: w.x, z: w.z, a: 0 }, true, true); G.step(0.3); P.settle(); },
      exits: () => G.room.exits.map((e) => ({ to: e.room || e.to, x: e.x, z: e.z })),
    }; }, ROOMS);
};

// the ways: name, room, the exit's key, the cell he starts from, the room it leads to
const WAYS = [
  ['T03 the park\'s door', 'buhall', 'bu161-park', [4.5, 57.5], 'desert'], ['T04 the ridge door', 'buhall', 'bu70-out', [57.5, 4.5], 'desert'],
  ['T05 the stair down', 'buhall', 'butemple', [21.5, 20.5], 'butemple'], ['T06 the dig\'s cut', 'butemple', 'bu-out', [6.5, 4.5], 'desert'],
  ['T07 the stair up', 'butemple', 'buhall', [61.0, 1.6], 'buhall'], ['T08 the court\'s stair', 'butemple', 'bu_old', [40.5, 51.5], 'bu_old'],
  ['T09 the steel doors from the lower hall', 'butemple', 'bu_ship', [22.5, 30.5], 'bu_ship'], ['T13 the steel doors from the ship hall', 'bu_ship', 'butemple', [39.5, 33.0], 'butemple'],
  ['T17 the craft\'s way out', 'bu_craft', 'bu_ship', [11.0, 17.5], 'bu_ship'], ['T20 the catacombs\' west door', 'bu_cata', 'butemple', [3.5, 9.0], 'butemple'],
  ['T21 the catacombs\' east door', 'bu_cata', 'bu_old', [36.5, 9.0], 'bu_old'], ['T25 the old room\'s west door', 'bu_old', 'bu_cata', [3.5, 8.0], 'bu_cata'],
  ['T26 the old room\'s stair up', 'bu_old', 'butemple', [10.0, 3.6], 'butemple'],
];
if (ONLY.includes('1')) {
  await boot();
  for (const [name, room, key, c, to] of WAYS) {
    if (process.env.WAY && !new RegExp(process.env.WAY).test(name)) continue;
    const r = await ev(({ room, key, c }) => { const G = game, o = {}; D.put(room, ...c); o.from = D.here();
      // (someone speaks to him on the way, the tour's old room: heard out, then on)
      const walk = (e) => { let r; for (let n = 0; n < 4; n++) { r = P.through(e.x, e.z).r; if (r !== 'state:dialog') break; o.heard = (o.heard || 0) + 1; P.settle(); } return r; };
      const e = D.exits().find((x) => x.to === key); if (!e) return { r: 'no exit ' + key, has: D.exits().map((x) => x.to) };
      o.in = walk(e); P.settle(); o.there = D.here(); for (let n = 0; n < 60; n++) G.step(1 / 60); P.settle(); o.stays = (G.room?.id || 'citadel') === o.there.room;
      // back: the way in the other room nearest to where he stands that leads to where he came from (a door outdoors: the story's own)
      const h = G.hero.pos, near = (l) => l.sort((a, b) => Math.hypot(a.x - h.x, a.z - h.z) - Math.hypot(b.x - h.x, b.z - h.z))[0];
      const b = near([...(G.room?.exits || []).filter((x) => x.room === room), ...G.story.doors().filter((d) => d.room === room && (d.region || 'citadel') === (G.room?.id || 'citadel'))]);
      if (!b) return { ...o, back: 'no way back listed' };
      o.out = walk(b); P.settle(); o.back = D.here(); return o; }, { room, key, c });
    check(`1 ${name}: in and back by the keys`, r.there?.room === to && r.there.on && r.stays && r.back?.room === room && r.back.on, r);
  }
}

if (ONLY.includes('2')) {
  await boot();
  for (const [room, c, to] of [['butemple', [22.5, 30.5], 'bu_ship'], ['bu_ship', [39.5, 33.0], 'butemple']]) {
    const r = await ev(({ room, c }) => { const G = game; D.put(room, ...c); const R = G.room, S = R.steel, y1 = S.g.position.y; const o = {};
      const bu = G.story.bu, f = G.flags; f.c4_seals3 = false; bu.apply(); for (let n = 0; n < 90; n++) G.step(1 / 60);
      o.shut = { solid: S.c.enabled, y: +(S.g.position.y - y1).toFixed(2), seen: S.g.visible }; const y0 = S.g.position.y;
      f.c4_seals3 = true; bu.apply(); let t = 0, free = null, down = null; const tr = [];
      for (; t < 3; t += 1 / 60) { G.step(1 / 60); if (free == null && !S.c.enabled) free = { t: +(t + 1 / 60).toFixed(2), sunk: +(y0 - S.g.position.y).toFixed(2) }; if (down == null && !S.g.visible) down = +(t + 1 / 60).toFixed(2); if (Math.round(t * 60) % 15 === 0 && t < 1.1) tr.push(+(y0 - S.g.position.y).toFixed(2)); }
      o.free = free; o.down = down; o.sunk = tr; const e = D.exits().find((x) => x.to === (room === 'butemple' ? 'bu_ship' : 'butemple')); o.r = P.through(e.x, e.z).r; P.settle(); o.there = D.here();
      return o; }, { room, c });
    check(`2 the steel doors of ${room}, opened before him: shut and solid, down in 0.8–1.1 s, open to him only once nearly down; then through`, r.shut.solid && r.shut.seen && r.down >= 0.8 && r.down <= 1.1 && r.free && r.free.t >= 0.6 && r.free.t <= r.down && r.free.sunk > 1.8 && r.there.room === to, r);
  }
  const r = await ev(() => { const G = game; D.put('buhall', 21.5, 20.5); const S = G.rooms.butemple.steel; G.flags.c4_seals3 = false; G.story.bu.apply(); const a = S.g.visible && S.c.enabled; G.flags.c4_seals3 = true; G.story.bu.apply(); return { shut: a, open: !S.g.visible && !S.c.enabled }; });
  check('2 opened while he is elsewhere, or read from a save: open at once', r.shut && r.open, r);
}

if (ONLY.includes('3')) {
  const read = () => ev((ids) => Object.fromEntries(ids.map((id) => { const R = game.rooms[id]; return [id, { ex: R.exits.map((e) => [e.room || e.to, ...D.cell(id, e.x, e.z), e.r]), en: Object.entries(R.entries || {}).map(([k, e]) => [k, ...D.cell(id, e.x, e.z), +(e.a ?? 0).toFixed(2)]) }]; })), ROOMS);
  await boot(); const a = await read(); await boot('&doors=old'); const b = await read();
  const off = ROOMS.filter((id) => JSON.stringify(a[id]) !== JSON.stringify(b[id]));
  check('3 every exit and arrival as ?doors=old has them', !off.length, { rooms: ROOMS.length, exits: ROOMS.reduce((n, id) => n + a[id].ex.length, 0), off });
}
await browser.close();
done();
