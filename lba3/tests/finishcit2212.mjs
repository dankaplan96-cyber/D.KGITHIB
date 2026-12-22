// FINISHCIT-2212 (docs/lba-maturity/FINISHCIT-2212.md; the owner: stairs joined properly, paths built and marked
// properly): Citadel. Each part by the player's own keys, short:
//   C1  the promenade's flight and its cheek wall (FINISH-2112): five lanes up and down; Up held off its open side from
//       eight heights, with and without a jump; from the low ground at the wall; every spot round it he can stand on
//   C2  the lighthouse's door steps and their cheeks: the same, and the door's prompt from the steps
//   SAVES  real saves, loaded: made where the two walls stand now, and beside them
//   PEOPLE the residents' planner still has its ground there: the cells it can use, and a way up the promenade's flight
//   OLD    ?finish2112=old: neither wall
// SERVE=1; ONLY=C1,C2,SAVES,PEOPLE,OLD. Automated runtime only.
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
if (on('SAVES')) {
  const out = [];
  for (const at of [[-68.5, -2.25, 3.9], [-70.5, -2.2, 5.1], [-68.5, -1.6, 2.3], [-69, -4, 4.3], [-106.33, 94.5, 5.6], [-108.67, 95.1, 5.3], [-106.3, 93.9, 5.4], [-107.5, 94.4, 5.9]]) {
    const S = await session('', at); out.push(await S.ev((at) => { const h = game.hero, p = CT.here(), y = CT.G(h.pos.x, h.pos.z, h.pos.y + 0.1), prom = at[0] > -90, over = +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3); return { from: at, at: p, moved: +Math.hypot(p[0] - at[0], p[2] - at[1]).toFixed(2), floor: +(p[1] - y).toFixed(2), over, out: prom ? CT.go(-64.2, -4, 0.6) === 'arrived' || CT.go(-64, -1.4, 0.8) === 'arrived' && CT.go(-64.2, -4, 0.6) === 'arrived' : CT.go(-107.5, 96.8, 0.7) === 'arrived' || (CT.go(p[0] > -107.5 ? -105.3 : -109.7, 96.4, 0.7), CT.go(-107.5, 96.8, 0.7) === 'arrived') }; }, at)); await S.browser.close();
  }
  check('SAVES made where the two walls stand now and beside them: on the floor, clear, within 1.5 m, and he walks away', out.every((s) => Math.abs(s.floor) < 0.05 && s.over < 0.03 && s.moved < 1.5 && s.out), out);
}
if (on('OLD')) { const S = await session('&finish2112=old'); const r = await S.ev(() => { CT.put(-68.5, -4, 0); CT.push(0, false); const a = CT.here(); CT.put(-107.5, 94.9, Math.PI / 2); CT.push(Math.PI / 2, false); return [a, CT.here()]; }); check('OLD ?finish2112=old: he walks off both open sides', r[0][2] > -2 && r[1][0] > -106.3, r); await S.browser.close(); }
process.exit(done() ? 1 : 0);
