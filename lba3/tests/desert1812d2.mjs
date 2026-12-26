// DESERT-1812 D2 (docs/lba-maturity/DESERT-1812-D2.md): Kesh and Port Ludo on the original's town block. Short, by the
// game's own movement (the player harness steers with the keys):
//   1  chapter 4 (base-07-dig): each house's door within 1.5 m of the original's door (the study's doors.csv: S39, S35,
//      S36, S38), the fountain, the keyhole house's and the flat house's middles and the café's terrace within 1.5 m of
//      the original's (objects.csv); the plaza's paving at 1.85 m and Baldino's terrace at 3.84 m within 0.5 m
//   2  by the keys, each leg clear and arrived: the oasis's bank up to the plaza; the plaza to Port Ludo's bowls; on to
//      the School's path; back across the plaza and down to the harbour (the pier's foot)
//   3  two old saves: one on the old round plaza (its floor 5 m) lands on the new plaza; one inside a house where it stood
//      (Tarra's old house, (−50, 16)) lands before that house's door now (S36); each on the ground, clear
//   4  ?desert1812=old: the houses' doors, the plaza, the fountain and the glider field as before
//   5  desertpolish4's pieces at the new town: the hatch by the fountain (open and solid in the dry spell, shut after), the café's owner and the trader
//      behind their counters, Baldino's letter box by his door, the lane's end on LBA2's line (the kerb: ?keshbeach=old), the washing line off S35
//   6  the town's lamps, lattice, drying racks and the wire on their spots; each lamp's glass (lamp315) at its lamp, taken
//      by lightlamps.js as a bulb
// SERVE=1 answers this checkout.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
import { LAMP as LAMP2112 } from '../src/game/desertbits2112.js';
const LAMP = LAMP2112 && !/desertbits2112=old(-lamp)?\b(?!-)/.test(process.env.QUERY || '') ? 1 : 0;   // (DESERTBITS-2112: one more double street lamp, north of the harbour's apron)
import { FINISH2112, QUAY2112 } from '../src/game/finish2112.js';
import { DT2 as DT2112 } from '../src/game/deserttown2.js';
import { KB2412, KB_EDGE } from '../src/game/keshbeach2412.js';
const KB = KB2412 && !/(keshbeach|harbourflat|ferryquay2112|deserttown2|finish2112|desertpolish1|dp1fix|desertpolish4)=old\b/.test(process.env.QUERY || '');   // (KESHBEACH-2412: no kerb, no flight, no arch: the sand runs up to the lane's end)
const FIN = FINISH2112 && !/finish2112=old\b/.test(process.env.QUERY || ''), DT2 = DT2112 && !/(deserttown2|harbourflat|ferryquay2112)=old\b/.test(process.env.QUERY || '');   // (DESERTTESTS2-2212)
import { D5 } from '../src/game/desert1812/harbour.js';   // (DESERT-1812 D5: the pier, its head's lantern post and the landing at its end are gone; the landing is the inner quay's)
const SPARE = !/spare2412=old\b/.test(process.env.QUERY || '');   // (SPARE-2412, row 545: the wire coils, the skull signs and two lantern posts by the double lamp gone; ?spare2412=old brings them back)
const { check } = checker({ info: 'always' });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = (k) => !ONLY || ONLY.has(String(k));   // (ONLY=4: that part alone)
let { browser, page } = await launch();
const ev = (f, a) => page.evaluate(f, a);
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// (the original's places, LBA2 scene 60 in our frame: the study's doors and objects)
const ORIG = { s39: [-63.98, -7.65], s35: [-58.07, -21.1], s36: [-43.26, -18.94], s38: [-44.53, -4.02], fountain: [-49.05, -28.47],
  keyhole: [-62.79, -6.47], flat: [-58.2, -17.62], table: [-65.26, -2.82] };
