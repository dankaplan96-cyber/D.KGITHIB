// DOORS-ISLES-2612 (registry row 565, src/game/doorsisles2612.js): the islands' repaired doors, by the keys (the player harness).
//   A  doors he goes in by: from 2.4 m before each, up its new step, in, still there a second later, out and on the ground; twice
//   B  doors that stay shut: up to the leaf (within 1.1 m of it), E, whatever is said heard out, and 2.5 m away again
//   C  every new doorstep of an island: set down inside its block, on the ground there (an old save): out of it by the keys
// SERVE=1 answers this checkout. ONLY=A,B,C  WHERE=<regions>  QS='&doorsisles=old'. Automated runtime only (SwiftShader).
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), ONLY = (process.env.ONLY || 'A,B,C').split(','), WHERE = process.env.WHERE?.split(','), here = (r) => !WHERE || WHERE.includes(r);
const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine' + (process.env.QS || '')); await menu(page, 'new');
await ev((ch) => {
  P.settle(); const G = game, S = G.story; G.testFreeze = true; G.settings.controls = 'classic'; const ci = S.chapters.findIndex((c) => c.key === ch);
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: ch, p68_hq_open: true }); S.index = ci; G.hero.hasBall = true; S.refreshCast?.(); P.settle();
  window.at = () => { const h = G.hero, y = G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.6); return { room: G.room?.id, x: +h.pos.x.toFixed(2), y: +h.pos.y.toFixed(2), z: +h.pos.z.toFixed(2), on: Math.abs(h.pos.y - y) < 0.3, hp: h.hp, state: G.state }; };
  window.go = (x, z) => { let r; for (let n = 0; n < 4; n++) { r = P.through(x, z).r; if (r !== 'state:dialog') break; P.settle(); } P.settle(); return r; };
  window.region = (reg) => { const R = G.regions.ensure(reg, 'doors2612'); if (G.room !== R) G.enterRoom(reg, null, true, true); G.step(0.4); P.settle(); return R; };
  window.put = (x, z, y = 99) => { const h = G.hero; h.pos.set(x, G.physics.groundAt(x, z, y), z); h.vy = 0; h.onGround = true; G.doorCool = 0; G.step(0.3); P.settle(); };
  // free, walkable ground in front of a door: dist out along its way a (0: +z), a little to either side where something stands there
  window.before = (x, z, y, a, dist) => { const PH = G.physics; for (const d of [dist, dist - 0.4, dist + 0.5, dist + 1]) for (const s of [0, 0.5, -0.5, 1, -1]) { const X = x + Math.sin(a) * d + Math.cos(a) * s, Z = z + Math.cos(a) * d - Math.sin(a) * s, g = PH.groundAt(X, Z, y + 1); if (Math.abs(g - y) < 1.7 && !PH.blockedAt(X, Z, g + 0.3, 0.34)) return { x: X, z: Z, y: g }; } return null; };
  // his own keys toward a spot for up to t seconds (turn, then forward), as a player holds them
  window.keys = (x, z, t = 4, stop = 0.3) => { const h = G.hero, K = G.input.keys; let k = 0; for (; k < t * 30; k++) { const d = Math.hypot(x - h.pos.x, z - h.pos.z); if (d < stop) break; let e = Math.atan2(x - h.pos.x, z - h.pos.z) - h.angle; e = Math.atan2(Math.sin(e), Math.cos(e)); K.delete('ArrowLeft'); K.delete('ArrowRight'); K.delete('ArrowUp'); if (Math.abs(e) > 0.12) K.add(e > 0 ? 'ArrowLeft' : 'ArrowRight'); if (Math.abs(e) < 0.6) K.add('ArrowUp'); G.step(1 / 30); if (G.state === 'dialog') P.settle(); } for (const q of ['ArrowLeft', 'ArrowRight', 'ArrowUp']) K.delete(q); G.step(0.1); return +Math.hypot(x - h.pos.x, z - h.pos.z).toFixed(2); };
}, process.env.CH || 'evacuation');
const IN = [['isle_otringal', 'otringal-6--29'], ['isle_otringal', 'otringal-55--47'], ['isle_otringal', 'otringal--42--0'], ['isle_otringal', 'otringal--15--10'], ['isle_otringal', 'otringal-17--71'], ['isle_knartas', 'knartas-33--14'], ['isle_knartas', 'knartas-28--36'], ['isle_knartas', 'knartas-21-19'],
  ['isle_mosquibee', 'mosquibee--15-28'], ['isle_mosquibee', 'mosquibee-26-15'], ['isle_celebration', 'celebration--9-4'], ['isle_celebration', 'celtemple'], ['isle_undergas', 'undergas-8--39'], ['isle_platform', 'platform-27--31'], ['isle_platform', 'platform-30-27'], ['isle_orchard', 'orchard-4-28'], ['zeelich', 'zport'], ['zeelich', 'kc_mill']];
