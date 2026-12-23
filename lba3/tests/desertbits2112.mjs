// DESERTBITS-2112 (src/game/desertbits2112.js, desertbits2112build.js; docs/lba-maturity/DESERTBITS-2112.md): three things
// of LBA2's back on their spots. Short, chapter 4 (base-07-dig), the island built as in play:
//   1  deck     the original's size and place, one floor all over, nothing standing through it, level with the plain at the
//               gate; the gate on its spot, the bell in it over his head, its read at the gate
//   2  walks    by the keys through the gate to the sea end and back; Up held off every side of it, with and without a
//               jump, and from every spot round it he can stand on: back to the plain
//   3  saves    made on the old jetty, on its head, and in the water and the slots beside it: on the floor, free, and out
//   4  lamp     one double street lamp on the apron's edge, no pillar in it; level round it; its glass the kit's
//   5  coffins  both on the original's spots at its size, solid; the door's lane clear; the School's acts want no water
//   6  ?desertbits2112=old: the jetty, the pillar, the tubs
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), SAVE); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, T = G.physics.terrain, THREE = await import('three');
    const meshes = []; D.group.traverse((q) => { if (q.isMesh && q.visible !== false && q.material?.visible !== false) meshes.push(q); });
    const ray = new THREE.Raycaster();
    window.TT = { o, D, B: await import('./src/game/desertbits2112.js'), H: (x, z) => T.heightAt(o.x + x, o.z + z), G: (x, z, y = 40) => G.physics.groundAt(o.x + x, o.z + z, y),
      here: () => ({ x: +(G.hero.pos.x - o.x).toFixed(2), y: +G.hero.pos.y.toFixed(2), z: +(G.hero.pos.z - o.z).toFixed(2) }),
      put: (x, z, a = 0, y) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, y ?? G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false; P.settle(); },
      go: (x, z, tol = 0.5, maxT = 30) => { const r = P.go(o.x + x, o.z + z, { tol, maxT }); return r.r; },
      free: (x, z, y, r = 0.35) => !G.physics.blockedAt(o.x + x, o.z + z, y ?? G.physics.groundAt(o.x + x, o.z + z, 40), r),
      down: (x, z, y = 1.6, far = 6, skip = 'sea') => { ray.set(new THREE.Vector3(o.x + x, y, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = far; const h = ray.intersectObjects(meshes, false).find((h) => h.object.name !== 'sea' && h.object.name !== skip); return h ? h.point.y : -9; },
      cols: (x, z, r = 0.3) => G.physics.colliders.filter((c) => c.enabled !== false && Math.hypot(c.x - o.x - x, c.z - o.z - z) < r).map((c) => [c.type, +(c.hw ?? c.r).toFixed(2), +(c.hd ?? c.r).toFixed(2), +c.top.toFixed(2)]) };
    TT.put(-117, -67, 0); });
  return { browser, ev };
}

