// CUT-1812 (after FIGHT-1812c's Door2: "a blue ghost at the mains room's door"): in every room, is Twinsen drawn as the
// see-through silhouette (characters.js addSilhouette: wherever something opaque is nearer the camera than his body)
// because of a LOW piece — a divider, a counter, a railing, a rim — that the room's cut-away does not lower?
//   For each room: a grid of floor spots he can stand on (on the room's floor, no solid within 0.3 m, the surface
//   not a noStand one; the floor and any upper floor). At each, he is put there, the room view snapped and the
//   room's own updaters run (its cut-aways act on him as in play); then rays from his feet (0.1 m), knees (0.5) and chest
//   (1.2) to the camera, against every drawn, depth-writing static triangle of the room (each material's side, mirrored
//   pieces, instances), the first 0.25 m left out (inside his body). A spot is a LOW GHOST when something is hit and
//   every piece hit tops out under 1.4 m over his floor (a tall wall in the way is the normal cut-away's job, or the
//   room's design: listed separately, not judged). Pieces are the Kits' own (one k.add each, geometry.userData.parts).
//   A spot hit only by pieces under RIM m on the edge of a floor rectangle (the near rims, a cut wall's or divider's
//   stub) is the floor's edge, LBA2's section, by design; pieces under RIM m inside the room (a low table, a bench) are
//   listed in their own column. Neither is judged.
//   (1) every room: no spot where a divider the room cuts (interiors.js CutSet, R.cut1812) still hides him whole —
//       the cut answers wherever its piece is in the way
//   (2) the rooms whose dividers were cut: fewer spots where a low piece hides him than in the old build, at most KEEP
//       left (the rest are furniture — counters, tables, beds, crates — not cut: listed)
//   (3) the colliders and the ground of each measured room are the same in both builds (only the drawn piece is cut)
//   The draws of a picture at each room's spawn, both builds, are listed (the cost of the cut: one draw per material of
//   the room's cut pieces, out of the room's batches)
// Writes captures/cut1812/table.json (both builds, every piece). `?cut1812=old`: the old behaviour.
// SERVE=1 node tests/cut1812.mjs [ALL=1 | ROOMS=office,tavern] [ONLY=new]. Default: the rooms of (2).
// Automated runtime only (SwiftShader, headless Chromium).
import { launch, open, menu, checker } from './lib/boot.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const { check, done } = checker({ info: 'always' });
// the rooms whose dividers CUT-1812 cuts, and the low-ghost spots each may keep (furniture, not cut: counters, desks,
// tables, beds; measured 19.12 — see the table)
const KEEP = { office: 58, house: 18, ih_kesh_house0: 26, p68_library: 31 };
const FIXED = Object.keys(KEEP);
const LOW = 1.4, RIM = 0.9, STEP = +(process.env.STEP || 0.5), MAXSPOTS = +(process.env.MAXSPOTS || 6000);

async function run(query, ids) {
  const { browser, page } = await launch({ width: 640, height: 360 });
  const ev = (f, a) => page.evaluate(f, a);
  await open(page, '?nocine' + query); await menu(page, 'new');
  await page.waitForFunction(() => game.state === 'play', null, { timeout: 600000 });
  await ev(() => { const G = game; G.testFreeze = true; P.settle(); const ci = G.story.chapters.findIndex((c) => c.key === 'dig');
    Object.assign(G.flags, { prologueDone: true, intro: true, chapter: ci, chapterKey: 'dig' }); G.hero.hasBall = true; G.story.refreshCast?.(); P.settle(); });
  const all = await ev(() => [...game.regions.of.keys()].filter((id) => { const c = game.regions.centreOf(id); return c && !c.outdoor; }));
  const rooms = ids === 'all' ? all : ids.filter((r) => all.includes(r));
  const out = [];
  for (const id of rooms) {
    let r;
    try { r = await ev(measure, { id, LOW, RIM, STEP, MAXSPOTS }); } catch (e) { r = { id, err: String(e.message || e).slice(0, 200) }; }
    out.push(r);
    if (r.err) console.log(`  ${query || 'new'} ${id}: ${r.err}`);
    else console.log(`  ${query || 'new'} ${id}: ${r.spots} spots, low ghost ${r.low} (feet ${r.lowBy.feet} knee ${r.lowBy.knee} chest ${r.lowBy.chest}), tall ${r.tall}, rim ${r.rim}, under ${RIM} m inside ${r.lowfurn}${r.pieces.length ? ' — ' + r.pieces.slice(0, 3).map((p) => `${p.n}×${p.what}@${p.at} top ${p.top}`).join('; ') : ''}`);
  }
  await browser.close();
  return out;
}

