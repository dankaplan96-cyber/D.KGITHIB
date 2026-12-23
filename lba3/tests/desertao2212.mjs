// DESERTAO-2212 (src/game/aobake.js, desertao2212data.js; docs/lba-maturity/DESERTAO-2212.md): the soft shade baked into the
// Hacienda's courtyard, windows, fountain and cobbles. Short, chapter 4 (base-07-dig):
//   1  the bake matches the geometry the game builds: every piece, laid
//   2  every factor within its range (0.38 to 1), grey (no colour of its own), and light where nothing is near
//   3  the same surface: each material's area and extent as without it; the textures lie as they did
//   4  a piece moved by 1 cm, a block moved, a piece less: the whole set built as without the bake
//   5  the colliders, the ground's heights and the island's other solids unchanged
//   6  the courtyard's earth: darker by the walls and the fountain, as it was in the open and in the gateway
//   7  the water and the iron lattice carry no shade; ?desertao2212=old: nothing of it
// SERVE=1 answers this checkout. Automated runtime only (headless Chromium).
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const DIG = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function session(q, full) {
  const { browser, page } = await launch(), ev = (f, a) => page.evaluate(f, a);
  await page.addInitScript(() => { globalThis.__AO_KEEP = true; globalThis.__AO_SMEAR = []; });   // (its data and the houses' pieces kept, to build the set again here)
  await open(page, '?nocine' + q); await ev((x) => localStorage.setItem('lba3_save_v1', x), DIG); await open(page, '?nocine' + q); await menu(page, 'continue'); await ev(async () => { P.settle(); await game.regions.buildAsync(['desert'], 'test'); });
  const r = await ev(async (full) => {
    const M = await import('./src/game/deserthac2112.js'), { buildHac } = await import('./src/game/deserthac2112build.js'), K = await import('./src/game/kit.js'), THREE = await import('three'), { layShades } = await import('./src/game/aobake.js'), D = game.rooms.desert, o = D.group.position, out = {}, f2 = (v) => +v.toFixed(2), IN = (x, z) => (x > 34.9 && x < 57.1 && z > -126.1 && z < -111.9) || (x > -88 && x < -30 && z > -98 && z < 8);   // (IN: the Hacienda; the harbour and the town)
    const make = () => { const R = { hacienda: true, hacParts: D.hacParts }, cols = [], list = [], B = { add: (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { list.push([g, m]); return B0.add(g, m, x, y, z, rx, ry, rz, s); }, }, grp = new THREE.Group(), B0 = new K.Batch(grp); buildHac({ R, B, col: (c) => cols.push(c) }); const meshes = B0.build(); layShades(grp); return { ao: R.hac.ao, cols, list: meshes.map((m) => [m.geometry, m.material]), meshes }; };
    const { solids, ao } = D.hac; out.ao = ao; out.town = D.dt2.ao || null; out.deck = D.deckAo || null; out.smear = globalThis.__AO_SMEAR.map((b) => b.id + ' ' + b.key + ' ' + b.d); out.state = (await import('./src/game/aobake.js')).shadeState(); out.harbour = (await import('./src/game/desertquay2112.js')).shade; out.aoMs = D.aoMs; out.solids = JSON.stringify(solids);
    out.cols = game.physics.colliders.filter((c) => typeof c.x === 'number' && Math.abs(c.x - o.x) < 150 && Math.abs(c.z - o.z) < 150).map((c) => [c.type, f2(c.x - o.x), f2(c.z - o.z), f2(c.r ?? c.hw), f2(c.top ?? 0)].join(' ')).join('|');
    out.h = []; for (let z = -127; z <= -111; z++) for (let x = 34; x <= 58; x++) out.h.push(D.terrain.heightAt(x, z).toFixed(3)); out.h = out.h.join();
    // the surface as drawn in the game, by look: area, extent
    const now = make(); out.cols2 = JSON.stringify(now.cols); out.surf = {};
    D.group.updateMatrixWorld(true); D.group.traverse((m) => { if (!m.isMesh || m.name === 'drawBatch' || m.name === 'terrain' || m.isInstancedMesh || m.isBatchedMesh || m.isSkinnedMesh || !m.material?.isMeshStandardMaterial || !m.geometry.index) return;
      const k = [m.material.color.getHexString(), m.material.map?.name || '', m.material.roughness, m.material.side].join(), P = m.geometry.attributes.position, I = m.geometry.index, a = new THREE.Vector3(), b = a.clone(), c = a.clone();
      for (let i = 0; i < I.count; i += 3) { [a, b, c].forEach((v, j) => v.fromBufferAttribute(P, I.getX(i + j)).applyMatrix4(m.matrixWorld)); const x = (a.x + b.x + c.x) / 3 - o.x, z = (a.z + b.z + c.z) / 3; if (!IN(x, z)) continue; const S = out.surf[k] ||= { area: 0, box: [9e9, 9e9, 9e9, -9e9, -9e9, -9e9] }; for (const v of [a, b, c]) [v.x - o.x, v.y, v.z].forEach((q, j) => { S.box[j] = Math.min(S.box[j], q); S.box[j + 3] = Math.max(S.box[j + 3], q); }); S.area += b.sub(a).cross(c.sub(a)).length() / 2; } });
    { const mine = new Set(now.meshes.filter((m) => m.material.color).map((m) => m.material.color.getHexString())); for (const k of Object.keys(out.surf)) if (!mine.has(k.slice(0, 6)) && !['d8a878', 'cfc2aa'].includes(k.slice(0, 6))) delete out.surf[k]; }   // (its own looks and the houses' roofs)
    for (const S of Object.values(out.surf)) { S.area = f2(S.area); S.box = S.box.map(f2); }
    out.plainWater = now.meshes.some((m) => m.material.isShaderMaterial && !m.material.vertexColors); out.vcs = [...new Set(now.list.filter(([, m]) => m.vertexColors).map(([, m]) => '#' + m.color.getHexString()))]; out.tris = now.list.reduce((s, [g]) => s + (g.index || g.attributes.position).count / 3, 0);
    // the factors
    { let lo = 9, hi = 0, grey = true, n = 0, one = 0; for (const [g, m] of now.list) if (m.vertexColors) { const C = g.attributes.color; for (let i = 0; i < C.count; i++) { const v = C.getX(i); n++; lo = Math.min(lo, v); hi = Math.max(hi, v); if (v > 0.98) one++; if (C.getY(i) !== v || C.getZ(i) !== v) grey = false; } } const sr = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055); out.f = { n, lo: f2(sr(lo)), hi: f2(sr(hi)), grey, open: f2(one / n) }; }
    // the textures: every textured point as drawn in the game (after the game's own texture pass)
    { const V = {}, v = new THREE.Vector3(), n = v.clone(), names = new Map(); D.group.updateMatrixWorld(true); const T = new Set([...now.list.map(([, m]) => m.map), K.tm('stone', { color: '#cfc2aa' }).map].filter(Boolean)); [...T].forEach((t, i) => names.set(t.source.uuid, i));
      D.group.traverse((m) => { if (!m.isMesh || m.name === 'drawBatch' || m.isInstancedMesh || m.isBatchedMesh || !names.has(m.material?.map?.source?.uuid)) return; const g = m.geometry, A = g.attributes; if (!A.uv || !A.normal) return; for (let i = 0; i < A.position.count; i++) { v.fromBufferAttribute(A.position, i).applyMatrix4(m.matrixWorld); const x = v.x - o.x; if (!IN(x, v.z)) continue; n.fromBufferAttribute(A.normal, i).transformDirection(m.matrixWorld); (V[m.material.map.name + m.material.color.getHexString() + [x, v.y, v.z].map((q) => q.toFixed(2)).join() + '|' + [n.x, n.y, n.z].map((q) => Math.round(q * 5)).join()] ||= new Set()).add(A.uv.getX(i).toFixed(1) + ' ' + A.uv.getY(i).toFixed(1)); } }); out.uv = Object.fromEntries(Object.entries(V).map(([k, s]) => [k, [...s].sort()])); }
    // the earth
    out.earth = [[45, -120], [47, -118], [48, -122], [50, -119], [49, -118], [46, -116], [48.5, -117.5]].map(([x, z]) => [x, z, M.hacShade ? f2(M.hacShade(x, z)) : 1]);
    if (!full) return out;
    const was = M.FOUNTAIN.x, t = (fn, back) => { fn(); const r = make(); back(); return { on: r.ao.on, why: r.ao.why, tris: r.ao.triangles, before: r.ao.before, vc: r.list.some(([, m]) => m.vertexColors) }; };
    out.moved = t(() => { M.FOUNTAIN.x += 0.01; }, () => { M.FOUNTAIN.x = was; });
    { const a = D.hacParts[1].parts[0].at; out.block = t(() => { a[0] += 0.01; }, () => { a[0] -= 0.01; }); }
    { const s = M.WINDOWS.s; out.less = t(() => { M.WINDOWS.s = s.slice(0, 1); }, () => { M.WINDOWS.s = s; }); }
    { const { AO2212 } = await import('./src/game/desertao2212data.js'), q = AO2212.hacienda.pieces.basin, f = q.f; out.bad = t(() => { q.f = ['?', '?']; }, () => { q.f = f; }); }
    { const A = await import('./src/game/desertaoground.js'); out.ground = [[-58, -70], [-47, -60], [-37, -49], [-75, -70], [-64, -30], [-53, 1], [-47, -10], [-40, -62], [-60, -55], [-36, -60]].map(([x, z]) => [x, z, f2(A.aoGround(x, z, D.terrain.heightAt(x, z)))]); }
    out.again = make().ao.on; return out; }, full);
  await browser.close(); return r;
}
const HOUSES = !/hachouse2212=old/.test(process.env.QUERY || ''), now = await session(process.env.QUERY || '', true), old = await session('&desertao2212=old', false);
check('1 the bake matches the geometry: laid on every piece', now.ao.on && !now.ao.why && now.ao.baked === (HOUSES ? 42 : 30), now.ao);
check('1 the harbour\'s and the town\'s too', now.harbour?.on && now.harbour.baked === 6 && now.town?.on && now.town.baked === 14, [now.harbour, now.town, now.aoMs]);
check('1 the bell\'s deck too', now.deck?.on && now.deck.baked === 15, now.deck);
check('1 the texture runs on every laid face as on the face it came from (none smeared)', now.smear.length === 0, now.smear.slice(0, 6));
check('1 every area\'s pieces are laid in the meshes the game draws, not only matched', now.state.length === 4 && now.state.every((a) => a.on && a.laid === a.baked), now.state);
check('2 the factors between 0.38 and 1, grey, some of the points fully light', now.f.lo >= 0.38 && now.f.hi <= 1 && now.f.hi > 0.98 && now.f.grey && now.f.open > 0.05, now.f);
{ const bad = Object.keys(old.surf).filter((k) => { const a = old.surf[k], b = now.surf[k]; return !b || Math.abs(a.area - b.area) > Math.max(0.02, a.area * 0.001) || a.box.some((v, i) => Math.abs(v - b.box[i]) > 0.011); }); check('3 the same surface: each look\'s area and extent', bad.length === 0 && Object.keys(old.surf).length > 5, bad.map((k) => [k, old.surf[k], now.surf[k]])); }
{ const K = Object.keys(old.uv), bad = K.filter((k) => now.uv[k] && !old.uv[k].every((u) => now.uv[k].some((w) => { const [a, b] = u.split(' '), [c, d] = w.split(' '); return Math.abs(a - c) < 0.11 && Math.abs(b - d) < 0.11; }))), lost = K.filter((k) => !now.uv[k]); check('3 the textures lie as they did, at every point there was', bad.length === 0 && lost.length < K.length * 0.6, { points: K.length, bad: bad.slice(0, 5).map((k) => [k, old.uv[k], now.uv[k]]), lost: lost.length, e: lost.slice(0, 3) }); }
for (const [k, n] of [['moved', 'the fountain moved by 1 cm'], ['block', 'a house moved by 1 cm'], ['less', 'a window less'], ['bad', 'the data unreadable']]) check(`4 ${n}: no bake at all, as built without it`, !now[k].on && !!now[k].why && !now[k].vc && now[k].tris === now[k].before, now[k]);
check('4 and back: the bake again', now.again);
check('5 the colliders, the solids and the ground\'s heights unchanged', now.cols === old.cols && now.cols2 === old.cols2 && now.solids === old.solids && now.h === old.h, { colliders: now.cols.split('|').length });
check('6 the earth darker by the walls and the fountain, as it was in the open and in the gateway', now.earth.slice(0, 4).every(([, , f]) => f < 0.75 && f >= 0.35) && now.earth[6][2] > 0.95 && now.earth[5][2] > 0.8 && old.earth.every(([, , f]) => f === 1), now.earth);
check('6 the ground at the harbour and in the town darker at the walls\' foot, as it was in the open and under the sea', now.ground.slice(0, 2).every(([, , f]) => f < 0.95) && now.ground.slice(7).every(([, , f]) => f === 1), now.ground);
check('7 the water and the lattice carry no shade', now.plainWater && !now.vcs.includes('#3f7e8a'), now.vcs);
check('7 ?desertao2212=old: no shaded piece', old.ao.why === 'old' && old.vcs.length === 0 && !old.harbour && !old.town && !old.deck, [old.ao, old.tris, now.tris]);
done();
