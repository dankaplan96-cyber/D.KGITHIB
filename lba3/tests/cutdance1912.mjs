// CUTDANCE-1912 (the owner, chapter 4, in the Temple of Bù: "the walls go down and up and dance"): the temple's
// cutaway (src/game/temple161.js) cut the walls by his own cell's diagonal, so a band of walls snapped at every step or
// two. Now it cuts the walls in front of the hall he is in, sliding. Short, by the game's own movement (the player
// harness holds the arrow keys), twice: today's build and ?cutdance=old.
//   1  the switch: the new build has the per-cell state (uT161S, R.t161.dance), ?cutdance=old has neither and its
//      cut follows his diagonal (uT161.x = his cell's i + j), as before
//   2  walked through the upper temple (buhall) and downstairs (butemple), a tour of their halls and corridors by the
//      keys, each frame: how many cells' cut state flips. New: a quarter of old's frames with a change or fewer, half
//      its cells flipped within 14 m of him or fewer (the rest stand up again out of the picture), and none at all
//      while he stays on one hall's own floor (the frames where he is on a cell that sets his hall's cut, the frame
//      before too; old: the same frames by the same halls)
//   3  never hidden: every 10th frame of the walks, rays from the camera to his chest (1.2 m) and head (1.75 m),
//      against the room's drawn geometry with the cut applied as the shader does: no hit on the temple's masonry
//      (the cut materials) before him in the new build (props that are not cut, a brazier or an urn, are listed)
//   4  a cut that changes slides: after a doorway, cells part way (0 < state < 1) on the next frames, none after 0.3 s
// SERVE=1 node tests/cutdance1912.mjs. Automated runtime only (SwiftShader, headless Chromium).
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });

// the rooms walked: from the spawn, a tour of the room's spaces (halls and corridors of 20 cells or more he can reach),
// the nearest next each time, at most TOUR of them; each leg a path over the cells he can walk
const ROOMS = ['buhall', 'butemple'], TOUR = 11;

async function run(query) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  await ev(() => { const G = game; G.testFreeze = true; P.settle(); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.story.refreshCast?.(); P.settle();
    for (const id of ['buhall', 'butemple']) G.regions.ensure(id, 'cutdance1912'); });
  const out = { query, rooms: {} };
  // 1 the switch
  out.sw = await ev(() => { const G = game; G.enterRoom('buhall', null, true, true); for (let i = 0; i < 6; i++) G.step(0.1);
    const R = G.room, u = R.cutU.uT161.value, h = G.hero.pos, T = R.t161;
    const ci = Math.floor((h.x - R.cutU.uT161O.value.x) / 0.8672), cj = Math.floor((h.z - R.cutU.uT161O.value.z) / 0.8672);
    let key = ''; R.group.traverse((o) => { if (!key && o.isMesh && o.material?.userData?.t161Mode === 0) key = o.material.customProgramCacheKey(); });
    return { state: !!R.cutU.uT161S, dance: !!T.dance && T.dance.cur >= 0, ux: u.x, diag: ci + cj, key: key.split('|')[0] }; });
  for (const id of ROOMS) out.rooms[id] = await ev(walk, { id, tour: TOUR });
  await browser.close();
  return out;
}