const fromSave = async (name, q, at = null, floor = null) => {
  let v = save(name);
  if (at) { const s = JSON.parse(v); s.room = 'desert'; s.hero.x = 3400 + at[0]; s.hero.z = at[1]; s.hero.angle = 0; delete s.hero.y; delete s.hero.loadFloor;
    if (floor != null) s.hero.floor = { x: s.hero.x, z: s.hero.z, y: floor }; else delete s.hero.floor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(() => { P.settle(); game.regions?.ensure?.('desert', 'test');
    const G = game, D = G.rooms.desert, o = D.group.position;
    window.TT = {
      o, L: (x, z) => ({ x: o.x + x, z: o.z + z }), loc: (p) => p && [+(p.x - o.x).toFixed(2), +(p.z - o.z).toFixed(2)],
      here: () => ({ room: G.room?.id, x: +(G.hero.pos.x - (G.room === D ? o.x : 0)).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - (G.room === D ? o.z : 0)).toFixed(2) }),
      put: (x, z, a = 0) => { const h = G.hero, p = TT.L(x, z); h.pos.set(p.x, G.physics.groundAt(p.x, p.z, 40), p.z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); },
      walk: (pts, tol = 0.6) => { let r = { r: 'none' }; for (const [x, z] of pts) { const w = TT.L(x, z); r = P.go(w.x, w.z, { tol, maxT: 40 }); if (r.r !== 'arrived') return { r: r.r, at: TT.here(), to: [x, z] }; } P.settle(); return { r: r.r, at: TT.here() }; },
      clear: () => { const h = G.hero; return +G.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); },
      sand: () => { const h = G.hero; return +(h.pos.y - G.physics.terrain.heightAt(h.pos.x, h.pos.z)).toFixed(2); },
      H: (x, z) => +G.physics.terrain.heightAt(o.x + x, o.z + z).toFixed(2),
    }; });
};
const dist = (a, b) => +Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(2);

