// DOORS-2412 (registry row 502, src/game/doorscit2412.js): the Citadel's twelve redrawn ways, walked by the keys (the
// player harness). Each way from about 2.6 m before it (or from where he arrives, where the level ground ends sooner): in, on the next place's floor and still there a second later, out
// again by the same way, on the ground he came from; then the same once more (the place built already).
//   A  from the island: the tent, the hostel's back way, the spider cave, the tavern, the pump house, both doors of the
//      spaceport, the Water Office, the fort's passage
//   B  from inside: the sewer to the treasure room (its gate raised) and up the stair to the tent, the globe's room
// SERVE=1 answers this checkout. ONLY=A or B. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), ONLY = (process.env.ONLY || 'A,B').split(',');
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine'); await menu(page, 'new');
await ev(() => {
  P.settle(); const G = game, S = G.story; G.testFreeze = true; G.settings.controls = 'classic';
  const ci = S.chapters.findIndex((c) => c.key === 'evacuation');
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'evacuation', kc_door_fort: true, sw_valve: true, sw_gdoor: true, sw_trap: true }); S.index = ci; G.hero.hasBall = true; S.refreshCast?.(); P.settle();
  window.here = () => { const h = G.hero, y = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1); return { room: G.room?.id || 'citadel', at: [+h.pos.x.toFixed(1), +h.pos.z.toFixed(1)], on: Math.abs(h.pos.y - y) < 0.6 && !G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y + 0.3, 0.25) }; };
  // (someone speaks to him on the way: heard out, then on)
  window.walk = (e) => { let r; for (let n = 0; n < 5; n++) { r = P.through(e.x, e.z).r; if (r !== 'state:dialog') break; P.settle(); } P.settle(); return r; };
  window.wait = () => { for (let n = 0; n < 60; n++) G.step(1 / 60); P.settle(); };
  // (walked in good health, in play: a fall or a blow on the way is a failure of its own, not only the one that ends the game)
  window.well = () => ({ state: G.state, hp: G.hero.hp });
  window.near = (l, x, z) => l.sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0];
});
const good = (o, room, to) => !!o.a && [o.a, o.b].every((t) => t.in.room === to && t.in.on && t.stays && t.out.room === room && t.out.on);
if (ONLY.includes('A')) for (const [name, room, k] of [['C1 the tent', 'wtent', 0], ['C2 the hostel\'s back way', 'asylum', 'back'], ['C3 C4 the spider cave', 'spidercave', 0], ['C5 the fort\'s passage', 'kc_tunnel', 0], ['C9 the Water Office', 'office', 0], ['C10 the tavern', 'tavern', 0], ['C11 the pump house', 'pumproom', 0], ['C12 the spaceport from the footbridge', 'terminal', 0], ['C12 the spaceport from the deck', 'terminal', 1]]) {
  const r = await ev(([room, k]) => { const G = game, S = G.story, R = G.regions.ensure(room, 'doorswalk') || G.rooms[room], o = {};
    const outs = R.exits.map((e) => ({ e, q: e.to && S.exitTo(e.to) })).filter((x) => x.q && Number.isFinite(x.q.x) && (x.q.region || 'citadel') === 'citadel');
    let ds = S.doors().filter((d) => d.room === room && (d.region || 'citadel') === 'citadel');
    if (k === 'back') { const q = outs.find((x) => x.e.to === 'asylum-out').q; ds = [near(ds, q.x, q.z)]; }
    const d = ds[k === 'back' ? 0 : k]; if (!d) return { none: S.doors().filter((x) => (x.region || 'citadel') === 'citadel').map((x) => x.room) };
    const q = outs.map((x) => x.q).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0], m = Math.hypot(q.x - d.x, q.z - d.z) || 1;
    // (on the arrival spot's own level, the ground round it too: 2.6 m before the fort's passage is past the cliff's edge. Set
    //  down there he fell, was put back on that same spot, his last safe one, and fell again until the game was over: DOORS-2512)
    const y0 = G.physics.groundAt(q.x, q.z, 99), level = (x, z) => Math.abs(G.physics.groundAt(x, z, y0 + 1) - y0) < 0.6;
    const far = [2.6, 2.2, 1.9].map((t) => ({ x: d.x + (q.x - d.x) / m * t, z: d.z + (q.z - d.z) / m * t })).find((p) => [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4]].every(([x, z]) => level(p.x + x, p.z + z)) && !G.physics.blockedAt(p.x, p.z, G.physics.groundAt(p.x, p.z, y0 + 1) + 0.3, 0.3)) || q;
    if (G.room) G.exitRoom(far, true, true); else { G.hero.pos.set(far.x, G.physics.groundAt(far.x, far.z, 99), far.z); } G.step(0.3); P.settle(); o.from = here(); o.well = [well()];
    for (const t of ['a', 'b']) { const w = o[t] = {}; w.r = walk(d); w.in = here(); wait(); w.stays = here().room === w.in.room; if (w.in.room !== room) return o;
      const e = near((G.room.exits || []).filter((x) => x.to), G.hero.pos.x, G.hero.pos.z); w.r2 = walk(e); w.out = here(); w.off = +Math.hypot(w.out.at[0] - d.x, w.out.at[1] - d.z).toFixed(1); wait(); o.well.push(well()); }
    return o; }, [room, k]);
  check(`${name}: in and out by the keys, twice, unhurt`, good(r, 'citadel', room) && r.well.every((w) => w.state === 'play' && w.hp >= r.well[0].hp), r);
}
if (ONLY.includes('B')) for (const [name, room, to] of [['C7 the sewer to the treasure room', 'sewer', 'sewervault'], ['C7 the sewer\'s stair to the tent', 'sewer', 'wtent'], ['C8 the globe\'s room and back', 'sewer', 'sewerglobe']]) {
  const r = await ev(([room, to]) => { const G = game, o = {}; for (const id of [room, to]) G.regions.ensure(id, 'doorswalk'); G.story.regionBuilt?.([room, to]); G.story.sewers?.applyRooms?.();
    if (G.room?.id !== room) G.enterRoom(room, (R) => R.entries?.[to] || R.spawn, true, true); G.step(0.3); P.settle(); o.from = here();
    for (const t of ['a', 'b']) { const w = o[t] = {}, e = G.room.exits.find((x) => x.room === to); if (!e) return { none: G.room.exits.map((x) => x.room || x.to) };
      w.r = walk(e); w.in = here(); wait(); w.stays = here().room === w.in.room; if (w.in.room !== to) return o;
      const b = near(G.room.exits.filter((x) => x.room === room), G.hero.pos.x, G.hero.pos.z); if (!b) return { ...o, noback: G.room.exits.map((x) => x.room || x.to) }; w.r2 = walk(b); w.out = here(); wait(); }
    return o; }, [room, to]);
  check(`${name}: through and back by the keys, twice`, good(r, room, to), r);
}
await browser.close();
done();
