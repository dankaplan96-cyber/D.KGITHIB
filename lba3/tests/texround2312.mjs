// TEXROUND-2312 (src/game/roomkinds2312.js, src/engine/texround2312.js; the owner, 23.12: "start with the surfaces that
// repeat in the rooms"). Short. Two boots, ?texround2312=old (the look before) and the default (NEXT=1: ?texround2312=next,
// the rooms the owner has not seen yet, too). Each room of ROOMS is
// built and entered (a page or console error on the way fails the suite: tests/lib/boot.mjs), and measured from its own
// pieces: the texture with the most upright face area is its wall, the one with the most level face area its floor.
//   1. the switch: off, no texture of ours is painted; on, they are
//   2. no two rooms he walks between (PAIRS, both of them on) wear both the same wall and the same floor; before, some did
//   3. nothing moved: the same triangles in the room's own pieces, and every collider the same, both ways
//   5. the crater's gully (part ground): sand all along its floor's line; before, rock broke it
//   6. the ground's new edge and grain on Citadel, the Desert Island and four isles, the edge alone on the Hamalayi; every
//      other terrain asks for none, and the list gives nothing for any other name
//   7. Bug Street's pale roofs (part roofs): one size of slab on all their slopes; before, some five times as big
//   8. the desert quay (part quay): its edge one course of stone across, its paving 1.6 times as large; not a triangle more
//   9. the outdoor plaster (part plaster) is painted anew, the rooms' plaster is not, and no room here wears the outdoor one
//  10. the baths' step (part bathstep): sand in both, blue before
//   4. no growth: our textures are at most 512 px, and take less memory in all than the most they may (MB)
// SERVE=1 answers this checkout.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const ROOMS = ['house', 'cellar', 'nbrhouse', 'nellhouse', 'tavern', 'tavcellar', 'pharmacy', 'bazoo', 'ticket', 'baggage', 'bagdown', 'cschool', 'school', 'schoolfoyer', 'schoolpractice', 'office', 'sewer', 'well', 'pumproom', 'hc_secret', 'butemple', 'buhall', 'bu_ship', 'terminal', 'hc_court', 'hc_wbath', 'hc_mbath'];
// rooms that open into one another, or stand side by side in one street
const PAIRS = [['house', 'cellar'], ['house', 'nbrhouse'], ['house', 'nellhouse'], ['nbrhouse', 'nellhouse'], ['tavern', 'tavcellar'], ['tavern', 'pharmacy'], ['tavern', 'bazoo'], ['pharmacy', 'bazoo'], ['ticket', 'baggage'], ['baggage', 'bagdown'], ['tavern', 'baggage'], ['ticket', 'tavern'], ['school', 'schoolfoyer'], ['well', 'pumproom'], ['office', 'pharmacy'], ['sewer', 'well'], ['hc_court', 'hc_wbath'], ['hc_court', 'hc_mbath'], ['hc_mbath', 'hc_secret'], ['butemple', 'buhall']];
const MB = 6;

