// DESERT-1812 D4 (src/game/desertd4.js, desert1812/crater.js; docs/lba-maturity/DESERT-1812-D4.md): the cemetery crater
// and the School. Short, by the game's own movement (the player harness steers with the keys):
//   1  chapter 4 (base-07-dig): the kit's crater pieces each within 1.5 m of the original's spot (objects.csv); the
//      valley's floor within 0.5 m of the original's ground (our flagged path's bed and the cemetery's apron aside); the
//      School group at the mask's stone tubs, every stop of theirs free; the dormitory hall, its door, its crystal and
//      Oni at the new site; the crew's bunkhouse out of the crater; the harbour's dormitory wall, its body and its rock
//      slab gone, its ground level paving; the forecourt, the bridge and its stair gone, the channel filled, level paving
//   2  by the keys: through the inner gate's way, down the valley, between the tubs and in at the mask's door to the
//      School; at the bunkhouse's new site in at its door 's28'; to the dormitory's door from the yacht's lane
//   3  old saves: one standing in the old bunkhouse, one at its old door, one on the dormitory wall's old ground, one in
//      the new hall and one in a stone tub: each loads clear
//   4  ?desert1812=old: today's island (the tower in the crater, the hall in the pool, the wall, the group at the plaza)
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { CRATER_ORIG, CEMETERY_PATH, VALLEY } from '../src/game/desert1812/crater.js';
const { check } = checker({ info: 'always' });
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (at: desert-local x, z put into the save before it loads, as an old save standing there)
const fromSave = async (name, q, at = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }),
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { ...TT.L(x, z), a }, true); const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol: 0.6, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      // the desert's doors (the story's list) by their place, desert-local
      doors: () => G.story.doors().filter((q) => (q.region || 'citadel') === 'desert').map((q) => ({ room: q.room, x: +(q.x - o.x).toFixed(2), z: +(q.z - o.z).toFixed(2) })),
      shut: (id) => { const s = (D.shutDoors || []).find((q) => q.id === id); return s && { x: +(s.x - o.x).toFixed(2), z: +(s.z - o.z).toFixed(2), y: +s.y.toFixed(2) }; },
    }; });
};
const near = (p, x, z, r) => p && Math.hypot(p.x - x, p.z - z) < r;

