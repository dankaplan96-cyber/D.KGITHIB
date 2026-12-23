// DESERTGREEN-2112 (src/game/desertgreen2112.js; docs/lba-maturity/DESERTGREEN-2112.md): the original's plants and grass
// our Desert Island lacked. Short, chapter 4 (base-07-dig):
//   1  every plant drawn at its spot, its foot in the ground, its solid as wide as its trunk; the two moved cacti gone from where they were
//   2  clear of what is ours: no read, door, person, enemy or exit within reach of one, none on a path, a paved way, the
//      yacht's ways or the glider's landing, no solid of ours through one; he passes on both sides of the town's palm
//   3  the grass: by the pool straw while it is dry, green when it is full, back to straw when it is dry again; on the
//      islet green; none in the pool's water nor in the sea; painted, the ground's heights untouched
//   4  the pool's own story state unchanged: its level, its mud's colour and its palms' as with the old switch
//   5  a save made where a plant stands now loads beside it, free
//   6  the camera: by the plants nearest a talk or a read, he stays in sight
//   7  the old switch: none of it
//   8  the palm by the crater's gate: in, out, the camera; the island's people clear of the plants
//   9  the grass and the pool's state through fill, save and load
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const SAVE = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q, full) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a); page.on('console', (m) => { const t = m.text(); if (t.startsWith('STAGE')) console.log(t); });
  const load = async (v) => { await page.addInitScript((x) => localStorage.setItem('lba3_save_v1', x), v); await open(page, '?nocine' + q); await menu(page, 'continue'); };   // (before the page's own code; one start of the page a save)
  await load(SAVE);
  const r = await ev(async (full) => {
    P.settle(); await game.regions?.ensure?.('desert', 'test'); const T0 = performance.now(), stage = (n) => console.log('STAGE ' + n + ' ' + Math.round((performance.now() - T0) / 1000) + ' s');
    const M = await import('./src/game/desertgreen2112.js'), { pathAt } = await import('./src/game/desertpaths2112.js'), { YACHT_ROUTES } = await import('./src/game/desert1812/paths.js'), { YACHT_STOPS } = await import('./src/game/vehicles2.js'), { poolSd } = await import('./src/game/desert1812/oasis.js'), THREE = await import('three');
    const G = game, D = G.rooms.desert, o = D.group.position, Ph = G.physics, H = (x, z) => Ph.terrain.heightAt(o.x + x, o.z + z), out = {};
    const PL = [...M.GREEN_PALMS.map((p) => ['palm', p[0], p[1]]), ...M.GREEN_CACTI.map((p) => ['cactus', p[0], p[1]]), ...M.GREEN_AGAVES.map((p) => ['agave', p[0], p[1]]), ...M.GREEN_BUSHES.map((p) => ['bush', p[0], p[1]])];
    const cs = Ph.colliders.filter((c) => c.enabled !== false).map((c) => ({ c, x: c.x - o.x, z: c.z - o.z }));
    // what is drawn within 0.6 m of each spot: its lowest and highest corner over the ground
    const E = PL.map(([, x, z]) => ({ x, z, lo: 99, hi: -99, g: H(x, z) })), v = new THREE.Vector3(); D.group.updateMatrixWorld(true);
    D.group.traverse((m) => { const A = m.isMesh && !m.isBatchedMesh && !m.isInstancedMesh && m.geometry?.attributes.position; if (!A || m.geometry.attributes.splat) return; for (let i = 0; i < A.count; i++) { v.fromBufferAttribute(A, i).applyMatrix4(m.matrixWorld); const x = v.x - o.x, z = v.z - o.z; for (const e of E) if (Math.abs(x - e.x) < 0.6 && Math.abs(z - e.z) < 0.6 && v.y > e.g - 4 && v.y < e.g + 12) { e.lo = Math.min(e.lo, v.y - e.g); e.hi = Math.max(e.hi, v.y - e.g); } } });
    const want = { palm: [2.5, 0.36], cactus: [2.3, 0.4], agave: [0.5, 0.7], bush: [1.2, 1.1] };
    out.plants = PL.map(([k, x, z], i) => { const own = cs.filter((q) => q.c.type === 'cyl' && Math.hypot(q.x - x, q.z - z) < 0.05)[0], r = own?.c.r ?? 0, thru = cs.filter((q) => q !== own && !(q.c.type === 'cyl' && Math.hypot(q.x - x, q.z - z) < 0.05) && (() => { const c = q.c; if (c.type === 'cyl') return Math.hypot(q.x - x, q.z - z) < c.r + r; const dx = x - q.x, dz = z - q.z, a = c.rot || 0, u = Math.abs(dx * Math.cos(a) - dz * Math.sin(a)), w = Math.abs(dx * Math.sin(a) + dz * Math.cos(a)); return Math.hypot(Math.max(0, u - c.hw), Math.max(0, w - c.hd)) < r && c.top > H(x, z) + 0.15; })()).length; return { k, x, z, foot: +E[i].lo.toFixed(2), top: +E[i].hi.toFixed(2), r: +r.toFixed(2), fit: r > 0.1 && r <= want[k][1] && E[i].hi > want[k][0] && E[i].lo < 0.02, thru, path: +pathAt(x, z).toFixed(2) }; });
    stage('plants'); out.moved = [[-76, 19.9], [-64, 48.3]].map(([x, z]) => cs.filter((q) => q.c.type === 'cyl' && Math.hypot(q.x - x, q.z - z) < 0.4).length);
    const S = []; D.reads.forEach((q) => S.push(['read ' + q.id, q.x - o.x, q.z - o.z, 1.2])); G.npcs.forEach((n) => { const p = n.pos || n; S.push(['person ' + (n.id || n.name), p.x - o.x, p.z - o.z, 1.2]); }); G.story.doors().forEach((d) => { if (typeof d.x === 'number') S.push(['door ' + d.room, d.x - o.x, d.z - o.z, 2.2]); }); G.enemies.forEach((e) => S.push(['enemy', (e.pos || e).x - o.x, (e.pos || e).z - o.z, 2])); (D.exits || []).forEach((e) => S.push(['exit', e.x - o.x, e.z - o.z, 2]));
    const seg = (x, z, L) => { let d = 1e9; for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], l = (bx - ax) ** 2 + (bz - az) ** 2 || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l)); d = Math.min(d, Math.hypot(x - ax - (bx - ax) * t, z - az - (bz - az) * t)); } return d; };
    const Y = [...Object.values(YACHT_ROUTES), ...YACHT_STOPS.flatMap((s) => [s.in, s.out])];
    out.near = []; for (const [k, x, z] of PL) { for (const [n, a, b, m] of S) { const d = Math.hypot(a - x, b - z); if (d < m) out.near.push([k, x, z, n, +d.toFixed(1)]); } const y = Math.min(...Y.map((L) => seg(x, z, L))); if (y < 2.4) out.near.push([k, x, z, 'yacht', +y.toFixed(1)]); if (Math.hypot(x + 89.5, z + 52.5) < 8) out.near.push([k, x, z, 'glider']); }
    stage('near');
    // the grass: the ground's splat and colour at the grid's points
    const read = () => { const A = new Map(); D.group.traverse((m) => { const g = m.isMesh && m.geometry?.attributes; if (!g?.splat) return; for (let i = 0; i < g.position.count; i++) { const x = Math.round(g.position.getX(i)), z = Math.round(g.position.getZ(i)); A.set(x + ',' + z, [g.splat.getX(i), g.color.getX(i), g.color.getY(i)]); } }); return A; };
    const mean = (A, pick) => { let n = 0, w = 0, green = 0; for (let z = -127; z <= 62; z++) for (let x = -86; x <= 126; x++) { if (!pick(x, z)) continue; const a = A.get(x + ',' + z); if (!a) continue; n++; w += a[0]; green += a[2] / a[1]; } return { n, grass: +(w / n).toFixed(2), green: +(green / n).toFixed(2) }; };
    const pool = (x, z) => x < -54 && z > 30 && M.grassWeight(x, z) > 0.8 && poolSd(x, z) > 0.8 && H(x, z) > 0.6, isl = (x, z) => x > 100 && z < -100 && M.grassWeight(x, z) > 0.8;
    const O = D.oasis, lv0 = O.level; out.story = [];
    if (M.GREEN2112) { O.setLevel(0.15); out.dry = mean(read(), pool); O.setLevel(1); out.wet = mean(read(), pool); O.setLevel(0.15); out.again = mean(read(), pool); out.islet = mean(read(), isl); } { O.setLevel(1); const A = read(); let sea = 0; for (let z = 30; z <= 62; z++) for (let x = -86; x <= -55; x++) if (H(x, z) < 0 && (A.get(x + ',' + z)?.[0] || 0) > 0.1) sea++; out.sea = sea; }
    for (const k of [0.15, 1]) { O.setLevel(k); let mud = null; D.group.traverse((m) => { if (m.name === 'oasis mud') mud = m.material.color.getHexString(); }); out.story.push([k, O.level, mud]); }
    O.setLevel(lv0); stage('grass');
    out.grid = []; for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) out.grid.push(Math.round(H(x, z) * 100));
    out.solids = cs.filter((q) => Math.abs(q.x) < 160 && Math.abs(q.z) < 160).map((q) => [q.c.type, q.x.toFixed(1), q.z.toFixed(1), (q.c.r ?? q.c.hw).toFixed(2)].join(' '));
    if (full) {
      const here = () => [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)], put = (x, z) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a: 0 }, true); const h = G.hero; h.pos.set(o.x + x, Ph.groundAt(o.x + x, o.z + z, 40), o.z + z); h.vy = 0; P.settle(); };
      const go = (a, b) => { put(...a); const w = P.go(o.x + b[0], o.z + b[1], { tol: 0.6, maxT: 20 }); return { r: w.r, at: here() }; };
      out.town = [go([-62.9, -24.6], [-62.9, -31.5]), go([-60.6, -31.5], [-62.6, -22.5])];
      stage('town'); out.round = [go([-70, 33], [-78.5, 38]), go([-78.5, 38], [-79.5, 48]), go([-66.3, 49], [-61.5, 44]), go([0.9, -50], [1.2, -38.5]), go([62.4, -106], [62.5, -118])];
      stage('round');
      // the palm by the crater's gate: he walks in and out along the way and 1.5 m to either side of it, his camera on the
      // way out clear of the trunk; the people of the island watched for a minute and a half of play
      const GP = [2.9, -45.7]; out.gate = [];
      const trunk = () => { const c = G.camera.position, h = G.hero.pos, L2 = (c.x - h.x) ** 2 + (c.z - h.z) ** 2, t = ((GP[0] + o.x - h.x) * (c.x - h.x) + (GP[1] + o.z - h.z) * (c.z - h.z)) / L2; if (t < 0.03 || t > 0.97) return false; return Math.hypot(h.x + (c.x - h.x) * t - GP[0] - o.x, h.z + (c.z - h.z) * t - GP[1] - o.z) < 0.3 && h.y + 1.2 + (c.y - h.y - 1.2) * t < H(...GP) + 5; };
      for (const dx of [-1.5, 0, 1.2]) for (const [a, b] of [[[-0.6 + dx, -52], [1.4 + dx * 0.4, -37]], [[1.4 + dx * 0.4, -37], [-0.6 + dx, -52]]]) { put(...a); G.camRig.setMode?.('follow'); G.hero.angle = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let i = 0; i < 15; i++) G.step(0.1); let n = 0, hid = 0, near = 9; const st = G.step.bind(G); G.step = (d) => { const v = st(d); n++; if (trunk()) hid++; near = Math.min(near, Math.hypot(G.hero.pos.x - o.x - GP[0], G.hero.pos.z - o.z - GP[1])); return v; }; const w = P.go(o.x + b[0], o.z + b[1], { tol: 0.7, maxT: 25 }); G.step = st; out.gate.push({ to: b[1] > -40 ? 'in' : 'out', dx, r: w.r, n, hid, near: +near.toFixed(1) }); }
      stage('gate'); put(6, -56); const close = {}; for (let i = 0; i < 900; i++) { G.step(0.1); for (const q of G.npcs) { const p = q.pos; if (!p || !(Math.abs(p.x - o.x) < 160)) continue; for (const [k, x, z] of PL) { const d = Math.hypot(p.x - o.x - x, p.z - o.z - z), m = k === 'bush' ? 1.1 : k === 'agave' ? 0.85 : 0.6; if (d < m) close[(q.id || q.name) + ' ' + k + ' ' + x + ',' + z] = +d.toFixed(2); } } } out.people = close; stage('people');
      // the camera behind him at talks and reads near a plant: nothing of the plant's between them
      const spots = S.filter(([n]) => /^read|^person/.test(n)).map(([n, a, b]) => [n, a, b, Math.min(...PL.map(([, x, z]) => Math.hypot(x - a, z - b)))]).filter((q) => q[3] < 7).sort((a, b) => a[3] - b[3]).slice(0, 8);
      out.cam = spots.map(([n, x, z, d]) => { stage('camera ' + n); const hh = G.hero; hh.pos.set(o.x + x + 1, Ph.groundAt(o.x + x + 1, o.z + z + 1, 40), o.z + z + 1); hh.vy = 0; hh.onGround = true; G.camRig.setMode?.('follow'); for (let i = 0; i < 20; i++) G.step(0.1); const c = G.camera.position, h = G.hero.pos, L = Math.hypot(c.x - h.x, c.z - h.z); const block = PL.filter(([k, px, pz]) => { const t = ((px + o.x - h.x) * (c.x - h.x) + (pz + o.z - h.z) * (c.z - h.z)) / (L * L); if (t < 0.05 || t > 0.95) return false; const yy = h.y + 1.2 + (c.y - h.y - 1.2) * t; return Math.hypot(h.x + (c.x - h.x) * t - px - o.x, h.z + (c.z - h.z) * t - pz - o.z) < (k === 'palm' ? 0.25 : k === 'cactus' ? 0.3 : 0.9) && yy < H(px, pz) + (k === 'palm' ? 5.5 : k === 'cactus' ? 3 : 1.4); }); return { n, d: +d.toFixed(1), block: block.length }; });
    }
    return out; }, full);
  if (full) { r.saves = []; for (const [x, z] of [[-61.4, -28.3], [-68.4, 35.5], [67.4, -76.2]]) { const s = JSON.parse(SAVE); s.room = 'desert'; Object.assign(s.hero, { x: 3400 + x + 0.1, z }); await load(JSON.stringify(s)); r.saves.push(await ev(([x, z]) => { P.settle(); game.step(0.5); const h = game.hero, d = Math.hypot(h.pos.x - 3400 - x, h.pos.z - z), ov = game.physics.overlapAt(h.pos.x, h.pos.z, h.pos.y, h.radius || 0.4), w = P.go(3400 + x + 3, z + 2.5, { tol: 0.9, maxT: 15 }); return { x, z, d: +d.toFixed(2), ov: +ov.toFixed(3), state: game.state, w: w.r }; }, [x, z])); } }
  // the pool's story: a save before the pump runs, the pool filled as the story fills it, saved and loaded; then the first save again
  if (full) { const look = () => ev(() => { const D = game.rooms.desert; let n = 0, g = 0, r = 0; D.group.traverse((m) => { const A = m.isMesh && m.geometry?.attributes; if (!A?.splat) return; for (let i = 0; i < A.position.count; i++) { const x = A.position.getX(i), z = A.position.getZ(i); if (x > -64 && x < -60 && z > 39 && z < 43) { n++; g += A.color.getY(i); r += A.color.getX(i); } } }); return { level: +D.oasis.level.toFixed(2), green: +(g / r).toFixed(2) }; });
    const dry = JSON.parse(SAVE); dry.room = 'desert'; Object.assign(dry.hero, { x: 3400 - 58, z: 47 }); for (const k of ['c4_pump', 'c4_joint', 'c4_gear1', 'c4_sprung', 'c4_leak']) delete dry.flags[k];
    const D0 = JSON.stringify(dry); r.pool = [];
    const at = async (n) => r.pool.push([n, await look()]);
    await load(D0); await ev(() => { P.settle(); game.step(0.5); }); await at('before the pump');
    await ev(() => { game.flags.c4_pump = true; for (let i = 0; i < 160; i++) game.step(0.1); P.settle(); }); await at('filled');
    const full1 = await ev(() => { game.save(false); return localStorage.getItem('lba3_save_v1'); }); await load(full1); await ev(() => { P.settle(); game.step(0.5); }); await at('full, saved and loaded');
    await load(D0); await ev(() => { P.settle(); game.step(0.5); }); await at('the first save again'); await ev(() => game.save(false)); await load(await ev(() => localStorage.getItem('lba3_save_v1'))); await ev(() => { P.settle(); game.step(0.5); }); await at('dry, saved and loaded'); }
  await browser.close(); console.log('INFO session done', q || 'now'); return r;
}
const now = await session('', true), old = await session('&desertgreen2112=old', false);
check('1 the 30 plants at their spots: drawn, foot in the ground, the solid as wide as the trunk or the clump', now.plants.length === 30 && now.plants.every((p) => p.fit), now.plants.filter((p) => !p.fit).length ? now.plants.filter((p) => !p.fit) : { n: now.plants.length });
check('1 the two cacti moved to the original\'s spots are gone from their old ones', now.moved.every((n) => n === 0) && old.moved.every((n) => n > 0), { now: now.moved, old: old.moved });
check('2 none within reach of a read, a door, an exit, a person or an enemy, nor on the yacht\'s ways or the glider\'s landing', now.near.length === 0, now.near);
check('2 none on a path, no solid of ours through one', now.plants.every((p) => p.path < 0.2 && p.thru === 0), now.plants.filter((p) => p.path >= 0.2 || p.thru));
check('2 by the keys past the town\'s palm on both sides, round the oasis, to the crater\'s gate, past the Hacienda', [...now.town, ...now.round].every((w) => w.r === 'arrived'), { town: now.town, round: now.round });
check('3 the grass by the pool: straw and sparse while it is dry, green when it is full, straw again', now.dry.n > 60 && now.wet.grass > now.dry.grass + 0.2 && now.wet.green > now.dry.green + 0.12 && Math.abs(now.again.grass - now.dry.grass) < 0.02 && Math.abs(now.again.green - now.dry.green) < 0.02, { dry: now.dry, wet: now.wet, again: now.again });
check('3 the islet\'s top green; no more grass in the sea than the pool\'s old damp ring', now.islet.n > 120 && now.islet.grass > 0.6 && now.islet.green > 0.9 && now.sea <= old.sea, { islet: now.islet, sea: now.sea, before: old.sea });
{ let m = 0; for (let i = 0; i < now.grid.length; i++) if (now.grid[i] !== old.grid[i]) m++; const A = new Set(old.solids), B = new Set(now.solids), gone = [...A].filter((k) => !B.has(k)), add = [...B].filter((k) => !A.has(k));
  check('3 the ground\'s heights the same at every point; the only new solids the plants\', the only ones gone stones, shrubs and the two moved cacti (and the notch filled beside one)', m === 0 && add.length <= 30 && gone.every((k) => (k.startsWith('cyl') && +k.split(' ')[3] < 1.3) || /^box -64\.\d 48\.\d 0\.4/.test(k)), { m, added: add.length, gone }); }