let S = await session('');
// ---------------------------------------------------------------- 1, 2, 3 the deck
const d = await S.ev(() => { const { DK } = TT.B, o = TT.o, G = game, out = { bad: [], gap: [] };
  // every 0.2 m over its 5.85 × 3.42 m: the floor he stands on and the floor drawn, one height; no ground up through it
  let n = 0; for (let x = DK.x1 + 0.1; x < DK.x0 - 0.05; x += 0.2) for (let z = DK.z - DK.w / 2 + 0.07; z < DK.z + DK.w / 2 - 0.05; z += 0.19) { n++; const w = TT.G(x, z), s = TT.down(x, z), h = TT.H(x, z), corner = x > DK.x0 - 0.45 && Math.abs(z - DK.z) > DK.w / 2 - 0.65;   // (its two shore corners go under the ring's foot, as the original's: up to 0.16 m of rock over them, the one floor there)
    if (corner ? Math.abs(w - s) > 0.03 || w > DK.top + 0.17 : Math.abs(w - DK.top) > 0.005 || Math.abs(s - DK.top) > 0.03 || h > DK.top - 0.02) out.bad.push([+x.toFixed(2), +z.toFixed(2), +w.toFixed(2), +s.toFixed(2), +h.toFixed(2)]); }
  out.n = n; out.size = [+(DK.x0 - DK.x1).toFixed(2), DK.w]; out.mid = [+((DK.x0 + DK.x1) / 2).toFixed(2), DK.z];
  // the way on from the plain, every 0.1 m through the gate: the biggest step
  let last = TT.G(-120.5, -66.7), step = 0; for (let x = -120.6; x > -124; x -= 0.1) { const g = TT.G(x, -66.7); step = Math.max(step, Math.abs(g - last)); last = g; } out.step = +step.toFixed(3);
  out.posts = [[-122.41, -67.69], [-122.41, -65.69]].map(([x, z]) => TT.cols(x, z, 0.1).length);
  const b = TT.D.reads.find((q) => q.id === 'bell'); out.read = [+(b.x - o.x).toFixed(2), +(b.z - o.z).toFixed(2), b.r];
  // the bell's lowest point over the ground, straight up under it
  let lo = 9; for (let y = 1.4; y < 4.5; y += 0.05) { const h = TT.down(-122.41, -66.66, y, 0.06); if (h > -9 && h > 1.5) { lo = h; break; } } out.bellOver = +(lo - TT.G(-122.41, -66.66)).toFixed(2);
  return out; });
check('1 the deck 5.85 × 3.42 m on the original\'s spot, one floor all over (walked and drawn), no ground or rock through it; no step over 0.1 m on the way on', d.n > 400 && d.bad.length === 0 && d.size[0] === 5.85 && Math.hypot(d.mid[0] + 125.72, d.mid[1] + 66.98) < 0.05 && d.step < 0.1, { ...d, bad: d.bad.slice(0, 8), badN: d.bad.length });
check('1 the gate\'s two posts on the original\'s spots, the bell in it over his head (1.9 m or more), its read at the gate', d.posts.every((q) => q > 0) && d.bellOver > 1.9 && Math.hypot(d.read[0] + 122.41, d.read[1] + 66.69) < 1, d);

const w = await S.ev(() => { const { DK } = TT.B, G = game, h = G.hero, out = { on: [], off: [], spots: [], n: 0 };
  TT.put(-116, -65.5, -Math.PI / 2); out.on = [TT.go(-121.2, -66.7), TT.go(-124, -66.8), TT.go(-128.0, -67)]; out.end = TT.here(); out.back = [TT.go(-124, -66.8), TT.go(-117, -67)];
  TT.put(-121.4, -66.7, -Math.PI / 2); let it = G.findInteractable(); out.bellE = it?.kind || null; TT.put(-123.4, -66.7, Math.PI / 2); it = G.findInteractable(); out.bellW = it?.kind || null;
  const back = (id) => { out.n++; const at = TT.here(), r = TT.go(-117, -67, 0.8, 25); if (r !== 'arrived') out.off.push([id, at, r, TT.here()]); };
  for (const x of [-123.2, -124.4, -125.6, -126.8, -128]) for (const a of [Math.PI, 0]) for (const jump of [false, true]) { TT.put(x, DK.z, a); for (let k = 0; k < 6; k++) { h.angle = a; P.holdFor(jump && k === 2 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.3); } P.settle(); back([x, a ? 'north' : 'south', jump]); }
  // how near the edge he comes on both sides, all along it
  out.edge = []; for (const x of [-123.3, -124, -125, -126, -127, -128]) for (const a of [Math.PI, 0]) { TT.put(x, DK.z, a); for (let k = 0; k < 6; k++) { h.angle = a; P.holdFor(['ArrowUp'], 0.3); } P.settle(); const p = TT.here(); out.edge.push([x, +(DK.w / 2 - Math.abs(p.z - DK.z)).toFixed(2), p.y]); }
  for (const z of [-68.2, -67, -65.8]) for (const jump of [false, true]) { TT.put(-127.2, z, -Math.PI / 2); for (let k = 0; k < 6; k++) { h.angle = -Math.PI / 2; P.holdFor(jump && k === 2 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.3); } P.settle(); back(['end', z, jump]); }
  let m = 0; const R = TT.R || null;
  for (let x = -131.5; x <= -121; x += 0.4) for (let z = -71.5; z <= -62.5; z += 0.4) { if (x < DK.x0 + 0.3 && Math.abs(z - DK.z) < DK.w / 2 + 0.05 && x > DK.x1 - 0.05) continue; const g = TT.H(x, z); if (g < -0.75 || !TT.free(x, z, g, 0.33)) continue; TT.put(x, z, 0, g); if (Math.abs(TT.here().y - g) > 0.3) continue; m++; back(['spot', +x.toFixed(1), +z.toFixed(1)]); }
  out.m = m; return out; });