// page side: walk a room's route, counting each frame's flips and casting rays every 10th frame
async function walk({ id, tour }) {
  const T3 = await import(location.origin + '/vendor/three/build/three.module.min.js');
  const G = game, R = G.rooms[id]; G.enterRoom(id, null, true, true); for (let i = 0; i < 6; i++) G.step(0.1); P.settle();
  const T = R.t161, NI = T.NI, NJ = T.NJ, U = R.cutU, O = U.uT161O.value, CELL = 0.8672, h = G.hero.pos;
  const cellOfXZ = (x, z) => [Math.floor((x - O.x) / CELL), Math.floor((z - O.z) / CELL)];
  const st = { frames: 0, flips: 0, flipsIn: 0, inFrames: 0, flipsDoor: 0, flipsView: 0, changes: 0, cells: new Set(), hidden: [], props: [], rays: 0, slideSeen: 0, slideLate: 0, lastChange: -1 };
  let prev = T.cutNow(), prevReg = -2, prevIn = false;
  // (the rays: the room's visible meshes, the cut ones judged as the shader cuts them)
  const shown = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };
  const heroish = (o) => { for (let p = o; p; p = p.parent) if (p === G.hero.group || p === G.hero.mesh || p === G.hero.root || p.isSkinnedMesh || p.isBone) return true; return false; };
  const meshes = []; R.group.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh && !o.isInstancedMesh && !o.isBatchedMesh && !o.userData.drawBatch && !o.userData.shadowProxy) meshes.push(o); });
  const rc = new T3.Raycaster(); rc.firstHitOnly = false;
  const cutAway = (hit) => {
    const m = Array.isArray(hit.object.material) ? hit.object.material[hit.face?.materialIndex ?? 0] : hit.object.material, mode = m?.userData?.t161Mode;
    if (!m || m.visible === false || m.colorWrite === false || (m.transparent && (m.opacity ?? 1) < 0.5)) return { gone: true };
    if (mode == null) return { gone: false, wall: false, m };
    const A = hit.object.geometry.attributes.aT161; let c;
    if (A && hit.face && A.getX(hit.face.a) > 0.5) c = [Math.floor(A.getX(hit.face.a) - 0.5), Math.floor(A.getY(hit.face.a) - 0.5)];
    else { const nm = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : { x: 0, z: 0 }; c = cellOfXZ(hit.point.x - nm.x * 0.05, hit.point.z - nm.z * 0.05); }
    const y = hit.point.y;
    if (mode === 2) return { gone: true };   // (a low top: knee high, never over him)
    let hh = T.cutH(c[0], c[1], mode === 1 ? 1 : 0);
    // (a piece with no cell of its own within 0.3 m of a cell that is never cut: its neighbour's height, as t161P)
    if (mode === 0 && !(A && hit.face && A.getX(hit.face.a) > 0.5) && hh === Infinity && !T.cuttable[c[1] * NI + c[0]]) {
      const fx = (hit.point.x - O.x) / CELL - c[0], fz = (hit.point.z - O.z) / CELL - c[1], w = 0.3 / CELL;
      const sx = fx < w ? -1 : fx > 1 - w ? 1 : 0, sz = fz < w ? -1 : fz > 1 - w ? 1 : 0;
      if (sx) hh = Math.min(hh, T.cutH(c[0] + sx, c[1], 0)); if (sz) hh = Math.min(hh, T.cutH(c[0], c[1] + sz, 0)); if (sx && sz) hh = Math.min(hh, T.cutH(c[0] + sx, c[1] + sz, 0));
    }
    return { gone: y > hh + 0.01, wall: true, c };
  };
  const rays = () => {
    const cam = G.camera.position; st.rays++;
    for (const up of [1.2, 1.75]) {
      const to = new T3.Vector3(h.x, h.y + up, h.z), from = new T3.Vector3(cam.x, cam.y, cam.z), dir = to.clone().sub(from), L = dir.length(); dir.normalize();
      rc.set(from, dir); rc.far = L - 0.3;
      const hits = []; for (const o of meshes) { if (!shown(o) || heroish(o)) continue; try { o.raycast(rc, hits); } catch { /* a mesh with no raycast */ } }
      hits.sort((a, b) => a.distance - b.distance);
      for (const ht of hits) { const r = cutAway(ht); if (r.gone) continue;
        const rec = { at: cellOfXZ(h.x, h.z), up, y: +ht.point.y.toFixed(2), hy: +h.y.toFixed(2), name: (ht.object.name || ht.object.parent?.name || '') + ':' + (r.m?.name || r.m?.type || 'cut'), c: r.c };
        if (r.wall) st.hidden.push(rec); else if (st.props.length < 12) st.props.push(rec);
        break; }
    }
  };
  const hook = (dt) => {
    if (G.room !== R) return;
    st.frames++;
    const now = T.cutNow(), D = T.dance, fi = (h.x - O.x) / CELL, fj = (h.z - O.z) / CELL, ci = Math.floor(fi), cj = Math.floor(fj);
    const n0 = cj * NI + ci, inside = ci >= 0 && cj >= 0 && ci < NI && cj < NJ;
    // his hall: the new build's own (with its hysteresis), the old build's by the same parting (the cell he is on)
    const reg = U.uT161S ? D.cur : inside ? T.halls.reg[n0] : -1;
    const onDef = inside && reg >= 0 && T.halls.def[n0] === reg;
    // (all cells; and those within 14 m of him, about what the play camera shows round him)
    let f = 0, fv = 0, ft = 0; for (let n = 0; n < NI * NJ; n++) if (now[n] !== prev[n]) { ft++; if (!T.cuttable[n]) continue; f++; st.cells.add(n); if (Math.hypot(n % NI + 0.5 - fi, ((n / NI) | 0) + 0.5 - fj) < 16) fv++; }
    st.flipsView += fv;
    st.flips += f;
    const same = reg === prevReg && onDef && prevIn;
    if (same) { st.inFrames++; st.flipsIn += f; } else st.flipsDoor += f;
    if (f) st.changes++;
    if (ft) st.lastChange = G.time;
    if (U.uT161S && st.lastChange >= 0) { const age = G.time - st.lastChange; let part = 0; for (let n = 0; n < NI * NJ; n++) if (D.cs[n] > 0.004 && D.cs[n] < 0.996) part++;
      if (part && age < 0.3) st.slideSeen++; if (part && age > 0.32) st.slideLate++; }
    prev = now; prevReg = reg; prevIn = onDef;
    if (st.frames % 10 === 0) rays();
  };
  R.updaters.push(hook);
  // the walk: along the plan's cells he can walk (a breadth-first path, a layer's step at most), steering to every 3rd
  const cellOf = (x, z) => { let best = -1, bd = 1e9; for (let b = 0; b < NJ; b++) for (let a = 0; a < NI; a++) if (T.main[b * NI + a]) { const c = T.cell(a, b), d = Math.hypot(c.x - x, c.z - z); if (d < bd) { bd = d; best = b * NI + a; } } return best; };
  const nearExit = (m) => { const w = T.cell(m % NI, Math.floor(m / NI)); return R.exits.some((e) => Math.hypot(e.x - w.x, e.z - w.z) < e.r + 0.9); };
  const ok = (b, a, z, x) => T.main[z * NI + x] && Math.abs(T.H[z][x] - T.H[b][a]) <= 1;
  const bfs = (from) => { const prv = new Int32Array(NI * NJ).fill(-1), q = [from]; prv[from] = from;
    for (let k = 0; k < q.length; k++) { const n = q[k], a = n % NI, b = (n - a) / NI;
      for (const [da, db] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + da, z = b + db, m = z * NI + x; if (x < 0 || z < 0 || x >= NI || z >= NJ || prv[m] >= 0 || !ok(b, a, z, x) || nearExit(m)) continue; prv[m] = n; q.push(m); } }
    return prv; };
  const legs = [], seen = new Set();
  for (let leg = 0; leg < tour; leg++) {
    const from = cellOf(h.x, h.z), prv = bfs(from); seen.add(T.halls.reg[from]);
    // (each space not yet visited: its reachable cells that set its cut, the one nearest their middle)
    const by = new Map(); for (let n = 0; n < NI * NJ; n++) { const r = T.halls.def[n]; if (r < 0 || prv[n] < 0 || seen.has(r)) continue; if (!by.has(r)) by.set(r, []); by.get(r).push(n); }
    let best = null, bd = 1e9;
    for (const [r, cells] of by) { if (cells.length < 20) continue; const mx = cells.reduce((s, n) => s + n % NI, 0) / cells.length, mz = cells.reduce((s, n) => s + ((n / NI) | 0), 0) / cells.length;
      let c = cells[0], cd = 1e9; for (const n of cells) { const d = Math.hypot(n % NI - mx, ((n / NI) | 0) - mz); if (d < cd) { cd = d; c = n; } }
      let len = 0; for (let n = c; n !== from; n = prv[n]) len++; if (len < bd) { bd = len; best = { r, c }; } }
    if (!best) break;
    seen.add(best.r);
    const path = []; for (let n = best.c; n !== from; n = prv[n]) path.unshift(n);
    let r = { r: 'arrived' };
    for (const n of path.filter((_, k) => k % 3 === 2)) { const w = T.cell(n % NI, Math.floor(n / NI)); r = P.go(w.x, w.z, { tol: 0.6, maxT: 20 }); if (r.r !== 'arrived' || G.room !== R) break; }
    if (G.room === R && r.r === 'arrived') { const w = T.cell(best.c % NI, Math.floor(best.c / NI)); r = P.go(w.x, w.z, { tol: 0.5, maxT: 20 }); }
    legs.push({ to: [best.c % NI, Math.floor(best.c / NI)], cells: path.length, r: r.r, room: G.room?.id });
    if (G.room !== R) break;
  }
  P.release(); G.step(0.5);
  R.updaters.splice(R.updaters.indexOf(hook), 1);
  return { frames: st.frames, flips: st.flips, flipsIn: st.flipsIn, inFrames: st.inFrames, flipsDoor: st.flipsDoor, flipsView: st.flipsView, changes: st.changes, cellsFlipped: st.cells.size,
    rays: st.rays, hidden: st.hidden.length, hiddenAt: st.hidden.slice(0, 8), props: st.props, slideSeen: st.slideSeen, slideLate: st.slideLate,
    legs, walked: legs.reduce((a, l) => a + l.cells, 0) };
}

