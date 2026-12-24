// KESHBEACH-2412 (src/game/keshbeach2412.js; registry row 531): Kesh's beach end on Desert Island as in LBA2. Short: two
// boots in chapter 4, the default and ?keshbeach=old:
//   1  gone: the quay street's paint, the red kerb and its read, the flight, the arch and that lamp (nothing stands or
//      stops him where they were); with ?keshbeach=old all of them back
//   2  the ground: the beach level before the bar, one even rise of sand to the lane's end on five lines, no hollow, hump or
//      step; the lane's end level, one straight edge, the border stones along all of it, the sand up to them
//   3  the ridge: at the original's height (1 m or more over the sand from z 5 to 11), rock painted from foot to foot;
//      the beach and the rise plain sand
//   4  what stands there: the table, its seats, the palm and the sign on the ground, upright, clear of each other, of the
//      awning's posts and of the walk up; the names on the sign face the beach (KESH) and the town (PORT LUDO)
//   5  by the keys: from the lane down and up again on three lines, from the breakwater's ramp to the lane, round the
//      table, between the stall and the bar to the bar's door, to the counter
//   6  the reads: the old ones but the kerb's, the café's moved with its stall; no thing to use in the empty sand
//   7  saves made with ?keshbeach=old on the street, the flight, under the arch, by the lamp and at the café: on open
//      ground, on their own spot where it is free, and from each he walks up to the lane
//   8  the goods, crates and people's things on this beach: none in the ridge or under the sand
//   9  the cost on Low (QL=balanced, QL=high: on those): in five views of the place no more draws, no more triangles than
//      with ?keshbeach=old (1 %), no more textures, programs or vertex bytes
// (Kesh's people, their stops and ways: tests/walkers.mjs, tests/residents.mjs)
// SERVE=1 answers this checkout. Automated runtime only.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' }), QL = process.env.QL || 'low';
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
// where the old saves are made [name, x, z] (local)
const SAVES = [['the street by the shore', -86, 3.0], ['the street, half way', -76, 2.0], ['the street by the kerb', -68, 1.3], ['the flight\'s middle', -63.7, 0.85], ['the flight\'s top', -61.5, 0.85], ['under the arch', -60.5, 0.9], ['by the lamp', -63.7, 2.2], ['the café\'s old counter', -65.6, -2.5], ['the café\'s table', -67.4, -1.2], ['the plateau', -82, -1.0], ['the beach where the stall stands now', -68.2, -4.6], ['the ramp where the west rock stands now', -92.7, -9.4], ['the ramp where the east rock stands now', -87.3, -9.4]];