check('2 by the keys through the gate to the deck\'s sea end and back; the bell answers from the shore and from the deck', [...w.on, ...w.back].every((r) => r === 'arrived') && w.end.x < -127.3 && w.end.y > 1.25 && !!w.bellE && !!w.bellW, { on: w.on, end: w.end, back: w.back, bell: [w.bellE, w.bellW] });
check('2 he walks its whole width: to 0.1 m from the edge or nearer on both sides, all along it, still on the boards', w.edge.every((e) => e[1] < 0.1 && e[2] === 1.31), w.edge);
check(`2 off every side of it, with and without a jump (26 tries), and from each of ${w.m} spots round it: back to the plain`, w.n >= 30 && w.off.length === 0, { tries: w.n, off: w.off });

const sv = await S.ev(() => { const o = TT.o, out = [];
  for (const [x, z, y] of [[-124, -67, 1.15], [-128, -67, 1.15], [-130.5, -67, 1.15], [-130.5, -68.2, 1.15], [-129.8, -65.8, 1.15], [-122.4, -67.7, 1.3], [-123.4, -68.4, 0.6], [-124.2, -65.5, 0.4], [-125.6, -68.4, -0.2], [-125.6, -65.4, -0.4], [-126.2, -69.2, -0.6], [-126.2, -64.8, -0.7]]) {
    const s = TT.D.saneSpot?.({ x: o.x + x, z: o.z + z, a: 0, loadFloor: y }) || { x: o.x + x, z: o.z + z }, h = game.hero; h.pos.set(s.x, game.physics.groundAt(s.x, s.z, 40), s.z); h.vy = 0; game.step(0.5); P.settle();
    const at = TT.here(), fl = +(at.y - TT.G(at.x, at.z, at.y + 0.5)).toFixed(3), free = TT.free(at.x, at.z, at.y, 0.3), out1 = TT.go(-117, -67, 0.8, 25);
    out.push({ from: [x, z], at, moved: +Math.hypot(at.x - x, at.z - z).toFixed(1), fl, free, out: out1 }); }
  return out; });
check('3 saves on the old jetty, its head, and in the water and the slots beside it: on the floor, free, and he walks out to the plain', sv.every((s) => Math.abs(s.fl) < 0.03 && s.free && s.out === 'arrived' && s.moved < 6), sv);

// ---------------------------------------------------------------- 4 the lamp, 5 the coffins
const l = await S.ev(() => { const o = TT.o, K = TT.D.keshD2, near = K.lamps.filter((q) => Math.hypot(q.x - o.x + 67.03, q.z - o.z + 90.63) < 1), P0 = K.pieces.filter((q) => Math.hypot(q.x - o.x + 67.03, q.z - o.z + 90.63) < 0.5);
  const hs = []; for (let k = 0; k < 12; k++) for (const r of [0.65, 0.9]) hs.push(+TT.G(-67.03 + r * Math.sin(k * Math.PI / 6), -90.63 + r * Math.cos(k * Math.PI / 6)).toFixed(3));
  TT.put(-69, -89, 0); const round = [TT.go(-68.6, -92), TT.go(-68.6, -89), TT.go(-68.4, -90.6)];
  return { pieces: P0.map((q) => [q.name, +q.y.toFixed(2)]), lamps: near.length, cols: TT.cols(-67.03, -90.63, 0.2), hs: [Math.min(...hs), Math.max(...hs)], round }; });
