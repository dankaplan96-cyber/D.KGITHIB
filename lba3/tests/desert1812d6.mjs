// DESERT-1812 D6 (src/game/desert1812/park.js, parkd6.js; docs/lba-maturity/DESERT-1812-D6.md): Temple-Park's details on
// the original's spots. Short, by the game's own movement (the player harness steers with the keys):
//   1  chapter 4 (base-07-dig): the balustrade on the original's lines (each kept spot within 1.5 m), the cut ones cut; the
//      kiosk, the billboard, the well, the red-leaf tree, the palm and the stall within 1.5 m of the original's; the
//      corral's fences, gate, tank and lean-to gone, one trough left (the lance's water; D3 cut the second); the temple's
//      outside door where LBA2 has it, at the stair's foot (49.7, −83.9: the owner, 19.12), within 1 m, its landing too
//   2  by the keys: from the kiosk through the gate, up the park past the well's square, into the forecourt to the low door
//      under the stair, in to the hall and out again onto LBA2's landing; up the west flight to the terrace, and back
//      down to the kiosk
//   3  into the well's square by its way in (its white rails standing open), to the well; its read (the rope ladder) and down the rope into the shaft;
//      up again onto the square's sand
//   4  the gate's play camera sees the stair and the low door: rays from it to the flights' treads and the door's opening,
//      every one or nearly, unblocked
//   5  old saves: on the old well's spot and on the old kiosk's spot, both load clear; one inside a balustrade out of it;
//      one at the old portal's door ring (18.12's) and one inside the low door's block, clear
//   6  ?desert1812=old: none of it; the kiosk, the well, the corral as they were
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const fromSave = async (name, q, at = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test'); game.story.bu?.apply?.();
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = Math.PI) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
    }; });
};
// the original's spots in our frame (the LBA2 study's objects.csv, R(275°)·orig + (−4, −40)); [id, x, z]
const ORIG_BAL = [[207, 43.60, -57.02], [210, 43.88, -60.27], [211, 44.17, -63.52], [212, 44.45, -66.78], [213, 44.74, -70.03], [214, 45.02, -73.28], [215, 45.31, -76.53],
  [208, 60.56, -55.62], [217, 64.06, -58.56], [218, 64.35, -61.81], [219, 64.63, -65.06], [221, 64.92, -68.31], [223, 61.95, -71.85], [224, 62.23, -75.10],
  [206, 44.83, -55.04], [205, 48.09, -54.78], [264, 58.98, -53.69], [209, 62.54, -56.82], [222, 63.18, -69.87], [238, 48.70, -61.22], [237, 51.93, -60.94],
  [236, 53.91, -62.20], [235, 54.19, -65.44], [234, 54.47, -68.68], [231, 46.72, -71.23], [225, 62.52, -78.35], [226, 62.80, -81.60], [227, 63.09, -84.86]];
const ORIG_CUT = [216, 232, 233];   // (on the temple's forecourt; the cross fence on the axis. 225–227 stand again since the front moved west)
const ORIG = { door: [49.7, -83.9], landing: [48.0, -80.1], sqGate: [45.65, -61.49], kiosk: [47.98, -42.76], billboard: [53.29, -43.58], well: [49.66, -67.5], tree: [49.40, -64.99], palm: [49.45, -74.4], stall: [60.2, -75.2] };
const near = (p, q, m = 1.5) => p && Math.hypot(p[0] - q[0], p[1] - q[1]) <= m;

