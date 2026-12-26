// DESERTHAC-2112 (src/game/deserthac2112.js, deserthac2112build.js; docs/lba-maturity/DESERTHAC-2112.md): the Hacienda's
// courtyard, arched windows and cobbled apron. Short, chapter 4 (base-07-dig):
//   1  the apron level at 1.70 m, the ground under its cobbles drawn lower (one floor), about 128 m² of it
//   2  the courtyard shut on both sides but for the gateway; the fountain where the well was; nothing of the well left
//   3  he walks (keys) in by the gateway, round the fountain, to the iron door (its own line), out, all round the house
//   4  the bar's door in and out, the landing as with the old switch
//   5  the sign, the telescope, the guest wing's line, the lamps, the old wise man, the oven and every other solid round the
//      house where they were
//   6  the follow camera in the courtyard: never inside a house, never under the ground, he is on the screen
//   7  saves made in the courtyard (by the fountain's corner too) and on the apron load free, on the ground
//   8  ?deserthac2112=old: the well, the low walls, the sand
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const DIG = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q, full) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  const load = async (v) => { await ev((x) => localStorage.setItem('lba3_save_v1', x), v); await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), v); await menu(page, 'continue'); await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); }); };
  await open(page, '?nocine' + q); await load(DIG);
  const r = await ev(async (full) => {
    const M = await import('./src/game/deserthac2112.js'), G = game, D = G.rooms.desert, o = D.group.position, Ph = G.physics, h = G.hero, out = {}, f2 = (v) => +v.toFixed(2);
    const H = (x, z) => Ph.terrain.heightAt(o.x + x, o.z + z), here = () => [f2(h.pos.x - o.x), f2(h.pos.y), f2(h.pos.z - o.z)];
    const put = (x, z, a = 0) => { if (G.room !== D) { G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); P.settle(); } h.pos.set(o.x + x, Ph.groundAt(o.x + x, o.z + z, 3), o.z + z); h.vy = 0; h.angle = a; h.hp = h.maxHp; G.camRig.lba.init = false; P.settle(); };
    const near = (x, z) => x > 32 && x < 62 && z > -131 && z < -107;
    out.solids = Ph.colliders.filter((c) => c.enabled !== false && near(c.x - o.x, c.z - o.z)).map((c) => [c.type, f2(c.x - o.x), f2(c.z - o.z), f2(c.r ?? c.hw)].join(' '));
    out.spots = { reads: D.reads.filter((q) => near(q.x - o.x, q.z - o.z)).map((q) => [q.id, f2(q.x - o.x), f2(q.z - o.z)].join(' ')), lamps: D.haciendaLamps.map((p) => [f2(p.x - o.x), f2(p.z - o.z)].join(' ')), sage: [f2(D.hacienda.sage.x - o.x), f2(D.hacienda.sage.z - o.z)].join(' '), doors: G.story.doors().filter((d) => d.region === 'desert').map((d) => [d.room, f2(d.x - o.x), f2(d.z - o.z)].join(' ')) };
    out.dress = D.dress139.placed.map((p) => [p.name, f2(p.x - o.x), f2(p.z - o.z)].join(' '));
    // the bar's door
    put(57.6, -119.7, -Math.PI / 2); const e = P.enter('ih_hacienda'); P.settle(); const inn = G.room?.id; P.exitTo('ih_hacienda-out'); P.settle(); out.door = { r: e.r, inn, back: G.room?.id, at: here(), a: f2(h.angle), ground: Math.abs(h.pos.y - Ph.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5)) < 0.1 };
    out.hac = !!D.hac; out.well = Ph.colliders.some((c) => c.type === 'cyl' && Math.abs(c.x - o.x - 45.9) < 0.1 && Math.abs(c.z - o.z + 119) < 0.1 && c.r > 1);
    out.h = { apron: f2(H(35, -126)), rock: f2(H(37, -114)) };
    if (!full) return out;
    // 1
    const L = [[35, 52, -126, -113], [35, 57, -118, -113], [44, 57, -113, -112]]; let lo = 9, hi = -9; for (const [a, b, c, d] of L) for (let z = c; z <= d; z += 0.5) for (let x = a; x <= b; x += 0.5) { const y = H(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    out.level = [f2(lo), f2(hi)]; let n = 0, high = 0; for (let z = -126; z <= -112; z += 0.25) for (let x = 35; x <= 57; x += 0.25) if (M.FLOORS.some((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1)) { const inHouse = (x > 36.86 && x < 43.55 && z > -123.02 && z < -115.58) || (x > 50.17 && x < 54.63 && z > -121.92 && z < -114.48); if (!inHouse) n++; }
    for (const [x, z] of [[40, -125], [36, -119], [46, -114], [55, -114]]) if (M.hacVisY(x, z, 1.7) > 1.5) high++;
    out.area = Math.round(n / 16); out.high = high;
    // 2
    const shut = (z) => { const L = []; for (let x = 43.8; x <= 50; x += 0.2) { let b = false; for (let d = -0.5; d <= 0.5; d += 0.1) if (Ph.blockedAt(o.x + x, o.z + z + d, 1.7, 0.2)) b = true; if (!b) L.push(f2(x)); } return L; };
    out.open = { n: shut(-122.2), s: shut(-115.2) };
    // 3
    const go = (x, z, tol = 0.45) => { const w = P.go(o.x + x, o.z + z, { tol, maxT: 40, fight: false }); P.settle(); return { to: [x, z], r: w.r, at: here() }; };
    put(46, -110.5, Math.PI); out.yard = [[45.5, -114], [45.5, -116.4], [44.3, -118.6]].map(([x, z]) => go(x, z)); 
    h.angle = -Math.PI / 2; P.face(o.x + 43.6, o.z - 118.6); G.step(0.1); const it = G.findInteractable(); out.iron = it?.kind; if (it) { const said = [], sv = G.say; G.say = function (w, l, ...a) { said.push(...[].concat(l)); return sv.call(this, w, l, ...a); }; G.story.interact(it); G.say = sv; P.settle(); out.ironLine = said.join(' '); }
    out.yard.push(...[[44.35, -120.6], [46, -121.0], [48.4, -121.3], [48.6, -117.3], [46.2, -116.6], [45.5, -114]].map(([x, z]) => go(x, z)));
    out.round = [[37, -114], [36, -118.5], [36, -124], [41, -124.6], [48, -124.4], [51.4, -124.6], [53.6, -123.2], [56.4, -120.2], [56.2, -118.2], [55.6, -116.9], [55.5, -113.8], [51, -113.2], [45.5, -113.6]].map(([x, z]) => go(x, z));
    // 5: the guest wing's door
    { const d = D.shutDoors.find((q) => q.id === 'hacienda guest'); put(39.4, -114.4, Math.PI); P.face(d.sill.x, d.sill.z); G.step(0.1); const q = G.findInteractable(), said = [], sv = G.say; G.say = function (w, l, ...a) { said.push(...[].concat(l)); return sv.call(this, w, l, ...a); }; if (q) G.story.interact(q); G.say = sv; P.settle(); out.guest = { k: q?.kind, key: q?.key, said: said.join(' ') }; }
    // 6
    const V = G.camera.position.constructor; out.cam = []; for (const [x, z] of [[44.3, -120.8], [48.9, -120.6], [48.9, -117.0], [45.6, -116.7]]) for (let k = 0; k < 4; k++) { put(x, z, k * Math.PI / 2); for (let i = 0; i < 30; i++) G.step(0.05); G.camera.updateMatrixWorld(true); const c = G.camera.position, lx = c.x - o.x, lz = c.z - o.z, v = new V(h.pos.x, h.pos.y + 1, h.pos.z).project(G.camera);
      const house = (lx > 36.86 && lx < 43.55 && lz > -123.02 && lz < -115.58 && c.y < 6.34) || (lx > 50.17 && lx < 54.63 && lz > -121.92 && lz < -114.48 && c.y < 5.42); out.cam.push({ at: [x, z, k], c: [f2(lx), f2(c.y), f2(lz)], bad: house || c.y < 1.9 || Math.abs(v.x) > 0.8 || Math.abs(v.y) > 0.9 }); }
    return out; }, full);
  if (full) { r.saves = [];
    for (const [x, z, fl] of [[48.8, -118.5, 1.7], [44.95, -120.0, 1.7], [47.0, -118.0, 1.7], [36, -125.2, 1.3], [36, -114, 2.03], [55.8, -113.4, 1.6]]) { const s = JSON.parse(DIG); s.room = 'desert'; Object.assign(s.hero, { x: 3400 + x, z }); if ('y' in s.hero) s.hero.y = fl; if ('floor' in s) s.floor = fl; await load(JSON.stringify(s));
      r.saves.push(await ev(([x, z]) => { const G = game, h = G.hero, o = G.rooms.desert.group.position, d = Math.hypot(h.pos.x - o.x - x, h.pos.z - o.z - z), up = h.pos.y - G.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 0.5), stuck = G.physics.blockedAt(h.pos.x, h.pos.z, h.pos.y, 0.3), at = [+(h.pos.x - o.x).toFixed(2), +(h.pos.z - o.z).toFixed(2)]; const w = P.go(o.x + 45.5, o.z - 113.6, { tol: 0.5, maxT: 40, fight: false }); return { from: [x, z], at, d: +d.toFixed(2), up: +up.toFixed(2), stuck, state: G.state, w: w.r }; }, [x, z])); } }
  await browser.close(); return r;
}
const now = await session('', true), old = await session('&deserthac2112=old', false);
check('1 the apron level at 1.70 m to a centimetre, over the houses\' and the courtyard\'s ground too; the ground under its cobbles drawn lower', now.level[0] >= 1.69 && now.level[1] <= 1.71 && now.high === 0, now.level);
check('1 the cobbles outside the houses, m² (the plan: about 128)', now.area > 122 && now.area < 135, now.area);
check('2 the north wall whole; the south one open only at the gateway', now.open.n.length === 0 && now.open.s.length > 0 && now.open.s.every((x) => x > 44.75 && x < 46.25), now.open);
check('2 the fountain stands, the well is gone', now.hac && !now.well);
check('3 in by the gateway, to the iron door, round the fountain and out, by the keys', now.yard.every((w) => w.r === 'arrived'), now.yard);
check('3 the iron door says its own line', now.iron === 'e613_yard' && /bolt/i.test(now.ironLine || ''), [now.iron, now.ironLine]);
check('3 all round the house on the cobbles and past the door, by the keys', now.round.every((w) => w.r === 'arrived'), now.round);
check('4 the bar\'s door in and out; the landing within 15 cm of the old one, on the ground, facing the same way', now.door.inn === 'ih_hacienda' && now.door.back === 'desert' && now.door.ground && Math.hypot(now.door.at[0] - old.door.at[0], now.door.at[2] - old.door.at[2]) < 0.15 && Math.abs(now.door.a - old.door.a) < 0.05, [now.door, old.door]);
check('5 every read, lamp, door and the old wise man where they were; the island\'s dressing (the oven) too', JSON.stringify(now.spots) === JSON.stringify(old.spots) && now.dress.join() === old.dress.join(), [now.spots.reads, now.dress]);
{ const A = new Set(old.solids), B = new Set(now.solids), gone = [...A].filter((k) => !B.has(k)), added = [...B].filter((k) => !A.has(k)), yard = (k) => { const [, x, z] = k.split(' ').map(Number); return x > 42.3 && x < 50.3 && z > -122.4 && z < -114.8; };
  check('5 every other solid round the house where it was: only the courtyard\'s walls, gate, well and fountain changed (and a cactus off the cobbles)', gone.every(yard) && added.every(yard), { gone, added }); }
check('5 the guest wing says its own line', !!now.guest.said && now.guest.said.length > 10, now.guest);
check('6 the follow camera in the courtyard, four spots, four ways: never in a house or the ground, he is on the screen', now.cam.every((c) => !c.bad), now.cam.filter((c) => c.bad));
check('7 saves in the courtyard, by the fountain and on the apron load free, on the ground, within 1 m, and he walks to the gateway', now.saves.every((s) => s.d < 1 && Math.abs(s.up) < 0.1 && !s.stuck && s.state === 'play' && s.w === 'arrived'), now.saves);
check('8 ?deserthac2112=old: the well, the slope at the apron\'s corner, no fountain', !old.hac && old.well && old.h.apron < 1.1 && old.h.rock > 2, old.h);
done();
