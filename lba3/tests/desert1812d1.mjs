// DESERT-1812 D1 (docs/lba-maturity/DESERT-1812-D1.md): the oasis on the original's south shore. Short, by the game's
// own movement (the player harness steers with the keys):
//   1  chapter 4 (base-07-dig): the pool, its palms and torch posts, the granite house S36 within 1.5 m of the
//      original's (the study's objects, in our frame); the pump kept (the original has none) by the pool, its pipe's
//      pour within reach of the pipe; the ground at the old pool's and pump's places the original's (0.5 m), clear of
//      house 4; the oasis's people (Safi's jars, Sani's spot) at the new pool
//   2  S36's door by the keys: from the plaza down the lane to its front; E there: "Locked." (no room behind it yet)
//   3  chapter 5 with the jar: the star on the oasis's edge; from the bore in the post to it by the keys, the fill's
//      prompt there
//   4  an old save on the old pool's ground loads beside the new pool, on the sand, clear
//   5  ?desert1812=old: the pool, the pump and the ground as before; no S36, no torch posts
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (the original's places, LBA2 scene 60 in our frame: the study's objects; the water's middle from its rows)
// DESERT-1812 D2 (KD2=0 for D1's island before D2): S36 became Tarra's house, its door hers (kesh-house2)
const KD2 = process.env.KD2 !== '0';
const ORIG = { water: [-71.67, 46.24], s36: [-45.42, -15.99], s36door: [-43.3, -18.9], torchW: [-66.2, 35.77], torchE: [-64.21, 35.94], palms: [[-64.32, 44.53], [-74.21, 39.45], [-70.89, 50.73]] };
const fromSave = async (name, q, at = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts, tol = 0.6) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      sand: () => { const h = G.hero; return +(h.pos.y - G.physics.terrain.heightAt(h.pos.x, h.pos.z)).toFixed(2); },
    }; });
};
const dist = (a, b) => +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2);