// ---------------------------------------------------------------- 1 the places, chapter 4
let r;
if (on(1) || on(2) || on(5) || on(6)) {
await fromSave('base-07-dig.save.json', '');
r = await ev(() => { const G = game, D = G.rooms.desert, L = TT.loc, o = TT.o;
  const door = (k) => { const d = D.houseDoors.find((q) => q.house === k); return d && { at: L(d), sill: L(d.sill) }; };
  // a house's middle: its body's box collider (the widest box there, its own size)
  const body = (x, z) => { const c = G.physics.colliders.filter((q) => q.type === 'box' && Math.hypot(q.x - o.x - x, q.z - o.z - z) < 2.5 && q.hw > 0.8 && q.hd > 0.8).sort((a, b) => b.hw * b.hd - a.hw * a.hd)[0]; return c && L(c); };
  const pave = [[-49, -24], [-55, -40], [-45, -44], [-60, -24], [-52, -18]].map(([x, z]) => TT.H(x, z));
  const terrace = [[-47, 2], [-43, -6], [-49, -1], [-42, 2]].map(([x, z]) => TT.H(x, z));
  return { s39: door(0), s35: door(4), s36: door(2), s38: { at: L(D.baldino.door), sill: L(D.baldino.door.sill) }, fountain: L(D.dp1Fountain),
    keyhole: body(-62.75, -6.45), flat: body(-58.2, -17.62), cafe: L(D.dp1Cafe?.front), plaza: L(D.plaza), pave, terrace,
    tarra: !!D.houseDoors.find((q) => q.house === 2)?.tarra, s36quiet: (D.quiet613 || []).some((q) => q.id === 'kesh-s36') }; });
for (const k of ['s39', 's35', 's36', 's38']) check(`1 ${k.toUpperCase()}'s door within 1.5 m of the original's (where he stands ${r[k]?.at}: ${r[k] && dist(r[k].at, ORIG[k])} m; its sill ${r[k]?.sill}: ${r[k] && dist(r[k].sill, ORIG[k])} m)`, r[k] && dist(r[k].at, ORIG[k]) < 1.5 && dist(r[k].sill, ORIG[k]) < 1.5, r[k]);
check(`1 S36 is Tarra's door (kesh-house2), no quiet door kesh-s36`, r.tarra && !r.s36quiet, r);
check(`1 the fountain within 1.5 m of the original's (${r.fountain}: ${r.fountain && dist(r.fountain, ORIG.fountain)} m)`, r.fountain && dist(r.fountain, ORIG.fountain) < 1.5, r.fountain);
check(`1 the keyhole house (${r.keyhole}: ${r.keyhole && dist(r.keyhole, ORIG.keyhole)} m), the flat house (${r.flat}: ${r.flat && dist(r.flat, ORIG.flat)} m), the café's terrace (${r.cafe}: ${r.cafe && dist(r.cafe, ORIG.table)} m from the original's table) within 1.5 m`,
  r.keyhole && dist(r.keyhole, ORIG.keyhole) < 1.5 && r.flat && dist(r.flat, ORIG.flat) < 1.5 && r.cafe && dist(r.cafe, ORIG.table) < 1.5, r);
check(`1 the plaza's paving at 1.85 m (${r.pave.join(', ')}) and Baldino's terrace at 3.84 m (${r.terrace.join(', ')}), each within 0.5 m; R.plaza at (${r.plaza})`,
  r.pave.every((h) => Math.abs(h - 1.85) < 0.5) && r.terrace.every((h) => Math.abs(h - 3.84) < 0.5), r);

}
// ---------------------------------------------------------------- 5 desertpolish4's pieces at the new town (chapter 4)
// (tests/desert-polish4.mjs walks them on the island before D2; here: where they stand now)
if (on(5)) {
  r = await ev(async () => { const G = game, D = G.rooms.desert, L = TT.loc, o = TT.o, K = await import('/src/game/desert1812/kesh.js');
    const npc = (id) => { const n = G.npcs.find((q) => q.def.id === id); return n && n.present ? [+(n.pos.x - o.x).toFixed(2), +(n.pos.z - o.z).toFixed(2)] : null; };
    const sh = D.group.getObjectByName('dp4 hatch shut'), op = D.group.getObjectByName('dp4 hatch open'), wp = new sh.position.constructor();
    const piece = (sh.children[0] || sh); piece.getWorldPosition(wp);
    const hatch = [+(wp.x - o.x).toFixed(2), +(wp.z - o.z).toFixed(2)], H0 = [K.HATCH.x, K.HATCH.z], solid = !!D.dp4.hatch?.solidOn, shut = !!sh.visible, open = !!op?.visible;
    const bd = L(D.baldino.door), box = D.dp4.solids.find((q) => Math.hypot(q.x - bd[0], q.z - bd[1]) < 3.5);   // (dp4's solids: desert-local)
    return { phase: D.dp4.phase, hatch, H0, solid, shut, open, fountain: L(D.dp1Fountain), cafe: npc('pl_cafe'), trader: npc('pl_trader'), wash: npc('pl_wash'), line: L(D.dp4.line),
      letterbox: box ? [+box.x.toFixed(2), +box.z.toFixed(2)] : null, baldinoDoor: L(D.baldino.door), C: K.CAFE, Z: K.BAZAAR, arch: K.ARCH.x, kerb: K.KERB.x, s35: K.HOUSES[4],
      dl: (await import('/src/game/desertleft2112.js')).DL2112.kerb, paveEnd: K.STREET.bx + 1 }; });
  const inR = (p, q, pad = 0) => p && p[0] > q.x0 - pad && p[0] < q.x1 + pad && p[1] > q.z0 - pad && p[1] < q.z1 + pad;
  // (desert-1812-all: the hatch 1.3 m clear of the fountain's rim (r 1.3), 3.6 m from its middle: feedback-guard ch05's wedge between them)
  check(`5 the hatch beside the fountain (${r.hatch}, ${dist(r.hatch, r.fountain)} m from it; HATCH ${r.H0}), as the pump's phase has it (${r.phase}: ${r.open ? 'open' : 'shut'}, solid ${r.solid})`, dist(r.hatch, r.H0) < 0.8 && dist(r.hatch, r.fountain) < 4 && (r.phase === 'dry' ? r.open && r.solid : r.shut && !r.solid), r);
  check(`5 the café's owner behind her counter (${r.cafe}) and the trader behind his trestles (${r.trader})`, inR(r.cafe, r.C, 0.2) && inR(r.trader, r.Z, 0.4), { cafe: r.cafe, trader: r.trader, C: r.C, Z: r.Z });
  // (DESERTLEFT-2112: the kerb on the quay street's paving's end (desert.js keshPave cuts it at STREET.bx + 1), 0.15 m
  //  inside it, 2.5 m short of the arch; ?desertleft2112=old(-kerb): under the arch)
  // (DESERTTESTS2-2212: FINISH-2112 ended the paving further west, at QUAY2112.x0, and laid the flight from there up to
  //  the arch: the kerb is on the paving's new end, the flight fills the ground from it to the arch, no gap of 1 m)
  // (KESHBEACH-2412: LBA2 has neither street nor kerb: the town's paving ends in one straight edge where the arch stood,
  //  the sand before it; nothing to read there any more. ?keshbeach=old: the kerb)
  r.paveEnd = r.dl && FIN ? QUAY2112.x0 : r.paveEnd; r.flightTop = r.dl && FIN ? QUAY2112.x1 : null;
  if (KB) check(`5 Baldino's letter box by his door (${r.letterbox}, door ${r.baldinoDoor}); the lane's end (x ${KB_EDGE.x}) on LBA2's line, where the arch stood (${r.arch})`, !!r.letterbox && dist(r.letterbox, r.baldinoDoor) < 3.5 && Math.abs(KB_EDGE.x - r.arch) < 1, r);
  else check(`5 Baldino's letter box by his door (${r.letterbox}, door ${r.baldinoDoor}); the kerb ${r.dl ? 'on the street\'s paving\'s end' : 'under the arch'} (x ${r.kerb}, the paving's end ${r.paveEnd}, the arch ${r.arch})`, !!r.letterbox && dist(r.letterbox, r.baldinoDoor) < 3.5 && (r.dl ? Math.abs(r.kerb - (r.paveEnd - 0.15)) < 0.01 && (FIN ? r.arch - r.flightTop < 1 : r.arch - r.kerb < 3) : r.kerb === r.arch), r);
  const rd = await ev(() => { const D = game.rooms.desert, back = TT.here(), use = (id) => { const q = D.reads.find((w) => w.id === id); if (!q) return null; const u = P.use(q.x, q.z, { near: 0.8, match: 1.5 }); P.settle(); return { r: u.r, id: u.target?.id, at: TT.here() }; };
    TT.put(-43.8, -3); const note = use('baldnote'); TT.put(-69, 0.8, Math.PI / 2); const kerb = use('kerb'); const up = TT.walk([[-61.5, 0.85], [-59.6, 0.85]]); TT.put(back.x, back.z); return { note, kerb, up }; });
  if (KB) check('5 by the keys: Baldino\'s letter box read from his terrace; no kerb to read on the beach; from it up the sand onto the lane\'s end', rd.note?.r === 'used' && rd.note.id === 'baldnote' && rd.kerb === null && rd.up.r === 'arrived' && rd.up.at.y > KB_EDGE.y - 0.02 && rd.up.at.y < KB_EDGE.y + 0.25, rd);
  else check('5 by the keys: Baldino\'s letter box read from his terrace, the kerb read from the quay street, and on over it up to the arch', rd.note?.r === 'used' && rd.note.id === 'baldnote' && rd.kerb?.r === 'used' && rd.kerb.id === 'kerb' && rd.up.r === 'arrived', rd);
  const s = r.s35, inS35 = (p) => p && Math.abs(p[0] - s.x) < s.w / 2 + 0.3 && Math.abs(p[1] - s.z) < s.d / 2 + 0.3;
  check(`5 the washing line (${r.line}) and the washerwoman (${r.wash}) outside the flat house S35`, !inS35(r.line) && !inS35(r.wash), { line: r.line, wash: r.wash, s35: s });
}
// ---------------------------------------------------------------- 6 the town's lamps, its lattice and the wire (chapter 4)
// (the kit's pieces on the original's spots, keshd2.js; each lamp's glass the kit's `glass` slot, userData.lamp315, taken
//  by lightlamps.js as a bulb (marked look613): out by day, lit by the hour)
if (on(6)) {
  r = await ev(async () => { const G = game, D = G.rooms.desert, o = TT.o, K = D.keshD2;
    if (!K) return { none: true };
    const glass = [], V = new (G.camera.position.constructor)();
    D.group.traverse((m) => { if (!m.isMesh) return; const ms = Array.isArray(m.material) ? m.material : [m.material]; if (!ms.some((q) => q?.userData?.lamp315)) return;
      const P = m.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 4000));
      for (let i = 0; i < P.count; i += st) { V.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); glass.push([V.x, V.y, V.z]); } });
    const lit = []; D.group.traverse((m) => { if (!m.isMesh) return; for (const q of (Array.isArray(m.material) ? m.material : [m.material])) if (q?.userData?.lamp315) lit.push(!!q.userData.look613); });
    const lamps = K.lamps.map((l) => { let d = Infinity; for (const g of glass) d = Math.min(d, Math.hypot(g[0] - l.x, g[1] - l.y, g[2] - l.z)); return { name: l.name, at: [+(l.x - o.x).toFixed(2), +(l.z - o.z).toFixed(2)], d: +d.toFixed(2) }; });
    const n = (k) => K.pieces.filter((p) => p.name === k).length;
    const pieces = Object.fromEntries(['streetLampDouble', 'lanternPost', 'doorLantern', 'latticePanel', 'latticePillar', 'dryingRack', 'wireRun', 'warnSign'].map((k) => [k, n(k)]));
    return { pieces, lamps, far: lamps.filter((l) => l.d > 0.6), bulbs: lit.length, marked: lit.filter(Boolean).length }; });
  check(`6 the pieces on their spots: ${JSON.stringify(r.pieces)}`, !r.none && r.pieces.streetLampDouble === 2 + LAMP && r.pieces.lanternPost === (D5 ? 8 : 9) - (KB ? 1 : 0) - (SPARE ? 2 : 0) && r.pieces.doorLantern === 3 && r.pieces.latticePanel === 12 && r.pieces.latticePillar === 7 && r.pieces.dryingRack === 2 && r.pieces.wireRun === (SPARE ? 0 : 3) && r.pieces.warnSign === (SPARE ? 0 : 2), r.pieces);
  check(`6 each of the ${r.lamps?.length} lamps has its glass (lamp315) at its lamp spot, and lightlamps takes that glass as a bulb (${r.marked}/${r.bulbs} glass materials marked)`, r.lamps?.length === (D5 ? 15 : 16) + 2 * LAMP - (KB ? 1 : 0) - (SPARE ? 2 : 0) && !r.far.length && r.bulbs > 0 && r.marked === r.bulbs, { far: r.far, bulbs: r.bulbs, marked: r.marked });
}
// ---------------------------------------------------------------- 2 by the keys
if (on(2)) {
const LEGS = [
  ['the oasis\'s bank up to the plaza', null, [[-50, 34], [-48, 26], [-44, 17], [-41.5, 12], [-41, 8], [-40.6, 2], [-40.8, -4], [-45, -9], [-51, -12], [-51.5, -18], [-52, -22.5], [-49.6, -24.4]]],
  ['the plaza to Port Ludo\'s bowls', [-49.6, -24.4], [[-54, -30], [-57, -33.5], [-61.5, -38.8]]],
  ['Port Ludo\'s bowls to the School\'s path', [-61.5, -38.8], [[-52, -41], [-45, -44], [-45.5, -48], [-49, -57]]],
  ['the School\'s path back across the plaza and down to the harbour', [-49, -57], D5
    ? [[-45, -46], [-45, -55], [-52, -70], [-60, -69.3], [-66, -68.7], [-75, -68.8], [-80.2, -68.6], [-81.2, -62.5], [-82.4, -57.5], [-82.4, -53]]   // (D5: the harbour's plaza, the north quay, down the arm to the landing)
    : [[-45, -46], [-46, -32], [-55, -24], [-61.5, -22.2], [-63.8, -16.5], [-67.5, -10], [-68.5, -1], [-78, 1.5], [-88, 3.5], [-100, 4]]],
];
for (const [name, from, pts] of LEGS) {
  r = await ev(({ from, pts }) => { const D = game.rooms.desert;
    if (from) TT.put(from[0], from[1], 0); else { const e = D.oasisEdge; TT.put(e.x - TT.o.x, e.z - TT.o.z, 0); }
    const o = { from: TT.here() }; o.walk = TT.walk(pts, 0.7); o.clear = TT.clear(); o.sand = TT.sand(); return o; }, { from, pts });
  check(`2 ${name} by the keys, clear (from ${r.from.x}, ${r.from.z} to ${r.walk.at?.x}, ${r.walk.at?.z})`, r.walk.r === 'arrived' && r.clear < 0.03, r);
}
r = await ev(() => { const D = game.rooms.desert, d = D.dock; return { dock: TT.loc(d), here: TT.here() }; });
check(`2 on the ${D5 ? 'quay' : 'pier'}: ${dist([r.here.x, r.here.z], r.dock)} m from the ferry's landing (${r.dock})`, dist([r.here.x, r.here.z], r.dock) < 10, r);
}
await browser.close();