if (ONLY.includes('A')) for (const [reg, id] of IN) {
  if (!here(reg)) continue;
  const r = await ev(([reg, id]) => { const G = game, S = G.story, R = region(reg), sh = (R.shutDoors || []).find((d) => d.id === id), ds = S.doors().filter((d) => d.region === reg && d.room && (sh ? Math.hypot(d.x - sh.x, d.z - sh.z) < 1.8 : d.house === id || d.room === id)), d = ds[0];
    if (!d) return { none: S.doors().filter((x) => x.region === reg).map((x) => x.house || x.room).join().slice(0, 300) };
    const o = { room: d.room }; let a = sh?.ry; if (a == null) { const RR = G.regions.ensure(d.room, 'doors2612') || G.rooms[d.room], q = (RR?.exits || []).map((e) => e.to && S.exitTo(e.to)).filter((q) => q && q.room === reg).sort((p, q) => Math.hypot(p.x - d.x, p.z - d.z) - Math.hypot(q.x - d.x, q.z - d.z))[0]; a = q ? Math.atan2(q.x - d.x, q.z - d.z) : 0; }
    const y0 = G.physics.groundAt(d.x + Math.sin(a) * 1.4, d.z + Math.cos(a) * 1.4, sh ? sh.y + 1.2 : 99), f = before(d.x, d.z, y0, a, 2.4); if (!f) return { ...o, nofront: 1 }; put(f.x, f.z, f.y + 0.6); o.from = at();
    for (const t of ['a', 'b']) { const w = (o[t] = {}); G.doorCool = 0; w.r = go(d.x, d.z); w.in = at(); G.step(1); P.settle(); w.stays = G.room?.id === w.in.room; if (w.in.room !== d.room) return o;
      const e = (G.room.exits || []).filter((x) => x.to || x.room).sort((p, q) => Math.hypot(p.x - G.hero.pos.x, p.z - G.hero.pos.z) - Math.hypot(q.x - G.hero.pos.x, q.z - G.hero.pos.z))[0]; w.r2 = go(e.x, e.z); w.out = at(); w.off = +Math.hypot(w.out.x - d.x, w.out.z - d.z).toFixed(2); G.step(1); P.settle(); w.outstays = G.room?.id === reg; }
    return o; }, [reg, id]);
  check(`A ${reg} ${id}: in and out by the keys, twice`, !!r.b && [r.a, r.b].every((t) => t.in.room === r.room && t.stays && t.out.room === reg && t.out.on && t.outstays && t.out.state === 'play'), r);
}
const SHUT = [['isle_oldwatch', 'ruined tower', (R) => ({ x: 5200 + 9.94, z: 1784.3, a: 0 })], ['isle_mosquibee', 'honey cell 37', (R) => { const d = R.shutDoors.find((q) => q.id === 'mosquibee-37-38'); return { x: d.sill.x, z: d.sill.z, y: d.y, a: d.ry }; }], ['isle_mosquibee', 'honey cell 32', (R) => { const d = R.shutDoors.find((q) => q.id === 'mosquibee-32-26'); return { x: d.sill.x, z: d.sill.z, y: d.y, a: d.ry }; }], ['p68', 'great door', () => ({ x: 5260, z: -2467, a: 0 })], ['zeelich', 'control hut', (R) => { const d = R.closedDoors.find((q) => q.id === 'control-hut'); return { x: d.x, z: d.z, a: null }; }], ['bl_arches', 'bell tower', () => ({ x: 3032.6, z: -3790.35, a: 0 })], ['isle_otringal', 'old shut door 81', (R) => { const d = R.shutDoors.find((q) => q.id === 'otringal-x1912-81-5--48'); return { ...d, a: d.ry }; }], ['isle_platform', 'mine mouth', (R) => { const d = game.story.doors().find((q) => q.house === 'wm_mouth' || q.room === 'wm_mouth'); return d ? { x: d.x, z: d.z, a: null } : { x: 3899.8, z: 1753.8, a: Math.PI / 2 }; }]];
if (ONLY.includes('B')) for (const [reg, name, f] of SHUT) {
  if (!here(reg)) continue;
  const r = await ev(([reg, src]) => { const G = game, R = region(reg), d = eval(src)(R), o = { d }; let y = d.y ?? null;
    for (const a of d.a != null ? [d.a] : [0, 1, 2, 3].map((k) => k * Math.PI / 2)) { const g = y ?? G.physics.groundAt(d.x + Math.sin(a) * 2.6, d.z + Math.cos(a) * 2.6, 99), b = before(d.x, d.z, g, a, 3.0); if (!b) continue; put(b.x, b.z, b.y + 0.6); o.from = at(); o.a = a; keys(d.x + Math.sin(a) * 0.55, d.z + Math.cos(a) * 0.55, 6, 0.25); o.near = +Math.hypot(G.hero.pos.x - d.x, G.hero.pos.z - d.z).toFixed(2); o.up = at(); if (o.near < 1.15) break; }
    if (!o.from) return { ...o, nofront: 1 }; P.tap('KeyE', 0.3); P.settle(); o.said = G.room?.id; if (G.room?.id !== reg) return { ...o, left: 1 }; const h0 = G.hero.pos.clone(); keys(d.x + Math.sin(o.a) * 3.2, d.z + Math.cos(o.a) * 3.2, 8, 0.3); o.away = +Math.hypot(G.hero.pos.x - h0.x, G.hero.pos.z - h0.z).toFixed(2); o.end = at(); return o; }, [reg, f.toString()]);
  check(`B ${reg} ${name}: up to the leaf, E, and away by the keys`, r.near < 1.15 && r.away > 1.2 && r.end.on && r.end.state === 'play' || r.left === 1, r);
}
if (ONLY.includes('C')) for (const reg of ['isle_otringal', 'isle_knartas', 'isle_mosquibee', 'isle_celebration', 'isle_undergas', 'isle_platform', 'isle_orchard']) {
  if (!here(reg)) continue;
  const r = await ev((reg) => { const G = game, R = region(reg), bad = [], PH = G.physics; let n = 0; const D = R.shutDoors || [];
    for (const s of (R.doorsteps2612 || []).filter((q) => q.n)) { const d = D.slice().sort((p, q) => Math.hypot(p.x - s.x, p.z - s.z) - Math.hypot(q.x - s.x, q.z - s.z))[0], a = d && Math.hypot(d.x - s.x, d.z - s.z) < 1.6 ? d.ry : 0; if (!d) continue; n++;
      const x = s.x + Math.sin(a) * 0.45, z = s.z + Math.cos(a) * 0.45, g = PH.terrain.heightAt(x, z); G.hero.pos.set(x, g, z); G.hero.vy = 0; G.doorCool = 9; for (let k = 0; k < 6; k++) { G.doorCool = 9; G.step(1 / 30); } if (G.state === 'dialog') P.settle(); const m = at();
      const to = before(s.x, s.z, g, a, 2.2); if (!to) { bad.push({ s, nofront: 1 }); continue; } G.doorCool = 9; const left = keys(to.x, to.z, 5, 0.5); if (left > 0.7 || !at().on || G.room?.id !== reg) bad.push({ s, m, left, end: at() }); if (G.room?.id !== reg) region(reg); }
    return { n, high: (R.doorsteps2612 || []).filter((q) => !q.n), bad }; }, reg);
  check(`C ${reg}: ${r.n} steps, out of each by the keys from inside its block`, r.n > 0 && !r.bad.length, r);
}
// (the same for the blocks that are no doorstep of an island's builder: the headquarters' stair, the mills' and the hut's sills)
if (ONLY.includes('C')) for (const [reg, name, x, z, a] of [['p68', "the headquarters' stair", 5260, -2465.4, 0], ['isle_oldwatch', "the ruined tower's step", 5209.94, 1784.5, 0]]) {
  if (!here(reg)) continue;
  const r = await ev(([reg, x, z, a]) => { const G = game; region(reg); const g = G.physics.terrain.heightAt(x, z); G.hero.pos.set(x, g, z); G.hero.vy = 0; for (let k = 0; k < 6; k++) G.step(1 / 30); const m = at(), left = keys(x + Math.sin(a) * 5, z + Math.cos(a) * 5, 6, 0.5); return { m, left, end: at() }; }, [reg, x, z, a]);
  check(`C ${reg} ${name}: out of its block by the keys`, r.left < 0.7 && r.end.on && r.end.state === 'play', r);
}
await browser.close();
done();
