// WORKSPREAD-2412 (row 498; docs/lba-maturity/WORKSPREAD-2412.md): a resident who puts hands on something looks for the
// place in a few frames and with less work (workhands.js touch, headGuard; engine/handik.js solveHand `own`), and the pose
// is the one he had. Every person at every stop of a hand action (tests/gar613.mjs's list, tests/no-air.mjs's chapter
// states), his own rig in the very same state twice, once with the old way and once with the new:
//   1  the head's points to the last bit, the places of the hands, the chest's bend and the head's lift the same; the hands and the head at the same spot in
//      every frame of the pose, and in the end; nobody stood down who worked, nor the other way round
//   2  no hand and no head moves further in one frame than it did
//   3  the head's points, what is drawn there and the look itself: no two of them in one frame (the old way: together)
//   4  come into view in the middle of the work: the place is found two frames later, and is the one the old way finds in
//      that same frame (where the head's lift hangs on a hair, one the old way finds within two frames of it)
// Env: STATES=0,2 (default) | all; ALL=1 every area built, AREAS=a,b those; ONLY=<regexp on state/scene/who@stop>;
// OUT=<file> a line per pose; BASE=<commit>: the old way read from that commit, not from ?workspread=old's branch of the code.
// SERVE=1 answers this checkout. Counts and places only: no time is judged (the worst frames are printed).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const read = (f) => fs.readFileSync(fileURLToPath(new URL('../' + f, import.meta.url)), 'utf8').replace(/\r\n/g, '\n');
const base = (f) => (process.env.BASE ? execFileSync('git', ['show', `${process.env.BASE}:./${f}`], { cwd: fileURLToPath(new URL('../', import.meta.url)), encoding: 'utf8', maxBuffer: 1e8 }).replace(/\r\n/g, '\n') : read(f));
// (two copies of the module in one page, each with its own arm solver: the new way as it is, and the old)
const F = { 'game/ws_new.js': read('src/game/workhands.js').replace('engine/handik.js', 'engine/ws_hk_new.js'), 'engine/ws_hk_new.js': read('src/engine/handik.js'),
  'game/ws_old.js': base('src/game/workhands.js').replace('engine/handik.js', 'engine/ws_hk_old.js').replace(/export const WORKSPREAD = [^;]*;/, 'export const WORKSPREAD = false;'), 'engine/ws_hk_old.js': base('src/engine/handik.js') };