// ---------------------------------------------------------------- 1 the place, chapter 4
await fromSave('base-07-dig.save.json', '');
let r = await ev(async ([V, PATH]) => { const FQ = await import('/src/game/desertquay2112.js'), EDGE = FQ.FQB ? FQ.FQ_EDGE : null, G = game, D = G.rooms.desert, o = TT.o;
  const H = (x, z) => G.physics.terrain.heightAt(o.x + x, o.z + z), O = (x, z) => D.origHeight(o.x + x, o.z + z);
  const seg = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  const off = []; let n = 0;
  for (let z = Math.ceil(V.z0); z <= V.z1; z++) for (let x = Math.ceil(V.x0); x <= V.x1; x++) {
    let d = Infinity; for (let i = 0; i < PATH.length - 1; i++) d = Math.min(d, seg(x, z, PATH[i], PATH[i + 1]));
    if (d < 1.8 || (x < -2.4 && z < -8.5)) continue;   // (the flagged path's bed, DP1-BREAK; the cemetery's apron and the dune cut off its north wall, DP1/DP4 (x -10…-2.4, blended to z -9): ours, as in D0)
    n++; const e = H(x, z) - O(x, z); if (Math.abs(e) > 0.55) off.push([x, z, +e.toFixed(2)]);
  }
  const P4 = (D.d4?.pieces || []).map((p) => [p.name, p.x, p.z, p.y]);
  const npc = (id) => { const q = G.npcs.find((m) => m.def.id === id); return q && { x: +(q.pos.x - o.x).toFixed(2), z: +(q.pos.z - o.z).toFixed(2), present: q.present }; };
  const grp = Object.fromEntries(['sc_master', 'sc_pupa', 'sc_pupb', 'sc_pupc', 'oni'].map((k) => [k, npc(k)]));
  // every stop of the group's rounds: on the ground, nothing standing there
  const stops = []; for (const id of ['sc_master', 'sc_pupa', 'sc_pupb', 'sc_pupc']) { const q = G.npcs.find((m) => m.def.id === id); for (const s of q?.def?.rounds?.school || []) { const loc = Math.abs(s.x) < 1000, wx = loc ? s.x + o.x : s.x, wz = loc ? s.z + o.z : s.z, gy = G.physics.groundAt(wx, wz, 40); stops.push([s.id, +(wx - o.x).toFixed(2), +(wz - o.z).toFixed(2), G.physics.blockedAt(wx, wz, gy, 0.35) ? 'BLOCKED' : 'free']); } }   // (the rounds' stops desert-local, storylife.js)
  // (DESERT-1812 D5: the harbour's own pieces are D5's (desert1812d5.mjs): the crane stands on the old wall's spot)
  const d5s = (D.d5?.solids || []).map((q) => [q.x, q.z, q.hw, q.hd]), ofD5 = (c) => d5s.some(([x, z, hw, hd]) => [0, o.x].some((ox) => Math.abs(c.x - ox - x) < 0.01) && [0, o.z].some((oz) => Math.abs(c.z - oz - z) < 0.01) && Math.abs((c.hw ?? -1) - hw) < 0.01 && Math.abs((c.hd ?? -1) - hd) < 0.01);
  const cols = (x, z, R) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < R && !ofD5(c)).length;
  let lo = Infinity, hi = -Infinity; for (let z = -76; z <= -70; z += 0.5) for (let x = -72.5; x <= -68.5; x += 0.5) { const h = H(x, z); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  // the old forecourt, the bridge and the stair down to the plaza (x -67.4…-59.6): no collider left; the filled channel
  //  and the strip to the plaza level at the plaza's 0.3 m
  // (DESERTTESTS2-2212: FERRYQUAY-2112h built that edge as one ramp, x -68 to -66, the ring's whole length: its treads,
  //  0.1 m deep, are the only colliders meant to be there. Told apart by the ramp's own length and place; anything else
  //  counts, and the treads must fall in even steps from the yard to the plaza)
  const inFore = G.physics.colliders.filter((c) => c.enabled !== false && c.x - o.x > -67.4 && c.x - o.x < -59.6 && c.z - o.z > -76.2 && c.z - o.z < -69.2);
  const isTread = (c) => EDGE && Math.abs(c.hd - (EDGE.z1 - EDGE.z0) / 2) < 0.01 && Math.abs(c.z - o.z - (EDGE.z0 + EDGE.z1) / 2) < 0.01 && Math.abs(c.hw - 0.11) < 0.01 && c.x - o.x < EDGE.x1 && c.top <= EDGE.hi + 0.01;
  const fore = inFore.filter((c) => !isTread(c)).length;
  const edge = EDGE && G.physics.colliders.filter((c) => c.enabled !== false && isTread(c)).sort((a, b) => a.x - b.x).map((c) => +c.top.toFixed(3));
  const edgeOk = !EDGE || (edge.length === 20 && edge[0] > EDGE.hi - 0.06 && edge[19] < EDGE.lo + 0.06 && edge.every((t, i) => !i || (edge[i - 1] - t > 0.03 && edge[i - 1] - t < 0.07)));
  let edgeWalk = 'none'; if (EDGE) { TT.put(-64, -75); edgeWalk = [TT.walk([[-68.7, -75]]).r, +G.hero.pos.y.toFixed(2), TT.walk([[-64, -75]]).r, +G.hero.pos.y.toFixed(2)]; }
  let slo = Infinity, shi = -Infinity; for (let z = -75.5; z <= -70; z += 0.5) for (let x = -65.5; x <= -60.5; x += 0.5) { const h = H(x, z); slo = Math.min(slo, h); shi = Math.max(shi, h); }
  const lamp = D.studyLamp && { x: +(D.studyLamp.x - o.x).toFixed(2), z: +(D.studyLamp.z - o.z).toFixed(2) };
  return { P4, n, off, grp, stops, lamp, hall: TT.shut('hall'), s28: TT.shut('s28'), wallCols: cols(-69.05, -72.7, 0.4) + cols(-71.4, -72.7, 0.4), wallFlat: +(hi - lo).toFixed(2), fore, edge: { built: !!EDGE, n: edge?.length ?? 0, ok: edgeOk, walk: edgeWalk }, strip: [+slo.toFixed(2), +shi.toFixed(2)], doors: TT.doors() };
}, [VALLEY, CEMETERY_PATH]);
const P4 = r.P4, far = CRATER_ORIG.map(([name, x, z], i) => [name, x, z, P4[i] && P4[i][0] === name ? +Math.hypot(P4[i][1] - x, P4[i][2] - z).toFixed(2) : null]);
check('1 the kit\'s 14 crater pieces (4 horned statues, 2 gates, the lantern, 4 dead red trees, 2 stone coffins (?desertbits2112=old: tubs), the warning sign) each within 1.5 m of the original\'s spot', P4.length === 14 && far.every((f) => f[3] != null && f[3] <= 1.5), { far });
check('1 the valley\'s floor within 0.5 m of the original\'s ground (the flagged path\'s bed and the cemetery\'s apron aside)', r.n > 40 && r.off.length === 0, { points: r.n, off: r.off });
const yard = (k) => near(r.grp[k], 4.1, -1.6, 6.5);
check('1 the School group (the master, three pupils) at the mask\'s coffins, every stop of theirs free', ['sc_master', 'sc_pupa', 'sc_pupb', 'sc_pupc'].every(yard) && r.stops.length >= 11 && r.stops.every((s) => s[3] === 'free'), { grp: r.grp, stops: r.stops });
check('1 the dormitory at the new site: its door \'hall\' at (-18.91, 21.2), the crystal beside it, Oni at the door', near(r.hall, -18.91, 21.2, 0.1) && near(r.lamp, -18.03, 19.45, 0.1) && near(r.grp.oni, -17.71, 21.2, 4.0), { hall: r.hall, lamp: r.lamp, oni: r.grp.oni });
check('1 the crew\'s bunkhouse out of the crater: its door \'s28\' on the research post\'s new site', near(r.s28, 84.77, -13.9, 0.1), r.s28);   // (the shut door's out-point, 1 m west of the west face)
// (HARBOURFLAT-2012, the default: the harbour's ground is desertflat.js's planes, the wall's old ground part of the crane's
//  yard (1.3) with its straight rise to the quay and its edge down to the plaza; harbourflat2012.mjs checks those planes.
//  Here: the wall and the forecourt's pieces gone, the ground between the plaza's 0.3 and the quay's 2.3)
const HF = !/harbourflat=old\b/.test(process.env.QUERY || '');
check('1 the harbour: the dormitory wall, its body and rock slab gone, its ground level (under 0.3 m; its east metre is the old bank down to the forecourt, D5\'s)' + (HF ? ' (HARBOURFLAT: the yard\'s planes)' : ''), r.wallCols === 0 && (HF ? r.wallFlat <= 2.05 : r.wallFlat < 0.3), { wallCols: r.wallCols, flat: r.wallFlat });
check('1 the harbour: the forecourt\'s block, the bridge and its stair to the wall\'s old ground gone; the channel filled, the strip level with the plaza (0.3 m, within 0.1 m); nothing stands there but the yard\'s built ramp, walked up and down', r.fore === 0 && r.edge.ok && (!r.edge.built || (r.edge.walk[0] === 'arrived' && Math.abs(r.edge.walk[1] - 1.3) < 0.1 && r.edge.walk[2] === 'arrived' && Math.abs(r.edge.walk[3] - 0.3) < 0.1)) && r.strip[0] > 0.2 && r.strip[1] < (HF ? 1.4 : 0.4), { fore: r.fore, edge: r.edge, strip: r.strip });
const schoolDoor = r.doors.filter((d) => near(d, 4.1, -0.2, 1.6)).sort((a, b) => Math.hypot(a.x - 4.1, a.z + 0.2) - Math.hypot(b.x - 4.1, b.z + 0.2))[0];
const s28Door = r.doors.find((d) => near(d, 85.77, -13.9, 1.6));
console.log('doors', JSON.stringify({ schoolDoor, s28Door }));