check('4 one double street lamp there, its two lamps up, no pillar\'s colliders; the ground level round its foot; past it by the keys', l.pieces.length === 1 && l.pieces[0][0] === 'streetLampDouble' && l.pieces[0][1] === 1.3 && l.lamps === 2 && l.cols.length === 2 && l.hs[1] - l.hs[0] < 0.02 && l.round.every((r) => r === 'arrived'), l);
const c = await S.ev(async () => { const C = await import('./src/game/desert1812/crater.js'), o = TT.o, G = game, out = { at: TT.D.d4.pieces.filter((q) => q.name === 'stoneCoffin' || q.name === 'stoneTub').map((q) => [q.name, q.x, q.z, q.y]) };
  // (from its middle outward to its edge, across the shoulders and along the middle, 5 cm apart; its height: the top over the ground)
  out.size = [[6.59, -1.44], [1.78, -1.86]].map(([x, z]) => { let hi = 0; const run = (dx, dz, ox = 0, oz = 0) => { let k = 0; for (; k < 45; k++) { const h = TT.down(x + ox + dx * k * 0.05, z + oz + dz * k * 0.05, 2.1, 1.6, 'drawBatch'); if (h < 1.15) break; hi = Math.max(hi, h); } return (k - 0.5) * 0.05; };
    return [+(run(1, 0, 0, 0.72) + run(-1, 0, 0, 0.72)).toFixed(2), +(run(0, 1) + run(0, -1)).toFixed(2), +(hi - 0.3).toFixed(2)]; });
  // the lane: from the path's last points to the door, his body's width clear all the way, 1.2 m either side of its axis between the coffins
  out.lane = []; for (let z = -5; z <= -1; z += 0.25) for (const x of [3.3, 3.7, 4.1, 4.5, 4.9]) if (!TT.free(x, z, 0.3, 0.33)) out.lane.push([x, z]);
  TT.put(4.1, -5.5, 0); const h = G.hero; out.push = []; for (const [x, z, a] of [[1.78, -4.3, 0], [3.4, -2, -Math.PI / 2], [5.0, -1.8, Math.PI / 2]]) { TT.put(x, z, a); for (let k = 0; k < 5; k++) { h.angle = a; P.holdFor(k === 2 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.3); } P.settle(); const at = TT.here(), hw = (q) => Math.abs(at.x - q[0]) < 0.95 && Math.abs(at.z - q[1]) < 1.65; out.push.push([at, hw([6.59, -1.44]) || hw([1.78, -1.86]), TT.go(4.1, -5.2)]); }
  // saves made where the east coffin and the strip behind it are shut now, and on both of them
  out.saves = [[6.59, -1.44], [7.2, -2.2], [6.0, -0.4], [7.3, -0.6], [5.9, -2.9], [7.9, -1.4], [8.0, -2.6], [1.78, -1.86]].map(([x, z]) => { const s = TT.D.saneSpot?.({ x: o.x + x, z: o.z + z, a: 0, loadFloor: 0.3 }) || { x: o.x + x, z: o.z + z }; h.pos.set(s.x, G.physics.groundAt(s.x, s.z, 40), s.z); h.vy = 0; G.step(0.5); P.settle(); const at = TT.here(); return [[x, z], at, G.room === TT.D && at.y < 0.6 && TT.free(at.x, at.z, at.y, 0.3), TT.go(4.1, -5.2)]; });
  // the master and the pupils at their rounds for 12 minutes, Twinsen up the valley: each comes to its stops, none in a coffin nor shut in beside one
  TT.put(-2.6, -9, 0); out.group = {}; const ids = ['sc_master', 'sc_pupa', 'sc_pupb', 'sc_pupc'], find = (id) => G.npcs.find((n) => (n.def?.id || n.id) === id); for (const id of ids) out.group[id] = { stops: {}, inside: 0 };
  for (let t = 0; t < 2880; t++) { G.step(0.25); for (const id of ids) { const n = find(id); if (!n) continue; const x = n.pos.x - o.x, z = n.pos.z - o.z, q = out.group[id]; if (n.stop && ['dwell', 'chat'].includes(n.st)) { const S = C.SCHOOL_ROUND[id].find((e) => e[0] === n.stop.id); if (S && Math.hypot(x - C.SCHOOL_YARD.x - S[1], z - C.SCHOOL_YARD.z - S[2]) < 1.2) q.stops[S[0]] = t >> 2; } if (t % 60 === 0) (q.log ||= []).push([n.st, n.stop?.id, +x.toFixed(1), +z.toFixed(1)].join(' ')); if ([[6.59, -1.44], [1.78, -1.86]].some(([a, b]) => Math.abs(x - a) < 0.95 && Math.abs(z - b) < 1.65)) q.inside++; } }
  out.missed = ids.flatMap((id) => C.SCHOOL_ROUND[id].filter((e) => !(out.group[id].stops[e[0]] > 420)).map((e) => e[0]));   // (not at it in the last five minutes: stuck somewhere)
  for (const id of ids) { if (!C.SCHOOL_ROUND[id].some((e) => out.missed.includes(e[0]))) delete out.group[id].log; }
  out.acts = Object.values(C.SCHOOL_ROUND).flat().map((q) => q[5] + (q[7]?.carry ? '+' + q[7].carry : '')).filter((q) => q !== 'stand'); out.stops = Object.values(C.SCHOOL_ROUND).flat().filter(([, dx, dz]) => !TT.free(C.SCHOOL_YARD.x + dx, C.SCHOOL_YARD.z + dz, 0.3, 0.3)).map((q) => q[0]);
  return out; });