async function look(query) {
  const { browser, page } = await launch();
  await open(page, '?nocine' + query); await menu(page, 'new');
  const res = await page.evaluate(async (ROOMS) => {
    const THREE = await import('three'), { AUDIT } = await import('/src/engine/lightlamps.js'), G = game, out = {}, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
    for (const id of ROOMS) {
      G.regions.ensure(id, 'test'); G.enterRoom(id, null, true); for (let i = 0; i < 4; i++) G.step(0.05);
      const R = G.rooms[id], wall = {}, floor = {}; let tris = 0; R.group.updateMatrixWorld(true);
      R.group.traverse((o) => {
        if (!o.isMesh || o.isSkinnedMesh || o.isInstancedMesh || o.userData.drawBatch || o.userData.shadowProxy || o.name === 'shadowBatch' || !o.geometry?.attributes?.position) return;
        for (let p = o; p; p = p.parent) if (p.isBone || p.isSkinnedMesh) return;
        const g = o.geometry, P = g.attributes.position, ix = g.index, N = ix ? ix.count : P.count, im = [o.material].flat()[0]?.map; tris += N / 3;
        if (!im?.image) return; const k = im.source.uuid;
        for (let i = 0; i < N; i += 3) {
          const v = (j) => (ix ? ix.getX(i + j) : i + j); a.fromBufferAttribute(P, v(0)).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, v(1)).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, v(2)).applyMatrix4(o.matrixWorld);
          n.copy(b).sub(a).cross(c.sub(a)); const s = n.length() / 2; if (s < 1e-6) continue; const up = n.y / (2 * s);
          if (up > 0.9) floor[k] = (floor[k] || 0) + s; else if (Math.abs(up) < 0.2) wall[k] = (wall[k] || 0) + s;
        }
      });
      const top = (m) => Object.entries(m).sort((x, y) => y[1] - x[1])[0]?.[0] || '-', at = R.group.position;
      const cols = G.physics.colliders.filter((q) => !q.camSkip && Math.abs(q.x - at.x) < 45 && Math.abs(q.z - at.z) < 45).map((q) => ['x', 'z', 'top', 'hw', 'hd', 'r', 'rot'].map((k) => (typeof q[k] === 'number' ? Math.round(q[k] * 1000) : '-')).join()).sort();
      out[id] = { wall: top(wall), floor: top(floor), tris, cols: cols.join(';'), n: cols.length, in: G.room?.id, lamps: ((A) => A ? [A.sites, A.lights, A.noBulb, A.halos].join() : 'none')(AUDIT.get(id)) };
    }
    G.regions.ensure('desert', 'test'); const D = G.rooms.desert, o = D.group.position, L = (await import('/src/game/desert1812/crater.js')).CRATER_GULLY.pts, gully = [];
    for (let i = 0; i < L.length - 1; i++) for (const q of [0, 0.5]) gully.push(+D.rockWeight(o.x + L[i][0] + (L[i + 1][0] - L[i][0]) * q, o.z + L[i][1] + (L[i + 1][1] - L[i][1]) * q).toFixed(2));
    for (const id of ['p68', 'hamalayi', 'isle_knartas', 'isle_mosquibee', 'isle_undergas', 'isle_platform', 'isle_celebration', 'isle_otringal', 'isle_liftdock']) G.regions.ensure(id, 'test'); const TS = [['citadel', G.physics.terrain], ...G.physics.terrain.patches.map((p) => [Object.keys(G.rooms).find((id) => { const q = G.rooms[id]?.group?.position; return q && Math.hypot(q.x - p.cx, q.z - p.cz) < 1; }) || '?', p.t])].map(([id, t]) => [id, t.t2312 === true ? 'all' : t.t2312 || '', ((k) => { t.mesh.traverse((o) => { if (o.isMesh && !k) k = [o.material].flat()[0].customProgramCacheKey(); }); return /-t2312e/.test(k) ? 'edge' : /-t2312/.test(k) ? 'all' : ''; })('')]);
    const mpr = (o, f) => { const g = o.geometry, P = g.attributes.position, U = g.attributes.uv, V = f.map((i) => new THREE.Vector3().fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld)), s = V[1].clone().sub(V[0]).cross(V[2].clone().sub(V[0])).length(), t = Math.abs((U.getX(f[1]) - U.getX(f[0])) * (U.getY(f[2]) - U.getY(f[0])) - (U.getX(f[2]) - U.getX(f[0])) * (U.getY(f[1]) - U.getY(f[0]))); return { s: s / 2, m: Math.sqrt(s / t), n: V[1].sub(V[0]).cross(V[2].sub(V[0])).normalize().y }; };   // (metres a repeat)
    D.group.updateMatrixWorld(true); const ray = new THREE.Raycaster(); ray.layers.enableAll(); ray.camera = G.camera; const under = (x, z) => { ray.set(new THREE.Vector3(o.x + x, o.y + 2.9, o.z + z), new THREE.Vector3(0, -1, 0)); ray.far = 1.2; const h = ray.intersectObject(D.group, true).find((q) => q.object.isMesh && !q.object.isInstancedMesh && !q.object.userData.drawBatch && q.object.name !== 'shadowBatch' && [q.object.material].flat()[0]?.map); return h ? { y: +(h.point.y - o.y).toFixed(2), u: h.uv.x, v: h.uv.y, m: +mpr(h.object, [h.face.a, h.face.b, h.face.c]).m.toFixed(2) } : null; };
    const block = Math.max(...(await import('/src/engine/textures.js')).layoutOf('stone').blocks.map((b) => b[3])) / (await import('/src/engine/textures.js')).layoutOf('stone').N; let qt = 0; D.group.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.userData.drawBatch && m.geometry?.attributes?.position) qt += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    const quay = { edge: [under(-51.55, -59), under(-51.03, -59)], floor: under(-49.4, -59), block: +block.toFixed(3), tris: qt };
    const TX = (await import('/src/engine/textures.js')).textures(), sum = (t) => { const c = document.createElement('canvas'), N = c.width = c.height = t.image.width, x = c.getContext('2d'); x.drawImage(t.image, 0, 0); let h = 7; const d = x.getImageData(0, 0, N, N).data; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; };
    const plaster = { out: sum(TX.plasterWall), in: sum(TX.plaster), rooms: ROOMS.filter((id) => { let f = false; G.rooms[id].group.traverse((o) => { for (const m of [o.material].flat()) if (m?.map?.source === TX.plasterWall.source) f = true; }); return f; }) };
    const { ground2312 } = await import('/src/engine/texround2312.js'), { ISLES } = await import('/src/game/zislands.js'), { SLOTS } = await import('/src/game/isles1912/common.js'), PLACES = [...new Set([...Object.keys(G.rooms), ...G.regions.of.keys(), ...ISLES.map((n) => 'isle_' + n), ...SLOTS.map((n) => 'isle_' + n), 'p68', 'citadel', 'desert', 'hamalayi', 'zeelich', 'knartas', 'isle_', '', 'constructor', 'toString', '__proto__', undefined, null])], list = PLACES.map((id) => [id, ground2312(id)]).filter(([, v]) => v !== false);
    const step = Object.fromEntries(['hc_wbath', 'hc_mbath'].map((id) => { const R = G.rooms[id].group, m = new Map(), v = new THREE.Vector3(); R.updateMatrixWorld(true); R.traverse((o) => { const t = [o.material].flat()[0]?.map; if (!o.isMesh || o.userData.drawBatch || o.name === 'shadowBatch' || !t?.image || !o.geometry?.attributes?.normal) return; const P = o.geometry.attributes.position, Q = o.geometry.attributes.normal; for (let i = 0; i < P.count; i++) if (Q.getY(i) > 0.9 && Math.abs(v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).y - R.position.y - 0.15) < 0.004) m.set(t, (m.get(t) || 0) + 1); }); const t = [...m].sort((a, b) => b[1] - a[1])[0]?.[0]; if (!t) return [id, null]; const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, 1, 1); return [id, [...x.getImageData(0, 0, 1, 1).data].slice(0, 3)]; }));   // (the step's mean colour)
    const slabs = []; G.world.root.updateMatrixWorld(true); G.world.root.traverse((o) => { if (!o.isMesh || o.isInstancedMesh || o.userData.drawBatch || o.name === 'shadowBatch' || o.name === 'drawBatch' || ![o.material].flat()[0]?.map || !o.geometry?.attributes?.uv) return; const g = o.geometry, ix = g.index, c = new THREE.Vector3(); g.boundingSphere || g.computeBoundingSphere(); c.copy(g.boundingSphere.center).applyMatrix4(o.matrixWorld); if (Math.hypot(c.x + 61.9, c.z + 11.2) > 9 || g.boundingSphere.radius > 9) return; for (let i = 0; i < (ix ? ix.count : g.attributes.position.count); i += 3) { const r = mpr(o, [0, 1, 2].map((j) => (ix ? ix.getX(i + j) : i + j))); if (r.s > 2 && Math.abs(r.n - 0.9806) < 0.003) slabs.push(+r.m.toFixed(2)); } });
    const K = await import('/src/game/roomkinds2312.js'), sizes = new Map(); G.scene.traverse((o) => { for (const m of [o.material].flat()) { const t = m?.map; if (t?.name?.startsWith('k2312:')) sizes.set(t.name, t.image.width); } });
    return { on: K.ROOMS2312, ours: ROOMS.filter((id) => K.ours(id)), painted: Object.entries(K.PAINTED), sizes: [...sizes], gully, terrains: TS, list, places: PLACES.length, slabs, quay, plaster, step, out };
  }, ROOMS);
  await browser.close(); return res;
}