// ---------------------------------------------------------------- 2 by the keys
r = await ev(([sd, bd]) => { const o = {};
  TT.put(-2.66, -14.0, Math.PI);
  o.walk = TT.walk([[-2.66, -12.6], [-2.66, -9.4], [0.8, -7.6], [2.6, -5.0], [3.9, -3.6]]); o.at = TT.here(); o.clear = TT.clear();
  if (sd) { const e = P.enter(sd.room); o.in = { r: e.r, room: game.room?.id }; const x = game.room?.exits?.find((q) => !q.room || q.to === 'desert'); if (x && game.room.id !== 'desert') { P.through(x.x, x.z); P.settle(); } o.out = TT.here(); o.outClear = TT.clear(); }
  if (bd) { TT.put(80.0, -13.9, Math.PI / 2); const e = P.enter(bd.room); o.bin = { r: e.r, room: game.room?.id }; const x = game.room?.exits?.[0]; if (x && game.room.id !== 'desert') { P.through(x.x, x.z); P.settle(); } o.bout = TT.here(); o.boutClear = TT.clear(); }
  TT.put(-23.0, 21.0, Math.PI / 2); o.hwalk = TT.walk([[-19.6, 21.2]]); o.hat = TT.here(); o.hclear = TT.clear();
  return o; }, [schoolDoor, s28Door]);
