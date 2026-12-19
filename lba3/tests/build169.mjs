// BUILD-169 (docs/lba-maturity/BUILD-169.md): the buildings fixed so they stand in a logical way, short checks.
//  - Mosquibee's two HONEY cells: each door reached by walking up its new flight from the hive terrace below
//  - Otringal's arched door at (1849.6, 1785.3): the 3 m before it clear of the planters (and of the crate their giver
//    would set there without them), walked to from the lane
//  - Otringal's door at (1853.8, 1854.8): nothing over the doorway's front lower than the door's head (the slab's
//    door-side half taken back); the slab still stands where it rests on the slope
//  - the Citadel's passage north door: a parapet closes the landing's cliff side; the landing walked onto from the side
//  - every door of those places keeps its id, place, facing and destination; ?build169=old: the world as before
import { fileURLToPath } from 'node:url';
import { launch, open, menu, checker } from './lib/boot.mjs';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const run = async (q) => {
  const { browser, page } = await launch();
  await open(page, '?nocine' + q); await menu(page, 'new');
  await page.addScriptTag({ path: HARNESS });
  const r = await page.evaluate(() => {
    const G = game, PH = G.physics, f = G.flags;
    for (let i = 0; i < 200 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
    Object.assign(f, { prologueDone: true, intro: true });
    G.regions.ensureAll('test'); G.step(0.1);
    const r2 = (v) => Math.round(v * 100) / 100;
    const settle = () => { for (let i = 0; i < 60 && (G.state !== 'play' || G.trans); i++) { G.input.taps.add('KeyE'); G.step(0.1); } };
    const enter = (id, x, z) => {
      for (let k = 0; k < 3 && (G.room?.id || 'citadel') !== id; k++) {   // (a line or a transition under way: settled, then again)
        settle(); if (id === 'citadel') G.exitRoom({ x, z, a: 0 }, true, true); else G.enterRoom(id, { x, z, a: 0 }, true, true);
        for (let i = 0; i < 10; i++) G.step(0.1); settle();
      }
    };
    const put = (x, z, y = 40) => { const h = G.hero; h.pos.set(x, PH.groundAt(x, z, y), z); h.vel?.set?.(0, 0, 0); G.step(0.1); };
    const walk = (x, z, y) => { P.go(x, z, { tol: 0.35, maxT: 90 }); const h = G.hero.pos; return { d: r2(Math.hypot(h.x - x, h.z - z)), dy: r2(h.y - y), room: G.room?.id || 'citadel' }; };
    const doors = (id) => {
      const R = G.rooms[id] || G.world, live = (G.story.doors?.() || []).filter((d) => d.region === id || (id === 'citadel' && !d.region)).map((d) => [r2(d.x), r2(d.z), d.room]).sort();
      return { live: JSON.stringify(live), shut: JSON.stringify((R.shutDoors || []).map((d) => [d.id, r2(d.x), r2(d.z), r2(d.ry)]).sort()) };
    };
    const out = {};
    // Mosquibee: each HONEY cell's door from the terrace at the foot of its flight
    enter('isle_mosquibee', 2598, 1822);
    out.mosqDoors = doors('isle_mosquibee');
    out.honey = ['mosquibee-37-38', 'mosquibee-32-26'].map((id) => {
      const d = G.rooms.isle_mosquibee.shutDoors.find((q) => q.id === id), fx = Math.sin(d.ry), fz = Math.cos(d.ry);
      const tx = d.x, tz = d.z;   // (the door's spot, 0.8 m before its sill)
      put(d.x + fx * 10, d.z + fz * 10, 20); const foot = r2(G.hero.pos.y);
      return { id, foot, sill: r2(d.y), ...walk(tx, tz, d.y) };
    });
    // Otringal: the arched door's front and the slab's door
    enter('isle_otringal', 1851.5, 1781.8);
    out.otrDoors = doors('isle_otringal');
    { const x0 = 1849.6, z0 = 1785.34; let blk = 0; for (let v = 0.5; v <= 2.76; v += 0.25) for (const u of [-0.8, 0, 0.8]) { const x = x0 + v, z = z0 + u, g = PH.groundAt(x, z, 6); if (PH.blockedAt(x, z, g + 0.5, 0.15) || g > 2.9) blk++; } out.m55blk = blk; }
    { const g = (G.rooms.isle_otringal.givers || []).find((v) => v.id === 'otringal-c3'); out.c3 = g && { kind: g.kind, d: r2(Math.hypot(g.x - 1849.6, g.z - 1785.34)) }; }
    put(1851.5, 1781.8, 6); out.m55walk = walk(1850.8, 1785.34, 2.34);
    { const hd = (x, z) => r2(PH.groundAt(x, z, 2.96 + 2.4)); out.m49 = { front: [hd(1855.2, 1854.4), hd(1856.4, 1854.3), hd(1857.6, 1854.2)], slab: hd(1856.45, 1853.1) }; }
    // the Citadel: the passage's north door
    enter('citadel', -21, -84.5);
    out.citDoors = doors('citadel');
    { const d = G.world.shutDoors.find((q) => q.id === 'passageN'), y = d.y;
      out.pn = { y: r2(y), parapet: [-1, 0, 1].map((u) => PH.blockedAt(-25.9 + u, -84.6 - 1.3, y, 0.1)), stepFloor: r2(PH.groundAt(-25.9, -84.6 - 1.65, y - 0.1) - y) };
      put(-31, -85.5, y + 4); out.pn.from = r2(G.hero.pos.y - y); out.pn.walk = walk(-25.9, -85.2, y); }   // (from the slope west of it, along the fort wall)
    return out;
  });
  await browser.close(); return r;
};
const a = await run('');
const o = await run('&build169=old');
for (const h of a.honey) check(`Mosquibee ${h.id}: walked up from the terrace (${h.foot} m) to the door (${h.sill} m)`, h.sill - h.foot > 4 && h.d < 0.6 && Math.abs(h.dy) < 0.2, h);
check('Mosquibee: before, neither HONEY door could be walked to from the terrace', o.honey.every((h) => h.d > 0.6 || Math.abs(h.dy) > 0.3), o.honey);
check('Otringal arched door: 0.5-2.75 m before it (to the terrace\'s slope) clear (no planter, no crate), walked to from the lane; its giver still the planters', a.m55blk === 0 && a.m55walk.d < 0.6 && a.c3?.kind === 'piece' && a.c3.d > 4, { blk: a.m55blk, walk: a.m55walk, c3: a.c3, old: o.m55blk });
check('Otringal slab door: nothing over the doorway\'s front under the door head; the slab where the slope holds it', a.m49.front.every((v) => v < 3.3) && a.m49.slab > 4.6, { now: a.m49, old: o.m49 });
check('passage north door: parapet across the landing\'s cliff side, no step off it, landing walked onto from the side', a.pn.parapet.every(Boolean) && a.pn.stepFloor < -0.5 && a.pn.walk.d < 0.6 && Math.abs(a.pn.walk.dy) < 0.2, { now: a.pn, old: o.pn });
for (const k of ['mosqDoors', 'otrDoors', 'citDoors']) check(`${k}: every door keeps its id, place, facing and destination`, a[k].live === o[k].live && a[k].shut === o[k].shut && a[k].shut.length > 2, { live: a[k].live.length, shut: a[k].shut.length });
check('?build169=old: the old state (planters before the door, slab over it, step and no parapet)', o.m55blk > 0 && o.m49.front.some((v) => v > 4.5) && !o.pn.parapet.some(Boolean), { m55: o.m55blk, m49: o.m49, pn: o.pn });
done();