check('4 the pool\'s level and its mud as before', JSON.stringify(now.story) === JSON.stringify(old.story), { now: now.story, old: old.story });
check('5 a save made where a plant stands now: beside it, free', now.saves.every((s) => s.d < 2.2 && s.ov < 0.03 && s.state === 'play' && s.w === 'arrived'), now.saves);
check('6 the camera at the talks and reads nearest a plant: no plant between it and him', now.cam.length > 3 && now.cam.every((c) => c.block === 0), now.cam);
check('8 the palm by the crater\'s gate: in and out by the keys on the way and beside it, no bump, the camera never behind its trunk for more than a moment', now.gate.every((g) => g.r === 'arrived' && g.near > 0.7 && g.hid <= 0.12 * g.n), now.gate);
check('8 a minute and a half of play: nobody of the island\'s people walks into a plant', Object.keys(now.people).length === 0, now.people);
check('9 the grass follows the pool through saves: straw before the pump, green when it has filled, green after a load, straw again with the first save', now.pool.length === 5 && [0, 3, 4].every((i) => now.pool[i][1].level < 0.2 && now.pool[i][1].green < 0.85) && [1, 2].every((i) => now.pool[i][1].level > 0.95 && now.pool[i][1].green > 0.95), now.pool);
check('7 ?desertgreen2112=old: no plant drawn or solid at the spots', old.plants.filter((p) => p.r > 0).length === 0, old.plants.filter((p) => p.r > 0));
done();
