// FINISHCIT-2212 (docs/lba-maturity/FINISHCIT-2212.md; the owner: stairs joined properly, paths built and marked
// properly): Citadel. Each part by the player's own keys, short:
//   C1  the promenade's flight and its cheek wall (FINISH-2112): five lanes up and down; Up held off its open side from
//       eight heights, with and without a jump; from the low ground at the wall; every spot round it he can stand on
//   C2  the lighthouse's door steps and their cheeks: the same, and the door's prompt from the steps
//   ROAD  the road up from the square, one even slope (?finishcit2212=old-road: as before): its steepest bit, up and
//       down by the keys on three lanes, walking and running, the planner's way over it, the house's yard as it was,
//       its kerbs along the slope and none across the square's paving, saves made on the old ground
//   SAVES  real saves, loaded: made where the two walls stand now, and beside them
//   PEOPLE the residents' planner still has its ground there: the cells it can use, and a way up the promenade's flight
//   OLD    ?finish2112=old: neither wall
// SERVE=1; ONLY=C1,C2,ROAD,FLOORS,SAVES,PEOPLE,OLD. Automated runtime only.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const ONLY = process.env.ONLY ? new Set(process.env.ONLY.split(',')) : null, on = (k) => !ONLY || ONLY.has(k);
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q = '', at = null, name = 'base-03') {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  let v = save(name); if (at) { const s = JSON.parse(v); s.room = null; Object.assign(s.hero, { x: at[0], z: at[1], y: at[2], angle: 0 }); delete s.hero.floor; delete s.hero.loadFloor; v = JSON.stringify(s); }
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), v); await open(page, '?nocine' + q); await menu(page, 'continue');
  await ev((at) => { P.settle(); const G = game, h = G.hero, Ph = G.physics;
    window.CT = { G: (x, z, y = 60) => Ph.groundAt(x, z, y), here: () => [+h.pos.x.toFixed(2), +h.pos.y.toFixed(2), +h.pos.z.toFixed(2)],
      free: (x, z, y, r = 0.38) => !Ph.blockedAt(x, z, y ?? Ph.groundAt(x, z, 60), r),
      put: (x, z, a = 0, y = 60) => { if (G.room) G.exitRoom({ x, z, a }, true, true); h.pos.set(x, Ph.groundAt(x, z, y), z); h.angle = a; h.vy = 0; h.onGround = true; if (G.camRig.lba) G.camRig.lba.init = false; P.settle(); },
      go: (x, z, tol = 0.4, maxT = 20) => P.go(x, z, { tol, maxT }).r,
      push: (a, jump) => { for (let k = 0; k < 6; k++) { h.angle = a; P.holdFor(jump && k === 2 ? ['ArrowUp', 'Space'] : ['ArrowUp'], 0.3); } P.settle(); },
      // every spot of a box he can stand on, 0.4 m apart, from which no way of steps he can take leads to (gx, gz)
      shut: (b, gx, gz, top = 99) => {   // (top: roofs over it are not asked)
        const st = 0.4, key = (i, j) => i * 1e4 + j, ok = new Map(); const nx = Math.round((b[1] - b[0]) / st), nz = Math.round((b[3] - b[2]) / st);
        for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const x = b[0] + i * st, z = b[2] + j * st, y = Ph.groundAt(x, z, 60); if (y > -0.3 && y < top && !Ph.blockedAt(x, z, y, 0.4)) ok.set(key(i, j), [i, j, y]); }
        const gi = Math.round((gx - b[0]) / st), gj = Math.round((gz - b[2]) / st), seen = new Set([key(gi, gj)]), q = [[gi, gj]];
        while (q.length) { const [i, j] = q.pop(), y = ok.get(key(i, j))?.[2] ?? Ph.groundAt(gx, gz, 60); for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const k = key(i + a, j + c), n = ok.get(k); if (!n || seen.has(k)) continue; if (y - n[2] > 0.5) continue; const mx = b[0] + (i + a / 2) * st, mz = b[2] + (j + c / 2) * st; if (Ph.blockedAt(mx, mz, Math.max(y, n[2]), 0.36)) continue; seen.add(k); q.push([i + a, j + c]); } }
        return { n: ok.size, out: [...ok].filter(([k]) => !seen.has(k)).map(([, v]) => [+(b[0] + v[0] * st).toFixed(1), +(b[2] + v[1] * st).toFixed(1), +v[2].toFixed(2)]) }; } };
    return CT.here(); }, at);
  return { browser, page, ev };
}
const PI2 = Math.PI / 2;
if (on('C1') || on('C2') || on('PEOPLE')) {
  const S = await session();
  if (on('C1')) {
    const r = await S.ev(async () => { const { PROM_STAIR: S, PROM } = await import('./src/game/citadel-layout.js'); const out = { S, xi: PROM.xi, lanes: [], off: [], low: [] };
      for (const t of [0.12, 0.3, 0.5, 0.7, 0.88]) { const z = S.zN + t * (S.zS - S.zN); CT.put(S.xa + 1.2, z, -Math.PI / 2); const up = CT.go(S.xb - 0.8, z), a = CT.here(), dn = CT.go(S.xa + 1.2, z), b = CT.here(); out.lanes.push([+z.toFixed(2), up, a[1], dn, b[1]]); }
      const zc = (S.zN + S.zS) / 2; for (let k = 0; k < 8; k++) for (const jump of [false, true]) { const x = S.xa - 0.4 - k * (S.xa - PROM.xi - 0.8) / 7; CT.put(x, zc, 0); const y0 = CT.here()[1]; CT.push(0, jump); const at = CT.here(), foot = CT.go(S.xa + 1.2, zc), top = CT.go(S.xb - 0.8, zc); out.off.push([+x.toFixed(2), jump, y0, at, foot, top]); }
      for (let k = 0; k < 5; k++) for (const jump of [false, true]) { const x = S.xa - 0.6 - k * 1.1; CT.put(x, S.zS + 1.4, Math.PI, 3.2); const y0 = CT.here()[1]; CT.push(Math.PI, jump); const at = CT.here(); out.low.push([+x.toFixed(2), jump, y0, at, CT.go(S.xa + 1.6, S.zS + 0.6, 0.7), CT.go(S.xa + 1.2, zc)]); }
      out.shut = CT.shut([S.xb - 2, S.xa + 3, S.zN - 3, S.zS + 5], S.xa + 1.2, zc, 7); return out; });
    const zS = r.S.zS;
    check('C1 the promenade\'s flight up and down on five lanes', r.lanes.every((l) => l[1] === 'arrived' && l[3] === 'arrived' && l[2] > 5.5 && l[4] < 2.6), r.lanes);
    check('C1 Up held off its open side from eight heights, a jump too: he stays on the flight and goes on up and down', r.off.every((q) => q[3][2] < zS + 0.05 && Math.abs(q[3][1] - q[2]) < 0.7 && q[4] === 'arrived' && q[5] === 'arrived'), r.off.filter((q) => !(q[3][2] < zS + 0.05 && Math.abs(q[3][1] - q[2]) < 0.7 && q[4] === 'arrived' && q[5] === 'arrived')));
    check('C1 from the low ground at the wall, a jump too: neither through it nor on it, and round to the street', r.low.every((q) => q[3][2] > zS && q[3][1] < q[2] + 0.6 && q[4] === 'arrived' && q[5] === 'arrived'), r.low);
    check(`C1 none of the ${r.shut.n} spots round it is shut in`, r.shut.out.length === 0, r.shut);
  }
  if (on('C2')) {
    const r = await S.ev(async () => { const L = await import('./src/game/lighthouse.js'), X = -107.5, Z = 90.5, g0 = CT.G(X, Z + 5.6), out = { g0, lanes: [], off: [], out: [], door: [] };
      const zt = Z + 3.75, zb = Z + 6.2;
      for (const dx of [-0.6, 0, 0.6]) { CT.put(X + dx, zb, Math.PI); const up = CT.go(X + dx * 0.6, zt, 0.25), a = CT.here(), dn = CT.go(X + dx, zb), b = CT.here(); out.lanes.push([dx, up, a[1], dn, b[1]]); }
      for (const S of L.LH_STEPS) for (const a of [Math.PI / 2, -Math.PI / 2]) for (const jump of [false, true]) { const z = Z + (S.z0 + S.z1) / 2; CT.put(X, z, a); const y0 = CT.here()[1]; CT.push(a, jump); const at = CT.here(); out.off.push([+z.toFixed(2), a > 0 ? 'E' : 'W', jump, y0, at, CT.go(X, zb, 0.5)]); }
      for (const s of [-1, 1]) for (const z of [Z + 3.6, Z + 4.4, Z + 5]) for (const jump of [false, true]) { CT.put(X + s * 2.1, z, -s * Math.PI / 2); const y0 = CT.here()[1]; CT.push(-s * Math.PI / 2, jump); const at = CT.here(); out.out.push([s, z, jump, y0, at, CT.go(X + s * 2, zb, 0.6), CT.go(X, zb, 0.6)]); }
      for (const z of [Z + 6, ...L.LH_STEPS.map((S) => Z + (S.z0 + S.z1) / 2).reverse()]) { CT.put(X, z, Math.PI); const it = game.findInteractable(); out.door.push([+z.toFixed(2), it?.kind ?? null, it?.label ?? null]); }
      out.shut = CT.shut([X - 5, X + 5, Z - 5, Z + 8], X, zb); return out; });
    check('C2 the lighthouse\'s door steps up and down on three lanes', r.lanes.every((l) => l[1] === 'arrived' && l[3] === 'arrived' && l[2] - l[4] > 0.7), r.lanes);
    check('C2 Up held off both sides from every step, a jump too: he stays between the cheeks and walks down', r.off.every((q) => Math.abs(q[4][0] + 107.5) < 1.1 && q[5] === 'arrived'), r.off);
    check('C2 from outside at the cheeks, a jump too: neither through nor on them, and round to the foot', r.out.every((q) => Math.abs(q[4][0] + 107.5) > 1.2 && q[4][1] < q[3] + 0.6 && q[5] === 'arrived' && q[6] === 'arrived'), r.out);
    check('C2 the door\'s prompt from the steps before it', r.door.slice(-2).every((d) => !!d[1]), r.door);
    check(`C2 none of the ${r.shut.n} spots round it is shut in`, r.shut.out.length === 0, r.shut);
  }
  if (on('PEOPLE')) {
    const r = await S.ev(async () => { const { PROM_STAIR: S } = await import('./src/game/citadel-layout.js'); const G = game, W = G.walkers, out = {}; for (let k = 0; k < 40; k++) G.step(0.5);
      const near = (n) => (Math.abs(n.pos.x - (S.xa + S.xb) / 2) < 8 && Math.abs(n.pos.z + 4) < 7) || Math.hypot(n.pos.x + 107.5, n.pos.z - 94.5) < 7, seen = {};
      const stops = []; for (const n of G.npcs) for (const s of [...(n.def?.stops || []), ...Object.values(n.def?.rounds || {}).flat()]) if (s && ((Math.abs(s.x - (S.xa + S.xb) / 2) < 8 && Math.abs(s.z + 4) < 7) || Math.hypot(s.x + 107.5, s.z - 94.5) < 9)) stops.push([n.def.id, s.id, +s.x.toFixed(1), +s.z.toFixed(1), CT.free(s.x, s.z, undefined, 0.3)]);
      const bad = []; for (let t = 0; t < 1200; t++) { G.step(0.25); for (const n of G.npcs) if (n.present !== false && near(n)) { const q = (seen[n.def.id] ||= { t: 0 }); q.t++; if ((n.stuckT || 0) > 3) q.stuck = true; } }
      const N = W.nav, zc = (S.zN + S.zS) / 2; let cells = 0; for (let x = S.xb; x <= S.xa; x += 0.5) if (N.walkable(x, zc)) cells++;
      const plan = (a, b) => { const w = N.planSync({ x: a[0], z: a[1] }, { x: b[0], z: b[1] })?.pts, e = w?.slice(-1)[0]; return [w?.length ?? null, e ? +Math.hypot(e.x - b[0], e.z - b[1]).toFixed(1) : null]; }, up = [plan([-86, 93], [-107.5, 97.5]), plan([S.xa + 4, zc], [S.xa + 1, S.zS + 2]), plan([S.xa + 4, zc], [S.xb - 1.5, zc])];
      const lh = []; for (let x = -110.5; x <= -104.5; x += 0.5) for (let z = 92; z <= 98; z += 0.5) if (N.walkable(x, z)) lh.push([x, z]);
      return { stops, seen, cells, up, lh: lh.length }; });
    check('PEOPLE every resident\'s stop by the two flights stands free, and in 5 minutes nobody is held up there', r.stops.every((s) => s[4]) && Object.values(r.seen).every((q) => !q.stuck), r);
    // (the last, up the promenade's flight, only told: with the wall or without, its treads are not marked as a stair for the planner)
    check('PEOPLE the planner\'s ways beside the two walls: the lighthouse path to its steps\' foot, the street to the low ground', r.up.slice(0, 2).every((u) => u[0] >= 2 && u[1] < 1), r.up);
  }
  await S.browser.close();
}
if (on('C2')) {   // (with the network story on, its door open, in and out)
  const S = await session('', null, 'base-13-cit');
  const r = await S.ev(() => { CT.put(-107.5, 97.5, Math.PI); game.regions?.ensure?.('lighttop', 'test'); const d = game.story.doors().find((q) => q.room === 'lighttop'); if (!d) return { d: null }; const e = P.enter('lighttop'), room = game.room?.id, x = game.room?.exits?.[0]; if (x && room === 'lighttop') { P.through(x.x, x.z); P.settle(); } const at = CT.here(); return { d: [d.x, d.z], e: e.r, room, back: game.room?.id ?? 'citadel', at, away: CT.go(-107.5, 98.5, 0.6) }; });
  check('C2 with the door open: in at the lamp room\'s door up the steps, out at their foot and away', r.e === 'entered' && r.room === 'lighttop' && r.back === 'citadel' && Math.abs(r.at[0] + 107.5) < 0.6 && r.at[2] > 95.8 && r.at[2] < 98.6 && r.away === 'arrived', r);
  await S.browser.close();
}
if (on('ROAD')) {
  const probe = (q) => q.ev(async () => { const L = await import('./src/game/lba1places.js'), W = await import('./src/game/world.js'), THREE = await import('three'), T = (x, z) => game.physics.terrain.heightAt(x, z), [a, b, c] = L.CLIMB_RAMP, out = { line: [], yard: [], kerbs: [] };
    const zE = L.CLIMB_JOG[3]; for (let z = -14.5; z > zE; z -= 0.25) { const x = z > b[1] ? a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) : b[0] + (c[0] - b[0]) * (z - b[1]) / (c[1] - b[1]); out.line.push([+x.toFixed(2), +z.toFixed(2), +T(x, z).toFixed(3)]); }
    for (let x = -32.4; x <= -30.4; x += 0.65) for (let z = -26; z <= -16; z += 1) out.yard.push(+T(x, z).toFixed(3)); out.land = []; for (let x = -34.1; x < -31.2; x += 0.5) for (const z of [-28.5, -29.5, -31, -33]) out.land.push(+T(x, z).toFixed(3));
    { const ms = [], ray = new THREE.Raycaster(), l = Math.hypot(c[0] - b[0], c[1] - b[1]), ux = (c[0] - b[0]) / l, uz = (c[1] - b[1]) / l; game.scene.updateMatrixWorld(true); game.scene.getObjectByName('asylum-climb').traverse((q) => { if (q.isMesh && !q.isInstancedMesh) ms.push(q); }); out.foot = [];
      for (let s = 1.4; s < 7.2; s += 0.1) { const x = b[0] + ux * s - uz * 1.5, z = b[1] + uz * s + ux * 1.5, g = T(x, z); ray.set(new THREE.Vector3(x, g + 3, z), new THREE.Vector3(0, -1, 0)); const h = ray.intersectObjects(ms, false)[0]; out.foot.push([s, h ? h.point.y : -9, Math.max(g, T(b[0] + ux * s - uz * 1.61, b[1] + uz * s + ux * 1.61))]); } }
    const m = new THREE.Matrix4(), p = new THREE.Vector3(), e = new THREE.Vector3(); game.scene.traverse((o) => { if (o.name === 'climb-kerbs') for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, m); p.set(0, 0.15, 0).applyMatrix4(m); const ends = [-0.28, 0.28].map((w) => { e.set(0, 0.15, w).applyMatrix4(m); return +(e.y - T(e.x, e.z)).toFixed(3); }); out.kerbs.push([+p.x.toFixed(2), +p.z.toFixed(2), ...ends, W.gridPaveDist(p.x, p.z) < -0.3]); } if (out.kerbs) out.kerbs = out.kerbs.filter((k) => k[1] > -33 && (k[0] < -34 || k[0] > -31.5) && !(k[0] < -39.6 && k[1] < -29)); }); return out; });
  const O = await session('&finishcit2212=old-road'), old = await probe(O); await O.browser.close();
  const S = await session(), r = await probe(S), sl = (L) => L.slice(1).map((p, i) => (p[2] - L[i][2]) / Math.hypot(p[0] - L[i][0], p[1] - L[i][1])), n = sl(r.line), o = sl(old.line);
  check(`ROAD one even slope: its steepest quarter metre 1 in ${(1 / Math.max(...n)).toFixed(2)} (was 1 in ${(1 / Math.max(...o)).toFixed(2)}), its bends no sharper than the ground's own grid makes them, its foot in the square's level, its head within 0.2 m of the landing's as it was`, Math.max(...n) < 0.53 && n.every((v, i) => !i || Math.abs(v - n[i - 1]) < 0.3) && Math.abs(r.line[0][2] - 2.3) < 0.02 && Math.abs(r.line.at(-1)[2] - old.line.at(-1)[2]) < 0.2, { bend: Math.max(...n.slice(1).map((v, i) => Math.abs(v - n[i]))).toFixed(2), wasBend: Math.max(...o.slice(1).map((v, i) => Math.abs(v - o[i]))).toFixed(2), steep: Math.max(...n), was: Math.max(...o), head: [r.line.at(-1), old.line.at(-1)], moved: [Math.max(...r.line.map((p, i) => p[2] - old.line[i][2])), Math.min(...r.line.map((p, i) => p[2] - old.line[i][2]))].map((v) => +v.toFixed(2)) });
  check('ROAD the ground along the stone house\'s wall within 8 cm of what it had; the landing and the straight up to the stair within 0.2 m, the stair\'s foot as it was', r.yard.every((v, i) => Math.abs(v - old.yard[i]) < 0.08) && r.land.every((v, i) => Math.abs(v - old.land[i]) < (i % 4 === 3 ? 0.03 : 0.2)), { land: Math.max(...r.land.map((v, i) => Math.abs(v - old.land[i]))), worst: Math.max(...r.yard.map((v, i) => Math.abs(v - old.yard[i]))), where: r.yard.map((v, i) => [+(-32.4 + 0.65 * Math.floor(i / 11)).toFixed(2), -26 + i % 11, old.yard[i], v]).filter((q) => Math.abs(q[2] - q[3]) > 0.08) });
  { const line = (F) => { const [s0, y0] = F[0], [s1, y1] = F[F.length - 1]; return { off: +Math.max(...F.map(([s, y]) => Math.abs(y - y0 - (y1 - y0) * (s - s0) / (s1 - s0)))).toFixed(3), step: +Math.max(...F.slice(1).map((q, i) => Math.abs(q[1] - F[i][1] - (y1 - y0) * (q[0] - F[i][0]) / (s1 - s0)))).toFixed(3), over: +Math.min(...F.map((q) => q[1] - q[2])).toFixed(3) }; }, now = line(r.foot);
    check('ROAD the wall\'s base course by the stone house: one straight top from pillar to pillar (within 2 cm, no step over 2 cm), over the bank all along', now.off < 0.02 && now.step < 0.02 && now.over > 0.01, { now, was: line(old.foot), n: r.foot.length }); }
  check('ROAD its kerbs along the slope (both ends of each stone 2 to 16 cm over the ground), none across the square\'s paving', r.kerbs.length > 25 && r.kerbs.every((k) => k[2] > 0.02 && k[2] < 0.16 && k[3] > 0.02 && k[3] < 0.16 && !k[4]), { n: [r.kerbs.length, old.kerbs.length], bad: r.kerbs.filter((k) => !(k[2] > 0.02 && k[2] < 0.16 && k[3] > 0.02 && k[3] < 0.16 && !k[4])), wasAcross: old.kerbs.filter((k) => k[4]).length });
  const w = await S.ev(() => { const h = game.hero, out = { lanes: [], sides: [] };     for (const run of [false, true]) for (const d of [-1.1, 0, 1.1]) { CT.put(-39.4 + d, -14.5, Math.PI); h.behaviour = run ? 'athletic' : 'normal'; let jolt = 0, y = h.pos.y; const f = h.update; h.update = function (...a) { const q = f.apply(this, a); jolt = Math.max(jolt, Math.abs(h.pos.y - y)); y = h.pos.y; return q; };
      const up = [CT.go(-37.2 + d, -20, 0.6), CT.go(-35.6 + d, -28, 0.6)], a = CT.here(), jUp = jolt; jolt = 0; y = h.pos.y; const dn = [CT.go(-37.2 + d, -20, 0.6), CT.go(-39.4 + d, -14.5, 0.6)], b = CT.here(); h.update = f; h.behaviour = 'normal'; out.lanes.push([run, d, ...up, a[1], +jUp.toFixed(2), ...dn, b[1], +jolt.toFixed(2)]); }
    for (const [x, z] of [[-38, -18], [-37.3, -20], [-36.6, -23], [-36, -26]]) for (const jump of [false, true]) { CT.put(x, z, -Math.PI / 2); CT.push(-Math.PI / 2, jump); const p = CT.here(); out.sides.push([[x, z], jump, p, CT.go(-39.8, -12.5, 0.8, 30)]); }
    out.shut = CT.shut([-46, -31, -30, -11], -40, -12, 9); const N = game.walkers.nav, q = N.planSync({ x: -40, z: -12.5 }, { x: -34.4, z: -28.6 })?.pts; out.plan = q ? [q.length, +Math.hypot(q.at(-1).x + 34.4, q.at(-1).z + 28.6).toFixed(1)] : null; return out; });
  check('ROAD up and down on three lanes, walking and running (Athletic), by the player\'s keys, no jolt', w.lanes.every((l) => l.filter((q) => typeof q === 'string').every((q) => q === 'arrived') && l[4] > 6.8 && l[8] < 2.5 && l[5] < 0.35 && l[9] < 0.35), w.lanes);
  check('ROAD off its open side, a jump too: he comes back down to the square; no spot by it shut in', w.sides.every((s) => s[3] === 'arrived') && w.shut.out.length === 0, { sides: w.sides, shut: w.shut });
  check('ROAD the residents\' planner goes up it to the landing', w.plan && w.plan[1] < 1, w.plan);
  await S.browser.close();
  const sv = []; for (const at of [[-37.4, -18.4, 2.75], [-37, -20.2, 3.8], [-36.3, -23.8, 6.28], [-40.6, -18.6, 2.6], [-39.7, -21, 4.2]]) { const Q = await session('', at); sv.push(await Q.ev((at) => { const p = CT.here(), h = game.hero; return { from: at, at: p, moved: +Math.hypot(p[0] - at[0], p[2] - at[1]).toFixed(2), floor: +(p[1] - CT.G(p[0], p[2], p[1] + 0.3)).toFixed(2), over: +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3), out: CT.go(-39.8, -12.5, 0.8, 30) }; }, at)); await Q.browser.close(); }
  check('ROAD saves made on it before: on today\'s ground, clear, where they were, and down to the square', sv.every((s) => Math.abs(s.floor) < 0.05 && s.over < 0.03 && s.moved < 1 && s.out === 'arrived'), sv);
}
if (on('FLOORS')) {   // (the terrace before the hostel, the shelf at the stair's foot: one paved floor each)
  const S = await session();
  const r = await S.ev(async () => { const THREE = await import('three'), T = (x, z) => game.physics.terrain.heightAt(x, z), ms = [], ray = new THREE.Raycaster(), out = { bad: [], tris: 0 }; const g = game.scene.getObjectByName('asylum-climb'); g.traverse((o) => { if (o.isMesh) ms.push(o); });
    // every 0.3 m: the walked floor, the drawn slab and nothing of the ground through it
    const scan = (id, rects, y) => { let n = 0; for (const [x0, z0, x1, z1] of rects) for (let x = x0 + 0.15; x < x1; x += 0.3) for (let z = z0 + 0.15; z < z1; z += 0.3) { n++; const w = CT.G(x, z, y + 0.6); ray.set(new THREE.Vector3(x, y + 0.6, z), new THREE.Vector3(0, -1, 0)); ray.far = 1.5; const h = ray.intersectObjects(ms, false)[0], d = h ? h.point.y : -9; if (Math.abs(w - y) > 0.012 || Math.abs(d - y) > 0.012 || T(x, z) > y - 0.02) out.bad.push([id, +x.toFixed(1), +z.toFixed(1), +w.toFixed(2), +d.toFixed(2), +T(x, z).toFixed(2)]); } return n; };
    const yt = CT.G(-25, -46); out.yt = +yt.toFixed(3); out.n = [scan('terrace', [[-28.5, -47.4, -23.1, -43.3], [-31.6, -48.3, -28.8, -47.1]], yt), scan('shelf', [[-39.4, -35.2, -35.1, -30.4]], 9.61)];
    CT.put(-32.6, -34, 0); const way = (p) => { for (const [x, z] of p) { const q = CT.go(x, z, 0.5, 25); if (q !== 'arrived') return [q, CT.here(), [x, z]]; } return 'ok'; };
    out.ways = [way([[-36, -33.5], [-38.5, -33], [-38.8, -36.8], [-36, -36.8], [-35.8, -33], [-32.6, -33.6], [-32.6, -40], [-31.8, -45.4], [-28, -45.4], [-24, -44], [-21.5, -46], [-24, -48], [-30.6, -48], [-30.6, -49.4], [-26.4, -47.4]])];
    out.door = game.story.doors().filter((d) => d.room === 'asylum').map((d) => { const e = Math.hypot(d.x + 26.2, d.z + 49.5) < 2; return e; }); const s1 = CT.shut([-34, -22, -50.2, -42.8], -26, -45, 16.6), s2 = CT.shut([-41.4, -26.6, -37, -29.4], -32.6, -33.6, 11);
    // (the box's south row east of the straight is the cliff over the stone house's yard, its way out beyond the box: walked by the keys, down to the yard at 2.3)
    out.cliff = s2.out.length; s2.out = s2.out.filter(([x, z]) => ![0, Math.PI / 2, Math.PI, -Math.PI / 2].some((k) => { CT.put(x, z, 0, 12); CT.push(k, false); return CT.here()[1] < 3; })); out.shut = { n: s1.n + s2.n, out: [...s1.out, ...s2.out] }; return out; });
  check(`FLOORS the terrace and the shelf: one level floor each (${r.n.join(' + ')} points), walked where it is drawn, no ground through it`, r.bad.length === 0, { yt: r.yt, bad: r.bad.slice(0, 12), n: r.bad.length });
  check('FLOORS by the keys: the shelf and off it over its kerbs both ways, up the stair, round the terrace, over its kerbs, to the door', r.ways.every((w) => w === 'ok'), r.ways);
  check(`FLOORS none of the ${r.shut.n} spots round them is shut in`, r.shut.out.length === 0, r.shut);
  const e = await S.ev(() => { CT.put(-26.3, -46.5, Math.PI); const q = P.enter('asylum'); return [q.r, game.room?.id]; }); check('FLOORS in at the hostel\'s front door', e[1] === 'asylum', e);
  await S.browser.close();
}
if (on('SAVES')) {
  const out = [];
  for (const at of [[-68.5, -2.25, 3.9], [-70.5, -2.2, 5.1], [-68.5, -1.6, 2.3], [-69, -4, 4.3], [-106.33, 94.5, 5.6], [-108.67, 95.1, 5.3], [-106.3, 93.9, 5.4], [-107.5, 94.4, 5.9]]) {
    const S = await session('', at); out.push(await S.ev((at) => { const h = game.hero, p = CT.here(), y = CT.G(h.pos.x, h.pos.z, h.pos.y + 0.1), prom = at[0] > -90, over = +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); return { from: at, at: p, moved: +Math.hypot(p[0] - at[0], p[2] - at[1]).toFixed(2), floor: +(p[1] - y).toFixed(2), over, out: prom ? CT.go(-64.2, -4, 0.6) === 'arrived' || CT.go(-64, -1.4, 0.8) === 'arrived' && CT.go(-64.2, -4, 0.6) === 'arrived' : CT.go(-107.5, 96.8, 0.7) === 'arrived' || (CT.go(p[0] > -107.5 ? -105.3 : -109.7, 96.4, 0.7), CT.go(-107.5, 96.8, 0.7) === 'arrived') }; }, at)); await S.browser.close();
  }
  check('SAVES made where the two walls stand now and beside them: on the floor, clear, within 1.5 m, and he walks away', out.every((s) => Math.abs(s.floor) < 0.05 && s.over < 0.03 && s.moved < 1.5 && s.out), out);
}
if (on('OLD')) { const S = await session('&finish2112=old'); const r = await S.ev(() => { CT.put(-68.5, -4, 0); CT.push(0, false); const a = CT.here(); CT.put(-107.5, 94.9, Math.PI / 2); CT.push(Math.PI / 2, false); return [a, CT.here()]; }); check('OLD ?finish2112=old: he walks off both open sides', r[0][2] > -2 && r[1][0] > -106.3, r); await S.browser.close(); }
process.exit(done() ? 1 : 0);