// page side: one room measured
async function measure({ id, LOW, RIM, STEP, MAXSPOTS }) {
  const T3 = await import(location.origin + '/vendor/three/build/three.module.min.js');
  const G = game, R = G.regions.ensure(id, 'cut1812'); if (!R) return { id, err: 'not built' };
  G.enterRoom(id, null, true, true);
  for (let i = 0; i < 4; i++) G.step(0.1);
  if (G.room !== R) return { id, err: 'not entered' };
  const root = R.group, C = R.center || { x: 0, y: 0, z: 0 }, PH = G.physics, h = G.hero;
  // (the draws of a picture at the room's spawn: the least of 4, as tests/water1812.mjs)
  const WR = G.renderer.renderer || G.renderer; let draws = Infinity;
  for (let i = 0; i < 4; i++) { G.frame(1 / 30, true); WR.info.reset(); G.frame(1 / 30, true); draws = Math.min(draws, WR.info.render.calls); }
  root.updateMatrixWorld(true);
  // ---- the colliders and the ground of the room (3): a hash
  const box = (() => { const bs = [].concat(R.bounds || []); if (bs.length) return { x0: Math.min(...bs.map((b) => b.x0)) - 1.5, x1: Math.max(...bs.map((b) => b.x1)) + 1.5, z0: Math.min(...bs.map((b) => b.z0)) - 1.5, z1: Math.max(...bs.map((b) => b.z1)) + 1.5 };
    const bb = new T3.Box3().setFromObject(root); return { x0: bb.min.x, x1: bb.max.x, z0: bb.min.z, z1: bb.max.z }; })();
  let hs = 2166136261 >>> 0; const add = (v) => { const s = Math.round((v || 0) * 1000); hs = Math.imul(hs ^ s, 16777619) >>> 0; };
  const cols = PH.colliders.filter((c) => c.x > box.x0 && c.x < box.x1 && c.z > box.z0 && c.z < box.z1);
  for (const c of cols) { for (const k of ['x', 'z', 'r', 'hw', 'hd', 'rot', 'top', 'bottom']) add(c[k]); for (const k of ['block', 'seeThrough', 'noBall', 'noStand', 'enabled']) add(c[k] ? 1 : 0); }
  // ---- the soup: every drawn, depth-writing static triangle of the room, by piece
  const skin = (o) => { for (let p = o; p; p = p.parent) if (p.isSkinnedMesh || p.isBone) return true; return false; };
  const occl = (m) => m && m.visible !== false && m.depthWrite !== false && m.colorWrite !== false && !(m.transparent && (m.opacity ?? 1) < 0.02);
  const tri = [], meta = [], pieces = [];   // tri: 9 floats; meta: [piece, objIndex, side(0 front 1 back 2 double), flip]
  const objs = [];
  const nameOf = (o) => { const ns = []; for (let p = o; p && p !== root && ns.length < 3; p = p.parent) if (p.name) ns.push(p.name); const m = [].concat(o.material)[0]; return (ns.join('<') || o.type) + (m?.name ? ':' + m.name : '') + (m?.color ? '#' + m.color.getHexString() : ''); };
  const v = new T3.Vector3(), M = new T3.Matrix4(), IM = new T3.Matrix4();
  root.traverse((o) => {
    if (!o.isMesh || o.isSkinnedMesh || o.isBatchedMesh || o.isSprite || o.userData.drawBatch || o.userData.shadowProxy || skin(o)) return;
    const g = o.geometry, P0 = g?.attributes?.position; if (!P0) return;
    const mats = [].concat(o.material);
    const I = g.index, nt = ((I ? I.count : P0.count) / 3) | 0;
    const matOf = (t) => { if (!Array.isArray(o.material)) return o.material; const gr = g.groups.find((q) => t * 3 >= q.start && t * 3 < q.start + q.count); return gr ? o.material[gr.materialIndex] : null; };
    // (a CutSet's mesh, interiors.js: its index holds the looks drawn now; every look's triangles go in the soup, each
    //  shown while its piece has that look)
    const CS = o.userData.cutSet;
    if (CS) {
      const m = o.material; if (!occl(m)) return;
      M.copy(o.matrixWorld); const flip = M.determinant() < 0 ? 1 : 0;
      for (const [look, [s0, n]] of CS.a.looks) {
        const pc = CS.pieces[look >> 1], oi = objs.length; objs.push(() => shown(o) && !!pc.cut === !!(look & 1));
        const pid = pieces.length; pieces.push({ top: -Infinity, bot: Infinity, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, name: 'cut1812:' + pc.name + (look & 1 ? ':cut' : ':whole') });
        const q = pieces[pid];
        for (let t = 0; t < n; t += 3) {
          for (let j = 0; j < 3; j++) { v.fromBufferAttribute(P0, CS.a.idx[s0 + t + j]).applyMatrix4(M); tri.push(v.x, v.y, v.z);
            if (v.y > q.top) q.top = v.y; if (v.y < q.bot) q.bot = v.y; if (v.x < q.x0) q.x0 = v.x; if (v.x > q.x1) q.x1 = v.x; if (v.z < q.z0) q.z0 = v.z; if (v.z > q.z1) q.z1 = v.z; }
          meta.push(pid, oi, m.side ?? 0, flip);
        }
      }
      return;
    }
    const parts = g.userData.parts || [0];
    const oi = objs.length; objs.push(o);
    const inst = o.isInstancedMesh ? o.count : 1;
    for (let ii = 0; ii < inst; ii++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(ii, IM); M.multiply(IM); }
      const flip = M.determinant() < 0 ? 1 : 0;
      let pi = 0, pid = -1;
      for (let t = 0; t < nt; t++) {
        while (pi + 1 < parts.length && t * 3 >= parts[pi + 1]) { pi++; pid = -1; }
        const m = matOf(t); if (!occl(m)) continue;
        if (pid < 0) { pid = pieces.length; const CA = g.attributes.color, i0 = I ? I.getX(t * 3) : t * 3;
          const vc = CA ? '~' + [0, 1, 2].map((j) => Math.round(Math.min(1, CA.getComponent(i0, j)) * 255).toString(16).padStart(2, '0')).join('') : '';
          pieces.push({ o: oi, part: pi, inst: ii, top: -Infinity, bot: Infinity, x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, name: nameOf(o) + vc + (m.map?.image?.src ? ' map' : ''), glass: !!m.transparent, alpha: (m.alphaTest || 0) > 0 }); }
        const pc = pieces[pid];
        for (let j = 0; j < 3; j++) { const ix = I ? I.getX(t * 3 + j) : t * 3 + j; v.fromBufferAttribute(P0, ix).applyMatrix4(M); tri.push(v.x, v.y, v.z);
          if (v.y > pc.top) pc.top = v.y; if (v.y < pc.bot) pc.bot = v.y; if (v.x < pc.x0) pc.x0 = v.x; if (v.x > pc.x1) pc.x1 = v.x; if (v.z < pc.z0) pc.z0 = v.z; if (v.z > pc.z1) pc.z1 = v.z; }
        meta.push(pid, oi, m.side ?? 0, flip);
      }
    }
  });
  const NT = meta.length / 4, TR = new Float32Array(tri);
  let maxY = -Infinity; for (const p of pieces) maxY = Math.max(maxY, p.top);
  // a uniform grid (1 m) over x/z, each triangle in the cells of its box
  const CS = 1, gx0 = Math.floor(box.x0 - 4), gz0 = Math.floor(box.z0 - 4), GW = Math.ceil(box.x1 + 8 - gx0), GD = Math.ceil(box.z1 + 8 - gz0);
  const cells = new Map();
  for (let t = 0; t < NT; t++) {
    const b = t * 9, xs = [TR[b], TR[b + 3], TR[b + 6]], zs = [TR[b + 2], TR[b + 5], TR[b + 8]];
    const ax = Math.max(0, Math.floor((Math.min(...xs) - gx0) / CS)), bx = Math.min(GW - 1, Math.floor((Math.max(...xs) - gx0) / CS));
    const az = Math.max(0, Math.floor((Math.min(...zs) - gz0) / CS)), bz = Math.min(GD - 1, Math.floor((Math.max(...zs) - gz0) / CS));
    for (let i = ax; i <= bx; i++) for (let j = az; j <= bz; j++) { const k = i * GD + j; let a = cells.get(k); if (!a) cells.set(k, (a = [])); a.push(t); }
  }
  const shown = (o) => { for (let p = o; p; p = p.parent) { if (!p.visible) return false; if (p === root) break; } return true; };
  const stamp = new Int32Array(NT); let tick = 0;
  // one ray from (ox,oy,oz) along unit (ux,uy,uz) up to the room's top: the pieces it hits (nearer than 0.25 m left out)
  const ray = (ox, oy, oz, ux, uy, uz, vis) => {
    tick++; const hit = new Set();
    const L = uy > 0.01 ? Math.min(40, (maxY + 0.1 - oy) / uy) : 40; if (L <= 0) return hit;
    // 2D DDA over the cells the ray's x/z passes
    let cx = Math.floor((ox - gx0) / CS), cz = Math.floor((oz - gz0) / CS);
    const hl = Math.hypot(ux, uz), ex = ox + ux * L, ez = oz + uz * L;
    const sx = ux > 0 ? 1 : -1, sz = uz > 0 ? 1 : -1;
    const tdx = Math.abs(ux) > 1e-9 ? CS / Math.abs(ux) : Infinity, tdz = Math.abs(uz) > 1e-9 ? CS / Math.abs(uz) : Infinity;
    let tmx = Math.abs(ux) > 1e-9 ? ((ux > 0 ? (cx + 1) * CS + gx0 - ox : ox - (cx * CS + gx0)) / Math.abs(ux)) : Infinity;
    let tmz = Math.abs(uz) > 1e-9 ? ((uz > 0 ? (cz + 1) * CS + gz0 - oz : oz - (cz * CS + gz0)) / Math.abs(uz)) : Infinity;
    for (let guard = 0; guard < 400; guard++) {
      if (cx >= 0 && cz >= 0 && cx < GW && cz < GD) {
        const a = cells.get(cx * GD + cz);
        if (a) for (const t of a) {
          if (stamp[t] === tick) continue; stamp[t] = tick;
          const b = t * 9, ma = t * 4;
          const e1x = TR[b + 3] - TR[b], e1y = TR[b + 4] - TR[b + 1], e1z = TR[b + 5] - TR[b + 2], e2x = TR[b + 6] - TR[b], e2y = TR[b + 7] - TR[b + 1], e2z = TR[b + 8] - TR[b + 2];
          // the face's side: its front is the one the camera sees for FrontSide (mirrored: three flips the winding)
          const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
          const facing = (nx * ux + ny * uy + nz * uz) * (meta[ma + 3] ? -1 : 1);   // > 0: its front towards the camera
          const side = meta[ma + 2]; if (side === 0 && facing <= 0) continue; if (side === 1 && facing >= 0) continue;
          const px = uy * e2z - uz * e2y, py = uz * e2x - ux * e2z, pz = ux * e2y - uy * e2x, det = e1x * px + e1y * py + e1z * pz;
          if (Math.abs(det) < 1e-12) continue;
          const inv = 1 / det, tx = ox - TR[b], ty = oy - TR[b + 1], tz = oz - TR[b + 2];
          const uu = (tx * px + ty * py + tz * pz) * inv; if (uu < 0 || uu > 1) continue;
          const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x;
          const vv = (ux * qx + uy * qy + uz * qz) * inv; if (vv < 0 || uu + vv > 1) continue;
          const d = (e2x * qx + e2y * qy + e2z * qz) * inv; if (d < 0.25 || d > L) continue;
          const pid = meta[ma]; if (!vis(meta[ma + 1])) continue;
          hit.add(pid);
        }
      }
      const tnext = Math.min(tmx, tmz); if (tnext > L) break;
      if (tmx < tmz) { tmx += tdx; cx += sx; } else { tmz += tdz; cz += sz; }
    }
    return hit;
  };
  // ---- the spots: the floor and any upper floor, every STEP m (wider in a big room: at most MAXSPOTS)
  const area = Math.max(1, (box.x1 - box.x0 - 3) * (box.z1 - box.z0 - 3)), st = Math.max(STEP, Math.sqrt(area / MAXSPOTS));
  const base = (C.y || 0);
  const standOn = (x, z, y) => { for (const c of PH.near(x, z)) if (c.enabled && Math.abs(c.top - y) < 0.02 && PH._inside(c, x, z, 0) && c.noStand) return false; return true; };
  const spots = [];
  for (let x = box.x0 + 1.5 + st / 2; x < box.x1 - 1.5; x += st) for (let z = box.z0 + 1.5 + st / 2; z < box.z1 - 1.5; z += st) {
    if (!G.onRoomFloor(R, { x, z })) continue;
    const ys = [];
    const g0 = PH.groundAt(x, z, base + 0.6); if (Number.isFinite(g0) && g0 > base - 3) ys.push(g0);
    const g1 = PH.groundAt(x, z, base + 9); if (Number.isFinite(g1) && g1 > (ys[0] ?? -99) + 2.2) {
      const flat = [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].every(([a, b]) => Math.abs(PH.groundAt(x + a, z + b, base + 9) - g1) < 0.1);
      if (flat) ys.push(g1);
    }
    for (const y of ys) if (!PH.blockedAt(x, z, y, 0.3) && standOn(x, z, y)) spots.push([x, y, z]);
  }
  // ---- each spot: him there, the view and the room's cut-aways as in play, the rays
  const p0 = h.pos.clone(), cam = G.camera.position;
  const visCache = new Map();
  const TG = [['feet', 0.1], ['knee', 0.5], ['chest', 1.2]];
  const per = new Map();   // piece → { n, feet, knee, chest, spots: [] }
  // (the floor's own edge: a piece in the band of a floor rectangle's side — the near rims, the cut walls' stubs, a sill)
  const rects = [].concat(R.bounds || []);
  const edge = (q) => rects.some((r) => q.x0 >= r.x0 - 0.7 && q.x1 <= r.x1 + 0.7 && q.z0 >= r.z0 - 0.7 && q.z1 <= r.z1 + 0.7 && !(q.x0 > r.x0 + 0.45 && q.x1 < r.x1 - 0.45 && q.z0 > r.z0 + 0.45 && q.z1 < r.z1 - 0.45));
  let low = 0, tall = 0, rim = 0, lowfurn = 0, any = 0; const lowBy = { feet: 0, knee: 0, chest: 0 };
  const lowSpots = [], tallPer = new Map(), tallSpots = []; let cutMiss = 0; const missSpots = [];
  for (const [x, y, z] of spots) {
    h.pos.set(x, y, z); h.vel?.set?.(0, 0);
    G.camRig.snap(); G.camRig.update(1 / 30, h.pos, h.angle, false, null);
    for (let i = 0; i < 6; i++) for (const u of R.updaters) u(0.1, G.time, G.particles);
    G.camRig.update(1 / 30, h.pos, h.angle, false, null);
    root.updateMatrixWorld(true);
    visCache.clear(); const vis = (oi) => { let s = visCache.get(oi); if (s === undefined) visCache.set(oi, (s = typeof objs[oi] === 'function' ? objs[oi]() : shown(objs[oi]))); return s; };
    let spotLow = false, spotTall = false, spotRim = false, spotFurn = false; const lowHere = new Set(), byT = {};
    for (const [k, dy] of TG) {
      const ox = x, oy = y + dy, oz = z; let dx = cam.x - ox, dyy = cam.y - oy, dz = cam.z - oz; const n = Math.hypot(dx, dyy, dz); dx /= n; dyy /= n; dz /= n;
      const hit = ray(ox, oy, oz, dx, dyy, dz, vis);
      if (!hit.size) continue;
      const tallHit = [...hit].some((p) => pieces[p].top - y >= LOW);
      if (tallHit) { spotTall = true; for (const p of hit) if (pieces[p].top - y >= LOW) tallPer.set(p, (tallPer.get(p) || 0) + 1); if (tallSpots.length < 40) tallSpots.push([+(x - C.x).toFixed(1), +(z - C.z).toFixed(1), k]); continue; }
      // (a hit of the floor's own edge only — the near rims, a cut wall's stub, a step: at most RIM m — is LBA2's section, by design)
      if (![...hit].some((p) => pieces[p].top - y > RIM)) { if ([...hit].every((p) => edge(pieces[p]))) spotRim = true; else spotFurn = true; continue; }
      spotLow = true; byT[k] = true; for (const p of hit) lowHere.add(p);
    }
    if (spotLow || spotTall) any++;
    if (spotTall && !spotLow) tall++;
    if (spotRim && !spotLow && !spotTall && !spotFurn) rim++;
    if (spotFurn && !spotLow && !spotTall) lowfurn++;
    if (spotLow && [...lowHere].some((p) => /^cut1812:.*:whole$/.test(pieces[p].name))) { cutMiss++; if (missSpots.length < 20) missSpots.push([+(x - C.x).toFixed(1), +(z - C.z).toFixed(1)]); }
    if (spotLow) {
      low++; for (const k in byT) lowBy[k]++;
      lowSpots.push([+(x - C.x).toFixed(1), +(z - C.z).toFixed(1), +(y - base).toFixed(2), Object.keys(byT).join('+')]);
      for (const p of lowHere) { let e = per.get(p); if (!e) per.set(p, (e = { n: 0, feet: 0, knee: 0, chest: 0 })); e.n++; for (const k in byT) e[k]++; }
    }
  }
  h.pos.copy(p0); G.camRig.snap(); R.resetCut?.();
  // the pieces, grouped by their name and place (a divider's body, cap and ends are one row each)
  const rows = [...per.entries()].map(([p, e]) => { const q = pieces[p]; return { ...e, what: q.name + (q.glass ? ' (glass)' : '') + (q.alpha ? ' (alpha)' : ''), at: `${(((q.x0 + q.x1) / 2) - C.x).toFixed(1)},${(((q.z0 + q.z1) / 2) - C.z).toFixed(1)}`, size: `${(q.x1 - q.x0).toFixed(2)}x${(q.z1 - q.z0).toFixed(2)}`, top: +(q.top - base).toFixed(2) }; })
    .sort((a, b) => b.n - a.n);
  const tallRows = [...tallPer.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([p, n]) => { const q = pieces[p]; return { n, what: q.name, at: `${(((q.x0 + q.x1) / 2) - C.x).toFixed(1)},${(((q.z0 + q.z1) / 2) - C.z).toFixed(1)}`, size: `${(q.x1 - q.x0).toFixed(2)}x${(q.z1 - q.z0).toFixed(2)}`, top: +(q.top - base).toFixed(2) }; });
  return { id, draws, cutMiss, missSpots, cuts: (R.cut1812 || []).length, tallRows, tallSpots, spots: spots.length, step: +st.toFixed(2), any, tall, rim, lowfurn, low, lowBy, pieces: rows.slice(0, 20), lowSpots: lowSpots.slice(0, 60), tris: NT, cols: cols.length, hash: hs.toString(16) };
}

