// WORLD-167t (docs/lba-maturity/WORLD-167t.md): eight spots on Desert Island and Citadel finished where they stand. A
// short check, by reading the built islands and by the game's own movement where a way is meant:
//   A  Desert, chapter 4: the condenser hall's door shut behind its drift, the dig's state opens it (and back); its two
//      vents stand against its side walls; the door's spot reached from the stand. The mesa's drifts inside the top's
//      rim, on the concrete or the lid. Tali's court: a store door on each block's back, reached and read. Hesk's gear at
//      the yacht's camp stop, on the ground, off the yacht's lines; nothing left at the old berth. The rock behind the
//      School's mask stands; the School's door reached from the valley
//   B  Citadel: the glider's pine out from under its wing; the main's crossing frame on the depot's east fence, the way
//      through the gate walked; the asylum's hut clear of the fort's wall, its door's spot reached
//   C  ?world167=old: as before (the hall's old door, the gear at the old berth, the pine under the wing, no store doors)
// Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker();
const { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);

const CH4 = () => { const G = game; P.settle();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  G.enterRoom('desert', (R) => R.spawn, true); for (let i = 0; i < 80 && G.trans; i++) G.step(0.05); G.step(1); P.settle(); };
const HELP = () => {
  const G = game, S = (window.__w167 = { said: [] });
  if (!G.__w167say) { const say0 = G.say.bind(G); G.__w167say = true; G.say = (who, lines, ...r) => { S.said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...r); }; }
  window.w = {
    place: (x, z, a = 0) => { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, 60), z); h.angle = a; h.vy = 0; h.onGround = true; G.step(0.3); P.settle(); },
    go: (x, z, o = {}) => { const r = P.go(x, z, { tol: 0.7, maxT: 60, ...o }); P.settle(); return { r: r.r, at: [+G.hero.pos.x.toFixed(2), +G.hero.pos.z.toFixed(2)], d: +Math.hypot(G.hero.pos.x - x, G.hero.pos.z - z).toFixed(2) }; },
    col: (x, z, r = 0.15) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - x, c.z - z) < r).map((c) => ({ type: c.type, top: +(c.top ?? 0).toFixed(2), g: +G.physics.terrain.heightAt(c.x, c.z).toFixed(2) })),
  };
};
const boot = async (q) => { await open(page, '?nocine' + q); await menu(page, 'new'); await ev(CH4); await ev(HELP); };

