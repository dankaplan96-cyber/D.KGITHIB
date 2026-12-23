// WARDSHOAL-2212 (src/game/desertshoal2212.js; docs/lba-maturity/WARDCAVE-2212.md): the sandbar under the water from the
// beach below the Hacienda to the islet. Chapter 4 (base-07-dig), by the keys:
//   1  the whole way: from the path below the Hacienda over the bar, ashore, to the cave, with the ward to the stone, and
//      all the way back; never deeper than the wade floor, no life lost on the water
//   2  off its side at six places, both ways, walking, running and jumping: stopped at the deep's edge, no life lost, no jump
//      of him or the camera, and back onto it
//   3  saves made on it load where he stood; somebody else (no wading) does not get onto it
//   4  the ground against ?wardshoal=old: raised only, on and beside the bar only, no new ground above the water; on foot the
//      islet is reached now and was not before; off with ?wardcave=old too
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
await page.addInitScript(() => {
  const O = () => (game.room?.id === 'wardcave' ? { x: 11194.7, z: 2593.8 } : game.rooms.desert.group.position);
  window.AT = () => { const h = game.hero, o = O(); return [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)]; };
  window.PUT = (x, z) => { const h = game.hero, o = O(); h.pos.set(o.x + x, 0, o.z + z); h.pos.y = game.physics.groundAt(h.pos.x, h.pos.z, 40); h.vy = 0; h.onGround = true; h.kb.set(0, 0); for (let i = 0; i < 45; i++) game.step(1 / 30); };
  window.GO = (pts, max = 9, keys = ['ArrowUp']) => { const G = game, h = G.hero, out = [], rid = G.room.id; let low = 9, step = 0, cam = 0, c0 = G.camera.position.clone(); for (const [x, z] of pts) { let d = 9, t = 0; for (; t < max && G.room.id === rid; t += 1 / 30) { if (G.state !== 'play') P.settle(); const o = O(), dx = o.x + x - h.pos.x, dz = o.z + z - h.pos.z; d = Math.hypot(dx, dz); if (d < 0.45) break; h.angle = Math.atan2(dx, dz); for (const k of keys) G.input.keys.add(k); const p = h.pos.clone(); G.step(1 / 30); if (G.room.id !== rid) break; low = Math.min(low, h.pos.y); step = Math.max(step, Math.hypot(h.pos.x - p.x, h.pos.z - p.z)); cam = Math.max(cam, G.camera.position.distanceTo(c0)); c0.copy(G.camera.position); } for (const k of keys) G.input.keys.delete(k); out.push(d < 0.45); } return { ok: out, at: AT(), low: +low.toFixed(2), step: +step.toFixed(2), cam: +cam.toFixed(2), hp: h.hp, room: G.room.id }; };
  window.DOOR = async () => { for (let i = 0; i < 60; i++) game.step(1 / 30); await new Promise((f) => setTimeout(f, 300)); for (let i = 0; i < 60; i++) game.step(1 / 30); P.settle(); return game.room.id; };
});
const load = async (v, q = '') => { await page.addInitScript((x) => localStorage.setItem('lba3_save_v1', x), typeof v === 'string' ? v : JSON.stringify(v)); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(async () => { P.settle(); await game.regions?.ensure?.('desert', 'test'); const o = game.rooms.desert.group.position; if (game.room !== game.rooms.desert && game.room?.id !== 'wardcave') game.enterRoom('desert', { x: o.x + 70, z: o.z - 80, a: 0 }, true); P.settle(); }); };
const grid = () => ev(() => { const o = game.rooms.desert.group.position, T = game.physics.terrain, g = []; for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) g.push(Math.round(T.heightAt(o.x + x, o.z + z) * 100)); return g; });
await load(SAVE); const g1 = await grid();
const a = await ev(async () => {
  const M = await import('./src/game/desertshoal2212.js'), g = game, h = g.hero, r = {}, L = M.SHOAL_LINE, line = [14, 34, 54, 74, 94, 114, 134, 154, L.length - 1].map((i) => L[i]); r.on = M.SHOAL2212;
  h.maxHp = Math.max(h.maxHp, 10); h.hp = 10; h.arms.protect = true; h.mp = 20;
  PUT(72, -80); r.over = GO([[76, -86], ...line, [104.0, -116.2], [103.6, -118.9]]); r.cove = GO([[104.6, -120.6], [112, -120.7]]); GO([[118.4, -120.8]], 4); r.in = await DOOR();
  GO([[5.4, 8.6]]); g.gadgets.castProtect(); r.stone = GO([[5.3, 4.8], [3.5, 3.4], [3.5, 2.05]]); g.gadgets.protectT = 15; r.out = GO([[3.5, 3.4], [5.3, 4.8], [5.3, 8.0], [8.2, 10.4]]); GO([[8.2, 12.2]], 3); r.outRoom = await DOOR();
  r.back = GO([[104.6, -120.6], [103.6, -118.9], [104.0, -116.2], ...line.slice().reverse(), [76, -86], [72, -80]]);
  r.off = []; for (const i of [30, 55, 80, 105, 130, 150]) for (const s of [-1, 1]) for (const m of ['walk', 'run', 'jump']) { const p = L[i], q = L[i + 3], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * s, nz = (q[0] - p[0]) / l * s; h.behaviour = m === 'walk' ? 'normal' : 'athletic'; PUT(...p); const hp = h.hp, w = GO([[p[0] + nx * 9, p[1] + nz * 9]], 3, m === 'jump' ? ['ArrowUp', ' '] : ['ArrowUp']), e = AT(); h.behaviour = 'normal'; const b = GO([p], 5); r.off.push({ i, s, m, d: +Math.hypot(e[0] - p[0], e[2] - p[1]).toFixed(1), y: e[1], low: w.low, step: w.step, cam: w.cam, hp: hp - h.hp, back: b.ok[0] }); }
  const o = g.rooms.desert.group.position, who = { pos: h.pos.clone(), radius: 0.4 }; who.pos.set(o.x + 78, g.physics.groundAt(o.x + 78, o.z - 88, 40), o.z - 88); for (let i = 0; i < 400; i++) { g.physics.move(who, 0.03, -0.012); who.pos.y = g.physics.groundAt(who.pos.x, who.pos.z, who.pos.y + 0.5); } r.other = [+(who.pos.x - o.x).toFixed(1), +who.pos.y.toFixed(2)];
  r.saves = []; for (const i of [60, 140]) { PUT(...L[i]); g.save(false); r.saves.push([L[i], localStorage.getItem('lba3_save_v1')]); }
  return r; });