// ---------------------------------------------------------------- 1 the places, chapter 4
await fromSave('base-07-dig.save.json', '');
// (DESERTTESTS-2112: HARBOURFLAT-2012, the owner 20.12 "wherever there is paving it should be level", laid Kesh's paved
//  block (desertflat.js PAVED 'town', x −64.5…−39, z −46…−15) at one level, 1.85 m, blended 2.5 m past its edge. The old
//  pool's disc reaches into the block's north-east corner and its blend (east to x −36.5): there the ground is the
//  level's, not the original's (−1.26 m at (−38, −22), in the blend). Those points are checked against the level instead;
//  the rest of the disc against the original, as before. ?harbourflat=old: the whole disc against the original)
const NMIN = 60;   // (the disc points still checked against the original: 69 on 0e9654ac9, 134 with ?harbourflat=old)
const HFI = await ev(async () => { const m = await import('/src/game/desertflat.js'); const t = m.PAVED.find((a) => a.id === 'town'); return { on: !!m.HF, r: t.r, soft: t.soft, y: m.LV.town }; });
let r = await ev((HFI) => { const G = game, D = G.rooms.desert, o = TT.o, d = D.oasisD1, L = (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)];
  const pond = D.group.children.find((m) => m.name === 'oasis pond'); let wc = null;
  if (pond) { pond.updateMatrixWorld(true); const p = pond.geometry.attributes.position, v = new pond.position.constructor(); let sx = 0, sz = 0;
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(pond.matrixWorld); sx += v.x; sz += v.z; } wc = [+(sx / p.count - o.x).toFixed(2), +(sz / p.count - o.z).toFixed(2)]; }
  const house = d?.pieces.find((p) => p.name === 'graniteHouse'), gate = d?.pieces.find((p) => p.name === 'torchGate');
  const posts = G.physics.colliders.filter((c) => c.type === 'box' && c.hw < 0.3 && c.top > 3 && Math.abs(c.z - o.z - 35.85) < 0.6 && c.x - o.x < -63 && c.x - o.x > -67).map((c) => [+(c.x - o.x).toFixed(2), +(c.z - o.z).toFixed(2)]).sort((a, b) => a[0] - b[0]);
  const palms = G.physics.colliders.filter((c) => c.type === 'cyl' && c.r < 0.5 && c.top > 5 && Math.hypot(c.x - o.x + 70, c.z - o.z - 46) < 10).map((c) => [+(c.x - o.x).toFixed(2), +(c.z - o.z).toFixed(2)]);
  // the ground at the old places against the original's (clear of house 4 and its door's front, which keep Kesh's plain)
  const H = (x, z) => G.physics.terrain.heightAt(o.x + x, o.z + z), O = (x, z) => D.origHeight(o.x + x, o.z + z);
  let worst = 0, at = null, n = 0; const pv = { n: 0, blend: 0, worst: 0, at: null };
  // (the old pool's disc, r 8, north to z −10: the plaza's edge north of it is the town's, D2's; under S36 its floor)
  for (let z = -23; z <= -10; z++) for (let x = -48; x <= -32; x++) { if (Math.hypot(x + 40, z + 15) > 8) continue; if (x > -48.2 && x < -42.4 && z > -20.4 && z < -11.6) continue;
    const tOut = Math.max(HFI.r.x0 - x, x - HFI.r.x1, HFI.r.z0 - z, z - HFI.r.z1);   // (metres outside the town's paved block)
    if (HFI.on && tOut <= 0) { pv.n++; const e = H(x, z) - HFI.y; if (Math.abs(e) > Math.abs(pv.worst)) { pv.worst = +e.toFixed(2); pv.at = [x, z]; } continue; }
    if (HFI.on && tOut < HFI.soft) { pv.blend++; continue; }   // (the level's blend into the sand: harbourflat2012's)
    n++; const e = H(x, z) - O(x, z); if (Math.abs(e) > Math.abs(worst)) { worst = +e.toFixed(2); at = [x, z]; } }
  let pw = 0, pat = null; for (let z = -13; z <= -4; z++) for (let x = -34; x <= -25; x++) { if (Math.hypot(x + 29.5, z + 8.5) > 4.5) continue; const e = H(x, z) - O(x, z); if (Math.abs(e) > Math.abs(pw)) { pw = +e.toFixed(2); pat = [x, z]; } }
  const SL = G.npcs.find((q) => q.def.id === 'safi');
  return { d1: !!d, kit: d?.kit, oasis: L(D.oasis), wc, house: house && [house.x, house.z], gate: gate && [gate.x, gate.z], posts, palms, door: d && L(d.door),
    pump: L(D.pump), pipe: L(D.oasisPipe), pour: L(D.oasis.pour), sani: L(D.oasis.sani), edge: L(D.oasisEdge), drink: L(D.oasisDrink), stake: L(D.oasisStake),
    oldGround: { worst, at, n }, oldPaved: pv, oldPump: { worst: pw, at: pat }, safi: !!SL, shut: (D.quiet613 || []).filter((q) => q.id === 'kesh-s36').map(L), inShut: (D.shutDoors || []).some((q) => q.id === 'kesh-s36') }; }, HFI);