// ============================================================ A: Desert Island
await boot('');
const a = await ev(async () => {
  const G = game, R = G.rooms.desert, o = (n) => R.group.getObjectByName(n), out = {};
  const M = await import('/src/game/world167t.js'), E = await import('/src/game/esmer202.js'), K = await import('/src/game/keshlife.js');
  // the hall: shut with its drift; dug, open; back
  out.hall0 = { shut: o('w167 hall shut')?.visible, open: o('w167 hall open')?.visible, drift: o('w167 hall drift')?.visible };
  R.ruins.setDrift(false); out.hallDug = { shut: o('w167 hall shut')?.visible, open: o('w167 hall open')?.visible, drift: o('w167 hall drift')?.visible };
  R.ruins.setDrift(true);
  out.vents = [-1, 1].map((s) => w.col(3412 + s * M.VENT167.x, 47.8, 0.05));
  // (SOLID-2612, row 560: the heap is solid while it is there: walked at from three sides, he stops before it, his feet on
  //  the ground beside it; still near enough to dig, 3.0 m; dug out, he walks to the door)
  const push = (x, z) => { const D = R.ruins.door; w.place(x, z); const h = G.hero; for (let i = 0; i < 160; i++) { const dx = D.x - h.pos.x, dz = D.z - h.pos.z, d = Math.hypot(dx, dz) || 1; if (d < 0.1) break; G.physics.move(h, dx / d * 0.05, dz / d * 0.05); } return +Math.hypot(h.pos.x - D.x, h.pos.z - D.z).toFixed(2); };
  out.heap = [[0, 4.2], [-4.2, 1.6], [4.2, 1.6]].map(([dx, dz]) => push(R.ruins.door.x + dx, R.ruins.door.z + dz));
  R.ruins.setDrift(false); w.place(R.ruins.stand.x, R.ruins.stand.z, Math.PI); out.toDoor = w.go(R.ruins.door.x, R.ruins.door.z, { tol: 0.9 }); R.ruins.setDrift(true);
  // the mesa's drifts: recorded, each inside the rim (half 7.5) and on the concrete or the lid
  const adds = [], EB = E.EB; M.mesaDrifts167({ add: (g, m, x, y, z, rx, ry, rz, sx, sy, sz) => adds.push({ x: x - EB.mound.x, y, z: z - EB.mound.z, sx, sz, ry }) }, null, EB.mound.x, EB.mound.z, EB.top.y, EB.lid.y, EB.family);
  // (unturned: each axis its own radius; turned: the larger on both)
  out.mesa = adds.map((q) => { const m = Math.max(q.sx, q.sz), rx = q.ry ? m : q.sx, rz = q.ry ? m : q.sz;
    return { reach: +Math.max(Math.abs(q.x) + rx, Math.abs(q.z) + rz).toFixed(2), y: +q.y.toFixed(2) }; });
  // the court's store doors: marked, reached from behind the blocks, read
  out.stores = (R.quiet613 || []).filter((q) => /^court167_/.test(q.id)).map((q) => ({ x: +q.x.toFixed(2), z: +q.z.toFixed(2) }));
  out.storeRead = null;
  if (out.stores[0]) { w.place(out.stores[0].x, out.stores[0].z + 4, Math.PI); const n = __w167.said.length; const r = P.use(out.stores[0].x, out.stores[0].z, { near: 0.8, match: 2.0 }); P.settle(); out.storeRead = { r: r.r, said: __w167.said.slice(n).join(' | ') }; }
  // Hesk's gear: at the camp stop, on the ground, off the yacht's lines; none at the old berth
  // (DESERT-1812 D3: in her camp behind the ridge tent since, desert1812/extras.js CAMP_GEAR; GEAR167 under ?desert1812=old)
  //  (on the camp's bank, 0.6 m a metre: each piece stands on its low edge, the sack's top 0.24 m over the ground at its
  //   middle; seen resting, not sunk, 21.12. Top over the middle's ground: 0.2 m or more)
  const G7 = (await import('/src/game/desert1812/extras.js')).CAMP_GEAR || M.GEAR167; out.gear = [...G7.barrels, ...G7.crates, G7.sack].map(([x, z]) => ({ at: [x, z], col: w.col(3400 + x, z), route: +K.routeDist(x, z).toFixed(2) }));
  out.oldGear = [[-14.0, 4.5], [-13.4, 5.1], [-15.7, 4.3], [-15.0, 5.1], [-15.6, 5.9], [-12.6, 0.2]].map(([x, z]) => w.col(3400 + x, z).length);
  // the rock behind the School's mask (its collider north of the face) and the School's door from the valley
  out.maskRock = M.MASK167_ROCKS.map(([x, z, s]) => ({ col: w.col(3400 + x, z, 0.05), s, top: null })).map((q) => ({ n: q.col.length, top: q.col[0]?.top }));
  const O = await import('/src/game/desertold.js'); w.place(3400 + O.SCHOOL_DOOR.x, O.SCHOOL_DOOR.z - 9, 0); out.toSchool = w.go(3400 + O.SCHOOL_DOOR.x, O.SCHOOL_DOOR.z - 0.6, { tol: 0.8 });
  return out;
});
console.log('INFO A', JSON.stringify(a));
check('A1 the condenser hall: its door shut behind the drift in chapter 4; dug (the story\'s setDrift), the drift gone and the door open; back again', a.hall0.shut === true && a.hall0.open === false && a.hall0.drift === true && a.hallDug.shut === false && a.hallDug.open === true && a.hallDug.drift === false, { a: a.hall0, dug: a.hallDug });
check('A2 its two vents upright against the side walls, each a solid post from the sand to over the roof', a.vents.every((v) => v.length === 1 && v[0].top > v[0].g + 2.5), a.vents);
check('A3 the heap before the door is solid (he stops 1.5 to 2.9 m from the door\'s spot from three sides, near enough to dig); dug out, the door\'s spot is reached on foot', a.heap.every((d) => d > 1.5 && d < 2.9) && a.toDoor.d < 1.0, { heap: a.heap, toDoor: a.toDoor });
check('A4 the mesa\'s drifts, all inside the top\'s rim (7.5 m) and on the concrete or the lid', a.mesa.length === 6 && a.mesa.every((q) => q.reach < 7.45 && q.y > 9.4 && q.y < 10.6), a.mesa);
check('A5 Tali\'s court: a store door on each block\'s back, reached from behind and read', a.stores.length === 2 && a.storeRead?.r === 'used' && /BALLS BACK HERE/.test(a.storeRead.said), { stores: a.stores, read: a.storeRead });
check('A6 Hesk\'s gear at the yacht\'s camp stop: each piece a solid on the ground, 2.4 m or more off the yacht\'s lines; nothing at the old berth', a.gear.every((q) => q.col.length === 1 && q.route >= 2.4 && q.col[0].top - q.col[0].g > 0.2 && q.col[0].top - q.col[0].g < 1.0) && a.oldGear.every((n) => n === 0), { gear: a.gear, old: a.oldGear });
check('A7 the boulders behind the School\'s mask stand (each a solid, the middle one\'s top over the mask\'s crown, 8.9 m); the School\'s door reached from the valley', a.maskRock.every((q) => q.n === 1) && a.maskRock[0].top > 8.9 && a.toSchool.d < 1.0, { rock: a.maskRock, door: a.toSchool });