// ---------------------------------------------------------------- 1 the pieces, chapter 4
await fromSave('base-07-dig.save.json', '');
let r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o, P6 = D.parkD6, L = (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)];
  if (!P6) return { none: true };
  const cols = G.physics.colliders.filter((c) => c.enabled);
  const at = (x, z, f) => cols.some((c) => Math.abs(c.x - o.x - x) < 0.15 && Math.abs(c.z - o.z - z) < 0.15 && (!f || f(c)));
  return { kit: P6.kit, runs: P6.runs.map((q) => ({ id: q.id, p: L(q), rise: q.rise })), cut: P6.cut.map((q) => q.id),
    kiosk: L(D.dp3.kiosk), kioskRead: L(D.reads.find((q) => q.id === 'kiosk3')), well: D.dp3.well && [+(D.dp3.well.x - o.x).toFixed(2), +(D.dp3.well.z - o.z - 1.55).toFixed(2)],
    billboard: L(P6.billboard), sqGate: L(P6.sqGate), tree: L(P6.tree), palm: L(P6.palm), stall: L(P6.stall), leaves: P6.leaves, beds: P6.beds,
    tank: at(49.4, -65.0, (c) => c.hw > 1.1), leanTo: at(60.0, -74.05, (c) => c.hw > 2), rails: cols.filter((c) => Math.abs(c.hw - 1.62) < 0.01 && Math.abs(c.hd - 0.24) < 0.01).length,
    troughs: (D.troughs || []).length,
    doors: G.story.doors().filter((q) => q.region === 'desert' && q.room === 'buhall').map(L), landing: L(D.d1812?.out), sealed: !!D.d1812?.sealed?.visible };
});
const runAt = (id) => r.runs?.find((q) => q.id === id);
const off = ORIG_BAL.map(([id, x, z]) => ({ id, d: runAt(id) ? +Math.hypot(runAt(id).p[0] - x, runAt(id).p[1] - z).toFixed(2) : null })).filter((q) => q.d === null || q.d > 1.5);
check('1 the balustrade from the kit on the original\'s ' + ORIG_BAL.length + ' kept spots (each within 1.5 m), the ' + ORIG_CUT.length + ' on the temple\'s stone or across the axis cut', !r.none && r.kit && off.length === 0 && r.runs.length === ORIG_BAL.length && ORIG_CUT.every((id) => r.cut.includes(id) && !runAt(id)), { off, n: r.runs?.length, cut: r.cut });
check('1 the kiosk (its read on its window), the billboard, the well, the square\'s white rails (their hinge), the red-leaf tree (in leaf), the palm and the stall within 1.5 m of the original\'s', near(r.kiosk, ORIG.kiosk) && near(r.kioskRead, [ORIG.kiosk[0] + 1.25, ORIG.kiosk[1]], 0.3) && near(r.billboard, ORIG.billboard) && near(r.well, ORIG.well) && near(r.tree, ORIG.tree) && r.leaves >= 8 && near(r.palm, ORIG.palm) && near(r.stall, ORIG.stall) && near(r.sqGate, ORIG.sqGate) && r.beds === 4, r);
check('1 the temple\'s outside door at LBA2\'s spot, the stair\'s foot (49.7, -83.9), within 1 m, and its landing (48.0, -80.1); the portal on the terrace sealed', r.doors?.some((q) => near(q, ORIG.door, 1.0)) && !r.doors.some((q) => near(q, [53.5, -93.4], 2)) && near(r.landing, ORIG.landing, 0.3) && r.sealed, { doors: r.doors, landing: r.landing, sealed: r.sealed });
check('1 the corral\'s rails, tank and lean-to gone; one trough left outside the gate (the lance\'s water; D3 cut the second)', !r.tank && !r.leanTo && r.rails === 0 && r.troughs === 1, { tank: r.tank, leanTo: r.leanTo, rails: r.rails, troughs: r.troughs });

// ---------------------------------------------------------------- 2 the way to the door, by the keys
r = await ev(() => { const G = game, o = {};
  TT.put(50.6, -41.8, Math.PI); o.start = TT.here();
  o.up = TT.walk([[53.5, -48.0], [53.5, -55.0], [55.8, -58.5], [55.8, -70.5], [52.0, -76.5], [49.7, -81.2], [49.7, -82.6]]);
  o.atDoor = TT.here(); o.clear = TT.clear();
  const e = P.enter('buhall'); o.in = { r: e.r, room: G.room?.id };
  const x = G.room?.exits?.find((q) => q.to === 'bu161-park'); if (x) { P.through(x.x, x.z); P.settle(); }
  o.out = TT.here(); o.outClear = TT.clear();
  o.flight = TT.walk([[46.6, -82.0], [46.6, -86.0], [46.6, -90.2]]); o.top = TT.here(); o.topClear = TT.clear();
  o.down = TT.walk([[46.6, -86.0], [46.6, -81.5], [52.0, -76.5], [55.8, -70.5], [55.8, -58.5], [53.5, -55.0], [53.5, -48.0], [50.6, -43.2]]);
  o.end = TT.here(); o.endClear = TT.clear();
  return o; });
