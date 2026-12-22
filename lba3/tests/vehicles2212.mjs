// VEHICLES-2212 (docs/lba-maturity/VEHICLES-2212.md, registry row 426): each craft reads as whose it is, and is one craft
// wherever it is met. A check for each of the six, with the switches: `?vehicles2212=old` and each `=old-<name>` give the old
// state back (two pages of three names each, so that every name is seen to bring back its own and only its own).
//   PART=main,net,film   only those (all by default)
import { launch, open, checker } from './lib/boot.mjs';
import fs from 'node:fs';
const { check, done } = checker();
const PART = (process.env.PART || 'main,net,film').split(',');
const save = (f) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${f}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
async function boot(q, fixture, build) {
  const { browser, page } = await launch({ width: 960, height: 600 });
  await open(page, '?nocine' + q);
  await page.evaluate((v) => localStorage.setItem('lba3_save_v1', v), save(fixture));
  await page.evaluate(async (build) => {
    const G = game; G.settings.quality = 'balanced'; G.settings.qualityAuto = false; G.applySettings();
    G.testFreeze = false; G.startContinue(); const t0 = performance.now();
    while ((G._loadingAreas || G.state !== 'play' || G.trans) && performance.now() - t0 < 200000) { await new Promise((r) => setTimeout(r, 100)); if (G.state === 'dialog' && !G._loadingAreas && !G.trans) G.input.taps.add('KeyE'); }
    if (build.length) await G.buildAreas(build);
    G.testFreeze = true; P.settle();
    const T = await import('three');
    window.V22 = {
      T, wp: (o) => o.getWorldPosition(new T.Vector3()), seen: (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; },
      go: (id, x, z, a = 0) => { P.settle(); if (id === 'citadel') G.exitRoom({ x, z, a }, true); else G.enterRoom(id, { x, z, a }, true); P.settle(); G.step(0.2); P.settle(); G.camRig.snap?.(); G.renderer.render(); },
      // the vertex colours of a mesh, counted by hue (sRGB; the portholes' pale glass is no teal): { teal, red, cream, navy, ochre }
      hues: (m) => { const C = m.geometry.attributes.color, c = new T.Color(), h = {}, n = { all: C.count, teal: 0, red: 0, cream: 0, navy: 0, ochre: 0 }; for (let i = 0; i < C.count; i++) { c.fromBufferAttribute(C, i).getHSL(h, T.SRGBColorSpace); const d = h.h * 360; if (d > 165 && d < 200 && h.s > 0.2 && h.l < 0.6) n.teal++; else if ((d < 14 || d > 350) && h.s > 0.3) n.red++; else if (h.l > 0.8 && h.s < 0.6) n.cream++; else if (d > 205 && d < 230 && h.s > 0.3) n.navy++; else if (d > 25 && d < 42 && h.s > 0.35 && h.l < 0.65) n.ochre++; } return n; },
      glider: (o) => { const v = new T.Vector3(); let n = 0, z0 = 9, z1 = -9, far = 0; o.updateWorldMatrix(true, true); const inv = o.matrixWorld.clone().invert(); o.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position; n += (m.geometry.index?.count ?? p.count) / 3; const M = inv.clone().multiply(m.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); z0 = Math.min(z0, v.z); z1 = Math.max(z1, v.z); if (Math.abs(v.x) > far) { far = Math.abs(v.x); } } }); return { tris: Math.round(n), z0: +z0.toFixed(2), z1: +z1.toFixed(2), half: +far.toFixed(2) }; },
      box: (o) => { const b = new T.Box3().setFromObject(o); return { x: +(b.max.x - b.min.x).toFixed(2), z: +(b.max.z - b.min.z).toFixed(2), y0: +b.min.y.toFixed(2), y1: +b.max.y.toFixed(2), cx: (b.max.x + b.min.x) / 2, cz: (b.max.z + b.min.z) / 2 }; },
    };
  }, build);
  return { browser, page };
}
// ---------------------------------------------------------------- the six, as they stand (one page's facts)
const facts = (page) => page.evaluate(async () => {
  const G = game, { T, wp, seen, go, hues, glider, box } = V22, B = (i) => G.regions.built(i), out = {}, pts = G.travel.points;
  const near = (x, z, r) => G.physics.near(x, z).filter((c) => Math.hypot(c.x - x, c.z - z) < r);
  // 1 the ferry at the three berths; her board seen from the stop and from the quay, by the play camera
  out.ferry = {};
  for (const [id, pid, grp] of [['citadel', 'citadel_ferry', G.world.ferry.group], ['desert', 'desert_ferry', B('desert').ferry.group], ['p68', 'p68_pier', B('p68').ferry.group]]) {
    const p = pts[pid], L = p.landing || p, o = out.ferry[id] = { boards: 0 }; let hull = null, bd = null;
    grp.traverse((m) => { if (m.name === 'ferry2112') hull ??= m; if (m.name === 'ferry2112-board') { bd = m; o.boards++; } });
    o.hues = hull && hues(hull);
    // (he stands there turned to her, the play camera behind him)
    for (const [k, x, z] of [['stop', p.x, p.z], ['landing', L.x, L.z]]) {
      const w0 = wp(grp); go(id, x, z, Math.atan2(w0.x - x, w0.z - z)); if (!bd) continue;
      const cam = G.camera, w = innerWidth, h = innerHeight, q = bd.geometry.attributes, P4 = [], ray = new T.Raycaster(); let best = null;
      cam.updateMatrixWorld(true); bd.updateWorldMatrix(true, false);
      for (let f = 0; f < q.position.count; f += 4) {
        const c = [0, 1, 2, 3].map((i) => new T.Vector3().fromBufferAttribute(q.position, f + i).applyMatrix4(bd.matrixWorld)), n = new T.Vector3().fromBufferAttribute(q.normal, f).transformDirection(bd.matrixWorld), mid = c[0].clone().add(c[2]).multiplyScalar(0.5), to = cam.position.clone().sub(mid);
        if (n.dot(to.clone().normalize()) < 0.15) continue;
        const s = c.map((v) => { const u = v.clone().project(cam); return [(u.x + 1) / 2 * w, (1 - u.y) / 2 * h, u.z]; });
        const inside = s.every(([a, b, d]) => a > 0 && a < w && b > 0 && b < h && d < 1), high = Math.hypot(s[3][0] - s[0][0], s[3][1] - s[0][1]), wide = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]);
        let clear = 0; for (const t of [0.1, 0.3, 0.5, 0.7, 0.9]) { const at = c[0].clone().lerp(c[1], t).lerp(c[3].clone().lerp(c[2], t), 0.5), d = at.clone().sub(cam.position); ray.set(cam.position, d.clone().normalize()); ray.far = d.length() - 0.12; const hit = ray.intersectObject(grp, true).filter((i) => seen(i.object) && !i.object.material?.transparent); if (!hit.length) clear++; }
        const v = { px: +high.toFixed(1), wide: +wide.toFixed(0), inside, clear }; if (inside && (!best || v.clear * v.px > best.clear * best.px)) best = v;
      }
      o[k] = best;
    }
  }
  // 2 the Hamalayi's glider
  { const M = B('hamalayi'), g = M.gliderObj, p = wp(g), V = (await import('./src/game/valveroom.js')).buildGlider(), L = pts.hamalayi_glider.landing; go('hamalayi', L.x, L.z, L.a ?? 0);
    const st = M.gliderObj.visible; out.ham = { is: glider(g), hesk: glider(V), vis: st };
    g.updateWorldMatrix(true, false); out.ham.skids = [[-0.6, -1.1], [0.6, -1.1], [-0.6, 1.5], [0.6, 1.5]].map(([x, z]) => { const v = new T.Vector3(x, 0.02, z).applyMatrix4(g.matrixWorld); return +(v.y - G.physics.terrain.heightAt(v.x, v.z)).toFixed(3); });
    const c = near(p.x, p.z, 0.05).filter((q) => q.type === 'box'); out.ham.col = c.map((q) => ({ hw: q.hw, hd: q.hd, rot: q.rot, up: +(q.top - p.y).toFixed(2) }));
    const f = new T.Vector3(0, 0, 1).transformDirection(g.matrixWorld); out.ham.yaw = +Math.atan2(f.x, f.z).toFixed(2);
    // (the landing: free on the ground, and he walks from it by the keys)
    const h = G.hero, a0 = [h.pos.x, h.pos.z]; out.ham.land = +Math.hypot(h.pos.x - L.x, h.pos.z - L.z).toFixed(2); out.ham.moved = 0; for (let k = 0; k < 4; k++) { P.holdFor(['ArrowUp'], 1); P.release(); G.step(0.2); out.ham.moved = Math.max(out.ham.moved, +Math.hypot(h.pos.x - a0[0], h.pos.z - a0[1]).toFixed(1)); P.holdFor(['ArrowLeft'], 0.5); P.release(); } P.settle();
    // (an old save standing where the fuselage is now: out of it by the keys)
    out.ham.inside = [[0, 0], [0, 2.4], [0.5, 1.2], [-0.5, -2.2], [0, -1.4]].map(([lx, lz]) => { const c = Math.cos(0.6), s = Math.sin(0.6), x = p.x + c * lx + s * lz, z = p.z - s * lx + c * lz; h.pos.set(x, G.physics.terrain.heightAt(x, z), z); h.vy = 0; const w = P.go(L.x, L.z, { tol: 0.8, maxT: 20 }); P.release(); return w.r; }); P.settle(); }
  // 3 the basin's boat: her pieces are the kit's, painted
  { const { V2212 } = await import('./src/game/vehicles2212.js'), [, bx, bz] = (await import('./src/game/desert1812/harbour.js')).HARBOUR_KIT.find((q) => q[0] === 'harbourBoat'), D = B('desert'); out.basin = { on: V2212.basinboat };
    const n = { all: 0, teal: 0, red: 0, ochre: 0 }; const o = D.group.position, c = new T.Color(), hh = {}, v = new T.Vector3();
    D.group.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.color || m.isInstancedMesh) return; m.geometry.computeBoundingSphere?.(); const p = m.geometry.attributes.position, C = m.geometry.attributes.color; m.updateWorldMatrix(true, false);
      for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m.matrixWorld); if (Math.abs(v.x - o.x - bx) > 5.4 || Math.abs(v.z - o.z - bz) > 5.4 || v.y < -0.6 || v.y > 5.4) continue; if (Math.hypot(v.x - o.x - bx, v.z - o.z - bz) > 5.4) continue; c.fromBufferAttribute(C, i).getHSL(hh, T.SRGBColorSpace); const d = hh.h * 360; n.all++; if (d > 165 && d < 215 && hh.s > 0.2 && hh.l > 0.3) n.teal++; else if ((d < 14 || d > 350) && hh.s > 0.3) n.red++; else if (d > 25 && d < 42 && hh.s > 0.35 && hh.l < 0.65) n.ochre++; } });
    out.basin.near = n; }
  // 4 Doran's old boat: no sea inside her at any height of the swell
  { const R = B('p68'), o = R.group.position; go('p68', o.x + 15, o.z + 76.6, 0); const was = new Map(); R.group.traverse((q) => was.set(q, q.visible)); R.p68.setBoat(false); R.group.traverse((q) => was.set(q, q.visible)); R.p68.setBoat(true); let b = null; R.group.traverse((q) => { if (!b && was.get(q) === false && q.visible) b = q; });
    b.updateWorldMatrix(true, true); const bb = box(b); let tris = 0, meshes = 0; b.traverse((m) => { if (m.isMesh) { meshes++; tris += (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3; } });
    const ray = new T.Raycaster(), low = []; for (const x of [-2.2, -1.4, -0.6, 0.2, 1, 1.8, 2.4]) for (const z of [-0.45, 0, 0.45]) { ray.set(new T.Vector3(bb.cx + x, 6, bb.cz + z), new T.Vector3(0, -1, 0)); const hit = ray.intersectObject(b, true)[0]; low.push(hit ? +hit.point.y.toFixed(2) : null); }
    out.dorans = { size: [bb.x, bb.z], y: [bb.y0, bb.y1], at: [+(bb.cx - o.x).toFixed(1), +(bb.cz - o.z).toFixed(1)], tris: Math.round(tris), meshes, holes: low.filter((y) => y === null).length, lowest: Math.min(...low.filter((y) => y !== null)) }; R.p68.setBoat(false); }
  // 5 the sky ferry
  { const Z = B('zeelich'), g = Z.ferry.group || Z.ferry, { emblemMaterial } = await import('./src/game/props.js').catch(() => ({})), maps = new Set(); let name = 0, emblem = 0; const sides = new Set(); g.traverse((m) => { if (!m.isMesh || !m.material.map) return; const w = m.material.map.image?.width; maps.add(w); if (w === 768) { name++; const n = m.geometry.attributes.normal; for (let i = 0; i < n.count; i++) sides.add(Math.sign(n.getZ(i))); } else if (m.material.alphaTest > 0) emblem++; }); out.pat = { name, emblem, sides: [...sides].filter(Boolean).length, maps: [...maps] }; }
  return out;
});
const FOUR = ['desert', 'hamalayi', 'p68', 'zeelich'];
const ferryNew = (r) => Object.values(r.ferry).every((f) => f.boards >= 1 && f.hues.teal === 0 && f.hues.cream > 200 && f.hues.navy > 100 && f.hues.red > 100);
const ferryOld = (r) => Object.values(r.ferry).every((f) => f.boards === 0 && f.hues.teal > 200 && f.hues.navy === 0);
const hamNew = (r) => r.ham.is.tris === r.ham.hesk.tris && r.ham.is.half === r.ham.hesk.half && Math.abs(r.ham.is.z1 - r.ham.hesk.z1) < 0.03;
const hamOld = (r) => r.ham.is.tris !== r.ham.hesk.tris && r.ham.col.length === 1 && r.ham.col[0].hw === 4.8;
const basinNew = (r) => r.basin.on && r.basin.near.ochre > 100 && r.basin.near.teal === 0, basinOld = (r) => !r.basin.on && r.basin.near.red > 100 && r.basin.near.teal > 40 && r.basin.near.ochre === 0;
const doranNew = (r) => r.dorans.tris > 1200 && r.dorans.holes === 0, doranOld = (r) => r.dorans.tris < 100;
const patNew = (r) => r.pat.name === 1 && r.pat.sides === 2 && r.pat.emblem === 0, patOld = (r) => r.pat.name === 0 && r.pat.emblem === 1;
if (PART.includes('main')) {
  const A = await boot('', 'base-14', FOUR), r = await facts(A.page); await A.browser.close(); console.log('INFO new ' + JSON.stringify(r));
  check('1 the ferry at Citadel, Desert Island and Port-Belooga: cream and red with navy trim, no teal, her boards on her', ferryNew(r), r.ferry);
  for (const id of ['citadel', 'desert', 'p68']) { const f = r.ferry[id], ok = (v) => !!v && v.clear >= 3 && v.px >= 9; check(`1 CITADEL FERRY read from the stop and from the quay at ${id} (a board whole in the play camera's picture, 9 px and more high, not hidden by her)`, ok(f.stop) && ok(f.landing), { stop: f.stop, landing: f.landing }); }
  check('2 the Hamalayi\'s glider is Hesk\'s (its pieces, its nose forward at +z as the films fly it), at its old turn', hamNew(r) && r.ham.is.z1 > 0 && Math.abs(r.ham.yaw - 0.6) < 0.05, r.ham);
  check('2 on its skids: their four ends within 8 cm of the snow; one collider, the fuselage; the landing free and walked from by the keys; from a save inside its box he walks out', r.ham.skids.every((d) => Math.abs(d) < 0.08) && r.ham.col.length === 1 && r.ham.col[0].hw === 0.9 && r.ham.col[0].hd === 2.9 && Math.abs(r.ham.col[0].up - 1.7) < 0.1 && r.ham.land < 1 && r.ham.moved > 1.5 && r.ham.inside.every((w) => w === 'arrived'), r.ham);
  check('3 the basin\'s boat ochre and brown: none of the ferry\'s red round her superstructure, none of the Project\'s teal', basinNew(r), r.basin);
  check('4 Doran\'s old boat is the kit\'s, as long as the boxes and at their place, and no sea in her: planks above the water everywhere inside', doranNew(r) && Math.abs(r.dorans.size[0] - 7.5) < 0.3 && Math.abs(r.dorans.at[0] - 18) < 0.3 && Math.abs(r.dorans.at[1] - 81.2) < 0.3 && r.dorans.lowest > 0.12, r.dorans);
  check('5 the sky ferry: PATIENCE on both sides, no emblem', patNew(r), r.pat);
  const O = await boot('&vehicles2212=old', 'base-14', FOUR), o = await facts(O.page); await O.browser.close(); console.log('INFO old ' + JSON.stringify(o));
  check('?vehicles2212=old: all five craft as they were', ferryOld(o) && hamOld(o) && basinOld(o) && doranOld(o) && patOld(o), o);
  const X = await boot('&vehicles2212=old-ferry,old-dorans,old-twogliders', 'base-14', FOUR), x = await facts(X.page); await X.browser.close();
  check('?vehicles2212=old-ferry,old-dorans: those two as they were, the other three new', ferryOld(x) && doranOld(x) && hamNew(x) && basinNew(x) && patNew(x), x);
  const Y = await boot('&vehicles2212=old-hamglider,old-basinboat,old-patience', 'base-14', FOUR), y = await facts(Y.page); await Y.browser.close();
  check('?vehicles2212=old-hamglider,old-basinboat,old-patience: those three as they were, the other two new', hamOld(y) && basinOld(y) && patOld(y) && ferryNew(y) && doranNew(y), y);
}
// ---------------------------------------------------------------- 6 the network chapter: one glider a region
const REG = ['citadel', 'desert', 'hamalayi'];
const gliders = (page) => page.evaluate(() => {
  const G = game, { wp, seen, go } = V22, pts = G.travel.points, B = (i) => G.regions.built(i), net = G.story.chapters.find((c) => c.key === 'network'), out = {};
  const f = { citadel: () => G.travel.vehicles.citadel_glider, desert: () => G.travel.vehicles.desert_glider, hamalayi: () => B('hamalayi').gliderObj };
  for (const r of Object.keys(f)) { const p = pts[r + '_glider'], L = p.landing || p; go(r, L.x, L.z, L.a ?? 0); const a = f[r](), w = wp(a), b = net.gliderAt?.[r], bw = b && wp(b.obj), col = (q) => q ? G.physics.near(q.x, q.z).filter((c) => c.type === 'box' && c.enabled !== false && Math.hypot(c.x - q.x, c.z - q.z) < 0.05).length : 0;
    out[r] = { field: seen(a), fieldCol: col(w), story: !!b && seen(b.obj), storyCol: b ? col(bw) : 0 }; }
  return out;
});
const one = (v) => Object.values(v).every((q) => !q.field && q.fieldCol === 0 && q.story && q.storyCol === 1), two = (v) => Object.values(v).every((q) => q.field && q.fieldCol === 1 && q.story && q.storyCol === 1), field = (v) => Object.values(v).every((q) => q.field && q.fieldCol === 1 && !q.story && q.storyCol === 0);
if (PART.includes('net')) {
  const A = await boot('', 'base-13-desert', ['desert', 'hamalayi']), g0 = await gliders(A.page);
  check('6 in the network chapter one glider stands in each region: the story\'s, with its collider; the field\'s away with its own', one(g0), g0);
  // the field boards: there and back by input (the menu), each landing free, walked from by the keys
  const legs = await A.page.evaluate(() => { const G = game, { go } = V22, h = G.hero, pts = G.travel.points, out = [];
    for (const [a, b] of [['desert', 'hamalayi'], ['hamalayi', 'citadel'], ['citadel', 'desert'], ['desert', 'citadel'], ['citadel', 'hamalayi'], ['hamalayi', 'desert']]) {
      const p = pts[a + '_glider'], L = p.landing || p; go(a, L.x, L.z, L.a ?? 0);
      const here = () => { const it = G.findInteractable(); return it?.kind === 'isleShuttle' && it.point?.id === p.id; };
      const w = P.go(p.x, p.z, { tol: Math.max(1.2, p.r - 1.2), stopWhen: here, maxT: 60 }); P.face(p.x, p.z); if (!here()) { out.push({ a, b, w: w.r, target: P.target()?.kind ?? null }); continue; }
      P.tap('KeyE', 0.1); const names = [...document.querySelectorAll('#shop .item')].map((q) => q.querySelector('span').textContent), i = names.findIndex((q) => q.startsWith({ citadel: 'Citadel', desert: 'Desert', hamalayi: 'The Hamalayi' }[b])); if (i < 0) { out.push({ a, b, names }); document.querySelector('#shop .leave')?.click(); P.settle(); continue; }
      P.menuPick(i); P.settle(60); G.step(0.5); P.settle(30); const at = [h.pos.x, h.pos.z]; let moved = 0; for (let k = 0; k < 4 && moved < 1.5; k++) { P.holdFor(['ArrowUp'], 1); P.release(); G.step(0.2); P.settle(20); moved = Math.max(moved, Math.hypot(h.pos.x - at[0], h.pos.z - at[1])); P.holdFor(['ArrowLeft'], 0.6); P.release(); }
      out.push({ a, b, room: G.room?.id ?? 'citadel', state: G.state, moved: +moved.toFixed(1), y: +h.pos.y.toFixed(1), hesk: !!P.npc('hesk')?.present }); }
    return out; });
  check('6 travel by the field\'s boards works in the network chapter: six flights by input, each landing in play and walked from', legs.length === 6 && legs.every((l) => l.room === l.b && l.state === 'play' && l.moved > 1), legs);
  const g1 = await gliders(A.page); check('6 after the flights still one in each region', one(g1), g1);
  // the chapter over, with him standing in the field glider's place at Citadel: it waits for him to step off, then stands there
  const back = await A.page.evaluate(() => { const G = game, { go, wp, seen } = V22, S = G.story, v = G.travel.vehicles.citadel_glider, w = wp(v), h = G.hero, i = S.chapters.findIndex((c) => c.key === 'shell'), f = G.flags; go('citadel', w.x, w.z, 0); h.pos.set(w.x, G.physics.groundAt(w.x, w.z), w.z); G.step(0.1); const net = S.cur.key; f.c10_done = true; f.chapter = i; f.chapterKey = 'shell'; S.refreshCast(); S.chapters.find((c) => c.key === 'network').regionBuilt(); G.step(0.2); P.settle();
    const col = () => G.physics.near(w.x, w.z).some((c) => c.type === 'box' && c.enabled !== false && Math.hypot(c.x - w.x, c.z - w.z) < 0.05), inside = { net, key: S.cur.key, at: +Math.hypot(h.pos.x - w.x, h.pos.z - w.z).toFixed(2), vis: seen(v), col: col() };
    const a0 = [h.pos.x, h.pos.z]; for (let k = 0; k < 6 && Math.hypot(h.pos.x - w.x, h.pos.z - w.z) < 5; k++) { P.holdFor(['ArrowUp'], 1); P.release(); } G.step(0.3); return { inside, off: +Math.hypot(h.pos.x - a0[0], h.pos.z - a0[1]).toFixed(1), vis: seen(v), col: col() }; });
  check('6 the chapter over while he stands in the field glider\'s place: it is not put on him; he walks off and it stands there', back.inside.key === 'shell' && back.inside.at < 0.6 && !back.inside.vis && !back.inside.col && back.off > 3 && back.vis && back.col, back);
  const g2 = await gliders(A.page); check('6 the next chapter: the field\'s gliders back with their colliders, the story\'s gone', field(g2), g2);
  await A.browser.close();
  const E = await boot('', 'base-12', ['desert', 'hamalayi']), e0 = await gliders(E.page); await E.browser.close(); check('6 before the chapter (a chapter 9 save): the field\'s gliders, with their colliders', field(e0), e0);
  const L = await boot('', 'base-14', []), l0 = await L.page.evaluate(async () => { await game.buildAreas(['hamalayi', 'desert']); return 1; }) && await gliders(L.page); await L.browser.close(); check('6 a later save, the regions built after the load: the field\'s gliders there', field(l0), l0);
  const O = await boot('&vehicles2212=old-twogliders', 'base-13-desert', ['desert', 'hamalayi']), o = await gliders(O.page); await O.browser.close(); check('6 ?vehicles2212=old-twogliders: both stand in each region, as before', two(o), o);
}
// ---------------------------------------------------------------- the films: one craft from the ground to the ground
if (PART.includes('film')) {
  const film = (page, legs) => page.evaluate(async (legs) => { const G = game, { go, glider, wp, seen, T } = V22, pts = G.travel.points, out = [], F = G.travel.films, { travelTo } = await import('./src/game/travel.js'), net = G.story.chapters.find((c) => c.key === 'network'); F.on = true;
    for (const [a, b] of legs) { const p = pts[a], q = pts[b], L = p.landing || p, tris = new Set(), nose = []; let way = 0, wrong = 0, last = null, n = 0, others = 0; go(p.region, L.x, L.z, L.a ?? 0); const n0 = F.log.length; travelTo(G, q, p);
      for (let i = 0; i < 1400; i++) { G.step(0.05); if (G.trans || G._loadingAreas) await new Promise((r) => setTimeout(r, 4)); let C = null; G.scene.traverse((o) => { if (o.name === 'filmCraft') C = o; });
        if (C) { n++; tris.add(glider(C).tris); const w = wp(C); if (last && !G.trans) { const dx = w.x - last.x, dz = w.z - last.z, l = Math.hypot(dx, dz); if (l > 0.1 && l < 8) { const f = new T.Vector3(0, 0, 1).transformDirection(C.matrixWorld); const c = (f.x * dx + f.z * dz) / l / Math.hypot(f.x, f.z); nose.push(c); way += l; if (c < 0.3) wrong += l; } } last = w;
          const st = [G.travel.vehicles.citadel_glider, G.travel.vehicles.desert_glider, G.regions.built('hamalayi')?.gliderObj, ...Object.values(net.gliderAt || {}).map((v) => v.obj)].filter((o) => o && seen(o) && wp(o).distanceTo(w) < 70); others = Math.max(others, st.length); }
        if (G.state === 'dialog') P.settle(); if (F.log.length - n0 >= 2 && G.state === 'play' && !G.trans && !G.cutscene && !G.cine) break; }
      P.settle(); out.push({ a, b, room: G.room?.id ?? 'citadel', state: G.state, parts: F.log.slice(n0).map((l) => l.part), frames: n, tris: [...tris], way: +way.toFixed(1), wrong: +wrong.toFixed(1), moving: nose.length, others }); }
    F.on = false; return out; }, legs);
  // (nose first: the films' own swing onto the run as it starts to slide, travelfilm.js, is a few metres of the way)
  const ok = (l) => l.state === 'play' && l.room === l.b.split('_')[0] && l.parts.length === 2 && l.tris.length === 1 && l.moving > 5 && l.wrong < 0.06 * l.way;
  const A = await boot('', 'base-14', ['desert', 'hamalayi']), r = await film(A.page, [['desert_glider', 'hamalayi_glider'], ['hamalayi_glider', 'citadel_glider']]); await A.browser.close();
  check('2 the films to and from the Hamalayi fly Hesk\'s glider, nose first, one craft in the picture from the ground to the ground', r.every(ok) && r.every((l) => l.others === 0 && l.tris[0] === r[0].tris[0]), r);
  const N = await boot('', 'base-13-desert', ['desert', 'hamalayi']), m = await film(N.page, [['desert_glider', 'hamalayi_glider'], ['hamalayi_glider', 'citadel_glider']]), after = await gliders(N.page); await N.browser.close();
  check('6 the same from the field\'s boards in the network chapter: one glider in the picture all through, and one in each region after', m.every(ok) && m.every((l) => l.others === 0) && one(after), { m, after });
}
done();