// ============================================================ B: Citadel
const b = await ev(async () => {
  const G = game, out = {};
  G.exitRoom({ x: -42, z: 8, a: 0 }, true, true); for (let i = 0; i < 40 && G.trans; i++) G.step(0.05); G.step(1); P.settle();
  // the pine: none within its crown's reach of the wing (x −116.4..−106.8, z −64.5..−61.1); the moved one on its ground
  const wing = (t) => Math.hypot(Math.max(-116.4 - t.x, 0, t.x + 106.8), Math.max(-64.5 - t.z, 0, t.z + 61.1));
  const trees = (G.world?.trees || []).filter((t) => !t.gone && t.s > 0.01);
  out.under = trees.filter((t) => wing(t) < 1.67 * t.s * 0.8).map((t) => [t.kind, +t.x.toFixed(2), +t.z.toFixed(2)]);
  const mv = trees.find((t) => Math.hypot(t.x + 115.6, t.z + 58.9) < 0.05); out.moved = mv ? { h: +mv.h.toFixed(2), g: +G.physics.terrain.heightAt(mv.x, mv.z).toFixed(2) } : null;
  // the main's crossing: the frame's head over the main at the fence (x −65), the way through the east gate walked
  const THREE = await import('three'), v = new THREE.Vector3(); let top = -1e9, n = 0; const pg = G.scene.getObjectByName('pipeline'); pg.updateMatrixWorld(true);
  pg.traverse((m) => { if (!m.isMesh || !m.geometry?.attributes?.position) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x + 65) < 0.08 && v.z > -72.4 && v.z < -70.4) { n++; top = Math.max(top, v.y); } } });
  out.frame = { n, top: +top.toFixed(2), ground: +G.physics.terrain.heightAt(-65, -71.4).toFixed(2) };
  w.place(-62.5, -74.8, -Math.PI / 2); out.gateIn = w.go(-67.5, -74.8, { tol: 0.6 }); out.gateOut = w.go(-62.5, -74.8, { tol: 0.6 });
  // the asylum's hut: its west face clear of the fort's wall; its door's spot reached
  let hutG = null; G.scene.traverse((o) => { if (o.isGroup && Math.abs(o.position.x + 11.2) < 0.01 && Math.abs(o.position.z + 65) < 0.01) hutG = o; });
  let hx = 1e9; hutG?.updateMatrixWorld(true); hutG?.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); hx = Math.min(hx, v.x); } });
  out.hutWest = +hx.toFixed(3);
  // (from the asylum's way-out spot, 1.3 m before the door; its trigger, r 0.9, may take him in: that is the door working)
  w.place(-8.25, -65, -Math.PI / 2); out.toHutDoor = w.go(-9.55, -65, { tol: 0.6 }); out.toHutDoor.room = G.room?.id ?? null;
  return out;
});
console.log('INFO B', JSON.stringify(b));
check('B1 the glider field: no tree\'s crown under the glider\'s wing; the moved pine on its own ground', b.under.length === 0 && b.moved && Math.abs(b.moved.h - b.moved.g) < 0.05, { under: b.under, moved: b.moved });
check('B2 the depot\'s east fence: the crossing frame stands at the main (its head over the main: 3.45 m or more over the ground, the main\'s own top 3.3)', b.frame.n > 20 && b.frame.top - b.frame.ground > 3.45, b.frame);
check('B3 the way through the depot\'s east gate, in and out, walked', b.gateIn.d < 0.8 && b.gateOut.d < 0.8, { in: b.gateIn, out: b.gateOut });
check('B4 the asylum\'s hut clear of the fort\'s east wall (its west face east of x −12.91); its door\'s spot reached', b.hutWest > -12.9 && (b.toHutDoor.d < 0.8 || /asylum/.test(b.toHutDoor.room || '')),{ west: b.hutWest, door: b.toHutDoor });

// ============================================================ C: ?world167=old
await boot('&world167=old');
const c = await ev(async () => {
  const G = game, R = G.rooms.desert, out = {};
  out.newHall = !!R.group.getObjectByName('w167 hall shut');
  out.stores = (R.quiet613 || []).filter((q) => /^court167_/.test(q.id)).length;
  out.oldGear = [[-14.0, 4.5], [-15.7, 4.3], [-12.6, 0.2]].map(([x, z]) => w.col(3400 + x, z).length);
  G.exitRoom({ x: -42, z: 8, a: 0 }, true, true); for (let i = 0; i < 40 && G.trans; i++) G.step(0.05); G.step(1); P.settle();
  out.pineOld = (G.world?.trees || []).some((t) => !t.gone && Math.hypot(t.x + 115.24, t.z + 62.07) < 0.05);
  return out;
});
console.log('INFO C', JSON.stringify(c));
check('C1 ?world167=old: the hall\'s old door, no store doors, the gear and the sail at the old berth, the pine under the wing', !c.newHall && c.stores === 0 && c.oldGear.every((n) => n === 1) && c.pineOld, c);

done();
await browser.close();