async function session(q, given) {
  const { browser, context, page } = await launch({ width: 1280, height: 720 }); page.setDefaultTimeout(600000);
  await context.addInitScript((ql) => { try { if (!localStorage.getItem('sunshard_settings_v1')) localStorage.setItem('sunshard_settings_v1', JSON.stringify({ quality: ql, qPicked: true, qualityChosenByHand: true, qualityAuto: false, qv: 5, res: 'auto', fps: 'auto', camera: 'follow' })); } catch {} }, QL);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await open(page, '?nocine' + q); await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save('base-07-dig.save.json')); await open(page, '?nocine' + q); await menu(page, 'continue');
  const r = await page.evaluate(async ([SAVES, given]) => {
    P.settle(); await game.regions.buildAsync(['desert'], 'test');
    const G = game, D = G.rooms.desert, o = D.group.position, Ph = G.physics, THREE = await import('three');
    const KB = await import('./src/game/keshbeach2412.js'), K = await import('./src/game/desert1812/kesh.js'), dm = await import('./src/game/desert.js');
    const put = (x, z, a = 0) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a }, true); const h = G.hero; h.pos.set(o.x + x, Ph.groundAt(o.x + x, o.z + z, 40), o.z + z); h.angle = a; h.vy = 0; h.onGround = true; P.settle(); };
    const here = () => [+(G.hero.pos.x - o.x).toFixed(2), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(2)];
    const go = (pts) => { for (const [x, z] of pts) { const w = P.go(o.x + x, o.z + z, { tol: 0.5, maxT: 40 }); if (w.r !== 'arrived') return { r: w.r, at: here(), to: [x, z] }; } P.settle(); return { r: 'arrived', at: here() }; };
    const T = Ph.terrain, H = (x, z) => T.heightAt(o.x + x, o.z + z), shut = (x, z, r = 0.3) => !!Ph.blockedAt(o.x + x, o.z + z, H(x, z), r);
    put(-70, 0); const out = { on: KB.KB2412 };
    // 1 gone
    out.solid = Object.fromEntries([['north pier', -60.5, -1.6], ['south pier', -60.5, 3.4], ['lamp', -63.6, 2.9]].map(([n, x, z]) => [n, shut(x, z)]));
    out.flightOver = +(Math.max(...[-65, -64, -63, -62].map((x) => Ph.groundAt(o.x + x, o.z + 0.85, 40) - H(x, 0.85)))).toFixed(3);
    out.reads = D.reads.map((q) => [q.id, +(q.x - o.x).toFixed(2), +(q.z - o.z).toFixed(2)]).filter(([, x, z]) => x > -92 && x < -58 && z > -10 && z < 14);
    out.pave = +Math.max(...[-90, -84, -78, -72, -68].map((x) => dm.paveW(x, 4 + (x + 94) * (-3.2 / 30)))).toFixed(2);
    // 2 the ground
    out.lines = [-0.8, 0, 1, 2, 2.6].map((z) => { let up = 0, down = 0, slope = 0, p = H(-75, z), q = null; for (let x = -74.9; x <= -61.001; x += 0.1) { const h = H(x, z), d = h - p; if (d < 0) down = Math.min(down, d); up = Math.max(up, d); slope = Math.max(slope, Math.abs(h - H(x - 0.5, z)) / 0.5); p = h; q = h; } return { z, start: +H(-75, z).toFixed(3), end: +q.toFixed(3), down: +down.toFixed(3), step: +up.toFixed(3), slope: +slope.toFixed(2) }; });
    const flat = []; for (let x = -74; x <= -69.5; x += 0.5) for (let z = -2; z <= 1.5; z += 0.5) flat.push(H(x, z)); out.flat = [+Math.min(...flat).toFixed(3), +Math.max(...flat).toFixed(3)]; out.low = []; for (let x = -74; x <= -69.5; x += 0.5) for (let z = -2; z <= 1.5; z += 0.5) if (H(x, z) < 0.34) out.low.push([x, z, +H(x, z).toFixed(3)]);
    // (the lane's end: the drawn stones seen from above along it, the sand just outside)
    const ms = []; D.group.traverse((m) => { if (m.isMesh && m.visible !== false && !m.isSkinnedMesh) ms.push(m); }); D.group.updateMatrixWorld(true);
    const ray = new THREE.Raycaster(), dn = new THREE.Vector3(0, -1, 0), top = (x, z, from = 3.2) => { ray.set(new THREE.Vector3(o.x + x, from, o.z + z), dn); ray.far = from + 1; const h = ray.intersectObjects(ms, false)[0]; return h ? +h.point.y.toFixed(3) : null; };
    if (KB.KB2412) { out.edge = [-0.8, -0.3, 0.2, 0.7, 1.2, 1.7, 2.2, 2.8].map((z) => [z, top(-60.85, z), top(-61.12, z)]);
      // 3 the ridge
      const og = []; let rk = 0, n = 0, bare = 0; for (let x = -85; x <= -64; x += 1) { for (let z = 5; z <= 11; z += 1) { og.push(H(x, z)); n++; if (D.rockWeight(o.x + x, o.z + z) > 0.9) rk++; } }
      for (let x = -89; x <= -62; x += 0.5) for (let z = -3; z <= 0; z += 0.5) if (D.rockWeight(o.x + x, o.z + z) > 0.02) bare++;
      out.ridge = { min: +Math.min(...og).toFixed(2), rock: +(rk / n).toFixed(3), beachRock: bare };
      // 4 what stands there
      const posts = [[K.CAFE.x0 + 0.2, K.CAFE.z1 + 1.55], [K.CAFE.x1 - 0.2, K.CAFE.z1 + 1.55]], Tb = KB.KB_TABLE, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
      out.stand = { seats: KB.KB_SEATS.map(([x, z]) => ({ top: +(top(x, z) - H(x, z)).toFixed(2), table: +d([x, z], [Tb.x, Tb.z]).toFixed(2), post: +Math.min(...posts.map((p) => d([x, z], p))).toFixed(2), shut: shut(x, z) })), table: +(top(Tb.x, Tb.z) - H(Tb.x, Tb.z)).toFixed(2), tablePost: +Math.min(...posts.map((p) => d([Tb.x, Tb.z], p))).toFixed(2),
        palm: shut(KB.KB_PALM[0], KB.KB_PALM[1]), sign: shut(KB.KB_SIGN.x, KB.KB_SIGN.z), signTop: +(top(KB.KB_SIGN.x, KB.KB_SIGN.z, 6) - H(KB.KB_SIGN.x, KB.KB_SIGN.z)).toFixed(2), bar: +(K.HOUSES[0].x - K.HOUSES[0].d / 2 - K.CAFE.x1).toFixed(2) };
      const boards = D.group.getObjectByName('dp1 boards'), f = []; if (boards) { const p = boards.geometry.attributes.position, nn = boards.geometry.attributes.normal, uv = boards.geometry.attributes.uv; for (let i = 0; i < p.count; i += 4) { const cx = (p.getX(i) + p.getX(i + 3)) / 2, cz = (p.getZ(i) + p.getZ(i + 3)) / 2; if (Math.hypot(cx - KB.KB_SIGN.x, cz - KB.KB_SIGN.z) < 0.3) f.push([Math.round(nn.getX(i)), +uv.getY(i).toFixed(3)]); } } out.sign = f;
      // the original's two rocks on the pier's ramp: solid as wide as drawn, a way between them, the ramp sand
      const SP = D.keshbeach.stones; out.rocks = KB.KB_ROCKS.map(({ x, z, r }) => { const c = Ph.near(o.x + x, o.z + z).find((q) => q.type === 'cyl' && Math.hypot(q.x - o.x - x, q.z - o.z - z) < 0.01), low = Array(12).fill(9); let reach = 0, tall = 0;
        const at = (i, j, k, t) => SP[i * 3 + k] * (1 - t) + SP[j * 3 + k] * t;   // (along every edge)
        for (let v = 0; v < SP.length / 3; v++) for (let t = 0; t < 1; t += 0.125) { const j = v % 3 === 2 ? v - 2 : v + 1, X = at(v, j, 0, t), Y = at(v, j, 1, t), Z = at(v, j, 2, t), dx = X - x, dz = Z - z, d = Math.hypot(dx, dz), u = Y - H(X, Z); if (d > 2.6) continue; if (u > 0) { reach = Math.max(reach, d); tall = Math.max(tall, u); } if (d > 0.3) { const k = Math.floor((Math.atan2(dx, dz) / Math.PI + 1) * 6) % 12; low[k] = Math.min(low[k], u); } }
        return { x, r: c?.r, plan: r, reach: +reach.toFixed(2), foot: +Math.max(...low).toFixed(2), tall: +tall.toFixed(2), seen: +(top(x, z, 6) - H(x, z)).toFixed(2) }; });
      let grey = 0; for (let x = -95; x <= -86; x += 0.5) for (let z = -13; z <= -8; z += 0.5) if (D.rockWeight(o.x + x, o.z + z) > 0.02) grey++; out.rampGrey = grey; out.ring = D.blendFar?.ring?.list.length || 0;
      // 5 the walks
      const w = {}; const W = (id, from, pts) => { put(...from); w[id] = go(pts); };
      for (const z of [-0.4, 1, 2.4]) { W(`down and up at z ${z}`, [-58, 0.9], [[-60.4, z], [-66, Math.min(z, 1.6)], [-60.4, z], [-57.5, 1]]); }
      W('the breakwater\'s ramp to the lane', [-90, -13.4], [[-90, -7.5], [-86, -4.5], [-80, -1], [-66, 1], [-60, 1], [-57, 1]]);
      W('round the table', [-68.2, 1], [[-71.9, 0.2], [-72.3, -1.6], [-70.4, -3.0], [-69.3, -2.9], [-68.9, -0.4]]);
      W('between the stall and the bar, to its door', [-65.6, 0], [[-64.3, -2.6], [-64.3, -6.4], [-64.4, -7.4]]);
      W('to the counter', [-67, 0.5], [[-66.8, -2.6]]);
      out.walks = w;
      // 6 nothing to use in the empty sand
      const dl = G.story?.parts?.desertlife || Object.values(G.story || {}).find((v) => v && typeof v.things === 'function' && typeof v.interactables === 'function');
      out.uses = dl ? dl.things().map((t) => [t.id || t.kind, +(t.x - o.x).toFixed(1), +(t.z - o.z).toFixed(1)]).filter(([, x, z]) => x > -92 && x < -58 && z > -10 && z < 14) : null; }
    // 8 what the game lays out on this beach
    { const inB = (x, z) => x > -90 && x < -61.5 && z > -7 && z < 12, at = (p) => [+(p.x - o.x).toFixed(1), +(p.y - Ph.groundAt(p.x, p.z, p.y + 0.6)).toFixed(2), +(p.z - o.z).toFixed(1)];
      out.goods = [...(G.pickups?.list || []).map((p) => ['pickup', p.mesh?.position || p.pos]), ...(G.world.crates || []).map((c) => ['crate', c.mesh?.position || c.pos || c]), ...(G.npcs || []).filter((n) => n.present !== false).map((n) => ['person ' + (n.def?.id || n.name), n.pos]), ...(G.enemies || []).map((e) => ['enemy', e.pos])].filter(([, p]) => p && inB(p.x - o.x, p.z - o.z)).map(([k, p]) => [k, ...at(p), +(D.rockWeight?.(p.x, p.z) ?? 0).toFixed(2)]); }
    // 9 the cost: five views, the game's own frames (the shadow's and the draw batches are made in them), then three alone
    { const R = G.renderer, I = R.renderer.info; out.cost = {}; G.settings.qualityAuto = false; R.setAutoRes?.(false); out.quality = R.quality;
      for (const [n, x, z, a] of [['foot', -69.5, 0.8, 1.57], ['mid', -63.5, 0.8, 1.57], ['top', -59, 0.8, -1.57], ['south', -66, 1.2, 3.14], ['street', -76, 0.8, 1.57]]) {
        put(x, z, a); window.__ls?.sky?.pin?.('noon'); for (let i = 0; i < 30; i++) G.step(0.05); for (let i = 0; i < 90; i++) G.frame(1 / 60, true);
        let q = null; for (let k = 0; k < 3; k++) { const b = [I.render.calls, I.render.triangles]; R.render(); q = I.autoReset ? [I.render.calls, I.render.triangles] : [I.render.calls - b[0], I.render.triangles - b[1]]; } out.cost[n] = q; }
      const seen = new Set(), by = {};   // (by count: a batch's own array is dropped once the card has it, mergedrop2312.js)
      let bytes = 0; D.group.traverse((m) => { const g = m.geometry, b0 = bytes; if (!g || seen.has(g)) return; seen.add(g); for (const t of [...Object.values(g.attributes), g.index]) if (t?.array && !seen.has(t)) { seen.add(t); bytes += t.count * t.itemSize * t.array.BYTES_PER_ELEMENT; } const k = (m.name || m.material?.name || m.material?.color?.getHexString?.() || m.type) + (m.isInstancedMesh ? ' i' : m.isBatchedMesh ? ' b' : ''); by[k] = (by[k] || 0) + Math.round((bytes - b0) / 1024); }); out.by = by;
      out.total = { textures: I.memory.textures, geometries: I.memory.geometries, programs: I.programs.length, vertexKB: Math.round(bytes / 1024) }; }
    // 7 the saves: made here with ?keshbeach=old, or loaded
    out.saves = [];
    if (!given) for (const [name, x, z] of SAVES) { put(x, z); const s = G.snapshot(); out.saves.push([name, x, z, +G.hero.pos.y.toFixed(2), JSON.stringify(s)]); }
    else for (const [name, x, z, y, s] of given) { G.applySave(JSON.parse(s)); G.step(0.5); P.settle(); const at = here(), g = Ph.groundAt(G.hero.pos.x, G.hero.pos.z, 40); const walk = go([[-66, 0.8], [-60, 1]]).r;
      out.saves.push({ name, from: [x, y, z], at, off: +Math.hypot(at[0] - x, at[2] - z).toFixed(2), onGround: Math.abs(at[1] - g) < 0.1, rock: +(D.rockWeight(o.x + at[0], o.z + at[2])).toFixed(2), room: G.room?.id, walk }); }
    return out; }, [SAVES, given]);
  r.errors = errors; await browser.close(); return r; }

