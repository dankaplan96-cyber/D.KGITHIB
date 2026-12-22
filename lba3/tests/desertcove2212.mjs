// DESERTCOVE-2212 (src/game/desertcove2212.js; docs/lba-maturity/DESERTCOVE-2212.md): the islet's cove is the sea up to the
// cave's door, as the original's. Short, chapter 4 (base-07-dig):
//   1  the cove's 36 points under water and none under the wade floor; its area; the water's shore line on the ground's own
//   2  by the keys: from the sand outside into the water, up to the door, a turn, back out onto the sand; he stops before
//      the dark; toward the open sea he stops at the wade floor; round the cove against the rock, never deeper, never stuck
//   3  off the rim into the cove: he lands in the water, alive, and walks out
//   4  the ground against ?desertcove2212=old: only the cove's points changed, and lower; every solid but the cave's front,
//      every read and the grass's rocks and palms the same; no way on foot between the islet and the island, as before
//   5  saves made on the old sand load free and wade out; one made standing in the water loads there (jetpack.js afterLoad)
//   6  the old switch: the sand floor
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q, full) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  const load = async (v) => { await page.addInitScript((x) => localStorage.setItem('lba3_save_v1', x), v); await open(page, '?nocine' + q); await menu(page, 'continue'); };
  // his own walk by the held key, turned toward each point in turn
  await page.addInitScript(() => { window.WK = (pts, max = 14) => { const G = game, o = G.rooms.desert.group.position, h = G.hero, at = () => [+(h.pos.x - o.x).toFixed(2), +h.pos.y.toFixed(2), +(h.pos.z - o.z).toFixed(2)]; let low = 9, stuck = 0; const out = [];
    for (const [x, z] of pts) { let t = 0, d = 9, lx = 1e9, lz = 1e9, still = 0; for (; t < max; t += 1 / 30) { const dx = o.x + x - h.pos.x, dz = o.z + z - h.pos.z; d = Math.hypot(dx, dz); if (d < 0.45) break; h.angle = Math.atan2(dx, dz); G.input.keys.add('ArrowUp'); G.step(1 / 30); low = Math.min(low, h.pos.y); if (Math.hypot(h.pos.x - lx, h.pos.z - lz) < 0.003) { if (++still > 20) break; } else still = 0; lx = h.pos.x; lz = h.pos.z; } G.input.keys.delete('ArrowUp'); for (let i = 0; i < 6; i++) G.step(1 / 30); out.push({ to: [x, z], at: at(), ok: d < 0.45 }); }
    return { out, low: +low.toFixed(2), state: G.state, hp: h.hp }; }; });
  await load(SAVE);
  const r = await ev(async (full) => {
    P.settle(); await game.regions?.ensure?.('desert', 'test');
    const M = await import('./src/game/desertcove2212.js'), { WADE_FLOOR } = await import('./src/game/actors.js'), THREE = await import('three'), G = game, D = G.rooms.desert, o = D.group.position, Ph = G.physics, H = (x, z) => Ph.terrain.heightAt(o.x + x, o.z + z), out = { on: M.COVE2212, floor: WADE_FLOOR };
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, Ph.groundAt(o.x + x, o.z + z, 40), o.z + z); h.vy = 0; h.onGround = true; h.angle = a; P.settle(); };
    out.grid = []; for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) out.grid.push(Math.round(H(x, z) * 100));
    let area = 0; for (let z = -126; z < -116; z += 0.25) for (let x = 104; x < 120; x += 0.25) if (H(x, z) < -0.2) area += 0.0625; out.area = +area.toFixed(1);
    out.solids = Ph.colliders.filter((c) => c.enabled !== false && Math.abs(c.x - o.x) < 150 && Math.abs(c.z - o.z) < 150).map((c) => [c.type, (c.x - o.x).toFixed(2), (c.z - o.z).toFixed(2), (c.r ?? c.hw).toFixed(2)].join(' ')); out.reads = D.reads.map((q) => [q.id, (q.x - o.x).toFixed(1), (q.z - o.z).toFixed(1)].join(' '));
    // the clear water's shore line: its distance's sign at every point of the cove and the ground beside it as the ground's
    let sea = null; D.group.traverse((m) => { if (m.name === 'sea265') sea = m; }); const tex = sea?.material.uniforms?.uHeight?.value;
    if (tex) { const T = Ph.terrain, L = D.terrain || null, n = 301, from = THREE.DataUtils.fromHalfFloat; let bad = 0, c = 0; out.lineBad = []; for (let z = -125; z <= -117; z++) for (let x = 104; x <= 119; x++) { const s = from(tex.image.data[((z + 150) * n + x + 150) * 2 + 1]); c++; if ((s > 0) !== (H(x, z) < -0.2)) { bad++; out.lineBad.push([x, z, +s.toFixed(2), +H(x, z).toFixed(2)]); } } out.line = { c, bad }; }
    // on foot (the wade floor as he has it) from the island: is the islet reached?
    const seen = new Set(['0,-60']), qq = [[0, -60]]; while (qq.length) { const [x, z] = qq.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = x + a, v = z + b, k = u + ',' + v; if (Math.abs(u) > 149 || Math.abs(v) > 149 || seen.has(k) || H(u, v) < WADE_FLOOR) continue; seen.add(k); qq.push([u, v]); } } out.onFoot = seen.has('118,-112');
    if (!full) return out;
    put(107, -123.2); out.in = WK([[107, -120.8], [112, -120.7], [118.4, -120.8]]); out.turn = WK([[112, -120.6], [107, -120.7], [107, -123.3]]);
    put(107, -120.7); out.sea = WK([[95, -120.6]], 8); out.seaBack = WK([[107, -120.7], [107, -123.3]]);
    put(113, -120.8); out.round = WK([[115, -123.6], [117, -122.6], [117.2, -119.4], [114, -118.4], [112, -119.5], [113, -120.8]], 8);
    const hp0 = G.hero.hp; put(115, -115.2, Math.PI); out.rim = WK([[115, -120.5]], 10); for (let i = 0; i < 60; i++) G.step(1 / 30); out.rim.lost = hp0 - G.hero.hp; out.rim.at = [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)]; out.rimOut = WK([[113, -120.8], [107, -120.7], [107, -123.3]]);
    return out; }, full);
  if (full) { r.saves = []; for (const [x, y, z] of [[115.5, 0.76, -121.5], [117.6, 0.8, -120.8], [112.6, 0.3, -122.2], [113.6, 0.4, -119.5]]) { const s = JSON.parse(SAVE); s.room = 'desert'; Object.assign(s.hero, { x: 3400 + x, y, z }); await load(JSON.stringify(s)); r.saves.push(await ev(([x, z]) => { P.settle(); game.step(0.5); const h = game.hero, a = { d: +Math.hypot(h.pos.x - 3400 - x, h.pos.z - z).toFixed(2), y: +h.pos.y.toFixed(2), ov: +game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4).toFixed(3), state: game.state }; const w = WK([[113, -120.8], [107, -120.7], [107, -123.3]]); return { ...a, out: w.out.every((q) => q.ok) }; }, [x, z])); } }
  await browser.close(); console.log('INFO session done', q || 'now'); return r;
}
const now = await session('&wardcave=old', true), old = await session('&desertcove2212=old&wardcave=old', false);   // (the cove alone: the room behind its door and the bar to the islet have their own tests, wardcave2212, wardshoal2212)
const N = 301, at = (g, x, z) => g[(z + 150) * N + x + 150]; let changed = 0, outside = 0, higher = 0, deep = 0, wet = 0;
for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) { const a = at(old.grid, x, z), b = at(now.grid, x, z); if (a !== b) { changed++; if (x < 104 || x > 118 || z < -124 || z > -118) outside++; if (b > a) higher++; if (b < -75) deep++; else if (b < -20) wet++; } }
check('1 the cove under water, 0.35 to 0.5 m of it, no point under the wade floor', now.on && wet > 28 && deep === 0 && now.area > 38 && now.area < 62, { changed, wet, deep, area: now.area, before: old.area });
check('1 the drawn water\'s shore line where the ground crosses the water, at every point of the cove', now.line && now.line.bad === 0, { ...now.line, at: now.lineBad });
check('2 by the keys from the sand into the water up to the door: he stands before the dark, in the water', now.in.out[0].ok && now.in.out[1].ok && now.in.out[2].at[0] > 116.6 && now.in.out[2].at[0] < 117.6 && now.in.out[2].at[1] < -0.4 && now.in.low > -0.76, now.in);
check('2 turned round and out again onto the sand', now.turn.out.every((q) => q.ok) && now.turn.out[2].at[1] > 0.3, now.turn);
check('2 toward the open sea he stops at the wade floor, and comes back', !now.sea.out[0].ok && now.sea.low >= -0.76 && now.sea.out[0].at[0] > 100 && now.seaBack.out.every((q) => q.ok), { sea: now.sea, back: now.seaBack });
check('2 round the cove along the rock: never deeper than the floor, never held', now.round.low >= -0.76 && now.round.out[5].ok, now.round);
check('3 off the rim: down into the cove, alive, in play, and out on foot', now.rim.state === 'play' && now.rim.hp > 0 && now.rimOut.out.every((q) => q.ok), { rim: now.rim, out: now.rimOut });
{ const A = new Set(old.solids), B = new Set(now.solids), gone = [...A].filter((k) => !B.has(k)), add = [...B].filter((k) => !A.has(k));
  check('4 the ground changed in the cove only; no solid gone, the cave\'s front the one new; every read where it was', outside === 0 && gone.length === 0 && add.length === 1 && now.reads.join() === old.reads.join(), { changed, outside, higher, gone, add }); }
check('4 on foot nothing joins the islet to the island, as before', now.onFoot === false && old.onFoot === false, { now: now.onFoot, old: old.onFoot });
// (the second stood against the cave's mouth: desert.js puts every save there 1.8 m before it, WARDCAVE-2212)
check('5 saves made on the old sand: in the water where he stood (at the mouth: before it), free, and out on foot', now.saves.every((s, i) => (i === 1 ? Math.abs(s.d - 1.8) < 0.1 : s.d < 0.1) && s.y > -0.76 && s.y < 0.5 && s.ov < 0.03 && s.state === 'play' && s.out), now.saves);
check('6 ?desertcove2212=old: the sand floor', !old.on && at(old.grid, 115, -121) === 75, { h: at(old.grid, 115, -121) });
done();