check('2 from the kiosk through the gate, up the park past the well\'s square, through the forecourt to the low door under the stair, by the keys', r.up.r === 'arrived' && Math.hypot(r.atDoor.x - 49.7, r.atDoor.z + 82.6) < 0.7 && r.clear < 0.03, r);
check('2 in at the low door to the temple\'s hall, out again onto LBA2\'s landing before it (48.0, -80.1), clear', r.in.room === 'buhall' && r.out.room === 'desert' && Math.hypot(r.out.x - 48.0, r.out.z + 80.1) < 0.9 && Math.abs(r.out.y - 0.5) < 0.3 && r.outClear < 0.03, { in: r.in, out: r.out, outClear: r.outClear });
check('2 up the west flight onto the terrace, and back down through the park and the gate to the kiosk', r.flight.r === 'arrived' && Math.abs(r.top.y - 3.0) < 0.15 && r.topClear < 0.03 && r.down.r === 'arrived' && Math.hypot(r.end.x - 50.6, r.end.z + 43.2) < 0.8 && r.endClear < 0.03, { flight: r.flight, top: r.top, down: r.down, end: r.end });

// ---------------------------------------------------------------- 3 the well: its read, down the rope, up again
r = await ev(() => { const G = game, D = G.rooms.desert, o = {}, said = [];
  const say0 = G.say.bind(G); G.say = (who, lines, ...a) => { said.push([].concat(lines || []).join(' ')); return say0(who, lines, ...a); };
  TT.put(53.5, -52.0, Math.PI);
  o.walk = TT.walk([[53.5, -55.0], [46.0, -58.5], [45.45, -60.5], [45.45, -62.6], [47.2, -63.0], [50.3, -63.6], [50.0, -65.3]]);
  const q = D.reads.find((x) => x.id === 'well'); const u = P.use(q.x, q.z, { near: 0.9, match: 2.0 }); P.settle(); o.read = { r: u.r, said: said.join(' | ').slice(0, 220) };
  G.say = say0;
  const wd = D.dp3.wellDoor; o.door = !!wd;
  if (wd) { const t = P.through(wd.x, wd.z); P.settle(); o.down = { r: t.r, room: G.room?.id }; }
  const e = G.room.exits.find((x) => x.room === 'bu161-well' || x.to === 'bu161-well' || x.to === 'desert');
  if (e) { P.through(e.x, e.z); P.settle(); }
  o.up = TT.here(); o.upClear = TT.clear();
  return o; });
check('3 into the well\'s square by its way in and to the well, by the keys; its read: the rope ladder down (chapter 4)', r.walk.r === 'arrived' && /rope ladder/i.test(r.read.said), r);
check('3 down the rope into the shaft (bu_well), and up again onto the square\'s sand by the well, clear', r.door && r.down?.room === 'bu_well' && r.up.room === 'desert' && Math.hypot(r.up.x - 49.65, r.up.z + 65.5) < 1.5 && r.upClear < 0.03, r);

// ---------------------------------------------------------------- 4 the stair from the gate's play camera
r = await ev(async () => { const G = game, THREE = await import('three'), o = TT.o;
  TT.put(53.5, -56.5, Math.PI); G.camRig.lba.init = false; for (let i = 0; i < 90; i++) { G.hero.angle = Math.PI; G.step(1 / 60); } G.renderer.render();
  const cam = G.camera.position.clone(), rc = new THREE.Raycaster(); rc.camera = G.camera;
  const vis = (ob) => { for (; ob; ob = ob.parent) if (ob.visible === false) return false; return true; };
  let n = 0, seen = 0; const blocked = [];
  // (the two flights' treads either side of the low door's block, and the door's dark opening in its face)
  // (by group: the low door, the east flight, the west flight. The west flight lies behind the red-leaf tree and the palm
  //  on the original's spots, on the gate–well–door line, as in the original: counted, not required)
  const pts = [], by = { door: [0, 0], east: [0, 0], west: [0, 0] };
  for (let x = 45.2; x <= 54.3; x += 0.6) for (let z = -84.2; z >= -88.0; z -= 0.55) if (Math.abs(x - 49.7) > 1.75) pts.push([x, G.physics.groundAt(o.x + x, o.z + z, 10) + 0.08, z, x > 49.7 ? 'east' : 'west']);
  for (const x of [49.3, 49.7, 50.1]) for (const y of [1.2, 1.7, 2.2]) pts.push([x, y, -84.1, 'door']);
  for (const [x, y, z, gk] of pts) {
    const p = new THREE.Vector3(o.x + x, y, o.z + z), d = p.clone().sub(cam), L = d.length(); d.normalize();
    rc.set(cam, d); rc.far = L + 1; rc.camera = G.camera;
    const hs = []; for (const ch of G.scene.children) { try { rc.intersectObject(ch, true, hs); } catch { /* (a sprite or helper the raycaster cannot take) */ } }
    hs.sort((a, b) => a.distance - b.distance);
    const h = hs.find((q) => vis(q.object) && !q.object.isSprite && !(q.object.name || '').match(/hero|twinsen|shadow|sky/i));
    n++; by[gk][1]++; if (!h || h.distance >= L - 0.35) { seen++; by[gk][0]++; } else blocked.push({ x: +x.toFixed(1), z: +z.toFixed(1), at: [+(h.point.x - o.x).toFixed(2), +h.point.y.toFixed(2), +(h.point.z - o.z).toFixed(2)], by: h.object.name || h.object.type });
  }
  return { cam: [+(cam.x - o.x).toFixed(2), +cam.y.toFixed(2), +(cam.z - o.z).toFixed(2)], n, seen, by, blocked: blocked.filter((q) => q.x > 46.5).slice(0, 8) }; });