check('2 through the inner gate\'s way, down the valley to the coffins, by the keys', r.walk.r === 'arrived' && r.clear < 0.03, { walk: r.walk, clear: r.clear });
check('2 between the coffins and in at the mask\'s door to the School, and out again before it, clear', !!schoolDoor && r.in?.room === schoolDoor.room && r.out?.room === 'desert' && near(r.out, 4.1, -1.0, 3.0) && r.outClear < 0.03, { door: schoolDoor, in: r.in, out: r.out, clear: r.outClear });
check('2 at the bunkhouse\'s new site: in at its door \'s28\', and out again onto the post\'s yard, clear', !!s28Door && r.bin?.room === s28Door.room && r.bout?.room === 'desert' && near(r.bout, 85.0, -13.9, 3.0) && r.boutClear < 0.03, { door: s28Door, in: r.bin, out: r.bout, clear: r.boutClear });
check('2 from the yacht\'s lane to the dormitory\'s door, by the keys', r.hwalk.r === 'arrived' && r.hclear < 0.03, { walk: r.hwalk, clear: r.hclear });
await browser.close();

// ---------------------------------------------------------------- 3 old saves
const OLD = { bunk: [4.7, -16.0], bunkDoor: [2.47, -17.5], wall: [-69.1, -72.7], hall: [-14.2, 21.2], tub: [1.78, -1.86] };
const loaded = {};
({ browser, page } = await launch());
for (const [k, at] of Object.entries(OLD)) {
  await fromSave('base-07-dig.save.json', '', at);
  loaded[k] = await ev(() => ({ ...TT.here(), clear: TT.clear() }));
}
await browser.close();
const moved = (k) => +Math.hypot(loaded[k].x - OLD[k][0], loaded[k].z - OLD[k][1]).toFixed(2);
check('3 old saves standing in the old bunkhouse and at its old door: on the crater\'s floor, clear', ['bunk', 'bunkDoor'].every((k) => loaded[k].room === 'desert' && loaded[k].clear < 0.03 && moved(k) < 4), { bunk: loaded.bunk, door: loaded.bunkDoor });
check('3 an old save on the dormitory wall\'s old ground: there, on the paving, clear', loaded.wall.room === 'desert' && loaded.wall.clear < 0.03 && moved('wall') < 3, loaded.wall);
check('3 one inside the new hall and one inside a coffin (a tub\'s spot): out beside them, clear', ['hall', 'tub'].every((k) => loaded[k].room === 'desert' && loaded[k].clear < 0.03 && moved(k) > 0.5 && moved(k) < 10), { hall: loaded.hall, tub: loaded.tub });

// ---------------------------------------------------------------- 4 ?desert1812=old
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const G = game, D = G.rooms.desert, o = TT.o;
  const npc = (id) => { const q = G.npcs.find((m) => m.def.id === id); return q && { x: +(q.pos.x - o.x).toFixed(2), z: +(q.pos.z - o.z).toFixed(2) }; };
  const face = G.physics.colliders.some((c) => c.enabled !== false && Math.hypot(c.x - o.x + 69.05, c.z - o.z + 72.7) < 0.4);
  const fore = G.physics.colliders.some((c) => c.enabled !== false && Math.hypot(c.x - o.x + 66.2, c.z - o.z + 72.7) < 0.3) && G.physics.terrain.heightAt(o.x - 63.7, o.z - 72.7) < 0;
  return { d4: !!D.d4, s28: TT.shut('s28'), hall: TT.shut('hall'), face, fore, master: npc('sc_master'), oni: npc('oni') }; });
check('4 ?desert1812=old: no crater pieces; the tower in the crater (its door\'s out-point at (2.47, -17.5)), the hall in the pool, the wall\'s body, the forecourt and its channel, the group at the plaza', !r.d4 && near(r.s28, 2.47, -17.5, 0.1) && near(r.hall, -67.8, -66.41, 0.2) && r.face && r.fore && near(r.master, -58.45, -74.4, 7), r);
await browser.close();
done();