const NEW = await run('');
const OLD = await run('&cutdance=old');
for (const r of [NEW, OLD]) for (const [id, q] of Object.entries(r.rooms)) {
  const { legs, hiddenAt, props, ...rest } = q;
  console.log(`  ${r.query || 'new'} ${id}: ${JSON.stringify(rest)}`);
  console.log(`     legs ${legs.map((l) => l.to.join(',') + ':' + l.r + '/' + l.cells).join(' ')}`);
  if (hiddenAt.length) console.log(`     hidden ${JSON.stringify(hiddenAt)}`);
  if (props.length) console.log(`     props in the way (not cut, not judged) ${JSON.stringify(props.slice(0, 4))}`);
}

// 1
check('1 the switch: the new build has the per-cell state and the hall he is in; ?cutdance=old has neither and its cut follows his diagonal (uT161.x = his cell\'s i + j), its shaders the old ones',
  NEW.sw.state && NEW.sw.dance && NEW.sw.key.endsWith('cd') && !OLD.sw.state && !OLD.sw.dance && Math.abs(OLD.sw.ux - OLD.sw.diag) <= 1 && !OLD.sw.key.endsWith('cd'), { new: NEW.sw, old: OLD.sw });
// 2
for (const id of ROOMS) {
  const n = NEW.rooms[id], o = OLD.rooms[id];
  const arr = (q) => q.legs.filter((l) => l.r === 'arrived').length;
  check(`2 ${id}: toured its spaces by the keys (${n.legs.length} legs, ${n.walked} cells new; ${o.legs.length}, ${o.walked} old), at least 4 of 5 legs arrived`, arr(n) * 5 >= n.legs.length * 4 && arr(o) * 5 >= o.legs.length * 4 && n.legs.length >= 5,
    { new: n.legs.filter((l) => l.r !== 'arrived'), old: o.legs.filter((l) => l.r !== 'arrived') });
  check(`2 ${id}: the cut changes along the walk: frames with a change new ${n.changes}, old ${o.changes}; cells flipped within 14 m of him new ${n.flipsView}, old ${o.flipsView} (all cells, most of them out of the picture: new ${n.flips}, old ${o.flips}); new: a quarter of old's changes or fewer, half of its flips in the picture or fewer`,
    n.changes * 4 <= o.changes && n.flipsView * 2 <= o.flipsView, { new: [n.changes, n.flipsView, n.flips], old: [o.changes, o.flipsView, o.flips] });
  check(`2 ${id}: no flip while he stays on one hall's own floor: new ${n.flipsIn} over ${n.inFrames} frames (old ${o.flipsIn} over ${o.inFrames}); the rest in doorways (new ${n.flipsDoor}, old ${o.flipsDoor})`, n.flipsIn === 0 && n.inFrames > 200, { new: n.flipsIn, old: o.flipsIn });
  // 3
  check(`3 ${id}: never hidden by the temple's walls: ${n.rays} sample frames (chest and head) new, ${n.hidden} rays hit (old ${o.hidden} of ${o.rays})`, n.hidden === 0 && n.rays > 50, { new: n.hiddenAt, old: o.hiddenAt.slice(0, 3) });
  // 4
  check(`4 ${id}: a changed cut slides (cells part way within 0.3 s of a change: ${n.slideSeen} frames), none still moving after 0.32 s (${n.slideLate})`, n.slideSeen > 0 && n.slideLate === 0, { seen: n.slideSeen, late: n.slideLate });
}
done();