check('5 two coffins on the original\'s spots, its size (3.34 × 1.93 m, 1.65 high; 0.15 m less each way at most)', c.at.length === 2 && c.at.every((q) => q[0] === 'stoneCoffin') && Math.abs(c.at[0][1] - 6.59) < 0.05 && Math.abs(c.at[1][1] - 1.78) < 0.05 && c.size.every(([a, b, h]) => a > 1.7 && a < 2 && b > 3.1 && b < 3.45 && h > 1.4 && h < 1.7), { at: c.at, size: c.size });
check('5 saves where the east coffin stands now, behind it and on the west one: in the yard, free, and away by the keys', c.saves.every((q) => q[2] && q[3] === 'arrived'), c.saves);
check('5 the master and the three pupils at their rounds, 12 minutes: each still comes to every stop of its own at the end, none in a coffin', c.missed.length === 0 && Object.values(c.group).every((q) => q.inside === 0), { missed: c.missed, group: c.group });
delete c.saves; delete c.group;
check('5 the door\'s lane between them clear; Up held and a jump at each: not in it nor on it, and away; the School\'s stops free, its acts all stood, none at water', c.lane.length === 0 && c.push.every((q) => !q[1] && q[2] === 'arrived') && c.acts.length === 0 && c.stops.length === 0, c);
await S.browser.close();

S = await session('&desertbits2112=old');
const old = await S.ev(() => ({ deck: [+TT.G(-130, -67).toFixed(2), +TT.G(-125, -68.4).toFixed(2)], lamp: TT.D.keshD2.pieces.filter((q) => Math.hypot(q.x - TT.o.x + 67.03, q.z - TT.o.z + 90.63) < 0.5).length, pillar: TT.cols(-67, -90.6, 0.1).some((c) => c[3] > 5), tubs: TT.D.d4.pieces.filter((q) => q.name === 'stoneTub').length }));
check('6 ?desertbits2112=old: the narrow jetty, the pillar, the two tubs', old.deck[0] === 1.15 && old.deck[1] < 1.1 && old.lamp === 0 && old.pillar && old.tubs === 2, old);
await S.browser.close();
done();