const sv = []; for (const [p, v] of a.saves) { await load(v); sv.push(await ev((p) => { game.step(0.5); const h = game.hero, e = AT(); return { d: +Math.hypot(e[0] - p[0], e[2] - p[1]).toFixed(2), y: e[1], ov: +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3), st: game.state }; }, p)); }
await load(SAVE, '&wardshoal=old'); const g0 = await grid(); await load(SAVE, '&wardcave=old'); const gc = await grid();
await browser.close();
const at = (g, x, z) => g[(z + 150) * 301 + x + 150]; let ch = 0, lower = 0, dry = 0, x0 = 999, x1 = -999, z0 = 999, z1 = -999, diffc = 0;
for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) { const b = at(g0, x, z), n = at(g1, x, z); if (at(gc, x, z) !== b && !(x >= 104 && x <= 118 && z >= -124 && z <= -118)) diffc++; if (b !== n) { ch++; if (n < b) lower++; if (n > -20) dry++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } }
const reach = (g) => { const seen = new Set(['0,-60']), q = [[0, -60]]; while (q.length) { const [x, z] = q.pop(); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + i, v = z + j, k = u + ',' + v; if (Math.abs(u) > 149 || Math.abs(v) > 149 || seen.has(k) || at(g, u, v) < -75) continue; seen.add(k); q.push([u, v]); } } return seen.has('108,-121'); };
const all = (w) => w.ok.every(Boolean);
check('1 from below the Hacienda over the bar, ashore, into the cove, in at the door', a.on && all(a.over) && all(a.cove) && a.in === 'wardcave' && a.over.low > -0.76, { over: a.over, cove: a.cove, in: a.in });
check('1 with the ward to the stone, out, and all the way back; no life lost', all(a.stone) && all(a.out) && a.outRoom === 'desert' && all(a.back) && a.back.hp === 10, { stone: a.stone, out: a.out, back: a.back });
check('2 off its sides, walking, running, jumping: stopped at the edge, no life lost, no jolt, back onto it', a.off.length === 36 && a.off.every((q) => q.d < 3 && q.y > -0.76 && q.hp === 0 && q.step < 0.4 && q.back), { worst: a.off.filter((q) => !(q.d < 3 && q.y > -0.76 && q.hp === 0 && q.step < 0.4 && q.back)), d: [Math.min(...a.off.map((q) => q.d)), Math.max(...a.off.map((q) => q.d))], step: Math.max(...a.off.map((q) => q.step)), cam: Math.max(...a.off.map((q) => q.cam)) });
check('3 saves made on it load in place', sv.every((s) => s.d < 0.6 && s.ov < 0.03 && s.st === 'play'), sv);
check('3 somebody who does not wade stays ashore', a.other[0] < 83, a.other);
check('4 the ground: raised only, by the bar only, no new ground over the water', lower === 0 && dry === 0 && x0 >= 78 && x1 <= 111 && z0 >= -121 && z1 <= -82, { ch, lower, dry, x: [x0, x1], z: [z0, z1] });
check('4 on foot the islet is reached now, and was not; ?wardcave=old has no bar', reach(g1) && !reach(g0) && diffc === 0, { now: reach(g1), old: reach(g0), diffc });
done();