const O = await session('&keshbeach=old', null), N = await session('', O.saves);
O.saves = O.saves.map((s) => s.slice(0, 4)); console.log('INFO old', JSON.stringify(O)); console.log('INFO new', JSON.stringify(N));
const ids = (r) => r.reads.map((q) => q[0]).sort().join();
check('1 gone: the piers, the lamp and the flight, the street\'s paint, the kerb\'s read; no error', N.on && Object.values(N.solid).every((v) => !v) && N.flightOver < 0.02 && N.pave === 0 && !N.reads.some((q) => q[0] === 'kerb') && !N.errors.length, { solid: N.solid, over: N.flightOver, pave: N.pave, errors: N.errors });
check('1 ?keshbeach=old: all of them back', !O.on && Object.values(O.solid).every(Boolean) && O.flightOver > 0.03 && O.pave > 0.9 && O.reads.some((q) => q[0] === 'kerb') && !O.errors.length, { solid: O.solid, over: O.flightOver, pave: O.pave, errors: O.errors });
check('2 the beach level before the bar (3 cm), at the original\'s height (0.3 to 0.4 m)', N.flat[1] - N.flat[0] < 0.03 && N.flat[0] > 0.3 && N.flat[1] < 0.4, N.flat);
check('2 one even rise to the lane\'s end on five lines: never down again (1.5 cm), no step over 6 cm in 10 cm, no steeper than 0.4, 0.6 by the ridge\'s foot (z 2.6)', N.lines.every((l) => l.down > -0.015 && l.step < 0.06 && l.slope <= (l.z > 2.5 ? 0.6 : 0.41) && Math.abs(l.end - 2.4) < 0.06), N.lines);
check('2 the lane\'s end: its stones level and one height all along (2 cm), the sand within 6 cm of them', N.edge.every(([, a, b]) => a !== null && Math.abs(a - N.edge[0][1]) < 0.02 && a - b > -0.02 && a - b < 0.1), N.edge);
check('3 the ridge: over the beach everywhere, rock from foot to foot; no rock painted on the beach', N.ridge.min > 1.3 && N.ridge.rock > 0.97 && N.ridge.beachRock === 0, N.ridge);
check('4 the seats, the table, the palm and the sign stand on the ground, are solid, and clear of the awning\'s posts; a way of over 1 m between the stall and the bar', N.stand.seats.length === 3 && N.stand.seats.every((s) => s.top > 0.3 && s.top < 0.5 && s.table > 0.75 && s.post > 1.1 && s.shut) && N.stand.table > 0.55 && N.stand.table < 0.75 && N.stand.tablePost > 1.5 && N.stand.palm && N.stand.sign && N.stand.signTop > 1.6 && N.stand.signTop < 2 && N.stand.bar > 1, N.stand);
check('4 the sign: a board to the beach and one to the town, two names', N.sign.length === 2 && N.sign.some((s) => s[0] === -1) && N.sign.some((s) => s[0] === 1) && N.sign[0][1] !== N.sign[1][1], N.sign);
{ const [a, b] = N.rocks, gap = +(b.x - a.x - a.r - b.r).toFixed(2);
  check('4 the harbour ring, whose stones they are, keeps its light version (far off, and on Low): six parts', N.ring === 6, { ring: N.ring });
  check('4 the original\'s two rocks on the old pier\'s ramp: their solids as wide as the stone, 3 m or more clear between them; the ramp plain sand', N.rocks.every((r) => r.r > r.reach - 0.1 && r.r < r.reach + 0.12 && r.seen > 0.3 && r.foot < -0.02) && a.r > b.r + 0.2 && a.tall > 0.5 && a.tall < b.tall - 0.15 && b.tall < 1.25 && gap >= 3 && N.rampGrey === 0, { rocks: N.rocks, gap, grey: N.rampGrey }); }