check('1 D1 on: the kit\'s torch posts and granite house built', r.d1 && r.kit, r);
check(`1 the pool's water within 1.5 m of the original's (its middle ${r.wc} against ${ORIG.water}: ${r.wc && dist(r.wc, ORIG.water)} m; R.oasis ${r.oasis})`, r.wc && dist(r.wc, ORIG.water) < 1.5 && dist(r.oasis, ORIG.water) < 1.5, r.wc);
check(`1 the granite house S36 within 1.5 m of the original's (${r.house}: ${r.house && dist(r.house, ORIG.s36)} m), its door within 1.5 m of the original's door (${r.door}: ${r.door && dist(r.door, ORIG.s36door)} m)`, r.house && dist(r.house, ORIG.s36) < 1.5 && r.door && dist(r.door, ORIG.s36door) < 1.5 && (KD2 ? r.shut.length === 0 : r.shut.length === 1 && !r.inShut), { house: r.house, door: r.door, shut: r.shut, inShut: r.inShut });
check(`1 the torch posts on the original's (${JSON.stringify(r.posts)})`, r.posts.length === 2 && dist(r.posts[0], ORIG.torchW) < 1.5 && dist(r.posts[1], ORIG.torchE) < 1.5, r.posts);
check(`1 the oasis's three palms on the original's (${JSON.stringify(r.palms)})`, r.palms.length === 3 && ORIG.palms.every((p) => r.palms.some((q) => dist(p, q) < 1.5)), r.palms);
check(`1 the pump kept by the pool (the original has none) at (-54, 40); the pour spot ${r.pour} within 3 m of the pipe's end ${r.pipe}`, dist(r.pump, [-54, 40]) < 0.05 && dist(r.pour, r.pipe) < 3.0 && dist(r.pipe, r.oasis) < 8, { pump: r.pump, pipe: r.pipe, pour: r.pour });
check('1 the oasis\'s anchors at the new pool: its edge, Sani\'s spot, the drinking place, Ilka\'s stake', [r.edge, r.sani, r.drink, r.stake].every((p) => p && dist(p, r.oasis) < 13), { edge: r.edge, sani: r.sani, drink: r.drink, stake: r.stake });
check(`1 the ground at the old pool's place the original's within 0.5 m (worst ${r.oldGround.worst} m at ${r.oldGround.at}, ${r.oldGround.n} points), at the old pump's (worst ${r.oldPump.worst} m at ${r.oldPump.at}); where it is Kesh's paved block, its level (HARBOURFLAT-2012: ${r.oldPaved.n} points, worst ${r.oldPaved.worst} m at ${r.oldPaved.at}; ${r.oldPaved.blend} in its blend)`, Math.abs(r.oldGround.worst) <= 0.5 && Math.abs(r.oldPump.worst) <= 0.5 && Math.abs(r.oldPaved.worst) <= 0.05 && r.oldGround.n >= NMIN, { pool: r.oldGround, paved: r.oldPaved, pump: r.oldPump });
// the people: Safi's jars and her stop at the pool; Tamu's and Bashir's looks at it
r = await ev(async () => { const G = game, o = TT.o, SL = await import('/src/game/storylife.js'), WR = await import('/src/game/walkrounds.js');
  const ro = WR.desertRoster(G).flatMap((p) => (p.rounds || p.stops || [])).filter((s) => /oasis/.test(s.id || ''));
  return { jars: SL.KESH_LIFE.jars, stops: ro.map((s) => ({ id: s.id, x: +(s.x - o.x).toFixed(2), z: +s.z.toFixed(2) })) }; });
const OAS = [-71.61, 46.14];
check(`1 Safi's jars and the oasis stops at the new pool (${JSON.stringify(r)})`, dist([r.jars.x, r.jars.z], OAS) < 12 && r.stops.length >= 3 && r.stops.every((s) => dist([s.x, s.z], OAS) < 13), r);

// ---------------------------------------------------------------- 2 S36's door, by the keys
r = await ev(() => { const G = game, D = G.rooms.desert, d = D.oasisD1, o = {};
  TT.put(-40, 0, Math.PI); o.walk = TT.walk([[-39.8, -9], [-39.6, -16], [-40.0, -20.2], [-42.5, -19.7]], 0.5); o.at = TT.here(); o.clear = TT.clear();
  P.face(d.door.x, d.door.z); G.step(0.2); o.target = P.target();
  const said = []; const say0 = G.say; G.say = function (...a) { said.push(JSON.stringify(a[1])); return say0.apply(this, a); };
  if (o.target?.kind === 'shut') { G.input.taps.add('KeyE'); G.step(0.1); }
  G.say = say0; o.said = said; P.settle(); o.room = G.room?.id; return o; });
check('2 from the plaza down the lane to S36\'s front by the keys, clear', r.walk.r === 'arrived' && r.clear < 0.03, r.walk);
// (DESERT-1812 D2: S36 is Tarra's house now, its door kesh-house2 as her old house's was; D1's quiet kesh-s36 is gone)
if (KD2) {
  // (her door is a way in, as her old house's was: no E on it; he walks through the leaf into her room, ihomes.js)
  r = await ev(async () => { const G = game, D = G.rooms.desert, o = TT.o, d = D.houseDoors.find((q) => q.house === 2);
    const w = TT.walk([[d.x - o.x, d.z - o.z], [d.sill.x - o.x + (d.sill.x - d.x) * 0.6, d.sill.z - o.z + (d.sill.z - d.z) * 0.6]], 0.3);
    for (let i = 0; i < 60 && (G.trans || G.room?.id === 'desert'); i++) G.step(0.1);
    for (let i = 0; i < 40 && G.trans; i++) G.step(0.1);
    return { walk: w.r, room: G.room?.id || null }; });
  check(`2 through S36's door he is in Tarra's house (room ${r.room}), her house's door as before D2`, !!r.room && r.room !== 'desert' && /house2|tarra/i.test(r.room), r);
}
else check('2 at its door E is the door\'s (kesh-s36): "Locked.", no room behind it', r.target?.kind === 'shut' && r.target?.id === 'kesh-s36' && r.said.some((s) => /Locked/i.test(s)) && r.room === 'desert', { target: r.target, said: r.said, room: r.room });