const O = await look('&texround2312=old'), N = await look(process.env.NEXT ? '&texround2312=next' : '');
const BOTH = PAIRS.filter((p) => p.every((id) => N.ours.includes(id)));
const same = (r) => BOTH.filter(([x, y]) => r.out[x].wall === r.out[y].wall && r.out[x].floor === r.out[y].floor).map((p) => p.join(' + '));
check('every room entered, both ways', ROOMS.every((id) => O.out[id].in === id && N.out[id].in === id), ROOMS.filter((id) => O.out[id].in !== id || N.out[id].in !== id));
check('the switch: ?texround2312=old paints none of ours, the default does', O.on === false && !O.painted.length && N.on === true && N.painted.length > 0 && O.ours.length === 0 && N.ours.length > 0, { rooms: N.ours, old: O.painted.length, now: N.painted.length });
check('before: some neighbours wore the same wall and the same floor (the check can fail)', same(O).length > 0, same(O));
check('no two neighbours wear both the same wall and the same floor', same(N).length === 0, same(N));
const moved = ROOMS.filter((id) => O.out[id].tris !== N.out[id].tris), cols = ROOMS.filter((id) => O.out[id].cols !== N.out[id].cols);
const lamps = ROOMS.filter((id) => O.out[id].lamps !== N.out[id].lamps);
check('no wall taken for a lamp: the same lamps, lights and halos in every room', lamps.length === 0 && ROOMS.some((id) => O.out[id].lamps !== 'none'), lamps.map((id) => [id, O.out[id].lamps, N.out[id].lamps]));
check('nothing moved: the same triangles in every room\'s pieces', moved.length === 0, moved.map((id) => [id, O.out[id].tris, N.out[id].tris]));
check('nothing moved: every collider the same', cols.length === 0, cols.map((id) => [id, O.out[id].n, N.out[id].n]));
check("the crater's gully: sand all along its floor (before, rock broke it)", N.gully.every((r) => r < 0.5) && O.gully.some((r) => r > 0.5), { now: N.gully, old: O.gully });
const GROUND = { citadel: 'all', desert: 'all', isle_knartas: 'all', isle_mosquibee: 'all', isle_undergas: 'all', isle_celebration: 'all', hamalayi: 'edge' };
const only = (r, L) => r.terrains.every(([id, on, key]) => on === key && on === (L[id] || '')) && ['citadel', 'desert', 'p68', 'isle_otringal', 'isle_liftdock', 'isle_platform', ...Object.keys(GROUND)].every((id) => r.terrains.some((t) => t[0] === id));
check('the new ground on Citadel, the Desert Island and four isles, its edge alone on the Hamalayi, on no other island (the Lift Dock and the Platform among them); with the switch off on none', only(N, GROUND) && only(O, {}), { now: N.terrains, old: O.terrains });
const LATER = Object.fromEntries(Object.entries(GROUND).filter(([id]) => id !== 'citadel' && id !== 'desert')), given = (r) => Object.fromEntries(r.list);
check('its list of later islands gives nothing for any other place in the game, nor for a name that is none', N.places > 60 && JSON.stringify(Object.entries(given(N)).sort()) === JSON.stringify(Object.entries(LATER).sort()) && !O.list.length, { now: N.list, old: O.list, places: N.places });
const one = (L) => L.length > 5 && Math.max(...L) / Math.min(...L) < 1.02;
check("Bug Street's pale roofs: one size of slab on every slope (before, not)", one(N.slabs) && N.slabs.length === O.slabs.length && !one(O.slabs), { now: N.slabs, old: O.slabs });
const across = (q) => Math.hypot(q.edge[1].u - q.edge[0].u, q.edge[1].v - q.edge[0].v) / 0.52 * 0.62;   // (of the picture, over the edge's whole width)
check("the desert quay: one course of stone across its edge, its paving 1.6 times as large, the same triangles", Math.abs(across(N.quay) - N.quay.block) < 0.01 && across(O.quay) > O.quay.block * 1.2 && Math.abs(N.quay.floor.m / O.quay.floor.m - 1.6) < 0.02 && N.quay.tris === O.quay.tris, { now: N.quay, old: O.quay });
check("the outdoor plaster is painted anew; the rooms' own plaster is the same picture, and no room wears the outdoor one", N.plaster.out !== O.plaster.out && N.plaster.in === O.plaster.in && !N.plaster.rooms.length, { now: N.plaster, old: O.plaster });
const warm = (r, s) => Object.values(r.step).every((c) => c && (c[0] - c[2]) * s > 15);
check("the baths' raised step: sand in both, blue before", warm(N, 1) && warm(O, -1), { now: N.step, old: O.step });
const mb = N.sizes.reduce((s, [, w]) => s + w * w * 4 * 4 / 3, 0) / 1048576;
check(`no growth: our textures at most 512 px, under ${MB} MB in all`, N.sizes.every(([, w]) => w <= 512) && mb < MB, { mb: +mb.toFixed(2), sizes: N.sizes, ms: Object.fromEntries(N.painted) });
done();
