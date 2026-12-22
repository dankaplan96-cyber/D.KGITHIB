// DESERTPATHS-2112 (src/game/desertpaths2112.js; docs/lba-maturity/DESERTPATHS-2112.md): the original's pale sand paths on
// Desert Island. Short, chapter 4 (base-07-dig):
//   1  the paint: every line's middle a path (paler than the sand 5 m beside it, no rock, no brown dirt); where the brown
//      tracks were and no path is, sand
//   2  nothing on it: no solid in the way in its middle (bar people), nothing laid on the ground (it is the ground's paint)
//   3  the ground against ?desertpaths2112=old on a 1 m grid: not a point higher or lower; every solid, read and person's
//      place the same, but for the shrubs and stones cleared off the paths
//   4  the whole network walked by the keys, line by line, no snag; it joins the landing's kerb
//   5  a save made on it loads where it was made
//   6  a later chapter's save on the island (the network): the paths there, he walks on one
//   8  from the town to the School on foot without the old track
//   7  the old switch: the brown tracks, no pale paths
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (name) => JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/' + name, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const DIG = save('base-07-dig.save.json');
async function session(q, sv, mode) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  const load = async (v) => { await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), v); await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), v); await menu(page, 'continue'); };
  await load(sv);
  const r = await ev(async (mode) => {
    P.settle(); await game.regions?.ensure?.('desert', 'test');
    const M = await import('./src/game/desertpaths2112.js'), { TRACKS } = await import('./src/game/desert1812/paths.js'), G = game, D = G.rooms.desert, o = D.group.position, Ph = G.physics, H = (x, z) => Ph.terrain.heightAt(o.x + x, o.z + z), out = { chapter: G.flags.chapterKey };
    const here = () => [+(G.hero.pos.x - o.x).toFixed(1), +G.hero.pos.y.toFixed(2), +(G.hero.pos.z - o.z).toFixed(1)];
    const put = (x, z) => { if (G.room !== D) G.enterRoom('desert', { x: o.x + x, z: o.z + z, a: 0 }, true); const h = G.hero; h.pos.set(o.x + x, Ph.groundAt(o.x + x, o.z + z, 40), o.z + z); h.vy = 0; h.onGround = true; P.settle(); };
    // the terrain's own colour and splat at the grid point nearest (x, z)
    let geo = null; D.group.traverse((m) => { if (!geo && m.isMesh && m.geometry.attributes.splat) geo = m; });
    const A = new Map(); D.group.traverse((m) => { const g = m.isMesh && m.geometry.attributes.splat && m.geometry.attributes; if (!g) return; m.updateWorldMatrix(true, false); const e = m.matrixWorld.elements; for (let i = 0; i < g.position.count; i++) { const x = Math.round(g.position.getX(i) + e[12] - o.x), z = Math.round(g.position.getZ(i) + e[14] - o.z), k = x + ',' + z; if (!A.has(k)) A.set(k, [g.color.getX(i) + g.color.getY(i) + g.color.getZ(i), g.splat.getZ(i), g.splat.getW(i)]); } });
    const at = (x, z) => A.get(Math.round(x) + ',' + Math.round(z)) || [0, 0, 0], tone = (x, z) => at(x, z)[0];
    const mid = []; for (const L of M.PATH_LINES) for (let i = 0; i < L.p.length - 1; i++) { const [ax, az, w] = L.p[i], [bx, bz] = L.p[i + 1], l = Math.hypot(bx - ax, bz - az); for (let t = 0; t < l; t += 2) mid.push([L.id, ax + (bx - ax) * t / l, az + (bz - az) * t / l, -(bz - az) / l, (bx - ax) / l, w]); }
    const paint = mid.map(([id, x, z, nx, nz, w]) => { const d = w / 2 + 4, side = [[x + nx * d, z + nz * d], [x - nx * d, z - nz * d]].filter(([a, b]) => { const s = at(a, b); return s[1] < 0.05 && s[2] < 0.05 && H(a, b) > 0; }).map(([a, b]) => tone(a, b)); return { id, x: +x.toFixed(1), z: +z.toFixed(1), lift: side.length ? +(tone(x, z) / Math.max(...side)).toFixed(2) : null, rock: +at(x, z)[1].toFixed(2) }; });
    out.paint = { n: paint.length, pale: paint.filter((p) => p.lift == null || p.lift > 1.12).length, low: paint.filter((p) => p.lift != null && p.lift <= 1.12).slice(0, 8), rock: paint.filter((p) => p.rock > 0.2).slice(0, 6) };
    let brown = 0, tn = 0; for (const T of TRACKS) for (let i = 0; i < T.length - 1; i++) for (let t = 0; t <= 1; t += 0.1) { const x = T[i][0] + (T[i + 1][0] - T[i][0]) * t, z = T[i][1] + (T[i + 1][1] - T[i][1]) * t; if (x < -36 || (x > -39 && z < -60)) continue; tn++; if (at(x, z)[2] > 0.45) brown++; }
    out.brown = { brown, of: tn };
    out.grid = []; for (let z = -150; z <= 150; z++) for (let x = -150; x <= 150; x++) out.grid.push(Math.round(H(x, z) * 100));
    out.solids = Ph.colliders.filter((c) => c.enabled !== false && Math.abs(c.x - o.x) < 150 && Math.abs(c.z - o.z) < 150).map((c) => [c.type, (c.x - o.x).toFixed(1), (c.z - o.z).toFixed(1), (c.r ?? c.hw).toFixed(2)].join(' '));
    out.reads = D.reads.map((q) => [q.id, (q.x - o.x).toFixed(1), (q.z - o.z).toFixed(1)].join(' '));
    if (mode === 'full') {
      out.inWay = []; for (const [id, x, z] of mid) for (const c of Ph.colliders) { if (c.enabled === false || Math.abs(c.x - o.x - x) > 1 || Math.abs(c.z - o.z - z) > 1) continue; if (c.top > H(x, z) + 0.6 && Ph.blockedAt(o.x + x, o.z + z, H(x, z), 0.3)) { out.inWay.push([id, +x.toFixed(1), +z.toFixed(1)]); break; } }
      out.walks = []; for (const L of M.PATH_LINES) { const [x0, z0] = L.p[0]; put(x0, z0); let bad = null; for (const [x, z] of L.p.slice(1)) { const w = P.go(o.x + x, o.z + z, { tol: 0.9, maxT: 25 }); if (w.r !== 'arrived') { bad = { r: w.r, at: here(), to: [x, z] }; break; } } P.settle(); out.walks.push({ id: L.id, n: L.p.length, bad, at: here() }); }
      put(-43.5, -81.5); const y0 = here()[1]; const j = P.go(o.x - 38, o.z - 83, { tol: 0.6, maxT: 15 }); out.join = { r: j.r, from: y0, to: here() };
    }
    // from the town to the School on foot, no way given him (the brown track that led there is gone): his course every 2 s
    if (mode === 'full' || mode === 'old') { const { SCHOOL_YARD } = await import('./src/game/desert1812/crater.js'); put(-46, -2); const tr = []; let t = 0, len = 0, p = here(), top = 0; const st = G.step.bind(G); G.step = (d) => { const v = st(d); t += d; if (t >= 2) { t = 0; const h = here(); len += Math.hypot(h[0] - p[0], h[2] - p[2]); top = Math.max(top, h[1]); p = h; tr.push([Math.round(h[0]), Math.round(h[2])]); } return v; };
      const w = P.go(o.x + SCHOOL_YARD.x, o.z + SCHOOL_YARD.z, { tol: 1.2, maxT: 200 }); G.step = st; out.school = { r: w.r, at: here(), len: Math.round(len), straight: Math.round(Math.hypot(SCHOOL_YARD.x + 46, SCHOOL_YARD.z + 2)), top, tr }; }
    if (mode === 'later') { put(76.6, -70); const w = P.go(o.x + 76.6, o.z - 80, { tol: 0.8, maxT: 20 }); out.later = { r: w.r, at: here(), room: G.room?.id, state: G.state }; }
    return out; }, mode);
  if (mode === 'full') { r.saves = []; for (const [x, z] of [[-32.4, -100], [38.3, -46], [100.4, -12.2], [21.2, -89.3]]) { const s = JSON.parse(sv); s.room = 'desert'; Object.assign(s.hero, { x: 3400 + x, z }); await load(JSON.stringify(s)); r.saves.push(await ev(([x, z]) => { P.settle(); game.step(0.5); const h = game.hero, d = Math.hypot(h.pos.x - 3400 - x, h.pos.z - z), g = game.physics.groundAt(h.pos.x, h.pos.z, h.pos.y + 1), w = P.go(3400 + x + 2, z + 2, { tol: 0.8, maxT: 15 }); return { d: +d.toFixed(2), up: +(h.pos.y - g).toFixed(2), state: game.state, w: w.r }; }, [x, z])); } }
  await browser.close(); console.log('INFO session done', q || 'now', mode); return r;
}
const now = await session('', DIG, 'full'), old = await session('&desertpaths2112=old', DIG, 'old');
check('1 every line\'s middle a pale path, a tenth lighter than the sand beside it or more, no rock\'s grey on it', now.paint.n > 200 && now.paint.pale === now.paint.n && !now.paint.rock.length, now.paint);
check('1 no brown track left', now.brown.brown === 0 && now.brown.of > 40, now.brown);
check('2 nothing solid stands in the middle of a path', now.inWay.length === 0, now.inWay.slice(0, 10));
let moved = 0; for (let i = 0; i < now.grid.length; i++) if (now.grid[i] !== old.grid[i]) moved++;
check('3 the ground\'s heights the same at every point', moved === 0, { moved, of: now.grid.length });
{ const A = new Set(old.solids), B = new Set(now.solids), gone = [...A].filter((k) => !B.has(k)), added = [...B].filter((k) => !A.has(k)); const small = gone.filter((k) => { const [t, , , r] = k.split(' '); return t === 'cyl' && +r < 1.2; });
  check('3 every solid where it was, but for stones and shrubs cleared off the paths; every read where it was', added.length === 0 && small.length === gone.length && now.reads.join() === old.reads.join(), { n: B.size, cleared: gone.slice(0, 40), added: added.slice(0, 10) }); }
check('4 the whole network by the keys, line by line, no snag', now.walks.every((w) => !w.bad), now.walks);
check('4 from the landing\'s paving onto the path', now.join.r === 'arrived', now.join);
check('8 from the town\'s square to the School\'s yard on foot, no track to follow: an open way, no snag', now.school.r === 'arrived', { now: now.school, old: { r: old.school.r, len: old.school.len } });
check('5 saves made on the paths load where they were made, free to walk', now.saves.every((s) => s.d < 0.5 && Math.abs(s.up) < 0.1 && s.state === 'play' && s.w === 'arrived'), now.saves);
check('7 ?desertpaths2112=old: the brown tracks, no pale paths', old.brown.brown > 30 && old.paint.pale < old.paint.n * 0.4, { brown: old.brown, pale: old.paint.pale, of: old.paint.n });
const later = await session('', save('base-13-desert.save.json'), 'later');
check('6 a later chapter: the same paths, walked', later.paint.pale === later.paint.n && later.later.r === 'arrived' && later.later.state === 'play', { ch: later.chapter, ...later.later, low: later.paint.low });
done();
