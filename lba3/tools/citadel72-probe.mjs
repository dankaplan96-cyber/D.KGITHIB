// CITADEL-72 pre-flight probe (not a suite; the one suite run is tests/interior-life.mjs with QUERY=citadel72=new).
// Automated runtime only (SwiftShader). With ?citadel72=new, chapter 2 (the water back), for each changed room and the
// school: in by its house's door (INPUT, P.enter), the spawn on the floor and facing in, its people on the floor and off
// the furniture (as interior-life's audit) after 20 s of rounds, the school's people answer a talk (INPUT), out by the
// door (INPUT) to before the house, in again. Then: a save made inside the school, Continue with the switch OFF (the
// room loads and he walks out; the 'stone' door is shut again, its old line), and Continue with it ON.
//   SERVE=1 node tools/citadel72-probe.mjs
import { launch, open, menu, quitAndKeep } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
let { browser, context, page } = await launch({ width: 960, height: 540 });
page.setDefaultTimeout(0);
const errs = []; const watch = (p) => { p.on('pageerror', (e) => errs.push('pageerror ' + e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/favicon/.test(m.text())) errs.push('console ' + m.text()); }); };
watch(page);
await open(page, '?nocine&citadel72=new'); await menu(page, 'new');
const out = await page.evaluate(async () => {
  const G = game, PH = G.physics, res = {};
  const f = G.flags; P.settle(); Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'project', c1_water: true }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'project'); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2);
  const RL = await import('/src/game/roomlife.js');
  const audit = (room) => {
    const R = G.regions.built(room), c = R.center, floors = (RL.ROOMS[room]?.floors || []).map((q) => ({ x0: q.x0 + c.x, x1: q.x1 + c.x, z0: q.z0 + c.z, z1: q.z1 + c.z, y: q.y })), bad = [];
    for (const r of (G.roomWalkers?.res || []).filter((q) => q.def.room === room && q.present && !q.away)) {
      const p = r.pos, st = r.st, seated = st === 'seated' || st === 'sitin' || st === 'sitout', s = r.stop;
      const fl = floors.find((q) => p.x >= q.x0 - 0.01 && p.x <= q.x1 + 0.01 && p.z >= q.z0 - 0.01 && p.z <= q.z1 + 0.01);
      if (!fl) bad.push(r.def.id + ' off the floor');
      const fy = fl?.y ?? p.y;
      for (const q of PH.near(p.x, p.z)) {
        if (!q.enabled || q.stair || q.top <= fy + 0.02) continue;
        if (seated && (q.top < 2.0 || (s?.seat && Math.hypot(q.x - s.seat.x, q.z - s.seat.z) < 1.2))) continue;
        if (PH._inside(q, p.x, p.z, seated ? 0.05 : 0.1) && q.bottom < p.y + 1.6 && q.top > p.y + 0.05) bad.push(`${r.def.id} in a collider at ${(q.x - c.x).toFixed(2)},${(q.z - c.z).toFixed(2)} (${st}, ${s?.id})`);
      }
    }
    return bad;
  };
  for (const room of ['tavern', 'bazoo', 'ticket', 'pharmacy', 'baggage', 'nellhouse', 'cschool']) {
    const o = (res[room] = {});
    if (G.room) { const e = G.room.exits.find((x) => !x.room); if (e) P.through(e.x, e.z); P.settle(); }
    const ex = G.story.exitTo(room + '-out'); G.exitRoom({ ...ex, a: ex.a + Math.PI }, true, true); G.step(0.3);
    o.enter = P.enter(room).r; o.in = G.room?.id;
    const R = G.room; if (!R || R.id !== room) continue;
    o.onFloor = G.onRoomFloor(R, G.hero.pos); o.spawnA = +G.hero.angle.toFixed(2);
    G.story.refreshCast(); for (let i = 0; i < 40; i++) G.step(0.5);
    o.people = (G.roomWalkers?.res || []).filter((q) => q.def.room === room && q.present && !q.away).map((q) => q.def.id);
    o.bad = audit(room);
    if (room === 'cschool') { o.talk = {}; for (const id of o.people) { const r = P.talk(id); o.talk[id] = r.r; if (G.state === 'shop') { P.tap('Escape', 0.1); P.settle(); } } }
    const e = G.room.exits.find((x) => !x.room); const t = P.through(e.x, e.z); P.settle();
    const hs = G.world.houses.find((h) => h.id === G.story.doors().find((d) => d.room === room)?.house);
    o.out = { r: t.r, room: G.room?.id ?? 'citadel', fromDoor: hs ? +Math.hypot(G.hero.pos.x - hs.door.x, G.hero.pos.z - hs.door.z).toFixed(2) : null };
    o.again = P.enter(room).r;
  }
  // the 'stone' house's outside: its bell and slate built, and no locked prompt at its open door
  { const g = G.world.root.getObjectByName('cschool outside'); res.outside = { dressed: !!g, children: g?.children.length ?? 0 }; }
  // a save inside the school, by the door's spawn
  if (G.room?.id !== 'cschool') { const ex = G.story.exitTo('cschool-out'); G.exitRoom({ ...ex, a: ex.a + Math.PI }, true, true); G.step(0.3); P.enter('cschool'); }
  for (let i = 0; i < 6; i++) G.step(0.5);
  res.saveRoom = G.room?.id; G.save(false);
  return res;
});
console.log(JSON.stringify(out, null, 1));
const keep = path.join(os.tmpdir(), 'c72-save-' + process.pid + '.json');
await quitAndKeep(page, context, keep);
await browser.close();
for (const flag of ['', '&citadel72=new']) {
  ({ browser, context, page } = await launch({ width: 960, height: 540, storageState: keep }));
  page.setDefaultTimeout(0); watch(page);
  await open(page, '?nocine' + flag); await menu(page, 'continue');
  const re = await page.evaluate(async () => {
    const G = game, o = {}; for (let i = 0; i < 60 && G.trans; i++) G.step(0.1);
    G.story.refreshCast(); for (let i = 0; i < 10; i++) G.step(0.5);
    o.room = G.room?.id ?? 'citadel'; o.onFloor = G.room ? G.onRoomFloor(G.room, G.hero.pos) : null;
    o.people = (G.roomWalkers?.res || []).filter((q) => q.def.room === 'cschool' && q.present && !q.away).map((q) => q.def.id);
    const e = G.room?.exits.find((x) => !x.room); if (e) { P.through(e.x, e.z); P.settle(); }
    const h = G.world.houses.find((x) => x.id === 'stone');
    o.out = G.room?.id ?? 'citadel'; o.fromDoor = +Math.hypot(G.hero.pos.x - h.door.x, G.hero.pos.z - h.door.z).toFixed(2);
    // stand before the door, facing it: what is offered
    const d = 1.1, x = h.door.x + Math.sin(h.ry) * d, z = h.door.z + Math.cos(h.ry) * d;
    G.hero.pos.set(x, G.physics.groundAt(x, z), z); G.hero.angle = h.ry + Math.PI; G.step(0.1);
    o.offered = G.findInteractable?.()?.kind ?? null;
    return o;
  });
  console.log('continue' + (flag ? ' (switch on)' : ' (switch off)'), JSON.stringify(re));
  await browser.close();
}
try { fs.unlinkSync(keep); } catch { /* gone */ }
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 8)));