const ids = process.env.ALL ? 'all' : process.env.ROOMS ? process.env.ROOMS.split(',') : FIXED;
console.log('rooms:', ids === 'all' ? 'every room' : ids.join(', '));
const neu = await run('', ids);
const old = process.env.ONLY === 'new' ? neu.map((n) => ({ ...n })) : await run('&cut1812=old', ids);
mkdirSync('captures/cut1812', { recursive: true });
writeFileSync('captures/cut1812/table.json', JSON.stringify({ new: neu, old }, null, 1));
for (const n of neu) {
  const o = old.find((q) => q.id === n.id);
  if (n.err || !o || o.err) { check(`${n.id}: measured in both builds`, false, { n: n.err, o: o?.err }); continue; }
  check(`${n.id}: the colliders and the ground the same in both builds (only the drawn piece is cut)`, n.hash === o.hash && n.cols === o.cols, { n: [n.cols, n.hash], o: [o.cols, o.hash] });
  check(`${n.id}: no spot where a divider it cuts (${n.cuts}) still hides him whole`, n.cutMiss === 0, { miss: n.cutMiss, spots: n.missSpots });
  if (FIXED.includes(n.id)) check(`${n.id}: its dividers cut near him: fewer spots where a low piece hides him (${o.low} → ${n.low} of ${n.spots}), at most ${KEEP[n.id]} left (furniture: not cut)`, n.cuts > 0 && n.low < o.low && n.low <= KEEP[n.id] && o.cuts === 0, { new: n.low, old: o.low, cuts: [o.cuts, n.cuts], pieces: n.pieces.slice(0, 5) });
}
console.log(`\nroom | spots | low ghost (a piece ${RIM}–${LOW} m) old → new | the floor's edge only (by design) | pieces under ${RIM} m inside | tall (not judged) | draws at the spawn old → new`);
for (const n of neu) { const o = old.find((q) => q.id === n.id) || {}; console.log(`${n.id} | ${n.spots ?? '-'} | ${o.low ?? '-'} → ${n.low ?? '-'} | ${n.rim ?? '-'} | ${n.lowfurn ?? '-'} | ${n.tall ?? '-'} | ${o.draws ?? '-'} → ${n.draws ?? '-'}`); }
done();