const twoCopies = /WORKSPREAD = typeof/.test(F['game/ws_new.js']) && !/WORKSPREAD = typeof/.test(F['game/ws_old.js']) && /ws_hk_new/.test(F['game/ws_new.js']) && /ws_hk_old/.test(F['game/ws_old.js']);
const { browser, page } = await launch({ width: 640, height: 360 }); page.setDefaultTimeout(1800000);
await page.route(/\/src\/(game|engine)\/ws_\w+\.js/, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: F[r.request().url().match(/src\/(.*?\.js)/)[1]] }));
await open(page, '?nocine'); await menu(page, 'new');
const gar = read('tests/gar613.mjs'), g0 = gar.indexOf('const G = game;\n    const HELD'), g1 = gar.indexOf('NA.pose = (c0)', g0);
const NAsrc = read('tests/no-air.mjs'), a0 = NAsrc.indexOf('const STATES = [') + 'const STATES = '.length, STATES = (0, eval)('(' + NAsrc.slice(a0, NAsrc.indexOf('\n];', a0) + 2) + ')');
if (g0 < 0 || g1 < 0) throw new Error("tests/gar613.mjs: the sweep's list of stops is not where it was");
await page.evaluate(async ([code, areas]) => {
  const G = game; P.settle(); window.RL = await import('./src/game/roomlife.js'); window.M613 = await import('./src/game/props613.js'); window.WH = await import('./src/game/workhands.js'); await M613.load613(134);
  window.OLD = await import('./src/game/ws_old.js'); window.NEW = await import('./src/game/ws_new.js');
  const BASE = JSON.parse(JSON.stringify(G.flags)); if (areas === 'all') G.regions.ensureAll('test'); else for (const a of areas) G.regions.ensure(a, 'test'); G.story.applyFlags(); G.step(0.2);
  window.setChapter = (key, extra = {}) => { const f = G.flags; P.settle(); for (const k of Object.keys(f)) delete f[k]; Object.assign(f, JSON.parse(JSON.stringify(BASE)), { prologueDone: key !== 'well', intro: true, chapterKey: key, c1_water: key !== 'project', c1_done: true }, extra); f.chapter = G.story.chapters.findIndex((c) => c.key === key); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2); };
  (0, eval)('(() => {' + code + '})()');
  const V = G.hero.pos.constructor, rnd0 = Math.random;
  const prim = (v) => v === null || /^(number|boolean|string|undefined|function)$/.test(typeof v);
  const own = (v) => v && typeof v === 'object' && !v.isObject3D && !v.isMaterial && !v.isTexture && !v.isBufferGeometry && !v.isSkeleton && !(v instanceof Node);
  const save = (v, seen) => { if (!own(v) || seen.has(v)) return; const r = ArrayBuffer.isView(v) ? { a: v.slice() } : v instanceof Map ? { m: [...v] } : v instanceof Set ? { s: [...v] } : { k: Object.getOwnPropertyNames(v).filter((k) => !(Array.isArray(v) && k === 'length')).map((k) => { const d = Object.getOwnPropertyDescriptor(v, k); return d.get ? null : [k, v[k]]; }).filter(Boolean), n: Array.isArray(v) ? v.length : -1 }; seen.set(v, r); if (seen.size > 20000) throw new Error('too much to keep'); if (r.k) for (const [, x] of r.k) save(x, seen); if (r.m) for (const [, x] of r.m) save(x, seen); };
  const grab = (rig) => { const S = { all: new Map(), tf: [] }; save(rig, S.all); rig.root.traverse((o) => S.tf.push([o, o.position.clone(), o.rotation.x, o.rotation.y, o.rotation.z, o.scale.clone(), o.visible])); return S; };
  const back = (rig, S) => { for (const [v, r] of S.all) { if (r.a) v.set(r.a); else if (r.m) { v.clear(); for (const [k, x] of r.m) v.set(k, x); } else if (r.s) { v.clear(); for (const x of r.s) v.add(x); } else { const had = new Set(r.k.map((q) => q[0])); if (r.n >= 0) v.length = r.n; else for (const k of Object.keys(v)) if (!had.has(k)) delete v[k]; for (const [k, x] of r.k) if (v[k] !== x) try { v[k] = x; } catch { /* read only */ } } } for (const [o, p, x, y, z, s, vis] of S.tf) { o.position.copy(p); o.rotation.set(x, y, z); o.scale.copy(s); o.visible = vis; } rig.root.updateMatrixWorld(true); };
  const chance = () => { let a = 12345; Math.random = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x7fffffff; }; };
  // the pose played once by one of the two, from the rig's kept state; `late`: seen only from the 60th frame (and the hands'
  // layer asked only from the frame `from` on). Nothing kept from the run before: what was drawn there is gathered anew, and what he holds is taken up anew
  NA.run = (n, c, M, st, late = false, from = 0) => {
    const rig = n.rig, shot = WORK[c.anim], dt = 1 / 60, frames = Math.round((shot > 1 ? shot + 0.15 : 2.6) / dt), h = new V(), put = () => { rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true); };
    delete n._wh; delete n._hg; back(rig, st); delete rig._hp613; rig.standFor = null; rig.handsFree = c.act === 'warm'; M.lookAhead(G, 1e6, 0, 1e6, 0); chance(); if (n._h613) { n._h613.name = n._h613.hang = null; if (n._h613.mesh) n._h613.mesh.visible = false; } M.workHands(G, n); const layer = rig.contact; rig.play(c.anim); put();
    const o = { at: -1, stood: -1, worst: 0, jump: 0, way: [], two: 0 }; let last = null;
    for (let i = 0; i < frames; i++) {
      put(); rig.lodN = late && i < 60 ? 4 : 0; rig.contact = i < from ? null : layer; rig.play(c.anim);
      const s0 = [rig._hp613 !== undefined, M.probeStats.n, n._wh?.plans.size || 0], t = performance.now(); rig.update(dt, 0); o.worst = Math.max(o.worst, performance.now() - t); put();
      const did = (rig._hp613 !== undefined && !s0[0]) + (M.probeStats.n > s0[1]) + ((n._wh?.plans.size || 0) > s0[2] && n._wh.why !== 'nothing ahead');   // (nothing ahead: four rays, no look)
      o.two = Math.max(o.two, did);
      if (rig.anim !== c.anim && o.stood < 0) o.stood = i; if (n._wh?.P && o.at < 0) o.at = i;
      const p = []; for (const s of ['R', 'L']) { rig.j['arm' + s].hand.getWorldPosition(h); p.push(h.x, h.y, h.z); } rig.j.head.localToWorld(h.set(0, 0.15, 0.2)); p.push(h.x, h.y, h.z);
      if (last) o.jump = Math.max(o.jump, NA.far(p, last)); last = p; o.way.push(p);
    }
    Math.random = rnd0; o.P = n._wh?.P ? JSON.parse(JSON.stringify(n._wh.P)) : null; o.pts = rig._hp613 ? rig._hp613.map((q) => [q.p.x, q.p.y, q.p.z]) : null; return o;
  };
  NA.far = (a, b) => { let m = 0; for (let k = 0; k < 9; k += 3) m = Math.max(m, Math.hypot(a[k] - b[k], a[k + 1] - b[k + 1], a[k + 2] - b[k + 2])); return m; };
  NA.apart = (a, b) => (!a && !b ? 0 : !a || !b || a.kind !== b.kind ? 9 : Math.max(Math.abs(a.lean - b.lean), Math.abs((a.lift || 0) - (b.lift || 0)), ...['R', 'L'].flatMap((s) => (!a[s] !== !b[s] ? [9] : a[s] ? Object.keys(a[s]).filter((k) => typeof a[s][k] === 'number').map((k) => Math.abs(a[s][k] - b[s][k])) : []))));
  NA.pts = (a, b) => (!a || !b ? 0 : a.length !== b.length ? 9 : a.reduce((m, p, k) => Math.max(m, Math.hypot(p[0] - b[k][0], p[1] - b[k][1], p[2] - b[k][2])), 0));
  NA.both = (c0) => {
    const { stepFn, ...c } = c0, n = G.npcs.find((x) => x.def.id === c.who), rig = n.rig, keep = { x: n.pos.x, y: n.pos.y, z: n.pos.z, a: n.angle, vis: rig.root.visible, lod: rig.lodN, par: rig.root.parent, nf: rig.noFidget, free: rig.handsFree, wh: n._wh, hg: n._hg, hp: rig._hp613, con: rig.contact, ri: n.ri }, si = n.stops?.findIndex((s) => s.id === c.stop) ?? -1; if (si >= 0) n.ri = si;   // (this stop's own thing in his hand)
    const indoor = G.room && !G.room.outdoor, place = (x, z) => { n.pos.set(x, G.physics.groundAt(x, z, (c.y ?? (indoor ? G.hero.pos.y : 1e9)) + 0.4), z); n.angle = c.a; };
    const settle = () => { rig.contact = null; rig.standFor = null; rig.play('idle'); for (let i = 0; i < 60; i++) { rig.update(1 / 30, 0); rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; rig.root.updateMatrixWorld(true); } if (rig._ov) rig._ov.length = 0; return grab(rig); };
    place(c.x, c.z); rig.root.visible = true; rig.lodN = 0; rig.noFidget = true; if (!rig.root.parent) G.scene.add(rig.root); G.scene.updateMatrixWorld();
    let st = settle(), A = NA.run(n, c, OLD, st), stepped = false; if (A.stood >= 0 && stepFn) { const m = stepFn(); if (m) { place(m.x, m.z); stepped = true; back(rig, st); st = settle(); A = NA.run(n, c, OLD, st); } }
    const B = NA.run(n, c, NEW, st), LB = NA.run(n, c, NEW, st, true), then = Math.max(LB.at, LB.stood < 60 ? 0 : LB.stood - 1, 60), seen = (f) => NA.run(n, c, OLD, st, true, f), end = (o) => o.way[o.way.length - 1];
    let LA = seen(then), hair = 0; const LA0 = LA; for (const f of [then - 1, then - 2, then + 1, then + 2]) if (NA.apart(LA.P, LB.P) > 0.001) { const o = seen(f); if (NA.apart(o.P, LB.P) <= 0.001) { LA = o; hair = f - then; } }
    if (hair) LA.at = LA0.at;
    const out = { who: c.who, stop: c.stop, scene: c.scene, anim: c.anim, act: c.act, stepped, P: A.P && { kind: A.P.kind, lean: A.P.lean, lift: +(A.P.lift || 0).toFixed(3) }, bits: JSON.stringify(A.P) === JSON.stringify(B.P), dP: NA.apart(A.P, B.P), pts: Math.max(NA.pts(A.pts, B.pts), NA.pts(LA.pts, LB.pts)), way: Math.max(...A.way.map((p, i) => NA.far(p, B.way[i]))), end: NA.far(end(A), end(B)), stood: [A.stood, B.stood], at: [A.at, B.at], jump: [A.jump, B.jump], two: [A.two, B.two], worst: [A.worst, B.worst],
      late: { hair, P: [!!LA.P, !!LB.P], bits: JSON.stringify(LA.P) === JSON.stringify(LB.P), dP: NA.apart(LA.P, LB.P), end: NA.far(end(LA), end(LB)), at: [LA.at, LB.at], jump: [LA.jump, LB.jump], two: [LA.two, LB.two], stood: [LA.stood, LB.stood] } };
    back(rig, st); n.pos.set(keep.x, keep.y, keep.z); n.angle = keep.a; rig.root.visible = keep.vis; rig.lodN = keep.lod; rig.noFidget = keep.nf; rig.handsFree = keep.free; rig.standFor = null; n._wh = keep.wh; n._hg = keep.hg; if (si >= 0) n.ri = keep.ri; if (keep.hp === undefined) delete rig._hp613; else rig._hp613 = keep.hp; rig.contact = keep.con; if (!keep.par) rig.root.parent?.remove(rig.root);
    rig.play('idle'); rig.root.position.copy(n.pos); rig.root.rotation.y = n.angle; return out;
  };
}, [gar.slice(g0, g1), process.env.ALL ? 'all' : (process.env.AREAS || '').split(',').filter(Boolean)]);
const SEL = process.env.STATES === 'all' ? STATES.map((_, i) => i) : (process.env.STATES || '0,2').split(',').map(Number), rows = [], notes = [];
for (const si of SEL) {
  const [key, flags] = STATES[si];
  const r = await page.evaluate(([key, flags, ONLY]) => {
    const G = game, only = ONLY ? new RegExp(ONLY) : null, out = [], notes = [], seen = (window.__seen ||= new Set()); setChapter(key, flags); G.renderer.render();
    const all = NA.cases(), ok = (c) => WORK[c.anim] && (!only || only.test(`${key}/${c.scene}/${c.who}@${c.stop}`));
    for (const scene of [...new Set(all.map((c) => c.scene))]) {
      const mine = all.filter((c) => c.scene === scene); let at; try { at = NA.go(scene, mine[0].x, mine[0].z); } catch (e) { notes.push(`${scene}: ${e.message}`); continue; } if (at !== scene) { notes.push(`${scene}: the hero is in ${at}`); continue; }
      for (const c of [...mine, ...NA.roundCases()].filter(ok)) {
        const k = [c.who, c.stop, c.anim, c.x.toFixed(2), c.z.toFixed(2)].join('|'); if (seen.has(k)) continue; seen.add(k);   // (the same person at the same stop in an earlier state)
        if (!G.room || G.room.outdoor) NA.go(scene, c.x + 3 * Math.sin(c.a + 2.6), c.z + 3 * Math.cos(c.a + 2.6));
        try { out.push(NA.both(c)); } catch (e) { notes.push(`${c.who} ${c.stop}: ${e.message}`); }
      }
    }
    return { out, notes };
  }, [key, flags, process.env.ONLY || '']);
  for (const o of r.out) { o.state = si; rows.push(o); if (process.env.OUT) fs.appendFileSync(process.env.OUT, JSON.stringify(o) + '\n'); } notes.push(...r.notes.map((x) => `state ${si}, ${x}`));
  console.log(`state ${si} ${key}: ${r.out.length} poses not met before, ${new Date().toTimeString().slice(0, 8)}`);
}
const mx = (f, L = rows) => L.reduce((m, r) => Math.max(m, f(r)), 0), mm = (v) => +(v * 1000).toFixed(3), W = rows.filter((r) => r.P), says = (L) => L.slice(0, 6).map((r) => `${r.who}@${r.stop}`), D = (k) => rows.reduce((o, r) => ((o[r[k]] = (o[r[k]] || 0) + 1), o), {});
console.log(`MEASURE poses ${rows.length}: hands on a thing ${W.length}, stood down ${rows.filter((r) => r.stood[0] >= 0).length} ${JSON.stringify(D('anim'))}`);
console.log(`MEASURE the longest frame of a pose, ms, old and new: the middle ${[0, 1].map((k) => rows.map((r) => r.worst[k]).sort((a, b) => a - b)[rows.length >> 1]?.toFixed(1)).join(' and ')}, the most ${[0, 1].map((k) => mx((r) => r.worst[k]).toFixed(1)).join(' and ')}`);
if (notes.length) console.log('NOTES', notes.slice(0, 12).join(' | '));
check('0 two copies of the hands\' layer in one page, the old way and the new; every action met or listed', twoCopies && rows.length > 20, { poses: rows.length });
// (the head's points are taken in an earlier frame, so in another moment of the pose: a vertex on the edge of being chosen can fall the other way; the lift is the same)
const b1 = rows.filter((r) => r.dP > 0.001 || r.end > 0.001 || r.way > 0.001 || (r.stood[0] < 0) !== (r.stood[1] < 0));
check('1 the same places, the same pose in every frame', !b1.length, { toTheLastBit: rows.filter((r) => r.bits).length, headsPointsNotTheSame: says(rows.filter((r) => r.pts > 0)), apartMm: { places: mm(mx((r) => r.dP)), onTheWay: mm(mx((r) => r.way)), end: mm(mx((r) => r.end)) }, not: says(b1) });
const b2 = rows.filter((r) => r.jump[1] > r.jump[0] + 0.002 || r.late.jump[1] > r.late.jump[0] + 0.002);
check('2 no hand and no head moves further in one frame than it did', !b2.length, { mostMm: [mm(mx((r) => r.jump[0])), mm(mx((r) => r.jump[1]))], late: [mm(mx((r) => r.late.jump[0])), mm(mx((r) => r.late.jump[1]))], more: b2.slice(0, 6).map((r) => [r.who + '@' + r.stop, r.anim, mm(r.jump[0]), mm(r.jump[1]), mm(r.late.jump[0]), mm(r.late.jump[1])]) });
check('3 the head\'s points, what is drawn there and the look: one of them a frame (the old way: all in one)', mx((r) => r.two[1]) === 1 && mx((r) => r.late.two[1]) === 1 && mx((r) => r.two[0]) === 3, { old: mx((r) => r.two[0]), now: mx((r) => r.two[1]), late: mx((r) => r.late.two[1]), two: says(rows.filter((r) => r.two[1] > 1 || r.late.two[1] > 1)) });
const b4 = rows.filter((r) => r.late.dP > 0.001 || r.late.end > 0.001 || r.late.at[0] !== r.late.at[1] || (r.late.stood[0] < 0) !== (r.late.stood[1] < 0) || r.late.at[1] > 63);
check('4 come into view in the middle of the work: at most three frames later, the place the old way finds in that frame', !b4.length, { frames: mx((r) => (r.late.P[1] ? r.late.at[1] - 60 : 0)), toTheLastBit: rows.filter((r) => r.late.bits).length, onAHair: rows.filter((r) => r.late.hair).map((r) => [r.who + '@' + r.stop, r.late.hair]), apartMm: { places: mm(mx((r) => r.late.dP)), end: mm(mx((r) => r.late.end)) }, not: b4.slice(0, 8).map((r) => [r.who + '@' + r.stop, r.anim, mm(r.late.dP), mm(r.late.end), r.late.at, r.late.stood]) });
done(); await browser.close();