// ---------------------------------------------------------------- 3 chapter 5: the jar to the oasis from the bore
r = await ev(() => { const G = game, D = G.rooms.desert, o = {};
  Object.assign(G.flags, { c4_started: true, c4_done: true, c4_pump: true, c4_trust: true, c4_carving: true, dt_v: 1, dt_hail: true, dt_cut: true, dt_second: true, dt_again: true, dt_strip: true });
  G.hero.hasBall = true; G.story.nextChapter(); G.step(0.5); for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); } P.settle();
  Object.assign(G.flags, { c5_planned: true, c5_jar: true }); G.step(0.2);
  o.key = G.flags.chapterKey; const m = G.story.cur.markers(); o.star = m[0] && [+(m[0].x - TT.o.x).toFixed(2), +(m[0].z - TT.o.z).toFixed(2)];
  const E = D.oasisEdge, B = D.bore; o.edge = [+(E.x - TT.o.x).toFixed(2), +(E.z - TT.o.z).toFixed(2)];
  const h = G.hero; h.pos.set(B.x + 2.2, G.physics.groundAt(B.x + 2.2, B.z, 40), B.z); h.vy = 0; h.onGround = true; P.settle(); o.from = TT.here();
  const g = P.go(E.x, E.z, { tol: 1.0, maxT: 120, stopWhen: () => P.target()?.kind === 'c5fill' && Math.hypot(h.pos.x - E.x, h.pos.z - E.z) < 2.0 });
  o.go = g.r; o.at = TT.here(); o.target = P.target()?.kind; return o; });
check(`3 chapter 5 with the jar: the star on the oasis's edge (${r.star})`, r.key === 'steam' && r.star && dist(r.star, r.edge) < 0.05 && dist(r.edge, OAS) < 8, r);
check(`3 from the bore (${r.from?.x}, ${r.from?.z}) to the oasis's edge by the keys: the fill's prompt there`, (r.go === 'arrived' || r.go === 'stop') && r.target === 'c5fill', r);
await browser.close();

// ---------------------------------------------------------------- 4 an old save on the old pool's ground
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '', [-40, -15]);
r = await ev(() => ({ at: TT.here(), clear: TT.clear(), sand: TT.sand() }));
check(`4 an old save at the old pool's middle (-40, -15) loads beside the new pool on the sand, clear (${r.at.x}, ${r.at.z}; ${dist([r.at.x, r.at.z], OAS)} m from its middle)`, r.at.room === 'desert' && dist([r.at.x, r.at.z], OAS) < 12 && r.clear < 0.03 && Math.abs(r.sand) < 0.15, r);
await browser.close();

// ---------------------------------------------------------------- 5 ?desert1812=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o, L = (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)];
  return { d1: !!D.oasisD1, oasis: L(D.oasis), r: D.oasis.r, pump: L(D.pump), edge: L(D.oasisEdge), s36: [...(D.shutDoors || []), ...(D.quiet613 || [])].some((q) => q.id === 'kesh-s36'), ground: +G.physics.terrain.heightAt(o.x - 40, o.z - 15).toFixed(2) }; });
check('5 ?desert1812=old: the pool at (-40, -15) r 7.5, the pump at (-30, -7), its edge as before; no S36, no torch posts', !r.d1 && dist(r.oasis, [-40, -15]) < 0.01 && r.r === 7.5 && dist(r.pump, [-30, -7]) < 0.01 && dist(r.edge, [-30.9, -13]) < 0.01 && !r.s36, r);
await browser.close();
done();
