// DESERTEDGE-2112 (src/game/desertedge2112.js; docs/lba-maturity/DESERTEDGE-2112.md): out of the old Esmer base's round
// door with Up held he stays on the landing. Short, chapter 4 (base-07-dig):
//   1  out by the round door, Up held 3 s: still on the landing at 7 m; then Left, and Right, held: he walks off freely
//   2  the climb, by the keys: from its foot past the landing to the top's edge, and back down
//   3  pushed at the rope from the landing at 24 spots and headings, and at the door's jambs: never through between the
//      landing's four posts (`past`: on beyond the last of them, where the rope is as before), never held
//   4  saves on the rope's line, just inside, just outside: loaded on the landing, free to walk; one a metre out, on the
//      cliff (too steep to stand on), is left to slide down as before, free to walk; one on the sand below is kept
//   5  Temple Park: straight north between Odo's bed and the east fence (x 53) through to the temple's side
//   6  ?desertedge2112=old: Up held out of the door ends 5 m or more below
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;

async function session(q, full) {
  const { browser, page } = await launch();
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + q); await ev((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await ev(async (full) => {
    P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, h = G.hero;
    const { EB, EB_DOOR: DOOR } = await import('./src/game/esmer202.js');
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); h.pos.set(o.x + x, G.physics.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; G.step(0.1); };
    const here = () => ({ room: G.room?.id, x: +(h.pos.x - o.x).toFixed(2), y: +h.pos.y.toFixed(2), z: +(h.pos.z - o.z).toFixed(2) });
    const dist = (a, b) => +Math.hypot(a.x - b.x, a.z - b.z).toFixed(2);
    const rAt = (p) => +Math.hypot(p.x - EB.mound.x, p.z - EB.mound.z).toFixed(2);
    // free: from where he stands, the longest of 8 headings' 0.6 s walks (each from the same spot)
    const ways = () => { const p = h.pos.clone(); let n = 0; for (let k = 0; k < 8; k++) { const act = { pos: p.clone(), radius: h.radius, onGround: true, vy: 0 }; for (let i = 0; i < 8; i++) G.physics.move(act, Math.sin(k * Math.PI / 4) * 0.1, Math.cos(k * Math.PI / 4) * 0.1); if (Math.hypot(act.pos.x - p.x, act.pos.z - p.z) > 0.5) n++; } return n; };
    const out = { rope: D.e202.rope?.length ?? 0 };
    // in by the round door, out by it again: the game's own transition, then the keys
    const leave = () => { put(DOOR.out.x, DOOR.out.z, DOOR.a); P.through(o.x + DOOR.zone.x, o.z + DOOR.zone.z); P.settle(); const inn = G.room?.id; const e = G.room.exits.filter((q2) => !q2.room || G.rooms[q2.room]?.outdoor).sort((p, q2) => Math.hypot(p.x - h.pos.x, p.z - h.pos.z) - Math.hypot(q2.x - h.pos.x, q2.z - h.pos.z))[0]; P.through(e.x, e.z); P.release(); for (let i = 0; i < 40 && G.trans; i++) G.step(0.05); return inn; };
    const inn = leave(); const at0 = here(); let low = 99; for (let i = 0; i < 30; i++) { P.holdFor(['ArrowUp'], 0.1); low = Math.min(low, h.pos.y); } P.release(); P.holdFor([], 0.6);
    out.door = { inn, at0, end: here(), low: +low.toFixed(2) };
    if (!full) return out;
    out.turn = {};
    for (const k of ['ArrowLeft', 'ArrowRight']) { leave(); P.holdFor(['ArrowUp'], 1.5); const a = here(); P.holdFor([k, 'ArrowUp'], 1.6); P.release(); const b = here(); out.turn[k] = { from: a, to: b, went: dist(a, b), r: rAt(b) }; }
    // the climb by the planner's keys, foot → past the landing → the top's edge → back
    const S = EB.spiral, at = (u, dr = 0) => { const a = S.a0 + (S.a1 - S.a0) * u, r2 = S.r0 + (S.r1 - S.r0) * u + dr; return [EB.mound.x + r2 * Math.sin(a), EB.mound.z + r2 * Math.cos(a), a]; };
    // (on the landing by the rope's side of the path, clear of the door's own zone)
    const us = [0.12, 0.25, 0.38, 0.5, 0.56, 0.62, 0.68, 0.76, 0.88], way = us.map((u) => at(u, u > 0.55 && u < 0.7 ? 0.9 : 0));
    const walk = (L) => { for (const [x, z] of L) { const w = P.go(o.x + x, o.z + z, { tol: 0.4, maxT: 20 }); if (w.r !== 'arrived') return { r: w.r, to: [+x.toFixed(1), +z.toFixed(1)], at: here() }; } P.release(); return { r: 'arrived', at: here() }; };
    put(...at(0.05)); out.up = walk(way); out.down = walk([...way].reverse());
    // pushed at the rope
    out.push = { n: 0, through: [], held: [] };
    for (const u of [0.57, 0.6, 0.62, 0.64, 0.66, 0.69]) for (const da of [-0.9, -0.3, 0.3, 0.9]) { const [x, z, a] = at(u, 0.75); put(x, z, a + da); for (let i = 0; i < 30; i++) G.physics.move(h, Math.sin(a + da) * 0.05, Math.cos(a + da) * 0.05); const p = here(); out.push.n++; const ue = (Math.atan2(p.x - EB.mound.x, p.z - EB.mound.z) - S.a0) / (S.a1 - S.a0), over = p.room === 'desert' && (p.y < 6 || rAt(p) > S.r0 + (S.r1 - S.r0) * ue + EB.halfW + 0.3); if (over) (ue > 0.5 && ue < 0.701 ? out.push.through : (out.push.past ||= [])).push([u, da, +ue.toFixed(3), p]); if (ways() < 3) out.push.held.push([u, da, ways(), p]); }
    for (const s of [-1, 1]) { const x = DOOR.out.x + s * 1.7 * DOOR.oz, z = DOOR.out.z - s * 1.7 * DOOR.ox; put(x, z, DOOR.a); const w = ways(); out.push.n++; if (w < 3) out.push.held.push(['jamb', s, w, here()]); }
    // saves
    out.saves = [];
    const load = (x, z, y) => { put(DOOR.out.x, DOOR.out.z, DOOR.a); P.settle(); h.pos.set(o.x + x, y, o.z + z); const s = JSON.parse(JSON.stringify(G.snapshot())); G.applySave(s); P.settle(); G.step(0.6); P.settle(); };
    for (const [name, u, dr] of [['inside', 0.62, 1.2], ['line', 0.6, 1.5], ['line by a post', 0.567, 1.5], ['outside', 0.64, 1.95], ['far outside', 0.62, 2.5]]) { const [x, z] = at(u, dr); load(x, z, G.physics.groundAt(o.x + x, o.z + z, 40)); const p = here(); out.saves.push({ name, floor: +G.physics.groundAt(o.x + x, o.z + z, 40).toFixed(2), p, ways: ways() }); }
    { const [x, z] = at(0.62, 6.5), y = G.physics.groundAt(o.x + x, o.z + z, 40); load(x, z, y); const p = here(); out.below = { y: +y.toFixed(2), p, moved: dist(p, { x, z }), ways: ways() }; }
    // the park
    put(53, -68.6, Math.PI); P.holdFor([], 0.8); const p0 = here(); P.holdFor(['ArrowUp'], 2.5); P.release(); out.park = { from: p0, to: here() };
    return out;
  }, full);
  await browser.close(); return r;
}
const n = await session('', true), T7 = (p) => p.room === 'desert' && Math.abs(p.y - 7) < 0.35;
check('1 out by the round door, Up held 3 s: on the landing (7 m)', n.rope === 3 && n.door.inn === 'esmerbase' && T7(n.door.end) && n.door.low > 6.6, n.door);
check('1 then Left and Right with Up still held: he walks off along the landing, not over it', Object.values(n.turn).every((t) => t.went > 1.2 && t.to.y > 5), n.turn);
check('2 the climb by the keys, past the landing up and back down', n.up.r === 'arrived' && n.up.at.y > 8.5 && n.down.r === 'arrived' && n.down.at.y < 4.2, { up: n.up, down: n.down });
check('3 pushed at the rope and by the door\'s jambs: never through, never held', n.push.n === 26 && !n.push.through.length && !n.push.held.length, n.push);
check('4 saves on the rope\'s line and either side: on the landing, free to walk', n.saves.every((s) => (s.name === 'far outside' || T7(s.p)) && s.ways >= 3), n.saves);
check('4 a save on the sand below keeps its spot', n.below.moved < 0.5 && n.below.p.y < 3 && n.below.ways >= 3, n.below);
check('5 Temple Park: straight north past Odo\'s bed at x 53', n.park.to.z < -73, n.park);
const o = await session('&desertedge2112=old', false);
check('6 ?desertedge2112=old: Up held out of the door ends 5 m or more below', o.rope === 0 && o.door.inn === 'esmerbase' && o.door.end.y < 2, o.door);
done();