// ---------------------------------------------------------------- 3 two old saves
if (on(3)) for (const [name, at, floor, want] of [['on the old round plaza (-52, 2), its floor 5 m', [-52, 2], 5.0, 'plaza'], [`on the old round plaza (-50, 2)${DT2 ? ', where a rock of the terrace stands now' : ''}, its floor 5 m`, [-50, 2], 5.0, DT2 ? 'beside' : 'plaza'], ['in Tarra\'s old house (-50, 16), its floor 5 m', [-50, 16], 5.0, 'door2']]) {
  ({ browser, page } = await launch());
  await fromSave('base-07-dig.save.json', '', at, floor);
  r = await ev(() => { const D = game.rooms.desert, d2 = D.houseDoors.find((q) => q.house === 2); return { at: TT.here(), clear: TT.clear(), sand: TT.sand(), plaza: TT.loc(D.plaza), door2: TT.loc(d2) }; });
  // (DESERTTESTS2-2212: DESERTTOWN2-2112 laid the terrace on the original's level there and stood the original's rocks on it:
  //  one saved where a rock stands now steps out beside it, on the terrace, and walks to the plaza from there; one saved on
  //  the old plaza's open ground goes to the new plaza as before)
  if (want === 'beside') {
    r.walk = await ev(() => TT.walk([[-46.4, 1], [-42.8, 1], [-41.2, -1], [-41.2, -7], [-43.6, -9.4], [-46, -9.4], [-49.6, -12.6], [-50, -18.6], [-50.8, -22.2], [-49.6, -23.8]], 0.7));
    check(`3 an old save ${name} loads beside it: (${r.at.x}, ${r.at.z}), ${dist([r.at.x, r.at.z], at)} m from where it was made, on the terrace, clear; by the keys on to the plaza`,
      r.at.room === 'desert' && dist([r.at.x, r.at.z], at) < 2 && Math.abs(r.at.y - 3.85) < 0.1 && r.clear < 0.03 && Math.abs(r.sand) < 0.15 && r.walk.r === 'arrived' && dist([r.walk.at.x, r.walk.at.z], r.plaza) < 2.5, r);
    await browser.close(); continue;
  }
  const goal = r[want];
  check(`3 an old save ${name} loads ${want === 'plaza' ? 'on the new plaza' : 'before S36\'s door'}: (${r.at.x}, ${r.at.z}), ${dist([r.at.x, r.at.z], goal)} m from it, on the ground, clear`,
    r.at.room === 'desert' && dist([r.at.x, r.at.z], goal) < 2.5 && r.clear < 0.03 && Math.abs(r.sand) < 0.15, r);
  await browser.close();
}