check('4 the gate\'s play camera sees the low door and the east flight: rays to the door\'s opening and the treads unblocked (at least 95 %; the west flight behind the tree and the palm counted)', r.by.door[1] === 9 && r.by.door[0] / 9 >= 0.95 && r.by.east[1] > 25 && r.by.east[0] / r.by.east[1] >= 0.95, r);
await browser.close();

// ---------------------------------------------------------------- 5 old saves
const OLD = { well: [52.4, -66.6], kiosk: [49.0, -50.2], bal: [44.45, -66.78], ring: [53.5, -92.6], foot: [49.7, -85.5] };
const loaded = {};
({ browser, page } = await launch());
for (const [k, at] of Object.entries(OLD)) {
  await fromSave('base-07-dig.save.json', '', at);
  loaded[k] = await ev(() => ({ ...TT.here(), clear: TT.clear() }));
}
await browser.close();
const moved = (k) => Math.hypot(loaded[k].x - OLD[k][0], loaded[k].z - OLD[k][1]);
check('5 an old save on the old well\'s spot and one on the old kiosk\'s spot load in the desert, near where they stood, clear', ['well', 'kiosk'].every((k) => loaded[k].room === 'desert' && moved(k) < 3 && loaded[k].clear < 0.03), loaded);
check('5 one inside a balustrade (212) loads out of it, beside it, clear', loaded.bal.room === 'desert' && moved('bal') > 0.3 && moved('bal') < 4 && loaded.bal.clear < 0.03, loaded.bal);
check('5 one at the old portal\'s door ring (18.12\'s, on the terrace) and one inside the low door\'s block: out on the terrace, a flight or the forecourt, near, clear', loaded.ring.room === 'desert' && moved('ring') < 4 && loaded.ring.clear < 0.03 && loaded.foot.room === 'desert' && moved('foot') > 0.5 && moved('foot') < 4 && loaded.foot.clear < 0.03, { ring: loaded.ring, foot: loaded.foot });

// ---------------------------------------------------------------- 6 ?desert1812=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o, L = (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)];
  const cols = G.physics.colliders.filter((c) => c.enabled);
  return { p6: !!D.parkD6, kiosk: L(D.dp3.kiosk), wellRead: L(D.reads.find((q) => q.id === 'well')), troughs: (D.troughs || []).length,
    tank: cols.some((c) => Math.abs(c.x - o.x - 49.4) < 0.15 && Math.abs(c.z - o.z + 65.0) < 0.15 && c.hw > 1.1),
    rails: cols.filter((c) => Math.abs(c.hw - 1.62) < 0.01 && Math.abs(c.hd - 0.24) < 0.01).length,
    bb: !!D.group.getObjectByName('park d6 beds') }; });
check('6 ?desert1812=old: no D6 park; the kiosk at (49.0, -50.2), the well at (52.4, -66.6), the corral\'s rails, tank and troughs as before (three; two under D3)', !r.p6 && near(r.kiosk, [49.0, -50.2], 0.05) && near(r.wellRead, [52.4, -65.05], 0.05) && r.tank && r.rails > 10 && r.troughs >= 2 && !r.bb, r);
await browser.close();
done();