check('5 by the keys: down and up on three lines, from the breakwater\'s ramp, round the table, to the bar\'s door and to the counter', Object.values(N.walks).every((w) => w.r === 'arrived'), N.walks);
{ const a = O.reads.filter((q) => q[0] !== 'kerb'), c = (r) => r.reads.find((q) => q[0] === 'cafe');
  check('6 the reads: the old ones but the kerb\'s, the café\'s moved with its stall', ids(N) === a.map((q) => q[0]).sort().join() && Math.abs(c(N)[1] - c(O)[1] + 1.2) < 0.02 && c(N)[2] === c(O)[2] && a.filter((q) => q[0] !== 'cafe').every((q) => N.reads.some((p) => p[0] === q[0] && p[1] === q[1] && p[2] === q[2])), { old: O.reads, now: N.reads });
  check('6 nothing to use in the empty sand: every thing there is one of those reads', !!N.uses && N.uses.every((u) => N.reads.some((q) => q[0] === u[0])), N.uses); }
check('7 the old saves: on open ground, on no rock, within 5 m of their spot (0 where it is free), and up to the lane from each', N.saves.length === SAVES.length && N.saves.every((s) => s.room === 'desert' && s.onGround && s.rock < 0.3 && s.off < 5 && s.walk === 'arrived'), N.saves);
check('8 the goods, crates and people on this beach: on its ground, none in the ridge', N.goods.every(([, , dy, , rock]) => Math.abs(dy) < 0.6 && rock < 0.6), { now: N.goods, old: O.goods });
{ const V = Object.keys(N.cost); console.log(`INFO cost on ${N.quality}: draws, triangles old → new`); for (const k of V) console.log(`INFO   ${k.padEnd(7)} ${O.cost[k]} → ${N.cost[k]}`); { const K = new Set([...Object.keys(O.by), ...Object.keys(N.by)]); console.log('INFO   vertex KB that differ', JSON.stringify([...K].map((k) => [k, O.by[k] || 0, N.by[k] || 0]).filter(([, a, b]) => Math.abs(a - b) > 20))); }
  console.log('INFO   ' + JSON.stringify(O.total) + ' → ' + JSON.stringify(N.total));
  check(`9 the cost on ${N.quality}: in no view more draws, no more triangles (1 %); no more textures, programs, vertex bytes (1 %)`, V.every((k) => N.cost[k][0] <= O.cost[k][0] && N.cost[k][1] <= O.cost[k][1] * 1.01) && N.total.textures <= O.total.textures && N.total.programs <= O.total.programs && N.total.vertexKB <= O.total.vertexKB * 1.01, { old: [O.cost, O.total], now: [N.cost, N.total] }); }
done();