// ---------------------------------------------------------------- 4 ?desert1812=old
if (on(4)) {
({ browser, page } = await launch());
await fromSave('base-07-dig.save.json', '&desert1812=old');
r = await ev(() => { const D = game.rooms.desert, L = TT.loc; return { d0: L(D.houseDoors.find((q) => q.house === 0)), d2: L(D.houseDoors.find((q) => q.house === 2)), plaza: L(D.plaza), fountain: L(D.dp1Fountain), baldino: L(D.baldino.door),
  glider: L(game.travel?.points?.desert_glider || null), ground: TT.H(-50, 2) }; });
check(`4 ?desert1812=old: house 0's door (${r.d0}), Tarra's (${r.d2}), Baldino's (${r.baldino}), the plaza (${r.plaza}), the fountain (${r.fountain}) as before; the plaza's ground ${r.ground} m`,
  dist(r.d0, [-58.88, -4.63]) < 0.05 && dist(r.d2, [-50.6, 12.4]) < 0.05 && dist(r.baldino, [-50.68, -1.55]) < 0.05 && dist(r.plaza, [-50, 2]) < 0.01 && dist(r.fountain, [-78.6, -1.3]) < 0.01 && Math.abs(r.ground - 5) < 0.05, r);
await browser.close();
}
done();
